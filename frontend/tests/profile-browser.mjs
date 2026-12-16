import { workspaceBrowser } from "./workspace-browser.mjs";
import { setup, command } from "./maintainer-fixture.mjs";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { subject } from "./profile-fixture.mjs";
import {
  profileKey,
  sessionKey,
} from "../src/services/providers/mock-identity.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
const prod = process.env.PROFILE_PORT;
const {
  browser,
  p,
  go,
  click,
  text,
  scan,
  errors,
  size,
  widths,
  shot,
  start,
  stop,
} = await workspaceBrowser(prod, "f10");
const url = "/developers/lin-demo",
  base = "/workspace/hunter/";
let scans = 0;
async function seed(f) {
  await p.evaluate(
    (rows) => {
      localStorage.clear();
      for (const [k, v] of rows) localStorage.setItem(k, v);
    },
    [...f.records],
  );
}
async function inspect(name) {
  await shot(name);
  await widths();
  await scan();
  scans++;
}
const open = async (path) => {
  await go(path);
  await p.locator(".fp").first().waitFor();
};
async function focus(selector, name) {
  await p
    .locator(selector)
    .first()
    .evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await shot(name);
}
async function title(label, name) {
  await p
    .getByText(label, { exact: true })
    .first()
    .evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await shot(name);
}
const detail = async (label) =>
  p.locator("summary").filter({ hasText: label }).first().click();
