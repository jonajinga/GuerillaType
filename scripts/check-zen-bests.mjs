#!/usr/bin/env node
/* Zen bests (release 520; the owner, December 14, 2026).

   Zen stays practice: it sets no test personal best and reaches no
   board. It keeps bests of its own, engine/zen-bests.js: the longest
   run in typing time (active time, so idle time counts nothing), the
   most words (correct characters over five), the fastest run that
   reached 5, 15, 30 and 60 minutes, and the best accuracy and the
   steadiest run of 5 minutes or more.

   Node half (always):
     A. Each best is set and kept: a higher value replaces it, a tie
        stays with the earlier run, a flagged run sets none, nothing
        under 5 minutes holds a speed, accuracy or consistency best, and
        idle time is not counted.
     B. The fill from saved runs: a profile with none takes them once
        from its zen runs; one that has them keeps them; an imported
        backup without them takes them from its runs; storage.js does
        it at load, and the recorder before a run joins the list.
     C. Sync: the fold keeps the higher of each, the earlier on a tie,
        and fills a side that has none from that side's runs.
     D. Zen still sets no test best and reaches no board.
     E. The words: the card's line, the guide, in the site's voice.
   Browser half (with BASE_URL), in either build:
     F. Saved zen runs with no zen bests: the next load fills them.
     G. A zen run typed and ended with Escape: the card says "New zen
        best" and names what it set, never "New personal best"; the
        profile's test bests are unchanged.
     H. Stats: Personal bests has a group "Your zen bests", one card for
        each, each linked to its run, wrapped and not cut off.

   Usage: node scripts/check-zen-bests.mjs                  (node half)
          BASE_URL=http://127.0.0.1:8765 npm run zen-bests  (both) */
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clone = (x) => JSON.parse(JSON.stringify(x));

const Z = await mod("src/assets/js/engine/zen-bests.js");
const MIN = 60000;
let n = 0;
/* A saved zen run: `mins` of length, `idle` minutes of it idle. */
const run = (o = {}) => {
  const mins = o.mins ?? 1, idle = o.idle ?? 0;
  const ms = mins * MIN;
  const wpm = o.wpm ?? 60;
  const r = { id: o.id || `s_z${++n}`, at: o.at || new Date(Date.UTC(2026, 11, 1, 12, n)).toISOString(), mode: o.mode || "zen", duration: 0, wpm, raw: wpm + 2, acc: o.acc ?? 96, cons: o.cons ?? 80,
    chars: Math.round(wpm * 5 * (mins - idle)), correctChars: o.cc ?? Math.round(wpm * 5 * (mins - idle) * 0.97), errors: 3, ms, suspect: !!o.suspect };
  if (idle) r.am = (mins - idle) * MIN;
  return r;
};

