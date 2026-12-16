import type { User, GitHubAccount } from "../../types/domain";
import type { Actor } from "./workflows";
export const roles = [
  "Hunter",
  "Funder",
  "Maintainer",
  "Learner",
  "Company",
] as const;
export type Role = (typeof roles)[number];
export type Capability = "workspace" | "proposal" | "participate";
export type Demo = "ada" | "lin" | "studio" | "restricted";
export type Access = "public" | "session" | "onboarded" | Capability;
export type Stage =
  | "Welcome"
  | "Roles"
  | "GitHub"
  | "Profile"
  | "Skills"
  | Role
  | "Preferences"
  | "Review";
export type Connection = "Disconnected" | "Connected" | "Cancelled" | "Failed";
export type Progress = {
  publication?: import("./profile").Publication;
  name: string;
  handle: string;
  bio: string;
  headline: string;
  link: string;
  experience: string;
  objectives: string[];
  roles: Role[];
  skills: string[];
  interests: string[];
  answers: Record<string, string>;
  company: string;
  active: Role | null;
  notifications: boolean;
  visible: boolean;
  recruiters: boolean;
  stage: Stage;
  complete: boolean;
};
export type Account = Pick<User, "id"> & {
  key: Demo;
  status: "active" | "restricted";
  profile: Progress;
  connection: Connection;
  github?: GitHubAccount;
  available: readonly Role[];
  grants: readonly Capability[];
  verification: {
    email: "Simulated" | "Not verified";
    repository: "Not verified" | "Pending";
    company: "Not verified";
    financial: "Verification required";
  };
};
export type Session =
  | { state: "loading" | "out" | "expired" | "error" }
  | { state: "active" | "incomplete" | "restricted"; account: Account };
export type Scope = {
  owner: Demo | "guest";
  actor: Actor;
  hunter?: boolean;
  funder?: boolean;
  maintainer?: boolean;
  write: boolean;
  participate: boolean;
};
export interface IdentityService {
  current(): Session;
  capture(): () => boolean;
  subscribe(fn: () => void): () => void;
  hasRegistration(): boolean;
  start(id: Demo): void;
  register(name: string, handle: string): void;
  save(data: Progress): void;
  finish(): void;
  switchRole(role: Role): void;
  connect(state: Connection): void;
  end(): void;
  expire(): void;
  restore(): void;
  scope(): Scope;
  scenario(actor: Actor): void;
}
export class IdentityError extends Error {
  readonly code: "input" | "access" | "storage" | "conflict";
  constructor(code: IdentityError["code"], message: string) {
    super(message);
    this.code = code;
  }
}
