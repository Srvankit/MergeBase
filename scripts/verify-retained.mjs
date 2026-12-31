// Windows-only disposable PG17 qualification. No inherited database or application inputs.
import { spawnSync, spawn } from "node:child_process";
import {
  mkdtempSync,
  writeFileSync,
  unlinkSync,
  readFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, delimiter } from "node:path";
import { createServer } from "node:net";
import { get } from "node:http";
import { createHash, randomBytes, generateKeyPairSync } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

const dir = mkdtempSync(join(tmpdir(), "cp09r-"));
let activeChild,
  interrupted = false;
for (const signal of ["SIGINT", "SIGTERM", "SIGBREAK"]) {
  process.on(signal, () => {
    interrupted = true;
    activeChild?.kill();
    process.exitCode = 1;
  });
}
const checkpoint = async () => {
  await delay(1);
  if (interrupted) throw Error("Qualification interrupted");
};
process.on("exit", () => {
  for (const name of ["init", "server.key"]) {
    const file = join(dir, name);
    if (existsSync(file)) unlinkSync(file);
  }
});
const bin = "C:/Program Files/PostgreSQL/17/bin";
const openssl = "C:/Program Files/Git/usr/bin/openssl.exe";
const env = {
  SystemRoot: process.env.SystemRoot,
  Path: process.env.Path,
  TEMP: dir,
  TMP: dir,
  HOME: dir,
  USERPROFILE: dir,
};
const host = "ep-cp08.local.neon.tech";
const key = () => randomBytes(32).toString("base64");
const admin = key(),
  canonicalOwner = key(),
  owner = key(),
  app = key(),
  identity = key(),
  operator = key();
