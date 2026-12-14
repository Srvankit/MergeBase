import test from "node:test";
import assert from "node:assert/strict";
import { mockMarketplace as service } from "../src/services/providers/mock-marketplace.ts";
import { inventory, asOf, sampleLimits } from "../src/mocks/marketplace.ts";
import {
  parseQuery,
  serialize,
  updateQuery,
  major,
  toMinor,
} from "../src/features/marketplace/query.ts";
import {
  parseLibrary,
  recordView,
  toggleSaved,
  emptyLibrary,
} from "../src/features/marketplace/library.ts";
import {
  deadline,
  trustText,
  participation,
  freshness,
} from "../src/features/marketplace/presentation.ts";
import { formatMoney } from "../src/lib/money.ts";
const query = (s) => parseQuery(s, service.options);
const browse = (s, library = emptyLibrary) => service.browse(query(s), library);
test("catalog size, identity, monetary and consent invariants", async () => {
  assert.equal(new Set(inventory.map((o) => o.id)).size, 120);
  assert.deepEqual((await browse("")).counts, {
    funded: 40,
    discover: 40,
    requested: 20,
    practice: 20,
    saved: 0,
    recent: 0,
  });
  const ids = new Set();
  for (const o of inventory) {
    assert.deepEqual(await service.summary(o.id), o);
    assert(o.created <= o.updated && o.updated <= asOf);
    if (o.kind === "funded") {
      assert(!ids.has(o.bounty.issueId));
      ids.add(o.bounty.issueId);
      assert.equal(o.consent, "Verified");
      assert.equal(o.funding, "confirmed");
      assert.equal(o.bounty.issueId, o.issue.id);
      assert(Number.isSafeInteger(o.bounty.reward.minorUnits));
      assert(
        o.capacity === null ||
          (o.capacity <= sampleLimits.maximumSlots &&
            o.participants <= o.capacity),
      );
      assert(participation(o).length > 0);
    } else assert(!("bounty" in o));
  }
  assert.equal(await service.summary("invalid"), undefined);
  assert.equal(formatMoney(inventory[0].bounty.reward), "$750.00");
});
test("stable summary IDs survive paging, sorting and library reload", async () => {
  const saved = [];
  for (const kind of ["funded", "discover", "requested", "practice"]) {
    const id = kind + "-1";
    const item = await service.summary(id);
    assert.equal(item.kind, kind);
    if (kind === "funded") assert.equal(item.bounty.id, id);
    if (kind !== "practice")
      assert.equal(item.repo.fullName, "orbit-labs/relay");
    const url = "category=" + kind + "&sort=difficulty&size=6";
    const { pages } = await browse(url);
    const ids = new Set();
    for (let page = 1; page <= pages; page++) {
      const result = await browse(url + "&page=" + page);
      for (const entry of result.items) ids.add(entry.id);
    }
    assert.deepEqual(
      ids,
      new Set(inventory.filter((o) => o.kind === kind).map((o) => o.id)),
    );
    saved.push(id);
  }
  const library = parseLibrary(JSON.stringify({ saved, recent: saved }));
  for (const category of ["saved", "recent"]) {
    const { items } = await browse("category=" + category, library);
    assert.deepEqual(new Set(items.map((o) => o.id)), new Set(saved));
  }
});
test("search across title, description, repo, language and labels", async () => {
  for (const term of [
    "HEADERS",
    "caller",
    "orbit-labs",
    "TypeScript",
    "help wanted",
    "HTTP",
    "Node.js",
  ]) {
    assert((await browse("q=" + term)).total > 0);
  }
  assert.equal((await browse("q=not-a-record")).total, 0);
  assert.equal(
    (await browse("q=relay+retry")).items.every((o) =>
      o.repo.fullName.endsWith("relay"),
    ),
    true,
  );
});
test("OR within facets, AND across facets, amount filters and counts", async () => {
  const rows = await browse(
    "tech=Go&tech=Python&difficulty=Advanced&min=400&max=1600",
  );
  assert(rows.total > 0);
  assert(
    rows.items.every(
      (o) =>
        ["Go", "Python"].includes(o.language) &&
        o.difficulty === "Advanced" &&
        o.bounty.reward.minorUnits >= 40000 &&
        o.bounty.reward.minorUnits <= 160000,
    ),
  );
  assert.equal(
    (await browse("availability=Queue")).items.every(
      (o) => o.participants === o.capacity,
    ),
    true,
  );
  assert.equal((await browse("min=100000")).counts.discover, 40);
  assert.equal(
    (await browse("category=discover&fresh=Updated+today")).items[0].updated,
    asOf,
  );
  assert.equal(
    (await browse("deadline=Ending+soon+(48h)")).items.every((o) =>
      deadline(o.deadline, asOf).includes("Ending"),
    ),
    true,
  );
});
test("URL canonicalization and safe category changes", () => {
  const q = query(
    "category=funded&tech=Go&tech=Go&tech=fake&min=20.25&max=1&q=%20two+++words&page=2&sort=high&mode=Open+Race&x=bad",
  );
  assert.deepEqual(q.filters.tech, ["Go"]);
  assert.equal(q.min, 100);
  assert.equal(q.max, 2025);
  assert.equal(q.q, "two words");
  assert.deepEqual(query(serialize(q)), q);
  const practice = updateQuery(q, { category: "practice" }, service.options);
  assert.deepEqual(practice.filters, { tech: ["Go"] });
  assert.equal(practice.page, 1);
  assert.equal(practice.sort, "relevance");
  assert.equal(practice.max, undefined);
  assert.deepEqual(
    query(
      "page=-1&sort=bad&category=unknown&size=99&view=bad&demo=error&min=-100",
    ),
    query(""),
  );
  assert.equal(major(toMinor("120.09")), "120.09");
  assert.equal(toMinor("1.234"), undefined);
});
test("stable ordering, bounded pages and category-specific sorting", async () => {
  for (const [sort, key] of Object.entries({
    high: (o) => -o.bounty.reward.minorUnits,
    low: (o) => o.bounty.reward.minorUnits,
    ending: (o) => Date.parse(o.deadline),
    updated: (o) => -Date.parse(o.updated),
    newest: (o) => -Date.parse(o.created),
  })) {
    const first = await browse("sort=" + sort + "&size=24");
    const last = await browse("sort=" + sort + "&size=24&page=5000");
    assert.equal(last.page, 2);
    const all = [...first.items, ...last.items];
    assert.equal(new Set(all.map((o) => o.id)).size, 40);
    assert(all.every((o, i) => i === 0 || key(o) >= key(all[i - 1])));
    assert.deepEqual(await browse("sort=" + sort + "&size=24"), first);
  }
  assert.equal(query("category=requested&sort=high").sort, "relevance");
});
test("UTC and trust descriptions", () => {
  assert.equal(deadline(asOf, asOf), "Expired");
  assert.equal(
    deadline("2026-12-15T12:00:00Z", asOf),
    "Ending soon · 24h left",
  );
  assert.equal(freshness(asOf, asOf), "Updated today");
  assert.match(trustText.unknown, /No repository/);
  assert.match(trustText.unverified, /not been verified/);
  assert.match(trustText.verified, /Consent/);
});
test("local data safety, saved results and bounded recent order", async () => {
  assert.deepEqual(parseLibrary("{"), emptyLibrary);
  assert.deepEqual(
    parseLibrary('{"saved":[1,"test"],"view":"bad"}'),
    emptyLibrary,
  );
  let lib = toggleSaved(emptyLibrary, "practice-2");
  for (let n = 1; n < 14; n++) lib = recordView(lib, "funded-" + n);
  lib = recordView(lib, "funded-7");
  assert.equal(lib.recent.length, 10);
  assert.equal(new Set(lib.recent).size, 10);
  assert.equal((await browse("category=recent", lib)).items[0].id, "funded-7");
  assert.equal(
    (await browse("category=saved", parseLibrary(JSON.stringify(lib)))).items[0]
      .kind,
    "practice",
  );
  assert.deepEqual(toggleSaved(lib, "practice-2").saved, []);
});
