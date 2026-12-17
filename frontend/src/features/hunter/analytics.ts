import { day } from "../marketplace/presentation.ts";
import type { Work, Activity, Payment } from "../../services/contracts/hunter";
import type { Opportunity } from "../../services/contracts/marketplace";
import type { Progress } from "../../services/contracts/identity";
export const periods = [7, 30, 90, 0];
export const utc = (at: number) => new Date(at).toISOString().slice(0, 10);
export const stamp = (at: number) =>
  new Date(at).toISOString().slice(0, 16).replace("T", " ") + " UTC";
export const latest = (w: Work) => w.attempts.at(-1);
export const canSubmit = (w: Work) =>
  w.state === "active" &&
  w.eligibility.action === "withdraw" &&
  (!latest(w) || latest(w)?.review === "Changes requested") &&
  w.now < w.until &&
  w.now < Date.parse(w.opportunity.deadline);
export const status = (w: Work) => {
  const a = latest(w);
  if (!a) return w.state;
  if (a.review !== "Pending") return a.review;
  return a.merged
    ? "Merged"
    : a.checks.result === "Successful"
      ? "Review pending"
      : "Verification " + a.checks.result.toLowerCase();
};
function uniqueWork(work: Work[]) {
  return [...new Map(work.map((w) => [w.claim, w])).values()];
}
export function totals(
  work: Work[],
  currency = "USD",
  today = Infinity,
  period = 0,
) {
  work = uniqueWork(work);
  const seen = new Set<string>();
  const payments = work
    .flatMap((w) =>
      w.payment &&
      latest(w)?.state === "accepted" &&
      w.payment.submission === latest(w)?.id &&
      w.payment.amount.currency === currency &&
      !!w.payment.id &&
      Number.isSafeInteger(w.payment.at) &&
      w.payment.at >= 0 &&
      w.payment.at <= 253402300799999 &&
      w.payment.at <= today &&
      (!period ||
        w.payment.at >= Math.floor(today / day) * day - (period - 1) * day)
        ? [w.payment]
        : [],
    )
    .filter((p) => {
      if (seen.has(p.id) || seen.has(p.submission)) return false;
      seen.add(p.id);
      seen.add(p.submission);
      return true;
    })
    .sort((a, b) => a.at - b.at);
  function sum(test: (p: Payment) => boolean) {
    return payments.filter(test).reduce((n, p) => {
      const value = n + p.amount.minorUnits;
      if (
        !Number.isSafeInteger(value) ||
        !Number.isSafeInteger(p.amount.minorUnits) ||
        p.amount.minorUnits < 0
      )
        throw RangeError("Invalid minor units");
      return value;
    }, 0);
  }
  const completed = payments.filter(paid);
  let cumulative = 0;
  const series = completed.map((p) => ({
    p,
    total: (cumulative += p.amount.minorUnits),
  }));
  return {
    payments,
    settled: sum(paid),
    paid: completed,
    series,
    pending: sum(waiting),
    authorized: sum((p) => waiting(p) && p.state === "authorized"),
    processing: sum(
      (p) => waiting(p) && p.state === "authorized" && p.payout === "Pending",
    ),
    active: work.filter((w) => w.state === "active").length,
    review: work.filter((w) => latest(w)?.state === "under-review").length,
    accepted: work.filter((w) => latest(w)?.state === "accepted").length,
  };
}
export function timeline(work: Work[]) {
  const events: Activity[] = [];
  for (const w of uniqueWork(work)) {
    function add(at: number | undefined, label: string, suffix = "") {
      if (at !== undefined)
        events.push({
          id: w.claim + "-" + label + suffix,
          at,
          label,
          title: w.opportunity.title,
        });
    }
    if (w.offered !== undefined || !w.claimed) add(w.entered, "Queue joined");
    add(w.offered, "Offer received");
    add(w.claimed, "Claim created");
    for (const a of w.attempts) {
      add(
        a.at,
        a.previous ? "Revision submitted" : "Contribution submitted",
        a.id,
      );
      add(a.at, "Verification · " + a.checks.result, a.id);
      if (a.merged) add(a.at, "Pull request merged", a.id);
      if (a.review !== "Pending") add(a.at, a.review, a.id);
    }
    if (w.payment) add(w.payment.at, "Settlement · " + w.payment.state);
    if (w.ended)
      add(
        w.ended,
        w.state === "expired"
          ? "Offer expired"
          : w.claimed
            ? "Claim withdrawn"
            : "Queue left",
      );
  }
  return events.reverse().sort((a, b) => b.at - a.at);
}
export function calendar(events: Activity[], today: number, count: number) {
  const days = new Map<string, Activity[]>();
  for (let i = count - 1; i >= 0; i--) days.set(utc(today - i * day), []);
  for (const e of events) days.get(utc(e.at))?.push(e);
  return Array.from(days, ([date, items]) => ({ date, items }));
}
export function recommend(catalog: Opportunity[], p: Progress, work: Work[]) {
  return catalog
    .filter(
      (o) =>
        o.kind === "funded" &&
        o.funding === "confirmed" &&
        o.bounty.state === "active" &&
        ["Available", "Limited"].includes(o.availability) &&
        !work.some(
          (w) =>
            w.id === o.id && ["active", "waiting", "offered"].includes(w.state),
        ),
    )
    .map((o) => {
      const matches = [
        ...new Set([...o.tech, o.language].filter((t) => p.skills.includes(t))),
      ];
      if (o.difficulty === p.answers["Hunter.Preferred difficulty"])
        matches.push(o.difficulty);
      for (const i of p.interests)
        if (
          [...o.labels, ...o.tech, o.title]
            .join(" ")
            .toLowerCase()
            .includes(i.toLowerCase())
        )
          matches.push(i);
      return {
        o,
        reason: matches.length
          ? "Matches " + matches.join(" · ")
          : "Open to new participants",
        score: matches.length,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}
export const paid = (p: Payment) =>
  !p.disputed && p.state === "settled" && p.payout === "Completed";
export const waiting = (p: Payment) =>
  !p.disputed &&
  ((p.state === "candidate" && p.payout === "Not initiated") ||
    (p.state === "authorized" &&
      (p.payout === "Pending" || p.payout === "Not initiated")));
