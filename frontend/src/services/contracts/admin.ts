export const areas = {
  dashboard: "Overview",
  system: "System health",
  users: "Users",
  repositories: "Repositories",
  bounties: "Bounties",
  contributions: "Contributions",
  winners: "Winner candidates",
  settlements: "Settlements",
  payouts: "Payouts",
  refunds: "Refunds",
  transactions: "Transactions",
  ledger: "Ledger",
  reconciliation: "Reconciliation",
  disputes: "Disputes",
  appeals: "Appeals",
  risk: "Risk signals",
  verification: "Verification",
  audit: "Audit log",
  policies: "Policies",
  permissions: "Permissions",
  analytics: "Analytics",
  activity: "Activity",
  notifications: "Notifications",
} as const;
export type Area = keyof typeof areas;
export type Action =
  "Record review" | "Authorize settlement" | "Acknowledge evidence";
export type Capability = Area | Action;
export type RecordView = {
  id: string;
  title: string;
  status: string;
  fields: Record<string, string | number>;
  action?: Action;
};
export type Operator = { id: string; label: string };
export type Access = {
  operator: Operator;
  expires: number;
  phase: "challenge" | "verified";
  routes: Area[];
};
export type Report = {
  rows: RecordView[];
  metrics: Record<string, number>;
  alerts: string[];
  stamp: string;
};
export interface AdminService {
  operators: readonly Operator[];
  session(): Access | null;
  begin(id: string): void;
  challenge(result: "pass" | "fail" | "cancel" | "expire"): void;
  exit(): void;
  read(area: Area, id?: string): Report;
  confirm(
    area: Area,
    target: string,
    stamp: string,
    reason: string,
    confirmed: boolean,
  ): void;
}
export class AdminError extends Error {
  readonly code = "admin";
}
