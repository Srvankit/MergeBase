"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  WorkspaceShell,
  type NavigationItem,
} from "@/components/layout/workspace-shell";
import { Button } from "@/components/ui/core";
import { Dialog, DialogClose } from "@/components/ui/interactive";
import { participantStore } from "@/services/api/session-store";
import { notices, mark, destination } from "@/services/api/notices";
import { watchInbox } from "@/services/api/polling";
import type { Scope } from "@/services/api/scope";
import "./hub.css";
const navigation: NavigationItem[] = [
  {
    label: "Notification Centre",
    icon: "queues",
    href: "/workspace/notifications",
    active: true,
  },
  { label: "Workspace", icon: "other", href: "/workspace" },
];
const loading = { state: "loading" } as const;
const server = () => loading;
export function Inbox() {
  const [store] = useState(participantStore);
  const state = useSyncExternalStore(store.subscribe, store.current, server);
  useEffect(() => store.start().stop, [store]);
  const user = state.state === "confirmed" ? state.value : null;
  return (
    <WorkspaceShell
      navigation={navigation}
      commands={navigation.map((n) => ({
        label: n.label,
        run: () => location.assign(n.href!),
      }))}
      account={[]}
      accountMenu={<Link href="/workspace">Account</Link>}
      bell={
        <Link className="hidden sm:inline" href="/marketplace">
          Marketplace
        </Link>
      }
      identity="Account"
      trail={["Workspace", "Notifications"]}
      notifications={null}
    >
      <div className="mb-hub">
        <h1>Notification Centre</h1>
        {state.state === "loading" ? (
          <p role="status">Checking session…</p>
        ) : user?.kind === "participant" && user.state === "active" ? (
          <Feed scope={store.scope} csrf={user.csrf} />
        ) : (
          <div role="status">
            {state.state === "invalidated"
              ? "Session or inbox changed. Refresh before continuing."
              : user
                ? "An active account is required."
                : "Session unavailable."}{" "}
            <Link href="/workspace">Check account</Link>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
type Page = Extract<
  Awaited<ReturnType<typeof notices>>,
  { state: "confirmed" }
>["value"];
function Feed({ scope, csrf }: { scope: Scope; csrf: string }) {
  const [data, set] = useState<Page | null>(null);
  const [snapshot, freeze] = useState<Page | null>(null);
  const [filter, choose] = useState<"all" | "unread" | "archived">("all");
  const [cursor, move] = useState<string>();
  const [version, reload] = useState(0);
  const [message, show] = useState("");
  const [busy, lock] = useState(false);
  useEffect(
    () =>
      watchInbox(
        scope,
        (result) => {
          if (result === "purge") {
            set(null);
            freeze(null);
            return;
          }
          if (result === "manual") {
            set(null);
            show("Refresh paused. Retry to continue.");
            return;
          }
          if (result.state === "confirmed") {
            set(result.value);
            show("");
          } else {
            set(null);
            show("Inbox unavailable.");
          }
        },
        { kind: "bulk", filter, cursor },
      ),
    [scope, version, filter, cursor],
  );
  function refresh(next?: string) {
    set(null);
    move(next);
    reload((v) => v + 1);
  }
  async function perform(
    action: "read" | "unread" | "archive" | "restore" | "readAll" | "open",
    id?: string,
  ) {
    if (busy) return;
    lock(true);
    try {
      if (action === "open" && id) {
        const result = await destination(scope, id);
        if (result.state === "confirmed") location.assign(result.value);
        else show("Destination unavailable.");
        return;
      }
      const tag =
        action === "readAll"
          ? snapshot?.validator
          : id
            ? await individual(scope, id)
            : null;
      if (!tag) {
        show("This notification changed. Refresh and try again.");
        return;
      }
      const result =
        action === "readAll" && tag.kind === "bulk"
          ? await mark(scope, csrf, { ...tag, action, confirmed: true })
          : tag.kind === "item" && action !== "readAll" && action !== "open"
            ? await mark(scope, csrf, { ...tag, action })
            : null;
      if (result?.state === "confirmed") refresh();
      else
        show(
          result?.state === "unknown"
            ? "Outcome unknown. Refresh before trying again."
            : "Update unavailable. Refresh the inbox.",
        );
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <section className="mb-banner">
        <div className="mb-line">
          <h2>{data ? data.unread + " unread" : "Inbox"}</h2>
          <Dialog
            title="Mark all as read?"
            trigger={
              <Button disabled={busy || !data?.unread}>Mark all as read</Button>
            }
            onOpenChange={(open) => freeze(open ? data : null)}
          >
            <p>
              This marks the entire authorized inbox as read, including other
              pages. The update will fail if the inbox changed.
            </p>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={() => perform("readAll")}>
                Confirm read all
              </Button>
            </DialogClose>
          </Dialog>
        </div>
      </section>
      <div className="mb-line">
        {(["all", "unread", "archived"] as const).map((f) => (
          <Button
            key={f}
            variant="ghost"
            aria-pressed={filter === f}
            onClick={() => {
              choose(f);
              refresh();
            }}
          >
            {f}
          </Button>
        ))}
        <Button variant="outline" onClick={() => refresh()}>
          Refresh
        </Button>
      </div>
      <span role="status">
        {message ||
          (!data
            ? "Loading notifications…"
            : data.items.length
              ? ""
              : "No notifications in this view.")}
      </span>
      {data?.items.map((item) => (
        <article key={item.id}>
          <small>
            {item.category} · {item.read ? "Read" : "Unread"}
          </small>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
          <div className="mb-line">
            <Button
              disabled={busy}
              onClick={() => perform(item.read ? "unread" : "read", item.id)}
            >
              {item.read ? "Mark unread" : "Mark read"}
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                perform(item.archived ? "restore" : "archive", item.id)
              }
            >
              {item.archived ? "Restore" : "Archive"}
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => perform("open", item.id)}
            >
              Open destination
            </Button>
          </div>
        </article>
      ))}
      {data?.cursor && (
        <Button onClick={() => refresh(data.cursor)}>Next page</Button>
      )}
    </>
  );
}
async function individual(scope: Scope, id: string) {
  const result = await notices(scope, { kind: "item", id });
  return result.state === "confirmed" ? result.value.validator : null;
}
