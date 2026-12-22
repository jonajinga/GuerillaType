/* The second half of a results card: what the run looked like second
   by second, what happened to each character, and each word with its
   own speed. Drawn from the keystroke log by engine/metrics.js, so the
   practice page and the /r/ replay page show the same three things
   from the same walk, and neither needs the engine to have run.

   Nothing here is stored. The four character counts the recorder
   keeps per session come from the same analyseRun call the practice
   page makes before it draws this, so a card and its history row
   cannot disagree.

   The chart is drawn by hand the moment the card is, with straight
   segments and hand-made ticks, so it is there and can be read at once
   even when the network is slow or gone. When d3 loads
   (stats/d3-loader.js, one lazy import shared by every chart on the
   site) the same chart is drawn again with its smoother curve. A d3
   request that hangs used to leave an empty box that ignored the
   keyboard until the request gave up. The scales are tiny and the
   shape is the same either way. */

import { analyseRun } from "../engine/metrics.js";
import { loadD3 } from "./d3-loader.js";
import { htmlEscape } from "../util/dom.js";
import { speedUnit, speedUnitOf, speedText, speedValue, toUnit, unitValueText, tickText, runWpm } from "../util/speed-unit.js";
import { axisFloor } from "../util/number-look.js";
import { leftIn } from "./accuracy-view.js";
import { dirOfText } from "../engine/text-direction.js";

/* The chart is drawn at the width its box actually has, measured at
   draw time, rather than stretched from a fixed viewBox: stretching
   squeezes the tick labels at phone width. A resize redraws it. */
/* The left side holds the widest tick, "10,000" in wph, uncut. */
const PAD = { l: 48, r: 40, t: 14, b: 26 };
function sizeOf(svg) {
  const r = svg.getBoundingClientRect();
  return { W: Math.max(240, Math.round(r.width) || 640), H: Math.max(80, Math.round(r.height) || 200) };
}

let mounts = 0;

/* `input.slots`, when given, is { chart, chars, words }: three elements
   to draw the three parts into, apart. The practice page's results card
   puts the chart on its first screen and the counts and the words in
   its Details section (plans/app.md, decisions 20 and 23). Without it
   all three go into `host`, one after the other, as on /r/. */
