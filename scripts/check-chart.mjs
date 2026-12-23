#!/usr/bin/env node
/* The chart of a run (src/assets/js/viz/chart.js, stats/run-detail.js) and its
   table (util/data-table.js), with what a person chose on them
   (util/chart-choices.js; plans/results-sections.md, section 9).

   Three keystroke logs written here (ten words with no mistake, a hundred
   words with many, a timed minute) are drawn on the practice page, and one
   test is typed.

     A. The figures: each point of each line, each cross, and each label along
        the foot is what analyseRun, crossesOf, and tickSeconds give, worked
        out here a second time and read back off the drawing.
     B. The words: the summary, and a reading at the first, a middle, and the
        last second, in wpm and in wph; and the same is the spoken value.
     C. The keys: arrows, Page Up and Page Down, Home, End, and Escape, which
        is the page's when there is no reading to clear.
     D. Show: a switch hides its line, its key, its figure, and its column; the
        last one stays on; the arrows move in the list, and Escape closes it
        and goes back to the button; the choice is there after a reload and in
        the settings file, and the card is still Standard.
     E. A Custom card that had a line off before the chart kept its own starts
        with that line off, and one press on the chart leaves cardChart as it
        was; a line turned back on stays on; the choices are read tolerantly,
        and each is stamped by itself, so that two devices keep both.
     F. The table: a row for each second, each cell the chart's own figure, a
        caption, one sorted column, the focus kept, the fold and its count.
     G. Nothing is cut at 320, 390, and 1440 px: no label touches another or
        leaves the chart, no text is under 12 px, the two controls stand on one
        line at 44 px, the list stays in the window, nothing goes sideways.
     H. In both themes and in one with a colored accent every line and the
        crosses stand at 3 to 1 on the chart's ground, and no two are drawn
        with the same stroke.
     I. No request for the chart before its section opens, and none for a
        charting library with it open, on the practice page or a shared run's.
     J. In print the chart is there, and its buttons are not.
     K. An hour of typing draws a point for each pixel and loses no peak.
     L. When the chart's code does not come, a line says so, and Try again
        draws it.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run chart
   SHOT_DIR=<folder> keeps pictures. */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { readUntil } from "./lib/settled.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? `\n        ${String(detail).slice(0, 500)}` : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const { analyseRun } = await import("../src/assets/js/engine/metrics.js");
const RD = await import("../src/assets/js/stats/run-detail.js");
const CH = await import("../src/assets/js/viz/chart.js");
const { MARK_BACKSPACE } = await import("../src/assets/js/share/codec.js");
const { unitValueText, toUnit } = await import("../src/assets/js/util/speed-unit.js");
const CC = await import("../src/assets/js/util/chart-choices.js");
const L = await import("../src/assets/js/util/results-layout.js");

/* ---- the three runs ---- */
const POOL = "people which through about would there their other could first water after where think little before right great still every place found under never while house world might again letter".split(" ");
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function made(count, pace, slipEvery) {
  const target = Array.from({ length: count }, () => POOL[Math.floor(rnd() * POOL.length)]).join(" "), log = [];
  [...target].forEach((c, i) => {
    const gap = Math.round(pace * (0.6 + rnd() * 0.8) * (1 + 0.4 * Math.sin(i / 40)));
    if (slipEvery && i % slipEvery === slipEvery - 1) { log.push([c === "x" ? "q" : "x", gap], [MARK_BACKSPACE, 160]); }
    log.push([c, gap]);
  });
  return { target, keylog: log, ms: log.reduce((a, e) => a + e[1], 0), prefs: {}, mode: "words" };
}
const RUNS = { ten: made(10, 170, 0), hundred: made(100, 150, 17), minute: { ...made(160, 140, 41), mode: "time" } };
{
  const m = RUNS.minute; let t = 0, k = 0;
  while (k < m.keylog.length && t + m.keylog[k][1] <= 60000) t += m.keylog[k++][1];
  m.keylog = m.keylog.slice(0, k); m.ms = 60000;
}
const truth = Object.fromEntries(Object.entries(RUNS).map(([k, r]) => [k, analyseRun(r.keylog, r.target, { ms: r.ms, deadline: r.mode === "time" ? r.ms : 0, prefs: r.prefs, mode: r.mode, smooth: 3 })]));