/* ── A. each best ─────────────────────────────────────────────────── */
console.log("\nA. each zen best, set and kept");
{
  chk(same(Z.ZEN_BEST_KEYS, ["long", "words", "s5", "s15", "s30", "s60", "acc", "cons"]), "eight records: longest, most words, speed at 5, 15, 30 and 60 minutes, accuracy and steadiness", Z.ZEN_BEST_KEYS.join(" "));
  const b = {};
  const r1 = run({ mins: 3, wpm: 70, acc: 99, cons: 90 });
  const set1 = Z.applyZenRun(b, r1).map((x) => x.key);
  chk(same(set1, ["long", "words"]) && b.long.v === 3 * MIN && b.long.id === r1.id && b.long.at === r1.at && !b.s5 && !b.acc && !b.cons,
    "a 3-minute run sets the longest run and the most words, and no speed, accuracy or consistency best: nothing under 5 minutes holds one", JSON.stringify(b));
  const r2 = run({ mins: 20, wpm: 50, acc: 95, cons: 70 });
  const set2 = Z.applyZenRun(b, r2).map((x) => x.key);
  chk(same(set2, ["long", "words", "s5", "s15", "acc", "cons"]) && b.s5.v === 50 && b.s15.v === 50 && !b.s30,
    "a 20-minute run sets speed at 5 and 15 minutes, not 30 or 60", JSON.stringify(set2));
  const r3 = run({ mins: 6, wpm: 80, acc: 97, cons: 60 });
  const set3 = Z.applyZenRun(b, r3).map((x) => x.key);
  chk(same(set3, ["s5", "acc"]) && b.s5.v === 80 && b.s5.id === r3.id && b.s15.id === r2.id && b.long.id === r2.id,
    "a faster 6-minute run takes speed at 5 minutes and accuracy, and keeps the rest where they were", JSON.stringify(set3));
  const tie = run({ mins: 6, wpm: 80, acc: 90, cons: 50 });
  chk(Z.applyZenRun(b, tie).length === 0 && b.s5.id === r3.id, "a tie stays with the earlier run");
  const flagged = run({ mins: 90, wpm: 300, suspect: true });
  chk(Z.applyZenRun(b, flagged).length === 0 && b.long.id === r2.id, "a flagged run sets no zen best");
  const timed = run({ mins: 90, mode: "time" });
  chk(Z.applyZenRun(b, timed).length === 0, "a timed test sets no zen best");
  const idle = run({ mins: 120, idle: 110 });
  const vi = Z.zenValues(idle);
  chk(vi.long === 10 * MIN && !("s15" in vi) && vi.s5 > 0, "a two-hour run left idle for 110 minutes counts 10 minutes of typing: idle time is not counted", JSON.stringify(vi));
  chk(Z.zenWords({ correctChars: 1843 }) === 368 && Z.zenWords({}) === 0, "words are correct characters over five, whole");
  chk(Z.zenValues(run({ mins: 61, wpm: 40 })).s60 === 40 && !("s60" in Z.zenValues(run({ mins: 59 }))), "an hour of typing holds speed at 60 minutes, 59 minutes does not");
}

/* ── B. the fill from saved runs ─────────────────────────────────── */
console.log("\nB. filled once from the zen runs kept");
{
  const runs = [run({ mins: 30, wpm: 55, id: "s_old1", at: "2026-10-01T10:00:00.000Z" }), run({ mins: 30, wpm: 55, id: "s_old2", at: "2026-10-02T10:00:00.000Z" }), run({ mins: 8, wpm: 72, id: "s_old3", at: "2026-10-03T10:00:00.000Z" }), run({ mode: "words", mins: 90 })];
  const p = { sessions: runs.slice().reverse() };
  chk(Z.ensureZenBests(p) === true && p.zenBests.s30.id === "s_old1" && p.zenBests.s5.id === "s_old3" && p.zenBests.long.id === "s_old1",
    "a profile with none takes them from its zen runs, a tie to the earlier run", JSON.stringify(p.zenBests));
  const kept = clone(p.zenBests);
  p.sessions.unshift(run({ mins: 50 }));
  chk(Z.ensureZenBests(p) === false && same(p.zenBests, kept), "a profile that has them keeps them: the fill happens once");
  const none = { sessions: [] };
  chk(Z.ensureZenBests(none) && same(none.zenBests, {}), "a profile with no zen runs takes an empty set, and is not read again");
  const st = read("src/assets/js/storage.js");
  chk(/function backfillZenBests\(\)/.test(st) && /backfillZenBests\(\);/.test(st) && /raw\.includes\('"mode":"zen"'\)/.test(st),
    "storage.js fills them at load, and only reads a browser that has a zen run");
  const rec = read("src/assets/js/engine/session-recorder.js");
  chk(/ensureZenBests\(p\);\s*p\.sessions = p\.sessions \|\| \[\];\s*[\s\S]{0,260}?p\.sessions\.splice\([^\n]*, 0, entry\)/.test(rec) && /if \(entry\.mode === "zen"\) meta\.zenBests = applyZenRun\(p\.zenBests, entry\)/.test(rec),
    "the recorder fills them before a run joins the list, then weighs the run");
  const prof = read("src/assets/js/profiles.js");
  chk(/delete out\.zenBests; ensureZenBests\(out\);/.test(prof), "an imported backup without them takes them from its runs");
}

