import type {
  Entry,
  Project,
  ReturnRecord,
} from "../../services/contracts/funder";
import { day } from "../marketplace/presentation.ts";
import { platformFee } from "../workflows/policy.ts";
import { paid, waiting } from "../hunter/analytics.ts";
import { WorkflowError } from "../../services/contracts/workflows.ts";
export function reject(message: string): never {
  throw new WorkflowError("invalid", message);
}
export function amount(n: number) {
  if (!Number.isSafeInteger(n) || n < 0) reject("Invalid minor units");
  return n;
}
export function cost(p: Project) {
  const reward = amount(p.reward.minorUnits),
    fee = platformFee(reward);
  return { reward, fee, total: amount(reward + fee) };
}
export function checkRefund(
  p: Project,
  r: ReturnRecord,
  prior: ReturnRecord[] = [],
) {
  if (
    !p.receipt ||
    r.funding !== p.receipt ||
    p.state !== "confirmed" ||
    p.settlement ||
    r.amount.currency !== p.reward.currency ||
    !r.id ||
    !["requested", "approved", "refunded", "declined", "failed"].includes(
      r.state,
    ) ||
    !amount(r.amount.minorUnits) ||
    prior.some(
      (x) => x.funding === r.funding && x.amount.currency !== r.amount.currency,
    ) ||
    prior.some((x) => x.id === r.id)
  )
    reject("Invalid or duplicate refund");
  const used = prior
    .filter((x) => x.funding === r.funding && x.state !== "declined")
    .reduce((n, x) => amount(n + amount(x.amount.minorUnits)), 0);
  if (used + r.amount.minorUnits > p.reward.minorUnits)
    reject("Refund exceeds simulated reward allocation");
}
export const active = (p: Project) =>
  p.state === "confirmed" && p.live?.opportunity.bounty.state === "active";
export const accepted = (p: Project) =>
  p.people.some((x) => x.attempts.at(-1)?.state === "accepted");
export const cancelable = (p: Project) =>
  active(p) && !accepted(p) && !p.settlement && !p.refund;
