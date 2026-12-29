import test from "node:test";
import assert from "node:assert/strict";
import { createScope } from "../src/services/api/scope.ts";
import { saveAccount, complete } from "../src/services/api/participant.ts";
import {
  detail,
  guestReferences,
  storeGuest,
  browse,
  saveLibrary,
} from "../src/services/api/market.ts";
import { staffSession } from "../src/services/api/operator.ts";
import { initiate, reconcile } from "../src/services/api/funding.ts";
import {
  submitLearning,
  visibleProgress,
} from "../src/services/api/education.ts";
import {
  notices,
  mark,
  destination,
  preferences,
} from "../src/services/api/notices.ts";
const origin = "https://localhost:3000";
globalThis.location = { origin };
const id = crypto.randomUUID(),
  tag = '"1"',
  csrf = "test";
function fixture(t) {
  const calls = [];
  const replies = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    calls.push({ path, init, body: init.body && JSON.parse(init.body) });
    const [data, status = 200, headers = {}] = replies.shift();
    return Response.json(data, { status, headers: { etag: tag, ...headers } });
  });
  return { scope: createScope("participant"), calls, replies };
}
test("AU04 AU06 unchanged token on draft and new CSRF on completion", async (t) => {
  const { scope, calls, replies } = fixture(t);
  const user = { state: "pending", csrf, edition: tag };
  const pending = {
    accountId: id,
    status: "pending",
    roles: [],
    expiresAt: new Date(Date.now() + 60000).toISOString(),
    version: 1,
  };
  replies.push(
    [pending],
    [
      { ...pending, status: "active", roles: ["Hunter"], active: "Hunter" },
      200,
      { "x-csrf-token": "rotated" },
    ],
  );
  const result = await saveAccount(
    scope,
    user,
    {
      name: "Test",
      handle: "test",
      stage: "Roles",
      roles: [],
      publication: true,
    },
    tag,
  );
  assert.equal(result.value.csrf, csrf);
  assert.equal(calls[0].body.publication, undefined);
  assert.equal((await complete(scope, result.value)).value.csrf, "rotated");
  assert.equal(calls[1].init.headers.get("if-match"), tag);
});
test("AU09 staff bootstrap has independent origin and challenge", async (t) => {
  const { scope, replies } = fixture(t);
  globalThis.location.origin = "https://127.0.0.1:3443";
  try {
    await assert.rejects(staffSession(scope));
    replies.push([{}, 401, { "x-csrf-token": csrf }]);
    assert.equal(
      (await staffSession(createScope("staff"))).value.kind,
      "challenge",
    );
  } finally {
    globalThis.location.origin = origin;
  }
});
test("MK02 MK06 refuse cross-category results and preserve authoritative totals", async (t) => {
  const { scope, replies } = fixture(t);
  const data = {
    items: [{ key: "practice-" + id, title: "Example", kind: "practice" }],
    counts: {
      practice: 7,
      funded: 0,
      requested: 0,
      discover: 0,
      saved: 0,
      recent: 0,
    },
    total: 7,
    page: 1,
    size: 1,
    asOf: new Date().toISOString(),
    facets: {},
  };
  replies.push(
    [data],
    [{ ...data, items: [{ ...data.items[0], kind: "funded" }] }],
  );
  const run = () => browse(scope, { category: "practice", page: 1, limit: 1 });
  assert.equal((await run()).value.total, 7);
  assert.equal((await run()).state, "invalid");
});
test("MK07 MK08 guest allowlist and account library conflict", async (t) => {
  const { scope, replies, calls } = fixture(t);
  const map = new Map(),
    storage = {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v),
    };
  const guest = guestReferences(storage);
  storeGuest(storage, { ...guest, saved: ["practice-" + id], csrf });
  assert.equal(guestReferences(storage).csrf, undefined);
  assert.throws(() =>
    storeGuest(storage, { ...guest, recent: Array(11).fill("practice-" + id) }),
  );
  replies.push([{}, 412]);
  assert.equal((await saveLibrary(scope, csrf, guest, tag)).state, "conflict");
  assert.deepEqual(calls[0].body.saved, []);
});
test("GV06 GV07 GV10 initiation stays pending and rejects inconsistent receipt", async (t) => {
  const { scope, replies, calls } = fixture(t);
  const usd = (minorUnits) => ({ currency: "USD", minorUnits });
  const data = {
    id,
    proposalId: id,
    kind: "funding",
    state: "pending",
    version: 1,
    reward: usd(100),
    fee: usd(2),
    amount: usd(102),
  };
  replies.push([data, 202], [{ ...data, amount: usd(103) }], [{}, 503]);
  const run = () => initiate(scope, csrf, id, 1, tag, true);
  assert.equal((await run()).value.state, "pending");
  assert.deepEqual(calls[0].body, { edition: 1, confirmed: true });
  assert.equal((await reconcile(scope, id)).state, "invalid");
  assert.equal((await run()).state, "unknown");
  assert.equal(calls.length, 3);
});
test("LP02 LP03 server grade is edition bound", async (t) => {
  const { scope, replies } = fixture(t);
  const result = {
    contentId: id,
    edition: 1,
    state: "passed",
    grade: 90,
    achievements: [],
    version: 1,
  };
  replies.push([result], [{ ...result, edition: 2 }]);
  const run = () =>
    submitLearning(scope, csrf, id, 1, tag, {
      operation: "assess",
      action: "grade",
      answers: {},
    });
  assert.equal((await run()).value.item.grade, 90);
  assert.equal((await run()).state, "unknown");
});
test("NT02 NT06 NT07 NT08 one snapshot write and independent navigation", async (t) => {
  const { scope, replies, calls } = fixture(t);
  replies.push(
    [
      {
        unread: 5,
        items: [],
        preferences: {
          muted: [],
          email: false,
          push: false,
          digest: "Off",
          quiet: false,
          from: "22:00",
          until: "07:00",
          zone: "UTC",
          reduce: false,
        },
      },
    ],
    [{ id, status: "readAll", version: 1 }],
    [{ path: "https://example.org" }],
  );
  const result = await notices(scope, { kind: "bulk" });
  assert.equal(result.value.unread, 5);
  assert.equal(
    (
      await mark(scope, csrf, {
        ...result.value.validator,
        action: "readAll",
        confirmed: true,
      })
    ).state,
    "confirmed",
  );
  assert.equal(calls[1].init.headers.get("if-match"), tag);
  assert.equal((await destination(scope, id)).state, "invalid");
  assert.equal(calls.filter((x) => x.init.method === "POST").length, 1);
});

