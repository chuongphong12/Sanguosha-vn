import { readDeathIdentity } from "./death";
import { generalDefinition, type GeneralGame } from "./general-identity";
import type { OperationHandler, TriggerData } from "./scheduler";
import {
  lifecycleGender,
  lifecycleRecord,
  lifecycleTarget,
  lifecycleNoticeOperation,
  validateGeneralLifecycleSink,
  validateLifecycleNoticeChild,
  type GeneralGender,
  type GeneralLifecycleNotice,
  type GeneralLifecycleNoticeGame,
} from "./general-lifecycle-notices";

export interface GeneralChangeGame
  extends GeneralGame, GeneralLifecycleNoticeGame {
  playerGenders: Record<string, GeneralGender>;
  bianhuaChoice: Record<string, string | null>;
}
export type GeneralChangeMetadata = Readonly<
  Record<string, { gender: GeneralGender; bianhua: boolean }>
>;
export function createGeneralChangeOperation<G extends GeneralChangeGame>(
  supplied: GeneralChangeMetadata,
): OperationHandler<G> {
  if (!lifecycleRecord(supplied))
    throw Error("Invalid general change metadata");
  const definitions = structuredClone(supplied);
  for (const d of Object.values(definitions)) {
    if (
      !lifecycleRecord(d) ||
      Object.keys(d).length !== 2 ||
      typeof d.bianhua !== "boolean"
    )
      throw Error("Invalid general change metadata");
    lifecycleGender(d.gender);
  }
  function definition(name: string) {
    if (!Object.prototype.hasOwnProperty.call(definitions, name))
      throw Error("Missing general change metadata");
    return definitions[name];
  }
  function input(game: G, data: TriggerData) {
    if (
      !lifecycleRecord(data) ||
      Object.keys(data).length !== 3 ||
      typeof data.head !== "boolean" ||
      typeof data.name !== "string" ||
      !data.name
    )
      throw Error("Invalid general change input");
    const target = lifecycleTarget(game, data.target);
    generalDefinition(game, data.name);
    definition(data.name);
    return { target, head: data.head, name: data.name };
  }
  type Cursor = ReturnType<typeof input> & {
    stage: "property" | "gender" | "filter";
    gender: GeneralGender | null;
  };
  function cursor(
    data: TriggerData,
    request: ReturnType<typeof input>,
  ): Cursor {
    if (
      !lifecycleRecord(data) ||
      Object.keys(data).length !== 5 ||
      data.target !== request.target ||
      data.head !== request.head ||
      data.name !== request.name ||
      (data.stage !== "property" &&
        data.stage !== "gender" &&
        data.stage !== "filter") ||
      (data.stage === "property" && data.gender !== null) ||
      (data.stage === "gender" && data.gender === null)
    )
      throw Error("Invalid general change cursor");
    const gender = data.gender === null ? null : lifecycleGender(data.gender);
    return { ...request, stage: data.stage, gender };
  }
  function property(
    game: G,
    c: ReturnType<typeof input>,
  ): GeneralLifecycleNotice {
    return {
      kind: "general-property",
      target: c.target,
      head: c.head,
      name: c.name,
      recipients: game.seatOrder.filter(
        (p) => c.name !== "anjiang" || p !== c.target,
      ),
    };
  }
  function nextGender(game: G, c: Cursor): GeneralGender | null {
    const identity = readDeathIdentity(game, c.target);
    if (!c.head)
      return identity.headShown
        ? null
        : c.name === "anjiang"
          ? "sexless"
          : definition(c.name).gender;
    if (c.name === "anjiang")
      return identity.deputyShown
        ? definition(game.displayedGenerals[c.target].deputy).gender
        : "sexless";
    const d = definition(c.name),
      choice = game.bianhuaChoice[c.target];
    return d.bianhua &&
      choice &&
      Object.prototype.hasOwnProperty.call(definitions, choice)
      ? definitions[choice].gender
      : d.gender;
  }
  return {
    name: "general-change",
    validate: (game, op) => {
      const request = input(game, op.data),
        names = game.displayedGenerals?.[request.target];
      if (
        !names ||
        typeof names.head !== "string" ||
        typeof names.deputy !== "string" ||
        !lifecycleRecord(game.bianhuaChoice) ||
        (game.bianhuaChoice[request.target] !== null &&
          typeof game.bianhuaChoice[request.target] !== "string")
      )
        throw Error("Invalid general change state");
      for (const name of Object.keys(game.generalCatalog)) definition(name);
      lifecycleGender(game.playerGenders?.[request.target]);
      readDeathIdentity(game, request.target);
      validateGeneralLifecycleSink(game);
    },
    validateSave: (game, frame, _interruption, prompt, state) => {
      const request = input(game, frame.operation.data);
      if (
        frame.cleanup ||
        frame.answer ||
        prompt ||
        frame.child ||
        state?.child?.kind === "event"
      )
        throw Error("Invalid general change work");
      const pending =
        state?.child?.kind === "operation"
          ? state.child.operation
          : frame.operationChild?.operation;
      if (frame.continuation === null) {
        if (pending) throw Error("Invalid initial general change child");
        return;
      }
      const c = cursor(frame.continuation, request);
      if (!pending) {
        if (!state?.abandoning) throw Error("Missing general change child");
        return;
      }
      if (c.stage === "filter") {
        const d = pending.data;
        if (
          pending.name !== "general-refilter" ||
          !lifecycleRecord(d) ||
          Object.keys(d).length !== 1 ||
          d.target !== c.target
        )
          throw Error("Invalid general change filter child");
      } else
        validateLifecycleNoticeChild(
          game,
          pending,
          c.stage === "property"
            ? property(game, c)
            : {
                kind: "gender",
                target: c.target,
                gender: c.gender!,
                recipients: [...game.seatOrder],
              },
        );
    },
    validateResult: (game, result) => {
      input(game, result.operation.data);
      if (result.value !== null) throw Error("Invalid general change result");
    },
    run: ({ game, operation, continuation }) => {
      if (continuation === null) {
        const request = input(game, operation.data);
        game.displayedGenerals[request.target][
          request.head ? "head" : "deputy"
        ] = request.name;
        return {
          kind: "operation",
          operation: lifecycleNoticeOperation(property(game, request)),
          continuation: { ...request, stage: "property", gender: null },
        };
      }
      const c = cursor(continuation, input(game, operation.data));
      if (c.stage === "filter") return { kind: "return", value: null };
      if (c.stage === "property") {
        const gender = nextGender(game, c);
        if (gender !== null && gender !== game.playerGenders[c.target]) {
          game.playerGenders[c.target] = gender;
          c.gender = gender;
          c.stage = "gender";
          return {
            kind: "operation",
            operation: lifecycleNoticeOperation({
              kind: "gender",
              target: c.target,
              gender,
              recipients: [...game.seatOrder],
            }),
            continuation: c,
          };
        }
      }
      c.stage = "filter";
      return {
        kind: "operation",
        operation: { name: "general-refilter", data: { target: c.target } },
        continuation: c,
      };
    },
  };
}
