export const fields = {
  learning: "Public learning summary",
  milestones: "Public learning achievements",
  education: "Passport learning summary",
  bio: "Biography",
  interests: "Technical interests",
  skills: "Self-reported skills",
  history: "Accepted contribution history",
  badges: "Achievement previews",
  passport: "Contribution Passport",
  connection: "Simulated GitHub association",
  financial: "Eligible settlement count only",
} as const;
export type Publication = Record<keyof typeof fields, boolean> & {
  version: 1;
  featured: string[];
};
export const defaults = (): Publication => ({
  version: 1,
  learning: false,
  milestones: false,
  education: false,
  bio: false,
  interests: false,
  skills: false,
  history: false,
  badges: false,
  passport: false,
  connection: false,
  financial: false,
  featured: [],
});
export function validPublication(p: Publication) {
  return (
    !!p &&
    p.version === 1 &&
    Object.keys(p).every((k) => Object.hasOwn(defaults(), k)) &&
    Object.keys(fields).every(
      (k) =>
        (["learning", "milestones", "education"].includes(k) &&
          !Object.hasOwn(p, k)) ||
        typeof p[k as keyof typeof fields] === "boolean",
    ) &&
    Array.isArray(p.featured) &&
    p.featured.length <= 12 &&
    new Set(p.featured).size === p.featured.length &&
    p.featured.every((id) => typeof id === "string" && /^c\d+-r\d+$/.test(id))
  );
}
export type Evidence = {
  policy: string;
  verification: "Passed";
  eligible: true;
  id: string;
  claim: string;
  subject: string;
  repository: string;
  issue: string;
  bounty: string;
  title: string;
  version: number;
  at: number;
  merged: number;
  decision: string;
  context: string[];
  required: string[];
  skills: string[];
  attempts: { id: string; revision: string; at: number; outcome: string }[];
};
export type PublicCard = {
  learning?: import("./learning").LearningSummary;
  milestones?: string[];
  subject: string;
  slug: string;
  name: string;
  headline: string;
  bio?: string;
  skills?: string[];
  interests?: string[];
  connection?: string;
  work?: Evidence[];
  featured?: string[];
  badges?: boolean;
  settled?: number;
  passport: boolean;
};
export type Preferences = {
  visible: boolean;
  recruiters: boolean;
  headline: string;
  bio: string;
  publication: Publication;
};
export type OwnerCard = {
  card: PublicCard;
  preferences: Preferences;
  excluded: number;
  preview: PublicCard | null;
};
export type Passport = {
  id: string;
  snapshot: string;
  generated: string;
  policy: string;
  visibility: string[];
  card: PublicCard;
};
export interface ProfileService {
  lookup(slug: string, passport?: boolean): PublicCard | null;
  owner(): OwnerCard;
  save(p: Preferences): OwnerCard;
  snapshot(slug: string): Passport;
}
export class ProfileError extends Error {
  readonly code = "profile";
}
