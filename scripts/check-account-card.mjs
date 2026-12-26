#!/usr/bin/env node
/* Optional accounts, end to end, in whichever mode the site was BUILT.

   Accounts are behind a build flag (src/_data/site.js: GT_ACCOUNTS=1).
   The flag exists so the site can be deployed before the account API is
   live, which makes the OFF build the one visitors actually get first --
   so it is checked as hard as the ON build, not treated as "nothing to
   test".

   The account has pages of its own under You since the quiet redesign
   (plans/quiet.md, the profiles board): /you/account/ is the sign-in
   page and the account, and Passkeys is one level down from it, at
   /you/account/passkeys/. Every control kept the id it had on the
   Account card of Settings, and this gate drives them where they are
   now. Settings keeps a short Account group that leads there.

   This gate reads the built settings page to see which build it is
   looking at, says so, and runs the matching half:

   OFF (the default build):
     A. No page carries the API tag, the Account group or the menu line,
        and none of the You pages is built.
     B. A browsing session requests no account code and nothing that
        looks like the API. "Accounts are off" has to mean the bytes are
        not there, not merely hidden.

   ON (built with GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791):
     This half starts the real Worker (`wrangler dev`, local D1 and R2 in
     a throwaway directory) and drives the real pages against it.
     C. An anonymous visitor's browser makes NO request to the API, on
        any page, with the account code loaded. This is the privacy
        promise the whole design hangs on.
     D. The provider buttons go to the API's /auth/login with a
        same-origin return path.
     E. Email sign-in: asking does not sign in; opening the link does not
        sign in (mail scanners open links); pressing the button does.
        The page then shows a generated handle, no token is readable by
        script, and the session survives a reload.
     F. The link works once, and the failure is explained on the page.
     G. New handle, sign out, sign out everywhere, delete account.
     H. None of it touches the profile data in the browser.
     J. Passkeys, with Chromium's stand-in authenticator: adding one
        lists it by the browser's name; signed out, it signs in to the
        same account with no name asked; removing one asks for the typed
        word. The account service's own tests (workers/api/test/
        passkey.test.ts) cover what it verifies and refuses.
     I. The sync part of the card, against an imitation of the API:
        each profile joins the account at sign-in and is listed under
        Profiles in your account with a switch (release 41c, 41c.1); a
        switch keeps keyboard focus while sync runs and when turned off
        by keyboard, which keeps the profile on the device only; a
        deleted profile's row goes; Sign out leaves focus on the card;
        and a sync module that cannot be fetched is said so, with Sync
        now trying again.

   OAuth with Google and GitHub cannot be driven from here without their
   consent screens; the state handling and the callback are covered by
   workers/api/test/state.test.ts.

   Usage: node scripts/check-account-card.mjs   (needs _site served on 8765)
          npm run account-card */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { storeDefault } from "./lib/stored-profile.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { QUARTERS_SHOWN } from "./lib/help-switch.mjs";
/* You's Gear rows: Your room's row only while site.quarters.shown is on (put away on December 20, 2026);
   while the room is away, Keyboards takes its row and opens the Shop at its Keyboards part (release 587). */
const ROOM_ROW = QUARTERS_SHOWN ? "/you/room/," : "/you/shop/#keyboards,";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? "  " + String(detail).slice(0, 300) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) die("_site/settings/index.html is missing. Build first: OG_SKIP=1 npm run build");

/* Read the API origin out of the built page. The minifier rewrites the tag
   freely -- it drops attribute quotes and puts `content` before `name`
   (<meta content=http://localhost:8791 name=gt-api>) -- so find the tag
   by its name and then read `content` from wherever it sits. An earlier
   version assumed the source order, matched nothing, and ran the OFF half
   against an ON build. */
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const settingsHtml = readFileSync(SETTINGS, "utf8");
const API = apiOf(settingsHtml);
const PAGES = ["/", "/practice/", "/settings/", "/stats/", "/lessons/", "/r/", "/menu/you/"];
/* With accounts on, the account's own pages too: signed out, they ask the API nothing. */
const YOU_PAGES = ["/you/account/", "/you/account/passkeys/", "/you/friends/", "/you/friends/people/", "/you/books/", "/you/rival/", "/you/page/"];

/* Is this URL the account API, or shaped like a call to it? */
const looksLikeApi = (u) => {
  try {
    const x = new URL(u);
    if (API && x.origin === new URL(API).origin) return true;
    return x.origin !== new URL(B).origin && /^\/(auth|sync)(\/|$)/.test(x.pathname);
  } catch { return false; }
};

const browser = await chromium.launch();

async function fetchText(path) {
  const r = await fetch(B + path);
  return r.ok ? r.text() : "";
}

