import { chromium } from "playwright-core";
import axe from "axe-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:3000",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 360));
  });
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const category = (name) =>
    page.locator(".categories button").filter({ hasText: name });
  const cards = page.locator(".results article");
  const first = cards.first();
  const dialog = page.getByRole("dialog");
  const search = page.getByRole("searchbox");
  const key = (k) => page.keyboard.press(k);
  const top = () => page.evaluate(() => scrollTo(0, 0));
  const shot = async (name) => {
    console.log(name);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "coverage/market-" + name + ".png",
      caret: "initial",
      style: "nextjs-portal{display:none!important}",
    });
  };
  const param = (k, v) =>
    page.waitForFunction(
      ([k, v]) => new URLSearchParams(location.search).get(k) === v,
      [k, v],
    );
  const count = async (n) => {
    await page
      .locator(".market h2")
      .filter({ hasText: new RegExp("^" + n + " results?") })
      .waitFor();
  };
  async function scan(name) {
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
    console.log(name, issues);
    if (issues.length) errors.push(issues);
  }
  await page.goto("/");
  await page.locator("header").getByRole("link", { name: "Bounties" }).click();
  await param("category", "funded");
  await count(40);
  assert.equal(await cards.count(), 6);
  assert.equal(
    await first.evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await shot("funded");
  await scan("funded");
  const title = first.locator("h3 button");
  const name = await title.innerText();
  await title.focus();
  await key("Enter");
  await dialog.waitFor();
  await shot("summary");
  await scan("summary");
  await key("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.waitForSelector("article h3 button:focus");
  await first.locator(".bookmark").click();
  await page.waitForSelector(".bookmark[aria-pressed=true]");
  await page.reload();
  await page.waitForSelector(".bookmark[aria-pressed=true]");
  await category("Saved").click();
  await count(1);
  await shot("saved");
  assert.equal(await title.innerText(), name);
  await category("Recent").click();
  await btn("Clear history").waitFor();
  await page.reload();
  await count(1);
  await btn("Clear history").click();
  await count(0);
  await category("Saved").click();
  await first.locator(".bookmark").click();
  await count(0);
  await btn("Browse funded").click();
  await count(40);
  await search.fill("orbit-labs");
  await count(4);
  await param("q", "orbit-labs");
  await search.fill("missing-bundle");
  await count(0);
  await shot("empty");
  await btn("Clear search").click();
  await count(40);
  const check = (name) => page.getByRole("checkbox", { name, exact: true });
  await check("TypeScript").check();
  await count(8);
  await check("Beginner").check();
  await count(2);
  await page.getByLabel("Minimum", { exact: true }).fill("200");
  await btn("Apply range").click();
  await param("min", "200");
  await page
    .locator("aside summary")
    .filter({ hasText: "Competition" })
    .click();
  await page.evaluate(() => scrollTo(0, 300));
  await shot("filters");
  await category("Discover").click();
  await param("category", "discover");
  assert(!page.url().includes("min="));
  assert.equal(await page.getByLabel("Minimum", { exact: true }).count(), 0);
  await btn("Clear all").click();
  await count(40);
  for (const [categoryName, total] of [
    ["Discover", 40],
    ["Requested", 20],
    ["Practice", 20],
    ["Funded", 40],
  ]) {
    await category(categoryName).click();
    await param("category", categoryName.toLowerCase());
    await count(total);
    await page
      .locator('article[data-kind="' + categoryName.toLowerCase() + '"]')
      .first()
      .waitFor();
    await top();
    if (categoryName !== "Funded") {
      await shot(categoryName.toLowerCase());
      assert.equal(await cards.locator(".text-xl.text-primary").count(), 0);
    }
  }
  await page.getByLabel("Sort opportunities").selectOption("high");
  await first.getByText("$1,825.00", { exact: false }).waitFor();
  await btn("Next page").click();
  await param("page", "2");
  await page.goBack();
  await param("page", null);
  await page.goForward();
  await param("page", "2");
  const names = await cards.locator("h3").allTextContents();
  await btn("List view").click();
  await page.locator(".list-mode").waitFor();
  assert.deepEqual(await cards.locator("h3").allTextContents(), names);
  await top();
  await shot("list");
  await page.goto("/marketplace?category=bad&page=999&sort=oops");
  await page.locator(".list-mode").waitFor();
  await param("page", "7");
  await param("category", "funded");
  await btn("Grid view").click();
  await page.goto("/marketplace?demo=error");
  await btn("Retry").click();
  await count(40);
  await page.goto("/marketplace?demo=loading");
  await page.getByText("Loading opportunities…").waitFor();
  await btn("Finish loading preview").click();
  await count(40);
  for (const theme of ["light", "dark"]) {
    await btn(theme + " theme")
      .last()
      .click();
    await page.locator("html[data-theme=" + theme + "]").waitFor();
    await top();
    if (theme === "light") {
      await shot("light");
      await scan("light");
    }
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) errors.push([theme, width, overflow]);
      if (width === 390 && theme === "dark") {
        await shot("mobile");
        await scan("mobile");
        await btn("Filters").click();
        await dialog.waitFor();
        await shot("drawer");
        await scan("drawer");
        await dialog.getByRole("checkbox", { name: "Go", exact: true }).check();
        await btn("Show 8 results").click();
        await count(8);
        await page.reload();
        await count(8);
        await btn("Clear all").click();
        await count(40);
      }
    }
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await btn("List view").click();
  await page.locator(".list-mode").waitFor();
  await page.waitForTimeout(350);
  assert.deepEqual(errors, []);
  console.log("Marketplace checks passed");
} finally {
  await browser.close();
}