import { developer, card, recruitment } from "../src/services/api/profile.ts";
import { registerInstallation } from "../src/services/api/market.ts";
import { contact, shortlist } from "../src/services/api/tenancy.ts";
import { report, inspect } from "../src/services/api/operator.ts";
const slug = "dev-" + id.replaceAll("-", "");
const person = {
  slug,
  name: slug,
  headline: "",
  passport: true,
  dimensions: [
    { name: "Experience", count: 0, sufficiency: "Unrated", score: null },
  ],
};
test("LP07 rejects synthetic scores and keeps an unrated dimension", () => {
  assert.equal(developer(person).dimensions[0].band, "Unrated");
  assert.throws(() =>
    developer({
      ...person,
      dimensions: [{ ...person.dimensions[0], score: 97 }],
    }),
  );
});
test("LP09 rejects mismatched or hidden Passport", async (t) => {
  const { scope, replies } = fixture(t);
  for (const change of [
    { passport: false },
    { slug: "dev-" + "0".repeat(32) },
  ]) {
    replies.push([{ card: { ...person, ...change } }]);
    assert.equal((await card(scope, slug, true)).state, "invalid");
  }
});
test("RC08 consent uses its own version and explicit confirmation", async (t) => {
  const { scope, replies, calls } = fixture(t);
  replies.push([{ status: "false", version: 4 }]);
  assert.equal((await recruitment(scope, csrf, 3, false)).value, 4);
  assert.equal(calls[0].init.headers.get("If-Match"), '"3"');
  assert.deepEqual(calls[0].body, { granted: false, confirmed: true });
});
test("RC04 RC06 isolate collection and candidate validators", async (t) => {
  const { scope, replies, calls } = fixture(t);
  replies.push(
    [{ id, status: "save" }],
    [
      {
        id,
        organization: "Org",
        message: "Hello",
        title: "Title",
        version: 1,
        status: "sent",
      },
    ],
  );
  await shortlist(scope, csrf, id, '"list"', { action: "save", slug });
  await contact(scope, csrf, id, '"candidate"', {
    title: "Title",
    message: "Hello",
    confirmed: true,
    slug,
  });
  assert.deepEqual(
    calls.map((c) => c.init.headers.get("If-Match")),
    ['"list"', '"candidate"'],
  );
  assert.equal(calls[1].path, "/api/v1/organizations/" + id + "/interests");
});
test("AD05 report inspection uses the target report validator", async (t) => {
  globalThis.location.origin = "https://127.0.0.1:3443";
  t.after(() => {
    globalThis.location.origin = origin;
  });
  const { calls, replies } = fixture(t),
    scope = createScope("staff");
  replies.push(
    [{ items: [{ id, title: "users", status: "active", fields: {} }] }],
    [{ id, status: "inspected" }],
  );
  const result = await report(scope, "users", id);
  assert.equal(
    (await inspect(scope, csrf, "users", id, result.value.tag, "Review")).value,
    id,
  );
  assert.equal(calls[1].init.headers.get("If-Match"), tag);
  assert.equal(calls[1].init.headers.has("X-Decision-Proof"), false);
});
test("MK09 registration rejects missing previously issued state before dispatch", (t) => {
  const { scope, calls } = fixture(t);
  assert.throws(() => registerInstallation(scope, csrf, "42", ""));
  assert.equal(calls.length, 0);
});

