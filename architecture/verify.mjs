// From the project root after the normal frontend installation. No network.
import fs from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const ts = createRequire(new URL("../frontend/package.json", import.meta.url))(
  "typescript",
);
const read = (p) => fs.readFileSync(p, "utf8"),
  json = (p) => JSON.parse(read("contracts/" + p + ".json"));
const api = json("openapi/mergebase"),
  policies = json("policies"),
  local = json("client-only");
const sql = read("architecture/database/draft.sql"),
  events = json("events.schema").properties.type.enum;
const tables = [...sql.matchAll(/^CREATE TABLE (\w+)/gm)].map((m) => m[1]);
const owners = new Map(
  [...sql.matchAll(/^-- (\w+)\r?\nCREATE TABLE (\w+)/gm)].map(
    ([, owner, t]) => [t, owner],
  ),
);
const modules = new Set(owners.values());
const catalog = read("docs/API_ENDPOINT_CATALOG.md");
const ownership = read("docs/DOMAIN_OWNERSHIP_MATRIX.md");
const unwrap = (x) => x.$ref?.split("/").pop();
assert.equal(owners.size, tables.length);
for (const [table, owner] of owners)
  assert(
    ownership.split("\n").some(
      (line) =>
        line.startsWith("| " + owner + " —") &&
        line
          .split("|")[2]
          .split(/, */)
          .map((v) => v.trim())
          .includes(table),
    ),
    table,
  );
const methods = new Map(),
  types = new Set(),
  inventory = [];
for (const file of fs
  .readdirSync("frontend/src", { recursive: true })
  .map((f) => f.replaceAll("\\", "/"))
  .sort()) {
  if (!/\.tsx?$/.test(file)) continue;
  const tree = ts.createSourceFile(
    file,
    read("frontend/src/" + file),
    ts.ScriptTarget.Latest,
    true,
  );
  const names = [];
  for (const stmt of tree.statements) {
    if (
      ts.isInterfaceDeclaration(stmt) &&
      file.startsWith("services/contracts/") &&
      stmt.name.text.endsWith("Service")
    ) {
      types.add(stmt.name.text);
      for (const member of stmt.members)
        methods.set(
          stmt.name.text.slice(0, -7) + "." + member.name.getText(tree),
          member.getText(tree).replace(/\s+/g, " "),
        );
    }
    if (
      stmt.name &&
      (ts.isFunctionDeclaration(stmt) ||
        ts.isTypeAliasDeclaration(stmt) ||
        ts.isInterfaceDeclaration(stmt) ||
        ts.isClassDeclaration(stmt))
    )
      names.push(stmt.name.text);
    if (
      ts.isVariableStatement(stmt) &&
      stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    )
      for (const declaration of stmt.declarationList.declarations)
        names.push(declaration.name.getText(tree));
  }
  inventory.push([file, names.join(", ") || "default or support"]);
}
const ids = new Set(),
  used = new Set(),
  mapping = new Map();
for (const [path, verbs] of Object.entries(api.paths))
  for (const [verb, op] of Object.entries(verbs)) {
    assert(!ids.has(op.operationId));
    ids.add(op.operationId);
    const rule = op["x-policy"];
    assert(policies[rule] && op["x-transaction"] && op.security);
    used.add(rule);
    const schemes = op.security.flatMap((item) => Object.keys(item));
    if (path.startsWith("/admin/"))
      assert.deepEqual(schemes, [
        ["staff", "pending"].includes(rule) ? "staff" : "operator",
      ]);
    if (
      path.startsWith("/organizations/") ||
      (op.tags[0] === "finance" && !path.startsWith("/admin/"))
    )
      assert.deepEqual(schemes, [rule === "provider" ? "provider" : "session"]);
    for (const [code, response] of Object.entries(op.responses)) {
      const r = response.$ref
        ? api.components.responses[unwrap(response)]
        : response;
      assert(r.headers["X-Correlation-ID"], op.operationId);
      if (Number(code) >= 400)
        assert.equal(
          unwrap(r.content["application/problem+json"].schema),
          "Problem",
        );
    }
    assert(modules.has(op.tags[0]));
    const input = op.requestBody
      ? unwrap(op.requestBody.content["application/json"].schema)
      : "-";
    const output = unwrap(
      (op.responses[200] || op.responses[202]).content["application/json"]
        .schema,
    ).replace(/Page$/, "[]");
    assert(
      catalog.includes(
        [
          op.tags[0],
          verb.toUpperCase() + " " + path,
          op.operationId,
          rule,
          input,
          output,
        ].join(" | "),
      ),
      op.operationId,
    );
    if (!["public", "guest", "published", "passport"].includes(rule))
      assert(
        op.security.length &&
          op.security.every((item) => Object.keys(item).length),
      );
    if (verb === "post") {
      assert(op.requestBody.required);
      assert(
        op.parameters.some((p) => {
          const param = api.components.parameters[p.$ref.split("/").pop()];
          return (
            param.in === "header" &&
            param.required &&
            [
              "Idempotency-Key",
              "Provider-Delivery",
              "X-GitHub-Delivery",
            ].includes(param.name)
          );
        }),
      );
    }
    for (const name of op["x-service-methods"]) {
      assert(methods.has(name) && !local[name], name);
      mapping.set(name, [...(mapping.get(name) || []), op.operationId]);
    }
  }
