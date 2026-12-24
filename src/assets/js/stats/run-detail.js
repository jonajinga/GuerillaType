/* The second half of a results card: what the run looked like second
   by second, what happened to each character, and each word with its
   own speed. Drawn from the keystroke log by engine/metrics.js, so the
   practice page and the /r/ replay page show the same three things
   from the same walk, and neither needs the engine to have run.

   Nothing here is stored. The four character counts the recorder
   keeps per session come from the same analyseRun call the practice
   page makes before it draws this, so a card and its history row
   cannot disagree.

   The chart is the shared one (viz/chart.js), our own drawing with no
   library. Its code is asked for when the chart first has a width: on the
   results card that is when its section opens, and not before
   (plans/results-sections.md, section 9). Until December 23, 2026 it was
   drawn here by hand and then again with d3. */

import { analyseRun } from "../engine/metrics.js";
import { htmlEscape } from "../util/dom.js";
import { speedUnit, speedUnitOf, speedText, speedValue, toUnit, unitValueText, tickText, runWpm } from "../util/speed-unit.js";
import { axisFloor } from "../util/number-look.js";
import { leftIn } from "./accuracy-view.js";
import { dirOfText } from "../engine/text-direction.js";

/* `input.slots`, when given, is { chart, chars, words }: three elements
   to draw the three parts into, apart. The practice page's results card
   puts the chart on its first screen and the counts and the words in
   its Details section (plans/app.md, decisions 20 and 23). Without it
   all three go into `host`, one after the other, as on /r/.

   `input.choices` is what the person chose on the chart, and
   `input.onChoice` is told each change (util/chart-choices.js); without
   them every line is drawn and nothing is kept.

   `input.usual`, in wpm, is drawn as a level line, and `input.others(run)`
   answers with the runs the chart can be compared with, each
   { id, name, short, run }, `run` its keystrokes, its text and how it was
   typed, as this input has them. Asked for once the chart is drawn, so a card
   whose chart is never opened reads nothing.

   `input.replay` ties the chart to a replay of the same run: its `ask(ms,
   pressed)` is told the moment of each place a person reads, and `follow(ms)`,
   which is put on it here once the chart is drawn, moves the chart's line. */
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
  /* The reader's own speed unit (util/speed-unit.js): on /r/, whoever
     opened the link, wpm for a new visitor. The run stays in wpm. */
  const unit = speedUnitOf(input.unit || speedUnit());
  /* The speed axis from zero (the default), or fitted to the run when
     the person turned Charts start at zero off (util/number-look.js). */
  const fromZero = !(input && input.fromZero === false);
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
  /* Its box and the room of the bar over it, so nothing under it moves when
     the chart's code arrives. */
  const chartHtml = `<figure class="run-detail__figure" data-run-chart><div class="run-chart__bar"></div><div class="run-detail__chart"></div><figcaption class="run-detail__legend"></figcaption><output class="run-detail__readout"></output></figure>`;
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
  const figure = (slots ? slots.chart : host) && (slots ? slots.chart : host).querySelector("[data-run-chart]");
  if (figure) whenWide(figure, () => drawChart(figure, chartOf(run, unit, fromZero, input), othersOf(input, unit, run.series.seconds), input.replay ? tie(run, input.replay) : null));
  wireWords(slots ? slots.words : host);
  return run;
}

const WORD_HINT = "Point at a word, or tab to the words and use the arrow keys, to see how fast it was typed.";

function chartLabel(run, unit) {
  const s = run.series;
  const peak = speedValue(Math.max(0, ...s.burst), unit);
  const errs = s.errors.reduce((a, b) => a + b, 0);
  return `Speed over ${s.seconds} seconds: finished at ${speedText(runWpm(run), unit)}, fastest second ${peak} raw, ${errs} wrong ${errs === 1 ? "key" : "keys"}.`;
}

/* What the shared chart is given for a run: its seconds and its words, the
   lines of each in the reader's unit, and the words of a reading. */
