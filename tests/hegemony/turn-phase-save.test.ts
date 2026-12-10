import { describe, expect, it } from "vitest";
import {
  createPhaseOperations,
  insertPhase,
  readPhase,
} from "../../src/game/hegemony/phases";
import {
  createTurnStartOperations,
  createTurnStartRule,
} from "../../src/game/hegemony/turn-start";
import { createNormalTurnOperations } from "../../src/game/hegemony/turn-order";
import { createTriggerSaveCodec } from "../../src/game/hegemony/scheduler-save";
import {
  continueTriggerWork,
  createTriggerScheduler,
  dispatchTriggerOperation,
  resumeTriggerPrompt,
  unwindTriggerInterruption,
  type TriggerData,
  type TriggerOperation,
  type TriggerRegistry,
} from "../../src/game/hegemony/scheduler";
import { setup } from "./composed-turn-support";

function setupPhaseRecovery(faceDown = false, interruptPhase = false) {
  let room = Object.assign(setup().game, { notices: [] as TriggerData[] });
  room.gameResult = null;
  room.faceUp.a = !faceDown;
  room.cardResources.roomTags.FirstRound = true;
  const operation = (data: TriggerData): TriggerOperation => ({
    name: "fixture-phase-notice",
    data,
  });
  let presentationCalls = 0;
  const registry: TriggerRegistry<typeof room> = {
    version: "phase-owner-save-fixture",
    stepBudget: 1,
    unwind: true,
    validateEvent: (game, event) => {
      if (!event.target || !game.seatOrder.includes(event.target))
        throw Error("Invalid fixture event target");
      if (
        event.name === "EventPhaseChanging" ||
        event.name === "EventPhaseSkipping"
      ) {
        const data = event.data;
        if (!data || typeof data !== "object" || Array.isArray(data))
          throw Error("Invalid fixture phase event");
        readPhase(data.from);
        readPhase(data.to);
      } else if (
        ![
          "TurnStart",
          "TurnedOver",
          "EventPhaseStart",
          "EventPhaseProceeding",
          "EventPhaseEnd",
        ].includes(event.name) ||
        event.data !== null
      )
        throw Error("Invalid fixture event");
    },
    skills: [
      createTurnStartRule(),
      {
        id: "insert-fixture-phase",
        rule: true,
        priority: 10,
        events: ["EventPhaseChanging"],
        validateSave: () => {},
        effect: ({ game, event }) => {
          const data = event.data as { from: string; to: string };
          if (data.to === "round-start")
            insertPhase(game, event.target!, "judge");
          if (data.to === "finish") data.to = "start";
          return { kind: "done", value: data.to === "draw" };
        },
      },
      {
        id: "break-fixture-phase",
        rule: true,
        priority: 10,
        events: ["EventPhaseProceeding"],
        validateSave: () => {},
        effect: ({ game, event }) =>
          interruptPhase && game.playerPhases[event.target!] === "play"
            ? { kind: "interrupt", reason: "turn-broken" }
            : { kind: "done", value: false },
      },
    ],
    operations: [
      ...createNormalTurnOperations<typeof room>(),
      ...createTurnStartOperations<typeof room>({
        battleRoyal: true,
        playerCount: 3,
        notify: (notice) => {
          presentationCalls++;
          return operation(notice);
        },
        validateNoticeSave: (saved, notice) => {
          expect(saved).toEqual(operation(notice));
        },
      }),
      ...createPhaseOperations<typeof room>({
        notify: (target, phase) => {
          presentationCalls++;
          return operation({ kind: "phase", target, phase });
        },
        validateNoticeSave: (saved, target, phase) => {
          expect(saved).toEqual(operation({ kind: "phase", target, phase }));
        },
      }),
      {
        name: "free-chain",
        run: () => ({ kind: "return", value: null }),
        validateSave: (_game, frame) => {
          if (frame.continuation !== null)
            throw Error("Invalid fixture free chain");
        },
        validateResult: (_game, result) => {
          if (result.value !== null) throw Error("Invalid fixture result");
        },
      },
      {
        name: "fixture-phase-notice",
        run: ({ game, operation: request, continuation }) => {
          if (continuation === null) {
            game.notices.push(request.data);
            return {
              kind: "prompt",
              actor: "a",
              choices: ["ack"],
              canCancel: false,
              continuation: true,
            };
          }
          return { kind: "return", value: null };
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
  const read = createTriggerSaveCodec(registry).read;
  let scheduler = createTriggerScheduler(room.seatOrder, registry.version);
  function start(op: TriggerOperation) {
    expect(
      dispatchTriggerOperation(
        scheduler,
        room,
        registry,
        op,
        room.currentPlayer,
      ),
    ).toBe(true);
  }
  function drain(inspect?: () => void) {
    for (let step = 0; ; step++) {
      expect(step).toBeLessThan(4000);
      const saved = JSON.parse(JSON.stringify({ room, scheduler })) as {
        room: typeof room;
        scheduler: typeof scheduler;
      };
      room = saved.room;
      const calls = presentationCalls;
      scheduler = read(saved.scheduler, room);
      expect(presentationCalls).toBe(calls);
      inspect?.();
      if (scheduler.operationCompletion || scheduler.unwindCompletion) return;
      if (scheduler.interruption) {
        expect(
          unwindTriggerInterruption(
            scheduler,
            room,
            registry,
            scheduler.interruption,
          ),
        ).toBe(true);
        continue;
      }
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
    start,
    drain,
    read,
    get room() {
      return room;
    },
    get scheduler() {
      return scheduler;
    },
  };
}

describe("TurnStart and phase-owner save codecs", () => {
  it("rejects an inactive exit substituted for the start of an active phase", () => {
    const f = setupPhaseRecovery();
    f.room.playerPhases.a = "play";
    f.start({ name: "execute-phase", data: { target: "a" } });
    const altered = structuredClone(f.scheduler);
    Object.assign(altered.frames[0].continuation!, { stage: 7 });
    expect(() => f.read(altered, f.room)).toThrow("Invalid saved phase start");
    f.drain();
  });

  it("rejects truncated round recipients and corrupted queued phase changes", () => {
    const f = setupPhaseRecovery();
    f.start({ name: "normal-turn-step", data: null });
    let roundRejected = false;
    let phaseRejected = false;
    f.drain(() => {
      const altered = structuredClone(f.scheduler);
      const marks = altered.frames.find(
        (frame) =>
          frame.kind === "operation" &&
          frame.operation.name === "enter-battle-royal",
      );
      if (marks && !roundRejected) {
        const c = marks.continuation as {
          stage: number;
          index: number;
          players: string[];
        } | null;
        if (c?.stage === 4 && c.index < c.players.length) {
          c.players.pop();
          expect(() => f.read(altered, f.room)).toThrow(
            "Invalid saved BattleRoyal recipients",
          );
          roundRejected = true;
        }
      }
      const play = altered.frames.find(
        (frame) =>
          frame.kind === "operation" && frame.operation.name === "play-phases",
      );
      if (play && !phaseRejected) {
        const c = play.continuation as {
          stage: number;
          data: { to: string };
          skip: boolean;
        } | null;
        if (c?.stage === 2) {
          const room = structuredClone(f.room);
          room.phaseQueues.a.phases = [];
          expect(() => f.read(altered, room)).toThrow(
            "Invalid saved play-phases cursor",
          );
          const to = c.data.to;
          c.data.to = "not-active";
          expect(() => f.read(altered, f.room)).toThrow(
            "Invalid saved phase change outcome",
          );
          c.data.to = to;
          c.skip = !c.skip;
          expect(() => f.read(altered, f.room)).toThrow(
            "Invalid saved phase change outcome",
          );
          phaseRejected = true;
        }
      }
    });
    expect(roundRejected && phaseRejected).toBe(true);
  });

  it.each([false, true])(
    "restores the real turn stack and notices once (face down: %s)",
    (faceDown) => {
      const f = setupPhaseRecovery(faceDown);
      f.start({ name: "normal-turn-step", data: null });
      f.drain();
      expect(f.scheduler.operationCompletion?.value).toBe("turn");
      expect(f.room.playerMarks.a.Global_TurnCount).toBe(1);
      expect(f.room.faceUp.a).toBe(true);
      expect(
        f.room.notices.filter(
          (notice) => (notice as { kind: string }).kind === "hand-counts",
        ),
      ).toHaveLength(1);
      expect(
        f.room.phaseQueues.a.phases.filter((phase) => phase === "judge"),
      ).toHaveLength(faceDown ? 0 : 2);
      expect(
        f.room.phaseQueues.a.phases.filter((phase) => phase === "start"),
      ).toHaveLength(faceDown ? 0 : 2);
    },
  );

  it("rejects a substituted change-phase child and keeps its legitimate shifted queue", () => {
    const f = setupPhaseRecovery();
    f.room.playerPhases.a = "play";
    f.room.phaseQueues.a = {
      phases: ["play"],
      states: [{ phase: "play", finished: false }],
      index: 0,
    };
    f.start({
      name: "change-phase",
      data: { target: "a", from: "play", to: "not-active" },
    });
    let rejected = false;
    f.drain(() => {
      if (rejected || !f.scheduler.prompt) return;
      const altered = structuredClone(f.scheduler);
      const child = altered.frames[1];
      if (child.kind !== "operation") throw Error("Expected phase notice");
      child.operation.data = {
        kind: "phase",
        target: "b",
        phase: "not-active",
      };
      expect(() => f.read(altered, f.room)).toThrow();
      rejected = true;
    });
    expect(rejected).toBe(true);
    expect(f.room.phaseQueues.a.phases).toEqual([]);
    expect(f.room.phaseQueues.a.states).toHaveLength(1);
  });

  it("restores each unwind boundary after an interruption inside an actual phase", () => {
    const f = setupPhaseRecovery(false, true);
    f.start({ name: "normal-turn-step", data: null });
    let rejected = false;
    f.drain(() => {
      if (!f.scheduler.interruption || rejected) return;
      const altered = structuredClone(f.scheduler);
      const phase = altered.frames.find(
        (frame) =>
          frame.kind === "operation" &&
          frame.operation.name === "execute-phase",
      );
      if (!phase) throw Error("Expected active phase owner");
      Object.assign(phase.continuation!, { stage: 5 });
      expect(() => f.read(altered, f.room)).toThrow(
        "Invalid saved turn/phase event",
      );
      rejected = true;
    });
    expect(rejected).toBe(true);
    expect(f.scheduler.unwindCompletion?.reason).toBe("turn-broken");
    expect(f.scheduler.frames).toEqual([]);
    expect(f.room.playerPhases.a).toBe("play");
  });
});