assert.deepEqual(used, new Set(Object.keys(policies)));
for (const k in local) assert(methods.has(k), k);
for (const k of methods.keys()) assert(local[k] || mapping.has(k), k);
for (const m of JSON.stringify(api).matchAll(/"\$ref":"#\/([^"]+)"/g))
  assert(
    m[1].split("/").reduce((a, k) => a?.[k], api),
    m[1],
  );
for (const l of json("lifecycles")) {
  assert(tables.includes(l.entity) && events.includes(l.event));
  assert.equal(owners.get(l.entity), l.owner);
  const reachable = new Set([l.initial]);
  for (let i = 0; i < l.transitions.length; i++)
    for (const t of l.transitions)
      if (reachable.has(t.from)) reachable.add(t.to);
  const edges = new Set();
  for (const t of l.transitions) {
    assert(t.actor && reachable.has(t.from) && t.to && t.from !== t.to);
    const key = [t.from, t.to, t.actor].join("/");
    assert(!edges.has(key));
    edges.add(key);
  }
}
const er = read("architecture/diagrams/04-data.mmd");
for (const [, table, body] of sql.matchAll(
  /CREATE TABLE (\w+) \(([\s\S]*?)\n\);/g,
)) {
  for (const [, field, required, parent, unique] of body.matchAll(
    /^  (\w+) uuid( NOT NULL)? REFERENCES (\w+)\(id\)( unique)?/gm,
  ))
    assert(
      er.includes(
        parent +
          " " +
          (required ? "||" : "|o") +
          "--" +
          (unique ? "o|" : "o{") +
          " " +
          table +
          " : " +
          field,
      ),
      table + "." + field,
    );
}
for (const e of events) assert(ownership.includes(e.replace(/\.v1$/, "")), e);
const graph = (file) =>
  [
    ...read("architecture/diagrams/" + file + ".mmd").matchAll(
      /^  (\w+) --> (\w+)/gm,
    ),
  ].map(([, a, b]) => [a, b]);
const deps = graph("03-dependencies");
const walk = (a, path = []) => {
  assert(modules.has(a) && !path.includes(a), a);
  for (const [from, to] of deps) if (a === from) walk(to, [...path, a]);
};
modules.forEach((a) => walk(a));
const plan = read("docs/BACKEND_DEVELOPMENT_ROADMAP.md");
const edges = graph("23-roadmap");
const done = new Set();
for (const [, gate, prior] of plan.matchAll(
  /^\| (B\d+) [^|]+\| ([^|]+) \|/gm,
)) {
  for (const p of prior.match(/B\d+/g) || [])
    assert(done.has(p) && edges.some(([a, b]) => a === p && b === gate), gate);
  assert(!done.has(gate));
  done.add(gate);
}
assert(
  done.size && edges.every(([a, b]) => done.has(a) && done.has(b) && a < b),
);
assert.equal(done.size, 18);
assert.equal(ids.size, 73);
assert.equal(Object.keys(api.paths).length, 62);
assert.equal(Object.keys(api.components.schemas).length, 94);
assert.equal(methods.size, 85);
assert.equal(mapping.size, 67);
assert.equal(used.size, 32);
assert.equal(new Set(events).size, 28);
for (const file of [
  "README.md",
  "CHANGELOG.md",
  "DEVELOPMENT_STATUS.md",
  "architecture/decisions/F17.md",
  ...fs
    .readdirSync("docs")
    .filter((f) => f.endsWith(".md"))
    .map((f) => "docs/" + f),
]) {
  for (const [, url] of read(file).matchAll(/\]\(([^)\n]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(url)) continue;
    assert(
      fs.existsSync(resolve(dirname(file), url.split("#")[0])),
      file + " " + url,
    );
  }
}
console.log({
  modules: modules.size,
  gates: done.size,
  foreignKeys: sql.match(/references /gi).length,
  transitions: json("lifecycles").flatMap((x) => x.transitions).length,
});
for (const name of tables)
  assert(new RegExp("\\b" + name + "\\b").test(er), name);
const table = (h, rows) =>
  [h, h.map(() => "---"), ...rows]
    .map(
      (r) => "| " + r.map((x) => x.replaceAll("|", "\\|")).join(" | ") + " |",
    )
    .join("\n");
const document =
  [
    "# F17 source index",
    "Source paths relative to frontend/src. Service chains use operationId from the draft contract. See [adapter rules](FRONTEND_BACKEND_TRACEABILITY.md).",
    table(
      ["Service member", "Local signature", "Target or handling"],
      Array.from(methods, ([k, v]) => [
        k,
        v,
        local[k] || mapping.get(k).join(", "),
      ]),
    ),
    "## Routes, components, providers and domain symbols",
    table(
      ["Source", "Declared functions, models and named exports"],
      inventory,
    ),
  ].join("\n\n") + "\n";
if (process.argv.includes("--inventory"))
  fs.writeFileSync("docs/F17_SOURCE_INDEX.md", document);
else
  assert.equal(read("docs/F17_SOURCE_INDEX.md").replaceAll("\r", ""), document);
console.log({
  services: types.size,
  members: methods.size,
  remote: mapping.size,
  client: Object.keys(local).length,
  files: inventory.length,
  tables: tables.length,
  operations: ids.size,
  policies: used.size,
  events: events.length,
});
