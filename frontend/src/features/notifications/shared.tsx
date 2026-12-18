"use client";
import { EmptyTrace } from "@/components/ui/empty-trace";
import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  GitPullRequest,
  Briefcase,
  Wallet,
  Layers,
} from "lucide-react";
import { Popover, Dialog, DialogClose } from "@/components/ui/interactive";
import { IconButton } from "@/components/ui/core";
import { useIdentity, identity } from "../identity/session";
import { createNotifications } from "@/services/providers/mock-notifications";
import type {
  Action,
  Notice,
  Snapshot,
} from "@/services/contracts/notifications";
import "./hub.css";
export const centre = "/workspace/notifications",
  root = "/workspace/settings",
  dev = process.env.NODE_ENV === "development";
type Value = {
  data: Snapshot | null;
  run: (a: Action) => boolean;
  open: (id: string) => void;
  message: string;
};
const Context = createContext<Value | null>(null);
export function useFeed() {
  return useContext(Context)!;
}
function load() {
  try {
    const api = createNotifications(localStorage, identity, dev);
    return { api, data: api.read(), session: identity.current() };
  } catch {
    return null;
  }
}
function Provider({ children }: { children: React.ReactNode }) {
  const session = useIdentity();
  const [state, set] = useState(load),
    [message, say] = useState("");
  useEffect(() => {
    if (state?.session !== session) queueMicrotask(sync);
    function sync() {
      set(load());
      say("");
    }
    window.addEventListener("storage", sync);
    window.addEventListener("mergebase:activity", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("mergebase:activity", sync);
    };
  }, [session, state?.session]);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-quiet-motion", !!state?.data.preferences.reduce);
    return () => root.removeAttribute("data-quiet-motion");
  }, [state]);
  function run(a: Action) {
    try {
      if (!state) throw Error();
      const data = state.api.apply(a);
      set({ ...state, data });
      say("Saved locally");
      return true;
    } catch {
      set(load());
      say("Changes unavailable. Review current values and reload.");
      return false;
    }
  }
  function open(id: string) {
    try {
      const path = state?.api.destination(id);
      if (path) {
        location.assign(path);
        return;
      }
    } catch {}
    set(load());
    say("Target unavailable. Check your active role and access.");
  }
  return (
    <Context.Provider
      value={{
        data: state?.session === session ? state.data : null,
        run,
        open,
        message,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function Boundary({
  children,
  enabled,
}: {
  children: React.ReactNode;
  enabled: boolean;
}) {
  const s = useIdentity();
  return enabled && s.state === "active" ? (
    <Provider key={s.account.id}>{children}</Provider>
  ) : (
    children
  );
}
export function Confirm({
  label,
  detail,
  accept,
  action,
}: {
  label: string;
  detail: string;
  accept: string;
  action: () => void;
}) {
  return (
    <Dialog title={label} trigger={<button type="button">{label}</button>}>
      <p>{detail}</p>
      <div className="row">
        <DialogClose asChild>
          <button className="action" data-look="outline">
            Cancel
          </button>
        </DialogClose>
        <DialogClose asChild>
          <button className="action" data-look="primary" onClick={action}>
            {accept}
          </button>
        </DialogClose>
      </div>
    </Dialog>
  );
}
function relative(at: string) {
  const m = Math.round((Date.parse(at) - Date.now()) / 60000);
  const f = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  return Math.abs(m) < 60
    ? f.format(m, "minute")
    : Math.abs(m) < 1440
      ? f.format(Math.round(m / 60), "hour")
      : f.format(Math.round(m / 1440), "day");
}
export function Row({ x, compact = false }: { x: Notice; compact?: boolean }) {
  const { run, open } = useFeed();
  const Icon = ["Learning", "Practice", "Achievements"].includes(x.category)
    ? BookOpen
    : x.category === "Funding"
      ? Wallet
      : x.category === "Reviews"
        ? GitPullRequest
        : ["Organization", "Recruitment"].includes(x.category)
          ? Briefcase
          : Layers;
  return (
    <article data-new={!x.readAt}>
      <div className="mb-line">
        <span className="mb-icon">
          <Icon size={18} aria-hidden />
        </span>
        <div>
          <small>
            {x.category} / {x.readAt ? "Read" : "Unread"} ·{" "}
            <time
              title={new Date(x.createdAt).toUTCString()}
              dateTime={x.createdAt}
            >
              {relative(x.createdAt)}
            </time>
          </small>
          <h3>{x.title}</h3>
        </div>
      </div>
      {!compact && (
        <details>
          <summary>View details · {x.role}</summary>
          <p>{x.message}</p>
          <small>{new Date(x.createdAt).toUTCString()} · Simulated</small>
          {x.target ? (
            <button onClick={() => open(x.id)}>Open source</button>
          ) : (
            <p>
              Target unavailable in this role.{" "}
              <Link href="/workspace#roles">Choose workspace</Link>
            </p>
          )}
        </details>
      )}
      <div className="mb-line">
        {(!compact || !x.readAt) && (
          <button
            onClick={() =>
              run({ kind: x.readAt ? "Unread" : "Read", id: x.id })
            }
          >
            {x.readAt ? "Mark unread" : "Mark read"}
          </button>
        )}
        {!compact && (
          <button
            onClick={() =>
              run({ kind: x.archived ? "Restore" : "Archive", id: x.id })
            }
          >
            {x.archived ? "Restore" : "Archive"}
          </button>
        )}
        {compact && x.target && (
          <button onClick={() => open(x.id)}>Open</button>
        )}
      </div>
    </article>
  );
}
export function Empty() {
  return (
    <section>
      <EmptyTrace kind="inbox" />
      <h2>No updates here</h2>
      <p>Only eligible activity from your simulated workspaces appears here.</p>
    </section>
  );
}
export function Failure() {
  return (
    <div role="alert">
      <p>
        Updates unavailable. Check session and local storage. Saved records are
        preserved.
      </p>
      <button onClick={() => location.reload()}>Reload</button>
    </div>
  );
}
export function NotificationBell() {
  const feed = useFeed(),
    data = feed?.data,
    items = data?.items.filter((x) => !x.archived).slice(0, 4);
  return (
    <Popover
      title="Notifications"
      trigger={
        <IconButton
          label={
            data?.unread
              ? `Notifications, ${data.unread} unread`
              : "Notifications"
          }
        >
          <span className="mb-bell">
            <Bell />
            {!!data?.unread && <b>{data.unread}</b>}
          </span>
        </IconButton>
      }
    >
      <div className="mb-hub mb-drop">
        <div className="mb-line">
          <Link href={centre}>Notification Centre</Link>
          <Link href={root + "/notifications"}>Preferences</Link>
        </div>
        <small role="status">
          {feed?.message || "Simulated · recent activity"}
        </small>
        {!data ? (
          <Failure />
        ) : items?.length ? (
          items.map((x) => <Row key={x.id} x={x} compact />)
        ) : (
          <Empty />
        )}
      </div>
    </Popover>
  );
}
