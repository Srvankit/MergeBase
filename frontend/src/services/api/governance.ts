import { exchange, command } from "./transport.ts";
import {
  natural,
  uuid,
  validator,
  choice,
  record,
  requireValue,
} from "./decode.ts";
import { fields, specification } from "./market.ts";
import type { Scope } from "./scope.ts";
export const modes = [
  "exclusive-assignment",
  "limited-competition",
  "open-race",
] as const;
function terms(value: unknown) {
  const x = record(value);
  const rewardMinor = natural(x.rewardMinor, 2500),
    durationDays = natural(x.durationDays, 3),
    slots = natural(x.slots),
    mode = choice(x.mode, modes);
  requireValue(
    rewardMinor <= 500000 &&
      durationDays <= 90 &&
      (mode === modes[0]
        ? slots === 1
        : mode === modes[1]
          ? slots >= 2 && slots <= 5
          : slots === 0),
  );
  return { rewardMinor, durationDays, slots, mode };
}
export type Terms = ReturnType<typeof terms>;
export type Spec = Partial<Record<(typeof fields)[number], string | string[]>>;
function draft(input: unknown) {
  const x = record(input),
    data = record(x.fields),
    values: Spec = {};
  for (const k of fields) {
    const v = data[k];
    if (v === undefined) continue;
    requireValue(
      ["criteria", "deliverables", "tech"].includes(k)
        ? Array.isArray(v) && v.every((s) => typeof s === "string")
        : typeof v === "string",
    );
    values[k] = v as string | string[];
  }
  return {
    id: uuid(x.id),
    version: natural(x.version, 1),
    issueId: uuid(x.issueId),
    values,
    terms: x.terms === undefined ? undefined : terms(x.terms),
  };
}
export type Draft = ReturnType<typeof draft>;
const statuses = ["submitted", "approved", "denied", "blocked"] as const;
function proposal(input: unknown) {
  const x = record(input),
    p = record(x.proposal),
    spec = record(p.spec);
  requireValue(spec.edition === x.edition && typeof spec.title === "string");
  return {
    id: uuid(x.id),
    version: natural(x.version, 1),
    edition: natural(x.edition, 1),
    title: spec.title,
    fields: specification(spec),
    terms: terms(p.terms),
    issueId: uuid(p.issueId),
    status: choice(x.status, statuses),
  };
}
function list<T>(
  scope: Scope,
  operation: "drafts" | "proposals",
  item: (input: unknown) => T,
  cursor?: string,
) {
  return exchange(scope, {
    operation,
    path:
      "/me/" +
      operation +
      (cursor ? "?" + new URLSearchParams({ cursor }) : ""),
    decode(body, h) {
      const x = record(body);
      requireValue(
        Array.isArray(x.items) &&
          (x.nextCursor === undefined || typeof x.nextCursor === "string"),
      );
      return {
        items: x.items.map(item),
        tag: validator(h.get("etag")),
        cursor: x.nextCursor,
      };
    },
  });
}
export const drafts = (scope: Scope, cursor?: string) =>
  list(scope, "drafts", draft, cursor);
export const proposals = (scope: Scope, cursor?: string) =>
  list(scope, "proposals", proposal, cursor);
type Member = { scope: Scope; user: { csrf: string } };
export function saveDraft(
  { scope, user }: Member,
  tag: string,
  issueId: string,
  values: Spec,
  quote?: Terms,
  previous?: Draft,
) {
  const path = "/me/drafts";
  const body = {
    issueId: uuid(issueId),
    fields: values,
    step: 1,
    terms: quote,
    ...(previous ? { id: previous.id, version: previous.version } : {}),
  };
  return exchange(scope, {
    operation: "saveDraft",
    path,
    csrf: user.csrf,
    write: command("saveDraft", path, body, tag),
    decode: draft,
  });
}
export function discard({ scope, user }: Member, id: string, tag: string) {
  const path = "/me/drafts/" + uuid(id) + "/discard";
  return exchange(scope, {
    operation: "discard",
    path,
    csrf: user.csrf,
    write: command("discard", path, { confirmed: true }, tag),
    decode(body) {
      const x = record(body);
      requireValue(x.id === id && x.status === "discarded");
      return natural(x.version, 1);
    },
  });
}
export function propose(
  { scope, user }: Member,
  issueId: string,
  spec: Spec,
  quote: Terms,
) {
  specification(spec);
  const path = "/proposals";
  return exchange(scope, {
    operation: "propose",
    path,
    csrf: user.csrf,
    write: command("propose", path, {
      issueId: uuid(issueId),
      spec,
      terms: terms(quote),
    }),
    decode(body) {
      const x = record(body);
      choice(x.status, statuses);
      return uuid(x.id);
    },
  });
}
export function consent(scope: Scope, id: string) {
  return exchange(scope, {
    operation: "consent",
    path: "/proposals/" + uuid(id) + "/consent",
    decode(body, h) {
      const x = record(body),
        submission = proposal(x.submission),
        fee = natural(x.feeMinor),
        total = natural(x.totalMinor);
      requireValue(
        submission.id === id &&
          typeof x.currentGrant === "boolean" &&
          x.currency === "USD" &&
          submission.terms.rewardMinor + fee === total,
      );
      return {
        submission,
        fee,
        total,
        current: x.currentGrant,
        state: choice(x.state, ["Pending", "Granted", "Denied", "Revoked"]),
        tag: validator(h.get("etag")),
      };
    },
  });
}
export function decide(
  { scope, user }: Member,
  id: string,
  tag: string,
  edition: number,
  decision: "Granted" | "Denied" | "Revoked",
  summary: string,
  findings: string,
) {
  const path = "/proposals/" + uuid(id) + "/consent";
  return exchange(scope, {
    operation: "decideConsent",
    path,
    csrf: user.csrf,
    write: command(
      "decideConsent",
      path,
      { edition, decision, summary, findings, confirmed: true },
      tag,
    ),
    decode(body) {
      const x = record(body);
      requireValue(x.state === decision);
      return uuid(x.id);
    },
  });
}
