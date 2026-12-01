import type { CardMovementGame } from "./movement";
import type { OperationHandler, TriggerData } from "./scheduler";
import {
  validateWrappedCards,
  type WrappedCard,
  type WrappedCardRules,
} from "./wrapped-cards";
import {
  lifecycleFace,
  lifecycleRecord,
  lifecycleTarget,
  lifecycleNoticeOperation,
  readGeneralLifecycleNotice,
  validateLifecycleNoticeChild,
  validateGeneralLifecycleSink,
  type GeneralLifecycleNoticeGame,
  type GeneralLifecycleNotice,
} from "./general-lifecycle-notices";

export interface GeneralRefilterGame
  extends CardMovementGame, GeneralLifecycleNoticeGame {
  wrappedCards: Record<number, WrappedCard>;
}
type Entry = { id: number; place: "hand" | "equip" };
type Cursor = {
  target: string;
  packet: Entry[];
  stage: "reset" | "updates";
  index: number;
  updates: GeneralLifecycleNotice[] | null;
};
export function createGeneralRefilterOperation<G extends GeneralRefilterGame>(
  rules: WrappedCardRules<G>,
): OperationHandler<G> {
  const originals = Object.fromEntries(
      Object.entries(rules.originals).map(([id, f]) => [id, lifecycleFace(f)]),
    ),
    filters = rules.filters;
  function input(game: G, data: TriggerData) {
    if (!lifecycleRecord(data) || Object.keys(data).length !== 1)
      throw Error("Invalid refilter input");
    return lifecycleTarget(game, data.target);
  }
  function packet(game: G, target: string): Entry[] {
    const result: Entry[] = [],
      allIDs = Object.values(game.cardZones).flatMap((z) => z.cards);
    for (const place of ["hand", "equip"] as const) {
      const zones = Object.values(game.cardZones).filter(
        (z) => z.owner === target && z.place === place,
      );
      // This internal profile stores each native ordered inventory as one zone.
      if (zones.length > 1) throw Error("Ambiguous refilter inventory");
      for (const id of zones[0]?.cards ?? []) {
        if (
          !Number.isSafeInteger(id) ||
          id < 0 ||
          allIDs.filter((other) => other === id).length !== 1
        )
          throw Error("Invalid refilter physical card");
        result.push({ id, place });
      }
    }
    validateWrappedCards(
      game,
      result.map((e) => e.id),
      { originals },
    );
    return result;
  }
  function resetNotice(game: G, c: Cursor, e: Entry): GeneralLifecycleNotice {
    return {
      kind: "reset-card",
      target: c.target,
      id: e.id,
      place: e.place,
      recipients: e.place === "hand" ? [c.target] : [...game.seatOrder],
    };
  }
  function readCursor(game: G, data: TriggerData, target: string): Cursor {
    if (
      !lifecycleRecord(data) ||
      Object.keys(data).length !== 5 ||
      data.target !== target ||
      !Array.isArray(data.packet) ||
      (data.stage !== "reset" && data.stage !== "updates") ||
      typeof data.index !== "number" ||
      !Number.isSafeInteger(data.index) ||
      data.index < 1
    )
      throw Error("Invalid refilter cursor");
    const packet: Entry[] = data.packet.map((e) => {
      if (
        !lifecycleRecord(e) ||
        Object.keys(e).length !== 2 ||
        typeof e.id !== "number" ||
        !Number.isSafeInteger(e.id) ||
        e.id < 0 ||
        !Object.prototype.hasOwnProperty.call(originals, e.id) ||
        (e.place !== "hand" && e.place !== "equip")
      )
        throw Error("Invalid refilter packet");
      return { id: e.id, place: e.place };
    });
    if (
      new Set(packet.map((e) => e.id)).size !== packet.length ||
      packet.some(
        (e, i) =>
          e.place === "hand" &&
          packet.slice(0, i).some((p) => p.place === "equip"),
      )
    )
      throw Error("Invalid refilter packet order");
    if (data.stage === "reset") {
      if (data.updates !== null || data.index > packet.length)
        throw Error("Invalid refilter reset cursor");
      return {
        target,
        packet,
        stage: "reset",
        index: data.index,
        updates: null,
      };
    }
    if (
      !Array.isArray(data.updates) ||
      data.index > data.updates.length ||
      !data.updates.length
    )
      throw Error("Invalid refilter update cursor");
    let previous = -1;
    const updates = data.updates.map((value) => {
      const n = readGeneralLifecycleNotice(game, value);
      if (n.kind !== "update-card" || n.target !== target)
        throw Error("Invalid captured refilter update");
      const index = packet.findIndex(
        (e) => e.id === n.id && e.place === n.place,
      );
      if (index <= previous) throw Error("Invalid captured refilter order");
      previous = index;
      return n;
    });
    return { target, packet, stage: "updates", index: data.index, updates };
  }
  return {
    name: "general-refilter",
    validateSave: (game, frame, _interruption, prompt, state) => {
      const target = input(game, frame.operation.data);
      if (
        frame.cleanup ||
        prompt ||
        frame.answer ||
        frame.child ||
        state?.child?.kind === "event"
      )
        throw Error("Invalid refilter work");
      const pending =
        state?.child?.kind === "operation"
          ? state.child.operation
          : frame.operationChild?.operation;
      if (frame.continuation === null) {
        if (pending) throw Error("Invalid initial refilter child");
        return;
      }
      const c = readCursor(game, frame.continuation, target);
      if (!pending) {
        if (!state?.abandoning) throw Error("Missing refilter child");
        return;
      }
      const expected =
        c.stage === "reset"
          ? resetNotice(game, c, c.packet[c.index - 1])
          : c.updates![c.index - 1];
      validateLifecycleNoticeChild(game, pending, expected);
    },
    validateResult: (game, result) => {
      input(game, result.operation.data);
      if (result.value !== null) throw Error("Invalid refilter result");
    },
    validate: (game, op) => {
      packet(game, input(game, op.data));
      validateGeneralLifecycleSink(game);
    },
    run: ({ game, operation, continuation }) => {
      const c: Cursor =
        continuation === null
          ? {
              target: input(game, operation.data),
              packet: packet(game, input(game, operation.data)),
              stage: "reset",
              index: 0,
              updates: null,
            }
          : (structuredClone(continuation) as Cursor);
      if (c.stage === "reset") {
        while (c.index < c.packet.length) {
          const e = c.packet[c.index++],
            card = game.wrappedCards[e.id];
          validateWrappedCards(game, [e.id], { originals });
          if (!card.modified) continue;
          game.wrappedCards[e.id] = {
            ...card,
            ...originals[e.id],
            modified: false,
          };
          return {
            kind: "operation",
            operation: lifecycleNoticeOperation(resetNotice(game, c, e)),
            continuation: c,
          };
        }
        const snapshot = structuredClone(game),
          mappings: Record<number, string> = {};
        for (const [zone, value] of Object.entries(game.cardZones))
          for (const id of value.cards) mappings[id] = zone;
        const selected = filters
          ? filters({
              game: structuredClone(snapshot),
              owner: c.target,
              mappings: structuredClone(mappings),
            })
          : [];
        if (
          !Array.isArray(selected) ||
          selected.some(
            (f) =>
              typeof f?.matches !== "function" ||
              typeof f?.transform !== "function",
          )
        )
          throw Error("Invalid refilter filters");
        c.updates = [];
        for (const e of c.packet) {
          let card = structuredClone(game.wrappedCards[e.id]),
            changed = false;
          for (let pass = 0; pass < selected.length; pass++) {
            let converged = true;
            for (const filter of selected) {
              const context = {
                game: structuredClone(snapshot),
                owner: c.target,
                mappings: structuredClone(mappings),
                id: e.id,
              };
              const match = filter.matches(context, structuredClone(card));
              if (typeof match !== "boolean")
                throw Error("Invalid refilter predicate");
              if (!match) continue;
              const face = lifecycleFace(
                filter.transform(context, structuredClone(card)),
              );
              card = { ...card, ...face, modified: true };
              snapshot.wrappedCards[e.id] = structuredClone(card);
              changed = true;
              converged = false;
            }
            if (converged) break;
          }
          game.wrappedCards[e.id] = card;
          if (changed)
            c.updates.push({
              kind: "update-card",
              target: c.target,
              id: e.id,
              place: e.place,
              recipients: e.place === "hand" ? [c.target] : [...game.seatOrder],
              face: lifecycleFace(card),
              flags: [...card.flags],
            });
        }
        c.stage = "updates";
        c.index = 0;
      }
      if (c.updates && c.index < c.updates.length)
        return {
          kind: "operation",
          operation: lifecycleNoticeOperation(c.updates[c.index++]),
          continuation: c,
        };
      return { kind: "return", value: null };
    },
  };
}
