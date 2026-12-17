import assert from "node:assert/strict";
import { inboxFixture, practiceHistory } from "./notification-fixture.mjs";
import { fixture } from "./hunter-fixture.mjs";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { workspaceBrowser } from "./workspace-browser.mjs";
const prod = process.env.NOTIFICATIONS_PORT;
const {
  browser,
  p,
  go,
  click,
  shot,
  start,
  stop,
  widths,
  size,
  scan,
  errors,
  text,
} = await workspaceBrowser(prod, "f13");
const inbox = "/workspace/notifications",
  root = "/workspace/settings",
  f = inboxFixture();
let scans = 0;
const seed = async (f) =>
  p.evaluate(
    (rows) => {
      localStorage.clear();
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...f.records],
  );
const user = (k) =>
  p.evaluate(([k, v]) => localStorage.setItem(k, v), [sessionKey, k]);
const open = async (path = inbox) => {
  await go(path);
  await p.locator("main .mb-hub h1").waitFor();
};
const setting = (page) => open(root + (page ? "/" + page : ""));
const btn = (name) => p.getByRole("button", { name, exact: true }).first();
const check = (name) => p.getByRole("checkbox", { name, exact: true });
const category = (value) =>
  p
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption(value);
const search = (value) => p.getByRole("searchbox").fill(value);
const focus = async (selector) =>
  p
    .locator(selector)
    .first()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
