"use client";
import { useState } from "react";
import Link from "next/link";
import { marketplace } from "../marketplace/service";
import { Application } from "@/components/layout/application";
import { Button } from "@/components/ui/core";
import { AccountMenu } from "./account";
import { AccessRequired } from "./auth";
import { Preferences, Profile } from "./setup";
import { Preview, Circuit } from "./frame";
import { access, roleInfo } from "./model";
import { identity, useIdentity } from "./session";
export function Workspace() {
  const s = useIdentity(),
    [error, show] = useState("");
  if (access(s, "workspace") !== "allow" || !("account" in s))
    return <AccessRequired session={s} target="/workspace" />;
  const a = s.account,
    p = a.profile,
    active = p.active!,
    info = roleInfo[active];
  const dashboard =
    active === "Hunter" ||
    active === "Funder" ||
    active === "Maintainer" ||
    active === "Company" ||
    active === "Learner"
      ? "/workspace/" + active.toLowerCase()
      : undefined;
  const suggested = new URLSearchParams({
    category:
      active === "Learner"
        ? "practice"
        : active === "Hunter"
          ? "funded"
          : "discover",
  });
  const preferred = p.skills.find((x) => marketplace.options.tech.includes(x));
  if (preferred) suggested.set("tech", preferred);
  const difficulty = p.answers["Hunter.Preferred difficulty"];
  if (active === "Hunter" && difficulty)
    suggested.set("difficulty", difficulty);
  function run(fn: () => void) {
    try {
      fn();
      show("");
    } catch (e) {
      show((e as Error).message);
    }
  }
  return (
    <Application
      accountMenu={<AccountMenu compact />}
      identity={p.name}
      account={[]}
      notifications={<p>Demo only. No notifications sent.</p>}
      trail={["Demo", active]}
      navigation={[
        { label: "Workspace", icon: "overview", href: "/workspace" },
        { label: "Marketplace", icon: "discover", href: "/marketplace" },
        { label: info.action, icon: "work", href: info.path },
        { label: "Preferences", icon: "settings", href: "#preferences" },
        {
          label: "Settings Centre",
          icon: "settings",
          href: "/workspace/settings",
        },
        {
          label: "Notification Centre",
          icon: "queues",
          href: "/workspace/notifications",
        },
        {
          label: active + " dashboard",
          icon: "other",
          href: dashboard,
        },
      ]}
      commands={[
        { label: info.action, run: () => location.assign(info.path) },
        {
          label: "View drafts",
          run: () => location.assign("/bounties/drafts"),
        },
      ]}
    >
      <div className="id-page stack">
        <div className="workspace-banner id-panel appear" key={active}>
          <div className="stack">
            <span className="mono-id">DEMO WORKSPACE · SETUP COMPLETE</span>
            <h1>{active} workspace</h1>
            <p>
              {p.name} · {info.intro}
            </p>
            <div className="row">
              {dashboard && (
                <Link className="action" data-look="primary" href={dashboard}>
                  Open {active} dashboard →
                </Link>
              )}
              <Link
                className="action"
                data-look={dashboard ? "secondary" : "primary"}
                href={info.path}
              >
                {info.action} →
              </Link>
              <Link href={"/marketplace?" + suggested}>
                Explore by preference
              </Link>
            </div>
            <small>
              Goal · {p.objectives[0]}. Based on{" "}
              {preferred ?? "marketplace categories"}
              {active === "Hunter" && difficulty ? " · " + difficulty : ""} and
              your active role. {!dashboard && "Full dashboard coming later."}
            </small>
          </div>
          <Circuit compact />
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="work-grid">
          <div className="stack">
            <section className="id-panel stack" id="roles">
              <h2>Switch workspace role</h2>
              <p>
                Same demonstration identity. Interests never grant permissions.
              </p>
              {p.roles.map((r) => (
                <button
                  key={r}
                  className="account-option"
                  aria-pressed={active === r}
                  onClick={() => run(() => identity.switchRole(r))}
                >
                  <span>
                    {r}
                    <small>{roleInfo[r].intro}</small>
                  </span>
                  {active === r && <strong>Active</strong>}
                </button>
              ))}
            </section>
            <section className="id-panel stack" id="preferences">
              <h2>Preferences preview</h2>
              <Preferences
                p={p}
                patch={(v) => run(() => identity.save({ ...p, ...v }))}
              />
            </section>
          </div>
          <div className="stack">
            <Profile p={p} />
            <Preview a={a} />
            <Link href="/auth/connect-github">Manage GitHub preview →</Link>
            <Link href="/bounties/drafts">My local drafts →</Link>
            {process.env.NODE_ENV === "development" && (
              <Button
                variant="outline"
                onClick={() => run(() => identity.expire())}
              >
                Simulate session expiry
              </Button>
            )}
          </div>
        </div>
      </div>
    </Application>
  );
}
