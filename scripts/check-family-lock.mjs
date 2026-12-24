#!/usr/bin/env node
/* A child's place and the lock on the adult's (src/who.njk; room.js,
   room-move.js, child-room.js; workers/api/src/auth/place.ts;
   plans/families.md, "The lock"), with real browsers and the real Worker.

     A. Making one: what it cannot stop is said before the press, a way
        back is needed first, and the numbers are never drawn.
     B. The adult's place put away: in every tab, with nothing of theirs
        left in localStorage, sessionStorage, or a database a page opens,
        every account address refusing, and nothing about the child, and
        no number, in anything sent.
     C. What a child reaches: the addresses left out turn away, and no
        page shows a link to one, or a word of the adult's.
     D. The way back: the numbers, wrong and right; everything of the
        adult's as it was; five wrong in two tabs; a link by email; a
        passkey, and one that checks nobody; a press on another device.
     E. It stays put away: signed out everywhere from another device, and
        where the sign-in had ended before it was put away.
     F. After half an hour with nobody there; a move cut short; and no
        connection, in which nothing is lost.
     I. A page of the adult's that goes on writing as its place is put away.
     H. The move itself, with the tab ended between each step, and with
        the browser full.
     G. Taking a place out, and a browser that never made one.
   Past thirty days, the time a try takes, and Google and GitHub are in
   workers/api/test/place.test.ts.

   Needs a build with accounts ON pointing at a local Worker, served.
   Usage: npm run family-lock */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import CHILD from "../src/_data/childAway.js";
import { chromium } from "./lib/gate-browser.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? "  " + String(detail).slice(0, 300) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }

const SETTINGS = join(ROOT, "_site", "families", "index.html");
if (!existsSync(join(ROOT, "_site", "index.html"))) die("_site is missing. Build first (see the header of this file).");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = existsSync(SETTINGS) ? apiOf(readFileSync(SETTINGS, "utf8")) : null;
if (!API) {
  console.log("\nThis build has accounts OFF: there is no place to put away.");
  console.log("\n0 passed, 0 failed   (accounts OFF build; skipped)");
  process.exit(0);
}
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only.\nRebuild with: GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791 OG_SKIP=1 npm run build`);
}
const PORT = apiUrl.port || "80";

/* ---------------- the Worker ---------------- */
const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-lock-"));
const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], {
  cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" },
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

/* ---------------- the people ---------------- */
const browser = await chromium.launch();
const settle = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [], sent = [], refused = [];
/* A person does in an afternoon what this does in two minutes, and the
   service takes twenty sign-in requests a minute from one address. So each
   browser's requests come from an address that changes, as they do when a
   limit is not what is being tried. */
let from = 0;
const elsewhere = (ctx) => ctx.route(`${API}/auth/**`, (r) => r.continue({ headers: { ...r.request().headers(), "cf-connecting-ip": `198.51.100.${++from % 250 + 1}` } }));
const MARK = "Zebrawood", CHILD_NAME = "Juniper", SIX = "739152";

async function device() {
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("gt:room")) localStorage.setItem("tt:age13", "yes"); } catch {} });
  ctx.on("request", (r) => { const u = new URL(r.url()); if (u.origin !== new URL(B).origin) sent.push(`${r.method()} ${r.url()} ${r.postData() || ""}`); });
  await elsewhere(ctx);
  ctx.on("response", (r) => { if (r.status() > 399) r.text().then((t) => refused.push(`${r.status()} ${r.url()} ${t.slice(0, 120)}`)).catch(() => {}); if (r.status() === 429) errors.push(`429 ${r.url()}`); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  return { ctx, page };
}
/* A link by email, as a local Worker hands it back, opened and pressed. */
async function follow(page, link) {
  await page.goto(link);
  await Promise.all([page.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), page.click("button[type=submit]")]);
  await page.waitForLoadState("load");
}
async function signIn(d, email, redirect = "/privacy/") {
  await d.page.goto(`${B}/privacy/`);
  const { devLink } = await d.page.evaluate(async ([api, email, redirect]) => (await fetch(`${api}/auth/email`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, redirect, token: "" }) })).json(), [API, email, redirect]);
  await follow(d.page, devLink);
  await d.page.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 }).catch(() => {});
}
const ask = (p, method, path, body) => p.evaluate(async ([api, method, path, body]) => {
  const r = await fetch(api + path, { method, credentials: "include", headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}, [API, method, path, body]);
/* Asked again when the page was changing under the question. */
const sure = async (fn) => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i > 5 || !/context was destroyed|navigation/i.test(String(e))) throw e; await settle(500); } } };
const room = (p) => sure(() => p.evaluate(() => JSON.parse(localStorage.getItem("gt:room") || "null")));
const at = async (p, want, ms = 20000) => { await p.waitForFunction((w) => { try { const r = JSON.parse(localStorage.getItem("gt:room")); return r && r.at === w && !r.to && !r.leave && !document.documentElement.hasAttribute("data-room-moving"); } catch { return false; } }, want, { timeout: ms }).catch(() => {}); await settle(400); return ((await room(p)) || {}).at; };
const settled = (p) => p.waitForFunction(() => { const r = JSON.parse(localStorage.getItem("gt:room")); return r && !r.owed; }, null, { timeout: 10000 }).catch(() => {});
const keys = (p) => sure(() => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }));
const text = (p, sel) => p.textContent(sel).then((t) => t.replace(/\s+/g, " ").trim());
const signedIn = async (p) => (await ask(p, "GET", "/auth/me")).status === 200;
/* Who is typing?, once it has drawn its rows. */
const who = async (p) => { await p.goto(`${B}/who/`); await p.waitForFunction(() => !document.getElementById("who-faces").hidden || !document.getElementById("who-make").hidden || !document.getElementById("who-first").hidden, null, { timeout: 15000 }).catch(() => {}); await settle(300); };
const press = (p, name) => p.locator("#who-list button", { hasText: name }).first().click();
const toChild = async (p) => { await who(p); await press(p, CHILD_NAME); const r = await at(p, "child"); await settled(p); return r; };
const wayBack = async (p, handle) => { await who(p); await press(p, handle); await p.waitForFunction(() => !/One moment/.test(document.getElementById("who-back-note").textContent), null, { timeout: 15000 }).catch(() => {}); await settle(200); };
const tryNumbers = async (p, six) => { const was = await text(p, "#who-back-note"); await p.fill("#who-code", six); await p.click("#who-code-go"); await p.waitForFunction((w) => location.pathname !== "/who/" || (document.getElementById("who-back-note") && document.getElementById("who-back-note").textContent.trim() !== w && !document.getElementById("who-code-go").disabled), was, { timeout: 15000 }).catch(() => {}); await settle(200); };

