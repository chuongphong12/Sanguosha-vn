import { readCardReference } from "./card-resources";
import { readDamage } from "./damage";
import { readDeathIdentity } from "./death";
import type { BattleRoom } from "./match-handoff";
import { matchStartupNotice } from "./match-notice";
import {
  createMatchGeneralCatalog,
  validateMatchRoomInventory,
  type MatchContent,
} from "./match-room";
import { LIMIT_METHODS } from "./phase-state";
import { readPhase } from "./phases";
import type { TriggerData } from "./scheduler";
import { readSlashInteger } from "./slash";

function record(value: unknown): value is Record<string, TriggerData> {
  return (
    value !== null &&
    typeof value === "object" &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  );
}

function json(
  value: unknown,
  active = new Set<object>(),
): value is TriggerData {
  if (value === null || typeof value === "boolean" || typeof value === "string")
    return true;
  if (typeof value === "number") return Number.isFinite(value);
  if ((!Array.isArray(value) && !record(value)) || active.has(value))
    return false;
  const keys = Reflect.ownKeys(value);
  const array = Array.isArray(value);
  if (
    array &&
    (Object.getPrototypeOf(value) !== Array.prototype ||
      keys.length !== value.length + 1)
  )
    return false;
  active.add(value);
  const valid = keys.every((key, index) => {
    if (array && key === "length") return true;
    if (typeof key !== "string" || (array && key !== String(index)))
      return false;
    const field = Object.getOwnPropertyDescriptor(value, key);
    return (
      field?.enumerable === true &&
      "value" in field &&
      json(field.value, active)
    );
  });
  active.delete(value);
  return valid;
}

function requireRoom(condition: unknown, section: string): asserts condition {
  if (!condition) throw Error(`Invalid battle Room ${section}`);
}

function text(value: unknown): value is string {
  return typeof value === "string";
}
const boolean = (value: unknown) => typeof value === "boolean";
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(text);
const integer = (value: TriggerData) => readSlashInteger(value) === value;
const values = (value: unknown, valid: (entry: TriggerData) => boolean) =>
  record(value) && Object.values(value).every(valid);
const owns = (value: object, key: PropertyKey) =>
  Object.prototype.hasOwnProperty.call(value, key);

function phaseQueue(value: TriggerData) {
  if (!record(value)) return false;
  const { phases, states, index } = value;
  // A standalone phase change shifts phases and retains the state ledger.
  return (
    Array.isArray(phases) &&
    Array.isArray(states) &&
    typeof index === "number" &&
    Number.isSafeInteger(index) &&
    index >= 0 &&
    phases.every((phase) => readPhase(phase) === phase) &&
    states.every(
      (state) =>
        record(state) &&
        readPhase(state.phase) === state.phase &&
        boolean(state.finished),
    )
  );
}

/** Validate the Room storage used by the battle owner. Package-specific tag and
 * continuation semantics still belong to the profile's save codecs.
 */
