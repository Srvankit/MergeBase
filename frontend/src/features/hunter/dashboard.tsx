"use client";
import { Inbox } from "../company/interests";
import { Studio } from "../profile/studio";
import { Allocation } from "../admin/allocation";
import { useState } from "react";
import {
  Compass,
  GitPullRequest,
  Layers,
  Wallet,
  CheckCheck,
  ArrowRight,
} from "lucide-react";
import {
  Application,
  type NavigationItem,
} from "@/components/layout/application";
import { AccountMenu } from "../identity/account";
import { AccessRequired } from "../identity/auth";
import { useIdentity } from "../identity/session";
import { hunterService } from "@/services/providers/mock-hunter";
import type { Account } from "@/services/contracts/identity";
import { base, type Props, Head, money, Empty } from "./common";
import { totals, status, canSubmit, latest, stamp } from "./analytics";
import { Chart, Finance, Calendar, Reputation, Timeline } from "./visuals";
import { Collection, Recommendations } from "./discovery";
import { Records, Submission, Detail } from "./work";
const pages: Record<string, string> = {
  "": "Dashboard",
  claims: "My claims",
  contributions: "My contributions",
  queues: "Waiting queues",
  submissions: "Submissions",
  earnings: "Earnings",
  settlements: "Settlements",
  saved: "Saved opportunities",
  history: "Contribution history",
  reputation: "Reputation preview",
  profile: "Developer profile",
  passport: "Contribution Passport",
  skills: "Skill evidence",
  achievements: "Achievements",
  portfolio: "Portfolio",
  interests: "Interest inbox",
};
const icons: NavigationItem["icon"][] = [
  "overview",
  "claims",
  "work",
  "queues",
  "submissions",
  "earnings",
  "settlements",
  "saved",
  "history",
  "reputation",
  "team",
  "reports",
  "work",
  "reputation",
  "saved",
  "team",
];
const groups: Record<string, string> = {
  "": "Overview",
  claims: "Contribution",
  earnings: "Financial",
  saved: "Personal",
  profile: "Professional identity",
};
export function Hunter({ path }: { path: string[] }) {
  const s = useIdentity();
  if (s.state !== "active" || !s.account.grants.includes("workspace"))
    return <AccessRequired session={s} target={[base, ...path].join("/")} />;
  if (s.account.profile.active !== "Hunter")
    return (
      <main className="wrap py-8 stack">
        <h1 className="page-title">Hunter workspace required</h1>
        <a href="/workspace#roles">Review selected roles →</a>
      </main>
    );
  return <Board key={s.account.key} account={s.account} path={path} />;
}
function Board({ account, path }: { account: Account; path: string[] }) {
  const [revision, bump] = useState(0),
    [message, show] = useState("");
  const [service] = useState(hunterService);
  const [data, refresh] = useState(() => {
    try {
      return service.read();
    } catch {
      return null;
    }
  });
  if (!data)
    return (
      <main className="wrap py-8 stack">
        <h1>Workspace unavailable</h1>
        <button onClick={() => location.reload()}>Reload and retry</button>
      </main>
    );
  const [page = "", id] = path;
  const privacy = page === "profile" && id === "privacy" && path.length === 2;
  const valid =
    privacy ||
    (Object.hasOwn(pages, page) &&
      (path.length <= 1 || (page === "submissions" && path.length === 2)));
  const title = privacy
    ? "Profile privacy"
    : !valid
      ? "Page unavailable"
      : id === "new"
        ? "Submit contribution"
        : id
          ? "Submission detail"
          : pages[page]!;
  const navigation: NavigationItem[] = Object.keys(pages).map((k, i) => ({
    label: pages[k]!,
    href: k ? base + "/" + k : base,
    group: groups[k],
    active: k === page,
    icon: icons[i]!,
  }));
  navigation.splice(1, 0, {
    label: "Discover opportunities",
    href: "/marketplace",
    icon: "discover",
  });
  navigation.push({
    label: "Settings preview",
    icon: "settings",
    href: "/workspace#preferences",
  });
  const props: Props = {
    account,
    service,
    data,
    run(fn, msg = "Saved locally") {
      try {
        fn();
        refresh(service.read());
        bump((n) => n + 1);
        show(msg);
      } catch (e) {
        show((e as Error).message);
      }
    },
  };
  const name = account.profile.name;
  const next =
    data.work.find((w) => canSubmit(w) && latest(w)) ??
    data.work.find(canSubmit);
  return (
    <div className="hunter">
      <Application
        navigation={navigation}
        identity={name}
        accountMenu={<AccountMenu compact />}
        account={[]}
        notifications={
          <p>
            {next
              ? next.opportunity.title + " · " + status(next)
              : "No submission actions due."}{" "}
            · Demo only
          </p>
        }
        trail={["Hunter", title]}
        commands={navigation.map((n) => ({
          label: n.label,
          run: () => location.assign(n.href!),
        }))}
      >
        <div className="stack board">
          <div className="between">
            <div>
              <div className="micro">
                <i /> Hunter · {name} · Simulated
              </div>
              <h1>
                {page ? title : "Welcome back, " + name.split(" ")[0] + "."}
              </h1>
            </div>
            {next && page !== "submissions" ? (
              <a
                className="action"
                data-look="primary"
                href={base + "/submissions/new?claim=" + next.claim}
              >
                <GitPullRequest size={16} />
                {latest(next) ? "Submit revision" : "Submit contribution"}
              </a>
            ) : (
              <a
                className="action"
                data-look="primary"
                href="/marketplace?category=funded"
              >
                <Compass size={16} /> Discover bounties
              </a>
            )}
          </div>
          <div className="micro">
            Demo clock · {stamp(data.today)} · All amounts and activity
            simulated
          </div>
          <div role="status" className="notice" key={revision}>
            {message}
          </div>
          {!valid ? (
            <Empty>Unknown workspace route.</Empty>
          ) : page === "" ? (
            <>
              <Allocation />
              <Overview {...props} />
            </>
          ) : page === "interests" ? (
            <Inbox />
          ) : page === "saved" ? (
            <Collection {...props} />
          ) : [
              "profile",
              "passport",
              "skills",
              "portfolio",
              "achievements",
            ].includes(page) ? (
            <Studio page={privacy ? "privacy" : page} />
          ) : page === "reputation" ? (
            <>
              <Studio page="reputation" />
              <Reputation {...props} />
              <Calendar {...props} />
            </>
          ) : page === "earnings" || page === "settlements" ? (
            <Finance {...props} ledger={page === "settlements"} />
          ) : id === "new" ? (
            <Submission {...props} />
          ) : id ? (
            <Detail {...props} id={id} />
          ) : (
            <>
              <Records {...props} page={page} />
              {page === "history" && (
                <>
                  <Calendar {...props} />
                  <Timeline {...props} />
                </>
              )}
            </>
          )}
        </div>
      </Application>
    </div>
  );
}
function Overview(props: Props) {
  const { work } = props.data,
    t = totals(work);
  const open = work.filter((w) =>
    ["active", "waiting", "offered"].includes(w.state),
  );
  return (
    <>
      <div className="metrics">
        {[
          {
            label: "Active claims",
            value: t.active,
            Icon: Layers,
            path: "claims",
            hint: "Excludes waiting queues",
          },
          {
            label: "In review",
            value: t.review,
            Icon: GitPullRequest,
            path: "submissions",
            hint: "Includes revision requests",
          },
          {
            label: "Accepted",
            value: t.accepted,
            Icon: CheckCheck,
            path: "history",
            hint: "Maintainer decisions",
          },
          {
            label: "Awaiting settlement",
            value: money(t.pending),
            Icon: Wallet,
            path: "settlements",
            hint: "Excludes failures & disputes",
          },
        ].map(({ label, value, Icon, path, hint }) => (
          <a key={label} href={base + "/" + path}>
            <span>
              <Icon size={16} />
              {label}
            </span>
            <strong>{value}</strong>
            <small>{hint}</small>
          </a>
        ))}
      </div>
      <div className="bento">
        <Chart {...props} />
        <section className="pane radar">
          <Head title="Up next" href="/contributions" />
          {open.length ? (
            open
              .slice()
              .sort((a, b) => (a.until || Infinity) - (b.until || Infinity))
              .slice(0, 4)
              .map((w) => (
                <a
                  className="entry"
                  key={w.claim}
                  href={base + (w.state === "active" ? "/claims" : "/queues")}
                >
                  <span className="badge">{status(w)}</span>
                  <b>{w.opportunity.title}</b>
                  <small>
                    {w.state === "offered"
                      ? "Offer ends " + stamp(w.until)
                      : "Due " + stamp(Date.parse(w.opportunity.deadline))}
                  </small>
                </a>
              ))
          ) : (
            <>
              <svg viewBox="0 0 260 100" aria-hidden>
                <defs>
                  <pattern
                    id="pins"
                    width="12"
                    height="12"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle
                      cx="5"
                      cy="5"
                      r=".9"
                      fill="currentColor"
                      opacity=".25"
                    />
                  </pattern>
                </defs>
                <rect width="260" height="100" fill="url(#pins)" />
                <path
                  d="M10 70H86Q108 70 108 48T130 26H235M10 70H235"
                  stroke="var(--primary)"
                  strokeWidth="2"
                  fill="none"
                />
                {[56, 153, 212].map((x, i) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={i === 1 ? 26 : 70}
                    r="6"
                    fill="var(--surface)"
                    stroke="var(--primary)"
                    strokeWidth="3"
                  />
                ))}
              </svg>
              <b>No active deadlines</b>
              <p>Claim a funded issue to track your next contribution here.</p>
              <a href="/marketplace?category=funded">
                Browse funded work <ArrowRight size={14} />
              </a>
            </>
          )}
        </section>
      </div>
      <Recommendations {...props} />
      <Calendar {...props} />
      <div className="bento">
        <Timeline {...props} compact />
        <Reputation {...props} compact />
      </div>
    </>
  );
}
