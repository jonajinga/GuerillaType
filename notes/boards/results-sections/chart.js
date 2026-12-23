/* The shared chart of plans/results-sections.md, as a working model.
   Our own drawing, as SVG: no library. Written fresh for this plan.

   chart(host, config) draws one chart with its controls:
     config.id       a name its choices are kept under.
     config.label    what a screen reader hears it called.
     config.views    { name: view }, drawn as a segmented control when
                     there are two or three. A view is
                       { label, xs, sayX(x), tickX(x), unit, digits,
                         series: [{ id, name, ys, kind }],
                         refs:   [{ id, name, value }],
                         compare:[{ id, name, ys }],
                         nowAt, dots }
                     kind is "line", "raw" or "marks" (ys is then a count).
     config.groups   further choices for the Show list:
                       [{ id, name, options: [[value, name]], value }]
     config.onPick   told the place pointed at, so a replay can follow.
     config.table    false to leave the table out.

   What a person can do:
     point or drag a finger     read the figures at that place
     arrow keys, Home, End      the same, a step at a time; Page Up and
                                Page Down move ten
     drag with a mouse          show only that stretch
     the strip under the chart  two handles, each a slider, for the same
     plus, minus and 0          closer, wider, and the whole of it
     Show                       which lines are drawn, and what to
                                compare with
     Table                      the same figures as a table that sorts
   Each choice is kept (here in localStorage; on the site in the profile's
   preferences, plans/results-sections.md, section 4). */

import { table } from "./table.js";

const NS = "http://www.w3.org/2000/svg";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KEY = "gt-model-charts";
const kept = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const keep = (id, v) => { try { const all = kept(); all[id] = v; localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* nothing kept */ } };

/* Round steps for an axis: 1, 2 or 5 times a power of ten. */
function niceStep(span, most) {
  const raw = span / Math.max(1, most), p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}
/* A smooth line that never overshoots its points (a monotone cubic,
   worked from the published method, in our own lines). */
