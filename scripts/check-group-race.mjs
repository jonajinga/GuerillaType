#!/usr/bin/env node
/* A group race (release 41e; plans/boards.md, "Release 41e, a group
   race"), the site side, in a real browser, in whichever mode the site
   was BUILT (read from the gt-api tag, as check-inbox.mjs does). The
   account service's own rules (who may start one, one at a time, the
   replay, hidden speeds, the notice, the sweep) are tested in
   workers/api/test/group-race.test.ts.

   Accounts OFF:
     O. /camps/race/ is not built; no page links to it; the practice
        page's ?grouprace= says group races are not part of this version;
        the privacy page and the guide say nothing of a group race.

   Accounts ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>),
   against the real Worker started here with a throwaway local D1:
     S. Signed out: no Group race row in Compete's panel or page since
        release 76 (M.4), and html[data-in-group] is never set;
        /camps/race/ offers Sign in, and its one way back is the
        breadcrumb to Groups, the page it is an item of.
     N. Signed in, in no group: the page says to make a group on Groups.
     Y. In a group: the group on Groups has a Group race row, to its
        part of the Group race page, which the row opens; Compete has
        none.
     G. The maker starts a race from Start a race on Groups, which opens
        it at once; the text is 25 words; the verdict line says it was
        sent.
     I. A member's inbox has one notice, with Type it, which opens the
        race; they type it and the verdict line gives their place.
     H. A member who has not typed it sees who has, not their speeds; one
        who has sees the speeds.
     R. The maker starts a race from the Group race page too: the status
        says when it closes, and Type the race is there.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-group-race.mjs
   (with accounts on, use localhost, not 127.0.0.1, so cookies stick). */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const RACE = "/camps/race/";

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

/* Before any script of the page: note whether html[data-in-group] was
   ever set, and whether it was set when the first Group race row came
   into the document. The mark is the only thing that shows the row
   (components/social.css), so a row that comes in unmarked and is
   marked later would have flashed in. */
const WATCH = () => {
  const log = { ever: false, atRow: null };
  const look = () => {
    const html = document.documentElement;
    const on = !!html && html.hasAttribute("data-in-group");
    if (on) log.ever = true;
    if (log.atRow === null && document.querySelector("[data-group-only]")) log.atRow = on;
  };
  new MutationObserver(look).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-in-group"] });
  window.__gtGroupMark = log;
};
const markOf = (p) => p.evaluate(() => window.__gtGroupMark);
/* The row on a section page and in the header's panel, as shown now. */
const rowState = (p) => p.evaluate((href) => {
  const shown = (el) => !!el && getComputedStyle(el.closest("li")).display !== "none" && el.getClientRects().length > 0;
  const onPage = document.querySelector(`main :is(a.glist__row, a.places__link)[href="${href}"]`);
  const inPanel = document.querySelector(`#section-panel-you a[href="${href}"]`);
  return {
    page: !!onPage, pageShown: shown(onPage),
    panel: !!inPanel, panelHidden: !!inPanel && getComputedStyle(inPanel.closest("li")).display === "none",
    mark: document.documentElement.hasAttribute("data-in-group"),
  };
}, RACE);

const surfaceText = (page) => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
async function typeIt(page) {
  await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await page.waitForTimeout(300);
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  /* Gaps spread as a hand's do: since release 246 the Worker refuses a
     run whose gaps all sit in a narrow band (verify.js, bot_shape). */
  for (const ch of t) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) });
  return t;
}

