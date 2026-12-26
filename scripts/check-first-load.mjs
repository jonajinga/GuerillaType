#!/usr/bin/env node
/* check-first-load: how much the typing page asks for before a person can
   type, and that nobody loses a key while it comes
   (plans/front-page-speed.md).

     A. The scripts that the front page, main.js, and practice-boot.js
        bring by their import lines, in files and in KB as the live host
        sends them, stay under the ceilings in scripts/lib/first-load.json.
        A ceiling only goes down.
     B. On a slow line (1.6 Mbps, 150 ms) and a device slowed four times,
        over HTTP/2, somebody types from the moment the words show and goes
        straight on through the engine's start. Every key counts, each in
        its place, every slip is counted, and the clock starts at the first
        key: the timed test on a phone and on a computer, a quote, and a
        page of a book taken up again where it was left. With accounts on,
        also for a person signed in.
     C. Where the engine must draw another text than the first paint did,
        the keys typed against the first are not counted against the
        second: its run has not begun.
     D. With accounts on: a ranked run shows no words before Start, so
        there is nothing to type too early.

     E. The end of a run comes after the page (pages/practice-end.js). A run
        that ends first shows its figures at once, and when the rest has come
        nothing has moved: the first run, a new best, and an ordinary one, on
        a phone and a computer. With the line cut after the last key the run
        is kept, and the next page that opens records it, whole: its place in
        the history, its keys, its achievements, its coins, and its replay,
        the same as a run that was not cut, and once, however often a page
        opens, and in how many tabs. Two runs in a row are two; a run typed
        yesterday counts for yesterday.

   When the engine starts is printed and not judged, since it goes by the
   machine as much as by the page.

   Usage: node scripts/check-first-load.mjs     (it serves _site itself)
     PORT=8790       its port
     FL_ONLY=quote   only the cases of B, C, D, and E whose name has this in it
     FL_TRY=1        A prints its count and judges nothing */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, constants } from "node:zlib";
import { chromium } from "./lib/gate-browser.mjs";
import { readApi } from "./lib/signed-page.mjs";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), SITE = join(ROOT, "_site"), PORT = Number(process.env.PORT || 8790), B = `https://127.0.0.1:${PORT}`;
if (!existsSync(join(SITE, "index.html"))) { console.log("No _site: run `OG_SKIP=1 npm run build` first."); process.exit(1); }
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const api = readApi(SITE), build = api ? "accounts" : "plain";

console.log(`A. what the typing page brings (${api ? "accounts on" : "accounts off"})`);
{
  const files = new Map(), html = readFileSync(join(SITE, "index.html"), "utf8");
  const add = (rel) => {
    if (files.has(rel)) return;
    const js = readFileSync(join(SITE, "assets/js", rel), "utf8");
    files.set(rel, brotliCompressSync(js, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }).length);
    for (const m of js.matchAll(/(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"'?]+\.js)(?:\?[^"']*)?["']/g)) add(posix.normalize(posix.join(posix.dirname(rel), m[1])));
  };
  const entries = [...html.matchAll(/<script\b[^>]*\bsrc=["']?\/assets\/js\/([^"'?\s>]+)[^>]*>/g)].filter((m) => /type=["']?module/.test(m[0])).map((m) => m[1]);
  [...new Set([...entries, "main.js", "pages/practice-boot.js"])].forEach(add);
  const kb = Math.round([...files.values()].reduce((a, b) => a + b, 0) / 1024), top = JSON.parse(readFileSync(join(ROOT, "scripts/lib/first-load.json"), "utf8"))[build];
  if (process.env.FL_TRY) console.log(`  ${files.size} files, ${kb} KB`);
  else {
    chk(files.size <= top.files, "no more files than the ceiling", `${files.size} of ${top.files}`);
    chk(kb <= top.kb, "no more KB than the ceiling", `${kb} of ${top.kb}`);
  }
}

