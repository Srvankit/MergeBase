import { command, exchange } from "./transport.ts";
import {
  record,
  requireValue,
  validator,
  natural,
  uuid,
  choice,
} from "./decode.ts";
import { bool, developer, list, slug, text } from "./profile.ts";
import type { Scope } from "./scope.ts";
import { page } from "./work.ts";
export const attributes = [
  "name",
  "industry",
  "size",
  "region",
  "technology",
  "goals",
  "sponsorship",
  "website",
] as const;
function company(input: unknown) {
  const x = record(input);
  const values = Object.fromEntries(
    attributes.map((k) => [
      k,
      k === "website" && x[k] == null ? "" : text(x[k]),
    ]),
  ) as Record<(typeof attributes)[number], string>;
  return { ...values, published: bool(x.published) };
}
export function publicCompany(scope: Scope, slug: string) {
  requireValue(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug));
  return exchange(scope, {
    operation: "company",
    path: "/companies/" + slug,
    decode: company,
  });
}
export function seats(scope: Scope, cursor?: string) {
  return exchange(scope, {
    operation: "seats",
    path:
      "/me/organizations" +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) =>
      page(body, h, (v) => {
        const x = record(v);
        return {
          id: uuid(x.id),
          label: text(x.label),
          role: text(x.role),
          verification: text(x.verification),
          profile: company(x.profile),
        };
      }),
  });
}
export function editCompany(
  scope: Scope,
  csrf: string,
  org: string,
  tag: string,
  input: ReturnType<typeof company>,
) {
  const path = "/organizations/" + uuid(org) + "/profile";
  return exchange(scope, {
    operation: "editCompany",
    path,
    csrf,
    write: command(
      "editCompany",
      path,
      { ...input, website: input.website || undefined },
      tag,
    ),
    decode: company,
  });
}
function interest(value: unknown) {
  const x = record(value);
  return {
    id: uuid(x.id),
    title: text(x.title),
    organization: text(x.organization),
    message: text(x.message),
    status: choice(x.status, ["sent", "accepted", "withdrawn", "declined"]),
    stage: x.stage == null ? null : text(x.stage),
    version: natural(x.version, 1),
  };
}
export function interests(scope: Scope, org?: string, cursor?: string) {
  return exchange(scope, {
    operation: org ? "outreach" : "inbox",
    path:
      (org ? "/organizations/" + uuid(org) + "/interests" : "/me/interests") +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) =>
      page(body, h, (v) => {
        const item = interest(v);
        return {
          ...item,
          tag: org ? validator(record(v).validator) : '"' + item.version + '"',
        };
      }),
  });
}
export function talent(scope: Scope, org: string, q: string, cursor?: string) {
  return exchange(scope, {
    operation: "talent",
    path:
      "/organizations/" +
      uuid(org) +
      "/talent?" +
      new URLSearchParams(cursor ? { q, cursor } : { q }),
    decode: (body, h) =>
      page(body, h, (v) => ({
        ...developer(v),
        tag: validator(record(v).validator),
      })),
  });
}
export function collections(scope: Scope, org: string, cursor?: string) {
  return exchange(scope, {
    operation: "collections",
    path:
      "/organizations/" +
      uuid(org) +
      "/collections" +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode: (body, h) => ({
      create: validator(record(body).createValidator),
      ...page(body, h, (v) => {
        const x = record(v);
        return {
          id: uuid(x.id),
          title: text(x.title),
          description: text(x.description),
          kind: choice(x.kind, ["saved", "comparison", "custom"]),
          tag: validator(x.validator),
          archived: bool(x.archived),
          members: list(x.candidates).map(slug),
        };
      }),
    }),
  });
}
export type Change =
  | { action: "save" | "remove" | "compare" | "exclude"; slug: string }
  | { action: "create"; title: string; description: string }
  | { action: "edit"; collectionId: string; title: string; description: string }
  | { action: "archive"; collectionId: string; confirmed: true }
  | {
      action: "addMember" | "removeMember";
      collectionId: string;
      slug: string;
    };
type Contact =
  | { slug: string; title: string; message: string; confirmed: true }
  | { id: string; action: "withdraw"; confirmed: true }
  | {
      id: string;
      action: "move";
      stage: "Accepted" | "Discussion" | "Evaluation preview" | "Closed";
    }
  | { id: string; decision: "accepted" | "declined"; confirmed: true };
export function contact(
  scope: Scope,
  csrf: string,
  org: string | null,
  tag: string,
  change: Contact,
) {
  const respond = "decision" in change;
  const id = "id" in change ? uuid(change.id) : null;
  const path =
    (respond ? "/me" : "/organizations/" + uuid(org)) +
    "/interests" +
    (id ? "/" + id : "") +
    (respond ? "/responses" : "");
  const operation = respond ? "respond" : id ? "advance" : "send";
  const input = { ...change, id: undefined };
  return exchange(scope, {
    operation,
    path,
    csrf,
    write: command(operation, path, input, tag),
    decode: interest,
  });
}
export function shortlist(
  scope: Scope,
  csrf: string,
  org: string,
  tag: string,
  change: Change,
) {
  const path = "/organizations/" + uuid(org) + "/collections";
  return exchange(scope, {
    operation: "shortlist",
    path,
    csrf,
    write: command("shortlist", path, change, tag),
    decode(body) {
      const x = record(body);
      requireValue(x.status === change.action);
      return uuid(x.id);
    },
  });
}
