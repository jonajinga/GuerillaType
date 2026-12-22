/* Stats' Endurance report (src/stats.njk, #endurance-report; release 33,
   plans/boards.md, E7 to E9): the best average speed held for 1, 5, 10,
   20, 30 and 60 minutes, as one curve and as six rows, each a record of
   its own; then the long runs, newest first, each opening its page
   (/long-run/). The report has its own range, all time at first.
   Every figure is worked out from the runs kept
   (engine/endurance-analysis.js). */

import { niceScale } from "./line-chart.js";
import { htmlEscape as esc } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { CURVE_MINUTES, speedByLength, longRuns, minutesName, curvePreview } from "../engine/endurance-analysis.js";
import { lengthName } from "../pages/endurance-run.js";

import { rangeStart, rangeCut, capNote } from "./kept-range.js";

const LIST = 20;
/* The first moment of a range is the summary's: today and the days
   before it, counted back by calendar days (stats/kept-range.js). */
const dateText = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/* The curve, drawn at the width of its box. Speeds come in the
   person's unit (`val`). */
function drawCurve(svg, points, val, fromZero) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = 180, L = 34, R = 14, T = 10, B = 26;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc");
  const have = points.filter((p) => p.wpm != null);
  if (!have.length) { svg.innerHTML = `<text class="lc-empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">No runs in this time.</text>`; return; }
  const vals = have.map((p) => val(p.wpm));
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals), fromZero);
  const f = (n) => n.toFixed(1);
  const x = (i) => L + (i * (W - L - R)) / (CURVE_MINUTES.length - 1);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = ticks.map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${t}</text>`).join("");
  let d = "", prev = false;
  points.forEach((p, i) => {
    if (p.wpm == null) { prev = false; return; }
    d += `${prev ? "L" : "M"}${f(x(i))},${f(y(val(p.wpm)))}`;
    prev = true;
  });
  const dots = points.map((p, i) => (p.wpm == null ? "" : `<circle class="lc-dot" cx="${f(x(i))}" cy="${f(y(val(p.wpm)))}" r="3.5"/>`)).join("");
  const labels = CURVE_MINUTES.map((m, i) => `<text class="lc-tick" x="${f(x(i))}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === CURVE_MINUTES.length - 1 ? "end" : "middle"}">${m === 60 ? "60 min" : m}</text>`).join("");
  svg.innerHTML = `${grid}<path class="lc-line" d="${d}"/>${dots}${labels}`;
}

export function mountEndurance({ root = document, profile, sp, spv, fromZero = true, signal, onPreview } = {}) {
  const $ = (id) => root.querySelector(`#${id}`);
  const sessions = (profile && profile.sessions) || [];
  let range = "all";

  function paint() {
    const from = rangeStart(range);
    /* A range that reaches past the runs kept says so (release 242). */
    const cap = root.querySelector('[data-cap-note="endurance-report"]');
    if (cap) { const cut = rangeCut(profile, from); cap.textContent = cut ? capNote(profile) : ""; cap.hidden = !cut; }
    const points = speedByLength(sessions, from);
    drawCurve($("endurance-curve-svg"), points, (w) => Number(spv(w)) || 0, fromZero);
    const rows = $("endurance-curve-rows");
    if (rows) {
      rows.innerHTML = points.map((p) => `<li><div class="glist__row"><span class="glist__label">${minutesName(p.minutes)}${p.wpm != null ? `<span class="glist__sub">${esc(dateText(p.at))}</span>` : ""}</span><span class="glist__value">${p.wpm != null ? esc(sp(p.wpm)) : "None yet"}</span></div></li>`).join("");
    }
    const runs = longRuns(sessions, from);
    const list = $("endurance-runs");
    if (list) {
      list.innerHTML = runs.slice(0, LIST).map((s) => `<li><a class="glist__row" href="/long-run/?id=${encodeURIComponent(s.id || "")}"><span class="glist__label">${esc(lengthName(s.mode === "time" ? Number(s.duration) || 0 : 0).replace(/^u/, "U"))}<span class="glist__sub">${esc(dateText(s.at))}</span></span><span class="glist__value">${esc(sp(s.wpm))}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></a></li>`).join("");
      list.closest(".glist").hidden = !runs.length;
    }
    const empty = $("endurance-runs-empty");
    if (empty) empty.hidden = runs.length > 0;
    const note = $("endurance-runs-note");
    if (note) {
      note.hidden = runs.length <= LIST;
      note.textContent = runs.length > LIST ? `The ${LIST} newest of ${runs.length.toLocaleString("en-US")}. The rest are in History, under Runs and bests.` : "";
    }
  }

  root.querySelectorAll('[data-report-range="endurance-report"] [data-range]').forEach((b) => b.addEventListener("click", () => {
    range = b.dataset.range;
    root.querySelectorAll('[data-report-range="endurance-report"] [data-range]').forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    paint();
  }, { signal }));
  paint();
  if (onPreview) onPreview("endurance-report", curvePreview(speedByLength(sessions), sp));
}
