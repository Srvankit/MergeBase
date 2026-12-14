import { GitBranch, GitPullRequest, ShieldCheck } from "lucide-react";
import { modes, type Funded } from "@/services/contracts/marketplace";
import type { Spec, Source, Consent } from "@/services/contracts/workflows";
import { trustText, utc } from "../marketplace/presentation";
import { fields, lists, policy, quote, usd } from "./policy";
import { formatMoney } from "@/lib/money";
export const rules = {
  "open-race":
    "Parallel work is open. The first eligible merged contribution meeting the acceptance rules may become a payout candidate. Submission order alone never wins.",
  "exclusive-assignment":
    "One active assignment. If occupied, wait for an offer before accepting the specification.",
  "limited-competition":
    "Only active claimants occupy slots. A waitlist offer requires explicit acceptance. All submissions require review.",
};
export function Diagram({
  mode,
  capacity,
  count = 0,
}: {
  mode: Funded["bounty"]["mode"];
  capacity: number | null;
  count?: number;
}) {
  const n =
    capacity === null
      ? 4
      : Math.max(1, Math.min(policy.maximumSlots, Math.floor(capacity)));
  return (
    <div className="signal" key={mode + count + n}>
      <svg viewBox="0 0 300 82" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => {
          const y = 41 + (i - (n - 1) / 2) * 15;
          return (
            <g key={i} style={{ animationDelay: i * 55 + "ms" }}>
              <path
                d={
                  "M10 41 H48 C90 41 68 " +
                  y +
                  " 111 " +
                  y +
                  " H189 C232 " +
                  y +
                  " 210 41 252 41 H290"
                }
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle
                cx="150"
                cy={y}
                r="5"
                fill={
                  capacity === null || i < count
                    ? "currentColor"
                    : "var(--surface)"
                }
                stroke="currentColor"
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>
      <div className="row justify-between">
        <b>{modes[mode]}</b>
        <span className="meta">
          {capacity === null
            ? count + " active · open"
            : count + " / " + n + " active · " + (n - count) + " free"}
        </span>
      </div>
    </div>
  );
}
export function Repo({ o, approval }: { o: Source; approval: Consent }) {
  return (
    <section className="well stack">
      <h2>
        <GitBranch /> Repository &amp; review
      </h2>
      <div>
        <b>
          {o.repo.fullName} · #{o.issue.number}
        </b>
        <p>
          {o.language} · {o.labels.join(" / ")} · Activity {utc(o.activity)}
        </p>
      </div>
      <p>
        Trust · {o.repo.trust}. {trustText[o.repo.trust]} License unspecified.
      </p>
      <div className="cut">
        <b>
          <ShieldCheck /> {o.maintainer} · {o.reliability}
        </b>
        <p>
          Simulated maintainer consent · {approval}.{" "}
          {o.reliability === "Unrated"
            ? "Insufficient history for a rating."
            : ""}{" "}
          Review window target · {policy.reviewHours} hours.
        </p>
      </div>
    </section>
  );
}
export function Specification({ s }: { s: Spec }) {
  return (
    <section className="well stack">
      <h2>
        <GitPullRequest /> Specification <small>v1</small>
      </h2>
      {(Object.keys(fields) as (keyof typeof fields)[])
        .filter((k) => k !== "title")
        .map((k) => (
          <div key={k}>
            <h3>{fields[k]}</h3>
            <p>{s[k]}</p>
          </div>
        ))}
      {(Object.keys(lists) as (keyof typeof lists)[]).map((k) => (
        <details open key={k} className="cut">
          <summary>
            {lists[k]} · {s[k].length}
          </summary>
          <ol>
            {s[k].map((v, i) => (
              <li key={i}>{v}</li>
            ))}
          </ol>
        </details>
      ))}
      <p>
        {s.language} · {s.tech.join(" / ")} · {s.difficulty}
      </p>
    </section>
  );
}
export function Price({ value }: { value: string }) {
  const q = quote(value);
  return (
    <div className="stack">
      <span className="kicker">USD · FUNDING PREVIEW</span>
      <strong className="figure">{q ? formatMoney(usd(q.total)) : "—"}</strong>
      {q && (
        <div className="stack enter" key={q.reward}>
          {[
            ["Developer reward", q.reward],
            ["Funder fee · " + policy.feeBps / 100 + "%", q.fee],
            ["Sandbox total", q.total],
          ].map(([label, v]) => (
            <div key={label} className="row justify-between cut">
              <span>{label}</span>
              <code>{formatMoney(usd(Number(v)))}</code>
            </div>
          ))}
        </div>
      )}
      <p>
        No transfer or custody. The fee is added on top of the full developer
        reward.
      </p>
    </div>
  );
}
