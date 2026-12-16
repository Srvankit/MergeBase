"use client";
import { useState } from "react";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { useIdentity } from "../identity/session";
import { AccessRequired } from "../identity/auth";
import { AccountMenu } from "../identity/account";
import type { Account } from "@/services/contracts/identity";
import { maintainerService } from "@/services/providers/mock-maintainer";
import { projection } from "./policy";
import { base, type Props, Empty } from "./shared";
import { Overview, Insights } from "./overview";
import { Directory } from "./directory";
import { Inspect } from "./inspect";
const pages: [string, string, NavigationItem["icon"], string?][] = [
  ["", "Dashboard", "overview", "Overview"],
  ["repositories", "Repositories", "claims", "Repositories"],
  ["issues", "Issues", "queues"],
  ["trust", "Repository trust", "consent"],
  ["consent", "Consent requests", "submissions", "Management"],
  ["bounties", "Active bounties", "saved"],
  ["contributors", "Contributors", "team"],
  ["reviews", "Review queue", "work", "Reviews"],
  ["pull-requests", "Pull requests", "discover"],
  ["history", "Review history", "history"],
  ["analytics", "Analytics", "chart", "Insights"],
  ["reliability", "Reliability", "reputation"],
  ["integrations", "Integrations", "settings"],
];
export function Maintainer({ path }: { path: string[] }) {
  const s = useIdentity();
  if (s.state !== "active")
    return <AccessRequired session={s} target={[base, ...path].join("/")} />;
  if (
    s.account.profile.active !== "Maintainer" ||
    !s.account.grants.includes("workspace")
  )
    return (
      <main className="wrap stack py-8">
        <h1>Maintainer workspace required</h1>
        <a href="/workspace#roles">Switch roles →</a>
      </main>
    );
  return <Board account={s.account} key={s.account.key} path={path} />;
}
function Board({ account, path }: { account: Account; path: string[] }) {
  const [service] = useState(maintainerService),
    [msg, notify] = useState(""),
    [err, warn] = useState("");
  const [state, set] = useState(() => {
    try {
      return { data: service.read(), filter: service.preference() };
    } catch {
      return null;
    }
  });
  if (!state)
    return (
      <main className="wrap stack py-8">
        <h1>Repository data unavailable</h1>
        <button onClick={() => location.reload()}>Reload workspace</button>
      </main>
    );
  const [page = "", id] = path;
  const valid =
    pages.find((x) => x[0] === page) &&
    path.length <= 2 &&
    (!id ||
      [
        "repositories",
        "issues",
        "consent",
        "bounties",
        "reviews",
        "history",
      ].includes(page));
  const title = valid
    ? pages.find((x) => x[0] === page)![1]
    : "Page unavailable";
  const nav = pages.map(([k, label, icon, group]) => ({
    href: k ? base + "/" + k : base,
    active: page === k,
    label,
    icon,
    group,
  }));
  const { data, filter } = state;
  const props: Props = {
    page,
    id,
    data,
    account,
    board: projection(data, page === "analytics" ? filter : ""),
    filter,
    select(value) {
      try {
        service.select(value);
        set({ ...state, filter: value });
      } catch (e) {
        warn((e as Error).message);
      }
    },
    decide(input) {
      try {
        service.decide(input);
        set({ ...state, data: service.read() });
        warn("");
        notify(input.kind + " · Decision recorded in this simulation.");
        return true;
      } catch (e) {
        warn((e as Error).message);
        return false;
      }
    },
  };
  return (
    <div className="hunter maint">
      <Application
        navigation={nav}
        trail={["Maintainer", title]}
        account={[]}
        accountMenu={<AccountMenu compact />}
        identity={account.profile.name}
        commands={nav.map((n) => ({
          label: n.label,
          run: () => location.assign(n.href),
        }))}
        notifications={
          <p>
            {props.board.pending.length} contributions await review in this
            simulation.
          </p>
        }
      >
        <div className="board stack">
          <div className="between">
            <div>
              <div className="micro">
                <i />
                Maintainer / {account.profile.name} · Simulation
              </div>
              <h1>
                {!valid
                  ? title
                  : id
                    ? {
                        reviews: "Review contribution",
                        repositories: "Repository overview",
                        issues: "Issue detail",
                        bounties: "Bounty activity",
                        history: "Decision record",
                        consent: "Consent review",
                      }[page]
                    : page
                      ? title
                      : "Welcome back, " + account.profile.name.split(" ")[0]}
              </h1>
            </div>
            {data.repositories.length > 0 && (
              <a
                className="action"
                data-look="primary"
                href={base + (page === "reviews" ? "/consent" : "/reviews")}
              >
                {page === "reviews" ? "Inspect consent" : "Open review queue"} ↗
              </a>
            )}
          </div>
          <small>
            Demo data only · No live GitHub checks, repository changes or
            payments.{data.readonly && " Read-only preview."}
          </small>
          {msg && (
            <div className="notice" role="status">
              {msg}
            </div>
          )}
          {err && (
            <div role="alert">
              {err} <button onClick={() => location.reload()}>Reload</button>
            </div>
          )}
          {!valid ? (
            <Empty />
          ) : !data.repositories.length ? (
            <Empty text="No managed repositories. A Maintainer role or GitHub connection alone grants no repository permissions." />
          ) : !page ? (
            <Overview {...props} />
          ) : id ? (
            <Inspect {...props} />
          ) : ["analytics", "reliability", "integrations"].includes(page) ? (
            <Insights {...props} />
          ) : (
            <Directory {...props} />
          )}
        </div>
      </Application>
    </div>
  );
}
