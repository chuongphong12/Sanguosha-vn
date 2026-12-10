import { describe, expect, it } from "vitest";
import {
  createPhaseCleanupOperations,
  createPhaseCleanupRule,
} from "../../src/game/hegemony/phase-cleanup";
import {
  createMarkCleanupOperations,
  type PhaseStateNotice,
} from "../../src/game/hegemony/phase-state";
import { createPhaseOperations } from "../../src/game/hegemony/phases";
import { createNormalTurnOperations } from "../../src/game/hegemony/turn-order";
import { createTriggerSaveCodec } from "../../src/game/hegemony/scheduler-save";
import {
  continueTriggerWork,
  createTriggerScheduler,
  dispatchTriggerEvent,
  dispatchTriggerOperation,
  resumeTriggerPrompt,
  type TriggerData,
  type TriggerOperation,
  type TriggerRegistry,
} from "../../src/game/hegemony/scheduler";
import { setup } from "./composed-turn-support";

function setupEndCleanupSave() {
  let room = Object.assign(setup().game, {
    cleanupNotices: [] as TriggerData[],
  });
  room.playerHistory.a = { Slash: 2, Analeptic: 1 };
  room.playerMarks.a["test-phase"] = 3;
  room.playerMarks.a["z-phase"] = 4;
  room.playerMarks.a.multi_kill_count = 2;
  room.playerIntMarks.a["test-phase"] = [7];
  room.playerStringMarks.a["test-phase"] = ["skill"];
  const notice = (data: PhaseStateNotice): TriggerOperation => ({
    name: "fixture-end-cleanup-notice",
    data,
  });
  let noticeCalls = 0;
  const presentation = {
    notify: (data: PhaseStateNotice) => {
      noticeCalls++;
      return notice(data);
    },
    validateNoticeSave: (
      operation: Readonly<TriggerOperation>,
      expected: Readonly<PhaseStateNotice>,
    ) => {
      expect(operation).toEqual(notice(expected));
    },
  };
  const registry: TriggerRegistry<typeof room> = {
    version: "phase-end-recovery-fixture",
    unwind: true,
    stepBudget: 1,
    validateEvent: (game, event) => {
      if (
        !event.target ||
        !game.seatOrder.includes(event.target) ||
        ![
          "EventPhaseEnd",
          "EventPhaseStart",
          "EventPhaseChanging",
          "TurnBroken",
        ].includes(event.name)
      )
        throw Error("Invalid fixture cleanup event");
    },
    skills: [
      { ...createPhaseCleanupRule<typeof room>(), events: ["EventPhaseEnd"] },
    ],
    operations: [
      ...createNormalTurnOperations<typeof room>(),
      ...createPhaseOperations<typeof room>({ notify: () => null }),
      ...createPhaseCleanupOperations<typeof room>({
        ...presentation,
        skillExists: () => false,
        hasSkill: () => false,
        imperialCard: () => null,
      }).filter((handler) =>
        ["phase-cleanup", "phase-end-cleanup"].includes(handler.name),
      ),
      ...createMarkCleanupOperations<typeof room>(presentation),
      {
        name: "fixture-end-cleanup-notice",
        run: ({ game, operation, continuation }) => {
          if (continuation === true) return { kind: "return", value: null };
          game.cleanupNotices.push(operation.data);
          return {
            kind: "prompt",
            actor: "a",
            choices: ["ack"],
            canCancel: false,
            continuation: true,
          };
        },
        validateSave: (_game, frame) => {
          if (frame.continuation !== null && frame.continuation !== true)
            throw Error("Invalid fixture notice");
        },
        validateResult: (_game, result) => {
          if (result.value !== null) throw Error("Invalid fixture result");
        },
      },
    ],
  };
  let scheduler = createTriggerScheduler(room.seatOrder, registry.version);
  const read = createTriggerSaveCodec(registry).read;
  function run(recover: boolean | "numeric", inspect?: () => void) {
    expect(
      recover
        ? dispatchTriggerOperation(
            scheduler,
            room,
            registry,
            recover === "numeric"
              ? {
                  name: "clear-numeric-marks",
                  data: { target: "a", suffix: "-phase" },
                }
              : { name: "recover-normal-turn", data: null },
            "a",
          )
        : dispatchTriggerEvent(
            scheduler,
            room,
            registry,
            { name: "EventPhaseEnd", target: "a", data: null },
            "a",
          ),
    ).toBe(true);
    for (let step = 0; ; step++) {
      expect(step).toBeLessThan(400);
      const saved = JSON.parse(JSON.stringify({ room, scheduler })) as {
        room: typeof room;
        scheduler: typeof scheduler;
      };
      room = saved.room;
      const calls = noticeCalls;
      scheduler = read(saved.scheduler, room);
      expect(noticeCalls).toBe(calls);
      inspect?.();
      if (!scheduler.frames.length) return;
      const prompt = scheduler.prompt;
      expect(
        prompt
          ? resumeTriggerPrompt(scheduler, room, registry, prompt.actor, {
              id: prompt.id,
              choice: "ack",
            })
          : continueTriggerWork(scheduler, room, registry),
      ).toBe(true);
    }
  }
  return {
    run,
    read,
    get room() {
      return room;
    },
    get scheduler() {
      return scheduler;
    },
  };
}

