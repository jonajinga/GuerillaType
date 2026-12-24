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
        leaves the chart, no text is under 12 px, the controls (three at most)
        stand on one line at 390 px and up, at 44 px, the list stays in the window, nothing goes sideways.
     H. In both themes and in one with a colored accent every line and the
        crosses stand at 3 to 1 on the chart's ground, and no two are drawn
        with the same stroke.
     I. No request for the chart before its section opens, and none for a
        charting library with it open, on the practice page or a shared run's.
     J. In print the chart is there, and its buttons are not.
     K. An hour of typing draws a point for each pixel and loses no peak.
     M. Look closer: the strip is there for more than 30 places alone; a drag
        with a mouse, a pinch, the strip's handles by pointer and by arrow
        keys, and plus, minus, and 0 each show the stretch asked for; the
        table shows it too; Whole run, 0, and a double click show all of it.
        In a stretch of 30 seconds or fewer each second with a mistake has a
        cross.
     N. Seconds or Words: along the words each point is the word's own speed,
        with a gap where it has none, read by the word's name; the choice is
        told, and kept; a chart whose lines are all off in this view draws
        them all.
     L. When the chart's code does not come, a line says so, and Try again
        draws it.
     O. Compare with: the runs there are, one at a time, each drawn from its
        own keystrokes, read, spoken, and in the table; the usual, a level
        line that can be turned off; the choice told, and kept; and a run
        whose keystrokes are gone left out.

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
  chk(same(odd, { off: ["raw"], view: "seconds", compare: "", table: false, sort: { by: "time", dir: "asc" } }) && same(CC.runChoices({ charts: 4 }).off, []), "E. what it cannot read is dropped", JSON.stringify(odd));
  chk(L.cardLayout({ ...old, charts: { run: { off: ["speed"] } } }).chart.raw === true && L.cardLayout({ ...old, charts: { run: { off: ["speed"] } } }).chart.speed === false && L.cardLayout(old).chart.height === "tall", "E. once the chart keeps its own lines the layout's are not read, and its height still is");
  const w1 = {};
  CC.putRunChoices(w1, { view: "words" });
  const w2 = structuredClone(w1);
  CC.putRunChoices(w2, { view: "seconds" });
  const c1 = {};
  CC.putRunChoices(c1, { compare: "last", off: ["usual"] });
  chk(same(c1, { charts: { run: { off: ["usual"], compare: "last" } } }) && CC.runChoices(c1).compare === "last" && CC.runChoices({ charts: { run: { compare: "worst" } } }).compare === "", "O. the run compared with is kept, and one it does not know is not", JSON.stringify(c1));
  chk(same(w1, { charts: { run: { view: "words" } } }) && CC.runChoices(w1).view === "words" && same(w2, {}), "N. Words is kept, and Seconds, the default, is left out", JSON.stringify([w1, w2]));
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
  window.gateTold = []; window.gateAsked = 0;
  const { beside, ...more } = x;
  if (beside) more.others = async () => { window.gateAsked++; return beside; };
  mountRunDetail(null, { ...r, ...more, onChoice: (c) => window.gateTold.push(c), slots: { chart: host.firstElementChild } });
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
/* ---- O, another run beside this one ---- */
tasks.push(async () => {
  const p = await open(1440), G = "#chart-gate", f = figures(truth.minute, "wpm"), n = truth.minute.series.seconds;
  const other = made(100, 120, 0), theirs = analyseRun(other.keylog, other.target, { ms: other.ms, deadline: 0, prefs: {}, mode: "words", smooth: 3 }).series.wpm;
  const beside = [{ id: "best", name: "Your best run", short: "best", run: other }, { id: "last", name: "Your last run", short: "last", run: RUNS.ten }];
  await draw(p, RUNS.minute, { usual: 71.5, beside });
  await p.waitForSelector(`${G} [data-other]`, { state: "attached", timeout: 10000 });
  await p.click(`${G} .run-chart__show`);
  const parts = () => p.evaluate(() => { const l = document.querySelector("#chart-gate .run-chart__list"), g = l.querySelector('[role="radiogroup"]'); return { lines: [...l.querySelectorAll('[role="switch"]')].map((b) => b.textContent.trim()), group: g ? g.getAttribute("aria-label") : "", others: g ? [...g.querySelectorAll('[role="radio"]')].map((b) => `${b.textContent.trim()} ${b.getAttribute("aria-checked")}`) : [], open: l.checkVisibility() }; });
  const at0 = await parts();
  chk(same(at0, { lines: ["Speed", "Raw speed", "Mistakes", "Your usual"], group: "Compare with", others: ["Nothing true", "Your best run false", "Your last run false"], open: true }), "O. Show has the usual as a fourth line, and under Compare with the runs there are, with nothing chosen", JSON.stringify(at0));
  const level = await p.evaluate(() => { const q = (s) => document.querySelector(`#chart-gate ${s}`), l = q(".run-chart__level"), a = [...document.querySelectorAll("#chart-gate .chart__axis")].pop(), b = l.getBBox(); return [b.y, Number(a.getAttribute("y1")), getComputedStyle(l).strokeDasharray, getComputedStyle(q(".run-chart__raw")).strokeDasharray]; });
  const before = await read(p), top = before.side.at(-1), perY = (before.axis[2] - (top.y - 4)) / Number(top.t);
  chk(Math.abs((level[1] - level[0]) / perY - 71.5) < 0.3 && level[2] !== level[3], "O. the usual is a level line at its speed, with a stroke of its own", JSON.stringify([level, (level[1] - level[0]) / perY]));
  await p.focus(`${G} [data-other=""]`); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
  await p.waitForSelector(`${G} .run-chart__other`, { state: "attached", timeout: 10000 });
  const on = await parts(), both = await read(p);
  const drawn = await p.evaluate(() => [...document.querySelector("#chart-gate .run-chart__other").getAttribute("d").matchAll(/(?:M|L)([\d.-]+) ([\d.-]+)|C[\d.-]+ [\d.-]+ [\d.-]+ [\d.-]+ ([\d.-]+) ([\d.-]+)/g)].map((m) => [Number(m[1] ?? m[3]), Number(m[2] ?? m[4])]));
  const t2 = both.side.at(-1), per = (both.axis[2] - (t2.y - 4)) / Number(t2.t), back = drawn.map(([x, y]) => [((x - both.axis[0]) / (both.axis[1] - both.axis[0])) * n, (both.axis[2] - y) / per]);
  const from = theirs.findIndex((v) => v > 0), want = theirs.slice(0, n).map((v, i) => [i + 1, v]).slice(from);
  chk(on.open && on.others[1] === "Your best run true" && on.others[0] === "Nothing false" && back.length === want.length && back.every((q, i) => Math.abs(q[0] - want[i][0]) < 0.05 && Math.abs(q[1] - want[i][1]) < 0.12 / per + 0.05), "O. the best run chosen is drawn from its own keystrokes, second for second, and ends where it ended", JSON.stringify([back.length, want.length, back.slice(0, 3), want.slice(0, 3)]));
  await p.keyboard.press("Escape");
  await p.focus(`${G} .run-detail__chart`); await p.keyboard.press("Home");
  for (let k = 1; k < 10; k++) await p.keyboard.press("ArrowRight");
  const ten = await read(p), sayBest = `${unitValueText(theirs[9], "wpm")} best`;
  await p.click(`${G} [data-chart-table]`);
  const tbl = await p.evaluate(() => { const t = document.querySelector("#chart-gate table"), r = t.tBodies[0].rows[9]; return [[...t.tHead.rows[0].cells].map((c) => c.textContent).join(), [...r.cells].map((c) => c.textContent)]; });
  chk(ten.out.includes(sayBest) && ten.said === ten.out && /best/i.test(tbl[0]) && tbl[1].includes(unitValueText(theirs[9], "wpm")), "O. its speed is in the reading, in what is spoken, and in a column of the table", JSON.stringify([ten.out, tbl]));
  await p.click(`${G} [data-chart-table]`);
  const told = await p.evaluate(() => [window.gateTold.map((c) => c.compare), window.gateAsked]);
  await p.click(`${G} .run-chart__show`); await p.click(`${G} [data-other=""]`);
  const none = await p.evaluate(() => [!!document.querySelector("#chart-gate .run-chart__other"), window.gateTold.at(-1).compare]);
  chk(told[0].includes("best") && told[1] === 1 && same(none, [false, ""]), "O. the choice is told, to be kept; the runs are asked for once; and Nothing takes the line away", JSON.stringify([told, none]));
  await draw(p, RUNS.minute, { usual: 71.5, beside: beside.slice(1), choices: { off: ["usual"], compare: "best", view: "seconds", table: false } });
  await p.waitForSelector(`${G} [data-other]`, { state: "attached", timeout: 10000 });
  await p.click(`${G} .run-chart__show`);
  const gone = await parts(), clean = await p.evaluate(() => [!!document.querySelector("#chart-gate .run-chart__other"), !!document.querySelector("#chart-gate .run-chart__level")]);
  await draw(p, RUNS.minute, { beside: [] });
  await p.waitForTimeout(200);
  const alone = await parts();
  chk(same(gone.others, ["Nothing true", "Your last run false"]) && same(clean, [false, false]) && alone.group === "" && alone.lines.length === 3 && f.speed.length === n, "O. a run that is not there is left out with no word about it, a usual turned off stays off, and with nothing to offer the list has no such part", JSON.stringify([gone, clean, alone]));
  chk(!p.errs.length, "no page errors", p.errs.join("; "));
  await p.context().close();
});
/* ---- M and N, look closer, and along the words ---- */
const windowNow = (p) => p.evaluate(() => { const q = (s) => document.querySelector(`#chart-gate ${s}`), c = q(".run-detail__chart"), e = [...document.querySelectorAll("#chart-gate .run-chart__edge")]; return { from: Number(c.getAttribute("aria-valuemin")), to: Number(c.getAttribute("aria-valuemax")), strip: q(".run-chart__closer").checkVisibility(), whole: q("[data-whole]").checkVisibility(), edges: e.map((x) => x.getAttribute("aria-valuetext")), role: e.every((x) => x.getAttribute("role") === "slider" && x.tabIndex === 0), said: q("[data-stretch]").textContent, shown: document.activeElement.getAttribute("aria-label") || document.activeElement.textContent }; });
tasks.push(async () => {
  const p = await open(1440), G = "#chart-gate", n = 60;
  await draw(p, RUNS.ten);
  const short = await windowNow(p);
  await draw(p, RUNS.minute);
  const start = await windowNow(p);
  chk(!short.strip && start.strip && !start.whole && start.from === 1 && start.to === n && same(start.edges, ["1s", "60s"]) && start.role, "M. a run of ten words has no strip; one of a minute has, its two handles sliders that speak their place", JSON.stringify([short, start]));
  await p.focus(`${G} .run-detail__chart`); await p.keyboard.press("Home");
  for (let k = 0; k < 29; k++) await p.keyboard.press("ArrowRight");
  await p.keyboard.press("+");
  const in1 = await windowNow(p);
  await p.keyboard.press("+");
  const in2 = await windowNow(p), closeUp = await read(p);
  await p.keyboard.press("-"); const out1 = await windowNow(p);
  await p.keyboard.press("0"); const all = await windowNow(p);
  chk(in1.to - in1.from === 30 && in1.from < 30 && in1.to > 30 && in2.to - in2.from < 17 && in2.to - in2.from > 13 && out1.to - out1.from > in2.to - in2.from && all.from === 1 && all.to === n && /^Showing \d+s to \d+s\.$/.test(in1.said) && all.said === "Showing all of it." && closeUp.now === 30, "M. plus looks closer around the second being read, minus wider, and 0 shows the whole, each said", JSON.stringify([in1, in2, out1, all]));
  const f = figures(truth.minute, "wpm"), [x0, x1, base] = closeUp.axis, top = closeUp.side.at(-1), perY = (base - (top.y - 4)) / (Number(top.t) - Number(closeUp.side[0].t)), foot = Number(closeUp.side[0].t);
  const backTo = closeUp.raw.map(([x, y]) => [in2.from + ((x - x0) / (x1 - x0)) * (in2.to - in2.from), foot + (base - y) / perY]);
  chk(backTo.length === in2.to - in2.from + 1 && backTo.every(([s, v], i) => Math.abs(s - (in2.from + i)) < 0.03 && Math.abs(v - f.raw[in2.from + i - 1]) < 0.12 / perY + 0.05) && closeUp.errs.length === f.errs.slice(in2.from - 1, in2.to).filter(Boolean).length, "M. the stretch is drawn from the same figures, with a cross for each second that had a mistake", JSON.stringify(backTo.slice(0, 3)));
  const box = await p.locator(`${G} .run-detail__chart svg`).boundingBox(), d = await read(p), at = (s) => box.x + d.axis[0] + (s / n) * (d.axis[1] - d.axis[0]);
  await p.mouse.move(at(20), box.y + 80); await p.mouse.down(); await p.mouse.move(at(30), box.y + 90, { steps: 4 }); await p.mouse.move(at(40), box.y + 90, { steps: 4 });
  const during = await p.evaluate(() => document.querySelector("#chart-gate .run-chart__pick").checkVisibility());
  await p.mouse.up();
  const dragged = await windowNow(p);
  await p.click(`${G} [data-chart-table]`);
  const rows = await p.evaluate(() => { const r = [...document.querySelectorAll("#chart-gate tbody tr")]; return [r[0].cells[0].textContent, (document.querySelector("#chart-gate [data-all]") || {}).textContent]; });
  await p.click(`${G} [data-chart-table]`);
  chk(during && dragged.from === 20 && dragged.to === 40 && dragged.whole && rows[0] === "20s" && rows[1] === "All 21 rows", "M. a mouse dragged across a stretch shows it, and the table holds the same seconds", JSON.stringify([during, dragged, rows]));
  await p.click(`${G} [data-whole]`);
  const back = await windowNow(p);
  chk(back.from === 1 && back.to === n && !back.whole && /Speed/.test(back.shown), "M. Whole run shows all of it, and the focus is on the chart", JSON.stringify(back));
  await p.focus(`${G} .run-chart__edge`);
  for (const k of ["ArrowRight", "ArrowRight", "PageUp"]) await p.keyboard.press(k);
  const e1 = await windowNow(p);
  await p.keyboard.press("Tab"); await p.keyboard.press("PageDown"); await p.keyboard.press("ArrowLeft");
  const e2 = await windowNow(p);
  for (let k = 0; k < 8; k++) await p.keyboard.press("PageDown");
  const least = await windowNow(p);
  chk(e1.from === 13 && e1.to === n && e2.from === 13 && e2.to === 49 && same(e2.edges, ["13s", "49s"]) && least.from === 13 && least.to === 17, "M. each handle takes the arrow keys, and they never cross: five seconds at least", JSON.stringify([e1, e2, least]));
  const sb = await p.locator(`${G} .run-chart__strip`).boundingBox(), on = (s) => sb.x + 22 + ((s - 1) / (n - 1)) * (sb.width - 44);
  await p.mouse.move(on(17) + 2, sb.y + 20); await p.mouse.down(); await p.mouse.move(on(45), sb.y + 20, { steps: 6 }); await p.mouse.up();
  const pulled = await windowNow(p);
  await p.mouse.dblclick(at(30), box.y + 60);
  const dbl = await windowNow(p);
  chk(pulled.from === 13 && Math.abs(pulled.to - 45) <= 1 && dbl.from === 1 && dbl.to === n, "M. a handle is pulled by the pointer, and a double click shows the whole", JSON.stringify([pulled, dbl]));

  /* N. */
  await draw(p, RUNS.hundred);
  await p.click(`${G} [data-view="words"]`);
  const run = truth.hundred, w = await read(p), m = run.words.length;
  const [a0, a1, abase] = w.axis, t2 = w.side.at(-1), per = (abase - (t2.y - 4)) / Number(t2.t);
  const line = w.speed.map(([x, y]) => [1 + ((x - a0) / (a1 - a0)) * (m - 1), (abase - y) / per]), want = run.words.flatMap((q, i) => (q.burst ? [[i + 1, q.burst]] : []));
  chk(line.length === want.length && line.every((q, i) => Math.abs(q[0] - want[i][0]) < 0.03 * Math.max(1, m / 60) && Math.abs(q[1] - want[i][1]) < 0.12 / per + 0.05) && !w.raw && w.errs.length === RD.crossesOf(run.words.map((q) => q.errors || 0)).length && w.max === String(m), "N. along the words each point is that word's own speed, and the crosses are its mistakes", JSON.stringify([line.slice(0, 3), want.slice(0, 3)]));
  await p.focus(`${G} .run-detail__chart`); await p.keyboard.press("Home");
  const first = await read(p), q0 = run.words[0];
  const saidWord = `Word 1, ${q0.word}: ${unitValueText(q0.burst, "wpm")} wpm${q0.errors ? `, ${q0.errors} wrong ${q0.errors === 1 ? "key" : "keys"}` : ""}`;
  await p.click(`${G} [data-chart-table]`);
  const tbl = await p.evaluate(() => { const t = document.querySelector("#chart-gate table"); return [t.caption.textContent, [...t.tHead.rows[0].cells].map((c) => c.textContent).join(), t.querySelector("tbody th").textContent]; });
  const told = await p.evaluate(() => window.gateTold.at(-1));
  chk(first.out === saidWord && first.said === saidWord && same(tbl, ["This run, word by word, in wpm", "Word,Speed,Mistakes", `1 ${q0.word}`]) && told.view === "words", "N. a word is read by its name, the table has a row for each, and the choice is told", JSON.stringify([first.out, saidWord, tbl, told]));
  await draw(p, RUNS.hundred, { choices: { off: ["speed", "errors"], view: "words", table: false } });
  const never = await read(p);
  chk(!!never.speed && never.errs.length > 0 && same(never.keys, ["wpm", "mistakes"]), "N. a chart kept on Words opens there, and is never empty when both its lines are off by the second", JSON.stringify(never.keys));
  chk(!p.errs.length, "no page errors", p.errs.join("; "));
  await p.context().close();
});
tasks.push(async () => {
  const p = await open(390);
  await draw(p, RUNS.minute);
  const pinch = await p.evaluate(() => {
    const c = document.querySelector("#chart-gate .run-detail__chart"), r = c.querySelector("svg").getBoundingClientRect(), y = r.top + 60;
    const fire = (type, id, x) => c.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", clientX: x, clientY: y, bubbles: true, cancelable: true }));
    const mid = r.left + r.width / 2;
    fire("pointerdown", 11, mid - 40); fire("pointerdown", 12, mid + 40);
    for (let k = 1; k <= 8; k++) { fire("pointermove", 11, mid - 40 - k * 5); fire("pointermove", 12, mid + 40 + k * 5); }
    const closer = [c.getAttribute("aria-valuemin"), c.getAttribute("aria-valuemax")].map(Number);
    for (let k = 8; k >= -4; k--) { fire("pointermove", 11, mid - 40 - k * 5); fire("pointermove", 12, mid + 40 + k * 5); }
    const wider = [c.getAttribute("aria-valuemin"), c.getAttribute("aria-valuemax")].map(Number);
    fire("pointerup", 11, mid); fire("pointerup", 12, mid);
    return { closer, wider, pan: getComputedStyle(c).touchAction, strip: getComputedStyle(document.querySelector("#chart-gate .run-chart__strip")).touchAction };
  });
  chk(Math.abs(pinch.closer[1] - pinch.closer[0] - 30) <= 3 && Math.abs((pinch.closer[1] + pinch.closer[0]) / 2 - 30) <= 4 && same(pinch.wider, [1, 60]) && pinch.pan === "pan-y" && pinch.strip === "pan-y", "M. two fingers pinch closer and back, and one still scrolls the page up and down", JSON.stringify(pinch));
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
      const bar = [...gate.querySelectorAll(".run-chart__bar :is(.run-chart__btn, .seg__opt)")].map((b) => b.getBoundingClientRect());
      const list = gate.querySelector(".run-chart__list"), lr = seen(list) ? list.getBoundingClientRect() : null;
      const lum = (c) => { const v = c.map((q) => { const s = q / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
      let ground = null; for (let e = svg; e && !ground; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] === 255) ground = c; }
      const mark = (sel) => { const e = svg.querySelector(sel); if (!e) return null; const s = getComputedStyle(e), a = lum(rgb(s.stroke)), b = lum(ground); return { ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), dash: s.strokeDasharray, shape: e.tagName }; };
      return { bad, tall: bar.every((b) => b.height >= 44 && b.width >= 44), line: new Set(bar.map((b) => Math.round(b.top))).size === 1, list: lr ? lr.left >= 0 && lr.right <= innerWidth && [...list.children].every((b) => b.getBoundingClientRect().height >= 44) : null, side: document.documentElement.scrollWidth > innerWidth,
        marks: [mark(".run-chart__wpm"), mark(".run-chart__raw"), mark(".run-chart__err line")], points: (svg.querySelector(".run-chart__raw").getAttribute("d").match(/C/g) || []).length, W: edge.width };
    });
    chk(!g.bad.length && g.tall && (g.line || w < 390) && !g.side && g.list !== false, `G. ${T}, ${name}: nothing cut, touching, or under 12 px, and the controls at 44 px${w < 390 ? "" : ", on one line"}${g.list ? ", with the list inside the window" : ""}`, JSON.stringify({ ...g, marks: 0 }));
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
  const shared = await p.evaluate(() => ({ line: !!document.querySelector("#tt-run-detail .run-detail__chart .run-chart__wpm"), bar: document.querySelectorAll("#tt-run-detail .run-chart__bar .run-chart__btn").length }));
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
