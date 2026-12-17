import assert from "node:assert/strict";
import { team, send } from "./company-fixture.mjs";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { workspaceBrowser } from "./workspace-browser.mjs";
const prod = process.env.COMPANY_PORT;
const {
  browser,
  p,
  go,
  click,
  text,
  shot,
  start,
  stop,
  widths,
  size,
  scan,
  errors,
} = await workspaceBrowser(prod, "f12");
const base = "/workspace/company",
  privacy = "/workspace/hunter/profile/privacy",
  inbox = "/workspace/hunter/interests",
  f = team(!prod);
const seed = () =>
  p.evaluate(
    (rows) => {
      localStorage.clear();
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...f.records],
  );
const user = (k) =>
  p.evaluate(([key, k]) => localStorage.setItem(key, k), [sessionKey, k]);
const field = (label) =>
  ["Evidence", "Internal stage", "Event type"].includes(label)
    ? p.getByRole("combobox", { name: label, exact: true })
    : p.getByLabel(label, { exact: true }).last();
const open = async (path = "") => {
  await go(base + (path ? "/" + path : ""));
  await p.locator(".co h1").waitFor();
};
let scans = 0;
const inspect = async (name) => {
  await shot(name);
  await widths();
  await scan();
  scans++;
};
const mobile = async (name) => {
  await size(390);
  await shot(name);
  await scan();
  scans++;
  await size(1440);
};
const light = async (name) => {
  await click("light theme");
  await shot(name);
  await scan();
  scans++;
  await click("dark theme");
};
const focus = async (selector) =>
  p
    .locator(selector)
    .last()
    .evaluate((x) => x.scrollIntoView({ block: "center" }));
