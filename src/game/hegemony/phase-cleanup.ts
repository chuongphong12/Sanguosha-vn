import { damageRoomTags } from "./damage";
import { allPlayers } from "./damage-rule";
import { deathOrder } from "./death";
import { hasShownGeneral, type GeneralGame } from "./general-identity";
import { readPhase } from "./phases";
import { readSlashInteger } from "./slash";
import { readRecipientFlags, type CardEffect } from "./card-effect";
import { readExecutionCardUse } from "./card-on-use";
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
  validateLifecycleEvent,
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
  /** Pure check for the card captured by the existing Imperial Order branch. */
  validateImperialCardSave?: (
    game: Readonly<G>,
    id: number,
    card: Readonly<CardEffect["card"]>,
  ) => void;
  /** Pure profile check for historical temporary grants, without live ownership queries. */
  validateTurnSkillDetachSave?: (
    game: Readonly<G>,
    target: string,
    source: readonly string[],
    detached: readonly string[],
  ) => void;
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
    detachedSkills?: string[];
    turnSkillSource?: string[];
    imperialCardId?: number;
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
    validateSave: (game, frame, _interruption, prompt, state) => {
      const request = changingInput(game, frame.operation.data);
      const child = readLifecycleSaveChild(frame, prompt, state);
      if (frame.continuation === null) return;
      const c = savedCleanupCursor(
        frame.continuation,
        request.target,
        request.data,
        "changing",
      );
      if ((c.card !== null || c.imperialCardId !== undefined) && c.stage !== 7)
        throw Error("Unexpected saved Imperial Order card");
      if (c.stage === 1) {
        if (c.players.length || c.index !== 0)
          throw Error("Invalid saved phase-changing initial notice");
        validateCleanupNotice(child, {
          kind: "history",
          target: null,
          name: "pushPile",
          times: 1,
        });
        return;
      }
      const to = readPhase(request.data.to);
      if (c.stage === 2 || c.stage === 4 || c.stage === 6 || c.stage === 9) {
        const actor = savedCleanupSeat(c, deathOrder(game), c.index - 1);
        if ((c.stage === 6 || c.stage === 9) && c.index !== c.players.length)
          throw Error("Invalid saved completed phase cleanup sweep");
        if ((c.stage === 4 || c.stage === 6) && to !== "not-active")
          throw Error("Invalid saved inactive phase cleanup");
        if (c.stage === 2 || c.stage === 4)
          validateMarkSweep(
            child,
            actor,
            c.stage === 2 ? "-PhaseClear" : "-Clear",
            true,
          );
        else if (c.stage === 6) {
          readPendingImperial(game);
          validateCleanupNotice(child, {
            kind: "log",
            target: request.target,
            name: "imperial-order",
          });
        } else {
          if (to !== "start" && to !== "play")
            throw Error("Invalid saved phase history cleanup");
          validateCleanupNotice(child, {
            kind: "history",
            target: request.target,
            name: to === "play" ? "." : "Analeptic",
            times: to === "play" ? 1 : 0,
          });
        }
        return;
      }
      if (c.stage !== 7 || to !== "not-active")
        throw Error("Invalid saved phase-changing stage");
      const players = c.players;
      const actor = savedCleanupSeat(
        c,
        deathOrder(game).filter((seat) => players.includes(seat)),
        c.index - 1,
      );
      if (!allPlayers(game).every((seat) => players.includes(seat)))
        throw Error("Invalid saved Imperial Order recipients");
      const id = c.imperialCardId;
      if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 0)
        throw Error("Invalid saved Imperial Order card ID");
      const original = readExecutionCardUse(game, {
        from: actor,
        to: [actor],
        card: c.card,
      }).card;
      if (!rules.validateImperialCardSave)
        throw Error("Missing Imperial Order save validator");
      rules.validateImperialCardSave(game, id, original);
      validateLifecycleOperation(
        child,
        "imperial-order-effect",
        (value) =>
          savedFields(
            value,
            "from",
            "to",
            "card",
            "multiple",
            "nullified",
            "disresponsive",
          ) &&
          value.from === null &&
          value.to === actor &&
          value.multiple === false &&
          value.nullified === false &&
          value.disresponsive === false &&
          savedImperialCardMatches(value.card, original),
      );
    },
    validateResult: (game, result) => {
      changingInput(game, result.operation.data);
      if (result.value !== null)
        throw Error("Invalid saved phase-changing result");
    },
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
            const id = game.imperialOrder?.cardID;
            c.card =
              id !== undefined
                ? structuredClone(rules.imperialCard(structuredClone(game), id))
                : null;
            if (c.card === null) {
              c.stage = 9;
              break;
            }
            c.imperialCardId = id;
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
          validateCleanupNotice(child, {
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
      validateCleanupNotice(child, {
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
  function validateCleanupNotice(
    child: ReturnType<typeof readLifecycleSaveChild>,
    expected: PhaseStateNotice,
  ) {
    if (child.event) throw Error("Invalid saved phase cleanup notice");
    if (child.operation) {
      if (!rules.validateNoticeSave)
        throw Error("Missing phase cleanup notice validator");
      rules.validateNoticeSave(child.operation, expected);
    }
  }
  const start: OperationHandler<G> = {
    name: "phase-start-cleanup",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const target = endInput(game, frame.operation.data);
      const child = readLifecycleSaveChild(frame, prompt, state);
      if (frame.continuation === null) return;
      const c = savedCleanupCursor(frame.continuation, target, null, "start");
      const actor = savedCleanupSeat(c, deathOrder(game), c.index);
      if (
        game.playerPhases[target] !== "not-active" ||
        c.card !== null ||
        (c.stage !== 9 &&
          (c.detachedSkills !== undefined || c.turnSkillSource !== undefined))
      )
        throw Error("Invalid saved phase-start cursor");
      switch (c.stage) {
        case 2:
          validateCleanupNotice(child, {
            kind: "flags",
            target: actor,
            value: ".",
          });
          break;
        case 3:
          validateCleanupNotice(child, {
            kind: "log",
            target: actor,
            name: "unset-drank",
          });
          break;
        case 4:
          validateCleanupNotice(child, {
            kind: "mark",
            target: actor,
            name: "drank",
            type: "number",
            value: 0,
          });
          break;
        case 5:
          validateMarkSweep(child, actor, "-turn", false);
          break;
        case 6:
          validateCleanupNotice(child, {
            kind: "limitations",
            target: actor,
            singleTurn: true,
          });
          break;
        case 7:
        case 8:
          if (c.removedChanged !== true)
            throw Error("Invalid saved removed change");
          if (c.stage === 7)
            validateCleanupNotice(child, {
              kind: "removed",
              target: actor,
              value: false,
            });
          else validateLifecycleEvent(child, "RemoveStateChanged", actor);
          break;
        case 9: {
          const skills = c.detachedSkills;
          const source = c.turnSkillSource;
          if (
            typeof c.removedChanged !== "boolean" ||
            !Array.isArray(source) ||
            !source.every((skill) => typeof skill === "string") ||
            !Array.isArray(skills) ||
            !skills.length ||
            !skills.every(
              (skill): skill is string =>
                typeof skill === "string" &&
                skill.startsWith("-") &&
                skill.length > 1,
            )
          )
            throw Error("Invalid saved turn skill detach cursor");
          let position = -1;
          for (const skill of skills) {
            position = source.indexOf(skill.slice(1), position + 1);
            if (position < 0)
              throw Error("Invalid saved temporary skill grant");
          }
          if (!rules.validateTurnSkillDetachSave)
            throw Error("Missing temporary skill save validator");
          rules.validateTurnSkillDetachSave(game, actor, source, skills);
          validateLifecycleOperation(
            child,
            "room-skill-batch",
            (value) =>
              savedFields(value, "target", "skills", "acquireOnly") &&
              value.target === actor &&
              value.acquireOnly === false &&
              Array.isArray(value.skills) &&
              value.skills.length === skills.length &&
              value.skills.every((skill, index) => skill === skills[index]),
          );
          break;
        }
        default:
          throw Error("Invalid saved phase-start stage");
      }
    },
    validateResult: (game, result) => {
      endInput(game, result.operation.data);
      if (result.value !== null)
        throw Error("Invalid saved phase-start result");
    },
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
            if (skills.length) {
              c.detachedSkills = [...skills];
              c.turnSkillSource = list.map((name) => String(name));
              return {
                kind: "operation",
                operation: {
                  name: "room-skill-batch",
                  data: { target, skills, acquireOnly: false },
                },
                continuation: c,
              };
            }
            break;
          }
          case 9:
            delete c.detachedSkills;
            delete c.turnSkillSource;
            c.index++;
            c.stage = 1;
            break;
          default:
            throw Error("Invalid phase-start continuation");
        }
    },
  };
  function changingInput(game: G, value: TriggerData) {
    if (
      !savedFields(value, "target", "data") ||
      !savedFields(value.data, "from", "to")
    )
      throw Error("Invalid saved phase-changing input");
    const target = ledgerPlayer(game, value.target);
    readPhase(value.data.from);
    readPhase(value.data.to);
    return { target, data: value.data };
  }
  function savedCleanupCursor(
    value: TriggerData,
    target: string,
    data: TriggerData,
    owner: "start" | "changing",
  ) {
    const fields = ["target", "data", "stage", "players", "index", "card"];
    const record =
      value !== null && typeof value === "object" && !Array.isArray(value)
        ? value
        : {};
    if (owner === "start" && record.removedChanged !== undefined)
      fields.push("removedChanged");
    if (owner === "start" && record.detachedSkills !== undefined)
      fields.push("detachedSkills");
    if (owner === "start" && record.turnSkillSource !== undefined)
      fields.push("turnSkillSource");
    if (owner === "changing" && record.imperialCardId !== undefined)
      fields.push("imperialCardId");
    if (
      !savedFields(value, ...fields) ||
      value.target !== target ||
      !samePhaseCleanupData(data, value.data) ||
      !Array.isArray(value.players) ||
      typeof value.index !== "number" ||
      !Number.isSafeInteger(value.index) ||
      (value.removedChanged !== undefined &&
        typeof value.removedChanged !== "boolean")
    )
      throw Error("Invalid saved phase cleanup cursor");
    return {
      stage: value.stage,
      players: value.players,
      index: value.index,
      card: value.card,
      removedChanged: value.removedChanged,
      detachedSkills: value.detachedSkills,
      turnSkillSource: value.turnSkillSource,
      imperialCardId: value.imperialCardId,
    };
  }
  function savedCleanupSeat(
    c: ReturnType<typeof savedCleanupCursor>,
    order: string[],
    at: number,
  ) {
    if (
      at < 0 ||
      at >= order.length ||
      c.players.length !== order.length ||
      !c.players.every((seat, index) => seat === order[index])
    )
      throw Error("Invalid saved phase cleanup recipients");
    return order[at];
  }
  function validateMarkSweep(
    child: ReturnType<typeof readLifecycleSaveChild>,
    target: string,
    suffix: string,
    numeric: boolean,
  ) {
    validateLifecycleOperation(
      child,
      numeric ? "clear-numeric-marks" : "clear-player-marks",
      (value) =>
        savedFields(value, "target", "suffix") &&
        value.target === target &&
        value.suffix === suffix,
    );
  }
  function readPendingImperial(game: G) {
    const order = game.imperialOrder;
    if (
      !order ||
      order.invoke !== false ||
      !Number.isSafeInteger(order.cardID) ||
      order.cardID < 0
    )
      throw Error("Invalid saved Imperial Order pending state");
    return order.cardID;
  }
  function savedImperialCardMatches(
    value: TriggerData,
    original: CardEffect["card"],
  ) {
    return (
      savedFields(
        value,
        "type",
        "name",
        "className",
        "skillName",
        "materialIDs",
        "flags",
      ) &&
      value.type === original.type &&
      value.name === original.name &&
      value.className === original.className &&
      value.skillName === original.skillName &&
      Array.isArray(value.materialIDs) &&
      value.materialIDs.length === original.materialIDs.length &&
      value.materialIDs.every(
        (id, index) => id === original.materialIDs[index],
      ) &&
      Array.isArray(value.flags) &&
      value.flags.length === original.flags.length &&
      value.flags.every((flag, index) => flag === original.flags[index])
    );
  }
  return [root, changing, end, start];
}
