import { coordinate, createScope } from "./scope.ts";
import { seats } from "./tenancy.ts";
import { discover } from "./participant.ts";
type Discovery = Awaited<ReturnType<typeof discover>>;
type Snapshot = Discovery | { state: "loading" | "expired" | "invalidated" };
export function participantStore() {
  const scope = createScope("participant");
  let version = 0,
    state: Snapshot = { state: "loading" };
  let rediscovery: ReturnType<typeof setTimeout> | undefined;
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
    clearTimeout(rediscovery);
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
      // Recheck current authority without resetting an unchanged form or replaying a command.
      const generation = version;
      async function check() {
        if (document.hidden || !active || version !== generation) return;
        const next = await discover(scope);
        if (version !== generation || !active) return;
        if (next.state !== "confirmed" || next.value.kind !== "participant") {
          scope.invalidate();
          publish(next);
          return;
        }
        const current = next.value;
        if (
          current.account !== user.account ||
          current.active !== user.active ||
          current.edition !== user.edition ||
          current.csrf !== user.csrf ||
          current.granted.join() !== user.granted.join()
        ) {
          await refresh();
          return;
        }
        if (location.pathname?.startsWith("/workspace/company")) {
          const selected = new URLSearchParams(location.search).get("seat");
          if (selected) {
            const seen = new Set<string>();
            let first = await seats(scope);
            while (
              first.state === "confirmed" &&
              first.value.cursor &&
              !first.value.items.some((item) => item.id === selected)
            ) {
              if (version !== generation || !active) return;
              const cursor = first.value.cursor;
              if (seen.has(cursor) || seen.size >= 100) {
                scope.invalidate();
                return;
              }
              seen.add(cursor);
              first = await seats(scope, cursor);
            }
            if (version !== generation || !active) return;
            if (first.state !== "confirmed") {
              scope.invalidate();
              return;
            }
            if (!first.value.items.some((item) => item.id === selected)) {
              await refresh();
              return;
            }
          }
        }
        if (active && version === generation)
          rediscovery = setTimeout(check, 55000);
      }
      rediscovery = setTimeout(check, 55000);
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