/* ---- the parts that need no page ---- */
console.log("\nThe drawing's own parts, and what is kept");
{
  const path = CH.smoothPath([[0, 10], [10, 50], [20, 20], [30, 20], [40, 0]]);
  const ys = [...path.matchAll(/[\d.-]+ ([\d.-]+)/g)].map((m) => Number(m[1]));
  chk(Math.max(...ys) === 50 && Math.min(...ys) === 0, "A. the smooth line never passes above or below its points", path);
  const hour = Array.from({ length: 3600 }, (_, i) => [i / 10, i === 1801 ? 300 : 50 + (i % 7)]), thin = CH.thinned(hour, 360);
  chk(thin.length <= 722 && thin.some((p) => p[1] === 300) && same(thin[0], hour[0]) && same(thin.at(-1), hour.at(-1)) && CH.thinned(hour.slice(0, 300), 360).length === 300, "K. an hour is drawn with two points for each pixel at most, its one peak among them", thin.length);
  const src = readFileSync("src/assets/js/viz/chart.js", "utf8"), det = readFileSync("src/assets/js/stats/run-detail.js", "utf8");
  chk([...src.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1]).join() === "../util/data-table.js" && !/loadD3|vendor\/d3/.test(det + src), "I. the chart imports its table and nothing else, and neither module asks for a library");

  const off = (p) => CC.runChoices(p).off.join();
  const old = { resultsCard: "custom", cardChart: { speed: true, raw: false, errors: true, smooth: "strong", height: "tall" } };
  chk(off(old) === "raw" && off({ ...old, resultsCard: "standard" }) === "" && off({}) === "", "E. a line a Custom card had off is off at first, and a preset had them all on");
  const p1 = structuredClone(old);
  CC.putRunChoices(p1, { off: ["raw", "errors"] });
  chk(same(p1.charts, { run: { off: ["raw", "errors"] } }) && same(p1.cardChart, old.cardChart), "E. a choice on the chart is kept apart, and cardChart is as it was", JSON.stringify(p1));
  CC.putRunChoices(p1, { off: [] });
  chk(off(p1) === "" && same(p1.cardChart, old.cardChart), "E. a line turned back on stays on, whatever the older layout says", JSON.stringify(p1));
  const p2 = {};
  CC.putRunChoices(p2, { off: ["raw"], table: true, sort: { by: "speed", dir: "desc" } });
  const full = structuredClone(p2);
  CC.putRunChoices(p2, { off: [], table: false, sort: { by: "time", dir: "asc" } });
  chk(same(full, { charts: { run: { off: ["raw"], table: true, sort: { by: "speed", dir: "desc" } } } }) && same(p2, {}), "E. a choice at its default is left out, and so is an empty list of charts", JSON.stringify([full, p2]));
  const odd = CC.runChoices({ charts: { run: { off: ["raw", "wind", 7], table: "yes", sort: { by: "wind", dir: "up" } } } });
  chk(same(odd, { off: ["raw"], table: false, sort: { by: "time", dir: "asc" } }) && same(CC.runChoices({ charts: 4 }).off, []), "E. what it cannot read is dropped", JSON.stringify(odd));
  chk(L.cardLayout({ ...old, charts: { run: { off: ["speed"] } } }).chart.raw === true && L.cardLayout({ ...old, charts: { run: { off: ["speed"] } } }).chart.speed === false && L.cardLayout(old).chart.height === "tall", "E. once the chart keeps its own lines the layout's are not read, and its height still is");
  const { mergeDeep } = await import("../src/assets/js/sync/merge.js");
  const ts = {}, both = mergeDeep("charts", { run: { off: ["raw"] } }, { run: { table: true } }, { charts: "2026-12-23T01:00:00.000Z", "charts.run": "2026-12-23T01:00:00.000Z", "charts.run.off": "2026-12-23T01:00:00.000Z" }, { charts: "2026-12-23T02:00:00.000Z", "charts.run": "2026-12-23T02:00:00.000Z", "charts.run.table": "2026-12-23T02:00:00.000Z" }, ts);
  chk(same(both, { run: { off: ["raw"], table: true } }), "E. a line turned off on one device and the table opened on another both stay", JSON.stringify(both));
}

