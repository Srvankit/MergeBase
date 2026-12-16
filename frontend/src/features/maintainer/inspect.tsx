import { useState } from "react";
import { CheckCircle2, GitPullRequest } from "lucide-react";
import { Head, money } from "../hunter/common";
import { stamp } from "../hunter/analytics";
import { quote } from "../workflows/policy";
import { Specification } from "../workflows/common";
import { projection, eligible, type Task, type BoardData } from "./policy";
import {
  Empty,
  History,
  Tag,
  Ticket,
  link,
  remaining,
  type Props,
} from "./shared";
import type { DecisionKind } from "@/services/contracts/maintainer";
type Issue = BoardData["issues"][number];
function DecisionForm({ props, i, t }: { props: Props; i: Issue; t?: Task }) {
  const [summary, reason] = useState(""),
    [findings, note] = useState(""),
    [ok, check] = useState(false),
    [kind, choose] = useState<DecisionKind>(),
    [error, warn] = useState("");
  const req = i.proposal;
  if (props.data.readonly)
    return <p>Development-only decisions. Read-only preview.</p>;
  if (i.conflict || t?.p.conflict)
    return (
      <div className="notice">
        Independent reviewer required. Author or funding conflict.
      </div>
    );
  if (t && (t.a.review !== "Pending" || t.p.state !== "active"))
    return (
      <p>Review locked · {t.a.review}. Prior decisions remain on record.</p>
    );
  if (!t && (!req || !["Granted", "Pending"].includes(req.status)))
    return <p>Decision recorded. Further review is restricted.</p>;
  const active = props.board.bounties.some(
    (b) => b.source.issue.id === i.source.issue.id,
  );
  if (!t && active)
    return (
      <p>
        Revocation restricted · Active funding requires independent resolution.
        All obligations remain protected.
      </p>
    );
  const target = t?.a.id ?? req!.id;
  const options: [DecisionKind, string][] = t
    ? [
        ["Changes requested", "Request changes"],
        ["Rejected", "Reject contribution"],
      ]
    : req?.status === "Granted"
      ? [["Revoked", "Review revocation"]]
      : [
          ["Granted", "Approve consent"],
          ["Denied", "Deny consent"],
        ];
  if (t && eligible(i, t.p, t.a))
    options.unshift(["Accepted", "Accept contribution"]);
  return (
    <section className="pane verdict">
      <Head title={t ? "Review findings" : "Consent decision"} />
      {kind ? (
        <div className="stack" key={kind}>
          <h3>Confirm decision · {kind}</h3>
          <p>{summary}</p>
          <p>{findings}</p>
          <b>Specification v1 · {target}</b>
          <p>
            Existing claims, submissions and financial obligations stay
            protected. No winner, activation, payment or refund follows this
            decision.
          </p>
          {kind === "Revoked" && <p>New activation will be blocked.</p>}
          {kind === "Rejected" && (
            <p>
              This attempt will close. Appeals and future eligibility remain
              unresolved.
            </p>
          )}
          <div className="row">
            <button onClick={() => choose(undefined)}>Back to review</button>
            <button
              className="action"
              data-look="primary"
              onClick={() => {
                if (
                  props.decide({
                    kind,
                    target,
                    repository: i.repo,
                    version: 1,
                    summary,
                    findings,
                    compliant: ok,
                    confirmed: true,
                  })
                ) {
                  choose(undefined);
                  reason("");
                  note("");
                  check(false);
                }
              }}
            >
              Confirm decision
            </button>
          </div>
        </div>
      ) : (
        <>
          <label>
            Decision summary
            <textarea
              rows={2}
              maxLength={500}
              value={summary}
              onChange={(e) => reason(e.target.value)}
            />
          </label>
          {t && (
            <>
              <label>
                Criteria, testing and documentation findings
                <textarea
                  rows={3}
                  maxLength={800}
                  value={findings}
                  onChange={(e) => note(e.target.value)}
                />
              </label>
              {eligible(i, t.p, t.a) ? (
                <label>
                  <input
                    type="checkbox"
                    checked={ok}
                    onChange={(e) => check(e.target.checked)}
                  />{" "}
                  I reviewed v1 and all acceptance criteria are met
                </label>
              ) : (
                <p>
                  Acceptance requires successful checks and timely merge
                  evidence.
                </p>
              )}
            </>
          )}
          <small>
            Fictional notes only. Review feedback is shared with the Hunter.
            Provider evidence stays independent.
          </small>
          {error && <p role="alert">{error}</p>}
          <div className="row">
            {options.map(([k, label]) => (
              <button
                key={k}
                className="action"
                data-look={
                  k === "Accepted" || k === "Granted" ? "primary" : "secondary"
                }
                onClick={() => {
                  if (!summary.trim() || (t && !findings.trim()))
                    return warn("Complete the review notes.");
                  if (k === "Accepted" && !ok)
                    return warn("Confirm compliance with v1.");
                  warn("");
                  choose(k);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
function Pipeline({ t }: { t: Task }) {
  const a = t.a,
    c = a.checks;
  return (
    <section className="pane">
      <Head title="Technical verification">
        <Tag value={c.result} />
      </Head>
      <small>{a.verificationId} · Provider simulation</small>
      <div className="checks">
        {Object.entries({
          Repository: c.repository,
          Author: c.author,
          Issue: c.issue,
          Specification: c.spec,
          Claim: a.claim === t.p.claim,
          "On time":
            t.i.source.kind === "funded" &&
            a.at < Date.parse(t.i.source.deadline),
        }).map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <b>{v === null ? "Unknown" : v ? "Matched" : "Mismatch"}</b>
          </div>
        ))}
      </div>
      <h3>CI pipeline</h3>
      <div className="pipeline">
        {[
          "Required checks",
          "Build",
          "Unit tests",
          "Integration",
          "Lint",
          "Type check",
        ].map((k, n) => {
          const status = n
            ? (c.jobs?.[k as keyof NonNullable<typeof c.jobs>] ?? "Unavailable")
            : c.ci === "Unknown"
              ? "Pending"
              : c.ci;
          return (
            <div key={k}>
              <small>{k}</small>
              <Tag value={status} />
            </div>
          );
        })}
      </div>
      <small>
        {c.requiredJobs?.length
          ? "Required jobs · " + c.requiredJobs.join(", ")
          : "Aggregate provider result only."}{" "}
        Provider checks vary by repository. Skipped and unavailable jobs carry
        no credit.
      </small>
    </section>
  );
}
function Review({ t, props }: { t: Task; props: Props }) {
  const { a, i, p } = t;
  return (
    <>
      <section className="pane">
        <div className="between">
          <small>
            <GitPullRequest size={16} />
            {i.source.repo.fullName} · #{i.source.issue.number} · {p.author}
          </small>
          <Tag value={a.review} />
        </div>
        <h2>{i.source.title}</h2>
        <code>{a.reference}</code>
        <small>
          {a.id} · {a.revisionId} · v{a.version} ·{" "}
          {a.checks.evidence
            ? "Verified at " + stamp(a.checks.evidence.verifiedAt)
            : "Verification time unavailable"}{" "}
          ·{" "}
          {a.checks.evidence?.mergedAt !== undefined
            ? "Merged " + stamp(a.checks.evidence.mergedAt)
            : a.merged
              ? "Merge time unavailable"
              : "No merge evidence"}{" "}
          · Branch unavailable
        </small>
        <div className="notice">
          Submitted {stamp(a.at)} · Review by {stamp(t.due)} ·{" "}
          {a.review === "Pending"
            ? Math.floor((i.now - a.at) / 3600000) +
              "h elapsed · " +
              remaining(t)
            : "Reviewed"}{" "}
          · No automatic decision
        </div>
      </section>
      <Pipeline t={t} />
      <section className="pane">
        <Head
          title={
            p.attempts.length > 1 ? "Revision comparison" : "Submitted evidence"
          }
        />
        <div className="shelf">
          {p.attempts.map((x) => (
            <div className="entry" key={x.id}>
              <b>
                {x.id} · {x.review}
              </b>
              <small>{x.revisionId}</small>
              <p>{x.summary}</p>
              <p>Tests · {x.tests}</p>
              <p>Docs · {x.docs}</p>
              <Tag value={x.checks.result} />
              <p>{x.feedback}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="split">
        <section className="pane">
          <Head title="Specification compliance · v1" />
          {i.spec && <Specification s={i.spec} />}
        </section>
        <div className="stack">
          <DecisionForm props={props} i={i} t={t} />
          <section className="pane">
            <Head title="Decision history" />
            <History
              board={{
                ...props.board,
                decisions: props.board.decisions.filter((d) =>
                  p.attempts.some((x) => x.id === d.target),
                ),
              }}
            />
          </section>
        </div>
      </div>
    </>
  );
}
export function Inspect(props: Props) {
  const { page, id, board: b, data } = props;
  if (page === "history") {
    const d = b.decisions.find((d) => d.id === id);
    if (!d) return <Empty />;
    const t = b.reviews.find((t) =>
      t.p.attempts.some((a) => a.id === d.target),
    );
    return (
      <section className="pane">
        <Head title={d.kind} />
        <small>
          {d.id} · {d.actor} · {stamp(d.at)}
        </small>
        <b>
          {d.repository} · {d.issue} · {d.target} · v{d.version}
        </b>
        <code>{d.revision}</code>
        <p>{d.summary}</p>
        <p>{d.findings}</p>
        <a href={t ? link("reviews", t.a.id) : link("consent", d.target)}>
          Inspect record →
        </a>
      </section>
    );
  }
  if (page === "reviews") {
    const t = b.reviews.find((t) => t.a.id === id);
    return t ? <Review props={props} t={t} /> : <Empty />;
  }
  if (page === "repositories") {
    const r = b.repositories.find((r) => r.id === id);
    if (!r) return <Empty />;
    const m = projection(data, r.id),
      s = r.issues[0]!.source;
    return (
      <>
        <section className="pane">
          <Head title={r.name}>
            <Tag value={s.repo.trust} />
          </Head>
          <p>
            {r.id} · {s.language} · {m.bounties.length} active bounties ·{" "}
            {m.participants.length} tracked participants · {m.pending.length}{" "}
            awaiting review
          </p>
          <p>Public issue inventory · {s.description}</p>
        </section>
        <div className="split">
          <section className="pane">
            <Head title="Repository verification" />
            <b>
              <CheckCircle2 size={18} /> Simulated permission fixture ·{" "}
              {props.account.key}
            </b>
            <p>
              GitHub · {props.account.connection}. Repository review and consent
              assigned explicitly. No live ownership or installation verified.
            </p>
            <p>
              Trust progression requires independent permission evidence, bounty
              enablement and partner assessment.
            </p>
            <a href={link("integrations")}>Integration preview →</a>
            <a href={link("trust")}>Review trust requirements →</a>
          </section>
          <section className="pane">
            <Head title="Review activity" />
            <History board={m} />
            {m.reviews.map((t) => (
              <Ticket key={t.a.id} task={t} />
            ))}
          </section>
        </div>
        <section className="pane">
          <Head title="Issues and bounties" />
          {m.issues.map((i) => (
            <a
              className="ticket"
              key={i.source.id}
              href={link(
                i.source.kind === "funded" ? "bounties" : "issues",
                i.source.id,
              )}
            >
              #{i.source.issue.number} · {i.source.title} · {i.source.kind} ·{" "}
              {i.approval}
            </a>
          ))}
        </section>
      </>
    );
  }
  const i = b.issues.find((i) =>
    page === "consent" ? i.proposal?.id === id : i.source.id === id,
  );
  if (!i || (page === "bounties" && i.source.kind !== "funded"))
    return <Empty />;
  const s = i.source,
    p = i.proposal,
    d = p?.draft;
  return (
    <>
      <section className="pane">
        <Head title={d?.title ?? s.title}>
          <Tag value={i.approval} />
        </Head>
        <a href={link("repositories", i.repo)}>
          {s.repo.fullName} #{s.issue.number}
        </a>
        <small>
          {s.issue.id} · {s.issue.state} · {s.labels.join(", ")} ·{" "}
          {stamp(Date.parse(s.updated))}
        </small>
        {p && d && (
          <a href={link("consent", p.id)}>
            {p.by} · {stamp(p.at)} · v1 · {d.mode} ·{" "}
            {money(quote(d.reward)!.reward)} · {d.duration} days from activation
            →
          </a>
        )}
        {b.bounties
          .filter((x) => x.source.issue.id === s.issue.id)
          .map((x) => (
            <a key={x.source.id} href={link("bounties", x.source.id)}>
              Active bounty · {x.source.id} →
            </a>
          ))}
      </section>
      {s.kind === "funded" && (
        <section className="pane">
          <Head title="Competition capacity" />
          <b>
            {s.bounty.mode} · {s.participants} active ·{" "}
            {s.capacity === null
              ? "Uncapped"
              : s.capacity +
                " slots · " +
                (s.capacity - s.participants) +
                " unoccupied"}{" "}
            · {i.queue} queued
          </b>
          <p>FIFO offers up to 24h · No winner assigned</p>
          <p>
            {money(s.bounty.reward.minorUnits)} · Funding {s.funding} ·{" "}
            {s.bounty.state} · Due {stamp(Date.parse(s.deadline))}
          </p>
          {i.participants.map((p) => (
            <small key={p.claim}>
              {p.author} · {p.state} · {p.claim}
            </small>
          ))}
          {b.reviews
            .filter((t) => t.i.source.id === s.id)
            .map((t) => (
              <Ticket key={t.a.id} task={t} />
            ))}
        </section>
      )}
      <div className="split">
        <section className="pane">
          <Head
            title={d || i.spec ? "Specification v1" : "Issue description"}
          />
          {d || i.spec ? (
            <Specification s={d ?? i.spec!} />
          ) : (
            <p>{s.description}</p>
          )}
        </section>
        <div className="stack">
          {page === "consent" && <DecisionForm props={props} i={i} />}
          <section className="pane">
            <Head title="Decision history" />
            <History
              board={{
                ...b,
                decisions: b.decisions.filter((d) => d.issue === s.issue.id),
              }}
            />
          </section>
        </div>
      </div>
    </>
  );
}
