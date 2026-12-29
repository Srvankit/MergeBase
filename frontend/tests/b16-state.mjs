import test from "node:test";
import assert from "node:assert/strict";
import { coordinate, createScope } from "../src/services/api/scope.ts";
import { participantStore } from "../src/services/api/session-store.ts";
import { command, exchange } from "../src/services/api/transport.ts";
import { session, discover } from "../src/services/api/participant.ts";
import { instant, opportunity, natural } from "../src/services/api/decode.ts";
globalThis.location = { origin: "https://localhost:3000" };

test(
  "ST09 only a realm-specific invalidation signal crosses tabs",
  { timeout: 3000 },
  async (t) => {
    const first = createScope("participant"),
      second = createScope("participant"),
      staff = createScope("staff");
    const channels = [first, second, staff].map(coordinate);
    const observer = new BroadcastChannel("mergebase.invalidate.participant");
    t.after(() => {
      observer.close();
      channels.forEach((channel) => channel.close());
    });
    const message = new Promise((resolve) => {
      observer.onmessage = (e) => resolve(e.data);
    });
    const changed = new Promise((resolve) => second.subscribe(resolve));
    first.invalidate({
      subject: crypto.randomUUID(),
      session: 1,
      role: "Hunter",
      organization: null,
      consent: 1,
    });
    const pending = second.begin();
    channels[0].clear();
    assert.equal(await message, "invalidate");
    await changed;
    assert.ok(pending.signal.aborted);
    assert.equal(staff.current().generation, 0);
  },
);

test("AU07 expiry clears subject and cancels protected work", async (t) => {
  globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.now() });
  const accountId = crypto.randomUUID();
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      {
        accountId,
        version: 2,
        status: "active",
        active: "Hunter",
        roles: ["Hunter"],
        expiresAt: new Date(Date.now() + 60000).toISOString(),
      },
      { headers: { "x-csrf-token": "fixture", etag: '"2"' } },
    ),
  );
  const store = participantStore();
  const controls = store.start();
  t.after(() => {
    controls.stop();
    delete globalThis.window;
    delete globalThis.document;
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(store.scope.current().subject, accountId);
  const pending = store.scope.begin();
  t.mock.timers.tick(60000);
  assert.equal(store.current().state, "expired");
  assert.equal(store.scope.current().subject, null);
  assert.ok(pending.signal.aborted);
});

test("AU01 guest bootstrap requires CSRF", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(null, {
        status: 401,
        headers: { "x-csrf-token": "fixture" },
      }),
  );
  const result = await discover(createScope("participant"));
  assert.equal(result.value.kind, "guest");
  assert.throws(() => session(null, new Headers(), 401));
});
test("AU05 reject ungranted roles and stale editions", () => {
  const body = {
    accountId: crypto.randomUUID(),
    version: 2,
    status: "active",
    active: "Hunter",
    roles: ["Hunter"],
    expiresAt: new Date(Date.now() + 60000).toISOString(),
  };
  const headers = new Headers({ "x-csrf-token": "fixture", etag: '"2"' });
  assert.equal(session(body, headers, 200).active, "Hunter");
  assert.throws(() => session({ ...body, active: "Company" }, headers, 200));
  assert.throws(() => session({ ...body, version: 3 }, headers, 200));
});
test("ST01-08 realm isolation and late completion after generation change", async (t) => {
  const scope = createScope("participant"),
    staff = createScope("staff");
  const response = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", () => response.promise);
  const pending = discover(scope);
  scope.invalidate();
  response.resolve(
    new Response(null, {
      status: 401,
      headers: { "x-csrf-token": "obsolete" },
    }),
  );
  assert.equal((await pending).state, "obsolete");
  assert.equal(staff.current().generation, 0);
  await assert.rejects(discover(staff));
});
test("GV07 ambiguous command never auto-retries and identical explicit retry retains key", async (t) => {
  const scope = createScope("participant");
  const path = "/session/end",
    operation = "logout";
  const write = command(operation, path, { confirmed: true });
  const calls = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    calls.push(options.headers.get("idempotency-key"));
    throw Error("offline");
  });
  const send = () =>
    exchange(scope, {
      operation,
      path,
      write,
      csrf: "fixture",
      decode: () => null,
    });
  assert.equal((await send()).state, "unknown");
  assert.deepEqual(calls, [write.key]);
  await send();
  assert.deepEqual(calls, [write.key, write.key]);
  assert.notEqual(
    command(operation, path, { confirmed: false }).key,
    write.key,
  );
});
test("MK01 canonical identity and numeric and time bounds", () => {
  const key = "practice-" + crypto.randomUUID();
  assert.equal(opportunity(key), key);
  assert.throws(() => opportunity("funded-1"));
  assert.throws(() => instant("2026-02-30T00:00:00Z"));
  assert.throws(() => natural(Number.MAX_SAFE_INTEGER + 1));
});
