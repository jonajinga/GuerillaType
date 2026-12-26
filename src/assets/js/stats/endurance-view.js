/* Stats' Endurance report (src/stats.njk, #endurance-report; release 33,
   plans/boards.md, E7 to E9): the best average speed held for 1, 5, 10,
   20, 30, and 60 minutes, as six bars, each a record of its own;
   then the long runs, newest first, each opening its page (/long-run/).
   The report has its own range, all time at first.
   Every figure is worked out from the runs kept
   (engine/endurance-analysis.js). */

import { columnsHtml, unitHtml } from "../util/figures.js";
import { htmlEscape as esc } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { speedByLength, longRuns, minutesName, curvePreview } from "../engine/endurance-analysis.js";
import { lengthName } from "../pages/endurance-run.js";

import { rangeStart, rangeCut, capNote } from "./kept-range.js";

const LIST = 20;
/* The first moment of a range is the summary's: today and the days
   before it, counted back by calendar days (stats/kept-range.js). */
const dateText = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export function mountEndurance({ root = document, profile, sp, spv, signal, onPreview } = {}) {
  const $ = (id) => root.querySelector(`#${id}`);
  const sessions = (profile && profile.sessions) || [];
  let range = "all";
  const unit = sp(1).split(/\s+/)[1];

  function paint() {
    const from = rangeStart(range);
    /* A range that reaches past the runs kept says so (release 242). */
    const cap = root.querySelector('[data-cap-note="endurance-report"]');
    if (cap) { const cut = rangeCut(profile, from); cap.textContent = cut ? capNote(profile) : ""; cap.hidden = !cut; }
    const points = speedByLength(sessions, from);
    /* A bar for each length; its date and its whole figure are its tip. */
    const lengths = $("endurance-lengths");
    if (lengths) lengths.innerHTML = columnsHtml(points.map((p) => ({ name: p.minutes, v: p.wpm, fig: p.wpm == null ? "" : Math.round(Number(spv(p.wpm))), say: `${minutesName(p.minutes)}: ${p.wpm == null ? "None yet" : `${sp(p.wpm)}, ${dateText(p.at)}`}` })));
    const foot = $("endurance-lengths-note");
    if (foot) foot.textContent = points.some((p) => p.wpm != null) ? `Speed in ${unit}, by minutes` : "No runs in this time.";
    /* The first length with no figure in all the runs kept. */
    const next = $("endurance-next"), want = speedByLength(sessions).find((p) => p.wpm == null);
    if (next) {
      next.hidden = !want;
      if (want) { next.href = `/practice/?mode=time&duration=${want.minutes * 60}`; next.textContent = `Type for ${minutesName(want.minutes)}`; }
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
  if (onPreview) {
    const all = speedByLength(sessions), last = all.filter((p) => p.wpm != null).pop();
    onPreview("endurance-report", curvePreview(all, sp), last ? `<b>${unitHtml(sp(last.wpm))}</b>` : "");
  }
}
