import { describe, expect, it } from "vitest";
import { drawingSetup } from "./drawing-support";
import {
  createGeneralPreshowOperations,
  generalPreshowView,
  type GeneralPreshowNotice,
} from "../../src/game/hegemony/general-preshow";
import {
  createTriggerScheduler,
  dispatchTriggerOperation,
  continueTriggerWork,
  unwindTriggerInterruption,
  type TriggerData,
  type TriggerRegistry,
} from "../../src/game/hegemony/scheduler";
import { createTriggerSaveCodec } from "../../src/game/hegemony/scheduler-save";
import { createShowGeneralOperation } from "../../src/game/hegemony/general";
import { createAskGeneralShowOperation } from "../../src/game/hegemony/ask-general-show";
import {
  createPhaseBodyOperations,
  createPhaseBodyRule,
} from "../../src/game/hegemony/phase-bodies";
import {
  dispatchTriggerEvent,
  resumeTriggerPrompt,
} from "../../src/game/hegemony/scheduler";

function fixture(budget = 10000) {
  const game = {
    ...drawingSetup().game,
    phaseQueues: Object.fromEntries(
      ["a", "b", "c"].map((p) => [p, { phases: [], states: [], index: 0 }]),
    ),
    ownedSkills: {
      a: {
        head: { shared: false, fixed: false },
        deputy: { shared: true, other: false },
      },
      b: { head: {}, deputy: {} },
      c: { head: {}, deputy: {} },
    },
    generalPreshowNotices: [] as GeneralPreshowNotice[],
  };
  game.acquiredSkills.a.head = ["acquired"];
  const definitions = {
    shared: { canPreshow: true },
    fixed: { canPreshow: false },
    other: { canPreshow: true },
  };
  const rules: TriggerRegistry<typeof game> = {
    version: "general-preshow-v1",
    stepBudget: budget,
    unwind: true,
    validateEvent: () => {
      throw Error("Unexpected event");
    },
    skills: [],
    operations: createGeneralPreshowOperations(definitions),
  };
  return {
    game,
    definitions,
    rules,
    scheduler: createTriggerScheduler(game.seatOrder, rules.version),
  };
}
type Fixture = ReturnType<typeof fixture>;
function reload(f: Fixture) {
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
}
function start(f: Fixture, head = true, enabled = true, target = "a") {
  expect(
    dispatchTriggerOperation(
      f.scheduler,
      f.game,
      f.rules,
      { name: "general-preshow", data: { target, head, enabled } },
      "a",
    ),
  ).toBe(true);
}
function finish(f: Fixture) {
  for (let step = 0; step < 200; step++) {
    reload(f);
    if (!f.scheduler.yielded) return;
    expect(continueTriggerWork(f.scheduler, f.game, f.rules)).toBe(true);
  }
  throw Error("Preshow did not finish");
}
function owner(f: Fixture) {
  const frame = f.scheduler.frames.find(
    (f) => f.kind === "operation" && f.operation.name === "general-preshow",
  );
  if (!frame || frame.kind !== "operation")
    throw Error("Missing preshow owner");
  return frame;
}
function seek(f: Fixture, stage: number, retained = false) {
  for (let i = 0; i < 100; i++) {
    const o = owner(f),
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
  throw Error("Missing preshow stage");
}
describe("native general preshow", () => {
  it("changes only eligible skills in the selected slot and sends private ordered updates", () => {
    const f = fixture();
    expect(
      dispatchTriggerOperation(
        f.scheduler,
        f.game,
        f.rules,
        {
          name: "general-preshow",
          data: { target: "a", head: true, enabled: true },
        },
        "a",
      ),
    ).toBe(true);
    expect(f.game.ownedSkills.a).toEqual({
      head: { shared: true, fixed: false },
      deputy: { shared: true, other: false },
    });
    expect(f.game.acquiredSkills.a.head).toEqual(["acquired"]);
    expect(generalPreshowView(f.game, "a")).toEqual([
      {
        kind: "update-preshow",
        target: "a",
        skills: { shared: true, fixed: false, other: false },
      },
      { kind: "update-skill", target: "a" },
    ]);
    expect(generalPreshowView(f.game, "b")).toEqual([]);
    expect(generalPreshowView(f.game, null)).toEqual([]);
  });
  it("restores each yield without repeating ledger changes or private notices", () => {
    const f = fixture(1);
    expect(
      dispatchTriggerOperation(
        f.scheduler,
        f.game,
        f.rules,
        {
          name: "general-preshow",
          data: { target: "a", head: false, enabled: false },
        },
        "a",
      ),
    ).toBe(true);
    for (let step = 0; step < 30; step++) {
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
    expect(f.scheduler.frames).toEqual([]);
    expect(f.game.ownedSkills.a.deputy).toEqual({
      shared: false,
      other: false,
    });
    expect(generalPreshowView(f.game, "a")).toEqual([
      {
        kind: "update-preshow",
        target: "a",
        skills: { fixed: false, other: false, shared: false },
      },
      { kind: "update-skill", target: "a" },
    ]);
  });
  it.each([1, 2, 7, 10000])(
    "restores both ordered notices at budget %i",
    (budget) => {
      const f = fixture(budget);
      start(f);
      finish(f);
      expect(f.game.generalPreshowNotices).toHaveLength(2);
      expect(f.scheduler.operationCompletion?.value).toBe(null);
    },
  );
  it.each([1, 2])(
    "accepts queued and retained actual notice at stage %i",
    (stage) => {
      const f = fixture(1);
      start(f);
      seek(f, stage);
      reload(f);
      seek(f, stage, true);
      reload(f);
      finish(f);
      expect(f.game.generalPreshowNotices).toHaveLength(2);
    },
  );
  it("retains the captured OR snapshot after live maps change; metadata is frozen", () => {
    const f = fixture(1);
    f.definitions.fixed.canPreshow = true;
    start(f);
    seek(f, 1);
    f.game.ownedSkills.a = {
      head: { shared: false, fixed: true },
      deputy: { shared: false, other: true },
    };
    finish(f);
    expect(generalPreshowView(f.game, "a")[0]).toEqual({
      kind: "update-preshow",
      target: "a",
      skills: { fixed: false, other: false, shared: true },
    });
    expect(f.game.ownedSkills.a.head.shared).toBe(false);
  });
  it("preserves the opposite slot's true value in the merged OR when disabling head", () => {
    const f = fixture();
    start(f, true, false);
    expect(generalPreshowView(f.game, "a")[0]).toEqual({
      kind: "update-preshow",
      target: "a",
      skills: { fixed: false, shared: true, other: false },
    });
  });
  it("does not add acquired-only skills to owned maps or notice payloads", () => {
    const f = fixture();
    start(f);
    expect(f.game.acquiredSkills.a.head).toEqual(["acquired"]);
    expect(f.game.ownedSkills.a.head).toEqual({ shared: true, fixed: false });
  });
  it("does not disable a non-preshowable skill that was already true", () => {
    const f = fixture();
    f.game.ownedSkills.a.head.fixed = true;
    start(f, true, false);
    expect(f.game.ownedSkills.a.head).toEqual({ shared: false, fixed: true });
    expect(generalPreshowView(f.game, "a")[0]).toMatchObject({
      skills: { fixed: true, shared: true },
    });
  });
  it.each(["null", "flag", "extra"])(
    "rejects malformed metadata %s",
    (kind) => {
      const definitions =
        kind === "null"
          ? null
          : {
              bad:
                kind === "flag"
                  ? { canPreshow: "true" }
                  : { canPreshow: true, extra: true },
            };
      // Invalid configuration at the public factory seam.
      expect(() =>
        Reflect.apply(createGeneralPreshowOperations, undefined, [definitions]),
      ).toThrow("definitions");
    },
  );
  it("returns detached owner views and never exposes another seat's records", () => {
    const f = fixture();
    start(f);
    start(f, false, true, "b");
    const a = generalPreshowView(f.game, "a"),
      b = generalPreshowView(f.game, "b");
    expect(a).toHaveLength(2);
    expect(b).toEqual([
      { kind: "update-preshow", target: "b", skills: {} },
      { kind: "update-skill", target: "b" },
    ]);
    if (a[0].kind !== "update-preshow") throw Error("Expected snapshot");
    a[0].skills.shared = false;
    a[0].target = "b";
    expect(generalPreshowView(f.game, "a")[0]).toMatchObject({
      target: "a",
      skills: { shared: true },
    });
    expect(generalPreshowView(f.game, "c")).toEqual([]);
    expect(generalPreshowView(f.game, null)).toEqual([]);
    expect(generalPreshowView(f.game, "unknown")).toEqual([]);
  });
  it.each([
    "target",
    "head",
    "enabled",
    "extra",
    "head-map",
    "deputy-map",
    "missing-definition",
    "sink",
  ])("rejects invalid live %s before mutation", (field) => {
    const f = fixture();
    const data: Record<string, TriggerData> = {
      target: "a",
      head: true,
      enabled: true,
    };
    if (field === "target") data.target = "missing";
    if (field === "head") data.head = "true";
    if (field === "enabled") data.enabled = 1;
    if (field === "extra") data.extra = true;
    if (field === "head-map")
      Object.assign(f.game.ownedSkills.a, { head: null });
    if (field === "deputy-map")
      Object.assign(f.game.ownedSkills.a.deputy, { bad: "true" });
    if (field === "missing-definition")
      Object.assign(f.game.ownedSkills.a.deputy, { missing: true });
    if (field === "sink")
      Object.assign(f.game, { generalPreshowNotices: null });
    const before = JSON.stringify(f);
    expect(() =>
      dispatchTriggerOperation(
        f.scheduler,
        f.game,
        f.rules,
        { name: "general-preshow", data },
        "a",
      ),
    ).toThrow();
    expect(JSON.stringify(f)).toBe(before);
  });
  it.each([
    "stage",
    "target",
    "head",
    "enabled",
    "snapshot",
    "unknown-skill",
    "extra",
    "missing",
  ])("rejects forged cursor %s", (field) => {
    const f = fixture(1);
    start(f);
    seek(f, 1);
    const c = owner(f).continuation;
    if (!c || typeof c !== "object" || Array.isArray(c))
      throw Error("Missing cursor");
    if (field === "stage") c.stage = 3;
    if (field === "target") c.target = "b";
    if (field === "head") c.head = false;
    if (field === "enabled") c.enabled = false;
    if (field === "snapshot") c.snapshot = { shared: "true" };
    if (field === "unknown-skill") c.snapshot = { missing: true };
    if (field === "extra") c.extra = true;
    if (field === "missing") delete c.snapshot;
    expect(() => reload(f)).toThrow();
  });
  it.each([1, 2])("rejects missing live notice at stage %i", (stage) => {
    const f = fixture(1);
    start(f);
    seek(f, stage);
    f.scheduler.frames.splice(f.scheduler.frames.indexOf(owner(f)) + 1);
    owner(f).operationChild = null;
    expect(() => reload(f)).toThrow("Missing preshow child");
  });
  it.each(["kind", "target", "skills", "extra"])(
    "rejects altered queued notice %s",
    (field) => {
      const f = fixture(1);
      start(f);
      seek(f, 1);
      const child = f.scheduler.frames.at(-1)!;
      if (child.kind !== "operation") throw Error("Missing notice child");
      const d = child.operation.data;
      if (!d || typeof d !== "object" || Array.isArray(d))
        throw Error("Missing notice");
      if (field === "kind") d.kind = "update-skill";
      if (field === "target") d.target = "b";
      if (field === "skills")
        d.skills = { fixed: false, other: false, shared: false };
      if (field === "extra") d.secret = "hidden";
      expect(() => reload(f)).toThrow();
    },
  );
  it.each(["owner", "notice"])("rejects forged %s results", (kind) => {
    const f = fixture(1);
    start(f);
    if (kind === "owner") {
      finish(f);
      f.scheduler.operationCompletion!.value = true;
    } else {
      seek(f, 1, true);
      owner(f).operationChild!.value = true;
    }
    expect(() => reload(f)).toThrow("result");
  });
  it.each(["initial-child", "answer", "cleanup", "notice-cursor"])(
    "rejects unsupported saved work %s",
    (field) => {
      const f = fixture(1);
      start(f);
      seek(f, 1);
      if (field === "initial-child") owner(f).continuation = null;
      if (field === "answer") owner(f).answer = { choice: "ack" };
      if (field === "cleanup")
        owner(f).cleanup = { normalContinuation: owner(f).continuation };
      if (field === "notice-cursor") {
        const n = f.scheduler.frames.at(-1)!;
        if (n.kind !== "operation") throw Error("Missing notice");
        n.continuation = true;
      }
      expect(() => reload(f)).toThrow();
    },
  );
  it("rejects extra fields in the private sink instead of leaking them through a view", () => {
    const f = fixture();
    start(f);
    Object.assign(f.game.generalPreshowNotices[0], { hiddenGeneral: "secret" });
    expect(() => generalPreshowView(f.game, "a")).toThrow("notice");
  });
  it.each(["turn-broken", "stage-change", "game-over"] as const)(
    "retains committed work during injected interruption %s",
    (reason) => {
      for (const count of [0, 1, 2]) {
        const f = fixture(1);
        start(f);
        for (
          let i = 0;
          f.game.generalPreshowNotices.length < count && i < 100;
          i++
        ) {
          reload(f);
          expect(continueTriggerWork(f.scheduler, f.game, f.rules)).toBe(true);
        }
        // Trusted test injection at a cooperative boundary, not a native skill throw.
        f.scheduler.interruption = {
          id: `interruption-${f.scheduler.nextId++}`,
          reason,
          eventId: f.scheduler.frames.at(-1)!.id,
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
  it("composes real RoundStart/question/reveal/preshow with fixture remaining package adapters", () => {
    const f = fixture(1);
    f.game.displayedGenerals.a = { head: "anjiang", deputy: "anjiang" };
    f.game.playerPhases.a = "round-start";
    f.rules.validateEvent = (_g, e) => {
      if (
        !["EventPhaseProceeding", "ChoiceMade", "GeneralShown"].includes(e.name)
      )
        throw Error("Unexpected event");
    };
    f.rules.skills = [createPhaseBodyRule()];
    f.rules.operations!.push(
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
        change: () => ({ name: "fixture-package", data: null }),
        skills: () => ({ name: "fixture-package", data: null }),
        notify: () => ({ name: "fixture-package", data: null }),
        filter: () => ({ name: "fixture-package", data: null }),
        saveShow: {
          validateChild: (c, op) => {
            if (c.stage === "preshown") {
              const d = op.data;
              if (
                op.name !== "general-preshow" ||
                !d ||
                typeof d !== "object" ||
                Array.isArray(d) ||
                Object.keys(d).length !== 3 ||
                d.target !== c.target ||
                d.head !== c.head ||
                d.enabled !== true
              )
                throw Error("Wrong preshow mapping");
            } else if (op.name !== "fixture-package" || op.data !== null)
              throw Error("Wrong fixture mapping");
          },
        },
      }),
      {
        name: "fixture-package",
        validateSave: (_g, frame) => {
          if (frame.continuation !== null) throw Error("Invalid fixture");
        },
        validateResult: (_g, r) => {
          if (r.value !== null) throw Error("Invalid fixture result");
        },
        run: () => ({ kind: "return", value: null }),
      },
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
    for (let i = 0; i < 300; i++) {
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
    expect(f.game.ownedSkills.a).toEqual({
      head: { shared: true, fixed: false },
      deputy: { shared: true, other: true },
    });
    expect(generalPreshowView(f.game, "a")).toEqual([
      {
        kind: "update-preshow",
        target: "a",
        skills: { fixed: false, shared: true, other: false },
      },
      { kind: "update-skill", target: "a" },
      {
        kind: "update-preshow",
        target: "a",
        skills: { fixed: false, shared: true, other: true },
      },
      { kind: "update-skill", target: "a" },
    ]);
  });
});
