"use client";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import { participantStore } from "@/services/api/session-store";
import type { session } from "@/services/api/participant";
import type { Scope } from "@/services/api/scope";
import { Button } from "@/components/ui/core";

export type Actor = Extract<
  ReturnType<typeof session>,
  { kind: "participant" }
>;
export type Access = { scope: Scope; user: Actor };
const initial = { state: "loading" } as const;
const server = () => initial;
export function Live({
  children,
  guest,
}: {
  children: (access: Access) => ReactNode;
  guest?: (scope: Scope) => ReactNode;
}) {
  const [store] = useState(participantStore);
  const state = useSyncExternalStore(store.subscribe, store.current, server);
  useEffect(() => store.start().stop, [store]);
  if (state.state === "loading") return <p role="status">Checking session…</p>;
  if (state.state === "confirmed") {
    if (state.value.kind === "guest" && guest) return guest(store.scope);
    if (state.value.kind === "participant" && state.value.state === "active")
      return children({ scope: store.scope, user: state.value });
    return (
      <Link className="action" href="/workspace">
        Sign in or complete setup
      </Link>
    );
  }
  return (
    <div role="status">
      {state.state === "expired"
        ? "Session expired."
        : state.state === "invalidated"
          ? "Authorization or version changed."
          : "Service unavailable."}{" "}
      <Button onClick={() => location.reload()}>Refresh</Button>
    </div>
  );
}
export type Outcome<T> =
  | { state: "confirmed"; value: T }
  | {
      state:
        | "obsolete"
        | "invalid"
        | "unknown"
        | "rejected"
        | "unavailable"
        | "conflict";
      status?: number;
    };
export function failure(result: { state: string; status?: number }) {
  if (result.status === 404) return "No longer available.";
  if (result.status === 403) return "Access restricted.";
  if (result.status === 401) return "Session expired.";
  if (result.state === "invalid") return "Invalid response.";
  if (result.state === "conflict")
    return "Version changed. Refresh before continuing.";
  if (result.state === "unknown")
    return "Outcome unknown. Refresh to reconcile before trying again.";
  if (result.state === "rejected")
    return "Request rejected. Check the submitted values.";
  return "Service temporarily unavailable.";
}
export function Resource<T>({
  load,
  children,
}: {
  load: (signal: AbortSignal) => Promise<Outcome<T>>;
  children: (data: T) => ReactNode;
}) {
  const [result, set] = useState<Outcome<T>>();
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) set(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) set({ state: "invalid" });
      });
    return () => controller.abort();
  }, [load]);
  if (!result) return <p role="status">Loading…</p>;
  if (result.state !== "confirmed")
    return (
      <div role="alert">
        {failure(result)}{" "}
        <Button onClick={() => location.reload()}>Refresh</Button>
      </div>
    );
  return children(result.value);
}
export function useCommand() {
  const [pending, lock] = useState(false),
    [message, show] = useState("");
  async function run<T>(
    execute: () => Promise<Outcome<T>>,
    success: (data: T) => void,
  ) {
    if (pending) return;
    lock(true);
    show("");
    try {
      const result = await execute();
      if (result.state === "confirmed") {
        show("Saved.");
        success(result.value);
      } else if (result.state !== "obsolete") show(failure(result));
    } catch {
      show("Check the submitted values.");
    } finally {
      lock(false);
    }
  }
  return {
    pending,
    run,
    feedback: <span role="status">{pending ? "Saving…" : message}</span>,
  };
}

export function Paged<T extends { cursor?: string }>({
  load,
  children,
}: {
  load: (cursor?: string) => Promise<Outcome<T>>;
  children: (data: T) => ReactNode;
}) {
  const [pages, change] = useState<string[]>([]);
  const cursor = pages.at(-1);
  return (
    <Resource key={cursor ?? "initial"} load={() => load(cursor)}>
      {(data) => (
        <>
          {children(data)}
          {(cursor || data.cursor) && (
            <nav aria-label="Page controls">
              <span role="status">
                Page {pages.length + 1} of authorized results
              </span>
              {cursor && (
                <Button onClick={() => change(pages.slice(0, -1))}>
                  Previous page
                </Button>
              )}
              {data.cursor && (
                <Button onClick={() => change([...pages, data.cursor!])}>
                  Next page
                </Button>
              )}
            </nav>
          )}
        </>
      )}
    </Resource>
  );
}

export async function findPage<
  T extends { items: { id: string }[]; cursor?: string },
>(
  load: (cursor?: string) => Promise<Outcome<T>>,
  id: string | undefined,
  signal: AbortSignal,
) {
  const seen = new Set<string>();
  let result = await load();
  while (
    id &&
    result.state === "confirmed" &&
    !result.value.items.some((x) => x.id === id) &&
    result.value.cursor
  ) {
    const next = result.value.cursor;
    if (signal.aborted || seen.has(next) || seen.size >= 100)
      return { state: "unavailable" } as const;
    seen.add(next);
    result = await load(next);
  }
  return result;
}
