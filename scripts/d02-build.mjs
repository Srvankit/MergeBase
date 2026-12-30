// Local build only. Never link a site or inherit a CLI profile.
import { spawnSync, execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  cpSync,
  mkdtempSync,
  statfsSync,
  lstatSync,
  readdirSync,
} from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const root = fileURLToPath(new URL("../", import.meta.url));
const [toolsDir, pnpm, store, realm, identities, option] =
  process.argv.slice(2);
assert(["participant", "staff"].includes(realm));
assert(!option || option === "--check");
const tools = resolve(toolsDir);
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const binding = identities
  ? json(identities)
  : {
      participant: {
        id: "d02-participant",
        origin: "https://d02-participant.netlify.app",
      },
      staff: { id: "d02-staff", origin: "https://d02-staff.netlify.app" },
    };
assert.deepEqual(Object.keys(binding).sort(), ["participant", "staff"]);
for (const entry of Object.values(binding)) {
  assert.deepEqual(Object.keys(entry).sort(), ["id", "origin"]);
  assert(
    typeof entry.id === "string" && /^[a-z0-9][a-z0-9-]{0,63}$/.test(entry.id),
  );
  assert(
    typeof entry.origin === "string" &&
      /^https:\/\/[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.netlify\.app$/.test(
        entry.origin,
      ) &&
      !entry.origin.includes("--"),
  );
}
assert(
  binding.staff.id !== binding.participant.id &&
    binding.staff.origin !== binding.participant.origin,
);
const git = (...args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const revision = git("rev-parse", "HEAD");
function requireApprovedSource() {
  assert(
    process.env.D02_APPROVED_SHA === revision &&
      !git("status", "--porcelain", "-uall"),
    "Clean approved revision required",
  );
  assert(
    !git(
      "ls-files",
      "--others",
      "--ignored",
      "--exclude-standard",
      "frontend/public",
      "frontend/server",
      "frontend/src",
    ),
    "Ignored source inputs",
  );
}
if (identities && !option) requireApprovedSource();
assert.equal(process.version, "v24.14.1");
for (const [name, version] of [
  ["netlify-cli", "27.33.0"],
  ["@netlify/plugin-nextjs", "5.16.14"],
])
  assert.equal(
    json(join(tools, "node_modules", name, "package.json")).version,
    version,
  );
const reserve = () => {
  let s = statfsSync(tools);
  assert(
    s.bavail * s.bsize > 8 * 1024 ** 3,
    "Need 8 GiB including safety reserve",
  );
};
reserve();
const dir = mkdtempSync(join(tools, realm + "-"));
console.log(dir);
const cwd = join(dir, "site"),
  home = join(dir, "home");
for (const p of [cwd, home]) mkdirSync(p);
const digest = (b) => createHash("sha256").update(b).digest("hex");
const canary = "D02-REJECTED-SYNTHETIC-CANARY";
function inspect(folder) {
  const files = {};
  function walk(d) {
    for (const name of readdirSync(d).sort()) {
      const path = join(d, name),
        st = lstatSync(path);
      assert(!st.isSymbolicLink(), "Unexpected artifact symlink");
      if (st.isDirectory()) {
        walk(path);
        continue;
      }
      const b = readFileSync(path);
      if (
        b.includes(canary) ||
        /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{50,}|gh[opsu]_[a-zA-Z0-9]{36}/.test(
          b.toString("latin1"),
        )
      )
        throw Error("Secret marker detected in " + relative(folder, path));
      files[relative(folder, path).replaceAll("\\", "/")] = digest(b);
    }
  }
  walk(folder);
  return files;
}
for (const name of [
  "public",
  "server",
  "src",
  "package.json",
  "pnpm-lock.yaml",
  "tsconfig.json",
  "next.config.ts",
  "postcss.config.mjs",
  "operations.json",
  "netlify.toml",
])
  cpSync(join(root, "frontend", name), join(cwd, name), { recursive: true });
writeFileSync(join(cwd, "pnpm-workspace.yaml"), "nodeLinker: hoisted\n");
const source = inspect(cwd);
const app = binding.participant.origin,
  staff = binding.staff.origin;
const env = {
  SYSTEMROOT: process.env.SYSTEMROOT,
  ComSpec: process.env.ComSpec,
  PATHEXT: process.env.PATHEXT,
  PATH: [
    home,
    dirname(process.execPath),
    join(process.env.SYSTEMROOT, "System32"),
  ].join(";"),
  HOME: home,
  USERPROFILE: home,
  APPDATA: home,
  LOCALAPPDATA: home,
  TEMP: home,
  TMP: home,
  CI: "true",
  NETLIFY_CLI_TELEMETRY_DISABLED: "1",
  NEXT_TELEMETRY_DISABLED: "1",
  NODE_OPTIONS: "--max-old-space-size=2048",
  MB_BOUNDED_BUILD: "1",
  MB_STAGE: "staging",
  MB_FINANCE_MODE: "simulation",
  MB_DEPLOYMENT_MODE: "managed-staging",
  MB_FRONTEND_REALM: realm,
  CONTEXT: "production",
  SITE_ID: binding[realm].id,
  MB_SITE_ID: binding[realm].id,
  NEXT_PUBLIC_MB_APP: app,
  NEXT_PUBLIC_MB_STAFF: staff,
  URL: realm === "staff" ? staff : app,
};
const run = (name, args) => {
  reserve();
  const r = spawnSync(process.execPath, args, {
    cwd,
    env,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  const log = (r.stdout ?? "") + (r.stderr ?? "");
  if (log.includes(canary) || log.includes("BEGIN PRIVATE KEY"))
    throw Error("Unsafe log");
  writeFileSync(join(dir, name + ".log"), log);
  assert.equal(r.status, 0, name + " failed");
};
assert.equal(
  execFileSync(process.execPath, [pnpm, "--version"], {
    cwd,
    env,
    encoding: "utf8",
  }).trim(),
  "11.25.0",
);
writeFileSync(
  join(home, "pnpm.cmd"),
  '@"' + process.execPath + '" "' + resolve(pnpm) + '" %*\r\n',
);
run("guard", ["server/check-managed.mjs"]);
if (option === "--check") process.exit(0);
run("install", [
  pnpm,
  "install",
  "--prefer-offline",
  "--fetch-retries=1",
  "--frozen-lockfile",
  "--ignore-scripts",
  "--store-dir",
  store,
]);
assert.equal(
  json(join(cwd, "node_modules/.modules.yaml")).nodeLinker,
  "hoisted",
);
const cli = join(tools, "node_modules/netlify-cli/bin/run.js");
run("build", [cli, "build", "--offline", "--context", "production"]);
if (identities) requireApprovedSource();
const manifest = {
  base: revision,
  rehearsal: !identities,
  binding,
  realm,
  source,
  toolsLock: digest(readFileSync(join(tools, "package-lock.json"))),
  next: inspect(join(cwd, ".next")),
  netlify: inspect(join(cwd, ".netlify")),
};
assert(
  Object.keys(manifest.next).some(
    (p) => p.includes("server/app/api/v1/") && p.endsWith("route.js"),
  ),
);
assert(
  Object.keys(manifest.netlify).some((p) => p.includes("functions-internal/")),
);
for (const name of ["install", "guard", "build"])
  manifest[name] = digest(readFileSync(join(dir, name + ".log")));
writeFileSync(join(dir, "inventory.json"), JSON.stringify(manifest, null, 2));
console.log("Inventory", digest(readFileSync(join(dir, "inventory.json"))));
