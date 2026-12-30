import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { Readable } from "node:stream";
import { config, handle, envelope } from "../server/managed.mjs";
import routes from "../operations.json" with { type: "json" };
const app = "https://participant.netlify.app",
  staff = "https://staff.netlify.app";
const env = {
  NODE_ENV: "production",
  MB_STAGE: "staging",
  MB_DEPLOYMENT_MODE: "managed-staging",
  MB_FINANCE_MODE: "simulation",
  MB_FRONTEND_REALM: "participant",
  MB_SITE_ID: "site",
  MB_KEY_VERSION: "v1",
  MB_API_ORIGIN: "https://example.onrender.com",
  MB_PARTICIPANT_ORIGIN: app,
  MB_STAFF_ORIGIN: staff,
  MB_SIGNING_KEY: generateKeyPairSync("ed25519")
    .privateKey.export({ type: "pkcs8", format: "der" })
    .toString("base64"),
};
const c = config(env, app, staff);
const request = (path, headers = {}) =>
  new Request(app + "/api/v1/" + path, {
    headers: { host: c.host, ...headers },
  });
test("managed bindings reject unsafe destinations and preview credentials", () => {
  for (const change of [
    { MB_API_ORIGIN: "http://bad" },
    { CONTEXT: "deploy-preview" },
    { MB_FINANCE_MODE: "live" },
    { NEXT_PUBLIC_SECRET: "unsafe" },
    { MB_PARTICIPANT_ORIGIN: staff },
  ])
    assert.throws(() => config({ ...env, ...change }, app, staff));
});
test("managed backend route inventory equals participant registry", () => {
  assert.deepEqual(
    readFileSync(
      new URL(
        "../../backend/src/main/resources/managed-routes.txt",
        import.meta.url,
      ),
      "utf8",
    )
      .trim()
      .split(/\r?\n/),
    Object.values(routes)
      .filter((a) => a[2] === "participant")
      .map(
        ([m, p]) =>
          m + " /api/v1" + p.replace(/\{\w+\}/g, "[A-Za-z0-9_-]{1,100}"),
      ),
  );
});
test("reject ambiguous or cross-realm requests", async () => {
  for (const r of [
    request("session?a=b&%61=c"),
    request("%73ession"),
    request("admin/session"),
    request("session", { origin: staff }),
    request("session", { "x-csrf-token": "1, 2" }),
  ]) {
    assert.ok((await handle(r, c, () => assert.fail())).status >= 400);
  }
});
test("callback preserves secure cookies and drops unrelated headers", async () => {
  const result = await handle(
    request("oauth/callback?code=x&state=y", {
      "sec-fetch-mode": "navigate",
      cookie: "__Host-flow=a; __Host-staff=b",
    }),
    c,
    (_, options, reply) => {
      assert.equal(options.headers.cookie, "__Host-flow=a");
      return {
        on() {},
        end() {
          reply(
            Object.assign(Readable.from([]), {
              statusCode: 200,
              headers: {
                "set-cookie": ["mb", "flow"].map(
                  (k) =>
                    "__Host-" +
                    k +
                    "=a; Secure; HttpOnly; Path=/; SameSite=Lax",
                ),
                "x-secret": "hidden",
              },
            }),
          );
        },
      };
    },
  );
  assert.equal(result.status, 303);
  assert.equal(result.headers.getSetCookie().length, 2);
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.equal(result.headers.get("x-secret"), null);
});
test("each attempt signs with a fresh nonce", () => {
  const sign = () => envelope(c, "GET", "/api/v1/session", {}, Buffer.alloc(0));
  assert.notEqual(sign(), sign());
});
