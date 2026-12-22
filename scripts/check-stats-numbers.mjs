/* check-stats-numbers: the numbers on the stats page are the profile's
   own, worked out the way the page says (the audit of 1 November 2026,
   notes/stats-audit.md).

     A. A key typed more than 200 times shows its lifetime samples, error
        rate and press time on the heatmap, in Slowest keys, in the
        character report and in the keystroke count, rounded, and the
        adaptive model keeps a key's rate when it reaches its cap (B1).
     B. The Streak tile on Stats and at the head of You
        (/menu/you/) show the streak as of today, so one that ended shows
        0 (B2).
     C. The calendar is one tab stop; the arrow keys move between days,
        Home and End go to the ends, Enter or Space opens a day, a click
        still does, and each square is named by its date, runs and
        characters, with d3 and without (B4).
     D. The speed trend draws as many runs as its heading, the site map
        and the guide name, with the newest inside the chart; flagged and
        empty runs are left out before the runs are numbered, and the
        line beside the heading counts them (B5, B6).
     E. History's Time column (Recent runs until release 255) shows a
        timed test's length and every other run's time taken, sorts on
        the time taken, and carries no empty per-word chart (B7, B11);
        the old address of Recent runs opens History.
     F. The keyboard's mastery coloring (Keys at a glance until release
        255) gives each letter's average speed and no "top speed" made
        up from it (B8).
     G. A flagged run is recorded but sets no best accuracy and adds
        nothing to profile.hourly, as it already set no best speed and
        added nothing to profile.daily (B9).
     H. Every personal best is named in words, with no code id (B12;
        since the test mode of 1 November 2026, one per setup); no two
        elements share an id (B14); the contents skip the hidden print
        heading and no other page loses an entry (B15); the captions of
        the character report, Slowest keys and the per-finger chart are
        true (B16); the calendar's buttons say what they draw (B17); the
        backup is named for the local day (B19).
     I. The page's words: accuracy not "acc", run not "session", samples
        not "hits", Clear not Reset, "under a minute", the modes by name,
        and trend tooltips with no "--" or "@" (the audit's section 2).
     J. Level and measured speed (engine/skill.js): the level and the
        speed are the stored reading, said in words; mastery at the next
        level's floor and the change in the last month are the numbers
        skill.js works out from the same table in Node; the other tracks
        are listed; the menu shows the track used most lately; and a
        profile with no level says what it needs.
     K. Games (stats/games-view.js, 8 November 2026): each game and
        mode played shows its best score, rounds, wins (in the games
        that can be won), best accuracy and the day it was last played,
        from gameStats.byMode; a mode never played and a retired game
        are left out; a round from before accuracy was kept says so;
        Games sits after Runs and bests and before Achievements, in the
        page and in its contents; and with no game, it says how to
        start one.
     L. A letter key is one key (release 238): with z and Z, s and S
        typed, the z and s keys of the keyboard add both cases and give
        each in the tooltip and the card; Slowest keys names a capital "Shift Z";
        the heatmap and the character report agree; and the note says
        "Average key" and "all time", with its number from the presses.
     N. A key's press time is over its timed presses: 10 at 400 ms and
        3 with no time read 400 ms (30 wpm), not 307 ms; a key from
        before keeps sumMs / n until it has 20 timed presses; sync adds
        the timed count (the Stats audit, A1).
     M. Your picture beside Your stats draws, on /stats/ and in the
        Stats dialog over another page, not an empty disc beside its
        rank's patch, with no id shared with the header's drawing.

   Half of A runs in node against the source; the rest drives a built
   site in a real browser, seeding profiles through the real profile API
   (never the raw localStorage key).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-numbers.mjs
          (npm run stats-numbers) */

import { chromium } from "./lib/gate-browser.mjs";
import { AdaptiveModel } from "../src/assets/js/engine/adaptive.js";
import { keyNumbers, TIMED_ENOUGH } from "../src/assets/js/stats/key-numbers.js";
import { slowestKeys } from "../src/assets/js/stats/summary-view.js";
import { addMaps, ADDITIVE } from "../src/assets/js/sync/merge.js";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

/* ── A. node: the model's decay keeps the rate ────────────────────── */
console.log("\n## A. The adaptive model keeps a key's rate past its cap");
{
  /* Deterministic: every twelfth press of "e" is wrong (8.3%), every
     press takes 160 ms. 3,000 presses is fifteen times the cap. */
  const m = new AdaptiveModel({});
  for (let i = 0; i < 3000; i++) m.record("t", "e", i % 12 !== 0, 160, "h");
  const e = m.perKey.e;
  chk(e.n === 200, "the count stays at the cap of 200", String(e.n));
  chk(Math.abs(e.errors / e.n - 1 / 12) < 0.01, "errors / n is still the error rate (8.3%), not a tenth of it", (e.errors / e.n * 100).toFixed(2) + "%");
  chk(Math.abs(e.sumMs / e.n - 160) < 1, "sumMs / n is still the press time (160 ms)", (e.sumMs / e.n).toFixed(1));
  const bg = m.perBigram.te;
  chk(bg.n === 100 && Math.abs(bg.errors / bg.n - 1 / 12) < 0.015, "a bigram past its cap of 100 keeps its rate too", `${bg.n} ${(bg.errors / bg.n * 100).toFixed(2)}%`);
  const tg = m.perTrigram.hte;
  chk(tg.n === 60 && Math.abs(tg.errors / tg.n - 1 / 12) < 0.02, "and a trigram past its cap of 60", `${tg.n} ${(tg.errors / tg.n * 100).toFixed(2)}%`);
  /* What practice reads: the same 8.3% on a key typed 3,000 times must
     weigh as much as on a key typed 100 times. Under the old rule the
     busy key read as a tenth as weak. */
  const busy = new AdaptiveModel({});
  for (let i = 0; i < 3000; i++) busy.record(null, "e", i % 12 !== 0, 160, null);
  for (let i = 0; i < 120; i++) busy.record(null, "q", i % 12 !== 0, 160, null);
  const we = busy.weak("e"), wq = busy.weak("q");
  chk(Math.abs(we - wq) < 0.02, "a busy key and a quiet key with the same error rate weigh the same in practice", `e ${we.toFixed(3)} q ${wq.toFixed(3)}`);
  /* An entry saved under the old rule (n at 200, errors and time a tenth
     of the truth) is still a count, and climbs back. */
  const old = new AdaptiveModel({ perKey: { e: { n: 200, errors: 1.7, sumMs: 3200 } } });
  for (let i = 0; i < 1500; i++) old.record(null, "e", i % 12 !== 0, 160, null);
  chk(Math.abs(old.perKey.e.sumMs / old.perKey.e.n - 160) < 5 && old.perKey.e.n === 200, "an entry saved under the old rule recovers its press time within 1,500 presses", (old.perKey.e.sumMs / old.perKey.e.n).toFixed(1));
}

/* ── N. node: a key's press time is over its timed presses ────────── */
console.log("\n## N. A key's press time leaves out its untimed presses (the Stats audit, A1)");
{
  /* 10 presses at 400 ms and 3 with no time: a run's first key (0 ms)
     and two after a pause of 2 s or more. */
  const m = new AdaptiveModel({});
  for (let i = 0; i < 10; i++) m.record("t", "q", true, 400, "h");
  for (const ms of [0, 2500, 3100]) m.record("t", "q", true, ms, "h");
  const d = m.perCharDetail.q;
  chk(d.n === 13 && d.t === 10 && d.tMs === 4000 && d.sumMs === 4000, "the recorder counts 13 presses, 10 of them timed, 4,000 ms", JSON.stringify(d));
  const fq = Object.values(m.perFinger)[0] || {};
  chk(fq.n === 13 && fq.t === 10 && fq.tMs === 4000, "and the finger the same", JSON.stringify(fq));
  const k = keyNumbers(m.perCharDetail).q;
  chk(k.avgMs === 400 && k.n === 13, "the key reads 400 ms over 13 samples, not 307 ms", JSON.stringify(k));
  const sl = slowestKeys(keyNumbers(m.perCharDetail));
  chk(sl.rows[0] && Math.abs(sl.rows[0].wpm - 30) < 1e-9 && Math.abs(sl.average - 30) < 1e-9, "Slowest keys gives it 30 wpm, and the average key 30 wpm", JSON.stringify(sl.rows[0]));
  const saved = m.serializeForSave().additive.perCharDetail.q;
  chk(saved.t === 10 && saved.tMs === 4000, "what is saved carries the timed count", JSON.stringify(saved));
  /* A key from before t: sumMs / n, until t has TIMED_ENOUGH presses. */
  const old = { n: 13, errors: 0, sumMs: 4000 };
  chk(keyNumbers({ q: old }).q.avgMs === 308, "a key from before keeps its old figure (no honest estimate of its untimed presses)", JSON.stringify(keyNumbers({ q: old }).q));
  const mixed = { n: 13 + 5, errors: 0, sumMs: 4000 + 5 * 400, t: 5, tMs: 2000 };
  chk(keyNumbers({ q: mixed }).q.avgMs === Math.round(6000 / 18), "with fewer than " + TIMED_ENOUGH + " timed presses since, it still does", JSON.stringify(keyNumbers({ q: mixed }).q));
  const enough = { n: 13 + 25, errors: 0, sumMs: 4000 + 20 * 400, t: 20, tMs: 8000 };
  chk(keyNumbers({ q: enough }).q.avgMs === 400, "and from " + TIMED_ENOUGH + " timed presses on it reads only them", JSON.stringify(keyNumbers({ q: enough }).q));
  const sum = addMaps({ q: { n: 13, errors: 1, sumMs: 4000, t: 10, tMs: 4000, lastSeen: 1, lastError: 1 }, e: { n: 5, errors: 0, sumMs: 900 } }, { q: { n: 4, errors: 0, sumMs: 1200, t: 3, tMs: 1200, lastSeen: 2, lastError: null } }, ADDITIVE.perCharDetail);
  chk(sum.q.t === 13 && sum.q.tMs === 5200 && sum.q.n === 17 && !("t" in sum.e), "sync adds t and tMs across devices, and writes none for a key from before", JSON.stringify(sum));
  const fsum = addMaps({ a: { n: 3, errors: 0, sumMs: 600, t: 2, tMs: 600 } }, { a: { n: 1, errors: 0, sumMs: 100, t: 1, tMs: 100 } }, ADDITIVE.perFinger);
  chk(fsum.a.t === 3 && fsum.a.tMs === 700, "the fingers too", JSON.stringify(fsum));
}

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1366, height: 1200 }, serviceWorkers: "block", timezoneId: "UTC" });
/* The page's clock is pinned (noon on November 18, 2026, UTC), so no
   check turns on today's date: a month's first day or a run an hour
   old in yesterday. */