function smooth(pts) {
  const n = pts.length;
  if (n < 3) return pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
  const dx = [], m = [], t = new Array(n);
  for (let i = 0; i < n - 1; i++) { dx.push(pts[i + 1][0] - pts[i][0]); m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1)); }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${(pts[i][0] + h).toFixed(1)} ${(pts[i][1] + t[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)} ${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`;
  }
  return d;
}
/* The mark each line wears, in the chart, the key and the Show list, so no
   line is told by color alone. */
const SWATCH = {
  line: `<line x1="0" y1="5" x2="26" y2="5" class="c-line"/>`,
  raw: `<line x1="0" y1="5" x2="26" y2="5" class="c-line c-line--raw"/>`,
  marks: `<g class="c-mark"><line x1="9" y1="1" x2="17" y2="9"/><line x1="17" y1="1" x2="9" y2="9"/></g>`,
  best: `<line x1="0" y1="5" x2="26" y2="5" class="c-line c-line--best"/>`,
  last: `<line x1="0" y1="5" x2="26" y2="5" class="c-line c-line--last"/>`,
  usual: `<line x1="0" y1="5" x2="26" y2="5" class="c-ref"/>`,
};
const swatch = (k) => `<svg viewBox="0 0 26 10" aria-hidden="true">${SWATCH[k] || SWATCH.line}</svg>`;

export function chart(host, config) {
  const names = Object.keys(config.views);
  const st = { view: names[0], off: [], compare: "", table: false, groups: {}, ...(kept()[config.id] || {}) };
  if (!names.includes(st.view)) st.view = names[0];
  for (const g of config.groups || []) if (st.groups[g.id] == null) st.groups[g.id] = g.value;
  const save = () => { keep(config.id, { view: st.view, off: st.off, compare: st.compare, table: st.table, groups: st.groups }); };
  let win = null, at = null, drag = null, W = 0, H = 0;

  host.classList.add("chart");
  host.innerHTML = `<div class="chart__bar">
      ${names.length > 1 ? `<div class="seg" role="radiogroup" aria-label="Measured along">${names.map((n) => `<button type="button" role="radio" data-view="${n}">${esc(config.views[n].label)}</button>`).join("")}</div>` : ""}
      <span class="grow"></span>
      <div class="pop"><button type="button" class="btn pop__btn" aria-haspopup="true" aria-expanded="false" data-show>Show</button><div class="pop__list" hidden></div></div>
      ${config.table === false ? "" : `<button type="button" class="btn" aria-pressed="false" data-table>Table</button>`}
    </div>
    <div class="chart__plot" tabindex="0" role="slider" aria-label="${esc(config.label)}"><svg aria-hidden="true"></svg></div>
    <div class="chart__tablebox" hidden></div>
    <div class="chart__over" hidden><div class="over"><svg preserveAspectRatio="none" aria-hidden="true"></svg><div class="over__win"></div><button type="button" class="over__h" role="slider" data-h="0" aria-label="Start of the stretch shown"></button><button type="button" class="over__h" role="slider" data-h="1" aria-label="End of the stretch shown"></button></div><button type="button" class="btn" data-whole hidden>Whole run</button></div>
    <p class="chart__read" data-read></p>
    <ul class="chart__key" data-key></ul>`;
  const $ = (s) => host.querySelector(s);
  const plot = $(".chart__plot"), svg = plot.querySelector("svg"), read = $("[data-read]"), list = $(".pop__list"), showBtn = $("[data-show]");
  const over = $(".chart__over"), strip = over.querySelector(".over"), tableBox = $(".chart__tablebox");

  const view = () => {
    const v = config.views[st.view];
    return typeof v === "function" ? v(st.groups) : v;
  };
  const on = (id) => !st.off.includes(id);
  const say = (v, d) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const span = (v) => win || [0, v.xs.length - 1];

  /* What stands at one place, as words: the readout, the slider's value
     and a row of the table all come from here. */
  function figures(v, i) {
    const out = [];
    for (const s of v.series) {
      if (!on(s.id) || s.ys[i] == null) continue;
      if (s.kind === "marks") { if (s.ys[i]) out.push([s.name, `${s.ys[i]}`]); } else out.push([s.name, say(s.ys[i], v.digits || 0)]);
    }
    const c = (v.compare || []).find((x) => x.id === st.compare);
    if (c && c.ys[i] != null) out.push([c.name, say(c.ys[i], v.digits || 0)]);
    return out;
  }

  function draw() {
    const v = view(), box = plot.getBoundingClientRect();
    W = Math.max(200, Math.round(box.width)); H = Math.round(box.height);
    const [a, b] = span(v), L = 40, R = 12, T = 10, B = 24;
    const lines = v.series.filter((s) => s.kind !== "marks" && on(s.id));
    const cmp = (v.compare || []).find((x) => x.id === st.compare);
    const refs = (v.refs || []).filter((r) => on(r.id));
    let top = 1, low = Infinity;
    for (const s of [...lines, ...(cmp ? [cmp] : [])]) for (let i = a; i <= b; i++) if (s.ys[i] != null) { top = Math.max(top, s.ys[i]); low = Math.min(low, s.ys[i]); }
    for (const r of refs) { top = Math.max(top, r.value); low = Math.min(low, r.value); }
    /* From zero unless the view says the figures sit in a narrow band
       (accuracy), where a line from zero would be flat. */
    const floor = v.fromZero === false && low < Infinity ? low : 0;
    const step = niceStep(top - floor || 1, H > 180 ? 4 : 3);
    const y0 = v.fromZero === false ? Math.floor(floor / step) * step : 0, y1 = Math.ceil(top / step) * step || step;
    const x = (i) => L + ((i - a) / Math.max(1, b - a)) * (W - L - R), y = (val) => T + (1 - (val - y0) / (y1 - y0)) * (H - T - B);
    let h = "";
    for (let t = y0; t <= y1 + 1e-9; t += step) h += `<line class="c-grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${say(t, step < 1 ? 1 : 0)}</text>`;
    h += `<line class="c-axis" x1="${L}" x2="${W - R}" y1="${y(y0)}" y2="${y(y0)}"/>`;
    /* As many labels along the foot as fit without touching: none is cut. */
    const most = Math.max(2, Math.min(8, Math.floor((W - L - R) / 64))), xstep = Math.max(1, niceStep(b - a, most));
    const off = v.offset || 0;
    for (let i = Math.ceil((a + off) / xstep) * xstep - off; i <= b; i += xstep) if (i >= a) h += `<text x="${x(i)}" y="${H - 6}" text-anchor="${x(i) > W - R - 18 ? "end" : "middle"}">${esc(v.tickX(v.xs[i]))}</text>`;
    for (const r of refs) h += `<line class="c-ref${r.id === "best" ? " c-ref--best" : ""}" x1="${L}" x2="${W - R}" y1="${y(r.value)}" y2="${y(r.value)}"/>`;
    const path = (s) => { const pts = []; for (let i = a; i <= b; i++) if (s.ys[i] != null) pts.push([x(i), y(s.ys[i])]); return smooth(pts); };
    if (cmp) h += `<path class="c-line c-line--${cmp.id}" d="${path(cmp)}"/>`;
    for (const s of lines) h += `<path class="c-line${s.kind === "raw" ? " c-line--raw" : ""}" d="${path(s)}"/>`;
    if (v.dots) { const s = lines[0]; if (s) for (let i = a; i <= b; i++) if (s.ys[i] != null && (b - a <= 40 || i === v.nowAt)) h += `<circle class="c-dot${i === v.nowAt ? " c-dot--now" : ""}" cx="${x(i)}" cy="${y(s.ys[i])}" r="${i === v.nowAt ? 5 : 3}"/>`; }
    const marks = v.series.find((s) => s.kind === "marks" && on(s.id)), ride = v.series.find((s) => s.kind === "raw") || v.series[0];
    if (marks) for (let i = a; i <= b; i++) if (marks.ys[i]) { const cx = x(i), cy = clamp(y(ride.ys[i] == null ? y0 : ride.ys[i]), T + 5, H - B - 5); h += `<g class="c-mark"><line x1="${cx - 4}" y1="${cy - 4}" x2="${cx + 4}" y2="${cy + 4}"/><line x1="${cx + 4}" y1="${cy - 4}" x2="${cx - 4}" y2="${cy + 4}"/></g>`; }
    if (drag && drag.sel) h += `<rect class="c-select" x="${Math.min(drag.x0, drag.x1)}" y="${T}" width="${Math.abs(drag.x1 - drag.x0)}" height="${H - T - B}"/>`;
    if (at != null && at >= a && at <= b) {
      h += `<line class="c-cursor" x1="${x(at)}" x2="${x(at)}" y1="${T}" y2="${H - B}"/>`;
      for (const s of lines) if (s.ys[at] != null) h += `<circle class="c-pick" cx="${x(at)}" cy="${y(s.ys[at])}" r="4.5"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = h;
    plot._x = x; plot._inv = (px) => clamp(Math.round(a + ((px - L) / (W - L - R)) * (b - a)), a, b);

    /* The words under it. */
    const figs = at == null ? null : figures(v, at);
    read.innerHTML = at == null
      ? `<span class="muted">${esc(v.hint || "Point at the chart, or use the arrow keys, to read any place in it.")}</span>`
      : `<b>${esc(v.sayX(v.xs[at]))}</b>${figs.map(([n, f]) => `  ·  ${esc(n)} <b>${esc(f)}</b>`).join("")}${v.unit && figs.length ? ` ${esc(v.unit)}` : ""}`;
    plot.setAttribute("aria-valuemin", a); plot.setAttribute("aria-valuemax", b); plot.setAttribute("aria-valuenow", at == null ? a : at);
    plot.setAttribute("aria-valuetext", at == null ? v.summary || "" : `${v.sayX(v.xs[at])}: ${figs.map(([n, f]) => `${n} ${f}`).join(", ")}`);
    $("[data-key]").innerHTML = [...v.series.filter((s) => on(s.id)).map((s) => [s.kind, s.name]), ...refs.map((r) => [r.id === "best" ? "best" : "usual", `${r.name} ${say(r.value, v.digits || 0)}`]), ...(cmp ? [[cmp.id, cmp.name]] : [])].map(([k, n]) => `<li>${swatch(k)}${esc(n)}</li>`).join("");

    /* The strip: only where there is enough to look closer at. */
    const long = v.xs.length > 30 && !st.table;
    over.hidden = !long;
    if (long) {
      const n = v.xs.length - 1, s = v.series.find((q) => q.kind !== "marks"), max = Math.max(...s.ys.filter((q) => q != null));
      strip.querySelector("svg").setAttribute("viewBox", "0 0 100 28");
      strip.querySelector("svg").innerHTML = `<path class="over__line" vector-effect="non-scaling-stroke" d="${s.ys.map((q, i) => `${i ? "L" : "M"}${((i / n) * 100).toFixed(2)} ${(26 - ((q || 0) / max) * 24).toFixed(1)}`).join("")}"/>`;
      const wn = strip.querySelector(".over__win"), hs = strip.querySelectorAll(".over__h");
      wn.style.left = `${(a / n) * 100}%`; wn.style.width = `${((b - a) / n) * 100}%`;
      [a, b].forEach((val, k) => { hs[k].style.left = `${(val / n) * 100}%`; hs[k].setAttribute("aria-valuemin", 0); hs[k].setAttribute("aria-valuemax", n); hs[k].setAttribute("aria-valuenow", val); hs[k].setAttribute("aria-valuetext", v.sayX(v.xs[val])); });
      $("[data-whole]").hidden = !win;
    }
    host.querySelectorAll("[data-view]").forEach((bt) => bt.setAttribute("aria-checked", String(bt.dataset.view === st.view)));

    /* The same figures as a table: the stretch shown, a row for each place. */
    const tb = $("[data-table]");
    if (tb) tb.setAttribute("aria-pressed", String(st.table));
    plot.hidden = st.table; read.hidden = st.table; tableBox.hidden = !st.table;
    if (st.table) {
      const cols = [{ id: "x", name: v.xName, text: (r) => v.tickX(v.xs[r.i]), value: (r) => r.i }, ...v.series.filter((s) => on(s.id)).map((s) => ({ id: s.id, name: s.name, text: (r) => (s.ys[r.i] == null ? "" : s.kind === "marks" ? String(s.ys[r.i]) : say(s.ys[r.i], v.digits || 0)), value: (r) => s.ys[r.i] ?? -1 })), ...(cmp ? [{ id: cmp.id, name: cmp.name, text: (r) => (cmp.ys[r.i] == null ? "" : say(cmp.ys[r.i], v.digits || 0)), value: (r) => cmp.ys[r.i] ?? -1 }] : [])];
      const rows = []; for (let i = a; i <= b; i++) rows.push({ i, now: i === v.nowAt });
      tableBox.innerHTML = "";
      table(tableBox, { caption: `${config.label}${v.unit ? `, in ${v.unit}` : ""}`, columns: cols, rows, sort: v.tableSort || { by: "x", dir: "asc" } });
    }
  }

  /* The Show list: a switch for each line, then one choice in each group. */
  function drawList() {
    const v = view();
    const sw = (id, kind, name) => `<button type="button" class="pop__item" role="menuitemcheckbox" aria-checked="${on(id)}" data-line="${id}">${swatch(kind)}<span>${esc(name)}</span><i class="sw"></i></button>`;
    let h = v.series.map((s) => sw(s.id, s.kind, s.name)).join("") + (v.refs || []).map((r) => sw(r.id, r.id === "best" ? "best" : "usual", r.name)).join("");
    if ((v.compare || []).length) h += `<p class="pop__head">Compare with</p>` + [{ id: "", name: "Nothing" }, ...v.compare].map((c) => `<button type="button" class="pop__item" role="menuitemradio" aria-checked="${st.compare === c.id}" data-compare="${c.id}">${c.id ? swatch(c.id) : `<svg viewBox="0 0 26 10" aria-hidden="true"></svg>`}<span>${esc(c.name)}</span><i class="rd"></i></button>`).join("");
    for (const g of config.groups || []) h += `<p class="pop__head">${esc(g.name)}</p>` + g.options.map(([val, n]) => `<button type="button" class="pop__item" role="menuitemradio" aria-checked="${String(st.groups[g.id]) === String(val)}" data-group="${g.id}" data-val="${val}"><span>${esc(n)}</span><i class="rd"></i></button>`).join("");
    list.setAttribute("role", "menu");
    list.innerHTML = h;
  }
  const openList = (o) => { list.hidden = !o; showBtn.setAttribute("aria-expanded", String(o)); if (o) { drawList(); list.querySelector("button").focus(); } };
  showBtn.addEventListener("click", () => openList(list.hidden));
  list.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const sel = b.dataset.line != null ? `[data-line="${b.dataset.line}"]` : b.dataset.compare != null ? `[data-compare="${b.dataset.compare}"]` : `[data-group="${b.dataset.group}"][data-val="${b.dataset.val}"]`;
    if (b.dataset.line) st.off = on(b.dataset.line) ? [...st.off, b.dataset.line] : st.off.filter((q) => q !== b.dataset.line);
    else if (b.dataset.compare != null) st.compare = b.dataset.compare;
    else { st.groups[b.dataset.group] = b.dataset.val; win = null; at = null; }
    save(); drawList(); draw(); (list.querySelector(sel) || list.querySelector("button")).focus();
  });
  list.addEventListener("keydown", (e) => {
    const items = [...list.querySelectorAll("button")], i = items.indexOf(document.activeElement);
    if (e.key === "Escape") { openList(false); showBtn.focus(); } else if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); } else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  document.addEventListener("pointerdown", (e) => { if (!list.hidden && !e.target.closest(".pop") ) openList(false); });

  host.addEventListener("click", (e) => {
    const vb = e.target.closest("[data-view]");
    if (vb) { st.view = vb.dataset.view; win = null; at = null; save(); draw(); return; }
    if (e.target.closest("[data-table]")) { st.table = !st.table; save(); draw(); return; }
    if (e.target.closest("[data-whole]")) { win = null; draw(); plot.focus(); }
  });

  /* Pointing. A finger reads as it drags and the page still scrolls up
     and down; a mouse reads as it moves, and a drag with it picks a
     stretch to look closer at. */
  const px = (e) => e.clientX - plot.getBoundingClientRect().left;
  const pick = (i) => { at = i; draw(); if (config.onPick) config.onPick(view().xs[i], st.view); };
  plot.addEventListener("pointermove", (e) => {
    if (drag) { drag.x1 = px(e); if (Math.abs(drag.x1 - drag.x0) > 6 && e.pointerType === "mouse") drag.sel = true; }
    if (!drag || !drag.sel) pick(plot._inv(px(e))); else draw();
  });
  plot.addEventListener("pointerdown", (e) => { drag = { x0: px(e), x1: px(e), sel: false }; if (e.pointerType === "mouse") plot.setPointerCapture(e.pointerId); pick(plot._inv(px(e))); });
  const up = () => {
    if (drag && drag.sel) { const i0 = plot._inv(Math.min(drag.x0, drag.x1)), i1 = plot._inv(Math.max(drag.x0, drag.x1)); if (i1 - i0 >= 2) { win = [i0, i1]; at = null; } }
    drag = null; draw();
  };
  plot.addEventListener("pointerup", up); plot.addEventListener("pointercancel", up);
  plot.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !drag && document.activeElement !== plot) { at = null; draw(); } });
  plot.addEventListener("dblclick", () => { win = null; draw(); });

  function zoom(f) {
    const v = view(), n = v.xs.length - 1, [a, b] = span(v), c = at == null ? (a + b) / 2 : at, half = Math.max(2, ((b - a) / 2) * f);
    let lo = Math.round(c - half), hi = Math.round(c + half);
    if (lo < 0) { hi -= lo; lo = 0; } if (hi > n) { lo -= hi - n; hi = n; }
    lo = Math.max(0, lo); win = lo === 0 && hi === n ? null : [lo, hi];
    draw();
  }
  plot.addEventListener("keydown", (e) => {
    const v = view(), [a, b] = span(v), move = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key];
    if (move) { e.preventDefault(); pick(clamp((at == null ? (move > 0 ? a - 1 : b + 1) : at) + move, a, b)); }
    else if (e.key === "Home") { e.preventDefault(); pick(a); } else if (e.key === "End") { e.preventDefault(); pick(b); }
    else if (e.key === "+" || e.key === "=") zoom(0.5); else if (e.key === "-") zoom(2);
    else if (e.key === "0") { win = null; draw(); } else if (e.key === "Escape") { at = null; draw(); }
  });

  /* The strip's handles: each a slider, by pointer or by arrow keys. */
  const setEdge = (k, val) => {
    const v = view(), n = v.xs.length - 1, [a, b] = span(v);
    const next = k === 0 ? [clamp(val, 0, b - 2), b] : [a, clamp(val, a + 2, n)];
    win = next[0] === 0 && next[1] === n ? null : next; at = null; draw();
  };
  strip.querySelectorAll(".over__h").forEach((hd) => {
    const k = Number(hd.dataset.h);
    hd.addEventListener("pointerdown", (e) => { hd.setPointerCapture(e.pointerId); hd._on = true; });
    hd.addEventListener("pointermove", (e) => { if (!hd._on) return; const r = strip.getBoundingClientRect(), n = view().xs.length - 1; setEdge(k, Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * n)); });
    hd.addEventListener("pointerup", () => { hd._on = false; });
    hd.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key]; if (!d) return;
      e.preventDefault(); setEdge(k, span(view())[k] + d); strip.querySelectorAll(".over__h")[k].focus();
    });
  });

  new ResizeObserver(() => draw()).observe(plot);
  draw();
  return { setAt: (i) => { at = i; draw(); }, redraw: draw };
}
