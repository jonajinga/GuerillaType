/* The shared chart (plans/results-sections.md, sections 3 and 9): our own
   drawing, as SVG, with no library. The run's chart is its first caller
   (stats/run-detail.js); a race, a duel, and Stats may take it later, so it
   imports nothing from stats/ or engine/ and its caller hands it figures
   already in the person's unit.

     createChart(host, {
       label      what a screen reader hears it called
       summary    the whole of it in a sentence, for a screen reader
       whole      the words of the button that shows all of it again
       tickY(v)   a label up the side
       least      the least the top of the scale may be
       floor(values)  the foot of the scale, for the lines drawn
       views      one or more ways to measure along the foot, each
                    { id, label, caption, xId, xName, xs, x0, ticks, tickX,
                      sayX, nameX, series }
                    label      its name on the segmented control
                    caption    the table's caption, xName and xId its first
                               column, and nameX(x) a row's name there
                    xs         one number for each place, rising
                    x0         where the foot begins, when before the first
                    ticks(width, from, to)  the places that take a label
                    tickX(x)   that label; sayX(x) the start of a reading
                    series     [{ id, name, short, kind, ys, from, marks,
                                  read(v), text(v) }]
                      kind   "line", "raw" (dashed), or "marks" (crosses)
                      short  its word in the key under the chart
                      ys     a figure for each place, or null for none
                      from   the first place its line is drawn from
                      marks(a, b)  for crosses: [[place, height], ...]
                                   among the places a to b
                      read   its figure in a reading, or "" to say nothing
                      text   its figure in the table
                      A series may be of kind "level" instead: one `value`
                      drawn straight across, with no figure at a place.
                      Kind "peak" is a level line with a stroke of its own.
                    dots   true to mark each place, and `now` the place to
                           mark filled; tickY, least, and floor here take the
                           place of the chart's own, and `top` is a fixed top
       viewsName  what the segmented control chooses, for a screen reader
       sets       in place of `views`, a further choice in the Show list:
                    { name, options: [[value, name]], value, views(value) }
       choices    { off: [ids], table, sort, view, compare, set }
       sort       how the table opens, when not by its first column, rising
       onChoice   told each change, to be kept
       onPlace    told each place a person reads: (view's id, place, pressed),
                  `pressed` for a press or a key and not for a mouse passing
     }) -> { el, setAt(i), redraw(), destroy(), offer(view, runs), view(),
             follow(i) }

   follow() puts the line and the reading at a place from outside, as the
   replay plays, and does nothing while a person is reading the chart. The
   reading is hidden from a screen reader there, so nothing is spoken.

   offer() adds "Compare with" to the Show list of one view: `runs` is
   [{ id, name, short, load() }], and load() answers with the figures for each
   place, or null. One is drawn at a time, behind this one's lines, and has a
   column in the table and a figure in a reading. Until it is called, and where
   there is nothing to offer, the list has no such part.

   What a person can do: point, drag a finger, or use the arrow keys, Home,
   End, Page Up, and Page Down to read a place, in the line under the chart;
   turn a line off in the Show list; and press Table for the same figures.
   To look closer: drag across a stretch with a mouse, pinch, pull a handle of
   the strip under the chart, or press plus and minus; 0, a double click, and
   the button beside the strip show all of it again. The strip is there only
   when there are more than STRIP places. The table shows the stretch in view.
   The stretch is not kept: each chart opens whole.
   The chart is a slider, so that a screen reader's arrow keys reach it, and
   its spoken value is the reading; each handle is a slider that speaks its
   place. Nothing moves by itself. */

import { dataTable } from "../util/data-table.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const LINE = { line: "run-chart__wpm", raw: "run-chart__raw", level: "run-chart__level", peak: "run-chart__peak", other: "run-chart__other" }, KEY = { line: "wpm", raw: "raw", marks: "err", level: "level", peak: "peak", other: "other" };
const X = `<line x1="-4" y1="-4" x2="4" y2="4"></line><line x1="-4" y1="4" x2="4" y2="-4"></line>`;
/* More places than this are worth looking closer at, and a stretch is never
   fewer than CLOSEST. */
