/* The second half of a results card: what the run looked like second
   by second, what happened to each character, and each word with its
   own speed. Drawn from the keystroke log by engine/metrics.js, so the
   practice page and the /r/ replay page show the same three things
   from the same walk, and neither needs the engine to have run.

   Nothing here is stored. The four character counts the recorder
   keeps per session come from the same analyseRun call the practice
   page makes before it draws this, so a card and its history row
   cannot disagree.

   d3 draws the chart when it loads (stats/d3-loader.js, one lazy
   import shared by every chart on the site); when it does not, which
   is the offline case for an installed copy, the same chart is drawn
   with straight segments and hand-made ticks rather than not at all.
   The scales are tiny and the shape is the same either way. */

import { analyseRun } from "../engine/metrics.js";
import { loadD3 } from "./d3-loader.js";
import { htmlEscape } from "../util/dom.js";

/* The chart is drawn at the width its box actually has, measured at
   draw time, rather than stretched from a fixed viewBox: stretching
   squeezes the tick labels at phone width. A resize redraws it. */
const PAD = { l: 40, r: 40, t: 14, b: 26 };
function sizeOf(svg) {
  const r = svg.getBoundingClientRect();
  return { W: Math.max(300, Math.round(r.width) || 640), H: Math.max(120, Math.round(r.height) || 200) };
}

export function mountRunDetail(host, input) {
  if (!host) return null;
  const keylog = input && input.keylog;
  const target = input && input.target;
  if (!Array.isArray(keylog) || !keylog.length || !target) { host.hidden = true; return null; }
  const run = analyseRun(keylog, target, { ms: input.ms, prefs: input.prefs, locale: input.locale, smooth: 3 });
  host.hidden = false;
  host.classList.add("run-detail");
  host.innerHTML = `
    <p class="run-detail__chars" data-run-chars data-tip="How the text stood when the run ended: right, wrong, letters that ran past the end of a word, and letters the caret skipped. A letter you fixed counts as correct here; accuracy is where it shows.">
      <span class="run-detail__chars-label">characters</span>
      <span class="run-detail__stat run-detail__stat--correct"><strong data-chars="correct">${run.chars.correct}</strong> correct</span>
      <span class="run-detail__stat run-detail__stat--incorrect"><strong data-chars="incorrect">${run.chars.incorrect}</strong> incorrect</span>
      <span class="run-detail__stat run-detail__stat--extra"><strong data-chars="extra">${run.chars.extra}</strong> extra</span>
      <span class="run-detail__stat run-detail__stat--missed"><strong data-chars="missed">${run.chars.missed}</strong> missed</span>
    </p>
    <figure class="run-detail__figure" data-run-chart>
      <div class="run-detail__chart" tabindex="0" role="img" aria-label="${htmlEscape(chartLabel(run))}" data-tip="Speed second by second. The solid line is net wpm so far, the dashed line is the raw pace of each second, and a cross marks a second with a wrong key. Hover, or focus and use the arrow keys, to read a second.">
        <svg aria-hidden="true"></svg>
        <output class="run-detail__readout" aria-live="polite"></output>
      </div>
      <figcaption class="run-detail__legend">
        <span class="run-detail__key run-detail__key--wpm">wpm</span>
        <span class="run-detail__key run-detail__key--raw">raw</span>
        <span class="run-detail__key run-detail__key--err">errors</span>
      </figcaption>
    </figure>
    ${run.words.length ? `<ol class="run-words" data-run-words aria-label="Each word, tinted by how fast it was typed">${run.words.map(wordHtml).join("")}</ol>` : ""}
  `;
  const chartEl = host.querySelector("[data-run-chart] .run-detail__chart");
  /* /r/ promises to run no script from any host but its own, because
     its URL fragment holds what somebody typed (see tooltips.js for
     the same rule). base.njk marks such a page on <body>; on it, and
     for any caller that says d3: false, the chart is drawn by hand.
     It is the same chart. */
  const useD3 = input.d3 !== false && !(document.body && document.body.dataset.noThirdParty !== undefined);
  drawChart(chartEl, run.series, useD3);
  let timer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (host.isConnected) drawChart(chartEl, run.series, useD3); }, 150);
  });
  return run;
}

