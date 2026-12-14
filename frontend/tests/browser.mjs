import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import axe from "axe-core";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:3000",
    reducedMotion: "reduce",
    colorScheme: "light",
  });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(-1800));
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const key = (k) => page.keyboard.press(k);
  const shot = async (name) =>
    page.screenshot({
      caret: "initial",
      path: "coverage/" + name + ".png",
      style: "nextjs-portal{display:none!important}",
    });
  const resize = (width) => page.setViewportSize({ width, height: 960 });
  async function check(label) {
    await page.addScriptTag({ content: axe.source });
    const failures = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [
        v.id,
        v.nodes.map((n) => n.target).slice(0, 5),
        v.nodes[0]?.failureSummary,
      ]),
    );
    if (failures.length) errors.push([label, failures]);
    console.log(label, JSON.stringify(failures));
  }
  const library = "/design-system",
    app = library + "/application";
  for (const path of [library, app, "/"]) {
    await resize(1440);
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.locator("html[data-theme=dark]").waitFor();
    await page.locator("h1").waitFor();
    await page.waitForSelector("button[aria-pressed=true]");
    await check(path);
    if (path === library) {
      await shot("dark");
      await button("light theme").click();
      await page.reload();
      await page.locator("html[data-theme=light]").waitFor();
      await page.waitForSelector("button[aria-pressed=true]");
      await shot("light");
      await check("light");
      await button("system theme").click();
      await page.emulateMedia({ colorScheme: "dark" });
      await page.locator("html[data-theme=dark]").waitFor();
      await button("dark theme").click();
      await page
        .locator("#domain")
        .evaluate((el) =>
          window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 88),
        );
      await shot("domain");
      await button("Open dialog").click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor();
      for (let i = 0; i < 4; i++) {
        await key("Tab");
        assert(
          await dialog.evaluate((el) => el.contains(document.activeElement)),
        );
      }
      await key("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.waitForSelector("button:focus");
      assert(
        await button("Open dialog").evaluate(
          (el) => el === document.activeElement,
        ),
      );
      await button("Dropdown").focus();
      await key("Enter");
      await page.getByRole("menu").waitFor();
      await key("ArrowDown");
      await key("Escape");
      await page.getByRole("menu").waitFor({ state: "hidden" });
      await button("Show toast").click();
      await button("Dismiss notification").click();
      await button("Show password").click();
      await button("Hide password").click();
      await page.getByRole("tab", { name: "Loading" }).click();
      await page.getByRole("progressbar").waitFor();
      await page.getByRole("tab", { name: "States" }).click();
      await button("Retry").click();
      await page.getByText("Sample restored").waitFor();
      const email = page.getByLabel("Contact email");
      assert.equal(await email.getAttribute("aria-invalid"), "true");
      await email.fill("test@example.test");
      assert.equal(await email.getAttribute("aria-invalid"), "false");
    }
    if (path === app) {
      await shot("desktop");
      await button("Next page").click();
      await page.getByText("TX-206").waitFor();
      await button("Previous page").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await button("Toggle sidebar").click();
      assert.equal(
        await button("Toggle sidebar").getAttribute("aria-expanded"),
        "false",
      );
      await button("Toggle sidebar").click();
      await button("Commands").click();
      await page.getByRole("dialog").waitFor();
      await key("Escape");
    }
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await resize(width);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) errors.push([path, width, overflow]);
      if (width === 390 && path === app) await shot("mobile");
      if (width === 320) {
        if (path === library) await button("Open dialog").click();
        else await button("Open navigation").click();
        const box = await page.getByRole("dialog").boundingBox();
        assert(box && box.x >= 0 && box.x + box.width <= width);
        await key("Escape");
        await page.getByRole("dialog").waitFor({ state: "hidden" });
      }
    }
  }
  console.log(JSON.stringify(errors));
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
