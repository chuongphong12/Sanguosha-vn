import { damageRoomTags } from "./damage";
import { readRecipientFlags } from "./card-effect";
import { hasShownGeneral, type GeneralGame } from "./general-identity";
import { livingPlayers } from "./death";
import { areGeneralFriends } from "./general-relations";
import type { PhaseGame } from "./phases";
import { generalMark } from "./general-rule";
import { readSlashAlive, readSlashInteger } from "./slash";
import type {
  OperationHandler,
  OperationStep,
  TriggerData,
  TriggerOperation,
  TriggerSkill,
} from "./scheduler";
import {
  readLifecycleSaveChild,
  savedFields,
  validateLifecycleEvent,
  validateLifecycleOperation,
} from "./turn-phase-save";

export type TurnStartGame = GeneralGame &
  PhaseGame & { faceUp: Record<string, boolean> };
export type TurnNotice =
  | {
      kind: "flag";
      target: string;
      name: "Global_FirstRound";
      enabled: boolean;
    }
  | { kind: "separator" }
  | { kind: "mark"; target: string; name: string; value: number }
  | { kind: "face-up"; target: string; value: boolean }
  | { kind: "turn-over"; target: string; faceUp: boolean }
  | { kind: "battle-lightbox" | "battle-log" | "battle-start" }
  | { kind: "hand-counts"; players: { target: string; count: number }[] };
export interface TurnStartRules {
  battleRoyal: boolean;
  playerCount: number;
  notify: (notice: TurnNotice) => TriggerOperation | null;
  /** Pure mapping check. Saved notices are captured before presentation runs. */
  validateNoticeSave?: (
    operation: Readonly<TriggerOperation>,
    notice: Readonly<TurnNotice>,
  ) => void;
}
export function createTurnStartRule<
  G extends TurnStartGame,
