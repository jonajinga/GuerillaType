/* check-stats-numbers: the numbers on the stats page are the profile's
   own, worked out the way the page says (the audit of 1 November 2026,
   notes/stats-audit.md).

     A. A key typed more than 200 times shows its lifetime samples, error
        rate and press time on the heatmap, in Slowest keys, in the
        character report and in the keystroke count, rounded, and the
        adaptive model keeps a key's rate when it reaches its cap (B1).
     B. The Streak tile and the line beside Stats in the menu show the
        streak as of today, so one that ended shows 0 (B2).
     C. The calendar is one tab stop; the arrow keys move between days,
        Home and End go to the ends, Enter or Space opens a day, a click
        still does, and each square is named by its date, runs and
        characters, with d3 and without (B4).
     D. The speed trend draws as many runs as its heading, the site map
        and the guide name, with the newest inside the chart; flagged and
        empty runs are left out before the runs are numbered, and the
        line beside the heading counts them (B5, B6).
     E. Recent runs show a timed test's length and every other run's
        time taken, sort By duration on the time taken, and carry no
        empty per-word chart (B7, B11).
     F. Keys at a glance shows each letter's average speed and no "top
        speed" made up from it (B8).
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
     J. Level and XP (engine/skill.js): the level, speed, XP and its
        parts are the stored reading, said in words; mastery at the next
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

   Half of A runs in node against the source; the rest drives a built
   site in a real browser, seeding profiles through the real profile API
   (never the raw localStorage key).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-numbers.mjs
          (npm run stats-numbers) */

import { chromium } from "./lib/gate-browser.mjs";
import { AdaptiveModel } from "../src/assets/js/engine/adaptive.js";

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

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1366, height: 1200 }, serviceWorkers: "block" });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => { errors.push(String(e)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });

let blocked = false;
async function blockD3(on) {
  if (on && !blocked) { await p.route("**/assets/vendor/d3-*/**", (r) => r.abort()); blocked = true; }
  if (!on && blocked) { await p.unroute("**/assets/vendor/d3-*/**"); blocked = false; }
}

