import { workspaceBrowser } from "./workspace-browser.mjs";
import { setup, command } from "./maintainer-fixture.mjs";
import { adminKey } from "../src/services/providers/mock-admin.ts";
import assert from "node:assert/strict";
const prod = process.env.ADMIN_PORT;
const {
  browser,
  p,
  errors,
  shot,
  go,
  click,
  text,
  start,
  stop,
  scan,
  widths,
  size,
} = await workspaceBrowser(prod, "f09");
const nav = (route = "") => go("/admin" + (route ? "/" + route : ""));
let scans = 0;
async function inspect(name) {
  await shot(name);
  await widths();
  await scan();
  scans++;
}
async function show(route, name = route) {
  await nav(route);
  await p.locator(".board").waitFor();
  await inspect(name);
}
async function login(label) {
  await nav("sign-in");
  await click(label);
  await click("Verify simulation");
  await text("Operations centre");
}
async function confirm(label, name) {
  await click(label);
  await p.getByLabel("Review reason").selectOption({ index: 1 });
  await p.getByRole("checkbox").check();
  await shot(name);
  await scan();
  scans++;
  await click("Confirm simulation");
  await text("Simulation recorded");
}
const seed = async (f) =>
  p.evaluate(
    (entries) => {
      for (const [k, v] of entries) localStorage.setItem(k, v);
    },
    [...f.records],
  );
