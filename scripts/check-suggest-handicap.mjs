#!/usr/bin/env node
/* Suggest to a friend (release 57) and handicap duels (release 58), the
   site side, in a real browser, in whichever mode the site was BUILT
   (read from the gt-api tag, as check-inbox.mjs does). The account
   service's own rules are tested in workers/api/test/suggest.test.ts
   and workers/api/test/handicap.test.ts.

   Node only, always:
     N. social/suggest-item.js keeps only a site item: a kind, an id of
        the site's shape, or a test's mode, length and 1,000-word list;
        anything else, and anything added to an item, is dropped. A
        test's words read "60 seconds, English".

   Accounts OFF:
     O. No page has a Suggest row or a data-suggest control; the Inbox
        page is not built; the privacy page says nothing of suggestions.

   Accounts ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>),
   against the real Worker started here with a throwaway local D1:
     S. Signed out: a book's details hold no Suggest row that shows, and
        nothing asks the account service about suggestions.
   Release 57, Suggest to a friend:
     U. The Inbox page's switch Suggestions from friends starts off. A
        opens a book's details, then Suggest to a friend: B is listed,
        greyed, Not taking suggestions, and Send cannot be pressed; the
        sheet says 5 of 5 left today. B turns the switch on; A chooses
        B and sends; the sheet closes and the page says Sent to B. B's
        inbox says "A suggests Walden." with Open, to the book's page.
     C. Suggest something, in B's sheet on People, opens the Library,
        choosing for B; a press on a book sends it and the bar goes.
     T. The test's More has Suggest to a friend for a timed test; the
        sheet calls it this test. B's inbox reads "a test: 60 seconds,
        English."
     K. A quote the site does not have shows as something this site no
        longer has, with no Open and no id; a theme has Use it. After
        five, the sheet says all five are sent, and Send cannot be
        pressed.
     W. An account service from before release 57: the sheet says
        suggestions are not ready, and the Inbox page shows no switch
        for them.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-suggest-handicap.mjs
   (with accounts on, use localhost, not 127.0.0.1, so cookies stick). */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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

/* ================================================================ node */
console.log("## N. What an item may hold");
{
  const { cleanItem, testName, itemHref } = await import(pathToFileURL(join(ROOT, "src/assets/js/social/suggest-item.js")).href);
  chk(JSON.stringify(cleanItem({ kind: "book", id: "walden", note: "hello there" })) === '{"kind":"book","id":"walden"}', "a book keeps its kind and id, and nothing added");
  chk(JSON.stringify(cleanItem({ kind: "test", mode: "time", n: 60, lang: "en-1k", text: "my words" })) === '{"kind":"test","mode":"time","n":60,"lang":"en-1k"}', "a test keeps its mode, length and list, and nothing added");
  const refused = [null, "walden", { kind: "book" }, { kind: "book", id: "Walden Pond" }, { kind: "note", id: "hi" },
    { kind: "test", mode: "time", n: 45, lang: "en-1k" }, { kind: "test", mode: "zen", n: 60, lang: "en-1k" }, { kind: "test", mode: "words", n: 25, lang: "own-x" }];
  chk(refused.every((r) => cleanItem(r) === null), "anything else is refused");
  chk(cleanItem({ kind: "test", mode: "words", n: 25, lang: "xx-1k" }, { isList: (l) => l === "en-1k" }) === null, "a list the service does not have is refused");
  chk(testName({ kind: "test", mode: "time", n: 60, lang: "en-1k" }) === "60 seconds, English", "a test reads 60 seconds, English", testName({ kind: "test", mode: "time", n: 60, lang: "en-1k" }));
  chk(itemHref({ kind: "book", id: "walden" }) === "/library/walden/" && itemHref({ kind: "theme", id: "light" }) === null, "a book opens its page; a theme has no page");
}

const { chromium } = await import("./lib/gate-browser.mjs");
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
const errors = [];

