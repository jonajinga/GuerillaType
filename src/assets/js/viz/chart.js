/* The shared chart (plans/results-sections.md, sections 3 and 9): our own
   drawing, as SVG, with no library. The run's chart is its first caller
   (stats/run-detail.js); a race, a duel, and Stats may take it later, so it
   imports nothing from stats/ or engine/ and its caller hands it figures
   already in the person's unit.

     createChart(host, {
       label      what a screen reader hears it called
       summary    the whole of it in a sentence, for a screen reader
       caption    the table's caption
       xName      the name of the table's first column
       xs         one number for each place, rising
       x0         where the foot begins, when that is before the first place
       ticks      the places along the foot that take a label
       tickX(x)   that label
       sayX(x)    the start of a reading at a place
       tickY(v)   a label up the side
       least      the least the top of the scale may be
       floor(values)  the foot of the scale, for the lines drawn
       series     [{ id, name, short, kind, ys, from, marks, read(v), text(v) }]
                    kind   "line", "raw" (dashed), or "marks" (crosses)
                    short  its word in the key under the chart
                    from   the first place its line is drawn from
                    marks  for crosses: [[place, height], ...]
                    read   its figure in a reading, or "" to say nothing
                    text   its figure in the table
       choices    { off: [ids], table, sort }
       onChoice   told each change, to be kept
     }) -> { el, setAt(i), redraw(), destroy() }

   What a person can do: point, drag a finger, or use the arrow keys, Home,
   End, Page Up, and Page Down to read a place, in the line under the chart;
   turn a line off in the Show list; and press Table for the same figures.
   The chart is a slider, so that a screen reader's arrow keys reach it, and
   its spoken value is the reading. Nothing moves by itself. */

