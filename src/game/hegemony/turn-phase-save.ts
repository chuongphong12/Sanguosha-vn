import type {
  FrameSaveContext,
  OperationFrame,
  TriggerData,
  TriggerFrame,
  TriggerPrompt,
} from "./scheduler";

export function savedFields(
  data: TriggerData,
  ...keys: string[]
): data is Record<string, TriggerData> {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Object.keys(data).length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(data, key))
  );
}

export function readLifecycleSaveChild(
  frame: Readonly<OperationFrame | TriggerFrame>,
  prompt: Readonly<TriggerPrompt> | null,
  state?: Readonly<FrameSaveContext>,
) {
  const active = state?.child;
  if (
    prompt ||
    frame.answer !== null ||
    ("cleanup" in frame && frame.cleanup) ||
    (active && (frame.child || frame.operationChild)) ||
    (frame.child && frame.operationChild)
  )
    throw Error("Invalid saved turn/phase boundary");
  const event = active?.kind === "event" ? active.event : frame.child?.event;
  const operation =
    active?.kind === "operation"
      ? active.operation
      : frame.operationChild?.operation;
  if (
    frame.continuation === null
      ? event || operation
      : !event && !operation && !state?.abandoning
  )
    throw Error("Invalid saved turn/phase child boundary");
  return { event, operation };
}

export function validateLifecycleOperation(
  child: ReturnType<typeof readLifecycleSaveChild>,
  name: string,
  validData: (data: TriggerData) => boolean = (data) => data === null,
): void {
  if (
    child.event ||
    (child.operation &&
      (child.operation.name !== name || !validData(child.operation.data)))
  )
    throw Error("Invalid saved turn/phase operation");
}

export function validateLifecycleEvent(
  child: ReturnType<typeof readLifecycleSaveChild>,
  name: string,
  target: string,
  validData: (data: TriggerData) => boolean = (data) => data === null,
): void {
  if (
    child.operation ||
    (child.event &&
      (child.event.name !== name ||
        child.event.target !== target ||
        !validData(child.event.data)))
  )
    throw Error("Invalid saved turn/phase event");
}
