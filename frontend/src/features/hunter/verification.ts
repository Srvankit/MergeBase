import type {
  Attempt,
  Input,
  Checks,
  Participation,
} from "../../services/contracts/hunter";
import type { Funded } from "../../services/contracts/marketplace";
import { WorkflowError } from "../../services/contracts/workflows.ts";
export const reference = (o: Funded, n = 701) =>
  "https://github.com/" + o.repo.fullName + "/pull/" + n;
const claimIndex = (claim: string) =>
  Number(claim.slice(1)) + (claim.startsWith("m") ? 10000 : 0);
// Allocate a distinct block of synthetic PR numbers to each immutable claim.
export const fixtureReference = (o: Funded, claim: string, scenario: number) =>
  reference(o, claimIndex(claim) * 1000 + scenario);
export function identities(url: string, id: string, revision: number) {
  const pullId = url.toLowerCase();
  return {
    pullId,
    revisionId: pullId + "@demo-" + revision,
    verificationId: "check-" + id,
  };
}
export function invalid(message: string): never {
  throw new WorkflowError("invalid", message);
}
export function verify(
  o: Funded,
  p: Omit<Participation, "actor">,
  input: Input,
  now: number,
): Checks {
  if (
    !input ||
    input.claim !== p.claim ||
    p.state !== "active" ||
    p.version !== 1 ||
    input.version !== p.version ||
    now >= Date.parse(o.deadline) ||
    now >= p.until ||
    o.bounty.state !== "active" ||
    o.funding !== "confirmed"
  )
    invalid("An eligible active claim and specification v1 are required.");
  const previous = p.attempts.at(-1);
  if (
    input.previous !== (previous?.id ?? null) ||
    (previous && previous.review !== "Changes requested")
  )
    invalid("This submission is no longer open for edits.");
  if (
    Object.keys(input).some(
      (k) =>
        ![
          "claim",
          "version",
          "previous",
          "reference",
          "summary",
          "tests",
          "docs",
          "updatedFrom",
        ].includes(k),
    ) ||
    [input.summary, input.tests, input.docs].some(
      (v) => typeof v !== "string" || !v.trim() || v.length > 600,
    )
  )
    invalid("Complete all three notes using 1–600 characters each.");
  const url = input.reference;
  if (
    typeof url !== "string" ||
    url.length > 200 ||
    !/^https:\/\/github\.com\/[a-z0-9-]+\/[a-z0-9_.-]+\/pull\/[1-9]\d{0,8}$/i.test(
      url,
    ) ||
    /\s/.test(url) ||
    url.split("/")[4]!.match(/^\.+$/)
  )
    invalid(
      "Use an HTTPS GitHub pull request URL with a positive number and no query.",
    );
  const same = previous?.pullId === url.toLowerCase();
  if (same) {
    if (input.updatedFrom !== previous.revisionId)
      invalid("Acknowledge the latest simulated commit before revising.");
  } else if (
    input.updatedFrom !== undefined ||
    p.attempts.some((a) => a.pullId === url.toLowerCase())
  )
    invalid("Stale revision reference.");
  const number = Number(url.split("/").at(-1));
  const n = number - claimIndex(p.claim) * 1000;
  if (url.toLowerCase() !== reference(o, number).toLowerCase())
    invalid("The repository does not match this bounty.");
  const known = n >= 701 && n <= 708;
  return {
    repository: true,
    author: known ? n !== 706 : null,
    issue: known ? n !== 707 : null,
    spec: known ? n !== 708 : null,
    ci: !known || n === 704 ? "Unknown" : n === 703 ? "Failed" : "Passed",
    result:
      !known || n === 704
        ? "Pending"
        : n === 703 || n >= 706
          ? "Failed"
          : n === 701 && !same
            ? "Additional review"
            : "Successful",
  };
}
export function attempt(
  o: Funded,
  p: Omit<Participation, "actor">,
  input: Input,
  at: number,
): Attempt {
  const checks = verify(o, p, input, at);
  const id = p.claim + "-r" + (p.attempts.length + 1);
  const changes = checks.result === "Additional review";
  return {
    ...input,
    id,
    ...identities(
      input.reference,
      id,
      input.updatedFrom
        ? p.attempts.filter((a) => a.pullId === input.reference.toLowerCase())
            .length + 1
        : 1,
    ),
    at,
    checks,
    state:
      changes || checks.result === "Successful" ? "under-review" : "submitted",
    review: changes ? "Changes requested" : "Pending",
    merged:
      input.reference.toLowerCase() ===
      fixtureReference(o, p.claim, 705).toLowerCase(),
    feedback: changes
      ? "Add a regression test for the boundary case and document the expected behavior."
      : "",
  };
}

// Provider-only demonstration timeline. No dates are inferred on legacy replay.
export function providerEvidence(
  o: Funded,
  a: Attempt,
  author: string,
  verifiedAt: number,
  mergedAt?: number,
) {
  return {
    author,
    attemptId: a.id,
    claim: a.claim,
    revision: a.revisionId,
    pull: a.pullId,
    verification: a.verificationId,
    listing: o.id,
    issue: o.issue.id,
    repository: o.repo.fullName,
    version: a.version,
    verifiedAt,
    ...(mergedAt === undefined ? {} : { mergedAt }),
  };
}
