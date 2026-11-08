/* The drills page (src/drills.njk): the list controls
   (util/list-controls.js), each drill's record from the active profile,
   and where each drill's keys sit on the person's keyboard layout.

   The HTML carries each drill's row, hand and finger on QWERTY. Here
   they are worked out again for the layout chosen in Settings
   (engine/mode-lists.js, drillPlaces), so the Row filter's "Home row"
   means the home row of that layout. "Suits my keyboard layout" keeps
   the drills whose every character is on the layout and, for a drill of
   rows, hands or fingers, whose keys sit where QWERTY puts them.

   A drill's record comes from the runs in history: typed or not, the
   best speed of a fair run, and when it was last typed. */
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { keyMap, LAYOUT_LIST } from "../engine/layouts.js";
import { drillPlaces, drillSuits } from "../engine/mode-lists.js";
import { mountListControls, fromHistory, whenText } from "../util/list-controls.js";

const root = document.querySelector('[data-lc="drills"]');
if (root) {
  mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    prepare(rows) {
      const p = getActive() || {};
      const id = (p.settings && p.settings.layout) || "qwerty";
      const lay = LAYOUT_LIST.find((l) => l.id === id) || LAYOUT_LIST[0];
      const map = keyMap(lay.id), qwerty = keyMap("qwerty");
      for (const r of rows) {
        const d = { id: r.id, keys: r.el.dataset.keys || "", words: [r.el.dataset.chars || ""] };
        const at = drillPlaces(d, map);
        r.facets.row = at.row ? [at.row] : [];
        r.facets.hand = at.hand ? [at.hand] : [];
        r.facets.finger = at.finger ? [at.finger] : [];
        r.facets.layout = drillSuits(d, map, qwerty) ? ["mine"] : [];
      }
      const opt = root.querySelector('[data-lc-filter="layout"] option[value="mine"]');
      if (opt) opt.textContent = `Suits ${lay.name}`;
    },
    progress() {
      const p = getActive() || {};
      const unit = speedUnit(p);
      const runs = fromHistory(p.sessions, (s) => (s.link && s.link.drillId) || null);
      const out = new Map();
      for (const [id, h] of runs) {
        const times = h.runs === 1 ? "once" : `${h.runs} times`;
        const best = h.best != null ? `, best ${speedText(h.best, unit)}` : "";
        out.set(id, {
          status: ["done"], best: h.best, recent: h.recent,
          html: `<span class="lc-done" data-tip="Typed ${times}${best}, last ${whenText(h.recent)}">${icon("check")}<span><span class="visually-hidden">Typed${h.best != null ? ", best " : ""}</span>${h.best != null ? speedText(h.best, unit) : ""}</span></span>`,
        });
      }
      return out;
    },
    tally(matched) {
      const n = matched.filter((r) => r.prog).length;
      return n ? ` · ${n} typed` : "";
    },
  });
}