/* ================================================================ off */
if (!API) {
  console.log("\n## O. Accounts off: nothing to suggest");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const url of ["/library/walden/", "/poetry/p-blake-tyger/", "/shelves/mysteries/", "/practice/?mode=time&duration=60", "/settings/"]) {
    await page.goto(B + url, { waitUntil: "load" });
    const n = await page.evaluate(() => document.querySelectorAll("[data-suggest]").length);
    chk(n === 0, `${url}: no Suggest control`, String(n));
  }
  const html = readFileSync(join(ROOT, "_site", "library", "walden", "index.html"), "utf8");
  chk(!/Suggest to a friend/.test(html), "a book's page says nothing of suggesting it");
  chk(!existsSync(join(ROOT, "_site", "you", "inbox", "index.html")), "the Inbox page is not built");
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  chk(!/suggest/i.test(await page.evaluate(() => document.querySelector("main").textContent)), "the privacy page says nothing of suggestions");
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

console.log("\n## S. Signed out");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const asked = [];
  page.on("request", (r) => { if (r.url().startsWith(API) && /\/suggest/.test(r.url())) asked.push(r.url()); });
  await page.goto(B + "/library/walden/", { waitUntil: "load" });
  await page.click("#book-details-open");
  await page.waitForSelector("#book-details[open]");
  chk(await page.$("#book-suggest") && !(await page.isVisible("#book-suggest")), "a book's details have the row, never shown signed out");
  chk(asked.length === 0, "nothing asked the account service about suggestions", asked.join(" "));
  await ctx.close();
}

