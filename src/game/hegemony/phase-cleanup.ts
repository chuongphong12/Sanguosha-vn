import { damageRoomTags } from "./damage";
import { allPlayers } from "./damage-rule";
import { deathOrder } from "./death";
import { hasShownGeneral, type GeneralGame } from "./general-identity";
import { readPhase } from "./phases";
import { readSlashInteger } from "./slash";
import { readRecipientFlags, type CardEffect } from "./card-effect";
import {
  ledgerPlayer,
  clearRoomCardLimitations,
  type RoomLedgerGame,
  type PhaseStateRules,
  type PhaseStateNotice,
} from "./phase-state";
import type {
  OperationHandler,
  OperationStep,
  TriggerData,
  TriggerOccurrence,
  TriggerSkill,
} from "./scheduler";
import {
  readLifecycleSaveChild,
  savedFields,
  validateLifecycleOperation,
} from "./turn-phase-save";
export type PhaseCleanupGame = GeneralGame &
  RoomLedgerGame & { playerPhases: Record<string, string> };
export interface PhaseCleanupRules<
  G extends PhaseCleanupGame,
> extends PhaseStateRules {
  skillExists: (name: string) => boolean;
  /** Native hasSkill(name, true), with live package/global/ViewHas policy supplied explicitly. */
  hasSkill: (game: Readonly<G>, target: string, name: string) => boolean;
  imperialCard: (game: Readonly<G>, id: number) => CardEffect["card"] | null;
}
function history(game: PhaseCleanupGame, target: string, name: string) {
  const ledger = game.playerHistory?.[target];
  if (!ledger || typeof ledger !== "object" || Array.isArray(ledger))
    throw Error("Invalid phase history");
  if (name === ".") for (const key of Object.keys(ledger)) delete ledger[key];
  else delete ledger[name];
}
const EVENTS = ["EventPhaseStart", "EventPhaseEnd", "EventPhaseChanging"];
const CLEANUP_CHILDREN = {
  EventPhaseStart: "phase-start-cleanup",
  EventPhaseEnd: "phase-end-cleanup",
  EventPhaseChanging: "phase-changing-cleanup",
} as const;

function readSavedCleanupRequest(
  game: PhaseCleanupGame,
  value: TriggerData,
): {
  event: keyof typeof CLEANUP_CHILDREN;
  target: string | null;
  data: TriggerData;
} {
  if (
    !savedFields(value, "event", "target", "data") ||
    (value.event !== "EventPhaseEnd" &&
      value.event !== "EventPhaseStart" &&
      value.event !== "EventPhaseChanging")
  )
    throw Error("Invalid saved phase cleanup request");
  const target =
    value.target === null ? null : ledgerPlayer(game, value.target);
  const data = value.data;
  if (value.event === "EventPhaseChanging" && target !== null) {
    if (!savedFields(data, "from", "to"))
      throw Error("Invalid saved phase change payload");
    readPhase(data.from);
    readPhase(data.to);
  } else if (data !== null) throw Error("Invalid saved phase cleanup payload");
  return { event: value.event, target, data };
}

function samePhaseCleanupData(expected: TriggerData, saved: TriggerData) {
  return expected === null
    ? saved === null
    : savedFields(expected, "from", "to") &&
        savedFields(saved, "from", "to") &&
        saved.from === expected.from &&
        saved.to === expected.to;
}
function input(game: PhaseCleanupGame, data: TriggerData) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    typeof data.event !== "string" ||
    !EVENTS.includes(data.event)
  )
    throw Error("Invalid phase rule input");
  const tags = damageRoomTags(game);
  if (tags.SkipGameRule !== undefined && typeof tags.SkipGameRule !== "boolean")
    throw Error("Invalid SkipGameRule");
  if (tags.SkipGameRule === true || data.target === null) return null;
  const target = ledgerPlayer(game, data.target);
  readPhase(game.playerPhases[target]);
  return { event: data.event, target, data: data.data ?? null };
}
export function createPhaseCleanupRule<
  G extends PhaseCleanupGame,