describe("phase-end cleanup and mark sweep recovery", () => {
  it.each([false, true])(
    "replays no effects while loading a real cleanup stack (recovery %s)",
    (recover) => {
      const f = setupEndCleanupSave();
      f.room.playerPhases.a = recover ? "play" : "finish";
      f.run(recover);
      expect(f.room.playerHistory.a.Analeptic).toBeUndefined();
      expect(f.room.playerHistory.a.Slash).toBe(recover ? undefined : 2);
      expect(f.room.playerMarks.a["test-phase"]).toBe(0);
      expect(f.room.playerMarks.a["z-phase"]).toBe(0);
      expect(f.room.playerIntMarks.a["test-phase"]).toEqual([]);
      expect(f.room.playerStringMarks.a["test-phase"]).toEqual([]);
      expect(f.room.playerMarks.a.multi_kill_count).toBe(recover ? 2 : 0);
      const notices = f.room.cleanupNotices.filter(
        (n) =>
          n !== null &&
          typeof n === "object" &&
          !Array.isArray(n) &&
          n.name === "test-phase",
      );
      expect(notices).toHaveLength(3);
      if (recover) expect(f.room.currentPlayer).toBe("b");
    },
  );

  it("rejects a changed captured seat order and a substituted mark notice", () => {
    const f = setupEndCleanupSave();
    f.room.playerPhases.a = "finish";
    let checked = false;
    let checkedOccurrence = false;
    f.run(false, () => {
      if (!checkedOccurrence) {
        const pending = structuredClone(f.scheduler);
        const root = pending.frames[0];
        if (
          root?.kind === "event" &&
          !root.selected &&
          root.candidates.length
        ) {
          const candidate = root.candidates[0];
          candidate.occurrence = "unexpected";
          candidate.key = JSON.stringify([
            candidate.skill,
            null,
            null,
            null,
            "a",
            "unexpected",
          ]);
          expect(() => f.read(pending, f.room)).toThrow(
            "Invalid saved phase cleanup occurrence",
          );
          checkedOccurrence = true;
        }
      }
      if (checked || !f.scheduler.prompt) return;
      const changed = structuredClone(f.scheduler);
      const sweep = changed.frames.find(
        (frame) =>
          frame.kind === "operation" &&
          frame.operation.name === "clear-player-marks",
      );
      if (!sweep || !sweep.continuation) return;
      const end = changed.frames.find(
        (frame) =>
          frame.kind === "operation" &&
          frame.operation.name === "phase-end-cleanup",
      )!;
      const original = structuredClone(end.continuation);
      Object.assign(end.continuation!, { players: ["a", "c", "b"] });
      expect(() => f.read(changed, f.room)).toThrow(
        "Invalid saved phase-end recipients",
      );
      end.continuation = original;
      const marks = sweep.continuation as { names: string[] };
      const capturedNames = [...marks.names];
      marks.names = marks.names.filter((name) => name !== "z-phase");
      expect(() => f.read(changed, f.room)).toThrow("Invalid saved mark order");
      marks.names = capturedNames;
      const leaf = changed.frames.at(-1)!;
      if (leaf.kind !== "operation") throw Error("Expected mark notice");
      Object.assign(leaf.operation.data!, { name: "unrelated" });
      expect(() => f.read(changed, f.room)).toThrow();
      checked = true;
    });
    expect(checked).toBe(true);
    expect(checkedOccurrence).toBe(true);
  });

  it("restores a numeric-only sweep and preserves typed marks", () => {
    const f = setupEndCleanupSave();
    f.run("numeric");
    expect(f.room.playerMarks.a["test-phase"]).toBe(0);
    expect(f.room.playerMarks.a["z-phase"]).toBe(0);
    expect(f.room.playerIntMarks.a["test-phase"]).toEqual([7]);
    expect(f.room.playerStringMarks.a["test-phase"]).toEqual(["skill"]);
  });
});
