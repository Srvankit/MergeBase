import assert from "node:assert/strict";
import { workspaceBrowser } from "./workspace-browser.mjs";
import { setup, command } from "./maintainer-fixture.mjs";
import { team, send } from "./company-fixture.mjs";
import { sponsor } from "./funder-fixture.mjs";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
import { learningKey } from "../src/services/providers/mock-learning.ts";
const prod = process.env.INTEGRATION_PORT;
const {
  browser,
  p,
  go,
  text,
  start,
  stop,
  shot: capture,
  scan,
  errors,
  widths,
  size,
  click,
} = await workspaceBrowser(prod, "f14");
const shot = prod ? async () => {} : capture;
let scans = 0;
const seed = (f) =>
  p.evaluate(
    (rows) => {
      localStorage.clear();
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...f.records],
  );
const user = (k) =>
  p.evaluate(([key, k]) => localStorage.setItem(key, k), [sessionKey, k]);
const log = () => p.evaluate((k) => localStorage.getItem(k), storageKey);
const check = async () => {
  await widths();
  await scan();
  scans++;
};
const view = async (path, name, label, inspect = false) => {
  console.log("Opening", path);
  await go(path);
  if (label) {
    const match = p
      .getByText(label, { exact: false })
      .filter({ visible: true })
      .first();
    await match.waitFor();
    await match.evaluate((e) => e.scrollIntoView({ block: "center" }));
  } else await p.waitForTimeout(500);
  await shot(name);
  if (inspect) await check();
};
const body = () => p.locator("main").innerText();
const H = "/workspace/hunter",
  F = "/workspace/funder",
  M = "/workspace/maintainer",
  C = "/workspace/company",
  N = "/workspace/notifications",
  L = "/workspace/learner";
