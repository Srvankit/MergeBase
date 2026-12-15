import type { Payment, Attempt, Participation } from "./hunter";
import type { Money, Refund } from "../../types/domain";
import type {
  Saved,
  Spec,
  Source,
  Consent,
  Outcome,
  Receipt,
} from "./workflows";
import type { Funded } from "./marketplace";

export type PublicAttempt = Pick<
  Attempt,
  "at" | "state" | "review" | "merged"
> & {
  id: string;
  verification: Attempt["checks"]["result"];
  revision: boolean;
};
export type Participant = Pick<
  Participation,
  "state" | "entered" | "version"
> & { label: string; attempts: PublicAttempt[] };
export type Sponsorship = {
  opportunity: Funded;
  people: Participant[];
  queue: number;
};
export type Portfolio = { receipts: Receipt[]; sponsored: Sponsorship[] };
export type ReturnRecord = {
  id: string;
  funding: string;
  state: Refund["state"];
  amount: Money;
  at: number;
};
/** Account-scoped read model, never a second mutable bounty. */
export type Project = {
  id: string;
  source: Source;
  spec: Spec;
  consent: Consent;
  prior?: Consent;
  at: number | null;
  state: Outcome | "Not initiated";
  reward: Money;
  receipt?: string;
  live?: Sponsorship;
  closed?: "completed" | "expired" | "cancelled";
  people: Participant[];
  settlement?: Payment;
  refund?: ReturnRecord;
};
export type Entry = {
  id: string;
  project: Project;
  type: "Funding" | "Fee" | "Settlement" | "Refund";
  at: number | null;
  state: string;
  amount: number;
};
export const categories = [
  "Cancellation",
  "Specification",
  "Participation",
  "Funding",
  "Settlement",
] as const;
export type Category = (typeof categories)[number];
export type Preview = { project: string; category: Category };
export type Snapshot = {
  projects: Project[];
  drafts: (Saved & { errors: string[] })[];
  requests: {
    source: Source;
    issue: string;
    consent: Consent;
    blocked?: string;
  }[];
  period: number;
  today: number;
  previews: Preview[];
};
export interface FunderService {
  read(): Snapshot;
  period(days: number): void;
  remove(id: string): void;
  preview(project: string, category: Category, reason: string): void;
}