function timestamp(value: number) {
  if (
    !Number.isSafeInteger(value) ||
    !Number.isFinite(new Date(value).getTime())
  )
    reject("Invalid event timestamp");
}
export function ledger(projects: Project[], currency = "USD") {
  const entries: Entry[] = [];
  const seen = new Set<string>();
  function add(row: Entry) {
    if (seen.has(row.id)) return;
    if (row.at !== null) timestamp(row.at);
    if (row.type === "Settlement" || row.type === "Refund") {
      if (
        row.at === null ||
        (row.project.at !== null && row.at < row.project.at)
      )
        reject("Invalid event chronology");
    }
    amount(row.amount);
    seen.add(row.id);
    entries.push(row);
  }
  for (const p of projects) {
    if (
      !p.receipt ||
      p.reward.currency !== currency ||
      p.state === "Not initiated" ||
      seen.has("fund-" + p.receipt) ||
      (p.state === "confirmed" && seen.has("project-" + p.id))
    )
      continue;
    const c = cost(p);
    add({
      id: "fund-" + p.receipt,
      type: "Funding",
      at: p.at,
      state: p.state,
      amount: c.total,
      project: p,
    });
    if (p.state !== "confirmed") continue;
    seen.add("project-" + p.id);
    add({
      id: "fee-" + p.receipt,
      type: "Fee",
      at: p.at,
      state: "allocated",
      amount: c.fee,
      project: p,
    });
    const s = p.settlement;
    if (
      s &&
      p.people.some((person) => {
        const a = person.attempts.at(-1);
        if (!a || a.id !== s.submission) return false;
        timestamp(a.at);
        timestamp(s.at);
        if (a.at > s.at || (p.at !== null && a.at < p.at))
          reject("Invalid settlement chronology");
        return (
          a.state === "accepted" &&
          a.review === "Accepted" &&
          a.verification === "Successful" &&
          a.merged
        );
      }) &&
      s.amount.currency === currency &&
      s.amount.minorUnits === c.reward &&
      !seen.has("submission-" + s.submission)
    ) {
      seen.add("submission-" + s.submission);
      add({
        id: "settle-" + s.id,
        type: "Settlement",
        at: s.at,
        state: s.state,
        amount: s.amount.minorUnits,
        project: p,
      });
    }
    if (p.refund) {
      const r = p.refund;
      checkRefund(p, r);
      add({
        id: "refund-" + r.id,
        type: "Refund",
        at: r.at,
        state: r.state,
        amount: r.amount.minorUnits,
        project: p,
      });
    }
  }
  return entries.sort(
    (a, b) =>
      (b.at ?? -Infinity) - (a.at ?? -Infinity) || a.id.localeCompare(b.id),
  );
}
export function report(
  projects: Project[],
  today: number,
  period = 0,
  currency = "USD",
) {
  timestamp(today);
  const start = period
    ? Math.floor(today / day) * day - (period - 1) * day
    : -Infinity;
  const rows = ledger(projects, currency).filter((r) =>
    r.at === null ? period === 0 : r.at >= start && r.at <= today,
  );
  const funding = rows.filter((r) => r.type === "Funding"),
    confirmed = funding
      .filter((r) => r.state === "confirmed")
      .map((r) => r.project);
  const settlements = rows.filter((r) => r.type === "Settlement");
  const refunds = rows.filter((r) => r.type === "Refund");
  const sum = (items: Entry[]) =>
    items.reduce((n, r) => amount(n + r.amount), 0);
  const gross = sum(funding.filter((r) => r.state === "confirmed")),
    fees = sum(rows.filter((r) => r.type === "Fee"));
  const count = (state: string) =>
    sum(funding.filter((r) => r.state === state));
  const completed = settlements.filter((r) => paid(r.project.settlement!));
  const settledProjects = new Set(completed.map((r) => r.project.id));
  const repos = new Map<string, Project[]>();
  for (const p of confirmed) {
    const key = p.source.repo.fullName;
    const list = repos.get(key) ?? [];
    list.push(p);
    repos.set(key, list);
  }
  return {
    rows,
    confirmed,
    gross,
    fees,
    rewards: gross - fees,
    pending: count("pending"),
    unknown: count("unknown"),
    failed: count("failed"),
    settled: sum(completed),
    completed: completed.length,
    awaiting: sum(settlements.filter((r) => waiting(r.project.settlement!))),
    refunded: sum(refunds.filter((r) => r.state === "refunded")),
    requestedOnly: sum(refunds.filter((r) => r.state === "requested")),
    approved: sum(refunds.filter((r) => r.state === "approved")),
    requested: sum(
      refunds.filter((r) => r.state === "requested" || r.state === "approved"),
    ),
    active: confirmed.filter(active).length,
    accepted: confirmed.filter(accepted).length,
    attempts: confirmed.flatMap((p) => p.people.flatMap((x) => x.attempts))
      .length,
    repos: [...repos]
      .map(([name, list]) => ({
        name,
        total: list.reduce((n, p) => n + cost(p).total, 0),
        active: list.filter(active).length,
        accepted: list.filter(accepted).length,
        settled: list.filter((p) => settledProjects.has(p.id)).length,
      }))
      .sort((a, b) => b.total - a.total),
  };
}
export function series(
  projects: Project[],
  metric: "total" | "reward" | "fee",
) {
  const daily = new Map<number, number>();
  let total = 0;
  for (const p of projects) {
    if (p.at === null) continue;
    timestamp(p.at);
    daily.set(p.at, amount((daily.get(p.at) ?? 0) + cost(p)[metric]));
  }
  return [...daily]
    .sort(([a], [b]) => a - b)
    .map(([at, minorUnits]) => ({
      p: { id: String(at), at, amount: { minorUnits } },
      total: (total = amount(total + minorUnits)),
    }));
}
