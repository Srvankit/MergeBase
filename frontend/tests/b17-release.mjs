import test from "node:test";
import assert from "node:assert/strict";
import { deployment } from "../server/deployment.mjs";
for (const stage of ["staging", "production"]) {
  test(stage + " requires isolated origins and an authorized artifact", () => {
    const build = {
      NEXT_PUBLIC_MB_APP: "https://app.example.org",
      NEXT_PUBLIC_MB_STAFF: "https://staff.example.org",
    };
    const env = {
      ...build,
      MB_STAGE: stage,
      MB_DOMAIN: "example.org",
      MB_REALM: "participant",
      MB_RELEASE_AUTHORIZATION: stage + ":example.org",
      NODE_ENV: "production",
      MB_FINANCE_MODE: "simulation",
    };
    assert.equal(deployment(env, build).host, "app.example.org");
    assert.equal(
      deployment({ ...env, MB_REALM: "staff" }, build).host,
      "staff.example.org",
    );
    for (const patch of [
      { MB_DOMAIN: "localhost" },
      { MB_RELEASE_AUTHORIZATION: "" },
      { MB_REALM: "provider" },
      { MB_FINANCE_MODE: "live" },
      { NEXT_PUBLIC_MB_APP: build.NEXT_PUBLIC_MB_STAFF },
      { NEXT_PUBLIC_SECRET: "bad" },
      { NODE_TLS_REJECT_UNAUTHORIZED: "0" },
    ])
      assert.throws(() => deployment({ ...env, ...patch }, build));
    assert.throws(() => deployment(env, {}));
  });
}
