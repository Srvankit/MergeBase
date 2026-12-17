import type {
  BountyMode,
  Claim,
  Submission,
  Settlement,
  Refund,
  Dispute,
} from "../../types/domain";
import type { Opportunity, Funded } from "./marketplace";
export type Source = Extract<
  Opportunity,
  { kind: "discover" | "requested" | "funded" }
>;
export const outcomes = ["confirmed", "failed", "pending", "unknown"] as const;
export type Outcome = (typeof outcomes)[number];
export const consents = [
  "Granted",
  "Required",
  "Pending",
  "Denied",
  "Revoked",
] as const;
export type Consent = (typeof consents)[number];
export type Spec = {
  title: string;
  problem: string;
  background: string;
  solution: string;
  deliverables: string[];
  criteria: string[];
  tests: string;
  constraints: string;
  exclusions: string;
  skills: string;
  contribution: string;
  docs: string;
  tech: string[];
  language: string;
  difficulty: Opportunity["difficulty"];
};
export type Draft = Spec & {
  id: string;
  issue: string;
  mode: BountyMode;
  slots: number;
  reward: string;
  duration: number;
};
export type Saved = { draft: Draft; step: number; saved: string };
export type RequestInput = {
  issue: string;
  why: string;
  impact: string;
  reward: string;
};
export type Receipt = {
  /** Atomic simulated provider response. Legacy events have no recorded time. */
  respondedAt?: number;
  draft: Draft;
  reference: string;
  state: Outcome;
  id: string;
};
export type Lifecycle = {
  approval: Consent;
  bounty: Funded["bounty"]["state"];
  funding: Outcome;
  claim: Claim["state"] | "none" | "offered";
  submission: Submission["state"] | "none";
  settlement: Settlement["state"] | "none";
  refund: Refund["state"] | "none";
  dispute: Dispute["state"] | "none";
};
export const personas = [
  "Ada",
  "Lin",
  "At limit",
  "Unverified",
  "Restricted",
] as const;
export type Actor = (typeof personas)[number];
export type Action =
  "claim" | "withdraw" | "join" | "leave" | "offer" | "accept" | "expire";
export type Seat = {
  id: string;
  actor: Actor;
  state: Lifecycle["claim"];
  version: number;
  until: number;
};
export type Eligibility = {
  code:
    | "available"
    | "unavailable"
    | "verification"
    | "limit"
    | "restricted"
    | "participating"
    | "queue"
    | "waiting"
    | "offer"
    | "reserved";
  reason: string;
  action?: Action;
};
export type Scenario = "normal" | "expired" | "cancelled" | "dispute";
export interface WorkflowService {
  needsRecovery(): boolean;
  governance(): import("./maintainer").Governance;
  decide(input: import("./maintainer").DecisionInput): void;
  propose(draft: Draft): void;
  proposals(): import("./maintainer").Proposal[];
  portfolio(): import("./funder").Portfolio;
  memberships(): import("./hunter").Participation[];
  submit(input: import("./hunter").Input): string;
  catalog(): Opportunity[];
  sources(): Source[];
  consent(source: Source): Consent;
  specification(o: Funded): Spec;
  drafts(): Saved[];
  save(draft: Draft, step: number): Saved;
  remove(id: string): void;
  validate(draft: Draft, step: number): Record<string, string>;
  receipt(id: string): Receipt | undefined;
  fund(draft: Draft, acceptedVersion: number, outcome: Outcome): Receipt;
  request(input: RequestInput): string;
  eligibility(id: string, actor: Actor, scenario?: Scenario): Eligibility;
  participate(
    id: string,
    actor: Actor,
    action: Action,
    version: number,
    scenario?: Scenario,
  ): void;
  queue(id: string): (Omit<Seat, "actor"> & { actor: string })[];
  lifecycle(o: Funded, actor: Actor, scenario: Scenario): Lifecycle;
}
export class WorkflowError extends Error {
  readonly code:
    "invalid" | "duplicate" | "blocked" | "storage" | "missing" | "retry";
  constructor(code: WorkflowError["code"], message: string) {
    super(message);
    this.code = code;
  }
}
export const paths = {
  funded: "bounties",
  discover: "issues",
  requested: "requests",
  practice: "practice",
};
export const detailPath = (o: Opportunity) => "/" + paths[o.kind] + "/" + o.id;
