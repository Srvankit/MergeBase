import assert from "node:assert/strict";
import { workspaceBrowser } from "./workspace-browser.mjs";
import { fixture } from "./hunter-fixture.mjs";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
const prod = process.env.LEARNING_PORT;
const {
  browser,
  p,
  go,
  click,
  shot,
  start,
  stop,
  widths,
  size,
  scan,
  errors,
  text,
} = await workspaceBrowser(prod, "f11");
const base = "/workspace/learner",
  f = fixture("lin");
f.s.switchRole("Learner");
let scans = 0;
const seed = async (x) =>
  p.evaluate(
    (rows) => {
      localStorage.clear();
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...x.records],
  );
async function open(path) {
  await go(path);
  await p.locator(".lc h1").first().waitFor();
}
async function inspect(name) {
  await shot(name);
  await widths();
  await scan();
  scans++;
  if (errors.length) console.log("issues", name, errors.length);
}
async function focus(selector, name) {
  await p
    .locator(selector)
    .first()
    .evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await shot(name);
}
async function record(name, fn) {
  await start();
  await fn();
  await p.waitForTimeout(320);
  await stop(name);
}
const link = (name) =>
  p.getByRole("link", { name, exact: false }).last().click();
async function answer(pass) {
  for (let i = 0; i < 5; i++) {
    if (pass) {
      for (const n of [[0], [1], [0, 3], [1], [1]][i])
        await p.locator("fieldset input").nth(n).check();
    }
    await click(i === 4 ? "Review answers" : "Next question");
  }
}
try {
  await go("/");
  await go(base);
  assert.equal(await p.locator(".lc").count(), 0);
  await open("/learn/paths/missing");
  await text("Resource unavailable");
  await seed(f);
  if (prod) {
    console.log(browser.version());
    for (const path of [
      "/learn",
      base,
      "/practice",
      base + "/assessments/open-1",
    ]) {
      await open(path);
      await open(path);
      await p.waitForLoadState("load");
      console.log(
        path,
        await p.evaluate(() => [
          performance.getEntriesByType("navigation")[0].duration,
          performance.now(),
        ]),
      );
    }
    await open(base + "/paths/open");
    await click("Enroll in path");
    await text("Continue learning");
    await open(base + "/assessments/open-1");
    await click("Start assessment");
    await answer(true);
    await click("Confirm submission");
    await text("Assessment passed");
  } else {
    await record("entrance", () => open("/learn"));
    await inspect("centre");
    await size(390);
    await shot("centre-mobile");
    await size(1440);
    await click("light theme");
    await shot("light");
    await scan();
    scans++;
    await click("dark theme");
    await open("/learn/catalogue");
    await inspect("catalogue");
    await p.getByLabel("Search", { exact: true }).fill("git");
    await p
      .getByRole("combobox", { name: "Skill", exact: true })
      .selectOption("Git");
    await p
      .getByRole("combobox", { name: "Difficulty", exact: true })
      .selectOption("Beginner");
    await text("2 results");
    await shot("filters");
    await open("/learn/paths/open");
    await inspect("path");
    const menu = p.getByRole("button", { name: /^Demo account menu/ }).first();
    assert.ok(
      (await menu.getAttribute("aria-label")).includes(
        (await menu.innerText()).replace(/\s+/g, " ").trim(),
      ),
    );
    assert.ok(
      await p
        .locator(".lc-route a:visible")
        .evaluateAll(
          (as) =>
            as.length > 0 &&
            as.every((a) => a.offsetWidth >= 24 && a.offsetHeight >= 24),
        ),
    );
    await record("roadmap", async () => {
      await p.locator(".lc-route summary").nth(1).focus();
      assert.ok(
        await p
          .locator(".lc-route summary")
          .nth(1)
          .evaluate(
            (e) =>
              getComputedStyle(e).outlineStyle !== "none" ||
              getComputedStyle(e).boxShadow !== "none",
          ),
      );
      await p.keyboard.press("Enter");
      await text("Pin the starting point");
    });
    await focus(".lc-route", "roadmap");
    await size(375);
    await focus(".lc-route", "roadmap-mobile");
    await size(1440);
    await open(base);
    await inspect("empty");
    const command = p.getByRole("button", { name: "Commands", exact: true });
    await command.focus();
    await p.keyboard.press("Enter");
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.waitForFunction(
      () => document.activeElement?.getAttribute("aria-label") === "Commands",
    );
    assert.equal(
      await p.evaluate(
        () =>
          document
            .querySelector(".lc")
            .getAnimations({ subtree: true })
            .filter(
              (a) =>
                a.playState === "running" && a.effect.getTiming().duration > 1,
            ).length,
      ),
      0,
    );
    await record("navigation", async () => {
      await link("Learning paths");
      await text("Path library");
    });
    await open(base + "/paths/open");
    await record("enroll", async () => {
      await click("Enroll in path");
      await text("Required steps");
    });
    await shot("enrollment");
    await open(base + "/modules/open-1");
    await inspect("module");
    await record("reader", async () => {
      await link("Read the contract");
      await text("Copy example");
    });
    await inspect("reader");
    await size(390);
    await shot("reader-mobile");
    await size(1440);
    await click("Copy example");
    await focus("pre", "code");
    await click("Save resource");
    await click("Start lesson");
    await record("complete", async () => {
      await click("Mark lesson complete");
      await text("Self-reported completed");
    });
    await focus(".lc-reader details", "completed");
    await open(base + "/saved");
    await inspect("saved");
    await p.getByRole("combobox").selectOption("lessons");
    await text("Read the contract");
    await open(base + "/continue");
    await shot("resume");
    await open(base + "/lessons/open-1-2");
    await click("Mark lesson complete");
    await open(base + "/assessments/open-1");
    await inspect("intro");
    await click("Start assessment");
    await inspect("question");
    await record("questions", () => answer(false));
    await inspect("review");
    await click("Confirm submission");
    await text("Review needed");
    await p.locator(".lc-hero").waitFor();
    await shot("failed");
    await open(base + "/assessments/open-1");
    await click("Retake assessment");
    await p.locator("fieldset input").first().check();
    await click("Next question");
    await p.reload();
    await p.locator("fieldset input").first().waitFor();
    assert.ok(await p.locator("fieldset input").first().isChecked());
    await answer(true);
    await record("result", async () => {
      await click("Confirm submission");
      await text("Assessment passed");
    });
    await inspect("passed");
    const resultPath = new URL(p.url()).pathname;
    await p.reload();
    await text("Assessment passed");
    await focus(".lc-box:last-child", "history");
    await record("progress", () => open(base + "/modules/open-1"));
    await text("Completed module");
    await shot("module-progress");
    await open(base + "/paths/open");
    await shot("path-progress");
    await record("arena", () => open("/practice"));
    await inspect("arena");
    await size(375);
    await shot("arena-mobile");
    await size(1440);
    await p
      .getByRole("combobox", { name: "Skill", exact: true })
      .selectOption("Testing");
    await text("10 results");
    await go("/practice/practice-2");
    await text("Practice exercise");
    await focus(".well:has-text('Learning objective')", "challenge");
    await open(base + "/practice/practice-2");
    await record("participate", () => click("Start practice"));
    await inspect("participation");
    await p.locator("textarea").first().fill("Private practice notes");
    await p.locator("textarea").last().fill("<b>Never executed</b>");
    await focus("form.lc-stack", "submission");
    await click("Submit practice");
    await text("Unassessed submission");
    await shot("unassessed");
    await p.locator(".lc select").selectOption("b");
    await record("submit", async () => {
      await click("Submit revision");
      await text("Practice check completed");
    });
    await shot("feedback");
    assert.equal(await p.locator("#feedback b").count(), 0);
    await open(base);
    await inspect("dashboard");
    await focus(".lc-days", "calendar");
    await focus(".lc-box:has-text('Recommended paths')", "recommendations");
    await open(base + "/progress");
    await inspect("analytics");
    await open(base + "/skills");
    await inspect("skills");
    await record("skills", () => click("Testing and CI"));
    await shot("gap");
    await open(base + "/achievements");
    await inspect("achievements");
    await record("achievement", () => p.locator(".lc summary").first().click());
    await shot("evidence");
    await open(base + "/readiness");
    await record("ready", () => click("Accessible interfaces"));
    await inspect("readiness");
    await focus(".lc-box:last-child", "market");
    assert.equal(
      await p.evaluate((k) => localStorage.getItem(k), storageKey),
      f.db.getItem(storageKey),
    );
    await go("/workspace");
    await p.locator("#roles button").filter({ hasText: "Hunter" }).click();
    await text("Hunter workspace");
    await record("sync", async () => {
      await go("/workspace/hunter/passport");
      await text("Learning evidence");
    });
    await focus(".fp-panel:has-text('Learning evidence')", "hunter");
    await go("/workspace/hunter/profile/privacy");
    for (const label of [
      "Public profile",
      "Contribution Passport",
      "Public learning summary",
      "Passport learning summary",
    ])
      await p.getByRole("checkbox", { name: label, exact: true }).check();
    await focus("label:has-text('Passport learning summary')", "privacy");
    await click("Save changes");
    await text("Saved locally");
    await go("/developers/lin-demo/passport");
    await text("Learning evidence");
    await focus(".fp-panel:has-text('Learning evidence')", "passport");
    assert.doesNotMatch(
      await p.locator("body").innerText(),
      /Private practice notes|Never executed/,
    );
    for (const allowed of [true, false]) {
      if (!allowed) {
        await go("/workspace/hunter/profile/privacy");
        await p
          .getByRole("checkbox", {
            name: "Passport learning summary",
            exact: true,
          })
          .uncheck();
        await click("Save changes");
        await text("Saved locally");
      }
      await go("/developers/lin-demo/print");
      await text("Unsigned demonstration");
      const print = await p.locator(".export-ready").innerText();
      assert.equal(print.includes("Learning evidence"), allowed);
      assert.equal(print.includes("Modules completed 1"), allowed);
      assert.doesNotMatch(
        print,
        /Private practice notes|Never executed|Learning previews|event-|ArrowDown/,
      );
      await p.pdf({
        format: "A4",
        printBackground: true,
        path: "coverage/f11-passport" + (allowed ? "" : "-private") + ".pdf",
      });
    }
    await go("/developers/lin-demo");
    await text("Learning evidence");
    await go(base);
    await text("Learner workspace required");
    const other = fixture("ada");
    other.s.switchRole("Learner");
    await p.evaluate(
      ([k, v]) => localStorage.setItem(k, v),
      [sessionKey, other.db.getItem(sessionKey)],
    );
    await p.evaluate(
      (rows) => {
        for (const [k, v] of rows) localStorage.setItem(k, v);
      },
      [...other.records],
    );
    await open(base);
    await text("Your learning record starts here");
    await open(resultPath);
    await text("Resource unavailable");
    await p.evaluate((k) => localStorage.setItem(k, "restricted"), sessionKey);
    await go(base);
    await text("Restricted account");
    assert.equal(await p.locator(".lc").count(), 0);
    await p.evaluate((k) => localStorage.setItem(k, "expired"), sessionKey);
    await go(base);
    assert.equal(await p.locator(".lc").count(), 0);
  }
  assert.deepEqual(errors, []);
  console.log("Learning passed", scans, "scans");
} catch (e) {
  console.log(
    errors.slice(0, 3),
    (await p.locator("body").innerText()).slice(0, 390),
  );
  throw e;
} finally {
  await browser.close();
}