export function chartOf(run, unit, fromZero, { choices, onChoice, usual } = {}) {
  const s = run.series, n = s.seconds, figure = (v) => unitValueText(v, unit);
  const wpm = s.wpm.map((v) => toUnit(v, unit)), raw = s.raw.map((v) => toUnit(v, unit));
  const crosses = (errs, heights) => (a, b) => crossesOf(errs.slice(a, b + 1)).map((i) => [a + i, heights[a + i]]);
  /* The seconds of the stretch shown that take a label: the same steps as for
     a whole run of that length. */
  const everySecond = (width, from, to) => { const step = tickSeconds(to - from, width)[0], out = []; for (let v = Math.ceil(from / step) * step; v <= to; v += step) if (v > 0) out.push(v); return from > 0 ? out : tickSeconds(n, width); };
  const level = usual > 0 ? [{ id: "usual", name: "Your usual", short: `usual ${speedValue(usual, unit)}`, kind: "level", value: toUnit(usual, unit) }] : [];
  const wrongKeys = (v) => (v ? `${v} wrong ${v === 1 ? "key" : "keys"}` : "");
  const seconds = {
    id: "seconds", label: "Seconds", caption: `This run, second by second, in ${unit}`,
    xs: Array.from({ length: n }, (_, i) => i + 1), x0: 0, xId: "time", xName: "Time",
    ticks: everySecond, tickX: secondsLabel, sayX: (x) => `${x}s`,
    series: [
      /* From the first second that ends a whole word. A word counts when it
         is whole, so the seconds before it are not a speed of nothing. */
      { id: "speed", name: "Speed", short: unit, kind: "line", ys: wpm, from: Math.max(0, wpm.findIndex((v) => v > 0)), read: (v) => `${figure(v)} ${unit}`, text: figure },
      /* The raw pace as the line is drawn, averaged over a few seconds: the
         figure of the second alone was not where the line was. */
      { id: "raw", name: "Raw speed", short: "raw", kind: "raw", ys: raw, read: (v) => `${figure(v)} raw`, text: figure },
      { id: "errors", name: "Mistakes", short: "mistakes", kind: "marks", ys: s.errors, marks: crosses(s.errors, raw), read: wrongKeys, text: String },
      ...level,
    ],
  };
  /* The same run along its words: each word's own speed, and the mistakes in
     it. A word with no speed of its own (one the run ended inside, or two with
     no space between them) has a gap in the line. */
  const speeds = run.words.map((w) => (w.burst ? toUnit(w.burst, unit) : null)), slips = run.words.map((w) => w.errors || 0), m = speeds.length;
  const near = (i) => { for (let k = 0; k < m; k++) for (const j of [i - k, i + k]) if (speeds[j] != null) return speeds[j]; return 0; };
  const words = m < 5 || speeds.filter((v) => v != null).length < 2 ? null : {
    id: "words", label: "Words", caption: `This run, word by word, in ${unit}`,
    xs: Array.from({ length: m }, (_, i) => i + 1), xId: "word", xName: "Word",
    ticks: (width, from, to) => { const each = Math.max(1, (to - from) / Math.min(MOST_TICKS, Math.max(1, Math.floor(width / 44)))), step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find((v) => v >= each) || Math.ceil(each), out = []; for (let v = Math.ceil(from / step) * step; v <= to; v += step) out.push(v); return out; },
    tickX: (x) => x.toLocaleString("en-US"), sayX: (x) => `Word ${x.toLocaleString("en-US")}, ${apart(run.words[x - 1].word)}`, nameX: (x) => `${x.toLocaleString("en-US")} ${apart(run.words[x - 1].word)}`,
    series: [
      { id: "speed", name: "Speed", short: unit, kind: "line", ys: speeds, read: (v) => `${figure(v)} ${unit}`, text: figure },
      { id: "errors", name: "Mistakes", short: "mistakes", kind: "marks", ys: slips, marks: crosses(slips, slips.map((_, i) => near(i))), read: wrongKeys, text: String },
      ...level,
    ],
  };
  return {
    label: "Speed through the run", summary: chartLabel(run, unit), whole: "Whole run",
    tickY: tickText, least: toUnit(10, unit), floor: (values) => axisFloor(values, fromZero),
    views: [seconds, words].filter(Boolean), choices, onChoice,
  };
}
/* Once the element has a width: at once on a page that shows it, and in a
   closed section when that opens. */
