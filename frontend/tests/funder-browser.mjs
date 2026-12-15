import { sponsor } from "./funder-fixture.mjs";
import { workspaceBrowser } from "./workspace-browser.mjs";
import assert from "node:assert/strict";
const {
  browser,
  p,
  errors,
  start,
  stop,
  click,
  text,
  go,
  shot,
  scan,
  size,
  widths,
} = await workspaceBrowser(process.env.FUNDER_PORT, "f07");
try {
  const base = "/workspace/funder",
    prod = !!process.env.FUNDER_PORT;
  const dash = async (path = "") => {
    await go(base + path);
    await p.locator(".board").waitFor();
  };
  const link = (name) =>
    p.getByRole("link", { name, exact: true }).first().click();
  const inspect = async (name) => {
    await shot(name);
    await widths();
    await scan();
  };
  const seed = async (key) => {
    const f = sponsor(key);
    if (key === "ada" && !prod) {
      f.enter("lin");
      f.s.switchRole("Hunter");
      f.act("funded-3");
      f.w.submit(f.input());
      f.act("funded-5", "join");
      f.enter("ada");
      f.w.save(f.draft(), 7);
    }
    await p.evaluate(
      (entries) => {
        for (const [k, v] of entries) localStorage.setItem(k, v);
      },
      [...f.records],
    );
  };
  await go(base);
  await text("Demo session required");
  await seed("ada");
  await go("/workspace");
  await text("Funder workspace");
  await start();
  await link("Open Funder dashboard →");
  await text("Funding overview");
  await text("$6,545.00 USD");
  await text("$4,895.00 USD");
  await stop("entrance");
  console.log(
    "Navigation ms",
    await p.evaluate(
      () => performance.getEntriesByType("navigation")[0].duration,
    ),
  );
  if (prod) {
    await dash("/participants");
    assert.equal(await p.getByText("Changes requested").count(), 0);
    await go("/bounties/funded-3");
    await text("Identity simulation is development only");
    assert.equal(await p.locator("aside select").count(), 0);
    await dash("/transactions/fund-EX-1");
    await text("Demonstration receipt");
  } else {
    await inspect("desktop");
    await size(375);
    await shot("mobile");
    await scan();
    await click("Open navigation");
    await p.keyboard.press("Escape");
    await size(1440);
    await click("light theme");
    await shot("light");
    await scan();
    await click("dark theme");
    await start();
    await link("Funding");
    await text("Financial command centre");
    await stop("navigation");
    await inspect("command");
    await p.getByLabel("Find record").fill("EX-8");
    await p
      .getByLabel("Find record")
      .evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot("history");
    await start();
    await link("View demo receipt →");
    await text("Await reconciliation");
    await stop("confirmation");
    await inspect("confirmation");
    await dash("/transactions/fund-EX-1");
    await inspect("receipt");
    await dash("/bounties");
    await inspect("bounties");
    await p.getByLabel("Filter projects").selectOption("active");
    await p.getByLabel("Search bounties").fill("harbor");
    await p.locator(".work-name").first().click();
    await text("Private funding");
    await inspect("detail");
    await start();
    await link("Participants");
    await text("Changes requested");
    await p.getByLabel("Search bounties").fill("harbor");
    await stop("participants");
    await inspect("participants");
    await p.getByLabel("Search bounties").fill("polar");
    await text("1 queued");
    await shot("competition");
    await dash("/consent");
    await p.getByLabel("Filter projects").selectOption("Revoked");
    await text("Stop activation");
    await inspect("consent");
    await dash("/settlements");
    await text("Payout Pending");
    await inspect("settlements");
    await dash("/refunds");
    await text("Completed $350.00");
    await inspect("refunds");
    await dash("/transactions");
    await click("Next");
    await click("Previous");
    await inspect("transactions");
    await p.getByLabel("Record type").selectOption("Fee");
    await text("Included in funding");
    await dash("/analytics");
    await start();
    await click("7D");
    await text("$2,970.00");
    await click("Fees");
    await text("$270.00");
    await click("All");
    await click("Confirmed");
    await p.getByRole("slider").focus();
    await p.keyboard.press("Home");
    assert.equal(
      await p.getByRole("slider").getAttribute("aria-valuenow"),
      "1",
    );
    await stop("chart");
    await inspect("analytics");
    await p.getByRole("slider").blur();
    await shot("allocation");
    for (const [label, name] of [
      ["Bounty performance", "performance"],
      ["Repository impact", "repositories"],
    ]) {
      await p
        .getByRole("heading", { name: label })
        .evaluate((e) => e.scrollIntoView({ block: "start" }));
      await shot(name);
    }
    await start();
    await link("Reports");
    await text("Demonstration report");
    await click("30D");
    await text("$4,895.00");
    await stop("reports");
    await inspect("reports");
    for (const name of ["cancellation", "disputes"]) {
      await dash("/" + name);
      if (name === "cancellation") await start();
      await click("Review preview");
      await text("Enter a reason.");
      await p
        .getByLabel("Reason")
        .fill("Please review the scope and delivery schedule.");
      await click("Review preview");
      await text("Review consequences");
      await inspect(name);
      await click("Confirm preview");
      await text("Preview saved");
      if (name === "cancellation") await stop("preview");
      await p.reload();
      await text("Preview saved");
    }
    await dash("/requests");
    await inspect("requests");
    await link("Prepare proposal →");
    await p.waitForURL("**/bounties/create?issue=requested-1");
    await text("Repository & issue");
    await dash("/drafts");
    await inspect("drafts");
    await start();
    await p.locator('a[href="/bounties/create?draft=sample"]').click();
    await p.locator("#accept").check();
    await shot("creation");
    await click("Continue");
    await click("Simulate funding");
    await text("Simulated bounty activated");
    await link("Open Funder management →");
    await text("Private funding");
    await stop("creation");
    await text("$110.00");
    await go("/marketplace?q=Preserve+retry+metadata");
    await p.locator("article a[href='/bounties/funded-1001']").waitFor();
    await go("/workspace");
    await p.locator("#roles button").first().click();
    await text("Hunter workspace");
    await go(base);
    await text("Funder workspace required");
    await seed("studio");
    await dash();
    await text("No confirmed funding");
    await inspect("empty");
    await dash("/transactions/fund-SIM-sample");
    await text("Transaction unavailable");
    await go("/workspace");
    await click("Simulate session expiry");
    await go(base);
    await text("Demo session expired");
    await shot("expired");
  }
  assert.deepEqual(errors, []);
  console.log("F07 checks passed");
} finally {
  await browser.close();
}
