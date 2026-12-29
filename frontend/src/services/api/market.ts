import {
  choice,
  databaseInstant,
  natural,
  opportunity,
  record,
  requireValue,
  uuid,
  validator,
} from "./decode.ts";
import type { Scope } from "./scope.ts";
import { command, exchange } from "./transport.ts";

const kinds = ["funded", "discover", "requested", "practice"] as const;
export const categories = [...kinds, "saved", "recent"] as const;
export type Query = {
  category: (typeof categories)[number];
  page: number;
  limit: number;
  q?: string;
  filter?: string;
  min?: number;
  max?: number;
  sort?:
    | "relevance"
    | "newest"
    | "updated"
    | "high"
    | "low"
    | "ending"
    | "difficulty"
    | "recent";
};

function card(input: unknown) {
  const x = record(input),
    key = opportunity(x.key),
    kind = choice(x.kind, kinds);
  requireValue(
    key.startsWith(kind + "-") && typeof x.title === "string" && x.title.trim(),
  );
  const common = {
    key,
    kind,
    title: x.title,
    availability:
      kind === "funded"
        ? choice(x.availability ?? "Unknown", [
            "Available",
            "Limited",
            "Queue",
            "Expired",
            "Restricted",
            "Unknown",
          ])
        : null,
    issueId: x.issueId == null ? null : uuid(x.issueId),
    repository: x.repository == null ? null : repository(x.repository),
    summary: typeof x.summary === "string" ? x.summary : null,
  };
  if (kind !== "funded") {
    requireValue(x.reward == null);
    return { ...common, reward: null };
  }
  const reward = record(x.reward);
  requireValue(uuid(x.bountyId) === key.slice(7));
  return {
    ...common,
    reward: {
      currency: choice(reward.currency, ["USD"]),
      minorUnits: natural(reward.minorUnits, 1),
    },
  };
}
export function detail(scope: Scope, key: string, signal?: AbortSignal) {
  return exchange(scope, {
    operation: "opportunity",
    path: "/opportunities/" + opportunity(key),
    signal,
    decode(body) {
      const item = card(body);
      requireValue(item.key === key);
      return item;
    },
  });
}
function counts(input: unknown) {
  return Object.fromEntries(
    Object.entries(record(input)).map(([k, v]) => [k, natural(v)]),
  );
}
export function browse(scope: Scope, query: Query, signal?: AbortSignal) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query))
    if (v !== undefined) params.set(k, String(v));
  requireValue(natural(query.page, 1) <= 500 && natural(query.limit, 1) <= 100);
  return exchange(scope, {
    operation: "browse",
    path: "/opportunities?" + params,
    signal,
    decode(input) {
      const x = record(input);
      const total = natural(x.total),
        page = natural(x.page, 1),
        size = natural(x.size, 1);
      requireValue(
        page === query.page &&
          size === query.limit &&
          Array.isArray(x.items) &&
          x.items.length ===
            Math.min(size, Math.max(0, total - (page - 1) * size)),
      );
      const items = x.items.map(card);
      requireValue(new Set(items.map((i) => i.key)).size === items.length);
      const totals = counts(x.counts);
      requireValue(
        categories.every((c) => Object.hasOwn(totals, c)) &&
          totals[query.category] === total,
      );
      if (query.category !== "saved" && query.category !== "recent")
        requireValue(items.every((i) => i.kind === query.category));
      const facets = Object.fromEntries(
        Object.entries(record(x.facets)).map(([k, v]) => [k, counts(v)]),
      );
      requireValue(typeof x.asOf === "string");
      return {
        items,
        total,
        page,
        size,
        totals,
        facets,
        asOf: databaseInstant(x.asOf),
      };
    },
  });
}
function keys(value: unknown, max: number) {
  requireValue(
    Array.isArray(value) &&
      value.length <= max &&
      new Set(value).size === value.length,
  );
  return value.map(opportunity);
}
function library(input: unknown) {
  const x = record(input);
  return {
    saved: keys(x.saved, 240),
    recent: keys(x.recent, 10),
    view: choice(x.view, ["grid", "list"]),
  };
}
type Library = ReturnType<typeof library>;
const guestKey = "mergebase.guest.references.v2";
export function guestReferences(storage: Storage) {
  const raw = storage.getItem(guestKey);
  return library(
    raw === null ? { saved: [], recent: [], view: "grid" } : JSON.parse(raw),
  );
}
export function storeGuest(storage: Storage, data: Library) {
  storage.setItem(guestKey, JSON.stringify(library(data)));
}
function accountLibrary(input: unknown, headers: Headers) {
  return { data: library(input), edition: validator(headers.get("etag")) };
}
const path = "/me/library";
export function loadLibrary(scope: Scope) {
  return exchange(scope, {
    operation: "library",
    path,
    decode: accountLibrary,
  });
}
export function saveLibrary(
  scope: Scope,
  csrf: string,
  data: Library,
  edition: string,
) {
  return exchange(scope, {
    operation: "saveLibrary",
    path,
    csrf,
    write: command("saveLibrary", path, library(data), edition),
    decode: accountLibrary,
  });
}
export function requestIssue(
  scope: Scope,
  csrf: string,
  id: string,
  why: string,
  impact: string,
  suggestedMinor: number,
) {
  const path = "/issues/" + uuid(id) + "/requests";
  requireValue(
    natural(suggestedMinor, 2500) <= 500000 && why.trim() && impact.trim(),
  );
  return exchange(scope, {
    operation: "requestIssue",
    path,
    csrf,
    write: command("requestIssue", path, { why, impact, suggestedMinor }),
    decode(body) {
      const x = record(body);
      requireValue(x.status === "recorded" && x.version === 1);
      return uuid(x.id);
    },
  });
}

