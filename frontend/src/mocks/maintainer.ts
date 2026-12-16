import { inventory, asOf } from "./marketplace.ts";
import {
  attempt,
  fixtureReference,
  providerEvidence,
} from "../features/hunter/verification.ts";
import { day } from "../features/marketplace/presentation.ts";
import type { Participation } from "../services/contracts/hunter";
import type { Proposal } from "../services/contracts/maintainer";
import { blank, sampleSpec } from "../features/workflows/policy.ts";
// Stable mock authorization directory. No permissions derive from trust or profile fields.
export const permissions = [
  { id: "repo-101", name: "orbit-labs/relay", owner: "ada" },
  { id: "repo-102", name: "canvas-grove/iris", owner: "ada" },
  { id: "repo-103", name: "harbor-kit/tide", owner: "ada" },
  { id: "repo-104", name: "ember-forest/ash", owner: "ada" },
  { id: "repo-105", name: "polar-mesh/atlas", owner: "ada" },
  { id: "repo-108", name: "hollow-labs/mica", owner: "ada" },
  { id: "repo-107", name: "cedar-route/vale", owner: "lin" },
] as const;
permissions.forEach((p) => Object.freeze(p));
Object.freeze(permissions);
export function proposals(): Proposal[] {
  return [3, 8].map((n) => {
    const source = inventory.find((o) => o.id === "discover-" + n),
      template = inventory[n - 1];
    if (source?.kind !== "discover" || template?.kind !== "funded")
      throw Error("Missing consent fixture");
    return {
      id: "proposal-demo-" + n,
      by: "Example sponsor " + n,
      at: Date.parse(asOf) - day,
      status: "Pending",
      draft: {
        ...blank("demo-" + n),
        ...sampleSpec({ ...template, ...source, kind: "funded" }),
        issue: source.id,
        reward: n === 3 ? "425" : "640",
      },
    };
  });
}
// Inspect one already counted participant per selected listing. Never allocate another seat.
type ExampleSeat = Omit<Participation, "actor"> & {
  actor: string;
  owner?: never;
};
export function reviews(): ExampleSeat[] {
  return [
    [4, 705, 10],
    [13, 704, 21],
    [22, 703, 17],
    [24, 701, 30],
    [21, 702, 0],
    [12, 705, 15],
    [25, 702, 78],
  ].map(([n, scenario, hours]) => {
    const o = inventory[n! - 1];
    if (o?.kind !== "funded" || !o.participants)
      throw Error("Missing participant");
    const at = Date.parse(asOf) - hours! * 3600000;
    const p: ExampleSeat = {
      claim: "m" + n,
      id: o.id,
      actor: "Contributor " + n,
      state: "active",
      version: 1,
      entered: Math.max(Date.parse(o.created), at - 3600000),
      claimed: Math.max(Date.parse(o.created), at - 3600000),
      until: at + 6 * day,
      attempts: [],
    };
    const input = {
      claim: p.claim,
      version: 1,
      reference: fixtureReference(o, p.claim, scenario!),
      previous: null,
      summary: "Isolate the failing case and preserve the public API.",
      tests: "Boundary regression and existing unit suite",
      docs: "Updated the usage guide",
    };
    p.attempts.push(attempt(o, p, input, at));
    if (n === 12) {
      const a = p.attempts[0]!;
      a.review = "Changes requested";
      a.feedback = "Cover the keyboard regression in the menu suite.";
      p.attempts.push(
        attempt(
          o,
          p,
          {
            ...input,
            previous: a.id,
            updatedFrom: a.revisionId,
            summary:
              "Added a keyboard regression and documented focus restoration.",
          },
          at + 3600000,
        ),
      );
    }
    for (const a of p.attempts) {
      const pending = a.checks.ci === "Unknown",
        failed = a.checks.ci === "Failed";
      // Explicit fixture schedule, independent of submission and review dates.
      const schedule: Record<string, [string, string]> = {
        "m4-r1": ["2026-12-14T02:10Z", "2026-12-14T02:25Z"],
        "m12-r2": ["2026-12-13T22:04Z", "2026-12-13T22:21Z"],
      };
      const times = schedule[a.id];
      if (times)
        a.checks.evidence = providerEvidence(
          o,
          a,
          p.actor,
          Date.parse(times[0]),
          Date.parse(times[1]),
        );
      a.checks.requiredJobs = [
        "Build",
        "Unit tests",
        "Integration",
        "Lint",
        "Type check",
      ];
      a.checks.jobs = {
        Build: "Passed",
        "Unit tests": failed ? "Failed" : pending ? "Pending" : "Passed",
        Integration: failed ? "Skipped" : pending ? "Pending" : "Passed",
        Lint: "Passed",
        "Type check": "Passed",
      };
    }
    return p;
  });
}