/* `fill(profile)` runs inside updateActive, in the page. */
async function seed(fill, arg = null) {
  await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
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
await p.waitForSelector("#perkey-svg g rect", { timeout: 15000 }).catch(() => {});
await p.waitForSelector("#char-table-host tbody tr", { timeout: 15000 }).catch(() => {});
let k = await p.evaluate(() => {
  const tip = (ch) => { const r = document.querySelector(`#kb-svg rect[data-ch="${ch}"]`); return r ? r.parentNode.getAttribute("data-tip") || "" : ""; };
  const row = (ch) => {
    const tr = [...document.querySelectorAll("#char-table-host tbody tr")].find((t) => t.children[0].textContent.trim() === ch);
    return tr ? [...tr.children].map((td) => td.textContent.trim()) : null;
  };
  const bar = (ch) => {
    const g = [...document.querySelectorAll("#perkey-svg g")].find((x) => x.querySelector("title") && x.querySelector("title").textContent.startsWith(`'${ch}'`));
    return g ? g.querySelector("title").textContent : "";
  };
  return {
    tipE: tip("e"), rowE: row("e"), barE: bar("e"),
    summary: document.getElementById("kb-summary").textContent,
    perkeyText: document.getElementById("perkey-svg").textContent,
    tableText: document.getElementById("char-table-host").textContent,
    kbTips: [...document.querySelectorAll("#kb-svg [data-tip]")].map((g) => g.getAttribute("data-tip")).join(" "),
  };
});
chk(/2,433 samples/.test(k.tipE) && /221 errors \(9\.1%\)/.test(k.tipE) && /160 ms/.test(k.tipE), "the heatmap's e says 2,433 samples, 221 errors (9.1%) and 160 ms", k.tipE);
chk(k.rowE && k.rowE[1] === "2,433" && k.rowE[2] === "221" && /^9\.1%/.test(k.rowE[3]) && /^160ms/.test(k.rowE[4]), "the character report's e row is 2,433, 221, 9.1% and 160 ms", JSON.stringify(k.rowE));
chk(/samples: 2433\b/.test(k.barE) && /avg keystroke: 160ms/.test(k.barE), "Slowest keys says the same for e", k.barE.replace(/\n/g, " | "));
chk(/^4,573 keystrokes across 4 keys/.test(k.summary), "the keystroke count is the lifetime one (2,433 + 1,800 + 300 + 40)", k.summary);
const longDecimal = /\d\.\d{3,}/;
chk(![k.kbTips, k.perkeyText, k.tableText].some((t) => longDecimal.test(t)), "no number on the three charts has more than two decimals", [k.kbTips, k.perkeyText, k.tableText].map((t) => (t.match(longDecimal) || [""])[0]).join(" "));
await p.click('#perkey-svg text:text("Avg ms")').catch(() => {});
await p.waitForTimeout(300);
const slowFirst = await p.evaluate(() => {
  const t = [...document.querySelectorAll("#perkey-svg g title")].map((x) => x.textContent.match(/^'(.)'/)[1]);
  return t.join("");
});
chk(slowFirst.startsWith("y"), "sorted by time, the slow key comes first (it came below every busy key)", slowFirst);

/* With d3 refused, the hand-drawn fallbacks read the same map. */
await blockD3(true);
await seed(SEED_KEYS, KEYS);
await p.waitForSelector("#char-table-host tbody tr", { timeout: 15000 }).catch(() => {});
k = await p.evaluate(() => {
  const tr = [...document.querySelectorAll("#char-table-host tbody tr")].find((t) => t.children[0].textContent.trim() === "e");
  return { rowE: tr ? [...tr.children].map((td) => td.textContent.trim()) : null, perkey: document.getElementById("perkey-svg").textContent };
});
chk(k.rowE && k.rowE[1] === "2,433" && k.rowE[2] === "221" && k.rowE[3] === "9.1%" && k.rowE[4] === "160", "without d3, the character report's e row is the same", JSON.stringify(k.rowE));
chk(/^y340 ms · 300/.test(k.perkey), "and the fallback Slowest keys puts y first at 340 ms", k.perkey.slice(0, 40));
await blockD3(false);

/* ── B. the streak is as of today ─────────────────────────────────── */
console.log("\n## B. A streak that has ended shows 0, on the tile and in the menu");
{
  const SEED_STREAK = `const d = new Date(); d.setDate(d.getDate() - arg);
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 9, streakDays: 9, lastDay: iso, bestTestWpm: 64 });
    x.sessions = [{ id: "s_st", at: d.toISOString(), mode: "words", wpm: 64, raw: 66, acc: 97, cons: 80, chars: 200, ms: 20000 }];`;
  const read = () => p.evaluate(() => ({
    tile: document.querySelector('[data-tile="streak"]').textContent,
    menu: [...document.querySelectorAll("[data-you-summary]")].map((e) => e.textContent).join(" | "),
  }));
  await seed(SEED_STREAK, 6);
  let s = await read();
  chk(s.tile === "0d", "a nine-day streak whose last day was six days ago shows 0d", s.tile);
  chk(!/streak/.test(s.menu) && /best 64 wpm/.test(s.menu), "and the line beside Stats in the menu leaves the streak out", s.menu);
  await seed(SEED_STREAK, 1);
  s = await read();
  chk(s.tile === "9d" && /9-day streak/.test(s.menu), "a streak last kept yesterday still counts, on both", JSON.stringify(s));
  await seed(SEED_STREAK, 0);
  s = await read();
  chk(s.tile === "9d" && /9-day streak/.test(s.menu), "and one kept today", JSON.stringify(s));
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
  const focused = () => p.evaluate(() => { const a = document.activeElement; return a && a.getAttribute("data-day") || a && a.getAttribute("data-iso") || (a && a.tagName) || ""; });
  for (const withD3 of [true, false]) {
    await blockD3(!withD3);
    await seed(SEED_DAYS);
    const sel = withD3 ? "#contrib-svg rect[data-day]" : "#contrib-svg rect[data-iso]";
    await p.waitForSelector(sel, { timeout: 15000 }).catch(() => {});
    const how = withD3 ? "" : " (without d3)";
    const stops = await p.evaluate((sel) => {
      const cells = [...document.querySelectorAll(sel)];
      const zero = cells.filter((c) => c.getAttribute("tabindex") === "0");
      return { cells: cells.length, zero: zero.length, last: zero[0] === cells[cells.length - 1], roles: cells.every((c) => c.getAttribute("role") === "button"), name: (cells[cells.length - 1] || { getAttribute: () => "" }).getAttribute("aria-label") || "" };
    }, sel);
    chk(stops.cells > 300 && stops.zero === 1 && stops.last && stops.roles, `${stops.cells} squares, every one a button, and one tab stop, on today${how}`, JSON.stringify(stops));
    chk(/: 1 run, 150 characters$/.test(stops.name) && /\d{4}/.test(stops.name), `today's square is named by its date, runs and characters${how}`, stops.name);
    await p.focus('.contrib-toggle__btn[data-view="week"]');
    await p.keyboard.press("Tab");
    const today = await dayKey(0);
    chk((await focused()) === today, `Tab from the view buttons lands on today${how}`, await focused());
    /* As the grid is drawn: a column is a week, so up and down move a
       day and left and right a week. */
    await p.keyboard.press("ArrowUp");
    chk((await focused()) === await dayKey(1), `Up moves back a day${how}`, await focused());
    await p.keyboard.press("ArrowLeft");
    chk((await focused()) === await dayKey(8), `Left moves back a week${how}`, await focused());
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowDown");
    chk((await focused()) === today, `Right and Down come back to today${how}`, await focused());
    await p.keyboard.press("ArrowDown");
    chk((await focused()) === today, `Down on the last day stays there${how}`, await focused());
    await p.keyboard.press("Home");
    const first = await p.evaluate((sel) => { const c = document.querySelector(sel); return c.getAttribute("data-day") || c.getAttribute("data-iso"); }, sel);
    chk((await focused()) === first, `Home goes to the first day${how}`, await focused());
    await p.keyboard.press("End");
    chk((await focused()) === today, `End goes to the last${how}`, await focused());
    const tabStops = await p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((c) => c.getAttribute("tabindex") === "0").length, sel);
    chk(tabStops === 1, `still one tab stop after moving${how}`, String(tabStops));
    await p.keyboard.press("ArrowUp");
    await p.keyboard.press("Enter");
    await p.waitForSelector("#contrib-detail:not([hidden]) .day-run", { timeout: 8000 }).catch(() => {});
    let day = await p.evaluate(() => ({ open: !document.getElementById("contrib-detail").hidden, runs: document.querySelectorAll("#contrib-detail .day-run").length, sum: document.getElementById("contrib-detail-sum").textContent }));
    chk(day.open && day.runs === 1 && /^1 run, 151 characters/.test(day.sum), `Enter opens yesterday, with its one run${how}`, JSON.stringify(day));
    await p.focus(sel.replace("]", `="${await dayKey(8)}"]`));
    await p.keyboard.press(" ");
    await p.waitForTimeout(300);
    day = await p.evaluate(() => document.getElementById("contrib-detail-sum").textContent);
    chk(/^1 run, 152 characters/.test(day), `Space opens a day too${how}`, day);
    await p.click(sel.replace("]", `="${today}"]`));
    await p.waitForTimeout(300);
    day = await p.evaluate(() => document.getElementById("contrib-detail-sum").textContent);
    chk(/^1 run, 150 characters/.test(day), `and a click still opens a day${how}`, day);
  }
  await blockD3(false);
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
        heading: document.querySelector("#trend h3").textContent,   // a report under Progress since 7 November 2026
        note: document.getElementById("trend-note").textContent,
        dots: dots.length, maxX: Math.max(...xs), width: vb.width, topTick: Math.max(...ticks),
      };
    });
    const named = Number((t.heading.match(/last (\d+) runs/) || [])[1]);
    chk(named === 100 && t.dots === named, `the heading names ${named} runs and the chart draws ${t.dots}${how}`, t.heading);
    chk(t.maxX < t.width, `the newest dot is inside the chart${how}`, `${t.maxX} of ${t.width}`);
    chk(t.topTick < 150, `a flagged 320 wpm run does not stretch the speed axis${how}`, String(t.topTick));
    chk(/1 flagged run \(over 250 wpm\) left out/.test(t.note) && /1 run with no speed left out/.test(t.note), `the line beside the heading says what was left out${how}`, t.note);
  }
  await blockD3(false);
  /* Fewer runs than the heading names: the line says how many. */
  await seed(`const now = Date.now(); x.sessions = Array.from({ length: 12 }, (_, i) => ({ id: "s_f" + i, at: new Date(now - i * 3600e3).toISOString(), mode: "time", duration: 30, wpm: 50 + i, raw: 60, acc: 95, cons: 80, chars: 200, ms: 30000 }));
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 12 });`);
  await p.waitForSelector("#trend-svg circle", { timeout: 15000 }).catch(() => {});
  const few = await p.evaluate(() => ({ note: document.getElementById("trend-note").textContent, dots: document.querySelectorAll("#trend-svg circle").length }));
  chk(few.note === "12 runs so far" && few.dots === 12, "with twelve runs, the line beside the heading says so", JSON.stringify(few));
  const sitemap = await (await fetch(B + "/sitemap/")).text();
  const guide = await (await fetch(B + "/guide/")).text();
  chk(/Speed trend<\/a>: your last 100 runs, plotted\./.test(sitemap), "the site map names the same number", (sitemap.match(/Speed trend<\/a>:[^<]*/) || [""])[0]);
  chk(/Your last 100 runs as a line/.test(guide) && !/30 runs/.test(guide), "and so does the guide", (guide.match(/Your last \d+ runs[^<]*/) || [""])[0]);
}

