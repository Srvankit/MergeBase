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
  async function stop(name) {
    if (!process.env.RECORD) return;
    await p.waitForTimeout(600);
    await c.send("Page.stopScreencast");
    const dir = "coverage/f04-" + name + "/";
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      dir + "frames.txt",
      frames
        .map(({ data, time }, i) => {
          fs.writeFileSync(dir + i + ".jpg", Buffer.from(data, "base64"));
          return (
            "file '" +
            i +
            ".jpg'\nduration " +
            Math.min(1.4, (frames[i + 1]?.time ?? time + 1) - time)
          );
        })
        .join("\n"),
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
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
      path: "coverage/f04-" + name + ".png",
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
  const close = () => p.keyboard.press("Escape");
  await go("/marketplace");
  await p.locator("article a[href='/bounties/funded-1']").first().click();
  await text("Simulated reward");
  await top();
  await shot("funded");
  await scan();
  await widths();
  await size(390);
  await shot("mobile");
  await scan();
  await size(1440);
  await start();
  await click("Save");
  await p.locator("summary").filter({ hasText: "Eligibility" }).click();
  await shot("competition");
  await click("light theme");
  await top();
  await shot("light");
  await stop("details");
  await scan();
  await click("dark theme");
  await go("/marketplace?category=saved");
  await p.locator("article a[href='/bounties/funded-1']").waitFor();
  await go("/bounties/funded-1");
  await text("Saved");
  const review = () => click("Review participation");
  await start();
  await review();
  await shot("participation");
  await scan();
  await p.getByRole("checkbox").first().check();
  await click("Confirm simulated claim");
  await text("Already participating");
  await close();
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  await p.waitForFunction(
    () => document.activeElement?.textContent === "Review participation",
  );
  assert(
    await btn("Review participation").evaluate(
      (el) => document.activeElement === el,
    ),
  );
  await review();
  await click("Withdraw claim");
  await close();
  await p.locator("aside select").selectOption("At limit");
  await review();
  await text("Active claim limit");
  assert.equal(await btn("Confirm simulated claim").count(), 0);
  await close();
  await go("/bounties/funded-5");
  await review();
  await click("Join queue");
  await close();
  await text("Queue position");
  const offer = btn("Simulate vacancy & offer");
  await offer.evaluate((el) => el.scrollIntoView({ block: "center" }));
  assert(
    await offer.evaluate(
      (el) => el.getBoundingClientRect().bottom <= innerHeight,
    ),
  );
  await shot("queue");
  await click("Simulate vacancy & offer");
  await text("Offer expires 2026-12-15T12:00:00.000Z");
  await click("Advance to offer expiry");
  await text("Offer expired");
  await stop("claims");
  for (const [path, name] of [
    ["issues/discover-1", "issue"],
    ["requests/requested-1", "requested"],
    ["practice/practice-1", "practice"],
  ]) {
    await go("/" + path);
    await shot(name);
    await widths();
  }
  await go("/issues/funded-1");
  await text("Opportunity not found");
  await go("/bounties/funded-3?demo=expired");
  await text("Participation unavailable");
  await go("/bounties/create?step=8");
  await next();
  await text("Select an open issue");
  await top();
  await shot("repository");
  await widths();
  await scan();
  await start();
  await p.locator(".choices button").first().click();
  await next();
  await next();
  await text("Problem description is required");
  await text("Use 10–150 characters.");
  assert.equal(await p.locator("#title").getAttribute("maxlength"), "150");
  const values = {
    title: "Keep custom headers on retry",
    problem: "A second HTTP attempt loses custom request headers.",
    background: "Clients rely on trace identifiers across retries.",
    solution: "Copy the original headers into each retry.",
    tests: "Exercise timeout and retry paths.",
    constraints: "Keep the public API stable.",
    exclusions: "No new dependencies.",
    deliverables0: "A tested patch and example.",
    criteria0: "Trace IDs match on all attempts.",
  };
  for (const [key, v] of Object.entries(values)) await fill(key, v);
  await top();
  await shot("specification");
  await next();
  await p.reload();
  await text("Contribution expectations");
  for (const k of ["skills", "contribution", "docs"])
    await fill(k, "TypeScript patch with tests and usage notes.");
  await next();
  await top();
  await shot("competition-selection");
  await p.getByRole("button", { name: /Limited Competition/ }).click();
  await next();
  await fill("reward", "100");
  await text("$110.00");
  await top();
  await shot("reward");
  await scan();
  await widths();
  await next();
  await top();
  await shot("consent");
  await next();
  await top();
  await shot("review");
  await p.locator("#accept").check();
  await next();
  await top();
  await shot("funding");
  await click("Simulate funding");
  await text("Simulated bounty activated");
  await top();
  await shot("confirmation");
  await stop("wizard");
  await p.reload();
  await text("Simulated bounty activated");
  await scan();
  await p.getByText("View created bounty").click();
  await text(values.criteria0);
  await go("/marketplace?q=Keep+custom+headers");
  await p.locator("article a[href='/bounties/funded-1001']").waitFor();
  await go("/bounties/create?issue=discover-2");
  await click("Save & exit");
  await text("Resume draft");
  await shot("drafts");
  await click("Delete");
  await click("Confirm");
  await text("No drafts yet");
  await go("/requests/create?issue=discover-2");
  await fill("why", "Improve menu focus for keyboard users.");
  await fill("impact", "Reduce navigation errors.");
  await fill("reward", "200");
  await top();
  await shot("request");
  await scan();
  await widths();
  await click("Review request");
  await click("Submit simulated request");
  await text("Simulated request submitted");
  await go("/marketplace?category=requested&q=Reduce+navigation+errors");
  await p.locator("article a[href='/requests/requested-1002']").waitFor();
  for (const [n, state] of [
    "pending",
    "failed",
    "unknown",
    "denied",
  ].entries()) {
    const issue =
      state === "denied"
        ? "discover-4"
        : ["discover-6", "discover-13", "discover-18"][n];
    const draft = {
      id: "demo-" + n,
      issue,
      mode: "open-race",
      slots: 3,
      reward: "100",
      duration: 14,
      ...values,
      criteria: [values.criteria0],
      deliverables: [values.deliverables0],
      skills: "Testing",
      docs: "Notes",
      contribution: "Patch",
      difficulty: "Intermediate",
    };
    delete draft.criteria0;
    delete draft.deliverables0;
    await go("/issues/" + issue);
    const tech = await p
      .locator(".bodycol header .row")
      .last()
      .locator("span")
      .allTextContents();
    draft.tech = tech.slice(1);
    draft.language = draft.tech[0];
    await p.evaluate((draft) => {
      const key = "mergebase.workflows.v1";
      const data = JSON.parse(localStorage.getItem(key));
      data.drafts = [{ draft, step: 7, saved: new Date(0).toISOString() }];
      localStorage.setItem(key, JSON.stringify(data));
    }, draft);
    await go("/bounties/create?draft=" + draft.id);
    if (state === "denied") {
      await text("Provider scenario · Denied");
      await next();
      await text("Verified maintainer approval");
      continue;
    }
    await p.locator("#accept").check();
    await next();
    await p.locator("section select").selectOption(state);
    await click("Simulate funding");
    await text("Funding " + state + " · inactive");
    assert.equal(await p.getByText("View created bounty").count(), 0);
  }
  assert.deepEqual(errors, []);
  console.log("F04 workflows passed");
} finally {
  await browser.close();
}
