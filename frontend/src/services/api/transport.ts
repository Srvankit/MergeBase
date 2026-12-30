import operations from "../../../operations.json" with { type: "json" };
import type { Scope } from "./scope.ts";
import { validator, requireValue } from "./decode.ts";

type Operation = keyof typeof operations;
export type Command = Readonly<{
  operation: Operation;
  path: string;
  body: string;
  key: string;
  edition?: string;
}>;
export function command(
  operation: Operation,
  path: string,
  input: object,
  edition?: string,
): Command {
  return Object.freeze({
    operation,
    path,
    body: JSON.stringify(input),
    key: crypto.randomUUID(),
    edition: edition === undefined ? undefined : validator(edition),
  });
}
type Failure =
  "obsolete" | "unknown" | "rejected" | "conflict" | "unavailable" | "invalid";
type Result<T> =
  | { state: "confirmed"; value: T; status: number }
  | { state: Failure; status?: number };
export type Lifecycle<T> = Result<T> | { state: "idle" | "pending" };
type RequestSpec<T> = {
  operation: Operation;
  path: string;
  write?: Command;
  csrf?: string;
  signal?: AbortSignal;
  decode: (body: unknown, headers: Headers, status: number) => T;
};
export async function exchange<T>(
  scope: Scope,
  spec: RequestSpec<T>,
): Promise<Result<T>> {
  const { operation, path, write, csrf, signal, decode } = spec;
  const [method, template, realm] = operations[operation];
  const here = scope.current().realm;
  const origin =
    here === "participant"
      ? (process.env.NEXT_PUBLIC_MB_APP ?? "https://localhost:3000")
      : (process.env.NEXT_PUBLIC_MB_STAFF ?? "https://127.0.0.1:3443");
  requireValue(
    location.origin === origin &&
      realm === here &&
      template &&
      method &&
      new RegExp(
        "^" + template.replace(/\{\w+\}/g, "[a-zA-Z0-9_-]{1,100}") + "$",
      ).test(path.split("?")[0] ?? "") &&
      !path.includes("#"),
  );
  requireValue(
    write
      ? method === "POST" &&
          write.operation === operation &&
          write.path === path &&
          csrf
      : method === "GET",
  );
  const headers = new Headers({ "X-Correlation-ID": crypto.randomUUID() });
  if (write && csrf) {
    headers.set("Content-Type", "application/json");
    headers.set("Idempotency-Key", write.key);
    headers.set("X-CSRF-Token", csrf);
    if (write.edition) headers.set("If-Match", write.edition);
  }
  const ticket = scope.begin();
  const signals = [ticket.signal, AbortSignal.timeout(18000)];
  if (signal) signals.push(signal);
  const combined = AbortSignal.any(signals);
  try {
    const reply = await fetch("/api/v1" + path, {
      method,
      headers,
      body: write?.body,
      credentials: "same-origin",
      redirect: "error",
      cache: "no-store",
      signal: combined,
    });
    if (!ticket.current()) return { state: "obsolete" };
    const status = reply.status;
    const guest =
      (operation === "session" || operation === "operator") &&
      status === 401 &&
      reply.headers.has("x-csrf-token");
    if (!reply.ok && !guest) {
      // A stale notification preference has no authority over other settings.
      if (
        [401, 403, 409, 412].includes(status) &&
        !(operation === "preferences" && status === 412)
      )
        scope.invalidate();
      if (status === 409 || status === 412)
        return { state: "conflict", status };
      if (status >= 500 || status === 408)
        return { state: write ? "unknown" : "unavailable", status };
      return { state: "rejected", status };
    }
    const body: unknown = guest || status === 204 ? null : await reply.json();
    if (!ticket.current()) return { state: "obsolete" };
    combined.throwIfAborted();
    try {
      return {
        state: "confirmed",
        status,
        value: decode(body, reply.headers, status),
      };
    } catch {
      return { state: write ? "unknown" : "invalid", status };
    }
  } catch {
    if (!ticket.current()) return { state: "obsolete" };
    return { state: write ? "unknown" : "unavailable" };
  } finally {
    ticket.finish();
  }
}