if (!B) { console.log("  (no BASE_URL: the parts that need a page are skipped)"); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const open = async (w, { theme = "light", phone = w < 700, at = "/practice/" } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, hasTouch: phone, isMobile: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage();
  p.errs = []; p.asked = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  p.on("request", (r) => p.asked.push(new URL(r.url()).pathname));
  if (at) await p.goto(B + at, { waitUntil: "load" });
  return p;
};
/* A run drawn in the place of the text, as the card draws it. */
const draw = (p, run, extra = {}) => p.evaluate(async ([r, x]) => {
  const { mountRunDetail } = await import("/assets/js/stats/run-detail.js");
  let host = document.getElementById("chart-gate");
  if (host) host.remove();
  host = document.createElement("div");
  host.id = "chart-gate"; host.className = "results results--run"; host.style.margin = "0 auto";
  host.innerHTML = `<div class="results__chart" id="gate-slot"></div>`;
  document.querySelector("main").prepend(host);
  window.gateTold = [];
  mountRunDetail(null, { ...r, ...x, onChoice: (c) => window.gateTold.push(c), slots: { chart: host.firstElementChild } });
  for (let k = 0; k < 200 && !host.querySelector("svg, table"); k++) await new Promise((d) => setTimeout(d, 25));
  scrollTo(0, 0);
}, [run, extra]);
/* What is drawn, turned back into seconds and speeds by the scale's labels. */
const read = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(`#chart-gate ${s}`), all = (s) => [...document.querySelectorAll(`#chart-gate ${s}`)];
  const num = (e, a) => Number(e.getAttribute(a));
  const ends = (d) => [...d.matchAll(/(?:M|L)([\d.-]+) ([\d.-]+)|C[\d.-]+ [\d.-]+ [\d.-]+ [\d.-]+ ([\d.-]+) ([\d.-]+)/g)].map((m) => [Number(m[1] ?? m[3]), Number(m[2] ?? m[4])]);
  const ticks = all(".chart__tick").map((e) => ({ t: e.textContent, x: num(e, "x"), y: num(e, "y"), side: e.getAttribute("text-anchor") === "end" }));
  const plot = q(".run-detail__chart");
  return {
    speed: q(".run-chart__wpm") ? ends(q(".run-chart__wpm").getAttribute("d")) : null,
    raw: q(".run-chart__raw") ? ends(q(".run-chart__raw").getAttribute("d")) : null,
    errs: all(".run-chart__err").map((e) => /translate\(([\d.-]+) ([\d.-]+)\)/.exec(e.getAttribute("transform")).slice(1).map(Number)),
    side: ticks.filter((t) => t.side), foot: ticks.filter((t) => !t.side), axis: (() => { const a = all(".chart__axis").pop(); return a ? [num(a, "x1"), num(a, "x2"), num(a, "y1")] : null; })(),
    sum: q("[id$='-sum']").textContent, out: q(".run-detail__readout").textContent, said: plot.getAttribute("aria-valuetext"), now: Number(plot.getAttribute("aria-valuenow")), min: plot.getAttribute("aria-valuemin"), max: plot.getAttribute("aria-valuemax"),
    keys: all(".run-detail__key").filter((e) => e.checkVisibility()).map((e) => e.textContent),
  };
});
const figures = (run, unit) => ({ speed: run.series.wpm.map((v) => toUnit(v, unit)), raw: run.series.raw.map((v) => toUnit(v, unit)), errs: run.series.errors });
const said = (run, i, unit) => { const f = figures(run, unit), e = f.errs[i]; return `${i + 1}s: ${unitValueText(f.speed[i], unit)} ${unit}, ${unitValueText(f.raw[i], unit)} raw${e ? `, ${e} wrong ${e === 1 ? "key" : "keys"}` : ""}`; };

