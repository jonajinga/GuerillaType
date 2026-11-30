/* Stats' Training report (src/stats.njk, #training-report; release 40,
   plans/boards.md, P8): Training's letters, from the record of the
   language and layout Training uses now (engine/letters.js), as Learn's
   Training view reads it: how many letters are unlocked and the focus,
   then each day's confidence, for all the letters judged that day (their
   average) or for one of the three weakest. Every figure is worked out
   from the record's days (letters.js, "d"); a record kept before them
   has none, and the chart says so. Its own range, 30 days at first, as
   release 30's reports have. The chart is a table for a screen reader. */

import * as Letters from "../engine/letters.js";
import { htmlEscape as esc } from "../util/dom.js";

/* The first day of a range, as the summary counts it: today and the
   days before it, counted back by calendar days, so a change of the
   clocks moves no day in or out (release 242). "" for all time. */
export function rangeFirstDay(range, now = new Date()) {
  if (range === "all") return "";
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 - Number(range));
  return Letters.dayOf(start.toISOString());
}

/* The days of the record in a range, oldest first, each with the
   average of its letters and each letter's own confidence, 0 to 100. */
export function trainingDays(days, first = "") {
  return Letters.cleanDays(days).filter((e) => !first || e[0] >= first).map(([day, ls, vs]) => {
    const letters = {};
    [...ls].forEach((c, i) => { letters[c] = vs[i]; });
    return { day, avg: Math.round(vs.reduce((a, v) => a + v, 0) / vs.length), letters };
  });
}

/* A right-to-left letter is set apart, so the sentence keeps its order. */
const iso = (c) => (/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(c) ? `\u2068${c}\u2069` : c);

/* The line of the report and the figure on its row. */
export function trainingLine(rows) {
  const open = rows.filter((r) => r.state !== "locked");
  const focus = rows.find((r) => r.state === "focus");
  return {
    line: `${open.length} of ${rows.length} letters unlocked.${focus ? ` Focus: ${iso(focus.ch)}.` : ""}`,
    preview: `${open.length} of ${rows.length} letters`,
  };
}

/* The letters a person may pick: the three weakest unlocked, the
   focus first. */
export function weakestLetters(rows, n = 3) {
  const open = rows.filter((r) => r.state !== "locked");
  const w = (r) => (r.conf == null ? -1 : r.conf);
  return open.slice().sort((a, b) => (a.state === "focus" ? -1 : b.state === "focus" ? 1 : w(a) - w(b))).slice(0, n).map((r) => r.ch);
}

const dayText = (day) => new Date(`${day}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function drawDays(svg, pts) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = 180, L = 34, R = 14, T = 10, B = 26;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc");
  if (!pts.length) { svg.innerHTML = `<text class="lc-empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">No lessons in this time.</text>`; return; }
  const f = (n) => n.toFixed(1);
  const x = (i) => (pts.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
  const y = (v) => T + (1 - v / 100) * (H - T - B);
  const grid = [0, 50, 100].map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${t}</text>`).join("");
  let d = "", prev = false;
  pts.forEach((p, i) => {
    if (p.v == null) { prev = false; return; }
    d += `${prev ? "L" : "M"}${f(x(i))},${f(y(p.v))}`;
    prev = true;
  });
  const dots = pts.map((p, i) => (p.v == null ? "" : `<circle class="lc-dot" cx="${f(x(i))}" cy="${f(y(p.v))}" r="3.5"/>`)).join("");
  const ends = [...new Set([0, pts.length - 1])].map((i) => `<text class="lc-tick" x="${f(x(i))}" y="${H - 6}" text-anchor="${pts.length === 1 ? "middle" : i === 0 ? "start" : "end"}">${esc(dayText(pts[i].day))}</text>`).join("");
  svg.innerHTML = `${grid}<path class="lc-line" d="${d}"/>${dots}${ends}`;
}

export async function mountTraining({ root = document, profile, signal, onPreview } = {}) {
  const $ = (id) => root.querySelector(`#${id}`);
  const p = profile || {};
  const layout = (p.settings || {}).layout || "qwerty";
  const t = Letters.trainingList((p.settings || {}).language || "en-1k", layout);
  const stored = p.letters && typeof p.letters === "object" ? p.letters[Letters.progressKey(t.lang, layout)] : null;
  const lineEl = $("training-line");
  /* No lesson yet: one line, and the chart says there is nothing. */
  if (!stored || typeof stored !== "object") {
    if (lineEl) lineEl.textContent = "No Training lessons yet.";
    drawDays($("training-svg"), []);
    return null;
  }
  let T;
  try {
    const j = await (await fetch(`/data/words/${Letters.orderListFor(t.lang)}.json`)).json();
    T = Letters.trainingState(Array.isArray(j) ? j : (j && j.words) || [], layout, t.lang, p.preferences, stored);
  } catch {
    if (lineEl) lineEl.textContent = "Your letters could not be loaded. Try again in a moment.";
    return null;
  }
  const rows = Letters.stageRows(Letters.letterRows(T.rec, T.order, T.target), "letters");
  const words = trainingLine(rows);
  if (lineEl) lineEl.textContent = words.line;
  const picks = weakestLetters(rows);
  const seg = $("training-letter");
  if (seg) {
    seg.innerHTML = [["", "All letters"], ...picks.map((c) => [c, c])].map(([v, label], i) => `<button type="button" class="seg__opt" data-letter="${esc(v)}" aria-pressed="${i === 0}">${esc(label)}</button>`).join("");
    seg.hidden = !picks.length;
  }
  let range = "30", letter = "";

  function paint() {
    const days = trainingDays(T.rec.d, rangeFirstDay(range));
    const pts = days.map((e) => ({ day: e.day, v: letter ? (e.letters[letter] ?? null) : e.avg }));
    drawDays($("training-svg"), pts.some((q) => q.v != null) ? pts : []);
    const body = $("training-rows");
    if (body) body.innerHTML = pts.filter((q) => q.v != null).map((q) => `<tr><th scope="row">${esc(dayText(q.day))}</th><td>${q.v}%</td></tr>`).join("");
    const cap = $("training-caption");
    if (cap) cap.textContent = letter ? `The confidence of ${letter}, each day you had a lesson` : "The average confidence of your letters, each day you had a lesson";
  }

  root.querySelectorAll('[data-report-range="training-report"] [data-range]').forEach((b) => b.addEventListener("click", () => {
    range = b.dataset.range;
    root.querySelectorAll('[data-report-range="training-report"] [data-range]').forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  }, { signal }));
  if (seg) seg.addEventListener("click", (e) => {
    const b = e.target.closest("[data-letter]");
    if (!b) return;
    letter = b.dataset.letter;
    seg.querySelectorAll("[data-letter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  }, { signal });
  paint();
  if (onPreview) onPreview("training-report", words.preview);
  return words;
}