const home = await device(), phone = await device();
const p = home.page, EMAIL = "adult@example.com";

/* ---------------- A ---------------- */
console.log("\nA. making a child's place");
await who(p);
chk(await p.isVisible("#who-first") && !(await p.isVisible("#who-make")) && /signs in first/.test(await text(p, "#who-first-note")), "signed out, an adult is asked to sign in first");
await signIn(home, EMAIL);
const HANDLE = (await ask(p, "GET", "/auth/me")).body.user.handle;
/* The adult's own things, of every kind a browser keeps. */
await p.evaluate(async (mark) => {
  const { getProfiles, renameProfile, getActiveId } = await import("/assets/js/profiles.js");
  if (!getProfiles().length || !localStorage.getItem("tt:profiles")) { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => x); }
  renameProfile(getActiveId(), mark);
  localStorage.setItem("tt:word-lists", JSON.stringify([{ id: "x", name: mark, words: [mark] }]));
  localStorage.setItem("gt:messages", JSON.stringify([{ ref: mark }]));
  localStorage.setItem("gt:search-recent", JSON.stringify([{ label: mark, href: "/stats/" }]));
  sessionStorage.setItem("gt-contact-draft", mark);
  const t = await import("/assets/js/engine/custom-text.js");
  const add = t.saveCustomText || t.addCustomText || t.saveText;
  if (add) await Promise.resolve(add({ title: mark, text: `${mark} and more words to type here.` })).catch(() => {});
}, MARK);
await who(p);
chk(await p.isVisible("#who-make"), "signed in, with a link by email behind them, the page offers a place");
const warn = await p.locator("#who-no-safe").boundingBox(), go = await p.locator("#who-make-go").boundingBox();
chk(/keeps a child from wandering in/.test(await text(p, "#who-no-safe")) && /no safe/.test(await text(p, "#who-no-safe")) && /browser's tools could read/.test(await text(p, "#who-no-safe").then((t) => t.replace(/’/g, "'"))) && warn && go && warn.y < go.y, "it says, above the button, that this is no safe");
chk((await p.$$eval("#who-six, #who-six-again, #who-code, #who-new, #who-new-again", (e) => e.map((x) => `${x.type} ${x.autocomplete} ${x.name}`))).every((x) => x === "password off "), "every field for the numbers hides them, and offers none back");
await p.fill("#who-name", CHILD_NAME);
for (const [a, b, why] of [["12", "12", "Type six numbers"], ["123456", "123456", "harder to guess"], ["777777", "777777", "harder to guess"], [SIX, "739153", "do not match"]]) {
  await p.fill("#who-six", a); await p.fill("#who-six-again", b); await p.click("#who-make-go"); await settle(150);
  chk((await text(p, "#who-make-note")).includes(why), `${a} and ${b}: ${why}`, await text(p, "#who-make-note"));
}
const before = await keys(p);
const tab = await home.ctx.newPage();
tab.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
await tab.goto(`${B}/stats/`);
await settle(500);
await p.fill("#who-six", SIX); await p.fill("#who-six-again", SIX);
/* A socket of the adult's, open in the other tab, and what a service
   worker's push address and notices would be. */
await tab.evaluate((u) => { window.__s = new WebSocket(u); }, B.replace(/^http/, "ws") + "/nothing").catch(() => {});
await p.evaluate(() => {
  const gone = [];
  const note = (x) => { gone.push(x); sessionStorage.setItem("gt:room-tab-heard", gone.join()); };
  const reg = { getNotifications: async () => [{ close: () => note("notice") }], pushManager: { getSubscription: async () => ({ unsubscribe: async () => { note("address"); return true; } }) } };
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { getRegistration: async () => reg, addEventListener() {}, ready: new Promise(() => {}) } });
});
await p.click("#who-make-go");

