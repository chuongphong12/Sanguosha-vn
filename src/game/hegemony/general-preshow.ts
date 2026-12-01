import type { RoomSkillGame } from "./room-skills";
import type {
  OperationHandler,
  TriggerData,
  TriggerOperation,
} from "./scheduler";

export type GeneralPreshowNotice =
  | { kind: "update-preshow"; target: string; skills: Record<string, boolean> }
  | { kind: "update-skill"; target: string };

/** Internal profile state; not implicitly installed in existing Room profiles. */
export interface GeneralPreshowGame extends Pick<RoomSkillGame, "ownedSkills"> {
  seatOrder: string[];
  generalPreshowNotices: GeneralPreshowNotice[];
}
export type PreshowDefinitions = Readonly<
  Record<string, { canPreshow: boolean }>
>;

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function target(game: GeneralPreshowGame, value: unknown): string {
  if (typeof value !== "string" || !game.seatOrder.includes(value))
    throw Error("Invalid preshow target");
  return value;
}
function skillMap(value: unknown): Record<string, boolean> {
  if (
    !record(value) ||
    Object.values(value).some((v) => typeof v !== "boolean")
  )
    throw Error("Invalid preshow skill map");
  return structuredClone(value) as Record<string, boolean>;
}
function notice(
  game: GeneralPreshowGame,
  value: unknown,
): GeneralPreshowNotice {
  if (!record(value)) throw Error("Invalid preshow notice");
  const recipient = target(game, value.target);
  if (value.kind === "update-skill" && Object.keys(value).length === 2)
    return { kind: "update-skill", target: recipient };
  if (value.kind === "update-preshow" && Object.keys(value).length === 3)
    return {
      kind: "update-preshow",
      target: recipient,
      skills: skillMap(value.skills),
    };
  throw Error("Invalid preshow notice");
}
function notices(game: GeneralPreshowGame) {
  if (!Array.isArray(game.generalPreshowNotices))
    throw Error("Invalid preshow sink");
  return game.generalPreshowNotices.map((n) => notice(game, n));
}
/** Detached, recipient-only view. This is not wired to the public match router. */
export function generalPreshowView(
  game: GeneralPreshowGame,
  viewer: string | null,
): GeneralPreshowNotice[] {
  return notices(game).filter((n) => n.target === viewer);
}

