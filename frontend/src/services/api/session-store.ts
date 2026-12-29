import { coordinate, createScope } from "./scope.ts";
import { discover } from "./participant.ts";
type Discovery = Awaited<ReturnType<typeof discover>>;
type Snapshot = Discovery | { state: "loading" | "expired" | "invalidated" };
export function participantStore() {
  const scope = createScope("participant");
  let version = 0,
    state: Snapshot = { state: "loading" };
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let active = false,
    updating = false;
  const listeners = new Set<() => void>();
  function publish(next: Snapshot) {
    state = next;
    for (const listener of listeners) listener();
  }
  function reset() {
    clearTimeout(timeout);
    version++;
    if (!updating) publish({ state: "invalidated" });
  }
  scope.subscribe(reset);
  async function refresh() {
    scope.invalidate();
    const request = version;
    publish({ state: "loading" });
    const result = await discover(scope);
    if (!active || version !== request) return;
    if (result.state === "confirmed" && result.value.kind === "participant") {
      const user = result.value;
      updating = true;
      try {
        scope.invalidate({
          subject: user.account,
          session: version,
          role: user.active,
          organization: null,
          consent: 0,
        });
      } finally {
        updating = false;
      }
      const expires = Date.parse(user.expiresAt) - Date.now();
      if (expires <= 0) {
        scope.invalidate();
        publish({ state: "expired" });
        return;
      }
      timeout = setTimeout(() => {
        scope.invalidate();
        publish({ state: "expired" });
      }, expires);
    }
    publish(result);
  }
  return {
    scope,
    current: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      if (active) throw Error("Participant store already active");
      active = true;
      const tabs = coordinate(scope);
      const restore = () => {
        if (document.hidden) scope.invalidate();
        else void refresh();
      };
      const hide = () => scope.invalidate();
      const show = (event: PageTransitionEvent) => {
        if (event.persisted) restore();
      };
      window.addEventListener("pagehide", hide);
      window.addEventListener("pageshow", show);
      document.addEventListener("visibilitychange", restore);
      restore();
      return {
        refresh: restore,
        changed() {
          tabs.clear();
          restore();
        },
        stop() {
          active = false;
          tabs.close();
          window.removeEventListener("pagehide", hide);
          window.removeEventListener("pageshow", show);
          document.removeEventListener("visibilitychange", restore);
          scope.invalidate();
        },
      };
    },
  };
}
