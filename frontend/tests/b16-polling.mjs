import test from "node:test";
import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { createScope } from "../src/services/api/scope.ts";
import { watchInbox, watchReceipt } from "../src/services/api/polling.ts";

function setup(t) {
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });
  globalThis.location = { origin: "https://localhost:3000" };
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    calls.push([path, init.method]);
    return new Response(null, { status: 503 });
  });
  const scope = createScope("participant"),
    results = [];
  const tick = async (ms) => {
    t.mock.timers.tick(ms);
    await setImmediate();
  };
  return { scope, calls, results, tick };
}
test("NT09 foreground backoff and manual retry after three failures", async (t) => {
  const { scope, calls, results, tick } = setup(t);
  watchInbox(scope, (r) => results.push(r));
  assert.throws(() => watchInbox(scope, () => {}));
  await tick(0);
  await tick(119999);
  assert.equal(calls.length, 1);
  await tick(1);
  await tick(239999);
  assert.equal(calls.length, 2);
  await tick(1);
  await tick(600000);
  assert.equal(calls.length, 3);
  assert.equal(results.at(-1), "manual");
});
test("Receipt refresh is read only, bounded and hidden-aware", async (t) => {
  const { scope, calls, results, tick } = setup(t);
  watchReceipt(scope, crypto.randomUUID(), (r) => results.push(r));
  await tick(1999);
  assert.equal(calls.length, 0);
  for (const ms of [1, 4000, 8000, 15000]) await tick(ms);
  assert.equal(calls.length, 4);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  await tick(91000);
  assert.equal(calls.length, 4);
  assert.ok(calls.every(([, method]) => method === "GET"));
  assert.equal(results.at(-1), "manual");
});
test("Invalidation cancels scheduled work and purges visible data", async (t) => {
  const { scope, calls, results, tick } = setup(t);
  watchInbox(scope, (r) => results.push(r));
  scope.invalidate();
  await tick(60000);
  assert.deepEqual(results, ["purge"]);
  assert.equal(calls.length, 0);
});