export function mountRunDetail(host, input) {
  const slots = input && input.slots;
  if (!host && !slots) return null;
  const keylog = input && input.keylog;
  const target = input && input.target;
  if (!Array.isArray(keylog) || !keylog.length || !target) { if (host) host.hidden = true; return null; }
  /* The raw line's average, in seconds: three unless the caller asks
     for another (the results card's layout, util/results-layout.js). */
  const smooth = [1, 3, 7].includes(input.smooth) ? input.smooth : 3;
  /* A timed test ends on its bell, and the card, the account service and
     the replay count it so (release 241): a key logged past it is not
     counted, and the run's time is the bell. The caller says the bell
     when it knows it; otherwise a timed run's own length is the bell, so
     the log's rounded gaps, which can put its last key a few
     milliseconds late, never stretch the run and nudge its speed off the
     card's. A run that was stopped early is only as long as it was, and
     reads the same. */
  const timedRun = input.mode === "time" || input.mode === "tape";
  const deadline = Number(input.deadline) > 0 ? Number(input.deadline) : (timedRun && Number(input.ms) > 0 ? Number(input.ms) : 0);
  const run = analyseRun(keylog, target, { ms: input.ms, deadline, prefs: input.prefs, locale: input.locale, mode: input.mode, plainLetters: input.plainLetters, smooth });
  /* Which of its three marks the chart draws: all of them unless the
     caller says otherwise. */
  const lines = { speed: true, raw: true, errors: true, ...(input.lines || {}) };
  /* The reader's own speed unit (util/speed-unit.js): on /r/, whoever
     opened the link, wpm for a new visitor. The run stays in wpm. */
  const unit = speedUnitOf(input.unit || speedUnit());
  const uid = `run-detail-${++mounts}`;
  /* The speed axis from zero (the default), or fitted to the run when
     the person turned Charts start at zero off (util/number-look.js). */
  const fromZero = !(input && input.fromZero === false);
  const n = run.series.seconds;
  /* The chart is a slider over the seconds of the run. A focused
     role="img" never put a screen reader into focus mode, so its arrow
     keys moved the reader's own cursor and never reached the chart, and
     a live region inside an img is not reliably read at all. A slider
     is entered on focus, and its aria-valuetext is read on every move.
     The sentence that sums the run up is its description. The visible
     readout is the same sentence for sighted readers, hidden from
     assistive technology so nothing is said twice. */
  /* The other four count the text as it stood at the end, so a wrong key
     that was backspaced and retyped is gone from them; accuracy and the
     chart's error marks still count it. Fixed is those, the wrong keys
     that no longer stand, so the line accounts for every one (leftIn is
     how Mistakes on the card and in Stats count them). A run that fixed
     none says nothing more, as before. */
  const fixedKeys = run.wrongKeys - leftIn(run.wrongKeys, [run.chars.correct, run.chars.incorrect, run.chars.extra, run.chars.missed]);
  const charsHtml = `
    <p class="run-detail__chars" data-run-chars data-tip="Characters">
      ${slots ? "" : `<span class="run-detail__chars-label">characters</span>`}
      <span class="run-detail__stat run-detail__stat--correct"><strong data-chars="correct">${run.chars.correct}</strong> correct</span>
      <span class="run-detail__stat run-detail__stat--incorrect"><strong data-chars="incorrect">${run.chars.incorrect}</strong> incorrect</span>
      <span class="run-detail__stat run-detail__stat--extra"><strong data-chars="extra">${run.chars.extra}</strong> extra</span>
      <span class="run-detail__stat run-detail__stat--missed"><strong data-chars="missed">${run.chars.missed}</strong> missed</span>
      ${fixedKeys > 0 ? `<span class="run-detail__stat run-detail__stat--fixed"><strong data-chars="fixed">${fixedKeys}</strong> fixed</span>` : ""}
    </p>${slots || !(run.cleanStretch > 0) ? "" : `
    <p class="run-detail__clean" data-run-clean>Longest stretch without a mistake: <strong>${run.cleanStretch}</strong> ${run.cleanStretch === 1 ? "character" : "characters"}.</p>`}`;
  const chartHtml = `
    <figure class="run-detail__figure" data-run-chart>
      <div class="run-detail__chart" tabindex="0" role="slider" aria-label="Speed per second" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${n}" aria-describedby="${uid}-sum" data-tip="Speed per second">
        <svg aria-hidden="true"></svg>
        <output class="run-detail__readout" aria-hidden="true"></output>
      </div>
      <p class="visually-hidden" id="${uid}-sum">${htmlEscape(chartLabel(run, unit))}</p>
      <figcaption class="run-detail__legend">
        ${lines.speed ? `<span class="run-detail__key run-detail__key--wpm">${unit}</span>` : ""}
        ${lines.raw ? `<span class="run-detail__key run-detail__key--raw">raw</span>` : ""}
        ${lines.errors ? `<span class="run-detail__key run-detail__key--err">errors</span>` : ""}
      </figcaption>
    </figure>`;
  const rtl = dirOfText(Array.isArray(target) ? target.join(" ") : target) === "rtl";
  const wordsHtml = run.words.length ? `
    <ol class="run-words" data-run-words${rtl ? ` dir="rtl"` : ""} aria-label="Each word, tinted by how fast it was typed. Use the arrow keys to move between words.">${run.words.map((w, i, all) => wordHtml(w, i, all, unit)).join("")}</ol>
    <p class="run-words__detail" data-run-word-detail aria-live="polite"${noTips() ? "" : " hidden"}>${htmlEscape(WORD_HINT)}</p>` : "";
  if (slots) {
    for (const [el, html] of [[slots.chars, charsHtml], [slots.chart, chartHtml], [slots.words, wordsHtml]]) {
      if (!el) continue;
      el.innerHTML = html;
      el.hidden = !html;
    }
  } else {
    host.hidden = false;
    host.classList.add("run-detail");
    host.innerHTML = charsHtml + chartHtml + wordsHtml;
  }
  /* What the listeners below watch for leaving the page: the chart's
     own box when the parts were drawn apart. */
  const anchor = slots ? (slots.chart || slots.words || slots.chars) : host;
  const chartEl = slots
    ? (slots.chart ? slots.chart.querySelector("[data-run-chart] .run-detail__chart") : null)
    : host.querySelector("[data-run-chart] .run-detail__chart");
  /* /r/ promises to run no script from any host but its own, because
     its URL fragment holds what somebody typed (see tooltips.js for
     the same rule). base.njk marks such a page on <body>; on it, and
     for any caller that says d3: false, the chart stays hand-drawn.
     It is the same chart. */
  const useD3 = input.d3 !== false && !(document.body && document.body.dataset.noThirdParty !== undefined);
  let d3 = null;
  /* The chart draws and reads the series in the unit. */
  const series = inUnitSeries(run.series, unit);
  if (chartEl) {
    chartEl._lines = lines;
    drawChart(chartEl, series, null, fromZero);
    wireReadout(chartEl, series);
    if (useD3) {
      loadD3().then((mod) => {
        if (!mod || !anchor.isConnected) return;
        d3 = mod;
        drawChart(chartEl, series, d3, fromZero);
      }).catch(() => {});
    }
  }
  wireWords(slots ? slots.words : host);
  /* One listener per mount, and it takes itself off once its card has
     left the page: practice draws a fresh card for every run, and a
     listener that stayed held the old card and its run in memory and
     set a timer for every one of them on every resize. */
  let timer = 0;
  const onResize = () => {
    if (!anchor.isConnected) { window.removeEventListener("resize", onResize); return; }
    clearTimeout(timer);
    timer = setTimeout(() => { if (anchor.isConnected && chartEl) drawChart(chartEl, series, d3, fromZero); }, 150);
  };
  if (chartEl) window.addEventListener("resize", onResize);
  return run;
}