try {
  await nav();
  await text("Access restricted");
  if (prod) {
    await p.evaluate(
      (k) =>
        localStorage.setItem(
          k,
          JSON.stringify({
            id: "finance",
            phase: "verified",
            at: Date.now(),
            nonce: crypto.randomUUID(),
          }),
        ),
      adminKey,
    );
    for (const route of [
      "",
      "mfa",
      "users/demo-ada",
      "audit",
      "settlements/SET-901",
    ]) {
      await nav(route);
      await text("Access restricted");
      assert.equal(await p.locator(".board,button").count(), 0);
    }

    await nav("sign-in");
    await text("disabled in production");
    assert.equal(await p.locator("button").count(), 0);
    await nav("settlements/SET-901");
    await text("Access restricted");
  } else {
    const f = setup(),
      first = f.revise(),
      task = f.read().reviews.find((r) => r.p.claim === first.claim);
    f.w.decide(command(task.a.id, "Accepted", task.i.repo));
    await seed(f);
    await nav("users");
    await inspect("unauthorized");
    await nav("sign-in");
    await inspect("sign-in");
    await p.keyboard.press("Tab");
    assert.equal(
      await p.evaluate(() => document.activeElement.tagName),
      "BUTTON",
    );
    await click("Moderator");
    await click("Simulate failure");
    await text("Challenge failed");
    await nav("sign-in");
    await start();
    await click("Moderator");
    await text("Simulated MFA");
    await stop("entry");
    await inspect("mfa");
    await start();
    await click("Verify simulation");
    await text("Operations centre");
    await stop("entrance");
    await inspect("restricted");
    assert.equal(await p.locator('a[href="/admin/settlements"]').count(), 0);
    await nav("settlements");
    await text("Access restricted");
    await nav();
    await start();
    await p.getByRole("link", { name: "Users", exact: true }).first().click();
    await p.locator(".ops-line").first().waitFor();
    await stop("navigation");
    await inspect("users");
    await p.getByLabel("Search records").fill("demo-ada");
    await start();
    await p.locator(".ops-line").first().click();
    await text("Restriction");
    await stop("moderation");
    await inspect("user-detail");
    await confirm("Record review", "restriction");
    await login("Empty inventory");
    await inspect("empty");
    await login("Restricted Superadmin");
    await nav();
    console.log(
      "Dashboard navigation ms",
      await p.evaluate(
        () => performance.getEntriesByType("navigation")[0].duration,
      ),
    );
    await inspect("dashboard");
    assert.equal(
      await p.evaluate(
        () =>
          document
            .querySelector(".board")
            .getAnimations({ subtree: true })
            .filter(
              (a) =>
                a.playState === "running" &&
                Number(a.effect.getTiming().duration) > 1,
            ).length,
      ),
      0,
    );

    await size(390);
    await shot("mobile");
    await scan();
    scans++;
    await size(1440);
    await click("light theme");
    await shot("light");
    await scan();
    scans++;
    await click("dark theme");
    for (const a of [
      "repositories",
      "verification",
      "bounties",
      "contributions",
      "winners",
      "settlements",
      "payouts",
      "refunds",
      "transactions",
      "ledger",
      "reconciliation",
      "disputes",
      "appeals",
      "risk",
      "audit",
      "policies",
      "permissions",
      "system",
      "analytics",
      "activity",
      "notifications",
    ]) {
      if (["reconciliation", "audit", "permissions"].includes(a)) await start();
      await show(a);
      if (a === "transactions") {
        await p.getByLabel("Transaction period").selectOption("7");
        assert.ok((await p.locator(".ops-line").count()) > 0);
        await shot("period");
      }

      if (["reconciliation", "audit", "permissions"].includes(a)) {
        await p.locator(".ops-line").first().click();
        await text("All records");
        await stop(a);
      }
    }
    await show("repositories/repo-101", "trust");
    await show("verification/repo-101", "proof");
    await show("bounties/funded-1", "bounty");
    await show("contributions/" + encodeURIComponent(task.a.id), "shared");
    await text("Accepted");
    await start();
    await nav("winners/" + encodeURIComponent(task.a.id));
    await text("settlement blocked");
    await stop("winner");
    await inspect("blocked");
    await show("settlements/SET-901", "observer");
    assert.equal(
      await p.getByText("Authorize settlement", { exact: true }).count(),
      0,
    );
    await show("refunds/RF-case-6", "eligibility");
    await start();
    await nav("policies/POL-0");
    await text("Comparison");
    await stop("policy");
    await inspect("comparison");
    await login("Dispute administrator");
    await start();
    await nav("disputes/DSP-4");
    await text("Evidence");
    await stop("evidence");
    await inspect("case");
    await p.getByText("Resolution", { exact: true }).scrollIntoViewIfNeeded();
    await shot("resolution");
    await confirm("Acknowledge evidence", "evidence");
    await login("Financial administrator");
    await show("settlements/SET-901", "detail");
    const trigger = p.getByRole("button", {
      name: "Authorize settlement",
      exact: true,
    });
    const before = await p.evaluate(() =>
      localStorage.getItem("mergebase.admin.v1"),
    );
    await trigger.focus();
    await p.keyboard.press("Enter");
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.waitForFunction(
      () => document.activeElement.textContent === "Authorize settlement",
    );
    assert.equal(
      await p.evaluate(() => localStorage.getItem("mergebase.admin.v1")),
      before,
    );
    await click("Authorize settlement");
    await p.getByLabel("Review reason").selectOption({ index: 1 });
    await p.getByRole("checkbox").check();
    await p.evaluate((k) => {
      const a = JSON.parse(localStorage.getItem(k));
      a.id = "observer";
      localStorage.setItem(k, JSON.stringify(a));
    }, adminKey);
    await click("Confirm simulation");
    await text("Access restricted");
    assert.equal(
      await p.evaluate(() => localStorage.getItem("mergebase.admin.v1")),
      before,
    );
    await login("Financial administrator");
    await nav("settlements/SET-901");
    await start();
    await confirm("Authorize settlement", "authorization");
    await stop("authorization");
    await p.reload();
    await text("Already authorized");
    await start();
    f.hunter();
    await seed(f);
    await go("/workspace/hunter");
    await text("SET-901 authorized");
    f.enter("studio");
    await seed(f);
    await go("/workspace/funder");
    await text("SET-901 authorized");
    await stop("sync");
    await shot("sync");
    await login("Restricted Superadmin");
    await show("audit", "recorded");
    await p.evaluate((k) => {
      const a = JSON.parse(localStorage.getItem(k));
      a.at -= 1000000;
      localStorage.setItem(k, JSON.stringify(a));
    }, adminKey);
    await nav();
    await text("Session expired");
    await inspect("expired");
  }
  assert.deepEqual(errors, []);
  console.log("Admin passed", scans, "scans");
} catch (e) {
  console.log(errors, (await p.locator("body").innerText()).slice(-350));
  throw e;
} finally {
  await browser.close();
}
