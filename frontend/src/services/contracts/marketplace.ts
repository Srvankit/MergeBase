import type {
  Bounty,
  Issue,
  Money,
  Repository,
  UtcTimestamp,
  FundingTransaction,
} from "../../types/domain";
export const categories = [
  "funded",
  "discover",
  "requested",
  "practice",
  "saved",
  "recent",
] as const;
export type Category = (typeof categories)[number];
export const levels = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
] as const;
export const modes = {
  "open-race": "Open Race",
  "exclusive-assignment": "Exclusive Assignment",
  "limited-competition": "Limited Competition",
};
export type Availability =
  "Available" | "Limited" | "Full" | "Queue" | "Expired";
type Base = {
  readonly id: string;
  title: string;
  description: string;
  difficulty: (typeof levels)[number];
  tech: string[];
  language: string;
  labels: string[];
  created: UtcTimestamp;
  updated: UtcTimestamp;
};
type Source = {
  repo: Pick<Repository, "fullName" | "trust">;
  issue: Pick<Issue, "id" | "state"> & { number: number };
  maintainer: string;
  reliability: "Established" | "Unrated";
  activity: UtcTimestamp;
};
export type Funded = Base &
  Source & {
    kind: "funded";
    bounty: Pick<Bounty, "id" | "mode" | "reward" | "issueId" | "state">;
    funding: FundingTransaction["state"];
    consent: "Verified";
    deadline: UtcTimestamp;
    simulatedAt?: UtcTimestamp;
    availability: Availability;
    participants: number;
    capacity: number | null;
  };
export type Opportunity =
  | Funded
  | (Base & Source & { kind: "discover"; requirements: string })
  | (Base &
      Source & {
        kind: "requested";
        amount?: Money;
        interest: number;
        status: "Open request" | "Under discussion";
      })
  | (Base & {
      kind: "practice";
      track: string;
      hours: number;
      objective: string;
    });
export const fields = {
  tech: "Technology",
  difficulty: "Difficulty",
  mode: "Competition",
  availability: "Claim availability",
  deadline: "Deadline",
  trust: "Repository trust",
  fresh: "Issue freshness",
  language: "Language",
  labels: "Labels",
  repo: "Repository",
  reliability: "Maintainer history",
  currency: "Currency",
};
export type Field = keyof typeof fields;
export const keys = Object.keys(fields) as Field[];
export type Options = Record<Field, string[]>;
export const sorting = {
  relevance: "Relevance",
  newest: "Newest",
  updated: "Recently updated",
  high: "Highest reward",
  low: "Lowest reward",
  ending: "Deadline approaching",
  difficulty: "Difficulty ↑",
  recent: "Last viewed",
};
export type Sort = keyof typeof sorting;
export type Query = {
  category: Category;
  q: string;
  filters: Partial<Options>;
  min?: number;
  max?: number;
  sort: Sort;
  page: number;
  size: number;
  view?: "grid" | "list";
  demo?: "loading" | "error";
};
export type Library = {
  saved: string[];
  recent: string[];
  view: "grid" | "list";
};
export type Results = {
  items: Opportunity[];
  total: number;
  page: number;
  size: number;
  pages: number;
  counts: Record<Category, number>;
  facets: Record<Field, Record<string, number>>;
  asOf: UtcTimestamp;
};
export interface MarketplaceService {
  readonly categories: readonly Category[];
  readonly options: Options;
  browse(query: Query, library: Library): Promise<Results>;
  summary(id: string): Promise<Opportunity | undefined>;
}
export interface LibraryService {
  read(): Library;
  write(value: Library): boolean;
}