export function createGeneralPreshowOperations<G extends GeneralPreshowGame>(
  supplied: PreshowDefinitions,
): OperationHandler<G>[] {
  if (
    !record(supplied) ||
    Object.values(supplied).some(
      (d) =>
        !record(d) ||
        Object.keys(d).length !== 1 ||
        typeof d.canPreshow !== "boolean",
    )
  )
    throw Error("Invalid preshow definitions");
  const definitions = structuredClone(supplied);
  function known(skills: Record<string, boolean>) {
    if (
      Object.keys(skills).some(
        (s) => !Object.prototype.hasOwnProperty.call(definitions, s),
      )
    )
      throw Error("Missing preshow skill definition");
  }
  function input(game: G, data: TriggerData) {
    if (
      !record(data) ||
      Object.keys(data).length !== 3 ||
      typeof data.head !== "boolean" ||
      typeof data.enabled !== "boolean"
    )
      throw Error("Invalid preshow input");
    return {
      target: target(game, data.target),
      head: data.head,
      enabled: data.enabled,
    };
  }
  function ledger(game: G, player: string) {
    const slots = game.ownedSkills?.[player];
    if (!record(slots)) throw Error("Invalid preshow ledger");
    const head = skillMap(slots.head),
      deputy = skillMap(slots.deputy);
    known(head);
    known(deputy);
    return { head, deputy };
  }
  function readNotice(game: G, data: TriggerData) {
    const n = notice(game, data);
    if (n.kind === "update-preshow") known(n.skills);
    return n;
  }
  type Cursor = {
    target: string;
    head: boolean;
    enabled: boolean;
    stage: 1 | 2;
    snapshot: Record<string, boolean>;
  };
  function cursor(
    data: TriggerData,
    request: ReturnType<typeof input>,
  ): Cursor {
    if (
      !record(data) ||
      Object.keys(data).length !== 5 ||
      data.target !== request.target ||
      data.head !== request.head ||
      data.enabled !== request.enabled ||
      (data.stage !== 1 && data.stage !== 2)
    )
      throw Error("Invalid preshow cursor");
    const snapshot = skillMap(data.snapshot);
    known(snapshot);
    return { ...request, stage: data.stage, snapshot };
  }
  function child(c: Cursor): TriggerOperation {
    return {
      name: "general-preshow-notice",
      data:
        c.stage === 1
          ? {
              kind: "update-preshow",
              target: c.target,
              skills: structuredClone(c.snapshot),
            }
          : { kind: "update-skill", target: c.target },
    };
  }
  return [
    {
      name: "general-preshow",
      validateSave: (game, frame, _interruption, prompt, state) => {
        const request = input(game, frame.operation.data);
        if (
          frame.cleanup ||
          prompt ||
          frame.answer ||
          frame.child ||
          state?.child?.kind === "event"
        )
          throw Error("Invalid preshow work");
        const pending =
          state?.child?.kind === "operation"
            ? state.child.operation
            : frame.operationChild?.operation;
        if (frame.continuation === null) {
          if (pending) throw Error("Invalid initial preshow child");
          return;
        }
        const c = cursor(frame.continuation, request);
        if (!pending) {
          if (!state?.abandoning) throw Error("Missing preshow child");
          return;
        }
        const n = readNotice(game, pending.data),
          expected = child(c).data;
        if (
          pending.name !== "general-preshow-notice" ||
          !record(expected) ||
          n.target !== c.target ||
          n.kind !== expected.kind ||
          (n.kind === "update-preshow" &&
            (Object.keys(n.skills).length !== Object.keys(c.snapshot).length ||
              Object.entries(c.snapshot).some(
                ([s, v]) =>
                  !Object.prototype.hasOwnProperty.call(n.skills, s) ||
                  n.skills[s] !== v,
              )))
        )
          throw Error("Invalid preshow notice child");
      },
      validateResult: (game, result) => {
        input(game, result.operation.data);
        if (result.value !== null) throw Error("Invalid preshow result");
      },
      validate: (game, op) => {
        const request = input(game, op.data);
        ledger(game, request.target);
        notices(game);
      },
      run: ({ game, operation, continuation }) => {
        if (continuation !== null) {
          const c = cursor(continuation, input(game, operation.data));
          if (c.stage === 2) return { kind: "return", value: null };
          c.stage = 2;
          return { kind: "operation", operation: child(c), continuation: c };
        }
        const request = input(game, operation.data),
          slots = ledger(game, request.target),
          slot = request.head ? "head" : "deputy";
        notices(game);
        for (const skill of Object.keys(slots[slot]))
          if (definitions[skill].canPreshow)
            game.ownedSkills[request.target][slot][skill] = request.enabled;
        const current = game.ownedSkills[request.target];
        const merged = Object.fromEntries(
          [
            ...new Set([
              ...Object.keys(current.head),
              ...Object.keys(current.deputy),
            ]),
          ]
            .sort()
            .map((s) => [
              s,
              current.head[s] === true || current.deputy[s] === true,
            ]),
        );
        const c: Cursor = { ...request, stage: 1, snapshot: merged };
        return { kind: "operation", operation: child(c), continuation: c };
      },
    },
    {
      name: "general-preshow-notice",
      validateSave: (game, frame, _interruption, prompt, state) => {
        readNotice(game, frame.operation.data);
        if (
          frame.continuation !== null ||
          frame.cleanup ||
          prompt ||
          frame.answer ||
          frame.child ||
          frame.operationChild ||
          state?.child
        )
          throw Error("Invalid preshow notice work");
      },
      validateResult: (game, result) => {
        readNotice(game, result.operation.data);
        if (result.value !== null) throw Error("Invalid preshow notice result");
      },
      validate: (game, op) => {
        readNotice(game, op.data);
        notices(game);
      },
      run: ({ game, operation }) => {
        const n = readNotice(game, operation.data);
        notices(game);
        game.generalPreshowNotices.push(n);
        return { kind: "return", value: null };
      },
    },
  ];
}
