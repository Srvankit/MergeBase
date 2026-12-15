import { inventory, asOf } from "./marketplace.ts";
import { day } from "../features/marketplace/presentation.ts";
import { sampleSpec, usd } from "../features/workflows/policy.ts";
import { reference, identities } from "../features/hunter/verification.ts";
import type { Work, Payment, Attempt } from "../services/contracts/hunter";
import type { Id, UtcTimestamp } from "../types/domain";
// Closed, fictional work with distinct historical issue and bounty identities.
export function archive(): Work[] {
  const today = Date.parse(asOf);
  return [2, 4, 6, 10, 11, 16, 22, 27, 38, 57, 83, 1, 5, 13, 18, 23].map(
    (days, i) => {
      const source = inventory[i]!;
      if (source.kind !== "funded") throw Error("Missing archive source");
      const at = today - days * day,
        claim = "h" + (i + 1),
        id = "archive-" + claim;
      const issueId = id as Id<"issue">;
      const amount = usd(
        [
          32000, 18000, 45000, 12500, 26000, 39000, 21000, 55000, 27000, 35000,
          40000, 24000, 38000, 20000, 17500, 11000,
        ][i]!,
      );
      const date = (offset: number) =>
        new Date(at + offset * day).toISOString() as UtcTimestamp;
      const o = {
        ...source,
        id,
        title: "Regression coverage · " + source.title,
        created: date(-8),
        updated: date(0),
        activity: date(0),
        deadline: date(-1),
        availability: "Expired" as const,
        issue: {
          ...source.issue,
          id: issueId,
          number: 900 + i,
          state: "closed" as const,
        },
        bounty: {
          ...source.bounty,
          id: id as Id<"bounty">,
          issueId,
          reward: amount,
          state: "completed" as const,
        },
      };
      const accepted = i !== 15;
      const a: Attempt = {
        id: claim + "-r1",
        ...identities(reference(o, 900 + i), claim + "-r1", 1),
        previous: null,
        claim,
        version: 1,
        at: at - 2 * day,
        reference: reference(o, 900 + i),
        summary: o.title,
        tests: "Boundary regression suite",
        docs: "Updated usage example",
        state: accepted ? "accepted" : "rejected",
        review: accepted ? "Accepted" : "Rejected",
        merged: accepted,
        feedback: accepted
          ? "Regression suite and usage notes reviewed."
          : "The patch changed the public interface.",
        checks: {
          result: "Successful",
          author: true,
          issue: true,
          spec: true,
          repository: true,
          ci: "Passed",
        },
      };
      const payment: Payment | undefined = accepted
        ? {
            id: "SIM-" + claim,
            submission: a.id,
            amount,
            at,
            state:
              i < 11
                ? "settled"
                : i === 12
                  ? "authorized"
                  : i === 13
                    ? "failed"
                    : "candidate",
            payout:
              i < 11
                ? "Completed"
                : i === 12
                  ? "Pending"
                  : i === 13
                    ? "Failed"
                    : "Not initiated",
            disputed: i === 14,
          }
        : undefined;
      return {
        claim,
        id,
        actor: "Ada",
        state: "completed",
        version: 1,
        entered: at - 6 * day,
        claimed: at - 6 * day,
        until: at + day,
        attempts: [a],
        opportunity: o,
        spec: sampleSpec(o),
        position: 0,
        now: today,
        eligibility: { code: "unavailable", reason: "Archived" },
        archive: true,
        payment,
      };
    },
  );
}
