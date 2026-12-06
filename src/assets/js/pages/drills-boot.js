/* The drills page (src/drills.njk): the list controls
   (util/list-controls.js), each drill's record from the active profile,
   and where each drill's keys sit on the person's keyboard layout.

   The HTML carries each drill's row, hand and finger on QWERTY. Here
   they are worked out again for the layout chosen in Settings
   (engine/mode-lists.js, drillPlaces), so the Row filter's "Home row"
   means the home row of that layout. "Suits my keyboard layout" keeps
   the drills whose every character is on the layout and, for a drill of
   rows, hands or fingers, whose keys sit where QWERTY puts them.

   A drill of places that follows the layout (engine/catalog.js) keeps
   its row, hand and finger, which are places, and shows the keys it
   types on the person's layout.

   A drill is done at 95% accuracy over at least 20 keys, by a fair run
   (engine/challenge-runner.js): drillBests holds the best such run, and
   the runs in history count too, so a drill done before the record
   began is still done. Typed but not done is "Tried". */
import { getActive, physicalKeyboardOn } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { keyMap, LAYOUT_LIST } from "../engine/layouts.js";
import { drillPlaces, drillSuits } from "../engine/mode-lists.js";
import { positionalChars, resolveDrillId } from "../engine/catalog.js";
import { drillRunDone } from "../engine/challenge-runner.js";
import { mountListControls, fromHistory, whenText } from "../util/list-controls.js";
import { everyoneWords, personLanguage } from "../engine/missed-words.js";
import { RANKED_LANG_NAMES } from "../engine/ranked-words/langs.js";

/* /drills/, or a language's drills (/drills/fr/, key "drills-fr"). */
const root = document.querySelector('[data-lc^="drills"]');
if (root) {
  /* On a touch screen with no keyboard switched on in Settings, the
     drills of places are left out (the owner's decision of 8 November
     2026): there are no keys under the fingers. One line says so, with
     a way to show them, remembered in this browser. */
  const SHOW = "tt:drills:touch-show";
  const touchOnly = (() => { try { return matchMedia("(pointer: coarse)").matches && !matchMedia("(hover: hover)").matches && !physicalKeyboardOn(); } catch { return false; } })();
  let showPlaces = (() => { try { return localStorage.getItem(SHOW) === "1"; } catch { return false; } })();
  const note = document.querySelector("[data-touch-note]");
  const placeRow = (r) => r.el.hasAttribute("data-follows") || r.el.hasAttribute("data-positional") || r.el.dataset.fKind === "numpad";
  /* drills.css hides them on a touch screen from the first paint; here
     they come back when a keyboard is on, or Show them was pressed. */
  if (!touchOnly || showPlaces) document.documentElement.setAttribute("data-touch-show", "");
  let list = null;
  if (note) note.querySelector("[data-touch-show]").addEventListener("click", () => {
    showPlaces = true;
    try { localStorage.setItem(SHOW, "1"); } catch {}
    document.documentElement.setAttribute("data-touch-show", "");
    if (list) list.redraw();
  });
  /* Words everyone misses (release 53; engine/missed-words.js): a row in
     the build with accounts only, left out until the account service
     answers with this week's words in the language of the person's word
     list. With no answer it never shows. */
  const everyoneRow = document.querySelector("[data-everyone]");
  let everyone = false;
  list = mountListControls({
    skip: (r) => (r.el === everyoneRow && !everyone) || (touchOnly && !showPlaces && placeRow(r)),
    root,
    results: document.querySelector("[data-lc-results]"),
    prepare(rows) {
      const p = getActive() || {};
      const id = (p.settings && p.settings.layout) || "qwerty";
      const lay = LAYOUT_LIST.find((l) => l.id === id) || LAYOUT_LIST[0];
      const map = keyMap(lay.id), qwerty = keyMap("qwerty");
      for (const r of rows) {
        if (r.el.hasAttribute("data-follows")) {
          const keys = r.el.querySelector(".lc-keys");
          const chars = positionalChars(r.id, lay.id === "numpad" ? "qwerty" : lay.id).join("");
          /* A one-handed layout puts nothing under the other hand. */
          r.facets.layout = chars ? ["mine"] : [];
          if (keys && chars && keys.textContent !== chars) {
            /* Groups of six, so a long string wraps between them. */
            const parts = [];
            for (let i = 0; i < chars.length; i += 6) parts.push(chars.slice(i, i + 6), document.createElement("wbr"));
            keys.replaceChildren(...parts);
          }
          continue;
        }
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
      /* An old id (bigram-th) counts for the drill it became (bg-en-th). */
      const bests = {};
      for (const [k, v] of Object.entries(p.drillBests && typeof p.drillBests === "object" ? p.drillBests : {})) {
        const id = resolveDrillId(k);
        if (v && (!bests[id] || v.wpm > bests[id].wpm)) bests[id] = v;
      }
      const runs = fromHistory(p.sessions, (s) => (s.link && s.link.drillId ? resolveDrillId(s.link.drillId) : null));
      const done = fromHistory((p.sessions || []).filter(drillRunDone), (s) => (s.link && s.link.drillId ? resolveDrillId(s.link.drillId) : null));
      const out = new Map();
      for (const id of new Set([...Object.keys(bests), ...runs.keys()])) {
        const h = runs.get(id), dh = done.get(id), b = bests[id];
        const best = Math.max(b && Number.isFinite(b.wpm) ? b.wpm : -1, dh && dh.best != null ? dh.best : -1);
        const recent = Math.max(h ? h.recent || 0 : 0, b ? Date.parse(b.at) || 0 : 0) || null;
        const when = recent ? `, last ${whenText(recent)}` : "";
        if (b || dh) {
          const has = best >= 0;
          out.set(id, {
            status: ["done"], best: has ? best : null, recent,
            html: `<span class="lc-done" data-tip="Done${has ? `, best ${speedText(best, unit)}` : ""}${when}">${icon("check")}<span><span class="visually-hidden">Done${has ? ", best " : ""}</span>${has ? speedText(best, unit) : ""}</span></span>`,
          });
        } else {
          out.set(id, { status: ["todo", "tried"], best: null, recent, html: `<span class="lc-tried" data-tip="Not done yet: 95% accuracy over 20 keys does it${when}">Tried</span>` });
        }
      }
      return out;
    },
    tally(matched) {
      const n = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
      return n ? ` · ${n} done` : "";
    },
  });
  if (everyoneRow && list) {
    const lang = personLanguage((getActive() || {}).settings);
    everyoneWords(lang).then((got) => {
      const name = lang === "en" ? "English" : RANKED_LANG_NAMES[lang];
      if (!got || !name) return;
      const line = everyoneRow.querySelector("[data-everyone-line]");
      if (line) line.textContent = `The words people mistype most on this site, in ${name}. A new set comes every Monday.`;
      everyone = true;
      list.redraw();
    }).catch(() => {});
  }
}
