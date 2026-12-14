// Draft read models. Adapters validate branded primitives before constructing them.
export type Id<T extends string> = string & { readonly __entity: T };
export type UtcTimestamp = `${string}T${string}Z`;
export type Money = Readonly<{
  minorUnits: number & { readonly __safeInteger: true };
  currency: string & { readonly __iso4217: true };
}>;
interface Entity<T extends string> {
  readonly id: Id<T>;
  readonly createdAt: UtcTimestamp;
}
export interface GitHubAccount {
  readonly id: Id<"github-user">;
  login: string;
}
export interface User extends Entity<"user"> {
  github: GitHubAccount;
}
export type RepositoryTrustLevel = "unknown" | "unverified" | "verified";
export interface Repository extends Entity<"repository"> {
  readonly githubId: Id<"github-repository">;
  fullName: string;
  trust: RepositoryTrustLevel;
}
export interface Issue extends Entity<"issue"> {
  repositoryId: Repository["id"];
  readonly githubId: Id<"github-issue">;
  title: string;
  state: "open" | "closed";
}
export interface BountySpecification {
  description: string;
  acceptanceCriteria: readonly string[];
}
export type BountyMode =
  "open-race" | "exclusive-assignment" | "limited-competition";
export interface Bounty extends Entity<"bounty"> {
  issueId: Issue["id"];
  specification: BountySpecification;
  mode: BountyMode;
  reward: Money;
  state: "draft" | "active" | "expired" | "cancelled" | "completed";
}
export interface Claim extends Entity<"claim"> {
  userId: User["id"];
  bountyId: Bounty["id"];
  expiresAt: UtcTimestamp;
  state: "waiting" | "active" | "expired" | "released" | "completed";
}
export interface PullRequest extends Entity<"pull-request"> {
  readonly githubId: Id<"github-pr">;
  repositoryId: Repository["id"];
  state: "open" | "merged" | "closed";
}
export interface Submission extends Entity<"submission"> {
  claimId: Claim["id"];
  pullRequestId: PullRequest["id"];
  state: "submitted" | "under-review" | "accepted" | "rejected";
}
export interface FundingTransaction extends Entity<"funding"> {
  bountyId: Bounty["id"];
  funderId: User["id"];
  amount: Money;
  state: "pending" | "confirmed" | "failed";
}
export interface Settlement extends Entity<"settlement"> {
  bountyId: Bounty["id"];
  submissionId: Submission["id"];
  amount: Money;
  state: "candidate" | "authorized" | "settled" | "failed";
}
export interface Refund extends Entity<"refund"> {
  fundingId: FundingTransaction["id"];
  amount: Money;
  state: "requested" | "approved" | "refunded" | "declined" | "failed";
}
export interface Dispute extends Entity<"dispute"> {
  bountyId: Bounty["id"];
  state: "open" | "investigating" | "resolved";
}
export interface Notification extends Entity<"notification"> {
  recipientId: User["id"];
  message: string;
  readAt: UtcTimestamp | null;
}
export interface Reputation {
  readonly userId: User["id"];
  level: number | null;
  assessedAt: UtcTimestamp;
}
