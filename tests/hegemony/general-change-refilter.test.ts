import { describe, expect, it } from "vitest";
import { drawingSetup } from "./drawing-support";
import { createGeneralRefilterOperation } from "../../src/game/hegemony/general-refilter";
import {
  createGeneralLifecycleNoticeOperation,
  createGeneralActivityAdapters,
  generalLifecycleView,
  validateLifecycleNoticeChild,
  type GeneralLifecycleNotice,
} from "../../src/game/hegemony/general-lifecycle-notices";
import {
  createTriggerScheduler,
  dispatchTriggerOperation,
  continueTriggerWork,
  unwindTriggerInterruption,
  type TriggerData,
  dispatchTriggerEvent,
  resumeTriggerPrompt,
  type TriggerRegistry,
} from "../../src/game/hegemony/scheduler";
import { createTriggerSaveCodec } from "../../src/game/hegemony/scheduler-save";
import type { WrappedCardFilter } from "../../src/game/hegemony/wrapped-cards";
import { createGeneralChangeOperation } from "../../src/game/hegemony/general-change";
import type { GeneralGender } from "../../src/game/hegemony/general-lifecycle-notices";
import {
  createGeneralPreshowOperations,
  type GeneralPreshowNotice,
} from "../../src/game/hegemony/general-preshow";
import { createShowGeneralOperation } from "../../src/game/hegemony/general";
import { createAskGeneralShowOperation } from "../../src/game/hegemony/ask-general-show";
import {
  createPhaseBodyOperations,
  createPhaseBodyRule,
} from "../../src/game/hegemony/phase-bodies";

