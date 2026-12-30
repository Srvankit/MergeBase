import { request } from "node:http";
import operations from "../operations.json" with { type: "json" };

export const hosts = { participant: "localhost:3000", staff: "127.0.0.1:3443" };
const routes = Object.entries(operations).map(
  ([id, [method, path, realm]]) => ({
    id,
    method,
    realm,
    pattern: new RegExp(
      "^/api/v1" + path.replace(/\{\w+\}/g, "[A-Za-z0-9_-]{1,100}") + "$",
    ),
  }),
);
export function match(realm, method, path) {
  if (!Object.hasOwn(hosts, realm)) return;
  return routes.find(
    (r) => r.realm === realm && r.method === method && r.pattern.test(path),
  )?.id;
}
export const inbound = [
  "accept",
  "content-type",
  "x-csrf-token",
  "if-match",
  "idempotency-key",
  "x-correlation-id",
  "origin",
];
const outbound = [
  "content-type",
  "x-csrf-token",
  "x-staff-csrf-token",
  "etag",
  "x-correlation-id",
  "retry-after",
  "www-authenticate",
];
function validAttributes(cookie, realm) {
  const attributes = cookie
    .split(";")
    .slice(1)
    .map((part) => part.trim());
  const names = attributes.map((part) =>
    part.split("=")[0].trim().toLowerCase(),
  );
  return (
    !names.includes("domain") &&
    new Set(names).size === names.length &&
    [
      "Secure",
      "HttpOnly",
      "Path=/",
      realm === "staff" ? "SameSite=Strict" : "SameSite=Lax",
    ].every((required) => attributes.includes(required))
  );
}
export function boundary(realm, render, authorizeDecision, deployment) {
  const host = deployment?.host ?? hosts[realm];
  if (!Object.hasOwn(hosts, realm)) throw Error("Invalid realm");
  const cookies =
    realm === "staff" ? /^__Host-(staff|ops)=/ : /^__Host-(mb|flow)=/;
  return async (req, res) => {
    const fail = (status) => {
      if (!res.headersSent)
        res.writeHead(status, { "Cache-Control": "no-store" });
      res.end();
    };
    const path = req.url.split("?")[0];
    if (
      req.headers.host !== host ||
      req.headersDistinct.host?.length !== 1 ||
      req.headersDistinct.cookie?.length > 1 ||
      !path.startsWith("/") ||
      /[\\%]|\/\/|\/\.{1,2}(\/|$)/.test(path)
    )
      return fail(400);
    if (deployment) {
      for (const key of Object.keys(req.headers))
        if (
          /^(forwarded|x-forwarded-.*|x-decision-proof|x-middleware-.*)$/i.test(
            key,
          )
        )
          delete req.headers[key];
    }
    if (!/^\/api(?:\/|$)/i.test(path)) return render(req, res);
    const id = match(realm, req.method, path);
    if (!id) return fail(404);
    const h = req.headers;
    if (
      req.url.length > 8192 ||
      h["content-encoding"] ||
      inbound.some((k) => req.headersDistinct[k]?.length > 1)
    )
      return fail(400);
    if ((req.method === "POST" || h.origin) && h.origin !== "https://" + host)
      return fail(403);
    if (
      id !== "callback" &&
      h["sec-fetch-site"] &&
      !["same-origin", "none"].includes(h["sec-fetch-site"])
    )
      return fail(403);
    if (
      req.method === "POST" &&
      !/^application\/json(?: *; *charset=utf-8)?$/i.test(
        h["content-type"] ?? "",
      )
    )
      return fail(415);
    const headers = { host };
    if (h["sec-fetch-site"]) headers["sec-fetch-site"] = h["sec-fetch-site"];
    for (const k of inbound) if (h[k]) headers[k] = h[k];
    const selected = h.cookie
      ?.split(/;\s*/)
      .filter((c) => cookies.test(c))
      .join("; ");
    if (selected) headers.cookie = selected;
    const abort = new AbortController();
    const deadline = setTimeout(() => {
      abort.abort();
      if (!res.writableEnded) fail(504);
    }, 15000);
    res.once("close", () => {
      clearTimeout(deadline);
      abort.abort();
    });
    try {
      let size = 0;
      const parts = [];
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > 262144) return fail(413);
        parts.push(chunk);
      }
      if (size && req.method === "GET") return fail(400);
      if (abort.signal.aborted) return;
      if (id === "reserve" || id === "acknowledge") {
        if (
          !authorizeDecision ||
          !selected ||
          !headers["if-match"] ||
          !headers["idempotency-key"]
        )
          return fail(403);
        const proof = await authorizeDecision({
          operation: id,
          path,
          body: Buffer.concat(parts).toString("utf8"),
          validator: headers["if-match"],
          key: headers["idempotency-key"],
          cookie: selected,
          signal: abort.signal,
        });
        if (!proof || typeof proof !== "string" || abort.signal.aborted)
          return fail(403);
        headers["x-decision-proof"] = proof;
      }
      const upstream = (deployment?.request ?? request)(
        {
          hostname: "127.0.0.1",
          port: 8080,
          path: req.url,
          method: req.method,
          headers,
          signal: abort.signal,
        },
        (reply) => {
          const output = {
            "cache-control": "no-store",
            "x-content-type-options": "nosniff",
            "referrer-policy": "no-referrer",
          };
          for (const k of outbound)
            if (reply.headers[k]) output[k] = reply.headers[k];
          if (id === "report" && authorizeDecision)
            output["x-decision-gateway"] = "available";
          const set = reply.headers["set-cookie"] ?? [];
          if (set.some((c) => !cookies.test(c) || !validAttributes(c, realm))) {
            reply.resume();
            return fail(502);
          }
          if (set.length) output["set-cookie"] = set;
          reply.on("error", () => res.destroy());
          if (id === "callback" && h["sec-fetch-mode"] === "navigate") {
            reply.resume();
            res.writeHead(303, {
              ...output,
              location:
                reply.statusCode === 200
                  ? "/workspace"
                  : "/auth/sign-in?error=callback",
            });
            res.end();
            return;
          }
          res.writeHead(reply.statusCode, output);
          reply.pipe(res);
        },
      );
      upstream.on("error", () => {
        if (!abort.signal.aborted) fail(502);
      });
      upstream.end(Buffer.concat(parts));
    } catch {
      if (!abort.signal.aborted) fail(502);
    }
  };
}