const PIN = Date.parse("2026-11-18T12:00:00Z");
await ctx.clock.setFixedTime(new Date(PIN));
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => { errors.push(String(e)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });

let blocked = false;
async function blockD3(on) {
  if (on && !blocked) { await p.route("**/assets/vendor/d3-*/**", (r) => r.abort()); blocked = true; }
  if (!on && blocked) { await p.unroute("**/assets/vendor/d3-*/**"); blocked = false; }
}

/* The streak and the level on You. The line beside Stats ("9-day
   streak, level 4, best 64 wpm") went with every value on You's rows
   (the owner, December 20, 2026); the head of You's page still shows the
   streak, in its Streak tile, and the level of the track used most
   lately (pages/you-head.js), read in a second tab, with the Stats row
   checked to carry no value. */
async function menuLine() {
  const q = await ctx.newPage();
  await q.goto(B + "/menu/you/", { waitUntil: "load" });
  /* The head may be put back as last drawn before its script paints
     it (pages/you-head.js, release 388), so wait for the page to settle. */
  await q.waitForFunction(() => { const h = document.querySelector("[data-you-head]"); return h && h.dataset.who; }, null, { timeout: 15000 }).catch(() => {});
  await q.waitForLoadState("networkidle").catch(() => {});
  await q.waitForTimeout(300);
  const t = await q.evaluate(() => {
    const head = document.querySelector("[data-you-head]");
    const streak = (document.querySelector("[data-you-streak]") || {}).textContent || "";
    const unit = (document.querySelector("[data-you-streak-unit]") || {}).textContent || "";
    const level = ((head && head.textContent) || "").match(/Level (\d[\d,]*)/);
    const row = document.querySelector('main a.glist__row[href="/stats/"]');
    return { streak: `${streak} ${unit}`.trim(), level: level ? Number(level[1].replace(/,/g, "")) : 0, rowValues: row ? row.querySelectorAll(".glist__value").length : -1, rowText: row ? row.textContent.replace(/\s+/g, " ").trim() : "" };
  });
  await q.close();
  return t;
}

