import type { Capability, Operator } from "../services/contracts/admin";
import { areas } from "../services/contracts/admin.ts";
import { asOf } from "./marketplace.ts";
import { usd } from "../features/workflows/policy.ts";
import type { Payment } from "../services/contracts/hunter";
import type { Dispute } from "../types/domain";
const common: Capability[] = [
  "dashboard",
  "system",
  "analytics",
  "notifications",
];
function grant(id: string, label: string, ...rights: Capability[]) {
  return Object.freeze({
    id,
    label,
    rights: Object.freeze([...common, ...rights]),
  });
}
export const grants = Object.freeze([
  grant(
    "ops",
    "Moderator",
    "users",
    "repositories",
    "bounties",
    "contributions",
    "winners",
    "risk",
    "Record review",
  ),
  grant(
    "proof",
    "Verification administrator",
    "repositories",
    "verification",
    "Record review",
  ),
  grant(
    "finance",
    "Financial administrator",
    "winners",
    "settlements",
    "refunds",
    "transactions",
    "ledger",
    "reconciliation",
    "payouts",
    "Authorize settlement",
  ),
  grant(
    "cases",
    "Dispute administrator",
    "disputes",
    "appeals",
    "risk",
    "Acknowledge evidence",
  ),
  grant(
    "observer",
    "Restricted Superadmin",
    ...(Object.keys(areas).filter(
      (k) => !common.some((c) => c === k),
    ) as Capability[]),
  ),
  grant("empty", "Empty inventory"),
]);
export const operators = Object.freeze(
  grants.map(({ id, label }): Operator => Object.freeze({ id, label })),
);
export const date = Date.parse(asOf);
export const specimen = Object.freeze({
  id: "SET-901",
  bounty: "LAB-901",
  funding: "TX-901",
  confirmed: true,
  owner: "studio",
  author: "lin",
  reviewer: "ada",
  checker: "control-9",
  version: 1,
  attempt: "SUB-901",
  accepted: "SUB-901",
  winner: "SUB-901",
  decision: "WIN-901",
  verification: "CI-901",
  passed: true,
  merged: date - 3600000,
  deadline: date,
  allocation: 10000,
  currency: "USD",
  refunded: 0,
  paid: 0,
  disputed: false,
  payment: Object.freeze({
    id: "SET-901",
    submission: "SUB-901",
    amount: Object.freeze(usd(10000)),
    state: "candidate",
    at: date,
    payout: "Not initiated",
    disputed: false,
  } satisfies Payment),
});
export const incident = {
  id: "DSP-4",
  bounty: "case-4",
  state: "open" as Dispute["state"],
  opened: date - 86400000,
  evidence: ["SUB-case-4", "PAY-case-4"],
  missing: "Revision-specific merge proof and independent winner decision",
};
export const exceptions = [
  { id: "EXEC-92", funding: "TX-92", bounty: "LAB-92", state: "Unknown" },
  { id: "EXEC-93", funding: "TX-93", bounty: "LAB-93", state: "Failed" },
] as const;
export const pair = ["A", "B"].map((suffix, i) => ({
  claim: "RACE-" + suffix,
  attempt: "SUB-" + suffix,
  submitted: date - (8 - i) * 3600000,
  merged: date - (4 - i) * 3600000,
  review: "Accepted",
}));