>(): TriggerSkill<G> {
  const id = "game-rule-turn-start";
  return {
    id,
    events: ["TurnStart"],
    rule: true,
    priority: 0,
    validateSave: (game, frame, prompt, state) => {
      const own = frame.candidates.filter(
        (candidate) => candidate.skill === id,
      );
      if (
        own.some(
          (candidate) =>
            candidate.actor !== null ||
            candidate.owner !== null ||
            candidate.slot !== null ||
            candidate.target !== frame.event.target ||
            candidate.occurrence !== "rule" ||
            candidate.order !== undefined,
        )
      )
        throw Error("Invalid saved TurnStart occurrence");
      if (frame.selected?.skill !== id) return;
      if (
        frame.event.name !== "TurnStart" ||
        frame.event.data !== null ||
        frame.event.target === null ||
        !game.seatOrder.includes(frame.event.target) ||
        frame.stage !== "effect" ||
        (frame.continuation !== null && frame.continuation !== true)
      )
        throw Error("Invalid saved TurnStart rule");
      validateLifecycleOperation(
        readLifecycleSaveChild(frame, prompt, state),
        "turn-start",
      );
    },
    effect: ({ operationChild }) =>
      operationChild
        ? { kind: "done", value: false }
        : {
            kind: "operation",
            operation: { name: "turn-start", data: null },
            continuation: true,
          },
  };
}
export function createTurnStartOperations<G extends TurnStartGame>(
  rules: TurnStartRules,
): OperationHandler<G>[] {
  const battleRoyal = rules.battleRoyal,
    playerCount = rules.playerCount,
    presentation = rules.notify,
    validateNoticeSave = rules.validateNoticeSave;
  if (
    typeof battleRoyal !== "boolean" ||
    !Number.isSafeInteger(playerCount) ||
    playerCount < 2 ||
    playerCount > 10 ||
    typeof presentation !== "function"
  )
    throw Error("Invalid TurnStart rules");
  function tag(game: G, name: string) {
    const value = damageRoomTags(game)[name];
    if (value !== undefined && value !== null && typeof value !== "boolean")
      throw Error("Invalid turn tag");
    return value === true;
  }
  function current(game: G) {
    const target = game.currentPlayer;
    if (
      target === null ||
      !game.seatOrder.includes(target) ||
      typeof game.faceUp?.[target] !== "boolean"
    )
      throw Error("Invalid turn actor");
    return target;
  }
  type Cursor = { target: string; stage: number; notice?: TurnNotice };
  type Battle = {
    stage: number;
    players: string[];
    index: number;
    notice?: TurnNotice;
  };
  function notify(value: TurnNotice, c: Cursor | Battle): OperationStep | null {
    const notice = validateNoticeSave ? structuredClone(value) : undefined;
    const operation = presentation(value);
    if (!operation) return null;
    if (notice) c.notice = notice;
    return { kind: "operation", operation, continuation: c };
  }
  function readCursor(value: TriggerData, target: string) {
    if (
      !(
        savedFields(value, "stage", "target") ||
        savedFields(value, "stage", "target", "notice")
      ) ||
      value.target !== target
    )
      throw Error("Invalid saved turn actor cursor");
    return value;
  }
  function validateNotice(
    child: ReturnType<typeof readLifecycleSaveChild>,
    notice: TriggerData | undefined,
    descriptor: Record<string, TriggerData>,
    variable?: {
      key: "value" | "faceUp" | "players";
      check: (value: TriggerData) => boolean;
    },
  ) {
    if (child.event) throw Error("Invalid saved turn notice boundary");
    if (notice === undefined && !child.operation) return;
    const keys = Object.keys(descriptor);
    if (
      !validateNoticeSave ||
      notice === undefined ||
      !savedFields(notice, ...keys, ...(variable ? [variable.key] : [])) ||
      keys.some((key) => notice[key] !== descriptor[key]) ||
      (variable && !variable.check(notice[variable.key]))
    )
      throw Error("Invalid saved turn notice");
    if (child.operation)
      validateNoticeSave(child.operation, notice as TurnNotice);
  }
  const capturedMark = {
    key: "value" as const,
    check: (v: TriggerData) => readSlashInteger(v) === v,
  };
  const requireNoNotice = (notice: TriggerData | undefined) => {
    if (notice !== undefined) throw Error("Unexpected saved turn notice");
  };
  const targetData = (data: TriggerData, actor: string) =>
    savedFields(data, "target") && data.target === actor;
  return [
    {
      name: "turn-start",
      validateSave: (game, frame, _interruption, prompt, state) => {
        if (frame.operation.data !== null)
          throw Error("Invalid saved turn-start input");
        const child = readLifecycleSaveChild(frame, prompt, state);
        if (frame.continuation === null) {
          if (!tag(game, "SkipGameRule")) current(game);
          return;
        }
        const target = current(game);
        const c = readCursor(frame.continuation, target);
        switch (c.stage) {
          case 1:
          case 7:
            validateNotice(child, c.notice, {
              kind: "flag",
              target,
              name: "Global_FirstRound",
              enabled: c.stage === 1,
            });
            break;
          case 2:
            validateNotice(child, c.notice, { kind: "separator" });
            break;
          case 3:
          case 5:
            validateNotice(
              child,
              c.notice,
              {
                kind: "mark",
                target,
                name: c.stage === 3 ? "Global_TurnCount" : "Global_RoundCount",
              },
              capturedMark,
            );
            break;
          case 4:
            validateNotice(
              child,
              c.notice,
              { kind: "hand-counts" },
              {
                key: "players",
                check: (players) =>
                  Array.isArray(players) &&
                  players.length === game.seatOrder.length &&
                  players.every(
                    (entry, index) =>
                      savedFields(entry, "target", "count") &&
                      entry.target === game.seatOrder[index] &&
                      typeof entry.count === "number" &&
                      Number.isSafeInteger(entry.count) &&
                      entry.count >= 0,
                  ),
              },
            );
            break;
          case 6:
            requireNoNotice(c.notice);
            validateLifecycleOperation(
              child,
              "play-phases",
              (data) =>
                savedFields(data, "target", "phases") &&
                data.target === target &&
                Array.isArray(data.phases) &&
                data.phases.length === 0,
            );
            break;
          case 8:
            requireNoNotice(c.notice);
            validateLifecycleOperation(child, "turn-over", (data) =>
              targetData(data, target),
            );
            break;
          case 9:
            requireNoNotice(c.notice);
            validateLifecycleOperation(child, "free-chain");
            break;
          case 10:
            if (!battleRoyal) throw Error("Invalid saved BattleRoyal handoff");
            requireNoNotice(c.notice);
            validateLifecycleOperation(child, "enter-battle-royal");
            break;
          default:
            throw Error("Invalid saved turn-start stage");
        }
      },
      validateResult: (_game, result) => {
        if (result.operation.data !== null || result.value !== false)
          throw Error("Invalid saved turn-start result");
      },
      validate: (game) => {
        if (!tag(game, "SkipGameRule")) current(game);
      },
      run: ({ game, continuation }): OperationStep => {
        if (continuation === null && tag(game, "SkipGameRule")) {
          delete damageRoomTags(game).SkipGameRule;
          return { kind: "return", value: false };
        }
        const c: Cursor =
          continuation === null
            ? { target: current(game), stage: 0 }
            : (structuredClone(continuation) as Cursor);
        delete c.notice;
        while (true)
          switch (c.stage++) {
            case 0: {
              const tags = damageRoomTags(game);
              if (tag(game, "FirstRound")) {
                tags.FirstRound = false;
                const flags = readRecipientFlags(game, c.target);
                if (!flags.includes("Global_FirstRound"))
                  flags.push("Global_FirstRound");
                game.playerFlags[c.target] = flags;
                const step = notify(
                  {
                    kind: "flag",
                    target: c.target,
                    name: "Global_FirstRound",
                    enabled: true,
                  },
                  c,
                );
                if (step) return step;
              }
              break;
            }
            case 1: {
              const step = notify({ kind: "separator" }, c);
              if (step) return step;
              break;
            }
            case 2: {
              const value = readSlashInteger(
                generalMark(game, c.target, "Global_TurnCount") + 1,
              );
              game.playerMarks[c.target].Global_TurnCount = value;
              const step = notify(
                {
                  kind: "mark",
                  target: c.target,
                  name: "Global_TurnCount",
                  value,
                },
                c,
              );
              if (step) return step;
              break;
            }
            case 3: {
              const players = game.seatOrder.map((target) => ({
                target,
                count: Object.values(game.cardZones)
                  .filter((z) => z.owner === target && z.place === "hand")
                  .reduce((count, z) => count + z.cards.length, 0),
              }));
              const step = notify({ kind: "hand-counts", players }, c);
              if (step) return step;
              break;
            }
            case 4: {
              if (battleRoyal && !tag(game, "BattleRoyalMode")) {
                const players = livingPlayers(game);
                if (
                  players.length < (playerCount > 7 ? 5 : 4) &&
                  !players.some(
                    (p, i) =>
                      hasShownGeneral(game, p) &&
                      players
                        .slice(i + 1)
                        .some(
                          (q) =>
                            hasShownGeneral(game, q) &&
                            areGeneralFriends(game, p, q),
                        ),
                  )
                ) {
                  c.stage = 10;
                  return {
                    kind: "operation",
                    operation: { name: "enter-battle-royal", data: null },
                    continuation: c,
                  };
                }
              }
              c.stage = 10;
              break;
            }
            case 10: {
              c.stage = 5;
              if (typeof game.faceUp[c.target] !== "boolean")
                throw Error("Invalid face-up state");
              if (!game.faceUp[c.target]) {
                game.playerFlags[c.target] = readRecipientFlags(
                  game,
                  c.target,
                ).filter((f) => f !== "Global_FirstRound");
                c.stage = 7;
                const step = notify(
                  {
                    kind: "flag",
                    target: c.target,
                    name: "Global_FirstRound",
                    enabled: false,
                  },
                  c,
                );
                if (step) return step;
                break;
              }
              if (!readSlashAlive(game, c.target))
                return { kind: "return", value: false };
              const value = readSlashInteger(
                generalMark(game, c.target, "Global_RoundCount") + 1,
              );
              game.playerMarks[c.target].Global_RoundCount = value;
              const step = notify(
                {
                  kind: "mark",
                  target: c.target,
                  name: "Global_RoundCount",
                  value,
                },
                c,
              );
              if (step) return step;
              break;
            }
            case 5:
              return {
                kind: "operation",
                operation: {
                  name: "play-phases",
                  data: { target: c.target, phases: [] },
                },
                continuation: c,
              };
            case 6:
              return { kind: "return", value: false };
            case 7:
              return {
                kind: "operation",
                operation: { name: "turn-over", data: { target: c.target } },
                continuation: c,
              };
            case 8:
              return {
                kind: "operation",
                operation: { name: "free-chain", data: null },
                continuation: c,
              };
            case 9:
              return { kind: "return", value: false };
            default:
              throw Error("Invalid TurnStart continuation");
          }
      },
    },
    {
      name: "enter-battle-royal",
      validateSave: (game, frame, _interruption, prompt, state) => {
        if (frame.operation.data !== null)
          throw Error("Invalid saved BattleRoyal input");
        const child = readLifecycleSaveChild(frame, prompt, state);
        const c = frame.continuation;
        if (c === null) return;
        if (
          !(
            savedFields(c, "stage", "index", "players") ||
            savedFields(c, "stage", "index", "players", "notice")
          ) ||
          !Array.isArray(c.players) ||
          new Set(c.players).size !== c.players.length ||
          !c.players.every(
            (actor) =>
              typeof actor === "string" && game.seatOrder.includes(actor),
          ) ||
          typeof c.index !== "number" ||
          !Number.isSafeInteger(c.index)
        )
          throw Error("Invalid saved BattleRoyal cursor");
        if (c.stage === 4 && c.index > 0 && c.index <= c.players.length) {
          const players = c.players;
          const inSeatOrder = game.seatOrder.filter((seat) =>
            players.includes(seat),
          );
          if (
            !players.every((seat, index) => seat === inSeatOrder[index]) ||
            !livingPlayers(game).every((seat) => players.includes(seat))
          )
            throw Error("Invalid saved BattleRoyal recipients");
          validateNotice(child, c.notice, {
            kind: "mark",
            target: c.players[c.index - 1],
            name: "GlobalBattleRoyalMode",
            value: 1,
          });
          return;
        }
        const kind =
          c.stage === 1
            ? "battle-lightbox"
            : c.stage === 2
              ? "battle-log"
              : c.stage === 3
                ? "battle-start"
                : null;
        if (!kind || c.index !== 0 || c.players.length)
          throw Error("Invalid saved BattleRoyal stage");
        validateNotice(child, c.notice, { kind });
      },
      validateResult: (_game, result) => {
        if (result.operation.data !== null || result.value !== null)
          throw Error("Invalid saved BattleRoyal result");
      },
      run: ({ game, continuation }): OperationStep => {
        if (continuation === null && tag(game, "BattleRoyalMode"))
          return { kind: "return", value: null };
        const c: Battle =
          continuation === null
            ? { stage: 0, players: [], index: 0 }
            : (structuredClone(continuation) as Battle);
        delete c.notice;
        while (true)
          switch (c.stage++) {
            case 0: {
              const step = notify({ kind: "battle-lightbox" }, c);
              if (step) return step;
              break;
            }
            case 1: {
              const step = notify({ kind: "battle-log" }, c);
              if (step) return step;
              break;
            }
            case 2: {
              damageRoomTags(game).BattleRoyalMode = true;
              const step = notify({ kind: "battle-start" }, c);
              if (step) return step;
              break;
            }
            case 3:
              c.players = livingPlayers(game);
              break;
            case 4: {
              while (c.index < c.players.length) {
                const target = c.players[c.index++];
                generalMark(game, target, "GlobalBattleRoyalMode");
                game.playerMarks[target].GlobalBattleRoyalMode = 1;
                const step = notify(
                  {
                    kind: "mark",
                    target,
                    name: "GlobalBattleRoyalMode",
                    value: 1,
                  },
                  c,
                );
                if (step) {
                  c.stage = 4;
                  return step;
                }
              }
              return { kind: "return", value: null };
            }
            default:
              throw Error("Invalid BattleRoyal continuation");
          }
      },
    },
    {
      name: "turn-over",
      validateSave: (game, frame, _interruption, prompt, state) => {
        const target = turnOverTarget(game, frame.operation.data);
        if (!targetData(frame.operation.data, target))
          throw Error("Invalid saved turn-over input");
        const child = readLifecycleSaveChild(frame, prompt, state);
        if (frame.continuation === null) return;
        const c = readCursor(frame.continuation, target);
        if (c.stage === 1 || c.stage === 2) {
          validateNotice(
            child,
            c.notice,
            { kind: c.stage === 1 ? "face-up" : "turn-over", target },
            {
              key: c.stage === 1 ? "value" : "faceUp",
              check: (value) => typeof value === "boolean",
            },
          );
        } else if (c.stage === 3) {
          requireNoNotice(c.notice);
          validateLifecycleEvent(child, "TurnedOver", target);
        } else throw Error("Invalid saved turn-over stage");
      },
      validateResult: (game, result) => {
        if (
          !targetData(
            result.operation.data,
            turnOverTarget(game, result.operation.data),
          ) ||
          result.value !== null
        )
          throw Error("Invalid saved turn-over result");
      },
      validate: (game, op) => {
        turnOverTarget(game, op.data);
      },
      run: ({ game, operation, continuation }): OperationStep => {
        const c: Cursor =
          continuation === null
            ? { target: turnOverTarget(game, operation.data), stage: 0 }
            : (structuredClone(continuation) as Cursor);
        delete c.notice;
        while (true)
          switch (c.stage++) {
            case 0: {
              game.faceUp[c.target] = !game.faceUp[c.target];
              const step = notify(
                {
                  kind: "face-up",
                  target: c.target,
                  value: game.faceUp[c.target],
                },
                c,
              );
              if (step) return step;
              break;
            }
            case 1: {
              const step = notify(
                {
                  kind: "turn-over",
                  target: c.target,
                  faceUp: game.faceUp[c.target],
                },
                c,
              );
              if (step) return step;
              break;
            }
            case 2:
              return {
                kind: "event",
                event: { name: "TurnedOver", target: c.target, data: null },
                continuation: c,
              };
            case 3:
              return { kind: "return", value: null };
            default:
              throw Error("Invalid turn-over continuation");
          }
      },
    },
  ];
}
function turnOverTarget(game: TurnStartGame, data: TriggerData) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    typeof data.target !== "string" ||
    !game.seatOrder.includes(data.target) ||
    typeof game.faceUp?.[data.target] !== "boolean"
  )
    throw Error("Invalid turn-over target");
  return data.target;
}