/* `fill(profile)` runs inside updateActive, in the page. */
async function seed(fill, arg = null, hash = "") {
  await p.goto(B + "/stats/" + hash, { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.evaluate(async ({ src, arg }) => {
    const prof = await import("/assets/js/profiles.js");
    const f = new Function("x", "arg", src);
    prof.updateActive((x) => { f(x, arg); return x; });
  }, { src: fill, arg });
  await p.reload({ waitUntil: "networkidle" });
}

/* ── A. browser: every key chart reads the lifetime numbers ───────── */
console.log("\n## A. A key past 200 samples shows its lifetime numbers");
const KEYS = {
  /* perCharDetail: the truth. e is typed 2,433 times, 9.1% wrong, at
     160 ms; y is the slow one. perKey: the capped store as the old rule
     left it, a tenth of e's rate and time under a count of 200. */
  detail: {
    e: { n: 2433, errors: 221, sumMs: 2433 * 160, lastSeen: 1, lastError: 1 },
    t: { n: 1800, errors: 54, sumMs: 1800 * 150, lastSeen: 1, lastError: 1 },
    y: { n: 300, errors: 9, sumMs: 300 * 340, lastSeen: 1, lastError: 1 },
    q: { n: 40, errors: 1, sumMs: 40 * 200, lastSeen: 1, lastError: 1 },
  },
  perKey: {
    e: { n: 200, errors: 2.6391304762895818, sumMs: 3204.5 },
    t: { n: 200, errors: 0.6, sumMs: 3000.25 },
    y: { n: 200, errors: 0.6, sumMs: 6800.75 },
    q: { n: 40, errors: 1, sumMs: 8000 },
  },
};
const SEED_KEYS = `x.perCharDetail = arg.detail; x.perKey = arg.perKey; x.lifetime = x.lifetime || {}; x.lifetime.sessions = 40;
  x.sessions = [{ id: "s_k1", at: new Date().toISOString(), mode: "words", wpm: 60, raw: 62, acc: 96, cons: 80, chars: 200, ms: 20000 }];`;
await seed(SEED_KEYS, KEYS);
await p.waitForSelector("#perkey-list [data-ch]", { timeout: 15000 }).catch(() => {});
await p.waitForSelector("#char-table-host tbody tr", { timeout: 15000 }).catch(() => {});
let k = await p.evaluate(() => {
  const tip = (ch) => { const r = document.querySelector(`#kb-svg rect[data-ch="${ch}"]`); return r ? r.parentNode.getAttribute("data-tip") || "" : ""; };
  const row = (ch) => {
    const tr = [...document.querySelectorAll("#char-table-host tbody tr")].find((t) => t.children[0].textContent.trim() === ch);
    return tr ? [...tr.children].map((td) => td.textContent.trim()) : null;
  };
  const bar = (ch) => {
    /* Slowest keys is a ranked list since 13 November 2026; a row's tip
       carries its samples, error rate and press time. */
    const li = document.querySelector(`#perkey-list [data-ch="${ch}"]`);
    return li ? li.getAttribute("data-tip") || "" : "";
  };
  return {
    tipE: tip("e"), rowE: row("e"), barE: bar("e"),
    summary: document.getElementById("kb-summary").closest(".stats-section").querySelector("h3").getAttribute("data-tip") || "",
    perkeyText: document.getElementById("perkey-list").textContent + " " + [...document.querySelectorAll("#perkey-list [data-tip]")].map((x) => x.getAttribute("data-tip")).join(" "),
    tableText: document.getElementById("char-table-host").textContent,
    kbTips: [...document.querySelectorAll("#kb-svg [data-tip]")].map((g) => g.getAttribute("data-tip")).join(" "),
  };
});
chk(/2,433 samples/.test(k.tipE) && /221 errors \(9\.1%\)/.test(k.tipE) && /160 ms/.test(k.tipE), "the heatmap's e says 2,433 samples, 221 errors (9.1%) and 160 ms", k.tipE);
chk(k.rowE && k.rowE[1] === "2,433" && k.rowE[2] === "221" && /^9\.1%/.test(k.rowE[3]) && /^160ms/.test(k.rowE[4]), "the character report's e row is 2,433, 221, 9.1% and 160 ms", JSON.stringify(k.rowE));
chk(/2,433 samples/.test(k.barE) && /9\.1% errors/.test(k.barE) && /160 ms on average/.test(k.barE), "Slowest keys says the same for e", k.barE);
chk(/^4,573 keystrokes across 4 keys/.test(k.summary), "the keystroke count is the lifetime one (2,433 + 1,800 + 300 + 40)", k.summary);
const longDecimal = /\d\.\d{3,}/;
chk(![k.kbTips, k.perkeyText, k.tableText].some((t) => longDecimal.test(t)), "no number on the three charts has more than two decimals", [k.kbTips, k.perkeyText, k.tableText].map((t) => (t.match(longDecimal) || [""])[0]).join(" "));
const slowFirst = await p.evaluate(() => [...document.querySelectorAll("#perkey-list [data-ch]")].map((x) => x.getAttribute("data-ch")).join(""));
chk(slowFirst.startsWith("y"), "the list is in order of speed, the slow key first (it came below every busy key)", slowFirst);

/* With d3 refused, the hand-drawn fallbacks read the same map. */
await blockD3(true);
await seed(SEED_KEYS, KEYS);
await p.waitForSelector("#char-table-host tbody tr", { timeout: 15000 }).catch(() => {});
k = await p.evaluate(() => {
  const tr = [...document.querySelectorAll("#char-table-host tbody tr")].find((t) => t.children[0].textContent.trim() === "e");
  const li = document.querySelector("#perkey-list [data-ch]");
  return { rowE: tr ? [...tr.children].map((td) => td.textContent.trim()) : null, perkey: li ? li.getAttribute("data-ch") + " " + li.getAttribute("data-tip") : "" };
});
chk(k.rowE && k.rowE[1] === "2,433" && k.rowE[2] === "221" && k.rowE[3] === "9.1%" && k.rowE[4] === "160", "without d3, the character report's e row is the same", JSON.stringify(k.rowE));
chk(/^y 300 samples/.test(k.perkey) && /340 ms on average/.test(k.perkey), "and Slowest keys, which needs no d3, still puts y first at 340 ms", k.perkey.slice(0, 60));
await blockD3(false);

/* ── B. the streak is as of today ─────────────────────────────────── */
console.log("\n## B. A streak that has ended shows 0, on the tile and at the head of You");
{
  const SEED_STREAK = `const d = new Date(); d.setDate(d.getDate() - arg);
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 9, streakDays: 9, lastDay: iso, bestTestWpm: 64 });
    x.sessions = [{ id: "s_st", at: d.toISOString(), mode: "words", wpm: 64, raw: 66, acc: 97, cons: 80, chars: 200, ms: 20000 }];`;
  const read = async () => ({
    tile: await p.evaluate(() => document.querySelector('[data-tile="streak"]').textContent),
    menu: await menuLine(),
  });
  await seed(SEED_STREAK, 6);
  let s = await read();
  chk(s.tile === "0 days", "a nine-day streak whose last day was six days ago shows 0 days", s.tile);
  chk(s.menu.streak === "0 days" && s.menu.rowValues === 0 && s.menu.rowText === "Stats", "and so does the Streak tile at the head of You, whose Stats row shows no value beside it", JSON.stringify(s.menu));
  await seed(SEED_STREAK, 1);
  s = await read();
  chk(s.tile === "9 days" && s.menu.streak === "9 days", "a streak last kept yesterday still counts, on both", JSON.stringify(s));
  await seed(SEED_STREAK, 0);
  s = await read();
  chk(s.tile === "9 days" && s.menu.streak === "9 days", "and one kept today", JSON.stringify(s));
}

/* ── C. the calendar from the keyboard ────────────────────────────── */
console.log("\n## C. The calendar is one tab stop, the arrow keys move by day and week, Enter opens a day");
{
  const SEED_DAYS = `const iso = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
    const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    x.sessions = [0, 1, 8].map((n, i) => ({ id: "s_c" + i, at: iso(n).toISOString(), mode: "words", wpm: 50 + i, raw: 55, acc: 96, cons: 80, chars: 150 + i, ms: 20000 }));
    x.daily = {}; for (const [i, n] of [0, 1, 8].entries()) x.daily[key(iso(n))] = { sessions: 1, timeMs: 20000, chars: 150 + i };
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 3 });`;
  const dayKey = (n) => p.evaluate((n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }, n);
  const focused = () => p.evaluate(() => { const a = document.activeElement; return a && a.getAttribute("data-day") || (a && a.tagName) || ""; });
  /* The calendar is a month of days since 13 November 2026 (plans/
     quiet.md, T2; stats/viz-month.js): left and right move a day, up
     and down a week, within the month shown. A day n back that falls in
     last month is out of reach of the arrows, so the step stays put. */
  {
    await seed(SEED_DAYS, null, "#contribution");
    const sel = "#contrib-month .month__day";
    await p.waitForSelector(sel, { timeout: 15000 }).catch(() => {});
    const now = await p.evaluate(() => { const d = new Date(); return { date: d.getDate(), inMonth: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() }; });
    const stops = await p.evaluate((sel) => {
      const cells = [...document.querySelectorAll(sel)];
      const zero = cells.filter((c) => c.getAttribute("tabindex") === "0");
      return { cells: cells.length, zero: zero.length, today: zero[0] && zero[0].getAttribute("aria-current") === "date", buttons: cells.every((c) => c.tagName === "BUTTON"), tall: Math.min(...cells.map((c) => c.getBoundingClientRect().height)), name: (zero[0] || { getAttribute: () => "" }).getAttribute("aria-label") || "" };
    }, sel);
    chk(stops.cells === now.inMonth && stops.zero === 1 && stops.today && stops.buttons, `${stops.cells} days, every one a button, and one tab stop, on today`, JSON.stringify(stops));
    chk(stops.tall >= 44, "each day is at least 44 px tall", String(stops.tall));
    chk(/: 1 run, 150 characters$/.test(stops.name) && /\d{4}/.test(stops.name), "today is named by its date, runs and characters", stops.name);
    const today = await dayKey(0);
    await p.focus(`${sel}[tabindex="0"]`);
    chk((await focused()) === today, "the tab stop is today", await focused());
    const back = async (n) => (now.date - n >= 1 ? await dayKey(n) : null);
    await p.keyboard.press("ArrowLeft");
    chk((await focused()) === ((await back(1)) || today), "Left moves back a day", await focused());
    await p.keyboard.press("ArrowUp");
    const afterUp = (await back(8)) || (await back(1)) || today;
    chk((await focused()) === afterUp, "Up moves back a week", await focused());
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("ArrowRight");
    chk((await focused()) === today, "Down and Right come back to today", await focused());
    await p.keyboard.press("ArrowRight");
    chk((await focused()) === today, "Right on the last day stays there", await focused());
    await p.keyboard.press("Home");
    const first = await p.evaluate((sel) => document.querySelector(sel).getAttribute("data-day"), sel);
    chk((await focused()) === first && /-01$/.test(first), "Home goes to the first day of the month", await focused());
    await p.keyboard.press("End");
    chk((await focused()) === today, "End goes to the last day that can be opened, today", await focused());
    const tabStops = await p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((c) => c.getAttribute("tabindex") === "0").length, sel);
    chk(tabStops === 1, "still one tab stop after moving", String(tabStops));
    await p.keyboard.press("Enter");
    await p.waitForSelector("#contrib-detail:not([hidden]) .day-run", { timeout: 8000 }).catch(() => {});
    let day = await p.evaluate(() => ({ open: !document.getElementById("contrib-detail").hidden, runs: document.querySelectorAll("#contrib-detail .day-run").length, sum: document.getElementById("contrib-detail-sum").textContent }));
    chk(day.open && day.runs === 1 && /^1 run, 150 characters/.test(day.sum), "Enter opens today, with its one run", JSON.stringify(day));
    /* A day in another month: the arrow above the calendar goes there. */
    const far = await dayKey(8);
    if (now.date - 8 < 1) { await p.click('#contrib-month .month__nav[data-step="-1"]'); await p.waitForTimeout(200); }
    await p.focus(`${sel}[data-day="${far}"]`);
    await p.keyboard.press(" ");
    await p.waitForTimeout(300);
    day = await p.evaluate(() => document.getElementById("contrib-detail-sum").textContent);
    chk(/^1 run, 152 characters/.test(day), "Space opens a day too", day);
    if (now.date - 8 < 1) { await p.click('#contrib-month .month__nav[data-step="1"]'); await p.waitForTimeout(200); }
    await p.click(`${sel}[data-day="${today}"]`);
    await p.waitForTimeout(300);
    day = await p.evaluate(() => document.getElementById("contrib-detail-sum").textContent);
    chk(/^1 run, 150 characters/.test(day), "and a click still opens a day", day);
    const nav = await p.evaluate(() => ({ next: document.querySelector('#contrib-month .month__nav[data-step="1"]').disabled, title: document.querySelector("#contrib-month .month__title").textContent, sum: document.getElementById("contrib-summary").textContent }));
    /* The note counts the days of the month shown (release 242). */
    const inMonth = [0, 1, 8].filter((n) => now.date - n >= 1).length;
    chk(nav.next && /^[A-Z][a-z]+ \d{4}$/.test(nav.title) && nav.sum === `${inMonth} ${inMonth === 1 ? "day" : "days"} this month`, "the month is named, there is no month after this one, and the days practiced in it are counted", JSON.stringify(nav));
  }
}

/* ── D. the trend draws what its heading says ─────────────────────── */
console.log("\n## D. The trend draws the number its heading and the site map name, flagged runs left out and counted");
{
  /* 140 runs, newest first. The newest has no speed and the second is a
     flagged 320 wpm: the chart must leave both out, say so, and still
     draw the newest real run inside the chart. */
  const SEED_TREND = `const now = Date.now();
    x.sessions = Array.from({ length: 140 }, (_, i) => ({ id: "s_t" + i, at: new Date(now - i * 3600e3).toISOString(), mode: "time", duration: 30,
      wpm: i === 0 ? 0 : 40 + (i * 7) % 41, raw: 60, acc: 95, cons: 80, chars: 200, ms: 30000, suspect: i === 1 }));
    x.sessions[1].wpm = 320;
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 140 });`;
  for (const withD3 of [true, false]) {
    await blockD3(!withD3);
    await seed(SEED_TREND);
    await p.waitForSelector("#trend-svg circle", { timeout: 15000 }).catch(() => {});
    const how = withD3 ? "" : " (without d3)";
    const t = await p.evaluate(() => {
      const svg = document.getElementById("trend-svg");
      const vb = svg.viewBox.baseVal;
      const dots = [...svg.querySelectorAll("circle")];
      const xs = dots.map((c) => Number(c.getAttribute("cx")));
      const ticks = [...svg.querySelectorAll("text")].map((x) => Number(x.textContent)).filter(Number.isFinite);
      return {
        /* The heading is "Speed" since 13 November 2026; the chart's own
           name says how many runs it draws. */
        heading: svg.getAttribute("aria-label") || "",
        note: document.getElementById("trend-note").textContent,
        dots: dots.length, maxX: Math.max(...xs), width: vb.width, topTick: Math.max(...ticks),
      };
    });
    const named = Number((t.heading.match(/last (\d+) runs/) || [])[1]);
    chk(named === 100 && t.dots === named, `the chart is named for ${named} runs and draws ${t.dots}${how}`, t.heading);
    chk(t.maxX < t.width, `the newest dot is inside the chart${how}`, `${t.maxX} of ${t.width}`);
    chk(t.topTick < 150, `a flagged 320 wpm run does not stretch the speed axis${how}`, String(t.topTick));
    chk(/1 flagged run \(over 285 wpm\) left out/.test(t.note) && /1 run with no speed left out/.test(t.note), `the line under the chart says what was left out${how}`, t.note);
  }
  await blockD3(false);
  /* Fewer runs than the heading names: the line says how many. */
  await seed(`const now = Date.now(); x.sessions = Array.from({ length: 12 }, (_, i) => ({ id: "s_f" + i, at: new Date(now - i * 3600e3).toISOString(), mode: "time", duration: 30, wpm: 50 + i, raw: 60, acc: 95, cons: 80, chars: 200, ms: 30000 }));
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 12 });`);
  await p.waitForSelector("#trend-svg circle", { timeout: 15000 }).catch(() => {});
  const few = await p.evaluate(() => ({ note: document.getElementById("trend-note").textContent, dots: document.querySelectorAll("#trend-svg circle").length }));
  chk(few.note === "12 runs so far" && few.dots === 12, "with twelve runs, the line under the chart says so", JSON.stringify(few));
  const sitemap = await (await fetch(B + "/sitemap/")).text();
  const guide = await (await fetch(B + GUIDE_ALL)).text();
  chk(/Speed trend<\/a>: your last 100 runs, plotted\./.test(sitemap), "the site map names the same number", (sitemap.match(/Speed trend<\/a>:[^<]*/) || [""])[0]);
  chk(/your last 100 runs as a line/.test(guide) && !/your last 30 runs as a line/.test(guide), "and so does the guide", (guide.match(/your last \d+ runs[^<]*/) || [""])[0]);
}

/* ── E. History's Time: a run's real length ───────────────────────── */
console.log("\n## E. History's Time shows a timed test's length and every other run's time taken, and sorts on the time taken");
{
  /* The engine stores the timer setting (30) as `duration` for every
     mode; only the timed test's is its length. Recent runs showed it
     until release 255, when it became History's Time column. */
  const SEED_RECENT = `const now = Date.now();
    const run = (i, mode, duration, ms) => ({ id: "s_r" + i, at: new Date(now - i * 60e3).toISOString(), mode, duration, wpm: 60 + i, raw: 62, acc: 96, cons: 80, chars: 100, ms });
    x.sessions = [run(0, "words", 30, 5400), run(1, "time", 60, 60000), run(2, "quote", 30, 125000)];
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 3 });`;
  await seed(SEED_RECENT, null, "#recent-runs");
  await p.waitForSelector("#history-root tbody tr[data-history-id]", { timeout: 15000 }).catch(() => {});
  const cell = () => p.evaluate(() => {
    const col = [...document.querySelectorAll("#history-root [data-history-table] thead th")].findIndex((th) => th.dataset.col === "time");
    return [...document.querySelectorAll("#history-root [data-history-table] tbody tr[data-history-id]")].map((tr) => `${tr.children[1].textContent.trim()} · ${tr.children[col].textContent.trim()}`);
  });
  let r = await cell();
  chk(/^words · 5 s$/i.test(r[0]), "a words run typed in 5.4 seconds says 5 s, not the timer's 30", r[0]);
  chk(/^time · 1 min$/i.test(r[1]), "a 60-second test says its length", r[1]);
  chk(/^quote · 2 min 5 s$/i.test(r[2]), "a quote says the time it took", r[2]);
  const there = await p.evaluate(() => ({ view: document.getElementById("stats-main").dataset.view, recent: !!document.getElementById("sessions-list"), svgs: document.querySelectorAll("#history-root tbody svg:not(.session-row__share-icon)").length }));
  chk(there.view === "runs-and-bests" && !there.recent, "the address of Recent runs opens Runs and bests, where History lists the runs", JSON.stringify(there));
  chk(there.svgs === 0, "no row carries an empty per-word chart", JSON.stringify(there));
  await p.click('#history-root [data-sort="time"]');
  await p.waitForTimeout(300);
  r = await cell();
  chk(/^quote/i.test(r[0]) && /^time/i.test(r[1]) && /^words/i.test(r[2]), "Time puts the longest run first, by the time it took", r.join(" | "));
  await blockD3(true);
  await seed(SEED_RECENT, null, "#recent-runs");
  await p.waitForSelector("#history-root tbody tr[data-history-id]", { timeout: 15000 }).catch(() => {});
  r = await cell();
  chk(/words · 5 s$/i.test(r[0]) && /time · 1 min$/i.test(r[1]), "without d3, the table says the same", r.join(" | "));
  await blockD3(false);
}

/* ── F. The keyboard's mastery: only what was measured ─────────────── */
console.log("\n## F. The keyboard's mastery coloring gives the average speed and no made-up top speed");
{
  await seed(SEED_KEYS, KEYS, "#heatmap");
  await p.waitForSelector("#kb-svg .kb__keygroup", { timeout: 15000 }).catch(() => {});
  await p.click('.kb-toggle__btn[data-metric="mastery"]');
  await p.waitForTimeout(300);
  const f = await p.evaluate(() => {
    const g = document.querySelector('#kb-svg .kb__keygroup[data-ch="e"]');
    if (g) g.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    const card = document.getElementById("kb-detail");
    return {
      tip: g ? g.getAttribute("data-tip") : "", name: g ? g.getAttribute("aria-label") : "",
      card: card.textContent.replace(/\s+/g, " ").trim(), status: g ? g.getAttribute("data-status") : "",
      legend: document.getElementById("kb-legend").textContent.replace(/\s+/g, " ").trim(),
      strip: !!document.getElementById("key-strip-host"),
    };
  });
  chk(/160 ms on average/.test(f.tip) && /2,433 samples/.test(f.tip), "e's tooltip gives its press time (160 ms) and its samples", f.tip.replace(/\s+/g, " "));
  chk(/^e: 75\.00 wpm, [\d.]+% errors, 2,433 presses, (mastered|learning|untyped)$/.test(f.name), "and its name says them, with its mastery (160 ms a press is 75 wpm)", f.name);
  chk(/Speed\s*75\.00 wpm/.test(f.card) && /Presses\s*2,433/.test(f.card) && new RegExp(`${f.status[0].toUpperCase()}${f.status.slice(1)}\\.`).test(f.card), "the card under the board follows the key, with its mastery", f.card);
  chk(!/top speed|last speed/i.test(f.tip + f.card + f.name), "no top speed and no \"last speed\"", f.card);
  chk(/^Mastered \(\d+\) Learning \(\d+\) Untyped \(\d+\)$/.test(f.legend), "the legend names the three tones and counts the keys in each", f.legend);
  chk(!f.strip, "Keys at a glance is gone; it is this coloring now");
}

/* ── G. a flagged run counts toward nothing ───────────────────────── */
console.log("\n## G. A flagged run enters no accuracy figure and adds nothing to the hours");
{
  await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  const g = await p.evaluate(async () => {
    const { recordSession } = await import("/assets/js/engine/session-recorder.js");
    const prof = await import("/assets/js/profiles.js");
    const result = (over) => ({ mode: "time", duration: 30, wpm: 60, raw: 62, accuracy: 95, consistency: 80, chars: 260, correctChars: 250, errors: 10, ms: 30000, target: "the quick", ...over });
    recordSession(result({}), null);
    const before = JSON.parse(JSON.stringify(prof.getActive()));
    recordSession(result({ wpm: 300, raw: 300, accuracy: 100, errors: 0, correctChars: 260, suspect: true }), null);
    const after = prof.getActive();
    const sum = (h) => Object.values(h || {}).reduce((t, x) => t + (x.sessions || 0), 0);
    return { sessions: after.lifetime.sessions, listed: after.sessions.length, chars: after.lifetime.chars, ms: after.lifetime.totalMs, charsBefore: before.lifetime.chars, msBefore: before.lifetime.totalMs, bestAcc: after.lifetime.bestTestAcc, bestWpm: after.lifetime.bestTestWpm, hoursBefore: sum(before.hourly), hoursAfter: sum(after.hourly), flagged: !!after.sessions[0].suspect };
  });
  chk(g.listed === 2 && g.flagged, "the flagged run is recorded and listed", JSON.stringify(g));
  /* The owner, November 22, 2026: and it is left out of the lifetime
     totals, the runs, characters and time Stats shows under Totals. */
  chk(g.sessions === 1 && g.chars === g.charsBefore && g.ms === g.msBefore, "and it adds no run, no characters and no time to the totals", JSON.stringify(g));
  const line = await p.evaluate(() => { const el = document.getElementById("totals-flagged"); return el ? el.textContent.trim() : ""; });
  chk(line === "Runs flagged as faster than a person types are not counted here.", "Stats says so, in one line under Totals", line);
  chk(g.bestAcc === 95 && g.bestWpm === 60, "best accuracy stays at the clean run's 95%, as best speed stays at 60", JSON.stringify(g));
  chk(g.hoursBefore === 1 && g.hoursAfter === 1, "and the hours hold the clean run only, as the days do", JSON.stringify(g));
  await p.reload({ waitUntil: "networkidle" });
  const tile = await p.evaluate(() => document.querySelector('[data-tile="avgAcc"]').textContent);
  chk(tile === "95.0%", "the accuracy tile says 95.0%, to one decimal as in Accuracy: the flagged run's 100% is not in the average", tile);
}

/* ── H. the smaller fixes ─────────────────────────────────────────── */
console.log("\n## H. Mode names in the bests, one id per element, the contents, the captions, the calendar's spans, the backup's date");
{
  const SEED_BESTS = `const at = new Date().toISOString();
    x.testBests = { "time:30|en-1k|-|standard|qwerty": { wpm: 70, acc: 98, at }, "words:25|en-5k|p|assisted|qwerty": { wpm: 61, acc: 97, at },
      "quote:short|-|-|standard|qwerty": { wpm: 58, acc: 99, at } };
    x.sessions = [{ id: "s_h1", at, mode: "time", duration: 30, wpm: 70, raw: 72, acc: 98, cons: 80, chars: 200, ms: 30000 }];
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1 });
    x.perCharDetail = arg.detail; x.perKey = arg.perKey;
    x.perFinger = { L_middle: { n: 300, errors: 12, sumMs: 300 * 170 }, R_middle: { n: 280, errors: 6, sumMs: 280 * 150 } };`;
  await seed(SEED_BESTS, KEYS);
  await p.waitForSelector("#perkey-list [data-ch]", { timeout: 15000 }).catch(() => {});
  const h = await p.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    const title = (re) => [...document.querySelectorAll(".stats-section__title")].find((t) => re.test(t.textContent));
    return {
      labels: [...document.querySelectorAll("#mode-bests .mode-best__label")].map((e) => e.textContent.trim()),
      dup,
      /* The page's contents are the shared component since 1 November
         2026 (partials/contents.njk; check-contents tests it). */
      toc: [...document.querySelectorAll("#stats-nav a.glist__row .glist__label")].map((a) => a.textContent.trim()),
      accounts: !!document.querySelector('meta[name="gt-api"]'),
      charSub: (title(/Characters/) || {}).textContent || "",
      firstSlow: (document.querySelector("#perkey-list [data-ch]") || { getAttribute: () => "" }).getAttribute("data-ch"),
      finger: document.getElementById("perfinger-svg").textContent,
      views: [...document.querySelectorAll("#contrib-month .month__week span")].map((x) => x.textContent.trim()),
    };
  });
  /* Since the test mode (1 November 2026) the panel lists the bests per
     setup (profile.testBests), each named in words; practice keeps no
     best there, so book, idiom, poem and parable are gone from it. */
  chk(JSON.stringify(h.labels) === JSON.stringify(["30 seconds · English 1k", "25 words · English 5k · punctuation · assisted", "Short quote"]) && !h.labels.some((l) => /total|\||:/.test(l)),
    "every best is named in words, with no code ids", h.labels.join(" | "));
  chk(h.dup.length === 0, "no two elements on the stats page share an id (the History section and its heading did)", h.dup.join(", "));
  /* The page is a summary and reports since 13 November 2026
     (plans/quiet.md, T1), ten in three groups since release 30
     (plans/boards.md, S1), eleven with Endurance (release 33), twelve with
     Training (release 40, P8), and with accounts thirteen with People
     like you (release 61), and By work after Library (23 November
     2026); its list of reports names them, in order. */
  chk(h.toc.join(" | ") === `Summary | Progress | Endurance | Training | Habits | By kind of typing${h.accounts ? " | People like you" : ""} | Keys and fingers | Errors | Letters and words | Runs and bests | Library | By work | Games | Achievements${h.accounts ? " | Share my progress" : ""}`, "the list of reports names the summary and the thirteen reports (Training since release 40; with accounts, People like you since release 61, and Share my progress after them, beside Print stats, since release 73), without the hidden print heading", h.toc.join(" | "));
  chk(!/column header/i.test(h.charSub), "the character report's line no longer says to click a column header", h.charSub.replace(/\s+/g, " "));
  chk(h.firstSlow === "y", "Slowest keys opens with the slowest key", h.firstSlow);
  chk(!/cool|warm/.test(h.finger) && /darker a bar, the slower/.test(h.finger), "the per-finger caption describes the ink, not colors it does not use", (h.finger.match(/Error rate \(%\)[^]*$/) || [""])[0]);
  chk(h.views.join("|") === "Mon|Tue|Wed|Thu|Fri|Sat|Sun", "the calendar's columns are the days of the week, from Monday", h.views.join("|"));

  /* No other page with a contents list loses an entry to the new rule:
     every heading with words in it is listed, except the hidden ones. */
  const lost = [];
  for (const path of ["/sitemap/", "/settings/", "/terms/", "/license/", GUIDE_ALL, "/privacy/", "/why-contribute/", "/contact-thanks/"]) {
    await p.goto(B + path, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(150);
    const r = await p.evaluate(() => {
      const root = document.querySelector(".article-body, [data-toc-root]");
      /* A heading inside [data-toc-skip] labels part of a control (the
         theme grid's Light and Dark lists in Settings) and is left out of
         the contents on purpose, as auto-toc.js says. */
      const heads = root ? [...root.querySelectorAll("h2, h3")].filter((x) => x.textContent.trim() && !x.closest("[data-toc-skip]")).length : 0;
      return { heads, links: document.querySelectorAll(".article-toc__list a").length, has: !!document.querySelector(".article-toc__list") };
    });
    if (r.has && r.heads !== r.links) lost.push(`${path} ${r.links} of ${r.heads}`);
  }
  chk(lost.length === 0, "the other pages with contents still list every heading", lost.join(", "));

  /* The backup is named for the local day: 8 PM in Denver on 31 October
     is already 1 November in UTC. */
  const dctx = await b.newContext({ timezoneId: "America/Denver", acceptDownloads: true, serviceWorkers: "block" });
  const dp = await dctx.newPage();
  await dp.clock.setFixedTime(new Date("2026-11-01T02:00:00Z"));
  await dp.goto(B + "/settings/", { waitUntil: "domcontentloaded" });
  const [dl] = await Promise.all([
    dp.waitForEvent("download", { timeout: 10000 }).catch(() => null),
    dp.evaluate(async () => { const prof = await import("/assets/js/profiles.js"); prof.getActive(); prof.exportJson(); }),
  ]);
  const name = dl ? dl.suggestedFilename() : "";
  chk(name === "typing-tutor-profiles-2026-10-31.json", "a backup made at 8 PM in Denver on 31 October is named for 31 October", name);
  await dctx.close();
}

