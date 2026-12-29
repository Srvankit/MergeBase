import { reconcile } from "./funding.ts";
import { notices } from "./notices.ts";
import type { Scope } from "./scope.ts";

type Outcome<T> = (value: T | "manual" | "purge") => void;
const running = new WeakMap<Scope, Set<string>>();
function foreground<T extends { state: string }>(
  scope: Scope,
  key: string,
  read: (signal: AbortSignal) => Promise<T>,
  emit: Outcome<T>,
  terminal: (value: T) => boolean,
) {
  const keys = running.get(scope) ?? new Set<string>();
  if (keys.has(key)) throw Error("Already polling this resource");
  keys.add(key);
  running.set(scope, keys);
  const inbox = key === "notices";
  let timer: ReturnType<typeof setTimeout> | undefined,
    deadline: ReturnType<typeof setTimeout> | undefined;
  let active = true,
    attempt = 0,
    failures = 0,
    request: AbortController | undefined;
  const unsubscribe = scope.subscribe(() => {
    stop();
    emit("purge");
  });
  function stop() {
    if (!active) return;
    active = false;
    keys.delete(key);
    unsubscribe();
    clearTimeout(timer);
    clearTimeout(deadline);
    request?.abort();
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("focus", focus);
  }
  function manual() {
    stop();
    emit("manual");
  }
  function schedule(ms: number) {
    clearTimeout(timer);
    if (active && !document.hidden) timer = setTimeout(run, ms);
  }
  async function run() {
    if (request || !active || document.hidden) return;
    const current = new AbortController();
    request = current;
    let value: T;
    try {
      value = await read(current.signal);
    } catch {
      if (active && !current.signal.aborted) manual();
      return;
    } finally {
      request = undefined;
      if (active && current.signal.aborted && !document.hidden) schedule(0);
    }
    if (!active || current.signal.aborted) return;
    emit(value);
    if (!active || terminal(value)) {
      stop();
      return;
    }
    if (inbox) {
      failures = value.state === "confirmed" ? 0 : failures + 1;
      if (failures >= 3) return manual();
      schedule(60000 * 2 ** failures);
    } else schedule([4000, 8000][attempt++] ?? 15000);
  }
  function visibility() {
    if (document.hidden) {
      clearTimeout(timer);
      request?.abort();
    } else schedule(0);
  }
  function focus() {
    if (inbox && !request) schedule(0);
  }
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("focus", focus);
  if (!inbox) deadline = setTimeout(manual, 120000);
  schedule(inbox ? 0 : 2000);
  return stop;
}
export function watchReceipt(
  scope: Scope,
  id: string,
  emit: Outcome<Awaited<ReturnType<typeof reconcile>>>,
) {
  return foreground(
    scope,
    "receipt:" + id,
    (signal) => reconcile(scope, id, signal),
    emit,
    (result) =>
      result.state === "confirmed" &&
      ["confirmed", "failed"].includes(result.value.state),
  );
}
export function watchInbox(
  scope: Scope,
  emit: Outcome<Awaited<ReturnType<typeof notices>>>,
  target: Extract<Parameters<typeof notices>[1], { kind: "bulk" }> = {
    kind: "bulk",
  },
) {
  return foreground(
    scope,
    "notices",
    (signal) => notices(scope, target, signal),
    emit,
    () => false,
  );
}
