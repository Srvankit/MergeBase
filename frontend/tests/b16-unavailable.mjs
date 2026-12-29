import next from "next";
import { createServer } from "node:https";
import { once } from "node:events";
import { chromium, firefox, webkit } from "playwright-core";
import { localTLS } from "../server/tls.mjs";
import { boundary, hosts } from "../server/boundary.mjs";
const app = next({ dev: false });
await app.prepare();
const server = createServer(
  localTLS(),
  boundary("participant", app.getRequestHandler()),
);
try {
  server.listen(3000, "127.0.0.1");
  await once(server, "listening");
  for (const [name, engine, channel] of [
    ["Chrome", chromium, "chrome"],
    ["Edge", chromium, "msedge"],
    ["Firefox", firefox],
    ["WebKit", webkit],
  ]) {
    if (process.env.MB_ENGINE && name !== process.env.MB_ENGINE) continue;
    let browser;
    try {
      browser = await engine.launch({
        headless: true,
        channel,
        executablePath: channel
          ? undefined
          : process.env["MB_BROWSER_" + name.toUpperCase()],
        env: Object.fromEntries(
          Object.entries(process.env).filter(([k]) => !k.startsWith("MB_")),
        ),
      });
      const page = await browser.newPage({
        reducedMotion: "reduce",
        viewport: { width: 375, height: 800 },
      });
      page.setDefaultTimeout(6000);
      if (channel) {
        await page.route("**/api/v1/session", async (route) => {
          await page
            .locator('[role="status"]')
            .filter({ hasText: "Loading opportunities" })
            .first()
            .waitFor();
          if (await page.getByText("No opportunities on this page.").count())
            throw Error("Premature empty state");
          await route.continue();
        });
      }
      const unavailable = page.waitForResponse(
        (r) => r.url().endsWith("/session") && r.status() === 502,
      );
      await page.addInitScript(() => {
        const timer = setInterval(() => {
          const refresh = [...document.querySelectorAll("button")].find(
            (b) =>
              b.innerText.trim() === "Refresh" && b.getClientRects().length,
          );
          if (
            !refresh ||
            !refresh
              .closest('[role="status"]')
              ?.innerText.includes("Session unavailable or changed") ||
            document.body.innerText.includes("Loading opportunities") ||
            document.body.innerText.includes("No opportunities on this page.")
          )
            return;
          clearInterval(timer);
          refresh.focus();
          if (
            document.activeElement === refresh &&
            !document.querySelector("[data-saved]") &&
            matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            console.info("B16 visible unavailable state and keyboard focus");
        }, 100);
      });
      await Promise.all([
        unavailable,
        page.waitForEvent(
          "console",
          (m) =>
            m.text() === "B16 visible unavailable state and keyboard focus",
        ),
        page.goto("https://" + hosts.participant + "/marketplace"),
      ]);
      console.log(name, "unavailable state passed");
    } catch (e) {
      console.error(name, e.message.split("\n")[0].slice(0, 140));
      process.exitCode = 1;
    } finally {
      await browser?.close();
    }
  }
} finally {
  server.closeAllConnections();
  server.close();
  await app.close();
}