/* ── I. the page's words ──────────────────────────────────────────── */
console.log("\n## I. The page says accuracy, run, samples and Clear, and names modes rather than printing their ids");
{
  /* Short runs, so the summary has under a minute in all; one of each
     of a few modes, a flagged one for the trend, an hour for the strip. */
  const SEED_WORDS = `const now = new Date(); const at = (i) => new Date(now.getTime() - i * 60e3).toISOString();
    const iso = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    const run = (i, mode, extra) => Object.assign({ id: "s_w" + i, at: at(i), mode, duration: 30, wpm: 50 + i, raw: 55, acc: 95, cons: 80, chars: 15, ms: 5000 }, extra || {});
    x.sessions = [run(0, "custom"), run(1, "words"), run(2, "time"), run(3, "quote"), run(4, "poem")];
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 5, chars: 75, totalMs: 25000, bestTestAcc: 95 });
    x.daily = { [iso]: { sessions: 5, timeMs: 25000, chars: 75 } };
    x.hourly = { [iso + "T" + String(now.getHours()).padStart(2, "0")]: { sessions: 5, timeMs: 25000, chars: 75 } };
    x.perCharDetail = arg.detail; x.perKey = arg.perKey;
    x.missedWords = { their: { n: 3, last: Date.now(), since: Date.now() } };`;
  const words = () => p.evaluate(() => {
    /* Everything but the achievements, whose names and descriptions are
       the catalog's (engine/achievements.js, read by the voice gate's
       area I), not this page's. */
    const ach = document.getElementById("achievements-grid");
    const mine = (e) => !ach || !ach.contains(e);
    const attrs = [...document.querySelectorAll("[data-tip], [aria-label], title")].filter(mine).map((e) => e.tagName === "title" ? e.textContent : (e.getAttribute("data-tip") || "") + " " + (e.getAttribute("aria-label") || ""));
    const blocks = [...document.querySelectorAll(".stats-view__head, .stats-sum, #stats-nav, .stats-section")].filter((e) => !e.contains(ach));
    return {
      /* textContent: a report that is not shown is laid out but hidden. */
      text: blocks.map((e) => e.textContent).join("\n") + "\n" + attrs.join("\n"),
      summary: document.getElementById("stats-summary").textContent,
      tile: document.querySelector('[data-tile="avgAcc"]').previousElementSibling.textContent,
      clear: document.getElementById("missed-words-reset").textContent.trim(),
      histHead: [...document.querySelectorAll("#history-root th[data-col]")].map((t) => t.textContent.trim()),
      histModes: [...document.querySelectorAll("#history-root [data-history-table] tbody tr")].map((r) => r.children[1].textContent.trim()),
      modeOpts: [...document.querySelectorAll('#history-root [data-filter="mode"] option')].map((o) => o.textContent),
      /* The speed chart's table, out of sight under it (release 255). */
      trendModes: [...document.querySelectorAll("#trend-rows tr")].map((tr) => tr.children[5].textContent.trim()),
      dots: [...document.querySelectorAll("#trend-svg circle")].map((c) => (c.querySelector("title") || {}).textContent || c.getAttribute("data-tip") || ""),
    };
  });
  const banned = (t) => {
    const out = [];
    for (const [re, why] of [[/\bsessions?\b/i, "session"], [/\s--\s/, "--"], [/@/, "@"], [/\bhits\b/, "hits"], [/\bacc\b/, "acc"], [/\b(custom|tape-zen)\b/, "a mode id"]]) {
      const m = t.match(re); if (m) out.push(`${why}: …${t.slice(Math.max(0, m.index - 40), m.index + 30).replace(/\s+/g, " ")}…`);
    }
    return out;
  };
  for (const withD3 of [true, false]) {
    await blockD3(!withD3);
    await seed(SEED_WORDS, KEYS, "#contribution");
    await p.waitForSelector("#history-root tbody tr", { timeout: 15000 }).catch(() => {});
    await p.waitForSelector("#trend-svg circle", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(500);
    const how = withD3 ? "" : " (without d3)";
    /* Open today, so the day's strip of hours and its runs are drawn too. */
    const today = await p.$('#contrib-month .month__day[aria-current="date"]');
    if (today) { await today.click(); await p.waitForTimeout(400); }
    const w = await words();
    chk(banned(w.text).length === 0, `nothing on the page says session, --, @, hits or acc, or prints a mode id${how}`, banned(w.text).join(" | "));
    if (withD3) {
      chk(/under a minute in all\.$/.test(w.summary), "five runs of five seconds are under a minute in all, not 0 minutes", w.summary);
      chk(/^Accuracy, last (run|\d+ runs)$/.test(w.tile), "the tile says Accuracy and over which runs", w.tile);
      chk(w.clear === "Clear", "the missed words button says Clear, as its tooltip does", w.clear);
      chk(w.histHead.includes("accuracy") && !w.histHead.includes("acc"), "History's column says accuracy", w.histHead.join(" "));
      chk(w.histModes.includes("Your text") && w.histModes.includes("Poem") && w.modeOpts.includes("Your text"), "History names the modes, in the rows and the filter", w.histModes.join(" "));
    }
    chk(w.trendModes.includes("Your text") && w.trendModes.includes("Words"), `the speed chart's table names the modes${how}`, w.trendModes.join(" | "));
    chk(w.dots.length > 0 && w.dots.every((d) => /accuracy/.test(d) && !/--|@/.test(d)) && w.dots.some((d) => /Your text/.test(d)), `the trend's tooltips read as words${how}`, w.dots[0]);
  }
  await blockD3(false);
}

/* ── J. Level and measured speed ──────────────────────────────────────────────── */
console.log("\n## J. Level and measured speed: the stored reading, and mastery worked out from the same table");
{
  const K = await import("../src/assets/js/engine/skill.js");
  const S = await import("./xp-model/sim.mjs");
  const words = S.words("en-1k");
  const ref = K.buildReference(words);
  const tr = S.truth("qwerty");
  const r = S.rng(31);
  const pick = S.zipfPicker(words, r);
  /* A real table: a month ago at 45 wpm, now at 58. */
  let early = K.newTrack();
  /* The page's pinned clock (PIN), so "Last measured" agrees. */
  const nowMs = PIN;
  for (let i = 0; i < 20; i++) early = K.feedRun(early, { ...S.typeRun({ tr, pick, s: S.factorFor(tr, ref, 45, 1), e: 1, seconds: 60, r }), at: nowMs - 31 * 86400000 + i * 60000, lang: "en-1k" }).track;
  let t = early;
  for (let i = 0; i < 40; i++) t = K.feedRun(t, { ...S.typeRun({ tr, pick, s: S.factorFor(tr, ref, 58, 1), e: 1, seconds: 60, r }), at: nowMs - 2 * 86400000 + i * 60000, lang: "en-1k" }).track;
  const rd = K.reading(t, ref);
  t = { ...t, cur: K.curOf(rd, t.at) };
  const cellFor = (c) => S.keyCellFor(c, "qwerty");
  const iso = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const dvorak = { ...K.newTrack(), pace: [1000, 10, 0, 300000, 1000, t.at - 5000], at: t.at - 5000, cur: { x: 2600, w: 22.4, l: 5, p: [2240, 120, 40, 200], at: t.at - 5000 } };
  const skill = {
    tracks: { "qwerty|keyboard": t, "dvorak|keyboard": dvorak },
    days: {
      [iso(nowMs - 31 * 86400000)]: { "qwerty|keyboard": [0, 45, 10, early.at, K.regions(early, ref, cellFor)] },
      [iso(nowMs - 2 * 86400000)]: { "qwerty|keyboard": [t.cur.x, t.cur.w, t.cur.l, t.cur.at, K.regions(t, ref, cellFor)] },
    },
    peak: t.cur.l,
  };
  const target = K.masteryTarget(t.cur.l);
  const lm = K.listMastery(t, words, target);
  const km = K.keyMastery(t, ref, target);
  const changes = K.describeChanges(skill.days[iso(nowMs - 31 * 86400000)]["qwerty|keyboard"][4], skill.days[iso(nowMs - 2 * 86400000)]["qwerty|keyboard"][4]);
  const SEED_SKILL = `x.lifetime = Object.assign(x.lifetime || {}, { sessions: 3, streakDays: 1, lastDay: null, bestTestWpm: 60 });
    x.sessions = [0, 1, 2].map((i) => ({ id: "s_l" + i, at: new Date(Date.now() - i * 3600e3).toISOString(), mode: "time", duration: 60, wpm: 60, raw: 62, acc: 97, cons: 80, chars: 300, ms: 60000, layout: "qwerty" }));
    x.skill = arg;`;
  await seed(SEED_SKILL, skill);
  await p.waitForFunction(() => { const s = document.getElementById("level"); return s && !s.hidden && s.dataset.state === "ready"; }, null, { timeout: 15000 });
  const v = await p.evaluate(() => {
    const q = (k) => document.querySelector(`#level [data-xp="${k}"]`);
    return {
      level: q("level").textContent, line: q("line").textContent, sub: q("sub").textContent,
      items: [...document.querySelectorAll("#level [data-xp=detail] li")].map((li) => li.textContent),
      head: (document.querySelector("#level .stats-level__head") || {}).textContent || "",
      heads: [...document.querySelectorAll("#level .stats-level__head")].map((h) => h.textContent),
      /* The line of explanation left the page for the guide on 13 November
         2026; an information button beside the heading opens it. */
      how: (document.querySelector('#level .info-btn[href="/guide/xp-and-levels/"]') || { getAttribute: () => "" }).getAttribute("aria-label") || "",
      contents: document.getElementById("level").closest("[data-stats-view]").id,
    };
  });
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const measured = (at) => { const d = K.daysSince(at, PIN); return d === 0 ? "Last measured today." : d === 1 ? "Last measured yesterday." : `Last measured ${d} days ago.`; };
  chk(K.daysSince(Math.floor(nowMs / 60000) - 60 * 24 * 2, PIN) === 2, "two days ago is two days ago, by the calendar");
  chk(v.level === String(t.cur.l), "the level is the stored one", `${v.level} vs ${t.cur.l}`);
  chk(v.line === `${t.cur.w.toFixed(2)} wpm measured speed on everyday English, mistakes included, on QWERTY (US). Level ${t.cur.l} is ${K.levelBand(t.cur.l)[0]} up to ${K.levelBand(t.cur.l)[1]} wpm; ${(Math.round((target - t.cur.w) * 100) / 100).toFixed(2)} wpm to level ${t.cur.l + 1}.`, "the speed, the level's band and the way to the next, in words", v.line);
  chk(v.sub === measured(t.cur.at), "when it was measured, and no sum of XP beside it", v.sub);
  chk(!/\bXP\b/.test([v.line, v.sub, ...v.items].join(" ")), "the word XP is not on the section");
  chk(v.heads.includes(`At ${target} wpm, the floor of level ${t.cur.l + 1}:`), "mastery is said at the next level's floor", v.heads.join(" | "));
  chk(v.items.includes(`In English 1k, ${Math.round(lm.share * 100)}% of the words are mastered (${fmt(lm.mastered)} of ${fmt(lm.of)}).`), "word list mastery at the next level's floor, as skill.js counts it", v.items.join(" | "));
  const k = km.kinds;
  const named = k.letters.keys.length ? ` (${k.letters.keys.length === 1 ? k.letters.keys[0] : k.letters.keys.slice(0, -1).join(", ") + " and " + k.letters.keys.at(-1)})` : "";
  chk(v.items.some((x) => x.startsWith(`Solid keys: ${k.letters.solid} of ${k.letters.of} letters${named}, ${k.digits.solid} of ${k.digits.of} digits, ${k.punctuation.solid} of ${k.punctuation.of} punctuation keys.`)), "solid keys, by kind and by name, as skill.js counts them", v.items.join(" | "));
  chk(v.items.some((x) => x === `Level 5 on Dvorak: 22.40 wpm measured speed. ${measured(dvorak.cur.at)}`), "the other track is listed with its level", v.items.join(" | "));
  chk(changes.length > 0 && v.head === "In the last month:" && changes.every((c) => v.items.includes(c)), "the change in the last month, hand by hand and row by row", `${v.head} ${changes[0]}`);
  v.menu = await menuLine();
  chk(v.menu.level === t.cur.l, "the head of You shows the level of the track used most lately", JSON.stringify(v.menu));
  const guideText = (await (await fetch(B + GUIDE_ALL)).text()).replace(/<[^>]+>/g, " ").replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " ");
  chk(/^About levels and measured speed$/.test(v.how) && /Every word list/.test(guideText) && /Spaces between words count/.test(guideText) && /start lower again when you reach it/.test(guideText) && /Time away changes nothing/.test(guideText), "the page says little and links to the guide, which says how it works: every list counts, spaces count, and why the counts start lower after a new level");
  chk(v.contents === "progress", "the section is inside Progress (plans/quiet.md, T7)", v.contents);
  chk(![v.line, v.sub, v.how, ...v.items].join(" ").match(/[\u2013\u2014]|\bsessions?\b/), "no dashes, and run not session");

  await seed(`x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1, bestTestWpm: 30 }); x.sessions = [{ id: "s_n", at: new Date().toISOString(), mode: "time", wpm: 30, acc: 95, chars: 100, ms: 20000 }]; x.skill = { tracks: {}, days: {}, peak: 0 };`);
  await p.waitForFunction(() => document.getElementById("level").dataset.state === "ready", null, { timeout: 15000 });
  const none = await p.evaluate(() => ({ level: document.querySelector('#level [data-xp="level"]').textContent, line: document.querySelector('#level [data-xp="line"]').textContent, tip: document.querySelector("#level .stats-level").getAttribute("data-tip") || "" }));
  none.menu = await menuLine();
  chk(none.level === "None yet" && none.line === "" && /after a few runs of 30 seconds or more/.test(none.tip) && none.menu.level === 0, "with no level yet, the section says what it needs, and the head of You shows none", JSON.stringify(none));
}