function chartLabel(run) {
  const s = run.series;
  const peak = Math.round(Math.max(0, ...s.burst));
  const errs = s.errors.reduce((a, b) => a + b, 0);
  return `Speed over ${s.seconds} seconds: finished at ${Math.round(run.wpm)} wpm, fastest second ${peak} raw, ${errs} wrong ${errs === 1 ? "key" : "keys"}.`;
}

/* One word of the strip. The tint is a 0..1 share of the fastest word
   in the run, handed to CSS as a custom property so every theme mixes
   its own accent into it; a word with no burst (the one the run ended
   inside) sits at zero. The tooltip is the only place the typed
   characters appear, and only for a word that had an error, because
   "the" typed as "the" needs no explanation. */
function wordHtml(w, i, all) {
  const max = all.reduce((m, x) => Math.max(m, x.burst || 0), 0);
  const t = w.burst && max ? Math.max(0.08, w.burst / max) : 0;
  const cls = ["run-words__word"];
  if (w.errors) cls.push("run-words__word--err");
  if (w.partial) cls.push("run-words__word--partial");
  const speed = w.burst ? `${Math.round(w.burst)} wpm` : "not finished";
  const detail = w.errors
    ? `${speed} · ${w.errors} wrong ${w.errors === 1 ? "key" : "keys"} · typed ${JSON.stringify(w.typed)}`
    : speed;
  return `<li><button type="button" class="${cls.join(" ")}" style="--t:${t.toFixed(3)}" data-tip="${htmlEscape(detail)}" aria-label="${htmlEscape(w.word + ": " + detail)}">${htmlEscape(w.word)}</button></li>`;
}

async function drawChart(el, series, useD3) {
  if (!el) return;
  const d3 = useD3 ? await loadD3() : null;
  const svg = el.querySelector("svg");
  if (!svg) return;
  const { W, H } = sizeOf(svg);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const n = series.seconds;
  const yMax = Math.max(10, ...series.wpm, ...series.raw) * 1.08;
  const x = d3 ? d3.scaleLinear().domain([0, n]).range([PAD.l, W - PAD.r]) : linear([0, n], [PAD.l, W - PAD.r]);
  const y = d3 ? d3.scaleLinear().domain([0, yMax]).range([H - PAD.b, PAD.t]) : linear([0, yMax], [H - PAD.b, PAD.t]);
  const ticksY = d3 ? y.ticks(4) : niceTicks(yMax, 4);
  const ticksX = tickSeconds(n);
  const pts = (arr) => arr.map((v, i) => [x(i + 1), y(v)]);
  const path = d3
    ? d3.line().curve(d3.curveMonotoneX)
    : (p) => p.map(([px, py], i) => (i ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1)).join(" ");

  const parts = [];
  for (const tv of ticksY) {
    const ty = y(tv);
    parts.push(`<line class="chart__axis" x1="${PAD.l}" x2="${W - PAD.r}" y1="${ty}" y2="${ty}" stroke-dasharray="2,4" stroke-opacity=".3"></line>`);
    parts.push(`<text class="chart__tick" x="${PAD.l - 6}" y="${ty + 3}" text-anchor="end">${tv}</text>`);
  }
  for (const tv of ticksX) {
    parts.push(`<text class="chart__tick" x="${x(tv)}" y="${H - PAD.b + 16}" text-anchor="middle">${tv}s</text>`);
  }
  parts.push(`<line class="chart__axis" x1="${PAD.l}" x2="${W - PAD.r}" y1="${H - PAD.b}" y2="${H - PAD.b}"></line>`);
  parts.push(`<path class="run-chart__raw" d="${path(pts(series.raw))}"></path>`);
  parts.push(`<path class="run-chart__wpm" d="${path(pts(series.wpm))}"></path>`);
  series.errors.forEach((e, i) => {
    if (!e) return;
    const cx = x(i + 1), cy = y(series.raw[i]);
    parts.push(`<g class="run-chart__err" transform="translate(${cx} ${cy})"><line x1="-4" y1="-4" x2="4" y2="4"></line><line x1="-4" y1="4" x2="4" y2="-4"></line></g>`);
  });
  parts.push(`<line class="run-chart__cursor" x1="0" x2="0" y1="${PAD.t}" y2="${H - PAD.b}" hidden></line>`);
  svg.innerHTML = parts.join("");
  el._runChart = { x, W, n };
  if (!el._runWired) { el._runWired = true; wireReadout(el, svg, series); }
}

