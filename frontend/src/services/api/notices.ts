import {
  choice,
  databaseInstant,
  natural,
  record,
  requireValue,
  uuid,
  validator,
} from "./decode.ts";
import type { Scope } from "./scope.ts";
import { command, exchange } from "./transport.ts";
const path = "/me/notifications";
const categories = [
  "Marketplace",
  "Funding",
  "Claims",
  "Reviews",
  "Governance",
  "Learning",
  "Practice",
  "Achievements",
  "Organization",
  "Recruitment",
] as const;
function options(input: unknown) {
  const x = record(input);
  const { quiet, email, push, reduce, from, until } = x;
  requireValue(
    typeof quiet === "boolean" &&
      typeof email === "boolean" &&
      typeof push === "boolean" &&
      typeof reduce === "boolean" &&
      Array.isArray(x.muted),
  );
  requireValue(
    typeof from === "string" &&
      typeof until === "string" &&
      [from, until].every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)),
  );
  return {
    quiet,
    email,
    push,
    reduce,
    from,
    until,
    muted: x.muted.map((v) =>
      choice(v, ["Learning", "Practice", "Achievements", "Organization"]),
    ),
    digest: choice(x.digest, ["Off", "Daily", "Weekly"]),
    zone: choice(x.zone, [
      "UTC",
      "Asia/Kolkata",
      "Europe/London",
      "America/New_York",
      "Asia/Tokyo",
      "Australia/Sydney",
    ]),
  };
}
function item(input: unknown) {
  const { id, title, summary, read, archived, category, createdAt } =
    record(input);
  requireValue(
    typeof title === "string" &&
      typeof summary === "string" &&
      typeof read === "boolean" &&
      typeof archived === "boolean" &&
      typeof createdAt === "string",
  );
  return {
    id: uuid(id),
    title,
    summary,
    read,
    archived,
    category: choice(category, categories),
    createdAt: databaseInstant(createdAt),
  };
}
type Target =
  | {
      kind: "bulk";
      filter?: "all" | "unread" | "archived" | (typeof categories)[number];
      cursor?: string;
      q?: string;
    }
  | { kind: "item"; id: string }
  | { kind: "preferences" };
export function notices(scope: Scope, target: Target, signal?: AbortSignal) {
  const query = new URLSearchParams();
  if (target.kind === "bulk") {
    query.set("filter", target.filter ?? "all");
    if (target.q) query.set("q", target.q);
    if (target.cursor) query.set("cursor", target.cursor);
  } else
    query.set(
      "filter",
      target.kind === "item" ? "id=" + uuid(target.id) : "preferences",
    );
  return exchange(scope, {
    operation: "notices",
    path: path + "?" + query,
    signal,
    decode(body, h) {
      const x = record(body);
      requireValue(Array.isArray(x.items) && x.items.length <= 20);
      const items = x.items.map(item);
      if (target.kind === "item")
        requireValue(items.length === 1 && items[0]?.id === target.id);
      const cursor = x.nextCursor;
      requireValue(
        cursor === undefined ||
          (typeof cursor === "string" && /^\d+\.[\w-]{43}$/.test(cursor)),
      );
      return {
        items,
        unread: natural(x.unread),
        preferences: options(x.preferences),
        cursor,
        validator: { ...target, edition: validator(h.get("etag")) },
      };
    },
  });
}
type Version = Target & { edition: string };
export function mark(
  scope: Scope,
  csrf: string,
  change:
    | (Version & {
        kind: "item";
        action: "read" | "unread" | "archive" | "restore";
      })
    | (Version & { kind: "bulk"; action: "readAll"; confirmed: true }),
) {
  const action = change.action;
  const body =
    change.kind === "bulk"
      ? { action, confirmed: change.confirmed }
      : { action, id: uuid(change.id) };
  return exchange(scope, {
    operation: "mark",
    path,
    csrf,
    write: command("mark", path, body, change.edition),
    decode(input) {
      const x = record(input);
      requireValue(x.status === action && x.version === 1);
      return uuid(x.id);
    },
  });
}
export function preferences(
  scope: Scope,
  csrf: string,
  version: Version & { kind: "preferences" },
  data: ReturnType<typeof options>,
) {
  const endpoint = path + "/preferences";
  return exchange(scope, {
    operation: "preferences",
    path: endpoint,
    csrf,
    write: command("preferences", endpoint, options(data), version.edition),
    decode(input, h) {
      return { data: options(input), edition: validator(h.get("etag")) };
    },
  });
}
export function destination(scope: Scope, id: string) {
  return exchange(scope, {
    operation: "destination",
    path: path + "/" + uuid(id) + "/destination",
    decode(input) {
      return choice(record(input).path, [
        "/workspace/hunter",
        "/workspace/company",
        "/workspace/maintainer",
        "/workspace/learner",
        "/workspace/funder",
      ]);
    },
  });
}
