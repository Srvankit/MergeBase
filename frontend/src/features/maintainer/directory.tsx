import { useState } from "react";
import { GitBranch } from "lucide-react";
import { Head, money } from "../hunter/common";
import { stamp } from "../hunter/analytics";
import { projection } from "./policy";
import { link, Tag, Ticket, remaining, type Props } from "./shared";
import { quote } from "../workflows/policy";
type Row = {
  name: string;
  info: string;
  state: string;
  href: string;
  repo: string;
  at: number;
  overdue?: boolean;
  verification?: string;
  body?: React.ReactNode;
};
export function Directory({ data, board: b, page }: Props) {
  const [q, search] = useState(""),
    [status, set] = useState(""),
    [repo, pick] = useState(""),
    [order, sort] = useState("Newest"),
    [when, time] = useState("");
  const review = ["reviews", "pull-requests"].includes(page);
  function rows(): Row[] {
    if (review)
      return b.reviews.map((t) => ({
        name: t.i.source.title,
        info: [
          t.a.id,
          t.a.reference,
          t.a.checks.result,
          t.p.author,
          t.i.source.repo.fullName,
        ].join(" "),
        state:
          t.a.review === "Pending" && !b.pending.includes(t)
            ? "Restricted"
            : t.a.review,
        verification: t.a.checks.result,
        repo: t.i.repo,
        at: t.due,
        overdue: b.pending.includes(t) && t.due < t.i.now,
        href: link("reviews", t.a.id),
        body: (
          <div className="pane">
            <Ticket task={t} />
            <div className="between">
              <small>
                {t.p.author} · {t.a.merged ? "Merged" : "Unmerged"} ·{" "}
                {t.p.attempts.length} attempts
              </small>
              <b>
                {t.a.review === "Pending" && !b.pending.includes(t)
                  ? "Restricted"
                  : t.a.review}
              </b>
            </div>
            <small>
              {t.a.reference} ·{" "}
              {t.a.review === "Pending" ? remaining(t) : "Reviewed"}
            </small>
          </div>
        ),
      }));
    if (page === "contributors")
      return b.participants.map(({ p, i }) => ({
        name: p.author,
        state: p.state,
        repo: i.repo,
        at: p.entered,
        info:
          i.source.repo.fullName +
          " · " +
          p.claim +
          " · " +
          p.attempts.length +
          " attempts · Unrated · " +
          (p.attempts.at(-1)?.review ?? "No review"),
        href: p.attempts.length
          ? link("reviews", p.attempts.at(-1)!.id)
          : link("bounties", i.source.id),
      }));
    if (page === "history")
      return b.decisions.map((d) => ({
        name: d.kind + " · " + d.target,
        repo: d.repository,
        state: d.kind,
        at: d.at,
        href: link("history", d.id),
        info: [d.id, d.actor, d.listing, "v" + d.version, d.summary].join(
          " · ",
        ),
      }));
    if (page === "repositories" || page === "trust")
      return b.repositories.map((r) => {
        const m = projection(data, r.id),
          s = r.issues[0]!.source;
        return {
          name: r.name,
          state: s.repo.trust,
          at: Math.max(...r.issues.map((x) => Date.parse(x.source.updated))),
          repo: r.id,
          href: link("repositories", r.id),
          info:
            r.id +
            " · " +
            s.language +
            " · Permission fixture · " +
            m.issues.length +
            " listings · " +
            m.bounties.length +
            " active · " +
            m.requests +
            " requests · " +
            m.pending.length +
            " in review",
        };
      });
    return (
      page === "bounties"
        ? b.bounties
        : page === "consent"
          ? b.proposals
          : b.issues
    ).map((i) => {
      const s = i.source,
        p = i.proposal;
      return {
        name: s.title,
        repo: i.repo,
        at: p?.at ?? Date.parse(s.updated),
        state:
          page === "consent"
            ? i.approval
            : page === "issues"
              ? s.issue.state
              : s.kind === "funded"
                ? s.bounty.mode
                : s.kind,
        href: link(page, page === "consent" ? p!.id : s.id),
        info:
          s.repo.fullName +
          " #" +
          s.issue.number +
          " · " +
          (page === "consent" && p
            ? [
                p.by,
                "v1",
                p.draft.mode,
                money(quote(p.draft.reward)!.reward),
              ].join(" · ")
            : [
                s.kind,
                s.labels.join(", "),
                i.approval,
                i.participants.length + " tracked",
                s.kind === "funded" ? s.bounty.state : "",
              ].join(" · ")),
      };
    });
  }
  const list = rows(),
    found = list
      .filter(
        (x) =>
          (!repo || x.repo === repo) &&
          (!status ||
            x.state === status ||
            "CI · " + x.verification === status) &&
          (!when ||
            (when === "Overdue"
              ? x.overdue
              : x.state === "Pending" && !x.overdue)) &&
          (x.name + " " + x.info + " " + x.state)
            .toLowerCase()
            .includes(q.toLowerCase()),
      )
      .sort((a, b) =>
        order === "Name"
          ? a.name.localeCompare(b.name)
          : order === "Newest"
            ? b.at - a.at
            : a.at - b.at,
      );
  return (
    <>
      {page === "trust" && (
        <section className="pane">
          <Head title="Trust requirements" />
          <p>
            Current labels follow the catalog. Future progression requires
            separate evidence for T0 public discovery, T1 maintainer
            verification, T2 bounty enablement and T3 trusted partner review. No
            self-promotion.
          </p>
        </section>
      )}
      <div className="row">
        <input
          aria-label="Search records"
          type="search"
          placeholder="Search records"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Repository"
          value={repo}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">All repositories</option>
          {b.repositories.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Status"
          value={status}
          onChange={(e) => set(e.target.value)}
        >
          <option value="">All states</option>
          {[
            ...new Set([
              ...list.map((r) => r.state),
              ...(review
                ? [
                    "CI · Successful",
                    "CI · Failed",
                    "CI · Pending",
                    "CI · Additional review",
                  ]
                : []),
            ]),
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        {review && (
          <select
            aria-label="Deadlines"
            value={when}
            onChange={(e) => time(e.target.value)}
          >
            <option value="">All deadlines</option>
            <option>Upcoming</option>
            <option>Overdue</option>
          </select>
        )}
        <select
          aria-label="Sort"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="Newest">
            {review ? "Latest deadline" : "Newest"}
          </option>
          <option value="Oldest">
            {review ? "Earliest deadline" : "Oldest"}
          </option>
          <option>Name</option>
        </select>
      </div>
      <small>
        {found.length} results ·{" "}
        {review
          ? "Latest attempt per claim · 72h review window"
          : "Authorized repository scope"}
      </small>
      <div className="shelf">
        {found.map((x) => (
          <div key={x.href + x.info}>
            {x.body ?? (
              <a href={x.href} className="pane record">
                <div className="between">
                  <small>
                    <GitBranch size={15} />
                    {stamp(x.at)}
                  </small>
                  <Tag value={x.state} />
                </div>
                <h2>{x.name}</h2>
                <p>{x.info}</p>
                <span>Inspect →</span>
              </a>
            )}
          </div>
        ))}
      </div>
      {!found.length && <p>No matching records.</p>}
    </>
  );
}