function repository(value: unknown) {
  const r = record(value);
  requireValue(
    typeof r.name === "string" &&
      typeof r.githubId === "string" &&
      /^[1-9][0-9]*$/.test(r.githubId),
  );
  return {
    id: uuid(r.id),
    name: r.name,
    githubId: r.githubId,
    verification: choice(r.verification, ["verified", "unknown"]),
  };
}
export function repositories(scope: Scope, q: string, cursor?: string) {
  const params = new URLSearchParams({ q });
  if (cursor) params.set("cursor", cursor);
  return exchange(scope, {
    operation: "repositories",
    path: "/repositories?" + params,
    decode(body) {
      const x = record(body),
        cursor = x.nextCursor;
      requireValue(
        Array.isArray(x.items) &&
          x.items.length <= 20 &&
          (cursor === undefined ||
            (typeof cursor === "string" &&
              /^[0-9]+[.][A-Za-z0-9_-]{43}$/.test(cursor))),
      );
      return { items: x.items.map(repository), cursor };
    },
  });
}
export const fields = [
  "title",
  "problem",
  "background",
  "solution",
  "deliverables",
  "criteria",
  "tests",
  "constraints",
  "exclusions",
  "skills",
  "contribution",
  "docs",
  "tech",
  "language",
  "difficulty",
] as const;
export function specification(value: unknown) {
  const x = record(value);
  return fields.map((field) => {
    const v = x[field];
    if (["deliverables", "criteria", "tech"].includes(field)) {
      requireValue(
        Array.isArray(v) &&
          v.length > 0 &&
          v.length <= 12 &&
          v.every((i) => typeof i === "string"),
      );
      return { field, lines: v as string[] };
    }
    requireValue(typeof v === "string");
    return { field, lines: [v] };
  });
}
export function publicSpec(scope: Scope, id: string, signal?: AbortSignal) {
  return exchange(scope, {
    operation: "spec",
    path: "/bounties/" + uuid(id) + "/specification",
    signal,
    decode: specification,
  });
}
export function remember(data: Library, key: string) {
  return {
    ...data,
    recent: [opportunity(key), ...data.recent.filter((k) => k !== key)].slice(
      0,
      10,
    ),
  };
}

export function registerInstallation(
  scope: Scope,
  csrf: string,
  installationId: string,
  state: string,
) {
  requireValue(
    /^[1-9][0-9]{0,18}$/.test(installationId) && /^[a-f0-9]{64}$/.test(state),
  );
  const path = "/repositories/installations";
  return exchange(scope, {
    operation: "installation",
    path,
    csrf,
    write: command("installation", path, { installationId, state }),
    decode(input) {
      const x = record(input);
      requireValue(x.version === 1 && x.status === "registered");
      return uuid(x.id);
    },
  });
}
