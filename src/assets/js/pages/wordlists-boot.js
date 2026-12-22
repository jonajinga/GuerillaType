/* The word lists page (src/wordlists.njk): the list controls
   (util/list-controls.js), and each list's record from the active
   profile: the timed, word and adaptive tests typed on it, their best
   fair speed, and when it was last practiced. A lesson, drill or
   challenge run is left out: its text was not the list's. */
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { mountListControls, fromHistory, whenText, foldsFollowFilters } from "../util/list-controls.js";

const TEST_MODES = new Set(["time", "words", "zen", "adaptive"]);
const root = document.querySelector('[data-lc="wordlists"]');
if (root) {
  mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    progress() {
      const p = getActive() || {};
      const unit = speedUnit(p);
      const runs = fromHistory(p.sessions, (s) => {
        const l = s.link || {};
        if (!TEST_MODES.has(s.mode) || l.challengeId || l.drillId || l.lessonId != null) return null;
        return l.lang || s.lang || null;
      });
      const out = new Map();
      for (const [id, h] of runs) {
        const times = h.runs === 1 ? "once" : `${h.runs} times`;
        out.set(id, {
          status: ["done"], best: h.best, recent: h.recent,
          html: `<span class="lc-done" data-tip="Practiced ${times}${h.best != null ? `, best ${speedText(h.best, unit)}` : ""}, last ${whenText(h.recent)}">${icon("check")}<span><span class="visually-hidden">Practiced${h.best != null ? ", best " : ""}</span>${h.best != null ? speedText(h.best, unit) : ""}</span></span>`,
        });
      }
      return out;
    },
    /* The groups are folded (release 225): a search or a filter opens
       every group (util/list-controls.js, foldsFollowFilters). */
    onRender: foldsFollowFilters(root, document.querySelector("[data-lc-results]")),
    tally(matched) {
      const n = matched.filter((r) => r.prog).length;
      return n ? ` · ${n} practiced` : "";
    },
  });
}