/* ── E. Recent runs: a run's real length ──────────────────────────── */
console.log("\n## E. Recent runs show a timed test's length and every other run's time taken, and sort on the time taken");
{
  /* The engine stores the timer setting (30) as `duration` for every
     mode; only the timed test's is its length. */
  const SEED_RECENT = `const now = Date.now();
    const run = (i, mode, duration, ms) => ({ id: "s_r" + i, at: new Date(now - i * 60e3).toISOString(), mode, duration, wpm: 60 + i, raw: 62, acc: 96, cons: 80, chars: 100, ms });
    x.sessions = [run(0, "words", 30, 5400), run(1, "time", 60, 60000), run(2, "quote", 30, 125000)];
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 3 });`;
  await seed(SEED_RECENT);
  await p.waitForSelector("#sessions-list .session-row", { timeout: 15000 }).catch(() => {});
  const rows = () => p.evaluate(() => [...document.querySelectorAll("#sessions-list .session-row__mode")].map((e) => e.textContent.trim()));
  let r = await rows();
  chk(/^words · 5 s$/i.test(r[0]), "a words run typed in 5.4 seconds says 5 s, not the timer's 30", r[0]);
  chk(/^time · 1 min$/i.test(r[1]), "a 60-second test says its length", r[1]);
  chk(/^quote · 2 min 5 s$/i.test(r[2]), "a quote says the time it took", r[2]);
  const spark = await p.evaluate(() => ({ text: /per-word/.test(document.getElementById("sessions-list").textContent), svgs: document.querySelectorAll("#sessions-list .session-row svg:not(.session-row__share-icon)").length }));
  chk(!spark.text && spark.svgs === 0, "no row carries an empty per-word chart", JSON.stringify(spark));
  await p.click('#sessions-list [data-sort="duration"]');
  await p.waitForTimeout(300);
  r = await rows();
  chk(/^quote/i.test(r[0]) && /^time/i.test(r[1]) && /^words/i.test(r[2]), "By duration puts the longest run first, by the time it took", r.join(" | "));
  await blockD3(true);
  await seed(SEED_RECENT);
  await p.waitForSelector("#sessions-list tbody tr", { timeout: 15000 }).catch(() => {});
  r = await p.evaluate(() => [...document.querySelectorAll("#sessions-list tbody tr")].map((tr) => tr.children[1].textContent.trim().replace(/\s+/g, " ")));
  chk(/words · 5 s$/i.test(r[0]) && /time · 1 min$/i.test(r[1]), "without d3, the table says the same", r.join(" | "));
  await blockD3(false);
}

