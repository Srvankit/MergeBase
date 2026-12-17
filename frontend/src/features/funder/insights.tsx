import { useState } from "react";
import { Wallet, Layers, GitMerge, Receipt } from "lucide-react";
import {
  base,
  type Props,
  money,
  Head,
  LinkTitle,
  Empty,
  Print,
  transaction,
} from "./common";
import { report, series, active } from "./finance";
import { Bar, CashChart } from "../hunter/visuals";
import { periods, utc } from "../hunter/analytics";

type Summary = ReturnType<typeof report>;
function Period({ service, data, run }: Props) {
  return (
    <div className="segments no-print">
      {periods.map((n) => (
        <button
          key={n}
          aria-pressed={n === data.period}
          onClick={() => run(() => service.period(n))}
        >
          {n ? n + "D" : "All"}
        </button>
      ))}
    </div>
  );
}
function Chart({ summary: t, ...props }: Props & { summary: Summary }) {
  const [metric, set] = useState<"total" | "reward" | "fee">("total");
  const { today, period } = props.data;
  const points = series(t.confirmed, metric);
  return (
    <section className="pane chart">
      <Head title="Funding over time">
        <Period {...props} />
      </Head>
      <div className="row chart-keys">
        {(["total", "reward", "fee"] as const).map((key, i) => (
          <button
            key={key}
            aria-pressed={metric === key}
            onClick={() => set(key)}
          >
            {["Confirmed", "Rewards", "Fees"][i]}
          </button>
        ))}
      </div>
      {t.confirmed.some((p) => p.at === null) && (
        <small>
          All-time totals include undated legacy funding. The timeline shows
          dated records only.
        </small>
      )}
      {points.length ? (
        <CashChart
          key={metric + period}
          today={today}
          period={period}
          series={points}
          label={metric === "total" ? "funding" : metric}
        />
      ) : (
        <Empty>
          {t.confirmed.length
            ? "No dated funding records."
            : "No confirmed funding in this period."}
        </Empty>
      )}
    </section>
  );
}
function Allocation({ t }: { t: Summary }) {
  const share = t.gross ? t.rewards / t.gross : 0;
  return (
    <section className="pane allocation">
      <Head title="Funding allocation" />
      {t.confirmed.some((p) => p.closed) && (
        <small>
          Includes illustrative project history. No organization spending is
          inferred.
        </small>
      )}
      {t.gross ? (
        <>
          <div className="orbit">
            <svg
              role="img"
              aria-label={
                "Rewards " + money(t.rewards) + ", fees " + money(t.fees)
              }
              viewBox="0 0 180 180"
            >
              <circle
                cx="90"
                cy="90"
                r="72"
                fill="none"
                stroke="var(--information)"
                strokeWidth="13"
              />
              <circle
                cx="90"
                cy="90"
                r="72"
                pathLength="100"
                strokeDasharray={share * 100 + " 100"}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="13"
                transform="rotate(-90 90 90)"
              />
              <circle
                cx="90"
                cy="90"
                r="87"
                fill="none"
                stroke="var(--muted-text)"
                strokeDasharray="1 6"
                opacity=".65"
              />
            </svg>
            <div>
              <strong>{t.confirmed.length}</strong>
              <small>confirmed</small>
            </div>
          </div>
          <div className="between">
            <span className="key-dot">Rewards</span>
            <b>{money(t.rewards)}</b>
          </div>
          <div className="between">
            <span className="key-dot blue">Platform fees</span>
            <b>{money(t.fees)}</b>
          </div>
          <small>Selected period · included in gross funding</small>
        </>
      ) : (
        <Empty>No allocations yet.</Empty>
      )}
    </section>
  );
}
function Metrics({ t }: { t: Summary }) {
  return (
    <div className="metrics">
      {[
        {
          label: "Confirmed funding",
          value: money(t.gross),
          path: "funding",
          icon: Wallet,
          hint: "All time · includes fees",
        },
        {
          label: "Active bounties",
          value: t.active,
          path: "bounties",
          icon: Layers,
          hint: t.confirmed.length + " confirmed in total",
        },
        {
          label: "Awaiting settlement",
          value: money(t.awaiting),
          path: "settlements",
          icon: GitMerge,
          hint: "Part of funded rewards",
        },
        {
          label: "Completed refunds",
          value: money(t.refunded),
          path: "refunds",
          icon: Receipt,
          hint: "Shown separately from gross",
        },
      ].map(({ label, value, path, icon: Icon, hint }) => (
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
  );
}
export function Overview(props: Props) {
  const { data } = props,
    t = report(data.projects, data.today);
  const range = report(data.projects, data.today, data.period);
  const open = t.confirmed.filter(active);
  return (
    <>
      <Metrics t={t} />
      <div className="bento">
        <Chart {...props} summary={range} />
        <Allocation key={data.period} t={range} />
      </div>
      <div className="bento">
        <section className="pane">
          <Head title="Active bounties" />
          {open.length ? (
            open.map((p) => (
              <div className="between entry" key={p.id}>
                <LinkTitle p={p} />
                <span className="badge">
                  {p.live!.opportunity.participants} active · {p.live!.queue}{" "}
                  queued
                </span>
              </div>
            ))
          ) : (
            <Empty>No active work.</Empty>
          )}
          <a href={base + "/participants"}>Monitor contributions →</a>
        </section>
        <section className="pane">
          <Head title="Next actions" />
          {[
            ["Funding pending", money(t.pending), "funding"],
            ["Unknown · reconcile", money(t.unknown), "funding"],
            [
              "Consent required or pending",
              data.projects.filter((p) =>
                ["Pending", "Required"].includes(p.consent),
              ).length,
              "consent",
            ],
            ["Saved drafts", data.drafts.length, "drafts"],
            ["Settled bounties", t.completed, "settlements"],
          ].map(([label, value, k]) => (
            <a key={label} className="between task" href={base + "/" + k}>
              <span>{label}</span>
              <b>{value} ↗</b>
            </a>
          ))}
        </section>
      </div>
      <div className="bento">
        <Repositories t={t} />
        <section className="pane">
          <Head title="Recent transactions" />
          {!t.rows.length && <Empty>No transaction history.</Empty>}
          {t.rows.slice(0, 5).map((r) => (
            <a className="entry" key={r.id} href={transaction(r.id)}>
              <b>
                {r.type} · {money(r.amount)}
              </b>
              <small>
                {r.at === null ? "Date unavailable" : utc(r.at)} · {r.state}
              </small>
            </a>
          ))}
        </section>
      </div>
    </>
  );
}
export function Command({ data }: Props) {
  const t = report(data.projects, data.today);
  return (
    <>
      <Metrics t={t} />
      <section className="pane">
        <Head title="Financial command centre" />
        <div className="facts">
          {Object.entries({
            "Reward allocations": t.rewards,
            "Platform fees": t.fees,
            "Pending confirmation": t.pending,
            "Unknown · reconcile": t.unknown,
            "Failed attempts": t.failed,
            "Settled payouts": t.settled,
            "Pending refund": t.requested,
          }).map(([key, value]) => (
            <div key={key}>
              <small>{key}</small>
              <b>{money(value)}</b>
            </div>
          ))}
        </div>
        <p>
          Confirmed funding includes rewards plus the funder fee. Settlements
          use those rewards. Refunds are separate events. Pending, unknown and
          failed attempts do not count as expenditure.
        </p>
      </section>
    </>
  );
}
function Repositories({ t }: { t: Summary }) {
  return (
    <section className="pane">
      <Head title="Repository impact" />
      <small>{t.repos.length} repositories · share of confirmed funding</small>
      {!t.gross && <Empty>No funded repositories.</Empty>}
      {t.repos.map((r) => (
        <div className="stack" key={r.name}>
          <Bar
            label={r.name}
            value={money(r.total)}
            ratio={r.total / t.gross}
          />
          <small>
            {r.active} active · {r.accepted} accepted · {r.settled} paid
          </small>
        </div>
      ))}
    </section>
  );
}
export function Analytics({
  printing,
  ...props
}: Props & { printing: boolean }) {
  const { projects, today, period } = props.data,
    t = report(projects, today, period);
  const groups = new Map<string, number>();
  for (const p of t.confirmed) {
    const label = p.closed
      ? "Historical projects"
      : p.source.kind === "requested"
        ? "Community requests"
        : p.source.kind === "discover"
          ? "Discovered issues"
          : "Sponsored listings";
    groups.set(label, (groups.get(label) ?? 0) + p.reward.minorUnits);
  }
  return (
    <>
      {printing && (
        <section className="pane">
          <Head title="Demonstration report">
            <Print />
          </Head>
          <p>
            {period ? period + " days" : "All time"} through {utc(today)} UTC ·
            Simulated USD. No tax or accounting validity.
          </p>
          <div className="facts">
            {Object.entries({
              "Gross confirmed": t.gross,
              Rewards: t.rewards,
              Fees: t.fees,
              "Payouts completed": t.settled,
              "Awaiting settlement": t.awaiting,
              Refunded: t.refunded,
              "Pending refund": t.requested,
            }).map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <b>{money(v)}</b>
              </div>
            ))}
          </div>
          <small>
            Gross includes fees and reward allocations. Payout and refund events
            use their own dates and do not add to expenditure.
          </small>
        </section>
      )}
      <div className="bento">
        <Chart {...props} summary={t} />
        <Allocation key={period} t={t} />
      </div>
      <section className="pane">
        <Head title="Bounty performance" />
        <p>
          Current outcomes for bounties funded in this period. Revisions count
          as attempts only.
        </p>
        <div className="facts">
          {Object.entries({
            Activated: t.confirmed.length,
            Active: t.active,
            "Submission attempts": t.attempts,
            "Accepted bounties": t.accepted,
            "Paid in period": t.completed,
            Expired: t.confirmed.filter(
              (p) =>
                p.closed === "expired" ||
                p.live?.opportunity.bounty.state === "expired",
            ).length,
            Cancelled: t.confirmed.filter((p) => p.closed === "cancelled")
              .length,
          }).map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
      </section>
      <div className="bento">
        <Repositories t={t} />
        <section className="pane">
          <Head title="Reward distribution" />
          <small>By opportunity source · confirmed reward allocation</small>
          {[...groups].map(([k, v]) => (
            <Bar key={k} label={k} value={money(v)} ratio={v / t.rewards} />
          ))}
          <h2>Refund history</h2>
          <p>
            {money(t.refunded)} completed · {money(t.requested)} pending
          </p>
          {t.rows
            .filter((r) => r.type === "Refund")
            .map((r) => (
              <a key={r.id} href={transaction(r.id)}>
                {r.at === null ? "Date unavailable" : utc(r.at)} ·{" "}
                {money(r.amount)} · {r.state}
              </a>
            ))}
        </section>
      </div>
    </>
  );
}
