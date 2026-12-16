import type { Submission, Settlement, Money } from "../../types/domain";
import type { Seat, Spec, Eligibility } from "./workflows";
import type { Funded, Opportunity, Library } from "./marketplace";
export type Input = {
  claim: string;
  version: number;
  reference: string;
  summary: string;
  tests: string;
  docs: string;
  previous: string | null;
  updatedFrom?: string;
};
export type ProviderEvidence = {
  readonly author: string;
  readonly attemptId: string;
  readonly claim: string;
  readonly revision: string;
  readonly pull: string;
  readonly verification: string;
  readonly listing: string;
  readonly issue: string;
  readonly repository: string;
  readonly version: number;
  readonly verifiedAt: number;
  readonly mergedAt?: number;
};
export type Checks = {
  evidence?: ProviderEvidence;
  requiredJobs?: (
    "Build" | "Unit tests" | "Integration" | "Lint" | "Type check"
  )[];
  jobs?: Partial<
    Record<
      "Build" | "Unit tests" | "Integration" | "Lint" | "Type check",
      "Pending" | "Passed" | "Failed" | "Skipped" | "Unavailable"
    >
  >;
  repository: boolean;
  author: boolean | null;
  issue: boolean | null;
  spec: boolean | null;
  ci: "Passed" | "Failed" | "Unknown";
  result: "Pending" | "Failed" | "Successful" | "Additional review";
};
export type Attempt = Input & {
  readonly pullId: string;
  readonly revisionId: string;
  readonly verificationId: string;
  id: string;
  at: number;
  checks: Checks;
  state: Submission["state"];
  review: "Pending" | "Changes requested" | "Accepted" | "Rejected";
  merged: boolean;
  feedback: string;
  decision?: { reviewer: string; at: number; id: string };
};
export type Payment = {
  id: string;
  submission: string;
  amount: Money;
  state: Settlement["state"];
  at: number;
  payout: "Completed" | "Pending" | "Not initiated" | "Failed";
  disputed: boolean;
};
export type Participation = Seat & {
  claim: string;
  entered: number;
  claimed?: number;
  offered?: number;
  ended?: number;
  attempts: Attempt[];
};
export type Work = Participation & {
  opportunity: Funded;
  spec: Spec;
  position: number;
  now: number;
  eligibility: Eligibility;
  payment?: Payment;
  archive?: boolean;
};
export type Activity = { id: string; at: number; label: string; title: string };
export type Snapshot = {
  work: Work[];
  catalog: Opportunity[];
  library: Library;
  recommendations: { o: Opportunity; reason: string }[];
  events: Activity[];
  period: number;
  today: number;
};
export interface HunterService {
  read(): Snapshot;
  preview(input: Input): Checks;
  submit(input: Input): string;
  manage(
    claim: string,
    action: "withdraw" | "accept" | "leave",
    version: number,
  ): void;
  remove(id: string): void;
  clearRecent(): void;
  period(days: number): void;
}
