import type { PublicCard, Evidence } from "./profile";
import type { Demo } from "./identity";
export type Candidate = Pick<
  PublicCard,
  | "slug"
  | "name"
  | "headline"
  | "bio"
  | "skills"
  | "interests"
  | "learning"
  | "milestones"
  | "passport"
  | "badges"
> & {
  work?: Pick<Evidence, "repository" | "title" | "skills" | "context" | "at">[];
};
export type Organization = {
  name: string;
  industry: string;
  size: string;
  region: string;
  website: string;
  technology: string;
  goals: string;
  sponsorship: string;
  published: boolean;
};
export type Seat = "Owner" | "Recruiter" | "Viewer";
export type Tenant = {
  id: string;
  label: string;
  status:
    "Verified demo" | "Pending" | "Restricted" | "Not started" | "Unsuccessful";
  members: Partial<Record<Demo, Seat>>;
  profile?: Organization;
};
export const stages = [
  "Accepted",
  "Discussion",
  "Evaluation preview",
  "Closed",
] as const;
export type Stage = (typeof stages)[number];
export type Command =
  | { kind: "Profile"; profile: Organization; confirmed: true }
  | { kind: "Save" | "Remove" | "Compare" | "Exclude"; slug: string }
  | { kind: "Create" | "Edit"; id: string; title: string; description: string }
  | { kind: "Archive"; id: string; confirmed: true }
  | { kind: "Add member" | "Remove member"; slug: string; id: string }
  | {
      kind: "Send";
      slug: string;
      title: string;
      message: string;
      confirmed: true;
    }
  | { kind: "Accepted" | "Declined" | "Withdrawn"; id: string; confirmed: true }
  | { kind: "Move"; id: string; stage: Stage };
export type Entry = {
  id: string;
  org: string;
  actor: Demo;
  at: number;
  action: Command;
};
export type Activity = {
  id: string;
  by: string;
  at: number;
  kind: Command["kind"];
  slug?: string;
};
export type Interest = {
  id: string;
  organization: string;
  sender: string;
  title: string;
  message: string;
  slug: string;
  status: "Pending" | "Accepted" | "Declined" | "Withdrawn";
  stage: Stage | null;
  history: Activity[];
};
export type Group = {
  id: string;
  title: string;
  description: string;
  people: string[];
};
export type Board = {
  profile?: Organization;
  people: Candidate[];
  saved: string[];
  compare: string[];
  groups: Group[];
  threads: Interest[];
  events: Activity[];
};
export type Workspace = Board & {
  id: string;
  label: string;
  status: Tenant["status"];
  members: Seat[];
  seat: Seat;
  recruit: boolean;
  choices: { id: string; label: string }[];
};
export interface CompanyService {
  read(): Workspace;
  select(id: string): void;
  apply(action: Command): Workspace;
  inbox(): Interest[];
  respond(
    id: string,
    kind: "Accepted" | "Declined",
    confirmed: boolean,
  ): Interest[];
  published(id: string): Organization | null;
}
