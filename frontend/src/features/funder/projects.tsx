import { useState } from "react";
import { AlertDialog } from "@/components/ui/interactive";
import { modes } from "@/services/contracts/marketplace";
import { detailPath } from "@/services/contracts/workflows";
import {
  categories,
  type Category,
  type Project,
} from "@/services/contracts/funder";
import {
  base,
  Head,
  money,
  LinkTitle,
  Empty,
  type Props,
  transaction,
} from "./common";
import { cost, cancelable } from "./finance";
import { stamp } from "../hunter/analytics";
const life = (p: Project) =>
  p.closed ?? p.live?.opportunity.bounty.state ?? "Inactive";
function Participants({ p }: { p: Project }) {
  const o = p.live?.opportunity;
  return (
    <div className="stack">
      {o && (
        <>
          <div className="between">
            <b>{modes[o.bounty.mode]}</b>
            <small>
              {o.participants} active ·{" "}
              {o.capacity === null
                ? "Uncapped"
                : o.capacity +
                  " slots · " +
                  (o.capacity - o.participants) +
                  " unoccupied"}{" "}
              · {p.live!.queue} queued
            </small>
          </div>
          {o.capacity !== null && (
            <div className="slots" aria-hidden>
              {Array.from({ length: o.capacity }, (_, i) => (
                <span key={i} data-used={i < o.participants} />
              ))}
            </div>
          )}
          <small>
            Due {stamp(Date.parse(o.deadline))} · {o.availability} ·{" "}
            {o.capacity === null
              ? "No winner selected"
              : "FIFO offers up to 24h. Queue places do not occupy slots."}
          </small>
        </>
      )}
      {p.people.map((x, i) => (
        <div className="entry" key={i}>
          <b>
            {x.label} · {x.state}
          </b>
          <small>
            {stamp(x.entered)} ·{" "}
            {x.version ? "Specification v" + x.version : "Awaiting claim"} ·
            Unrated
          </small>
          {x.attempts.map((a, j) => (
            <p key={j}>
              {a.revision ? "Revision" : "Submission"} {j + 1} · {stamp(a.at)} ·{" "}
              {a.state} · Checks {a.verification} · Review {a.review} ·{" "}
              {a.merged ? "Merged" : "Not merged"}
            </p>
          ))}
        </div>
      ))}
      {!p.people.length && (
        <small>
          No individual activity to display. Baseline capacity uses aggregate
          counts.
        </small>
      )}
    </div>
  );
}
function Consent({ p }: { p: Project }) {
  return (
    <div className="entry">
      <div className="row">
        <b>Maintainer consent</b>
        {p.prior && <small>{p.prior} →</small>}
        <span className="badge">{p.consent}</span>
      </div>
      <small>
        Snapshot {p.at === null ? "Date unavailable" : stamp(p.at)} ·{" "}
        {p.consent === "Granted"
          ? "Funding checked independently."
          : p.consent === "Revoked"
            ? "Stop activation. Existing obligations require review."
            : p.consent === "Denied"
              ? "Activation blocked."
              : "Await independent maintainer decision."}
      </small>
    </div>
  );
}
export function Projects({ data, page }: Props & { page: string }) {
  const [q, set] = useState(""),
    [filter, status] = useState(""),
    [sort, order] = useState("Newest");
  const records = data.projects.filter(
    (p) => page === "consent" || p.state === "confirmed",
  );
  const tags = (p: Project) => [
    p.consent,
    p.state,
    life(p),
    p.settlement?.state ?? "",
  ];
  const rows = records
    .filter(
      (p) =>
        (!filter || tags(p).includes(filter)) &&
        [p.spec.title, p.source.repo.fullName, p.source.issue.number]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Reward"
        ? b.reward.minorUnits - a.reward.minorUnits
        : sort === "Deadline"
          ? (a.live ? Date.parse(a.live.opportunity.deadline) : Infinity) -
            (b.live ? Date.parse(b.live.opportunity.deadline) : Infinity)
          : (b.at ?? -Infinity) - (a.at ?? -Infinity),
    );
  return (
    <>
      <div className="row">
        <input
          aria-label="Search bounties"
          placeholder="Title, issue or repository"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label="Filter projects"
          value={filter}
          onChange={(e) => status(e.target.value)}
        >
          {[...new Set(["", ...records.flatMap(tags)])].map((k) => (
            <option key={k} value={k}>
              {k || "All states"}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort projects"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Newest", "Reward", "Deadline"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <small>{rows.length} records</small>
      </div>
      {!rows.length && <Empty>No matching records.</Empty>}
      {rows.map((p) => (
        <section key={p.id} className="pane">
          <div className="between">
            <LinkTitle p={p} />
            <span className="badge">{life(p)}</span>
          </div>
          <div className="between">
            <p>
              Funding {p.state} · Consent {p.consent} · Settlement{" "}
              {p.settlement?.state ?? "none"}
            </p>
            <b>{money(cost(p).reward)} reward</b>
          </div>
          {page === "consent" ? <Consent p={p} /> : <Participants p={p} />}
        </section>
      ))}
    </>
  );
}
export function Detail({ data, id }: Props & { id: string }) {
  const p = data.projects.find((x) => x.id === id);
  if (!p) return <Empty>Bounty unavailable for this account.</Empty>;
  const c = cost(p);
  return (
    <>
      <div className="bento">
        <section className="pane">
          <small>
            {p.source.repo.fullName} #{p.source.issue.number} · {p.id}
          </small>
          <Head title={p.spec.title} />
          <span className="badge">{life(p)} · Specification v1</span>
          <p>{p.spec.problem}</p>
          <h3>Acceptance criteria</h3>
          {p.spec.criteria.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
          <details>
            <summary>Structured specification</summary>
            {Object.entries(p.spec)
              .filter(
                ([k]) =>
                  ![
                    "id",
                    "reward",
                    "issue",
                    "title",
                    "criteria",
                    "problem",
                  ].includes(k),
              )
              .map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b> · {Array.isArray(v) ? v.join(" · ") : v}
                </p>
              ))}
          </details>
          {p.live && (
            <a href={detailPath(p.live.opportunity)}>Public bounty ↗</a>
          )}
          {p.source.kind === "requested" && (
            <a href={detailPath(p.source)}>Original community request ↗</a>
          )}
          <Participants p={p} />
        </section>
        <section className="pane">
          <Head title="Private funding" />
          <small>
            {p.at === null ? "Date unavailable" : stamp(p.at)} · {p.state}
          </small>
          <strong className="figure">{money(c.total)}</strong>
          <p>
            Reward {money(c.reward)} + fee {money(c.fee)}
          </p>
          {p.receipt && (
            <a href={transaction("fund-" + p.receipt)}>
              Demo receipt · {p.receipt}
            </a>
          )}
          <Consent p={p} />
          <div className="entry">
            <p>Settlement · {p.settlement?.state ?? "None"}</p>
            <p>Refund · {p.refund?.state ?? "None"}</p>
            {p.settlement && (
              <a href={transaction("settle-" + p.settlement.id)}>
                Inspect payout →
              </a>
            )}
            {p.refund && (
              <a href={transaction("refund-" + p.refund.id)}>
                Inspect refund →
              </a>
            )}
          </div>
          {cancelable(p) && (
            <a href={base + "/cancellation?project=" + p.id}>
              Preview cancellation →
            </a>
          )}
          {p.receipt && (
            <a href={base + "/disputes?project=" + p.id}>Preview dispute →</a>
          )}
        </section>
      </div>
    </>
  );
}
export function Drafts({ data, run, service }: Props) {
  const [q, set] = useState("");
  const drafts = data.drafts.filter((d) =>
    (d.draft.title + " " + d.draft.issue)
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <>
      <input
        type="search"
        placeholder="Find a draft"
        aria-label="Find a draft"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {!drafts.length && <Empty>No matching drafts.</Empty>}
      {drafts.map(({ draft: d, errors, saved, step }) => (
        <section className="pane" key={d.id}>
          <Head title={d.title || "Untitled bounty"} />
          <small>
            Draft · Step {step} · {stamp(Date.parse(saved))} ·{" "}
            {d.issue || "Choose issue"}
          </small>
          {data.projects
            .filter(
              (p) =>
                p.id.startsWith("proposal-") &&
                "id" in p.spec &&
                p.spec.id === d.id,
            )
            .map((p) => (
              <p key={p.id}>Consent · {p.consent} · Submitted v1</p>
            ))}
          <p>{errors[0] ?? "Ready for review"}</p>
          <div className="row">
            <a href={"/bounties/create?draft=" + d.id}>Resume draft →</a>
            <AlertDialog
              trigger={<button>Delete draft</button>}
              title="Delete this draft?"
              onConfirm={() => run(() => service.remove(d.id), "Draft deleted")}
            >
              This removes the selected local draft permanently.
            </AlertDialog>
          </div>
        </section>
      ))}
    </>
  );
}
export function Requests({ data }: Props) {
  return (
    <section className="pane">
      <Head title="Requested opportunities" />
      <p>
        Unfunded requests · Creating a proposal does not confirm funding or
        consent.
      </p>
      {data.requests.map(({ source, issue, consent, blocked }) => (
        <article key={source.id} className="entry">
          <small>
            {source.repo.fullName} #{source.issue.number} · Consent {consent}
          </small>
          <b>{source.title}</b>
          <div className="row">
            <a href={detailPath(source)}>Inspect request ↗</a>
            {blocked ? (
              <small>{blocked}</small>
            ) : (
              <a href={"/bounties/create?issue=" + issue}>Prepare proposal →</a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
export function Preview({
  cancel,
  data,
  run,
  service,
}: Props & { cancel: boolean }) {
  const choices = data.projects.filter((p) =>
    cancel ? cancelable(p) : p.receipt,
  );
  const [id, set] = useState(
    () => new URLSearchParams(location.search).get("project") ?? choices[0]?.id,
  );
  const [reason, edit] = useState(""),
    [review, next] = useState(false),
    [error, warn] = useState("");
  const [category, choose] = useState<Category>(
    cancel ? "Cancellation" : "Funding",
  );
  const p = choices.find((p) => p.id === id);
  if (!p) return <Empty>No eligible record for this preview.</Empty>;
  const saved = data.previews.some(
    (x) => x.project === id && x.category === category,
  );
  return (
    <div className="bento">
      <section className="pane" key={String(review) + String(saved)}>
        <Head
          title={
            cancel
              ? "Cancellation request preview"
              : "Dispute initiation preview"
          }
        />
        <p>
          Non-binding simulation. No approval, cancellation, dispute filing,
          payout reversal or refund occurs.
        </p>
        <label>
          Related record
          <select
            disabled={review}
            value={id}
            onChange={(e) => {
              set(e.target.value);
              choose(cancel ? "Cancellation" : "Funding");
              edit("");
            }}
          >
            {choices.map((x) => (
              <option key={x.id} value={x.id}>
                {x.spec.title} · {x.receipt}
              </option>
            ))}
          </select>
        </label>
        {!cancel && (
          <label>
            Category
            <select
              disabled={review}
              value={category}
              onChange={(e) => choose(e.target.value as Category)}
            >
              {categories
                .slice(1)
                .filter((k) => k !== "Settlement" || p.settlement)
                .map((k) => (
                  <option key={k}>{k}</option>
                ))}
            </select>
          </label>
        )}
        {saved ? (
          <span role="status" className="badge">
            Preview saved · no action taken
          </span>
        ) : review ? (
          <>
            <h3>Review consequences</h3>
            <p>{reason}</p>
            <p>
              Timely submissions, accepted work and financial obligations remain
              protected. Independent review would be required.
            </p>
            <button onClick={() => next(false)}>Edit reason</button>
            <button
              className="action"
              data-look="primary"
              onClick={() =>
                run(
                  () => service.preview(p.id, category, reason),
                  "Local preview only",
                )
              }
            >
              Confirm preview
            </button>
          </>
        ) : (
          <>
            <label>
              Reason
              <textarea
                rows={4}
                maxLength={500}
                value={reason}
                onChange={(e) => edit(e.target.value)}
              />
            </label>
            <small>
              Use fictional text. No credentials or documents. Only record ID
              and category are saved.
            </small>
            {error && <p role="alert">{error}</p>}
            <button
              className="action"
              data-look="primary"
              onClick={() =>
                reason.trim() ? next(true) : warn("Enter a reason.")
              }
            >
              Review preview
            </button>
          </>
        )}
      </section>
      <section className="pane">
        <LinkTitle p={p} />
        <p>
          {life(p)} · {p.state} · {p.receipt}
        </p>
        <Participants p={p} />
        <p>
          Review would require the original specification, participation
          timestamps and related references. No evidence is uploaded.
        </p>
      </section>
    </div>
  );
}