/* Reading a second off the chart: the pointer picks the nearest
   second, and once the chart has focus the arrow keys walk them. Home
   and End jump. The readout is a live region, so a screen reader
   hears the same sentence a sighted reader sees. */
function wireReadout(el, svg, series) {
  const out = el.querySelector(".run-detail__readout");
  const n = series.seconds;
  const cursorEl = () => svg.querySelector(".run-chart__cursor");
  let at = -1;
  const show = (i) => {
    const cursor = cursorEl();
    const x = el._runChart.x;
    if (i < 0 || i >= n) { at = -1; out.textContent = ""; if (cursor) cursor.setAttribute("hidden", ""); return; }
    at = i;
    const e = series.errors[i];
    out.textContent = `${i + 1}s: ${Math.round(series.wpm[i])} wpm, ${Math.round(series.burst[i])} raw${e ? `, ${e} wrong ${e === 1 ? "key" : "keys"}` : ""}`;
    if (!cursor) return;
    cursor.removeAttribute("hidden");
    cursor.setAttribute("x1", x(i + 1));
    cursor.setAttribute("x2", x(i + 1));
  };
  el.addEventListener("pointermove", (ev) => {
    const r = svg.getBoundingClientRect();
    const W = el._runChart.W;
    const px = ((ev.clientX - r.left) / r.width) * W;
    const sec = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * n);
    show(Math.max(0, Math.min(n - 1, sec - 1)));
  });
  el.addEventListener("pointerleave", () => { if (document.activeElement !== el) show(-1); });
  el.addEventListener("keydown", (ev) => {
    const k = ev.key;
    let next = null;
    if (k === "ArrowRight" || k === "ArrowUp") next = Math.min(n - 1, at + 1);
    else if (k === "ArrowLeft" || k === "ArrowDown") next = Math.max(0, at - 1);
    else if (k === "Home") next = 0;
    else if (k === "End") next = n - 1;
    else if (k === "Escape") next = -1;
    if (next === null) return;
    ev.preventDefault();
    /* The practice page sends any unclaimed key to the typing input
       (engine/input-capture.js, so that typing anywhere starts a run)
       and that would blur the chart on the first arrow. A key the
       chart has used stops here. */
    ev.stopPropagation();
    show(next);
  });
  el.addEventListener("focus", () => { if (at < 0) show(n - 1); });
  el.addEventListener("blur", () => show(-1));
}

function linear(domain, range) {
  const [d0, d1] = domain, [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (v) => r0 + (v - d0) * k;
}

function niceTicks(max, count) {
  const rough = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= rough) || mag * 10;
  const out = [];
  for (let v = 0; v <= max; v += step) out.push(Math.round(v));
  return out;
}

function tickSeconds(n) {
  const step = n <= 12 ? 1 : n <= 30 ? 5 : n <= 60 ? 10 : n <= 180 ? 30 : 60;
  const out = [];
  for (let v = step; v <= n; v += step) out.push(v);
  if (!out.length) out.push(n);
  return out;
}
