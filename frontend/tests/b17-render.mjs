// Run from frontend with the built application and the standard local TLS pair.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:https";
import { freemem, cpus } from "node:os";
import {
  mkdirSync,
  mkdtempSync,
  statfsSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { chromium } from "playwright-core";
import next from "next";
import { localTLS } from "../server/tls.mjs";
import { boundary, hosts } from "../server/boundary.mjs";
const mode = process.argv[2] ?? "baseline";
const parts = {
  bundle: ".network > path{visibility:hidden!important}",
  gradients: ".network [stroke*=spine]{stroke:currentColor!important}",
  rings: ".network circle{visibility:hidden!important}",
  signals: ".network .signal{visibility:hidden!important}",
};
const css = {
  network: ".hero svg.network{visibility:hidden!important}",
  mask: ".hero svg.network{mask-image:none!important}",
  wash: ".hero{background:var(--background)!important}",
  pattern: "#junctions circle{opacity:0!important}",
};
const plans = {
  baseline: ["early", "ready", "business"],
  profile: ["trace"],
  experiments: Object.keys(css),
  parts: Object.keys(parts),
  candidate: ["tint", "chip", "unchanged"],
  motion: ["motion"],
};
assert.ok(Object.hasOwn(plans, mode));
mkdirSync(".cache", { recursive: true });
const dir = mkdtempSync(".cache/b17-render-");
const build = readFileSync(".next/BUILD_ID", "utf8").trim();
const app = next({ dev: false });
await app.prepare();
const server = createServer(
  localTLS(),
  boundary("participant", app.getRequestHandler()),
);
const origin = "https://" + hosts.participant;
function cpu() {
  const times = cpus().map((x) => x.times);
  return [
    times.reduce((n, v) => n + v.idle, 0),
    times.reduce((n, v) => n + Object.values(v).reduce((a, b) => a + b), 0),
  ];
}
const round = Math.round;
function observe(rule) {
  const m = (globalThis.measurement = {
    events: [],
    tasks: [],
    paint: [],
    shifts: [],
    frames: [],
  });
  if (rule) {
    const style = document.createElement("style");
    style.textContent = rule;
    const o = new MutationObserver(() => {
      if (document.head) {
        o.disconnect();
        document.head.append(style);
      }
    });
    o.observe(document, { childList: true, subtree: true });
  }
  for (const type of [
    "event",
    "longtask",
    "long-animation-frame",
    "largest-contentful-paint",
    "layout-shift",
  ]) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (type === "event" && e.interactionId)
          m.events.push([
            e.name,
            e.startTime,
            e.processingStart - e.startTime,
            e.processingEnd - e.processingStart,
            Math.max(0, e.startTime + e.duration - e.processingEnd),
            e.duration,
            e.interactionId,
          ]);
        if (type === "longtask") m.tasks.push([e.startTime, e.duration]);
        if (type === "long-animation-frame")
          m.frames.push([
            e.startTime,
            e.duration,
            e.scripts.reduce((a, x) => a + x.duration, 0),
            e.styleAndLayoutStart,
          ]);
        if (type === "largest-contentful-paint") m.paint.push(e.startTime);
        if (type === "layout-shift")
          m.shifts.push([
            e.startTime,
            Math.round(10000 * e.value),
            e.hadRecentInput,
          ]);
      }
    }).observe({ type, buffered: true, durationThreshold: 16 });
  }
  addEventListener(
    "keydown",
    (e) => {
      m.tab = e.timeStamp;
      m.target = e.target.tagName;
      m.state = document.readyState;
      m.hydrated = !!document.querySelector(
        '[aria-label="Appearance"] [aria-pressed="true"]',
      );
      m.fonts = document.fonts.status;
    },
    { capture: true, once: true },
  );
}
async function run(group, index) {
  const disk = statfsSync(".");
  assert.ok(disk.bavail * disk.bsize > 6 * 2 ** 30);
  const start = Date.now();
  const browser = await chromium.launch({
    channel: "chrome",
    env: Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !k.startsWith("MB_")),
    ),
  });
  const boot = Date.now() - start;
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      reducedMotion: group === "motion" ? "no-preference" : "reduce",
    });
    for (const cache of mode === "baseline" ? ["cold", "warm"] : ["cold"]) {
      const tab = await context.newPage();
      tab.setDefaultTimeout(10000);
      const events = [];
      const trace = group === "trace" ? await context.newCDPSession(tab) : null;
      if (trace) {
        trace.on("Tracing.dataCollected", ({ value }) => {
          for (const e of value)
            if (e.name === "v11-key" || (e.ph === "X" && e.dur > 0))
              events.push([e.name, e.ts, e.dur]);
        });
        await trace.send("Tracing.start", {
          categories:
            "devtools.timeline,v8,blink.user_timing,cc,gpu,loading,blink",
          transferMode: "ReportEvents",
        });
      }
      await tab.addInitScript(
        observe,
        css[group] ??
          parts[group] ??
          {
            tint: ".hero .network .signal:not([d='M0 260H600']){stroke:color-mix(in srgb,var(--shine) 40%,var(--primary))}",
            chip: ".hero .network .chip [stroke*=spine]{stroke:color-mix(in srgb,var(--shine) 50%,var(--primary))}",
          }[group] ??
          "",
      );
      if (trace)
        await tab.addInitScript(() =>
          addEventListener("keydown", () => performance.mark("v11-key"), {
            once: true,
            capture: true,
          }),
        );
      const before = cpu(),
        ram = round(freemem() / 2 ** 20);
      const response = await tab.goto(
        origin + (group === "business" ? "/business" : "/"),
      );
      assert.equal(response.status(), 200);
      await tab.getByRole("heading", { level: 1 }).first().waitFor();
      await tab.evaluate(() => document.fonts.ready.then(() => undefined));
      if (group === "ready")
        await tab.waitForFunction(
          () =>
            globalThis.measurement.paint.length &&
            document.querySelector(
              '[aria-label="Appearance"] [aria-pressed="true"]',
            ),
        );
      await tab.keyboard.press("Tab");
      const link = tab.getByRole("link", {
        name: "Skip to content",
        exact: true,
      });
      assert.ok(await link.evaluate((e) => e === document.activeElement));
      await tab.waitForTimeout(2000);
      const after = cpu();
      const m = await tab.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0],
          res = performance.getEntriesByType("resource");
        return {
          ...globalThis.measurement,
          ttfb: nav.responseStart,
          load: nav.loadEventEnd,
          api: res.filter((x) => x.name.includes("/api/")).length,
          js: res
            .filter((x) => x.initiatorType === "script")
            .reduce((n, x) => n + x.transferSize, 0),
          animations: document.getAnimations().length,
          heroes: document.querySelectorAll(".hero").length,
          heap: performance.memory?.usedJSHeapSize,
        };
      });
      const work = {};
      if (trace) {
        const done = once(trace, "Tracing.tracingComplete");
        await trace.send("Tracing.end");
        await done;
        const mark = events.find((x) => x[0] === "v11-key");
        const key = m.events.find((x) => x[0] === "keydown");
        if (mark && key) {
          const begin = mark[1] - key[2] * 1000,
            end = begin + key[5] * 1000;
          for (const [name, ts, dur] of events) {
            if (
              !/^(Layout|UpdateLayoutTree|Paint|RasterTask|CompositeLayers|Layerize|Commit|EvaluateScript|EventDispatch|PrePaint|DrawFrame|Decode Image|RendererRasterWorker|GpuChannel::ExecuteDeferredRequest|UpdateAccessibility.*|.*Invalidation.*|.*Font.*|.*SVG.*)$/.test(
                name,
              )
            )
              continue;
            const overlap =
              Math.max(0, Math.min(end, ts + dur) - Math.max(begin, ts)) / 1000;
            const row = (work[name] ??= [0, 0, 0]);
            row[0]++;
            row[1] = Math.max(row[1], dur / 1000);
            row[2] = Math.max(row[2], overlap);
          }
        }
      }
      const data = {
        group,
        index,
        cache,
        build,
        boot,
        ram,
        cpu: 100 * (1 - (after[0] - before[0]) / (after[1] - before[1])),
        ...m,
        work,
      };
      const id = group + "-" + index + "-" + cache;
      writeFileSync(dir + "/" + id + ".json", JSON.stringify(data));
      console.log("V11", id, JSON.stringify(data.events), data.tab);
      if (index === 0 && cache === "cold")
        await tab.screenshot({ path: dir + "/" + id + ".png" });
      if (index === 0 && cache === "cold" && group === "early") {
        const session = await browser.newBrowserCDPSession();
        const { gpu } = await session.send("SystemInfo.getInfo");
        console.log(
          "Renderer",
          gpu.devices[0].deviceString,
          gpu.devices[0].driverVendor,
          gpu.featureStatus.rasterization,
          gpu.featureStatus.gpu_compositing,
        );
      }
      await tab.close();
    }
  } finally {
    await browser.close();
  }
}
console.log("V11 output", dir, build);
try {
  server.listen(3000, "127.0.0.1");
  await once(server, "listening");
  for (let i = 0; i < (mode === "baseline" ? 3 : 2); i++)
    for (const group of plans[mode]) await run(group, i);
} finally {
  server.closeAllConnections();
  server.close();
  await app.close();
}
