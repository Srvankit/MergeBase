import { useState } from "react";
import { LockKeyhole, GitCommitHorizontal } from "lucide-react";
import { base, type Props, Head, money, Empty } from "./common";
import { calendar, totals, periods, stamp, utc, latest } from "./analytics";
import { day } from "../marketplace/presentation";
export function Chart(props: Props) {
  const {
    data: { period, work, today },
  } = props;
  return (
    <section className="pane chart">
      <Head title="Settled earnings">
        <div className="segments">
          {periods.map((n) => (
            <button
              key={n}
              aria-pressed={period === n}
              onClick={() => props.run(() => props.service.period(n), "")}
            >
              {n ? n + "D" : "All"}
            </button>
          ))}
        </div>
      </Head>
      <Series key={period} work={work} today={today} period={period} />
    </section>
  );
}
function Series({
  work,
  period,
  today,
}: Pick<Props["data"], "work" | "period" | "today">) {
  const { paid, series } = totals(work, "USD", today, period);

  if (!paid.length)
    return (
      <>
        <strong className="figure">{money(0)}</strong>
        <Empty>No completed simulated payouts in this period.</Empty>
      </>
    );
  return (
    <CashChart series={series} period={period} today={today} label="payout" />
  );
}
export function CashChart({
  series,
  period,
  today,
  label,
}: {
  series: {
    p: { at: number; id: string; amount: { minorUnits: number } };
    total: number;
  }[];
  period: number;
  today: number;
  label: string;
}) {
  const [focus, set] = useState<number>();
  const settled = series.at(-1)?.total ?? 0;
  if (!series.length) return null;
  const start = period
    ? (Math.floor(today / day) - period + 1) * day
    : series[0]!.p.at - day;
  const points = series.map(({ p, total }) => {
    return {
      p,
      total,
      x: (100 * (p.at - start)) / (today - start),
      y: 100 - (100 * total) / (settled || 1),
    };
  });
  const index = Math.min(focus ?? points.length - 1, points.length - 1);
  function inspect(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (100 * (e.clientX - rect.left)) / rect.width;
    set(
      points.reduce(
        (best, p, i) =>
          Math.abs(p.x - x) < Math.abs(points[best]!.x - x) ? i : best,
        0,
      ),
    );
  }
  const line =
    "M0 100 " + points.map(({ x, y }) => "H" + x + "V" + y).join(" ") + " H100";
  return (
    <>
      <strong className="figure">{money(settled)}</strong>
      <small>
        Cumulative · {series.length} simulated {label} events · UTC
      </small>
      <div className="plot">
        <svg
          aria-label={"Cumulative " + label + " USD by date, starting at zero"}
          role="img"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="mint" x2="0" y2="1">
              <stop stopColor="var(--primary)" stopOpacity=".38" />
              <stop offset="1" stopColor="var(--primary)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path d={line + " V100 Z"} fill="url(#mint)" />
          <path
            d={line}
            stroke="var(--primary)"
            fill="none"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {[0, 50, 100].map((n) => (
          <small key={n} style={{ top: n + "%" }}>
            {((settled * (100 - n)) / 10000).toLocaleString("en-US")}
          </small>
        ))}
        {points.map(({ x, y, p }, i) => (
          <span
            className="dot"
            data-selected={focus === i}
            key={p.id}
            style={{ left: x + "%", top: y + "%" }}
          />
        ))}
        <div
          className="inspector"
          role="slider"
          tabIndex={0}
          aria-label={"Inspect cumulative simulated USD by " + label}
          aria-valuemin={1}
          aria-valuemax={points.length}
          aria-valuenow={index + 1}
          aria-valuetext={
            utc(points[index]!.p.at) + " · " + money(points[index]!.total)
          }
          onFocus={() => set((v) => v ?? points.length - 1)}
          onBlur={() => set(undefined)}
          onPointerDown={inspect}
          onPointerMove={inspect}
          onPointerLeave={(e) => {
            if (e.currentTarget !== document.activeElement) set(undefined);
          }}
          onKeyDown={(e) => {
            const n = (
              {
                ArrowLeft: index - 1,
                ArrowDown: index - 1,
                ArrowRight: index + 1,
                ArrowUp: index + 1,
                Home: 0,
                End: points.length - 1,
              } as Record<string, number>
            )[e.key];
            if (n !== undefined) {
              e.preventDefault();
              set(Math.min(points.length - 1, Math.max(0, n)));
            }
          }}
        />
      </div>
      <div className="between">
        <small>{utc(start)}</small>
        <small>{utc(today)}</small>
      </div>
      {focus !== undefined && (
        <output>
          {utc(points[focus]!.p.at)} · {money(points[focus]!.total)}
        </output>
      )}
      <details>
        <summary>View {label} data</summary>
        <table>
          <thead>
            <tr>
              <th>UTC</th>
              <th>Amount USD</th>
              <th>Total USD</th>
            </tr>
          </thead>
          <tbody>
            {points.map(({ p, total }) => (
              <tr key={p.id}>
                <td>{utc(p.at)}</td>
                <td>{money(p.amount.minorUnits)}</td>
                <td>{money(total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
export function Finance(props: Props & { ledger: boolean }) {
  const { work, today, period } = props.data;
  const t = totals(work),
    range = totals(work, "USD", today, period);
  const distribution = new Map<string, number>();
  for (const p of range.paid) {
    const repo = work.find((w) => w.payment === p)!.opportunity.repo.fullName;
    distribution.set(repo, (distribution.get(repo) ?? 0) + p.amount.minorUnits);
  }
  return (
    <>
      {!props.ledger && (
        <div className="bento">
          <Chart {...props} />
          <section className="pane">
            <Head title="Paid by repository" />
            <small>Selected period · simulated USD</small>
            {!distribution.size && <p>No payouts.</p>}
            {[...distribution]
              .sort((a, b) => b[1] - a[1])
              .map(([k, v]) => (
                <Bar
                  key={k}
                  label={k}
                  value={money(v)}
                  ratio={v / range.settled}
                />
              ))}
          </section>
        </div>
      )}
      <section className="pane">
        <Head
          title="Settlement ledger"
          href={props.ledger ? "/earnings" : "/settlements"}
        />
        <p>
          All time · {money(t.settled)} settled · {money(t.pending)} awaiting
          settlement. Of that, {money(t.authorized)} authorized and{" "}
          {money(t.processing)} payout pending. These categories overlap. Do not
          add them. Simulation only.
        </p>
        {!t.payments.length && <Empty>No settlement records.</Empty>}
        {t.payments.toReversed().map((p) => {
          const w = work.find((w) => w.payment === p)!;
          return (
            <a
              key={p.id}
              className="between ledger"
              href={base + "/submissions/" + p.submission}
            >
              <div>
                <small>
                  {p.id} · {stamp(p.at)}
                </small>
                <b>{w.opportunity.title}</b>
                <small>
                  Accepted · {p.state} · Payout {p.payout}
                  {p.disputed ? " · Dispute open" : ""}
                </small>
              </div>
              <strong>{money(p.amount.minorUnits)}</strong>
            </a>
          );
        })}
      </section>
    </>
  );
}
export function Bar({
  label,
  value,
  ratio,
}: {
  label: string;
  value: string;
  ratio: number;
}) {
  return (
    <div className="bar">
      <div className="between">
        <span>{label}</span>
        <b>{value}</b>
      </div>
      <div>
        <div style={{ width: ratio * 100 + "%" }} />
      </div>
    </div>
  );
}
export function Calendar({ data }: Props) {
  const [period, set] = useState(90),
    [date, pick] = useState("");
  const cells = calendar(data.events, data.today, period),
    selected = cells.find((c) => c.date === date) ?? cells.at(-1)!;
  return (
    <section className="pane">
      <Head title="Contribution calendar">
        <div className="segments">
          {[30, 90, 180].map((n) => (
            <button key={n} aria-pressed={period === n} onClick={() => set(n)}>
              {n} days
            </button>
          ))}
        </div>
      </Head>
      <p>
        {cells.reduce((n, c) => n + c.items.length, 0)} simulated events on{" "}
        {cells.filter((c) => c.items.length).length} days · UTC ·{" "}
        {cells[0]!.date} to {cells.at(-1)!.date}
      </p>
      <div
        className="heat"
        style={{
          gridTemplateColumns:
            "repeat(" + Math.ceil(period / 7) + ",minmax(24px,1fr))",
        }}
      >
        {cells.map(({ date, items }, i) => (
          <button
            key={date}
            aria-label={date + " · " + items.length + " events"}
            title={date + " · " + items.length + " events"}
            aria-pressed={date === selected.date}
            data-level={Math.min(3, items.length)}
            onPointerEnter={() => pick(date)}
            onFocus={() => pick(date)}
            onClick={() => pick(date)}
            tabIndex={date === selected.date ? 0 : -1}
            onKeyDown={(e) => {
              const n = (
                {
                  ArrowRight: 7,
                  ArrowLeft: -7,
                  ArrowDown: 1,
                  ArrowUp: -1,
                } as Record<string, number>
              )[e.key];
              if (n) {
                e.preventDefault();
                (
                  e.currentTarget.parentElement?.children[i + n] as
                    HTMLElement | undefined
                )?.focus();
              }
            }}
          />
        ))}
      </div>
      <div className="between">
        <small>Use arrow keys to inspect dates</small>
        <small>Intensity · 0 / 1 / 2 / 3+ events</small>
      </div>
      <div className="entry" aria-live="polite">
        <b>
          {selected.date} · {selected.items.length} events
        </b>
        {selected.items.map((e) => (
          <p key={e.id}>
            {e.label} · {e.title}
          </p>
        ))}
      </div>
    </section>
  );
}
export function Timeline({ data, compact }: Props & { compact?: boolean }) {
  return (
    <section className="pane">
      <Head title="Activity timeline" href={compact ? "/history" : undefined} />
      {!data.events.length && <Empty>No contribution events yet.</Empty>}
      {data.events.slice(0, compact ? 5 : undefined).map((e) => (
        <div key={e.id} className="event">
          <GitCommitHorizontal aria-hidden />
          <div>
            <b>{e.label}</b>
            <p>{e.title}</p>
            <time dateTime={new Date(e.at).toISOString()}>{stamp(e.at)}</time>
          </div>
        </div>
      ))}
    </section>
  );
}
export function Reputation({
  data,
  account,
  compact,
}: Props & { compact?: boolean }) {
  const p = account.profile,
    [skill, set] = useState(""),
    accepted = data.work.filter((w) => latest(w)?.state === "accepted"),
    tech = Array.from(new Set(accepted.flatMap((w) => w.opportunity.tech)));
  return (
    <section className="pane">
      <Head
        title="Reputation preview"
        href={compact ? "/reputation" : undefined}
      />
      <span className="badge">Unrated · demo evidence only</span>
      <p>
        {accepted.length} accepted · {tech.length} technologies
      </p>
      {!compact && (
        <>
          {[
            "Contribution",
            "Reliability",
            "Quality",
            "Experience",
            "Financial integrity",
            "Community participation",
          ].map((label) => (
            <div className="between" key={label}>
              <b>{label}</b>
              <small>Unrated</small>
            </div>
          ))}
          <h2>Achievements</h2>
          <p>
            <LockKeyhole size={15} /> First contribution · locked preview. Badge
            issuance is unavailable.
          </p>
        </>
      )}
      <h2>Skills & growth</h2>
      <p>Self-reported · {p.skills.join(", ") || "None"}</p>
      <p>
        Interests · {p.interests.join(", ") || "None"} ·{" "}
        {p.answers["Hunter.Learn by"]}
      </p>
      {tech.length > 0 && (
        <>
          <small>Accepted demo work by technology · overlaps possible</small>
          {tech.slice(0, compact ? 3 : undefined).map((t) => {
            const n = accepted.filter((w) =>
              w.opportunity.tech.includes(t),
            ).length;
            return (
              <button className="skill" key={t} onClick={() => set(t)}>
                <Bar label={t} value={String(n)} ratio={n / accepted.length} />
              </button>
            );
          })}
          {skill && (
            <p>
              {accepted
                .filter((w) => w.opportunity.tech.includes(skill))
                .map((w) => w.opportunity.title)
                .join(" · ")}
            </p>
          )}
        </>
      )}
      <a
        href={
          "/marketplace?category=practice" +
          (skill ? "&tech=" + encodeURIComponent(skill) : "")
        }
      >
        Find practice opportunities ↗
      </a>
    </section>
  );
}