/* ── F. Keys at a glance: only what was measured ──────────────────── */
console.log("\n## F. Keys at a glance shows the average speed and no made-up top speed");
{
  await seed(SEED_KEYS, KEYS);
  const f = await p.evaluate(() => {
    const tile = [...document.querySelectorAll("#key-strip-host .key-strip__tile")].find((t) => t.textContent.trim() === "E");
    const sub = [...document.querySelectorAll(".stats-section__title")].find((t) => /Keys at a glance/.test(t.textContent));
    return { tip: tile ? tile.getAttribute("data-tip") : "", touch: tile ? tile.hasAttribute("data-tip-touch") : false, sub: sub ? sub.textContent : "" };
  });
  chk(/Average speed: 75\.0 wpm/.test(f.tip) && /Samples: 2,433/.test(f.tip), "E's tooltip gives its average speed (160 ms a press is 75 wpm) and its samples", f.tip.replace(/\s+/g, " "));
  chk(!/top speed|last speed/i.test(f.tip + f.sub), "no top speed and no \"last speed\", in the tooltip or the line under the heading", f.sub.replace(/\s+/g, " "));
  chk(f.touch, "a tap on a touch screen opens the tooltip, as the line under the heading says");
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
    return { sessions: after.lifetime.sessions, bestAcc: after.lifetime.bestTestAcc, bestWpm: after.lifetime.bestTestWpm, hoursBefore: sum(before.hourly), hoursAfter: sum(after.hourly), flagged: !!after.sessions[0].suspect };
  });
  chk(g.sessions === 2 && g.flagged, "the flagged run is recorded and listed", JSON.stringify(g));
  chk(g.bestAcc === 95 && g.bestWpm === 60, "best accuracy stays at the clean run's 95%, as best speed stays at 60", JSON.stringify(g));
  chk(g.hoursBefore === 1 && g.hoursAfter === 1, "and the hours hold the clean run only, as the days do", JSON.stringify(g));
  await p.reload({ waitUntil: "networkidle" });
  const tile = await p.evaluate(() => document.querySelector('[data-tile="avgAcc"]').textContent);
  chk(tile === "95%", "the accuracy tile says 95%: the flagged run's 100% is not in the average", tile);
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
  await p.waitForSelector("#perkey-svg g title", { timeout: 15000 }).catch(() => {});
  const h = await p.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    const title = (re) => [...document.querySelectorAll(".stats-section__title")].find((t) => re.test(t.textContent));
    return {
      labels: [...document.querySelectorAll("#mode-bests .mode-best__label")].map((e) => e.textContent.trim()),
      dup,
      /* The page's contents are the shared component since 1 November
         2026 (partials/contents.njk; check-contents tests it). */
      toc: [...document.querySelectorAll("#stats-bar .contents__link")].map((a) => a.textContent.trim()),
      charSub: (title(/Character report/) || {}).textContent || "",
      firstSlow: ([...document.querySelectorAll("#perkey-svg g title")].map((x) => x.textContent)[0] || "").slice(0, 3),
      finger: document.getElementById("perfinger-svg").textContent,
      views: [...document.querySelectorAll(".contrib-toggle__btn[data-view]")].map((x) => x.textContent.trim()),
    };
  });
  /* Since the test mode (1 November 2026) the panel lists the bests per
     setup (profile.testBests), each named in words; practice keeps no
     best there, so book, idiom, poem and parable are gone from it. */
  chk(JSON.stringify(h.labels) === JSON.stringify(["30 seconds · English 1k", "25 words · English 5k · punctuation · assisted", "Short quote"]) && !h.labels.some((l) => /total|\||:/.test(l)),
    "every best is named in words, with no code ids", h.labels.join(" | "));
  chk(h.dup.length === 0, "no two elements on the stats page share an id (the History section and its heading did)", h.dup.join(", "));
  /* Daily goal (release 8) sits beside Progress; the order around it holds. */
  { const t = h.toc.filter((x) => x !== "Daily goal"); h.toc = t; }
  chk(h.toc.length > 7 && !h.toc.includes("Typing statistics") && h.toc[0] === "This month" && h.toc[1] === "Level and XP" && h.toc[2] === "Accuracy" && h.toc[3] === "Totals" && h.toc[4] === "This year" && h.toc[5] === "Progress" && h.toc[6] === "Daily activity", "the page contents start at This month (release 20), Level and XP, Accuracy, Totals and This year (release 18), then Progress and its Daily activity (the categories of 7 November 2026), without the hidden print heading", h.toc.slice(0, 7).join(" | "));
  chk(!/column header/i.test(h.charSub), "the character report's line no longer says to click a column header", h.charSub.replace(/\s+/g, " "));
  chk(h.firstSlow === "'y'", "Slowest keys opens with the slowest key", h.firstSlow);
  chk(!/cool|warm/.test(h.finger) && /darker a bar, the slower/.test(h.finger), "the per-finger caption describes the ink, not colors it does not use", (h.finger.match(/Error rate \(%\)[^]*$/) || [""])[0]);
  chk(h.views.join("|") === "Year|12 weeks|2 weeks", "the calendar's buttons say what they draw", h.views.join("|"));

  /* The spans the buttons name, with d3 and without. */
  for (const withD3 of [true, false]) {
    await blockD3(!withD3);
    await seed(SEED_BESTS, KEYS);
    const how = withD3 ? "" : " (without d3)";
    const cellSel = withD3 ? "#contrib-svg rect[data-day]" : "#contrib-svg rect[data-iso]";
    await p.waitForSelector(cellSel, { timeout: 15000 }).catch(() => {});
    const span = async (view) => {
      await p.click(`.contrib-toggle__btn[data-view="${view}"]`);
      await p.waitForTimeout(400);
      return p.evaluate((sel) => {
        const cells = [...document.querySelectorAll(sel)];
        const ys = new Set(cells.map((c) => c.getAttribute("y")));
        const xs = new Set(cells.map((c) => c.getAttribute("x")));
        return { cells: cells.length, cols: ys.size === 1 ? Math.ceil(cells.length / 7) : xs.size };
      }, cellSel);
    };
    const twelve = await span("month");
    chk(twelve.cols === 12, `12 weeks draws twelve week columns${how}`, JSON.stringify(twelve));
    const two = await span("week");
    chk(two.cells <= 14 && two.cells >= 8 && two.cols === 2, `2 weeks draws two weeks of days${how}`, JSON.stringify(two));
    const year = await span("year");
    chk(year.cols === 53, `Year draws 53${how}`, JSON.stringify(year));
  }
  await blockD3(false);

  /* No other page with a contents list loses an entry to the new rule:
     every heading with words in it is listed, except the hidden ones. */
  const lost = [];
  for (const path of ["/sitemap/", "/settings/", "/terms/", "/license/", "/guide/", "/privacy/", "/why-contribute/", "/contact-thanks/"]) {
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
    const blocks = [...document.querySelectorAll(".page__head, #stats-tiles, .stats-section")].filter((e) => !e.contains(ach));
    return {
      text: blocks.map((e) => e.innerText).join("\n") + "\n" + attrs.join("\n"),
      summary: document.getElementById("stats-summary").textContent,
      tile: document.querySelector('[data-tile="avgAcc"]').previousElementSibling.textContent,
      clear: document.getElementById("missed-words-reset").textContent.trim(),
      histHead: [...document.querySelectorAll("#history-root th[data-col]")].map((t) => t.textContent.trim()),
      histModes: [...document.querySelectorAll("#history-root tbody tr")].map((r) => r.children[1].textContent.trim()),
      modeOpts: [...document.querySelectorAll('#history-root [data-filter="mode"] option')].map((o) => o.textContent),
      recent: [...document.querySelectorAll("#sessions-list .session-row__mode, #sessions-list tbody td:nth-child(2)")].map((e) => e.textContent.trim().replace(/\s+/g, " ")),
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
    await seed(SEED_WORDS, KEYS);
    await p.waitForSelector("#history-root tbody tr", { timeout: 15000 }).catch(() => {});
    await p.waitForSelector("#trend-svg circle", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(500);
    const how = withD3 ? "" : " (without d3)";
    /* Open today, so the day's strip of hours and its runs are drawn too. */
    const today = await p.$(withD3 ? "#contrib-svg rect[data-day]:last-of-type" : "#contrib-svg rect[data-iso]:last-of-type");
    if (today) { await today.click(); await p.waitForTimeout(400); }
    const w = await words();
    chk(banned(w.text).length === 0, `nothing on the page says session, --, @, hits or acc, or prints a mode id${how}`, banned(w.text).join(" | "));
    if (withD3) {
      chk(/under a minute in all\.$/.test(w.summary), "five runs of five seconds are under a minute in all, not 0 minutes", w.summary);
      chk(w.tile === "Accuracy", "the tile says Accuracy", w.tile);
      chk(w.clear === "Clear", "the missed words button says Clear, as its tooltip does", w.clear);
      chk(w.histHead.includes("accuracy") && !w.histHead.includes("acc"), "History's column says accuracy", w.histHead.join(" "));
      chk(w.histModes.includes("Your text") && w.histModes.includes("Poem") && w.modeOpts.includes("Your text"), "History names the modes, in the rows and the filter", w.histModes.join(" "));
    }
    chk(w.recent.some((r) => /^Your text · /.test(r)) && w.recent.some((r) => /^Words · /.test(r)), `Recent runs name the modes${how}`, w.recent.join(" | "));
    chk(w.dots.length > 0 && w.dots.every((d) => /accuracy/.test(d) && !/--|@/.test(d)) && w.dots.some((d) => /Your text/.test(d)), `the trend's tooltips read as words${how}`, w.dots[0]);
  }
  await blockD3(false);
}

/* ── J. Level and XP ──────────────────────────────────────────────── */
console.log("\n## J. Level and XP: the stored reading, and mastery worked out from the same table");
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
  const nowMs = Date.now();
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
      how: document.querySelector("#level .stats-level__how").textContent,
      menu: [...document.querySelectorAll("[data-you-summary]")].map((e) => e.textContent).join(" | "),
      contents: [...document.querySelectorAll('a[href="#level"]')].length,
    };
  });
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const measured = (at) => { const d = K.daysSince(at); return d === 0 ? "Last measured today." : d === 1 ? "Last measured yesterday." : `Last measured ${d} days ago.`; };
  chk(K.daysSince(Math.floor(nowMs / 60000) - 60 * 24 * 2) === 2, "two days ago is two days ago, by the calendar");
  chk(v.level === String(t.cur.l), "the level is the stored one", `${v.level} vs ${t.cur.l}`);
  chk(v.line === `${t.cur.w.toFixed(1)} wpm effective speed on everyday English, mistakes included, on QWERTY (US). Level ${t.cur.l} is ${K.levelBand(t.cur.l)[0]} to ${K.levelBand(t.cur.l)[1]} wpm; ${(Math.round((target - t.cur.w) * 10) / 10).toFixed(1)} wpm to level ${t.cur.l + 1}.`, "the speed, the level's band and the way to the next, in words", v.line);
  chk(v.sub === `${fmt(t.cur.x)} XP: ${fmt(t.cur.p[0])} for speed, ${fmt(t.cur.p[1])} for keys, ${fmt(t.cur.p[2])} for words, ${fmt(t.cur.p[3])} for consistency. ${measured(t.cur.at)}`, "the XP and its four parts, which add up, and when it was measured", v.sub);
  chk(t.cur.p.reduce((a, b) => a + b, 0) === t.cur.x, "the parts shown add up to the XP shown");
  chk(v.heads.includes(`At ${target} wpm, the floor of level ${t.cur.l + 1}:`), "mastery is said at the next level's floor", v.heads.join(" | "));
  chk(v.items.includes(`In English 1k, ${Math.round(lm.share * 100)}% of the words are mastered (${fmt(lm.mastered)} of ${fmt(lm.of)}).`), "word list mastery at the next level's floor, as skill.js counts it", v.items.join(" | "));
  const k = km.kinds;
  const named = k.letters.keys.length ? ` (${k.letters.keys.length === 1 ? k.letters.keys[0] : k.letters.keys.slice(0, -1).join(", ") + " and " + k.letters.keys.at(-1)})` : "";
  chk(v.items.some((x) => x.startsWith(`Solid keys: ${k.letters.solid} of ${k.letters.of} letters${named}, ${k.digits.solid} of ${k.digits.of} digits, ${k.punctuation.solid} of ${k.punctuation.of} punctuation keys.`)), "solid keys, by kind and by name, as skill.js counts them", v.items.join(" | "));
  chk(v.items.some((x) => x === `Level 5 on Dvorak: 22.4 wpm, 2,600 XP. ${measured(dvorak.cur.at)}`), "the other track is listed with its level", v.items.join(" | "));
  chk(changes.length > 0 && v.head === "In the last month:" && changes.every((c) => v.items.includes(c)), "the change in the last month, hand by hand and row by row", `${v.head} ${changes[0]}`);
  chk(/level \d+/.test(v.menu) && v.menu.includes(`level ${t.cur.l}`), "the menu shows the level of the track used most lately", v.menu);
  const guideText = (await (await fetch(B + "/guide/")).text()).replace(/<[^>]+>/g, " ").replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " ");
  chk(/How it works/.test(v.how) && /Every word list/.test(guideText) && /Spaces between words count/.test(guideText) && /start lower again when you reach it/.test(guideText) && /Time away changes nothing/.test(guideText), "the page says little and links to the guide, which says how it works: every list counts, spaces count, and why the counts start lower after a new level");
  chk(v.contents >= 1, "the section is in the page's contents");
  chk(![v.line, v.sub, v.how, ...v.items].join(" ").match(/[\u2013\u2014]|\bsessions?\b/), "no dashes, and run not session");

  await seed(`x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1, bestTestWpm: 30 }); x.sessions = [{ id: "s_n", at: new Date().toISOString(), mode: "time", wpm: 30, acc: 95, chars: 100, ms: 20000 }]; x.skill = { tracks: {}, days: {}, peak: 0 };`);
  await p.waitForFunction(() => document.getElementById("level").dataset.state === "ready", null, { timeout: 15000 });
  const none = await p.evaluate(() => ({ level: document.querySelector('#level [data-xp="level"]').textContent, line: document.querySelector('#level [data-xp="line"]').textContent, menu: [...document.querySelectorAll("[data-you-summary]")].map((e) => e.textContent).join(" | ") }));
  chk(none.level === "None yet" && /after a few runs of 30 seconds or more/.test(none.line) && !/level/.test(none.menu), "with no level yet, the section says what it needs, and the menu shows none", JSON.stringify(none));
}

