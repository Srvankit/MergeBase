import { chromium } from "playwright-core";
import axe from "axe-core";

import fs from "node:fs";
export async function workspaceBrowser(port, prefix) {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu"],
  });
  const p = await browser.newPage({
    baseURL: "http://127.0.0.1:" + (port || "3000"),
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    colorScheme: "dark",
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
    const dir = "coverage/" + prefix + "-" + name + "/";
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

  const go = async (url) => {
    await p.goto(url);
    await p.locator("main h1").first().waitFor();
  };

  const shot = async (name) => {
    console.log(name);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(320);
    await p.screenshot({
      path: "coverage/" + prefix + "-" + name + ".png",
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

  return {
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
    btn,
  };
}
