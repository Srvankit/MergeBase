import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const guard = fileURLToPath(
  new URL("../server/check-managed.mjs", import.meta.url),
);
const app = "https://d02-participant.netlify.app",
  staff = "https://d02-staff.netlify.app";
function check(realm, overrides = {}) {
  const env = {
    SYSTEMROOT: process.env.SYSTEMROOT,
    CONTEXT: "production",
    MB_STAGE: "staging",
    MB_DEPLOYMENT_MODE: "managed-staging",
    MB_FINANCE_MODE: "simulation",
    NEXT_PUBLIC_MB_APP: app,
    NEXT_PUBLIC_MB_STAFF: staff,
    MB_FRONTEND_REALM: realm,
    SITE_ID: realm,
    MB_SITE_ID: realm,
    URL: realm === "participant" ? app : staff,
    ...overrides,
  };
  const result = spawnSync(process.execPath, [guard], {
    env,
    encoding: "utf8",
  });
  assert.equal(result.error, undefined);
  assert(!result.stderr.includes("D02-REJECTED-SYNTHETIC-CANARY"));
  return result.status;
}
test("both clean deployment identities pass", () => {
  for (const realm of ["participant", "staff"]) assert.equal(check(realm), 0);
});
test("credential categories rejected before compilation", () => {
  for (const name of [
    "MB_SIGNING_KEY",
    "MB_STAFF_PRIVATE_KEY",
    "MB_DB_PASSWORD",
    "MB_MIGRATION_PASSWORD",
    "MB_GITHUB_CLIENT_SECRET",
    "MB_GH_PRIVATE_KEY",
    "MB_GH_HOOK_KEYS",
    "MB_OPERATOR_PROOF",
    "MB_IDENTITY_PROOF",
    "MB_FINANCE_PROOF",
    "NETLIFY_AUTH_TOKEN",
    "NEXT_PUBLIC_MB_SIGNING_KEY",
  ])
    assert.equal(
      check("participant", { [name]: "D02-REJECTED-SYNTHETIC-CANARY" }),
      1,
      name,
    );
});
test("wrong site, alias, preview and mismatched origins are denied", () => {
  for (const overrides of [
    { SITE_ID: "staff" },
    { CONTEXT: "deploy-preview" },
    { URL: staff },
    { URL: "https://alias--d02-participant.netlify.app" },
    { NEXT_PUBLIC_MB_STAFF: app },
  ])
    assert.equal(check("participant", overrides), 1);
});