import { financialDecision } from "../src/services/api/operator.ts";
import { history } from "../src/services/api/funding.ts";
import { eligibility, queue, participate } from "../src/services/api/work.ts";
import { collections, talent, interests } from "../src/services/api/tenancy.ts";
test("AD06 settlement requires a scoped report and a gateway with no client proof", async (t) => {
  globalThis.location.origin = "https://127.0.0.1:3443";
  t.after(() => {
    globalThis.location.origin = origin;
  });
  const { calls, replies } = fixture(t),
    scope = createScope("staff");
  const stamp = '"' + "c".repeat(64) + '"';
  const row = {
    id,
    status: "eligible",
    title: "Simulated",
    fields: { tag: stamp, winner: id, reserved: "false" },
  };
  for (const enabled of [false, true]) {
    replies.push([
      { items: [row] },
      200,
      enabled ? { "x-decision-gateway": "available" } : {},
    ]);
    const current = await report(scope, "settlements", id);
    assert.equal(current.value.rows[0].decisionTag, enabled ? stamp : null);
  }
  replies.push([{}, 503]);
  assert.equal(
    (
      await financialDecision(
        scope,
        csrf,
        "settlements",
        id,
        stamp,
        "Independent review",
      )
    ).state,
    "unknown",
  );
  assert.equal(calls.length, 3);
  assert.equal(calls[2].init.headers.get("If-Match"), stamp);
  assert.equal(calls[2].init.headers.has("X-Decision-Proof"), false);
  assert.deepEqual(calls[2].body, {
    confirmed: true,
    reason: "Independent review",
  });
});
test("CW04 CW05 display only own rank and use the server offer edition", async (t) => {
  const { scope, calls, replies } = fixture(t);
  const expiresAt = "2035-01-01T00:00:00Z";
  replies.push(
    [{ items: [{ rank: 1, state: "waiting", own: false }] }],
    [{ items: [{ rank: 1, state: "offered", own: true }] }],
    [{ allowed: true, code: "offer", edition: 3, expiresAt }],
    [{ id, bountyId: id, state: "active", edition: 3, expiresAt }],
  );
  assert.equal((await queue(scope, id)).state, "invalid");
  assert.equal((await queue(scope, id)).value.items[0].rank, 1);
  const current = (await eligibility(scope, id)).value;
  assert.equal(
    (await participate(scope, csrf, id, "accept", current.edition, current.tag))
      .value.state,
    "active",
  );
  assert.deepEqual(calls[3].body, { edition: 3, action: "accept" });
});
test("MK06 RC04 forward opaque cursors independently without inferring totals", async (t) => {
  const { scope, calls, replies } = fixture(t);
  const cursor = "20.opaque";
  for (const read of [
    () => history(scope, cursor),
    () => collections(scope, id, cursor),
    () => talent(scope, id, "Git", cursor),
    () => interests(scope, id, cursor),
  ]) {
    replies.push([{ items: [], createValidator: tag }]);
    const result = await read();
    assert.equal(result.state, "confirmed");
    assert.equal(
      new URL(calls.at(-1).path, origin).searchParams.get("cursor"),
      cursor,
    );
    assert.equal("total" in result.value, false);
  }
});

