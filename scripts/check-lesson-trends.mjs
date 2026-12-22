#!/usr/bin/env node
/* check-lesson-trends: Lessons in Stats, Progress (release 255; the gaps
   audit, parts A and C4).

   It was a grid of small charts, one a lesson, whose attempts were in
   the tooltips of dots no key could reach, capped at 24 panels. It is
   now one list, a row a lesson, most recently practiced first: the
   lesson's latest speed and accuracy, its best speed, whether it is
   passed, and an arrow for the way its speed is going; with "Show as a
   table" under it.

   The trap in testing this: count rows and stop. A build that renders a
   fixed list of empty rows would pass. So this seeds a KNOWN history and
   requires each row to carry that lesson's own latest reading and best,
   the table to say the same, and the arrows to follow the speeds.

   Node: the summary itself (stats/viz-lesson-trends.js, lessonSummary):
     order, latest, best (a best kept for the lesson counts), passed, and
     the trend against up to three runs before the latest.
   Browser (BASE_URL, default http://localhost:8765):
     A. A row a lesson, most recent first, each with its own figures,
        titled by its number in the course.
     B. Eight rows, then Show all, which shows the rest and moves focus.
     C. The arrows: up, down and level, each said in words to a screen
        reader.
     D. Show as a table: a row a lesson, with a header for each column
        and a row header for each lesson, the same figures.
     E. Titles wrap and are never cut; nothing is held in a tooltip.
     F. No lessons: the section stays out, before its script comes too.
     G. The old address, /stats/#lesson-trends-svg, opens Progress at
        the list.

   Usage: node scripts/check-lesson-trends.mjs   (needs _site served) */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { lessonSummary } from "../src/assets/js/stats/viz-lesson-trends.js";

/* A row is titled with the lesson's number in the course (lesson.n,
   engine/course.js), the number the lessons page prints: lesson id 10
   is not "Lesson 10". */
const COURSE_N = new Map((await import(pathToFileURL(resolve("src/_data/lessons.js")).href)).default.map((l) => [l.id, l.n]));
const titleOf = (id) => `Lesson ${COURSE_N.get(id) || id}`;

const B = process.env.BASE_URL || "http://localhost:8765";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: counts below are partial.");
  process.exit(1);
});

/* Twelve lessons, three runs each, the later lesson practiced later.
   Lesson 7 ends fast (up), lesson 4 ends slow (down), lesson 2 ends
   level; lesson 9 has a pass only in its kept best. */
const LESSONS = 12;
const seeded = [];
const speedsOf = (L) => (L === 7 ? [30, 32, 99] : L === 4 ? [50, 52, 40] : L === 2 ? [40, 42, 41.5] : [20 + L, 22 + L, 24 + L]);
for (let L = 1; L <= LESSONS; L++) {
  speedsOf(L).forEach((wpm, a) => seeded.push({
    lessonId: L,
    at: `2026-08-${String(10 + a).padStart(2, "0")}T${String(L + 5).padStart(2, "0")}:00:00.000Z`,
    wpm, acc: 90 + ((L + a) % 9), errors: 3, durMs: 60000, passed: L !== 9 && L % 3 !== 0, sessionId: `s_${L}_${a}`,
  }));
}
const BESTS = { 9: { wpm: 60, acc: 97 } };
const lastOf = (L) => seeded.filter((r) => r.lessonId === L).slice(-1)[0];
const bestOf = (L) => Math.max(...seeded.filter((r) => r.lessonId === L).map((r) => r.wpm), BESTS[L] ? BESTS[L].wpm : 0);

console.log("\n## The summary (node)");
{
  const s = lessonSummary(seeded, { bests: BESTS });
  chk(s.length === LESSONS && s[0].id === "12" && s[s.length - 1].id === "1", "a lesson each, the most recently practiced first", s.map((x) => x.id).join(" "));
  const by = Object.fromEntries(s.map((x) => [x.id, x]));
  chk(by["7"].trend === "up" && by["4"].trend === "down" && by["2"].trend === "level", "the latest run against the average of the runs before it: up, down, level within 1 wpm", JSON.stringify([by["7"].trend, by["4"].trend, by["2"].trend]));
  chk(by["9"].passed && by["9"].best === 60 && !by["6"].passed && by["1"].passed, "passed by a run kept or a best kept; the best counts the best kept", JSON.stringify([by["9"], by["6"].passed]));
  chk(by["4"].latest.wpm === 40 && by["4"].best === 52 && by["4"].runs === 3, "latest, best and runs are the lesson's own", JSON.stringify(by["4"]));
  const once = lessonSummary([{ lessonId: 5, at: "2026-08-01T10:00:00.000Z", wpm: 30, acc: 95 }]);
  chk(once.length === 1 && once[0].trend === null, "a lesson typed once has no arrow", JSON.stringify(once));
  const five = lessonSummary([10, 20, 30, 40, 70].map((wpm, i) => ({ lessonId: 3, at: `2026-08-0${i + 1}T10:00:00.000Z`, wpm, acc: 95 })));
  chk(Math.abs(five[0].change - (70 - 30)) < 1e-9, "the average is of up to three runs before the latest, not all of them", String(five[0].change));
}