/* ================================================================ off */
if (!API) {
  console.log("## O. Accounts off: no group race anywhere");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  const res = await page.request.get(B + RACE);
  chk(res.status() === 404, "/camps/race/ is not built", String(res.status()));
  chk(!existsSync(join(ROOT, "_site", "camps", "race", "index.html")), "and there is no file for it");
  for (const url of ["/", "/menu/practice/", "/menu/you/", "/sitemap/"]) {
    await page.goto(B + url, { waitUntil: "load" });
    const n = await page.evaluate((href) => document.querySelectorAll(`a[href="${href}"], [data-group-only]`).length, RACE);
    chk(n === 0, `${url}: no Group race link or row`, String(n));
  }
  await page.goto(B + "/practice/?grouprace=abcdefgh1234", { waitUntil: "load" });
  await page.waitForSelector("#tt-grouprace:not([hidden])", { timeout: 15000 });
  chk(/not part of this version/.test(await page.textContent("#tt-grouprace")), "a group race's address says group races are not part of this version");
  for (const url of ["/privacy/", GUIDE_ALL]) {
    await page.goto(B + url, { waitUntil: "load" });
    const words = await page.evaluate(() => document.querySelector("main").textContent);
    chk(!/(group|camp) race/i.test(words), `${url} says nothing of a camp race`);
  }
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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  await ctx.addInitScript(WATCH);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`S: ${String(e).slice(0, 200)}`));
  await page.goto(B + "/menu/you/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  const s = await rowState(page);
  const mark = await markOf(page);
  /* Release 76 (M.4): Group race left Compete's menu for each group's
     own rows inside Groups. */
  chk(!s.page && !s.panel && !(await page.$("[data-group-only]")), "no Group race link on You's page, where Groups is, or in its panel (M.4)", JSON.stringify(s));
  chk(mark && !mark.ever, "and the page is never marked as in a group", JSON.stringify(mark));
  await page.goto(B + RACE, { waitUntil: "load" });
  await page.waitForTimeout(500);
  chk(await page.isVisible("#account-signed-out"), "/camps/race/ signed out offers Sign in");
  const crumb = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label="Breadcrumb"] a')].map((a) => [a.textContent.trim(), a.getAttribute("href")]));
  /* With no earlier page, the way back is the list as it is, without a
     remembered search (release 284: ?fresh=1). */
  chk(JSON.stringify(crumb) === '[["Camps","/camps/?fresh=1"]]', "and its one way back is Camps, the page it is an item of", JSON.stringify(crumb));
  await ctx.close();
}