test("AD07 stale notification preferences preserve unrelated work but denial invalidates it", async (t) => {
  const { scope, replies } = fixture(t);
  const pending = scope.begin();
  const save = () =>
    preferences(
      scope,
      csrf,
      { kind: "preferences", edition: tag },
      {
        muted: [],
        digest: "Off",
        email: false,
        push: false,
        quiet: false,
        reduce: false,
        zone: "UTC",
        from: "22:00",
        until: "07:00",
      },
    );
  replies.push([{}, 412], [{}, 403]);
  assert.equal((await save()).state, "conflict");
  assert.equal(pending.current(), true);
  assert.equal((await save()).status, 403);
  assert.equal(pending.signal.aborted, true);
});
test("GV09 restricted availability survives detail decoding and unknown states fail closed", async (t) => {
  const { scope, replies } = fixture(t);
  const key = "funded-" + id;
  const card = {
    kind: "funded",
    key,
    bountyId: id,
    title: "Example",
    reward: { currency: "USD", minorUnits: 100 },
  };
  for (const availability of ["Restricted", undefined, "invented"])
    replies.push([{ ...card, availability }]);
  assert.equal((await detail(scope, key)).value.availability, "Restricted");
  assert.equal((await detail(scope, key)).value.availability, "Unknown");
  assert.equal((await detail(scope, key)).state, "invalid");
});

test("J08 match progress across private pages by identity and edition", async (t) => {
  const { scope, replies, calls } = fixture(t);
  const nextCursor = "20.1893456000." + "x".repeat(43);
  const item = {
    contentId: id,
    edition: 1,
    version: 1,
    state: "passed",
    grade: 100,
    achievements: [],
  };
  replies.push(
    [{ items: [item], nextCursor }],
    [{ items: [{ ...item, edition: 2 }] }],
  );
  const result = await visibleProgress(
    scope,
    [{ id, edition: 2 }],
    false,
    new AbortController().signal,
  );
  assert.equal(result.value.items.length, 1);
  assert.equal(result.value.items[0].edition, 2);
  assert.equal(
    new URL(calls[1].path, origin).searchParams.get("cursor"),
    nextCursor,
  );
  replies.push([{ items: [], nextCursor }], [{ items: [], nextCursor }]);
  assert.equal(
    (
      await visibleProgress(
        scope,
        [{ id, edition: 2 }],
        true,
        new AbortController().signal,
      )
    ).state,
    "unavailable",
  );
});
