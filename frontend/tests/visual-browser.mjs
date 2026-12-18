import assert from "node:assert/strict";
import { workspaceBrowser } from "./workspace-browser.mjs";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { sponsor } from "./funder-fixture.mjs";
const {
  browser,
  p,
  go,
  click,
  btn,
  scan,
  errors,
  start,
  stop,
  shot,
  widths,
  size,
} = await workspaceBrowser(process.env.VISUAL_PORT, "f15");
const pause = () => p.waitForTimeout(450);
try {
  await go("/");
  await start();
  if (process.env.RECORD) {
    await p.reload();
    await p.waitForTimeout(3150);
  }
  await stop("network");
  await widths();
  await start();
  for (const name of ["#discover", "#features", "#workflow"]) {
    await p
      .locator(name)
      .evaluate((el) => el.scrollIntoView({ behavior: "smooth" }));
    await p.waitForTimeout(940);
  }
  await stop("scroll");
  const group = p.getByRole("group", {
    name: "Sample contribution checkpoints",
  });
  assert.equal(await group.getByRole("button").count(), 10);
  const stored = () => p.evaluate(() => JSON.stringify({ ...localStorage }));
  const initial = await stored();
  await start();
  for (const label of [
    "Discover",
    "Claim",
    "Submit PR",
    "Verify",
    "Review",
    "Revise",
    "Accept",
    "Resolve winner",
    "Authorize",
    "Payout",
  ]) {
    const b = btn(label + " checkpoint");
    await b.focus();
    await p.keyboard.press("Space");
    await group
      .locator("[aria-pressed=true]")
      .filter({ hasText: label })
      .waitFor();
    assert.equal(await group.locator("[aria-pressed=true]").count(), 1);
    await pause();
  }
  await stop("lifecycle");
  assert.equal(await stored(), initial);
  await shot("payout");
  assert.match(await p.locator(".checkpoints p").innerText(), /moves no money/);
  await scan();
  await p.evaluate(() => scrollTo(0, 0));
  assert.equal(
    await p
      .locator(".network .signal")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await start();
  await p.locator(".hero .repo").click();
  await p.waitForURL("**/#workflow");
  await pause();
  await p.locator("header").getByRole("link", { name: "Bounties" }).click();
  await p.locator(".opportunity").first().waitFor();
  await stop("public");
  await start();
  const search = p.getByRole("searchbox");
  await search.fill("orbit-labs");
  await p.waitForURL(/q=orbit-labs/);
  await pause();
  await click("Clear search");
  await stop("filter");
  const card = p.locator(".opportunity h3 button").first();
  await start();
  await card.hover();
  await pause();
  await card.click();
  await p.getByRole("dialog").waitFor();
  await pause();
  await p.keyboard.press("Escape");
  await p.waitForSelector("article h3 button:focus");
  await stop("card");
  await go("/marketplace?demo=loading");
  if (process.env.VISUAL_PORT) {
    await p.locator(".opportunity").first().waitFor();
    assert.equal(await p.getByText("Finish loading preview").count(), 0);
  } else {
    await p.getByText("Finish loading preview").waitFor();
    await shot("skeleton");
  }
  await go("/marketplace?q=zzzz-no-results");
  await shot("empty");
  await go("/bounties/funded-1");
  await p.locator(".flow-grid aside").waitFor();
  await widthThemes();
  await go("/");
  await size(375);
  await start();
  await click("Open navigation");
  await pause();
  await p.keyboard.press("Escape");
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  await stop("mobile");
  await size(1440);
  const f = sponsor();
  await p.evaluate(
    (rows) => {
      localStorage.clear();
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...f.records],
  );
  if (process.env.VISUAL_PORT) {
    await go("/bounties/create?step=8");
    await p.getByText("Repository & issue", { exact: true }).first().waitFor();
    await click("Continue");
    await p
      .getByText("Select an open issue", { exact: false })
      .first()
      .waitFor();
    await p.locator(".choices button").first().click();
    await click("Continue");
    await p.locator("#title").waitFor();
    assert.equal(await p.locator("#title").getAttribute("maxlength"), "150");
  }
  await go("/workspace/funder");
  const slider = p.getByRole("slider").first();
  await slider.focus();
  await p.keyboard.press("Home");
  await p.locator(".event-guide").waitFor();
  assert.equal(await slider.getAttribute("aria-valuenow"), "1");
  await p.keyboard.press("End");
  assert.equal(
    await slider.getAttribute("aria-valuenow"),
    await slider.getAttribute("aria-valuemax"),
  );
  await shot("guide");
  await widthThemes();
  await p.emulateMedia({ reducedMotion: "no-preference" });
  const opened = p.waitForEvent("popup");
  await p.evaluate(() => {
    window.open("/", "_blank");
  });
  const other = await opened;
  try {
    await other.waitForLoadState("load");
    await other.evaluate((k) => localStorage.setItem(k, "expired"), sessionKey);
    await slider.waitFor({ state: "detached" });
    assert.equal(await p.locator(".board,.event-guide,.chart").count(), 0);
  } finally {
    await other.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    "F15 keyboard, chart, motion, responsive and accessibility checks passed",
  );
} finally {
  await browser.close();
}
async function widthThemes() {
  for (const theme of ["light", "dark"]) {
    await p.evaluate(
      (theme) => localStorage.setItem("mergebase-theme", theme),
      theme,
    );
    await p.reload();
    await p.locator("main h1").first().waitFor();
    await pause();
    assert.equal(await p.locator("html").getAttribute("data-theme"), theme);
    await widths();
    await scan();
  }
}
