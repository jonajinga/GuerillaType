/* The challenges page (src/challenges.njk): the list controls
   (util/list-controls.js), and each challenge's record from the active
   profile. Cleared: challengeBests, the best cleared run. Tried: a run
   of it that did not clear it (challengeTries, kept after the run has
   left history, or a run in history). Last played: the newest run of
   it in history. In the person's speed unit (util/speed-unit.js). */
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { mountListControls, fromHistory, whenText } from "../util/list-controls.js";

const root = document.querySelector('[data-lc="challenges"]');
if (root) {
  mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    progress() {
      const p = getActive() || {};
      const unit = speedUnit(p);
      const bests = p.challengeBests || {};
      const tries = p.challengeTries && typeof p.challengeTries === "object" ? p.challengeTries : {};
      const runs = fromHistory(p.sessions, (s) => (s.link && s.link.challengeId) || null);
      const out = new Map();
      for (const id of new Set([...Object.keys(bests), ...Object.keys(tries), ...runs.keys()])) {
        const b = bests[id], h = runs.get(id), t = tries[id];
        const recent = Math.max(h ? h.recent || 0 : 0, b ? Date.parse(b.at) || 0 : 0, t ? Date.parse(t.at) || 0 : 0) || null;
        const when = recent ? `, last played ${whenText(recent)}` : "";
        if (b) {
          out.set(id, {
            status: ["done"], best: b.wpm, recent,
            html: `<span class="lc-done" data-tip="Cleared. Your best: ${speedText(b.wpm, unit)} at ${Math.round(b.acc)}%${when}">${icon("check")}<span><span class="visually-hidden">Cleared, best </span>${speedText(b.wpm, unit)}</span></span>`,
          });
        } else {
          out.set(id, { status: ["todo", "tried"], best: null, recent, html: `<span class="lc-tried" data-tip="Not cleared yet${when}">Tried</span>` });
        }
      }
      return out;
    },
    tally(matched) {
      const n = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
      return n ? ` · ${n} cleared` : "";
    },
  });
}