import { dataTable } from "../util/data-table.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const LINE = { line: "run-chart__wpm", raw: "run-chart__raw" }, KEY = { line: "wpm", raw: "raw", marks: "err" };
const X = `<line x1="-4" y1="-4" x2="4" y2="4"></line><line x1="-4" y1="4" x2="4" y2="-4"></line>`;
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
  const { series, xs } = cfg, n = xs.length, uid = `run-chart-${++made}`;
  const has = (id) => series.some((s) => s.id === id);
  const st = { off: ((cfg.choices || {}).off || []).filter(has), table: !!(cfg.choices || {}).table, sort: (cfg.choices || {}).sort || null };
  /* A chart is never empty: with every line turned off in Settings, the card
     has no chart, and any other place draws them all. */
  if (st.off.length === series.length) st.off = [];
  const on = (s) => !st.off.includes(s.id);
  const tell = () => { if (cfg.onChoice) cfg.onChoice({ off: st.off.slice(), table: st.table, sort: st.sort }); };
  let at = -1, fromPointer = false, table = null, geo = null;

  host.innerHTML = `
    <div class="run-chart__bar">
      <div class="run-chart__pop"><button type="button" class="btn run-chart__btn run-chart__show" aria-expanded="false" aria-controls="${uid}-list">Show</button>
        <div class="run-chart__list" id="${uid}-list" role="group" aria-label="Lines on the chart" hidden>${series.map((s) => `<button type="button" class="run-chart__item" role="switch" aria-checked="true" data-line="${esc(s.id)}">${swatch(s.kind)}<span class="run-chart__name">${esc(s.name)}</span><span class="switch__track" aria-hidden="true"></span></button>`).join("")}</div></div>
      <button type="button" class="btn run-chart__btn" aria-pressed="false" data-chart-table>Table</button>
    </div>
    <div class="run-detail__chart" tabindex="0" role="slider" aria-label="${esc(cfg.label)}" aria-valuemin="${xs[0]}" aria-valuemax="${xs[n - 1]}" aria-valuenow="${xs[n - 1]}" aria-describedby="${uid}-sum"><svg aria-hidden="true" focusable="false"></svg></div>
    <p class="visually-hidden" id="${uid}-sum">${esc(cfg.summary)}</p>
    <figcaption class="run-detail__legend">${series.map((s) => `<span class="run-detail__key run-detail__key--${KEY[s.kind]}" data-key="${esc(s.id)}">${esc(s.short)}</span>`).join("")}</figcaption>
    <output class="run-detail__readout" aria-hidden="true"></output>
    <div class="run-chart__table" hidden></div>`;
  const $ = (s) => host.querySelector(s);
  const plot = $(".run-detail__chart"), svg = plot.querySelector("svg"), out = $(".run-detail__readout"), legend = $(".run-detail__legend");
  const show = $(".run-chart__show"), list = $(".run-chart__list"), pop = $(".run-chart__pop"), tableBtn = $("[data-chart-table]"), tableBox = $(".run-chart__table");
  const items = [...list.children];

  /* ---- the drawing ---- */
  function draw() {
    const box = plot.getBoundingClientRect(), css = getComputedStyle(plot);
    const W = Math.round(box.width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)), H = Math.round(box.height - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom));
    /* In a closed section, or behind the table, there is nothing to draw on. */
    if (!(W > 0 && H > 0)) return;
    const lines = series.filter((s) => s.kind !== "marks" && on(s)), marks = series.find((s) => s.kind === "marks" && on(s));
    /* The scale fits the lines drawn; crosses alone keep the line they sit on. */
    const scaled = (lines.length ? lines : series.filter((s) => s.kind === "raw")).flatMap((s) => s.ys);
    let top = cfg.least || 0;
    for (const v of scaled) if (v > top) top = v;
    top *= 1.08;
    const foot = cfg.floor ? cfg.floor(scaled) : 0, ticksY = niceTicks(foot, top, H > 100 ? 4 : 3);
    /* The side holds its widest label, "10,000" in wph, uncut. */
    const L = Math.max(30, ...ticksY.map((v) => cfg.tickY(v).length * 7 + 10)), R = 16, T = 10, B = 24;
    const x0 = cfg.x0 == null ? xs[0] : cfg.x0, x1 = xs[n - 1];
    const x = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R), y = (v) => T + (1 - (v - foot) / (top - foot || 1)) * (H - T - B);
    const h = [];
    for (const v of ticksY) h.push(`<line class="chart__axis run-chart__grid" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"></line><text class="chart__tick" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${esc(cfg.tickY(v))}</text>`);
    /* A label that would touch the one before it is left out, never cut, and
       the last keeps inside the edge. */
    let taken = -Infinity;
    for (const v of cfg.ticks(W - L - R)) {
      const text = cfg.tickX(v), half = text.length * 3.6, cx = Math.min(x(v), W - 1 - half);
      if (cx - half < taken + 6) continue;
      taken = cx + half;
      h.push(`<text class="chart__tick" x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(text)}</text>`);
    }
    h.push(`<line class="chart__axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"></line>`);
    for (const s of lines.slice().reverse()) {
      const pts = [];
      for (let i = s.from || 0; i < n; i++) pts.push([x(xs[i]), y(s.ys[i])]);
      h.push(`<path class="${LINE[s.kind]}" d="${smoothPath(thinned(pts, W - L - R))}"></path>`);
    }
    if (marks) for (const [i, v] of marks.marks) h.push(cross(x(xs[i]).toFixed(1), clamp(y(v), T, H - B).toFixed(1)));
    h.push(`<line class="run-chart__cursor" y1="${T}" y2="${H - B}" hidden></line>`);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = h.join("");
    plot.setAttribute("data-axis-min", String(foot));
    geo = { x, W, L, R, x0, x1 };
    place();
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
    const said = series.filter(on).map((s) => s.read(s.ys[i])).filter(Boolean).join(", ");
    return said ? `${cfg.sayX(xs[i])}: ${said}` : cfg.sayX(xs[i]);
  };
  function setAt(i) {
    at = i >= 0 && i < n ? i : -1;
    out.textContent = at < 0 ? "" : reading(at);
    if (at < 0) plot.removeAttribute("aria-valuetext");
    else { plot.setAttribute("aria-valuenow", String(xs[at])); plot.setAttribute("aria-valuetext", reading(at)); }
    place();
  }
  const nearest = (e) => {
    if (!geo) return -1;
    const r = svg.getBoundingClientRect(), v = geo.x0 + ((((e.clientX - r.left) / (r.width || 1)) * geo.W - geo.L) / (geo.W - geo.L - geo.R)) * (geo.x1 - geo.x0);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= v) lo = mid; else hi = mid; }
    return v - xs[lo] <= xs[hi] - v ? lo : hi;
  };
  plot.addEventListener("pointerdown", (e) => { fromPointer = true; setAt(nearest(e)); });
  plot.addEventListener("pointermove", (e) => setAt(nearest(e)));
  plot.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && document.activeElement !== plot) setAt(-1); });
  plot.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(n - 1, at + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = at < 0 ? n - 1 : Math.max(0, at - 1);
    else if (e.key === "PageUp") next = Math.min(n - 1, Math.max(0, at) + 10);
    else if (e.key === "PageDown") next = Math.max(0, (at < 0 ? n - 1 : at) - 10);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    /* Escape is the page's, perhaps its key for a quick restart, unless there
       is a reading to clear. */
    else if (e.key === "Escape" && at >= 0) next = -1;
    if (next === null) return;
    /* The practice page sends any key nobody took to the typing input, which
       would take the focus from the chart (engine/input-capture.js). */
    e.preventDefault();
    e.stopPropagation();
    setAt(next);
  });
  /* The keyboard starts at the end of the run. Focus that came with a press
     has its place already. */
  plot.addEventListener("focus", () => { if (!fromPointer && at < 0) setAt(n - 1); fromPointer = false; });
  plot.addEventListener("blur", () => { fromPointer = false; setAt(-1); });

  /* ---- the Show list ---- */
  function paint() {
    const left = series.filter(on).length;
    items.forEach((b, k) => {
      const s = series[k];
      b.setAttribute("aria-checked", String(on(s)));
      /* The last line stays: a chart is never empty. */
      if (on(s) && left === 1) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled");
      legend.children[k].hidden = !on(s);
    });
    tableBtn.setAttribute("aria-pressed", String(st.table));
    plot.hidden = out.hidden = legend.hidden = st.table;
    tableBox.hidden = !st.table;
    if (table) { table.destroy(); table = null; }
    if (st.table) table = dataTable(tableBox, {
      caption: cfg.caption, rows: xs.map((_, i) => i), sort: st.sort,
      columns: [{ id: cfg.xId || "x", name: cfg.xName, text: (i) => cfg.tickX(xs[i]), value: (i) => xs[i] },
        ...series.filter(on).map((s) => ({ id: s.id, name: s.name, text: (i) => s.text(s.ys[i]), value: (i) => s.ys[i] }))],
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
    const b = e.target.closest("[data-line]");
    if (!b || b.getAttribute("aria-disabled") === "true") return;
    const id = b.dataset.line;
    st.off = st.off.includes(id) ? st.off.filter((k) => k !== id) : [...st.off, id];
    paint();
    tell();
  });
  tableBtn.addEventListener("click", () => { st.table = !st.table; setAt(-1); paint(); tell(); });

  /* Drawn at the width its box has, and again whenever that changes: when the
     section opens, the card shows, or the window resizes. */
  let width = -1;
  const watch = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (!host.isConnected) { destroy(); return; }
    const box = plot.getBoundingClientRect(), key = Math.round(box.width) * 10000 + Math.round(box.height);
    if (key !== width) { width = key; draw(); }
  }) : null;
  function destroy() { if (watch) watch.disconnect(); document.removeEventListener("pointerdown", outside, true); }
  paint();
  if (watch) watch.observe(plot);
  return { el: host, setAt, redraw: draw, destroy };
}
