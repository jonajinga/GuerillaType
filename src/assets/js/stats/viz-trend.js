import { isLine } from "../engine/run-counts.js";
import { modeName } from "./mode-names.js";
import { speedUnit, speedText, toUnit, unitValueText, runWpm, ruleText, tickText } from "../util/speed-unit.js";
import { wholeAccuracy, axisFloor } from "../util/number-look.js";
import { FLAG_WPM } from "../engine/limits.js";

/* Trend line — last N sessions, plot WPM over index. The legacy
   renderer, drawn when d3 cannot load; it draws the same runs as the d3
   chart (trendRuns below). */

/* How many runs the trend draws. The page's heading, the site map and
   the guide say the same number from site.trendRuns (src/_data/site.js),
   which reaches the chart as the svg's data-runs; this is only the
   default for a page that does not say. */
export const TREND_RUNS = 100;

/* The runs the trend draws, oldest first: the newest `n` that count. A
   flagged run (over FLAG_WPM, engine/limits.js) counts toward
   nothing, as in the history histogram, and one would squash every real
   run into a strip at the foot of the chart; a run with no speed has
   nothing to plot. Both are left out BEFORE the runs are numbered, so
   the x axis is sized to what is drawn and the newest run is always on
   it, and both are counted, so the page can say what it left out. A line
   of the welcome is no test, and is left out too. */
export function trendRuns(sessions, n = TREND_RUNS) {
  const kept = [];
  let flagged = 0, empty = 0;
  for (const s of Array.isArray(sessions) ? sessions : []) {
    if (kept.length >= n) break;
    if (!s || typeof s !== "object") continue;
    if (isLine(s)) continue;
    if (s.suspect) { flagged++; continue; }
    if (!(Number(s.wpm) > 0)) { empty++; continue; }
    kept.push(s);
  }
  return { runs: kept.reverse(), flagged, empty };
}

/* "2 flagged runs left out", for the line beside the heading, and how
   many runs there are while there are fewer than the heading names. */
export function trendNote({ runs, flagged, empty }, n = TREND_RUNS) {
  const bits = [];
  const drawn = Array.isArray(runs) ? runs.length : 0;
  if (drawn && drawn < n) bits.push(`${drawn} ${drawn === 1 ? "run" : "runs"} so far`);
  if (flagged) bits.push(`${flagged} flagged ${flagged === 1 ? "run" : "runs"} (over ${ruleText(FLAG_WPM, speedUnit())}) left out`);
  if (empty) bits.push(`${empty} ${empty === 1 ? "run" : "runs"} with no speed left out`);
  return bits.join(" · ");
}

/* The average of each run and the six before it, the dashed line, in
   the person's unit; none at all under seven runs. The line starts at
   the first run, over the runs so far; the table gives the average only
   from the seventh run, where it is truly an average of seven. */
export function rollingSeven(values) {
  if (values.length < 7) return values.map(() => null);
  return values.map((_, i) => {
    const w = values.slice(Math.max(0, i - 6), i + 1);
    return w.reduce((t, v) => t + v, 0) / w.length;
  });
}

/* What the chart says in words (release 255; the gaps audit, part A):
   its name, with the range of the runs drawn, their lowest, highest
   and average speed, and the table out of sight under it (opts.rowsEl,
   a <tbody>), one row a run, so the values the dots hold reach a
   screen reader. Both renderers call it. */
