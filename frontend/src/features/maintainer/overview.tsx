import { GitBranch, GitPullRequest, ShieldCheck, Layers } from "lucide-react";
import { Head } from "../hunter/common";
import { Bar } from "../hunter/visuals";
import { History, link, Ticket, type Props, Tag } from "./shared";
import { projection } from "./policy";
import { stamp } from "../hunter/analytics";
function Graph() {
  return (
    <svg className="network" viewBox="0 0 400 140" aria-hidden="true">
      <defs>
        <pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r=".85" fill="currentColor" opacity=".34" />
        </pattern>
      </defs>
      <rect width="400" height="140" fill="url(#grid)" />
      {[0, 1, 2, 3, 4].map((n) => (
        <g key={n} transform={"translate(0 " + (n * 25 + 20) + ")"}>
          <path
            d={
              "M0 0 H95 Q115 0 134 " +
              (50 - n * 25) +
              " H247 Q270 " +
              (50 - n * 25) +
              " 296 0 H400"
            }
            stroke="currentColor"
            fill="none"
            opacity={n === 2 ? 1 : 0.44}
          />
          <circle cx={32 + n * 11} r="4" fill="currentColor" />
          <circle
            cx={317 + n * 10}
            r="4"
            stroke="currentColor"
            fill="var(--surface)"
          />
        </g>
      ))}
      <rect
        x="171"
        y="50"
        width="40"
        height="40"
        rx="10"
        stroke="currentColor"
        fill="var(--surface)"
      />
      <GitBranch x={180} y={59} size={22} />
    </svg>
  );
}
export function Overview({ board: b, data }: Props) {
  const stats = [
    ["Repositories", b.repositories.length, "repositories", GitBranch],
    ["Awaiting review", b.pending.length, "reviews", GitPullRequest],
    ["Consent pending", b.requests, "consent", ShieldCheck],
    ["Active bounties", b.bounties.length, "bounties", Layers],
  ] as const;
  return (
    <>
      <section className="pane mast">
        <Graph />
        <div className="micro">Review operations · {stamp(data.today)}</div>
        <h2>
          {b.pending.length}{" "}
          {b.pending.length === 1 ? "contribution" : "contributions"} in review
        </h2>
        <p>
          {b.changes} awaiting revision · {b.accepted} accepted
        </p>
        <a
          href={
            b.pending[0] ? link("reviews", b.pending[0].a.id) : link("reviews")
          }
        >
          Inspect next deadline →
        </a>
      </section>
      <div className="stats">
        {stats.map(([name, n, path, Icon]) => (
          <a className="pane" href={link(path)} key={name}>
            <Icon size={18} />
            <small>{name}</small>
            <strong>{n}</strong>
          </a>
        ))}
      </div>
      <div className="split">
        <section className="pane">
          <Head title="Review deadlines">
            <a href={link("reviews")}>View queue →</a>
          </Head>
          {b.pending.slice(0, 4).map((t) => (
            <Ticket key={t.a.id} task={t} />
          ))}
          {!b.pending.length && <p>Queue clear.</p>}
        </section>
        <section className="pane">
          <Head title="Technical verification" />
          <Checks {...{ board: b }} />
          <a href={link("pull-requests")}>Inspect checks →</a>
        </section>
        <section className="pane">
          <Head title="Repository activity" />
          {b.repositories.map((r) => {
            const m = projection(data, r.id);
            return (
              <a
                key={r.id}
                href={link("repositories", r.id)}
                className="ticket"
              >
                <GitBranch size={16} />
                <span>
                  <b>{r.name}</b>
                  <small>
                    {m.bounties.length} active bounties · {m.reviews.length}{" "}
                    contributions
                  </small>
                </span>
                <Tag value={m.pending.length + " pending"} />
              </a>
            );
          })}
        </section>
        <div className="stack">
          <section className="pane">
            <Head title="Consent inbox" />
            {b.proposals
              .filter((i) => i.approval === "Pending")
              .map((i) => (
                <a
                  className="ticket"
                  key={i.source.id}
                  href={link("consent", i.proposal!.id)}
                >
                  {i.source.title} ↗
                </a>
              ))}
            <a href={link("consent")}>Manage requests →</a>
          </section>
          <section className="pane">
            <Head title="Recent decisions" />
            <History board={{ ...b, decisions: b.decisions.slice(-3) }} />
            <a href={link("reliability")}>Reliability · Unrated →</a>
          </section>
        </div>
      </div>
    </>
  );
}
function Checks({ board: b }: Pick<Props, "board">) {
  return (
    <>
      {["Successful", "Pending", "Failed", "Additional review"].map((k) => {
        const n = b.reviews.filter((t) => t.a.checks.result === k).length;
        return (
          <Bar
            key={k}
            label={k}
            value={n + " / " + b.reviews.length}
            ratio={n / (b.reviews.length || 1)}
          />
        );
      })}
    </>
  );
}
import { maintainer, reliability } from "../profile/engine";
export function Insights({
  page,
  board: b,
  data,
  select,
  filter,
  account,
}: Props) {
  if (page === "integrations")
    return (
      <>
        <section className="pane mast">
          <Graph />
          <div className="micro">
            GitHub · {account.connection} · Simulation
          </div>
          <h2>Repository access</h2>
          <p>Connection status grants no permissions.</p>
          <a href="/workspace">Connection settings →</a>
        </section>
        <div className="split">
          <section className="pane">
            <Head title="GitHub App preview" />
            <Tag value="Not installed" />
            <p>
              Future selection · {b.repositories.map((r) => r.name).join(", ")}
            </p>
            <p>
              Read metadata, issues, pull requests and checks. Comment
              permissions would require separate consent.
            </p>
            <p>
              Webhook categories · pull requests, checks, issue comments and
              installation changes.
            </p>
            <b>Synchronization disabled · No credentials required</b>
          </section>
          <section className="pane">
            <Head title="Command preview" />
            {[
              "/bounty",
              "/bounty-status",
              "/claim",
              "/unclaim",
              "/submit",
              "/bounty-help",
            ].map((k) => (
              <code key={k}>{k} · inactive</code>
            ))}
          </section>
        </div>
      </>
    );
  if (page === "reliability")
    return (
      <section className="pane">
        <Head title="Maintainer reliability" />
        <Tag value="Unrated" />
        <p>
          Insufficient evidence. Unrated carries no penalty. This simulation
          computes no reputation score.
        </p>
        <p>
          Proposed weights · minimum {reliability(0).minimum} resolved
          interactions. Decision volume alone cannot establish eligibility.
        </p>
        {maintainer.map(([k, weight], i) => (
          <div className="ticket" key={k}>
            <b>
              {k} · {weight}%
            </b>
            <span>
              {i === 4
                ? b.decisions.length + " local decisions"
                : "Insufficient evidence"}
            </span>
          </div>
        ))}
        <h2>Repository governance</h2>
        {b.repositories.map((r) => (
          <div key={r.id} className="grid min-w-0 gap-2 border-t py-3">
            <b>{r.name}</b>
            <span>
              Catalog · {r.issues[0]?.source.repo.trust ?? "Unknown"} ·{" "}
              {b.decisions.filter((d) => d.repository === r.id).length} recorded
              decisions · Reliability unrated
            </span>
          </div>
        ))}
        <p>
          Consent and review records do not change trust. Resolved dispute
          evidence unavailable. Endorsement issuance is restricted.
        </p>
      </section>
    );
  return (
    <>
      <label>
        Repository scope
        <select value={filter} onChange={(e) => select(e.target.value)}>
          <option value="">All managed repositories</option>
          {data.repositories.map((r) => (
            <option value={r.id} key={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <div className="split">
        <section className="pane">
          <Head title="Contribution volume" />
          <p>Unique claims with submissions · latest attempt per claim</p>
          {b.repositories.map((r) => {
            const n = projection(data, r.id).reviews.length;
            return (
              <Bar
                key={r.id}
                label={r.name}
                value={String(n)}
                ratio={n / (b.reviews.length || 1)}
              />
            );
          })}
        </section>
        <section className="pane">
          <Head title="Technical verification" />
          <Checks board={b} />
        </section>
        <section className="pane">
          <Head title="Review outcomes" />
          <p>
            {b.reviews.length} unique contributions ·{" "}
            {b.reviews.reduce((n, t) => n + t.p.attempts.length, 0)} attempts
          </p>
          <p>
            {b.accepted} accepted · {b.changes} changes requested ·{" "}
            {b.pending.length} pending
          </p>
          <p>
            {b.decisions.filter((d) => d.revision).length} recorded reviews ·{" "}
            {b.decisions.filter((d) => !d.revision).length} consent decisions
          </p>
          <p>
            {b.bounties.length} active bounties · {b.requests} pending consent
            requests
          </p>
        </section>
        <section className="pane">
          <Head title="Activity log" />
          <History board={b} />
        </section>
      </div>
    </>
  );
}