export function whenWide(el, then) {
  /* What a closed section holds can have a width and still not be drawn. */
  const seen = () => el.getBoundingClientRect().width > 0 && (typeof el.checkVisibility !== "function" || el.checkVisibility());
  if (seen() || typeof ResizeObserver !== "function") { then(); return; }
  const watch = new ResizeObserver(() => {
    if (!el.isConnected) { watch.disconnect(); return; }
    if (!seen()) return;
    watch.disconnect();
    then();
  });
  watch.observe(el);
}
/* The chart's code did not come (a connection lost after the page loaded): a
   line in its place says so, and Try again asks for it under a new address,
   since a browser remembers a script that failed. */
let tries = 0;
/* The other runs' speed by the second, for as many seconds as this one has. A
   run that was over sooner ends sooner, and one that went on is cut to these
   seconds. Worked out when it is chosen, and once. */
const othersOf = (input, unit, n) => (typeof input.others === "function" ? async () => (await input.others()).map((o) => {
  let ys = null;
  return {
    id: o.id, name: o.name, short: o.short, read: (v) => `${unitValueText(v, unit)} ${o.short}`, text: (v) => unitValueText(v, unit),
    load: async () => {
      if (ys) return ys;
      const s = analyseRun(o.run.keylog, o.run.target, { ms: o.run.ms, deadline: o.run.mode === "time" ? o.run.ms : 0, prefs: o.run.prefs, locale: o.run.locale, mode: o.run.mode, smooth: 3 }).series;
      const from = Math.max(0, s.wpm.findIndex((v) => v > 0));
      ys = Array.from({ length: n }, (_, i) => (i >= from && i < s.wpm.length ? toUnit(s.wpm[i], unit) : null));
      return ys;
    },
  };
}) : null);
/* A place on the chart and a moment of the run, each way. By the second, a
   place is the end of its second; by the word, the moment its word began. */
function tie(run, replay) {
  const words = run.words, last = run.series.seconds - 1;
  const momentOf = (view, i) => (view === "words" ? words[i] && words[i].at : (i + 1) * 1000);
  const placeOf = (view, ms) => {
    if (!(ms > 0)) return -1;
    if (view !== "words") return Math.min(last, Math.ceil(ms / 1000) - 1);
    let k = -1;
    for (let i = 0; i < words.length && words[i].at != null && words[i].at <= ms; i++) k = i;
    return k;
  };
  return {
    onPlace: (view, i, pressed) => { const ms = momentOf(view, i); if (ms != null) replay.ask(ms, pressed); },
    chart: (c) => { replay.follow = (ms) => c.follow(placeOf(c.view(), ms)); },
  };
}
export async function drawChart(figure, config, others = null, tied = null) {
  try {
    const { createChart } = tries ? await import(`../viz/chart.js?retry=${tries}`) : await import("../viz/chart.js");
    if (!figure.isConnected) return;
    const chart = createChart(figure, tied ? { ...config, onPlace: tied.onPlace } : config);
    if (tied) tied.chart(chart);
    if (others) others().then((runs) => chart.offer("seconds", runs)).catch((e) => console.warn("[run detail] others", e));
  } catch (e) {
    tries++;
    console.warn("[run detail] chart", e);
    figure.innerHTML = `<p class="run-chart__gone" role="status">The chart could not be loaded. Check your connection, then try again. <button type="button" class="btn run-chart__btn">Try again</button></p>`;
    figure.querySelector("button").addEventListener("click", () => drawChart(figure, config, others, tied));
  }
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