const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-suggest-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const mig = spawnSync(process.execPath, [WRANGLER, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir],
  { cwd: join(ROOT, "workers", "api"), encoding: "utf8", env: wrEnv });
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try { api.kill("SIGTERM"); } catch {}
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
async function inboxRows(p) {
  await p.goto(B + "/you/inbox/", { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => !document.getElementById("inbox-list").hasAttribute("aria-busy"), null, { timeout: 15000 });
  return p.$$eval("#inbox-list .inbox__row", (els) => els.map((li) => ({
    kind: li.dataset.kind, text: li.querySelector(".inbox__line").textContent,
    actions: [...li.querySelectorAll("[data-action]")].map((b) => b.dataset.action),
    href: (li.querySelector('a[data-action="open"]') || {}).getAttribute?.("href") || null,
  })));
}
async function setSwitch(p, id, on) {
  await inboxRows(p);
  await p.waitForSelector(`#${id}:not([disabled])`);
  if ((await p.isChecked(`#${id}`)) !== on) {
    await Promise.all([
      p.waitForResponse((r) => r.url().endsWith("/inbox/prefs") && r.request().method() === "PUT", { timeout: 10000 }),
      p.click(`label:has(#${id})`),
    ]);
  }
}
/* The sheet, opened from a book's details, with its friends listed. */
async function openBookSheet(p, slug = "walden") {
  await p.goto(B + `/library/${slug}/`, { waitUntil: "load" });
  await p.click("#book-details-open");
  await p.waitForSelector("#book-details[open]");
  await p.click("#book-suggest");
  await p.waitForSelector("#suggest-sheet[open]");
  await p.waitForFunction(() => !/Finding your friends/.test(document.getElementById("suggest-status").textContent), null, { timeout: 10000 });
}
const sheetState = (p, handle) => p.evaluate((h) => {
  const row = document.querySelector(`#suggest-list [data-handle="${h}"]`);
  const send = document.getElementById("suggest-send");
  return {
    title: document.getElementById("suggest-title").textContent,
    row: !!row, disabled: !!row && row.disabled, value: row && (row.querySelector(".glist__value") || {}).textContent,
    send: !send.hidden && !send.disabled, sendText: send.textContent,
    status: document.getElementById("suggest-status").textContent,
    details: !!document.querySelector("#book-details[open]"),
  };
}, handle);

const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const pA = await ctxA.newPage(), pB = await ctxB.newPage();
for (const [n, p] of [["A", pA], ["B", pB]]) p.on("pageerror", (e) => errors.push(`${n}: ${String(e).slice(0, 200)}`));

try {
  const a = await signIn(pA, "suggest-a@example.com");
  const b = await signIn(pB, "suggest-b@example.com");
  chk(!!(a && a.handle && b && b.handle), "two accounts signed in", JSON.stringify([a, b]));
  await apiCall(pA, "POST", `/friends/${b.handle}`);
  await apiCall(pB, "POST", `/friends/${a.handle}`);

  console.log("\n## U. Suggest a book, from its details");
  await inboxRows(pB);
  chk(await pB.isVisible("#inbox-suggestions") || await pB.isVisible("label:has(#inbox-suggestions)"), "B's Inbox page has the switch Suggestions from friends");
  chk(!(await pB.isChecked("#inbox-suggestions")), "and it starts off");
  await openBookSheet(pA);
  let st = await sheetState(pA, b.handle);
  chk(!st.details, "the details close before the sheet opens");
  chk(st.title === "Suggest Walden to", "the sheet names the book", st.title);
  chk(st.row && st.disabled && st.value === "Not taking suggestions", "B is listed, greyed: Not taking suggestions", JSON.stringify(st));
  chk(!st.send, "and Send cannot be pressed");
  chk(st.status === "5 of 5 left today.", "the sheet says how many are left today", st.status);
  await pA.keyboard.press("Escape");
  await setSwitch(pB, "inbox-suggestions", true);
  await openBookSheet(pA);
  await pA.click(`#suggest-list [data-handle="${b.handle}"]`);
  st = await sheetState(pA, b.handle);
  chk(st.send && st.sendText === `Send to ${b.handle}`, "choosing B makes Send theirs", JSON.stringify(st));
  await pA.click("#suggest-send");
  await pA.waitForSelector("#suggest-sheet:not([open])", { state: "attached", timeout: 10000 });
  await pA.waitForFunction((h) => (document.getElementById("toast") || {}).textContent === `Sent to ${h}.`, b.handle, { timeout: 10000 });
  chk(true, "the sheet closes and the page says Sent to B.");
  let rows = await inboxRows(pB);
  let walden = rows.find((r) => r.kind === "suggest");
  chk(walden && walden.text === `${a.handle} suggests Walden.`, "B's inbox says A suggests Walden.", JSON.stringify(rows));
  chk(walden && walden.href === "/library/walden/", "with Open, to the book's page", walden && walden.href);
  chk(await pB.evaluate(() => !!document.querySelector('#inbox-list [data-kind="suggest"] .inbox__line i')), "the title is in italics");

  console.log("\n## C. Suggest something, from B's sheet");
  await pA.goto(B + "/you/friends/people/", { waitUntil: "load" });
  await pA.waitForSelector(`#friends-following .friends__row[data-handle="${b.handle}"] [data-action="more"]`, { timeout: 15000 });
  await pA.click(`#friends-following .friends__row[data-handle="${b.handle}"] [data-action="more"]`);
  await pA.waitForSelector("#friends-more[open]");
  chk(await pA.isVisible('#friends-more [data-action="suggest"]'), "Suggest something is in a friend's sheet");
  await Promise.all([pA.waitForURL((u) => u.pathname === "/library/", { timeout: 15000 }), pA.click('#friends-more [data-action="suggest"]')]);
  await pA.waitForSelector(".suggest-choosing", { timeout: 10000 });
  chk((await pA.textContent(".suggest-choosing__text")) === `Choosing for ${b.handle}. Press a book to suggest it.`, "the Library says whom it is choosing for");
  chk(!/suggest|for=/i.test(new URL(pA.url()).search), "the address does not name the friend", pA.url());
  const first = await pA.getAttribute("#library-list .lib-item__title", "href");
  await pA.click("#library-list .lib-item__title");
  await pA.waitForFunction((h) => (document.getElementById("toast") || {}).textContent === `Sent to ${h}.`, b.handle, { timeout: 10000 });
  chk(new URL(pA.url()).pathname === "/library/" && !(await pA.$(".suggest-choosing")), "a press on a book sends it, stays on the Library, and the bar goes", pA.url());
  rows = await inboxRows(pB);
  chk(rows.some((r) => r.kind === "suggest" && r.href === first), "B's inbox has that book", JSON.stringify(rows));

  console.log("\n## T. Suggest a test, from the test's More");
  await pA.goto(B + "/practice/?mode=time&duration=60&lang=en-1k", { waitUntil: "load" });
  await pA.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await pA.click("#tt-more");
  await pA.waitForSelector("#tt-more-menu:not([hidden])");
  await pA.waitForTimeout(100);
  chk(await pA.isVisible("#tt-suggest"), "the test's More has Suggest to a friend");
  await pA.click("#tt-suggest");
  await pA.waitForSelector("#suggest-sheet[open]");
  await pA.waitForFunction(() => !/Finding your friends/.test(document.getElementById("suggest-status").textContent), null, { timeout: 10000 });
  chk((await sheetState(pA, b.handle)).title === "Suggest this test to", "the sheet calls it this test");
  await pA.click(`#suggest-list [data-handle="${b.handle}"]`);
  await pA.click("#suggest-send");
  await pA.waitForFunction((h) => (document.getElementById("toast") || {}).textContent === `Sent to ${h}.`, b.handle, { timeout: 10000 });
  rows = await inboxRows(pB);
  const test = rows.find((r) => r.kind === "suggest" && /a test/.test(r.text));
  chk(test && test.text === `${a.handle} suggests a test: 60 seconds, English.`, "B's inbox reads a test: 60 seconds, English.", JSON.stringify(rows));
  chk(test && /^\/practice\/\?mode=time&duration=60&lang=en-1k$/.test(test.href || ""), "and Open starts that test", test && test.href);

  console.log("\n## K. Something the site lacks, a theme, and the cap");
  const fake = await apiCall(pA, "POST", "/suggest", { to: b.handle, item: { kind: "quote", id: "no-such-quote-here" } });
  const theme = await apiCall(pA, "POST", "/suggest", { to: b.handle, item: { kind: "theme", id: "light" } });
  chk(fake.status === 200 && theme.status === 200, "two more are sent", JSON.stringify([fake, theme]));
  rows = await inboxRows(pB);
  const lack = rows.find((r) => r.kind === "suggest" && /no longer has/.test(r.text));
  chk(lack && lack.text === `${a.handle} suggested something this site no longer has.` && !lack.actions.includes("open"), "a quote the site lacks has no Open", JSON.stringify(lack));
  chk(!(await pB.evaluate(() => document.getElementById("inbox-list").textContent.includes("no-such-quote-here"))), "and its id is never shown");
  const light = rows.find((r) => r.kind === "suggest" && /the theme/.test(r.text));
  chk(light && light.text === `${a.handle} suggests the theme Light.` && light.actions.includes("theme"), "a theme has Use it", JSON.stringify(light));
  const over = await apiCall(pA, "POST", "/suggest", { to: b.handle, item: { kind: "book", id: "walden" } });
  chk(over.status === 429, "a sixth is refused", JSON.stringify(over));
  await openBookSheet(pA);
  st = await sheetState(pA, b.handle);
  chk(st.status === "You have sent all 5 suggestions for today. You can send more tomorrow." && !st.send, "the sheet says all five are sent, and Send cannot be pressed", JSON.stringify(st));
  await pA.keyboard.press("Escape");

  console.log("\n## W. An account service from before release 57");
  await pA.route(`${API}/suggest`, (route) => route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "not_found", message: "No such endpoint." }) }));
  await openBookSheet(pA);
  st = await sheetState(pA, b.handle);
  chk(st.status === "Suggestions are not ready yet. Try again later." && !st.row && !st.send, "the sheet says suggestions are not ready, and offers nothing", JSON.stringify(st));
  await pA.unroute(`${API}/suggest`);
  await pB.route(`${API}/inbox`, async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    if (body && body.prefs) delete body.prefs.suggestions;
    await route.fulfill({ response: res, body: JSON.stringify(body) });
  });
  await inboxRows(pB);
  chk(!(await pB.isVisible("label:has(#inbox-suggestions)")), "the Inbox page shows no switch the service does not know");
  await pB.unroute(`${API}/inbox`);
} finally {
  await ctxA.close().catch(() => {});
  await ctxB.close().catch(() => {});
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
stopApi();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
