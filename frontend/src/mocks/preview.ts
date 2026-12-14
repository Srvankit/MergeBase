import type { Money, UtcTimestamp } from "@/types/domain";
export const milestone = { code: "F02", title: "Public preview" } as const;
export const example = {
  repository: { fullName: "orbit-labs/relay", trust: "verified" as const },
  issue: { title: "Preserve request headers across retries", number: 284 },
  bounty: {
    mode: "open-race" as const,
    reward: { currency: "USD", minorUnits: 75000 } as Money,
  },
  deadline: "2027-01-18T12:00:00Z" as UtcTimestamp,
  tags: ["TypeScript", "HTTP", "Node.js"],
  people: ["Mira Chen", "Dev Patel", "Sam Rivera"],
  developer: { name: "Mira Chen", login: "mirac", level: 3 },
  activity: "Commit on 12 Dec",
  availability: "Claims open",
  difficulty: "Intermediate",
  achievement: "First review",
  funding: "confirmed" as const,
  pull: 316,
  opportunities: [
    {
      kind: "Discover",
      number: 92,
      title: "Explain retry limits in the CLI guide",
      tags: ["Markdown", "CLI"],
    },
    {
      kind: "Requested",
      number: 143,
      title: "Add a test harness for offline clients",
      tags: ["Python", "Testing"],
    },
    {
      kind: "Practice",
      number: 17,
      title: "Write a failing test for a timeout",
      tags: ["TypeScript", "Testing"],
    },
  ],
  history: [
    "Documented retry limits",
    "Added timeout coverage",
    "Preserved request headers",
  ],
  courses: [
    {
      title: "Branch basics",
      task: "Create a topic branch and commit a fix.",
      progress: 75,
    },
    {
      title: "Testing retries",
      task: "Reproduce a timeout in a small test.",
      progress: 40,
    },
    {
      title: "Review etiquette",
      task: "Respond to a request for changes.",
      progress: 20,
    },
  ],
  transactions: [
    { reference: "TX-204", state: "confirmed" as const },
    { reference: "TX-205", state: "pending" as const },
    { reference: "TX-206", state: "failed" as const },
  ],
};
