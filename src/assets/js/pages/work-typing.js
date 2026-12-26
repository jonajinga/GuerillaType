/* "Your typing" on a work's own page (the owner, 23 November 2026): a
   book's, a story's, a speech's or a play's page (partials/book-reader.njk)
   and a poem's, a parable's, or an idiom's (partials/corpus/detail-actions.njk).

   The Apple way (plans/apple-sitewide.md): four large numbers and few
   words, from the totals this profile keeps for the work
   (engine/work-stats.js): the average speed with the best under it,
   accuracy, the time typed with the runs, and how much of it is typed.
   For a text of chapters, the speed of each chapter typed, as a bar
   chart in the style of Stats, with a table for a screen reader. The
   section stays hidden for someone who has never typed the work.

   The same cards and the same chart serve a text of your own, on its
   page (pages/text-page.js, release 487): it hands in the totals of
   engine/text-stats.js, which have the same shape, and draws its own
   four cards with workCard and the chart with drawSpeedByChapter.

   opts: { key, typed (paragraphs with a typed mark), total (paragraphs
   in all), chapters (how many), noun ("chapter", "part" or "scene"),
   done (a piece typed to its end) }. */

import { getActive } from "../profiles.js";
import { workTotals } from "../engine/work-stats.js";
import { speedUnit, speedValue, speedNumber } from "../util/speed-unit.js";
import { barChart } from "../stats/line-chart.js";
import { wholeAccuracy } from "../util/number-look.js";

const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const count = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/* "1 h 20 min", "45 min", "Under a minute": as Stats says a time. */
export function timeWords(ms) {
  const min = Math.floor(ms / 60000);
  if (min < 1) return ms > 0 ? "Under a minute" : "None";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return `${h.toLocaleString("en-US")} h${m ? ` ${m} min` : ""}`;
}
/* "November 2, 2026" for "2026-11-02". */
export function dayWords(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/* One card: a label, a large value, a small line under it. `tip`, when
   given, is a tooltip on the whole card (a tap opens it on a phone) and
   is read to a screen reader after the card. The numbers large and their
   units small, as Stats' summary sets a time: "1 h 36 min" keeps to one
   line on a phone. */
const units = (text) => esc(text).replace(/(\d) (h|min)\b/g, '$1 <span class="work-typing__unit">$2</span>');
export function workCard(label, value, sub, unitText, tip) {
  const tipAttrs = tip ? ` data-tip="${esc(tip)}" data-tip-touch tabindex="0"` : "";
  return `<div class="work-typing__card"${tipAttrs}><dt>${esc(label)}</dt><dd class="work-typing__value">${units(value)}${unitText ? ` <span class="work-typing__unit">${esc(unitText)}</span>` : ""}</dd><dd class="work-typing__sub">${esc(sub)}</dd>${tip ? `<dd class="visually-hidden">${esc(tip)}</dd>` : ""}</div>`;
}

/* Speed by chapter, in the markup of partials/work/your-typing.njk:
   one bar for each chapter typed, with a table for a screen reader.
   `chapters` is [{ ch, runs, wpm, acc }]; `total` how many chapters the
   text has. Shown for a text of more than one with two typed, hidden
   otherwise. */
export function drawSpeedByChapter(chart, chapters, { total = 0, noun = "chapter", unit = speedUnit() } = {}) {
  if (!chart) return false;
  const chs = chapters.filter((c) => c.ch < (total || Infinity));
  if (!(total > 1 && chs.length >= 2)) { chart.hidden = true; return false; }
  chart.hidden = false;
  const title = chart.querySelector("[data-wt-chart-title]");
  if (title) title.textContent = `Speed by ${noun}`;
  const svg = chart.querySelector("svg");
  svg.setAttribute("aria-label", `Your average speed in each ${noun} you typed`);
  const fastest = chs.reduce((a, b) => (b.wpm > a.wpm ? b : a));
  /* One bar per chapter typed, in order, labeled by its number; with
     many, every few labeled, so no two labels meet. */
  const every = Math.max(1, Math.ceil(chs.length / 12));
  const draw = () => barChart(svg, chs.map((c, i) => ({ v: speedNumber(c.wpm, unit), label: i % every === 0 ? String(c.ch + 1) : "", on: c === fastest })), { height: 160 });
  draw();
  let w = svg.clientWidth;
  /* One observer for a drawing, whatever the number of times it is drawn again. */
  if (svg._wtObserver) svg._wtObserver.disconnect();
  if (typeof ResizeObserver === "function") {
    svg._wtObserver = new ResizeObserver(() => { if (svg.clientWidth !== w) { w = svg.clientWidth; draw(); } });
    svg._wtObserver.observe(svg);
  }
  const head = noun.charAt(0).toUpperCase() + noun.slice(1);
  const th = chart.querySelector("[data-wt-col]");
  if (th) th.textContent = head;
  chart.querySelector("tbody").innerHTML = chs.map((c) => `<tr><th scope="row">${c.ch + 1}</th><td>${esc(count(c.runs, "run", "runs"))}</td><td>${esc(speedValue(c.wpm, unit))} ${esc(unit)}</td><td>${wholeAccuracy(c.acc)}%</td></tr>`).join("");
  const note = chart.querySelector("[data-wt-note]");
  if (note) note.textContent = `Fastest in ${noun} ${fastest.ch + 1}.`;
  return true;
}

export function mountWorkTyping(host, opts = {}) {
  if (!host || !opts.key) return null;
  const t = workTotals(getActive(), opts.key);
  if (!t) { host.hidden = true; return null; }
  const unit = speedUnit();
  const card = (label, value, sub, unitText) => workCard(label, value, sub, unitText);
  const share = opts.total > 0
    ? card("Typed", `${Math.round((Math.max(0, opts.typed || 0) / opts.total) * 100)}%`, t.first ? `Since ${dayWords(t.first)}` : "")
    : card("Typed", opts.done ? "To the end" : "In part", t.first ? `Since ${dayWords(t.first)}` : "");
  const cards = host.querySelector("[data-wt-cards]");
  if (cards) {
    cards.innerHTML = card("Average speed", speedValue(t.wpm, unit), `Best ${speedValue(t.best, unit)} ${unit}`, unit)
      + card("Accuracy", `${wholeAccuracy(t.acc)}%`, count(t.errors, "mistake", "mistakes"))
      + card("Time typed", timeWords(t.ms), count(t.runs, "run", "runs"))
      + share;
  }
  host.hidden = false;

  /* Speed by chapter, for a text of more than one with two typed. */
  drawSpeedByChapter(host.querySelector("[data-wt-chart]"), t.chapters, { total: opts.chapters || 0, noun: opts.noun || "chapter", unit });
  return t;
}