/* ---------------- B ---------------- */
console.log("\nB. the adult's place put away");
chk(await at(p, "child") === "child" && new URL(p.url()).pathname === "/child/", "the child's place opens, on the child's own page", p.url());
await settled(p);
await tab.waitForURL("**/who/", { timeout: 8000 }).catch(() => {});
chk(new URL(tab.url()).pathname === "/who/" && !(await tab.textContent("main")).includes(MARK), "the other tab has left what it showed", tab.url());
const left = await keys(p);
const has = Object.entries(left).filter(([k, v]) => k !== "gt:room" && (v.includes(MARK) || v.includes(HANDLE))).map(([k]) => k);
chk(!has.length && !left["tt:session.v1"], "nothing of the adult's is left in localStorage", has.join(", "));
chk(JSON.parse(left["tt:profiles"] || "[]").map((x) => x.name).join() === CHILD_NAME, "the one profile is the child's");
chk(!JSON.stringify(await room(p)).includes(SIX) && !Object.values(left).some((v) => v.includes(SIX)), "the numbers are kept nowhere in the browser");
const tabKeys = await tab.evaluate(() => Object.keys(sessionStorage));
chk(!(await p.evaluate(() => sessionStorage.getItem("gt-contact-draft"))), "nor what a tab held for itself", tabKeys.join());
const dbs = await p.evaluate(async () => { const { dbName } = await import("/assets/js/room.js"); return ["tt-texts", "tt-custom", "tt-replays", "gt-highlights", "gt-own-picture", "gt-own-font", "gt-wikipedia"].map(dbName); });
chk(dbs.every((n) => n.endsWith("-child")), "every database a page opens is the child's own");
for (const [m, path] of [["GET", "/auth/me"], ["GET", "/sync"], ["GET", "/inbox"], ["GET", "/friends"], ["GET", "/families"], ["GET", "/classes"], ["GET", "/groups"], ["GET", "/me/public"], ["GET", "/auth/passkeys"], ["GET", "/auth/places"], ["DELETE", "/auth/account"]]) {
  const a = await ask(p, m, path), b = await ask(tab, m, path);
  if (a.status !== 401 || b.status !== 401) chk(false, `${m} ${path} refuses, in both tabs`, `${a.status} ${b.status}`);
}
chk((await p.evaluate(() => sessionStorage.getItem("gt:room-tab-heard"))) === "notice,address", "the browser took down a notice that was showing, and forgot the address they come to");
chk((await tab.evaluate(() => typeof window.__s)) === "undefined", "and the other tab's page went, with any socket it held");
chk(true, "eleven account addresses refuse, in both tabs");
const about = sent.filter((s) => s.includes(CHILD_NAME) || s.includes(encodeURIComponent(CHILD_NAME)) || s.includes(SIX));
chk(!about.length, "nothing sent to anyone holds the child's name or a number", about.join(" | "));
chk(sent.filter((s) => /\/auth\/place/.test(s)).every((s) => !/[?&]/.test(s.split(" ")[1])), "and no secret goes in an address");

