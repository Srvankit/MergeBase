import { chromium } from "playwright-core";
import axe from "axe-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-gpu"],
});
try {
  const p = await browser.newPage({
    baseURL: "http://127.0.0.1:3000",
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(20000);
  p.setDefaultNavigationTimeout(90000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  const c = await p.context().newCDPSession(p);
  let frames = [];
  c.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    c.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    frames.push({ data, time: metadata.timestamp });
  });
  async function start() {
    if (!process.env.RECORD) return;
    frames = [];
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await c.send("Page.startScreencast", {
      format: "jpeg",
      quality: 82,
      maxWidth: 1280,
      maxHeight: 888,
    });
  }
  async function stop(name, from = 0, keep = false) {
    if (!process.env.RECORD) return;
    await p.waitForTimeout(600);
    if (!keep) await c.send("Page.stopScreencast");
    const dir = "coverage/f05-" + name + "/";
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      dir + "frames.txt",
      frames
        .slice(from)
        .map(({ data, time }, i) => {
          fs.writeFileSync(dir + i + ".jpg", Buffer.from(data, "base64"));
          return (
            "file '" +
            i +
            ".jpg'\nduration " +
            Math.min(1.4, (frames[from + i + 1]?.time ?? time + 1) - time)
          );
        })
        .join("\n"),
    );
    if (!keep) await p.emulateMedia({ reducedMotion: "reduce" });
  }
  const btn = (name) => p.getByRole("button", { name, exact: true }).last();
  const click = async (name) => {
    await btn(name).click();
    if (process.env.RECORD) await p.waitForTimeout(260);
  };
  const text = (t) => p.getByText(t, { exact: false }).first().waitFor();
  const fill = (id, value) => p.locator("#" + id).fill(value);
  const go = async (url) => {
    await p.goto(url);
    await p.locator("main h1").first().waitFor();
  };
  const next = () => click("Continue");
  const shot = async (name) => {
    console.log(name);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(320);
    await p.screenshot({
      path: "coverage/f05-" + name + ".png",
      style: "nextjs-portal{display:none!important}",
    });
  };
  async function scan() {
    if (!(await p.evaluate(() => !!window.axe)))
      await p.addScriptTag({ content: axe.source });
    const issues = await p.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    );
    if (issues.length) {
      console.log(issues);
      errors.push(issues);
    }
  }
  const size = (width) =>
    p.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
  async function widths() {
    for (const w of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await size(w);
      const delta = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (delta > 0) errors.push([p.url(), w, delta]);
    }
    await size(1440);
  }
  const top = () => p.evaluate(() => scrollTo(0, 0));

  const link = (name) =>
    p.getByRole("link", { name, exact: true }).first().click();
  const heading = (name) =>
    p.getByRole("heading", { name, exact: true }).first().waitFor();
  const role = (r) =>
    p.locator(".role-grid button").filter({ hasText: r }).click();
  const signin = async () => {
    await go("/auth/sign-in");
    await heading("Welcome back.");
  };
  const menu = () =>
    p
      .getByRole("button", { name: /^Demo account menu/ })
      .first()
      .click();
  const logout = async () => {
    await menu();
    await p.getByRole("menuitem", { name: "Sign out" }).click();
    await heading("Welcome back.");
  };
  await go("/workspace");
  await heading("Demo session required");
  await signin();
  await shot("signin");
  await scan();
  await widths();
  await size(390);
  await shot("mobile");
  await scan();
  await size(1440);
  await click("light theme");
  await shot("light");
  await scan();
  await click("dark theme");
  await start();
  await link("Continue with GitHub · preview");
  await heading("Connect GitHub");
  await shot("github");
  await click("Preview failure");
  await text("Preview failed");
  await click("Cancel connection");
  await text("No connection made");
  await stop("entry");
  await go("/auth/recovery");
  await click("Preview recovery instructions");
  await shot("recovery");
  await click("Preview expiry");
  await text("Recovery request expired");
  await click("Preview error");
  await text("Preview interrupted");
  await click("Retry recovery preview");
  await text("Instructions preview");
  await go("/auth/sign-up");
  await heading("Create a demo profile");
  await shot("registration");
  await scan();
  await widths();
  await fill("handle", "!");
  await click("Create demo & start setup");
  await text("Start with a lowercase letter");
  await fill("handle", "river-demo");
  await click("Create demo & start setup");
  await heading("What brings you here?");
  await logout();
  await p.locator("summary").click();
  await click("Restricted account");
  await heading("Restricted account");
  await shot("restricted");
  await click("Sign out");
  await heading("Welcome back.");
  await p.locator(".account-option").first().click();
  await heading("What brings you here?");
  await start();
  await shot("welcome");
  await next();
  await text("Choose at least one objective");
  await click("Earn through contributions");
  await click("Learn technologies");
  await next();
  await heading("Choose your roles");
  const roleStart = frames.length;
  for (const r of ["Hunter", "Funder", "Maintainer", "Learner", "Company"]) {
    await role(r);
    if (process.env.RECORD) await p.waitForTimeout(260);
  }
  await top();
  await shot("roles");
  await stop("selection", roleStart, true);
  await scan();
  await widths();
  await next();
  await heading("Connect GitHub");
  await click("Simulate connection");
  await text("Fictional connection only");
  await next();
  await heading("Build your profile");
  await p
    .getByLabel("Developer headline")
    .fill("Building open tools for reliable software");
  await p
    .getByLabel("Short biography")
    .fill("I enjoy testing distributed systems.");
  await click("Testing");
  await top();
  await shot("profile");
  await scan();
  await next();
  await heading("Choose your stack");
  await p.reload();
  await heading("Choose your stack");
  const skillStart = frames.length;
  await p.getByRole("searchbox").fill("type");
  await btn("TypeScript").focus();
  await p.keyboard.press("Space");
  await p.getByRole("searchbox").fill("");
  await click("Go");
  await click("React");
  await click("Remove Go");
  await top();
  await shot("skills");
  await stop("skill-selection", skillStart, true);
  await widths();
  await scan();
  await next();
  for (const name of ["Hunter", "Funder", "Maintainer", "Learner", "Company"]) {
    await heading(name + " preferences");
    if (name === "Company")
      await p.getByLabel("Fictional organization").fill("Orbit Studio");
    for (const select of await p.locator("section select").all())
      await select.selectOption({ index: 1 });
    await top();
    await shot(name.toLowerCase());
    await next();
  }
  await heading("Make it yours");
  await p.getByLabel("Marketplace layout").selectOption("list");
  await shot("preferences");
  await next();
  await heading("Review your setup");
  await top();
  await shot("review");
  await click("Finish setup");
  await heading("Welcome, Ada Vale.");
  await shot("completion");
  await stop("onboarding");
  await scan();
  await start();
  await link("Enter workspace →");
  await heading("Hunter workspace");
  await shot("workspace");
  await scan();
  await widths();
  await menu();
  await p.getByRole("menuitem", { name: "Sign out" }).waitFor();
  await shot("account");
  await p.keyboard.press("Escape");
  await p.locator("#roles").scrollIntoViewIfNeeded();
  await shot("switcher");
  await p.locator("#roles button").filter({ hasText: "Learner" }).click();
  await heading("Learner workspace");
  await top();
  await stop("workspace-entry");
  await p.reload();
  await heading("Learner workspace");
  await go("/auth/verify");
  await heading("Ada Vale");
  await text("Not verified");
  await go("/bounties/funded-2");
  await btn("Review participation").waitFor();
  assert.equal(await p.locator("aside select").count(), 0);
  await click("Review participation");
  await p.getByRole("checkbox").first().check();
  await click("Confirm simulated claim");
  await text("Already participating");
  await p.keyboard.press("Escape");
  await click("Save");
  await go("/marketplace?category=saved");
  await p.locator("article a[href='/bounties/funded-2']").waitFor();
  await go("/workspace");
  await heading("Learner workspace");
  await click("Simulate session expiry");
  await heading("Demo session expired");
  await shot("expired");
  await p.reload();
  await heading("Demo session expired");
  await signin();
  await p.locator(".account-option").first().click();
  await heading("Learner workspace");
  await logout();
  await go("/workspace");
  await heading("Demo session required");
  await go("/marketplace?category=saved");
  await p.locator(".market h2").filter({ hasText: "0 results" }).waitFor();
  assert.equal(
    await p.locator("article a[href='/bounties/funded-2']").count(),
    0,
  );
  assert.deepEqual(errors, []);
  console.log("F05 identity checks passed");
} finally {
  await browser.close();
}
