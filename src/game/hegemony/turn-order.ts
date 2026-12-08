import { damageRoomTags } from "./damage";
import { deathOrder, livingPlayers } from "./death";
import type { TurnStartGame } from "./turn-start";
import type { RoomLedgerGame } from "./phase-state";
import { readPhase } from "./phases";
import { readSlashAlive, readSlashInteger } from "./slash";
import type {
  FrameSaveContext,
  OperationFrame,
  OperationHandler,
  OperationStep,
  TriggerData,
  TriggerPrompt,
} from "./scheduler";

export type NormalTurnState =
  { stage: "regular"; anchor: null } | { stage: "extra"; anchor: string };
export type NormalTurnGame = TurnStartGame &
  RoomLedgerGame & { turnOrder: NormalTurnState };
function current(game: NormalTurnGame) {
  const target = game.currentPlayer;
  if (target === null || !game.seatOrder.includes(target))
    throw Error("Invalid normal-turn actor");
  return target;
}
function finished(game: NormalTurnGame) {
  if (
    game.gameResult !== undefined &&
    game.gameResult !== null &&
    typeof game.gameResult !== "string"
  )
    throw Error("Invalid turn result");
  return game.gameResult !== undefined && game.gameResult !== null;
}
function validate(game: NormalTurnGame) {
  const cursor = game.turnOrder;
  if (
    !cursor ||
    (cursor.stage === "regular"
      ? cursor.anchor !== null
      : cursor.stage !== "extra" ||
        typeof cursor.anchor !== "string" ||
        !game.seatOrder.includes(cursor.anchor))
  )
    throw Error("Invalid normal-turn cursor");
  if (finished(game)) return;
  current(game);
  if (cursor.stage === "extra") extraList(game);
}
function extraList(game: NormalTurnGame) {
  const list = damageRoomTags(game).ExtraTurnList;
  if (list === undefined || list === null) return null;
  if (!Array.isArray(list) || list.some((p) => typeof p !== "string"))
    throw Error("Invalid extra-turn list");
  return list as string[];
}
/** Native findPlayer(name), including displayed head aliases and '+' alternatives. */
function extraPlayer(game: NormalTurnGame, name: string) {
  const names = name.split("+");
  return (
    livingPlayers(game).find((p) => {
      if (!readSlashAlive(game, p)) throw Error("Invalid living turn actor");
      const head = game.displayedGenerals?.[p]?.head;
      if (typeof head !== "string")
        throw Error("Invalid displayed turn general");
      return names.includes(p) || names.includes(head);
    }) ?? null
  );
}
/** getNextAlive(1, false): dead seats are skipped, removed living seats remain eligible. */
function nextAlive(
  seats: readonly string[],
  anchor: string,
  alive: readonly boolean[],
) {
  const index = seats.indexOf(anchor);
  for (let i = 1; i <= seats.length; i++) {
    const seat = (index + i) % seats.length;
    if (alive[seat]) return seats[seat];
  }
  return anchor;
}

function captureNext(game: NormalTurnGame, anchor: string) {
  const aliveAtSelection = game.seatOrder.map((seat) =>
    readSlashAlive(game, seat),
  );
  return {
    next: nextAlive(game.seatOrder, anchor, aliveAtSelection),
    aliveAtSelection,
  };
}

function matchesCapturedNext(
  game: NormalTurnGame,
  anchor: string,
  cursor: Record<string, TriggerData>,
) {
  const alive = cursor.aliveAtSelection;
  return (
    Array.isArray(alive) &&
    alive.length === game.seatOrder.length &&
    // Supported turn cleanup can kill a seat after selection.
    alive.every(
      (status, index): status is boolean =>
        typeof status === "boolean" &&
        (status || !readSlashAlive(game, game.seatOrder[index])),
    ) &&
    cursor.next === nextAlive(game.seatOrder, anchor, alive)
  );
}

function fields(
  data: TriggerData,
  keys: readonly string[],
): data is Record<string, TriggerData> {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Object.keys(data).length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(data, key))
  );
}

function savedBoundary(
  frame: Readonly<OperationFrame>,
  prompt: Readonly<TriggerPrompt> | null,
  state?: Readonly<FrameSaveContext>,
) {
  const child = state?.child;
  if (
    frame.operation.data !== null ||
    prompt ||
    frame.answer !== null ||
    frame.cleanup ||
    (child && (frame.child || frame.operationChild)) ||
    (frame.child && frame.operationChild)
  )
    throw Error("Invalid saved turn root boundary");
  return {
    event: child?.kind === "event" ? child.event : frame.child?.event,
    operation:
      child?.kind === "operation"
        ? child.operation
        : frame.operationChild?.operation,
  };
}