/* ---------------- C ---------------- */
console.log("\nC. what a child reaches");
for (const a of CHILD.away) {
  const path = `/${a.replace("$", "")}/`;
  if (!existsSync(join(ROOT, "_site", path, "index.html"))) continue;
  await p.goto(B + path).catch(() => {});
  await p.waitForURL("**/who/**", { timeout: 5000 }).catch(() => {});
  if (new URL(p.url()).pathname !== "/who/") chk(false, `${path} turns a child away`, p.url());
}
await settle(1000);
chk(/not part of a child.s place/.test(await text(p, "#who-said")), `each of the addresses left out turns a child away, and says why`);
await p.goto(`${B}/practice/?duel=abc`); await p.waitForURL("**/who/**", { timeout: 5000 }).catch(() => {});
chk(new URL(p.url()).pathname === "/who/", "and so does Practice asked for a duel");
for (const w of [1280, 390]) {
  await p.setViewportSize({ width: w, height: 844 });
  for (const path of ["/", "/child/", "/first-keys/", "/practice/", "/lessons/", "/library/", "/games/", "/stats/", "/settings/", "/today/", "/menu/you/", "/menu/library/", "/menu/learn/", "/families/join/", "/guide/", "/about/"]) {
    await p.goto(B + path); await settle(350);
    const open = await p.$('[aria-controls="picture-menu"]:visible');
    if (open) { await open.click().catch(() => {}); await settle(250); }
    const bad = await p.evaluate(([re, mark, handle]) => {
      const away = eval(re), out = [];
      for (const a of document.querySelectorAll("a[href]")) { const u = new URL(a.href); if (u.origin === location.origin && away.test(u.pathname) && a.getClientRects().length && getComputedStyle(a).visibility !== "hidden") out.push(`${u.pathname} (${a.textContent.trim().slice(0, 30)})`); }
      const words = document.body.innerText; if (words.includes(mark) || words.includes(handle)) out.push("the adult's name");
      return [...new Set(out)];
    }, [CHILD.pattern, MARK, HANDLE]);
    if (bad.length) chk(false, `${path} at ${w}: no link to what is left out, and nothing of the adult's`, bad.join(", "));
  }
}
chk(true, "sixteen pages and your picture's menu looked over, at 1280 and 390 px");
await p.setViewportSize({ width: 1280, height: 900 });
const typeRun = async (q) => {
  await q.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  await q.click("#tt-text").catch(() => {});
  await q.keyboard.type(await q.$$eval("#tt-text .tt-char", (c) => c.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join("")), { delay: 110 }); /* a person's speed: a faster run is not counted for anyone */
  await q.waitForSelector("#tt-share", { state: "attached", timeout: 15000 }).catch(() => {});
  await settle(1500);
};
const counted = (q) => { const got = []; q.on("request", (r) => { const u = r.url(); if (/umami/.test(u) || /\/(totals|ticker|passages)\b/.test(u) && r.method() === "POST") got.push(`${r.method()} ${u}`); }); return got; };
const forChild = counted(p);
/* Share: a run's link carries the words typed and every key pressed. */
const shown = () => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => e.id || e.outerHTML.slice(0, 60)), CHILD.shares);
const book = "/library/moby-dick/";
for (const path of [book, "/today/", "/stats/", "/practice/?mode=words&words=10"]) {
  await p.goto(B + path); await settle(700);
  const s = await shown(); if (s.length) chk(false, `${path} shows no Share`, s.join(", "));
}
await typeRun(p);
chk(!!(await p.$("#tt-share")) && !(await shown()).length, "a run's card has no Share, nor has a book, Today, or Stats", (await shown()).join(", "));
await p.evaluate(() => { document.getElementById("tt-share")?.click(); window.ttOpenShareSheet({ title: "x", text: "x", fullUrl: "/", kind: "result" }); }); await settle(400);
chk(!(await p.$("[data-share-heading]")), "and the sheet opens for nobody there");
/* A picture book is the computer's: the child types in it, and the adult finishes it. */
const BOOK = JSON.stringify({ ship: { at: new Date().toISOString(), last: new Date().toISOString(), done: 20, by: [{ from: 0, to: 20, who: CHILD_NAME }] } });
await p.evaluate((b) => localStorage.setItem("gt:books", b), BOOK);
chk(!forChild.length, "a child's run and visits are counted nowhere", forChild.join(", "));
{
  const v = await browser.newContext(), q = await v.newPage(), got = counted(q);
  await q.goto(`${B}/practice/?mode=words&words=10`); await typeRun(q);
  chk(got.some((x) => /\/totals\//.test(x)), "though a visitor's run is", got.join(", "));
  await v.close();
}
await p.goto(`${B}/privacy/`);
await p.locator('header [aria-controls="picture-menu"]:visible').first().click(); await settle(300);
chk(await p.isVisible('.picture-menu a[href="/who/"]') && !(await p.isVisible("#header-signin")), "your picture's menu has Who is typing?, and no Sign in");
/* The child types, and the runs are the child's. */
await p.evaluate(() => import("/assets/js/profiles.js").then((m) => m.updateActive((x) => { x.lifetime.sessions = 3; return x; })));

/* ---------------- D ---------------- */
console.log("\nD. the way back");
await wayBack(p, HANDLE);
chk(await p.isVisible("#who-numbers") && await p.isVisible("#who-mail") && !(await p.isVisible("#who-passkey")) && !(await p.isVisible("#who-sign")), "the numbers and a link by email are offered, and no passkey where there is none");
await tryNumbers(p, "202481");
chk(/4 tries are left/.test(await text(p, "#who-back-note")) && (await room(p)).at === "child" && await p.inputValue("#who-code") === "", "wrong numbers open nothing, and say how many tries are left", await text(p, "#who-back-note"));
await tryNumbers(p, SIX);
chk(await at(p, "own") === "own" && await signedIn(p), "the right ones open it, signed in", p.url());
chk((await p.evaluate(() => localStorage.getItem("gt:books"))) === BOOK, "a picture book the child began is there for the adult to finish");
await p.evaluate(() => localStorage.removeItem("gt:books"));
const after = await keys(p);
const same = ["tt:word-lists", "gt:messages", "gt:search-recent", "tt:custom-texts"].filter((k) => before[k] !== after[k]);
chk(!same.length && JSON.parse(after["tt:profiles"]).some((x) => x.name === MARK) && !after["tt:profiles"].includes(CHILD_NAME), "everything of the adult's is as it was, and nothing of the child's is among it", same.join(", "));
chk(Object.keys(before).filter((k) => !(k in after) && !/^tt:(sync|session|running|you-head)|^gt:(in-group|rival|reading)|inbox/.test(k)).length === 0, "no key of theirs was lost", Object.keys(before).filter((k) => !(k in after)).join(", "));

await toChild(p);
chk(JSON.parse((await keys(p))["tt:profiles"])[0].lifetime.sessions === 3, "the child's runs were waiting too");
await wayBack(p, HANDLE); await wayBack(tab, HANDLE);
for (let i = 0; i < 5; i++) await tryNumbers(i % 2 ? tab : p, `40281${i}`);
await wayBack(p, HANDLE);
chk(!(await p.isVisible("#who-numbers")) && /no longer work/.test(await text(p, "#who-back-note")), "after five wrong, in two tabs, the numbers are gone", await text(p, "#who-back-note"));
const mail = p.waitForResponse((r) => r.url().endsWith("/auth/place/mail") && r.request().method() === "POST");
await p.click("#who-mail");
const posted = await (await mail).json();
chk(!JSON.stringify({ ...posted, devLink: "" }).includes("@") && !(await p.textContent("main")).includes(EMAIL), "the link goes to an address the page is never told");
await follow(p, posted.devLink);
chk(await at(p, "own") === "own" && await signedIn(p), "and opens the place", p.url());
await who(p);
chk(/Choose six/.test(await text(p, "#who-said")) && await p.isVisible("#who-change-row"), "new numbers are asked for", await text(p, "#who-said"));
await p.click("#who-change-row"); await p.fill("#who-new", SIX); await p.fill("#who-new-again", SIX); await p.click("#who-change-form button[type=submit]"); await settle(900);

/* A passkey, on a device made of software. A browser asks for one only in
   the tab in front. */
await tab.close(); await p.bringToFront();
const cdp = await home.ctx.newCDPSession(p);
await cdp.send("WebAuthn.enable");
const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
await p.goto(`${B}/you/account/passkeys/`); await p.waitForSelector("#passkey-add:visible"); await p.waitForFunction(() => /No passkeys yet/.test(document.getElementById("passkeys-status").textContent), null, { timeout: 10000 }).catch(() => {}); await p.click("#passkey-add"); await settle(2000);
chk((await ask(p, "GET", "/auth/passkeys")).body.passkeys.length === 1, "a passkey is added", `${await text(p, "#account-error")} ${JSON.stringify((await ask(p, "GET", "/auth/passkeys")).body)} ${refused.slice(-3).join(" ")}`);
await toChild(p);
await wayBack(p, HANDLE);
chk(await p.isVisible("#who-passkey"), "with a passkey on the account, it is offered first");
await cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified: false });
await p.click("#who-passkey"); await settle(2500);
chk((await room(p)).at === "child" && !(await signedIn(p)), "a passkey that did not check the person opens nothing");
await cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified: true });
await wayBack(p, HANDLE);
await p.click("#who-passkey");
chk(await at(p, "own") === "own" && await signedIn(p), "one that did opens it", p.url());