const inspect = async (name) => {
  await shot(name);
  await scan();
  scans++;
  await widths();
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
const body = () => p.locator("main").innerText();
const bell = async () => {
  await p.getByRole("button", { name: /^Notifications(,|$)/ }).click();
  await p.locator(".mb-drop").waitFor();
};
const close = async () => {
  await p.keyboard.press("Escape");
  await p.locator(".mb-drop").waitFor({ state: "hidden" });
  assert.ok(
    await p
      .getByRole("button", { name: /^Notifications(,|$)/ })
      .evaluate((el) => el === document.activeElement),
  );
};
try {
  await go("/");
  await seed(f);
  if (prod) {
    console.log(browser.version());
    for (const route of [
      inbox,
      root,
      root + "/privacy",
      root + "/communication",
    ]) {
      for (let i = 0; i < 2; i++) {
        await open(route);
        await p.waitForLoadState("load");
      }
      console.log(
        route,
        await p.evaluate(() => [
          performance.getEntriesByType("navigation")[0].duration,
          performance.now(),
        ]),
      );
      await scan();
      scans++;
    }
    await open();
    await text("Interest received");
    assert.doesNotMatch(await body(), /SET-901|Technical acceptance|operator/i);
    await bell();
    await close();
    await setting("data");
    await click("Preview export");
    assert.doesNotMatch(
      await p.locator("pre").innerText(),
      /SET-901|session|answers|Interest|adminKey/,
    );
    await setting("notifications");
    await check("Practice").uncheck();
    await click("Save preferences");
    await text("Saved locally");
    await p.reload();
    await text("In-app updates");
    assert.equal(await check("Practice").isChecked(), false);
    await user("studio");
    await setting("notifications");
    assert.equal(await check("Practice").isChecked(), true);
    await open();
    await text("Funding confirmed");
    assert.doesNotMatch(await body(), /Interest received|SET-901/);
    await user("expired");
    await go(inbox);
    assert.doesNotMatch(await body(), /Funding confirmed|Interest received/);
  } else {
    await start();
    await open();
    await text("12 unread");
    await stop("entrance");
    await inspect("centre");
    await mobile("centre-mobile");
    await light("centre-light");
    await start();
    await bell();
    await shot("dropdown");
    await scan();
    scans++;
    await p
      .locator(".mb-drop")
      .getByRole("button", { name: "Mark read" })
      .first()
      .click();
    await text("11 unread");
    await close();
    await stop("dropdown");
    await click("light theme");
    await bell();
    await shot("dropdown-light");
    await close();
    await click("dark theme");
    await size(390);
    await bell();
    await shot("dropdown-mobile");
    await scan();
    scans++;
    await close();
    await size(1440);
    await start();
    await click("Mark unread");
    await text("12 unread");
    await btn("Mark read").click();
    await text("11 unread");
    await stop("read");
    await click("Unread");
    await shot("unread");
    await click("All");
    await start();
    await btn("Archive").click();
    await text("11 matching");
    await shot("archive");
    await click("Archived");
    await text("1 matching");
    await shot("archived");
    await click("Restore");
    await click("All");
    await stop("restore");
    await click("Next");
    await focus("main article");
    await shot("pagination");
    await click("Previous");
    await start();
    await category("Reviews");
    await text("4 matching");
    await shot("categories");
    await search("changes requested");
    await text("1 matching");
    await shot("search");
    await stop("filter");
    await p.locator("main summary").first().click();
    await focus("main article");
    await shot("detail");
    await start();
    await click("Open source");
    await p.waitForURL("**/workspace/hunter/submissions/c4-r1");
    await stop("link");
    await open();
    for (const [cat, name] of [
      ["Claims", "claim"],
      ["Reviews", "review"],
      ["Funding", "settlement"],
      ["Learning", "learning"],
      ["Recruitment", "recruitment"],
    ]) {
      await category(cat);
      await p.locator("main summary").first().click();
      await focus("main article");
      await shot(name);
      if (cat === "Learning") {
        await text("Target unavailable");
        await shot("unavailable");
      }
    }
    await category("");
    await click("Mark all read");
    await shot("bulk");
    await scan();
    scans++;
    await click("Confirm all read");
    await text("0 unread");
    await p.reload();
    await text("0 unread");
    await seed(fixture("lin"));
    await open();
    await text("No updates here");
    await inspect("empty");
    await seed(f);
    await user("studio");
    await open();
    await text("Funding confirmed");
    await category("Marketplace");
    await focus("main article");
    await shot("bounty");
    await category("Funding");
    await focus("main article");
    await shot("funding");
    await user("lin");
    await go("/admin/sign-in");
    await click("Financial administrator");
    await click("Verify simulation");
    await text("Operations centre");
    await go("/admin/notifications");
    await p.locator(".board").waitFor();
    await shot("admin");
    await open();
    assert.doesNotMatch(
      await body(),
      /audit log|internal risk|operator session/i,
    );
    await go("/workspace/hunter");
    await p.getByRole("button", { name: /Demo account menu/ }).click();
    await p.getByText("Settings Centre", { exact: true }).last().click();
    await p.waitForURL("**/workspace/settings");
    assert.equal(
      await p
        .locator(".mb-grid")
        .evaluate(
          (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
        ),
      3,
    );
    await inspect("settings");
    await mobile("settings-mobile");
    await light("settings-light");
    await start();
    await p.locator(".mb-card").first().click();
    await text("Preferred workspace");
    await stop("navigation");
    await inspect("account");
    await p
      .getByLabel("Professional headline")
      .fill("Maintaining developer tools");
    await click("Review account");
    await click("Save account");
    await setting("profile");
    await text("Maintaining developer tools");
    await inspect("profile");
    await setting("appearance");
    await inspect("appearance");
    await start();
    await p.locator(".mb-theme").nth(1).click();
    await shot("theme-light");
    await p.locator(".mb-theme").first().click();
    await shot("theme-dark");
    await stop("theme");
    await setting("accessibility");
    await check("Reduce workspace motion").check();
    await click("Save preferences");
    await p.waitForSelector("html[data-quiet-motion]");
    await inspect("accessibility");
    await check("Reduce workspace motion").uncheck();
    await click("Save preferences");
    await setting("notifications");
    await start();
    await check("Practice").uncheck();
    await click("Save preferences");
    await text("Saved locally");
    await stop("preferences");
    await inspect("preferences");
    await setting("communication");
    await check("Email preview").check();
    await check("Quiet hours preview").check();
    await p
      .getByRole("combobox", { name: "Digest preview" })
      .selectOption("Weekly");
    await click("Save preferences");
    await inspect("communication");
    await setting("privacy");
    await inspect("privacy");
    await start();
    await check("Public learning achievements").check();
    await click("Review privacy");
    await shot("privacy-review");
    await click("Confirm visibility");
    await text("Visibility saved locally");
    await stop("privacy");
    await setting("connections");
    await start();
    await click("Connect GitHub preview");
    await click("Confirm connection change");
    await text("GitHub · Connected");
    await shot("connections");
    await click("Disconnect GitHub");
    await click("Confirm connection change");
    await stop("connections");
    for (const x of ["security", "sessions"]) {
      await setting(x);
      await inspect(x);
    }
    await setting("data");
    await click("Preview export");
    await inspect("export");
    await p.locator("main summary").click();
    await focus("main details");
    await shot("deletion");
    await start();
    await go("/workspace");
    await p
      .locator(".account-option")
      .filter({ hasText: "Learner" })
      .first()
      .click();
    await text("Open Learner dashboard");
    await setting("notifications");
    assert.equal(await check("Practice").isChecked(), false);
    await shot("role");
    await stop("role");
    await p.reload();
    await text("In-app updates");
    assert.equal(await check("Practice").isChecked(), false);
    await user("ada");
    await setting("notifications");
    assert.equal(await check("Practice").isChecked(), true);
    await shot("isolation");
    await seed(f);
    await start();
    await go("/workspace/hunter/interests");
    p.once("dialog", (d) => d.accept());
    await click("Accept");
    await text("Accepted");
    await user("studio");
    await open();
    await text("Interest · Accepted");
    await category("Recruitment");
    await focus("main article");
    await shot("synchronized");
    await stop("synchronization");
    await start();
    await user("lin");
    await setting("privacy");
    await check("Recruiter discoverability").uncheck();
    await click("Review privacy");
    await click("Confirm visibility");
    await text("Visibility saved locally");
    await user("studio");
    await open();
    await category("Recruitment");
    await text("0 matching");
    await focus("main section:last-child");
    await shot("revoked");
    await stop("revocation");
    await seed(practiceHistory());
    await open();
    await text("101 matching");
    await text("101 unread");
    assert.equal(await p.locator("main article").count(), 6);
    await click("Next");
    await text("Page 2 of 17");
    await btn("Archive").click();
    await text("100 unread");
    await click("Mark all read");
    await btn("Confirm all read").waitFor();
    await p.keyboard.press("Escape");
    await p.waitForFunction(
      () => document.activeElement?.textContent === "Mark all read",
    );
    await click("Mark all read");
    await click("Confirm all read");
    await text("0 unread");
    await p.reload();
    await text("100 matching");
    await text("0 unread");
    await search("private sentinel");
    await text("0 matching");
    for (const reducedMotion of ["no-preference", "reduce"]) {
      await p.emulateMedia({ reducedMotion });
      for (const app of [true, false]) {
        await setting("accessibility");
        await check("Reduce workspace motion").setChecked(app);
        await click("Save preferences");
        await p.waitForFunction(
          (app) =>
            document.documentElement.hasAttribute("data-quiet-motion") === app,
          app,
        );
        await open();
        await text("100 matching");
        await p.waitForFunction(
          (app) =>
            document.documentElement.hasAttribute("data-quiet-motion") === app,
          app,
        );
        const anim = await p
          .locator(".mb-banner")
          .first()
          .evaluate((el) => {
            const css = getComputedStyle(el);
            return [css.animationName, parseFloat(css.animationDuration)];
          });
        if (reducedMotion === "reduce") assert.equal(anim[0], "none");
        else if (app) assert.ok(anim[1] <= 0.00001);
        else assert.equal(anim[0], "mb-rise");
      }
    }
  }
  console.log({ scans, errors });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
