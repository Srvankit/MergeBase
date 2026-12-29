import {
  databaseInstant,
  choice,
  natural,
  record,
  requireValue,
  uuid,
  validator,
} from "./decode.ts";
import type { Scope } from "./scope.ts";
import { command, exchange } from "./transport.ts";

function usd(input: unknown) {
  const x = record(input);
  requireValue(x.currency === "USD");
  return natural(x.minorUnits);
}
function receipt(input: unknown, h: Headers) {
  const x = record(input);
  requireValue(x.kind === "funding");
  const reward = usd(x.reward),
    fee = usd(x.fee),
    total = usd(x.amount);
  requireValue(reward + fee === total);
  return {
    id: uuid(x.id),
    proposal: uuid(x.proposalId),
    state: choice(x.state, ["pending", "unknown", "failed", "confirmed"]),
    version: natural(x.version, 1),
    currency: "USD" as const,
    reward,
    fee,
    total,
    bounty:
      x.bountyState === undefined
        ? null
        : choice(x.bountyState, ["active", "paused", "closed"]),
    settlement:
      x.settlementState === undefined
        ? null
        : choice(x.settlementState, [
            "authorized",
            "processing",
            "held",
            "completed",
          ]),
    edition: validator(h.get("etag")),
  };
}
export function initiate(
  scope: Scope,
  csrf: string,
  proposal: string,
  edition: number,
  tag: string,
  confirmed: true,
) {
  requireValue(confirmed === true);
  const path = "/proposals/" + uuid(proposal) + "/funding";
  return exchange(scope, {
    operation: "fund",
    path,
    csrf,
    write: command(
      "fund",
      path,
      { confirmed, edition: natural(edition, 1) },
      tag,
    ),
    decode(body, h, status) {
      const data = receipt(body, h);
      requireValue(status === 202 && data.proposal === proposal);
      return data;
    },
  });
}
export function reconcile(scope: Scope, id: string, signal?: AbortSignal) {
  return exchange(scope, {
    operation: "receipt",
    path: "/funding/" + uuid(id),
    signal,
    decode(body, h) {
      const data = receipt(body, h);
      requireValue(data.id === id);
      return data;
    },
  });
}

import { page } from "./work.ts";
export function portfolio(scope: Scope, cursor?: string) {
  return exchange(scope, {
    operation: "portfolio",
    path:
      "/me/projects" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode(body, h) {
      return page(body, h, (v) => {
        const x = record(v);
        requireValue(typeof x.title === "string");
        return {
          title: x.title,
          id: uuid(x.id),
          funding: x.funding == null ? null : receipt(x.funding, h),
        };
      });
    },
  });
}
export function history(scope: Scope, cursor?: string) {
  return exchange(scope, {
    operation: "history",
    path:
      "/me/transactions" +
      (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
    decode(body, h) {
      return page(body, h, (v) => {
        const x = record(v);
        if (x.kind === "funding")
          return {
            ...receipt(x, h),
            kind: "funding" as const,
            at: Date.parse(databaseInstant(x.occurredAt)),
          };
        requireValue(x.kind === "payout");
        return {
          id: uuid(x.id),
          kind: "payout" as const,
          total: usd(x.amount),
          state: choice(x.state, ["pending", "unknown", "completed", "failed"]),
        };
      });
    },
  });
}
