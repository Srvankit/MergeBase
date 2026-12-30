import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:https";
import { chromium } from "playwright-core";
import { localTLS } from "../server/tls.mjs";
import { boundary, hosts } from "../server/boundary.mjs";
import next from "next";
import { mkdtempSync } from "node:fs";

const dir = mkdtempSync(".cache/b17-focus-");
const app = next({ dev: false });
await app.prepare();
const server = createServer(
  localTLS(),
  boundary("participant", app.getRequestHandler()),
);
let browser;
try {
  server.listen(3000, "127.0.0.1");
  await once(server, "listening");
  browser = await chromium.launch({
    channel: "chrome",
    env: Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !k.startsWith("MB_")),
    ),
  });
  if (process.env.B17_TIMINGS) {
    for (let i = 0; i < 3; i++)
      for (const phase of process.env.B17_TIMINGS === "dom"
        ? ["dom"]
        : ["early", "paint"]) {
        const context = await browser.newContext({
          viewport: { width: 1280, height: 800 },
          reducedMotion: "reduce",
        });
        for (const cache of ["cold", "warm"]) {
          const tab = await context.newPage();
          await tab.addInitScript(() => {
            const trace = {
              shifts: [],
              tasks: [],
              keys: [],
              paints: [],
              frames: [],
            };
            globalThis.trace = trace;
            for (const type of [
              "layout-shift",
              "longtask",
              "event",
              "largest-contentful-paint",
              "long-animation-frame",
            ]) {
              if (!PerformanceObserver.supportedEntryTypes.includes(type))
                continue;
              new PerformanceObserver((list) => {
                for (const e of list.getEntries()) {
                  if (type === "event" && e.interactionId)
                    trace.keys.push([
                      e.name,
                      e.startTime,
                      e.processingStart - e.startTime,
                      e.processingEnd - e.processingStart,
                      Math.max(0, e.startTime + e.duration - e.processingEnd),
                      e.duration,
                    ]);
                  if (type === "layout-shift")
                    trace.shifts.push([
                      e.startTime,
                      Math.round(e.value * 10000),
                      e.hadRecentInput,
                    ]);
                  if (type === "longtask")
                    trace.tasks.push([e.startTime, e.duration]);
                  if (type === "largest-contentful-paint")
                    trace.paints.push(e.startTime);
                  if (type === "long-animation-frame")
                    trace.frames.push([
                      e.startTime,
                      e.duration,
                      e.scripts.reduce((n, v) => n + v.duration, 0),
                      e.scripts.map((v) => [
                        v.invokerType,
                        v.duration,
                        v.forcedStyleAndLayoutDuration,
                        v.sourceURL
                          .split("/")
                          .pop()
                          ?.split("?")[0]
                          .slice(0, 30),
                      ]),
                      e.renderStart,
                      e.styleAndLayoutStart,
                    ]);
                }
              }).observe({ type, buffered: true, durationThreshold: 16 });
            }
            window.addEventListener(
              "keydown",
              (e) => {
                if (e.key === "Tab") {
                  trace.tab = e.timeStamp;
                  trace.ready = document.readyState;
                  trace.fonts = document.fonts.status;
                  trace.hero = document.querySelectorAll(".hero").length;
                  trace.motionReady = document
                    .querySelector(".hero")
                    ?.hasAttribute("data-offscreen");
                  trace.themeReady = !!document.querySelector(
                    '[aria-label="Appearance"] [aria-pressed="true"]',
                  );
                }
              },
              { once: true, capture: true },
            );
          });
          await tab.goto("https://" + hosts.participant + "/", {
            waitUntil: phase === "dom" ? "commit" : "load",
          });
          if (phase === "dom") {
            await tab
              .getByRole("link", { name: "Skip to content", exact: true })
              .waitFor({ state: "attached" });
          } else {
            await tab.getByRole("heading", { level: 1 }).first().waitFor();
            await tab.evaluate(() =>
              document.fonts.ready.then(() => undefined),
            );
          }
          if (phase === "paint")
            await tab.waitForFunction(() => globalThis.trace.paints.length > 0);
          await tab.keyboard.press("Tab");
          await tab
            .getByRole("link", { name: "Skip to content", exact: true })
            .waitFor();
          assert.ok(
            await tab.evaluate(
              () => document.activeElement.innerText === "Skip to content",
            ),
          );
          await tab.waitForTimeout(2000);
          const sample = await tab.evaluate(() => {
            const r = performance.getEntriesByType("resource");
            return {
              ...globalThis.trace,
              nav: performance.getEntriesByType("navigation")[0].responseEnd,
              script: r.filter((x) => x.initiatorType === "script").length,
              api: r
                .filter((x) => x.name.includes("/api/"))
                .map((x) => x.startTime),
              animations: document.getAnimations().length,
            };
          });
          console.log(
            "B17 Tab",
            i,
            phase,
            cache,
            JSON.stringify(sample, (k, v) =>
              typeof v === "number" ? Math.round(v) : v,
            ),
          );
          await tab.close();
        }
        await context.close();
      }
  }
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  await page.addInitScript(() => {
    const m = { lcp: 0, shift: 0, interaction: 0 };
    globalThis.sample = m;
    for (const type of ["largest-contentful-paint", "layout-shift", "event"]) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (type === "largest-contentful-paint") m.lcp = entry.startTime;
          if (type === "layout-shift" && !entry.hadRecentInput)
            m.shift += entry.value;
          if (type === "event" && entry.interactionId)
            m.interaction = Math.max(m.interaction, entry.duration);
        }
      }).observe({ type, buffered: true, durationThreshold: 16 });
    }
  });
  await page.goto("https://" + hosts.participant + "/");
  await page.getByRole("heading", { level: 1 }).first().waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForFunction(() => globalThis.sample.lcp > 0);
  const header = page.getByRole("banner").first();
  const originalTop = await header.evaluate(
    (el) => el.getBoundingClientRect().top,
  );
  const names = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus").first();
    await focused.waitFor();
    const name = (await focused.ariaSnapshot()).split("\n")[0];
    assert.ok(name.length > 4);
    names.push(name.slice(0, 55));
    if (i === 0) {
      assert.match(name, /Skip to content/);
      assert.equal(
        await header.evaluate((el) => el.getBoundingClientRect().top),
        originalTop,
      );
      assert.ok(
        await focused.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return (
            rect.left >= 5 &&
            rect.top >= 5 &&
            rect.right <= innerWidth - 5 &&
            document.elementFromPoint(rect.left + 8, rect.top + 8) === el
          );
        }),
      );
    }
    if (i === 0 || i === 4)
      await page.screenshot({ path: dir + "/tab-" + i + ".png" });
  }
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    (await page.locator(":focus").first().ariaSnapshot())
      .split("\n")[0]
      .slice(0, 55),
    names[4],
  );
  const result = await page.evaluate(() => ({
    ...globalThis.sample,
    bytes: performance
      .getEntriesByType("resource")
      .filter((r) => r.initiatorType === "script")
      .reduce((n, r) => n + r.transferSize, 0),
  }));
  console.log("B17 keyboard", dir, names, JSON.stringify(result));
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
  await app.close();
}
