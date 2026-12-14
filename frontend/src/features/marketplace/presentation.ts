import type { RepositoryTrustLevel, UtcTimestamp } from "../../types/domain";
import type { Funded } from "../../services/contracts/marketplace.ts";
export const day = 86400000;
export function days(end: UtcTimestamp, start: UtcTimestamp) {
  return (Date.parse(end) - Date.parse(start)) / day;
}
export function deadline(at: UtcTimestamp, asOf: UtcTimestamp) {
  const left = days(at, asOf);
  return left <= 0
    ? "Expired"
    : left <= 2
      ? "Ending soon · " + Math.ceil(left * 24) + "h left"
      : Math.ceil(left) + " days left";
}
export function freshness(at: UtcTimestamp, asOf: UtcTimestamp) {
  const age = Math.floor(days(asOf, at));
  return age < 1
    ? "Updated today"
    : age === 1
      ? "Updated yesterday"
      : "Updated " + age + "d ago";
}
export const utc = (at: UtcTimestamp) =>
  new Date(at).toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
export const trustText: Record<RepositoryTrustLevel, string> = {
  verified:
    "Repository ownership verified in this sample. Consent is checked separately.",
  unknown: "No repository verification information is available.",
  unverified:
    "Repository ownership has not been verified. This is not a quality rating.",
};
export function participation(o: Funded) {
  if (o.capacity === null) return o.participants + " participants";
  if (o.capacity === 1)
    return o.participants ? "Assigned" : "Unassigned · 1 opening";
  return (
    o.participants +
    "/" +
    o.capacity +
    " claimed · " +
    (o.capacity - o.participants) +
    " open"
  );
}
