import test from "node:test";
import assert from "node:assert/strict";
import { participantStore } from "../src/services/api/session-store.ts";
import { setImmediate } from "node:timers/promises";

test("active rediscovery remains single, stops hidden, clears offline, restores and fences late work", async (t) => {
  globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  globalThis.location = { origin: "https://localhost:3000" };
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.now() });
  const accountId = crypto.randomUUID(),
    expiresAt = new Date(Date.now() + 600000).toISOString();
  let calls = 0,
    offline = false;
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    if (offline) throw new TypeError("offline");
    return Response.json(
      {
        accountId,
        version: 1,
        status: "active",
        active: "Hunter",
        roles: ["Hunter"],
        expiresAt,
      },
      { headers: { "x-csrf-token": "fixture", etag: '"1"' } },
    );
  });
  const store = participantStore(),
    controls = store.start();
  t.after(() => {
    controls.stop();
    delete globalThis.document;
    delete globalThis.window;
    delete globalThis.location;
  });
  await setImmediate();
  const work = store.scope.begin();
  t.mock.timers.tick(55000);
  await setImmediate();
  assert.equal(calls, 2);
  assert.equal(work.current(), true);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(work.signal.aborted, true);
  t.mock.timers.tick(120000);
  await setImmediate();
  assert.equal(calls, 2);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  await setImmediate();
  assert.equal(store.scope.current().subject, accountId);
  offline = true;
  t.mock.timers.tick(55000);
  await setImmediate();
  assert.equal(store.scope.current().subject, null);
  offline = false;
  controls.refresh();
  await setImmediate();
  assert.equal(store.scope.current().subject, accountId);
  assert.equal(calls, 5);
});