const WORD_HINT = "Point at a word, or tab to the words and use the arrow keys, to see how fast it was typed.";

function chartLabel(run, unit) {
  const s = run.series;
  const peak = speedValue(Math.max(0, ...s.burst), unit);
  const errs = s.errors.reduce((a, b) => a + b, 0);
  return `Speed over ${s.seconds} seconds: finished at ${speedText(runWpm(run), unit)}, fastest second ${peak} raw, ${errs} wrong ${errs === 1 ? "key" : "keys"}.`;
}

/* The series with its speeds in a unit, for the chart and its readout;
   `unit` rides along for the readout's text. */
function inUnitSeries(series, unit) {
  return { ...series, unit, wpm: series.wpm.map((v) => toUnit(v, unit)), raw: series.raw.map((v) => toUnit(v, unit)) };
}

/* One word of the strip. The tint is a 0..1 share of the fastest word
   in the run, handed to CSS as a custom property so every theme mixes
   its own accent into it; a word with no burst (the one the run ended
   inside) sits at zero. Its speed, and what was typed when it had an
   error, is in the word's own name and in its tooltip, which a tap
   opens on a phone, like the keys that slowed you down (the owner's
   request of 1 November 2026). /r/ draws no tooltips (it runs no
   script it does not need), so there the same words show in a line
   under the strip instead (wireWords).

   Each word is a button whose action is to show that detail, and the
   strip is ONE tab stop: the first word takes the tab, the arrow keys
   move along the rest. Seventy words used to be seventy tab stops in
   front of the card's own buttons. */
function wordHtml(w, i, all, unit) {
  const max = all.reduce((m, x) => Math.max(m, x.burst || 0), 0);
  const t = w.burst && max ? Math.max(0.08, w.burst / max) : 0;
  const cls = ["run-words__word"];
  if (w.errors) cls.push("run-words__word--err");
  /* A mistake put right has a mark of its own, apart from one left in. */
  if (w.errors && w.typed === w.word) cls.push("run-words__word--fixed");
  if (w.partial) cls.push("run-words__word--partial");
  const detail = wordDetail(w, unit);
  const whole = `${apart(w.word)}: ${detail}`;
  const said = htmlEscape(whole);
  /* data-tip-touch: the word's only job is to show this, so a tap opens
     it on a touch screen, as for any element that is not a control.
     data-tip-quiet: its name already says it, so the tooltip is not
     read a second time. */
  /* A tooltip's text is read as HTML, and a word left wrong holds what
     was typed, which may hold a "<": escaped once more for that. */
  const tip = noTips() ? "" : ` data-tip="${htmlEscape(htmlEscape(whole))}" data-tip-touch data-tip-quiet`;
  return `<li><button type="button" class="${cls.join(" ")}" style="--t:${t.toFixed(3)}" tabindex="${i === 0 ? 0 : -1}" data-detail="${said}" aria-label="${said}"${tip}>${htmlEscape(w.word)}</button></li>`;
}
/* A word written from the right, set apart from the sentence about it, so
   it does not turn the figures after it around. */