const server = spawn(process.execPath, [join(ROOT, "scripts/lib/prod-server.mjs"), SITE, String(PORT), "h2"], { stdio: "ignore" });
process.on("exit", () => server.kill());
await new Promise((r) => setTimeout(r, 1500));
const browser = await chromium.launch();
const only = process.env.FL_ONLY || "", want = (name) => name.includes(only);
const WORDS = "#tt-text .tt-char:not(.tt-char--before)";

async function open({ phone = false, signed = false } = {}) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, serviceWorkers: "block", viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  if (api) await p.route(`${api}/**`, (r) => {
    const headers = { "access-control-allow-origin": B, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" }, path = new URL(r.request().url()).pathname;
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers });
    const me = path === "/auth/me", ok = me && signed;
    return r.fulfill({ status: ok ? 200 : me ? 401 : 404, headers, contentType: "application/json", body: JSON.stringify(ok ? USER() : { error: me ? "unauthenticated" : "not_found" }) });
  });
  await p.addInitScript(() => {
    window.__keys = [];
    addEventListener("keydown", (e) => window.__keys.push(e.timeStamp), true);
    let v;
    Object.defineProperty(window, "__ttBooted", { configurable: true, get: () => v, set: (x) => { v = x; window.__startedAt ??= performance.now(); } });
  });
  /* The visit before: a page of the site at full speed, for what is kept. */
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  if (signed) await p.evaluate((u) => localStorage.setItem("tt:session.v1", JSON.stringify({ ...u, lastVerifiedAt: new Date().toISOString() })), USER());
  const cdp = await ctx.newCDPSession(p);
  const slow = async () => {
    await cdp.send("Network.enable");
    await cdp.send("Network.clearBrowserCache");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1600 * 128, uploadThroughput: 750 * 128 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  };
  return { ctx, p, errors, slow };
}
const USER = () => ({ user: { id: "u-1", handle: "QuietOtter214" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });

/* Types from the first words on, through the engine's start, `on` letters
   past it. Gives what was typed and what the engine made of it. */
async function typeThrough(p, url, { gap = 100, slips = false, on = 20 } = {}) {
  await p.goto(B + url, { waitUntil: "commit" });
  await p.waitForFunction((q) => (window.__ttEarlyStop || window.__ttBooted) && document.querySelector(q), WORDS, { timeout: 60000, polling: 20 });
  const text = await p.evaluate((q) => [...document.querySelectorAll(q)].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""), WORDS);
  let n = 0, wrong = 0, end = Infinity, due = Date.now();
  while (n < Math.min(text.length, end)) {
    if (slips && n % 9 === 4 && /[a-z]/.test(text[n])) { await p.keyboard.type(text[n] === "q" ? "z" : "q"); await p.keyboard.press("Backspace"); wrong++; }
    await p.keyboard.type(keyFor(text[n], true));
    n++;
    if (end === Infinity && n % 5 === 0 && await p.evaluate(() => !!(window.__ttBooted && window.__tt))) end = n + on;
    due += gap;
    await p.waitForTimeout(Math.max(1, due - Date.now()));
  }
  await p.waitForFunction(() => window.__ttBooted && window.__tt, null, { timeout: 60000 });
  await p.waitForTimeout(600);
  const got = await p.evaluate((q) => {
    const e = window.__tt, cells = [...document.querySelectorAll(q)], k = window.__keys;
    return { same: e.target, cursor: e.cursor, errors: e.errors, right: cells.filter((c) => c.classList.contains("tt-char--correct")).length, bad: cells.filter((c) => c.classList.contains("tt-char--incorrect")).length, clock: Math.round(e.startTs - k[0]), begun: e.startTs > 0, first: Math.round(k[0]), engine: Math.round(window.__startedAt), before: k.filter((t) => t < window.__startedAt).length };
  }, WORDS);
  return { text, n, wrong, ...got };
}
const plain = (s) => String(s).replace(/\s+/g, " ");
const judge = (name, r, errors) => {
  chk(r.before > 5 && r.cursor === r.n && r.right === r.n && r.bad === 0 && r.errors === r.wrong && plain(r.same).startsWith(plain(r.text.slice(0, r.n))), `${name}: every key counts, in its place`, `${r.n} letters, ${r.before} keys before the engine, cursor ${r.cursor}, right ${r.right}, slips ${r.errors} of ${r.wrong}`);
  chk(r.begun && Math.abs(r.clock) <= 5, `${name}: the clock starts at the first key`, `${r.clock} ms apart`);
  chk(!errors.length, `${name}: no page error`, errors.join(" | "));
  console.log(`        first key at ${r.first} ms, the engine at ${r.engine} ms`);
};

