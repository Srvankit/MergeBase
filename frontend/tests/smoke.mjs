import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { brand } from "../src/config/brand.ts";
import { milestone } from "../src/mocks/preview.ts";

test("production homepage renders branding and the mock milestone", async (t) => {
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  await new Promise((resolve) => socket.close(resolve));
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    { stdio: "inherit", windowsHide: true },
  );
  t.after(() => {
    child.kill();
  });
  let response;
  for (let i = 0; i < 80 && child.exitCode === null; i++) {
    try {
      response = await fetch(`http://127.0.0.1:${port}/`, {
        signal: AbortSignal.timeout(10000),
      });
      break;
    } catch {
      await delay(250);
    }
  }
  assert.equal(response?.status, 200);
  for (const page of [
    response,
    await fetch(new URL("/marketplace", response.url)),
  ]) {
    assert.equal(page.status, 200);
    assert.equal(page.headers.has("x-powered-by"), false);
    assert.equal(page.headers.get("x-content-type-options"), "nosniff");
    assert.equal(
      page.headers.get("referrer-policy"),
      "strict-origin-when-cross-origin",
    );
    const policy = page.headers.get("content-security-policy")?.split(/;\s*/);
    for (const directive of ["base-uri", "object-src", "frame-ancestors"]) {
      assert.ok(policy?.includes(`${directive} 'none'`), directive);
    }
  }
  for (const route of ["/design-system", "/design-system/application"]) {
    assert.equal((await fetch(new URL(route, response.url))).status, 404);
  }
  assert.equal((await fetch(new URL("/mark.svg", response.url))).status, 200);
  const html = (await response.text())
    .split("<body")[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<!--.*?-->/g, "");
  assert.ok(html.includes(`<h1`) && html.includes(brand.headline));
  for (const value of [
    brand.name,
    brand.tagline,
    milestone.code,
    milestone.title,
  ])
    assert.ok(html.includes(value), value);
});
