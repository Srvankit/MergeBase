"use client";
import { Allocation } from "../admin/allocation";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { useIdentity } from "../identity/session";
import { AccessRequired } from "../identity/auth";
import { AccountMenu } from "../identity/account";
import type { Account } from "@/services/contracts/identity";
import { funderService } from "@/services/providers/mock-funder";
import { stamp } from "../hunter/analytics";
import { base, type Props, Empty } from "./common";
import { Overview, Analytics, Command } from "./insights";
import { Books, ReceiptView } from "./records";
import { Projects, Detail, Drafts, Requests, Preview } from "./projects";
const routes: [string, string, NavigationItem["icon"], string?][] = [
  ["", "Dashboard", "overview", "Overview"],
  ["/marketplace", "Discover opportunities", "discover"],
  ["bounties", "My bounties", "claims", "Bounties"],
  ["/bounties/create", "Create bounty", "work"],
  ["drafts", "Drafts", "saved"],
  ["requests", "Community requests", "queues"],
  ["funding", "Funding", "earnings", "Financial"],
  ["transactions", "Transactions", "history"],
  ["settlements", "Settlements", "settlements"],
  ["refunds", "Refunds", "refund"],
  ["participants", "Participants", "team", "Management"],
  ["consent", "Maintainer consent", "consent"],
  ["cancellation", "Cancellation", "cancel"],
  ["disputes", "Disputes", "dispute"],
  ["analytics", "Analytics", "chart", "Impact"],
  ["reports", "Reports", "reports"],
];
export function Funder({ path }: { path: string[] }) {
  const s = useIdentity();
  if (s.state !== "active")
    return <AccessRequired session={s} target={[base, ...path].join("/")} />;
  if (
    s.account.profile.active !== "Funder" ||
    !s.account.grants.includes("workspace") ||
    !s.account.grants.includes("proposal")
  )
    return (
      <main className="wrap stack py-8">
        <h1 className="page-title">Funder workspace required</h1>
        <a href="/workspace#roles">Review workspace roles →</a>
      </main>
    );
  return <Board account={s.account} path={path} key={s.account.key} />;
}
function Board({ account, path }: { account: Account; path: string[] }) {
  const [service] = useState(funderService),
    [message, show] = useState("");
  const [data, refresh] = useState(() => {
    try {
      return service.read();
    } catch {
      return null;
    }
  });
  if (!data)
    return (
      <main className="wrap stack py-8">
        <h1>Funding records unavailable</h1>
        <button onClick={() => location.reload()}>Reload and retry</button>
      </main>
    );
  const [page = "", id] = path;
  const route = routes.find(([k]) => k === page && !k.startsWith("/"));
  const valid =
    route &&
    (path.length <= 1 ||
      (path.length === 2 && ["transactions", "bounties"].includes(page)));
  const title = !valid
    ? "Page unavailable"
    : id
      ? page === "transactions"
        ? "Transaction detail"
        : "Bounty management"
      : route[1];
  const navigation = routes.map(([k, label, icon, group]) => ({
    href: k.startsWith("/") ? k : k ? base + "/" + k : base,
    label,
    icon,
    group,
    active: k === page,
  }));
  const props: Props = {
    account,
    service,
    data,
    run(fn, msg = "") {
      try {
        fn();
        refresh(service.read());
        show(msg);
        return true;
      } catch (e) {
        show((e as Error).message);
        return false;
      }
    },
  };
  const name = account.profile.name;
  return (
    <div className="hunter funder">
      <Application
        navigation={navigation}
        trail={["Funder", title]}
        account={[]}
        accountMenu={<AccountMenu compact />}
        identity={name}
        commands={navigation.map((n) => ({
          label: n.label,
          run: () => location.assign(n.href),
        }))}
        notifications={
          <p>
            Demo only ·{" "}
            {data.projects.filter((p) => p.state === "unknown").length} funding
            records need reconciliation.
          </p>
        }
      >
        <div className="board stack">
          <div className="between">
            <div>
              <div className="micro">
                <i /> Funder · {name} · Simulation
              </div>
              <h1>{page ? title : "Funding overview"}</h1>
            </div>
            <div className="row no-print">
              <a href={base + "/requests"}>Fund a request</a>
              <Link
                className="action"
                data-look="primary"
                href="/bounties/create"
              >
                <Plus size={16} /> Create bounty
              </Link>
            </div>
          </div>
          <small>
            {!page && "Welcome back, " + name.split(" ")[0] + ". "}
            {stamp(data.today)} · All amounts in simulated USD · No real
            payments
          </small>
          {message && (
            <div role="status" className="notice">
              {message}
            </div>
          )}
          {!valid ? (
            <Empty>Unknown workspace route.</Empty>
          ) : page === "" ? (
            <>
              <Allocation />
              <Overview {...props} />
            </>
          ) : page === "analytics" || page === "reports" ? (
            <Analytics {...props} printing={page === "reports"} />
          ) : page === "drafts" ? (
            <Drafts {...props} />
          ) : page === "requests" ? (
            <Requests {...props} />
          ) : page === "cancellation" || page === "disputes" ? (
            <Preview {...props} cancel={page === "cancellation"} />
          ) : id ? (
            page === "transactions" ? (
              <ReceiptView {...props} id={id} />
            ) : (
              <Detail {...props} id={id} />
            )
          ) : ["consent", "participants", "bounties"].includes(page) ? (
            <Projects {...props} page={page} />
          ) : (
            <>
              {page === "funding" && <Command {...props} />}
              <Books {...props} page={page} />
            </>
          )}
        </div>
      </Application>
    </div>
  );
}
