import type { BattleHandoff } from "./match-handoff";
import { createMatchTurn, type MatchTurn, type TurnMatch } from "./match-turn";
import type { TriggerRegistry } from "./scheduler";
import { createTriggerSaveCodec } from "./scheduler-save";
import type { NormalTurnGame } from "./turn-order";

type BattleIdentity = Pick<
  BattleHandoff,
  | "rulesVersion"
  | "contentVersion"
  | "registryVersion"
  | "startupSettings"
  | "startupGlobals"
>;
type BattleSave<G extends NormalTurnGame> = BattleIdentity &
  TurnMatch<G> &
  Pick<BattleHandoff, "schemaVersion" | "phase" | "startup" | "battleSettings">;
type Fault = Extract<MatchTurn, { stage: "fault" }>;
type SavedTurn =
  Exclude<MatchTurn, Fault> | (Fault & { interruption: { id: string } });

function hasFields<K extends string>(
  value: unknown,
  fields: readonly K[],
): value is Record<K, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value)) &&
    Reflect.ownKeys(value).length === fields.length &&
    fields.every((key) => Object.prototype.hasOwnProperty.call(value, key))
  );
}

function sameList(value: unknown, expected: readonly (number | string)[]) {
  return (
    Array.isArray(value) &&
    Reflect.ownKeys(value).length === expected.length + 1 &&
    value.length === expected.length &&
    expected.every(
      (entry, index) =>
        Object.prototype.hasOwnProperty.call(value, index) &&
        value[index] === entry,
    )
  );
}

function readTurn(value: unknown): SavedTurn {
  if (hasFields(value, ["stage"]) && value.stage === "finished")
    return { stage: "finished" };
  if (
    hasFields(value, ["stage", "waiting"]) &&
    (value.stage === "normal" || value.stage === "recovery") &&
    typeof value.waiting === "boolean"
  )
    return { stage: value.stage, waiting: value.waiting };
  if (
    hasFields(value, ["stage", "reason", "interruption"]) &&
    value.stage === "fault" &&
    (value.reason === "stage-change" ||
      value.reason === "game-over-without-result") &&
    hasFields(value.interruption, ["reason", "id", "eventId"])
  ) {
    const { reason, id, eventId } = value.interruption;
    if (
      (reason === "stage-change" || reason === "game-over") &&
      typeof id === "string" &&
      /^interruption-[1-9][0-9]*$/.test(id) &&
      typeof eventId === "string" &&
      /^(?:event|operation)-[1-9][0-9]*$/.test(eventId)
    )
      return {
        stage: "fault",
        reason: value.reason,
        interruption: { reason, id, eventId },
      };
  }
  throw Error("Invalid battle save turn cursor");
}

/** Internal restore for opt-in battle profiles. The Room decoder must validate its
 * input as supplied without mutating it. The returned snapshot is detached.
 */
export function createBattleSaveReader<G extends NormalTurnGame>(
  registry: TriggerRegistry<G>,
  identity: BattleIdentity,
  physicalIds: readonly number[],
  readRoom: (value: unknown) => G,
) {
  const owner = createMatchTurn(registry);
  const readScheduler = createTriggerSaveCodec(registry).read;
  const expected: BattleIdentity = {
    rulesVersion: identity.rulesVersion,
    contentVersion: identity.contentVersion,
    registryVersion: identity.registryVersion,
    startupSettings: {
      image: identity.startupSettings.image,
      viewDeputy: identity.startupSettings.viewDeputy,
      mode: identity.startupSettings.mode,
      luckLimit: identity.startupSettings.luckLimit,
    },
    startupGlobals: [...identity.startupGlobals],
  };
  const battleSettings = {
    registryVersion: registry.version,
    stepBudget: registry.stepBudget!,
    physicalIds: [...physicalIds],
  };

  return (value: unknown): BattleSave<G> => {
    if (
      !hasFields(value, [
        "schemaVersion",
        "phase",
        "rulesVersion",
        "contentVersion",
        "registryVersion",
        "startupSettings",
        "startupGlobals",
        "startup",
        "battleSettings",
        "room",
        "scheduler",
        "turn",
      ]) ||
      value.schemaVersion !== "hegemony-match-v3" ||
      value.phase !== "battle" ||
      value.rulesVersion !== expected.rulesVersion ||
      value.contentVersion !== expected.contentVersion ||
      value.registryVersion !== expected.registryVersion ||
      !sameList(value.startupGlobals, expected.startupGlobals) ||
      !hasFields(value.startup, ["stage"]) ||
      value.startup.stage !== "complete" ||
      !hasFields(value.startupSettings, [
        "image",
        "viewDeputy",
        "mode",
        "luckLimit",
      ]) ||
      value.startupSettings.image !== expected.startupSettings.image ||
      value.startupSettings.viewDeputy !==
        expected.startupSettings.viewDeputy ||
      value.startupSettings.mode !== expected.startupSettings.mode ||
      value.startupSettings.luckLimit !== expected.startupSettings.luckLimit ||
      !hasFields(value.battleSettings, [
        "registryVersion",
        "stepBudget",
        "physicalIds",
      ]) ||
      value.battleSettings.registryVersion !== battleSettings.registryVersion ||
      value.battleSettings.stepBudget !== battleSettings.stepBudget ||
      !sameList(value.battleSettings.physicalIds, battleSettings.physicalIds)
    )
      throw Error("Invalid battle save envelope");

    const turn = readTurn(value.turn);
    const room = structuredClone(readRoom(value.room));
    const scheduler = readScheduler(value.scheduler, room);
    if (turn.stage === "fault") {
      const { id, eventId } = turn.interruption;
      const serial = (key: string) => Number(key.split("-").at(-1));
      if (serial(eventId) >= serial(id) || serial(id) >= scheduler.nextId)
        throw Error("Invalid battle save fault identity");
    }
    const candidate: BattleSave<G> = {
      ...structuredClone(expected),
      schemaVersion: value.schemaVersion,
      phase: value.phase,
      startup: { stage: value.startup.stage },
      battleSettings: structuredClone(battleSettings),
      room,
      scheduler,
      turn,
    };
    owner.validate(candidate);
    return candidate;
  };
}
