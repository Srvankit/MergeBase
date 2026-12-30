import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve("src");
const files = fs
  .readdirSync(root, { recursive: true })
  .filter((f) => /\.tsx?$/.test(f))
  .map((f) => f.replaceAll("\\", "/"));
// Traverse server-side imports from Route Handlers with the same fixture checks.
for (const file of fs.readdirSync(path.resolve("server"), {
  recursive: true,
})) {
  if (file.endsWith(".mjs"))
    files.push("../server/" + file.replaceAll("\\", "/"));
}
const graph = new Map();
for (const file of files) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(root, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const links = new Set();
  function visit(n) {
    let spec;
    if (ts.isImportDeclaration(n) && !n.importClause?.isTypeOnly)
      spec = n.moduleSpecifier.text;
    if (ts.isExportDeclaration(n) && !n.isTypeOnly)
      spec = n.moduleSpecifier?.text;
    if (
      ts.isCallExpression(n) &&
      n.expression.kind === ts.SyntaxKind.ImportKeyword
    )
      spec = n.arguments[0]?.text;
    if (
      spec &&
      (spec.startsWith(".") || spec.startsWith("@/")) &&
      !spec.endsWith(".css")
    ) {
      const p = spec.startsWith("@/")
        ? spec.slice(2)
        : path.posix.join(path.posix.dirname(file), spec);
      const target = [
        p,
        p + ".tsx",
        p + ".ts",
        p + "/index.ts",
        p + "/index.tsx",
      ].find((x) => files.includes(x));
      if (target) links.add(target);
      else if (!p.endsWith(".json")) throw Error(file + " unresolved " + p);
    }
    ts.forEachChild(n, visit);
  }
  visit(source);
  graph.set(file, links);
}
const fixture = (f) => /^(services\/providers\/mock-|mocks\/)/.test(f);
const reached = new Set();
function visit(file) {
  if (reached.has(file)) return;
  reached.add(file);
  for (const child of graph.get(file)) visit(child);
}
for (const file of files) if (file.startsWith("app/")) visit(file);
const tainted = new Set(files.filter(fixture));
for (let size = -1; size !== tainted.size;) {
  size = tainted.size;
  for (const [file, children] of graph)
    if ([...children].some((c) => tainted.has(c))) tainted.add(file);
}
for (const [file, children] of graph)
  if (tainted.has(file))
    console.log(
      reached.has(file) ? "runtime" : "isolated",
      file,
      "->",
      [...children].filter((c) => tainted.has(c)).join(","),
    );
const allowed = new Set([
  "features/preview/samples.ts",
  "features/preview/index.ts",
]);
for (const [file, edges] of graph)
  if (reached.has(file) && edges.has("mocks/preview.ts") && !allowed.has(file))
    throw Error(file);
const forbidden = [...reached].filter(
  (f) => fixture(f) && f !== "mocks/preview.ts",
);
if (process.argv.includes("--build")) {
  for (const file of reached)
    if (
      /GatewayFixture|controlledBrowserCookie|test_resolution_staff|ResolutionProbe|browserDecisions/.test(
        fs.readFileSync(path.join(root, file), "utf8"),
      )
    )
      throw Error(file);
  for (const dir of [".next/static", ".next/server"]) {
    const chunks = fs
      .readdirSync(dir, { recursive: true })
      .filter((f) => f.endsWith(".js"));
    if (!chunks.length) throw Error(dir);
    for (const f of chunks)
      if (
        /GatewayFixture|controlledBrowserCookie|test_resolution_staff|ResolutionProbe|browserDecisions|mergebase\.(operator|session|identity|workflows|hunter\.period|notifications|funder|company|learning|maintainer)\.v1/.test(
          fs.readFileSync(path.join(dir, f), "utf8"),
        )
      )
        throw Error(f);
    console.log(dir, chunks.length, "artifacts checked");
  }
}
console.log("Reachable fixture modules:", forbidden.length);
if (forbidden.length) process.exitCode = 1;