/* ── C. sync ─────────────────────────────────────────────────────── */
console.log("\nC. sync keeps the better of each");
{
  const M = await mod("src/assets/js/sync/merge.js");
  const at = "2026-12-01T00:00:00.000Z";
  const base = (zen, sessions = []) => ({ id: "p1", name: "Me", createdAt: at, version: 9, sessions, zenBests: zen, lifetime: { sessions: 0 }, settings: {}, preferences: {} });
  const phone = base({ long: { v: 40 * MIN, id: "s_p", at: "2026-12-02T00:00:00.000Z" }, s5: { v: 60, id: "s_p", at: "2026-12-02T00:00:00.000Z" } });
  const laptop = base({ long: { v: 30 * MIN, id: "s_l", at: "2026-12-01T00:00:00.000Z" }, s5: { v: 60, id: "s_l", at: "2026-12-01T00:00:00.000Z" }, acc: { v: 98, id: "s_l", at: "2026-12-01T00:00:00.000Z" } });
  const blob = M.toBlob(clone(laptop), "devL", "2026-12-03T00:00:00.000Z");
  chk(blob && blob.zenBests && blob.zenBests.acc, "the zen bests travel in the sync blob");
  const out = M.mergeRemote(clone(phone), [blob], { deviceId: "devP", now: Date.parse("2026-12-03T00:00:00Z") });
  const z = out.zenBests || {};
  chk(z.long && z.long.id === "s_p" && z.s5 && z.s5.id === "s_l" && z.acc && z.acc.id === "s_l",
    "the longer run wins, a tie goes to the earlier run, and a best only one device has is kept", JSON.stringify(z));
  const old = base(undefined, [run({ id: "s_r", mins: 45, wpm: 65, at: "2026-11-20T00:00:00.000Z" })]);
  delete old.zenBests;
  const out2 = M.mergeRemote(clone(phone), [M.toBlob(clone(old), "devO", "2026-12-03T00:00:00.000Z")], { deviceId: "devP", now: Date.parse("2026-12-03T00:00:00Z") });
  chk(out2.zenBests && out2.zenBests.long.id === "s_r" && out2.zenBests.s30 && out2.zenBests.s30.id === "s_r",
    "a device that has none yet brings the bests its own zen runs hold", JSON.stringify(out2.zenBests));
}

/* ── D. zen is still practice ────────────────────────────────────── */
console.log("\nD. zen sets no test best and reaches no board");
{
  const R = await mod("src/assets/js/engine/test-rules.js");
  const Q = await mod("src/assets/js/lb/qualifying.js");
  chk(R.noBestReason({ mode: "zen" }) === "practice" && !R.TEST_MODES.has("zen"), "a zen run is practice: no personal best");
  chk(Q.qualifyingBoard({ plain: true, mode: "zen", language: "en-1k", layout: "qwerty", engine: {}, mods: [] }) === null, "a zen run qualifies for no board");
  const rec = read("src/assets/js/engine/session-recorder.js");
  chk(!/zenBests[^\n]*testBests|testBests[^\n]*zenBests/.test(rec), "the zen bests never touch the test bests");
}

/* ── E. the words ────────────────────────────────────────────────── */
console.log("\nE. the words");
{
  const sp = (w) => `${Math.round(w)} wpm`;
  chk(Z.zenBestLine("long", 42 * MIN, sp) === "Longest zen run: 42 minutes" && Z.zenBestLine("long", 65 * MIN, sp) === "Longest zen run: 1 hour 5 minutes" && Z.zenBestLine("long", 45000, sp) === "Longest zen run: 45 seconds",
    "the card's line, as the owner wrote it: \"Longest zen run: 42 minutes\"");
  chk(Z.zenBestLine("words", 1840, sp) === "Most words in a zen run: 1,840 words" && Z.zenBestLine("s15", 72, sp) === "Fastest zen run of 15 minutes or more: 72 wpm" && Z.zenBestLine("s60", 50, sp) === "Fastest zen run of an hour or more: 50 wpm" && Z.zenBestLine("acc", 98.6, sp) === "Best zen accuracy: 98%",
    "each best is named in plain words");
  const all = Z.ZEN_BESTS.map((b) => b.label);
  chk(all.every((t) => /zen/i.test(t) && !/personal best|[–—]/.test(t)), "every name says zen, none says personal best, no dashes");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/"New zen best" : "New zen bests"/.test(boot) && /id="tt-zen-best"/.test(boot), "the card says New zen best where a test says New personal best");
  const guide = read("src/_includes/partials/guide/zen.md");
  chk(/### What zen keeps/.test(guide) && /Longest zen run/.test(guide) && /Your zen bests/.test(guide) && !/It is practice, so it sets no personal best\. Use/.test(guide),
    "the guide says what zen keeps, in place of \"it sets no best\"");
  chk(/\{% if site\.accounts\.enabled %\} Signed in, they follow you/.test(guide), "the guide's line about other devices is in the build with accounts alone");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (F to H) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ── the browser ────────────────────────────────────────────────────── */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