const tasks = [];
/* ---- A, B, C ---- */
/* ---- where the system draws its own colors, and at twice the text size ---- */
tasks.push(async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce", forcedColors: "active" }), p = await ctx.newPage();
  await p.goto(B + "/practice/", { waitUntil: "load" });
  await draw(p, RUNS.hundred);
  await p.click("#chart-gate .run-chart__show"); await p.click('#chart-gate [data-line="raw"]');
  const f = await p.evaluate(() => {
    const q = (s) => document.querySelector(`#chart-gate ${s}`), css = (s, a, e) => getComputedStyle(q(s), e)[a], ground = css(".run-detail__chart", "backgroundColor");
    const knob = (id) => [getComputedStyle(q(`[data-line="${id}"] .switch__track`)).backgroundColor, getComputedStyle(q(`[data-line="${id}"] .switch__track`), "::after").backgroundColor];
    return { ground, lines: [css(".run-chart__wpm", "stroke"), css(".chart__tick", "fill"), css(".run-chart__err line", "stroke"), css(".run-detail__key--err", "backgroundColor", "::before")], on: knob("speed"), off: knob("raw") };
  });
  chk(f.lines.every((c) => c !== f.ground) && f.on[0] !== f.on[1] && f.off[0] !== f.off[1] && f.on[0] !== f.off[0], "H. in forced colors each line, mark, and label is seen, and a switch that is on is told from one that is off", JSON.stringify(f));
  await p.keyboard.press("Escape");
  await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await p.waitForTimeout(200);
  const big = await p.evaluate(() => { const h = document.getElementById("chart-gate").getBoundingClientRect(); return [...document.querySelectorAll("#chart-gate button")].filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(r.left - h.left), Math.round(h.right - r.right)]; }); });
  chk(big.length >= 2 && big.every(([, l, r]) => l >= 0 && r >= 0), "G. at twice the text size, on a phone, the controls stay inside the chart's width", JSON.stringify(big));
  await ctx.close();
});
tasks.push(async () => {
  const p = await open(1440);
  for (const [name, run] of Object.entries(RUNS)) {
    await draw(p, run);
    const d = await read(p), f = figures(truth[name], "wpm"), n = truth[name].series.seconds;
    const [x0, x1, base] = d.axis, top = d.side.at(-1), perY = (base - (top.y - 4)) / Number(top.t.replace(/,/g, ""));
    const back = (list) => list.map(([x, y]) => [((x - x0) / (x1 - x0)) * n, (base - y) / perY]);
    const near = (got, want) => got.length === want.length && got.every((g, i) => Math.abs(g[0] - want[i][0]) < 0.02 * Math.max(1, n / 60) + 0.01 && Math.abs(g[1] - want[i][1]) < 0.12 / perY + 0.05);
    const from = f.speed.findIndex((v) => v > 0);
    chk(near(back(d.speed), f.speed.map((v, i) => [i + 1, v]).slice(from)) && near(back(d.raw), f.raw.map((v, i) => [i + 1, v])), `A. ${name}: every point of the speed and of the raw speed is analyseRun's, the speed from its first whole word`, JSON.stringify([back(d.speed).slice(0, 4), f.speed.slice(from, from + 4)]));
    chk(near(back(d.errs), RD.crossesOf(f.errs).map((i) => [i + 1, f.raw[i]])), `A. ${name}: a cross at each second crossesOf names, on the raw line`, JSON.stringify(back(d.errs)));
    const labels = RD.tickSeconds(n, x1 - x0);
    chk(same(d.foot.map((t) => Math.round(((t.x - x0) / (x1 - x0)) * n)), labels) && d.foot.length <= RD.MOST_TICKS, `A. ${name}: the labels along the foot are tickSeconds'`, JSON.stringify([d.foot, labels]));
  }
  for (const unit of ["wpm", "wph"]) {
    await draw(p, RUNS.hundred, { unit });
    const run = truth.hundred, n = run.series.seconds, mid = Math.floor(n / 2);
    const sum = (await read(p)).sum;
    chk(new RegExp(`^Speed over ${n} seconds: finished at [\\d.,]+ ${unit}, fastest second [\\d.,]+ raw, ${run.series.errors.reduce((a, b) => a + b, 0)} wrong keys\\.$`).test(sum), `B. ${unit}: the summary, in its words`, sum);
    await p.focus("#chart-gate .run-detail__chart");
    const got = [];
    for (const [key, times] of [["Home", 1], ["ArrowRight", mid], ["End", 1]]) { for (let k = 0; k < times; k++) await p.keyboard.press(key); const r = await read(p); got.push([r.out, r.said, r.now]); }
    const want = [0, mid, n - 1].map((i) => [said(run, i, unit), said(run, i, unit), i + 1]);
    chk(same(got, want), `B. ${unit}: the first, a middle, and the last second read as they always have, and are spoken the same`, JSON.stringify([got, want]));
  }
  await draw(p, RUNS.minute);
  await p.focus("#chart-gate .run-detail__chart");
  const at = async (key) => { if (key) await p.keyboard.press(key); return (await read(p)).out ? (await read(p)).now : 0; };
  const steps = [];
  for (const k of [null, "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "PageDown", "PageDown", "PageUp", "Home", "ArrowLeft", "End", "ArrowRight", "Home", "Escape"]) steps.push(await at(k));
  chk(steps.join() === "60,59,58,59,60,50,40,50,1,1,60,60,1,0", "C. the arrows go a second at a time, Page Up and Page Down ten, Home and End to the ends, and Escape clears", steps.join());
  const heard = await p.evaluate(() => new Promise((done) => {
    const c = document.querySelector("#chart-gate .run-detail__chart"), out = [];
    const on = (e) => { out.push(`${e.key}${e.defaultPrevented ? "!" : ""}`); };
    document.getElementById("chart-gate").addEventListener("keydown", on);
    for (const key of ["Escape", "Home", "Escape", "a"]) c.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    done(out.join());
  }));
  chk(heard === "Escape,a", "C. Escape is the page's while there is nothing to clear, and a key the chart uses goes no further", heard);
  const box = await p.locator("#chart-gate .run-detail__chart").boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + 60);
  await p.evaluate(() => document.activeElement.blur());
  await p.mouse.move(box.x + box.width / 2 + 2, box.y + 60);
  const over = await read(p);
  await p.mouse.move(box.x + box.width / 2, box.y - 60);
  chk(Math.abs(over.now - 30) <= 2 && over.out.startsWith(`${over.now}s: `) && (await read(p)).out === "", "C. a mouse reads as it moves, and leaves nothing behind", over.out);
  chk(!p.errs.length, "no page errors", p.errs.join("; "));
  await p.context().close();
});
/* ---- D and F, the list and the table ---- */
tasks.push(async () => {
  const p = await open(1440);
  await draw(p, RUNS.hundred);
  const G = "#chart-gate", item = (id) => `${G} [data-line="${id}"]`;
  const list = () => p.evaluate(() => { const g = document.getElementById("chart-gate"), l = g.querySelector(".run-chart__list"); return { open: l.checkVisibility(), expanded: g.querySelector(".run-chart__show").getAttribute("aria-expanded"), names: [...l.children].map((b) => `${b.getAttribute("role")} ${b.textContent.trim()} ${b.getAttribute("aria-checked")}${b.hasAttribute("aria-disabled") ? " kept" : ""}`), focus: document.activeElement.dataset.line || document.activeElement.textContent.trim(), tips: g.querySelectorAll("[data-tip]").length }; });
  await p.focus(`${G} .run-chart__show`);
  await p.keyboard.press("Enter");
  const first = await list();
  chk(first.open && first.expanded === "true" && first.focus === "speed" && same(first.names, ["switch Speed true", "switch Raw speed true", "switch Mistakes true"]) && !first.tips, "D. Enter on Show opens three switches, each named, with the first in hand, and none needs a tip", JSON.stringify(first));
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Space");
  const noRaw = await read(p), l2 = await list();
  chk(!noRaw.raw && !!noRaw.speed && noRaw.errs.length > 0 && same(noRaw.keys, ["wpm", "mistakes"]) && l2.open && l2.focus === "raw" && l2.names[1] === "switch Raw speed false", "D. Space turns the raw line off, with its key, and the list stays with the switch in hand", JSON.stringify([noRaw.keys, l2]));
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
  const last = await list(), lone = await read(p);
  chk(last.focus === "speed" && last.names[0] === "switch Speed true kept" && !!lone.speed && !lone.errs.length, "D. the last line stays: its switch says so, and a press does nothing", JSON.stringify(last));
  const told = await p.evaluate(() => window.gateTold);
  chk(told.length === 2 && same(told.at(-1).off, ["raw", "errors"]), "D. each change is told once, to be kept", JSON.stringify(told));
  await p.keyboard.press("Escape");
  const shut = await list();
  await p.focus(`${G} .run-detail__chart`); await p.keyboard.press("End");
  const only = (await read(p)).out;
  chk(!shut.open && shut.focus === "Show" && shut.expanded === "false" && /^\d+s: [\d.]+ wpm$/.test(only), "D. Escape closes the list, back on Show, and a reading gives the shown lines alone", JSON.stringify([shut, only]));
  await p.click(`${G} .run-chart__show`); await p.mouse.click(4, 500);
  chk(!(await list()).open, "D. a press outside closes it");

  /* The table: all three lines again. */
  await draw(p, RUNS.hundred);
  await p.click(`${G} [data-chart-table]`);
  const tab = () => p.evaluate(() => { const g = document.getElementById("chart-gate"), t = g.querySelector("table"); if (!t) return null; return { cap: t.caption.textContent, heads: [...t.tHead.rows[0].cells].map((c) => c.textContent.trim()), sort: [...t.tHead.rows[0].cells].map((c) => c.getAttribute("aria-sort") || "").join(), rows: [...t.tBodies[0].rows].map((r) => [...r.cells].map((c) => c.textContent)), scopes: [...t.querySelectorAll("tbody th")].every((c) => c.scope === "row"), all: (g.querySelector("[data-all]") || {}).textContent || "", plot: g.querySelector(".run-detail__chart").checkVisibility(), pressed: g.querySelector("[data-chart-table]").getAttribute("aria-pressed"), focus: document.activeElement.textContent.trim() }; });
  const f = figures(truth.hundred, "wpm"), n = truth.hundred.series.seconds;
  const clock = (v) => (v < 60 ? `${v}s` : `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`);
  const rows = f.speed.map((v, i) => [clock(i + 1), unitValueText(v, "wpm"), unitValueText(f.raw[i], "wpm"), String(f.errs[i])]);
  const t1 = await tab();
  chk(t1.cap === "This run, second by second, in wpm" && same(t1.heads, ["Time", "Speed", "Raw speed", "Mistakes"]) && t1.sort === "ascending,,," && t1.scopes && t1.pressed === "true" && !t1.plot, "F. Table puts a table in the chart's place, with a caption, four columns, and the sorted one marked", JSON.stringify({ ...t1, rows: 0 }));
  chk(same(t1.rows, rows.slice(0, 12)) && t1.all === `All ${n} rows`, "F. it opens on the first twelve seconds, with a button that counts them all", JSON.stringify([t1.rows[0], rows[0], t1.all]));
  await p.click(`${G} [data-all]`);
  const t2 = await tab();
  chk(same(t2.rows, rows) && !t2.all && t2.focus === rows[12][0], "F. a row for each second, each cell the chart's own figure, and the focus on the first new row", JSON.stringify([t2.rows.length, n, t2.focus]));
  await p.focus(`${G} [data-sort="raw"]`); await p.keyboard.press("Enter");
  const t3 = await tab(), byRaw = f.raw.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(([, i]) => rows[i]);
  await p.keyboard.press("Enter");
  const t4 = await tab();
  chk(t3.sort === ",,descending," && same(t3.rows, byRaw) && t3.focus === "Raw speed" && t4.sort === ",,ascending," && t4.rows[0][2] === byRaw.at(-1)[2] && t4.focus === "Raw speed", "F. a header sorts from the largest and then from the smallest, and keeps the focus", JSON.stringify([t3.sort, t4.sort, t3.focus]));
  await p.click(`${G} .run-chart__show`); await p.click(item("raw"));
  const t5 = await tab();
  chk(same(t5.heads, ["Time", "Speed", "Mistakes"]) && t5.rows[0].length === 3, "F. a line turned off has no column", JSON.stringify(t5.heads));
  await p.keyboard.press("Escape"); await p.click(`${G} [data-chart-table]`);
  const chartBack = await read(p);
  chk(!!chartBack.speed && !chartBack.raw && !(await tab()), "F. and Table, pressed again, brings the chart back", JSON.stringify(chartBack.keys));
  chk(!p.errs.length, "no page errors", p.errs.join("; "));
  await p.context().close();
});
/* ---- G and H, at three widths ---- */
for (const [w, theme] of [[320, "light"], [390, "dark"], [390, "nord"], [1440, "light"], [1440, "dark"]]) tasks.push(async () => {
  const p = await open(w, { theme }), T = `${w} px, ${theme}`;
  for (const [name, x] of [["hundred", { unit: "wph" }], ["minute", {}], ["hour", {}]]) {
    const run = name === "hour" ? { ...RUNS.hundred, keylog: RUNS.hundred.keylog.map((e) => [e[0], e[1] * 42]), ms: RUNS.hundred.ms * 42 } : RUNS[name];
    await draw(p, run, x);
    await p.focus("#chart-gate .run-detail__chart"); await p.keyboard.press("End");
    if (name === "minute") await p.click("#chart-gate .run-chart__show");
    const g = await p.evaluate(() => {
      const gate = document.getElementById("chart-gate"), svg = gate.querySelector(".run-detail__chart svg"), edge = svg.getBoundingClientRect(), bad = [], seen = (e) => e.checkVisibility();
      const ticks = [...svg.querySelectorAll("text")].map((e) => [e.textContent, e.getBoundingClientRect()]);
      ticks.forEach(([t, a], i) => {
        if (a.left < edge.left - 0.5 || a.right > edge.right + 0.5 || a.top < edge.top - 0.5 || a.bottom > edge.bottom + 0.5) bad.push(`${t} leaves the chart`);
        for (const [u, b] of ticks.slice(i + 1)) if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(`${t} on ${u}`);
      });
      for (const e of gate.querySelectorAll("*")) { if (![...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) || !seen(e) || e.closest(".visually-hidden")) continue; const px = parseFloat(getComputedStyle(e).fontSize); if (px < 12) bad.push(`${e.textContent} ${px}px`); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) bad.push(`${e.textContent} cut`); }
      const bar = [...gate.querySelectorAll(".run-chart__bar .run-chart__btn")].map((b) => b.getBoundingClientRect());
      const list = gate.querySelector(".run-chart__list"), lr = seen(list) ? list.getBoundingClientRect() : null;
      const lum = (c) => { const v = c.map((q) => { const s = q / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
      let ground = null; for (let e = svg; e && !ground; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] === 255) ground = c; }
      const mark = (sel) => { const e = svg.querySelector(sel); if (!e) return null; const s = getComputedStyle(e), a = lum(rgb(s.stroke)), b = lum(ground); return { ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), dash: s.strokeDasharray, shape: e.tagName }; };
      return { bad, tall: bar.every((b) => b.height >= 44 && b.width >= 44), line: new Set(bar.map((b) => Math.round(b.top))).size === 1, list: lr ? lr.left >= 0 && lr.right <= innerWidth && [...list.children].every((b) => b.getBoundingClientRect().height >= 44) : null, side: document.documentElement.scrollWidth > innerWidth,
        marks: [mark(".run-chart__wpm"), mark(".run-chart__raw"), mark(".run-chart__err line")], points: (svg.querySelector(".run-chart__raw").getAttribute("d").match(/C/g) || []).length, W: edge.width };
    });
    chk(!g.bad.length && g.tall && g.line && !g.side && g.list !== false, `G. ${T}, ${name}: nothing cut, touching, or under 12 px, and the controls on one line at 44 px${g.list ? ", with the list inside the window" : ""}`, JSON.stringify({ ...g, marks: 0 }));
    if (name === "hundred") chk(g.marks.every((m) => m && m.ratio >= 3) && g.marks[0].dash === "none" && g.marks[1].dash !== "none" && g.marks[2].shape === "line", `H. ${T}: each line and the crosses at 3 to 1 or better, one solid, one dashed, one a cross`, JSON.stringify(g.marks));
    if (name === "hour") chk(g.points > 100 && g.points <= g.W * 2, `K. ${T}: an hour has no more points than the chart has room for`, `${g.points} in ${g.W}`);
    if (name === "minute") await p.keyboard.press("Escape");
    if (process.env.SHOT_DIR) await p.locator("#chart-gate").screenshot({ path: `${process.env.SHOT_DIR}/chart-${w}-${theme}-${name}.png` });
  }
  if (w === 390) {
    await draw(p, RUNS.minute, { choices: { off: [], table: true, sort: { by: "raw", dir: "desc" } } });
    const t = await p.evaluate(() => { const g = document.getElementById("chart-gate"), t = g.querySelector("table"); return { fits: !!t && t.getBoundingClientRect().right <= innerWidth && document.documentElement.scrollWidth <= innerWidth, sort: t && t.querySelector("[aria-sort]").textContent.trim(), head: Math.min(...[...g.querySelectorAll(".data-table__sort")].map((b) => b.getBoundingClientRect().height)) }; });
    chk(t.fits && t.sort === "Raw speed" && t.head >= 44, `G. ${T}: a table kept open opens as it was left, inside the screen, its headers 44 px`, JSON.stringify(t));
  }
  if (w === 1440 && theme === "light") {
    await p.emulateMedia({ media: "print" });
    const pr = await p.evaluate(() => ({ svg: document.querySelector("#chart-gate .run-detail__chart svg").checkVisibility(), bar: document.querySelector("#chart-gate .run-chart__bar").checkVisibility() }));
    chk(pr.svg && !pr.bar, "J. in print the chart is there and its buttons are not", JSON.stringify(pr));
  }
  chk(!p.errs.length, `${T}: no page errors`, p.errs.join("; "));
  await p.context().close();
});
/* ---- D and I, on a card after a test ---- */
tasks.push(async () => {
  const p = await open(390, { at: "/practice/?mode=words&words=10" });
  const type = async () => {
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent));
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
    for (const c of t) await p.keyboard.type(c, { delay: Math.ceil(6500 / t.length) });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  };
  const openChart = () => p.evaluate(async () => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-chart").open = true; for (let k = 0; k < 200 && !document.querySelector("#results-speed .run-chart__wpm, #results-speed table"); k++) await new Promise((r) => setTimeout(r, 25)); });
  await type();
  await p.waitForTimeout(400);
  const early = p.asked.filter((u) => /viz\/chart\.js|data-table\.js/.test(u));
  chk(!early.length, "I. a card with its sections closed has not asked for the chart", early.join());
  await openChart();
  await p.click("#results-speed .run-chart__show"); await p.click('#results-speed [data-line="raw"]');
  await p.keyboard.press("Escape");
  const kept = () => p.evaluate(async () => { const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion || ""}`), pr = m.getActive().preferences; return { charts: pr.charts, at: Object.keys(m.getActive().preferencesAt || {}).filter((k) => k.startsWith("charts")).sort(), file: m.settingsFile().preferences.charts, layout: document.getElementById("tt-results").dataset.layout, card: pr.resultsCard, old: pr.cardChart, raw: !!document.querySelector("#results-speed .run-chart__raw"), up: !document.getElementById("tt-results").hidden }; });
  const k1 = await kept();
  chk(same(k1.charts, { run: { off: ["raw"] } }) && same(k1.file, k1.charts) && k1.at.includes("charts.run.off") && k1.layout === "standard" && k1.card !== "custom" && !k1.old && !k1.raw && k1.up, "D. on the card a line turned off is kept, stamped, and in the settings file; the card stays Standard, and stays up", JSON.stringify(k1));
  await p.reload({ waitUntil: "load" });
  await type();
  await openChart();
  const k2 = await kept();
  chk(same(k2.charts, k1.charts) && !k2.raw && k2.layout === "standard", "D. and it is off on the next card, after a reload", JSON.stringify(k2));
  await p.evaluate(() => new Promise((r) => setTimeout(r, 300)));
  const libs = p.asked.filter((u) => /vendor\/d3/.test(u));
  chk(!libs.length && p.asked.some((u) => /viz\/chart\.js/.test(u)), "I. with the section open the chart is there, and no library was asked for", libs.join());
  const url = await readUntil(() => p.evaluate(() => { const b = document.getElementById("tt-share"); return b && (b.dataset.shareUrl || "").includes("#") ? b.dataset.shareUrl : null; }), (v) => !!v);
  p.asked.length = 0;
  if (url) { const u = new URL(url); await p.goto("about:blank"); await p.goto(B + u.pathname + u.search + u.hash, { waitUntil: "load" }); await p.waitForSelector("#tt-run-detail path.run-chart__wpm", { timeout: 15000, state: "attached" }).catch(() => {}); }
  const shared = await p.evaluate(() => ({ line: !!document.querySelector("#tt-run-detail .run-detail__chart .run-chart__wpm"), bar: document.querySelectorAll("#tt-run-detail .run-chart__btn").length }));
  chk(!!url && shared.line && shared.bar === 2 && !p.asked.some((u) => /vendor\/d3/.test(u)), "I. a shared run's page draws the same chart, with no library either", JSON.stringify([!!url, shared]));
  chk(!p.errs.length, "no page errors on the card", p.errs.join("; "));
  await p.context().close();
});
/* ---- L, when its code does not come ---- */
tasks.push(async () => {
  const p = await open(390, { at: null });
  let cut = true;
  await p.route("**/viz/chart.js*", (r) => (cut ? r.abort() : r.continue()));
  await p.goto(`${B}/practice/`, { waitUntil: "load" });
  await draw(p, { ...RUNS.ten }).catch(() => {});
  const gone = await p.evaluate(() => (document.querySelector("#chart-gate .run-chart__gone") || { textContent: "" }).textContent.trim());
  cut = false;
  if (gone) await p.click("#chart-gate .run-chart__gone button");
  const drawn = await p.waitForSelector("#chart-gate .run-detail__chart .run-chart__wpm", { timeout: 8000, state: "attached" }).then(() => true, () => false);
  chk(/^The chart could not be loaded\. Check your connection, then try again\./.test(gone) && drawn, "L. a chart whose code did not come says so, and Try again draws it", gone);
  await p.context().close();
});

console.log("\nIn the browser");
await Promise.all(tasks.map((t) => t().catch((e) => chk(false, "a part of this gate stopped", e.stack || e))));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
