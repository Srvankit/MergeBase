import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import axe from "axe-core";
import { brand } from "../src/config/brand.ts";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:3000",
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 320));
  });
  const resize = (width) =>
    page.setViewportSize({ width, height: width < 640 ? 844 : 960 });
  const role = (type, name) => page.getByRole(type, { name, exact: true });
  const key = (k) => page.keyboard.press(k);
  const shot = async (name, fullPage = false) =>
    page.screenshot({
      path: "coverage/" + name + ".png",
      caret: "initial",
      fullPage,
      style: "nextjs-portal{display:none!important}",
    });
  const top = () => page.evaluate(() => scrollTo(0, 0));
  async function scan(label) {
    if (!(await page.evaluate(() => Boolean(window.axe))))
      await page.addScriptTag({ content: axe.source });
    const issues = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [
        v.id,
        v.nodes[0]?.target,
        v.nodes[0]?.failureSummary,
      ]),
    );
    console.log(label, issues);
    if (issues.length) errors.push(issues);
  }
  await resize(1440);
  await page.goto("/");
  await role("heading", brand.headline).waitFor();
  await page.locator("header button[aria-pressed=true]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page
      .locator(".signal")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "route",
  );
  // Restart the real entrance sequence so a slow test host cannot miss it.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page
    .locator(".hero .signal")
    .first()
    .evaluate((el) => getComputedStyle(el).animationName);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator("#workflow").evaluate((el) => el.scrollIntoView());
  await page.waitForFunction(() =>
    document.querySelector(".hero[data-offscreen]"),
  );
  const paused = await page
    .locator(".hero .pulse")
    .first()
    .evaluate(async (el) => {
      const animation = el.getAnimations()[0];
      await animation.ready;
      const time = animation.currentTime;
      await new Promise((resolve) => setTimeout(resolve, 150));
      return animation.playState === "paused" && animation.currentTime === time;
    });
  assert(paused, "Decorative hero motion should stop outside the viewport");
  await top();
  await page.waitForFunction(
    () => !document.querySelector(".hero[data-offscreen]"),
  );
  await page.waitForFunction(
    () =>
      !document
        .querySelector(".hero")
        .getAnimations({ subtree: true })
        .some(
          (a) => a.timeline === document.timeline && a.playState !== "finished",
        ),
  );
  await shot("hero");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page
      .locator(".signal")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await shot("landing-desktop", true);
  await scan("dark");
  await role("link", "Explore Opportunities").first().click();
  await page.waitForURL("**/marketplace");
  await page.locator(".market h1").waitFor();
  await page.goBack();
  await role("link", "Quick preview").click();
  await page.waitForURL("**/#discover");
  await page.getByLabel("Technology filter").selectOption("Python");
  await page.getByText(/Requested · No paid claim/).waitFor();
  await role("button", "Practice").click();
  await page.getByText(/Practice · No paid claim/).waitFor();
  await role("button", "Discover").click();
  await page.getByText(/Discover · No paid claim/).waitFor();
  await role("button", "Funded").click();
  await role("tab", "Opportunities").focus();
  await key("ArrowRight");
  await page.getByText("Acceptance criteria", { exact: true }).waitFor();
  await key("ArrowRight");
  await page
    .getByText("Documented retry limits", { exact: true })
    .first()
    .waitFor();
  await role("tab", "Opportunities").click();
  for (const id of ["discover", "features", "journey"]) {
    await page
      .locator("#" + id)
      .evaluate((el) =>
        scrollTo(0, el.getBoundingClientRect().top + scrollY - 76),
      );
    await shot(id);
  }
  await role("button", "Exclusive Assignment").click();
  await page.getByText(/1 active/).waitFor();
  await role("button", "Limited Competition").click();
  await page.getByText(/2 active/).waitFor();
  await role("tab", "02").click();
  await page.getByText("Testing retries").waitFor();
  const question = page.locator("#faq summary").first();
  await question.focus();
  await key("Enter");
  assert(
    await page
      .locator("#faq details")
      .first()
      .evaluate((el) => el.open),
  );
  await key("Space");
  await role("link", "See How It Works").last().click();
  await page.waitForURL("**/#workflow");
  await page.locator("header").getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/auth/sign-in**");
  await page.getByRole("heading", { name: "Welcome back." }).waitFor();
  await page.goBack();
  await page.waitForURL("**/#workflow");
  await page
    .locator("header")
    .getByRole("button", { name: "Sign in" })
    .waitFor();
  await top();
  await role("button", "light theme").first().click();
  await page.locator("html[data-theme=light]").waitFor();
  await shot("landing-light", true);
  await scan("light");
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await role("button", "dark theme").last().click();
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await resize(width);
      await top();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) errors.push({ theme, width, overflow });
      if (width === 390 && theme === "dark") {
        await shot("mobile-hero");
        await shot("landing-mobile", true);
        await scan("mobile");
        await role("button", "Open navigation").click();
        const drawer = page.getByRole("dialog");
        await drawer.getByRole("link", { name: "For Companies" }).click();
        await drawer.waitFor({ state: "hidden" });
        await page.waitForURL("**/business");
        await page.locator("main h1").waitFor();
        await page.goto("/#companies");
        await page.waitForURL("**/#companies");
        await page.waitForTimeout(200);
        assert(
          Math.abs(
            await page
              .locator("#companies")
              .evaluate((el) => el.getBoundingClientRect().top),
          ) < 150,
          "mobile anchor",
        );
      }
    }
  }
  const broken = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .filter((a) => !document.getElementById(a.hash.slice(1)))
      .map((a) => a.hash),
  );
  assert.deepEqual(broken, []);
  assert.deepEqual(errors, []);
  console.log("Landing page checks passed");
} finally {
  await browser.close();
}