await signIn(phone, EMAIL);
await p.bringToFront();
await toChild(p);
await phone.page.goto(`${B}/you/account/`); await phone.page.waitForSelector("#places-away:not([hidden])", { timeout: 15000 }).catch(() => {});
chk(/Chrome on Linux|Chrome/.test(await text(phone.page, "#places-away-list")), "another device lists the computer it is put away on", await text(phone.page, "#places-away-list"));
await phone.page.click("#places-away-list button"); await settle(800);
await wayBack(p, HANDLE);
chk(await p.isVisible("#who-in"), "let in from there, the computer offers to open it");
await p.click("#who-in");
chk(await at(p, "own") === "own" && await signedIn(p), "with no numbers", p.url());

/* ---------------- E ---------------- */
console.log("\nE. it stays put away");
await toChild(p);
await ask(phone.page, "POST", "/auth/logout-all");
await p.goto(`${B}/`); await settle(500);
chk((await room(p)).at === "child" && !(await signedIn(p)), "signing out everywhere from another device opens nothing");
await wayBack(p, HANDLE); await tryNumbers(p, SIX);
chk(await at(p, "own") === "own" && await signedIn(p), "and the numbers still do");
/* (Three links to one address in a quarter of an hour is the most the
   service sends, so from here on the passkey opens it.) */