const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-group-race-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const mig = spawnSync(process.execPath, [WRANGLER, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir],
  { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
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
/* The Group race page, once its answer is drawn: each group's rows. */
async function racePage(p) {
  await p.goto(B + RACE, { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => document.getElementById("race-list").getAttribute("aria-busy") === "false", null, { timeout: 15000 });
  return p.evaluate(() => ({
    none: !document.getElementById("race-none").hidden,
    groups: [...document.querySelectorAll("#race-list > section")].map((s) => ({
      id: s.dataset.group, name: s.querySelector(".glist__title").textContent,
      rows: [...s.querySelectorAll("li.person")].map((li) => [li.dataset.handle, li.querySelector(".glist__value").textContent]),
      type: !!s.querySelector('[data-race-action="type"]'), start: !!s.querySelector('[data-race-action="start"]'),
      note: (s.querySelector(".glist__footnote") || {}).textContent || "",
    })),
  }));
}
async function inboxRows(p) {
  await p.goto(B + "/you/inbox/", { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => !document.getElementById("inbox-list").hasAttribute("aria-busy"), null, { timeout: 15000 });
  /* The welcome dispatch (22 November 2026) is check-inbox's, W. */
  return p.$$eval('#inbox-list .inbox__row:not([data-kind="welcome"])', (els) => els.map((li) => ({
    kind: li.dataset.kind, text: li.querySelector(".inbox__line").textContent,
    sub: (li.querySelector(".glist__sub") || {}).textContent || "",
    actions: [...li.querySelectorAll("[data-action]")].map((b) => b.dataset.action),
  })));
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
const ctxC = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
for (const c of [ctxA, ctxB, ctxC]) await c.addInitScript(WATCH);
const pA = await ctxA.newPage(), pB = await ctxB.newPage(), pC = await ctxC.newPage();
for (const [n, p] of [["A", pA], ["B", pB], ["C", pC]]) p.on("pageerror", (e) => errors.push(`${n}: ${String(e).slice(0, 200)}`));

try {
  const a = await signIn(pA, "race-a@example.com");
  const b = await signIn(pB, "race-b@example.com");
  const c = await signIn(pC, "race-c@example.com");
  chk(!!(a && a.handle && b && b.handle && c && c.handle), "three accounts signed in", JSON.stringify([a, b, c]));

  console.log("\n## N. Signed in, in no group");
  const empty = await racePage(pA);
  chk(empty.none && empty.groups.length === 0, "Group race says to make a group on Groups", JSON.stringify(empty));

  /* A group of three: A made it, B and C are A's friends and joined. */
  for (const [p, who] of [[pB, b], [pC, c]]) {
    await apiCall(pA, "POST", `/friends/${who.handle}`);
    await apiCall(p, "POST", `/friends/${a.handle}`);
  }
  const g1 = (await apiCall(pA, "POST", "/groups")).body;
  for (const [p, who] of [[pB, b], [pC, c]]) {
    await apiCall(pA, "POST", `/groups/${g1.id}/invite`, { to: who.handle });
    await apiCall(p, "POST", `/groups/${g1.id}/join`);
  }

  console.log("\n## Y. In a group, its Group race row");
  /* Release 76 (M.4): each group on Groups has a Group race row, to its
     part of the Group race page; Compete's menu has none. */
  await pA.goto(B + "/camps/", { waitUntil: "load" });
  await pA.waitForSelector('#groups-list [data-group-action="race-page"]', { timeout: 15000 });
  const y = await pA.$$eval('#groups-list [data-group-action="race-page"]', (as) => as.map((a) => [a.querySelector(".glist__label").textContent, a.getAttribute("href")]));
  chk(JSON.stringify(y) === JSON.stringify([["Camp race", `/camps/race/#race-${g1.id}-h`]]), "the camp on Camps has a Camp race row, to its part of the Camp race page", JSON.stringify(y));
  await Promise.all([pA.waitForURL((u) => u.pathname === RACE), pA.click('#groups-list [data-group-action="race-page"]')]);
  chk(new URL(pA.url()).pathname === RACE, "and the row opens it");
  await pA.goto(B + "/menu/you/", { waitUntil: "load" });
  await pA.waitForTimeout(300);
  const yc = await rowState(pA);
  chk(!yc.page && !yc.panel, "You still has no Group race row", JSON.stringify(yc));

  console.log("\n## G. Start a race, on Groups");
  await pA.goto(B + "/camps/", { waitUntil: "load" });
  await pA.waitForSelector('#groups-list [data-group-action="race"]', { timeout: 15000 });
  const labels = await pA.$$eval(`#groups-list section .glist__row, #groups-list section .ap-pair .btn`, (els) => els.map((e) => e.textContent.trim()));
  chk(labels.includes("Duel") && labels.includes("Type a book together") && labels.includes("Start a race") && labels.includes("Invite a friend"),
    "the maker's group offers Start a race (its first button, family F) beside Duel, Type a book together and Invite a friend", labels.join(" | "));
  await Promise.all([pA.waitForURL(/\/practice\/\?grouprace=/, { timeout: 15000 }), pA.click('#groups-list [data-group-action="race"]')]);
  chk(true, "Start a race opens the race at once for its maker");
  const raceId = new URL(pA.url()).searchParams.get("grouprace");
  const textA = await typeIt(pA);
  chk(textA.split(" ").length === 25, "the text is 25 words the site picked", textA.slice(0, 60));
  const caption = await pA.evaluate(() => (document.querySelector(".tt-ranked-caption") || {}).textContent || "");
  chk(caption === `Race in ${g1.name}`, "the caption names the group", caption);
  await pA.waitForFunction(() => /^Sent\./.test((document.getElementById("tt-grouprace-verdict") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
  const vA = await pA.textContent("#tt-grouprace-verdict");
  chk(/^Sent\. .+\. You are the first to type it\.$/.test(vA), "the verdict line says it was sent, and that A was first", vA);

  console.log("\n## I. A member's notice");
  let rB = await inboxRows(pB);
  const note = rB.find((r) => r.kind === "group_race");
  chk(!!note && note.text === `${a.handle} started a race in ${g1.name}.` && /^Open until /.test(note.sub) && note.actions.includes("grouprace"),
    "B's inbox has one notice, open, with Type it", JSON.stringify(rB));
  chk(rB.filter((r) => r.kind === "group_race").length === 1, "one notice only");

  console.log("\n## H. Speeds hidden until you have typed it");
  let pageB = await racePage(pB);
  let mineB = pageB.groups.find((x) => x.id === g1.id);
  chk(!!mineB && mineB.rows.some(([h, v]) => h === a.handle && v === "Typed") && !mineB.rows.some(([, v]) => /\d/.test(v)) && mineB.type,
    "B, who has not typed it, sees that A typed it, no speed, and Type the race", JSON.stringify(mineB));

  /* Back to the inbox, where Type it is. */
  await inboxRows(pB);
  await pB.click('#inbox-list [data-kind="group_race"] .inbox__head[aria-expanded="false"]').catch(() => {});
  await Promise.all([pB.waitForURL(/\/practice\/\?grouprace=/), pB.click('#inbox-list [data-kind="group_race"] [data-action="grouprace"]')]);
  const textB = await typeIt(pB);
  chk(textB === textA, "B types the same text");
  await pB.waitForFunction(() => /^Sent\./.test((document.getElementById("tt-grouprace-verdict") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
  const vB = await pB.textContent("#tt-grouprace-verdict");
  chk(/^Sent\. .+, (1st|2nd) of 2 so far\.$/.test(vB), "B's verdict line gives B's place so far", vB);
  pageB = await racePage(pB);
  mineB = pageB.groups.find((x) => x.id === g1.id);
  chk(!!mineB && mineB.rows.filter(([, v]) => /\d/.test(v)).length === 2 && !mineB.type, "once B has typed it, B sees both speeds", JSON.stringify(mineB));
  rB = await inboxRows(pB);
  const after = rB.find((r) => r.kind === "group_race");
  chk(!!after && /^You typed it: (1st|2nd) of 2 so far\./.test(after.sub) && after.actions.includes("open") && !after.actions.includes("grouprace"),
    "B's notice now says B's place, with Open", JSON.stringify(after));

  const pageC = await racePage(pC);
  const mineC = pageC.groups.find((x) => x.id === g1.id);
  chk(!!mineC && mineC.rows.filter(([, v]) => v === "Typed").length === 2 && !mineC.rows.some(([, v]) => /\d/.test(v))
    && mineC.rows.some(([h, v]) => h === c.handle && v === "Not yet"), "C, who has not typed it, sees two Typed and no speed", JSON.stringify(mineC));
  const raw = await apiCall(pC, "GET", `/group-races/${raceId}`);
  chk(raw.status === 200 && raw.body.members.every((m) => m.wpm === null), "and the account service sends C no speed at all", JSON.stringify(raw.body && raw.body.members));

  console.log("\n## R. Start a race, on Group race");
  const g2 = (await apiCall(pA, "POST", "/groups")).body;
  await apiCall(pA, "POST", `/groups/${g2.id}/invite`, { to: b.handle });
  await apiCall(pB, "POST", `/groups/${g2.id}/join`);
  let pageA = await racePage(pA);
  const first = pageA.groups.find((x) => x.id === g1.id);
  const second = pageA.groups.find((x) => x.id === g2.id);
  chk(!!first && !first.start && !!second && second.start && /^No race yet\.$/.test(second.note),
    "the group with a race open has no Start a race; the new group has, and no race yet", JSON.stringify(pageA.groups));
  await pA.click(`#race-list section[data-group="${g2.id}"] [data-race-action="start"]`);
  await pA.waitForFunction(() => /^The race is on\./.test(document.getElementById("race-status").textContent), null, { timeout: 15000 });
  const said = await pA.textContent("#race-status");
  chk(/^The race is on\. Each of you has until \d{1,2}:\d{2} [AP]M tomorrow\.$/.test(said), "the status says when it closes", said);
  chk(await pA.isVisible(`#race-type-${g2.id}`), "and Type the race is there");
  pageA = await racePage(pA);
  chk(!pageA.groups.find((x) => x.id === g2.id).start, "Start a race goes while that race is open");
} catch (e) {
  chk(false, "the run finished", e && e.stack ? e.stack.split("\n").slice(0, 3).join(" ") : String(e));
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
stopApi();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
