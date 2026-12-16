import type { Attempt } from "../../services/contracts/hunter";
import type {
  Governance,
  ManagedIssue,
  Review,
} from "../../services/contracts/maintainer";
import { policy } from "../workflows/policy.ts";
export const deadline = (a: Attempt) => a.at + policy.reviewHours * 3600000;
export function eligible(i: ManagedIssue, p: Review, a: Attempt) {
  return (
    a.review === "Pending" && a.state === "under-review" && supported(i, p, a)
  );
}
export function supported(i: ManagedIssue, p: Review, a: Attempt) {
  const c = a.checks,
    e = c.evidence,
    current = p.attempts.at(-1),
    o = i.source;
  if (!e || e.mergedAt === undefined || o.kind !== "funded") return false;
  const end = Date.parse(o.deadline);
  return (
    e.author === p.author &&
    e.attemptId === a.id &&
    e.claim === p.claim &&
    e.revision === a.revisionId &&
    e.pull === a.pullId &&
    e.verification === a.verificationId &&
    e.listing === o.id &&
    e.issue === o.issue.id &&
    e.repository === o.repo.fullName &&
    e.version === a.version &&
    current?.revisionId === a.revisionId &&
    a.reference.toLowerCase() === a.pullId &&
    [a.at, e.verifiedAt, e.mergedAt, i.now, end].every(Number.isSafeInteger) &&
    a.at <= e.verifiedAt &&
    e.verifiedAt <= e.mergedAt &&
    e.mergedAt <= i.now &&
    e.mergedAt < end &&
    (c.requiredJobs ?? []).every((k) => c.jobs?.[k] === "Passed") &&
    o.funding === "confirmed" &&
    i.approval === "Granted" &&
    !i.conflict &&
    !p.conflict &&
    p.state === "active" &&
    p.version === 1 &&
    a.version === p.version &&
    p.claim === a.claim &&
    p.attempts.at(-1)?.id === a.id &&
    a.at >= p.entered &&
    a.at <= i.now &&
    a.at < end &&
    a.merged &&
    c.repository &&
    c.author === true &&
    c.spec === true &&
    c.issue === true &&
    c.ci === "Passed" &&
    c.result === "Successful"
  );
}
export function projection(g: Governance, repo = "") {
  const repositories = g.repositories.filter((r) => !repo || r.id === repo);
  const issues = repositories.flatMap((r) =>
    r.issues.map((i) => ({ ...i, repo: r.id })),
  );
  const bounties = issues.filter(
    (i) =>
      i.source.kind === "funded" &&
      i.source.bounty.state === "active" &&
      Date.parse(i.source.deadline) > i.now &&
      i.source.funding === "confirmed",
  );
  const proposals = issues.filter((i) => i.proposal);
  const participants = issues.flatMap((i) =>
    i.participants.map((p) => ({ i, p })),
  );
  const reviews = participants.flatMap(({ i, p }) => {
    const a = p.attempts.at(-1);
    return a ? [{ i, p, a, due: deadline(a) }] : [];
  });
  const pending = reviews
    .filter(
      (r) =>
        r.a.review === "Pending" &&
        r.p.state === "active" &&
        !r.p.conflict &&
        !r.i.conflict &&
        r.i.approval === "Granted",
    )
    .sort((a, b) => a.due - b.due);
  const decisions = g.decisions.filter((d) => !repo || d.repository === repo);
  return {
    repositories,
    issues,
    bounties,
    proposals,
    participants,
    reviews,
    pending,
    decisions,
    changes: reviews.filter((r) => r.a.review === "Changes requested").length,
    accepted: reviews.filter((r) => r.a.state === "accepted").length,
    requests: proposals.filter((i) => i.approval === "Pending").length,
  };
}
export type BoardData = ReturnType<typeof projection>;
export type Task = BoardData["reviews"][number];
