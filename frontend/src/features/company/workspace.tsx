"use client";
import { useState } from "react";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { AccountMenu } from "../identity/account";
import { AccessRequired } from "../identity/auth";
import { useIdentity } from "../identity/session";
import {
  CompanyContext,
  root,
  Jump,
  Failure,
  useBoard,
  useLocal,
  Weave,
} from "./shared";
import { Directory, Comparison, Collections } from "./discovery";
import { Setup, Preview } from "./organization";
import { Threads } from "./interests";
const menu: [string, string, NavigationItem["icon"]][] = [
  ["", "Company dashboard", "overview"],
  ["organization", "Organization profile", "team"],
  ["onboarding", "Onboarding", "claims"],
  ["members", "Membership", "team"],
  ["verification", "Verification preview", "consent"],
  ["talent", "Talent marketplace", "discover"],
  ["shortlist", "Shortlist", "saved"],
  ["compare", "Comparison", "reports"],
  ["collections", "Collections", "saved"],
  ["interests", "Recruitment interests", "work"],
  ["pipeline", "Recruitment pipeline", "claims"],
  ["opportunities", "Sponsored opportunities", "work"],
  ["trials", "Paid trial preview", "reports"],
  ["evaluation", "Technical evaluation", "reports"],
  ["analytics", "Analytics", "chart"],
  ["activity", "Activity", "history"],
];
function Insights({ page }: { page: string }) {
  const { board: b } = useBoard(),
    [scope, set] = useState("All");
  const metrics: [string, number, string][] = [
    ["Discoverable", b.people.length, "talent"],
    ["Shortlisted", b.saved.length, "shortlist"],
    ["Collections", b.groups.length, "collections"],
    [
      "Pending",
      b.threads.filter((x) => x.status === "Pending").length,
      "interests",
    ],
    [
      "Accepted",
      b.threads.filter((x) => x.status === "Accepted").length,
      "pipeline",
    ],
    [
      "Declined",
      b.threads.filter((x) => x.status === "Declined").length,
      "interests",
    ],
    [
      "Withdrawn",
      b.threads.filter((x) => x.status === "Withdrawn").length,
      "interests",
    ],
  ];
  return (
    <>
      {page !== "activity" && (
        <>
          <small>Current visible records only · simulated</small>
          <div className="co-metrics">
            {metrics.slice(0, page ? 7 : 4).map(([k, n, to]) => (
              <article key={k}>
                <Jump to={to}>{k}</Jump>
                <strong>{n}</strong>
                <meter
                  aria-label={k}
                  min={0}
                  max={Math.max(1, ...metrics.map((x) => x[1]))}
                  value={n}
                />
              </article>
            ))}
          </div>
        </>
      )}
      <section>
        <h2>Organization activity</h2>
        <label>
          Event type
          <select value={scope} onChange={(e) => set(e.target.value)}>
            {["All", ...new Set(b.events.map((x) => x.kind))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        {!b.events.length && (
          <p>
            Nothing recorded yet. Save a consenting developer to start a
            shortlist.
          </p>
        )}
        {b.events
          .filter((x) => scope === "All" || scope === x.kind)
          .slice(page ? 0 : -4)
          .reverse()
          .map((x) => (
            <div key={x.id} className="co-line">
              {x.kind} · {x.by}
              <small>
                {x.id} / {new Date(x.at).toUTCString()}
              </small>
            </div>
          ))}
      </section>
    </>
  );
}
function Content({ page, id }: { page: string; id?: string }) {
  const { board: b } = useBoard();
  if (page === "organization" || page === "onboarding")
    return <Setup intro={page === "onboarding"} />;
  if (page === "members")
    return (
      <section>
        <h2>Assigned seats</h2>
        <p>
          Provider-managed demo memberships. Owners edit the organization.
          Owners and recruiters need a verified demo organization for discovery.
          Viewers have no candidate access. No seat grants funding authority.
        </p>
        {b.members.map((role, i) => (
          <div className="co-line" key={i}>
            Seat {i + 1}
            <small>{role} · active</small>
          </div>
        ))}
      </section>
    );
  if (page === "verification")
    return (
      <section>
        <small>Simulation only</small>
        <h2>{b.status}</h2>
        <p>
          Provider-controlled preview. Organization details never prove
          ownership. No identity checks, document uploads or real company
          verification.
        </p>
      </section>
    );
  if (!page)
    return (
      <>
        <section className="co-hero">
          <Weave />
          <small>
            {b.status} / {b.seat}
          </small>
          <h2>{b.profile?.name ?? b.label}</h2>
          <p>{b.profile?.goals ?? "Your organization profile is waiting."}</p>
          {b.recruit ? (
            <Jump to="talent">Explore talent</Jump>
          ) : (
            <Jump to={b.seat === "Owner" ? "onboarding" : "verification"}>
              Review access
            </Jump>
          )}
        </section>
        {b.recruit && <Insights page="" />}
      </>
    );
  if (!b.recruit)
    return (
      <section>
        <h2>Recruiter access unavailable</h2>
        <Jump to="verification">Check verification</Jump>
      </section>
    );
  switch (page) {
    case "compare":
      return <Comparison />;
    case "collections":
      return <Collections id={id} />;
    case "talent":
    case "shortlist":
      return (
        <Directory id={id} list={page === "shortlist" ? b.saved : undefined} />
      );
    case "interests":
    case "pipeline":
      return <Threads pipeline={page === "pipeline"} />;
    case "analytics":
    case "activity":
      return <Insights page={page} />;
    default:
      return <Preview page={page} />;
  }
}
function Board({ path, name }: { path: string[]; name: string }) {
  const { data: b, act, message } = useLocal((api) => api.read());
  const [page = "", id] = path,
    title =
      path.length > 2 || (id && !["collections", "talent"].includes(page))
        ? undefined
        : menu.find((x) => x[0] === page)?.[1];
  const navigation: NavigationItem[] = menu.map(([to, label, icon]) => ({
    label,
    icon,
    active: page === to,
    href: root + (to ? "/" + to : ""),
  }));
  navigation.push({ label: "Workspace", icon: "settings", href: "/workspace" });
  return (
    <Application
      navigation={navigation}
      identity={name}
      accountMenu={<AccountMenu compact />}
      notifications={<p>Simulated organization activity on this device.</p>}
      account={[]}
      trail={["Company", title ?? "Unavailable"]}
      commands={navigation.map((x) => ({
        label: x.label,
        run: () => location.assign(x.href!),
      }))}
    >
      <div className="co">
        <h1>{title ?? "Page unavailable"}</h1>
        {!b ? (
          <Failure />
        ) : (
          <CompanyContext.Provider
            value={{ board: b, run: (a) => act((api) => api.apply(a)) }}
          >
            <div className="row">
              <select
                aria-label="Organization"
                value={b.id}
                onChange={(e) =>
                  act((api) => {
                    api.select(e.target.value);
                    location.assign(root);
                    return b;
                  })
                }
              >
                {b.choices.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
              <small>{b.seat} · simulated</small>
              <span role="status">{message}</span>
            </div>
            {title ? (
              <Content page={page} id={id} />
            ) : (
              <Jump to="">Dashboard</Jump>
            )}
          </CompanyContext.Provider>
        )}
      </div>
    </Application>
  );
}
export function Company({ path }: { path: string[] }) {
  const s = useIdentity();
  if (s.state !== "active" || !s.account.grants.includes("workspace"))
    return <AccessRequired session={s} target={[root, ...path].join("/")} />;
  if (s.account.profile.active !== "Company")
    return (
      <main className="wrap co py-8">
        <h1>Company workspace required</h1>
        <Failure />
      </main>
    );
  return <Board key={s.account.id} path={path} name={s.account.profile.name} />;
}
