import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createServer as secure, request } from "node:https";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFileSync, mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { match, boundary, hosts } from "../server/boundary.mjs";
import inventory from "../operations.json" with { type: "json" };
import spec from "../../contracts/openapi/mergebase.json" with { type: "json" };

test("TR02-04 independent operation and realm checks", () => {
  const counts = { staff: 0, participant: 0, provider: 0, refused: 0 };
  for (const [path, methods] of Object.entries(spec.paths))
    for (const [verb, { operationId: id }] of Object.entries(methods)) {
      if (!id) continue;
      const realm = ["link", "unlink"].includes(id)
        ? "refused"
        : ["paymentEvent", "githubEvent"].includes(id)
          ? "provider"
          : path.startsWith("/admin/")
            ? "staff"
            : "participant";
      counts[realm]++;
      assert.deepEqual(inventory[id], [verb.toUpperCase(), path, realm]);
      for (const r of Object.keys(hosts))
        assert.equal(
          match(
            r,
            verb.toUpperCase(),
            "/api/v1" + path.replaceAll(/\{\w+\}/g, "a"),
          ),
          realm === r ? id : undefined,
        );
    }
  assert.equal(Object.keys(inventory).length, 73);
  assert.deepEqual(counts, {
    staff: 8,
    participant: 61,
    provider: 2,
    refused: 2,
  });
});
test("TR01-10 isolated verified TLS to fixed loopback fixture", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "mb-tls-"));
  const file = join(dir, "local.p12");
  const passphrase = randomUUID();
  const run = (...args) =>
    execFileSync(
      "keytool",
      [
        ...args,
        "-keystore",
        file,
        "-storepass:env",
        "MB_TEST_PASS",
        "-alias",
        "local",
      ],
      {
        env: { ...process.env, MB_TEST_PASS: passphrase },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
  let pfx, ca;
  try {
    run(
      "-genkeypair",
      "-storetype",
      "PKCS12",
      "-keyalg",
      "RSA",
      "-dname",
      "CN=localhost",
      "-ext",
      "SAN=dns:localhost,ip:127.0.0.1",
      "-validity",
      "1",
    );
    pfx = readFileSync(file);
    ca = run("-exportcert", "-rfc");
  } finally {
    try {
      unlinkSync(file);
    } finally {
      rmdirSync(dir);
    }
  }
  let received;
  const cookies = ["mb", "flow"].map(
    (name) =>
      "__Host-" + name + "=test; Path=/; Secure; HttpOnly; SameSite=Lax",
  );
  const api = createServer((req, res) => {
    received = req.headers;
    res.writeHead(412, {
      "Set-Cookie": req.url.endsWith("?conflict")
        ? [cookies[0] + "; SameSite=None"]
        : cookies,
      ETag: '"7"',
      "X-CSRF-Token": "fresh",
    });
    res.end("{}");
  });
  async function listen(server, port) {
    server.listen(port, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
  }
  await listen(api, 8080);
  for (const realm of Object.keys(hosts)) {
    const server = secure(
      { pfx, passphrase },
      boundary(realm, () => assert.fail()),
    );
    await listen(server, 0);
    const send = (path, headers = {}, body = "{}", method = "POST") =>
      new Promise((resolve, reject) => {
        const req = request(
          {
            host: "127.0.0.1",
            port: server.address().port,
            servername: realm === "participant" ? "localhost" : "",
            ca,
            path,
            method,
            agent: false,
            headers: {
              host: hosts[realm],
              origin: "https://" + hosts[realm],
              "content-type": "application/json",
              ...headers,
            },
          },
          (res) => {
            res.resume();
            resolve(res);
          },
        );
        req.on("error", reject);
        req.end(body);
      });
    const path = "/api/v1/me/settings";
    assert.equal((await send("/api/v1/hooks/github")).statusCode, 404);
    if (realm === "staff") {
      assert.equal((await send(path)).statusCode, 404);
      for (const action of [
        "settlements/" + randomUUID() + "/authorization",
        "disputes/" + randomUUID() + "/acknowledgements",
      ]) {
        const noGateway = await send("/api/v1/admin/" + action, {
          "if-match": '"' + "a".repeat(64) + '"',
          "idempotency-key": randomUUID(),
          "x-decision-proof": "ignored",
          cookie: "__Host-ops=test",
        });
        assert.equal(noGateway.statusCode, 403);
      }
      continue;
    }
    assert.equal(
      (await send(path, { origin: "https://127.0.0.1:3443" })).statusCode,
      403,
    );
    assert.equal((await send(path, {}, "x".repeat(262145))).statusCode, 413);
    const key = randomUUID();
    const response = await send(path, {
      "if-match": '"6"',
      "idempotency-key": key,
      "x-decision-proof": "ignored",
      cookie: "__Host-mb=test; __Host-ops=ignored",
    });
    assert.equal(response.statusCode, 412);
    assert.deepEqual(response.headers["set-cookie"], cookies);
    assert.equal(response.headers.etag, '"7"');
    assert.equal(response.headers["cache-control"], "no-store");
    assert.equal(received["if-match"], '"6"');
    assert.equal(received["idempotency-key"], key);
    assert.equal(received.cookie, "__Host-mb=test");
    assert.equal(received["x-decision-proof"], undefined);
    const conflict = await send(path + "?conflict");
    assert.equal(conflict.statusCode, 502);
    assert.equal(conflict.headers["set-cookie"], undefined);
    const failure = await send(
      "/api/v1/oauth/callback?state=fixture",
      { "sec-fetch-mode": "navigate", "sec-fetch-site": "cross-site" },
      "",
      "GET",
    );
    assert.equal(failure.statusCode, 303);
    assert.equal(failure.headers.location, "/auth/sign-in?error=callback");
    assert.equal(received["sec-fetch-site"], "cross-site");
  }
});
