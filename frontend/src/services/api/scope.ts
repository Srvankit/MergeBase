export type Realm = "participant" | "staff";
export type Context = Readonly<{
  subject: string | null;
  session: number;
  role: string | null;
  organization: string | null;
  consent: number;
}>;
const empty: Context = {
  subject: null,
  session: 0,
  role: null,
  organization: null,
  consent: 0,
};

export function createScope(realm: Realm) {
  let snapshot: Context & Readonly<{ realm: Realm; generation: number }> =
    Object.freeze({ ...empty, realm, generation: 0 });
  const pending = new Set<AbortController>();
  const listeners = new Set<() => void>();
  function invalidate(context: Context = empty) {
    const previous = [...pending];
    pending.clear();
    snapshot = Object.freeze({
      ...context,
      realm,
      generation: snapshot.generation + 1,
    });
    for (const controller of previous) controller.abort();
    for (const listener of listeners) listener();
  }
  return {
    current: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    invalidate,
    begin() {
      const atStart = snapshot;
      const controller = new AbortController();
      pending.add(controller);
      return {
        signal: controller.signal,
        current: () => snapshot === atStart && !controller.signal.aborted,
        cancel: () => controller.abort(),
        finish: () => pending.delete(controller),
      };
    },
  };
}
export type Scope = ReturnType<typeof createScope>;
export function coordinate(scope: Scope) {
  const channel = new BroadcastChannel(
    "mergebase.invalidate." + scope.current().realm,
  );
  channel.onmessage = (event) => {
    if (event.data === "invalidate") scope.invalidate();
  };
  return {
    clear() {
      scope.invalidate();
      channel.postMessage("invalidate");
    },
    close() {
      channel.close();
    },
  };
}