console.log("\n## K. Games: each game and mode, from gameStats");
{
  const at = "2026-11-02T10:00:00.000Z";
  const byMode = {
    "stars-classic": { highScore: 610, bestStreak: 4, rounds: 2, totalCaught: 20, bestCount: 12, lastPlayedAt: at, bestAcc: 91 },
    "catch-classic": { highScore: 4210, bestStreak: 18, rounds: 7, totalCaught: 160, bestCount: 41, lastPlayedAt: at, bestAcc: 96.4 },
    "race-medium": { highScore: 72, rounds: 3, wins: 2, bestCount: 30, lastPlayedAt: at, bestAcc: 98.04 },
    "race-pro": { highScore: 0, rounds: 1, wins: 0, bestCount: 12, lastPlayedAt: at, bestAcc: 91 },
    "boss-battle": { highScore: 3120, rounds: 2, wins: 1, bestCount: 5, lastPlayedAt: at },
    "boss-hard": { highScore: 2900, rounds: 3, wins: 1, bestCount: 5 },
    "hangman": { highScore: 999, rounds: 4 },
  };
  await seed(`x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1, bestTestWpm: 30 }); x.sessions = [{ id: "s_g", at: new Date().toISOString(), mode: "time", wpm: 30, acc: 95, chars: 100, ms: 20000 }]; x.gameStats = { rounds: 20, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: arg };`, byMode);
  await p.waitForFunction(() => document.querySelector("#game-stats-root table"), null, { timeout: 15000 }).catch(() => {});
  const v = await p.evaluate(() => ({
    games: [...document.querySelectorAll("#game-stats-root [data-game]")].map((g) => ({
      id: g.dataset.game, title: g.querySelector("h4").textContent, href: (g.querySelector("h4 a") || { getAttribute: () => null }).getAttribute("href"),
      cols: [...g.querySelectorAll("thead th")].map((t) => t.textContent),
      rows: [...g.querySelectorAll("tbody tr")].map((r) => [r.dataset.mode, ...[...r.children].map((c) => c.textContent)]),
    })),
    order: [...document.querySelectorAll("#stats-main [data-stats-view]")].map((e) => e.id),
    contents: [...document.querySelectorAll("#stats-nav a.glist__row")].map((a) => a.getAttribute("href") + "=" + a.querySelector(".glist__label").textContent.trim()),
  }));
  const day = new Date(at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  const g = (id) => v.games.find((x) => x.id === id) || { cols: [], rows: [] };
  /* Since release 242 a retired game's rounds are listed last, under
     Retired, so the table adds up to the Games row. */
  chk(v.games.map((x) => x.id).join() === "catch,race,boss,stars,retired", "the games played are shown, in the games' order, then Retired; Punctuation Storm, never played, is not", v.games.map((x) => x.id).join());
  chk(g("retired").title === "Retired" && g("retired").href === null && JSON.stringify(g("retired").rows.map((r) => r.slice(0, 4))) === JSON.stringify([["boss-hard", "Boss Battle, hard", "2,900", "3"], ["hangman", "Hangman", "999", "4"]]), "Hangman, retired, and Boss Battle's Hard, a mode before its pace, are listed under Retired with their rounds, and link nowhere", JSON.stringify(g("retired")));
  chk(g("catch").title === "Catch the Word" && g("catch").href === "/practice/game/", "each game is named and links to it", JSON.stringify(g("catch")));
  chk(g("stars").cols.join("|") === "Mode|Best score|Rounds|Last played" && g("catch").cols.join("|") === "Mode|Best score|Rounds|Wins|Last played" && g("race").cols.join("|") === "Mode|Best score|Rounds|Wins|Last played", "Wins is a column only in the games that can be won", g("catch").cols.join("|") + " / " + g("race").cols.join("|"));
  chk(JSON.stringify(g("catch").rows) === JSON.stringify([["catch-classic", "Classic, endless", "4,210", "7", "0", day]]), "Catch the Word's endless Classic: the profile's numbers, and no row for a mode never played", JSON.stringify(g("catch").rows));
  chk(JSON.stringify(g("race").rows) === JSON.stringify([["race-medium", "Ghost at 60 wpm", "72.00 wpm", "3", "2", day], ["race-pro", "Ghost at 100 wpm", "None yet", "1", "0", day]]), "Typing Race: a best speed in wpm, and None yet with no win", JSON.stringify(g("race").rows));
  chk(JSON.stringify(g("boss").rows) === JSON.stringify([["boss-battle", "Battle", "3,120", "2", "1", day]]), "Boss Battle: its score, rounds and wins", JSON.stringify(g("boss").rows));
  const i = v.order.indexOf("games");
  chk(i > 0 && v.order[i - 1] === "by-work" && v.order[i - 2] === "library-stats" && v.order[i + 1] === "achievements", "Games comes after Library and By work, and before Achievements", v.order.join(","));
  chk(v.contents.includes("#games=Games") && v.contents.indexOf("#games=Games") === v.contents.indexOf("#achievements=Achievements") - 1, "and the list of reports has it there", v.contents.join(" | "));

  await seed(`x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1, bestTestWpm: 30 }); x.sessions = [{ id: "s_g0", at: new Date().toISOString(), mode: "time", wpm: 30, acc: 95, chars: 100, ms: 20000 }];`);
  await p.waitForTimeout(1500);
  const none = await p.evaluate(() => ({ text: document.getElementById("game-stats-root").textContent, href: (document.querySelector("#game-stats-root a") || {}).getAttribute?.("href") }));
  chk(none.text === "", "with no game, Games stays empty and its report stays out of the list", JSON.stringify(none));
}

/* ── L. a letter key is one key ───────────────────────────────────── */
console.log("\n## L. The keyboard, Slowest keys and the characters table agree on a letter's two cases");
{
  const CASES = {
    z: { n: 300, errors: 6, sumMs: 300 * 272, lastSeen: 1, lastError: 1 },
    Z: { n: 40, errors: 4, sumMs: 40 * 545, lastSeen: 1, lastError: 1 },
    s: { n: 1000, errors: 10, sumMs: 1000 * 150, lastSeen: 1, lastError: 1 },
    S: { n: 20, errors: 2, sumMs: 20 * 400, lastSeen: 1, lastError: 1 },
    e: { n: 500, errors: 5, sumMs: 500 * 200, lastSeen: 1, lastError: 1 },
  };
  /* Worked out here from the same presses. */
  const wpm = (ms, n) => 12000 / (ms / n);
  const one = (x) => x.toFixed(1);
  const zAll = { n: 340, errors: 10, ms: 300 * 272 + 40 * 545 };
  const sAll = { n: 1020, errors: 12, ms: 1000 * 150 + 20 * 400 };
  const allN = Object.values(CASES).reduce((t, k) => t + k.n, 0), allMs = Object.values(CASES).reduce((t, k) => t + k.sumMs, 0);
  /* Work on next reads the recent windows, perKey (release 247), so they
     hold the same presses. */
  await seed(`x.perCharDetail = arg; x.perKey = JSON.parse(JSON.stringify(arg)); x.lifetime = x.lifetime || {}; x.lifetime.sessions = 40;
    x.sessions = [{ id: "s_c1", at: new Date().toISOString(), mode: "words", wpm: 60, raw: 62, acc: 96, cons: 80, chars: 200, ms: 20000 }];`, CASES);
  await p.waitForSelector("#perkey-list [data-ch]", { timeout: 15000 }).catch(() => {});
  await p.waitForSelector("#char-table-host tbody tr", { timeout: 15000 }).catch(() => {});
  const v = await p.evaluate(() => {
    /* A key focused, as the arrow keys focus it: the card under the board
       follows it (release 255; Keys at a glance's tiles became this). */
    const card = (ch) => { const g = document.querySelector(`#kb-svg .kb__keygroup[data-ch="${ch}"]`); if (!g) return ""; g.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); return document.getElementById("kb-detail").textContent.replace(/\s+/g, " ").trim(); };
    const named = (ch) => { const g = document.querySelector(`#kb-svg .kb__keygroup[data-ch="${ch}"]`); return g ? g.getAttribute("aria-label") : ""; };
    const li = (ch) => document.querySelector(`#perkey-list [data-ch="${ch}"]`);
    const kb = (ch) => { const r = document.querySelector(`#kb-svg rect[data-ch="${ch}"]`); return r ? (r.parentNode.getAttribute("data-tip") || "") : ""; };
    const row = (txt) => { const tr = [...document.querySelectorAll("#char-table-host tbody tr")].find((t) => t.children[0].textContent.replace(/\s+/g, " ").trim() === txt); return tr ? [...tr.children].map((td) => td.textContent.trim()) : null; };
    return {
      zCard: card("z"), sCard: card("s"), eCard: card("e"), zName: named("z"), sName: named("s"),
      order: [...document.querySelectorAll("#perkey-list [data-ch]")].map((x) => x.getAttribute("data-ch")).join(""),
      capRow: li("Z") ? [...li("Z").children].filter((c) => !c.classList.contains("visually-hidden")).map((c) => c.textContent.replace(/\s+/g, " ").trim()).filter(Boolean).join(" | ") : "",
      capCap: li("Z") ? li("Z").querySelector("kbd").textContent : "",
      lowCap: li("z") ? li("z").querySelector("kbd").textContent : "",
      lowRow: li("z") ? li("z").textContent.replace(/\s+/g, " ").trim() : "",
      lowCase: li("z") ? getComputedStyle(li("z").querySelector("kbd")).textTransform : "",
      note: document.getElementById("perkey-note").textContent,
      kbZ: kb("z"),
      kbSum: document.getElementById("kb-summary").closest(".stats-section").querySelector("h3").getAttribute("data-tip") || "",
      tableZ: row("Shift Z"), tableLowZ: row("z"),
      next: (document.querySelector(".stats-next__row") || { getAttribute: () => "" }).getAttribute("aria-label"),
    };
  });
  /* The card rounds as Slowest keys does: whole wpm, from whole ms. */
  /* The site's rule since release 257 (util/speed-figure.js): rounded
     once, to two places, so 39.47 wpm reads 39.47, never 40. */
  const keyWpm = (ms, n) => `${(Math.round(Math.round(12000 / Math.round(ms / n) * 100 * 1e6) / 1e6) / 100).toFixed(2)} wpm`;
  chk(new RegExp(`^z: ${keyWpm(zAll.ms, zAll.n)}, ${one(zAll.errors / zAll.n * 100)}% errors, ${zAll.n} presses, learning$`).test(v.zName), `the z key adds z and Z: ${zAll.n} presses at ${keyWpm(zAll.ms, zAll.n)}, ${one(zAll.errors / zAll.n * 100)}% errors, learning (slower than the middle of the letters)`, v.zName);
  chk(v.zCard.includes(`z: ${keyWpm(300 * 272, 300)}, 300 presses`) && v.zCard.includes(`Z with Shift: ${keyWpm(40 * 545, 40)}, 40 presses`) && /Presses\s*340/.test(v.zCard), "and its card gives each case: z at 44 wpm, Z with Shift at 22 wpm", v.zCard);
  chk(/Presses\s*1,020/.test(v.sCard) && v.sCard.includes("s: 80.00 wpm, 1,000 presses") && v.sCard.includes("S with Shift: 30.00 wpm, 20 presses") && /, mastered$/.test(v.sName), "the s key does the same, and is mastered", `${v.sCard} / ${v.sName}`);
  chk(/Presses\s*500/.test(v.eCard) && !/with Shift/.test(v.eCard), "a letter typed only in lowercase has no split", v.eCard);
  chk(v.order === "ZSzes", "Slowest keys keeps each case its own row, slowest first", v.order);
  chk(v.capRow === `1 | Shift Z | ${keyWpm(40 * 545, 40)}` && v.capCap === "Z", "the capital's row reads \"Shift Z\", so it is never taken for the z key", v.capRow);
  chk(v.lowCap === "z" && v.lowCase !== "uppercase" && !/Shift/.test(v.lowRow), "the lowercase row shows a lowercase z on its cap", `${v.lowCap} ${v.lowCase} ${v.lowRow}`);
  chk(v.note === `Average key: ${(Math.round(Math.round(wpm(allMs, allN) * 100 * 1e6) / 1e6) / 100).toFixed(2)} wpm, all time`, "the note says \"Average key\" and \"all time\", from every press", v.note);
  chk(v.kbZ.includes("340 samples") && v.kbZ.includes("z: 300 samples, 272 ms") && v.kbZ.includes("Z with Shift: 40 samples, 545 ms"), "the heatmap's z key adds both cases and gives each", v.kbZ);
  chk(/^1,860 keystrokes across 3 keys/.test(v.kbSum), "the keystroke count is every press, over three keys", v.kbSum);
  chk(v.tableZ && v.tableZ[1] === "40" && v.tableLowZ && v.tableLowZ[1] === "300", "the character report names the capital \"Shift Z\", beside z", JSON.stringify([v.tableZ, v.tableLowZ]));
  /* Since release 247 Work on next ranks the recent presses by errors
     first and offers only keys the word list of Practice these keys can
     give: the list is lowercase, so of z, Z and S only z is offered (the
     capital's own name, "Shift Z", is checked in the rows above). */
  chk(v.next === "Work on next: the keys z", "Work on next offers only keys its word list holds: z, not the capitals", v.next);

  /* N in the page: 10 timed presses at 400 ms and 3 untimed. */
  await seed(`x.perCharDetail = { q: { n: 13, errors: 0, sumMs: 4000, t: 10, tMs: 4000, lastSeen: 1, lastError: null } }; x.perKey = {}; x.lifetime = x.lifetime || {}; x.lifetime.sessions = 2;
    x.sessions = [{ id: "s_t1", at: new Date().toISOString(), mode: "words", wpm: 60, raw: 62, acc: 96, cons: 80, chars: 200, ms: 20000 }];`);
  await p.waitForSelector("#perkey-list [data-ch]", { timeout: 15000 }).catch(() => {});
  const q = await p.evaluate(() => {
    const li = document.querySelector('#perkey-list [data-ch="q"]');
    const r = document.querySelector('#kb-svg rect[data-ch="q"]');
    const g = r && r.closest(".kb__keygroup");
    return { tip: li ? li.getAttribute("data-tip") : "", value: li ? li.querySelector(".slow-keys__value").textContent : "", kb: r ? r.parentNode.getAttribute("data-tip") : "", tile: g ? g.getAttribute("aria-label") : "", note: document.getElementById("perkey-note").textContent };
  });
  chk(/13 samples/.test(q.tip) && /400 ms on average/.test(q.tip) && q.value === "30.00 wpm" && q.note === "Average key: 30.00 wpm, all time", "a key with 10 presses at 400 ms and 3 untimed reads 400 ms and 30 wpm in Slowest keys, not 307 ms", JSON.stringify(q));
  chk(/400 ms on average/.test(q.kb) && /^q: 30\.00 wpm, 0\.0% errors, 13 presses, learning$/.test(q.tile), "and on the keyboard, in the tooltip and the key's name", q.kb + " / " + q.tile);
}

