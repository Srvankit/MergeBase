import {
  categories,
  zones,
  NotificationError,
  defaults,
  optional,
  type Preferences,
  type Notice,
  type Flag,
} from "../../services/contracts/notifications.ts";
export function fail(): never {
  throw new NotificationError(
    "Unavailable or changed. Reload and check your account, input and storage.",
  );
}
export function validate(p: Preferences) {
  if (
    !p ||
    Object.keys(p).sort().join(",") !==
      Object.keys(defaults()).sort().join(",") ||
    ![p.email, p.push, p.quiet, p.reduce].every(
      (x) => typeof x === "boolean",
    ) ||
    !Array.isArray(p.muted) ||
    new Set(p.muted).size !== p.muted.length ||
    !p.muted.every((c) => optional.includes(c)) ||
    !["Off", "Daily", "Weekly"].includes(p.digest) ||
    ![p.from, p.until].every(
      (x) => typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x),
    ) ||
    (p.quiet && p.from === p.until) ||
    !zones.includes(p.zone)
  )
    fail();
  try {
    new Intl.DateTimeFormat("en", { timeZone: p.zone });
  } catch {
    fail();
  }
  return p;
}
function decode(raw: string) {
  try {
    return JSON.parse(raw);
  } catch {
    return fail();
  }
}
export function parse(raw: string | null, owner: string) {
  if (raw !== null && raw.length > 1000000) fail();
  const state: {
    version: 1;
    owner: string;
    preferences: Preferences;
    flags: Record<string, Flag>;
  } =
    raw === null
      ? { version: 1, owner, preferences: defaults(), flags: {} }
      : decode(raw);
  if (
    (raw !== null && JSON.stringify(state) !== raw) ||
    state?.version !== 1 ||
    state.owner !== owner ||
    !state.flags ||
    typeof state.flags !== "object" ||
    Array.isArray(state.flags) ||
    Object.keys(state).sort().join() !== "flags,owner,preferences,version"
  )
    fail();
  validate(state.preferences);
  for (const [key, f] of Object.entries(state.flags)) {
    if (
      !key.startsWith(owner + ":") ||
      key.split(":").length !== 3 ||
      !categories.some((c) => key.startsWith(owner + ":" + c + ":")) ||
      !/^[a-zA-Z0-9-]+$/.test(key.split(":")[2] ?? "") ||
      key.length > 300 ||
      !f ||
      Object.keys(f).sort().join() !== "archived,readAt" ||
      typeof f.archived !== "boolean" ||
      (f.readAt !== null &&
        (typeof f.readAt !== "string" ||
          !Number.isFinite(Date.parse(f.readAt)) ||
          new Date(f.readAt).toISOString() !== f.readAt))
    )
      fail();
  }
  return state;
}
const byId = new Intl.Collator("en", { numeric: true });
export function ordered(items: Notice[]) {
  return [...new Map(items.map((x) => [x.id, x])).values()].sort(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt) ||
      byId.compare(b.id, a.id) ||
      b.id.localeCompare(a.id),
  );
}
export const pageSize = 6;
export function query(
  items: Notice[],
  view: string,
  category: string,
  role: string,
  term: string,
  page: number,
) {
  const matches = items.filter(
    (x) =>
      (view === "Archived") === x.archived &&
      (view !== "Unread" || !x.readAt) &&
      (!category || category === x.category) &&
      (!role || role === x.role) &&
      [x.title, x.message, x.category, x.role]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  const pages = Math.ceil(matches.length / pageSize),
    index = Math.max(
      0,
      Math.min(Number.isSafeInteger(page) ? page : 0, pages - 1),
    );
  return {
    items: matches.slice(index * pageSize, (index + 1) * pageSize),
    total: matches.length,
    pages,
    index,
  };
}
export const seats = {
  claim: "Claim created",
  withdraw: "Claim withdrawn",
  join: "Queue joined",
  leave: "Queue left",
  offer: "Queue offer issued",
  accept: "Queue offer accepted",
  expire: "Queue offer expired",
};
export const funding = {
  pending: "Funding pending",
  confirmed: "Funding confirmed",
  failed: "Funding failed",
  unknown: "Funding status unknown",
};
