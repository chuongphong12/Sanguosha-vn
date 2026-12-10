import { describe, expect, it, vi } from "vitest";
import { createBattleSaveReader } from "../../src/game/hegemony/match-battle-save";
import { createMatchTurn } from "../../src/game/hegemony/match-turn";
import {
  createTriggerScheduler,
  resumeTriggerPrompt,
  type TriggerRegistry,
} from "../../src/game/hegemony/scheduler";
import { setup } from "./composed-turn-support";

function fixture(interrupt = false) {
  const room = setup().game;
  room.gameResult = null;
  const run = vi.fn<
    NonNullable<TriggerRegistry<typeof room>["operations"]>[number]["run"]
  >(({ game, continuation }) => {
    if (interrupt) return { kind: "interrupt", reason: "stage-change" };
    if (continuation === null)
      return {
        kind: "prompt",
        actor: "a",
        choices: ["ack"],
        canCancel: false,
        continuation: "awaiting",
      };
    game.gameResult = "done";
    return { kind: "return", value: "finished" };
  });
  const registry: TriggerRegistry<typeof room> = {
    version: "fixture:battle",
    unwind: true,
    stepBudget: 10,
    skills: [],
    validateEvent: () => {
      throw Error("Unexpected fixture event");
    },
    operations: [
      {
        name: "normal-turn-step",
        run,
        validateSave: (_room, frame, _interruption, prompt) => {
          if (
            frame.continuation !== "awaiting" ||
            prompt?.actor !== "a" ||
            prompt.choices.length !== 1 ||
            prompt.choices[0].id !== "ack"
          )
            throw Error("Invalid fixture continuation");
        },
        validateResult: (_room, completion) => {
          if (completion.value !== "finished")
            throw Error("Invalid fixture result");
        },
      },
      {
        name: "recover-normal-turn",
        run: () => ({ kind: "return", value: "recovered" }),
        validateSave: () => {
          throw Error("Unexpected fixture recovery frame");
        },
        validateResult: (_room, completion) => {
          if (completion.value !== "recovered")
            throw Error("Invalid fixture recovery");
        },
      },
    ],
  };
  const identity = {
    rulesVersion: "hegemony-ce4e62b" as const,
    contentVersion: "fixture",
    registryVersion: "fixture",
    startupSettings: {
      image: false,
      viewDeputy: false,
      mode: "fixture",
      luckLimit: 0,
    },
    startupGlobals: ["fixture-global"],
  };
  const trustedRoom = structuredClone(room);
  const readRoom = vi.fn((value: unknown) => {
    if (
      value === null ||
      typeof value !== "object" ||
      Object.getOwnPropertySymbols(value).length > 0
    )
      throw Error("Invalid fixture Room");
    expect(value).toEqual(trustedRoom);
    return trustedRoom;
  });
  const read = createBattleSaveReader(registry, identity, [0, 1], readRoom);
  const owner = createMatchTurn(registry);
  const match = {
    ...identity,
    schemaVersion: "hegemony-match-v3" as const,
    phase: "battle" as const,
    startup: { stage: "complete" as const },
    battleSettings: {
      registryVersion: registry.version,
      stepBudget: 10,
      physicalIds: [0, 1],
    },
    room,
    scheduler: createTriggerScheduler(room.seatOrder, registry.version),
    turn: { stage: "normal" as const, waiting: false },
  };
  owner.advance(match);
  return { match, owner, registry, read, readRoom, run, trustedRoom };
}

describe("internal battle restore boundary", () => {
  it("restores a detached pending decision and resumes the same root once", () => {
    const f = fixture();
    const saved = JSON.parse(JSON.stringify(f.match)) as typeof f.match;
    const restored = f.read(saved);
    expect(restored).toEqual(saved);
    expect(f.owner.advance(restored)).toBe(false);
    expect(f.run).toHaveBeenCalledTimes(1);
    const prompt = restored.scheduler.prompt!;
    expect(
      resumeTriggerPrompt(
        restored.scheduler,
        restored.room,
        f.registry,
        prompt.actor,
        {
          id: prompt.id,
          choice: "ack",
        },
      ),
    ).toBe(true);
    expect(f.owner.advance(restored)).toBe(true);
    expect(restored.turn).toEqual({ stage: "finished" });
    expect(f.run).toHaveBeenCalledTimes(2);
    expect(saved.scheduler.prompt).toEqual(prompt);
    expect(f.trustedRoom.gameResult).toBeNull();
  });

  it.each([
    { phase: "room" },
    { contentVersion: "older" },
    { startupGlobals: [] },
    { startup: { stage: "complete", pending: true } },
    {
      battleSettings: {
        registryVersion: "fixture:battle",
        stepBudget: 11,
        physicalIds: [0, 1],
      },
    },
    {
      battleSettings: {
        registryVersion: "fixture:battle",
        stepBudget: 10,
        physicalIds: [1, 0],
      },
    },
    { turn: { stage: "normal", waiting: true, unexpected: true } },
  ])("rejects invalid envelope or cursor %j before reading Room", (patch) => {
    const f = fixture();
    expect(() => f.read({ ...f.match, ...patch })).toThrow(
      "Invalid battle save",
    );
    expect(f.readRoom).not.toHaveBeenCalled();
    expect(f.run).toHaveBeenCalledTimes(1);
  });

  it("rejects invalid continuation and a cursor that disagrees with the root", () => {
    const f = fixture();
    const corrupt = structuredClone(f.match);
    const root = corrupt.scheduler.frames[0];
    if (root.kind !== "operation") throw Error("Expected fixture operation");
    root.continuation = "bad";
    expect(() => f.read(corrupt)).toThrow("Invalid fixture continuation");
    expect(() =>
      f.read({ ...f.match, turn: { stage: "recovery", waiting: true } }),
    ).toThrow("Invalid match turn root/boundary");
    expect(f.run).toHaveBeenCalledTimes(1);
  });

  it("lets the profile reject malformed Room data before cloning can normalize it", () => {
    const f = fixture();
    const room = { ...f.match.room, [Symbol("extra")]: "invalid" };
    expect(() => f.read({ ...f.match, room })).toThrow("Invalid fixture Room");
    expect(f.run).toHaveBeenCalledTimes(1);
  });

  it("round-trips a fault after an operation interruption and unwind", () => {
    const f = fixture(true);
    expect(f.owner.advance(f.match)).toBe(true);
    expect(f.owner.advance(f.match)).toBe(true);
    const saved = JSON.parse(JSON.stringify(f.match));
    expect(saved.turn).toMatchObject({
      stage: "fault",
      interruption: { eventId: "operation-1", reason: "stage-change" },
    });
    expect(f.read(saved)).toEqual(saved);
    saved.turn.interruption.id = "interruption-9999";
    expect(() => f.read(saved)).toThrow("Invalid battle save fault identity");
    expect(f.run).toHaveBeenCalledTimes(1);
  });
});
