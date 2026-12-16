import type { Project } from "../services/contracts/funder";
import type { Funded } from "../services/contracts/marketplace";
import type { Id } from "../types/domain";
import { asOf, inventory } from "./marketplace.ts";
import { day } from "../features/marketplace/presentation.ts";
import { sampleSpec, usd } from "../features/workflows/policy.ts";
export const sponsoredCatalog = Object.freeze([
  "funded-1",
  "funded-3",
  "funded-5",
]);
export function catalogProject(
  o: Funded,
  consent: Project["consent"],
  spec: Project["spec"],
): Project {
  return {
    id: o.id,
    source: o,
    spec,
    at: Date.parse(o.created),
    consent,
    state: "confirmed",
    receipt: "EX-" + o.id,
    people: [],
    reward: o.bounty.reward,
  };
}
// Supplemental scenarios never adopt F06 history or publish new listings.
export function examples(): Project[] {
  const clock = Date.parse(asOf);
  const rows: Project[] = [];
  const samples = [
    [84, 600, "settled"],
    [51, 900, "settled"],
    [24, 400, "authorized"],
    [16, 800, "candidate"],
    [12, 350, "refunded"],
    [8, 200, "requested"],
    [4, 250, "pending"],
    [3, 120, "unknown"],
    [2, 300, "failed"],
    [5, 700, "Required"],
    [4, 600, "Pending"],
    [3, 450, "Denied"],
    [1, 500, "Revoked"],
  ] as const;
  for (const [i, [days, dollars, scenario]] of samples.entries()) {
    const template = inventory[(i + 5) % 10] as Funded;
    const id = "case-" + (i + 1),
      issueId = id as Id<"issue">,
      at = clock - days * day,
      reward = usd(dollars * 100);
    const title = [
      "Isolate request cache keys",
      "Cover retry backoff",
      "Document cursor stability",
      "Improve keyboard navigation",
      "Stream build summaries",
      "Respect custom headers",
      "Refine keyboard shortcuts",
      "Track retry attempts",
      "Simplify CLI errors",
      "Document batch limits",
      "Check empty responses",
      "Add filter shortcuts",
      "Preserve Unicode names",
    ][i]!;
    const source = {
      repo: template.repo,
      maintainer: template.maintainer,
      reliability: template.reliability,
      activity: template.activity,
      created: template.created,
      updated: template.updated,
      tech: template.tech,
      language: template.language,
      difficulty: template.difficulty,
      labels: template.labels,
      id,
      title,
      description:
        "Provide regression coverage for " + title.toLowerCase() + ".",
      issue: { ...template.issue, id: issueId, number: 1801 + i },
      kind: "discover" as const,
      requirements: "Regression tests",
    };
    const spec = {
      ...sampleSpec({
        ...template,
        title,
        issue: source.issue,
        description: source.description,
      }),
      title,
    };
    const p: Project = {
      id,
      at,
      reward,
      source,
      spec,
      state: "Not initiated",
      consent: "Granted",
      people: [],
    };
    if (
      scenario === "Required" ||
      scenario === "Pending" ||
      scenario === "Denied" ||
      scenario === "Revoked"
    ) {
      p.consent = scenario;
      if (scenario !== "Required")
        p.prior = scenario === "Revoked" ? "Granted" : "Required";
    } else {
      p.receipt = "EX-" + (i + 1);
      if (
        scenario === "pending" ||
        scenario === "unknown" ||
        scenario === "failed"
      )
        p.state = scenario;
      else {
        p.state = "confirmed";
        if (scenario === "refunded" || scenario === "requested") {
          p.closed = scenario === "refunded" ? "cancelled" : "expired";
          p.refund = {
            id: "RF-" + id,
            funding: p.receipt,
            at: at + 6 * day,
            amount: reward,
            state: scenario,
          };
        } else {
          p.closed = "completed";
          p.people = [
            {
              label: "Example contributor " + (i + 1),
              state: "completed",
              version: 1,
              entered: at + day,
              attempts: [
                {
                  id: "SUB-" + id,
                  at: at + 3 * day,
                  verification: "Successful",
                  review: "Accepted",
                  merged: true,
                  state: "accepted",
                  revision: false,
                },
              ],
            },
          ];
          p.settlement = {
            id: "PAY-" + id,
            submission: "SUB-" + id,
            amount: reward,
            at: at + 5 * day,
            state: scenario,
            payout:
              scenario === "settled"
                ? "Completed"
                : scenario === "authorized"
                  ? "Pending"
                  : "Not initiated",
            disputed: false,
          };
        }
      }
    }
    rows.push(p);
  }
  return rows;
}