console.log("\nB. typing before the engine has come");
const cases = [
  ["timed test, phone", "/", { phone: true }, { gap: 150, slips: true }],
  ["timed test, computer", "/", {}, { gap: 60 }],
  ["quote", "/practice/?mode=quote", {}, {}],
  ["lesson 1", "/practice/?lesson=1", { phone: true }, { gap: 150 }],
  ["lesson 5", "/practice/?lesson=5", {}, {}],
  ...(api ? [["timed test, signed in", "/", { signed: true }, { slips: true }], ["quote, signed in", "/practice/?mode=quote", { signed: true, phone: true }, { gap: 150 }]] : []),
];
for (const [name, url, how, type] of cases) if (want(name)) {
  const { ctx, p, errors, slow } = await open(how);
  await slow();
  judge(name, await typeThrough(p, url, type), errors);
  await ctx.close();
}
if (want("book")) {
  const dir = join(SITE, "data/books"), book = readdirSync(dir).filter((d) => existsSync(join(SITE, "library", d, "index.html")) && existsSync(join(dir, d, "index.json"))).sort()[0], url = `/practice/?book=${book}&ch=0&page=0`;
  const { ctx, p, errors, slow } = await open();
  await p.goto(B + url, { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 20000 });
  const all = await p.evaluate(() => window.__tt.target);
  for (const c of all.slice(0, 37)) await p.keyboard.type(keyFor(c, true), { delay: 20 });
  await p.waitForTimeout(300);
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await slow();
  const r = await typeThrough(p, url, {});
  chk(plain(all).indexOf(plain(r.text.slice(0, 30))) > 20, "book taken up again: it opens where it was left", r.text.slice(0, 30));
  judge("book taken up again", r, errors);
  await ctx.close();
}

if (want("another text")) {
  console.log("\nC. another text than the first paint drew");
  const { ctx, p, errors, slow } = await open();
  await p.goto(B + "/", { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 20000 });
  /* Punctuation turned on, with what the first paint reads left as it was. */
  await p.evaluate(async () => {
    const was = localStorage.getItem("tt:first-test"), m = await import("/assets/js/profiles.js");
    m.updateActive((x) => { x.settings = { ...(x.settings || {}), punctuation: true }; return x; });
    addEventListener("pagehide", () => { if (was === null) localStorage.removeItem("tt:first-test"); else localStorage.setItem("tt:first-test", was); });
  });
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await slow();
  await p.goto(B + "/", { waitUntil: "commit" });
  await p.waitForFunction((q) => (window.__ttEarlyStop || window.__ttBooted) && document.querySelector(q), WORDS, { timeout: 60000, polling: 20 });
  const drawn = await p.evaluate((q) => [...document.querySelectorAll(q)].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""), WORDS);
  for (const c of drawn.slice(0, 12)) await p.keyboard.type(keyFor(c, true), { delay: 60 });
  await p.waitForFunction(() => window.__ttBooted && window.__tt && window.__tt.target, null, { timeout: 60000 });
  await p.waitForTimeout(600);
  const r = await p.evaluate((q) => ({ target: window.__tt.target, cursor: window.__tt.cursor, start: window.__tt.startTs, errors: window.__tt.errors, marks: document.querySelectorAll(`${q}.tt-char--correct, ${q}.tt-char--incorrect`).length }), WORDS);
  const other = !plain(r.target).startsWith(plain(drawn).slice(0, 40));
  chk(other, "another text: the engine did draw another", JSON.stringify([drawn.slice(0, 40), r.target.slice(0, 40)]));
  chk(!other || (r.cursor === 0 && !r.start && !r.errors && !r.marks), "another text: no key typed at the first counts against it", JSON.stringify({ ...r, target: "" }));
  chk(!errors.length, "another text: no page error", errors.join(" | "));
  await ctx.close();
}

