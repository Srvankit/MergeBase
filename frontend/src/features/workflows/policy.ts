import { sampleLimits } from "../../mocks/marketplace.ts";
import {
  levels,
  modes,
  type Funded,
} from "../../services/contracts/marketplace.ts";
import type {
  Draft,
  Spec,
  RequestInput,
  Source,
  Consent,
} from "../../services/contracts/workflows";
import type { Money } from "../../types/domain";
import { toMinor } from "../marketplace/query.ts";
export const policy = {
  ...sampleLimits,
  version: 2,
  limits: [1, 2, 3, 5, 8],
  idleDays: 7,
  idleWarningHours: 24,
  reviewHours: 72,
  offerHours: 24,
  minSlots: 2,
  minTitle: 10,
  maxTitle: 150,
  maxText: 2000,
  maxItems: 12,
  maxDrafts: 20,
  minReward: 2500,
  maxReward: 500000,
  feeBps: 1000,
  minDays: 3,
  maxDays: 90,
  defaultDays: 14,
  maxEvents: 300,
  storageLimit: 4000000,
};
export const usd = (minorUnits: number) =>
  ({ minorUnits, currency: "USD" }) as Money;
export const platformFee = (reward: number) =>
  Number((BigInt(reward) * BigInt(policy.feeBps) + 5000n) / 10000n);
export function quote(value: string) {
  const reward = toMinor(value);
  if (
    reward === undefined ||
    reward < policy.minReward ||
    reward > policy.maxReward
  )
    return;
  const fee = platformFee(reward);
  return { reward, fee, total: reward + fee };
}
export const blank = (id: string): Draft => ({
  id,
  issue: "",
  mode: "open-race",
  slots: policy.defaultSlots,
  reward: "",
  duration: policy.defaultDays,
  title: "",
  problem: "",
  background: "",
  solution: "",
  deliverables: [""],
  criteria: [""],
  tests: "",
  constraints: "",
  exclusions: "",
  skills: "",
  contribution: "",
  docs: "",
  tech: [],
  language: "",
  difficulty: "Intermediate",
});
export function validShape(value: unknown): value is Draft {
  if (!value || typeof value !== "object") return false;
  const d = value as Draft;
  const template = blank("");
  return (
    Object.keys(d).length === Object.keys(template).length &&
    (Object.keys(template) as (keyof Draft)[]).every((k) => {
      const v = d[k];
      return Array.isArray(template[k])
        ? Array.isArray(v) &&
            v.length <= policy.maxItems &&
            v.every((t) => typeof t === "string" && t.length <= policy.maxText)
        : typeof template[k] === "number"
          ? Number.isSafeInteger(v)
          : typeof v === "string" && v.length <= policy.maxText;
    }) &&
    /^[a-z0-9-]{1,64}$/.test(d.id) &&
    Object.hasOwn(modes, d.mode) &&
    levels.includes(d.difficulty) &&
    Math.abs(d.duration) <= 999 &&
    Math.abs(d.slots) <= 99 &&
    new Set(d.tech).size === d.tech.length &&
    d.criteria.length > 0 &&
    d.deliverables.length > 0
  );
}
export const fields = {
  title: "Bounty title",
  problem: "Problem description",
  background: "Background",
  solution: "Expected solution",
  tests: "Testing requirements",
  constraints: "Technical constraints",
  exclusions: "Explicit exclusions",
  skills: "Required skills",
  contribution: "Contribution expectations",
  docs: "Documentation expectations",
};
export const lists = {
  deliverables: "Deliverables",
  criteria: "Acceptance criteria",
};
export function validateStep(
  d: Draft,
  step: number,
  source: Source | undefined,
  duplicate: boolean,
  consent?: Consent,
) {
  const errors: Record<string, string> = {};
  if (!validShape(d))
    return { form: "Invalid draft structure." } as Record<string, string>;
  if (step === 1 && (!source || duplicate || source.issue.state !== "open"))
    errors.issue = duplicate
      ? "This issue already has an active bounty."
      : "Select an open issue.";
  for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
    if (step !== (["skills", "contribution", "docs"].includes(key) ? 3 : 2))
      continue;
    if (!d[key].trim()) errors[key] = fields[key] + " is required.";
  }
  if (step === 2) {
    if (
      d.title.trim().length < policy.minTitle ||
      d.title.length > policy.maxTitle
    )
      errors.title =
        "Use " + policy.minTitle + "–" + policy.maxTitle + " characters.";
    for (const k of Object.keys(lists) as (keyof typeof lists)[])
      d[k].forEach((s, i) => {
        if (!s.trim()) errors[k + i] = "Complete or remove this item.";
      });
  }
  if (step === 3) {
    if (!d.tech.length || d.tech.some((t) => !source?.tech.includes(t)))
      errors.tech = "Choose a listed technology.";
    if (d.language !== source?.language)
      errors.language = "Select the repository language.";
  }
  if (
    step === 4 &&
    d.mode === "limited-competition" &&
    (d.slots < policy.minSlots || d.slots > policy.maximumSlots)
  )
    errors.slots =
      "Choose " + policy.minSlots + " to " + policy.maximumSlots + " slots.";
  if (step === 5) {
    if (!quote(d.reward))
      errors.reward =
        "Enter USD " +
        policy.minReward / 100 +
        "–" +
        policy.maxReward / 100 +
        " with up to two decimal places.";
    if (d.duration < policy.minDays || d.duration > policy.maxDays)
      errors.duration =
        "Choose " + policy.minDays + "–" + policy.maxDays + " whole days.";
  }
  if (step === 6 && consent !== "Granted")
    errors.consent =
      "Verified maintainer approval is required. Save this draft or choose an approved example.";
  return errors;
}
export function validateRequest(r: RequestInput) {
  const errors: Record<string, string> = {};
  for (const key of ["why", "impact"] as const)
    if (
      typeof r[key] !== "string" ||
      !r[key].trim() ||
      r[key].length > policy.maxText
    )
      errors[key] = "Provide a concise explanation.";
  if (r.reward !== "" && !quote(r.reward))
    errors.reward = "Use the demo reward range or leave blank.";
  return errors;
}
export function sampleSpec(o: Funded): Spec {
  return {
    title: o.title,
    problem: o.description,
    background:
      "A reproducible issue in " +
      o.repo.fullName +
      " affects the " +
      o.language +
      " implementation.",
    solution:
      "Address issue #" +
      o.issue.number +
      " without changing the public interface.",
    deliverables: [
      "Focused patch for " + o.title,
      "Regression test and reproduction notes",
    ],
    criteria: [
      o.description,
      "All existing checks pass without changes to unrelated modules.",
    ],
    tests:
      "Reproduce the original failure, cover boundary cases and run the repository test suite.",
    constraints: "Preserve compatibility with " + o.tech.join(", ") + ".",
    exclusions: "Unrelated refactors and major dependency upgrades.",
    skills: o.tech.join(", "),
    contribution:
      "Reference the issue and explain the design and test results in a focused pull request.",
    docs: "Include usage notes and update affected examples.",
    language: o.language,
    tech: o.tech,
    difficulty: o.difficulty,
  };
}
