import {
  choice,
  record,
  uuid,
  requireValue,
  instant,
  natural,
  validator,
} from "./decode.ts";
import { command, exchange } from "./transport.ts";
import type { Scope } from "./scope.ts";
const roles = ["Hunter", "Maintainer", "Company", "Learner", "Funder"] as const;
export type Role = (typeof roles)[number];
function csrf(headers: Headers) {
  const token = headers.get("x-csrf-token");
  requireValue(token && /^[A-Za-z0-9_-]{1,256}$/.test(token));
  return token;
}
export function session(body: unknown, headers: Headers, status: number) {
  const token = csrf(headers);
  if (status === 401) return { kind: "guest" as const, csrf: token };
  requireValue(status === 200);
  const data = record(body);
  const state = choice(data.status, ["pending", "active"]);
  requireValue(Array.isArray(data.roles));
  const granted = data.roles.map((role) => choice(role, roles));
  const active = data.active === undefined ? null : choice(data.active, roles);
  requireValue(active ? granted.includes(active) : state === "pending");
  const version = natural(data.version, 1);
  const edition = validator(headers.get("etag"));
  requireValue(edition === '"' + version + '"');
  const expiresAt = instant(data.expiresAt);
  requireValue(Date.parse(expiresAt) > Date.now());
  return {
    kind: "participant" as const,
    csrf: token,
    account: uuid(data.accountId),
    state,
    granted,
    active,
    edition,
    expiresAt,
  };
}
type Participant = Extract<ReturnType<typeof session>, { kind: "participant" }>;
export function discover(scope: Scope, signal?: AbortSignal) {
  return exchange(scope, {
    operation: "session",
    path: "/session",
    decode: session,
    signal,
  });
}
export function signIn(
  scope: Scope,
  guest: Extract<ReturnType<typeof session>, { kind: "guest" }>,
) {
  const path = "/oauth/start";
  const write = command("authorize", path, { returnPath: "/workspace" });
  return exchange(scope, {
    operation: "authorize",
    path,
    csrf: guest.csrf,
    write,
    decode(body) {
      const data = record(body);
      requireValue(
        typeof data.url === "string" &&
          Date.parse(instant(data.expiresAt)) > Date.now(),
      );
      const url = new URL(data.url);
      requireValue(
        url.origin === "https://github.com" &&
          url.pathname === "/login/oauth/authorize" &&
          !url.username &&
          !url.password &&
          !url.hash &&
          url.searchParams.get("state"),
      );
      return url.href;
    },
  });
}
export function selectRole(scope: Scope, user: Participant, role: Role) {
  requireValue(user.granted.includes(role));
  const path = "/session/role";
  return exchange(scope, {
    operation: "selectRole",
    path,
    csrf: user.csrf,
    write: command("selectRole", path, { role }, user.edition),
    decode: session,
  });
}
export async function logout(scope: Scope, user: Participant) {
  const path = "/session/end";
  scope.invalidate();
  return exchange(scope, {
    operation: "logout",
    path,
    csrf: user.csrf,
    write: command("logout", path, { confirmed: true }),
    decode(body) {
      const data = record(body);
      requireValue(data.status === "revoked");
      return uuid(data.id);
    },
  });
}

export type AccountForm = {
  name: string;
  handle: string;
  roles: Role[];
  stage: string;
  active?: Role;
  headline?: string;
  bio?: string;
  company?: string;
  experience?: string;
  objectives?: string[];
  skills?: string[];
  interests?: string[];
  notifications?: boolean;
  answers?: Record<string, string>;
  link?: string;
};
function account(body: unknown, headers: Headers) {
  const data = record(body);
  const edition = validator(headers.get("etag"));
  if (!Object.keys(data).length) return { edition, form: null };
  const { name, handle, stage } = data;
  requireValue(
    typeof name === "string" &&
      typeof handle === "string" &&
      typeof stage === "string" &&
      Array.isArray(data.roles),
  );
  const form: AccountForm = {
    name,
    handle,
    stage,
    roles: data.roles.map((r) => choice(r, roles)),
  };
  if (data.active !== undefined) {
    form.active = choice(data.active, roles);
    requireValue(form.roles.includes(form.active));
  }
  for (const key of [
    "headline",
    "bio",
    "company",
    "experience",
    "link",
  ] as const) {
    const v = data[key];
    if (v !== undefined) {
      requireValue(typeof v === "string");
      form[key] = v;
    }
  }
  for (const key of ["objectives", "skills", "interests"] as const) {
    const v = data[key];
    if (v !== undefined) {
      requireValue(Array.isArray(v) && v.every((x) => typeof x === "string"));
      form[key] = v;
    }
  }
  if (data.notifications !== undefined) {
    requireValue(typeof data.notifications === "boolean");
    form.notifications = data.notifications;
  }
  if (data.answers !== undefined)
    form.answers = Object.fromEntries(
      Object.entries(record(data.answers)).map(([k, v]) => {
        requireValue(typeof v === "string");
        return [k, v];
      }),
    );
  return { edition, form };
}
export function settings(scope: Scope) {
  return exchange(scope, {
    operation: "settings",
    path: "/me/settings",
    decode: account,
  });
}
export function saveAccount(
  scope: Scope,
  user: Participant,
  form: AccountForm,
  edition: string,
) {
  requireValue(edition === user.edition);
  const clean = account(form, new Headers({ etag: edition })).form;
  requireValue(clean);
  if (user.state === "pending") {
    const path = "/me/onboarding";
    return exchange(scope, {
      operation: "onboarding",
      path,
      csrf: user.csrf,
      write: command("onboarding", path, clean, edition),
      decode(body, h, status) {
        return session(body, withToken(h, user), status);
      },
    });
  }
  requireValue(clean.roles.every((role) => user.granted.includes(role)));
  const path = "/me/settings";
  return exchange(scope, {
    operation: "saveSettings",
    path,
    csrf: user.csrf,
    write: command("saveSettings", path, clean, edition),
    decode: account,
  });
}
function withToken(headers: Headers, user: Participant) {
  const copy = new Headers(headers);
  if (!copy.has("x-csrf-token")) copy.set("x-csrf-token", user.csrf);
  return copy;
}
export function complete(scope: Scope, user: Participant) {
  requireValue(user.state === "pending");
  const path = "/me/completion";
  return exchange(scope, {
    operation: "complete",
    path,
    csrf: user.csrf,
    write: command("complete", path, { confirmed: true }, user.edition),
    decode: session,
  });
}
