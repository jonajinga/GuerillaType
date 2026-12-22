#!/usr/bin/env node
/* Cards in a row are the same height everywhere (plans/quiet.md, "The
   quiet pass", its standing rule of November 29, 2026). The Depot (release
   208), the quarters grid (230) and the ranked cards (235) have their own
   checks; this one holds the rest the plan names: the library's shelves,
   Games, Achievements and the boards.

   For each page, at 390, 768 and 1440 px, every card row the page draws
   (its containers are named below, page by page) is read as the browser
   lays it out: the cards whose tops are on one line are one row, and the
   tallest and the shortest of a row may differ by 1 px at most. A page
   must show at least one row of two cards or more at each width where it
   lays cards side by side, so the check can never pass by finding
   nothing.

   Achievements is read with a profile that holds achievements in every
   family and a medal, with every family, All ribbons and Medals open, so
   its ladder cards, single rows, ribbons and medals are all drawn. The
   boards (built with accounts only) are read signed in against a
   stand-in service, as check-leaderboards-hub does, so "your boards" and
   where you stand are drawn. Where you stand (#lb-stand) is one card
   with two columns of text, not a row of cards, and is not read.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-equal-height.mjs
          (a built site, served; set GT_ACCOUNTS=1 for the build with
          accounts, as it was built) */

import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let failed = 0;
function chk(ok, label, detail = "") {
  console.log(`  ${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
  if (!ok) failed++;
}

const B = process.env.BASE_URL;
if (!B) {
  console.log("check-equal-height: needs BASE_URL (a built site, served).");
  process.exit(1);
}
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const WIDTHS = [390, 768, 1440];

/* A profile with achievements in every family: the first third of each
   family's achievements that are not hidden, and the whole of Endurance,
   so its medal is held. */
const A = await mod("src/assets/js/engine/achievements.js");
const FL = await mod("src/assets/js/engine/achievement-family-list.js");
const catalog = A.catalogFor(ACCOUNTS).filter((a) => !a.retired && !a.secret);
const held = [];
for (const f of FL.FAMILIES) {
  const ids = catalog.filter((a) => FL.familyOfGroup(a.group) === f.id).map((a) => a.id);
  held.push(...(f.id === "endurance" ? ids : ids.slice(0, Math.ceil(ids.length / 3))));
}
const SEED = {
  achievements: held,
  achievementDates: Object.fromEntries(held.map((id, i) => [id, new Date(Date.UTC(2026, 6, 1 + (i % 150))).toISOString()])),
  lifetime: { sessions: 140, chars: 90000, correctChars: 88000, totalMs: 9e6, bestTestWpm: 72, bestTestAcc: 98, streakDays: 6, lastDay: null },
};

/* Every page, with the containers whose children are its cards. */
const PAGES = [
  { name: "the library's shelves", url: "/library/", rows: ".shelf__row", wait: ".shelf__row > *" },
  { name: "Games", url: "/games/", rows: ".game-grid, .game-modes", wait: ".game-grid > *" },
  { name: "Achievements", url: "/stats/#achievements-grid", rows: ".lad-grid, .ach-list, .rib-grid, .rib-rack", wait: "#achievements-grid .ach-group", seed: true,
    open: () => { for (const d of document.querySelectorAll("#achievements-grid details.ach-group, #achievements-ribbons details")) d.open = true; } },
  { name: "the boards", url: "/leaderboards/", rows: ".lb-yours__list, .rk-standing", wait: "#lb-rows tr", boards: true, accounts: true },
];

/* The rows of each container named: { name, rows: [[heights]] }. */
function measure(selector) {
  const out = [];
  for (const box of document.querySelectorAll(selector)) {
    if (!box.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const by = new Map();
    for (const card of box.children) {
      const r = card.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || !card.checkVisibility({ checkVisibilityCSS: true })) continue;
      const k = Math.round(r.top);
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(Math.round(r.height * 10) / 10);
    }
    const rows = [...by.values()].filter((h) => h.length >= 2);
    if (rows.length) out.push({ name: box.id ? `#${box.id}` : `${box.tagName.toLowerCase()}.${[...box.classList].join(".")}`, rows });
  }
  return out;
}

