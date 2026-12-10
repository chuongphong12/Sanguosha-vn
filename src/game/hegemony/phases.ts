import type {
  OperationHandler,
  OperationStep,
  TriggerData,
  TriggerOperation,
} from "./scheduler";
import {
  readLifecycleSaveChild,
  savedFields,
  validateLifecycleEvent,
  validateLifecycleOperation,
} from "./turn-phase-save";

const PHASES = [
  "round-start",
  "start",
  "judge",
  "draw",
  "play",
  "discard",
  "finish",
  "not-active",
  "none",
] as const;
export type Phase = (typeof PHASES)[number];
export interface PhaseQueue {
  phases: Phase[];
  states: { phase: Phase; finished: boolean }[];
  index: number;
}
export interface PhaseGame {
  seatOrder: string[];
  alive: Record<string, boolean>;
  playerPhases: Record<string, string>;
  phaseQueues: Record<string, PhaseQueue>;
}
export interface PhaseRules {
  notify: (target: string, phase: Phase) => TriggerOperation | null;
  /** Pure mapping check for a saved presentation child. */
  validateNoticeSave?: (
    operation: Readonly<TriggerOperation>,
    target: string,
    phase: Phase,
  ) => void;
}
export function readPhase(value: TriggerData): Phase {
  if (typeof value !== "string" || !PHASES.includes(value as Phase))
    throw Error("Invalid phase");
  return value as Phase;
}
function target(game: PhaseGame, data: TriggerData) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    typeof data.target !== "string" ||
    !game.seatOrder.includes(data.target) ||
    typeof game.alive[data.target] !== "boolean"
  )
    throw Error("Invalid phase target");
  readPhase(game.playerPhases[data.target]);
  return data.target;
}
function event(
  name: string,
  player: string,
  data: TriggerData,
  continuation: TriggerData,
): OperationStep {
  return { kind: "event", event: { name, target: player, data }, continuation };
}
function chain(continuation: TriggerData): OperationStep {
  return {
    kind: "operation",
    operation: { name: "free-chain", data: null },
    continuation,
  };
}
function readQueue(game: PhaseGame, player: string): PhaseQueue {
  const queue = game.phaseQueues?.[player];
  if (
    !queue ||
    !Array.isArray(queue.phases) ||
    !Array.isArray(queue.states) ||
    !Number.isSafeInteger(queue.index) ||
    queue.index < 0 ||
    queue.states.some((state) => !state || typeof state.finished !== "boolean")
  )
    throw Error("Invalid phase queue");
  queue.phases.forEach(readPhase);
  queue.states.forEach((state) => readPhase(state.phase));
  return queue;
}
/** Returns whether native skip would permit a log; presentation is a package adapter. */
export function skipPhase(
  game: PhaseGame,
  player: string,
  phase: Phase | null,
): boolean {
  target(game, { target: player });
  const queue = readQueue(game, player);
  if (phase === null) {
    queue.states.forEach((state) => {
      state.finished = true;
    });
    return true;
  }
  readPhase(phase);
  const state = queue.states
    .slice(queue.index)
    .find((state) => state.phase === phase);
  if (state?.finished) return false;
  if (state) state.finished = true;
  return true;
}
export function insertPhase(
  game: PhaseGame,
  player: string,
  phase: Phase,
): void {
  target(game, { target: player });
  readPhase(phase);
  const queue = readQueue(game, player),
    index = queue.index + 1;
  if (index > queue.phases.length || index > queue.states.length)
    throw Error("Invalid phase insertion index");
  queue.phases.splice(index, 0, phase);
  queue.states.splice(index, 0, { phase, finished: false });
}
export function isPhaseSkipped(
  game: PhaseGame,
  player: string,
  phase: Phase,
): boolean {
  target(game, { target: player });
  readPhase(phase);
  const queue = readQueue(game, player);
  return (
    queue.states.slice(queue.index).find((state) => state.phase === phase)
      ?.finished ?? false
  );
}
export function createPhaseOperations<G extends PhaseGame>(
  rules: PhaseRules,
): OperationHandler<G>[] {
  const validateNoticeSave = rules.validateNoticeSave;
  function validateNotice(
    child: ReturnType<typeof readLifecycleSaveChild>,
    actor: string,
    phase: Phase,
  ) {
    if (child.event) throw Error("Invalid saved phase notice");
    if (child.operation) {
      if (!validateNoticeSave)
        throw Error("Missing phase notice save validator");
      validateNoticeSave(child.operation, actor, phase);
    }
  }
  function phasePair(
    data: TriggerData,
  ): data is Record<"from" | "to", TriggerData> {
    return (
      savedFields(data, "from", "to") &&
      readPhase(data.from) === data.from &&
      readPhase(data.to) === data.to
    );
  }
  const phaseActor = (data: TriggerData, actor: string) =>
    savedFields(data, "target") && data.target === actor;
  type Execute = { target: string; stage: number; consumed: boolean };
  const execute: OperationHandler<G> = {
    name: "execute-phase",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const player = target(game, frame.operation.data);
      if (!phaseActor(frame.operation.data, player))
        throw Error("Invalid saved execute-phase input");
      const child = readLifecycleSaveChild(frame, prompt, state);
      const c = frame.continuation;
      if (c === null) return;
      if (
        !savedFields(c, "target", "stage", "consumed") ||
        c.target !== player ||
        typeof c.consumed !== "boolean" ||
        (c.consumed && [1, 3, 4, 7].some((stage) => stage === c.stage))
      )
        throw Error("Invalid saved execute-phase cursor");
      switch (c.stage) {
        case 1:
        case 7:
          if ((c.stage === 7) !== (game.playerPhases[player] === "not-active"))
            throw Error("Invalid saved phase start stage");
          validateLifecycleEvent(child, "EventPhaseStart", player);
          break;
        case 3:
          validateLifecycleEvent(child, "EventPhaseProceeding", player);
          break;
        case 5:
          validateLifecycleEvent(child, "EventPhaseEnd", player);
          break;
        case 2:
        case 4:
        case 6:
          validateLifecycleOperation(child, "free-chain");
          break;
        default:
          throw Error("Invalid saved execute-phase stage");
      }
    },
    validateResult: (game, result) => {
      if (
        !phaseActor(
          result.operation.data,
          target(game, result.operation.data),
        ) ||
        result.value !== null
      )
        throw Error("Invalid saved execute-phase result");
    },
    validate: (game, operation) => {
      target(game, operation.data);
    },
    run: ({ game, operation, continuation, child }): OperationStep => {
      const c: Execute =
        continuation === null
          ? { target: target(game, operation.data), stage: 0, consumed: false }
          : (structuredClone(continuation) as Execute);
      if (c.stage === 1 && child) c.consumed = child.consumed;
      while (true)
        switch (c.stage++) {
          case 0:
            if (game.playerPhases[c.target] === "not-active") c.stage = 7;
            return event("EventPhaseStart", c.target, null, c);
          case 1:
            return chain(c);
          case 2:
            if (!c.consumed)
              return event("EventPhaseProceeding", c.target, null, c);
            c.stage = 4;
            break;
          case 3:
            return chain(c);
          case 4:
            if (game.alive[c.target])
              return event("EventPhaseEnd", c.target, null, c);
            c.stage = 6;
            break;
          case 5:
            return chain(c);
          case 6:
          case 7:
            return { kind: "return", value: null };
          default:
            throw Error("Invalid execute-phase continuation");
        }
    },
  };
  type Change = { target: string; from: Phase; to: Phase; stage: number };
  function changeInput(game: G, data: TriggerData) {
    const player = target(game, data);
    readQueue(game, player);
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw Error("Invalid phase change");
    return {
      target: player,
      from: readPhase(data.from),
      to: readPhase(data.to),
      stage: 0,
    };
  }
  const change: OperationHandler<G> = {
    name: "change-phase",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const expected = changeInput(game, frame.operation.data);
      if (!savedFields(frame.operation.data, "target", "from", "to"))
        throw Error("Invalid saved change-phase input");
      const child = readLifecycleSaveChild(frame, prompt, state);
      const c = frame.continuation;
      if (c === null) return;
      if (
        !savedFields(c, "target", "from", "to", "stage") ||
        c.target !== expected.target ||
        c.from !== expected.from ||
        c.to !== expected.to
      )
        throw Error("Invalid saved change-phase cursor");
      switch (c.stage) {
        case 1:
          validateLifecycleEvent(
            child,
            "EventPhaseChanging",
            expected.target,
            phasePair,
          );
          break;
        case 2:
          validateNotice(child, expected.target, expected.to);
          break;
        case 3:
          validateLifecycleOperation(child, "execute-phase", (data) =>
            phaseActor(data, expected.target),
          );
          break;
        default:
          throw Error("Invalid saved change-phase stage");
      }
    },
    validateResult: (game, result) => {
      const expected = changeInput(game, result.operation.data);
      if (
        !savedFields(result.operation.data, "target", "from", "to") ||
        typeof result.value !== "boolean" ||
        (result.value && expected.to === "not-active")
      )
        throw Error("Invalid saved change-phase result");
    },
    validate: (game, operation) => {
      changeInput(game, operation.data);
    },
    run: ({ game, operation, continuation, child }): OperationStep => {
      const c: Change =
        continuation === null
          ? changeInput(game, operation.data)
          : (structuredClone(continuation) as Change);
      while (true)
        switch (c.stage++) {
          case 0:
            game.playerPhases[c.target] = "none";
            return event(
              "EventPhaseChanging",
              c.target,
              { from: c.from, to: c.to },
              c,
            );
          case 1: {
            if (child?.consumed && c.to !== "not-active") {
              game.playerPhases[c.target] = c.from;
              return { kind: "return", value: true };
            }
            game.playerPhases[c.target] = c.to;
            const notice = rules.notify(c.target, c.to);
            if (notice)
              return { kind: "operation", operation: notice, continuation: c };
            break;
          }
          case 2:
            readQueue(game, c.target).phases.shift();
            return {
              kind: "operation",
              operation: { name: "execute-phase", data: { target: c.target } },
              continuation: c,
            };
          case 3:
            return { kind: "return", value: false };
          default:
            throw Error("Invalid change-phase continuation");
        }
    },
  };
  type Play = {
    target: string;
    stage: number;
    index: number;
    data: { from: Phase; to: Phase };
    skip: boolean;
    outcome?: { from: Phase; to: Phase; consumed: boolean };
  };
  function input(game: G, data: TriggerData) {
    const player = target(game, data);
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      !Array.isArray(data.phases)
    )
      throw Error("Invalid phase sequence");
    const phases = data.phases.map(readPhase);
    readQueue(game, player);
    return { player, phases };
  }
  const play: OperationHandler<G> = {
    name: "play-phases",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const { player } = input(game, frame.operation.data);
      if (!savedFields(frame.operation.data, "target", "phases"))
        throw Error("Invalid saved play-phases input");
      const child = readLifecycleSaveChild(frame, prompt, state);
      const c = frame.continuation;
      if (c === null) return;
      const queue = readQueue(game, player);
      if (
        !(
          savedFields(c, "target", "stage", "index", "data", "skip") ||
          savedFields(c, "target", "stage", "index", "data", "skip", "outcome")
        ) ||
        c.target !== player ||
        typeof c.skip !== "boolean" ||
        typeof c.index !== "number" ||
        !Number.isSafeInteger(c.index) ||
        c.index < 0 ||
        c.index >= queue.states.length ||
        (c.stage !== 6 &&
          (c.index !== queue.index ||
            queue.phases.length !== queue.states.length)) ||
        !phasePair(c.data)
      )
        throw Error("Invalid saved play-phases cursor");
      if (c.stage === 1 || c.stage === 6) {
        if (c.outcome !== undefined)
          throw Error("Unexpected saved phase change outcome");
      } else if (
        !savedFields(c.outcome, "from", "to", "consumed") ||
        c.outcome.from !== c.data.from ||
        c.outcome.to !== c.data.to ||
        c.outcome.consumed !== c.skip
      ) {
        throw Error("Invalid saved phase change outcome");
      }
      switch (c.stage) {
        case 1:
          validateLifecycleEvent(
            child,
            "EventPhaseChanging",
            player,
            phasePair,
          );
          break;
        case 2:
          validateLifecycleOperation(child, "free-chain");
          break;
        case 3:
          validateNotice(child, player, readPhase(c.data.to));
          break;
        case 4:
          validateLifecycleEvent(
            child,
            "EventPhaseSkipping",
            player,
            phasePair,
          );
          break;
        case 5:
          validateLifecycleOperation(child, "execute-phase", (data) =>
            phaseActor(data, player),
          );
          break;
        case 6:
          validateLifecycleOperation(
            child,
            "change-phase",
            (data) =>
              savedFields(data, "target", "from", "to") &&
              data.target === player &&
              readPhase(data.from) === data.from &&
              data.to === "not-active",
          );
          break;
        default:
          throw Error("Invalid saved play-phases stage");
      }
    },
    validateResult: (game, result) => {
      input(game, result.operation.data);
      if (
        !savedFields(result.operation.data, "target", "phases") ||
        result.value !== null
      )
        throw Error("Invalid saved play-phases result");
    },
    validate: (game, operation) => {
      input(game, operation.data);
    },
    run: ({ game, operation, continuation, child }): OperationStep => {
      let c: Play;
      if (continuation === null) {
        const { player, phases } = input(game, operation.data);
        if (!phases.length) phases.push(...PHASES.slice(0, 8));
        else if (!phases.includes("not-active")) phases.push("not-active");
        game.phaseQueues[player] = {
          phases,
          states: phases.map((phase) => ({ phase, finished: false })),
          index: readQueue(game, player).index,
        };
        c = {
          target: player,
          index: 0,
          stage: 0,
          data: { from: readPhase(game.playerPhases[player]), to: phases[0] },
          skip: false,
        };
      } else c = structuredClone(continuation) as Play;
      if (c.stage === 1 && child) {
        const data = child.event.data;
        if (!data || typeof data !== "object" || Array.isArray(data))
          throw Error("Invalid phase change");
        c.data = { from: readPhase(data.from), to: readPhase(data.to) };
        c.skip = child.consumed;
        c.outcome = { ...c.data, consumed: child.consumed };
      }
      if (
        c.stage === 4 &&
        child &&
        !child.consumed &&
        game.phaseQueues[c.target].phases[c.index] !== "not-active"
      ) {
        c.index++;
        c.stage = 0;
      }
      while (true) {
        const queue = game.phaseQueues[c.target];
        switch (c.stage++) {
          case 0:
            if (c.index >= queue.states.length)
              return { kind: "return", value: null };
            delete c.outcome;
            if (!game.alive[c.target]) {
              c.stage = 6;
              return {
                kind: "operation",
                operation: {
                  name: "change-phase",
                  data: {
                    target: c.target,
                    from: readPhase(game.playerPhases[c.target]),
                    to: "not-active",
                  },
                },
                continuation: c,
              };
            }
            queue.index = c.index;
            c.data = {
              from: readPhase(game.playerPhases[c.target]),
              to: queue.phases[c.index],
            };
            readPhase(c.data.to);
            game.playerPhases[c.target] = "none";
            return event("EventPhaseChanging", c.target, c.data, c);
          case 1:
            return chain(c);
          case 2: {
            queue.phases[c.index] = queue.states[c.index].phase = c.data.to;
            game.playerPhases[c.target] = c.data.to;
            const notice = rules.notify(c.target, c.data.to);
            if (notice)
              return { kind: "operation", operation: notice, continuation: c };
            break;
          }
          case 3:
            if (c.skip || queue.states[c.index].finished)
              return event("EventPhaseSkipping", c.target, c.data, c);
            break;
          case 4:
            return {
              kind: "operation",
              operation: { name: "execute-phase", data: { target: c.target } },
              continuation: c,
            };
          case 5:
            if (game.playerPhases[c.target] === "not-active")
              return { kind: "return", value: null };
            c.index++;
            c.stage = 0;
            break;
          case 6:
            return { kind: "return", value: null };
          default:
            throw Error("Invalid play-phase continuation");
        }
      }
    },
  };
  return [play, execute, change];
}
