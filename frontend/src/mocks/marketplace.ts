import type {
  BountyMode,
  Id,
  Money,
  RepositoryTrustLevel,
  UtcTimestamp,
} from "../types/domain";
import {
  levels,
  type Opportunity,
  type Availability,
} from "../services/contracts/marketplace.ts";
export const asOf = "2026-12-14T12:00:00.000Z";
const date = (days: number) =>
  new Date(Date.parse(asOf) + days * 86400000).toISOString() as UtcTimestamp;
const usd = (amount: number) =>
  ({ currency: "USD", minorUnits: amount * 100 }) as Money;
const projects = [
  [
    "orbit-labs/relay",
    "TypeScript",
    "Node.js",
    "HTTP",
    "request retries",
    "Preserve custom headers across retries",
    "Replay a timed-out request without dropping the caller’s headers.",
  ],
  [
    "canvas-grove/iris",
    "JavaScript",
    "React",
    "Accessibility",
    "menu focus",
    "Restore keyboard focus after closing a menu",
    "Return focus to the trigger on Escape and cover nested menus.",
  ],
  [
    "harbor-kit/tide",
    "Go",
    "Docker",
    "CLI",
    "build logs",
    "Stream build logs without buffering",
    "Keep memory bounded when the CLI receives a long build stream.",
  ],
  [
    "ember-forest/ash",
    "Rust",
    "Tokio",
    "Storage",
    "cache eviction",
    "Evict stale records from the cache",
    "Expire entries without blocking reads on the hot path.",
  ],
  [
    "polar-mesh/atlas",
    "Python",
    "FastAPI",
    "PostgreSQL",
    "cursor pagination",
    "Stabilize pagination for equal timestamps",
    "Use a unique tie-breaker and cover adjacent pages.",
  ],
  [
    "paper-crane/quill",
    "TypeScript",
    "Next.js",
    "React",
    "article previews",
    "Render code blocks in article previews",
    "Keep syntax highlighting consistent between server and browser.",
  ],
  [
    "cedar-route/vale",
    "Java",
    "Spring Boot",
    "PostgreSQL",
    "batch imports",
    "Report invalid rows during batch imports",
    "Return row numbers and keep valid records in their original order.",
  ],
  [
    "hollow-labs/mica",
    "Python",
    "Django",
    "SQLite",
    "CSV exports",
    "Keep Unicode intact in CSV exports",
    "Round-trip multilingual names through the export pipeline.",
  ],
  [
    "cosmo-bay/flare",
    "JavaScript",
    "Vue",
    "CSS",
    "theme switching",
    "Respect system contrast settings",
    "Update focus outlines when the operating system changes contrast.",
  ],
  [
    "silver-maple/kite",
    "Go",
    "gRPC",
    "Tracing",
    "trace propagation",
    "Carry trace IDs across worker boundaries",
    "Connect background work to its parent span without leaking context.",
  ],
] as const;
const maintainers = [
  "aria-demo",
  "niko-demo",
  "ren-demo",
  "tala-demo",
  "jo-demo",
  "sora-demo",
  "dev-demo",
  "luc-demo",
  "mei-demo",
  "ivo-demo",
];
// Provisional fixture configuration only. Production policy belongs to the server.
export const sampleLimits = { version: 1, defaultSlots: 3, maximumSlots: 5 };
const rewards = [750, 320, 1450, 950, 500, 250, 1200, 450, 625, 800];
const modes: BountyMode[] = [
  "open-race",
  "exclusive-assignment",
  "limited-competition",
];
const trust: RepositoryTrustLevel[] = ["verified", "unknown", "unverified"];
function make(kind: Opportunity["kind"], i: number): Opportunity {
  const index = i % projects.length,
    group = Math.floor(i / projects.length);
  const [fullName, language, framework, skill, topic, fix, details] =
    projects[index]!;
  const id = kind + "-" + (i + 1);
  const title = [
    fix,
    "Add regression tests for " + topic,
    "Document edge cases in " + topic,
    "Improve diagnostics for " + topic,
  ][group]!;
  const description = [
    details,
    "Reproduce a failure in " + topic + " and cover the recovery path.",
    "Add a minimal example and explain common mistakes in " + topic + ".",
    "Explain how to recover from errors in " + topic + ".",
  ][group]!;
  const age = (i * 7 + group) % 39;
  const base = {
    id,
    title,
    description,
    tech: [language, framework, skill],
    language,
    labels: [
      ["bug", "testing", "documentation", "enhancement"][group]!,
      i % 3 ? "help wanted" : "good first issue",
    ],
    difficulty: levels[(index + group) % 4]!,
    created: date(-age - 1),
    updated: date(-Math.floor(age / 2)),
  };
  if (kind === "practice")
    return {
      ...base,
      kind,
      title: (group ? "Write a test for " : "Debug ") + topic,
      track: group ? "Testing" : "Debugging",
      objective: group
        ? "Reproduce a failure with a small fixture and assert the fix."
        : "Trace the failing code path and explain a minimal correction.",
      hours: 1 + (i % 5),
    };
  const num =
    284 +
    { funded: 0, discover: 100, requested: 200 }[kind] +
    group * 13 +
    index;
  const issueId = ("issue-" + id) as Id<"issue">;
  const source = {
    ...base,
    repo: { fullName, trust: trust[index % 3]! },
    issue: { id: issueId, number: num, state: "open" as const },
    maintainer: maintainers[index]!,
    reliability:
      index % 3 === 1 ? ("Unrated" as const) : ("Established" as const),
    activity: date(-Math.min(index % 6, Math.floor(age / 2))),
  };
  if (kind === "discover")
    return {
      ...source,
      kind,
      title:
        [
          "Reproduce a failure in ",
          "Expand example coverage for ",
          "Clarify setup for ",
          "Track performance of ",
        ][group] + topic,
      requirements:
        group === 2
          ? "Include a runnable example."
          : "Include a regression test and reproduction steps.",
    };
  const amount = usd(rewards[index]! + group * 125);
  if (kind === "requested")
    return {
      ...source,
      kind,
      title:
        (group ? "Sponsor integration tests for " : "Fund improvements to ") +
        topic,
      amount: i % 5 === 4 ? undefined : amount,
      interest: 3 + ((i * 13) % 61),
      status: i % 2 ? "Under discussion" : "Open request",
    };
  const mode = modes[i % 3]!;
  const capacity =
    mode === "open-race"
      ? null
      : mode === "exclusive-assignment"
        ? 1
        : Math.min(sampleLimits.defaultSlots, sampleLimits.maximumSlots);
  const participants =
    capacity === null ? 2 + (i % 8) : Math.floor(i / 3) % (capacity + 1);
  const availability: Availability =
    participants === capacity
      ? Math.floor(i / 3) % 4 === 3
        ? "Queue"
        : "Full"
      : capacity !== null && capacity > 1 && participants === capacity - 1
        ? "Limited"
        : "Available";
  return {
    ...source,
    kind,
    created: date(-(i % 5)),
    updated: date(-(i % 3 > i % 5 ? 0 : i % 3)),
    activity: date(0),
    bounty: {
      id: id as Id<"bounty">,
      mode,
      issueId,
      reward: amount,
      state: "active",
    },
    consent: "Verified",
    funding: "confirmed",
    deadline: date(1 + ((i * 5) % 14)),
    participants,
    capacity,
    availability,
  };
}
export const inventory = (
  ["funded", "discover", "requested", "practice"] as const
).flatMap((kind, n) =>
  Array.from({ length: n < 2 ? 40 : 20 }, (_, i) => make(kind, i)),
);
