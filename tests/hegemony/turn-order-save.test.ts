import { describe, expect, it } from "vitest";
import {
  createMatchTurn,
  type TurnMatch,
} from "../../src/game/hegemony/match-turn";
import { createNormalTurnOperations } from "../../src/game/hegemony/turn-order";
import { createTriggerSaveCodec } from "../../src/game/hegemony/scheduler-save";
import {
  createTriggerScheduler,
  resumeTriggerPrompt,
  type TriggerRegistry,
} from "../../src/game/hegemony/scheduler";
import { setup } from "./composed-turn-support";

function setupTurnSave(stage: "normal" | "recovery", interrupt = false) {
  const room = Object.assign(setup().game, { trace: [] as string[] });
  room.gameResult = null;
  const registry: TriggerRegistry<typeof room> = {
    version: "turn-save-test",
    unwind: true,
    stepBudget: 1,
    validateEvent: (game, event) => {
      if (
        !["TurnStart", "TurnBroken"].includes(event.name) ||
        !event.target ||
        !game.seatOrder.includes(event.target) ||
        event.data !== null
      )
        throw Error("Invalid fixture event");
    },
    skills: [
      {
        id: "turn-observer",
        priority: 0,
        rule: true,
        events: ["TurnStart", "TurnBroken"],
        validateSave: (_room, frame, prompt) => {
          if (
            ![null, true].includes(frame.continuation as null | true) ||
            (prompt &&
              (prompt.actor !== frame.event.target ||
                prompt.choices[0].id !== "go"))
          )
            throw Error("Invalid observer");
        },
        effect: ({ game, event, continuation }) => {
          if (continuation === true) return { kind: "done", value: false };
          game.trace.push(event.name);
          if (interrupt && event.name === "TurnStart")
            return { kind: "interrupt", reason: "turn-broken" };
          return {
            kind: "prompt",
            actor: event.target!,
            choices: ["go"],
            canCancel: false,
            continuation: true,
          };
        },
      },
    ],
    operations: [
      ...createNormalTurnOperations<typeof room>(),
      ...["clear-player-marks", "phase-cleanup", "change-phase"].map(
        (
          name,
        ): NonNullable<TriggerRegistry<typeof room>["operations"]>[number] => ({
          name,
          validateSave: (_game, frame) => {
            if (frame.continuation !== null)
              throw Error("Invalid fixture operation");
          },
          validateResult: (_game, result) => {
            if (result.value !== null) throw Error("Invalid fixture result");
          },
          run: ({ game }) => {
            game.trace.push(name);
            if (name === "phase-cleanup") {
              game.alive.b = false;
              game.livingPlayers = game.livingPlayers.filter(
                (actor) => actor !== "b",
              );
              game.seats.c--;
            }
            if (name === "change-phase") game.playerPhases.a = "not-active";
            return { kind: "return", value: null };
          },
        }),
      ),
    ],
  };
  const match: TurnMatch<typeof room> = {
    room,
    scheduler: createTriggerScheduler(room.seatOrder, registry.version),
    turn: { stage, waiting: false },
  };
  const owner = createMatchTurn(registry);
  const read = createTriggerSaveCodec(registry).read;
  function restore() {
    const stored = JSON.parse(JSON.stringify(match)) as typeof match;
    const scheduler = read(stored.scheduler, stored.room);
    owner.validate({ ...stored, scheduler });
    Object.assign(match, stored, { scheduler });
  }
  function tick() {
    restore();
    const prompt = match.scheduler.prompt;
    expect(
      prompt
        ? resumeTriggerPrompt(
            match.scheduler,
            match.room,
            registry,
            prompt.actor,
            {
              id: prompt.id,
              choice: "go",
            },
          )
        : owner.advance(match),
    ).toBe(true);
  }
  function until(predicate: () => boolean) {
    for (let count = 0; !predicate(); count++) {
      expect(count).toBeLessThan(150);
      tick();
    }
    restore();
  }
  return { match, read, tick, until };
}

