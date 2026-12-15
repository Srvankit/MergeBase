import { fixture } from "./hunter-fixture.mjs";
import { workspaceBrowser } from "./workspace-browser.mjs";
import assert from "node:assert/strict";
const {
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
} = await workspaceBrowser(process.env.HUNTER_PORT, "f06");
try {
  const root = "/workspace/hunter";
  const dash = async (part = "") => {
    await go(root + part);
    await p.locator(".board").waitFor();
  };
  const seed = async (key = "ada") => {
    const f = fixture(key);
    await p.evaluate(
      (entries) => {
        for (const [k, v] of entries) localStorage.setItem(k, v);
      },
      [...f.records],
    );
  };
  const link = (name) =>
    p.getByRole("link", { name, exact: true }).first().click();
  await go("/workspace");
  await text("Demo session required");
  await seed();
  await go("/workspace");
  await text("Hunter workspace");
  await start();
  await p.locator('a[href="/workspace/hunter"]').last().click();
  await text("Welcome back, Ada.");
  await text("$2,485.00 USD");
  await stop("entrance");
  console.log(
    "Dashboard navigation (ms)",
    await p.evaluate(
      () => performance.getEntriesByType("navigation")[0].duration,
    ),
  );
  if (process.env.HUNTER_PORT) {
    await dash("/submissions/new");
    await text("No eligible active claim");
    await go("/bounties/funded-2");
    await text("Identity simulation is development only");
    assert.equal(await p.getByText("Development participant").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Hunter production smoke passed");
  } else {
    await shot("desktop");
    await scan();
    await widths();
    await size(375);
    await shot("mobile");
    await scan();
    await click("Open navigation");
    await p.keyboard.press("Escape");
    await size(1440);
    await click("light theme");
    await shot("light");
    await scan();
    await click("dark theme");
    await start();
    await click("Next recommendation");
    await btn("Next recommendation").press("ArrowRight");
    await text("3 / 6");
    await shot("carousel");
    await stop("carousel");
    await start();
    await click("180 days");
    await p.locator(".heat button").last().focus();
    await p.keyboard.press("ArrowLeft");
    await shot("calendar");
    await stop("calendar");
    await p.locator(".event").first().scrollIntoViewIfNeeded();
    await shot("timeline");
    await start();
    await link("Earnings");
    await text("Paid by repository");
    await stop("navigation");
    await shot("earnings");
    await start();
    await click("7D");
    await text("$950.00 USD");
    await click("All");
    await p
      .locator(".figure")
      .getByText("$3,505.00 USD")
      .or(p.locator(".figure").filter({ hasText: "3,505" }))
      .first()
      .waitFor();
    await p.getByRole("slider").focus();
    await p.keyboard.press("ArrowLeft");
    assert.equal(
      await p.getByRole("slider").getAttribute("aria-valuenow"),
      "10",
    );
    await shot("analytics");
    await stop("chart");
    await p.locator("summary").first().click();
    await widths();
    await scan();
    await link("Settlements");
    await text("SIM-h12");
    await shot("settlements");
    await widths();
    await dash("/reputation");
    await shot("reputation");
    await p.locator(".skill").first().click();
    await shot("skills");
    await widths();
    await scan();
    await go("/bounties/funded-2");
    await click("Save");
    await click("Review participation");
    await p.getByRole("dialog").getByRole("checkbox").first().check();
    await click("Confirm simulated claim");
    await text("Already participating");
    await p.keyboard.press("Escape");
    await dash("/claims");
    await shot("claims");
    await widths();
    await scan();
    await dash("/contributions");
    await shot("command");
    await widths();
    async function send(revision = false) {
      await start();
      await link(revision ? "Submit revision" : "Submit contribution");
      await text("Accepted specification");
      if (revision)
        assert.match(
          await p.getByLabel("Pull request URL").inputValue(),
          /\/pull\/1701$/,
        );
      await p.getByLabel("Pull request URL").fill("http://invalid");
      for (const [label, value] of [
        [
          "Contribution summary",
          revision
            ? "Extend boundary coverage and document the fix"
            : "Restore trigger focus on Escape",
        ],
        ["Testing notes", "Keyboard and pointer regression suite"],
        ["Documentation notes", "Updated navigation guide"],
      ])
        await p.getByLabel(label).fill(value);
      await p.getByRole("checkbox").first().check();
      await click("Preview verification");
      await text("Use an HTTPS");
      await click("Use fictional reference");
      await shot(revision ? "revision" : "submission");
      await widths();
      await scan();
      await click("Preview verification");
      await text("URL syntax valid");
      if (!revision) await shot("verification");
      await click(revision ? "Confirm revision" : "Confirm submission");
      await text(revision ? "Review · Pending" : "Review · Changes requested");
      await stop(revision ? "revision" : "submission");
    }
    await send();
    await shot("changes");
    await scan();
    await send(true);
    await shot("detail");
    await widths();
    await scan();
    await p.reload();
    await text("Revision of");
    await text("Commit demo-2");
    await text("Commit demo-1");
    await text("Review · Changes requested");
    await dash("/history");
    await shot("history");
    await widths();
    await scan();
    await dash("/saved");
    await shot("saved");
    await widths();
    await scan();
    await click("Remove bookmark");
    await text("Bookmark removed");
    await click("Clear history");
    await click("Confirm");
    await text("History cleared");
    await dash("/claims");
    await click("Withdraw claim");
    await click("Confirm");
    await text("Place released");
    await go("/bounties/funded-5");
    await click("Review participation");
    await click("Join queue");
    await p.keyboard.press("Escape");
    await click("Simulate vacancy & offer");
    await dash("/queues");
    await shot("queues");
    await widths();
    await scan();
    await p.getByRole("checkbox").check();
    await click("Accept offer");
    await text("Offer accepted");
    await go("/workspace");
    await p.locator("#roles button").last().click();
    await text("Learner workspace");
    await go(root);
    await text("Hunter workspace required");
    await seed("studio");
    await dash();
    await text("No completed simulated payouts");
    await shot("empty");
    await scan();
    await go("/workspace");
    await click("Simulate session expiry");
    await go(root);
    await text("Demo session expired");
    await shot("expired");
    assert.deepEqual(errors, []);
    console.log("F06 Hunter regression passed");
  }
} finally {
  await browser.close();
}
