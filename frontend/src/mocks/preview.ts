import type { Money, UtcTimestamp } from "@/types/domain";
export const milestone = { code: "F01", title: "Design system" } as const;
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
  transactions: [
    { reference: "TX-204", state: "confirmed" as const },
    { reference: "TX-205", state: "pending" as const },
    { reference: "TX-206", state: "failed" as const },
  ],
};
