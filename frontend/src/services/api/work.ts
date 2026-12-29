import {
  choice,
  record,
  requireValue,
  natural,
  uuid,
  validator,
  databaseInstant,
} from "./decode.ts";
import { command, exchange } from "./transport.ts";
import type { Scope } from "./scope.ts";
import { specification } from "./market.ts";
const codes = [
  "participating",
  "waiting",
  "restricted",
  "offer",
  "queue",
  "limit",
  "available",
] as const;
const states = [
  "waiting",
  "offered",
  "left",
  "expired",
  "accepted",
  "active",
  "submitted",
  "withdrawn",
] as const;
type Action = "join" | "accept" | "leave" | "claim" | "withdraw";
export function eligibility(scope: Scope, id: string) {
  return exchange(scope, {
    operation: "eligibility",
    path: "/bounties/" + uuid(id) + "/eligibility",
    decode(body, h) {
      const x = record(body);
      requireValue(typeof x.allowed === "boolean");
      return {
        code: choice(x.code, codes),
        edition: natural(x.edition),
        expires: databaseInstant(x.expiresAt),
        allowed: x.allowed,
        tag: validator(h.get("etag")),
      };
    },
  });
}
function commitment(value: unknown) {
  const x = record(value);
  return {
    id: uuid(x.id),
    bounty: uuid(x.bountyId),
    edition: natural(x.edition, 1),
    state: choice(x.state, states),
    expires: databaseInstant(x.expiresAt),
    position: x.position == null ? null : natural(x.position),
  };
}
export function participate(
  scope: Scope,
  csrf: string,
  id: string,
  action: Action,
  edition: number,
  tag: string,
) {
  const path = "/bounties/" + uuid(id) + "/participations";
  return exchange(scope, {
    operation: "participate",
    path,
    csrf,
    write: command("participate", path, { action, edition }, tag),
    decode: commitment,
  });
}
export function page<T>(
  input: unknown,
  h: Headers,
  decode: (item: unknown) => T,
) {
  const x = record(input);
  requireValue(Array.isArray(x.items) && x.items.length <= 100);
  const cursor = x.nextCursor;
  requireValue(
    cursor === undefined ||
      (typeof cursor === "string" && /^[A-Za-z0-9._-]{1,512}$/.test(cursor)),
  );
  return { items: x.items.map(decode), tag: validator(h.get("etag")), cursor };
}
export function work(scope: Scope, cursor?: string) {
  return exchange(scope, {
    operation: "work",
    path:
      "/me/claims?limit=100" +
      (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) => page(body, h, commitment),
  });
}
export function queue(scope: Scope, id: string, cursor?: string) {
  return exchange(scope, {
    operation: "queue",
    path:
      "/bounties/" +
      uuid(id) +
      "/queue" +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) =>
      page(body, h, (v) => {
        const x = record(v);
        requireValue(x.own === true);
        return {
          rank: natural(x.rank),
          state: choice(x.state, ["waiting", "offered"]),
        };
      }),
  });
}
function attempt(value: unknown) {
  const x = record(value),
    input = record(x.input);
  requireValue(
    typeof x.head === "string" &&
      /^[a-f0-9]{40}$/.test(x.head) &&
      typeof input.summary === "string" &&
      typeof input.reference === "string",
  );
  return {
    id: uuid(x.id),
    claim: uuid(x.claimId),
    revision: natural(x.revision, 1),
    head: x.head,
    summary: input.summary,
    reference: input.reference,
    fields: specification(x.specification),
    review:
      x.review == null
        ? null
        : choice(record(x.review).state, ["accepted", "changes", "rejected"]),
  };
}
export function attempts(scope: Scope, id: string, cursor?: string) {
  return exchange(scope, {
    operation: "attempts",
    path:
      "/claims/" +
      uuid(id) +
      "/attempts" +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) => page(body, h, attempt),
  });
}
export function governance(scope: Scope, cursor?: string) {
  return exchange(scope, {
    operation: "governance",
    path:
      "/me/repositories" +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) =>
      page(body, h, (value) => {
        const x = record(value),
          repo = record(x.repository);
        requireValue(
          typeof repo.name === "string" &&
            Array.isArray(x.proposals) &&
            Array.isArray(x.attempts),
        );
        return {
          id: uuid(repo.id),
          name: repo.name,
          attempts: x.attempts.map(attempt),
          proposals: x.proposals.map((p) => uuid(record(p).id)),
        };
      }),
  });
}
type Contribution = {
  reference: string;
  summary: string;
  tests: string;
  docs: string;
  edition: number;
  previous?: string;
  updatedFrom?: string;
};
type Review = {
  decision: "accept" | "changes" | "reject";
  compliant: boolean;
  summary: string;
  findings: string;
  confirmed: true;
};
export function contribute(
  scope: Scope,
  csrf: string,
  id: string,
  input: Contribution | Review,
  tag: string,
) {
  const reviewing = "decision" in input;
  const operation = reviewing ? "review" : "submit",
    path = reviewing
      ? "/attempts/" + uuid(id) + "/reviews"
      : "/claims/" + uuid(id) + "/attempts";
  return exchange(scope, {
    operation,
    path,
    csrf,
    write: command(operation, path, input, tag),
    decode(body) {
      const x = record(body);
      requireValue(x.version === 1);
      return {
        id: uuid(x.id),
        state: reviewing
          ? choice(x.state, ["accepted", "changes", "rejected"])
          : choice(x.status, ["submitted"]),
      };
    },
  });
}
