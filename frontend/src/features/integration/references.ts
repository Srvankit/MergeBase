import type { Demo } from "../../services/contracts/identity";
import type { Id } from "../../types/domain";
import type { Opportunity } from "../../services/contracts/marketplace";
export function accountId(key: Demo) {
  if (!["ada", "lin", "studio", "restricted"].includes(key))
    throw new Error("Unknown account");
  return ("demo-" + key) as Id<"user">;
}
// Provider personas are fixed scenario tokens, independent of editable profile names.
export function participantKey(persona: string) {
  return persona === "Ada" ? "ada" : persona === "Lin" ? "lin" : undefined;
}
export function matchesParticipant(subject: string, persona: string) {
  const key = participantKey(persona);
  return !!key && accountId(key) === subject;
}
export const archiveOwner = "ada" as const;
export const portfolioOwner = "ada" as const;
export const sponsoredCatalog = Object.freeze([
  "funded-1",
  "funded-3",
  "funded-5",
]);
export function sponsorOf(listing: string, confirmedOwner?: string) {
  const assigned = sponsoredCatalog.includes(listing)
    ? portfolioOwner
    : undefined;
  if (
    confirmedOwner !== undefined &&
    (!["guest", "ada", "studio", "lin"].includes(confirmedOwner) ||
      (assigned && assigned !== confirmedOwner))
  )
    return undefined;
  return confirmedOwner ?? assigned;
}
export function repositoryId(
  name: string,
  directory: readonly { name: string; id: string }[],
) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(name))
    throw new Error("Invalid repository name");
  const matches = directory.filter((r) => r.name === name);
  const id = matches[0]?.id;
  if (
    matches.length > 1 ||
    (id !== undefined &&
      (!/^repo-\d+$/.test(id) ||
        directory.some((r) => r.id === id && r.name !== name)))
  )
    throw new Error("Conflicting repository assignment");
  return id ?? "catalog-" + encodeURIComponent(name).replaceAll("%", "-");
}
// Run at fixture/test boundaries, never on every dashboard render.
export function inventoryFindings(
  items: readonly Opportunity[],
  directory: readonly { name: string; id: string }[],
) {
  const errors: string[] = [],
    listings = new Set<string>(),
    repos = new Map<string, string>(),
    trust = new Map<string, string>(),
    issues = new Map<string, string>(),
    locations = new Map<string, string>(),
    paid = new Set<string>();
  function bind(
    map: Map<string, string>,
    key: string,
    value: string,
    kind: string,
  ) {
    if (!key || !value || (map.has(key) && map.get(key) !== value))
      errors.push(kind + " " + key);
    else map.set(key, value);
  }
  const names = new Set<string>();
  for (const r of directory) {
    if (names.has(r.name) || repos.has(r.id))
      errors.push("Duplicate repository " + r.id);
    names.add(r.name);
    bind(repos, r.id, r.name, "Repository");
  }
  for (const o of items) {
    if (!o.id || listings.has(o.id)) errors.push("Duplicate listing " + o.id);
    listings.add(o.id);
    if (o.kind === "practice") continue;
    let repo: string;
    try {
      repo = repositoryId(o.repo.fullName, directory);
    } catch {
      errors.push("Repository " + o.id);
      continue;
    }
    if (
      !Number.isSafeInteger(o.issue.number) ||
      o.issue.number < 1 ||
      !/^issue-[a-z]+-\d+$/.test(o.issue.id)
    )
      errors.push("Issue " + o.id);
    const location = repo + "#" + o.issue.number;
    bind(repos, repo, o.repo.fullName, "Repository");
    bind(trust, repo, o.repo.trust, "Trust");
    bind(issues, o.issue.id, location, "Issue");
    bind(locations, location, o.issue.id, "Location");
    if (o.kind !== "funded") continue;
    const b = o.bounty;
    if (b.issueId !== o.issue.id || b.id !== o.id)
      errors.push("Bounty reference " + o.id);
    if (b.state !== "active") continue;
    if (paid.has(b.issueId)) errors.push("Duplicate active issue " + b.issueId);
    paid.add(b.issueId);
    if (
      o.funding !== "confirmed" ||
      o.consent !== "Verified" ||
      !Number.isSafeInteger(b.reward.minorUnits) ||
      b.reward.minorUnits <= 0 ||
      b.reward.currency !== "USD" ||
      (b.mode === "open-race"
        ? o.capacity !== null
        : b.mode === "exclusive-assignment"
          ? o.capacity !== 1
          : b.mode !== "limited-competition" ||
            o.capacity === null ||
            !Number.isInteger(o.capacity) ||
            o.capacity < 2 ||
            o.capacity > 5) ||
      !Number.isSafeInteger(o.participants) ||
      o.participants < 0 ||
      (o.capacity !== null && o.participants > o.capacity)
    )
      errors.push("Activation " + o.id);
  }
  return errors;
}