if (api && want("ranked")) {
  console.log("\nD. a ranked run");
  const { ctx, p, errors, slow } = await open({ signed: true });
  await slow();
  await p.goto(`${B}/practice/?ranked=words-50`, { waitUntil: "commit" });
  let words = 0;
  for (let i = 0; i < 400 && !(await p.evaluate(() => !!window.__ttBooted || !!document.querySelector("[data-ranked-start], #ranked-start")).catch(() => false)); i++) { words = Math.max(words, await p.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length).length, WORDS).catch(() => 0)); await p.waitForTimeout(50); }
  chk(words === 0, "ranked: no words show before Start", `${words} letters`);
  chk(!errors.length, "ranked: no page error", errors.join(" | "));
  await ctx.close();
}

console.log("\nE. the end of a run, before its parts have come");
{
  const RUN = "/practice/?mode=words&words=10";
  const end = async (how, { phone = false } = {}) => {
    const o = await open({ phone }), line = { how };
    await o.p.route(/\/practice-end\.js/, async (r) => { if (line.how === "cut") return r.abort(); if (line.how) await line.how; return r.continue().catch(() => {}); });
    return { ...o, line };
  };
  const type = async (p, even = false) => {
    await p.waitForFunction(() => window.__ttBooted && window.__tt && window.__tt.target && !window.__tt.finished, null, { timeout: 30000 });
    await p.waitForTimeout(200);
    /* As uneven as a hand: a run whose keys come too evenly is taken for a
       program's and earns nothing (engine/active-time.js), and then its card
       has no line for what was earned. */
    let i = 0; for (const c of await p.evaluate(() => window.__tt.target)) await p.keyboard.type(c, { delay: 0 }).then(() => p.waitForTimeout(even ? 85 : [95, 60, 130, 75, 110, 50, 150][i++ % 7]));
  };
  const kept = (p) => p.evaluate(async () => {
    const q = JSON.parse(localStorage.getItem("tt:profiles"))[0], held = JSON.parse(localStorage.getItem("tt:held-runs") || "[]"), s = q.sessions || [];
    const ids = !(await indexedDB.databases()).some((d) => d.name === "tt-replays") ? [] : await new Promise((done) => { const r = indexedDB.open("tt-replays"); r.onerror = () => done([]); r.onsuccess = () => { const db = r.result, names = [...db.objectStoreNames]; if (!names.length) return done([]); const g = db.transaction(names[0]).objectStore(names[0]).getAllKeys(); g.onsuccess = () => { db.close(); done(g.result); }; g.onerror = () => done([]); }; });
    return { held: held.length, n: s.length, ids: new Set(s.map((x) => x.id)).size, runs: q.lifetime.sessions, chars: q.lifetime.chars, days: Object.fromEntries(Object.entries(q.daily || {}).map(([d, v]) => [d, v.sessions])), bests: Object.keys(q.testBests || {}).length, ach: (q.achievements || []).filter((a) => !/^(wpm|acc|consistency)-|^variety-fingers$/.test(a)).sort(), keys: Object.keys(q.perKey || {}).length, banked: Object.keys((q.depot || {}).banked || {}).filter((b) => !/^ach:(wpm|acc|consistency)-|^ach:variety-fingers$/.test(b)).sort(), fields: Object.keys(s[0] || {}).sort().join(), replays: s.filter((x) => ids.includes(x.id)).length };
  });
  const places = (p) => p.evaluate(() => { const card = document.getElementById("tt-results") || document.querySelector(".results"), top = card.getBoundingClientRect().top, at = (q) => { const e = card.querySelector(q); return e ? Math.round(e.getBoundingClientRect().top - top) : null; }; return { speed: at(".results__title"), accuracy: at('[data-measure="accuracy"]'), next: at(".results__actions .results__btn"), whole: !!card.querySelector("#tt-results-details"), said: (card.querySelector('.results__note[role="status"]') || {}).textContent || "" }; });
  const whole = (p) => p.waitForFunction(() => document.querySelector("#tt-results-details"), null, { timeout: 30000 });
  const near = (a, b) => ["speed", "accuracy", "next"].every((k) => a[k] !== null && Math.abs(a[k] - b[k]) <= 4);

  for (const phone of [false, true]) if (want("end, slow")) {
    const { ctx, p, errors, line } = await end(0, { phone }), where = phone ? "phone" : "computer";
    for (const n of [1, 2, 3, 4, 5]) {
      let come; line.how = new Promise((f) => { come = f; }); await p.goto(B + RUN, { waitUntil: "load" }); await type(p); await p.waitForTimeout(600);
      const early = await places(p), held = (await kept(p)).held; come(); await whole(p); await p.waitForTimeout(900); const late = await places(p), k = await kept(p);
      chk(!early.whole && held === 1 && near(early, late) && k.held === 0 && k.n === n && k.runs === n, `end, slow, ${where}, run ${n}: its figures at once, and nothing moves when the rest comes`, JSON.stringify([early, late, held, k.n, k.runs]));
    }
    /* Two that earn nothing keep their places as well: keys too even for a hand's, and Save results off. */
    for (const [n, name] of [[6, "keys as even as a program's"], [6, "Save results off"]]) {
      if (/^Save/.test(name)) await p.evaluate(() => { const l = JSON.parse(localStorage.getItem("tt:profiles")); l[0].preferences = { ...(l[0].preferences || {}), saveResults: false }; localStorage.setItem("tt:profiles", JSON.stringify(l)); });
      let come; line.how = new Promise((f) => { come = f; }); await p.goto(B + RUN, { waitUntil: "load" }); await type(p, /^keys/.test(name)); await p.waitForTimeout(600);
      const early = await places(p); come(); await whole(p); await p.waitForTimeout(900); const late = await places(p), k = await kept(p);
      chk(!early.whole && near(early, late) && k.n === n, `end, slow, ${where}, ${name}: nothing moves`, JSON.stringify([early, late, k.n]));
    }
    chk(!errors.length, `end, slow, ${where}: no page error`, errors.join(" | ")); await ctx.close();
  }
  if (want("end, cut")) {
    const right = await end(0); await right.p.goto(B + RUN, { waitUntil: "load" }); await type(right.p); await whole(right.p); await right.p.waitForTimeout(1200); const as = await kept(right.p); await right.ctx.close();
    const { ctx, p, errors, line } = await end("cut");
    await p.goto(B + RUN, { waitUntil: "load" }); await type(p); await p.waitForTimeout(800);
    const a = await places(p), h = await kept(p);
    chk(a.speed !== null && a.next !== null && /kept/.test(a.said) && h.held === 1 && h.n === 0, "end, cut: the figures show, it says the run is kept, and it is", JSON.stringify([a, h.held, h.n]));
    line.how = 0;
    const tabs = [p, await ctx.newPage(), await ctx.newPage()]; await Promise.all(tabs.map((t) => t.goto(`${B}/about/`, { waitUntil: "load" }))); await p.waitForTimeout(4000);
    const k = await kept(p), same = (f) => JSON.stringify(k[f]) === JSON.stringify(as[f]);
    chk(k.held === 0 && k.n === 1 && k.runs === 1 && ["days", "bests", "ach", "banked", "fields", "replays"].every(same) && Math.abs(k.keys - as.keys) <= 8 && k.keys > 5, "end, cut: the next page records it, in three tabs once, as it would have been", JSON.stringify(["days", "bests", "ach", "banked", "fields", "replays"].filter((f) => !same(f)).map((f) => [f, k[f], as[f]])) + ` keys ${k.keys} and ${as.keys}`);
    await p.reload({ waitUntil: "load" }); await p.waitForTimeout(2500); const again = await kept(p);
    chk(again.n === 1 && again.runs === 1 && again.held === 0, "end, cut: and never again", JSON.stringify([again.n, again.runs]));
    /* Two in a row, the second begun from the card of the first. */
    line.how = "cut"; await p.goto(B + RUN, { waitUntil: "load" }); await type(p); await p.waitForTimeout(700); await p.click(".results__actions .results__btn"); await p.waitForTimeout(500); await type(p); await p.waitForTimeout(700);
    const two = await kept(p); await p.evaluate(() => { const l = JSON.parse(localStorage.getItem("tt:held-runs")); l[0].at = new Date(Date.parse(l[0].at) - 864e5).toISOString(); localStorage.setItem("tt:held-runs", JSON.stringify(l)); });
    line.how = 0; await p.goto(`${B}/stats/`, { waitUntil: "load" }); await p.waitForTimeout(4000); const three = await kept(p);
    chk(two.held === 2 && three.held === 0 && three.n === 3 && three.ids === 3 && three.runs === 3 && Object.values(three.days).sort().join() === "1,2" && await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("tt:profiles"))[0].sessions.map((x) => Date.parse(x.at)); return s.every((t, i) => !i || s[i - 1] >= t); }), "end, cut: two runs in a row are two, and yesterday's counts for yesterday, in its place", JSON.stringify([two.held, three.n, three.days]));
    chk(!errors.length, "end, cut: no page error", errors.join(" | ")); await ctx.close();
  }
}

