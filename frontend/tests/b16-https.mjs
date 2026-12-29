import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { createServer as secure } from "node:https";
import { chromium } from "playwright-core";
import { localTLS } from "../server/tls.mjs";
import { hosts, boundary } from "../server/boundary.mjs";

test("Chrome trusts both origins and enforces separate secure cookie realms", async (t) => {
  const tls = localTLS();
  async function bind(server, port) {
    server.listen(port, "127.0.0.1");
    await once(server, "listening");
    t.after(() => {
      server.closeAllConnections();
      server.close();
    });
  }
  await bind(
    createServer((req, res) => {
      const staff = req.url.startsWith("/api/v1/admin/");
      const names = staff ? ["staff", "ops"] : ["mb", "flow"];
      const session = req.url.endsWith("/session");
      const good =
        req.headers.host === hosts[staff ? "staff" : "participant"] &&
        req.headers.origin === "https://" + req.headers.host &&
        req.headers["x-csrf-token"] === "fixture" &&
        req.headers["if-match"] === '"3"' &&
        req.headers["idempotency-key"] &&
        !req.headers["x-decision-proof"] &&
        names.every((n) =>
          req.headers.cookie?.includes("__Host-" + n + "=fixture"),
        );
      res.writeHead(
        session ? 401 : good ? 412 : 403,
        session
          ? {
              "set-cookie": names.map(
                (n) =>
                  "__Host-" +
                  n +
                  "=fixture; Path=/; Secure; HttpOnly; SameSite=" +
                  (staff ? "Strict" : "Lax"),
              ),
              "x-csrf-token": "fixture",
            }
          : { etag: '"4"' },
      );
      res.end("{}");
    }),
    8080,
  );
  for (const [realm, host] of Object.entries(hosts)) {
    await bind(
      secure(
        tls,
        boundary(realm, (_, res) => {
          res.setHeader("Content-Type", "text/html");
          res.end("<title>Transport verification</title>");
        }),
      ),
      Number(host.split(":")[1]),
    );
  }
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([k]) => !k.toUpperCase().startsWith("MB_"),
    ),
  );
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    env,
    args: ["--disable-background-networking"],
  });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    for (const [realm, host] of Object.entries(hosts)) {
      const origin = "https://" + host;
      const response = await page.goto(origin);
      assert.ok(
        response.ok() &&
          (await response.securityDetails())?.protocol.startsWith("TLS"),
      );
      const staff = realm === "staff";
      const result = await page.evaluate(async (staff) => {
        const get = async (path) => fetch("/api/v1" + path);
        const session = await get(staff ? "/admin/session" : "/session");
        const send = async (csrf) =>
          fetch(staff ? "/api/v1/admin/logout" : "/api/v1/session/end", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "if-match": '"3"',
              "idempotency-key": crypto.randomUUID(),
              "x-csrf-token": csrf,
              "x-decision-proof": "untrusted",
            },
            body: "{}",
          });
        const write = await send(session.headers.get("x-csrf-token"));
        return [
          isSecureContext,
          session.status,
          session.headers.get("cache-control"),
          document.cookie === "",
          session.headers.has("set-cookie"),
          write.status,
          write.headers.get("etag"),
          (await send("wrong")).status,
          (await get(staff ? "/session" : "/admin/session")).status,
          (await get("/hooks/github")).status,
        ];
      }, staff);
      assert.deepEqual(result, [
        true,
        401,
        "no-store",
        true,
        false,
        412,
        '"4"',
        403,
        404,
        404,
      ]);
      const cookies = await context.cookies(origin);
      assert.equal(cookies.length, 2);
      assert.ok(
        cookies.every(
          (c) =>
            c.secure && c.httpOnly && c.sameSite === (staff ? "Strict" : "Lax"),
        ),
      );
    }
  } finally {
    await browser.close();
  }
});