const active = () => page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
async function seed(src, arg) {
  await page.goto(B + "/privacy/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.evaluate(async ({ src, arg }) => {
    const prof = await import("/assets/js/profiles.js");
    const f = new Function("x", "arg", src);
    prof.updateActive((x) => { f(x, arg); return x; });
  }, { src, arg });
}
const SAVED = [run({ id: "s_b1", mins: 35, wpm: 58, acc: 97, cons: 81, at: "2026-11-01T10:00:00.000Z" }), run({ id: "s_b2", mins: 7, wpm: 71, acc: 95, cons: 77, at: "2026-11-02T10:00:00.000Z" })];

/* ── F. the fill at load ───────────────────────────────────────────── */
console.log("\nF. saved zen runs fill the zen bests at the next load");
{
  await seed("x.sessions = arg; delete x.zenBests;", SAVED.slice().reverse());
  chk(!("zenBests" in (await active())), "seeded: zen runs, and no zen bests");
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  const z = (await active()).zenBests || {};
  chk(z.long && z.long.id === "s_b1" && z.s30 && z.s30.id === "s_b1" && z.s5 && z.s5.id === "s_b2" && z.acc && z.acc.id === "s_b1",
    "the next load fills them from the runs: longest and 30 minutes from the long run, 5 minutes from the fast one", JSON.stringify(z));
}

/* ── G. a zen run's card ───────────────────────────────────────────── */
console.log("\nG. a zen run ended with Escape");
{
  await seed("x.sessions = []; x.zenBests = {}; x.testBests = { 'time:30|en-1k|-|standard|qwerty': { wpm: 70, acc: 98, at: new Date().toISOString() } };");
  await page.goto(B + "/practice/?mode=zen", { waitUntil: "load" });
  await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char") && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
  const words = (await page.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : String(window.__tt.target)))).slice(0, 45);
  await page.keyboard.type(words, { delay: 140 });
  await page.keyboard.press("Escape");
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 10000 }).catch(() => {});
  const card = await page.evaluate(() => {
    const c = document.getElementById("tt-results");
    const z = document.getElementById("tt-zen-best");
    const badge = c.querySelector(".results__pr");
    return { shown: !c.hidden, badge: badge ? badge.textContent.trim() : "", line: z ? z.textContent : "", pb: /New personal best|Your first result/.test(c.textContent),
      clipped: z ? (z.scrollWidth > z.clientWidth + 1 || getComputedStyle(z).textOverflow === "ellipsis") : null };
  });
  const p = await active();
  const s0 = (p.sessions || [])[0] || {};
  chk(card.shown && card.badge === "New zen bests" && /^Longest zen run: \d+ seconds · Most words in a zen run: \d+ words?$/.test(card.line) && !card.pb && card.clipped === false,
    "the card says New zen bests and names each, and never New personal best", JSON.stringify(card));
  chk(s0.mode === "zen" && p.zenBests && p.zenBests.long && p.zenBests.long.id === s0.id && same(Object.keys(p.testBests || {}), ["time:30|en-1k|-|standard|qwerty"]) && !("pb" in s0),
    "the run is saved as zen, its zen bests point to it, and the test bests are as they were", JSON.stringify({ zen: p.zenBests, tb: Object.keys(p.testBests || {}), pb: s0.pb }));
  /* A second run that beats nothing says nothing of zen bests. */
  await page.evaluate(async () => (await import("/assets/js/profiles.js")).updateActive((x) => { x.zenBests = { long: { v: 9e8, id: "s_x", at: "2026-01-01T00:00:00.000Z" }, words: { v: 9e6, id: "s_x", at: "2026-01-01T00:00:00.000Z" } }; return x; }));
  await page.goto(B + "/practice/?mode=zen", { waitUntil: "load" });
  await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char") && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
  const w2 = (await page.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : String(window.__tt.target)))).slice(0, 45);
  await page.keyboard.type(w2, { delay: 140 });
  await page.keyboard.press("Escape");
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 10000 }).catch(() => {});
  const card2 = await page.evaluate(() => ({ zen: !!document.getElementById("tt-zen-best"), text: document.getElementById("tt-results").textContent }));
  chk(!card2.zen && !/New zen best|New personal best|Your first result/.test(card2.text), "a run that beats no zen best says nothing of one");
}