function fixture(
  budget = 10000,
  overrides: Record<string, { gender: GeneralGender; bianhua: boolean }> = {},
) {
  const seed = drawingSetup().game;
  const game = {
    ...seed,
    wrappedCards: structuredClone(seed.wrappedCards ?? {}),
    playerGenders: { a: "sexless", b: "sexless", c: "sexless" } as Record<
      string,
      GeneralGender
    >,
    generalLifecycleNotices: [] as GeneralLifecycleNotice[],
    generalPreshowNotices: [] as GeneralPreshowNotice[],
    ownedSkills: Object.fromEntries(
      seed.seatOrder.map((p) => [
        p,
        { head: { shared: false }, deputy: { shared: false } },
      ]),
    ),
    phaseQueues: Object.fromEntries(
      seed.seatOrder.map((p) => [p, { phases: [], states: [], index: 0 }]),
    ),
  };
  game.cardZones.draw.cards = game.cardZones.draw.cards.filter(
    (id) => id !== 0 && id !== 1,
  );
  game.cardZones.a.cards = [0];
  game.cardZones.equipment = { owner: "a", place: "equip", cards: [1] };
  const originals = structuredClone(game.wrappedCards);
  game.generalCatalog.anjiang = {
    kingdom: "god",
    doubleKingdom: false,
    lord: false,
  };
  const metadata = Object.fromEntries(
    Object.keys(game.generalCatalog).map((name) => [
      name,
      {
        gender: (name === "anjiang"
          ? "sexless"
          : name.endsWith("head")
            ? "male"
            : "female") as GeneralGender,
        bianhua: false,
      },
    ]),
  );
  Object.assign(metadata, overrides);
  const filters: WrappedCardFilter<typeof game>[] = [];
  const calls = { select: 0, matches: 0, transform: 0 };
  game.wrappedCards[0] = {
    ...game.wrappedCards[0],
    name: "slash",
    className: "Slash",
    modified: true,
  };
  game.wrappedCards[1] = {
    ...game.wrappedCards[1],
    name: "slash",
    className: "Slash",
    modified: true,
  };
  const rules: TriggerRegistry<typeof game> = {
    version: "general-change-v1",
    stepBudget: budget,
    unwind: true,
    skills: [],
    validateEvent: () => {
      throw Error("Unexpected event");
    },
    operations: [
      createGeneralRefilterOperation<typeof game>({
        originals,
        filters: () => {
          calls.select++;
          return filters.map((f) => ({
            matches: (ctx, card) => {
              calls.matches++;
              return f.matches(ctx, card);
            },
            transform: (ctx, card) => {
              calls.transform++;
              return f.transform(ctx, card);
            },
          }));
        },
      }),
      createGeneralLifecycleNoticeOperation(),
      createGeneralChangeOperation<typeof game>(metadata),
    ],
  };
  return {
    game,
    rules,
    originals,
    metadata,
    filters,
    calls,
    scheduler: createTriggerScheduler(game.seatOrder, rules.version),
  };
}
type Fixture = ReturnType<typeof fixture>;
function reload(f: Fixture) {
  const saved = JSON.parse(
      JSON.stringify({ game: f.game, scheduler: f.scheduler }),
    ),
    before = JSON.stringify(saved),
    calls = structuredClone(f.calls);
  f.scheduler = createTriggerSaveCodec(f.rules).read(
    saved.scheduler,
    saved.game,
  );
  f.game = saved.game;
  expect(JSON.stringify(saved)).toBe(before);
  expect(f.calls).toEqual(calls);
}
function start(
  f: Fixture,
  name = "general-refilter",
  data: TriggerData = { target: "a" },
) {
  expect(
    dispatchTriggerOperation(f.scheduler, f.game, f.rules, { name, data }, "a"),
  ).toBe(true);
}
function owner(f: Fixture, name: string) {
  const o = f.scheduler.frames.find(
    (o) => o.kind === "operation" && o.operation.name === name,
  );
  if (!o || o.kind !== "operation") throw Error("Missing owner");
  return o;
}
function seek(f: Fixture, name: string, stage: string, retained = false) {
  for (let i = 0; i < 300; i++) {
    const o = owner(f, name),
      c = o.continuation;
    if (
      c &&
      typeof c === "object" &&
      !Array.isArray(c) &&
      c.stage === stage &&
      (!retained || o.operationChild)
    )
      return;
    reload(f);
    expect(continueTriggerWork(f.scheduler, f.game, f.rules)).toBe(true);
  }
  throw Error("Missing lifecycle boundary");
}
function finish(f: Fixture) {
  for (let i = 0; i < 300; i++) {
    reload(f);
    if (!f.scheduler.yielded) return;
    expect(continueTriggerWork(f.scheduler, f.game, f.rules)).toBe(true);
  }
  throw Error("Lifecycle did not finish");
}
describe("general lifecycle refilter", () => {
  it("changes general properties and gender before the actual initial refilter", () => {
    const f = fixture();
    expect(
      dispatchTriggerOperation(
        f.scheduler,
        f.game,
        f.rules,
        {
          name: "general-change",
          data: { target: "a", head: true, name: "a-head" },
        },
        "a",
      ),
    ).toBe(true);
    expect(f.game.playerGenders.a).toBe("male");
    expect(generalLifecycleView(f.game, "a").map((n) => n.kind)).toEqual([
      "general-property",
      "gender",
      "reset-card",
      "reset-card",
    ]);
    expect(f.game.wrappedCards[0].modified).toBe(false);
  });
  it("resets current hand/equipment without movement, preserves flags/tags and hides hand notices", () => {
    const f = fixture(),
      zones = structuredClone(f.game.cardZones);
    expect(
      dispatchTriggerOperation(
        f.scheduler,
        f.game,
        f.rules,
        { name: "general-refilter", data: { target: "a" } },
        "a",
      ),
    ).toBe(true);
    expect(f.game.wrappedCards[0]).toMatchObject({
      name: "jink",
      modified: false,
      flags: ["visible", "keep"],
      tags: { keep: true },
    });
    expect(f.game.wrappedCards[1].name).toBe("jink");
    expect(f.game.cardZones).toEqual(zones);
    expect(generalLifecycleView(f.game, "a").map((n) => n.kind)).toEqual([
      "reset-card",
      "reset-card",
    ]);
    expect(generalLifecycleView(f.game, "b").map((n) => n.kind)).toEqual([
      "reset-card",
    ]);
    expect(generalLifecycleView(f.game, null)).toEqual([]);
  });
  it("recovers reset and update boundaries without repeating filters or notifications", () => {
    const f = fixture(1);
    expect(
      dispatchTriggerOperation(
        f.scheduler,
        f.game,
        f.rules,
        { name: "general-refilter", data: { target: "a" } },
        "a",
      ),
    ).toBe(true);
    for (let step = 0; step < 100; step++) {
      const saved = JSON.parse(
        JSON.stringify({ game: f.game, scheduler: f.scheduler }),
      );
      const before = JSON.stringify(saved);
      f.scheduler = createTriggerSaveCodec(f.rules).read(
        saved.scheduler,
        saved.game,
      );
      f.game = saved.game;
      expect(JSON.stringify(saved)).toBe(before);
      if (!f.scheduler.yielded) break;
      expect(continueTriggerWork(f.scheduler, f.game, f.rules)).toBe(true);
    }
    expect(f.game.generalLifecycleNotices).toHaveLength(2);
    expect(f.scheduler.frames).toEqual([]);
  });
  it.each([1, 2, 7, 10000])(
    "runs actual bounded refilter across restore at budget %i",
    (budget) => {
      const f = fixture(budget);
      const zones = JSON.stringify(f.game.cardZones),
        rng = JSON.stringify(f.game.pileRandom);
      f.filters.push({
        matches: (_ctx, card) => card.name === "jink",
        transform: (_ctx, card) => ({
          ...card,
          name: "slash",
          className: "Slash",
          skillName: "fixture-filter",
        }),
      });
      start(f);
      finish(f);
      expect(f.game.wrappedCards[0]).toMatchObject({
        name: "slash",
        modified: true,
        flags: ["visible", "keep"],
        tags: { keep: true },
      });
      expect(f.calls).toEqual({ select: 1, matches: 2, transform: 2 });
      expect(generalLifecycleView(f.game, "a").map((n) => n.kind)).toEqual([
        "reset-card",
        "reset-card",
        "update-card",
        "update-card",
      ]);
      expect(generalLifecycleView(f.game, "b").map((n) => n.kind)).toEqual([
        "reset-card",
        "update-card",
      ]);
      expect(JSON.stringify(generalLifecycleView(f.game, "b"))).not.toContain(
        '"tags"',
      );
      expect(JSON.stringify(f.game.cardZones)).toBe(zones);
      expect(JSON.stringify(f.game.pileRandom)).toBe(rng);
    },
  );
  it("selects filters only after the whole packet is reset and uses bounded repeated passes", () => {
    const f = fixture();
    f.filters.push(
      {
        matches: (ctx, card) => {
          expect(ctx.game.wrappedCards[1].modified).toBe(false);
          return card.name === "peach";
        },
        transform: (_ctx, card) => ({
          ...card,
          name: "slash",
          className: "Slash",
        }),
      },
      {
        matches: (_ctx, card) => card.name === "jink",
        transform: (_ctx, card) => ({
          ...card,
          name: "peach",
          className: "Peach",
        }),
      },
    );
    // Only filter the hand card, so the provider snapshot assertion remains about the untouched equipment.
    f.game.cardZones.equipment.cards = [];
    f.game.cardZones.draw.cards.push(1);
    f.game.wrappedCards[1].modified = false;
    start(f);
    finish(f);
    expect(f.game.wrappedCards[0].name).toBe("slash");
    expect(f.calls.transform).toBe(2);
  });
  it("a matching unchanged face still marks the card modified and emits an update", () => {
    const f = fixture();
    f.filters.push({ matches: () => true, transform: (_ctx, card) => card });
    start(f);
    finish(f);
    expect(f.game.wrappedCards[0].modified).toBe(true);
    expect(f.calls.transform).toBe(2);
    expect(
      generalLifecycleView(f.game, "b").filter((n) => n.kind === "update-card"),
    ).toHaveLength(1);
  });
  it("zero filters and unmodified cards produce no notices", () => {
    const f = fixture();
    f.game.wrappedCards[0].modified = false;
    f.game.wrappedCards[1].modified = false;
    start(f);
    finish(f);
    expect(f.game.generalLifecycleNotices).toEqual([]);
    expect(f.calls.select).toBe(1);
  });
  it("empty hands/equipment still complete without movement", () => {
    const f = fixture();
    f.game.cardZones.a.cards = [];
    f.game.cardZones.equipment.cards = [];
    f.game.cardZones.draw.cards.push(0, 1);
    start(f);
    finish(f);
    expect(f.game.generalLifecycleNotices).toEqual([]);
  });
  it("still sends public equipment notices to dead registered seats", () => {
    const f = fixture();
    f.game.alive.b = false;
    start(f);
    finish(f);
    expect(generalLifecycleView(f.game, "b")).toHaveLength(1);
  });
  it.each([
    [true, "a-head", false, "male"],
    [true, "a-deputy", false, "female"],
    [true, "anjiang", true, "female"],
    [true, "anjiang", false, "sexless"],
    [false, "a-deputy", false, "female"],
    [false, "a-deputy", true, "neuter"],
    [false, "anjiang", false, "sexless"],
    [false, "anjiang", true, "neuter"],
  ] as const)(
    "applies native gender branch head=%s name=%s opposite=%s → %s",
    (head, name, opposite, gender) => {
      const f = fixture(1);
      f.game.playerGenders.a = "neuter";
      if (head) f.game.identities.a.deputyShown = opposite;
      else f.game.identities.a.headShown = opposite;
      const identity = structuredClone(f.game.identities.a),
        actual = structuredClone(f.game.generalNames.a);
      start(f, "general-change", { target: "a", head, name });
      finish(f);
      expect(f.game.playerGenders.a).toBe(gender);
      expect(f.game.identities.a).toEqual(identity);
      expect(f.game.generalNames.a).toEqual(actual);
      expect(
        generalLifecycleView(f.game, "a").some(
          (n) => n.kind === "general-property",
        ),
      ).toBe(name !== "anjiang");
      expect(
        generalLifecycleView(f.game, "b").some(
          (n) => n.kind === "general-property",
        ),
      ).toBe(true);
    },
  );
  it.each(["sexless", "male", "female", "neuter"] as const)(
    "accepts native gender metadata %s",
    (gender) => {
      const f = fixture(1, { "a-head": { gender, bianhua: false } });
      start(f, "general-change", { target: "a", head: true, name: "a-head" });
      finish(f);
      expect(f.game.playerGenders.a).toBe(gender);
    },
  );
  it.each([
    [true, "b-deputy", "female"],
    [false, "b-deputy", "male"],
    [true, "", "male"],
    [true, "missing", "male"],
    [true, "constructor", "male"],
    [true, null, "male"],
  ] as const)(
    "uses intrinsic Bianhua=%s choice=%s → %s",
    (bianhua, choice, gender) => {
      const f = fixture(1, { "a-head": { gender: "male", bianhua } });
      f.game.bianhuaChoice.a = choice;
      f.game.acquiredSkills.a.head = ["bianhua"];
      start(f, "general-change", { target: "a", head: true, name: "a-head" });
      finish(f);
      expect(f.game.playerGenders.a).toBe(gender);
    },
  );
  it("suppresses unchanged-gender notices and freezes the supplied metadata", () => {
    const f = fixture();
    f.metadata["a-head"].gender = "female";
    f.game.playerGenders.a = "male";
    start(f, "general-change", { target: "a", head: true, name: "a-head" });
    finish(f);
    expect(f.game.playerGenders.a).toBe("male");
    expect(
      f.game.generalLifecycleNotices.some((n) => n.kind === "gender"),
    ).toBe(false);
  });
  it.each(["property", "gender", "filter"])(
    "restores queued/retained general-change child at %s",
    (stage) => {
      const f = fixture(1);
      start(f, "general-change", { target: "a", head: true, name: "a-head" });
      seek(f, "general-change", stage);
      reload(f);
      seek(f, "general-change", stage, true);
      reload(f);
      finish(f);
      expect(f.game.generalLifecycleNotices.map((n) => n.kind)).toEqual([
        "general-property",
        "gender",
        "reset-card",
        "reset-card",
      ]);
    },
  );
  it("does not replay past gender decisions or filters during restore", () => {
    const f = fixture(1);
    start(f, "general-change", { target: "a", head: true, name: "a-head" });
    seek(f, "general-change", "gender");
    f.game.playerGenders.a = "neuter";
    f.game.bianhuaChoice.a = "b-deputy";
    reload(f);
    finish(f);
    expect(f.game.playerGenders.a).toBe("neuter");
    expect(
      f.game.generalLifecycleNotices.filter((n) => n.kind === "gender"),
    ).toEqual([
      {
        kind: "gender",
        target: "a",
        gender: "male",
        recipients: ["a", "b", "c"],
      },
    ]);
  });
  it("retains captured packet and update payloads but a later call reads new resources", () => {
    const f = fixture(1);
    f.filters.push({
      matches: () => true,
      transform: (_ctx, card) => ({
        ...card,
        name: "peach",
        className: "Peach",
      }),
    });
    start(f);
    seek(f, "general-refilter", "updates");
    const calls = structuredClone(f.calls);
    f.filters.splice(0, f.filters.length, {
      matches: () => {
        throw Error("Repeated filter");
      },
      transform: (_ctx, card) => card,
    });
    f.game.wrappedCards[0].name = "live-changed";
    reload(f);
    finish(f);
    expect(f.calls).toEqual(calls);
    expect(
      f.game.generalLifecycleNotices.find(
        (n) => n.kind === "update-card" && n.id === 0,
      ),
    ).toMatchObject({ face: { name: "peach" } });
    f.filters.splice(0);
    f.game.cardZones.draw.cards = f.game.cardZones.draw.cards.filter(
      (id) => id !== 2,
    );
    f.game.cardZones.a.cards.push(2);
    f.game.wrappedCards[2].modified = true;
    start(f);
    finish(f);
    expect(
      f.game.generalLifecycleNotices.some(
        (n) => n.kind === "reset-card" && n.id === 2,
      ),
    ).toBe(true);
  });
  it.each([
    "target",
    "stage",
    "index",
    "packet",
    "packet-order",
    "extra",
    "updates",
  ])("rejects corrupt refilter cursor %s", (field) => {
    const f = fixture(1);
    start(f);
    seek(f, "general-refilter", "reset");
    const c = owner(f, "general-refilter").continuation;
    if (!c || typeof c !== "object" || Array.isArray(c))
      throw Error("Missing cursor");
    if (field === "target") c.target = "b";
    if (field === "stage") c.stage = "other";
    if (field === "index") c.index = 0;
    if (field === "packet")
      c.packet = [
        { id: 0, place: "hand" },
        { id: 0, place: "equip" },
      ];
    if (field === "packet-order")
      c.packet = [
        { id: 1, place: "equip" },
        { id: 0, place: "hand" },
      ];
    if (field === "extra") c.extra = true;
    if (field === "updates") c.updates = [];
    expect(() => reload(f)).toThrow();
  });
  it.each(["target", "head", "name", "stage", "gender", "extra"])(
    "rejects corrupt change cursor %s",
    (field) => {
      const f = fixture(1);
      start(f, "general-change", { target: "a", head: true, name: "a-head" });
      seek(f, "general-change", "property");
      const c = owner(f, "general-change").continuation;
      if (!c || typeof c !== "object" || Array.isArray(c))
        throw Error("Missing cursor");
      if (field === "target") c.target = "b";
      if (field === "head") c.head = false;
      if (field === "name") c.name = "b-head";
      if (field === "stage") c.stage = "other";
      if (field === "gender") c.gender = "male";
      if (field === "extra") c.extra = true;
      expect(() => reload(f)).toThrow();
    },
  );
  it.each(["general-change", "general-refilter"])(
    "rejects missing active child for %s",
    (name) => {
      const f = fixture(1);
      start(
        f,
        name,
        name === "general-change"
          ? { target: "a", head: true, name: "a-head" }
          : { target: "a" },
      );
      seek(f, name, name === "general-change" ? "property" : "reset");
      f.scheduler.frames.splice(f.scheduler.frames.indexOf(owner(f, name)) + 1);
      owner(f, name).operationChild = null;
      expect(() => reload(f)).toThrow("Missing");
    },
  );
  it.each(["audience", "kind", "target", "extra"])(
    "rejects changed hand notice %s",
    (field) => {
      const f = fixture(1);
      start(f);
      seek(f, "general-refilter", "reset");
      const child = f.scheduler.frames.at(-1)!;
      if (child.kind !== "operation") throw Error("Missing notice");
      const d = child.operation.data;
      if (!d || typeof d !== "object" || Array.isArray(d))
        throw Error("Missing data");
      if (field === "audience") d.recipients = ["a", "b", "c"];
      if (field === "kind") d.kind = "gender";
      if (field === "target") d.target = "b";
      if (field === "extra") d.tags = { secret: true };
      expect(() => reload(f)).toThrow();
    },
  );
  it.each(["general-change", "general-refilter"])(
    "rejects forged result for %s",
    (name) => {
      const f = fixture(1);
      start(
        f,
        name,
        name === "general-change"
          ? { target: "a", head: true, name: "a-head" }
          : { target: "a" },
      );
      finish(f);
      f.scheduler.operationCompletion!.value = true;
      expect(() => reload(f)).toThrow("result");
    },
  );
  it.each(["duplicate", "missing-face", "bad-flags", "ambiguous"])(
    "rejects invalid inventory %s before mutation",
    (field) => {
      const f = fixture();
      if (field === "duplicate") f.game.cardZones.b.cards.push(0);
      if (field === "missing-face") delete f.game.wrappedCards[0];
      if (field === "bad-flags")
        Object.assign(f.game.wrappedCards[0], { flags: [1] });
      if (field === "ambiguous")
        f.game.cardZones.extra = { owner: "a", place: "hand", cards: [] };
      const before = JSON.stringify({ game: f.game, scheduler: f.scheduler });
      expect(() => start(f)).toThrow();
      expect(JSON.stringify({ game: f.game, scheduler: f.scheduler })).toBe(
        before,
      );
    },
  );
  it("detaches notice views and rejects internal tags in an update payload", () => {
    const f = fixture();
    f.filters.push({ matches: () => true, transform: (_ctx, card) => card });
    start(f);
    finish(f);
    const view = generalLifecycleView(f.game, "a"),
      update = view.find((n) => n.kind === "update-card");
    if (!update || update.kind !== "update-card") throw Error("Missing update");
    update.face.name = "forged";
    update.flags.push("forged");
    expect(JSON.stringify(generalLifecycleView(f.game, "a"))).not.toContain(
      "forged",
    );
    const stored = f.game.generalLifecycleNotices.find(
      (n) => n.kind === "update-card",
    )!;
    Object.assign(stored, { tags: { secret: true } });
    expect(() => generalLifecycleView(f.game, "a")).toThrow();
  });
  it.each(["turn-broken", "stage-change", "game-over"] as const)(
    "preserves actual partial commits during injected %s",
    (reason) => {
      for (const [name, stage] of [
        ["general-change", "property"],
        ["general-change", "gender"],
        ["general-refilter", "reset"],
        ["general-refilter", "updates"],
      ]) {
        const f = fixture(1);
        f.filters.push({
          matches: () => true,
          transform: (_ctx, card) => card,
        });
        start(
          f,
          name,
          name === "general-change"
            ? { target: "a", head: true, name: "a-head" }
            : { target: "a" },
        );
        seek(f, name, stage);
        // Trusted injection at a cooperative boundary; not a claim of a native skill throw.
        f.scheduler.interruption = {
          id: `interruption-${f.scheduler.nextId++}`,
          eventId: f.scheduler.frames.at(-1)!.id,
          reason,
        };
        f.scheduler.yielded = false;
        const before = JSON.stringify(f.game);
        reload(f);
        expect(
          unwindTriggerInterruption(
            f.scheduler,
            f.game,
            f.rules,
            f.scheduler.interruption!,
          ),
        ).toBe(true);
        finish(f);
        expect(f.scheduler.frames).toEqual([]);
        expect(JSON.stringify(f.game)).toBe(before);
      }
    },
  );
  it.each(["gender", "choice", "catalogue", "target"])(
    "rejects invalid general change %s before property mutation",
    (field) => {
      const f = fixture();
      const request: Record<string, TriggerData> = {
        target: "a",
        head: true,
        name: "a-head",
      };
      if (field === "gender")
        Object.assign(f.game.playerGenders, { a: "invalid" });
      if (field === "choice") Object.assign(f.game.bianhuaChoice, { a: true });
      if (field === "catalogue")
        f.game.generalCatalog.uncovered = {
          kingdom: "wei",
          lord: false,
          doubleKingdom: false,
        };
      if (field === "target") request.target = "missing";
      const before = JSON.stringify({ game: f.game, scheduler: f.scheduler });
      expect(() => start(f, "general-change", request)).toThrow();
      expect(JSON.stringify({ game: f.game, scheduler: f.scheduler })).toBe(
        before,
      );
    },
  );
  it.each(["initial", "answer", "cleanup", "notice-cursor"])(
    "rejects unsupported saved work %s",
    (field) => {
      const f = fixture(1);
      start(f);
      seek(f, "general-refilter", "reset");
      const o = owner(f, "general-refilter");
      if (field === "initial") o.continuation = null;
      if (field === "answer") o.answer = { choice: "ack" };
      if (field === "cleanup")
        o.cleanup = { normalContinuation: o.continuation };
      if (field === "notice-cursor") {
        const n = f.scheduler.frames.at(-1)!;
        if (n.kind !== "operation") throw Error("Missing notice");
        n.continuation = true;
      }
      expect(() => reload(f)).toThrow();
    },
  );
  it.each(["face", "flags", "order", "index"])(
    "rejects corrupted captured updates %s",
    (field) => {
      const f = fixture(1);
      f.filters.push({ matches: () => true, transform: (_ctx, card) => card });
      start(f);
      seek(f, "general-refilter", "updates");
      const c = owner(f, "general-refilter").continuation;
      if (
        !c ||
        typeof c !== "object" ||
        Array.isArray(c) ||
        !Array.isArray(c.updates)
      )
        throw Error("Missing captured updates");
      const u = c.updates[0];
      if (!u || typeof u !== "object" || Array.isArray(u))
        throw Error("Missing update");
      if (field === "face") u.face = { name: "bad" };
      if (field === "flags") u.flags = [false];
      if (field === "order") c.updates.reverse();
      if (field === "index") c.index = 99;
      expect(() => reload(f)).toThrow();
    },
  );
  it.each(["gender", "filter"])(
    "rejects altered general-change %s child",
    (stage) => {
      const f = fixture(1);
      start(f, "general-change", { target: "a", head: true, name: "a-head" });
      seek(f, "general-change", stage);
      const child =
        f.scheduler.frames[
          f.scheduler.frames.indexOf(owner(f, "general-change")) + 1
        ];
      if (child.kind !== "operation") throw Error("Missing child");
      const d = child.operation.data;
      if (!d || typeof d !== "object" || Array.isArray(d))
        throw Error("Missing data");
      if (stage === "gender") d.gender = "female";
      else d.target = "b";
      expect(() => reload(f)).toThrow();
    },
  );
  it("composes actual question/reveal/preshow/change/refilter; final filtering sees fixture-added inventory", () => {
    const f = fixture(1);
    f.game.playerPhases.a = "round-start";
    f.game.displayedGenerals.a = { head: "anjiang", deputy: "anjiang" };
    f.game.wrappedCards[2].modified = true;
    f.filters.push({
      matches: (ctx, card) =>
        ctx.game.playerGenders.a === "male" && card.name === "jink",
      transform: (_ctx, card) => ({
        ...card,
        name: "slash",
        className: "Slash",
        skillName: "fixture-filter",
      }),
    });
    f.rules.validateEvent = (_g, e) => {
      if (
        !["EventPhaseProceeding", "ChoiceMade", "GeneralShown"].includes(e.name)
      )
        throw Error("Unexpected event");
    };
    f.rules.skills = [
      createPhaseBodyRule(),
      {
        id: "fixture-inventory-hook",
        priority: 1,
        rule: true,
        events: ["GeneralShown"],
        validateSave: (_g, frame) => {
          if (frame.continuation !== null) throw Error("Invalid fixture hook");
        },
        effect: ({ game }) => {
          // Synthetic package effect, not a claim that native movement is implemented here.
          if (game.cardZones.draw.cards.includes(2)) {
            game.cardZones.draw.cards = game.cardZones.draw.cards.filter(
              (id) => id !== 2,
            );
            game.cardZones.a.cards.push(2);
          }
          return { kind: "done", value: false };
        },
      },
    ];
    f.rules.operations!.push(
      ...createGeneralPreshowOperations<typeof f.game>({
        shared: { canPreshow: true },
      }),
      ...createPhaseBodyOperations<typeof f.game>({
        tableZone: "table",
        card: () => {
          throw Error("Unused card");
        },
        onNullified: () => {
          throw Error("Unused nullification");
        },
        saveProceeding: true,
        saveRoundStart: true,
      }).filter((o) =>
        ["phase-proceeding", "round-start-phase"].includes(o.name),
      ),
      createAskGeneralShowOperation({
        enableLordConversion: false,
        canShow: () => true,
        lordAvailable: () => false,
        changeToLord: () => {
          throw Error("No lord");
        },
        notify: () => null,
        save: {
          validateLord: () => {
            throw Error("No lord");
          },
          validateNotice: () => {
            throw Error("No notice");
          },
        },
      }),
      createShowGeneralOperation({
        canShow: () => true,
        preshow: (target, head, enabled) => ({
          name: "general-preshow",
          data: { target, head, enabled },
        }),
        change: (target, head, name) => ({
          name: "general-change",
          data: { target, head, name },
        }),
        ...createGeneralActivityAdapters(f.game.seatOrder),
        filter: (target) => ({ name: "general-refilter", data: { target } }),
        saveShow: {
          validateChild: (c, op) => {
            if (c.stage === "skills" || c.stage === "notified") {
              const expected: GeneralLifecycleNotice =
                c.stage === "skills"
                  ? {
                      kind: "skill-status",
                      target: c.target,
                      head: c.head,
                      shown: true,
                      recipients: ["a", "b", "c"],
                    }
                  : {
                      kind: "reveal-activity",
                      target: c.target,
                      head: c.head,
                      shown: true,
                      logged: c.sendLog,
                      recipients: ["a", "b", "c"],
                    };
              validateLifecycleNoticeChild(f.game, op, expected);
              return;
            }
            const d = op.data;
            if (
              !d ||
              typeof d !== "object" ||
              Array.isArray(d) ||
              d.target !== c.target
            )
              throw Error("Wrong lifecycle target");
            if (c.stage === "preshown") {
              if (
                op.name !== "general-preshow" ||
                Object.keys(d).length !== 3 ||
                d.head !== c.head ||
                d.enabled !== true
              )
                throw Error("Wrong preshow");
            } else if (c.stage === "changed") {
              if (
                op.name !== "general-change" ||
                Object.keys(d).length !== 3 ||
                d.head !== c.head ||
                d.name !== c.name
              )
                throw Error("Wrong change");
            } else if (
              op.name !== "general-refilter" ||
              Object.keys(d).length !== 1
            )
              throw Error("Wrong final refilter");
          },
        },
      }),
    );
    expect(
      dispatchTriggerEvent(
        f.scheduler,
        f.game,
        f.rules,
        { name: "EventPhaseProceeding", target: "a", data: null },
        "a",
      ),
    ).toBe(true);
    for (let i = 0; i < 500; i++) {
      reload(f);
      const p = f.scheduler.prompt;
      if (p)
        expect(
          resumeTriggerPrompt(f.scheduler, f.game, f.rules, p.actor, {
            id: p.id,
            choice: "show_both_generals",
          }),
        ).toBe(true);
      else if (f.scheduler.yielded)
        expect(continueTriggerWork(f.scheduler, f.game, f.rules)).toBe(true);
      else break;
    }
    expect(f.scheduler.frames).toEqual([]);
    expect(f.game.displayedGenerals.a).toEqual({
      head: "a-head",
      deputy: "a-deputy",
    });
    expect(f.game.playerGenders.a).toBe("male");
    expect(
      generalLifecycleView(f.game, "b").filter(
        (n) => n.kind === "skill-status" || n.kind === "reveal-activity",
      ),
    ).toEqual([
      {
        kind: "skill-status",
        target: "a",
        head: true,
        shown: true,
        recipients: ["a", "b", "c"],
      },
      {
        kind: "reveal-activity",
        target: "a",
        head: true,
        shown: true,
        logged: false,
        recipients: ["a", "b", "c"],
      },
      {
        kind: "skill-status",
        target: "a",
        head: false,
        shown: true,
        recipients: ["a", "b", "c"],
      },
      {
        kind: "reveal-activity",
        target: "a",
        head: false,
        shown: true,
        logged: false,
        recipients: ["a", "b", "c"],
      },
    ]);
    expect(f.calls.select).toBe(4);
    expect(f.game.generalPreshowNotices).toHaveLength(4);
    expect(
      f.game.generalLifecycleNotices.filter(
        (n) => n.kind === "general-property",
      ),
    ).toHaveLength(2);
    expect(
      f.game.generalLifecycleNotices.filter((n) => n.kind === "gender"),
    ).toHaveLength(1);
    expect(f.game.wrappedCards[2].name).toBe("slash");
    expect(
      f.game.generalLifecycleNotices.some(
        (n) => n.kind === "reset-card" && n.id === 2,
      ),
    ).toBe(true);
    expect(
      generalLifecycleView(f.game, "b").some(
        (n) =>
          (n.kind === "reset-card" || n.kind === "update-card") && n.id === 2,
      ),
    ).toBe(false);
  });
});