export function trendWords(svg, picked, opts = {}) {
  const unit = speedUnit();
  const runs = picked.runs;
  const n = opts.n || TREND_RUNS;
  if (!runs.length) {
    svg.setAttribute("aria-label", `Your speed over your last ${n} runs: no runs yet`);
    if (opts.rowsEl) opts.rowsEl.innerHTML = "";
    return;
  }
  const speeds = runs.map((s) => toUnit(runWpm(s, unit), unit));
  const roll = rollingSeven(speeds);
  const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });
  const lo = Math.min(...runs.map((s) => runWpm(s, unit))), hi = Math.max(...runs.map((s) => runWpm(s, unit)));
  const mean = runs.reduce((t, s) => t + runWpm(s, unit), 0) / runs.length;
  const span = runs.length === 1
    ? `one run, on ${day.format(new Date(runs[0].at))}`
    : `${runs.length} runs, from ${day.format(new Date(runs[0].at))} to ${day.format(new Date(runs[runs.length - 1].at))}`;
  svg.setAttribute("aria-label", `Your speed over your last ${n} runs: ${span}. Slowest ${speedText(lo, unit)}, fastest ${speedText(hi, unit)}, average ${speedText(mean, unit)}.${runs.length >= 7 ? " The dashed line is the average of each run and the six before it." : ""}`);
  if (!opts.rowsEl) return;
  const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  opts.rowsEl.innerHTML = runs.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(day.format(new Date(s.at)))}</td><td>${esc(speedText(runWpm(s, unit), unit))}</td><td>${i < 6 || roll[i] == null ? "" : esc(unitValueText(roll[i], unit))}</td><td>${wholeAccuracy(Number(s.acc) || 0)}%</td><td>${esc(modeName(s.mode || ""))}</td></tr>`).join("");
}

export function renderTrend(svg, sessions, opts = {}) {
  const W = 600, H = 160, PAD_L = 48, PAD_R = 12, PAD_T = 12, PAD_B = 22;
  const picked = trendRuns(sessions, opts.n || TREND_RUNS);
  if (opts.noteEl) opts.noteEl.textContent = trendNote(picked, opts.n || TREND_RUNS);
  trendWords(svg, picked, opts);
  const data = picked.runs;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "chart__svg");
  svg.innerHTML = "";

  if (!data.length) {
    const t = el("text", { x: W / 2, y: H / 2, "text-anchor": "middle", class: "chart__tick" });
    t.textContent = "Not enough data yet";
    svg.appendChild(t);
    return;
  }

  /* In the person's speed unit (util/speed-unit.js). */
  const unit = speedUnit();
  const v = (s) => toUnit(s.wpm, unit);
  const wpms = data.map(v);
  /* From zero, as the d3 chart draws it, unless Charts start at zero is
     off (util/number-look.js). */
  const min = axisFloor(wpms, opts.fromZero !== false);
  svg.setAttribute("data-axis-min", String(min));
  const max = Math.max(...wpms) + toUnit(5, unit);
  const span = max - min || 1;

  const x = (i) => PAD_L + (i / Math.max(1, data.length - 1)) * (W - PAD_L - PAD_R);
  const y = (v) => PAD_T + (1 - (v - min) / span) * (H - PAD_T - PAD_B);

  // Axes
  svg.appendChild(el("line", { x1: PAD_L, y1: H - PAD_B, x2: W - PAD_R, y2: H - PAD_B, class: "chart__axis" }));
  svg.appendChild(el("line", { x1: PAD_L, y1: PAD_T, x2: PAD_L, y2: H - PAD_B, class: "chart__axis" }));

  // Y ticks
  for (const t of [min, (min + max) / 2, max]) {
    const yt = y(t);
    const ln = el("line", { x1: PAD_L, y1: yt, x2: W - PAD_R, y2: yt, class: "chart__axis", "stroke-dasharray": "2,4", "stroke-opacity": ".25" });
    svg.appendChild(ln);
    const tx = el("text", { x: PAD_L - 6, y: yt + 3, "text-anchor": "end", class: "chart__tick" });
    tx.textContent = tickText(t);
    svg.appendChild(tx);
  }

  // Area + line
  let path = "";
  data.forEach((s, i) => { path += (i === 0 ? "M" : "L") + x(i) + "," + y(v(s)); });
  const area = path + `L${x(data.length - 1)},${H - PAD_B} L${PAD_L},${H - PAD_B} Z`;
  svg.appendChild(el("path", { d: area, class: "chart__area" }));
  svg.appendChild(el("path", { d: path, class: "chart__line" }));

  // Points -- data-tip for the page-wide tippy promoter so the
  // tooltip styling matches the rest of the stats page.
  data.forEach((s, i) => {
    const c = el("circle", { cx: x(i), cy: y(v(s)), r: 2.5, fill: "currentColor", class: "chart__line" });
    c.setAttribute("data-tip", `${speedText(runWpm(s, unit), unit)} · ${wholeAccuracy(s.acc)}% accuracy · ${modeName(s.mode)}`);
    svg.appendChild(c);
  });
}
function el(tag, attrs = {}) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}