console.log("\nF. a run of its own kind asks for its own part, and no other run does");
if (want("kinds")) {
  const PARTS = ["puzzle-run", "dictation-run", "endurance-run"], { ctx, p, errors } = await open();
  let asked = [], cut = false;
  await p.route(new RegExp(`/pages/(${PARTS.join("|")})\\.js`), (r) => { asked.push(/([a-z]+-run)\.js/.exec(r.request().url())[1]); return cut ? r.abort() : r.continue(); });
  for (const [name, url, part, see] of [
    ["the timed test", "/", null, "#tt-text .tt-char"],
    ["a quote", "/practice/?mode=quote", null, "#tt-text .tt-char"],
    ["mental math", "/practice/?mode=math", "puzzle-run", ".tt-puzzle__item"],
    ["a proverb", "/practice/?mode=proverb", "puzzle-run", "#tt-text .tt-char"],
    ["a dictation", "/practice/?mode=quote&dictation=1", "dictation-run", "html[data-dictation]"],
    ["an endurance run", "/practice/?mode=time&duration=1800&endurance=1", "endurance-run", "html[data-endurance]"],
  ]) {
    asked = []; await p.goto(B + url, { waitUntil: "load" });
    const seen = await p.waitForFunction((q) => window.__ttBooted && window.__tt && window.__tt.target && document.querySelector(q), see, { timeout: 30000 }).then(() => true, () => false);
    await p.waitForTimeout(1500);
    chk(seen && [...new Set(asked)].join() === (part || ""), `kinds, ${name}: ${part ? "its own part and no other" : "none of the three"}`, JSON.stringify([seen, asked]));
  }
  chk(!errors.length, "kinds: no page error", errors.join(" | "));
  cut = true; await p.goto(`${B}/practice/?mode=proverb`, { waitUntil: "load" });
  chk(await p.waitForFunction(() => /did not load/.test(document.body.innerText), null, { timeout: 15000 }).then(() => true, () => false), "kinds: a puzzle whose part cannot come says so");
  await ctx.close();
}

await browser.close();
server.kill();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
