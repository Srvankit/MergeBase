// Optional checks only. Supply the directory containing the two installed tools.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
if (!process.argv[2])
  throw Error("Pass the isolated validation tools directory");
const fromTools = createRequire(resolve(process.argv[2], "package.json"));
const { PGlite } = await import(
  pathToFileURL(fromTools.resolve("@electric-sql/pglite"))
);
const { default: mermaid } = await import(
  pathToFileURL(fromTools.resolve("mermaid"))
);
import fs from "node:fs";
import assert from "node:assert/strict";
let db = new PGlite();
try {
  let sql = fs.readFileSync("architecture/database/draft.sql", "utf8");
  await db.exec(sql);
  const { rows } = await db.query(
    "select contype, count(*) from pg_constraint where connamespace='public'::regnamespace group by contype",
  );
  const counts = Object.fromEntries(
    rows.map(({ contype, count }) => [contype, Number(count)]),
  );
  assert.deepEqual(counts, { p: 53, f: 81, u: 61, c: 79, n: 371 });
  const indexes = await db.query(
    "select indexname from pg_indexes where schemaname='public' and indexdef like 'CREATE UNIQUE INDEX% WHERE %'",
  );
  assert.equal(indexes.rows.length, 4);
  console.log(counts, indexes.rows);
  const id = (n) =>
    "'00000000-0000-4000-8000-" + ("" + n).padStart(12, "0") + "'";
  const insert = (t, f, v) =>
    db.exec("INSERT INTO " + t + " (" + f + ") VALUES (" + v + ")");
  let checks = 0;
  async function bad(p, c = "23514") {
    await assert.rejects(p, (e) => e.code === c);
    checks++;
  }
  await insert(
    "account",
    "id,handle,status,onboarding,settings",
    id(1) + ",'lin','active','{}','{}'",
  );
  await insert(
    "repository",
    "id,github_id,full_name,verification",
    id(2) + ",12,'repo','verified'",
  );
  await insert(
    "issue",
    "id,repo_id,github_id,issue_no,title,status,remote_updated",
    [id(3), id(2), 4, 7, "'fix','open',now()"].join(","),
  );
  const proposal = (n, r) =>
    insert(
      "proposal",
      "id,issue_id,sponsor_id,status,reward_minor,duration_days,mode,capacity",
      [id(n), id(3), id(1), "'approved'", r, 14, "'limited'", 3].join(","),
    );
  for (const r of [2499, 500001]) await bad(proposal(4, r));
  await proposal(4, 2505);
  const spec = (t) =>
    insert(
      "specification",
      "id,proposal_id,edition,title,requirements,policy_version",
      [id(5), id(4), 1, "'" + t + "'", "'{}'", 2].join(","),
    );
  await bad(spec("short"));
  await bad(spec("X".repeat(151)));
  await spec("valid test title");
  const pay = (n, state, fee) =>
    insert(
      "funding",
      "id,spec_id,state,reward_minor,fee_minor,currency",
      [id(n), id(5), "'" + state + "'", 2505, fee, "'USD'"].join(","),
    );
  await bad(pay(6, "unknown", 250));
  await pay(6, "unknown", 251);
  await bad(pay(7, "pending", 251), "23505");
  await db.exec("update funding set state='confirmed'");
  await insert(
    "bounty",
    "id,proposal_id,issue_id,spec_id,funding_id,status,deadline",
    [
      id(8),
      id(4),
      id(3),
      id(5),
      id(6),
      "'active',now()+interval '4 days'",
    ].join(","),
  );
  const claim = (n) =>
    insert(
      "claim",
      "id,bounty_id,hunter_id,spec_id,state,last_activity",
      [id(n), id(8), id(1), id(5), "'active',now()"].join(","),
    );
  await claim(9);
  await bad(claim(10), "23505");
  const offer = (h) =>
    insert(
      "queue_entry",
      "id,bounty_id,hunter_id,state,offered_at,expires_at",
      [
        id(11),
        id(8),
        id(1),
        "'offered',now(),now()+interval '" + h + " hours'",
      ].join(","),
    );
  await bad(offer(25));
  const hook = (n) =>
    insert(
      "webhook_receipt",
      "id,provider,delivery_id,body_digest,payload_cipher,status",
      id(n) + ",'gh','delivery','digest','data','new'",
    );
  await hook(12);
  await bad(hook(13), "23505");
  const notify = (n) =>
    insert(
      "notification",
      "id,recipient_id,event_key,category,target_key",
      [id(n), id(1), "'notice','claim','target'"].join(","),
    );
  await notify(14);
  await bad(notify(15), "23505");
  await bad(
    insert(
      "notification",
      "id,recipient_id,event_key,category,target_key",
      [id(16), id(77), "'other','claim','target'"].join(","),
    ),
    "23503",
  );
  assert.equal(checks, 11);
  console.log("rejected", checks);
} finally {
  await db.close();
}
let d = "architecture/diagrams/";
let count = 0;
for (let n of fs.readdirSync(d).filter((n) => n.endsWith(".mmd"))) {
  await mermaid.parse(fs.readFileSync(d + n, "utf8"));
  count++;
}
assert.equal(count, 24);
console.log("Mermaid", count);