const STRIP = 30, CLOSEST = 5;
const cross = (x, y) => `<g class="run-chart__err" transform="translate(${x} ${y})">${X}</g>`;
/* Each line's own stroke, beside its name in the list. */
const swatch = (kind) => `<svg class="run-chart__swatch run-chart__swatch--${kind}" viewBox="0 0 26 10" width="26" height="10" aria-hidden="true" focusable="false">${kind === "marks" ? `<g transform="translate(13 5)">${X}</g>` : `<path d="M0 5H26"></path>`}</svg>`;

/* Round steps for the scale: 1, 2, or 5 times a power of ten, whichever
   comes nearest to the number of lines asked for. */
export function niceTicks(min, max, count) {
  const rough = Math.max(1e-6, (max - min) / count), mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * mag).reduce((a, b) => (Math.abs(Math.log(b / rough)) < Math.abs(Math.log(a / rough)) ? b : a));
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}
/* A smooth line through points that never passes above or below them where
   they turn: a cubic whose slope at each point is the harmonic mean of the
   slopes beside it, and level at a peak or a dip. */
export function smoothPath(pts) {
  const f = (v) => v.toFixed(1), n = pts.length;
  if (!n) return "";
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  if (n < 3) return d + pts.slice(1).map(([x, y]) => `L${f(x)} ${f(y)}`).join("");
  const dx = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx.push(pts[i + 1][0] - pts[i][0]); m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1)); }
  const t = [m[0]];
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]));
  t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${f(pts[i][0] + h)} ${f(pts[i][1] + t[i] * h)} ${f(pts[i + 1][0] - h)} ${f(pts[i + 1][1] - t[i + 1] * h)} ${f(pts[i + 1][0])} ${f(pts[i + 1][1])}`;
  }
  return d;
}
/* A line with more places than the chart has pixels: for each pixel, its
   lowest and its highest, in the order they came, so no peak is lost. */
export function thinned(pts, width) {
  if (pts.length <= width * 2) return pts;
  const out = [pts[0]];
  for (let a = 1; a < pts.length - 1;) {
    const px = Math.floor(pts[a][0]);
    let lo = a, hi = a, b = a;
    for (; b < pts.length - 1 && Math.floor(pts[b][0]) === px; b++) { if (pts[b][1] < pts[lo][1]) lo = b; if (pts[b][1] > pts[hi][1]) hi = b; }
    out.push(pts[Math.min(lo, hi)]);
    if (lo !== hi) out.push(pts[Math.max(lo, hi)]);
    a = b;
  }
  out.push(pts[pts.length - 1]);
  return out;
}

let made = 0;
export function createChart(host, cfg) {
  const uid = `run-chart-${++made}`, kept = cfg.choices || {};
  const st = { off: (kept.off || []).slice(), table: !!kept.table, sort: kept.sort || null, compare: kept.compare || "" };
  /* What each view can be compared with, and the run drawn beside this one. */
  const offers = new Map();
  let other = null;
  const sets = cfg.sets || null, flat = (s) => s.kind === "level" || s.kind === "peak";
  if (sets) st.set = sets.options.some(([v]) => v === sets.value) ? sets.value : sets.options[0][0];
  let views = sets ? sets.views(st.set) : cfg.views;
  let view = views.find((v) => v.id === kept.view) || views[0], series = view.series, xs = view.xs, n = xs.length;
  /* The stretch shown, as its first place and its last. */
  let a = 0, b = n - 1;
  /* A chart is never empty: with every line of this view turned off (in
     Settings, or in the other view, which has a line this one lacks), all of
     them are drawn. */
  const own = () => series.filter((s) => !flat(s));
  const on = (s) => !st.off.includes(s.id) || (!flat(s) && own().every((x) => st.off.includes(x.id)));
  /* The lines with a figure at each place: this run's, and the other's. */
  const figured = () => [...own().filter(on), ...(other ? [other] : [])];
  const tell = () => { if (cfg.onChoice) cfg.onChoice({ off: st.off.slice(), table: st.table, sort: st.sort, view: view.id, compare: st.compare, ...(sets ? { runs: st.set } : {}) }); };
  let at = -1, fromPointer = false, table = null, geo = null, drag = null;

  host.innerHTML = `
    <div class="run-chart__bar">${views.length > 1 ? `
      <div class="seg run-chart__views" role="group" aria-label="${esc(cfg.viewsName || "Measured along")}">${views.map((v) => `<button type="button" class="seg__opt" aria-pressed="false" data-view="${esc(v.id)}">${esc(v.label)}</button>`).join("")}</div>` : ""}
      <div class="run-chart__pop"><button type="button" class="btn run-chart__btn run-chart__show" aria-expanded="false" aria-controls="${uid}-list">Show</button>
        <div class="run-chart__list" id="${uid}-list" role="group" aria-label="Lines on the chart" hidden></div></div>
      <button type="button" class="btn run-chart__btn" aria-pressed="false" data-chart-table>Table</button>
    </div>
    <div class="run-detail__chart" tabindex="0" role="slider" aria-label="${esc(cfg.label)}" aria-describedby="${uid}-sum"><svg aria-hidden="true" focusable="false"></svg></div>
    <div class="run-chart__closer" hidden><div class="run-chart__strip"><svg preserveAspectRatio="none" aria-hidden="true" focusable="false"></svg><span class="run-chart__window"></span>${["Start", "End"].map((w) => `<span class="run-chart__edge" tabindex="0" role="slider" aria-label="${w} of the stretch shown"></span>`).join("")}</div><button type="button" class="btn run-chart__btn" data-whole hidden>${esc(cfg.whole || "Show all")}</button></div>
    <p class="visually-hidden" id="${uid}-sum">${esc(cfg.summary)}</p>
    <p class="visually-hidden" role="status" data-stretch></p>
    <figcaption class="run-detail__legend"></figcaption>
    <output class="run-detail__readout" aria-hidden="true"></output>
    <div class="run-chart__table" hidden></div>`;
  const $ = (q) => host.querySelector(q);
  const plot = $(".run-detail__chart"), svg = plot.querySelector("svg"), out = $(".run-detail__readout"), legend = $(".run-detail__legend");
  const show = $(".run-chart__show"), list = $(".run-chart__list"), pop = $(".run-chart__pop"), tableBtn = $("[data-chart-table]"), tableBox = $(".run-chart__table");
  const closer = $(".run-chart__closer"), strip = $(".run-chart__strip"), edges = [...strip.querySelectorAll(".run-chart__edge")], wholeBtn = $("[data-whole]"), stretch = $("[data-stretch]");
  let items = [];
  /* The list and the key name the lines of the view in use. */
  function name() {
    list.innerHTML = series.map((s) => `<button type="button" class="run-chart__item" role="switch" aria-checked="true" data-line="${esc(s.id)}">${swatch(s.kind)}<span class="run-chart__name">${esc(s.name)}</span><span class="switch__track" aria-hidden="true"></span></button>`).join("");
    const runs = offers.get(view.id) || [];
    if (runs.length) list.insertAdjacentHTML("beforeend", `<div class="run-chart__others" role="radiogroup" aria-label="Compare with"><p class="run-chart__head" aria-hidden="true">Compare with</p>${[{ id: "", name: "Nothing" }, ...runs].map((o) => `<button type="button" class="run-chart__item" role="radio" aria-checked="false" data-other="${esc(o.id)}">${o.id ? swatch("other") : `<span class="run-chart__swatch"></span>`}<span class="run-chart__name">${esc(o.name)}</span><span class="run-chart__dot" aria-hidden="true"></span></button>`).join("")}</div>`);
    if (sets && sets.options.length > 1) list.insertAdjacentHTML("beforeend", `<div class="run-chart__others" role="radiogroup" aria-label="${esc(sets.name)}"><p class="run-chart__head" aria-hidden="true">${esc(sets.name)}</p>${sets.options.map(([v, t]) => `<button type="button" class="run-chart__item" role="radio" aria-checked="${v === st.set}" data-set="${esc(v)}"><span class="run-chart__name">${esc(t)}</span><span class="run-chart__dot" aria-hidden="true"></span></button>`).join("")}</div>`);
    items = [...list.querySelectorAll("button")];
    for (const v of host.querySelectorAll("[data-view]")) v.setAttribute("aria-pressed", String(v.dataset.view === view.id));
  }

  /* ---- the drawing ---- */
  function draw() {
    const box = plot.getBoundingClientRect(), css = getComputedStyle(plot);
    const W = Math.round(box.width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)), H = Math.round(box.height - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom));
    /* In a closed section, or behind the table, there is nothing to draw on. */
    if (!(W > 0 && H > 0)) return;
    const levels = series.filter((s) => flat(s) && on(s)), tickY = view.tickY || cfg.tickY, lines = [...(other ? [other] : []), ...series.filter((s) => (s.kind === "line" || s.kind === "raw") && on(s))], marks = series.find((s) => s.kind === "marks" && on(s));
    /* The scale fits the lines drawn, in the stretch shown; crosses alone keep
       the line they sit on. */
    const under = series.filter((s) => s.kind === "raw");
    const scaled = (lines.length ? lines : under.length ? under : series.filter((s) => s.kind === "line")).flatMap((s) => s.ys.slice(a, b + 1)).filter((v) => v != null).concat(levels.map((s) => s.value));
    let top = view.least || cfg.least || 0;
    for (const v of scaled) if (v > top) top = v;
    top = view.top || top * 1.08;
    const floor = view.floor || cfg.floor, foot = floor ? floor(scaled) : 0, ticksY = niceTicks(foot, top, H > 100 ? 4 : 3);
    /* The side holds its widest label, "10,000" in wph, uncut. */
    const L = Math.max(30, ...ticksY.map((v) => tickY(v).length * 7 + 10)), R = 16, T = 10, B = 24;
    const x0 = a === 0 && view.x0 != null ? view.x0 : xs[a], x1 = xs[b];
    const x = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R), y = (v) => T + (1 - (v - foot) / (top - foot || 1)) * (H - T - B);
    const h = [];
    for (const v of ticksY) h.push(`<line class="chart__axis run-chart__grid" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"></line><text class="chart__tick" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${esc(tickY(v))}</text>`);
    /* A label that would touch the one before it is left out, never cut, and
       the last keeps inside the edge. */
    let taken = -Infinity;
    for (const v of view.ticks(W - L - R, x0, x1)) {
      const text = view.tickX(v), half = text.length * 3.6, cx = Math.min(x(v), W - 1 - half);
      if (cx - half < taken + 6) continue;
      taken = cx + half;
      h.push(`<text class="chart__tick" x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(text)}</text>`);
    }
    h.push(`<line class="chart__axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"></line>`);
    for (const s of levels) h.push(`<line class="${LINE[s.kind]}" x1="${L}" x2="${W - R}" y1="${y(s.value).toFixed(1)}" y2="${y(s.value).toFixed(1)}"></line>`);
    for (const s of [...lines.filter((q) => q === other), ...lines.filter((q) => q !== other).reverse()]) {
      const pts = [];
      for (let i = Math.max(a, s.from || 0); i <= b; i++) if (s.ys[i] != null) pts.push([x(xs[i]), y(s.ys[i])]);
      h.push(`<path class="${LINE[s.kind]}" d="${smoothPath(thinned(pts, W - L - R))}"></path>`);
    }
    /* A dot for each place while there is room to tell them apart; the place
       that is now is always marked, and filled. */
    if (view.dots && lines.length) { const s = lines[lines.length - 1]; for (let i = a; i <= b; i++) if (s.ys[i] != null && (i === view.now || b - a < (W - L - R) / 12)) h.push(`<circle class="run-chart__at${i === view.now ? " run-chart__at--now" : ""}" cx="${x(xs[i]).toFixed(1)}" cy="${y(s.ys[i]).toFixed(1)}" r="${i === view.now ? 5 : 3.5}"></circle>`); }
    if (marks) for (const [i, v] of marks.marks(a, b)) h.push(cross(x(xs[i]).toFixed(1), clamp(y(v), T, H - B).toFixed(1)));
    h.push(`<rect class="run-chart__pick" y="${T}" height="${H - T - B}" hidden></rect><line class="run-chart__cursor" y1="${T}" y2="${H - B}" hidden></line>`);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = h.join("");
    plot.setAttribute("data-axis-min", String(foot));
    geo = { x, W, L, R, x0, x1 };
    place();
    pickBox();
    drawStrip();
  }
  /* The whole of it, small, with the stretch in view marked on it. */
  function drawStrip() {
    closer.hidden = st.table || n <= STRIP;
    if (closer.hidden) return;
    const s = series.find((q) => q.kind === "line"), top = Math.max(1, ...s.ys.filter((v) => v != null));
    const pts = s.ys.flatMap((v, i) => (v == null ? [] : [[(i / (n - 1)) * 1000, 28 - (v / top) * 26]]));
    const small = strip.querySelector("svg");
    small.setAttribute("viewBox", "0 0 1000 30");
    small.innerHTML = `<path class="run-chart__small" vector-effect="non-scaling-stroke" d="${thinned(pts, 1000).map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join("")}"></path>`;
    strip.style.setProperty("--from", String(a / (n - 1)));
    strip.style.setProperty("--to", String(b / (n - 1)));
    [a, b].forEach((v, k) => {
      for (const [key, val] of [["valuemin", k ? xs[Math.min(n - 1, a + CLOSEST - 1)] : xs[0]], ["valuemax", k ? xs[n - 1] : xs[Math.max(0, b - CLOSEST + 1)]], ["valuenow", xs[v]], ["valuetext", view.sayX(xs[v])]]) edges[k].setAttribute(`aria-${key}`, String(val));
    });
    wholeBtn.hidden = whole();
  }
  const whole = () => a === 0 && b === n - 1;
  /* Show the places from one to another, as near to those asked as fit. */
  function look(from, to, { say = true } = {}) {
    const least = Math.min(CLOSEST, n) - 1;
    let lo = Math.round(Math.min(from, to)), hi = Math.round(Math.max(from, to));
    if (hi - lo < least) { lo = Math.round((lo + hi - least) / 2); hi = lo + least; }
    if (lo < 0) { hi -= lo; lo = 0; }
    if (hi > n - 1) { lo -= hi - (n - 1); hi = n - 1; }
    lo = Math.max(0, lo);
    if (lo === a && hi === b) return;
    a = lo; b = hi;
    if (at >= 0 && (at < a || at > b)) setAt(-1);
    if (st.table) paint(); else draw();
    plot.setAttribute("aria-valuemin", String(xs[a])); plot.setAttribute("aria-valuemax", String(xs[b]));
    if (say) stretch.textContent = whole() ? "Showing all of it." : `Showing ${view.sayX(xs[a])} to ${view.sayX(xs[b])}.`;
  }
  /* Closer or wider, around the place being read, or the middle. */
  const zoom = (f) => { const c = at >= 0 ? at : (a + b) / 2, half = ((b - a) / 2) * f; look(c - half, c + half); };
  function pickBox() {
    const box = svg.querySelector(".run-chart__pick");
    if (!box) return;
    if (!drag || !drag.wide) { box.setAttribute("hidden", ""); return; }
    box.removeAttribute("hidden");
    box.setAttribute("x", String(Math.min(drag.x0, drag.x1))); box.setAttribute("width", String(Math.abs(drag.x1 - drag.x0)));
  }
  function place() {
    const c = svg.querySelector(".run-chart__cursor");
    if (!c) return;
    if (at < 0) { c.setAttribute("hidden", ""); return; }
    c.removeAttribute("hidden");
    for (const k of ["x1", "x2"]) c.setAttribute(k, geo.x(xs[at]).toFixed(1));
  }

  /* ---- reading a place ---- */
  const reading = (i) => {
    const said = figured().map((s) => (s.ys[i] == null ? "" : s.read(s.ys[i]))).filter(Boolean).join(", ");
    return said ? `${view.sayX(xs[i])}: ${said}` : view.sayX(xs[i]);
  };
  function setAt(i) {
    at = i >= a && i <= b ? i : -1;
    out.textContent = at < 0 ? "" : reading(at);
    if (at < 0) plot.removeAttribute("aria-valuetext");
    else { plot.setAttribute("aria-valuenow", String(xs[at])); plot.setAttribute("aria-valuetext", reading(at)); }
    place();
  }
  /* A place a person asked for, and not the line's own end when the chart
     takes the focus. */
  let over = false;
  const ask = (i, pressed) => { setAt(i); if (at >= 0 && cfg.onPlace) cfg.onPlace(view.id, at, pressed); };
  function follow(i) {
    if (over || drag || fingers.size || document.activeElement === plot || st.table) return;
    if (i !== at) setAt(i);
  }
  /* The place under a point, as a figure along the foot, and the nearest
     place to it. */
  const inPlot = (e) => { const box = svg.getBoundingClientRect(); return clamp(((e.clientX - box.left) / (box.width || 1)) * geo.W, geo.L, geo.W - geo.R); };
  const along = (px) => geo.x0 + ((px - geo.L) / (geo.W - geo.L - geo.R)) * (geo.x1 - geo.x0);
  const nearest = (e) => {
    if (!geo) return -1;
    const v = along(inPlot(e));
    let lo = a, hi = b;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= v) lo = mid; else hi = mid; }
    return v - xs[lo] <= xs[hi] - v ? lo : hi;
  };
  /* A finger reads as it goes, and two fingers pinch. A mouse reads as it
     moves, and one dragged across a stretch looks closer at it. */
  const fingers = new Map();
  let pinch = null;
  plot.addEventListener("pointerdown", (e) => {
    fromPointer = true;
    if (!geo) return;
    if (e.pointerType === "touch") {
      fingers.set(e.pointerId, inPlot(e));
      if (fingers.size === 2 && n > STRIP) { pinch = [...fingers].map(([id, px]) => [id, a + ((px - geo.L) / (geo.W - geo.L - geo.R)) * (b - a)]); setAt(-1); return; }
    } else if (e.button === 0 && n > STRIP) {
      drag = { x0: inPlot(e), x1: inPlot(e), first: nearest(e), wide: false };
      try { plot.setPointerCapture(e.pointerId); } catch { /* the drag ends at the edge */ }
    }
    ask(nearest(e), true);
  });
  plot.addEventListener("pointermove", (e) => {
    if (!geo) return;
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, inPlot(e));
    if (pinch) {
      /* Each finger keeps the place it came down on. */
      const [[i1, p1], [i2, p2]] = pinch, x1 = fingers.get(i1), x2 = fingers.get(i2);
      if (x1 == null || x2 == null || Math.abs(x2 - x1) < 8 || p1 === p2) return;
      const each = (p2 - p1) / (x2 - x1);
      if (each > 0) look(p1 - (x1 - geo.L) * each, p2 + (geo.W - geo.R - x2) * each, { say: false });
      return;
    }
    over = e.pointerType === "mouse";
    if (drag && drag.wide) setAt(nearest(e)); else ask(nearest(e), fingers.size > 0);
    if (!drag) return;
    drag.x1 = inPlot(e);
    if (Math.abs(drag.x1 - drag.x0) > 8) drag.wide = true;
    pickBox();
  });
  const lift = (e) => {
    fingers.delete(e.pointerId);
    if (pinch && fingers.size < 2) pinch = null;
    if (!drag) return;
    const d = drag;
    drag = null;
    pickBox();
    if (d.wide && e.type === "pointerup") { const last = nearest(e); setAt(-1); look(d.first, last); }
  };
  plot.addEventListener("pointerup", lift);
  plot.addEventListener("pointercancel", lift);
  plot.addEventListener("dblclick", () => look(0, n - 1));
  plot.addEventListener("pointerleave", (e) => { over = false; if (e.pointerType === "mouse" && !drag && document.activeElement !== plot) setAt(-1); });
  plot.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let next = null;
    if (n > STRIP && (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "0")) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "0") look(0, n - 1); else zoom(e.key === "-" ? 2 : 0.5);
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(b, at < 0 ? a : at + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = at < 0 ? b : Math.max(a, at - 1);
    else if (e.key === "PageUp") next = Math.min(b, Math.max(a, at) + 10);
    else if (e.key === "PageDown") next = Math.max(a, (at < 0 ? b : at) - 10);
    else if (e.key === "Home") next = a;
    else if (e.key === "End") next = b;
    /* Escape is the page's, perhaps its key for a quick restart, unless there
       is a reading to clear. */
    else if (e.key === "Escape" && at >= 0) next = -1;
    if (next === null) return;
    /* The practice page sends any key nobody took to the typing input, which
       would take the focus from the chart (engine/input-capture.js). */
    e.preventDefault();
    e.stopPropagation();
    if (next < 0) setAt(next); else ask(next, true);
  });
  /* The strip: a press takes the nearer edge, so that two close together can
     both be pulled; each edge also takes the arrow keys. */
  let pulled = -1;
  const onStrip = (e) => { const box = strip.getBoundingClientRect(), room = box.width - 44; return clamp((e.clientX - box.left - 22) / (room || 1), 0, 1) * (n - 1); };
  const pull = (k, to) => { if (k) look(a, Math.max(a + CLOSEST - 1, to)); else look(Math.min(b - CLOSEST + 1, to), b); };
  strip.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const v = onStrip(e);
    pulled = Math.abs(v - a) < Math.abs(v - b) || (a === b && v < a) ? 0 : 1;
    try { strip.setPointerCapture(e.pointerId); } catch { /* it ends at the edge */ }
    edges[pulled].focus({ preventScroll: true });
    e.preventDefault();
    pull(pulled, v);
  });
  strip.addEventListener("pointermove", (e) => { if (pulled >= 0) pull(pulled, onStrip(e)); });
  for (const t of ["pointerup", "pointercancel"]) strip.addEventListener(t, () => { pulled = -1; });
  edges.forEach((h, k) => h.addEventListener("keydown", (e) => {
    const now = k ? b : a, step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
    const to = step ? now + step : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (to === null || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    pull(k, clamp(to, 0, n - 1));
  }));
  wholeBtn.addEventListener("click", () => { look(0, n - 1); plot.focus({ preventScroll: true }); });

  /* The keyboard starts at the end of the run. Focus that came with a press
     has its place already. */
  plot.addEventListener("focus", () => { if (!fromPointer && at < 0) setAt(b); fromPointer = false; });
  plot.addEventListener("blur", () => { fromPointer = false; setAt(-1); });

  /* ---- the Show list ---- */
  function paint() {
    const left = own().filter(on).length;
    legend.innerHTML = [...series.filter(on), ...(other ? [other] : [])].map((s) => `<span class="run-detail__key run-detail__key--${KEY[s.kind]}" data-key="${esc(s.id)}">${esc(s.short)}</span>`).join("");
    for (const o of items) if (o.dataset.other != null) o.setAttribute("aria-checked", String(o.dataset.other === (other ? other.id : "")));
    items.forEach((row, k) => {
      const s = series[k];
      if (!s) return;
      row.setAttribute("aria-checked", String(on(s)));
      /* The last line stays: a chart is never empty. */
      if (on(s) && left === 1 && !flat(s)) row.setAttribute("aria-disabled", "true"); else row.removeAttribute("aria-disabled");
    });
    tableBtn.setAttribute("aria-pressed", String(st.table));
    plot.hidden = out.hidden = legend.hidden = st.table;
    tableBox.hidden = !st.table;
    closer.hidden = st.table || n <= STRIP;
    if (table) { table.destroy(); table = null; }
    if (st.table) table = dataTable(tableBox, {
      caption: view.caption, rows: Array.from({ length: b - a + 1 }, (_, i) => a + i), sort: st.sort,
      columns: [{ id: view.xId, name: view.xName, text: (i) => (view.nameX || view.tickX)(xs[i]), value: (i) => xs[i] },
        ...figured().map((s) => ({ id: s.id, name: s.name, text: (i) => (s.ys[i] == null ? "" : s.text(s.ys[i])), value: (i) => (s.ys[i] == null ? -1 : s.ys[i]) }))],
      onSort: (sort) => { st.sort = sort; tell(); },
    });
    else draw();
  }
  const outside = (e) => { if (!pop.contains(e.target)) close(false); };
  function open() {
    list.hidden = false;
    show.setAttribute("aria-expanded", "true");
    document.addEventListener("pointerdown", outside, true);
    items[0].focus({ preventScroll: true });
  }
  function close(back = true) {
    if (list.hidden) return;
    list.hidden = true;
    show.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outside, true);
    if (back) show.focus({ preventScroll: true });
  }
  show.addEventListener("click", () => { if (list.hidden) open(); else close(); });
  pop.addEventListener("focusout", (e) => { if (e.relatedTarget && !pop.contains(e.relatedTarget)) close(false); });
  pop.addEventListener("keydown", (e) => {
    if (list.hidden) return;
    const i = items.indexOf(document.activeElement);
    if (e.key === "Escape") close();
    else if (i >= 0 && e.key === "ArrowDown") items[(i + 1) % items.length].focus();
    else if (i >= 0 && e.key === "ArrowUp") items[(i - 1 + items.length) % items.length].focus();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  list.addEventListener("click", (e) => {
    const o = e.target.closest("[data-other]");
    if (o) { beside(o.dataset.other).then(tell); return; }
    const set = e.target.closest("[data-set]");
    if (set) {
      if (set.dataset.set === st.set) return;
      st.set = set.dataset.set;
      setAt(-1);
      views = sets.views(st.set);
      take(views.find((v) => v.id === view.id));
      const again = items.find((i) => i.dataset.set === st.set);
      if (again) again.focus({ preventScroll: true });
      return;
    }
    const row = e.target.closest("[data-line]");
    if (!row || row.getAttribute("aria-disabled") === "true") return;
    const id = row.dataset.line, s = series.find((q) => q.id === id), shown = on(s);
    /* Where this view drew every line because all of them were off, those are
       the ones to start from. */
    if (own().every((q) => st.off.includes(q.id))) st.off = st.off.filter((k) => !own().some((q) => q.id === k));
    st.off = shown ? [...st.off, id] : st.off.filter((k) => k !== id);
    paint();
    tell();
  });
  /* Draw another run beside this one, or none. */
  async function beside(id) {
    st.compare = id;
    const run = (offers.get(view.id) || []).find((o) => o.id === id), at0 = view;
    const ys = run ? await run.load().catch(() => null) : null;
    if (view !== at0 || st.compare !== id) return;
    other = ys ? { id: run.id, name: run.name, short: run.short, kind: "other", ys, read: (v) => run.read(v), text: run.text } : null;
    if (at >= 0) setAt(at);
    paint();
  }
  function offer(viewId, runs) {
    if (!runs.length || !host.isConnected) return;
    offers.set(viewId, runs);
    if (viewId !== view.id) return;
    const open = !list.hidden, held = open && document.activeElement;
    name();
    paint();
    if (held && pop.contains(held) === false && open) items[0].focus({ preventScroll: true });
    if (st.compare) beside(st.compare);
  }
  /* Another way along the foot: from the start, whole. */
  for (const v of host.querySelectorAll("[data-view]")) v.addEventListener("click", () => {
    if (v.dataset.view === view.id) return;
    setAt(-1);
    /* A table sorted by its rows' own order stays so; by a column this view has
       not, it goes back to how it opens. */
    if (!st.sort || st.sort.by !== view.xId) st.sort = cfg.sort ? { ...cfg.sort } : null;
    take(views.find((x) => x.id === v.dataset.view));
  });
  function take(next) {
    view = next;
    ({ series, xs } = view);
    n = xs.length; a = 0; b = n - 1;
    other = null;
    name();
    ends();
    paint();
    tell();
    if (st.compare) beside(st.compare);
  }
  tableBtn.addEventListener("click", () => { st.table = !st.table; setAt(-1); paint(); tell(); });

  /* Drawn at the width its box has, and again whenever that changes: when the
     section opens, the card shows, or the window resizes. */
  let width = -1;
  const watch = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (!host.isConnected) { destroy(); return; }
    const box = plot.getBoundingClientRect(), key = Math.round(box.width) * 10000 + Math.round(box.height);
    if (key !== width) { width = key; draw(); }
  }) : null;
  function ends() { plot.setAttribute("aria-valuemin", String(xs[a])); plot.setAttribute("aria-valuemax", String(xs[b])); plot.setAttribute("aria-valuenow", String(xs[b])); }
  function destroy() { if (watch) watch.disconnect(); document.removeEventListener("pointerdown", outside, true); }
  name();
  ends();
  paint();
  if (watch) watch.observe(plot);
  return { el: host, setAt, redraw: draw, destroy, offer, view: () => view.id, follow };
}
