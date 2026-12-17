import assert from "node:assert/strict";
import { workspaceBrowser } from "./workspace-browser.mjs";
import { setup } from "./maintainer-fixture.mjs";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { createWorkflows } from "../src/services/providers/mock-workflows.ts";
import { createNotifications } from "../src/services/providers/mock-notifications.ts";
import { report } from "../src/features/funder/finance.ts";
const { browser, p, go, text, click, scan, errors, widths, shot } =
  await workspaceBrowser(undefined, "f14");
const user = (k) =>
  p.evaluate(([key, k]) => localStorage.setItem(key, k), [sessionKey, k]);
const raw = () => p.evaluate((k) => localStorage.getItem(k), storageKey);
const log = async () => JSON.parse(await raw());
const next = () => click("Continue");
const H = "/workspace/hunter",
  M = "/workspace/maintainer",
  N = "/workspace/notifications",
  F = "/workspace/funder";
const open = async (path, label) => {
  console.log(path);
  await go(path);
  if (label) await text(label);
};
const inspect = async (name) => {
  await shot(name);
  await widths();
  await scan();
};
const decide = async (action) => {
  await p.getByLabel("Decision summary").fill("Reviewed keyboard behavior");
  if (action !== "Approve consent")
    await p
      .getByLabel("Criteria, testing and documentation findings")
      .fill("Private audit review note");
  if (action === "Accept contribution")
    await p.getByRole("checkbox").last().check();
  await click(action);
  await click("Confirm decision");
  await text("Decision recorded in this simulation.");
};
try {
  const f = setup();
  f.hunter();
  f.enter("studio");
  assert.equal(f.db.getItem(storageKey), null);
  await go("/");
  assert.equal(await raw(), null);
  await p.evaluate(
    (rows) => {
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...f.records],
  );
  await open("/bounties/create?issue=discover-2");
  await next();
  const title = "Restore keyboard navigation in menus";
  for (const [k, v] of Object.entries({
    title,
    problem: "A dropdown loses focus on dismissal.",
    background: "Keyboard users cannot resume navigation.",
    solution: "Restore the initiating button focus.",
    tests: "Cover keyboard-only dismissal.",
    constraints: "Keep the public API stable.",
    exclusions: "No new dependencies.",
    deliverables0: "A tested patch and example.",
    criteria0: "Focus returns to the trigger.",
  }))
    await p.locator("#" + k).fill(v);
  await next();
  for (const k of ["skills", "contribution", "docs"])
    await p
      .locator("#" + k)
      .fill("TypeScript patch with tests and usage notes.");
  await next();
  await p.getByRole("button", { name: /Limited Competition/ }).click();
  await next();
  await p.locator("#reward").fill("100");
  await next();
  await click("Send v1 for simulated consent");
  await p.waitForURL("**/workspace/funder/drafts");
  const draft = (await log()).drafts[0].draft;
  await user("ada");
  await open(N, "Consent requested");
  await open(M + "/consent/proposal-1", "Decision summary");
  await decide("Approve consent");
  await user("studio");
  await open(N, "Consent · Granted");
  await open("/bounties/create?draft=" + draft.id);
  await next();
  await p.locator("#accept").check();
  await next();
  await click("Simulate funding");
  await text("Simulated bounty activated");
  await open("/marketplace?q=Restore+keyboard+navigation", title);
  await user("lin");
  await open("/bounties/funded-1002", title);
  await click("Review participation");
  await p.getByRole("dialog").getByRole("checkbox").first().check();
  await click("Confirm simulated claim");
  await text("Already participating");
  await open(H + "/claims", title);
  await user("studio");
  await open(F + "/participants", title);
  await user("ada");
  await open(M + "/bounties/funded-1002", title);
  for (const revision of [false, true]) {
    await user("lin");
    if (revision)
      await open(H + "/submissions/c4-r1", "Private audit review note");
    await open(H + "/contributions");
    await p
      .getByRole("link", {
        name: revision ? "Submit revision" : "Submit contribution",
        exact: true,
      })
      .first()
      .click();
    await text("Accepted specification");
    if (!revision) await click("Use merged example");
    for (const [label, v] of [
      [
        "Contribution summary",
        revision
          ? "Revised focus handling and regression coverage"
          : "Return keyboard focus on dismissal",
      ],
      ["Testing notes", "Keyboard and pointer tests"],
      ["Documentation notes", "Updated usage guide"],
    ])
      await p.getByLabel(label).fill(v);
    await p.getByRole("checkbox").first().check();
    await click("Preview verification");
    await text("URL syntax valid");
    await click(revision ? "Confirm revision" : "Confirm submission");
    await text("Review · Pending");
    await user("ada");
    await open(
      N,
      revision ? "Revision ready for review" : "Contribution ready for review",
    );
    await open(M + "/reviews/c4-r" + (revision ? 2 : 1), "Decision summary");
    await decide(revision ? "Accept contribution" : "Request changes");
  }
  await user("studio");
  await open(F + "/participants", "Accepted");
  await user("lin");
  await open(N, "Technical acceptance");
  await p.reload();
  await text("Technical acceptance");
  await open(H + "/submissions/c4-r2", "Revision of");
  await text("Review · Changes requested");
  await open(H + "/profile/privacy");
  for (const name of [
    "Public profile",
    "Accepted contribution history",
    "Contribution Passport",
  ])
    await p.getByRole("checkbox", { name, exact: true }).check();
  await click("Save changes");
  await text("Saved locally");
  await open("/developers/lin-demo/passport", title);
  await inspect("fresh-passport");
  await open("/developers/lin-demo/print", title);
  await p.emulateMedia({ media: "print" });
  const pdf = await p.pdf({
    format: "A4",
    printBackground: true,
    path: "coverage/f14-fresh-passport.pdf",
  });
  assert.equal(pdf.slice(0, 4).toString(), "%PDF");
  await p.emulateMedia({ media: "screen" });
  assert.doesNotMatch(
    await p.locator("main").innerText(),
    /Private audit review note|Keyboard and pointer tests|Updated usage guide/,
  );
  const rows = await p.evaluate(() => Object.entries(localStorage));
  for (const [k, v] of rows) f.db.setItem(k, v);
  f.s.start("lin");
  const w = createWorkflows(f.db, true, undefined, f.s.scope),
    [seat] = w.memberships();
  assert.equal(seat.attempts.length, 2);
  assert.equal(seat.attempts[0].pullId, seat.attempts[1].pullId);
  assert.equal(seat.attempts[1].review, "Accepted");
  const profile = createProfiles(f.db, f.s, true);
  assert.equal(profile.snapshot("lin-demo").card.work.length, 1);
  assert.equal(profile.owner().card.settled, 0);
  for (const k of ["ada", "studio", "lin"]) {
    f.s.start(k);
    const n = createNotifications(f.db, f.s, true).read();
    assert.ok(n.items.every((x) => x.recipientId === "demo-" + k));
    assert.equal(
      n.items.filter((x) => x.title === "Technical acceptance").length,
      Number(k === "lin"),
    );
  }
  f.s.start("studio");
  const snapshot = (await import("../src/services/providers/mock-funder.ts"))
    .createFunder(f.s, w, f.db)
    .read();
  const t = report(snapshot.projects, snapshot.today);
  assert.deepEqual(
    [t.rewards, t.fees, t.gross, t.settled, t.accepted],
    [10000, 1000, 11000, 0, 1],
  );
  await open("/admin/sign-in");
  await click("Restricted Superadmin");
  await click("Verify simulation");
  await text("Operations centre");
  await open("/admin/contributions/c4-r2", "Unresolved");
  await user("studio");
  await p.evaluate((k) => localStorage.setItem(k, "{"), storageKey);
  await open("/bounties/drafts", "Workflow history needs recovery");
  await inspect("recovery");
  for (const url of ["/bounties/create", "/bounties/drafts"]) {
    await open(url, "Workflow history needs recovery");
    assert.equal(await raw(), "{");
    assert.equal(await p.getByText("No drafts yet.").count(), 0);
    assert.equal(await p.locator("main form").count(), 0);
  }
  await p
    .getByRole("link", { name: "Browse marketplace", exact: true })
    .first()
    .click();
  await p.waitForURL("**/marketplace");
  await open("/bounties/funded-1", "Participation is paused");
  assert.equal(
    await p.getByRole("button", { name: "Review participation" }).count(),
    0,
  );
  assert.equal(await raw(), "{");
  assert.deepEqual(errors, []);
  console.log("Fresh workflow passed, 2 scans");
} catch (e) {
  console.log(p.url(), (await p.locator("main").innerText()).slice(-750));
  throw e;
} finally {
  await browser.close();
}