await who(p); await ask(p, "POST", "/auth/logout-all"); await press(p, CHILD_NAME); await at(p, "child"); await settled(p);
await wayBack(p, HANDLE);
chk((await room(p)).at === "child" && !(await p.isVisible("#who-numbers")) && await p.isVisible("#who-sign"), "where the sign-in had ended first, only a sign-in that proves who it is will do", await text(p, "#who-back-note"));
await p.click("#who-sign"); await p.waitForURL("**/you/account/**", { timeout: 8000 }).catch(() => {});
await p.waitForSelector("#signin-email", { state: "visible", timeout: 8000 }).catch(() => {});
chk(await p.isVisible("#signin-email"), "and the page to sign in on opens for it alone", p.url());
await wayBack(p, HANDLE); await p.click("#who-passkey");
chk(await at(p, "own") === "own" && await signedIn(p), "the passkey brings it back", p.url());

/* ---------------- F ---------------- */
console.log("\nF. nobody there, a move cut short, no connection");
await p.goto(`${B}/stats/`); await settle(400);
await p.evaluate(() => localStorage.setItem("gt:room-last", String(Date.now() - 31 * 60e3)));
await p.goto(`${B}/stats/`);
chk(await at(p, "child") === "child" && new URL(p.url()).pathname === "/who/", "half an hour with nobody there puts it away", p.url());
await settled(p);
await wayBack(p, HANDLE);
if (await p.isVisible("#who-passkey")) await p.click("#who-passkey");
chk(await at(p, "own") === "own", "and the adult comes back");
/* Cut short after the point of no return: the next page finishes it. */
await p.goto(`${B}/privacy/`);
await p.evaluate(async () => {
  const { writeAside, writeRoom } = await import("/assets/js/room-move.js");
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^gt:room|device-id|count-/.test(k)) o[k] = localStorage.getItem(k); }
  await writeAside("own", { keys: o }); writeRoom({ to: "child", then: { owed: true } });
  for (const k of Object.keys(o).slice(0, 5)) localStorage.removeItem(k);
});
await p.goto(`${B}/stats/`);
chk(await at(p, "child") === "child" && !(await keys(p))["tt:session.v1"], "a move cut short is finished by the next page");
await settled(p); await wayBack(p, HANDLE); await p.click("#who-passkey");
await at(p, "own");
chk(JSON.parse((await keys(p))["tt:word-lists"] || "[{}]")[0].name === MARK, "with nothing lost");
await who(p);
await home.ctx.route(`${API}/**`, (r) => r.abort());
await press(p, CHILD_NAME);
chk(await at(p, "child") === "child" && (await room(p)).owed === true, "with no connection the place still closes at once, and remembers to say so");
await wayBack(p, HANDLE);
chk(/no connection/i.test(await text(p, "#who-back-note")) && !(await p.isVisible("#who-numbers")), "and does not open", await text(p, "#who-back-note"));
await home.ctx.unroute(`${API}/**`);
await p.goto(`${B}/`); await settled(p); await settle(300);
chk(!(await room(p)).owed && !(await signedIn(p)), "the service is told when the connection is back");
await wayBack(p, HANDLE); await p.click("#who-passkey"); await at(p, "own");