try {
  await go("/");
  if (prod) {
    await go("/marketplace");
    await text("Funded");
    await go("/bounties/funded-1");
    await text("750");
    await go("/admin");
    assert.doesNotMatch(await body(), /J-901|USD 6655/);
  }
  console.log(browser.version());
  const f = setup();
  if (!prod) {
    await start();
    const d = f.send();
    f.manage();
    await seed(f);
    await view(M + "/consent", "consent", "Consent requests");
    const req = f.read().proposals.find((i) => i.source.id === d.issue);
    f.w.decide(command(req.proposal.id, "Granted", req.repo));
    f.enter("studio");
    const receipt = f.w.fund(d, 1, "confirmed");
    await seed(f);
    await view(F + "/transactions", "funding", "$110.00");
    await view(F + "/bounties", "portfolio", d.title);
    await stop("consent-funding");
    await start();
    await view("/marketplace?q=Restore+focus", "marketplace", d.title);
    await view("/bounties/" + receipt.id, "detail", d.title);
    f.hunter();
    f.act(receipt.id);
    await seed(f);
    await view(H + "/claims", "claim", d.title);
    await user("studio");
    await view(F + "/participants", "participants", d.title);
    await stop("claim");
    await start();
    f.w.submit(f.input(705));
    const a = f.w.memberships()[0].attempts[0];
    await seed(f);
    await view(H + "/submissions/" + a.id, "submission");
    f.manage();
    await seed(f);
    await view(M + "/reviews/" + a.id, "review", "Decision summary");
    const decide = async (action) => {
      await p
        .getByLabel("Decision summary")
        .fill("Reviewed the updated keyboard navigation.");
      await p
        .getByLabel("Criteria, testing and documentation findings")
        .fill("Check keyboard focus after dismissal.");
      if (action === "Accept contribution")
        await p.getByRole("checkbox").last().check();
      await click(action);
      await click("Confirm decision");
      await text("Decision recorded in this simulation.");
    };
    await decide("Request changes");
    await user("lin");
    await view(
      H + "/submissions/" + a.id,
      "changes",
      "Check keyboard focus after dismissal.",
    );
    await stop("review");
    await start();
    const g = setup();
    g.db.setItem(storageKey, await log());
    g.hunter();
    const { createWorkflows } =
      await import("../src/services/providers/mock-workflows.ts");
    const w = createWorkflows(g.db, true, undefined, g.s.scope);
    w.submit({ ...fInput(), updatedFrom: a.revisionId });
    function fInput() {
      return {
        claim: a.claim,
        version: 1,
        reference: a.reference,
        summary: "Restored focus and covered keyboard dismissal",
        tests: "Regression tests",
        docs: "Guide",
        previous: a.id,
      };
    }
    const b = w.memberships()[0].attempts.at(-1);
    assert.notEqual(a.id, b.id);
    await seed(g);
    await view(H + "/submissions/" + b.id, "revision");
    await user("ada");
    await view(M + "/reviews/" + b.id, "history", "Revision comparison");
    await stop("revision");
    await start();
    await decide("Accept contribution");
    await shot("acceptance");
    await p.reload();
    await text("Review locked");
    await shot("maintainer");
    await user("lin");
    await view(H + "/submissions/" + b.id, "hunter", "Accepted");
    await user("studio");
    await view(F + "/participants", "funder", "Accepted");
    await stop("acceptance");
    await go("/admin/sign-in");
    await click("Restricted Superadmin");
    await click("Verify simulation");
    await text("Operations centre");
    await view("/admin/contributions/" + b.id, "oversight", "Accepted");
    await go("/admin/sign-in");
    await click("Financial administrator");
    await click("Verify simulation");
    await text("Operations centre");
    await start();
    await go("/admin/settlements/SET-901");
    await click("Authorize settlement");
    await p.getByLabel("Review reason").selectOption({ index: 1 });
    await p.getByRole("checkbox").check();
    await click("Confirm simulation");
    await text("Already authorized");
    await shot("authorization");
    await stop("authorization");
    await start();
    await view(
      "/admin/reconciliation/USD",
      "reconciliation",
      "$6765.00 USD",
      true,
    );
    await view(
      "/admin/reconciliation/archive-usd",
      "archive",
      "$3505.00 USD",
      true,
    );
    await view("/admin/payouts/SET-901", "restricted", "Not initiated");
    await view("/admin/ledger", "ledger", "J-901");
    await stop("finance");
    const q = setup();
    q.hunter();
    q.act("funded-5", "join");
    await seed(q);
    await start();
    await view(H + "/queues", "queue");
    q.act("funded-5", "offer");
    await seed(q);
    await view(N, "offer", "Queue offer issued");
    await stop("queue");
  }
  const ada = sponsor();
  await seed(ada);
  await view(F + "/analytics", "analytics", "Funding allocation", true);
  await view(F, "gross", "$6,545.00 USD");
  ada.s.switchRole("Hunter");
  await seed(ada);
  await view(H + "/earnings", "earnings", "personal archive", true);
  const t = team(!prod);
  await seed(t);
  await view(
    C + "/opportunities",
    "company",
    "No attributable opportunities",
    true,
  );
  await view(C + "/analytics", "company-analytics", "Analytics");
  await view(C + "/talent", "talent", "Lin Park", true);
  await p
    .getByLabel("Organization", { exact: true })
    .last()
    .selectOption("harbor");
  await text("Your organization profile");
  await go(C + "/talent");
  await text("Recruiter access unavailable");
  assert.doesNotMatch(await body(), /Lin Park/);
  await shot("isolation");
  await seed(t);
  await start();
  await view(C + "/talent/lin-demo", "candidate", "Published profile");
  await p.getByLabel("Opportunity context").last().fill(send.title);
  await p.locator(".co form input").last().fill(send.message);
  await click("Review interest");
  await click("Confirm simulated send");
  await text("Pending");
  await shot("interest");
  await stop("discovery");
  const prior = await log();
  await start();
  await user("lin");
  await view(H + "/interests", "inbox", send.title);
  p.once("dialog", (d) => d.accept());
  await click("Accept");
  await text("Accepted");
  await shot("response");
  await stop("response");
  await start();
  await user("studio");
  await view(N, "notifications", "Interest · Accepted");
  await p.getByRole("button", { name: /^Notifications(,|$)/ }).click();
  await p.locator(".mb-drop").waitFor();
  await shot("dropdown");
  await p.keyboard.press("Escape");
  await stop("sync");
  await user("lin");
  await view("/developers/lin-demo", "profile", "Lin Park");
  await view(
    "/developers/lin-demo/passport",
    "passport",
    "Contribution Passport",
  );
  await start();
  await view("/workspace/settings/notifications", "settings", "In-app updates");
  await p.getByRole("checkbox", { name: "Practice", exact: true }).uncheck();
  await click("Save preferences");
  await text("Saved locally");
  await p.reload();
  await text("In-app updates");
  assert.equal(
    await p
      .getByRole("checkbox", { name: "Practice", exact: true })
      .isChecked(),
    false,
  );
  await shot("reload");
  await stop("persistence");
  await start();
  await user("ada");
  await view("/workspace/settings/notifications", "account", "In-app updates");
  assert.equal(
    await p
      .getByRole("checkbox", { name: "Practice", exact: true })
      .isChecked(),
    true,
  );
  await user("lin");
  await view(
    "/workspace/settings/privacy",
    "privacy",
    "Recruiter discoverability",
  );
  await stop("account");
  await start();
  await p
    .getByRole("checkbox", { name: "Recruiter discoverability" })
    .uncheck();
  await click("Review privacy");
  await click("Confirm visibility");
  await text("Visibility saved locally");
  await user("studio");
  await go(N);
  await p
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("Recruitment");
  await text("0 matching");
  await shot("revoked");
  assert.equal(await log(), prior);
  await stop("revocation");
  if (!prod) {
    t.s.start("lin");
    t.s.switchRole("Learner");
    const grade = JSON.parse(t.db.getItem(learningKey("demo-lin"))).find(
      (e) => e.action.type === "grade",
    );
    await seed(t);
    await start();
    await view(L + "/progress", "learning");
    await view(
      L + "/results/" + grade.action.id,
      "result",
      "Assessment passed",
    );
    await go(L + "/practice/practice-2");
    await click("Start practice");
    await p.locator("textarea").first().fill("Private practice notes");
    await click("Submit practice");
    await text("Unassessed submission");
    await shot("practice");
    await stop("learning");
    await start();
    await go("/workspace");
    await p.locator("#roles button").filter({ hasText: "Hunter" }).click();
    await text("Hunter workspace");
    await view(H, "recommendations", "Picked for you");
    await view(H + "/reputation", "reputation");
    await view(N, "learning-inbox", "Practice submitted", true);
    await stop("switch");
    await size(390);
    await shot("mobile");
    await size(1440);
    await click("light theme");
    await shot("light");
    await check();
  }
  console.log({ scans, errors });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