console.log("\n## K. Games: each game and mode, from gameStats");
{
  const at = "2026-11-02T10:00:00.000Z";
  const byMode = {
    "catch-classic": { highScore: 4210, bestStreak: 18, rounds: 7, totalCaught: 160, bestCount: 41, lastPlayedAt: at, bestAcc: 96.4 },
    "race-medium": { highScore: 72, rounds: 3, wins: 2, bestCount: 30, lastPlayedAt: at, bestAcc: 98.04 },
    "race-pro": { highScore: 0, rounds: 1, wins: 0, bestCount: 12, lastPlayedAt: at, bestAcc: 91 },
    "boss-hard": { highScore: 3120, rounds: 2, wins: 1, bestCount: 5, lastPlayedAt: at },
    "hangman": { highScore: 999, rounds: 4 },
  };
  await seed(`x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1, bestTestWpm: 30 }); x.sessions = [{ id: "s_g", at: new Date().toISOString(), mode: "time", wpm: 30, acc: 95, chars: 100, ms: 20000 }]; x.gameStats = { rounds: 17, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: arg };`, byMode);
  await p.waitForFunction(() => document.querySelector("#game-stats-root table"), null, { timeout: 15000 }).catch(() => {});
  const v = await p.evaluate(() => ({
    games: [...document.querySelectorAll("#game-stats-root [data-game]")].map((g) => ({
      id: g.dataset.game, title: g.querySelector("h4").textContent, href: g.querySelector("h4 a").getAttribute("href"),
      cols: [...g.querySelectorAll("thead th")].map((t) => t.textContent),
      rows: [...g.querySelectorAll("tbody tr")].map((r) => [r.dataset.mode, ...[...r.children].map((c) => c.textContent)]),
    })),
    order: [...document.querySelectorAll("#stats-main [data-contents-level='1']")].map((e) => e.id),
    contents: [...document.querySelectorAll(".contents__link")].map((a) => a.getAttribute("href") + "=" + a.textContent.trim()),
  }));
  const day = new Date(at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  const g = (id) => v.games.find((x) => x.id === id) || { cols: [], rows: [] };
  chk(v.games.map((x) => x.id).join() === "catch,race,boss", "the games played are shown, in the games' order; Punctuation Storm, never played, and Hangman, retired, are not", v.games.map((x) => x.id).join());
  chk(g("catch").title === "Catch the Word" && g("catch").href === "/practice/game/", "each game is named and links to it", JSON.stringify(g("catch")));
  chk(g("catch").cols.join("|") === "Mode|Best score|Rounds|Last played" && g("race").cols.join("|") === "Mode|Best score|Rounds|Wins|Last played", "Wins is a column only in the games that can be won", g("catch").cols.join("|") + " / " + g("race").cols.join("|"));
  chk(JSON.stringify(g("catch").rows) === JSON.stringify([["catch-classic", "Classic", "4,210", "7", day]]), "Catch the Word's Classic: the profile's numbers, and no row for a mode never played", JSON.stringify(g("catch").rows));
  chk(JSON.stringify(g("race").rows) === JSON.stringify([["race-medium", "Ghost at 60 wpm", "72 wpm", "3", "2", day], ["race-pro", "Ghost at 100 wpm", "None yet", "1", "0", day]]), "Typing Race: a best speed in wpm, and None yet with no win", JSON.stringify(g("race").rows));
  chk(JSON.stringify(g("boss").rows) === JSON.stringify([["boss-hard", "Hard", "3,120", "2", "1", day]]), "Boss Battle: its score, rounds and wins", JSON.stringify(g("boss").rows));
  const i = v.order.indexOf("game-stats");
  chk(i > 0 && v.order[i - 1] === "runs-and-bests" && v.order[i + 1] === "achievements", "Games comes after Runs and bests and before Achievements", v.order.join(","));
  chk(v.contents.includes("#game-stats=Games") && v.contents.indexOf("#game-stats=Games") === v.contents.indexOf("#achievements=Achievements") - 1, "and the contents list it there", v.contents.join(" | "));

  await seed(`x.lifetime = Object.assign(x.lifetime || {}, { sessions: 1, bestTestWpm: 30 }); x.sessions = [{ id: "s_g0", at: new Date().toISOString(), mode: "time", wpm: 30, acc: 95, chars: 100, ms: 20000 }];`);
  await p.waitForFunction(() => /No games yet/.test(document.getElementById("game-stats-root").textContent), null, { timeout: 15000 }).catch(() => {});
  const none = await p.evaluate(() => ({ text: document.getElementById("game-stats-root").textContent, href: (document.querySelector("#game-stats-root a") || {}).getAttribute?.("href") }));
  chk(none.text === "No games yet. Play one from the games page, and its best score, rounds and wins appear here." && none.href === "/games/", "with no game, Games says how to start one", JSON.stringify(none));
}

await b.close();
chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