>(): TriggerSkill<G> {
  const id = "game-rule-phase-cleanup";
  return {
    id,
    events: EVENTS,
    priority: 0,
    rule: true,
    validateSave: (game, frame, prompt, state) => {
      const canonical = (candidate: TriggerOccurrence) =>
        candidate.actor === null &&
        candidate.owner === null &&
        candidate.slot === null &&
        candidate.target === frame.event.target &&
        candidate.occurrence === "rule" &&
        candidate.order === undefined;
      if (
        frame.candidates.some(
          (candidate) => candidate.skill === id && !canonical(candidate),
        )
      )
        throw Error("Invalid saved phase cleanup occurrence");
      if (frame.selected?.skill !== id) return;
      const expected = readSavedCleanupRequest(game, {
        event: frame.event.name,
        target: frame.event.target,
        data: frame.event.data,
      });
      if (
        frame.stage !== "effect" ||
        (frame.continuation !== null && frame.continuation !== true) ||
        !canonical(frame.selected)
      )
        throw Error("Invalid saved phase cleanup rule");
      validateLifecycleOperation(
        readLifecycleSaveChild(frame, prompt, state),
        "phase-cleanup",
        (value) => {
          const child = readSavedCleanupRequest(game, value);
          return (
            child.event === expected.event &&
            child.target === expected.target &&
            samePhaseCleanupData(expected.data, child.data)
          );
        },
      );
    },
    effect: ({ event, operationChild }) =>
      operationChild
        ? { kind: "done", value: false }
        : {
            kind: "operation",
            operation: {
              name: "phase-cleanup",
              data: {
                event: event.name,
                target: event.target,
                data: event.data,
              },
            },
            continuation: true,
          },
  };
}
export function createPhaseCleanupOperations<G extends PhaseCleanupGame>(
  rules: PhaseCleanupRules<G>,
): OperationHandler<G>[] {
  function notice(
    value: PhaseStateNotice,
    c: TriggerData,
  ): OperationStep | null {
    const op = rules.notify(value);
    return op ? { kind: "operation", operation: op, continuation: c } : null;
  }
  function marks(
    target: string,
    suffix: string,
    numeric: boolean,
    c: TriggerData,
  ): OperationStep {
    return {
      kind: "operation",
      operation: {
        name: numeric ? "clear-numeric-marks" : "clear-player-marks",
        data: { target, suffix },
      },
      continuation: c,
    };
  }
  type Cursor = {
    target: string;
    data: TriggerData;
    stage: number;
    players: string[];
    index: number;
    card: CardEffect["card"] | null;
    removedChanged?: boolean;
  };
  function cursor(game: G, data: TriggerData): Cursor {
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw Error("Invalid phase cleanup input");
    return {
      target: ledgerPlayer(game, data.target),
      data: structuredClone(data.data ?? null),
      stage: 0,
      players: [],
      index: 0,
      card: null,
    };
  }
  const root: OperationHandler<G> = {
    name: "phase-cleanup",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const request = readSavedCleanupRequest(game, frame.operation.data);
      const child = readLifecycleSaveChild(frame, prompt, state);
      if (frame.continuation === null) {
        input(game, frame.operation.data);
        return;
      }
      if (frame.continuation !== true || request.target === null)
        throw Error("Invalid saved phase cleanup handoff");
      validateLifecycleOperation(
        child,
        CLEANUP_CHILDREN[request.event],
        (value) =>
          savedFields(value, "target", "data") &&
          value.target === request.target &&
          samePhaseCleanupData(request.data, value.data),
      );
    },
    validateResult: (game, result) => {
      readSavedCleanupRequest(game, result.operation.data);
      if (result.value !== false)
        throw Error("Invalid saved phase cleanup result");
    },
    validate: (game, op) => {
      input(game, op.data);
    },
    run: ({ game, operation, continuation }) => {
      if (continuation !== null) return { kind: "return", value: false };
      const parsed = input(game, operation.data),
        tags = damageRoomTags(game);
      if (tags.SkipGameRule === true) delete tags.SkipGameRule;
      if (!parsed) return { kind: "return", value: false };
      const name =
        parsed.event === "EventPhaseChanging"
          ? "phase-changing-cleanup"
          : parsed.event === "EventPhaseEnd"
            ? "phase-end-cleanup"
            : "phase-start-cleanup";
      return {
        kind: "operation",
        operation: { name, data: { target: parsed.target, data: parsed.data } },
        continuation: true,
      };
    },
  };
  const changing: OperationHandler<G> = {
    name: "phase-changing-cleanup",
    run: ({ game, operation, continuation }): OperationStep => {
      const c =
        continuation === null
          ? cursor(game, operation.data)
          : (structuredClone(continuation) as Cursor);
      while (true)
        switch (c.stage++) {
          case 0: {
            const n = notice(
              { kind: "history", target: null, name: "pushPile", times: 1 },
              c,
            );
            if (n) return n;
            break;
          }
          case 1:
            c.players = deathOrder(game);
            c.index = 0;
            break;
          case 2:
            if (c.index < c.players.length) {
              c.stage = 2;
              return marks(c.players[c.index++], "-PhaseClear", true, c);
            }
            break;
          case 3: {
            if (!c.data || typeof c.data !== "object" || Array.isArray(c.data))
              throw Error("Invalid phase change data");
            const to = readPhase(c.data.to);
            if (to === "not-active") {
              c.players = deathOrder(game);
              c.index = 0;
              break;
            }
            c.stage = 9;
            if (to === "play" || to === "start") {
              const name = to === "play" ? "." : "Analeptic";
              history(game, c.target, name);
              const n = notice(
                {
                  kind: "history",
                  target: c.target,
                  name,
                  times: to === "play" ? 1 : 0,
                },
                c,
              );
              if (n) return n;
            }
            break;
          }
          case 4:
            if (c.index < c.players.length) {
              c.stage = 4;
              return marks(c.players[c.index++], "-Clear", true, c);
            }
            break;
          case 5: {
            const pending = game.imperialOrder;
            if (pending === undefined || pending.invoke === false) {
              c.stage = 9;
              break;
            }
            if (
              typeof pending.invoke !== "boolean" ||
              !Number.isSafeInteger(pending.cardID) ||
              pending.cardID < 0
            )
              throw Error("Invalid ImperialOrder state");
            pending.invoke = false;
            const n = notice(
              { kind: "log", target: c.target, name: "imperial-order" },
              c,
            );
            if (n) return n;
            break;
          }
          case 6: {
            c.card = game.imperialOrder
              ? structuredClone(
                  rules.imperialCard(
                    structuredClone(game),
                    game.imperialOrder.cardID,
                  ),
                )
              : null;
            if (c.card === null) {
              c.stage = 9;
              break;
            }
            c.players = allPlayers(game);
            c.index = 0;
            break;
          }
          case 7:
            while (c.index < c.players.length) {
              const target = c.players[c.index++];
              if (hasShownGeneral(game, target)) continue;
              c.stage = 7;
              return {
                kind: "operation",
                operation: {
                  name: "imperial-order-effect",
                  data: {
                    from: null,
                    to: target,
                    card: c.card,
                    multiple: false,
                    nullified: false,
                    disresponsive: false,
                  },
                },
                continuation: c,
              };
            }
            // Approved no-treasure policy: never synthesize/reinsert ImperialEdict here.
            return { kind: "return", value: null };
          case 9:
            return { kind: "return", value: null };
          default:
            throw Error("Invalid phase-changing continuation");
        }
    },
  };
  const end: OperationHandler<G> = {
    name: "phase-end-cleanup",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const target = endInput(game, frame.operation.data);
      const child = readLifecycleSaveChild(frame, prompt, state);
      const c = frame.continuation;
      if (c === null) return;
      if (
        !savedFields(
          c,
          "target",
          "data",
          "stage",
          "players",
          "index",
          "card",
        ) ||
        c.target !== target ||
        c.data !== null ||
        c.card !== null ||
        !Array.isArray(c.players) ||
        typeof c.index !== "number" ||
        !Number.isSafeInteger(c.index)
      )
        throw Error("Invalid saved phase-end cursor");
      const players = c.players;
      if (c.stage === 3 || c.stage === 5) {
        const order = deathOrder(game);
        const expected =
          c.stage === 5
            ? order
            : order.filter((seat) => players.includes(seat));
        if (
          c.index < 1 ||
          c.index > players.length ||
          players.length !== expected.length ||
          !players.every((seat, index) => seat === expected[index]) ||
          (c.stage === 3 &&
            !allPlayers(game).every((seat) => players.includes(seat)))
        )
          throw Error("Invalid saved phase-end recipients");
        const actor = expected[c.index - 1];
        if (c.stage === 5) {
          validateLifecycleOperation(
            child,
            "clear-player-marks",
            (value) =>
              savedFields(value, "target", "suffix") &&
              value.target === actor &&
              value.suffix === "-phase",
          );
        } else
          validateEndNotice(child, {
            kind: "mark",
            target: actor,
            name: "multi_kill_count",
            type: "number",
            value: 0,
          });
        return;
      }
      if ((c.stage !== 1 && c.stage !== 2) || c.index !== 0 || players.length)
        throw Error("Invalid saved phase-end stage");
      validateEndNotice(child, {
        kind: "history",
        target,
        name: c.stage === 1 ? "." : "Analeptic",
        times: c.stage === 1 ? 1 : 0,
      });
    },
    validateResult: (game, result) => {
      endInput(game, result.operation.data);
      if (result.value !== null) throw Error("Invalid saved phase-end result");
    },
    run: ({ game, operation, continuation }): OperationStep => {
      const c =
        continuation === null
          ? cursor(game, operation.data)
          : (structuredClone(continuation) as Cursor);
      while (true)
        switch (c.stage++) {
          case 0:
            if (game.playerPhases[c.target] === "play") {
              history(game, c.target, ".");
              const n = notice(
                { kind: "history", target: c.target, name: ".", times: 1 },
                c,
              );
              if (n) return n;
            }
            break;
          case 1:
            if (game.playerPhases[c.target] === "finish") {
              history(game, c.target, "Analeptic");
              const n = notice(
                {
                  kind: "history",
                  target: c.target,
                  name: "Analeptic",
                  times: 0,
                },
                c,
              );
              if (n) return n;
            } else c.stage = 4;
            break;
          case 2:
            c.players = allPlayers(game);
            c.index = 0;
            break;
          case 3:
            if (c.index < c.players.length) {
              const target = c.players[c.index++];
              c.stage = 3;
              game.playerMarks[target].multi_kill_count = 0;
              const n = notice(
                {
                  kind: "mark",
                  target,
                  name: "multi_kill_count",
                  type: "number",
                  value: 0,
                },
                c,
              );
              if (n) return n;
            } else c.stage = 4;
            break;
          case 4:
            c.players = deathOrder(game);
            c.index = 0;
            break;
          case 5:
            if (c.index < c.players.length) {
              c.stage = 5;
              return marks(c.players[c.index++], "-phase", false, c);
            }
            return { kind: "return", value: null };
          default:
            throw Error("Invalid phase-end continuation");
        }
    },
  };
  function endInput(game: G, data: TriggerData) {
    if (!savedFields(data, "target", "data") || data.data !== null)
      throw Error("Invalid saved phase-end input");
    const target = ledgerPlayer(game, data.target);
    readPhase(game.playerPhases[target]);
    return target;
  }
  function validateEndNotice(
    child: ReturnType<typeof readLifecycleSaveChild>,
    expected: PhaseStateNotice,
  ) {
    if (child.event) throw Error("Invalid saved phase-end notice");
    if (child.operation) {
      if (!rules.validateNoticeSave)
        throw Error("Missing phase-end notice validator");
      rules.validateNoticeSave(child.operation, expected);
    }
  }
  const start: OperationHandler<G> = {
    name: "phase-start-cleanup",
    run: ({ game, operation, continuation }): OperationStep => {
      const c =
        continuation === null
          ? cursor(game, operation.data)
          : (structuredClone(continuation) as Cursor);
      while (true)
        switch (c.stage++) {
          case 0:
            if (game.playerPhases[c.target] !== "not-active")
              return { kind: "return", value: null };
            c.players = deathOrder(game);
            c.index = 0;
            break;
          case 1: {
            if (c.index === c.players.length)
              return { kind: "return", value: null };
            const target = c.players[c.index];
            readRecipientFlags(game, target);
            game.playerFlags[target] = [];
            const n = notice({ kind: "flags", target, value: "." }, c);
            if (n) return n;
            break;
          }
          case 2: {
            const target = c.players[c.index];
            if (readSlashInteger(game.playerMarks[target].drank, 0) > 0) {
              const n = notice({ kind: "log", target, name: "unset-drank" }, c);
              if (n) return n;
            } else c.stage = 4;
            break;
          }
          case 3: {
            const target = c.players[c.index];
            game.playerMarks[target].drank = 0;
            const n = notice(
              { kind: "mark", target, name: "drank", type: "number", value: 0 },
              c,
            );
            if (n) return n;
            break;
          }
          case 4:
            return marks(c.players[c.index], "-turn", false, c);
          case 5: {
            const target = c.players[c.index];
            clearRoomCardLimitations(game, target, true);
            const n = notice(
              { kind: "limitations", target, singleTurn: true },
              c,
            );
            if (n) return n;
            break;
          }
          case 6: {
            const target = c.players[c.index];
            if (typeof game.removed[target] !== "boolean")
              throw Error("Invalid phase removed state");
            c.removedChanged = game.removed[target];
            if (c.removedChanged) {
              game.removed[target] = false;
              const n = notice({ kind: "removed", target, value: false }, c);
              if (n) return n;
            }
            break;
          }
          case 7:
            if (c.removedChanged)
              return {
                kind: "event",
                event: {
                  name: "RemoveStateChanged",
                  target: c.players[c.index],
                  data: null,
                },
                continuation: c,
              };
            break;
          case 8: {
            const target = c.players[c.index],
              tags = damageRoomTags(game),
              key = "TurnSkillsFor" + target,
              list = tags[key] ?? [];
            if (
              !Array.isArray(list) ||
              list.some((name) => typeof name !== "string")
            )
              throw Error("Invalid turn skill list");
            delete tags[key];
            const skills: string[] = [];
            for (const name of list) {
              const exists = rules.skillExists(name as string);
              if (typeof exists !== "boolean")
                throw Error("Invalid skill metadata");
              if (!exists) continue;
              const has = rules.hasSkill(
                structuredClone(game),
                target,
                name as string,
              );
              if (typeof has !== "boolean")
                throw Error("Invalid skill ownership predicate");
              if (has) skills.push("-" + name);
            }
            if (skills.length)
              return {
                kind: "operation",
                operation: {
                  name: "room-skill-batch",
                  data: { target, skills, acquireOnly: false },
                },
                continuation: c,
              };
            break;
          }
          case 9:
            c.index++;
            c.stage = 1;
            break;
          default:
            throw Error("Invalid phase-start continuation");
        }
    },
  };
  return [root, changing, end, start];
}
