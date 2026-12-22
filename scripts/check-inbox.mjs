#!/usr/bin/env node
/* The inbox, race notices, reactions, runs sent to a friend and duels
   (release 35; plans/boards.md, R1 to R10), the site side, in a real
   browser, in whichever mode the site was BUILT (read from the gt-api
   tag, as check-social.mjs does). The account service's own rules
   (limits, expiry, blocking, what a notice may hold) are tested in
   workers/api/test/inbox.test.ts.

   Accounts OFF:
     O. /you/inbox/ is not built; no page has a dot, a count or a link to
        the inbox; a finished run's More has no Send to a friend; the
        privacy page says nothing of an inbox.

   Accounts ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>),
   against the real Worker started here with a throwaway local D1:
     S. Signed out: the You page hides the Inbox row with the account's
        rows, no dot shows, and nothing asks the account service about
        an inbox.
     R. A race notice. A turns on their public page and types a run; its
        link names A. B races it on /r/ and sees "Tell A" at the end;
        nothing is sent until B presses it. A sees the dot on the Menu
        button (the You tab's until release 125, when You's links moved
        into the phone menu) and the header's You button, "1 new" beside Inbox, and the notice
        from "Someone" (they are not friends); opening the inbox clears
        the dot. Once A and B are friends, B's next notice names B.
     X. Reactions: on from the start, as every switch on the Inbox page
        is (the owner, 23 November 2026); A reacts "Nice run." and B's
        inbox shows it.
     D. A duel: Duel is in a friend's sheet on Friends, and opens the
        new-duel sheet (release 58), the handicap off; B turns Duels off,
        and A is told; with Duels on again, Send duel opens the duel at once,
        A types it, B gets the ask, types it, and both inboxes hold the
        result.
     F. A run sent to a friend (the button left More in release 402):
        More has no Send to a friend; B has Runs from friends on; A sends
        the run through the account service; B's inbox has the run, with
        Race.
     A. Asks: a group invitation, an ask to be study partners and an ask
        to type a book together each show in the inbox with Open, and go
        once answered (15 November 2026).
     G. Books together (41d): the book's line sits in the column of its
        head and page; a run of the book stopped partway sends the
        chapter, which the friend sees and the line says; Start a book
        together offers every book of the library, the ones typed in
        first.
     N. Open duels (release 403; plans/duels-and-live-races.md, D2): the
        words of the two new notices, "CedarHeron219 took your duel: 91
        wpm to your 87 wpm." with Rematch and Add friend (none for a
        friend) and "4 more people took your duel. CedarHeron219 is
        fastest." with Open; the closing notice's Make another when
        nobody took it; Rematch asks the service for a duel with the
        taker and goes to it. The source is read always; the rows are
        drawn in a browser from an inbox this gate answers itself, and
        the Settings switch Rematches from people I dueled is on the
        page and says so on the privacy page.
     B. B blocks A: nothing from A is left in B's inbox.
     M. The Field Post is a plain mail list (the Apple way, family H):
        each dispatch a row, who it is from, the subject and a quiet
        time at the right, unread marked by weight; a press opens the
        dispatch and its actions under the row. Every row is opened
        before its actions are pressed.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-inbox.mjs
   (with accounts on, use localhost, not 127.0.0.1, so cookies stick). */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { settled } from "./lib/settled.mjs";
import { gateWorkerConfig } from "./lib/gate-worker-config.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

/* N, the source (release 403): read always, with or without a build. */
console.log("## N. Open duel notices (the source)");
{
  const rd = (f) => readFileSync(join(ROOT, f), "utf8");
  const page = rd("src/assets/js/pages/inbox-page.js");
  chk(/took your duel: \$\{speed\(d\.wpm\)\} to your \$\{speed\(d\.theirs\)\}\./.test(page), "the first take reads \"CedarHeron219 took your duel: 91 wpm to your 87 wpm.\", with the page's own speed()");
  chk(/\$\{m\} more \$\{m === 1 \? "person" : "people"\} took your duel\./.test(page) && /\$\{d\.best\.handle\} is fastest\./.test(page), "the gathered one reads \"4 more people took your duel. CedarHeron219 is fastest.\", and \"1 more person\"");
  chk(/action\("Rematch", "rematch"[\s\S]{0,900}rematchOpenDuel\(n\.openDuel, them\)/.test(page) && /action\("Add friend", "addfriend"/.test(page) && /if \(!n\.from\) \{/.test(page), "Rematch and Add friend, and Add friend only for someone who is not a friend");
  chk(/action\("Make another", "another", \{ href: "\/d\/"/.test(page), "the closing notice has Make another");
  const priv = rd("src/privacy.md");
  chk(/\*\*Rematches from people I dueled\.\*\* It starts on: while Rematches from people I dueled is on[^\n]*Turn it off, in Settings under Privacy, and only friends can ask\./.test(priv), "the privacy page says what Rematches from people I dueled does and how to turn it off");
  chk(/label: "Rematches from people I dueled"/.test(rd("src/assets/js/util/settings-copy.js")) && /row\.toggle\("privacy-rematch-any"/.test(rd("src/_includes/partials/settings/privacy.njk")), "Settings, under Privacy, has the switch");
}

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) die("_site/settings/index.html is missing. Build first.");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(SETTINGS, "utf8"));
const browser = await chromium.launch();
/* INBOX_SHOTS=<folder> saves a picture at each step, for a person to look at. */
const SHOTS = process.env.INBOX_SHOTS || "";
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, name + ".png") }).catch(() => {}); };
const errors = [];

/* The test is drawn before its engine is up: wait for the engine to
   hold the text, not a fixed 300 ms (task/faster-gates). */
