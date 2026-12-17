import { specimen, grants } from "../../mocks/admin.ts";
import type { Action, Area } from "../../services/contracts/admin";
import { AdminError } from "../../services/contracts/admin.ts";
import { platformFee } from "../workflows/policy.ts";
export const key = "mergebase.admin.v1";
export const version = "F09-preview.1";
export const authority = (id: string) => grants.find((g) => g.id === id);
export function eligible(s: typeof specimen, actor: string, prior: boolean) {
  return (
    authority(actor)?.rights.includes("Authorize settlement") === true &&
    !prior &&
    ![s.author, s.owner, s.reviewer, s.checker].some((x) => x === actor) &&
    new Set([s.author, s.owner, s.reviewer, s.checker]).size === 4 &&
    s.id === specimen.id &&
    s.author === specimen.author &&
    s.owner === specimen.owner &&
    s.reviewer === specimen.reviewer &&
    s.checker === specimen.checker &&
    s.id === s.payment.id &&
    s.payment.state === "candidate" &&
    s.payment.payout === "Not initiated" &&
    !s.payment.disputed &&
    !s.disputed &&
    s.confirmed === true &&
    s.attempt === specimen.attempt &&
    s.funding === specimen.funding &&
    s.bounty === specimen.bounty &&
    s.decision === specimen.decision &&
    s.winner === s.attempt &&
    s.attempt === s.accepted &&
    s.accepted === s.payment.submission &&
    s.passed === true &&
    s.deadline === specimen.deadline &&
    s.merged === specimen.merged &&
    s.verification === specimen.verification &&
    s.version === 1 &&
    Number.isSafeInteger(s.merged) &&
    s.merged < s.deadline &&
    s.currency === "USD" &&
    s.payment.amount.currency === s.currency &&
    s.paid === 0 &&
    s.refunded === 0 &&
    s.allocation === specimen.allocation &&
    s.allocation === s.payment.amount.minorUnits
  );
}
export function journal(reward: number) {
  if (!Number.isSafeInteger(reward) || reward <= 0)
    throw RangeError("Invalid journal allocation");
  const fee = platformFee(reward);
  if (!Number.isSafeInteger(reward + fee))
    throw RangeError("Invalid journal gross");
  return [
    { account: "Funding clearing", debit: reward + fee, credit: 0 },
    { account: "Reward reserve", debit: 0, credit: reward },
    { account: "Fee allocation", debit: 0, credit: fee },
  ];
}
export type EventRow = {
  id: string;
  actor: string;
  area: Area;
  target: string;
  action: Action | "Denied";
  before: string;
  after: string;
  reason: string;
  at: number;
  policy: string;
  allocation?: number;
  currency?: string;
  evidence?: string;
};
export const reasons = [
  "Evidence inspected",
  "Allocation reconciled",
  "Escalate for independent review",
];
export function deny(message = "Access restricted"): never {
  throw new AdminError(message);
}
export function allocationTime(
  db: Pick<Storage, "getItem">,
  a: import("../../services/contracts/identity").Account,
  dev: boolean,
) {
  if (
    !dev ||
    process.env.NODE_ENV === "production" ||
    !(
      (a.key === specimen.owner && a.profile.active === "Funder") ||
      (a.key === specimen.author && a.profile.active === "Hunter")
    )
  )
    return undefined;
  return history(db).find((e) => e.action === "Authorize settlement")?.at;
}
export function history(db: Pick<Storage, "getItem">): EventRow[] {
  const raw = db.getItem(key);
  if (raw == null) return [];
  try {
    if (raw.length > 500000) throw Error();
    const events: EventRow[] = JSON.parse(raw);
    if (!Array.isArray(events) || events.length > 1000) throw Error();
    let reserved = false;
    for (const [i, e] of events.entries()) {
      const g = authority(e.actor);
      if (
        !g ||
        e.id !== "EV-" + (i + 1) ||
        e.policy !== version ||
        !Number.isSafeInteger(e.at) ||
        e.at < 0 ||
        e.at > 8640000000000000 ||
        ![e.target, e.before, e.after, e.reason].every(
          (v) => typeof v === "string" && v.length <= 160,
        )
      )
        throw Error();
      if (
        !g.rights.includes(e.area) ||
        !e.target ||
        Object.keys(e).some(
          (k) =>
            ![
              "actor",
              "action",
              "area",
              "id",
              "target",
              "before",
              "after",
              "at",
              "policy",
              "reason",
              "allocation",
              "currency",
              "evidence",
            ].includes(k),
        )
      )
        throw Error();
      if (
        e.action !== "Authorize settlement" &&
        (e.before !== e.after ||
          e.evidence !== undefined ||
          e.allocation !== undefined ||
          e.currency !== undefined)
      )
        throw Error();
      if (e.action === "Denied") {
        if (e.reason !== "Grant, state or confirmation missing") throw Error();
        continue;
      }
      if (
        !g.rights.includes(e.area) ||
        !g.rights.includes(e.action) ||
        !reasons.includes(e.reason)
      )
        throw Error();
      if (e.action === "Authorize settlement") {
        if (
          e.area !== "settlements" ||
          e.target !== specimen.id ||
          !eligible(specimen, e.actor, reserved) ||
          e.allocation !== specimen.allocation ||
          e.currency !== "USD" ||
          e.evidence !== evidence ||
          e.after !== "authorized" ||
          e.before !== "candidate"
        )
          throw Error();
        reserved = true;
      } else if (
        e.action === "Acknowledge evidence"
          ? e.area !== "disputes" || e.target !== "DSP-4"
          : e.action !== "Record review" ||
            !["users", "repositories", "bounties", "verification"].includes(
              e.area,
            )
      )
        throw Error();
    }
    return events;
  } catch {
    return deny(
      "Invalid audit history. Restore the local demo snapshot before continuing.",
    );
  }
}
export const evidence = [
  specimen.bounty,
  specimen.funding,
  specimen.decision,
  specimen.attempt,
  specimen.verification,
  "v1",
  specimen.checker,
].join(" / ");