const db = "mergebase_dev";
console.log("Disposable cluster directory", dir);
function run(file, args, extra = {}, input) {
  const r = spawnSync(file, args, {
    cwd: dir,
    env: { ...env, ...extra },
    // A Windows postmaster inherits pg_ctl pipes, which would block spawnSync.
    stdio: args.at(-1) === "start" ? "ignore" : "pipe",
    input,
    encoding: "utf8",
    timeout: 120000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (r.status !== 0)
    throw Error(
      file +
        " failed " +
        (r.error?.code ?? r.status) +
        " " +
        redact(r.stderr ?? "").slice(0, 1000),
    );
  return (r.stdout ?? "").trim();
}
function redact(s) {
  return [admin, owner, app, identity, operator]
    .reduce((v, k) => v.replaceAll(k, "[redacted]"), s)
    .replace(/[A-Za-z0-9+/=]{40,}/g, "[redacted]");
}
async function freePort() {
  const s = createServer();
  await new Promise((ok, fail) =>
    s.once("error", fail).listen(0, "127.0.0.1", ok),
  );
  const port = s.address().port;
  await new Promise((ok) => s.close(ok));
  assert(port > 1024 && port !== 5432);
  return port.toString();
}
const pg = (cmd, ...args) => run(join(bin, cmd + ".exe"), ...args);
assert.match(pg("postgres", ["--version"]), / 17\./);
writeFileSync(join(dir, "hosts"), "127.0.0.1 " + host + "\n");
writeFileSync(join(dir, "openssl.cnf"), "[req]\ndistinguished_name=dn\n[dn]\n");
run(openssl, [
  "req",
  "-config",
  "openssl.cnf",
  "-x509",
  "-newkey",
  "rsa:2048",
  "-nodes",
  "-days",
  "1",
  "-subj",
  "/CN=" + host,
  "-addext",
  "subjectAltName=DNS:" + host,
  "-addext",
  "basicConstraints=critical,CA:TRUE",
  "-out",
  "cert.pem",
  "-keyout",
  "server.key",
]);
run("jar", [
  "xf",
  resolve(process.argv[2] ?? "backend/target/mergebase.jar"),
  "BOOT-INF",
]);
const cp = [".", "BOOT-INF/classes", "BOOT-INF/lib/*"].join(delimiter);
run("javac", [
  "-proc:none",
  "-cp",
  cp,
  "-d",
  ".",
  resolve("scripts/RetainedProbe.java"),
]);
const proofEnv = {
  SPRING_PROFILES_ACTIVE: "staging",
  MB_STAGE: "staging",
  MB_DEPLOYMENT_MODE: "managed-staging",
  MB_FINANCE_MODE: "simulation",
  MB_DB_HOST: host,
  MB_DB_PORT: "5432",
  MB_DB_SSLMODE: "verify-full",
  MB_DB_CA: join(dir, "cert.pem"),
  MB_DATABASE: db,
  MB_RELEASE_AUTHORIZATION: "managed-staging:" + host,
  MB_IDENTITY_PROOF: identity,
  MB_OPERATOR_PROOF: operator,
};
const retained = { ...proofEnv, MB_MANAGED_DB_IDENTITY: "retained-bootstrap" };
const provision = readFileSync("backend/database/provision.sql", "utf8");
const verify = resolve("backend/database/verify.sql");
let history;
for (const restore of [false, true]) {
  const data = restore ? "restored" : "initial",
    port = await freePort();
  const pgargs = ["-h", "127.0.0.1", "-p", port, "-w"];
  const jdbc = [
    "-Xmx224m",
    "-XX:ActiveProcessorCount=2",
    "-Djdk.net.hosts.file=" + join(dir, "hosts"),
    "-Dprobe.port=" + port,
    "-Dserver.address=127.0.0.1",
    "-cp",
    cp,
    "RetainedProbe",
  ];
  const sql = (q, user = "mb_bootstrap", password = admin) =>
    pg(
      "psql",
      [...pgargs, "-XAtq", "-v", "ON_ERROR_STOP=1", "-U", user, "-d", db],
      { PGPASSWORD: password },
      q,
    );
  const reserve = () =>
    sql(
      "SELECT reserve_ingress('cp08','participant','v1',decode(repeat('ab',32),'hex'),floor(extract(epoch from clock_timestamp()))::bigint)",
      db + "_app",
      app,
    );
  const start = () =>
    pg("pg_ctl", [
      "-D",
      data,
      "-l",
      data + ".log",
      "-w",
      "-o",
      `-p ${port} -h 127.0.0.1 -c shared_buffers=32MB -c max_connections=20 -c ssl=on -c ssl_cert_file=../cert.pem -c ssl_key_file=../server.key`,
      "start",
    ]);
  const stop = () => pg("pg_ctl", ["-D", data, "-m", "fast", "-w", "stop"]);
  const migrate = (bootstrap, overrides = {}) =>
    run("java", [...jdbc, "migrate"], {
      ...(bootstrap ? proofEnv : retained),
      MB_MIGRATION_PASSWORD: owner,
      MB_MIGRATION_APPROVAL: bootstrap
        ? "bootstrap:mergebase_dev"
        : "migrate:staging",
      ...overrides,
    });
  // Include definitions, ACLs, all history columns and data. pg_dump randomizes
  // its two psql restriction markers on every invocation.
  const snapshot = () =>
    createHash("sha256")
      .update(
        pg(
          "pg_dump",
          [...pgargs, "-U", "mb_bootstrap", "-n", "mergebase", db],
          { PGPASSWORD: admin },
        ).replace(/^\\(?:un)?restrict .*$/gm, ""),
      )
      .digest("hex");
  async function unchanged(id, operation, expected) {
    await checkpoint();
    const before = snapshot();
    if (expected) assert.throws(operation, expected);
    else assert.match(operation(), /Migration validated. Applied 0\b/);
    assert.equal(snapshot(), before, id);
    console.log(id, "unchanged", before);
  }
  writeFileSync(join(dir, "init"), admin);
  try {
    pg("initdb", [
      "-D",
      data,
      "-U",
      "mb_bootstrap",
      "-A",
      "scram-sha-256",
      "--encoding=UTF8",
      "--locale=C",
      "--pwfile=init",
    ]);
  } finally {
    unlinkSync(join(dir, "init"));
  }
  try {
    await checkpoint();
    start();
    pg(
      "psql",
      [
        ...pgargs,
        "-Xq",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        "mb_bootstrap",
        "-d",
        "postgres",
        "-v",
        "automated=1",
      ],
      {
        PGPASSWORD: admin,
        MB_DEV_APP: app,
        MB_DEV_OWNER: owner,
        MB_TEST_APP: key(),
        MB_TEST_OWNER: canonicalOwner,
      },
      restore
        ? provision.replace(
            /^CREATE SCHEMA mergebase AUTHORIZATION mergebase_dev_owner;|^GRANT USAGE ON SCHEMA mergebase TO mergebase_dev_app;|^ALTER DEFAULT PRIVILEGES FOR ROLE mergebase_dev_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;/gm,
            "",
          )
        : provision.replaceAll("mergebase_test", "mergebase_staging"),
    );
    if (restore) {
      pg(
        "pg_restore",
        [
          ...pgargs,
          "-U",
          "mb_bootstrap",
          "-d",
          db,
          "--exit-on-error",
          "--single-transaction",
          "archive",
        ],
        { PGPASSWORD: admin },
      );
    } else {
      const historyTable = "mergebase.flyway_schema_history";
      const retainedRun = () => migrate(false);
      const missing = /Cannot verify retained migration history/;
      await unchanged("R01", retainedRun, missing);
      sql("CREATE TABLE mergebase.uninitialized(id integer)");
      await unchanged("R02", retainedRun, missing);
      sql("DROP TABLE mergebase.uninitialized");
      await unchanged(
        "R11",
        () => migrate(true, { MB_MANAGED_DB_IDENTITY: "retained-bootstrap" }),
        /Release configuration rejected/,
      );
      assert.match(migrate(true), /Migration validated. Applied 27\b/);
      console.log("R09 bootstrap 27");
      await unchanged(
        "R10",
        () => migrate(true),
        /Empty bootstrap schema required/,
      );
      // Preserve original rows outside the disposable damaged history fixtures.
      sql("CREATE TABLE public.cp09_original AS TABLE " + historyTable);
      for (const [id, damage, reason] of [
        ["R03", "DELETE FROM " + historyTable + " WHERE installed_rank=27"],
        [
          "R04",
          "UPDATE " +
            historyTable +
            " SET success=false WHERE installed_rank=5",
        ],
        [
          "R05",
          "UPDATE " +
            historyTable +
            " SET checksum=checksum # 1 WHERE installed_rank=8",
          /checksum mismatch/i,
        ],
        [
          "R06",
          "UPDATE " +
            historyTable +
            " SET version='9998' WHERE installed_rank=12",
        ],
        [
          "R06-duplicate",
          "UPDATE " +
            historyTable +
            " SET version='0001' WHERE installed_rank=2",
        ],
      ]) {
        sql(damage);
        await unchanged(
          id,
          retainedRun,
          reason ?? /Invalid retained migration history/,
        );
        sql(
          "TRUNCATE " +
            historyTable +
            "; INSERT INTO " +
            historyTable +
            " TABLE public.cp09_original",
        );
      }
      sql("DROP TABLE public.cp09_original");
      const pending = join(
        dir,
        "BOOT-INF/classes/db/migration/V9999__pending_probe.sql",
      );
      writeFileSync(
        pending,
        "CREATE TABLE mergebase.unapproved_probe(id integer);",
        { flag: "wx" },
      );
      try {
        await unchanged(
          "R07",
          retainedRun,
          /resolved migration not applied|Unapproved retained migration resources/i,
        );
      } finally {
        unlinkSync(pending);
      }
      // Recreate the approved schema in a separate, pre-provisioned canonical
      // fixture. No database or role is renamed and no ownership is transferred.
      const canonical = pg(
        "pg_dump",
        [...pgargs, "-U", db + "_owner", "-n", "mergebase", "--no-owner", db],
        { PGPASSWORD: owner },
      )
        .replace("CREATE SCHEMA mergebase;", "")
        .replaceAll("mergebase_dev_", "mergebase_staging_");
      pg(
        "psql",
        [
          ...pgargs,
          "-Xq",
          "-v",
          "ON_ERROR_STOP=1",
          "-U",
          "mergebase_staging_owner",
          "-d",
          "mergebase_staging",
        ],
        { PGPASSWORD: canonicalOwner },
        canonical,
      );
      assert.match(
        migrate(true, {
          MB_DATABASE: "mergebase_staging",
          MB_MIGRATION_PASSWORD: canonicalOwner,
          MB_MIGRATION_APPROVAL: "migrate:staging",
        }),
        /Migration validated. Applied 0\b/,
      );
      console.log("R12 canonical staging 0");
    }
    await unchanged(restore ? "R08-restored" : "R08", () => migrate(false));
    const digest = sql(
      "SELECT version,checksum,success FROM mergebase.flyway_schema_history ORDER BY installed_rank",
    );
    assert.equal(digest.split("\n").length, 27);
    history ??= digest;
    assert.equal(digest, history);
    pg(
      "psql",
      [
        ...pgargs,
        "-X",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        db + "_app",
        "-d",
        db,
        "-v",
        "managed_database=" + db,
        "-f",
        verify,
      ],
      { PGPASSWORD: app },
    );
    const checks =
      sql(`SELECT datdba::regrole FROM pg_database WHERE datname=current_database();
      SELECT nspowner::regrole FROM pg_namespace WHERE nspname='mergebase';
      SELECT count(*) FROM pg_class WHERE relnamespace='mergebase'::regnamespace AND relowner<>'mergebase_dev_owner'::regrole;
      SELECT count(*) FROM pg_proc WHERE pronamespace='mergebase'::regnamespace AND proowner<>'mergebase_dev_owner'::regrole;
      SELECT count(*) FROM pg_roles WHERE rolname IN ('mergebase_dev_owner','mergebase_dev_app') AND
        (rolsuper OR rolbypassrls OR rolreplication OR rolcreatedb OR rolcreaterole OR EXISTS(SELECT FROM pg_auth_members WHERE member=pg_roles.oid));
      SELECT count(*) FROM pg_tables WHERE schemaname='mergebase';`);
    assert.equal(
      checks.replaceAll("\r", ""),
      "mergebase_dev_owner\nmergebase_dev_owner\n0\n0\n0\n55",
    );
    sql(
      "SELECT identity_guard('" +
        identity +
        "'), ops_guard('" +
        operator +
        "')",
      db + "_owner",
      owner,
    );
    assert.equal(
      sql(`SELECT EXISTS (SELECT FROM pg_default_acl WHERE defaclrole='mergebase_dev_owner'::regrole
      AND defaclnamespace=0 AND defaclobjtype='f') AND NOT EXISTS (
      SELECT FROM pg_default_acl d CROSS JOIN LATERAL aclexplode(d.defaclacl) a
      WHERE d.defaclrole='mergebase_dev_owner'::regrole AND d.defaclobjtype='f'
      AND d.defaclnamespace IN (0,'mergebase'::regnamespace)
      AND a.grantee IN (0,'mergebase_dev_app'::regrole) AND a.privilege_type='EXECUTE');`),
      "t",
    );
    assert.equal(
      sql(
        `BEGIN;
      CREATE FUNCTION mergebase.cp09_acl_probe() RETURNS integer LANGUAGE sql AS 'SELECT 1';
      SELECT NOT has_function_privilege('mergebase_dev_app','mergebase.cp09_acl_probe()','EXECUTE')
        AND NOT EXISTS(SELECT FROM pg_proc p, aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a
          WHERE p.oid='mergebase.cp09_acl_probe()'::regprocedure AND a.grantee=0);
      ROLLBACK;`,
        db + "_owner",
        owner,
      ),
      "t",
    );
    console.log(
      data,
      "Flyway, ownership, proofs, default/effective ACLs, runtime verification OK",
    );
    if (!restore) {
      assert.equal(reserve(), "t");
      stop();
      start();
      assert.equal(reserve(), "f");
      pg(
        "pg_dump",
        [...pgargs, "-U", db + "_owner", "-d", db, "-Fc", "-f", "archive"],
        { PGPASSWORD: owner },
      );
    } else assert.equal(reserve(), "f");
    await boot(jdbc);
    console.log(data, "restart/replay and managed startup OK");
  } finally {
    if (existsSync(join(dir, data, "postmaster.pid"))) stop();
  }
}

async function boot(jdbc) {
  const pin = () =>
    "v1:" +
    generateKeyPairSync("ed25519")
      .publicKey.export({ format: "der", type: "spki" })
      .toString("base64");
  const origin = "https://participant.netlify.app",
    PORT = await freePort();
  const runtime = {
    ...env,
    ...retained,
    PORT,
    MB_DB_PASSWORD: app,
    MB_PARTICIPANT_ORIGIN: origin,
    MB_FRONTEND_ORIGIN: origin,
    MB_STAFF_ORIGIN: "https://staff.netlify.app",
    MB_API_ORIGIN: "https://cp08.onrender.com",
    MB_PARTICIPANT_KEYS: pin(),
    MB_STAFF_KEYS: pin(),
    MB_PARTICIPANT_SITE_ID: "participant",
    MB_STAFF_SITE_ID: "staff",
    MB_STAFF_ENABLED: "false",
    MB_GITHUB_ENABLED: "true",
    MB_GH_APP_ENABLED: "true",
    MB_GITHUB_REDIRECT: origin + "/api/v1/oauth/callback",
    MB_GITHUB_CLIENT_ID: "example-client",
    MB_GITHUB_CLIENT_SECRET: key(),
    MB_GH_APP_ID: "123",
    MB_GH_HOOK_KEYS: key(),
    MB_GH_ROUTE_KEYS: "1:" + key(),
    MB_COMPANY_CURSOR_KEY: key(),
    MB_GH_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 })
      .privateKey.export({ type: "pkcs8", format: "der" })
      .toString("base64"),
    MERGEBASE_NOTIFICATIONS_SCHEDULED: "true",
    MERGEBASE_COMPETITION_SCHEDULED: "true",
    MERGEBASE_REPUTATION_SCHEDULED: "true",
  };
  await checkpoint();
  const child = (activeChild = spawn("java", jdbc, {
    cwd: dir,
    env: runtime,
    stdio: ["ignore", "pipe", "pipe"],
  }));
  let out = "";
  for (const pipe of [child.stdout, child.stderr])
    pipe.on("data", (b) => (out += b));
  let spawnError;
  child.once("error", (error) => {
    spawnError = error;
  });
  const closed = new Promise((ok) => child.once("close", ok));
  try {
    for (let i = 0; i < 180 && child.exitCode === null; i++) {
      await delay(250);
      if (spawnError) throw spawnError;
      if (interrupted) throw Error("Qualification interrupted");
      if (out.includes("Started ")) {
        const res = await fetch("http://127.0.0.1:" + PORT + "/healthz", {
          redirect: "error",
          signal: AbortSignal.timeout(3000),
        });
        assert.equal(res.status, 403);
        const status = await new Promise((ok, fail) => {
          get(
            {
              hostname: "127.0.0.1",
              port: PORT,
              path: "/healthz",
              headers: { Host: new URL(runtime.MB_API_ORIGIN).host },
              signal: AbortSignal.timeout(3000),
            },
            (reply) => {
              reply.resume();
              ok(reply.statusCode);
            },
          ).on("error", fail);
        });
        assert.equal(status, 204);
        return;
      }
    }
    throw Error(
      "Startup failed " +
        redact(
          out
            .split("\n")
            .filter((l) => /Exception|Caused by|ERROR/.test(l))
            .slice(-4)
            .join("\n"),
        ),
    );
  } finally {
    child.kill();
    await closed;
    activeChild = undefined;
  }
}
