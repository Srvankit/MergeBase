import { policy } from "../workflows/policy";
import { useState } from "react";
import { GitPullRequest, Clock3 } from "lucide-react";
import { AlertDialog } from "@/components/ui/interactive";
import { detailPath } from "@/services/contracts/workflows";
import { modes } from "@/services/contracts/marketplace";
import type { Work, Checks, Input } from "@/services/contracts/hunter";
import { base, type Props, Head, Empty, reward } from "./common";
import { latest, status, canSubmit, stamp } from "./analytics";
import { fixtureReference } from "./verification";

const url = (w: Work) => base + "/submissions/new?claim=" + w.claim;
function Actions({
  w,
  run,
  service,
  detail,
}: { w: Work; detail?: boolean } & Pick<Props, "run" | "service">) {
  const a = latest(w),
    action = w.eligibility.action;
  const [ack, set] = useState(false);
  return (
    <div className="row">
      {!w.archive && <a href={detailPath(w.opportunity)}>View bounty ↗</a>}
      {a && !detail && (
        <a href={base + "/submissions/" + a.id}>
          {a.feedback ? "View feedback" : "Track submission"}
        </a>
      )}
      {w.payment && <a href={base + "/settlements"}>Settlement</a>}
      {canSubmit(w) && (
        <a className="action" data-look="primary" href={url(w)}>
          {a ? "Submit revision" : "Submit contribution"}
        </a>
      )}
      {w.state === "offered" && action === "accept" && (
        <>
          <label>
            <input
              type="checkbox"
              checked={ack}
              onChange={(e) => set(e.target.checked)}
            />{" "}
            I accept specification v1 and competition rules
          </label>
          <button
            disabled={!ack}
            onClick={() =>
              run(() => service.manage(w.claim, "accept", 1), "Offer accepted")
            }
          >
            Accept offer
          </button>
        </>
      )}
      {((w.state === "active" && action === "withdraw") ||
        (["offered", "waiting"].includes(w.state) &&
          (action === "leave" || action === "accept"))) && (
        <AlertDialog
          trigger={
            <button>
              {w.state === "active" ? "Withdraw claim" : "Leave queue"}
            </button>
          }
          title="Release this place?"
          onConfirm={() =>
            run(
              () =>
                service.manage(
                  w.claim,
                  w.state === "active" ? "withdraw" : "leave",
                  0,
                ),
              "Place released",
            )
          }
        >
          This releases your place in the simulation. Existing submissions
          remain in history.
        </AlertDialog>
      )}
    </div>
  );
}
function when(date: number, now: number) {
  const n = Math.ceil((date - now) / 3600000);
  return (
    stamp(date) +
    " · " +
    (n <= 0
      ? "elapsed"
      : n >= 48
        ? Math.floor(n / 24) + "d left"
        : n + "h left")
  );
}
export function Records(props: Props & { page: string }) {
  const [q, search] = useState(""),
    [filter, set] = useState(""),
    [sort, order] = useState("Newest");
  const { page, data } = props;
  const records = data.work.filter(
    (w) =>
      page === "history" ||
      (page === "submissions" && w.attempts.length) ||
      (page === "contributions" &&
        (["active", "waiting", "offered"].includes(w.state) ||
          (w.payment && w.payment.state !== "settled"))) ||
      (page === "claims" && !!w.claimed && !w.archive) ||
      (page === "queues" && (!w.claimed || !!w.offered)),
  );
  const tags = (w: Work) => [
    status(w),
    w.state,
    w.payment?.state ?? "",
    w.payment && w.payment.state !== "settled" ? "Unsettled" : "",
  ];
  const time = (w: Work) => latest(w)?.at ?? w.ended ?? w.entered;
  const items = records
    .filter(
      (w) =>
        (!filter || tags(w).includes(filter)) &&
        [w.opportunity.title, w.opportunity.repo.fullName, w.claim]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Deadline"
        ? Date.parse(a.opportunity.deadline) -
          Date.parse(b.opportunity.deadline)
        : sort === "Reward"
          ? b.opportunity.bounty.reward.minorUnits -
            a.opportunity.bounty.reward.minorUnits
          : time(b) - time(a),
    );
  return (
    <>
      <div className="row">
        <input
          type="search"
          aria-label="Search records"
          placeholder="Search work or repository"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Filter status"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {[...new Set(["", ...records.flatMap(tags)])].map((k) => (
            <option key={k} value={k}>
              {k || "All statuses"}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort records"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Newest", "Deadline", "Reward"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <small>{items.length} records</small>
      </div>
      {!items.length && <Empty>No matching work in this account.</Empty>}
      {items.map((w) => {
        const o = w.opportunity,
          a = latest(w);
        return (
          <section className="pane" key={w.claim + w.state}>
            <div className="between">
              <small>
                <GitPullRequest size={16} /> {o.repo.fullName} #{o.issue.number}{" "}
                · {w.claim} · {stamp(time(w))}
              </small>
              <span className="badge">{status(w)}</span>
            </div>
            <Head title={o.title}>
              <strong>{reward(w)} reward</strong>
            </Head>
            <p>
              {modes[o.bounty.mode]} · {w.state}{" "}
              {w.version ? "· v" + w.version : ""}{" "}
              {a && " · " + a.id + " · " + a.state}{" "}
              {w.payment && " · Settlement " + w.payment.state}
            </p>
            {w.claimed && <small>Claimed {stamp(w.claimed)}</small>}
            {(!w.claimed || w.offered) && (
              <p>
                Joined {stamp(w.entered)}{" "}
                {w.position > 0 && " · FIFO position " + w.position}{" "}
                {w.offered &&
                  " · Offered " +
                    stamp(w.offered) +
                    (w.claimed ? "" : " · Expires " + when(w.until, w.now))}
              </p>
            )}
            {["active", "waiting", "offered"].includes(w.state) && (
              <>
                <p>
                  <Clock3 size={15} /> Deadline{" "}
                  {when(Date.parse(o.deadline), w.now)}{" "}
                  {w.state === "active" &&
                    !a &&
                    " · Inactivity check " +
                      when(w.until, w.now) +
                      " · Warning threshold " +
                      stamp(w.until - policy.idleWarningHours * 3600000) +
                      " (demo only)"}
                </p>
                <small>{w.eligibility.reason}</small>
              </>
            )}
            <Actions {...props} w={w} />
          </section>
        );
      })}
    </>
  );
}
function Results({ checks }: { checks: Checks }) {
  const show = (v: boolean | null) =>
    v === null ? "Unknown" : v ? "Match" : "Mismatch";
  return (
    <div className="entry">
      <h3>Simulated verification · {checks.result}</h3>
      <p>
        URL syntax valid · Repository {show(checks.repository)} · Author{" "}
        {show(checks.author)} · Issue {show(checks.issue)} · Specification{" "}
        {show(checks.spec)} · CI {checks.ci}
      </p>
      <small>
        Fictional checks only. No GitHub request, acceptance or payout
        authorization.
      </small>
    </div>
  );
}
export function Submission(props: Props) {
  const options = props.data.work.filter(canSubmit);
  const [claim, select] = useState(
    () =>
      new URLSearchParams(location.search).get("claim") ??
      options[0]?.claim ??
      "",
  );
  const w = options.find((x) => x.claim === claim);
  if (!options.length) return <Empty>No eligible active claim.</Empty>;
  return (
    <>
      <label>
        Eligible claim{" "}
        <select value={claim} onChange={(e) => select(e.target.value)}>
          {!w && <option value={claim}>Unavailable</option>}
          {options.map((x) => (
            <option key={x.claim} value={x.claim}>
              {x.claim} · {x.opportunity.title}
            </option>
          ))}
        </select>
      </label>
      {w ? (
        <Editor key={claim} w={w} {...props} />
      ) : (
        <Empty>Choose an eligible claim.</Empty>
      )}
    </>
  );
}
function Editor({ w, service }: { w: Work } & Props) {
  const a = latest(w),
    o = w.opportunity;
  const [input, update] = useState<Input>({
    claim: w.claim,
    previous: a?.id ?? null,
    version: 0,
    reference: a?.reference ?? "",
    summary: "",
    tests: "",
    docs: "",
  });
  const [checks, set] = useState<Checks>(),
    [error, report] = useState("");
  const same = a && input.reference.toLowerCase() === a.pullId;
  const command = same ? { ...input, updatedFrom: a.revisionId } : input;
  function submit() {
    try {
      report("");
      if (!checks) {
        set(service.preview(command));
        return;
      }
      const id = service.submit(command);
      location.replace(base + "/submissions/" + id);
    } catch (e) {
      report((e as Error).message);
    }
  }
  return (
    <div className="bento">
      <section className="pane" key={String(!!checks)}>
        <span className="micro">
          {checks ? "02 / Confirm" : "01 / Prepare"} ·{" "}
          {a ? "Revision" : "Submission"}
        </span>
        <h2>{o.title}</h2>
        {a && (
          <div className="entry">
            <b>Previous · {a.id}</b>
            <p>
              {a.reference} · {a.summary}
            </p>
            <p>{a.feedback}</p>
          </div>
        )}
        {!checks ? (
          <>
            <label>
              Pull request URL
              <input
                type="url"
                value={input.reference}
                onChange={(e) =>
                  update({ ...input, reference: e.target.value })
                }
                placeholder={fixtureReference(o, w.claim, a ? 702 : 701)}
              />
            </label>
            <div className="row">
              <button
                onClick={() =>
                  update({
                    ...input,
                    reference:
                      a?.reference ?? fixtureReference(o, w.claim, 701),
                  })
                }
              >
                Use fictional reference
              </button>
              {!a && process.env.NODE_ENV === "development" && (
                <button
                  onClick={() =>
                    update({
                      ...input,
                      reference: fixtureReference(o, w.claim, 705),
                    })
                  }
                >
                  Use merged example
                </button>
              )}
              <small>
                {same
                  ? "Confirming creates a new simulated commit on this PR."
                  : "Use fictional data only. No credentials."}
              </small>
            </div>
            {(["summary", "tests", "docs"] as const).map((k, i) => (
              <label key={k}>
                {
                  [
                    "Contribution summary",
                    "Testing notes",
                    "Documentation notes",
                  ][i]
                }
                <textarea
                  rows={2}
                  maxLength={600}
                  value={input[k]}
                  onChange={(e) => update({ ...input, [k]: e.target.value })}
                />
              </label>
            ))}
            <label>
              <input
                type="checkbox"
                checked={input.version === 1}
                onChange={(e) =>
                  update({ ...input, version: Number(e.target.checked) })
                }
              />{" "}
              I acknowledge specification v{w.version}
            </label>
          </>
        ) : (
          <>
            <Results checks={checks} />
            <p>{input.reference}</p>
            <p>{input.summary}</p>
            <p>Tests · {input.tests}</p>
            <p>Docs · {input.docs}</p>
            <button onClick={() => set(undefined)}>Edit notes</button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="action" data-look="primary" onClick={submit}>
          {!checks
            ? "Preview verification"
            : a
              ? "Confirm revision"
              : "Confirm submission"}
        </button>
      </section>
      <section className="pane">
        <Head title="Accepted specification" />
        <small>
          {o.repo.fullName} #{o.issue.number} · v{w.version}
        </small>
        <p>{w.spec.problem}</p>
        <h3>Acceptance criteria</h3>
        {w.spec.criteria.map((x, i) => (
          <p key={i}>
            {i + 1}. {x}
          </p>
        ))}
        <p>{w.spec.tests}</p>
        <p>{w.spec.docs}</p>
        <a href={detailPath(o)}>Full specification ↗</a>
      </section>
    </div>
  );
}
export function Detail(props: Props & { id: string }) {
  const w = props.data.work.find((w) =>
    w.attempts.some((a) => a.id === props.id),
  );
  if (!w) return <Empty>Submission unavailable for this account.</Empty>;
  const o = w.opportunity;
  return (
    <>
      <section className="pane">
        <Head title={o.title} />
        <small>
          {o.repo.fullName} #{o.issue.number} · Claim {w.claim} · Specification
          v{w.version}
        </small>
        <p>{w.spec.criteria.join(" ")}</p>
        <p>
          Funding {o.funding} · Settlement {w.payment?.state ?? "none"} ·{" "}
          {reward(w)} advertised reward
        </p>
        <Actions {...props} w={w} detail />
      </section>
      {w.attempts.toReversed().map((a) => (
        <section key={a.id} className="pane">
          <div className="between">
            <span className="badge">
              <GitPullRequest size={14} />{" "}
              {a.id === props.id ? "Selected submission" : "Revision history"}
            </span>
            <small>
              {a.merged ? "Merged" : "Not merged"} · {a.review}
            </small>
          </div>
          <Head title={a.id + " · " + a.state} />
          <small>
            {a.previous ? "Revision of " + a.previous : "Submitted"} ·{" "}
            {stamp(a.at)}
          </small>
          <p>
            {a.reference} · {a.merged ? "Merged" : "Not merged"}
            <br />
            <small>
              Commit {a.revisionId.split("@").at(-1)} · Verification{" "}
              {a.verificationId}
            </small>
          </p>
          <p>{a.summary}</p>
          <p>Testing · {a.tests}</p>
          <p>Documentation · {a.docs}</p>
          <div className="review-pair">
            <Results checks={a.checks} />
            <div className="entry">
              <h3>Review · {a.review}</h3>
              <small>
                {a.review === "Pending"
                  ? "Awaiting maintainer"
                  : "Demo maintainer · " +
                    (a.decision?.reviewer ?? o.maintainer) +
                    " · " +
                    stamp(a.decision?.at ?? a.at)}
              </small>
              <p>{a.feedback}</p>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