/* ---------------- I ---------------- */
console.log("\nI. a page of the adult's that goes on writing");
{
  /* Two tabs that write what is theirs every few milliseconds, before,
     during, and after the move, and will not leave when told. */
  const late = await home.ctx.newPage();
  await late.goto(`${B}/stats/`); await settle(600);
  const write = (mark) => { window.__n = setInterval(() => { try { localStorage.setItem("tt:late", mark); const ps = localStorage.getItem("tt:kept-late") || JSON.stringify([{ id: "z", name: mark }]); localStorage.setItem("tt:kept-late", ps); } catch {} }, 2); };
  await late.evaluate(async () => { const { dbName } = await import(`/assets/js/room.js?v=${window.__cssVersion}`); setInterval(() => localStorage.setItem("gt:room-late", dbName("tt-texts")), 50); });
  await late.evaluate(write, MARK);
  await late.route("**/who/**", () => {});           // it asks for the page and never gets it, so it stays
  await who(p); await p.evaluate(write, MARK);
  await p.bringToFront(); await press(p, CHILD_NAME);
  const got = await at(p, "child"); await settle(1500);
  const seen = Object.entries(await keys(p)).filter(([k, v]) => k !== "gt:room" && v.includes(MARK)).map(([k]) => k);
  chk(got === "child" && !seen.length, "neither it nor another tab puts anything back", seen.join(", "));
  chk((await keys(p))["gt:room-late"] === "tt-texts", "and the other tab still opens the adult's databases, not the child's", (await keys(p))["gt:room-late"]);
  await late.close(); await p.bringToFront(); await settled(p); await p.evaluate(() => localStorage.removeItem("gt:room-late"));
  await wayBack(p, HANDLE); await p.click("#who-passkey"); await at(p, "own");
  chk((await keys(p))["tt:late"] === MARK, "what it wrote in time came back with the rest");
  await p.evaluate(() => { localStorage.removeItem("tt:late"); localStorage.removeItem("tt:kept-late"); });
}

/* ---------------- H ---------------- */
console.log("\nH. the move itself: a tab ended between each step, and a browser that is full");
/* The state each step leaves behind it, made by hand, and then the next
   page: the adult's place is whole, open or put away, and never half. */