/* ── H. Stats ─────────────────────────────────────────────────────── */
console.log("\nH. Stats: Your zen bests");
for (const width of [1280, 360]) {
  await seed("x.sessions = arg; delete x.zenBests;", SAVED.slice().reverse());
  await page.setViewportSize({ width, height: 900 });
  await page.goto(B + "/stats/#personal-bests", { waitUntil: "load" });
  await page.waitForSelector('#mode-bests [data-kind="zen"] .mode-best', { state: "attached", timeout: 15000 }).catch(() => {});
  const g = await page.evaluate(() => {
    const grp = document.querySelector('#mode-bests [data-kind="zen"]');
    if (!grp) return null;
    const cards = [...grp.querySelectorAll(".mode-best")];
    return { title: grp.querySelector(".mode-bests__kind").textContent.trim(), keys: cards.map((c) => c.dataset.zenBest),
      links: cards.map((c) => (c.querySelector("a.mode-best__run") || {}).getAttribute?.("href") || ""), linkText: cards.map((c) => (c.querySelector("a.mode-best__run") || {}).textContent || ""),
      labels: cards.map((c) => c.querySelector(".mode-best__label").textContent.trim()), values: cards.map((c) => c.querySelector(".mode-best__values").textContent.replace(/\s+/g, " ").trim()),
      clipped: cards.filter((c) => [...c.querySelectorAll("*")].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible")).length,
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, section: !document.getElementById("personal-bests").hidden };
  });
  chk(g && g.section && g.title === "Your zen bests" && same(g.keys, ["long", "words", "s5", "s15", "s30", "acc", "cons"]),
    `${width} px: Personal bests shows "Your zen bests", one card for each set, in order`, JSON.stringify(g && { title: g.title, keys: g.keys }));
  chk(g && g.links.every((h, i) => h === `/stats/?run=${["s_b1", "s_b1", "s_b2", "s_b1", "s_b1", "s_b1", "s_b1"][i]}`) && g.linkText.every((t) => t === "See this run"),
    `${width} px: each links to the run that set it`, JSON.stringify(g && g.links));
  /* The unit is drawn apart from the number, as every best in Stats has it. */
  chk(g && g.values[0] === "35 minutes" && /^\d[\d,]* ?words$/.test(g.values[1]) && g.values[5] === "97%" && g.clipped === 0 && g.sideways <= 0,
    `${width} px: the values read in words, and nothing is cut off or runs past the screen`, JSON.stringify(g && { values: g.values, clipped: g.clipped, sideways: g.sideways }));
}
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(B + "/stats/?run=s_b1", { waitUntil: "load" });
await page.waitForSelector('#contrib-detail .day-run[data-session-id="s_b1"]', { timeout: 15000 }).catch(() => {});
chk(await page.evaluate(() => !!document.querySelector('#contrib-detail .day-run[data-session-id="s_b1"][data-run-here]')), "the link opens that run in Activity");

chk(errors.length === 0, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
