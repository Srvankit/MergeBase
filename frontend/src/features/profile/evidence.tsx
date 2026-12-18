"use client";
import { useState } from "react";
import { Award, LockKeyhole, GitPullRequest, ArrowUpRight } from "lucide-react";
import type { PublicCard, Evidence } from "@/services/contracts/profile";
import {
  badges,
  summary,
  calendar,
  timeline,
  day,
  levels,
  version,
  dimensions,
  windowDays,
} from "./engine";
const utc = (at: number) =>
  new Date(at).toISOString().slice(0, 16).replace("T", " ") + " UTC";
export function Orbit({ selected = -1 }: { selected?: number }) {
  return (
    <svg className="orb" viewBox="-152 -152 304 304" aria-hidden="true">
      {[34, 67, 100, 132].map((r, i) => (
        <circle key={r} r={r} strokeDasharray={i % 2 ? "3 6" : undefined} />
      ))}
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + i * 6 + ")"}
          d={"M0 -140V-" + (i % 5 ? 144 : 150)}
        />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <g
          key={i}
          transform={"rotate(" + i * 60 + ")"}
          className={selected === i ? "chosen" : ""}
        >
          <path d="M0 -34V-132M0 -115Q58 -112 92 -57" />
          <circle cy="-115" r="6" />
          <circle cy="-115" r="13" />
          {selected === i && (
            <path strokeWidth="3" d="M-23 -121v12m46 -12v12M-7 -142h14" />
          )}
        </g>
      ))}
      <path className="core" d="M-11 -14V14M11 -14V-6Q11 2 0 2H-11" />
      <circle cx="11" cy="-14" r="4" />
    </svg>
  );
}
export function Metrics({ card }: { card: PublicCard }) {
  const s = summary(card);
  return (
    <div className="fp-metrics">
      {[
        ["Accepted", card.work ? s.work.length : "Hidden"],
        ["Attempts", card.work ? s.attempts : "Hidden"],
        ["Repositories", card.work ? s.repos.length : "Hidden"],
        ["Reputation", "Unrated"],
      ].map(([k, n]) => (
        <div key={k}>
          <small>{k}</small>
          <b>{n}</b>
        </div>
      ))}
    </div>
  );
}
export function Dimensions({ card }: { card: PublicCard }) {
  const [index, pick] = useState(0),
    s = summary(card),
    part = s.parts[index]!;
  return (
    <>
      <section className="fp-panel">
        <small>{version} · proposed weights</small>
        <h2>Reputation evidence</h2>
        <div className="fp-grid">
          <div className="fp-radar">
            <Orbit selected={index} />
            <strong>{s.parts[index]?.name}</strong>
            <h3>
              {s.coverage} of {dimensions.length} dimensions with evidence
            </h3>
            <p>Unrated · no missing values scored</p>
          </div>
          <div>
            {s.parts.map((p, i) => (
              <button
                key={p.name}
                className="fp-option"
                aria-pressed={i === index}
                onClick={() => pick(i)}
              >
                <span>
                  {p.name}
                  <small>
                    {p.count
                      ? p.count + " supporting records"
                      : "Insufficient evidence"}
                  </small>
                </span>
                <b>{p.weight}%</b>
              </button>
            ))}
          </div>
        </div>
        <div className="fp-note" aria-live="polite">
          <h3>{part.name} · Unrated</h3>
          <p>{part.rule}</p>
          <p>
            Weight applies only to a future complete score. No approved
            conversion from evidence to points. No redistribution.
          </p>
          {!!part.count &&
            s.work.map((w) => (
              <small key={w.id}>
                {w.id} · {w.repository}
              </small>
            ))}
        </div>
      </section>
      <section className="fp-panel">
        <h2>Level progression</h2>
        <p>
          Illustrative thresholds · both conditions required. No automatic
          promotion.
        </p>
        {levels.map((l) => (
          <details key={l.level}>
            <summary>
              {l.level} · {l.limit} active claim{l.limit === 1 ? "" : "s"}
            </summary>
            <p>
              {l.level === "L1"
                ? "Provisional entry tier"
                : "Score ≥ " +
                  l.score +
                  " and " +
                  l.count +
                  " eligible completed settlements. Exact score, no upward rounding."}
            </p>
          </details>
        ))}
        <h3>Claim eligibility</h3>
        <p>
          Existing workflow rules control claim capacity. Queue membership
          consumes no slot. Your preview cannot change a claim or its limit.
        </p>
        <p>
          Independently linked completed settlements ·{" "}
          {card.settled ?? "Unavailable"}. Authorized, failed, unknown and
          unattributed payments are excluded.
        </p>
      </section>
    </>
  );
}
export function Skills({ card }: { card: PublicCard }) {
  const [choice, set] = useState(""),
    work = card.work ?? [];
  const groups = [
    ["Contribution-backed", work.flatMap((x) => x.skills)],
    ["Self-reported", card.skills ?? []],
    ["Repository context", work.flatMap((x) => x.context)],
    ["Specification requirements", work.flatMap((x) => x.required)],
  ] as const;
  return (
    <section className="fp-panel">
      <small>Technology map</small>
      <h2>Skill evidence</h2>
      <p>
        Only the first branch is supported by accepted workflow evidence. No
        proficiency rating is assigned.
      </p>
      <div className="fp-tree">
        {groups.map(([title, items], i) => (
          <div key={title}>
            <h3>{title}</h3>
            <div className="fp-actions">
              {[...new Set(items)].map((skill) => (
                <button
                  className="fp-chip"
                  key={skill}
                  aria-pressed={choice === title + skill}
                  onClick={() => set(title + skill)}
                >
                  {skill}
                </button>
              ))}
              {!items.length && <p>None shared</p>}
            </div>
            {items.some((x) => choice === title + x) && (
              <div className="fp-note" aria-live="polite">
                {i === 1
                  ? "Declared by the developer. No contribution proof."
                  : work
                      .filter((w) =>
                        (i === 0
                          ? w.skills
                          : i === 2
                            ? w.context
                            : w.required
                        ).some((x) => choice === title + x),
                      )
                      .map((w) => (
                        <p key={w.id}>
                          {w.id} · {w.title} ·{" "}
                          {i === 0
                            ? "Accepted revision after requested changes"
                            : "Context only"}
                        </p>
                      ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
export function Collection({ card }: { card: PublicCard }) {
  if (!card.badges) return null;
  return (
    <section className="fp-panel">
      <small>Provisional collection · no certifications</small>
      <h2>Achievements</h2>
      <div className="fp-grid">
        {badges(summary(card).work).map((b) => (
          <details className="fp-medal" key={b.name}>
            <summary>
              {b.ref ? <Award /> : <LockKeyhole />}
              {b.name}
              <small>{b.ref ? "Evidence available" : "Locked preview"}</small>
            </summary>
            <p>{b.rule}</p>
            <b>{b.ref ?? "No eligible reference"}</b>
          </details>
        ))}
      </div>
      <h3>Maintainer endorsements</h3>
      <p>
        Issuance restricted. Acceptance provides no endorsement or reputation
        bonus.
      </p>
    </section>
  );
}
export function History({ card }: { card: PublicCard }) {
  const [q, search] = useState(""),
    [repo, filter] = useState(""),
    [order, sort] = useState("new");
  const { work, repos } = summary(card);
  if (!card.work)
    return (
      <section className="fp-panel">
        <h2>Contribution history is private</h2>
      </section>
    );
  const rows = work
    .filter(
      (w) =>
        (!repo || w.repository === repo) &&
        [w.title, w.id, w.repository, w.issue]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      order === "repository"
        ? a.repository.localeCompare(b.repository)
        : order === "old"
          ? a.at - b.at
          : b.at - a.at,
    );
  return (
    <section className="fp-panel">
      <h2>Accepted contributions</h2>
      <div className="fp-tools">
        <input
          aria-label="Search history"
          placeholder="Search evidence"
          className="field"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          className="field"
          aria-label="Repository"
          value={repo}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All repositories</option>
          {repos.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select
          className="field"
          aria-label="Sort history"
          onChange={(e) => sort(e.target.value)}
        >
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
          <option value="repository">By repository</option>
        </select>
      </div>
      {!rows.length && (
        <div className="fp-note">
          <GitPullRequest />
          <h3>
            {work.length ? "No matches" : "No eligible accepted work yet"}
          </h3>
          <p>
            Evidence appears after independent review of a timely verified
            merge.
          </p>
        </div>
      )}
      {rows.map((w) => (
        <details key={w.id}>
          <summary>
            {w.title} <ArrowUpRight size={16} />
            <small>
              {w.repository} · {w.id} · {day(w.at)}
            </small>
          </summary>
          <p>
            {w.bounty} / {w.issue} / specification v{w.version}
          </p>
          <p>Simulated checks passed · merged {utc(w.merged)}</p>
          <p>Independent acceptance · {w.decision} · winner unresolved</p>
          <h3>Revision history</h3>
          {w.attempts.map((a) => (
            <div className="fp-note" key={a.id}>
              {a.id} · {a.outcome}
              <small>
                {a.revision} · {utc(a.at)}
              </small>
            </div>
          ))}
          <p>{w.skills.join(", ") || "No demonstrated skills"}</p>
        </details>
      ))}
    </section>
  );
}
export function Activity({ work }: { work: Evidence[] }) {
  const [selected, set] = useState("");
  const end = work[0]?.at,
    days = end ? calendar(work, end) : [],
    active = days.find((d) => d.date === selected) ?? days.at(-1);
  return (
    <section className="fp-panel">
      <h2>Contribution activity</h2>
      {!end ? (
        <p>No dated acceptance evidence.</p>
      ) : (
        <>
          <small>
            {windowDays} UTC days ending {day(end)} · unique acceptances · 0 / 1
            / 2+
          </small>
          <div className="fp-calendar">
            {days.map((d) => (
              <button
                key={d.date}
                data-count={Math.min(2, d.items.length)}
                aria-label={d.date + " · " + d.items.length + " accepted"}
                aria-pressed={d.date === active?.date}
                onClick={() => set(d.date)}
              />
            ))}
          </div>
          <p aria-live="polite">
            {active?.date} · {active?.items.length} accepted{" "}
            {active?.items.map((x) => x.id).join(", ")}
          </p>
          <h3>Repository distribution</h3>
          {[...new Set(work.map((x) => x.repository))].map((repo) => {
            const n = work.filter((w) => w.repository === repo).length;
            return (
              <div key={repo}>
                <p>
                  {repo} · {n} of {work.length}
                </p>
                <progress value={n} max={work.length} aria-label={repo} />
              </div>
            );
          })}
          <h3>Timeline · UTC</h3>
          {timeline(work).map((e) => (
            <details key={e.id}>
              <summary>{e.label}</summary>
              <small>
                {utc(e.at)} · {e.id}
              </small>
            </details>
          ))}
        </>
      )}
    </section>
  );
}