function apart(word) {
  return dirOfText(word) === "rtl" ? `\u2068${word}\u2069` : word;
}
/* "59 wpm", "59 wpm, 1 wrong key, fixed", or, when the word was left
   wrong, "59 wpm, 1 wrong key: typed "actualy"", in the reader's unit. */
function wordDetail(w, unit) {
  const speed = w.burst ? speedText(w.burst, unit) : "not finished";
  const keys = `${w.errors} wrong ${w.errors === 1 ? "key" : "keys"}`;
  /* Two words with no space between them have no speed of their own, and
     neither has a word left before its end (metrics.js, `how`). */
  const run = w.how === "joined" ? "no space after it" : w.how === "after" ? "no space before it" : "";
  if (run) return `${run}${w.errors ? `, ${keys}` : ""}${w.typed === w.word ? "" : `: typed ${apart(JSON.stringify(w.typed))}`}`;
  if (w.how === "early" || w.how === "stray") return `${keys}: typed ${apart(JSON.stringify(w.typed))}`;
  if (!w.errors) return speed;
  return w.typed === w.word ? `${speed}, ${keys}, fixed` : `${speed}, ${keys}: typed ${apart(JSON.stringify(w.typed))}`;
}
/* /r/ refuses every script it does not need, tooltips included. */
function noTips() {
  try { return !!(document.body && document.body.dataset.noThirdParty !== undefined); } catch { return false; }
}

function wireWords(host) {
  if (!host) return;
  const list = host.querySelector("[data-run-words]");
  const out = host.querySelector("[data-run-word-detail]");
  if (!list || !out) return;
  const words = () => [...list.querySelectorAll(".run-words__word")];
  const say = (btn) => { out.textContent = btn ? btn.dataset.detail : WORD_HINT; };
  const moveTo = (btn) => {
    if (!btn) return;
    for (const b of words()) b.tabIndex = b === btn ? 0 : -1;
    btn.focus();
  };
  list.addEventListener("pointerover", (ev) => { const b = ev.target.closest(".run-words__word"); if (b) say(b); });
  list.addEventListener("focusin", (ev) => { const b = ev.target.closest(".run-words__word"); if (b) say(b); });
  list.addEventListener("click", (ev) => { const b = ev.target.closest(".run-words__word"); if (b) { say(b); moveTo(b); } });
  list.addEventListener("keydown", (ev) => {
    const all = words();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    let j = null;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") j = Math.min(all.length - 1, i + 1);
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") j = Math.max(0, i - 1);
    else if (ev.key === "Home") j = 0;
    else if (ev.key === "End") j = all.length - 1;
    if (j === null) return;
    ev.preventDefault();
    /* As on the chart: the practice page sends unclaimed keys to the
       typing input (engine/input-capture.js), which would take the
       focus away on the first arrow. */
    ev.stopPropagation();
    moveTo(all[j]);
  });
}

/* Draw (or redraw) the chart. `d3` is the module or null; null draws
   the same chart with straight segments and hand-made ticks. Always
   synchronous, so the chart is never an empty box waiting on the
   network. */