/** Trusted roots only. Each step emits at most one TurnStart; match v3 owns pumping/unwind classification. */
export function createNormalTurnOperations<
  G extends NormalTurnGame,
>(): OperationHandler<G>[] {
  type Advance = ReturnType<typeof captureNext> & {
    players: string[];
    index: number;
  };
  return [
    {
      name: "normal-turn-step",
      validateSave: (game, frame, _interruption, prompt, state) => {
        validate(game);
        const { event, operation } = savedBoundary(frame, prompt, state);
        const cursor = frame.continuation;
        if (cursor === null) {
          if (event || operation || frame.actors[0] !== game.currentPlayer)
            throw Error("Invalid saved initial normal turn");
          return;
        }
        if (game.turnOrder.stage !== "extra")
          throw Error("Invalid saved normal turn stage");
        if (cursor === true) {
          if (
            frame.actors[0] === null ||
            operation ||
            (!event && !state?.abandoning) ||
            (event &&
              (event.name !== "TurnStart" ||
                event.target !== current(game) ||
                event.data !== null))
          )
            throw Error("Invalid saved TurnStart child");
          return;
        }

        // The mark sweep captures the fixed seat rotation. Its next actor is
        // historical: callbacks can change who is alive before the sweep ends.
        const order = deathOrder(game);
        if (
          frame.actors[0] !== game.currentPlayer ||
          !fields(cursor, ["next", "aliveAtSelection", "players", "index"]) ||
          !matchesCapturedNext(game, game.turnOrder.anchor, cursor) ||
          !Array.isArray(cursor.players) ||
          cursor.players.length !== order.length ||
          !cursor.players.every((actor, index) => actor === order[index]) ||
          typeof cursor.index !== "number" ||
          !Number.isSafeInteger(cursor.index) ||
          cursor.index < 1 ||
          cursor.index > order.length
        )
          throw Error("Invalid saved normal turn advance");
        if (
          event ||
          (!operation && !state?.abandoning) ||
          (operation &&
            (operation.name !== "clear-player-marks" ||
              !fields(operation.data, ["target", "suffix"]) ||
              operation.data.target !== order[cursor.index - 1] ||
              operation.data.suffix !== "-round"))
        )
          throw Error("Invalid saved round mark child");
      },
      validateResult: (game, result) => {
        const value = result.value;
        if (
          result.operation.data !== null ||
          (value !== "turn" &&
            value !== "finished" &&
            value !== "advanced" &&
            value !== "extra-skipped") ||
          ((value === "turn" || value === "extra-skipped") &&
            (finished(game) || game.turnOrder.stage !== "extra")) ||
          (value === "advanced" &&
            (game.turnOrder.stage !== "regular" ||
              game.turnOrder.anchor !== null)) ||
          (value === "finished" && !finished(game))
        )
          throw Error("Invalid saved normal turn result");
      },
      validate: (game) => {
        validate(game);
      },
      run: ({ game, continuation }): OperationStep => {
        if (continuation === true)
          return {
            kind: "return",
            value: finished(game) ? "finished" : "turn",
          };
        let advance: Advance | null =
          continuation === null
            ? null
            : (structuredClone(continuation) as Advance);
        if (advance === null) {
          if (finished(game)) return { kind: "return", value: "finished" };
          const cursor = game.turnOrder;
          let target: string;
          if (cursor.stage === "regular") {
            target = current(game);
            game.turnOrder = { stage: "extra", anchor: target };
          } else {
            const list = extraList(game);
            if (list?.length) {
              const name = list[0];
              damageRoomTags(game).ExtraTurnList = list.slice(1);
              const player = extraPlayer(game, name);
              if (player === null)
                return { kind: "return", value: "extra-skipped" };
              target = player;
              game.currentPlayer = target;
            } else {
              if (list) delete damageRoomTags(game).ExtraTurnList;
              const captured = captureNext(game, cursor.anchor);
              advance = {
                ...captured,
                players:
                  readSlashInteger(game.seats[captured.next]) <=
                  readSlashInteger(game.seats[cursor.anchor])
                    ? deathOrder(game)
                    : [],
                index: 0,
              };
            }
          }
          if (advance === null)
            return {
              kind: "event",
              event: { name: "TurnStart", target: target!, data: null },
              continuation: true,
            };
        }
        while (advance.index < advance.players.length) {
          const target = advance.players[advance.index++];
          return {
            kind: "operation",
            operation: {
              name: "clear-player-marks",
              data: { target, suffix: "-round" },
            },
            continuation: advance,
          };
        }
        game.currentPlayer = advance.next;
        game.turnOrder = { stage: "regular", anchor: null };
        return { kind: "return", value: "advanced" };
      },
    },
    {
      name: "recover-normal-turn",
      validateSave: (game, frame, _interruption, prompt, state) => {
        const player = current(game);
        readPhase(game.playerPhases[player]);
        const { event, operation } = savedBoundary(frame, prompt, state);
        const cursor = frame.continuation;
        if (frame.actors[0] !== player)
          throw Error("Invalid saved recovery root actor");
        if (cursor === null) {
          if (event || operation)
            throw Error("Invalid saved initial turn recovery");
          return;
        }
        if (
          !fields(cursor, ["player", "next", "aliveAtSelection", "stage"]) ||
          cursor.player !== player
        )
          throw Error("Invalid saved turn recovery cursor");
        if (cursor.stage === 1) {
          if (
            cursor.next !== null ||
            cursor.aliveAtSelection !== null ||
            operation ||
            (!event && !state?.abandoning) ||
            (event &&
              (event.name !== "TurnBroken" ||
                event.target !== player ||
                event.data !== null))
          )
            throw Error("Invalid saved TurnBroken child");
          return;
        }
        if (
          (cursor.stage !== 2 && cursor.stage !== 3) ||
          !matchesCapturedNext(game, player, cursor) ||
          event ||
          (!operation && !state?.abandoning)
        )
          throw Error("Invalid saved recovery advance");
        if (!operation) return;
        const { name, data } = operation;
        if (cursor.stage === 2) {
          if (
            name !== "phase-cleanup" ||
            !fields(data, ["event", "target", "data"]) ||
            data.event !== "EventPhaseEnd" ||
            data.target !== player ||
            data.data !== null
          )
            throw Error("Invalid saved recovery cleanup child");
        } else if (
          name !== "change-phase" ||
          !fields(data, ["target", "from", "to"]) ||
          data.target !== player ||
          data.to !== "not-active" ||
          readPhase(data.from) !== data.from
        )
          throw Error("Invalid saved recovery phase child");
      },
      validateResult: (game, result) => {
        if (
          result.operation.data !== null ||
          result.value !== "recovered" ||
          game.turnOrder.stage !== "regular" ||
          game.turnOrder.anchor !== null
        )
          throw Error("Invalid saved recovery result");
      },
      validate: (game) => {
        readPhase(game.playerPhases[current(game)]);
      },
      run: ({ game, continuation }): OperationStep => {
        type Recovery = {
          player: string;
          next: string | null;
          aliveAtSelection: boolean[] | null;
          stage: number;
        };
        const c: Recovery =
          continuation === null
            ? {
                player: current(game),
                next: null,
                aliveAtSelection: null,
                stage: 0,
              }
            : (structuredClone(continuation) as Recovery);
        while (true)
          switch (c.stage++) {
            case 0:
              return {
                kind: "event",
                event: { name: "TurnBroken", target: c.player, data: null },
                continuation: c,
              };
            case 1:
              Object.assign(c, captureNext(game, c.player));
              if (readPhase(game.playerPhases[c.player]) !== "not-active")
                return {
                  kind: "operation",
                  operation: {
                    name: "phase-cleanup",
                    data: {
                      event: "EventPhaseEnd",
                      target: c.player,
                      data: null,
                    },
                  },
                  continuation: c,
                };
              c.stage = 3;
              break;
            case 2:
              return {
                kind: "operation",
                operation: {
                  name: "change-phase",
                  data: {
                    target: c.player,
                    from: readPhase(game.playerPhases[c.player]),
                    to: "not-active",
                  },
                },
                continuation: c,
              };
            case 3:
              game.currentPlayer = c.next!;
              game.turnOrder = { stage: "regular", anchor: null };
              return { kind: "return", value: "recovered" };
            default:
              throw Error("Invalid normal-turn recovery continuation");
          }
      },
    },
  ];
}
