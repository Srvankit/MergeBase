import { choice, instant, record, requireValue, uuid } from "./decode.ts";
import { command, exchange } from "./transport.ts";
import type { Scope } from "./scope.ts";
const areas = [
  "dashboard",
  "system",
  "analytics",
  "notifications",
  "users",
  "repositories",
  "bounties",
  "contributions",
  "winners",
  "risk",
  "verification",
  "settlements",
  "payouts",
  "refunds",
  "transactions",
  "ledger",
  "reconciliation",
  "disputes",
  "appeals",
  "audit",
  "policies",
  "permissions",
  "activity",
] as const;
function operator(input: unknown, headers: Headers, status: number) {
  const csrf = headers.get("x-csrf-token");
  requireValue(csrf);
  if (status === 401) return { kind: "challenge" as const, staffCsrf: csrf };
  const x = record(input);
  const expiresAt = instant(x.expiresAt),
    mfaAt = instant(x.mfaAt);
  requireValue(
    Date.parse(expiresAt) > Date.now() &&
      Date.parse(mfaAt) < Date.parse(expiresAt) &&
      Array.isArray(x.capabilities) &&
      x.capabilities.length > 0,
  );
  return {
    kind: "operator" as const,
    id: uuid(x.operatorId),
    csrf,
    staffCsrf: headers.get("x-staff-csrf-token"),
    expiresAt,
    mfaAt,
    areas: x.capabilities.map((a) => choice(a, areas)),
  };
}
export function staffSession(scope: Scope) {
  return exchange(scope, {
    operation: "operator",
    path: "/admin/session",
    decode: operator,
  });
}
export function challenge(
  scope: Scope,
  staffCsrf: string,
  configuredIssuer: string,
) {
  const path = "/admin/challenges";
  return exchange(scope, {
    operation: "challenge",
    path,
    csrf: staffCsrf,
    write: command("challenge", path, { returnPath: "/admin" }),
    decode(body) {
      const x = record(body);
      requireValue(typeof x.url === "string");
      const url = new URL(x.url),
        expiresAt = instant(x.expiresAt);
      requireValue(
        url.protocol === "https:" &&
          url.origin === configuredIssuer &&
          url.origin !== location.origin &&
          url.pathname === "/challenge" &&
          !url.username &&
          !url.password &&
          !url.hash &&
          url.searchParams.get("nonce") &&
          Date.parse(expiresAt) > Date.now(),
      );
      return {
        challengeId: uuid(url.searchParams.get("challenge")),
        url: url.href,
        expiresAt,
      };
    },
  });
}
export function exit(scope: Scope, csrf: string) {
  scope.invalidate();
  const path = "/admin/logout";
  return exchange(scope, {
    operation: "exit",
    path,
    csrf,
    write: command("exit", path, { confirmed: true }),
    decode(body) {
      const x = record(body);
      requireValue(x.status === "revoked" && x.version === 1);
      return uuid(x.id);
    },
  });
}

export type Area = (typeof areas)[number];
export function report(scope: Scope, area: Area, target?: string) {
  return exchange(scope, {
    operation: "report",
    path:
      "/admin/reports/" +
      choice(area, areas) +
      (target ? "?targetId=" + uuid(target) : ""),
    decode(body, h) {
      const items = record(body).items;
      requireValue(Array.isArray(items) && items.length <= 100);
      const tag = h.get("etag");
      requireValue(tag);
      return {
        tag,
        rows: items.map((value: unknown) => {
          const x = record(value);
          requireValue(
            typeof x.title === "string" &&
              typeof x.status === "string" &&
              (!target || target === x.id),
          );
          const fields = Object.entries(record(x.fields)).filter(
            ([k, v]) =>
              k !== "tag" &&
              (typeof v === "string" ||
                typeof v === "number" ||
                typeof v === "boolean"),
          );
          const values = record(x.fields);
          const decisionTag =
            h.get("x-decision-gateway") === "available" &&
            typeof values.tag === "string" &&
            /^"[a-f0-9]{64}"$/.test(values.tag) &&
            ((area === "settlements" &&
              values.winner === x.id &&
              values.reserved === "false" &&
              x.status === "eligible") ||
              (area === "disputes" && values.acknowledged === "false"))
              ? values.tag
              : null;
          return {
            id: uuid(x.id),
            title: x.title,
            status: x.status,
            fields,
            decisionTag,
          };
        }),
      };
    },
  });
}
export function inspect(
  scope: Scope,
  csrf: string,
  area: Area,
  id: string,
  tag: string,
  reason: string,
) {
  const path = "/admin/reviews";
  return exchange(scope, {
    operation: "inspect",
    path,
    csrf,
    write: command(
      "inspect",
      path,
      { targetId: uuid(id), area, reason, confirmed: true },
      tag,
    ),
    decode(body) {
      const x = record(body);
      requireValue(x.status === "inspected");
      return uuid(x.id);
    },
  });
}

export function financialDecision(
  scope: Scope,
  csrf: string,
  area: "settlements" | "disputes",
  id: string,
  tag: string,
  reason: string,
) {
  requireValue(
    /^"[a-f0-9]{64}"$/.test(tag) && reason.trim() && reason.length <= 2000,
  );
  const reserve = area === "settlements",
    operation = reserve ? "reserve" : "acknowledge";
  const path =
    "/admin/" +
    area +
    "/" +
    uuid(id) +
    (reserve ? "/authorization" : "/acknowledgements");
  return exchange(scope, {
    operation,
    path,
    csrf,
    write: command(operation, path, { reason, confirmed: true }, tag),
    decode(body) {
      const x = record(body);
      requireValue(
        x.status === (reserve ? "authorized" : "acknowledged") &&
          x.version === 1,
      );
      return uuid(x.id);
    },
  });
}