function drawChart(el, series, d3, fromZero = true) {
  if (!el) return;
  const svg = el.querySelector("svg");
  if (!svg) return;
  const { W, H } = sizeOf(svg);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const n = series.seconds;
  const lines = el._lines || { speed: true, raw: true, errors: true };
  /* The scale fits the lines drawn; crosses alone sit on the raw pace. */
  const drawn = [...(lines.speed ? series.wpm : []), ...(lines.raw || !lines.speed ? series.raw : [])];
  const yMax = Math.max(toUnit(10, series.unit), ...drawn) * 1.08;
  const yMin = axisFloor(drawn, fromZero);
  el.setAttribute("data-axis-min", String(yMin));
  const x = d3 ? d3.scaleLinear().domain([0, n]).range([PAD.l, W - PAD.r]) : linear([0, n], [PAD.l, W - PAD.r]);
  const y = d3 ? d3.scaleLinear().domain([yMin, yMax]).range([H - PAD.b, PAD.t]) : linear([yMin, yMax], [H - PAD.b, PAD.t]);
  const ticksY = d3 ? y.ticks(4) : niceTicks(yMin, yMax, 4);
  const ticksX = tickSeconds(n, W - PAD.l - PAD.r);
  const pts = (arr) => arr.map((v, i) => [x(i + 1), y(v)]);
  const path = d3
    ? d3.line().curve(d3.curveMonotoneX)
    : (p) => p.map(([px, py], i) => (i ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1)).join(" ");

  const parts = [];
  for (const tv of ticksY) {
    const ty = y(tv);
    parts.push(`<line class="chart__axis" x1="${PAD.l}" x2="${W - PAD.r}" y1="${ty}" y2="${ty}" stroke-dasharray="2,4" stroke-opacity=".3"></line>`);
    parts.push(`<text class="chart__tick" x="${PAD.l - 6}" y="${ty + 3}" text-anchor="end">${tickText(tv)}</text>`);
  }
  for (const tv of ticksX) {
    parts.push(`<text class="chart__tick" x="${x(tv)}" y="${H - PAD.b + 16}" text-anchor="middle">${secondsLabel(tv)}</text>`);
  }
  parts.push(`<line class="chart__axis" x1="${PAD.l}" x2="${W - PAD.r}" y1="${H - PAD.b}" y2="${H - PAD.b}"></line>`);
  if (lines.raw) parts.push(`<path class="run-chart__raw" d="${path(pts(series.raw))}"></path>`);
  /* From the first second that ends a whole word. A word counts when it is
     whole, so the seconds before it are not a speed of nothing. */
  const from = Math.max(0, series.wpm.findIndex((v) => v > 0));
  if (lines.speed) parts.push(`<path class="run-chart__wpm" d="${path(pts(series.wpm).slice(from))}"></path>`);
  for (const i of lines.errors ? crossesOf(series.errors) : []) {
    const cx = x(i + 1), cy = y(series.raw[i]);
    parts.push(`<g class="run-chart__err" transform="translate(${cx} ${cy})"><line x1="-4" y1="-4" x2="4" y2="4"></line><line x1="-4" y1="4" x2="4" y2="-4"></line></g>`);
  }
  const at = el._runAt >= 0 ? el._runAt : -1;
  parts.push(`<line class="run-chart__cursor" x1="${at >= 0 ? x(at + 1) : 0}" x2="${at >= 0 ? x(at + 1) : 0}" y1="${PAD.t}" y2="${H - PAD.b}"${at >= 0 ? "" : " hidden"}></line>`);
  svg.innerHTML = parts.join("");
  el._runChart = { x, W, n };
}

/* The seconds that get a cross. In a run of over half a minute the crosses hid
   the line under them, so there is one for every five seconds that had a
   mistake, at the second that had the most; the readout still says each
   second's own. */
export function crossesOf(errors) {
  if (errors.length <= 30) return errors.flatMap((e, i) => (e ? [i] : []));
  const out = [];
  for (let a = 0; a < errors.length; a += 5) {
    const span = errors.slice(a, a + 5), top = Math.max(...span);
    if (top > 0) out.push(a + span.indexOf(top));
  }
  return out;
}

/* Reading a second off the chart. The pointer picks the nearest
   second, on a press as well as a move, so a tap on a phone reads the
   second under the finger (a tap fires no move, and the old focus
   handler then jumped to the last second whatever was tapped). The
   chart takes horizontal drags itself (touch-action in the CSS) and
   leaves vertical ones to the page. Once the chart has keyboard
   focus, the arrow keys walk the seconds and Home and End jump.

   The readout is the slider's aria-valuetext, so a screen reader says
   the same sentence a sighted reader sees. */
