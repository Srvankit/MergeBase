import next from "next";
import { createServer } from "node:https";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { practice, observe, foreground } from "./b17-measure.mjs";
import { chromium, webkit, firefox } from "playwright-core";
import { localTLS } from "../server/tls.mjs";
import { hosts, boundary } from "../server/boundary.mjs";

const lines = createInterface({ input: process.stdin })[Symbol.asyncIterator]();
const read = async () => {
  const line = await lines.next();
  if (line.done) throw Error("pipe");
  return line.value;
};
const app = next({ dev: false });
const tls = localTLS(),
  servers = [];
let browser,
  step = "startup",
  last = "";
function render(req, res) {
  const match = /^\/(scope|participant|operator|decode|transport)\.ts$/.exec(
    req.url,
  );
  if (match) {
    res.setHeader("Content-Type", "text/javascript");
    res.end(
      stripTypeScriptTypes(
        readFileSync("src/services/api/" + match[1] + ".ts", "utf8")
          .replaceAll(
            "process.env.NEXT_PUBLIC_MB_APP",
            JSON.stringify("https://" + hosts.participant),
          )
          .replaceAll(
            "process.env.NEXT_PUBLIC_MB_STAFF",
            JSON.stringify("https://" + hosts.staff),
          ),
      ),
    );
    return;
  }
  if (req.url === "/operations.json") {
    res.setHeader("Content-Type", "application/json");
    res.end(readFileSync("operations.json"));
    return;
  }
  res.setHeader("Content-Type", "text/html");
  res.end("<title>Isolated browser</title>");
}
try {
  let approval;
  async function decision({ operation, path, body, key, validator, cookie }) {
    if (
      !approval ||
      cookie !== approval.cookie ||
      validator !== approval.tag ||
      !/^[0-9a-f-]{36}$/.test(key)
    )
      return;
    const reserve = approval.area === "settlements";
    if (
      operation !== (reserve ? "reserve" : "acknowledge") ||
      path !==
        "/api/v1/admin/" +
          approval.area +
          "/" +
          approval.target +
          (reserve ? "/authorization" : "/acknowledgements") ||
      body !== JSON.stringify({ reason: approval.reason, confirmed: true })
    )
      return;
    approval = undefined;
    process.stdout.write("\nB16:" + key + "\n");
    return read();
  }
  await app.prepare();
  for (const [realm, host] of Object.entries(hosts)) {
    const s = createServer(
      tls,
      boundary(
        realm,
        realm === "staff"
          ? (req, res) =>
              req.url === "/" || /\.(ts|json)$/.test(req.url)
                ? render(req, res)
                : app.getRequestHandler()(req, res)
          : app.getRequestHandler(),
        realm === "staff" ? decision : undefined,
      ),
    );
    s.listen(Number(host.split(":")[1]), "127.0.0.1");
    await once(s, "listening");
    servers.push(s);
  }
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !k.startsWith("MB_")),
  );
  const engine = process.env.B17_ENGINE ?? "chrome";
  const options = { headless: true, env };
  const launch = () =>
    engine === "firefox" || engine === "webkit"
      ? (engine === "firefox" ? firefox : webkit).launch({
          ...options,
          executablePath: process.env.B17_EXECUTABLE,
        })
      : chromium.launch({ ...options, channel: engine });
  if (process.env.B17_COLD)
    await practice(launch, "https://" + hosts.participant);
  browser = await launch();
  const context = await browser.newContext();
  const summary = observe(context, () => step);
  const page = await context.newPage();
  const origin = "https://" + hosts.participant;
  page.setDefaultTimeout(7000);
  step = "production participant sign-in";
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.route("https://github.com/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname !== "/login/oauth/authorize") return route.abort();
    process.stdout.write(
      "\nB16:" + url.searchParams.get("code_challenge") + "\n",
    );
    const code = await read();
    const params = new URLSearchParams({
      code,
      state: url.searchParams.get("state"),
    });
    if (engine === "webkit" || engine === "firefox")
      return route.fulfill({
        contentType: "text/html",
        body:
          '<meta name="referrer" content="no-referrer"><script>location.replace(' +
          JSON.stringify(origin + "/api/v1/oauth/callback?" + params) +
          ")</script>",
      });
    await route.fulfill({
      status: 302,
      headers: { location: origin + "/api/v1/oauth/callback?" + params },
    });
  });
  page.setDefaultTimeout(20000);
  step = "guest practice";
  const practiceList = origin + "/marketplace?category=practice";
  const started = Date.now();
  page.on("response", (response) => {
    if (
      step === "guest practice" &&
      response.url().startsWith(origin + "/api/v1/")
    )
      console.error(
        "B16 startup",
        new URL(response.url()).pathname.split("/")[3],
        response.status(),
        Date.now() - started,
      );
  });
  console.error("B17 engine", engine, browser.version());
  let consoleErrors = 0;
  page.on("pageerror", () => {
    consoleErrors++;
  });
  await page.goto(practiceList);
  if (engine === "firefox") {
    const save = button("Save").first();
    await save.waitFor({ state: "visible" });
    console.error(
      "B17 Firefox Save",
      await button("Save").count(),
      await save.evaluate((el) =>
        [
          el.tagName,
          el.innerText === "Save",
          !el.disabled,
          el.getClientRects().length > 0,
        ].join("/"),
      ),
      consoleErrors,
    );
  }
  await button("Save")
    .first()
    .click()
    .catch(async (error) => {
      const flags = [
        "intercepts pointer events",
        "not stable",
        "not visible",
        "not enabled",
        "outside of the viewport",
      ].filter((reason) => error.message.includes(reason));
      console.error(
        "B17 guest diagnostics",
        await button("Save").count(),
        flags.join(","),
      );
      throw error;
    });
  step = "guest save";
  await button("Remove from saved").waitFor();
  step = "guest reload";
  await page.goto(origin + "/marketplace?category=saved");
  await button("Remove from saved").waitFor();
  step = "guest sign in";
  await page.goto(origin + "/auth/sign-in");
  await button("Sign in with GitHub").click();
  page.setDefaultTimeout(7000);
  step = "production OAuth redirect";
  await page.waitForURL(origin + "/workspace");
  step = "production participant setup";
  for (const role of ["Hunter", "Learner"])
    await page.getByRole("checkbox", { name: role }).check();
  for (const [name, value] of Object.entries({
    name: "Browser Participant",
    handle: "browserparticipant",
    skill: "Git",
    goal: "Practice",
    "Hunter.Preferred difficulty": "Easy",
    "Hunter.Learn by": "Reading patches",
    "Learner.Learning goal": "Testing skills",
    "Learner.Practice focus": "Testing",
  })) {
    await page.locator('input[name="' + name + '"]').fill(value);
  }
  await button("Save and complete setup").click();
  step = "production role rotation";
  await button("Learner").click();
  await page
    .locator('button[aria-pressed="true"]')
    .filter({ hasText: "Learner" })
    .waitFor();
  step = "production marketplace";
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (!step.startsWith("production marketplace")) return;
    if (
      [
        "/api/v1/session",
        "/api/v1/me/library",
        "/api/v1/opportunities",
      ].includes(path)
    )
      step = "production marketplace " + path + " " + response.status();
  });
  await page.goto(origin + "/marketplace?category=practice");
  await page.getByText(/^\d+ opportunities$/).waitFor();
  mkdirSync(".cache", { recursive: true });
  const evidence = process.env.B16_TARGETED
    ? null
    : mkdtempSync(".cache/b16-visual-");
  const responsive = async (route) => {
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      if (evidence)
        await page.screenshot({
          path: evidence + "/" + route + "-" + width + ".png",
          fullPage: true,
        });
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      ) {
        step = route + " overflow " + width;
        throw Error();
      }
    }
  };
  await responsive("marketplace");
  step = "authorized search and facets";
  await page
    .getByRole("searchbox", { name: "Search opportunities" })
    .fill("Exercise");
  await button("Search").click();
  await page.waitForURL((u) => u.searchParams.get("q") === "Exercise");
  await page.getByText("4 opportunities").waitFor();
  await page.getByLabel("Sort opportunities").selectOption("newest");
  await page.waitForURL((u) => u.searchParams.get("sort") === "newest");
  const filter = page.getByLabel("Filter opportunities");
  const firstFacet = await filter
    .locator("optgroup option")
    .first()
    .getAttribute("value");
  await filter.selectOption(firstFacet);
  await page.waitForURL((u) => u.searchParams.get("filter") === firstFacet);
  await page.getByText("4 opportunities").waitFor();
  await page.goto(practiceList + "&page=2");
  await page.getByText("No opportunities on this page.").waitFor();
  await page.getByText("4 opportunities").waitFor();
  await button("Previous").click();
  await page.locator('a[href^="/practice/practice-"]').first().waitFor();
  step = "account library";
  await page.goto(origin + "/marketplace?category=saved");
  await page.getByText("0 opportunities").waitFor();
  await page.goto(practiceList);
  await button("Save").first().click();
  await button("Remove from saved").waitFor();
  await page.goto(origin + "/marketplace?category=saved");
  await button("Remove from saved").waitFor();
  step = "detail and history";
  const item = page.locator('a[href^="/practice/practice-"]').first();
  const href = await item.getAttribute("href");
  const history = page.waitForResponse(
    (r) =>
      r.url().endsWith("/me/library") &&
      r.request().method() === "POST" &&
      r.ok(),
  );
  await item.click();
  await history;
  await page.goto(origin + "/marketplace?category=recent");
  await page.locator('a[href="' + href + '"]').waitFor();
  step = "practice";
  await page.goto(origin + "/practice");
  await button("start").first().click();
  await page.getByText("Saved.", { exact: true }).first().waitFor();
  await page
    .locator('textarea[name="notes"]')
    .first()
    .fill("Practice exercise");
  await page.locator('textarea[name="sample"]').first().fill("plain text");
  await page.locator('select[name="choice"]').first().selectOption("a");
  await page.locator('input[name="checked"]').first().check();
  await button("Submit practice").first().click();
  await page
    .getByText(/matched/)
    .first()
    .waitFor();
  process.stdout.write("\nB16:project\n");
  if ((await read()) !== "projected") throw Error();
  step = "settings";
  await page.goto(origin + "/workspace/settings");
  for (const label of [
    "Save account",
    "Save publication",
    "Save preferences",
  ]) {
    step = "settings " + label;
    await button(label).waitFor({ timeout: 6000 });
  }
  await responsive("settings");
  step = "invalid account form";
  const nameField = page.locator('input[name="name"]').first();
  const original = await nameField.inputValue();
  await nameField.fill("");
  if (await nameField.evaluate((input) => input.checkValidity())) throw Error();
  await nameField.fill(original);
  await page
    .getByText(/Education .*practice/)
    .first()
    .waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () =>
      matchMedia("(prefers-reduced-motion: reduce)").matches &&
      document
        .getAnimations()
        .every((animation) => animation.playState !== "running"),
  );
  for (const theme of ["light", "dark"]) {
    const picker = button(theme + " theme").last();
    await picker.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      (t) => document.documentElement.dataset.theme === t,
      theme,
      { timeout: 3000 },
    );
    const contrast = await page.evaluate(() => {
      const styles = getComputedStyle(document.documentElement);
      const light = (name) => {
        const value = styles.getPropertyValue("--" + name).trim();
        if (!/^#[a-f0-9]{3}([a-f0-9]{3})?$/i.test(value)) throw Error();
        const raw =
          value.length === 4
            ? value
                .slice(1)
                .split("")
                .map((x) => x + x)
                .join("")
            : value.slice(1);
        return raw.match(/../g).reduce((sum, h, i) => {
          const x = parseInt(h, 16) / 255;
          return (
            sum +
            [0.2126, 0.7152, 0.0722][i] *
              (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
          );
        }, 0);
      };
      const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      return Math.min(
        ratio(light("primary"), light("primary-foreground")),
        ...["foreground", "secondary-text", "muted-text"].flatMap((a) =>
          ["surface", "background", "elevated"].map((b) =>
            ratio(light(a), light(b)),
          ),
        ),
      );
    });
    if (contrast < 4.5) throw Error();
    const selectedColors = await picker.evaluate((button) => {
      const style = getComputedStyle(button);
      return [
        style.backgroundColor,
        getComputedStyle(button.querySelector("svg")).color,
      ];
    });
    const expected =
      theme === "light"
        ? ["rgb(4, 120, 87)", "rgb(255, 255, 255)"]
        : ["rgb(16, 185, 129)", "rgb(9, 9, 11)"];
    if (selectedColors.some((value, i) => value !== expected[i]))
      throw Error("Theme button contrast");
    console.error("B16 contrast", theme, contrast.toFixed(2));
    if (theme === "light" && evidence)
      await page.screenshot({
        path: evidence + "/settings-light.png",
        fullPage: true,
      });
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  step = "publication";
  await page.locator('input[name="visible"]').check();
  await page.locator('input[name="publish.passport"]').check();
  for (const field of ["milestones", "education"])
    await page.locator('input[name="publish.' + field + '"]').check();
  await page.locator('textarea[name="bio"]').fill("Private biography");
  await button("Save publication").click();
  const publicLink = page.getByRole("link", { name: "View public profile" });
  await publicLink.waitFor({ timeout: 8000 });
  const url = origin + (await publicLink.getAttribute("href"));
  step = "public profile";
  await page.goto(url);
  await page.getByRole("link", { name: "View Passport" }).click();
  step = "passport";
  await button("Print Passport").waitFor({ timeout: 6000 });
  if (await page.getByText("Private biography").count()) throw Error();
  await page
    .getByText(/Education .*practice/)
    .first()
    .waitFor();
  await responsive("passport");
  step = "print presentation";
  await page.emulateMedia({ media: "print" });
  await page
    .locator("button")
    .filter({ hasText: "Print Passport" })
    .waitFor({ state: "hidden" });
  await page
    .getByText(/Education .*practice/)
    .first()
    .waitFor();
  await page.emulateMedia({ media: "screen" });
  await button("Print Passport").waitFor();
  step = "unpublish";
  await page.goto(origin + "/workspace/settings");
  await page.locator('input[name="visible"]').uncheck();
  await button("Save publication").click();
  await page.waitForEvent("load", { timeout: 8000 });
  await button("Save publication").waitFor();
  if (await publicLink.count()) throw Error();
  await page.goto(url + "/passport");
  await page.getByText(/No longer available/).waitFor({ timeout: 5000 });
  step = "notification inbox";
  const firstInbox = page
    .waitForResponse(
      (r) => r.url().includes("/me/notifications?filter=all") && r.ok(),
    )
    .then((r) => r.headers().etag);
  await page.goto(origin + "/workspace/notifications");
  await page.getByRole("heading", { name: /^\d+ unread$/ }).waitFor();
  await responsive("inbox");
  const bulk = button("Mark all as read");
  if (await bulk.isEnabled()) {
    step = "inbox keyboard dismissal";
    await bulk.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("dialog").waitFor({ timeout: 3000 });
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () => document.activeElement?.textContent === "Mark all as read",
      null,
      { timeout: 3000 },
    );
    console.error("B16 browser inbox focus passed");
  } else throw Error("Expected a projected practice notification");
  step = "inbox mutations";
  await button("Mark read").first().click();
  await button("Mark unread").first().click();
  await button("Mark read").first().waitFor();
  step = "obsolete bulk snapshot";
  async function staleWrite(path, etag, label, confirm = false) {
    if (!etag) throw Error();
    await page.route(
      path,
      (route) =>
        route.continue({
          headers: { ...route.request().headers(), "if-match": etag },
        }),
      { times: 1 },
    );
    const denied = page.waitForResponse(
      (r) => r.url() === path && r.request().method() === "POST",
    );
    if (confirm) page.once("dialog", (d) => d.accept());
    await button(label).first().click();
    if ((await denied).status() !== 412) throw Error();
    await page
      .getByText(/Session or inbox changed|Authorization or version changed/)
      .first()
      .waitFor();
    await page.reload();
  }
  await bulk.click();
  await staleWrite(
    origin + "/api/v1/me/notifications",
    await firstInbox,
    "Confirm read all",
  );
  await button("Mark read").first().waitFor();
  await bulk.click();
  await button("Confirm read all").click();
  await page.getByRole("heading", { name: "0 unread" }).waitFor();
  step = "archive and restore";
  await button("Archive").first().click();
  await page.getByText("No notifications in this view.").waitFor();
  await button("archived").click();
  await button("Restore").first().click();
  await page.getByText("No notifications in this view.").waitFor();
  await button("all").click();
  await button("Open destination").first().click();
  await page.waitForURL(origin + "/workspace/learner");
  step = "learning enrollment";
  await page.goto(origin + "/learn");
  await button("enroll").waitFor();
  await responsive("learning");
  await button("enroll").click();
  await page
    .getByText(/^enrolled/)
    .first()
    .waitFor();
  step = "learning lesson";
  await button("complete").first().click();
  await page
    .getByText(/^reported/)
    .first()
    .waitFor();
  step = "learning assessment";
  await button("quiz").first().click();
  await page
    .getByText(/^draft/)
    .first()
    .waitFor();
  const quiz = page
    .locator("form")
    .filter({ has: button("Submit assessment") })
    .first();
  for (let n = 1; n <= 5; n++)
    await quiz.locator('input[name="q' + n + '"][value="A"]').check();
  await quiz.locator('input[name="q5"][value="B"]').check();
  await button("Submit assessment").first().click();
  await page
    .getByText(/Grade 100%/)
    .first()
    .waitFor();
  step = "persisted assessment";
  await page.reload();
  await page
    .getByText(/Grade 100%/)
    .first()
    .waitFor();
  await page.goto(origin + "/workspace");
  step = "Hunter rotation and consent";
  await button("Hunter").click();
  await page
    .locator('button[aria-pressed="true"]')
    .filter({ hasText: "Hunter" })
    .waitFor();
  await page.goto(origin + "/workspace/settings");
  for (const grant of [true, false, true, false]) {
    page.once("dialog", (d) => d.accept());
    await button(grant ? "Grant consent" : "Withdraw consent").click();
    await button(grant ? "Withdraw consent" : "Grant consent").waitFor();
    await page.getByText("No current introductions.").waitFor();
  }
  step = "notification preferences";
  const muted = page.locator('input[name="Learning"]');
  await muted.check();
  const firstSave = page.waitForRequest(
    (r) =>
      r.url().endsWith("/notifications/preferences") && r.method() === "POST",
  );
  await button("Save preferences").click();
  await page.getByText("Saved.", { exact: true }).first().waitFor();
  await page.reload();
  await muted.waitFor();
  if (!(await muted.isChecked())) throw Error();
  await page.goto(origin + "/workspace");
  step = "stale preference validator";
  await page.goto(origin + "/workspace/settings");
  const accountHeadline = page.locator('input[name="headline"]').first();
  await accountHeadline.fill("Independent account edit");
  await button("Save account").click();
  await page.waitForEvent("load");
  await muted.uncheck();
  const prefRoute = "**/api/v1/me/notifications/preferences";
  const stale = (await firstSave).headers()["if-match"];
  if (!stale) throw Error();
  await page.route(
    prefRoute,
    (route) =>
      route.continue({
        headers: { ...route.request().headers(), "if-match": stale },
      }),
    { times: 1 },
  );
  const conflict = page.waitForResponse((r) =>
    r.url().endsWith("/notifications/preferences"),
  );
  await button("Save preferences").click();
  if ((await conflict).status() !== 412) throw Error();
  await page
    .getByText(/Authorization or version changed|Version changed/)
    .first()
    .waitFor();
  if (await page.getByText("Saved.", { exact: true }).count()) throw Error();
  if ((await accountHeadline.inputValue()) !== "Independent account edit")
    throw Error();
  step = "lost preference response";
  await page.goto(origin + "/workspace/settings");
  const quiet = page.locator('input[name="reduce"]');
  if (
    !(await muted.isChecked()) ||
    (await accountHeadline.inputValue()) !== "Independent account edit"
  )
    throw Error();
  const initialQuiet = await quiet.isChecked();
  await quiet.setChecked(!initialQuiet);
  let commits = 0;
  const portable = engine === "firefox" || engine === "webkit";
  let interception;
  if (portable) {
    await page.route(
      prefRoute,
      async (route) => {
        const response = await route.fetch({ maxRetries: 0 });
        if (response.ok()) commits++;
        await route.abort("connectionreset");
      },
      { times: 1 },
    );
  } else {
    interception = await context.newCDPSession(page);
    await interception.send("Fetch.enable", {
      patterns: [
        {
          urlPattern: origin + "/api/v1/me/notifications/preferences",
          requestStage: "Response",
        },
      ],
    });
    interception.on(
      "Fetch.requestPaused",
      async ({ requestId, responseStatusCode }) => {
        step = "preference response " + responseStatusCode;
        if (responseStatusCode >= 200 && responseStatusCode < 300) commits++;
        await interception.send("Fetch.failRequest", {
          requestId,
          errorReason: "ConnectionReset",
        });
      },
    );
  }
  step = "submit preference";
  await button("Save preferences").click();
  await page
    .locator('[role="status"]')
    .filter({ hasText: "Outcome unknown" })
    .waitFor();
  if (commits !== 1) throw Error();
  step = "durable rediscovery";
  process.stdout.write("\nB16:restart\n");
  if ((await read()) !== "restarted") throw Error();
  await page.goto(origin + "/workspace/settings");
  await muted.waitFor();
  if (!(await muted.isChecked())) throw Error();
  if ((await quiet.isChecked()) === initialQuiet || commits !== 1)
    throw Error();
  await interception?.detach();
  await page.goto(origin + "/marketplace?category=saved");
  await button("Remove from saved").waitFor();
  await page.goto(origin + "/workspace");
  step = "staff bootstrap";
  process.stdout.write("\nB16:staff\n");
  const staff = await read();
  const ops = "https://" + hosts.staff;
  await context.addCookies([
    {
      name: "__Host-staff",
      value: staff,
      url: ops + "/",
      secure: true,
      httpOnly: true,
      sameSite: "Strict",
    },
  ]);
  const admin = await context.newPage();
  await admin.goto(ops);
  const challenge = await admin.evaluate(async () => {
    const api = await import("/operator.ts"),
      scope = (await import("/scope.ts")).createScope("staff");
    const initial = await api.staffSession(scope);
    if (initial.value?.kind !== "challenge") throw Error();
    const request = await api.challenge(
      scope,
      initial.value.staffCsrf,
      "https://gateway.example.invalid",
    );
    return (
      request.value.challengeId +
      " " +
      new URL(request.value.url).searchParams.get("nonce")
    );
  });
  process.stdout.write("\nB16:" + challenge + "\n");
  step = "MFA";
  const proof = await read();
  const ok = await admin.evaluate(async (proof) => {
    const api = await import("/operator.ts"),
      scope = (await import("/scope.ts")).createScope("staff");
    const initial = await api.staffSession(scope);
    const response = await fetch("/api/v1/admin/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": initial.value.staffCsrf,
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: proof,
    });
    if (!response.ok) return false;
    const current = await api.staffSession(scope);
    return (
      current.value?.kind === "operator" &&
      current.value.areas.includes("users")
    );
  }, proof);
  if (!ok) throw Error();
  async function reports(tab, areas) {
    for (const name of areas) {
      step = "authorized report " + name;
      await tab.goto(ops + "/admin?area=" + name);
      await tab
        .getByRole("heading", { name, exact: true, level: 2 })
        .waitFor({ timeout: 8000 });
      await tab
        .locator("section article h3")
        .or(tab.getByText("No records.", { exact: true }))
        .first()
        .waitFor({ timeout: 8000 });
    }
  }
  await reports(admin, [
    "dashboard",
    "notifications",
    "system",
    "analytics",
    "repositories",
    "bounties",
  ]);
  step = "staff report";
  await admin.goto(ops + "/admin?area=users");
  await admin
    .getByRole("heading", { name: "users", exact: true, level: 2 })
    .waitFor();
  await admin
    .getByText("Inspect", { exact: true })
    .first()
    .or(admin.getByText("No records."))
    .first()
    .waitFor({ timeout: 6000 });
  step = "authorized target inspection";
  await admin
    .getByText("Inspect", { exact: true })
    .first()
    .click({ timeout: 5000 });
  await admin
    .locator('input[name="reason"]')
    .fill("Controlled review", { timeout: 5000 });
  admin.once("dialog", (d) => d.accept());
  await admin.getByRole("button", { name: "Record inspection" }).click();
  await admin.getByText("Saved.", { exact: true }).waitFor({ timeout: 5000 });
  step = "unsupported report";
  await admin.goto(ops + "/admin?area=risk");
  await admin.getByText("This report is unavailable.").waitFor();
  if (await admin.getByText("Inspect", { exact: true }).count()) throw Error();
  step = "operator logout";
  await admin.getByRole("button", { name: "Operator logout" }).click();
  step = "after operator logout";
  await admin
    .getByText(/Sign in through the trusted/)
    .waitFor({ timeout: 5000 });
  step = "independent logout";
  await admin.close();
  await page.bringToFront();
  await button("Sign out").click();
  await button("Sign in with GitHub").waitFor();
  step = "controlled financial fixtures";
  process.stdout.write("\nB16:financial\n");
  const verifier = await browser.newContext();
  await verifier.addCookies([
    {
      name: "__Host-ops",
      value: (await read()).split("=")[1],
      url: ops + "/",
      secure: true,
      httpOnly: true,
      sameSite: "Strict",
    },
  ]);
  await reports(await verifier.newPage(), ["verification", "repositories"]);
  await verifier.close();
  for (const area of ["disputes", "settlements"]) {
    const approved = JSON.parse(await read());
    if (approved.area !== area) throw Error();
    approval = approved;
    const isolated = await browser.newContext();
    await isolated.addCookies([
      {
        name: "__Host-ops",
        value: approved.cookie.split("=")[1],
        url: ops + "/",
        secure: true,
        httpOnly: true,
        sameSite: "Strict",
      },
    ]);
    const consolePage = await isolated.newPage();
    consolePage.setDefaultTimeout(8000);
    if (area === "settlements")
      await reports(consolePage, [
        "winners",
        "transactions",
        "payouts",
        "ledger",
        "reconciliation",
        "refunds",
      ]);
    step = area + " projection";
    await consolePage.goto(
      ops + "/admin?area=" + area + "&target=" + approved.target,
    );
    await consolePage.locator('input[name="reason"]').fill(approved.reason);
    consolePage.once("dialog", (d) => d.accept());
    step = area + " authorization";
    const response = consolePage.waitForResponse(
      (r) => r.request().method() === "POST",
    );
    await consolePage
      .getByRole("button", {
        name:
          area === "settlements"
            ? "Authorize simulated settlement"
            : "Acknowledge dispute",
      })
      .click();
    const reply = await response;
    if (!reply.ok()) {
      step += String(reply.status());
      throw Error();
    }
    await consolePage
      .getByText(
        area === "settlements" ? /reserved.*true/ : /acknowledged.*true/,
      )
      .first()
      .waitFor();
    process.stdout.write("\nB16:confirmed\n");
    await isolated.close();
  }
  if ((await read()) !== "verified") throw Error();
  step = "tenant setup";
  process.stdout.write("\nB16:recruitment\n");
  if ((await read()) !== "ready") throw Error();
  async function login() {
    await page.goto(origin + "/auth/sign-in");
    await button("Sign in with GitHub").click();
    await page.waitForURL(origin + "/workspace");
  }
  async function logout() {
    await page.goto(origin + "/workspace");
    await button("Sign out").click();
    await button("Sign in with GitHub").waitFor();
  }
  await login();
  step = "tenant selection";
  await page.goto(origin + "/workspace/company");
  await page.getByRole("button", { name: /notice-recruit/ }).click();
  step = "tenant talent";
  await button("Add to Saved").first().click();
  await button("Remove").first().waitFor();
  await button("Add to Comparison").first().click();
  await button("Remove").nth(1).waitFor();
  step = "custom collection";
  await page.getByLabel("Collection title").fill("Review cohort");
  await button("Create collection").click();
  await page.getByLabel("Rename collection").fill("Interview cohort");
  await button("Save collection").click();
  await button("Add to Interview cohort").first().click();
  await button("Remove").nth(2).waitFor();
  await responsive("company");
  step = "organization isolation";
  await page.getByRole("button", { name: /other-studio/ }).click();
  await button("Create collection").waitFor();
  if (await page.getByText("Interview cohort").count()) throw Error();
  await page.getByRole("button", { name: /notice-recruit/ }).click();
  await page.getByText("Interview cohort", { exact: true }).waitFor();
  step = "collection removal and archive";
  const cohort = page
    .locator("article")
    .filter({ has: button("Archive") })
    .last();
  await cohort.getByRole("button", { name: "Remove", exact: true }).click();
  await button("Add to Interview cohort").first().waitFor();
  page.once("dialog", (d) => d.accept());
  await button("Archive").click();
  await page.waitForEvent("load");
  await button("Create collection").waitFor();
  if (await button("Archive").count()) throw Error();
  for (const name of ["Saved", "Comparison"]) {
    await page
      .locator("article")
      .filter({ has: page.getByRole("heading", { name, exact: true }) })
      .last()
      .getByRole("button", { name: "Remove", exact: true })
      .click();
    await button("Add to " + name)
      .first()
      .waitFor();
  }
  step = "introduction";
  const introduce = page
    .locator("form")
    .filter({ has: button("Send introduction") })
    .first();
  await introduce.locator('input[name="title"]').fill("Developer role");
  await introduce
    .locator('textarea[name="message"]')
    .fill("Private introduction for the audit fixture");
  page.once("dialog", (d) => d.accept());
  await button("Send introduction").first().click();
  await button("Withdraw").first().waitFor();
  process.stdout.write("\nB16:sent\n");
  step = "comparison ceiling";
  if ((await read()) !== "full") throw Error();
  await page.reload();
  const comparison = page
    .locator("article")
    .filter({
      has: page.getByRole("heading", { name: "Comparison", exact: true }),
    })
    .last();
  const members = comparison.getByRole("button", {
    name: "Remove",
    exact: true,
  });
  await members.nth(3).waitFor();
  const rejected = page.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().endsWith("/collections"),
  );
  await button("Add to Comparison").first().click();
  if ((await rejected).status() !== 409) throw Error();
  step = "hidden displacement";
  process.stdout.write("\nB16:hidden\n");
  if ((await read()) !== "reduced") throw Error();
  await page.reload();
  await members.nth(2).waitFor();
  if ((await members.count()) !== 3) throw Error();
  await button("Add to Comparison").first().click();
  await members.nth(3).waitFor();
  process.stdout.write("\nB16:replaced\n");
  if ((await read()) !== "delivered") throw Error();
  await logout();
  await login();
  step = "recipient response";
  await page.goto(origin + "/workspace/settings");
  page.once("dialog", (d) => d.accept());
  await button("Accept").click();
  await page
    .getByText(/^accepted/)
    .first()
    .waitFor();
  step = "supersession";
  for (const [command, after] of [
    ["Withdraw consent", "Grant consent"],
    ["Grant consent", "Withdraw consent"],
  ]) {
    page.once("dialog", (d) => d.accept());
    await button(command).click();
    await button(after).waitFor();
    await page.getByText("No current introductions.").waitFor();
  }
  process.stdout.write("\nB16:withdrawn\n");
  if ((await read()) !== "excluded") throw Error();
  await logout();
  step = "remote membership loss";
  await login();
  await page.goto(origin + "/workspace/company");
  await page.getByRole("button", { name: /notice-recruit/ }).click();
  await button("Create collection").waitFor();
  if (process.env.B17_FOREGROUND) {
    await foreground(page, async () => {
      process.stdout.write("\nB16:revoke\n");
      if ((await read()) !== "removed") throw Error();
    });
  } else {
    const cover = await context.newPage();
    await cover.bringToFront();
    process.stdout.write("\nB16:revoke\n");
    if ((await read()) !== "removed") throw Error();
    await page.bringToFront();
    await cover.close();
    await page.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange")),
    );
  }
  await page.getByText("No active memberships.").waitFor();
  if (await button("Create collection").count()) throw Error();
  await logout();
  step = "governance fixtures";
  process.stdout.write("\nB16:work\n");
  const proposal = JSON.parse(await read());
  async function role(name) {
    await login();
    await button(name).waitFor();
    if ((await button(name).getAttribute("aria-pressed")) !== "true")
      await button(name).click();
    await page
      .locator('button[aria-pressed="true"]')
      .filter({ hasText: name })
      .waitFor();
  }
  const field = (name) => page.locator('[name="' + name + '"]').first();
  async function confirmAction(label, endpoint) {
    page.once("dialog", (d) => d.accept());
    const posted = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().endsWith(endpoint),
    );
    await button(label).first().click();
    const res = await posted;
    if (!res.ok()) {
      step += " status " + res.status();
      throw Error();
    }
    return res;
  }
  page.on("response", (r) => {
    if (r.url().startsWith(origin + "/api/v1/")) {
      last =
        r.request().method() +
        " " +
        new URL(r.url()).pathname.split("/").slice(0, 4).join("/") +
        " " +
        r.status();
    }
  });
  step = "sponsor draft";
  await role("Funder");
  step = "draft load";
  await page.goto(origin + "/bounties/create");
  await field("issueId").fill(proposal.issueId);
  for (const [name, v] of Object.entries(proposal.spec)) {
    if (name === "difficulty") await field(name).selectOption(v);
    else await field(name).fill(String(v));
  }
  await field("durationDays").fill("14");
  await field("rewardMinor").fill("2505");
  step = "draft save";
  await button("Save draft").click();
  const draft = page.getByRole("link", { name: proposal.spec.title });
  await draft.click();
  step = "conditional draft edit";
  await field("background").fill("Updated example");
  await button("Save draft").click();
  await draft.click();
  if ((await field("background").inputValue()) !== "Updated example")
    throw Error();
  step = "proposal";
  await confirmAction("Submit proposal", "/proposals");
  await page.waitForURL(origin + "/workspace/funder");
  await page.getByText("Review proposal").first().waitFor();
  await logout();
  step = "maintainer consent";
  await role("Maintainer");
  await page.goto(origin + "/workspace/maintainer");
  await page.getByText("Review proposal").first().click();
  await field("summary").fill("Documented decision");
  await field("findings").fill("Reviewed scope");
  await field("decision").selectOption("Granted");
  await confirmAction("Record decision", "/consent");
  await page.waitForEvent("load");
  await logout();
  step = "sponsor initiation";
  await role("Funder");
  await page.goto(origin + "/workspace/funder");
  await page.getByText("Review proposal").first().click();
  const funding = await confirmAction("Initiate simulated funding", "/funding");
  console.error("B17 funding HTTP", funding.status());
  const pending = await funding.json();
  if (pending.state !== "pending" || pending.amount.minorUnits !== 2756)
    throw Error();
  process.stdout.write("\nB16:" + pending.id + "\n");
  const bid = await read();
  step = "funding history";
  await page.reload();
  await page
    .getByText(/funding.*confirmed/i)
    .first()
    .waitFor();
  const chart = page.getByRole("slider", {
    name: /Inspect cumulative simulated USD by funding/,
  });
  await chart.focus();
  await page.keyboard.press("Home");
  if ((await chart.getAttribute("aria-valuenow")) !== "1") throw Error();
  await page.getByText("View funding data", { exact: true }).click();
  await page.getByRole("columnheader", { name: "Total USD" }).waitFor();
  await responsive("funder");
  await logout();
  step = "Hunter claim";
  await role("Hunter");
  await page.goto(origin + "/bounties/funded-" + bid);
  await page.getByText("Published specification").waitFor();
  await responsive("specification");
  await confirmAction("claim", "/participations");
  await button("withdraw").waitFor();
  for (const decision of ["changes", "accept"]) {
    step = "submission " + decision;
    await page.goto(origin + "/workspace/hunter");
    if (decision === "changes")
      await field("reference").fill("https://github.com/org/project/pull/7303");
    for (const key of ["summary", "docs", "tests"])
      await field(key).fill("Reviewed implementation");
    await button("Submit for review").click();
    await page
      .getByText(/Awaiting technical review/)
      .first()
      .waitFor();
    await logout();
    step = "technical " + decision;
    await role("Maintainer");
    await page.goto(origin + "/workspace/maintainer");
    await field("finding").fill("Compilation checked");
    if (decision === "accept") await responsive("maintainer");
    await page
      .locator('textarea[name="summary"]')
      .last()
      .fill("Independent review");
    if (decision === "accept") await field("compliant").check();
    await page.locator('select[name="decision"]').last().selectOption(decision);
    await confirmAction("Record review", "/reviews");
    await page.waitForEvent("load");
    await logout();
    await role("Hunter");
  }
  await page.goto(origin + "/workspace/hunter");
  await page.getByText(/Revision 2.*accepted/).waitFor();
  await responsive("hunter");
  process.stdout.write("\nB16:reviewed\n");
  if ((await read()) !== "unsettled") throw Error();
  step = "professional evidence";
  const ownerEvidence = page.waitForResponse(
    (r) => r.url().endsWith("/api/v1/me/profile") && r.ok(),
  );
  await page.goto(origin + "/workspace/settings");
  await page
    .getByText(/Contribution .*Limited evidence/)
    .first()
    .waitFor();
  const evidenceId = (await (await ownerEvidence).json()).card.work[0].id;
  await field("visible").check();
  await field("publish.history").check();
  await field("publish.passport").check();
  await button("Save publication").click();
  await publicLink.click();
  await page.getByRole("link", { name: "View Passport" }).click();
  await page.getByText(/Implement a useful adapter/).waitFor();
  step = "professional correction";
  process.stdout.write("\nB16:invalidate\nB16:" + evidenceId + "\n");
  if ((await read()) !== "invalidated") throw Error();
  const passportURL = page.url();
  for (const url of [passportURL, passportURL.replace(/\/passport$/, "")]) {
    await page.goto(url);
    await page
      .getByText(/Contribution .*Unrated/i)
      .first()
      .waitFor();
    await page
      .getByText(/Experience .*Unrated.*0/)
      .first()
      .waitFor();
    if (await page.getByText(/Implement a useful adapter/).count())
      throw Error();
  }
  step = "exclusive queue";
  await logout();
  process.stdout.write("\nB16:queue\n");
  const exclusive = await read();
  await role("Hunter");
  await page.goto(origin + "/bounties/funded-" + exclusive);
  for (const action of ["join", "leave", "join"]) {
    await confirmAction(action, "/participations");
    await button(action === "join" ? "leave" : "join").waitFor();
  }
  await page.getByText(/Position 1/).waitFor();
  process.stdout.write("\nB16:waiting\n");
  if ((await read()) !== "offered") throw Error();
  step = "reservation acceptance";
  await page.reload();
  await confirmAction("accept", "/participations");
  await button("withdraw").waitFor();
  process.stdout.write("\nB16:claimed\n");
  step = "open race limit";
  const race = await read();
  await page.goto(origin + "/bounties/funded-" + race);
  await page.getByText("limit", { exact: true }).waitFor();
  if (await button("claim").count()) throw Error();
  await page.goto(origin + "/bounties/funded-" + exclusive);
  await confirmAction("withdraw", "/participations");
  await page.waitForEvent("load");
  await page.goto(origin + "/bounties/funded-" + race);
  await confirmAction("claim", "/participations");
  await button("withdraw").waitFor();
  if (await button("join").count()) throw Error();
  await confirmAction("withdraw", "/participations");
  await page.waitForEvent("load");
  step = "reservation expiry";
  process.stdout.write("\nB16:expired\n");
  await page.goto(origin + "/bounties/funded-" + (await read()));
  await confirmAction("join", "/participations");
  await button("leave").waitFor();
  process.stdout.write("\nB16:joined\n");
  if ((await read()) !== "reserved") throw Error();
  await page.reload();
  await button("accept").waitFor();
  process.stdout.write("\nB16:elapsed\n");
  if ((await read()) !== "expired") throw Error();
  await page.reload();
  await page.getByRole("heading", { name: "Participation" }).waitFor();
  if (await button("accept").count()) throw Error();
  await logout();
  step = "funding exceptions";
  process.stdout.write("\nB16:exceptions\n");
  if ((await read()) !== "ready") throw Error();
  await role("Funder");
  await page.goto(origin + "/workspace/funder");
  for (const state of ["unknown", "failed", "confirmed"])
    await page
      .getByRole("heading", { name: new RegExp("funding.*" + state) })
      .first()
      .waitFor();
  await page.getByText(/check operational hold/).waitFor();
  step = "participant storage";
  if (
    await page.evaluate(() =>
      [...Object.keys(localStorage), ...Object.keys(sessionStorage)].some(
        (key) =>
          key.startsWith("mergebase.") &&
          !["mergebase.guest.references.v2", "mergebase.theme"].includes(key),
      ),
    )
  )
    throw Error();
  await logout();
  process.stdout.write("\nB16:governance\n");
  let grantedRequest;
  for (const decisions of [["Denied"], ["Granted", "Revoked"]]) {
    await role("Maintainer");
    await page.goto(origin + "/workspace/maintainer");
    for (const decision of decisions) {
      step = "independent " + decision;
      await page.getByText("Review proposal").first().click();
      await field("summary").fill("Documented decision");
      await field("findings").fill("Reviewed scope");
      await field("decision").selectOption(decision);
      if (decision === "Revoked") {
        await staleWrite(
          grantedRequest.url(),
          grantedRequest.headers()["if-match"],
          "Record decision",
          true,
        );
        await page.getByText("Review proposal").first().click();
        await page.getByText(/Maintainer consent .*Granted/).waitFor();
        await field("summary").fill("Documented decision");
        await field("findings").fill("Reviewed scope");
        await field("decision").selectOption(decision);
      }
      grantedRequest = (
        await confirmAction("Record decision", "/consent")
      ).request();
      await page.waitForEvent("load");
    }
    process.stdout.write("\nB16:decided\n");
    if ((await read()) !== "refused") throw Error();
    await logout();
  }
  step = "quarantine";
  const active = await read();
  await page.goto(origin + "/bounties/funded-" + active);
  await page.getByText(/Availability .*Available/).waitFor();
  process.stdout.write("\nB16:restrict\n");
  if ((await read()) !== "restricted") throw Error();
  await page.reload();
  await page.getByText(/Availability .*Restricted/).waitFor();
  if (await button("claim").count()) throw Error();
  step = "late review";
  process.stdout.write("\nB16:late\n");
  await role("Maintainer");
  await page.goto(origin + "/workspace/maintainer");
  await field("finding").fill("Compilation checked");
  await page
    .locator('textarea[name="summary"]')
    .last()
    .fill("Independent review");
  const lateDecision = page.locator('select[name="decision"]').last();
  await lateDecision.selectOption("changes");
  const late = page.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().endsWith("/reviews"),
  );
  page.once("dialog", (d) => d.accept());
  await button("Record review").click();
  if ((await late).status() !== 410) throw Error();
  await page
    .getByText(/Request rejected/)
    .first()
    .waitFor();
  step = "independent rejection";
  await lateDecision.selectOption("reject");
  await Promise.all([
    page.waitForEvent("load"),
    confirmAction("Record review", "/reviews"),
  ]);
  process.stdout.write("\nB16:rejected\n");
  if ((await read()) !== "retained") throw Error();
  step = "repository suspension";
  await logout();
  const discover = await read();
  await role("Funder");
  await page.goto(origin + "/marketplace?category=saved");
  const saved = page.locator('a[href="/issues/' + discover + '"]');
  await saved.first().click();
  await page.getByText("Recently viewed", { exact: true }).first().waitFor();
  process.stdout.write("\nB16:suspend\n");
  if ((await read()) !== "suspended") throw Error();
  await page.reload();
  await page
    .getByText("No longer available.", { exact: false })
    .first()
    .waitFor();
  for (const category of ["saved", "recent"]) {
    await page.goto(origin + "/marketplace?category=" + category);
    await page.getByText("No opportunities on this page.").waitFor();
    if (await saved.count()) throw Error();
  }
  summary();
} catch (error) {
  console.error(error.name, error.stack?.match(/b16-spring.mjs:\d+/)?.[0]);
  console.error("B16 browser failure at " + step + " " + last);
  process.exitCode = 1;
} finally {
  await browser?.close();
  for (const server of servers) {
    server.closeAllConnections();
    server.close();
  }
  await app.close();
  process.stdin.destroy();
}
