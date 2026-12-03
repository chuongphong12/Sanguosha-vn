import type { OperationHandler, TriggerOperation } from "./scheduler";
import type { CardFace } from "./wrapped-cards";

export type GeneralGender = "sexless" | "male" | "female" | "neuter";
type RecipientNotice = { target: string; recipients: string[] };
type NoticeFace = Pick<CardFace, keyof CardFace>;
export type GeneralLifecycleNotice = RecipientNotice &
  (
    | { kind: "general-property"; head: boolean; name: string }
    | { kind: "gender"; gender: GeneralGender }
    | { kind: "skill-status"; head: boolean; shown: boolean }
    | {
        kind: "reveal-activity";
        head: boolean;
        shown: boolean;
        logged: boolean;
      }
    | { kind: "reset-card"; id: number; place: "hand" | "equip" }
    | {
        kind: "update-card";
        id: number;
        place: "hand" | "equip";
        face: NoticeFace;
        flags: string[];
      }
  );
export interface GeneralLifecycleNoticeGame {
  seatOrder: string[];
  generalLifecycleNotices: GeneralLifecycleNotice[];
}
export function lifecycleRecord(
  value: unknown,
): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
export function lifecycleTarget(
  game: { seatOrder: string[] },
  value: unknown,
): string {
  if (typeof value !== "string" || !game.seatOrder.includes(value))
    throw Error("Invalid lifecycle target");
  return value;
}
export function lifecycleGender(value: unknown): GeneralGender {
  if (
    value !== "sexless" &&
    value !== "male" &&
    value !== "female" &&
    value !== "neuter"
  )
    throw Error("Invalid general gender");
  return value;
}
export function lifecycleFace(value: unknown): NoticeFace {
  if (
    !lifecycleRecord(value) ||
    typeof value.name !== "string" ||
    !value.name ||
    typeof value.className !== "string" ||
    !value.className ||
    typeof value.suit !== "string" ||
    !value.suit ||
    typeof value.number !== "number" ||
    !Number.isSafeInteger(value.number) ||
    value.number < 0 ||
    value.number > 13 ||
    typeof value.skillName !== "string"
  )
    throw Error("Invalid lifecycle card face");
  return {
    name: value.name,
    className: value.className,
    suit: value.suit,
    number: value.number,
    skillName: value.skillName,
  };
}
export function readGeneralLifecycleNotice(
  game: GeneralLifecycleNoticeGame,
  value: unknown,
): GeneralLifecycleNotice {
  if (!lifecycleRecord(value)) throw Error("Invalid lifecycle notice");
  const target = lifecycleTarget(game, value.target);
  type Payload<T> = T extends unknown ? Omit<T, "recipients"> : never;
  let payload: Payload<GeneralLifecycleNotice>;
  let audience = [...game.seatOrder];
  if (
    value.kind === "general-property" &&
    Object.keys(value).length === 5 &&
    typeof value.head === "boolean" &&
    typeof value.name === "string" &&
    value.name
  ) {
    if (value.name === "anjiang")
      audience = audience.filter((p) => p !== target);
    payload = {
      kind: "general-property",
      target,
      head: value.head,
      name: value.name,
    };
  } else if (value.kind === "gender" && Object.keys(value).length === 4) {
    payload = { kind: "gender", target, gender: lifecycleGender(value.gender) };
  } else if (
    typeof value.head === "boolean" &&
    typeof value.shown === "boolean" &&
    value.kind === "skill-status" &&
    Object.keys(value).length === 5
  ) {
    payload = {
      kind: "skill-status",
      target,
      head: value.head,
      shown: value.shown,
    };
  } else if (
    typeof value.head === "boolean" &&
    typeof value.shown === "boolean" &&
    value.kind === "reveal-activity" &&
    typeof value.logged === "boolean" &&
    Object.keys(value).length === 6
  ) {
    payload = {
      kind: "reveal-activity",
      target,
      head: value.head,
      shown: value.shown,
      logged: value.logged,
    };
  } else if (
    (value.kind === "reset-card" || value.kind === "update-card") &&
    typeof value.id === "number" &&
    Number.isSafeInteger(value.id) &&
    value.id >= 0 &&
    (value.place === "hand" || value.place === "equip")
  ) {
    if (value.place === "hand") audience = [target];
    if (value.kind === "reset-card" && Object.keys(value).length === 5)
      payload = {
        kind: "reset-card",
        target,
        id: value.id,
        place: value.place,
      };
    else if (
      value.kind === "update-card" &&
      Object.keys(value).length === 7 &&
      Array.isArray(value.flags) &&
      value.flags.every((f) => typeof f === "string") &&
      lifecycleRecord(value.face) &&
      Object.keys(value.face).length === 5
    )
      payload = {
        kind: "update-card",
        target,
        id: value.id,
        place: value.place,
        face: lifecycleFace(value.face),
        flags: [...value.flags],
      };
    else throw Error("Invalid lifecycle card notice");
  } else throw Error("Invalid lifecycle notice");
  if (JSON.stringify(value.recipients) !== JSON.stringify(audience))
    throw Error("Invalid lifecycle notice audience");
  return { ...payload, recipients: audience } as GeneralLifecycleNotice;
}
export function lifecycleNoticeOperation(
  notice: GeneralLifecycleNotice,
): TriggerOperation {
  return { name: "general-lifecycle-notice", data: structuredClone(notice) };
}
/** Bind the presentation adapters to the internal profile's fixed roster. */
export function createGeneralActivityAdapters(seatOrder: readonly string[]) {
  const recipients = [...seatOrder];
  return {
    skills: (target: string, head: boolean, shown: boolean) =>
      lifecycleNoticeOperation({
        kind: "skill-status",
        target,
        head,
        shown,
        recipients,
      }),
    notify: (target: string, head: boolean, shown: boolean, sendLog: boolean) =>
      lifecycleNoticeOperation({
        kind: "reveal-activity",
        target,
        head,
        shown,
        logged: sendLog,
        recipients,
      }),
  };
}
export function validateLifecycleNoticeChild(
  game: GeneralLifecycleNoticeGame,
  operation: Readonly<TriggerOperation>,
  expected: GeneralLifecycleNotice,
) {
  if (
    operation.name !== "general-lifecycle-notice" ||
    JSON.stringify(readGeneralLifecycleNotice(game, operation.data)) !==
      JSON.stringify(readGeneralLifecycleNotice(game, expected))
  )
    throw Error("Invalid lifecycle notice child");
}
export function validateGeneralLifecycleSink(game: GeneralLifecycleNoticeGame) {
  if (!Array.isArray(game.generalLifecycleNotices))
    throw Error("Invalid lifecycle sink");
  return game.generalLifecycleNotices.map((n) =>
    readGeneralLifecycleNotice(game, n),
  );
}
export function generalLifecycleView(
  game: GeneralLifecycleNoticeGame,
  viewer: string | null,
): GeneralLifecycleNotice[] {
  return validateGeneralLifecycleSink(game).filter(
    (n) => viewer !== null && n.recipients.includes(viewer),
  );
}
export function createGeneralLifecycleNoticeOperation<
  G extends GeneralLifecycleNoticeGame,
>(): OperationHandler<G> {
  return {
    name: "general-lifecycle-notice",
    validate: (game, op) => {
      readGeneralLifecycleNotice(game, op.data);
      validateGeneralLifecycleSink(game);
    },
    validateSave: (game, frame, _interruption, prompt, state) => {
      readGeneralLifecycleNotice(game, frame.operation.data);
      if (
        frame.continuation !== null ||
        frame.cleanup ||
        frame.answer ||
        prompt ||
        frame.child ||
        frame.operationChild ||
        state?.child
      )
        throw Error("Invalid lifecycle notice work");
    },
    validateResult: (game, result) => {
      readGeneralLifecycleNotice(game, result.operation.data);
      if (result.value !== null) throw Error("Invalid lifecycle notice result");
    },
    run: ({ game, operation }) => {
      const n = readGeneralLifecycleNotice(game, operation.data);
      validateGeneralLifecycleSink(game);
      game.generalLifecycleNotices.push(n);
      return { kind: "return", value: null };
    },
  };
}