describe("normal turn save codecs", () => {
  it("restores an extra-turn prompt when its actor differs from the saved root actor", () => {
    const f = setupTurnSave("normal");
    f.match.room.turnOrder = { stage: "extra", anchor: "a" };
    f.match.room.cardResources.roomTags.ExtraTurnList = ["b"];
    f.until(() => f.match.scheduler.prompt !== null);
    expect(f.match.scheduler.frames[0].actors).toEqual(["a"]);
    expect(f.match.scheduler.prompt?.actor).toBe("b");
    f.tick();
    f.until(() => f.match.scheduler.operationCompletion?.value === "turn");
    expect(f.match.room.currentPlayer).toBe("b");
    expect(f.match.room.trace).toEqual(["TurnStart"]);
  });

  it("restores a pending TurnStart exactly once and a wrap across every cleanup boundary", () => {
    const f = setupTurnSave("normal");
    f.match.room.currentPlayer = "c";
    f.until(() => f.match.scheduler.prompt !== null);
    expect(f.match.scheduler.prompt?.actor).toBe("c");
    f.tick();
    f.until(
      () =>
        !f.match.scheduler.frames.length &&
        f.match.scheduler.operationCompletion?.value === "turn",
    );
    f.tick(); // Consume this turn's completed root.
    f.until(() => f.match.scheduler.frames.length === 2);
    const corrupt = structuredClone(f.match);
    Object.assign(corrupt.scheduler.frames[0].continuation!, { next: "b" });
    expect(() => f.read(corrupt.scheduler, corrupt.room)).toThrow(
      "Invalid saved normal turn advance",
    );
    const badChild = structuredClone(f.match);
    const marks = badChild.scheduler.frames[1];
    if (marks.kind !== "operation") throw Error("Expected round mark child");
    marks.operation.data = { target: "b", suffix: "-round" };
    expect(() => f.read(badChild.scheduler, badChild.room)).toThrow(
      "Invalid saved round mark child",
    );
    f.until(() => f.match.scheduler.operationCompletion?.value === "advanced");
    const badResult = structuredClone(f.match);
    badResult.room.turnOrder = { stage: "extra", anchor: "a" };
    expect(() => f.read(badResult.scheduler, badResult.room)).toThrow(
      "Invalid saved normal turn result",
    );
    f.tick();
    expect(f.match.room.currentPlayer).toBe("a");
    expect(f.match.room.trace).toEqual([
      "TurnStart",
      "clear-player-marks",
      "clear-player-marks",
      "clear-player-marks",
    ]);
  });

  it("restores every unwind/recovery boundary and retains the next actor captured before cleanup", () => {
    const f = setupTurnSave("normal", true);
    f.match.room.playerPhases.a = "play";
    f.until(() =>
      f.match.scheduler.frames.some(
        (frame) =>
          frame.kind === "operation" &&
          frame.operation.name === "phase-cleanup",
      ),
    );
    const corrupted = structuredClone(f.match);
    Object.assign(corrupted.scheduler.frames[0].continuation!, { next: "c" });
    expect(() => f.read(corrupted.scheduler, corrupted.room)).toThrow(
      "Invalid saved recovery advance",
    );
    Object.assign(corrupted.scheduler.frames[0].continuation!, {
      aliveAtSelection: [true, false, true],
    });
    expect(() => f.read(corrupted.scheduler, corrupted.room)).toThrow(
      "Invalid saved recovery advance",
    );
    f.until(() => f.match.scheduler.operationCompletion?.value === "recovered");
    f.tick();
    expect(f.match.room.currentPlayer).toBe("b");
    expect(f.match.room.alive.b).toBe(false);
    expect(f.match.room.playerPhases.a).toBe("not-active");
    expect(f.match.room.trace).toEqual([
      "TurnStart",
      "TurnBroken",
      "phase-cleanup",
      "change-phase",
    ]);
  });

  it("rejects altered initial data, root cursors, linked children and results", () => {
    const f = setupTurnSave("recovery");
    f.match.room.playerPhases.a = "play";
    f.until(() => f.match.scheduler.prompt !== null);
    const corruptions: ((value: typeof f.match) => void)[] = [
      ({ scheduler }) => {
        scheduler.frames[0].actors = ["b"];
      },
      ({ scheduler }) => {
        const root = scheduler.frames[0];
        if (root.kind === "operation") root.operation.data = false;
      },
      ({ scheduler }) => {
        scheduler.frames[0].continuation = {
          player: "a",
          next: null,
          aliveAtSelection: null,
          stage: 3,
        };
      },
      ({ scheduler }) => {
        scheduler.frames[0].continuation = {
          player: "b",
          next: null,
          aliveAtSelection: null,
          stage: 1,
        };
      },
      ({ scheduler }) => {
        const child = scheduler.frames[1];
        if (child.kind === "event") child.event.name = "TurnStart";
      },
    ];
    for (const corrupt of corruptions) {
      const value = structuredClone(f.match);
      corrupt(value);
      expect(() => f.read(value.scheduler, value.room)).toThrow(/Invalid/);
    }
    f.tick();
    f.until(() => f.match.scheduler.operationCompletion?.value === "recovered");
    const value = structuredClone(f.match);
    const badStage = structuredClone(value);
    badStage.room.turnOrder = { stage: "extra", anchor: "a" };
    expect(() => f.read(badStage.scheduler, badStage.room)).toThrow(
      "Invalid saved recovery result",
    );
    value.scheduler.operationCompletion!.value = "turn";
    expect(() => f.read(value.scheduler, value.room)).toThrow(
      "Invalid saved recovery result",
    );
  });
});