if (process.argv.includes("--node")) {
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1366, height: 1200 }, serviceWorkers: "block" });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));

async function seed(results, bests = {}) {
  await p.goto(B + "/stats/#lesson-trends", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForTimeout(300);
  // Write through the real profile API rather than hand-rolling the
  // record shape, so a schema change breaks this loudly instead of
  // letting it test a shape the app no longer uses.
  await p.evaluate(async ({ rows, bests }) => {
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((x) => { x.lessonResults = rows; x.lessonBests = bests; return x; });
  }, { rows: results, bests });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => {
    const e = document.getElementById("lesson-trends-empty");
    return document.querySelector("#lesson-trends-list li") || (e && !e.hidden && document.getElementById("lesson-trends-box").hidden);
  }, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
}

const read = () => p.evaluate(() => {
  const list = document.getElementById("lesson-trends-list");
  const empty = document.getElementById("lesson-trends-empty");
  return {
    rows: [...list.querySelectorAll(".lesson-row")].map((r) => ({
      title: r.querySelector(".glist__label").firstChild.textContent.trim(),
      sub: r.querySelector(".glist__sub").textContent.trim(),
      said: (r.querySelector(".lesson-row__trend .visually-hidden") || {}).textContent || "",
      icon: !!r.querySelector(".lesson-row__trend svg"),
      shown: !r.closest("li").hidden,
    })),
    all: (list.querySelector(".lesson-rows__all") || {}).textContent || "",
    table: [...document.querySelectorAll("#lesson-trends-rows tr")].map((tr) => [...tr.children].map((c) => `${c.tagName}:${c.textContent.trim()}`)),
    heads: [...document.querySelectorAll("#lesson-trends-table thead th")].map((th) => `${th.getAttribute("scope")}:${th.textContent.trim()}`),
    tableShown: !document.getElementById("lesson-trends-table").hidden,
    empty: empty.hidden ? "" : empty.textContent,
    boxShown: !document.getElementById("lesson-trends-box").hidden,
    tips: document.querySelectorAll("#lesson-trends [data-tip]").length,
    svg: !!document.getElementById("lesson-trends-svg"),
    secShown: document.getElementById("lesson-trends").getClientRects().length > 0,
  };
});

console.log("\n## A. A row a lesson, most recent first, each its own");
await seed(seeded, BESTS);
let g = await read();
chk(g.rows.length === LESSONS, `${LESSONS} lessons practiced, ${LESSONS} rows`, `got ${g.rows.length}`);
chk(g.rows.length > 0 && g.rows[0].title === titleOf(12) && g.rows[g.rows.length - 1].title === titleOf(1), "the most recently practiced first, titled by the number in the course", g.rows.map((r) => r.title).join(" | "));
{
  const wrong = [];
  for (let L = 1; L <= LESSONS; L++) {
    const row = g.rows.find((r) => r.title === titleOf(L));
    const want = lastOf(L);
    const passed = L === 9 || L % 3 !== 0;
    const two = (x) => (Math.round(Math.round(x * 100 * 1e6) / 1e6) / 100).toFixed(2);
    const text = `Latest ${two(want.wpm)} wpm at ${want.acc}%. Best ${two(bestOf(L))} wpm. ${passed ? "Passed." : "Not passed yet."}`;
    if (!row || row.sub !== text) wrong.push(`${titleOf(L)}: ${row ? row.sub : "no row"}; want ${text}`);
  }
  chk(wrong.length === 0, "each row gives its own latest speed and accuracy, its best and whether it is passed", wrong.slice(0, 3).join(" | "));
}

console.log("\n## B. Eight rows, then Show all");
chk(g.rows.filter((r) => r.shown).length === 8 && /^Show all 12$/.test(g.all.trim()), "eight rows show, and Show all names how many there are", `${g.rows.filter((r) => r.shown).length} shown, ${JSON.stringify(g.all.trim())}`);
await p.click("#lesson-trends-list .lesson-rows__all");
await p.waitForTimeout(200);
{
  const after = await read();
  const focus = await p.evaluate(() => { const r = document.activeElement.closest(".lesson-row"); return r ? r.querySelector(".glist__label").firstChild.textContent.trim() : document.activeElement.tagName; });
  chk(after.rows.every((r) => r.shown) && !after.all, "Show all shows every row and goes", JSON.stringify(after.rows.map((r) => r.shown)));
  chk(g.rows.length > 8 && focus === g.rows[8].title, "and focus moves to the first row it showed", focus);
}

console.log("\n## C. The arrows");
{
  const row = (L) => g.rows.find((r) => r.title === titleOf(L)) || {};
  chk(row(7).said === "Speed going up" && row(7).icon, "a lesson ending faster has an up arrow, said in words", JSON.stringify(row(7)));
  chk(row(4).said === "Speed going down" && row(4).icon, "a slower one, down", JSON.stringify(row(4)));
  chk(row(2).said === "Speed level" && row(2).icon, "within 1 wpm, level", JSON.stringify(row(2)));
}

console.log("\n## D. Show as a table");
chk(g.tableShown && JSON.stringify(g.heads) === JSON.stringify(["col:Lesson", "col:Runs", "col:Latest", "col:Best", "col:Passed", "col:Trend"]), "the table has a header for each column", JSON.stringify(g.heads));
chk(g.table.length === LESSONS && g.table.every((r) => r[0].startsWith("TH:")), "a row a lesson, each led by its row header", `${g.table.length} rows`);
{
  const t7 = g.table.find((r) => r[0] === `TH:${titleOf(7)}`) || [];
  const t9 = g.table.find((r) => r[0] === `TH:${titleOf(9)}`) || [];
  chk(t7.join("|") === `TH:${titleOf(7)}|TD:3|TD:99.00 wpm at ${lastOf(7).acc}%|TD:99.00 wpm|TD:Yes|TD:Up`, "with the same figures as the row", t7.join("|"));
  chk(t9[4] === "TD:Yes" && t9[3] === "TD:60.00 wpm", "a pass and a best kept for the lesson count in the table too", t9.join("|"));
}

console.log("\n## E. Titles wrap, and nothing is in a tooltip alone");
{
  const css = await p.evaluate(() => {
    const l = document.querySelector("#lesson-trends-list .glist__label");
    if (!l) return null;
    const st = getComputedStyle(l);
    return { wrap: st.overflowWrap, ws: st.whiteSpace, ellipsis: st.textOverflow };
  });
  chk(!!css && css.ws !== "nowrap" && css.ellipsis !== "ellipsis" && /anywhere|break-word/.test(css.wrap), "a title wraps onto another line, never cut", JSON.stringify(css));
  chk(g.tips === 0 && !g.svg, "no figure lives in a tooltip, and the chart is gone", `${g.tips} tips, svg ${g.svg}`);
}

console.log("\n## F. No lessons");
await seed([]);
g = await read();
/* The quiet redesign (December 9, 2026): a report with no data says nothing and stays out, so there is no sentence to read. */
chk(!g.rows.length && !g.boxShown && !g.tableShown && g.empty === "" && !g.secShown, "no lessons: no list, no table, no note, and the section stays out", JSON.stringify({ rows: g.rows.length, empty: g.empty, sec: g.secShown }));

/* Before its script has come, too: it showed, then went (a button pressed in that moment was gone). */
{
  const held = [];
  await p.route(/viz-lesson-trends\.js/, (r) => { held.push(r); });
  await p.goto(B + "/stats/#progress", { waitUntil: "domcontentloaded" });
  /* Stats is open already, so the address alone loads nothing. */
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => { const v = document.querySelector("#progress"); return v && v.getClientRects().length > 0; }, null, { timeout: 15000 }).catch(() => {});
  for (let i = 0; i < 100 && !held.length; i++) await p.waitForTimeout(100);
  const early = await read();
  chk(held.length > 0 && !early.secShown, "and it does not show for a moment before its script has come", JSON.stringify({ held: held.length, sec: early.secShown }));
  await p.unroute(/viz-lesson-trends\.js/);
  for (const r of held) await r.continue().catch(() => {});
}

console.log("\n## G. The old address");
await p.goto(B + "/stats/#lesson-trends-svg", { waitUntil: "domcontentloaded" });
await p.waitForTimeout(600);
{
  const v = await p.evaluate(() => document.getElementById("stats-main").dataset.view);
  chk(v === "progress", "/stats/#lesson-trends-svg opens Progress, where the list is", v);
}

chk(!errors.length, "no page errors", errors.join(" | "));
await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
