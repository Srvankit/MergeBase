"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { AccountMenu } from "../identity/account";
import { AccessRequired } from "../identity/auth";
import { useIdentity } from "../identity/session";
import { categories } from "@/services/contracts/notifications";
import { query } from "./engine";
import { Confirm, Empty, Failure, Row, centre, root, useFeed } from "./shared";
import { Settings } from "./settings";
export const menu: [string, string, NavigationItem["icon"]][] = [
  ["", "Settings Centre", "settings"],
  ["account", "Account", "team"],
  ["profile", "Profile", "overview"],
  ["appearance", "Appearance", "work"],
  ["accessibility", "Accessibility", "consent"],
  ["notifications", "Notification preferences", "queues"],
  ["communication", "Communication", "submissions"],
  ["privacy", "Privacy", "consent"],
  ["connections", "Connected accounts", "team"],
  ["security", "Security", "dispute"],
  ["sessions", "Sessions", "history"],
  ["data", "Data controls", "reports"],
];
function Feed() {
  const { data, run, message } = useFeed(),
    [view, choose] = useState("All"),
    [category, filter] = useState(""),
    [role, context] = useState(""),
    [term, search] = useState(""),
    [page, go] = useState(0);
  if (!data) return <Failure />;
  const result = query(data.items, view, category, role, term, page);
  return (
    <>
      <section className="mb-banner">
        <small>Local inbox / All permitted activity</small>
        <h2>{data.unread} unread</h2>
        <p>
          Archived items retain their read state and stay outside the badge.
          Dates use the simulated source clock in UTC.
        </p>
        <div className="mb-line">
          <Link href={root + "/notifications"}>Notification settings ↗</Link>
          {data.unread > 0 && (
            <Confirm
              key={JSON.stringify(data.items.map((x) => x.id))}
              label="Mark all read"
              detail="Mark every available, unarchived update read across all filters. Source records stay unchanged."
              accept="Confirm all read"
              action={() => run({ kind: "Read all", confirmed: true })}
            />
          )}
        </div>
      </section>
      <div className="mb-line">
        {["All", "Unread", "Archived"].map((x) => (
          <button
            key={x}
            aria-pressed={view === x}
            onClick={() => {
              choose(x);
              go(0);
            }}
          >
            {x}
          </button>
        ))}
        <span role="status">{message}</span>
      </div>
      <div className="mb-grid">
        <label>
          Search updates
          <input
            type="search"
            maxLength={100}
            value={term}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
        </label>
        <label>
          Category
          <select
            value={category}
            onChange={(e) => {
              filter(e.target.value);
              go(0);
            }}
          >
            <option value="">All categories</option>
            {categories.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Workspace role
          <select
            value={role}
            onChange={(e) => {
              context(e.target.value);
              go(0);
            }}
          >
            <option value="">All roles</option>
            {[...new Set(data.items.map((x) => x.role))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <small role="status">{result.total} matching updates</small>
      {!result.total && <Empty />}
      {result.items.map((x, i) => (
        <div className="mb-stack" key={x.id}>
          {x.createdAt.slice(0, 10) !==
            result.items[i - 1]?.createdAt.slice(0, 10) && (
            <h2 className="mb-day">{x.createdAt.slice(0, 10)}</h2>
          )}
          <Row x={x} />
        </div>
      ))}
      {result.pages > 1 && (
        <div className="mb-line">
          <button disabled={!result.index} onClick={() => go(result.index - 1)}>
            Previous
          </button>
          Page {result.index + 1} of {result.pages}
          <button
            disabled={result.index === result.pages - 1}
            onClick={() => go(result.index + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
export function Hub({
  path,
  inbox = false,
}: {
  path: string[];
  inbox?: boolean;
}) {
  const s = useIdentity(),
    page = path[0] ?? "",
    label = inbox
      ? "Notification Centre"
      : path.length < 2
        ? menu.find((x) => x[0] === page)?.[1]
        : undefined;
  if (s.state !== "active" || !s.account.grants.includes("workspace"))
    return (
      <AccessRequired
        session={s}
        target={inbox ? centre : [root, ...path].join("/")}
      />
    );
  const navigation: NavigationItem[] = [
    {
      label: "Notification Centre",
      icon: "queues",
      href: centre,
      active: inbox,
    },
    ...menu.map(([id, label, icon]) => ({
      label,
      icon,
      active: !inbox && page === id,
      href: root + (id ? "/" + id : ""),
    })),
    { label: "Workspace", icon: "other", href: "/workspace" },
  ];
  return (
    <Application
      navigation={navigation}
      commands={navigation.map((n) => ({
        label: n.label,
        run: () => location.assign(n.href!),
      }))}
      account={[]}
      accountMenu={<AccountMenu compact />}
      identity={s.account.profile.name}
      trail={["Workspace", label ?? "Unavailable"]}
      notifications={null}
    >
      <div className="mb-hub">
        <small>MergeBase / {s.account.profile.active} · Local simulation</small>
        <h1>{label ?? "Page unavailable"}</h1>
        {!label ? (
          <Link href={root}>Settings Centre</Link>
        ) : inbox ? (
          <Feed />
        ) : (
          <Settings account={s.account} page={page} menu={menu} />
        )}
      </div>
    </Application>
  );
}