const engineUp = (page) => page.waitForFunction(() => !!window.__tt && typeof window.__tt.target === "string" && window.__tt.target.length > 0, null, { timeout: 20000 }).catch(() => {});
const surfaceText = (page) => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
async function typeRun(page, url) {
  await page.goto(B + url, { waitUntil: "load" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await engineUp(page);
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  for (const ch of t) await page.keyboard.type(ch, { delay: 90 + Math.floor(Math.random() * 60) });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  return t;
}
async function openMore(page) {
  await page.click("#tt-card-more");
  await page.waitForSelector("#tt-card-menu:not([hidden])", { timeout: 5000 });
}

/* ================================================================ off */
if (!API) {
  console.log("## O. Accounts off: no inbox anywhere");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  const res = await page.request.get(B + "/you/inbox/");
  chk(res.status() === 404, "/you/inbox/ is not built", String(res.status()));
  chk(!existsSync(join(ROOT, "_site", "you", "inbox", "index.html")), "and there is no file for it");
  for (const url of ["/", "/menu/you/", "/stats/"]) {
    await page.goto(B + url, { waitUntil: "load" });
    const marks = await page.evaluate(() => ({
      dots: document.querySelectorAll("[data-notice-dot], [data-notice-count]").length,
      links: document.querySelectorAll('a[href="/you/inbox/"]').length,
    }));
    chk(marks.dots === 0 && marks.links === 0, `${url}: no dot, no count and no link to an inbox`, JSON.stringify(marks));
  }
  await typeRun(page, "/practice/?mode=words&words=10");
  chk(!(await page.$("#tt-send-friend")), "a finished run's More has no Send to a friend");
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  const priv = await page.evaluate(() => document.querySelector("main").textContent);
  chk(!/inbox/i.test(priv), "the privacy page says nothing of an inbox");
  /* Release 39: nor of groups, a friends feed, study partners or books
     typed together, and a book's page has no line for one. */
  chk(!/\b(groups?|camps?)\b|friends feed|study partner|books together|Share with friends/i.test(priv), "the privacy page says nothing of camps, a friends feed, study partners or books together");
  await page.goto(B + "/library/princess-of-mars/", { waitUntil: "load" });
  chk(!(await page.$("#book-together")), "a book's page has no line for typing it together");
  await page.goto(B + "/practice/?duel=abcdefgh1234", { waitUntil: "load" });
  await page.waitForSelector("#tt-duel:not([hidden])", { timeout: 15000 });
  chk(/not part of this version/.test(await page.textContent("#tt-duel")), "a duel's address says duels are not part of this version");
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ on */
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only.`);
}

console.log("## S. Signed out");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const asked = [];
  page.on("request", (r) => { if (r.url().startsWith(API) && /\/(inbox|duels)/.test(r.url())) asked.push(r.url()); });
  /* You's page, whose Messages group lists the Inbox again since
     release 125. */
  await page.goto(B + "/menu/you/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  const s = await page.evaluate(() => {
    const row = document.querySelector('.section-page #messages a.glist__row[href="/you/inbox/"]');
    /* The Inbox is the first row of You's first group, Messages. */
    const first = document.querySelector(".section-page > .glist:not(.you-head-signin) .glist__group a.glist__row");
    return {
      row: !!row, first: first && first.getAttribute("href"), shown: !!row && row.getClientRects().length > 0,
      dots: [...document.querySelectorAll("[data-notice-dot]")].filter((d) => !d.hidden).length,
    };
  });
  chk(s.row && s.first === "/you/inbox/", "the Inbox row is the first link of You's Messages, on You's page", JSON.stringify(s));
  chk(!s.shown, "signed out, it is hidden with the account's rows");
  chk(s.dots === 0, "and no dot shows");
  await page.goto(B + "/you/inbox/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  chk(await page.isVisible("#account-signed-out"), "/you/inbox/ signed out offers Sign in");
  chk(asked.length === 0, "nothing asked the account service about an inbox", asked.join(" "));
  await ctx.close();
}

const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-inbox-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const mig = spawnSync(process.execPath, [WRANGLER, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir],
  { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
/* The owner's account, for the welcome dispatch's P.S. (W, below): one
   row made here and named by OWNER_ACCOUNT, as the secret names the
   owner's account in production. */
const OWNER_ID = "gate-owner-0000-0000-000000000001", OWNER_HANDLE = "SteadyHeron007";
const seed = spawnSync(process.execPath, [WRANGLER, "d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
  `INSERT INTO users (id, email, handle, created_at, updated_at) VALUES ('${OWNER_ID}', 'owner@example.com', '${OWNER_HANDLE}', '2026-11-01T00:00:00.000Z', '2026-11-01T00:00:00.000Z')`],
  { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
if (seed.status !== 0) die("Could not make the owner's account:\n" + (seed.stdout || "") + (seed.stderr || ""));
/* The owner turns Duels on under What can reach you, as TODO.md asks. */
const seedPrefs = spawnSync(process.execPath, [WRANGLER, "d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
  `INSERT INTO inbox_prefs (user_id, race, reactions, runs, duels, at) VALUES ('${OWNER_ID}', 1, 0, 0, 1, '2026-11-01T00:00:00.000Z')`],
  { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
if (seedPrefs.status !== 0) die("Could not turn on the owner's Duels:\n" + (seedPrefs.stdout || "") + (seedPrefs.stderr || ""));
let apiLog = "";
/* The Worker runs with the social limit out of reach: this gate is one
   account doing an hour's use in minutes (lib/gate-worker-config.mjs). */
const gateConfig = gateWorkerConfig(ROOT);
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--config", gateConfig.path, "--port", apiUrl.port || "80", "--persist-to", stateDir,
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--var", `OWNER_ACCOUNT:${OWNER_ID}`,
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try { api.kill("SIGTERM"); } catch {}
  gateConfig.remove();
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { up = (await fetch(`${API}/health`)).ok; } catch {}
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

async function signIn(p, email) {
  await p.goto(B + "/you/account/", { waitUntil: "load" });
  const asked = await p.evaluate(async ([apiBase, address]) => {
    const r = await fetch(apiBase + "/auth/email", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, redirect: "/you/account/" }),
    });
    return r.json();
  }, [API, email]);
  if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
  await p.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([p.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
  await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
}
const apiCall = (p, method, path, body) => p.evaluate(async ([apiBase, m, pth, b]) => {
  const r = await fetch(apiBase + pth, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}, [API, method, path, body]);
/* The rows of the Field Post, the welcome dispatch left out: W checks
   it, and every other step counts only what that step sent. */
async function inboxRows(p) {
  await p.goto(B + "/you/inbox/", { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => !document.getElementById("inbox-list").hasAttribute("aria-busy"), null, { timeout: 15000 });
  await p.evaluate(() => document.querySelectorAll('#inbox-list .inbox__head[aria-expanded="false"]').forEach((b) => b.click()));
  return p.$$eval('#inbox-list .inbox__row:not([data-kind="welcome"])', (els) => els.map((li) => ({
    kind: li.dataset.kind, text: li.querySelector(".inbox__line").textContent,
    actions: [...li.querySelectorAll("[data-action]")].map((b) => b.dataset.action),
  })));
}
/* The switches sit in the sheet What can reach you, which the button by
   the title opens (release 231); Escape closes it after. */
async function openSwitches(p) {
  if (!(await p.$("#inbox-switches-sheet[open]"))) await p.click("#inbox-switches-open");
  await p.waitForSelector("#inbox-switches-sheet[open]");
}
/* A row's dispatch: whether it has a sender's disc, and how far its
   words sit from the title above (release 231: the owner, November 30,
   2026, "I dont know why those dots are there"). */
const bodyShape = (p, kind) => p.$eval(`#inbox-list [data-kind="${kind}"]`, (li) => {
  const body = li.querySelector(".inbox__body"), from = li.querySelector(".inbox__from");
  const words = body && body.querySelector(":scope > .glist__label");
  const r = words && words.getBoundingClientRect(), f = from && from.getBoundingClientRect();
  return { discs: body ? body.querySelectorAll(":scope > .disc").length : -1, dx: r && f && r.width ? Math.round(r.left - f.left) : null };
});
async function setSwitch(p, id, on) {
  await inboxRows(p);
  await openSwitches(p);
  await p.waitForSelector(`#${id}:not([disabled])`);
  if ((await p.isChecked(`#${id}`)) !== on) {
    await Promise.all([
      p.waitForResponse((r) => r.url().endsWith("/inbox/prefs") && r.request().method() === "PUT", { timeout: 10000 }),
      p.click(`label:has(#${id})`),
    ]);
  }
  await p.keyboard.press("Escape");
  await p.waitForSelector("#inbox-switches-sheet:not([open])", { state: "attached" });
}
const dotState = (p) => p.evaluate(() => ({
  /* Since release 200 your picture is the header's one button, at every
     width; since release 227 the Field Post's row in its menu says how
     many are new (Everything in You did before). */
  tab: !document.querySelector(".pm-post [data-notice-count]").hidden,
  button: !document.querySelector("[data-you-button] [data-notice-dot]").hidden,
  label: document.querySelector("[data-you-button]").getAttribute("aria-label"),
}));

const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const pA = await ctxA.newPage(), pB = await ctxB.newPage();
for (const [n, p] of [["A", pA], ["B", pB]]) p.on("pageerror", (e) => errors.push(`${n}: ${String(e).slice(0, 200)}`));

try {
  const a = await signIn(pA, "inbox-a@example.com");
  const b = await signIn(pB, "inbox-b@example.com");
  chk(!!(a && a.handle && b && b.handle), "two accounts signed in", JSON.stringify([a, b]));

  console.log("\n## W. The welcome dispatch (22 November 2026)");
  {
    await pA.goto(B + "/menu/you/", { waitUntil: "load" });
    /* The count of what is new is in your picture's menu, beside Inbox;
       You's Inbox row shows no value (the owner, December 20, 2026). */
    await pA.waitForFunction(() => { const v = document.querySelector('#picture-menu .pm-post a.pm-row[href="/you/inbox/"] [data-notice-count]'); return !!v && /new/.test(v.textContent); }, null, { timeout: 10000 }).catch(() => {});
    const fresh = await pA.evaluate(() => { const v = document.querySelector('#picture-menu .pm-post a.pm-row[href="/you/inbox/"] [data-notice-count]'); return v ? v.textContent : ""; });
    chk(fresh === "1 new", "a new account has one dispatch waiting, the welcome, counted beside Inbox in your picture's menu", fresh);
    await pA.goto(B + "/you/inbox/", { waitUntil: "load" });
    await pA.waitForSelector('#inbox-list [data-kind="welcome"]', { timeout: 15000 });
    /* M: the row as a plain mail list's, before it is opened. */
    const mail = await pA.$eval('#inbox-list [data-kind="welcome"]', (li) => {
      const head = li.querySelector(".inbox__head"), body = li.querySelector(".inbox__body");
      const r = head.getBoundingClientRect(), when = li.querySelector(".inbox__when"), from = li.querySelector(".inbox__from");
      return { expanded: head.getAttribute("aria-expanded"), closed: !!body && body.hidden, from: from && from.textContent, when: when && when.textContent, right: when && Math.round(when.getBoundingClientRect().right) >= Math.round(r.right) - 24,
        unread: li.hasAttribute("data-new"), weight: from && Number(getComputedStyle(from).fontWeight), h: Math.round(r.height) };
    });
    chk(mail.expanded === "false" && mail.closed && mail.from === "GuerillaType" && /\d|Yesterday|day|[A-Z][a-z]+ \d/.test(mail.when || "") && mail.right && mail.h >= 44,
      "M. a dispatch is one row of a mail list: who it is from, and a quiet time at the right; the dispatch is closed", JSON.stringify(mail));
    chk(mail.unread && mail.weight >= 600, "M. unread, its sender is in bold, marked by weight and not by color alone", JSON.stringify(mail));
    await pA.click('#inbox-list [data-kind="welcome"] .inbox__head');
    const opened = await pA.$eval('#inbox-list [data-kind="welcome"]', (li) => ({ expanded: li.querySelector(".inbox__head").getAttribute("aria-expanded"), shown: !li.querySelector(".inbox__body").hidden, weight: Number(getComputedStyle(li.querySelector(".inbox__from")).fontWeight) }));
    chk(opened.expanded === "true" && opened.shown && opened.weight < 600, "M. a press opens the dispatch under its row, and it is read", JSON.stringify(opened));
    const w = await pA.$eval('#inbox-list [data-kind="welcome"]', (li) => ({
      n: document.querySelectorAll('#inbox-list [data-kind="welcome"]').length,
      title: li.querySelector(".inbox__line").textContent,
      paras: [...li.querySelectorAll(".inbox__welcome p")].map((x) => x.textContent),
      items: [...li.querySelectorAll(".inbox__welcome li")].map((x) => x.textContent),
      ps: (li.querySelector(".inbox__welcome-ps") || {}).textContent || "",
      beret: !!li.querySelector(".inbox__welcome-ps svg[data-owner]"),
      buttons: [...li.querySelectorAll(".inbox__welcome-acts button")].map((x) => [x.dataset.action, x.textContent, x.getBoundingClientRect().height]),
    }));
    await shot(pA, "0-welcome");
    chk(w.n === 1 && w.title === `Welcome to the Revolution, Comrade ${a.handle}`, "one welcome, its title calls A Comrade by A's handle", JSON.stringify(w.title));
    chk(w.paras[0] === "You have joined the ranks. Your account keeps your runs, your personal bests, and your settings in step on every device you use. Every part of the site is free."
      && w.paras.includes("GuerillaType is a maximalist typing site, and we hope to offer you the tyranny of choice: tests, lessons, games, a library of books, duels and boards.")
      && w.paras.includes("Type well, Comrade. The keyboard is the people's instrument.") && w.paras.includes("GuerillaType"), "its body is the approved text", JSON.stringify(w.paras));
    chk(w.items.length === 4 && w.items[3] === "Notices like this one arrive here, in your inbox. Every kind starts on, and you can turn off any of them. Open your inbox and look under What can reach you." && !w.items.some((t) => /in Settings/.test(t)), "its list holds the four true lines, the switches where they are", JSON.stringify(w.items));
    chk(w.ps === `P.S. I am ${OWNER_HANDLE}, and I built this place. You start out as my friend, so you can send me a duel. You can remove me from your friends at any time, the same as anyone, under You → Friends → People.`, "the P.S. names the owner by handle and says the two start out as friends", w.ps);
    chk(!w.beret, "and beside it the owner's own picture, if any, never the beret (November 29, 2026)");
    chk(JSON.stringify(w.buttons.map((x) => [x[0], x[1]])) === JSON.stringify([["welcome-duel", "Send a duel"]]) && w.buttons.every((x) => x[2] >= 44),
      "and its one button, Send a duel, 44 px tall (no Add friend: they are friends already)", JSON.stringify(w.buttons));
    /* A new account is the owner's friend as it is made (the owner, 22
       November 2026; workers/api/src/social/owner-friend.ts). */
    const start = await apiCall(pA, "GET", `/friends/state?h=${OWNER_HANDLE}`);
    const mine = await apiCall(pA, "GET", "/friends");
    chk(start.body.states[OWNER_HANDLE] === "friends" && mine.body.following.some((f) => f.handle === OWNER_HANDLE && f.mutual),
      "a new account starts as the owner's friend, an ordinary one on People", JSON.stringify([start.body, mine.body.following]));
    /* Removed, the owner is not a friend, and Send a duel says what a
       duel needs. */
    const rm = await apiCall(pA, "DELETE", `/friends/${OWNER_HANDLE}`);
    const gone = await apiCall(pA, "GET", `/friends/state?h=${OWNER_HANDLE}`);
    chk(rm.status === 200 && gone.body.states[OWNER_HANDLE] !== "friends", "the owner can be removed like any friend", JSON.stringify([rm.status, gone.body]));
    await pA.click('#inbox-list [data-action="welcome-duel"]');
    await pA.waitForFunction(() => /only between friends/.test(document.getElementById("inbox-status").textContent), null, { timeout: 10000 }).catch(() => {});
    chk((await pA.textContent("#inbox-status")) === `A duel is only between friends. Add ${OWNER_HANDLE} as a friend under You → Friends → People, then send a duel.`, "Send a duel once the owner is removed says a duel needs a friend, and how", await pA.textContent("#inbox-status"));
    /* A request to the owner is accepted at once (the owner, 22 November
       2026), so Send a duel works right after it. */
    const back = await apiCall(pA, "POST", `/friends/${OWNER_HANDLE}/ask`);
    chk(back.body.state === "friends", "asking the owner again makes the two friends at once", JSON.stringify(back.body));
    await Promise.all([pA.waitForURL(/\/practice\/\?duel=/, { timeout: 15000 }).catch(() => {}), pA.click('#inbox-list [data-action="welcome-duel"]')]);
    chk(/\/practice\/\?duel=/.test(pA.url()), "and Send a duel then opens a duel with the owner, to be typed first", pA.url());
    /* Back to where the steps below begin: nothing between A or B and
       the owner. A block takes away both follows and the duel; lifting
       it leaves nothing behind. */
    const reset = [];
    for (const p of [pA, pB]) {
      reset.push((await apiCall(p, "POST", `/blocks/${OWNER_HANDLE}`)).status, (await apiCall(p, "DELETE", `/blocks/${OWNER_HANDLE}`)).status);
      reset.push((await apiCall(p, "GET", `/friends/state?h=${OWNER_HANDLE}`)).body.states[OWNER_HANDLE]);
    }
    chk(JSON.stringify(reset) === JSON.stringify([200, 200, "none", 200, 200, "none"]), "(reset: nothing left between A or B and the owner)", JSON.stringify(reset));
    await apiCall(pB, "POST", "/inbox/seen");
    const again = await apiCall(pA, "GET", "/inbox");
    chk(again.body.notices.filter((n) => n.kind === "welcome").length === 1, "and it is still the only welcome after the page is opened again");
  }

  console.log("\n## R. A race notice");
  await pA.goto(B + "/you/page/", { waitUntil: "load" });
  await pA.waitForSelector("#account-public-toggle:not([disabled])", { timeout: 15000 });
  if (!(await pA.isChecked("#account-public-toggle"))) {
    await Promise.all([
      pA.waitForResponse((r) => r.url().endsWith("/me/public") && r.request().method() === "PUT", { timeout: 15000 }),
      pA.click("label:has(#account-public-toggle)"),
    ]);
  }
  await typeRun(pA, "/practice/?mode=words&words=10");
  await pA.waitForFunction(() => /#/.test((document.getElementById("tt-share") || {}).getAttribute?.("data-share-url") || ""), null, { timeout: 10000 });
  const link = await pA.getAttribute("#tt-share", "data-share-url");
  chk(new URL(link).searchParams.get("by") === a.handle, "A's shared run names A", link.slice(0, 120));

  let told = 0;
  pB.on("request", (r) => { if (r.url().endsWith("/inbox/race")) told++; });
  await pB.goto(link, { waitUntil: "load" });
  await pB.waitForSelector("#tt-type-this", { state: "visible", timeout: 20000 });
  await pB.click("#tt-type-this");
  await pB.waitForSelector("#tt-ghost-input", { timeout: 15000 });
  const target = await pB.evaluate(() => window.__ttGhost.state().test.target);
  for (const ch of target) await pB.keyboard.type(ch, { delay: 110 + Math.floor(Math.random() * 40) });
  await pB.waitForSelector("#tt-ghost-tell", { timeout: 15000 });
  chk((await pB.textContent("#tt-ghost-tell")) === `Tell ${a.handle}`, "the race ends with Tell and the sharer's handle");
  chk(told === 0, "nothing is sent before Tell is pressed");
  await pB.click("#tt-ghost-tell");
  await pB.waitForFunction(() => /^Sent to /.test(document.getElementById("tt-ghost-tell-note").textContent), null, { timeout: 10000 });
  chk(told === 1, "one press sends one notice");

  await pA.evaluate(() => sessionStorage.removeItem("gt:notice-count"));
  await pA.goto(B + "/menu/you/", { waitUntil: "load" });
  await pA.waitForFunction(() => !document.querySelector("[data-you-button] [data-notice-dot]").hidden, null, { timeout: 10000 }).catch(() => {});
  const dot = await dotState(pA);
  await shot(pA, "1-you-page-with-dot");
  chk(dot.tab && dot.button, "A has a dot on your picture, and the inbox's row in its menu counts what is new (release 227)", JSON.stringify(dot));
  chk(dot.label === "You, new in your inbox", "and your picture's name says so", dot.label);
  /* The Inbox row in your picture's menu carries the count at its right,
     inside the link (release 227); You's own Inbox row, first in
     Messages, shows no value since the owner's request of December 20,
     2026 (the dot on your picture and this count still say it). */
  await pA.waitForFunction(() => { const v = document.querySelector('#picture-menu .pm-post a.pm-row[href="/you/inbox/"] [data-notice-count]'); return !!v && /new/.test(v.textContent); }, null, { timeout: 10000 }).catch(() => {});
  const count = await pA.evaluate(() => {
    const row = document.querySelector('#picture-menu .pm-post a.pm-row[href="/you/inbox/"]');
    const v = row && row.querySelector("[data-notice-count]");
    const you = document.querySelector('.section-page a.glist__row[href="/you/inbox/"]');
    return { text: v && v.textContent, inLink: !!v && !v.hidden, name: row && [...row.querySelectorAll(".pm-row__label, .pm-row__value")].map((e) => e.textContent.trim()).filter(Boolean).join(" "),
      you: you ? { text: you.textContent.replace(/\s+/g, " ").trim(), values: you.querySelectorAll(".glist__value, [data-notice-count]").length } : null };
  });
  chk(count.inLink && count.text === "1 new" && count.name === "Inbox 1 new", "the Inbox row in your picture's menu says 1 new, and its name says so", JSON.stringify(count));
  chk(!!count.you && count.you.text === "Inbox" && count.you.values === 0, "and You's Inbox row, first in Messages, is its name alone, with no count beside it", JSON.stringify(count.you));
  let rowsA = await inboxRows(pA);
  chk(rowsA.length === 1 && rowsA[0].kind === "race" && /^Someone raced your run: /.test(rowsA[0].text), "the notice is from Someone: they are not friends", JSON.stringify(rowsA));
  chk(!rowsA[0].actions.includes("react"), "and Someone cannot be reacted to");
  {
    const shape = await bodyShape(pA, "race");
    chk(shape.discs === 0 && shape.dx === 0, "Someone's dispatch has no empty disc, and its words line up with the title", JSON.stringify(shape));
  }
  await pA.goto(B + "/", { waitUntil: "load" });
  await pA.waitForTimeout(500);
  chk(!(await dotState(pA)).tab, "opening the inbox cleared the dot");

  await apiCall(pA, "POST", `/friends/${b.handle}`);
  await apiCall(pB, "POST", `/friends/${a.handle}`);
  await pB.click("[data-ghost-again]");
  await pB.waitForSelector("#tt-ghost-input", { timeout: 15000 });
  for (const ch of target) await pB.keyboard.type(ch, { delay: 110 + Math.floor(Math.random() * 40) });
  await pB.waitForSelector("#tt-ghost-tell", { timeout: 15000 });
  chk(true, "Tell is offered again at the end of the next race");
  await pB.evaluate(() => document.getElementById("tt-ghost-tell").scrollIntoView({ block: "center" }));
  await shot(pB, "2-race-end-tell");
  await pB.click("#tt-ghost-tell");
  await pB.waitForFunction(() => /^Sent to /.test(document.getElementById("tt-ghost-tell-note").textContent), null, { timeout: 10000 });
  rowsA = await inboxRows(pA);
  chk(rowsA[0] && rowsA[0].text.startsWith(`${b.handle} raced your run: `), "now friends, the notice names B", JSON.stringify(rowsA[0]));
  chk(rowsA[0] && rowsA[0].actions.includes("react"), "and A can react to it");
  {
    const shape = await pA.$eval("#inbox-list .inbox__row", (li) => li.querySelectorAll(".inbox__body > .disc").length);
    chk(shape === 1, "and B's dispatch has B's disc", String(shape));
  }
  await shot(pA, "3-inbox");

  console.log("\n## X. Reactions");
  await setSwitch(pB, "inbox-reactions", true);
  chk(await pB.isChecked("#inbox-reactions") && await pB.isChecked("#inbox-race") && await pB.isChecked("#inbox-duels") && await pB.isChecked("#inbox-runs"),
    "B's switches: every one on from the start (23 November 2026)");
  await inboxRows(pA);
  await pA.click('#inbox-list .inbox__row [data-action="react"]');
  await pA.waitForSelector("#inbox-reply[open]");
  await shot(pA, "4-react-sheet");
  const phrases = await pA.$$eval("#inbox-phrases [data-phrase]", (els) => els.map((e) => e.textContent.trim()));
  chk(phrases.includes("Nice run.") && phrases.includes("Thank you.") && phrases.every((t) => !t.includes("!")), "the phrases are the site's, with no exclamation mark", phrases.join(" | "));
  await pA.click('#inbox-phrases [data-phrase="0"]');
  await pA.waitForFunction(() => /^Sent to /.test(document.getElementById("inbox-status").textContent), null, { timeout: 10000 });
  const rowsB = await inboxRows(pB);
  chk(rowsB.some((r) => r.kind === "reaction" && r.text === `${a.handle}: Nice run.`), "B's inbox shows A's reaction", JSON.stringify(rowsB));

  console.log("\n## D. A duel");
  /* A has sent the Worker more than its 60 social requests a minute by
     now (SOCIAL_LIMIT; since release 246 a quote shown signed in asks
     for a ticket too), so a 429 here is the limit working: wait it out. */
  for (let i = 0; i < 2; i++) {
    await pA.goto(B + "/you/friends/people/", { waitUntil: "load" });
    const ok = await pA.waitForSelector(`#friends-following .friends__row[data-handle="${b.handle}"] [data-action="more"]`, { timeout: 15000 }).then(() => true, () => false);
    if (ok) break;
    if (i === 0 && /could not be listed/.test(await pA.textContent("#friends-status").catch(() => ""))) { await pA.waitForTimeout(61000); continue; }
    throw new Error("A's friends list did not show B");
  }
  await pA.click(`#friends-following .friends__row[data-handle="${b.handle}"] [data-action="more"]`);
  await pA.waitForSelector("#friends-more[open]");
  chk(await pA.isVisible('#friends-more [data-action="duel"]'), "Duel is in a friend's sheet, above Block");
  /* Release 39, F4: Send a phrase sits below Duel, above Block. */
  chk(await pA.isVisible('#friends-more [data-action="phrase"]'), "Send a phrase is in a friend's sheet, above Block");
  await shot(pA, "5-friend-sheet-duel");
  /* Release 58: Duel opens the new-duel sheet, with the friend and the
     Handicap switch, off; Send duel there sends it. */
  await setSwitch(pB, "inbox-duels", false);
  await pA.click('#friends-more [data-action="duel"]');
  await pA.waitForSelector("#duel-new[open]");
  chk((await pA.textContent("#duel-new-friend")) === b.handle && !(await pA.isChecked("#duel-new-handicap")), "Duel opens the new-duel sheet, with the friend and the handicap off");
  await pA.click("#duel-new-send");
  await pA.waitForFunction(() => /duels turned off/.test(document.getElementById("friends-status").textContent), null, { timeout: 10000 });
  chk(true, "with B's Duels off, A is told");
  await setSwitch(pB, "inbox-duels", true);
  /* A has sent the Worker more than its 60 social requests a minute by
     now (SOCIAL_LIMIT; since release 246 a quote shown signed in asks
     for a ticket too), so a 429 here is the limit working: wait it out. */
  for (let i = 0; i < 2; i++) {
    await pA.goto(B + "/you/friends/people/", { waitUntil: "load" });
    const ok = await pA.waitForSelector(`#friends-following .friends__row[data-handle="${b.handle}"] [data-action="more"]`, { timeout: 15000 }).then(() => true, () => false);
    if (ok) break;
    if (i === 0 && /could not be listed/.test(await pA.textContent("#friends-status").catch(() => ""))) { await pA.waitForTimeout(61000); continue; }
    throw new Error("A's friends list did not show B");
  }
  await pA.click(`#friends-following .friends__row[data-handle="${b.handle}"] [data-action="more"]`);
  await pA.click('#friends-more [data-action="duel"]');
  await pA.waitForSelector("#duel-new[open]");
  await Promise.all([pA.waitForURL(/\/practice\/\?duel=/, { timeout: 15000 }), pA.click("#duel-new-send")]);
  chk(true, "Send duel opens the duel at once for the one who asked");
  await pA.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await engineUp(pA);
  await pA.waitForFunction(() => /^Duel with /.test((document.querySelector(".tt-ranked-caption") || {}).textContent || ""), null, { timeout: 10000 }).catch(() => {});
  const caption = await pA.evaluate(() => (document.querySelector(".tt-ranked-caption") || {}).textContent || "");
  chk(caption === `Duel with ${b.handle}`, "the caption names the duel", caption);
  const duelText = await surfaceText(pA);
  chk(duelText.split(" ").length === 25, "the text is 25 words the site picked", duelText.slice(0, 60));
  await pA.click(".tt-stage").catch(() => {});
  /* Gaps spread as a hand's do: since release 246 the Worker refuses a
     run whose gaps all sit in a narrow band (verify.js, bot_shape). */
  for (const ch of duelText) await pA.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) });
  await pA.waitForFunction(() => /^Sent\./.test((document.getElementById("tt-duel-verdict") || {}).textContent || ""), null, { timeout: 15000 });
  chk(true, "A's run is sent when it ends");
  let rB = await inboxRows(pB);
  const ask = rB.find((r) => r.kind === "duel");
  chk(ask && ask.text === `${a.handle} asked you to a duel.` && ask.actions.includes("duel"), "B's inbox has the ask, with Type it", JSON.stringify(rB));
  await Promise.all([pB.waitForURL(/\/practice\/\?duel=/), pB.click('#inbox-list [data-kind="duel"] [data-action="duel"]')]);
  await pB.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await engineUp(pB);
  await pB.waitForFunction((want) => [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") === want, duelText, { timeout: 10000 }).catch(() => {});
  chk((await surfaceText(pB)) === duelText, "B types the same text");
  await pB.click(".tt-stage").catch(() => {});
  for (const ch of duelText) await pB.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) });
  await pB.waitForFunction(() => !!document.querySelector("#tt-duel-verdict[data-sent]") && document.querySelectorAll("#tt-duel-result .place-list > li").length === 2, null, { timeout: 15000 });
  chk(/^(You were faster\.|.+ was faster\.|Dead even\.)$/.test(await pB.textContent("#tt-duel-verdict")), "B's card shows the result, as a list of the two, the faster first (release 405)");
  await pB.evaluate(() => document.getElementById("tt-duel-result").scrollIntoView({ block: "start" }));
  await shot(pB, "6-duel-card");
  const rA = await inboxRows(pA);
  rB = await inboxRows(pB);
  chk(rA.some((r) => r.kind === "duel_result" && /^Duel: you .+, .+\. (You won|.+ won|A tie)/.test(r.text)), "A's inbox has the result", JSON.stringify(rA));
  chk(rB.some((r) => r.kind === "duel_result") && !rB.some((r) => r.kind === "duel"), "B's inbox has the result, and the ask is gone", JSON.stringify(rB));

  console.log("\n## F. A run sent to a friend");
  /* The button is gone since release 402 (Duel on the results card does
     its work), but the account service still takes the call and the
     inbox still reads the notice, so this sends the run as the button
     did: its link's query and fragment, through POST /inbox/run. */
  await setSwitch(pB, "inbox-runs", true);
  await typeRun(pA, "/practice/?mode=words&words=10");
  await openMore(pA);
  chk(!(await pA.$("#tt-send-friend")), "Send to a friend is no longer in the card's More");
  await pA.keyboard.press("Escape");
  const shareUrl = await pA.getAttribute("#tt-share", "data-share-url");
  const { canonicalQuery } = await import(join(ROOT, "lib/og/r-meta.js"));
  const su = new URL(shareUrl, B);
  const sent = await apiCall(pA, "POST", "/inbox/run", { to: b.handle, q: canonicalQuery(su.search.replace(/^\?/, "")), f: su.hash.replace(/^#/, "") });
  chk(sent.status === 200, "the run is sent through the account service", JSON.stringify(sent));
  rB = await inboxRows(pB);
  const run = rB.find((r) => r.kind === "run");
  chk(run && run.text.startsWith(`${a.handle} sent you a run to beat: `) && run.actions.includes("race"), "B's inbox has the run, with Race", JSON.stringify(rB));
  await openSwitches(pB);
  await shot(pB, "8-inbox-b-switches");
  await pB.keyboard.press("Escape");
  const href = await pB.getAttribute('#inbox-list [data-kind="run"] [data-action="race"]', "href");
  chk(/^\/r\/\?.+#.+/.test(href || ""), "Race opens the run's link", href);

  console.log("\n## G. The friends feed, a study partner and books together (release 39)");
  /* F1 and F2: Friends opens on the feed, with People one row down and
     Share with friends on from the start (23 November 2026), its kinds
     shown beneath it. */
  const feedState = async (p) => {
    await p.goto(B + "/you/friends/", { waitUntil: "load" });
    await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
    /* Release 203 (the owner's answers of 28 November 2026): Friends opens on your friends; the feed is the Activity segment. */
    await p.click("#friends-view-activity");
    await p.waitForFunction(() => !document.getElementById("friends-feed").hasAttribute("aria-busy"), null, { timeout: 15000 });
    await p.waitForSelector("#feed-share:not([disabled])", { timeout: 10000 });
    return p.evaluate(() => ({
      rows: [...document.querySelectorAll("#friends-feed .feed__row .feed__line")].map((e) => e.textContent),
      people: (document.getElementById("friends-following-link") || {}).getAttribute?.("href") || "",
      share: document.getElementById("feed-share").checked,
      kinds: !document.getElementById("feed-kinds").hidden,
    }));
  };
  let fa = await feedState(pA);
  chk(fa.people === "/you/friends/people/#following" && fa.share && fa.kinds, "Friends opens on the feed, with a row to People and Share with friends on, its kinds shown", JSON.stringify(fa));
  /* B turns sharing off, which B's own events then stay out of. */
  await feedState(pB);
  await Promise.all([
    pB.waitForResponse((r) => r.url().endsWith("/feed/prefs") && r.request().method() === "PUT", { timeout: 10000 }),
    pB.click("label:has(#feed-share)"),
  ]);
  await pB.waitForFunction(() => document.getElementById("feed-kinds").hidden, null, { timeout: 10000 });
  chk(true, "turning it off hides the three kinds beneath it");
  await shot(pA, "9-friends-feed-a");
  /* A's next best goes to B's feed; the run announces it, and this
     browser knows sharing is on. A 25-word test is a setup A has not
     typed here, so its first run is a best. */
  /* Wait for the best to reach the service (social/feed-share.js posts
     it to /feed), not a fixed 1.5 s. */
  const shared = pA.waitForResponse((r) => r.url() === `${API}/feed` && r.request().method() === "POST", { timeout: 20000 }).catch(() => null);
  await typeRun(pA, "/practice/?mode=words&words=25");
  await shared;
  const fb = await feedState(pB);
  chk(fb.rows.some((t) => t.startsWith(`${a.handle} set a personal best: `)), "B's feed shows A's personal best", JSON.stringify(fb.rows));
  const own = await apiCall(pB, "GET", "/feed");
  chk(own.status === 200 && own.body.prefs.share === false, "and B, who turned sharing off, shares nothing", JSON.stringify(own.body && own.body.prefs));

  /* Asks reach the inbox (15 November 2026): a group invitation, an ask
     to be study partners and an ask to type a book together each leave a
     notice with Open, shown only while the ask stands. */
  const grp = await apiCall(pA, "POST", "/groups");
  await apiCall(pA, "POST", `/groups/${grp.body.id}/invite`, { to: b.handle });
  rB = await inboxRows(pB);
  const inv = rB.find((r) => r.kind === "group_invite");
  chk(!!inv && inv.text === `${a.handle} invites you to the camp ${grp.body.name}.` && inv.actions.includes("open"),
    "B's inbox shows A's group invitation, with Open", JSON.stringify(inv));
  chk((await pB.getAttribute('#inbox-list [data-kind="group_invite"] [data-action="open"]', "href")) === "/camps/", "and Open goes to Camps");
  await apiCall(pB, "DELETE", `/groups/${grp.body.id}`);
  rB = await inboxRows(pB);
  chk(!rB.some((r) => r.kind === "group_invite"), "declining the invitation takes its notice away", JSON.stringify(rB.map((r) => r.kind)));

  /* F9: Study partner, behind a friend's three dots, and the line on You. */
  await apiCall(pA, "POST", "/partner", { to: b.handle });
  rB = await inboxRows(pB);
  const partnerAsk = rB.find((r) => r.kind === "partner_ask");
  chk(!!partnerAsk && partnerAsk.text === `${a.handle} asks you to be study partners.` && partnerAsk.actions.includes("open"),
    "B's inbox shows A's ask to be study partners, with Open", JSON.stringify(partnerAsk));
  await pB.goto(B + "/menu/you/", { waitUntil: "load" });
  await pB.waitForSelector("#you-partner:not([hidden])", { timeout: 15000 });
  chk((await pB.textContent("#you-partner")).startsWith(`${a.handle} asks to be your study partner.`), "B's You shows A's ask, with Yes and No", await pB.textContent("#you-partner"));
  await pB.click("#you-partner button:has-text('Yes')");
  await pB.waitForSelector("#you-partner .you-partner__row", { timeout: 10000 });
  chk(true, "Yes makes them study partners, and the line names A");
  await shot(pB, "10-you-partner");
  await pA.goto(B + "/menu/you/", { waitUntil: "load" });
  /* Since release 229 the partner is a row of its own: a small label,
     their picture, codename and whether they typed today, linking to
     their page. */
  await pA.waitForSelector("#you-partner .you-partner__row", { timeout: 15000 });
  const lineA = await pA.evaluate(() => { const r = document.querySelector("#you-partner .you-partner__row"); return `${document.querySelector("#you-partner .glist__title").textContent}|${r.querySelector(".codename").textContent}|${r.querySelector(".glist__sub").textContent}|${r.getAttribute("href")}`; });
  chk(lineA === `Study partner|${b.handle}|Not typed yet today|/u/${encodeURIComponent(b.handle)}` || lineA === `Study partner|${b.handle}|Typed today|/u/${encodeURIComponent(b.handle)}`, "A's You names B in a row that opens B's page", lineA);

  /* F10: Books together, and the line on the book's page. */
  const pair = await apiCall(pA, "POST", "/together", { book: "princess-of-mars", to: b.handle });
  chk(pair.status === 200, "A asks B to type a book together", JSON.stringify(pair));
  rB = await inboxRows(pB);
  chk(!rB.some((r) => r.kind === "partner_ask"), "the ask to be study partners left the inbox once answered", JSON.stringify(rB.map((r) => r.kind)));
  const bookAsk = rB.find((r) => r.kind === "book_ask");
  chk(!!bookAsk && bookAsk.text === `${a.handle} asks you to type A Princess of Mars together.`
    && (await pB.textContent('#inbox-list [data-kind="book_ask"] .inbox__line i')) === "A Princess of Mars",
    "B's inbox shows A's ask to type a book together, its title in italics", JSON.stringify(bookAsk));
  await pB.goto(B + "/you/books/", { waitUntil: "load" });
  await pB.waitForSelector('#together-list [data-action="join"]', { timeout: 15000 });
  await pB.click('#together-list [data-action="join"]');
  await pB.waitForSelector('#together-list [data-action="leave"]', { timeout: 10000 });
  chk(true, "B joins on Books together");
  rB = await inboxRows(pB);
  chk(!rB.some((r) => r.kind === "book_ask"), "joining takes the ask's notice away", JSON.stringify(rB.map((r) => r.kind)));
  await shot(pB, "11-books-together");
  await pB.goto(B + "/library/princess-of-mars/", { waitUntil: "load" });
  await pB.waitForSelector("#book-together:not([hidden])", { timeout: 15000 });
  chk((await pB.textContent("#book-together")).startsWith(`Typing this together with ${a.handle}: `), "the book's page has a line for it", await pB.textContent("#book-together"));
  /* 41d (the owner, 15 November 2026): the line sits in the column of
     the book's head and page, and typing part of the book counts. B
     types a few words of its first page and ends the run with Escape;
     the chapter goes to the account service after the run, A sees that
     B has started, and B's line says so. */
  const columns = () => pB.evaluate(() => [".book-header", "#book-together", ".book-reader"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }));
  const oneColumn = (cols) => cols.every((c) => Math.abs(c[0] - cols[0][0]) <= 1 && Math.abs(c[1] - cols[0][1]) <= 1);
  const colsPhone = await columns();
  await pB.setViewportSize({ width: 1440, height: 900 });
  await settled(pB, { boxes: ".book-header, #book-together, .book-reader", still: 200 });
  const colsWide = await columns();
  await pB.setViewportSize({ width: 390, height: 844 });
  chk(oneColumn(colsPhone) && oneColumn(colsWide), "the line is in the column of the book's head and page, on a phone and on a computer", JSON.stringify({ colsPhone, colsWide }));
  await pB.goto(B + "/practice/?book=princess-of-mars&ch=0&page=0", { waitUntil: "load" });
  await pB.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await engineUp(pB);
  await pB.click(".tt-stage").catch(() => {});
  const part = (await surfaceText(pB)).slice(0, 60);
  const sentCh = pB.waitForResponse((r) => r.url().endsWith("/together/progress") && r.request().method() === "PUT", { timeout: 20000 });
  for (const ch of part) await pB.keyboard.type(ch, { delay: 110 });
  await pB.keyboard.press("Escape");
  await pB.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  const put = await sentCh;
  chk(put.ok() && JSON.parse(put.request().postData() || "{}").ch === 0, "a run of the book stopped partway sends B's chapter", put.request().postData());
  const seenA = await apiCall(pA, "GET", "/together");
  const pairA = ((seenA.body && seenA.body.books) || []).find((x) => x.book === "princess-of-mars");
  chk(!!pairA && pairA.them === 0, "A sees that B is on chapter 1", JSON.stringify(seenA.body));
  await pB.goto(B + "/library/princess-of-mars/", { waitUntil: "load" });
  await pB.waitForSelector("#book-together:not([hidden])", { timeout: 15000 });
  chk((await pB.textContent("#book-together")).endsWith("you are on chapter 1."), "and B's line says B is on chapter 1", await pB.textContent("#book-together"));
  /* Start a book together offers every book of the library, with no
     need to have typed in one first: B has typed in this one, so it
     comes first, under its own heading, then every other book. */
  await pB.goto(B + "/you/books/", { waitUntil: "load" });
  await pB.waitForSelector("#together-start:not([hidden])", { timeout: 15000 });
  await pB.click("#together-start");
  await pB.waitForSelector("#together-books[open]", { timeout: 10000 });
  const pick = await pB.evaluate(async () => {
    const lib = await (await fetch("/data/library-list.json")).json();
    const s = document.getElementById("together-book-pick");
    return { lib: lib.books.length, groups: [...s.querySelectorAll("optgroup")].map((g) => [g.label, g.children.length]), value: s.value };
  });
  chk(pick.groups.length === 2 && pick.groups[0][0] === "Books you have typed in" && pick.groups[1][0] === "Other books"
    && pick.groups[0][1] + pick.groups[1][1] === pick.lib && pick.value === "princess-of-mars",
    "Start a book together offers every book of the library, the one B has typed in first and chosen", JSON.stringify(pick));
  await pB.keyboard.press("Escape");

  console.log("\n## C. What can reach you (release 231)");
  /* The owner, November 30, 2026: "place this in a collapsible modal
     near the top". A button by the title opens a sheet with the nine
     switches; Escape closes it, and focus goes back to the button. */
  await inboxRows(pB);
  const top = await pB.evaluate(() => {
    const b = document.getElementById("inbox-switches-open"), d = document.getElementById("inbox-switches-sheet");
    const ids = d ? [...d.querySelectorAll("input[type=checkbox]")].map((i) => i.id) : [];
    return {
      inTitle: !!b && !!b.closest(".page-title__actions"), shown: !!b && b.getClientRects().length > 0, text: b ? b.textContent.trim() : "",
      popup: b && b.getAttribute("aria-haspopup"), small: !!b && b.classList.contains("btn--small"), icon: !!b && !!b.querySelector("svg"),
      title: d ? d.querySelector(".dialog__title").textContent.trim() : "", ids,
      foot: [...document.querySelectorAll("main h2")].some((h) => h.textContent.trim() === "What can reach you" && !h.closest("dialog")),
    };
  });
  chk(top.inTitle && top.shown && top.text === "What can reach you" && top.popup === "dialog" && top.small && top.icon, "a small button by the title, What can reach you, with its icon", JSON.stringify(top));
  chk(top.title === "What can reach you" && top.ids.join() === "inbox-race,inbox-duels,inbox-runs,inbox-reactions,inbox-fieldreport,inbox-suggestions,inbox-posts,inbox-boards,inbox-trades" && !top.foot, "its sheet holds the nine switches, and the foot of the page no longer does", JSON.stringify(top));
  await pB.focus("#inbox-switches-open");
  await pB.keyboard.press("Enter");
  await pB.waitForSelector("#inbox-switches-sheet[open]");
  chk(await pB.evaluate(() => document.getElementById("inbox-switches-sheet").contains(document.activeElement)), "Enter opens it, and focus moves into it");
  await pB.keyboard.press("Escape");
  await pB.waitForSelector("#inbox-switches-sheet:not([open])", { state: "attached" });
  chk(await pB.evaluate(() => document.activeElement && document.activeElement.id === "inbox-switches-open"), "Escape closes it, and focus goes back to the button");
  await pB.goto(B + "/you/inbox/#inbox-duels", { waitUntil: "load" });
  await pB.waitForSelector("#inbox-switches-sheet[open]", { timeout: 15000 }).catch(() => {});
  chk(await pB.evaluate(() => document.getElementById("inbox-switches-sheet").open && document.activeElement && document.activeElement.id === "inbox-duels"), "/you/inbox/#inbox-duels opens the sheet at that switch");
  await pB.keyboard.press("Escape");

  console.log("\n## N. Open duel notices (release 403), in B's inbox as this gate answers it");
  {
    const CODE = "ABCD-EFGH", NEWDUEL = "gateduel0001";
    const FRIEND = "CedarHeron219", STRANGER = "SwiftWren204";
    const stamp = new Date().toISOString();
    const note = (id, kind, from, data) => ({ id, kind, from, pic: null, at: stamp, seen: true, data, reply: null, canReply: false, openDuel: CODE });
    const notices = [
      note("n1", "open_duel_taken", null, { handle: STRANGER, wpm: 91, theirs: 87 }),
      note("n2", "open_duel_taken", FRIEND, { handle: FRIEND, wpm: 70, theirs: 80 }),
      note("n3", "open_duel_more", null, { more: 4, best: { handle: FRIEND, wpm: 95 } }),
      note("n4", "open_duel_more", null, { more: 1, best: { handle: STRANGER, wpm: 60 } }),
      note("n5", "open_duel", null, { takers: 0, best: null }),
      note("n6", "open_duel", null, { takers: 2, best: { handle: FRIEND, wpm: 88 } }),
    ];
    const cors = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true" };
    let asked = null;
    /* Kept by name, so the same two are taken off again below: a route
       is removed only by the function it was added with. */
    const isApi = (u) => u.href.startsWith(API);
    const standIn = async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...cors, "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
      if (req.method() === "GET" && u.pathname === "/inbox") {
        return send(200, { notices, unseen: 0, prefs: { race: true, reactions: true, runs: true, duels: true, suggestions: true, posts: true, boards: true, trades: true } });
      }
      if (req.method() === "GET" && u.pathname === "/friends/state") return send(200, { states: { [STRANGER]: "none", [FRIEND]: "friends" } });
      if (req.method() === "POST" && u.pathname === `/duels/open/${CODE}/rematch`) { asked = JSON.parse(req.postData() || "{}"); return send(200, { id: NEWDUEL, board: "words-25", seed: 1, endsAt: stamp, handicap: false }); }
      return route.fallback();
    };
    await pB.route(isApi, standIn);
    await pB.goto(B + "/you/inbox/", { waitUntil: "load" });
    await pB.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
    await pB.waitForFunction(() => !document.getElementById("inbox-list").hasAttribute("aria-busy"), null, { timeout: 15000 });
    await pB.evaluate(() => document.querySelectorAll('#inbox-list .inbox__head[aria-expanded="false"]').forEach((b) => b.click()));
    const rows = await pB.$$eval("#inbox-list .inbox__row", (els) => Object.fromEntries(els.map((li) => [li.dataset.id, {
      text: li.querySelector(".inbox__line").textContent.trim(),
      actions: [...li.querySelectorAll("[data-action]")].filter((b) => !b.hidden).map((b) => b.dataset.action),
      href: Object.fromEntries([...li.querySelectorAll("a[data-action]")].map((a) => [a.dataset.action, a.getAttribute("href")])),
    }])));
    /* The page's own speed(): two places, in the person's unit. */
    chk(rows.n1 && new RegExp(`^${STRANGER} took your duel: 91(\\.00)? wpm to your 87(\\.00)? wpm\\.$`).test(rows.n1.text), "a take reads \"<codename> took your duel: 91 wpm to your 87 wpm.\"", JSON.stringify(rows.n1));
    await pB.waitForFunction(() => !!document.querySelector('[data-id="n1"] [data-action="addfriend"]:not([hidden])'), null, { timeout: 10000 }).catch(() => {});
    const acts = (id) => pB.$$eval(`[data-id="${id}"] [data-action]`, (bs) => bs.filter((b) => !b.hidden).map((b) => b.dataset.action));
    const a1 = await acts("n1"), a2 = await acts("n2");
    chk(a1.slice(0, 3).join() === "rematch,addfriend,delete", "a stranger's take has Rematch and Add friend", a1.join());
    chk(a2.includes("rematch") && !a2.includes("addfriend"), "a friend's take has Rematch and no Add friend", a2.join());
    chk(rows.n3 && rows.n3.text === `4 more people took your duel. ${FRIEND} is fastest.` && rows.n4 && rows.n4.text === "1 more person took your duel. " + STRANGER + " is fastest.", "the gathered notice reads \"4 more people took your duel. <codename> is fastest.\", and \"1 more person\"", JSON.stringify([rows.n3, rows.n4]));
    chk(rows.n3.actions.includes("open") && rows.n3.href.open === `/d/${CODE}`, "and has Open, to the duel", JSON.stringify(rows.n3));
    chk(rows.n5.actions.includes("another") && rows.n5.href.another === "/d/" && rows.n5.actions.includes("open"), "the closing notice with no takers has Open and Make another", JSON.stringify(rows.n5));
    chk(!rows.n6.actions.includes("another"), "and none when somebody took the duel", JSON.stringify(rows.n6));
    await Promise.all([
      pB.waitForURL((u) => u.pathname === "/practice/" && u.searchParams.get("duel") === NEWDUEL, { timeout: 15000 }),
      pB.click('[data-id="n1"] [data-action="rematch"]'),
    ]);
    chk(!!asked && asked.with === STRANGER, "Rematch asks the service for a duel with the taker and goes to it", JSON.stringify(asked));
    await pB.unroute(isApi, standIn);
    await pB.goto(B + "/settings/", { waitUntil: "load" });
    const sw = await pB.evaluate(() => { const el = document.getElementById("privacy-rematch-any"); return { there: !!el, label: el ? (el.closest(".glist__row") || el.closest("label") || el.parentElement.parentElement).textContent.replace(/\s+/g, " ") : "" }; });
    chk(sw.there && /Rematches from people I dueled/.test(sw.label), "Settings, under Privacy, has Rematches from people I dueled", JSON.stringify(sw));
    await pB.goto(B + "/privacy/", { waitUntil: "load" });
    const priv = await pB.evaluate(() => document.querySelector("main").textContent.replace(/\s+/g, " "));
    chk(/Rematches from people I dueled is on[^.]*\./.test(priv) && /Turn it off, in Settings under Privacy, and only friends can ask\./.test(priv), "and the privacy page says what it does and how to turn it off");
  }

  console.log("\n## B. Blocking");
  await apiCall(pB, "POST", `/blocks/${a.handle}`);
  rB = await inboxRows(pB);
  chk(rB.length === 0, "after B blocks A, nothing from A is left in B's inbox", JSON.stringify(rB));
  const left = await Promise.all([apiCall(pB, "GET", "/partner"), apiCall(pB, "GET", "/together")]);
  chk(!left[0].body.partner && left[1].body.books.length === 0, "and no study partner or book together between them", JSON.stringify(left.map((x) => x.body)));
} finally {
  await ctxA.close();
  await ctxB.close();
  await browser.close();
  stopApi();
}

chk(!errors.length, "no page errors", errors.join(" | "));
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