try {
  await go(url);
  await text("Profile or record unavailable");
  const f = subject(!prod);
  const audit = subject(false);
  audit.publish();
  await seed(audit);
  await open(url + "/print");
  await text("Unsigned demonstration");
  if (!prod)
    await p.pdf({
      format: "A4",
      printBackground: true,
      path: "coverage/f10-passport-empty.pdf",
    });
  const generated = p.getByText(/^Generated /).first();
  const stamp = await generated.innerText();
  await p.evaluate(() =>
    window.dispatchEvent(new StorageEvent("storage", { key: "unrelated" })),
  );
  await p.waitForTimeout(60);
  assert.equal(await generated.innerText(), stamp);
  await p.evaluate((k) => {
    const value = JSON.parse(localStorage.getItem(k));
    value.profile.publication.passport = false;
    localStorage.setItem(k, JSON.stringify(value));
  }, profileKey("lin"));
  await click("Print or save PDF");
  await text("Profile or record unavailable");
  for (const path of ["/passport", "/print"]) {
    await go(url + path);
    await text("Profile or record unavailable");
  }
  await open(url + "?private=secret#test");
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw Error("blocked");
        },
      },
    }),
  );
  await click("Copy profile address");
  await text("Copy manually");
  assert.ok(!(await p.locator(".fp-share").innerText()).includes("secret"));
  for (const swap of [
    () => audit.enter("studio"),
    () => audit.manage(),
    () => audit.hunter("ada"),
    () => audit.records.delete(sessionKey),
  ]) {
    swap();
    await seed(audit);
    await open(url);
    await text("Lin Park");
    assert.doesNotMatch(
      await p.locator("body").innerText(),
      /Local biography|Ada Chen|Private fixture text/,
    );
  }
  await p.evaluate(() => localStorage.clear());
  await go(url);
  await text("Profile or record unavailable");
  if (prod) {
    f.publish();
    await seed(f);
    for (const path of [url, url + "/passport", base + "reputation"]) {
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
    await open(url);
    await text("Lin Park");
    await open(url + "/passport");
    await text("Evidence register");
    await open(url + "/print");
    await text("Unsigned demonstration");
    await go("/admin");
    await text("Access restricted");
  } else {
    await inspect("hidden");
    await go("/developers/not-an-account");
    await text("Profile or record unavailable");
    const blank = subject(false);
    blank.publish();
    await seed(blank);
    await open(url);
    await inspect("empty");
    await open(base + "reputation");
    await inspect("unrated");
    await seed(f);
    await open(base + "profile");
    await inspect("private");
    await open(base + "portfolio");
    await inspect("portfolio");
    await start();
    await click("Feature");
    await p.getByLabel("Headline").fill("Building accessible developer tools");
    await p.getByLabel("Biography").fill("Private fixture text");
    await click("Save changes");
    await text("Saved locally");
    await stop("curation");
    await inspect("featured");
    await open(base + "profile/privacy");
    await inspect("privacy");
    for (const label of [
      "Public profile",
      "Technical interests",
      "Self-reported skills",
      "Accepted contribution history",
      "Achievement previews",
      "Contribution Passport",
      "Recruiter opt-in",
    ])
      await p.getByRole("checkbox", { name: label, exact: true }).check();
    await title("Recruiter visibility", "recruiter");
    await start();
    await click("Save changes");
    await text("Saved locally");
    await click("Preview saved profile");
    await text("Featured work");
    await stop("privacy");
    await focus(".fp-hero", "preview");
    await start();
    await open(url);
    await text("Featured work");
    await stop("entrance");
    await inspect("desktop");
    console.log(
      "Profile navigation ms",
      await p.evaluate(
        () => performance.getEntriesByType("navigation")[0].duration,
      ),
    );
    assert.doesNotMatch(
      await p.locator("main").innerText(),
      /Private fixture text|Reviewed keyboard behavior|SET-901|feedback/,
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
    await focus(".fp-share", "share");
    await click("Copy profile address");
    await text(url);
    await click("Copy passport address");
    await text(url + "/passport");
    await start();
    await open(url + "/passport");
    await text("Evidence register");
    await stop("reveal");
    await inspect("passport");
    await title("Evidence register", "register");
    await size(375);
    await p.evaluate(() => scrollTo(0, 0));
    await shot("passport-mobile");
    await size(1440);
    await open(url + "/print");
    await inspect("export");
    await p.emulateMedia({ media: "print" });
    await shot("print");
    const pdf = await p.pdf({
      format: "A4",
      path: "coverage/f10-passport.pdf",
      printBackground: true,
    });
    assert.ok(pdf.length > 5000);
    assert.equal(pdf.slice(0, 4).toString(), "%PDF");
    await p.emulateMedia({ media: "screen" });
    await open(base + "reputation");
    await inspect("reputation");
    await focus(".fp-radar", "dimensions");
    await start();
    await p.getByRole("button", { name: /Quality.*20%/ }).click();
    await stop("dimensions");
    await focus(".fp .fp-note", "quality");
    await start();
    await p.getByRole("button", { name: /Financial credibility/ }).click();
    await stop("inspection");
    await focus(".fp .fp-note", "transparency");
    await title("3 of 6 dimensions with evidence", "partial");
    await start();
    await detail("L3");
    await stop("levels");
    await title("Level progression", "levels");
    await title("Claim eligibility", "claims");
    await open(base + "skills");
    await inspect("skills");
    await start();
    await p.getByRole("button", { name: "Pull request revision" }).focus();
    await p.keyboard.press("Enter");
    await text("Accepted revision");
    await stop("graph");
    await focus(".fp-tree", "backed");
    await click("Go");
    await text("Declared by the developer");
    await focus(".fp-tree", "declared");
    await open(url + "/contributions");
    await inspect("history");
    await detail("Restore focus");
    await title("Revision history", "revisions");
    await focus(".fp details", "detail");
    await title("Contribution activity", "analytics");
    await focus(".fp-calendar", "heatmap");
    await start();
    await p.locator(".fp-calendar button").nth(72).click();
    await stop("calendar");
    await title("Repository distribution", "repositories");
    await start();
    await detail("Submitted");
    await stop("timeline");
    await title("Timeline · UTC", "timeline");
    await open(base + "achievements");
    await inspect("achievements");
    await start();
    await detail("First acceptance");
    await stop("badges");
    await focus(".fp-medal", "earned");
    await detail("Revision loop");
    await title("Achievements", "badge-detail");
    await detail("Settlement");
    await title("Maintainer endorsements", "locked");
    await title(
      "Issuance restricted. Acceptance provides no endorsement or reputation bonus.",
      "endorsements",
    );
    await open(base + "profile");
    await p.getByRole("button", { name: "Commands" }).click();
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(
      await p.evaluate(
        () =>
          document
            .querySelector(".fp")
            .getAnimations({ subtree: true })
            .filter(
              (a) =>
                a.playState === "running" &&
                Number(a.effect.getTiming().duration) > 1,
            ).length,
      ),
      0,
    );
    f.manage();
    await seed(f);
    await go("/workspace/maintainer/reliability");
    await text("Repository governance");
    await inspect("maintainer");
    await title("Maintainer reliability", "reliability");
    await title("Repository governance", "governance");
    await go(base + "profile");
    await text("Hunter workspace required");
    const fresh = subject();
    fresh.publish({ history: false });
    await seed(fresh);
    await open(url + "/contributions");
    await text("Contribution history is private");
    await shot("restricted");
    const shared = setup(),
      first = shared.revise(),
      task = shared.read().reviews.find((t) => t.p.claim === first.claim);
    shared.hunter();
    const service = createProfiles(shared.db, shared.s, true),
      pref = service.owner().preferences;
    service.save({
      ...pref,
      visible: true,
      publication: { ...pref.publication, history: true, passport: true },
    });
    await seed(shared);
    await p.reload();
    await text("No eligible accepted work");
    await start();
    shared.manage();
    shared.w.decide(command(task.a.id, "Accepted", task.i.repo));
    await seed(shared);
    await p.reload();
    await text("Restore focus");
    await stop("sync");
    await shot("synchronized");
    await p.evaluate((k) => localStorage.setItem(k, "expired"), sessionKey);
    await go(base + "profile");
    assert.equal(await p.locator(".fp").count(), 0);
    assert.ok(fs.existsSync("coverage/f10-passport.pdf"));
  }
  assert.deepEqual(errors, []);
  console.log("Profile passed", scans, "scans");
} catch (e) {
  console.log(errors, (await p.locator("body").innerText()).slice(-480));
  throw e;
} finally {
  await browser.close();
}