export function readBattleRoom(
  value: unknown,
  content: MatchContent,
): BattleRoom {
  requireRoom(json(value) && record(value), "JSON");
  const {
    seatOrder,
    livingPlayers,
    currentPlayer,
    turnOrder,
    cardZones,
    cardResources,
  } = value;
  requireRoom(
    strings(seatOrder) &&
      seatOrder.length >= 2 &&
      seatOrder.length <= 10 &&
      seatOrder.every(Boolean) &&
      new Set(seatOrder).size === seatOrder.length,
    "seat order",
  );
  const seated = (entry: unknown): entry is string =>
    text(entry) && seatOrder.includes(entry);
  const players = seatOrder;
  function perSeat(map: unknown, valid: (entry: TriggerData) => boolean) {
    return (
      record(map) &&
      Object.keys(map).length === players.length &&
      players.every((seat) => owns(map, seat) && valid(map[seat]))
    );
  }
  const nullableText = (entry: unknown) => entry === null || text(entry);
  requireRoom(
    seated(currentPlayer) &&
      nullableText(value.gameResult) &&
      (value.surrenderPlayer === null || seated(value.surrenderPlayer)) &&
      record(turnOrder) &&
      (turnOrder.stage === "regular"
        ? turnOrder.anchor === null
        : turnOrder.stage === "extra" && seated(turnOrder.anchor)),
    "turn order",
  );
  for (const field of [
    "alive",
    "faceUp",
    "removed",
    "chained",
    "scenarioRoleShown",
  ])
    requireRoom(perSeat(value[field], boolean), field);
  for (const field of ["seats", "hp", "maxHp"])
    requireRoom(perSeat(value[field], integer), field);
  const alive = value.alive as Record<string, TriggerData>;
  const seats = value.seats as Record<string, TriggerData>;
  requireRoom(
    strings(livingPlayers) &&
      new Set(livingPlayers).size === livingPlayers.length &&
      livingPlayers.every(
        (seat, index) =>
          seated(seat) && alive[seat] === true && seats[seat] === index + 1,
      ) &&
      seatOrder.every((seat) => alive[seat] === livingPlayers.includes(seat)),
    "living players",
  );
  requireRoom(
    perSeat(value.playerPhases, (phase) => readPhase(phase) === phase) &&
      perSeat(value.phaseQueues, phaseQueue),
    "phase queues",
  );
  for (const field of ["playerMarks", "playerHistory"])
    requireRoom(
      perSeat(value[field], (entry) => values(entry, integer)),
      field,
    );
  requireRoom(
    perSeat(value.playerIntMarks, (entry) =>
      values(entry, (list) => Array.isArray(list) && list.every(integer)),
    ),
    "player integer marks",
  );
  requireRoom(
    perSeat(value.playerStringMarks, (entry) => values(entry, strings)),
    "player string marks",
  );
  requireRoom(
    perSeat(
      value.cardLimitations,
      (entry) =>
        record(entry) &&
        Object.entries(entry).every(
          ([key, patterns]) =>
            LIMIT_METHODS.some((method) => method === key) && strings(patterns),
        ),
    ),
    "card limitations",
  );
  const catalog = value.generalCatalog;
  const definitions = Object.entries(createMatchGeneralCatalog(content));
  requireRoom(
    record(catalog) &&
      Object.keys(catalog).length === definitions.length &&
      definitions.every(([name, expected]) => {
        const actual = catalog[name];
        return (
          owns(catalog, name) &&
          record(actual) &&
          actual.kingdom === expected.kingdom &&
          actual.doubleKingdom === expected.doubleKingdom &&
          actual.lord === expected.lord
        );
      }),
    "general catalogue",
  );
  const knownGeneral = (name: TriggerData) => text(name) && owns(catalog, name);
  requireRoom(
    perSeat(value.playerFlags, strings) &&
      perSeat(value.currentdying, text) &&
      perSeat(value.bianhuaChoice, nullableText) &&
      perSeat(
        value.acquiredSkills,
        (entry) =>
          record(entry) && strings(entry.head) && strings(entry.deputy),
      ) &&
      perSeat(
        value.generalNames,
        (entry) =>
          Array.isArray(entry) &&
          entry.length === 2 &&
          entry.every(knownGeneral),
      ) &&
      perSeat(
        value.displayedGenerals,
        (entry) =>
          record(entry) &&
          knownGeneral(entry.head) &&
          knownGeneral(entry.deputy),
      ) &&
      perSeat(
        value.identities,
        (entry) =>
          record(entry) &&
          knownGeneral(entry.head) &&
          knownGeneral(entry.deputy),
      ),
    "player ledgers",
  );

  requireRoom(record(cardZones), "card zones");
  const ownedPlaces = ["hand", "equip", "delayed", "judge", "special"];
  const commonPlaces = ["draw", "discard", "table", "wugu"];
  for (const zone of Object.values(cardZones))
    requireRoom(
      record(zone) &&
        Array.isArray(zone.cards) &&
        zone.cards.every(Number.isSafeInteger) &&
        text(zone.place) &&
        (ownedPlaces.includes(zone.place)
          ? seated(zone.owner)
          : commonPlaces.includes(zone.place) && zone.owner === null) &&
        (zone.pileName === undefined || text(zone.pileName)) &&
        (zone.place !== "special" || Boolean(zone.pileName)),
      "card zones",
    );
  for (const [key, place] of Object.entries({
    draw: "draw",
    reserved: "draw",
    discard: "discard",
    table: "table",
    transit: "table",
  }))
    requireRoom(
      record(cardZones[key]) && cardZones[key].place === place,
      "core card zone",
    );
  for (const seat of seatOrder) {
    const hand = cardZones[`hand:${seat}`];
    requireRoom(
      record(hand) && hand.place === "hand" && hand.owner === seat,
      "hand zone",
    );
  }
  const flags = value.engineCardFlags;
  requireRoom(
    record(flags) &&
      Object.keys(flags).length === content.cards.length &&
      content.cards.every(({ id }) => owns(flags, id) && strings(flags[id])),
    "physical card flags",
  );
  requireRoom(
    record(cardResources) &&
      record(cardResources.cards) &&
      record(cardResources.roomTags) &&
      perSeat(cardResources.playerTags, record),
    "card resources",
  );
  const extraTurns = cardResources.roomTags.ExtraTurnList;
  requireRoom(
    extraTurns === undefined || extraTurns === null || strings(extraTurns),
    "extra turns",
  );
  const useReason = value.currentCardUseReason;
  requireRoom(
    useReason === undefined ||
      useReason === "play" ||
      useReason === "response" ||
      useReason === "response-use" ||
      useReason === "unknown",
    "card use reason",
  );
  requireRoom(
    Array.isArray(value.damageStack) && Array.isArray(value.startupNotices),
    "damage/notices",
  );

  // The core records above are shaped before the shared engine validators run.
  const room = value as unknown as BattleRoom;
  validateMatchRoomInventory(content, room);
  for (const seat of seatOrder) readDeathIdentity(room, seat);
  for (const key of Object.keys(cardResources.cards))
    readCardReference(room, key);
  for (const { id, isSlash, isNDTrick } of content.cards) {
    const reference = readCardReference(room, `physical:${id}`).card;
    requireRoom(
      reference.kind === "wrapped" &&
        reference.id === id &&
        reference.isSlash === isSlash &&
        reference.isNDTrick === isNDTrick,
      "physical card reference",
    );
  }
  value.damageStack.forEach((entry) => readDamage(room, entry));
  value.startupNotices.forEach(matchStartupNotice);
  return room;
}