/* The stand-in service for the boards (check-leaderboards-hub, E). */
async function standIn(p) {
  const API = await p.evaluate(() => (document.querySelector('meta[name="gt-api"]') || {}).content || "");
  if (!API) return;
  const now = Date.now();
  const WEEK = (await mod("src/assets/js/engine/ranked.js")).periodOf("week", now);
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const NAMES = ["BraveFinch", "CalmHeron", "SwiftWren", "KeenLynx", "BoldMarten", "RedKestrel", "DustyBadger"];
  const row = (rank) => ({ rank, handle: NAMES[rank % 7] + rank, wpm: Math.round((150 - rank * 1.5) * 100) / 100, acc: 98.2, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: rank % 7 ? "p" : null });
  const ME = { rank: 41, handle: "QuietOtter", wpm: 88.4, acc: 98, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: "p" };
  await p.route(`${API}/**`, async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(req.url());
    const j = (o, st = 200) => r.fulfill({ status: st, contentType: "application/json", headers: cors, body: JSON.stringify(o) });
    if (u.pathname === "/auth/me") return j({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(now + 864e5).toISOString() });
    if (u.pathname === "/lb/hub") return j({ lang: "en", now: new Date(now).toISOString(), version: 2, boards: ["time-15", "time-30", "time-60", "time-120", "time-300", "time-600", "time-60-pn"].map((board) => ({ board, period: WEEK, total: board === "time-60" ? 120 : 5, leader: { rank: 1, handle: "BraveFinch1", wpm: 148.5, acc: 99, runMs: 60000 }, me: board === "time-60" || board === "time-15" ? { rank: 41, wpm: 88.4 } : null })) });
    if (u.pathname === "/lb/mine") return j({ now: new Date(now).toISOString(), entries: [{ board: "time-60", period: WEEK, wpm: 88.4, rank: 41, total: 120 }, { board: "time-15", period: WEEK, wpm: 101.2, rank: 3, total: 5 }, { board: "words-50", period: WEEK, wpm: 93.7, rank: 12, total: 60 }] });
    if (u.pathname.startsWith("/lb/")) {
      const near = u.searchParams.get("near") === "1";
      const entries = near ? Array.from({ length: 11 }, (_, i) => (36 + i === 41 ? ME : row(36 + i))) : Array.from({ length: 30 }, (_, i) => row(i + 1));
      return j({ board: decodeURIComponent(u.pathname.slice(4)), period: u.searchParams.get("period") || WEEK, layout: null, entries, total: 120, near, version: 2, now: new Date(now).toISOString(), resetsAt: new Date(now + 34 * 3600e3).toISOString(), me: ME });
    }
    return j({ error: "not_found" }, 404);
  });
  await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(now + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();

/* The check itself: an uneven row is caught, an even one passes, and a
   wrapped row is two rows. */
console.log("The check");
{
  const ctx = await browser.newContext({ viewport: { width: 600, height: 400 } });
  const p = await ctx.newPage();
  await p.setContent(`<ul id="a" style="display:flex;align-items:flex-start;gap:8px;list-style:none;padding:0"><li style="width:100px;height:40px">a</li><li style="width:100px;height:90px">b</li></ul>
    <ul id="b" style="display:grid;grid-template-columns:repeat(2,100px);gap:8px;list-style:none;padding:0"><li><div style="height:40px">a</div></li><li><div style="height:90px">b</div></li><li><div style="height:30px">c</div></li></ul>`);
  const got = await p.evaluate(measure, "#a, #b");
  chk(got.length === 2 && got[0].rows[0].join() === "40,90", "a row whose cards are 40 and 90 px is caught", JSON.stringify(got));
  chk(got[1] && got[1].rows.length === 1 && got[1].rows[0].join() === "90,90", "a grid's row stretches its cards, and a card alone on the next line is no row", JSON.stringify(got));
  await ctx.close();
}
for (const page of PAGES) {
  if (page.accounts && !ACCOUNTS) { console.log(`\n${page.name}: built with accounts only, so not in this build`); continue; }
  console.log(`\n${page.name} (${page.url})`);
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    if (page.seed) await p.evaluate(async (prof) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => Object.assign(x, prof)); }, SEED);
    if (page.boards) await standIn(p);
    await p.goto(B + page.url, { waitUntil: "load" });
    await p.waitForSelector(page.wait, { timeout: 20000 }).catch(() => {});
    if (page.open) await p.evaluate(page.open);
    /* Drawn late (ribbons, medals, covers, the service's answers): wait
       until the rows stop changing. */
    let last = "", same = 0, got = [];
    for (let i = 0; i < 40 && same < 3; i++) {
      await p.waitForTimeout(150);
      got = await p.evaluate(measure, page.rows);
      const sig = JSON.stringify(got);
      same = sig === last ? same + 1 : 0;
      last = sig;
    }
    const rows = got.reduce((n, c) => n + c.rows.length, 0);
    const uneven = got.flatMap((c) => c.rows.filter((h) => Math.max(...h) - Math.min(...h) > 1).map((h) => `${c.name}: ${h.join(" / ")}`));
    chk(rows > 0, `${width} px: card rows found (${rows} in ${got.length} containers)`, page.rows);
    chk(!uneven.length, `${width} px: the cards of each row are the same height`, uneven.slice(0, 6).join(" | "));
    chk(!errors.length, `${width} px: no page error`, errors.join(" | "));
    await ctx.close();
  }
}
await browser.close();

console.log(failed ? `\n${failed} check(s) failed.` : "\nEvery card row checked is the same height.");
process.exit(failed ? 1 : 0);