/* ── M. your picture beside Your stats ─────────────────────────────── */
console.log("\n## M. Your picture beside Your stats draws, on the page and in the dialog");
{
  const look = (sel) => p.evaluate((sel) => {
    const d = document.querySelector(sel);
    if (!d) return null;
    const ids = [...d.querySelectorAll("[id]")].map((e) => e.id);
    const r = d.getBoundingClientRect();
    return {
      shown: document.documentElement.hasAttribute("data-you"), pic: d.getAttribute("data-pic") || "",
      shapes: d.querySelectorAll("svg path, svg circle, svg ellipse").length, bg: getComputedStyle(d).backgroundImage,
      size: [Math.round(r.width), Math.round(r.height)], shared: ids.filter((id) => document.querySelectorAll("#" + CSS.escape(id)).length > 1),
      patch: !!d.closest(".stats-you").querySelector("[data-stats-you-patch] svg"),
    };
  }, sel);
  const SEED_PIC = `x.preferences = Object.assign(x.preferences || {}, { picture: arg }); x.lifetime = Object.assign(x.lifetime || {}, { sessions: 5 });
    x.skill = { tracks: { "qwerty|keyboard": { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: Date.now(), cur: { x: 5000, w: 36, l: 8, p: [3600, 700, 700, 400], at: Date.now() } } }, days: {}, peak: 8 };
    x.sessions = [{ id: "s_p1", at: new Date().toISOString(), mode: "words", wpm: 60, raw: 62, acc: 96, cons: 80, chars: 200, ms: 20000 }];`;
  for (const pic of ["m:head:grin:teal:orangutan", "bg:twilight"]) {
    await seed(SEED_PIC, pic);
    await p.waitForSelector("[data-stats-you-patch] svg", { timeout: 15000 }).catch(() => {});
    const page = await look("#stats-title [data-you-nav]");
    const drawn = (v) => !!v && v.shown && v.size[0] === 40 && v.size[1] === 40 && (v.pic === "mark" ? v.shapes > 3 : v.pic === "bg" && /url\(/.test(v.bg)) && !v.shared.length && v.patch;
    chk(drawn(page), `on /stats/, the picture (${pic}) draws at 40 px with its patch, and shares no id`, JSON.stringify(page));
    /* The dialog over another page, from your picture's menu. */
    await p.goto(B + "/practice/", { waitUntil: "load" });
    for (let i = 0; i < 4; i++) {
      if (!(await p.evaluate(() => document.getElementById("picture-menu").open))) await p.click("#section-button-you");
      if (await p.waitForSelector('#picture-menu a.pm-row[href="/stats/"]', { state: "visible", timeout: 6000 }).then(() => true, () => false)) break;
    }
    await p.click('#picture-menu a.pm-row[href="/stats/"]');
    await p.waitForFunction(() => { const d = document.getElementById("gt-panel"); return d && d.open && d.dataset.ready === "true"; }, null, { timeout: 30000 }).catch(() => {});
    await p.waitForSelector("#gt-panel [data-stats-you-patch] svg", { timeout: 15000 }).catch(() => {});
    const dlg = await look("#gt-panel #stats-title [data-you-nav]");
    chk(drawn(dlg), `in the Stats dialog over another page, the same picture draws, not an empty disc`, JSON.stringify(dlg));
    await p.keyboard.press("Escape");
  }
}

await b.close();
chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