/* ------------------------------------------------------------------ */
if (!API) {
  console.log(`\nThis build has accounts OFF (no gt-api tag on ${B}/settings/). Checking that off means absent.`);

  console.log("\n## A. No account markup in the built pages");
  for (const p of PAGES) {
    const html = await fetchText(p);
    chk(html.length > 500, `${p} was fetched`, `${html.length} bytes`);
    chk(!/gt-api/i.test(html), `${p} carries no API tag`);
    /* The You page's head is in both builds since release 41b (41b.4):
       your picture, level and streak, from this browser alone. */
    chk(!/account-card|data-account-line|data-account-root|signin-google|account-panel|you-boot|you-partner/i.test(html), `${p} carries no account markup`);
  }
  for (const p of ["/you/account/", "/you/account/passkeys/", "/you/friends/", "/you/friends/people/", "/you/books/", "/you/rival/", "/you/page/", "/camps/", "/camps/race/", "/camps/reading/"]) {
    chk((await fetch(B + p, { method: "HEAD" })).status === 404, `${p} is not built`);
  }

  console.log("\n## B. A browsing session loads no account code and calls nothing API-shaped");
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await ctx.newPage();
  const seen = [];
  page.on("request", (r) => seen.push(r.url()));
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const p of PAGES) {
    await page.goto(B + p, { waitUntil: "load" });
    await page.waitForTimeout(700);
  }
  chk(seen.length > 20, "the session really loaded pages (so an empty list below means something)", `${seen.length} requests`);
  const accountCode = seen.filter((u) => /\/assets\/js\/(account\.js|pages\/account-panel\.js|net\/api\.js|auth\/session\.js)/.test(u));
  chk(accountCode.length === 0, "no account module was requested", accountCode.slice(0, 3).join(" "));
  const apiCalls = seen.filter(looksLikeApi);
  chk(apiCalls.length === 0, "no request went to anything shaped like the account API", apiCalls.slice(0, 3).join(" "));
  chk(errors.length === 0, "no uncaught page errors", errors.slice(0, 2).join(" | "));
  await ctx.close();

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* ------------------------------------------------------------------ */
console.log(`\nThis build has accounts ON, with the API at ${API}.`);

