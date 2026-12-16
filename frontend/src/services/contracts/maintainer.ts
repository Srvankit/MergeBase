import type { Consent, Draft, Source, Spec } from "./workflows";
import type { Attempt } from "./hunter";
export type DecisionKind =
  | "Granted"
  | "Denied"
  | "Revoked"
  | "Changes requested"
  | "Accepted"
  | "Rejected";
export type DecisionInput = {
  target: string;
  repository: string;
  version: number;
  kind: DecisionKind;
  summary: string;
  findings: string;
  confirmed: boolean;
  compliant: boolean;
};
export type Decision = DecisionInput & {
  id: string;
  at: number;
  actor: string;
  issue: string;
  listing: string;
  revision?: string;
  claim?: string;
};
export type Proposal = {
  id: string;
  draft: Draft;
  by: string;
  at: number;
  status: Consent;
};
export type Review = {
  subject?: string;
  claim: string;
  author: string;
  version: number;
  entered: number;
  state: string;
  attempts: Attempt[];
  conflict: boolean;
};
export type ManagedIssue = {
  source: Source;
  spec?: Spec;
  approval: Consent;
  proposal?: Proposal;
  participants: Review[];
  queue: number;
  conflict: boolean;
  now: number;
};
export type ManagedRepository = {
  id: string;
  name: string;
  issues: ManagedIssue[];
};
export type Governance = {
  repositories: ManagedRepository[];
  decisions: Decision[];
  today: number;
  readonly: boolean;
};
export interface MaintainerService {
  read(): Governance;
  decide(input: DecisionInput): void;
  preference(): string;
  select(id: string): void;
}