const plain = (k, v) => (k === "tt:profiles" ? JSON.stringify(JSON.parse(v).map(({ sync, ...rest }) => rest)) : v);
const mine = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, plain(k, v)]).filter(([k]) => /^(tt:(word-lists|custom-texts|profiles)|gt:(messages|search-recent))$/.test(k)));
await p.goto(`${B}/privacy/`); await settle(500);
const whole = JSON.stringify(mine(await keys(p)));
for (const [step, want] of [["told the others to go", "own"], ["copied, and not yet decided", "own"], ["decided, with nothing cleared", "child"], ["half cleared", "child"], ["cleared, with the child's half in", "child"], ["all in, and not yet said so", "child"], ["said so, with the copy not yet dropped", "child"]]) {
  await p.evaluate(async (step) => {
    const { readAside, writeAside, writeRoom } = await import("/assets/js/room-move.js"), stays = /^gt:room|^tt:(device-id|count-)/;
    const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!stays.test(k)) o[k] = localStorage.getItem(k); }
    if (step.startsWith("told")) { writeRoom({ leave: Date.now() - 2e4 }); return; }
    await writeAside("own", { keys: o });
    if (step.startsWith("copied")) return;
    const kid = (await readAside("child")).keys, names = Object.keys(o), kids = Object.entries(kid);
    if (step.startsWith("said")) { for (const k of names) localStorage.removeItem(k); for (const [k, v] of kids) localStorage.setItem(k, v); writeRoom({ at: "child", owed: true }); return; }
    writeRoom({ to: "child", then: { owed: true } });
    if (step.startsWith("half")) for (const k of names.slice(0, names.length >> 1)) localStorage.removeItem(k);
    if (step.startsWith("cleared") || step.startsWith("all")) { for (const k of names) localStorage.removeItem(k); for (const [k, v] of step.startsWith("all") ? kids : kids.slice(0, 1)) localStorage.setItem(k, v); }
  }, step);
  const next = await home.ctx.newPage();
  next.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await p.goto("about:blank");
  await next.goto(`${B}/stats/`);
  const got = await at(next, want);
  /* The move may load the page once more, and a page that has only begun has no body. All of it is read. */
  const seen = await (await next.waitForFunction((m) => document.readyState === "complete" && document.body && { has: document.body.innerText.includes(m) }, MARK, { timeout: 20000 })).evaluate((r) => r.has);
  let ok = got === want && (want === "own" || !(seen || JSON.stringify(await keys(next)).includes(MARK)));
  await next.close(); await p.bringToFront(); await p.goto(`${B}/privacy/`);
  if (want === "child") { await settled(p); await wayBack(p, HANDLE); await p.click("#who-passkey"); ok = ok && await at(p, "own") === "own"; await p.goto(`${B}/privacy/`); await settle(400); }
  const now = JSON.stringify(mine(await keys(p)));
  chk(ok && now === whole, `${step}: ${want === "own" ? "still the adult's" : "the child's, and then the adult's again"}, whole`, `${got}${now === whole ? "" : " changed"}`);
}
/* localStorage full to the last character, by the adult's own things. */
await p.evaluate(() => { let n = 1 << 20; let s = ""; while (n > 0) { try { localStorage.setItem("tt:filler", s + "x".repeat(n)); s += "x".repeat(n); } catch { n >>= 1; } } });
await toChild(p);
chk((await room(p)).at === "child" && !(await keys(p))["tt:filler"], "with localStorage full, the adult's place is still put away");
await wayBack(p, HANDLE); await p.click("#who-passkey"); await at(p, "own");
chk(((await keys(p))["tt:filler"] || "").length > 1e6 && JSON.stringify(mine(await keys(p))) === whole, "and comes back, every character");
/* No room for the copy: nothing may change. */
await who(p);
await p.evaluate(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (this.transaction.db.name === "gt-rooms" && k === "own") throw new DOMException("full", "QuotaExceededError"); return put.call(this, v, k); }; });
await press(p, CHILD_NAME); await settle(3000);
chk((await room(p)).at === "own" && !(await room(p)).leave && await signedIn(p) && JSON.stringify(mine(await keys(p))) === whole, "with no space for the copy, nothing is changed");
chk(/too little space/.test(await text(p, "#who-said")), "and the page says so", await text(p, "#who-said"));
await p.goto(`${B}/privacy/`);
/* The copy was made, and then the other room does not fit: undone. */
await who(p);
await p.evaluate(async () => { const { raw } = await import(`/assets/js/room.js?v=${window.__cssVersion}`); const set = raw.set; let once = true; raw.set = (k, v) => { if (once && k === "tt:profiles") { once = false; throw new DOMException("full", "QuotaExceededError"); } set(k, v); }; });
await press(p, CHILD_NAME); await settle(3000);
chk((await room(p)).at === "own" && !(await room(p)).to && !(await room(p)).owed && await signedIn(p) && JSON.stringify(mine(await keys(p))) === whole, "with no space for the child's, the move is undone, and the adult's is whole");
await p.evaluate(() => localStorage.removeItem("tt:filler"));

/* ---------------- G ---------------- */
console.log("\nG. taking a place out");
await who(p);
await press(p, `Delete ${CHILD_NAME}`); await p.waitForSelector("#confirm-modal[open]");
chk(/deleted for good/.test(await text(p, "#confirm-modal [data-message]")), "it asks first, saying what goes");
await p.fill("#confirm-modal [data-typed-input]", "delete"); await p.click("#confirm-modal [data-ok]"); await settle(1500);
chk(!(await room(p)) && (await p.evaluate(async () => (await indexedDB.databases()).map((d) => d.name).filter((n) => n.endsWith("-child")).length)) === 0 && JSON.parse((await keys(p))["tt:profiles"]).some((x) => x.name === MARK), "nothing of the child's is left, and all of the adult's is");
const other = await device(), asked = [];
other.page.on("request", (r) => asked.push(new URL(r.url()).pathname));
await other.page.goto(`${B}/`); await settle(500);
chk(!asked.some((a) => /room-|rooms\/|who-page/.test(a)) && !(await room(other.page)), "a browser that never made one loads nothing of this", asked.filter((a) => /room/.test(a)).join());
chk(!errors.length, "no page error", errors.slice(0, 4).join(" | "));

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close();
stopApi();
process.exit(fail ? 1 : 0);