let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. The ON half of this gate drives a LOCAL Worker and will not run against a\n` +
      `real API. Rebuild with: GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791 OG_SKIP=1 npm run build`);
}
const PORT = apiUrl.port || "80";

const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");

const stateDir = mkdtempSync(join(tmpdir(), "gt-api-"));
const wr = (args, opts = {}) => spawnSync(process.execPath, [WRANGLER, ...args], {
  cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, ...opts,
});

const mig = wr(["d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir]);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));

let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", PORT, "--persist-to", stateDir,
  // The Worker is set up as the Custom Domain api.guerillatype.com
  // (wrangler.jsonc), and wrangler dev would hand it requests addressed
  // there, which a local-mode Worker refuses (assertDevIsLocal). It sees
  // the address the page really uses instead.
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  // Emailed links come back to the page (the Worker also checks that the
  // origin is http:// and that the request arrived on localhost).
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" } });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });

/* wrangler dev runs workerd as a child. Killing only the parent leaves
   workerd holding the port on Windows, so take the whole tree. */
function stopApi() {
  try {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(api.pid), "/T", "/F"]);
    else api.kill("SIGTERM");
  } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });

async function waitForApi() {
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(`${API}/health`); if (r.ok) return true; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}
if (!(await waitForApi())) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

const HANDLE = /^[A-Z][a-z]+[A-Z][a-z]+\d{3}(-[a-f0-9]{4})?$/;

try {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  /* Sign-in asks once whether you are 13 or older (release 75, S.1 A); this browser has said yes. */
  await ctx.addInitScript(() => { try { localStorage.setItem("tt:age13", "yes"); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  let apiRequests = [];
  page.on("request", (r) => { if (looksLikeApi(r.url())) apiRequests.push(`${r.method()} ${new URL(r.url()).pathname}`); });

  const profilesNow = () => page.evaluate(() => localStorage.getItem("tt:profiles"));
  const sessionCache = () => page.evaluate(() => localStorage.getItem("tt:session.v1"));
  const cardState = () => page.evaluate(() => ({
    signedIn: !document.getElementById("account-signed-in").hidden,
    signedOut: !document.getElementById("account-signed-out").hidden,
    /* The handle is on Account; the Passkeys page has none. */
    handle: (document.getElementById("account-handle") || {}).textContent || "",
    /* The sign-in methods are rows, each In use or Not in use. */
    providers: [...document.querySelectorAll("#account-providers [data-provider]")].filter((r) => r.querySelector("[data-provider-state]").textContent === "In use").map((r) => r.querySelector(".glist__label").textContent).join(", "),
    text: document.querySelector("[data-account-root]").innerText,
    error: document.getElementById("account-error").hidden ? "" : document.getElementById("account-error").textContent,
    status: document.getElementById("account-status").hidden ? "" : document.getElementById("account-status").textContent,
  }));
  /* The account's page (it was the Account card on Settings). */
  const openSettings = async () => {
    await page.goto(B + "/you/account/", { waitUntil: "load" });
    await page.waitForSelector("[data-account-root]");
    await page.waitForTimeout(600);
  };
  const openPasskeys = async () => {
    await page.goto(B + "/you/account/passkeys/", { waitUntil: "load" });
    await page.waitForSelector("[data-account-root]");
    await page.waitForTimeout(600);
  };

  /* ---- C ---- */
  console.log("\n## C. An anonymous visitor's browser never contacts the API");
  let moduleLoaded = false;
  page.on("request", (r) => { if (/\/assets\/js\/account\.js/.test(r.url())) moduleLoaded = true; });
  for (const p of [...PAGES, ...YOU_PAGES]) {
    await page.goto(B + p, { waitUntil: "load" });
    await page.waitForTimeout(700);
  }
  chk(moduleLoaded, "the account code IS loaded in this build (so silence below is a decision, not an absence)");
  chk(apiRequests.length === 0, "and no request went to the API from any page", apiRequests.join(", "));
  // A marker somebody typed by hand costs exactly one request, which is refused.
  apiRequests = [];
  await page.goto(B + "/you/account/?auth=ok", { waitUntil: "load" });
  await page.waitForTimeout(900);
  chk(apiRequests.length === 1 && apiRequests[0] === "GET /auth/me", "a hand-typed ?auth=ok costs one refused request and nothing else", apiRequests.join(", "));
  chk(!(new URL(page.url()).searchParams.has("auth")), "and the marker is stripped from the address", page.url());
  chk((await cardState()).signedOut, "the card still shows signed out");
  chk((await sessionCache()) === null, "and nothing was cached");
  /* A visit stores no profile until the first save; H compares the
     stored profile before and after, so store this browser's Default. */
  chk((await profilesNow()) === null, "the visits stored no profile");
  await storeDefault(page);
  const profilesBefore = await profilesNow();

  /* ---- D ---- */
  console.log("\n## D. The provider buttons go to the API with a same-origin return path");
  for (const provider of ["google", "github"]) {
    await openSettings();
    let target = null;
    await page.route("**/auth/login**", (route) => { target = route.request().url(); route.abort(); });
    await page.click(`#signin-${provider}`);
    await page.waitForTimeout(500);
    await page.unroute("**/auth/login**");
    const u = target ? new URL(target) : null;
    chk(!!u && u.origin === apiUrl.origin && u.pathname === "/auth/login" && u.searchParams.get("provider") === provider && u.searchParams.get("redirect") === "/you/account/",
      `${provider}: /auth/login?provider=${provider}&redirect=/you/account/ on the API`, target || "no navigation");
  }

  /* ---- E ---- */
  console.log("\n## E. Email sign-in");
  const EMAIL = "gate-" + Date.now() + "@example.com";
  async function askForLink(email, make = true) {
    await openSettings();
    if (make) await page.click('#signin-which [data-signin="new"]');
    await page.fill("#signin-email", email);
    const [res] = await Promise.all([
      page.waitForResponse((r) => r.url() === `${API}/auth/email` && r.request().method() === "POST"),
      page.click("#signin-email-send"),
    ]);
    const body = await res.json();
    await page.waitForTimeout(300);
    return body;
  }
  async function follow(link) {
    await page.goto(link, { waitUntil: "load" });
    await Promise.all([page.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), page.click("button[type=submit]")]);
    await page.waitForSelector("[data-account-root]");
    await page.waitForTimeout(900);
  }

  // An empty box is refused on the page, without a request.
  await openSettings();
  apiRequests = [];
  await page.click("#signin-email-send");
  await page.waitForTimeout(300);
  chk(apiRequests.length === 0 && /email address/.test((await cardState()).error), "an empty address is refused on the page, with no request", (await cardState()).error);

  /* Sign in makes no account (release 953). */
  await page.goto((await askForLink("nobody-" + EMAIL, false)).devLink, { waitUntil: "load" });
  await Promise.all([page.waitForURL((u) => u.origin === new URL(B).origin && u.pathname === "/you/account/", { timeout: 20000 }), page.click("button[type=submit]")]);
  await page.waitForTimeout(900);
  const none = await cardState();
  chk(none.signedOut && /^No account uses that way of signing in\./.test(none.error), "Sign in with an address that has no account makes none, and the page says so", none.error);

  const asked = await askForLink(EMAIL);
  chk(asked.ok === true && typeof asked.devLink === "string", "the local Worker hands the link back (it only does on an http origin)", JSON.stringify(asked).slice(0, 120));
  let st = await cardState();
  chk(st.signedOut && /on its way/.test(st.status), "asking does not sign in; the page says a link is on its way", st.status);
  chk(!/account|exists|registered|no user/i.test(st.status.replace(EMAIL, "")), "and the message does not say whether the address has an account");
  const devShown = await page.evaluate(() => {
    const box = document.getElementById("account-devlink");
    const a = box && box.querySelector("a");
    return box && !box.hidden && a ? a.href : null;
  });
  chk(devShown === asked.devLink, "a local Worker's link is offered on the page, since nothing was emailed", devShown || "not shown");

  await page.goto(asked.devLink, { waitUntil: "load" });
  chk(new URL(page.url()).origin === apiUrl.origin && (await page.locator("button[type=submit]").count()) === 1, "the link opens a page with one button");
  chk((await page.locator("script").count()) === 0, "that page runs no script");
  await openSettings();
  chk((await cardState()).signedOut, "opening the link did not sign in (a mail scanner opening it spends nothing)");

  await follow(asked.devLink);
  st = await cardState();
  chk(st.signedIn && HANDLE.test(st.handle), "pressing the button signs in, and the name shown is a generated handle", st.handle);
  chk(!st.text.includes(EMAIL) && !/@/.test(st.text), "the page shows no email address", st.text.replace(/\s+/g, " ").slice(0, 120));
  chk(st.providers === "Email link", "and says how this account signs in: the email link is in use, Google and GitHub are not", st.providers);
  chk(/signed in/i.test(st.status), "the page says so", st.status);
  chk(!new URL(page.url()).search, "the address bar carries no marker", page.url());
  const firstHandle = st.handle;

  const cache = JSON.parse(await sessionCache());
  chk(cache && cache.user && cache.user.handle === firstHandle && Object.keys(cache).sort().join() === "expiresAt,lastVerifiedAt,user",
    "the cache holds a display profile and two timestamps", Object.keys(cache || {}).join());
  chk(!/token|secret|bearer/i.test(JSON.stringify(cache)), "and nothing token-shaped");
  chk(!/gt_session/.test(await page.evaluate(() => document.cookie)), "the session cookie is not readable by script");
  const cookies = await ctx.cookies(API);
  const sess = cookies.find((c) => c.name === "gt_session");
  chk(!!sess && sess.httpOnly && sess.sameSite === "Lax", "it is an HttpOnly, SameSite=Lax cookie on the API", sess ? `${sess.httpOnly} ${sess.sameSite}` : "missing");

  await page.goto(B + "/", { waitUntil: "load" });
  await page.waitForTimeout(700);
  /* Since release 200 the card at the top of your picture's menu says
     who is signed in: your codename, after your rank. */
  await page.click("#section-button-you");
  await page.waitForFunction((h) => (document.querySelector("[data-pm-name]") || {}).textContent.includes(h), firstHandle, { timeout: 8000 }).catch(() => {});
  const navLine = await page.evaluate(() => { const n = document.querySelector("[data-pm-name]"); return { text: n.textContent.trim(), visible: n.offsetParent !== null }; });
  chk(navLine.visible && navLine.text.includes(firstHandle), "the card of your picture's menu says who is signed in", JSON.stringify(navLine));
  await page.keyboard.press("Escape");

  /* The You page: who you are, then the rows to the account's pages. */
  /* Since release 125 the You page lists every link again, in rows
     under its groups' titles: the links are read from it, in order. */
  const youPage = async () => {
    await page.goto(B + "/menu/you/", { waitUntil: "load" });
    await page.waitForTimeout(700);
    return youRead();
  };
  const youRead = () => {
    return page.evaluate(() => {
      const vis = (e) => !!e && e.offsetParent !== null;
      const h = document.querySelector("[data-you-head]");
      return {
        head: vis(h), disc: h ? h.querySelector("[data-you-disc]").textContent : "", pic: h ? h.querySelector("[data-you-disc]").dataset.pic || "" : "", handle: h ? h.querySelector("[data-you-handle]").textContent : "",
        signin: [...document.querySelectorAll(".you-head-signin a")].filter(vis).map((a) => `${a.textContent.replace(/\s+/g, " ").trim()} ${a.getAttribute("href")}`).join(),
        /* The You pages, and the Assembly at /board/ (release 47). */
        rows: [...document.querySelectorAll("main .glist__group a.glist__row")].filter(vis).map((a) => a.getAttribute("href")).filter((x) => x.startsWith("/you/") || x === "/board/").join(),
      };
    });
  };
  let you = await youPage();
  /* Release 151: a profile that never chose shows the default picture
     where the handle's first letter used to be. */
  chk(you.head && you.pic === "mark" && you.handle === firstHandle, "signed in, the You page opens with a disc holding your picture (the default one, release 151), and the handle", JSON.stringify(you));
  /* Inbox first (release 35, plans/boards.md, R1). */
  chk(you.signin === "" && you.rows === "/you/inbox/,/you/messages/,/board/,/you/missions/,/you/progress-link/,/you/friends/,/you/friends/discover/,/you/books/,/you/page/,/you/pinned/,/you/collections/,/you/picture/,/you/shop/,/you/items/," + ROOM_ROW + "/you/trades/,/you/account/", "and lists, in the groups of release 76, on its own page again since release 125, Inbox, Messages, Feedback (Feedback until 22 November 2026), Share my progress, Friends, Discover (release 203), Books together, Your public page, Pinned, Your collections, Your picture, then Gear: the Shop, your items, your room (Keyboards while the room is away) and Trades, and Account (Your rival moved to Compete), with no Sign in row", JSON.stringify(you));

  await openSettings();
  st = await cardState();
  chk(st.signedIn && st.handle === firstHandle, "the session survives a reload");

  /* ---- F ---- */
  console.log("\n## F. A link works once");
  await page.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([page.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), page.click("button[type=submit]")]);
  /* The account service sends the reason to /settings/, which sends it on to the sign-in page. */
  await page.waitForSelector("[data-account-root]", { timeout: 15000 });
  await page.waitForTimeout(700);
  st = await cardState();
  chk(new URL(page.url()).pathname === "/you/account/" && /expired or was already used/.test(st.error), "the second use is refused, and the sign-in page explains", `${page.url()} ${st.error}`);
  chk(!new URL(page.url()).search, "the reason is stripped from the address so a refresh does not replay it", page.url());
  chk(st.signedIn && st.handle === firstHandle, "the existing session is not disturbed");

  /* ---- J ---- */
  console.log("\n## J. Passkeys: add one, sign in with it, remove it");
  {
    /* Chromium's own stand-in authenticator: a passkey kept on the
       device, with the person always confirmed. */
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("WebAuthn.enable");
    await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
    const pk = () => page.evaluate(() => ({
      status: document.getElementById("passkeys-status").textContent,
      rows: [...document.querySelectorAll("#passkeys-list li")].map((li) => li.textContent.trim()),
      add: (() => { const b = document.getElementById("passkey-add"); return !!b && b.offsetParent !== null && !b.disabled; })(),
      signIn: (() => { const b = document.getElementById("signin-passkey"); return !!b && b.offsetParent !== null; })(),
      about: document.getElementById("passkeys-about").textContent.replace(/\s+/g, " "),
    }));
    await openPasskeys();
    await page.waitForFunction(() => /^No passkeys yet\.$/.test(document.getElementById("passkeys-status").textContent), null, { timeout: 10000 }).catch(() => {});
    let k = await pk();
    chk(k.status === "No passkeys yet." && k.rows.length === 0 && k.add, "signed in, the card says there are no passkeys and offers Add a passkey", JSON.stringify(k).slice(0, 200));
    const workerMax = Number((readFileSync(join(ROOT, "workers", "api", "src", "auth", "passkey.ts"), "utf8").match(/MAX_PASSKEYS = (\d+)/) || [])[1]);
    /* What is kept about a passkey left the sheet in release 41a, part 2
       (plans/boards.md, 41a.4): the privacy page keeps it, and
       check-share-copy holds that it does. The limit stays. */
    chk(workerMax > 0 && k.about.includes(`An account holds up to ${workerMax}.`) && !/Its id and public key/.test(k.about), "the sheet says the limit the account service holds, and leaves what is kept to the privacy page", String(workerMax));
    await page.click("#passkey-add");
    await page.waitForFunction(() => document.querySelectorAll("#passkeys-list li").length === 1, null, { timeout: 15000 }).catch(() => {});
    k = await pk();
    st = await cardState();
    chk(k.rows.length === 1 && /^Chrome on Linux\s*Added [A-Z][a-z]+ \d{1,2}, \d{4} · not used yet\s*Remove$/.test(k.rows[0]) && k.status === `1 of ${workerMax} passkeys.`, "Add a passkey lists it, named from the browser, with the day it was added", `${k.status} | ${k.rows[0]}`);
    chk(/passkey is added/.test(st.status), "and the page says so", st.status);
    await openSettings();
    const count = await page.evaluate(() => document.querySelector("#account-passkeys [data-passkey-count]").textContent);
    chk(count === "1", "on Account, the Passkeys row says how many there are", count);
    await page.click("#signout");
    await page.waitForTimeout(500);
    const signIn = await page.evaluate(() => { const b = document.getElementById("signin-passkey"); return !!b && b.offsetParent !== null; });
    chk((await cardState()).signedOut && signIn, "signed out, the sign-in page offers Sign in with a passkey");
    apiRequests = [];
    await page.click("#signin-passkey");
    await page.waitForFunction(() => !document.getElementById("account-signed-in").hidden, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    st = await cardState();
    chk(st.signedIn && st.handle === firstHandle && /signed in/i.test(st.status), "the passkey signs in to the same account, with no name asked", `${st.handle} | ${st.status} | ${st.error}`);
    chk(apiRequests.slice(0, 3).join(", ") === "POST /auth/passkey/options, POST /auth/passkey, GET /auth/me", "by three requests: the challenge, the answer, and who this is", apiRequests.slice(0, 5).join(", "));
    const sess2 = (await ctx.cookies(API)).find((c) => c.name === "gt_session");
    chk(!!sess2 && sess2.httpOnly && sess2.sameSite === "Lax", "the session is the same HttpOnly cookie as any other sign-in");
    await openPasskeys();
    await page.waitForFunction(() => /last used/.test(document.getElementById("passkeys-list").textContent), null, { timeout: 10000 }).catch(() => {});
    k = await pk();
    chk(k.rows.length === 1 && /· last used [A-Z][a-z]+ \d{1,2}, \d{4}/.test(k.rows[0]), "the list says when it was last used", k.rows[0]);
    await page.click("#passkeys-list [data-passkey-remove]");
    await page.waitForSelector("dialog[open] [data-ok]", { timeout: 10000 });
    await page.waitForFunction(() => { const i = document.querySelector("dialog[open] [data-typed-input]"); return !!i && !!i.dataset.word && i.offsetParent !== null; }, null, { timeout: 5000 }).catch(() => {});
    const ask = await page.evaluate(() => { const d = document.querySelector("dialog[open]"); const box = d.querySelector("[data-typed]:not([hidden]) [data-typed-input]"); const ok = d.querySelector("[data-ok]"); return { word: box ? box.dataset.word : null, off: ok.disabled || ok.getAttribute("aria-disabled") === "true", text: d.textContent.replace(/\s+/g, " ") }; });
    chk(ask.word === "delete" && ask.off && /for good/.test(ask.text), "Remove asks for the typed word first, and says it is for good", JSON.stringify(ask).slice(0, 160));
    await confirmOk(page, "dialog[open] [data-ok]");
    await page.waitForFunction(() => /^No passkeys yet\.$/.test(document.getElementById("passkeys-status").textContent), null, { timeout: 10000 }).catch(() => {});
    k = await pk();
    st = await cardState();
    chk(k.rows.length === 0 && k.status === "No passkeys yet." && /passkey is removed/.test(st.status) && st.signedIn, "the passkey is removed, and the session stays", `${k.status} | ${st.status}`);
    await cdp.detach().catch(() => {});
  }

  /* ---- G ---- */
  console.log("\n## G. New handle, sign out, sign out everywhere, delete");
  await openSettings();
  await page.click("#account-reroll");
  await page.waitForFunction((old) => document.getElementById("account-handle").textContent !== old, firstHandle, { timeout: 10000 }).catch(() => {});
  st = await cardState();
  chk(HANDLE.test(st.handle) && st.handle !== firstHandle, "New handle gives another generated one", `${firstHandle} -> ${st.handle}`);
  const secondHandle = st.handle;
  await openSettings();
  chk((await cardState()).handle === secondHandle, "and it sticks across a reload");

  await page.click("#signout");
  await page.waitForTimeout(500);
  st = await cardState();
  chk(st.signedOut && (await sessionCache()) === null, "Sign out ends the session here and clears the cache");
  apiRequests = [];
  await openSettings();
  chk((await cardState()).signedOut && apiRequests.length === 0, "and the next visit is anonymous again: signed out, no API request", apiRequests.join(", "));
  you = await youPage();
  chk(!you.head && you.signin === "Sign in /you/account/" && you.rows === "/you/messages/,/board/,/you/missions/,/you/progress-link/,/you/pinned/,/you/collections/,/you/picture/,/you/shop/,/you/items/," + ROOM_ROW + "/you/trades/" && apiRequests.length === 0, "signed out, the You page has one quiet Sign in row in place of the header and the account's rows (Messages, Feedback, Share my progress, Pinned, Your collections, Your picture and Gear, which need no account, stay), and asks the API nothing", JSON.stringify(you));
  await openSettings();
  const meAfterSignout = await page.evaluate(async (api) => (await fetch(api + "/auth/me", { credentials: "include" })).status, API);
  chk(meAfterSignout === 401, "the server agrees the session is gone", String(meAfterSignout));

  // Two sessions for the same account, then end them all from one.
  const other = await browser.newContext({ serviceWorkers: "block" });
  const otherPage = await other.newPage();
  const second = await askForLink(EMAIL);
  await otherPage.goto(second.devLink, { waitUntil: "load" });
  await Promise.all([otherPage.waitForURL((u) => u.origin === new URL(B).origin), otherPage.click("button[type=submit]")]);
  const third = await askForLink(EMAIL);
  await follow(third.devLink);
  chk((await cardState()).handle === secondHandle, "signing in again reaches the same account", (await cardState()).handle);
  await page.click("#signout-all");
  await page.waitForSelector("dialog[open] [data-ok]", { timeout: 10000 });
  await confirmOk(page, "dialog[open] [data-ok]");
  await page.waitForTimeout(700);
  chk((await cardState()).signedOut, "Sign out everywhere signs this browser out");
  const otherStatus = await otherPage.evaluate(async (api) => (await fetch(api + "/auth/me", { credentials: "include" })).status, API);
  chk(otherStatus === 401, "and ends the session in the other browser too", String(otherStatus));
  await other.close();

  // That address has now been sent three links in a few minutes, which
  // is the limit. A fourth is not sent, and nothing on the page says so:
  // the reply is the one every address gets.
  const throttled = await askForLink(EMAIL);
  chk(throttled.ok === true && !("devLink" in throttled), "a fourth link for one address in fifteen minutes is not sent", JSON.stringify(throttled));
  chk(/on its way/.test((await cardState()).status), "and the page says exactly what it says when one is", (await cardState()).status);

  const EMAIL_B = "gate-b-" + Date.now() + "@example.com";
  const fourth = await askForLink(EMAIL_B);
  await follow(fourth.devLink);
  const idBefore = await page.evaluate(async (api) => (await (await fetch(api + "/auth/me", { credentials: "include" })).json()).user.id, API);
  await page.click("#account-delete");
  await page.waitForSelector("dialog[open] [data-ok]", { timeout: 10000 });
  const warning = await page.evaluate(() => document.querySelector("dialog[open]").textContent);
  chk(/cannot be undone/.test(warning) && /this browser is not touched/.test(warning), "Delete account warns that it is permanent and leaves the browser copy alone");
  await confirmOk(page, "dialog[open] [data-ok]");
  await page.waitForTimeout(900);
  st = await cardState();
  chk(st.signedOut && /has been deleted/.test(st.status) && (await sessionCache()) === null, "the account is deleted and the page says so", st.status);
  const fifth = await askForLink(EMAIL_B);
  await follow(fifth.devLink);
  const idAfter = await page.evaluate(async (api) => (await (await fetch(api + "/auth/me", { credentials: "include" })).json()).user.id, API);
  chk(idBefore && idAfter && idBefore !== idAfter, "signing in afterwards makes a NEW account: the old one is really gone", `${idBefore} -> ${idAfter}`);

  /* ---- H ---- */
  console.log("\n## H. None of it touched the profile data in this browser");
  // Sync adds its bookkeeping (`sync`) to a profile that joins an account;
  // the data a person typed is what must be untouched.
  const data = (json) => JSON.stringify(JSON.parse(json || "[]").map(({ sync, ...rest }) => rest));
  chk(data(await profilesNow()) === data(profilesBefore) && !!profilesBefore, "the profile data is byte-for-byte what it was before the first sign-in");
  chk(errors.length === 0, "no uncaught page errors", errors.slice(0, 2).join(" | "));

  await ctx.close();

  /* ---- I ---- */
  console.log("\n## I. Profiles in your account, from the keyboard (an imitation API, so the profiles can be set up)");
  {
    const mock = await browser.newContext({ serviceWorkers: "block" });
    /* Sign-in asks once whether you are 13 or older (release 75, S.1 A); this browser has said yes. */
    await mock.addInitScript(() => { try { localStorage.setItem("tt:age13", "yes"); } catch {} });
    const mp = await mock.newPage();
    const mErrors = [];
    mp.on("pageerror", (e) => mErrors.push(String(e)));
    const USER = { id: "u-mock", handle: "MockHandle123", email: "mock@example.com", providers: ["email"] };
    const cors = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true", "Content-Type": "application/json" };
    const mockCalls = [];
    await mock.route((u) => u.origin === apiUrl.origin, async (route) => {
      const r = route.request();
      const path = new URL(r.url()).pathname;
      if (r.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } });
      mockCalls.push(`${r.method()} ${r.url().slice(apiUrl.origin.length)}`);
      const ok = (o) => route.fulfill({ status: 200, headers: cors, body: JSON.stringify(o) });
      if (path === "/auth/me") return ok({ user: USER, expiresAt: new Date(Date.now() + 86400000).toISOString() });
      if (path === "/sync" && r.method() === "GET") return ok({ profiles: [], deleted: [], rev: "" });
      if (path.startsWith("/sync/")) return ok({ ok: true });
      if (path === "/me/public") return ok({ public: false });
      if (path === "/friends") return ok({ following: [], followers: [] });
      if (path === "/blocks") return ok({ blocked: [] });
      if (path === "/auth/passkeys") return ok({ passkeys: [], max: 10 });
      if (path === "/auth/logout") return ok({ ok: true });
      return route.fulfill({ status: 404, headers: cors, body: "{}" });
    });
    // Two profiles with work in them, never in this account. A visit
    // stores no profile until the first save, so the page's Default is
    // stored first, as any first save would.
    await mp.goto(B + "/you/account/", { waitUntil: "load" });
    await storeDefault(mp);
    await mp.evaluate((user) => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      const worked = (p, name) => ({ ...p, name, lifetime: { ...p.lifetime, sessions: 2 }, sessions: [{ id: name + "-s1", at: "2026-10-01T10:00:00.000Z", wpm: 40 }] });
      const second = { ...ps[0], id: "0f0f0f0f-0000-4000-8000-000000000002" };
      localStorage.setItem("tt:profiles", JSON.stringify([worked(ps[0], "Home"), worked(second, "Work")]));
      localStorage.setItem("tt:session.v1", JSON.stringify({ user, expiresAt: new Date(Date.now() + 86400000).toISOString(), lastVerifiedAt: new Date().toISOString() }));
    }, USER);
    const rows = () => mp.evaluate(() => [...document.querySelectorAll("#sync-profiles li")].map((li) => ({ id: li.dataset.id, text: li.textContent.trim(), on: li.querySelector("input").checked })));
    const focusIs = () => mp.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return "body";
      const li = a.closest && a.closest("#sync-profiles li");
      return (a.id ? "#" + a.id : a.tagName.toLowerCase()) + (li ? ` in ${li.dataset.id}` : "") + ` "${(a.getAttribute("aria-label") || a.textContent).trim()}"`;
    });
    const settle = async () => {
      await mp.waitForFunction(() => !/Syncing|Checking/.test(document.getElementById("sync-status").textContent), null, { timeout: 10000 }).catch(() => {});
      await mp.waitForTimeout(300);
    };
    await mp.goto(B + "/you/account/", { waitUntil: "load" });
    await mp.waitForFunction(() => document.querySelectorAll("#sync-profiles li").length === 2, null, { timeout: 10000 }).catch(() => {});
    await settle();
    let r = await rows();
    chk(r.length === 2 && r.every((x) => x.on) && await mp.evaluate(() => !document.getElementById("sync-profiles-group").hidden), "both profiles are listed under Profiles in your account, switched on", JSON.stringify(r));
    const status = await mp.evaluate(() => document.getElementById("sync-status").textContent);
    chk(/2 uploaded/.test(status) && mockCalls.filter((c) => c.startsWith("PUT /sync/")).length === 2, "both joined the account at sign-in, unasked", status + " | " + mockCalls.filter((c) => /sync/.test(c)).join(", "));
    chk(await mp.evaluate(() => [...document.querySelectorAll("#sync-profiles input")].every((i) => !i.disabled && i.getAttribute("aria-label") && i.closest("label"))), "each switch is a labeled checkbox inside its row's label");

    // A keyboard user is on a switch when the sync state changes.
    await mp.focus("#sync-profiles li:nth-child(2) input");
    const before = await focusIs();
    await mp.evaluate(() => document.getElementById("sync-now").click());
    await settle();
    chk((await focusIs()) === before && before !== "body", "a sync running underneath does not take the focus off the switch", `${before} -> ${await focusIs()}`);

    // Switching one off by keyboard: it says so, and focus stays with it.
    await mp.focus("#sync-profiles li:nth-child(1) input");
    const firstId = await mp.evaluate(() => document.querySelector("#sync-profiles li").dataset.id);
    await mp.keyboard.press("Space");
    await settle();
    r = await rows();
    const one = r.find((x) => x.id === firstId);
    chk(!!one && !one.on && /On this device only/.test(one.text), "Space turns it off, and its row says On this device only", JSON.stringify(one));
    chk((await focusIs()).includes(`in ${firstId}`), "focus stays on that profile's switch", await focusIs());
    chk(await mp.evaluate((id) => JSON.parse(localStorage.getItem("tt:profiles")).find((p) => p.id === id).sync.mode === "local", firstId), "the profile is kept on this device only");
    chk(mockCalls.some((c) => c.startsWith(`DELETE /sync/${firstId}?`) && /kept=1/.test(c)), "and it leaves the account, kept rather than deleted", mockCalls.filter((c) => c.startsWith("DELETE")).join(", "));

    // The other profile is deleted elsewhere on the page.
    const otherId = "0f0f0f0f-0000-4000-8000-000000000002";   // "Work"
    await mp.evaluate(async (id) => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles")).filter((p) => p.id !== id);
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
      window.dispatchEvent(new CustomEvent("gt:profile-deleted", { detail: { id } }));
    }, otherId);
    await mp.waitForTimeout(200);
    r = await rows();
    chk(r.length === 1 && r[0].id !== otherId, "a profile deleted elsewhere on the page is taken off the list", JSON.stringify(r));

    // Signing out from the keyboard leaves focus on the card.
    await mp.focus("#signout");
    await mp.keyboard.press("Enter");
    await mp.waitForFunction(() => !document.getElementById("account-signed-out").hidden, null, { timeout: 10000 }).catch(() => {});
    await mp.waitForTimeout(200);
    chk((await focusIs()).startsWith("#you-title"), "after Sign out, focus is on the page's heading, not lost", await focusIs());

    // The sync code cannot be fetched.
    await mp.evaluate((user) => localStorage.setItem("tt:session.v1", JSON.stringify({ user, expiresAt: new Date(Date.now() + 86400000).toISOString(), lastVerifiedAt: new Date().toISOString() })), USER);
    await mp.route("**/assets/js/sync/engine.js*", (route) => route.abort());
    await mp.goto(B + "/you/account/", { waitUntil: "load" });
    await mp.waitForTimeout(1500);
    const stuck = await mp.evaluate(() => document.getElementById("sync-status").textContent);
    chk(/could not start/.test(stuck) && !/Checking/.test(stuck), "when the sync code cannot be loaded, the card says so instead of 'Checking your account...' for ever", stuck);
    await mp.unroute("**/assets/js/sync/engine.js*");
    await Promise.all([mp.waitForNavigation({ waitUntil: "load", timeout: 10000 }).catch(() => {}), mp.click("#sync-now")]);
    await mp.waitForTimeout(800);
    await settle();
    const retried = await mp.evaluate(() => document.getElementById("sync-status").textContent);
    chk(!/could not start/.test(retried) && /Synced/.test(retried), "and Sync now reloads the page, which tries again", retried);
    chk(mErrors.length === 0, "no uncaught page errors", mErrors.slice(0, 2).join(" | "));
    await mock.close();
  }
} catch (e) {
  chk(false, "the run completed without throwing", String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
  // The request lines are what say where it stopped: which call the
  // page made last, and what the Worker answered.
  const reqs = apiLog.split(/\r?\n/).filter((l) => /\[wrangler:info\]\s+(GET|POST|PUT|DELETE|OPTIONS)\s/.test(l)).slice(-12);
  for (const l of reqs) console.log("     " + l.replace(/\x1b\[[0-9;]*m/g, "").trim());
} finally {
  await browser.close();
  stopApi();
}

console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