function wireReadout(el, series) {
  const svg = el.querySelector("svg");
  const out = el.querySelector(".run-detail__readout");
  const n = series.seconds;
  const cursorEl = () => svg.querySelector(".run-chart__cursor");
  el._runAt = -1;
  let fromPointer = false;
  const show = (i) => {
    const cursor = cursorEl();
    const x = el._runChart.x;
    if (i < 0 || i >= n) {
      el._runAt = -1;
      out.textContent = "";
      if (cursor) cursor.setAttribute("hidden", "");
      return;
    }
    el._runAt = i;
    const e = series.errors[i];
    /* "raw" here is the dashed line at this second, which is the raw
       pace averaged over three seconds; reading the unsmoothed figure
       gave a number that was not where the line was drawn. */
    const text = `${i + 1}s: ${unitValueText(series.wpm[i], series.unit)} ${series.unit}, ${unitValueText(series.raw[i], series.unit)} raw${e ? `, ${e} wrong ${e === 1 ? "key" : "keys"}` : ""}`;
    out.textContent = text;
    el.setAttribute("aria-valuenow", String(i + 1));
    el.setAttribute("aria-valuetext", text);
    if (!cursor) return;
    cursor.removeAttribute("hidden");
    cursor.setAttribute("x1", x(i + 1));
    cursor.setAttribute("x2", x(i + 1));
  };
  const nearest = (ev) => {
    const r = svg.getBoundingClientRect();
    const W = el._runChart.W;
    const px = ((ev.clientX - r.left) / (r.width || 1)) * W;
    const sec = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * n);
    return Math.max(0, Math.min(n - 1, sec - 1));
  };
  el.addEventListener("pointerdown", (ev) => { fromPointer = true; show(nearest(ev)); });
  el.addEventListener("pointermove", (ev) => show(nearest(ev)));
  el.addEventListener("pointerleave", (ev) => {
    if (ev.pointerType === "mouse" && document.activeElement !== el) show(-1);
  });
  el.addEventListener("keydown", (ev) => {
    const k = ev.key;
    const at = el._runAt;
    let next = null;
    if (k === "ArrowRight" || k === "ArrowUp") next = Math.min(n - 1, at + 1);
    else if (k === "ArrowLeft" || k === "ArrowDown") next = at < 0 ? n - 1 : Math.max(0, at - 1);
    else if (k === "PageUp") next = Math.min(n - 1, Math.max(0, at) + 10);
    else if (k === "PageDown") next = Math.max(0, (at < 0 ? n - 1 : at) - 10);
    else if (k === "Home") next = 0;
    else if (k === "End") next = n - 1;
    /* Escape is claimed only when there is a reading to clear. With
       nothing showing it belongs to the page, where it may be the
       quick-restart key, and the chart used to swallow it. */
    else if (k === "Escape" && at >= 0) next = -1;
    if (next === null) return;
    ev.preventDefault();
    /* The practice page sends any unclaimed key to the typing input
       (engine/input-capture.js, so that typing anywhere starts a run)
       and that would blur the chart on the first arrow. A key the
       chart has used stops here. */
    ev.stopPropagation();
    show(next);
  });
  /* Keyboard focus starts on the last second, the run's end. Focus
     that came with a press has already been placed by pointerdown. */
  el.addEventListener("focus", () => {
    if (!fromPointer && el._runAt < 0) show(n - 1);
    fromPointer = false;
  });
  el.addEventListener("blur", () => { fromPointer = false; show(-1); });
}

function linear(domain, range) {
  const [d0, d1] = domain, [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (v) => r0 + (v - d0) * k;
}

function niceTicks(min, max, count) {
  const rough = Math.max(1e-6, (max - min) / count);
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= rough) || mag * 10;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

/* Second ticks at a step chosen from the run's length AND the width
   the plot really has: the smallest step that leaves about 36 px per
   label. Choosing from the length alone put ten labels in 220 px for a
   ten-minute run on a phone, each on top of the next. Eight labels at
   most, however wide the plot is. */
/* Past an hour too, since a timed test has no upper limit (release 516):
   ticks of two, four, six and twelve hours and a day. */
const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1200, 1800, 3600, 7200, 14400, 21600, 43200, 86400];
export const MOST_TICKS = 8;
export function tickSeconds(n, plotWidth = 600) {
  const perSecond = Math.max(1, plotWidth) / Math.max(1, n);
  const step = TICK_STEPS.find((s) => s * perSecond >= 36 && n / s < MOST_TICKS + 1) || TICK_STEPS[TICK_STEPS.length - 1];
  const out = [];
  for (let v = step; v <= n; v += step) out.push(v);
  if (!out.length) out.push(n);
  return out;
}
/* 45s, then 1:30 from a minute up, and 1:30:00 from an hour up. */
function secondsLabel(v) {
  if (v < 60) return `${v}s`;
  if (v < 3600) return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
  return `${Math.floor(v / 3600)}:${String(Math.floor((v % 3600) / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
}
