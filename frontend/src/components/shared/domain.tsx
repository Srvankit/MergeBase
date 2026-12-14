import type {
  Bounty,
  BountyMode,
  FundingTransaction,
  GitHubAccount,
  Issue,
  Money,
  Repository,
  RepositoryTrustLevel,
  Reputation,
  UtcTimestamp,
} from "@/types/domain";
import { Badge, Avatar, Card } from "@/components/ui/core";
import { BookMarked, Clock, GitBranch, BadgeCheck, Medal } from "lucide-react";
import { formatMoney } from "@/lib/money";
export function Currency({ value }: { value: Money }) {
  return (
    <span className="amount">
      {formatMoney(value)} <span className="meta">{value.currency}</span>
    </span>
  );
}
export function Reward({ value }: { value: Money }) {
  return (
    <span className="text-xl text-primary">
      <Currency value={value} />
    </span>
  );
}
type Status = FundingTransaction["state"];
export function TransactionStatus({ state }: { state: Status }) {
  return (
    <Badge
      tone={
        state === "confirmed"
          ? "success"
          : state === "pending"
            ? "warning"
            : "error"
      }
    >
      {state}
    </Badge>
  );
}
export function FundingStatus({ state }: { state: Status }) {
  return (
    <span className="row gap-2">
      Funding <TransactionStatus state={state} />
    </span>
  );
}
export function Sandbox() {
  return <Badge tone="warning">Sandbox · Sample</Badge>;
}
export function PaymentStatus({
  state,
  value,
}: {
  state: Status;
  value: Money;
}) {
  return (
    <div className="row">
      <Sandbox />
      <Currency value={value} />
      <FundingStatus state={state} />
    </div>
  );
}
export function ModeBadge({ mode }: { mode: BountyMode }) {
  return <Badge tone="information">{mode.replaceAll("-", " ")}</Badge>;
}
export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  return <Badge>{difficulty}</Badge>;
}
export function ClaimAvailability({ text }: { text: string }) {
  return <Badge tone="primary">{text}</Badge>;
}
export function Deadline({ at }: { at: UtcTimestamp }) {
  return (
    <time className="row gap-1 caption" dateTime={at}>
      <Clock size={14} aria-hidden />
      Due{" "}
      {new Date(at).toLocaleDateString("en-GB", {
        dateStyle: "medium",
        timeZone: "UTC",
      })}{" "}
      UTC
    </time>
  );
}
export function Tags({ items }: { items: string[] }) {
  return (
    <div className="row gap-2">
      {items.map((t) => (
        <Badge key={t}>{t}</Badge>
      ))}
    </div>
  );
}
export function TrustBadge({ trust }: { trust: RepositoryTrustLevel }) {
  return (
    <Badge tone={trust === "verified" ? "success" : "foreground"}>
      Trust · {trust}
    </Badge>
  );
}
export function RepositoryIdentity({ fullName }: Pick<Repository, "fullName">) {
  return (
    <span className="row gap-2 font-mono">
      <BookMarked aria-hidden size={16} />
      {fullName}
    </span>
  );
}
export function Activity({ text }: { text: string }) {
  return (
    <span className="row gap-1 caption">
      <GitBranch size={14} aria-hidden />
      {text}
    </span>
  );
}
export function RepositoryMetadata({
  repository,
  activity,
}: {
  repository: Pick<Repository, "trust" | "fullName">;
  activity: string;
}) {
  return (
    <div className="row">
      <RepositoryIdentity {...repository} />
      <TrustBadge trust={repository.trust} />
      <Activity text={activity} />
    </div>
  );
}
export function IssueReference({
  number,
  title,
}: Pick<Issue, "title"> & { number: number }) {
  return (
    <span>
      {title} <span className="meta">#{number}</span>
    </span>
  );
}
export function ReputationBadge({ level }: Pick<Reputation, "level">) {
  return (
    <Badge tone="primary">
      {level === null ? "Unrated" : "Level " + level}
    </Badge>
  );
}
export function VerifiedContribution() {
  return (
    <Badge tone="success">
      <BadgeCheck size={14} aria-hidden />
      Verified contribution
    </Badge>
  );
}
export function Achievement({ text }: { text: string }) {
  return (
    <Badge tone="warning">
      <Medal size={14} aria-hidden />
      {text}
    </Badge>
  );
}
export function DeveloperIdentity({
  name,
  login,
}: Pick<GitHubAccount, "login"> & { name: string }) {
  return (
    <div className="row">
      <Avatar name={name} />
      <strong>{name}</strong>
      <span className="meta">@{login}</span>
    </div>
  );
}
type Props = {
  bounty: Pick<Bounty, "mode" | "reward">;
  issue: React.ComponentProps<typeof IssueReference>;
  deadline: UtcTimestamp;
  availability: string;
  tags: string[];
  difficulty: string;
  funding: Status;
} & React.ComponentProps<typeof RepositoryMetadata>;
export function BountyCard({
  bounty,
  issue,
  deadline,
  availability,
  tags,
  difficulty,
  funding,
  repository,
  activity,
}: Props) {
  return (
    <Card className="stack">
      <div className="row justify-between">
        <RepositoryMetadata repository={repository} activity={activity} />
        <Reward value={bounty.reward} />
      </div>
      <h3 className="section-title">
        <IssueReference {...issue} />
      </h3>
      <Tags items={tags} />
      <div className="row border-t pt-4">
        <FundingStatus state={funding} />
        <ModeBadge mode={bounty.mode} />
        <DifficultyBadge difficulty={difficulty} />
        <ClaimAvailability text={availability} />
        <Deadline at={deadline} />
      </div>
    </Card>
  );
}
