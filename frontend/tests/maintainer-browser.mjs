import { setup } from "./maintainer-fixture.mjs";
import { workspaceBrowser } from "./workspace-browser.mjs";
import assert from "node:assert/strict";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
const {
  browser,
  p,
  start,
  stop,
  shot,
  go,
  scan,
  size,
  widths,
  text,
  click,
  errors,
} = await workspaceBrowser(process.env.MAINTAINER_PORT, "f08");
const base = "/workspace/maintainer",
  prod = !!process.env.MAINTAINER_PORT;
const dash = async (path = "") => {
  await go(base + path);
  await p.locator(".board").waitFor();
};
const seed = async (f) =>
  p.evaluate(
    (entries) => {
      localStorage.clear();
      for (const [k, v] of entries) localStorage.setItem(k, v);
    },
    [...f.records],
  );
let scans = 0;
const inspect = async (name) => {
  await shot(name);
  await widths();
  await scan();
  scans++;
};
const jump = async (label, name) => {
  await p
    .getByText(label, { exact: true })
    .first()
    .evaluate((e) => e.scrollIntoView({ block: "center" }));
  await shot(name);
};
const follow = async (label) =>
  p.getByRole("link", { name: label, exact: true }).first().click();
const decision = async (action, name, review = false) => {
  await p
    .getByLabel("Decision summary")
    .fill("Reviewed the proposed scope and compatibility.");
  if (review)
    await p
      .getByLabel("Criteria, testing and documentation findings")
      .fill("Check keyboard focus after dismissal.");
  if (action === "Accept contribution")
    await p.getByRole("checkbox").last().check();
  await click(action);
  await text("Confirm decision ·");
  await jump("Confirm decision", name);
  await click("Confirm decision");
  await text("Decision recorded in this simulation.");
};
try {
  await go(base);
  await text("Demo session required");
  const f = setup();
  await seed(f);
  await go("/workspace");
  await start();
  await follow("Open Maintainer dashboard →");
  await text("Review deadlines");
  await stop("entrance");
  await dash();
  console.log(
    "Direct navigation ms",
    await p.evaluate(
      () => performance.getEntriesByType("navigation")[0].duration,
    ),
  );
  if (prod) {
    await dash("/reviews/m4-r1");
    await text("Read-only preview");
    assert.equal(await p.getByText("Accept contribution").count(), 0);
    await dash("/consent/proposal-demo-3");
    assert.equal(await p.getByText("Approve consent").count(), 0);
  } else {
    await inspect("desktop");
    await size(375);
    await shot("mobile");
    await scan();
    scans++;
    await click("Open navigation");
    await p.keyboard.press("Escape");
    await size(1440);
    await click("light theme");
    await shot("light");
    await scan();
    scans++;
    await click("dark theme");
    await start();
    await follow("Repositories");
    await text("repo-101");
    await stop("navigation");
    await inspect("repositories");
    await p.getByLabel("Search records").fill("iris");
    await start();
    await p.locator(".record").first().click();
    await text("Repository verification");
    await stop("repository");
    await inspect("repository");
    await jump("Repository verification", "verification");
    for (const path of ["trust", "issues", "consent"]) {
      await dash("/" + path);
      await inspect(path);
    }
    await dash("/consent/proposal-demo-3");
    await inspect("proposal");
    await start();
    await decision("Approve consent", "approval");
    await stop("approval");
    await decision("Review revocation", "revocation");
    await dash("/consent/proposal-demo-8");
    await decision("Deny consent", "denial");
    await dash("/bounties");
    await inspect("bounties");
    await dash("/bounties/funded-4");
    await jump("Competition capacity", "competition");
    await dash("/reviews");
    await inspect("reviews");
    await p.getByLabel("Deadlines").selectOption("Overdue");
    await text("6h overdue");
    await shot("deadlines");
    await dash("/pull-requests");
    await inspect("pulls");
    await start();
    await dash("/reviews/m4-r1");
    await text("CI pipeline");
    await stop("pipeline");
    await inspect("technical");
    await jump("CI pipeline", "pipeline");
    await jump("Specification compliance · v1", "compliance");
    await start();
    await decision("Request changes", "changes", true);
    await stop("changes");
    await start();
    await dash("/reviews/m12-r2");
    await jump("Revision comparison", "comparison");
    await stop("comparison");
    await start();
    await decision("Accept contribution", "acceptance", true);
    await stop("acceptance");
    await p.reload();
    await text("Review locked");
    await dash("/reviews/m22-r1");
    assert.equal(await p.getByText("Accept contribution").count(), 0);
    await decision("Reject contribution", "rejection", true);
    await dash("/history");
    await inspect("history");
    await p.locator(".record").first().click();
    await text("Decision record");
    await dash("/contributors");
    await inspect("contributors");
    await dash("/analytics");
    await start();
    await p.getByLabel("Repository scope").selectOption("repo-102");
    await stop("analytics");
    await inspect("analytics");
    await dash("/reliability");
    await inspect("reliability");
    await dash("/integrations");
    await inspect("integrations");
    await jump("GitHub App preview", "app");
    await dash("/repositories/repo-107");
    await text("Record unavailable");
    // Simulate the short interval before another tab's storage event reloads the page.
    for (const change of ["role", "account", "expiry"]) {
      const fixture = setup();
      await seed(fixture);
      await dash("/reviews/m4-r1");
      await p.getByLabel("Decision summary").fill("Ready to review");
      await p
        .getByLabel("Criteria, testing and documentation findings")
        .fill("Criteria verified");
      await p.getByRole("checkbox").last().check();
      await click("Accept contribution");
      await text("Confirm decision ·");
      if (change === "role") fixture.s.switchRole("Hunter");
      if (change === "account") fixture.manage("lin");
      if (change === "expiry") fixture.s.expire();
      await seed(fixture);
      await click("Confirm decision");
      await text("Maintainer session changed");
      assert.equal(
        await p.evaluate((k) => localStorage.getItem(k), storageKey),
        null,
      );
    }
    const own = setup();
    own.hunter("ada");
    own.act("funded-2");
    own.w.submit(own.input(705));
    own.manage();
    await seed(own);
    await dash("/reviews/c1-r1");
    await text("Independent reviewer required");
    await jump(
      "Independent reviewer required. Author or funding conflict.",
      "conflict",
    );
    assert.equal(await p.getByText("Accept contribution").count(), 0);
    const shared = setup();
    const a = shared.submit();
    await seed(shared);
    await dash("/reviews/" + a.id);
    await start();
    await decision("Request changes", "shared", true);
    const log = await p.evaluate((k) => localStorage.getItem(k), storageKey);
    shared.hunter();
    shared.db.setItem(storageKey, log);
    await seed(shared);
    await go("/workspace/hunter/submissions/" + a.id);
    await text("Check keyboard focus after dismissal.");
    await stop("sync");
    await shot("feedback");
    await go(base);
    await text("Maintainer workspace required");
    await seed(setup("studio"));
    await dash();
    await inspect("empty");
    await go("/workspace");
    await click("Simulate session expiry");
    await go(base);
    await text("Demo session expired");
  }
  assert.deepEqual(errors, []);
  console.log("Maintainer passed", scans, "scans");
} finally {
  await browser.close();
}