const choose = async (id) => {
  await field("Organization").selectOption(id);
  await p.waitForFunction(
    (id) => document.querySelector(".co select")?.value === id,
    id,
  );
};
const read = () => p.locator("main").innerText();
p.on("dialog", (d) => d.accept());
try {
  await go("/talent");
  await start();
  await go("/business");
  await p.waitForTimeout(1100);
  await stop("entrance");
  assert.doesNotMatch(await read(), /Lin Park/);
  await seed();
  await go("/");
  for (const section of ["header", "footer"]) {
    assert.equal(
      await p
        .locator(section + ' a[href="/business"]')
        .first()
        .innerText()
        .then((x) => x.trim()),
      "For Companies",
    );
  }
  await p.locator('header a[href="/business"]').first().focus();
  await p.keyboard.press("Enter");
  await p.waitForURL("**/business");
  await p.goBack();
  await p.waitForURL("**/");
  await p.goForward();
  await p.waitForURL("**/business");
  await p.locator('main a[href="/workspace/company"]').waitFor();
  if (prod) {
    for (const path of ["/business", "/talent", base, base + "/talent"]) {
      for (let i = 0; i < 2; i++) {
        await go(path);
        await p.locator(".co h1").waitFor();
        await p.waitForLoadState("load");
      }
      console.log(
        path,
        await p.evaluate(() => [
          performance.getEntriesByType("navigation")[0].duration,
          performance.now(),
        ]),
      );
    }
    await text("Lin Park");
    await open("talent/ada-demo");
    await text("Ada Vale");
    assert.equal(await p.locator('a[href*="/passport"]').count(), 0);
    await user("lin");
    await open("talent");
    await text("Company workspace required");
    assert.equal(await p.locator("main h1").count(), 1);
    await scan();
    scans++;
    await widths();
    assert.doesNotMatch(await read(), /Ada Vale/);
    await go(inbox);
    await text("No available interests");
  } else {
    assert.equal(
      await p
        .locator(".co-weave i")
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
      "none",
    );
    await p.locator(".co a").first().focus();
    await p.keyboard.press("Tab");
    assert.equal(
      await p.evaluate(() => document.activeElement.getAttribute("href")),
      "/talent",
    );
    await inspect("business");
    await mobile("business-mobile");
    await light("business-light");
    await go("/talent");
    await inspect("public-talent");
    await open();
    await inspect("dashboard");
    await mobile("dashboard-mobile");
    await light("dashboard-light");
    await start();
    await p
      .locator('a[href="' + base + '/organization"]')
      .first()
      .click();
    await text("Display name");
    await stop("navigation");
    await inspect("organization");
    await open("members");
    await inspect("membership");
    await open("verification");
    await inspect("verification");
    await choose("harbor");
    await text("Your organization profile");
    await inspect("empty-dashboard");
    await open("onboarding");
    await start();
    await shot("intro");
    await click("Begin profile");
    for (const [label, v] of [
      ["Display name", "Harbor"],
      ["Industry", "Developer tools"],
      ["Company size range", "11–50"],
      ["Technical interests", "TypeScript"],
      ["Recruitment objectives", "Meet contributors"],
      ["Sponsorship objectives", "Support accessibility"],
    ])
      await field(label).fill(v);
    await shot("setup");
    await click("Review profile");
    await shot("review");
    await click("Agree and save profile");
    await text("Saved locally");
    await stop("onboarding");
    await open("talent");
    await text("Recruiter access unavailable");
    await shot("unauthorized");
    await choose("orbit");
    await text("Explore talent");
    await open("talent");
    await text("Lin Park");
    await inspect("marketplace");
    await mobile("marketplace-mobile");
    await start();
    await field("Search talent").pressSequentially("Lin", { delay: 90 });
    await text("1 matching");
    await shot("results");
    await stop("search");
    await start();
    await field("Technical skill").fill("TypeScript");
    await shot("skill");
    await field("Evidence").selectOption("Contributions");
    await field("Repository").fill("iris");
    await shot("contribution-filter");
    await field("Repository").fill("absent");
    await text("No matches");
    await shot("empty");
    await click("Clear filters");
    await stop("filters");
    await field("Search talent").focus();
    await p.keyboard.press("Tab");
    assert.equal(
      await field("Evidence").evaluate((el) => el === document.activeElement),
      true,
    );
    await start();
    await p
      .getByRole("button", { name: "Compare", exact: true })
      .first()
      .click();
    await click("Compare");
    await p.getByText("Comparison (2)", { exact: false }).last().click();
    await p.locator("table").waitFor();
    await stop("comparison");
    await inspect("compare");
    await mobile("compare-mobile");
    await open("talent");
    await start();
    await click("Save candidate");
    await open("shortlist");
    await text("Lin Park");
    await stop("save");
    await inspect("shortlist");
    await start();
    await open("collections");
    await field("Collection name").fill("Infrastructure");
    await field("Description").fill("Developer tooling");
    await click("Create collection");
    await text("Infrastructure · 0");
    await inspect("collections");
    await open("shortlist");
    await click("Add to Infrastructure");
    await open("collections");
    await p.getByText("Infrastructure · 1", { exact: false }).last().click();
    await text("Remove from Infrastructure");
    await stop("collections");
    await inspect("collection");
    await start();
    await p.getByText("Inspect ↗", { exact: true }).last().click();
    await text("Published profile");
    await shot("candidate");
    await focus("#technical");
    await text("Restore focus in the menu");
    await shot("technical");
    await focus("#learning");
    await shot("learning");
    await stop("inspection");
    await go("/developers/lin-demo/passport");
    await text("Contribution Passport");
    await shot("passport");
    await open("talent/lin-demo");
    await widths();
    await scan();
    scans++;
    await start();
    await field("Opportunity context").fill(send.title);
    await p.locator(".co form input").last().fill(send.message);
    await shot("draft");
    await stop("compose");
    await start();
    await click("Review interest");
    await shot("confirm");
    await click("Confirm simulated send");
    await text("Pending");
    await stop("confirmation");
    await open("interests");
    await inspect("pending");
    const pending = await p.evaluate(() => Object.entries(localStorage));
    const restore = () =>
      p.evaluate((rows) => {
        localStorage.clear();
        for (const [k, v] of rows) localStorage.setItem(k, v);
      }, pending);
    const withdraw = p.getByRole("button", { name: "Withdraw", exact: true });
    await withdraw.focus();
    p.removeAllListeners("dialog");
    p.once("dialog", (d) => d.dismiss());
    await p.keyboard.press("Enter");
    assert.ok(await withdraw.evaluate((el) => el === document.activeElement));
    p.on("dialog", (d) => d.accept());
    await click("Withdraw");
    await text("Withdrawn");
    await shot("withdrawn");
    await restore();
    await user("lin");
    await go(inbox);
    await text(send.title);
    await inspect("inbox");
    await click("Decline");
    await text("Declined");
    await shot("declined");
    await restore();
    await user("lin");
    await go(inbox);
    await text(send.title);
    await start();
    await click("Accept");
    await text("Accepted");
    await shot("accepted");
    await stop("response");
    await start();
    await user("studio");
    await open("interests");
    await text("Accepted");
    await shot("synchronized");
    await stop("synchronization");
    await open("pipeline");
    await start();
    await field("Internal stage").selectOption("Discussion");
    await stop("pipeline");
    await inspect("pipeline");
    for (const path of ["opportunities", "trials", "evaluation", "activity"]) {
      await open(path);
      await inspect(path);
    }
    await open("analytics");
    await start();
    await field("Event type").selectOption("Send");
    await stop("analytics");
    await inspect("analytics");
    await user("lin");
    await go("/workspace/hunter/contributions");
    await text("My contributions");
    await shot("workflow");
    await go(privacy);
    await text("Recruiter visibility");
    await focus(".fp-actions");
    await shot("privacy");
    await field("Public learning summary").uncheck();
    await click("Save changes");
    await text("Saved locally");
    await user("studio");
    await open("talent/lin-demo");
    await focus("#learning");
    await text("No published summary");
    await shot("learning-privacy");
    await user("lin");
    await go(privacy);
    await text("Recruiter visibility");
    await start();
    await field("Recruiter opt-in").uncheck();
    await click("Save changes");
    await text("Saved locally");
    await user("studio");
    await open("talent/lin-demo");
    await text("Candidate unavailable");
    await stop("revocation");
    await shot("revoked");
    for (const path of [
      "shortlist",
      "compare",
      "interests",
      "analytics",
      "pipeline",
    ]) {
      await open(path);
      assert.doesNotMatch(await read(), /Lin Park|Infrastructure engineering/);
    }
  }
  console.log({ scans, errors });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
