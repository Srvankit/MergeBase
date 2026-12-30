import { freemem } from "node:os";
import assert from "node:assert/strict";
export async function practice(launch, origin) {
  for (let i = 0; i < 3; i++) {
    const boot = performance.now();
    const browser = await launch();
    const launchMs = performance.now() - boot;
    let times, start;
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(20000);

      page.on("request", (r) => {
        if (r.url().includes("/api/v1/opportunities"))
          times.dispatch = performance.now() - start;
        if (r.url().endsWith("/session"))
          times.hydrationProbe = performance.now() - start;
      });
      page.on("response", (r) => {
        const path = new URL(r.url()).pathname;
        if (path.endsWith("/session"))
          times.session = performance.now() - start;
        if (path.endsWith("/opportunities"))
          times.data = performance.now() - start;
      });
      for (const kind of ["cold", "warm"]) {
        if (kind === "warm") await page.evaluate(() => localStorage.clear());
        times = { launchMs: kind === "cold" ? launchMs : null };
        start = performance.now();
        await page.goto(origin + "/marketplace?category=practice");
        const save = page
          .getByRole("button", { name: "Save", exact: true })
          .first();
        await save.click({ trial: true });
        times.ready = performance.now() - start;
        times.click = performance.now() - start;
        await save.click();
        const removed = page.getByRole("button", {
          name: "Remove from saved",
          exact: true,
        });
        await removed.waitFor();
        times.saved = performance.now() - start;
        const nav = await page.evaluate(() => {
          const n = performance.getEntriesByType("navigation")[0];
          return {
            tls:
              n.secureConnectionStart > 0
                ? n.connectEnd - n.secureConnectionStart
                : null,
            firstByte: n.responseStart,
            stored: !!localStorage.getItem("mergebase.guest.references.v2"),
          };
        });
        assert.ok(nav.stored);
        const metrics = { ...times, ...nav };
        await page.goto(origin + "/marketplace?category=saved");
        await removed.waitFor();
        metrics.persisted = performance.now() - start;
        await page.reload();
        await removed.waitFor();
        console.error(
          "B17 practice",
          i + 1,
          kind,
          JSON.stringify({
            ...metrics,
            reload: performance.now() - start,
            freeMiB: Math.round(freemem() / 1048576),
          }),
        );
      }
    } catch (error) {
      console.error(
        "B17 practice stopped",
        i + 1,
        JSON.stringify(times),
        error.name,
      );
      throw error;
    } finally {
      await browser.close();
    }
  }
}
export function observe(context, stage) {
  const samples = new Map();
  const start = Date.now();
  context.on("requestfinished", (r) => {
    const url = new URL(r.url());
    if (!url.pathname.startsWith("/api/v1/")) return;
    const category = url.pathname.split("/")[3];
    const key = (r.method() === "GET" ? "read" : "command") + ":" + category;
    const duration = r.timing().responseEnd;
    if (duration >= 0) {
      const rows = samples.get(key) ?? [];
      rows.push(duration);
      samples.set(key, rows);
    }
  });
  let count = 0,
    errors = 0;
  context.on("response", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/v1/")) {
      count++;
      if (r.status() >= 500) {
        errors++;
        console.error(
          "B17 HTTP failure",
          r.status(),
          r.request().method(),
          new URL(r.url()).pathname.split("/")[3],
          Date.now() - start,
          stage() === "durable rediscovery" ? "rediscovery" : "active",
        );
      }
    }
  });
  return () => {
    const summary = {};
    for (const [key, values] of samples) {
      values.sort((a, b) => a - b);
      summary[key] = [
        values.length,
        Math.round(values[Math.ceil(0.95 * values.length) - 1]),
      ];
    }
    console.error(
      "B17 sample",
      Date.now() - start,
      count,
      errors,
      JSON.stringify(summary),
    );
  };
}
export async function foreground(page, revoke) {
  const start = Date.now(),
    requests = [];
  const onRequest = (r) => {
    if (/\/(session|organizations)$/.test(new URL(r.url()).pathname))
      requests.push(r);
  };
  page.on("request", onRequest);
  const probe = await page.context().newCDPSession(page);
  await probe.send("Performance.enable");
  const cpu = async () =>
    (await probe.send("Performance.getMetrics")).metrics.find(
      (m) => m.name === "TaskDuration",
    ).value;
  const initial = await cpu();
  await revoke();
  const loss = Date.now();
  await page.getByText("No active memberships.").waitFor({ timeout: 75000 });
  const elapsed = Date.now() - loss;
  page.off("request", onRequest);
  const sizes = await Promise.all(
    requests.map((r) => r.sizes().catch(() => null)),
  );
  const bytes = sizes.reduce(
    (sum, r) =>
      sum +
      (r
        ? r.requestHeadersSize + r.responseHeadersSize + r.responseBodySize
        : 0),
    0,
  );
  console.error(
    "B17 foreground",
    JSON.stringify({
      elapsed,
      requests: requests.length,
      bytes,
      complete: sizes.every(Boolean),
      taskMs: Math.round(1000 * ((await cpu()) - initial)),
      duration: Date.now() - start,
    }),
  );
  await probe.detach();
  assert.ok(requests.length > 0);
}
