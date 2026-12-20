/* Settings > Text and cursor > Cursor: the two controls that are not a plain switch
   or list (util/cursor-look.js; notes/cursor-options.md).

     - My cursor color: shown while Cursor color is "My own color",
       saved as you pick, with a line under it that says how easy it is
       to see on the theme in use, and what the practice page will draw
       when it is hard to see.
     - Cursor place on the tape: a slider from 10 to 90 percent, with its
       value beside the label.

   settings-boot.js binds the switches and lists like every other one
   and keeps the practice page's first paint told. */

import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { cursorLook, contrastOn, inkToward, cursorPapers, TAPE_MARGIN } from "../util/cursor-look.js";

const prefs = () => ((getActive() || {}).preferences) || {};

export function mountCursorSettings({ signal } = {}) {
  const syncs = [];
  const kind = document.getElementById("pref-cursorColor");
  const row = document.getElementById("pref-cursorColorCustom-row");
  const pick = document.getElementById("pref-cursorColorCustom");
  const check = document.getElementById("pref-cursorColorCustom-check");
  if (kind && row && pick) {
    /* The list may not show the profile's value yet when this runs
       (settings-boot.js fills the lists after), so the first look is at
       the profile. */
    const show = (v = kind.value) => { row.hidden = v !== "custom"; };
    const paint = () => {
      if (!check) return;
      const cs = getComputedStyle(document.documentElement);
      const tok = (k) => cs.getPropertyValue("--" + k).trim();
      const paper = tok("bg-0");
      const r = contrastOn(pick.value, paper);
      if (r == null) { check.textContent = ""; return; }
      const dim = document.documentElement.hasAttribute("data-backdrop") ? Number(document.documentElement.getAttribute("data-backdrop-dim")) || 0 : 0;
      const ink = inkToward(pick.value, tok("fg-0"), cursorPapers({ "bg-0": paper }, dim), 3);
      const moved = ink && ink.toLowerCase() !== pick.value.toLowerCase();
      check.dataset.ok = moved ? "false" : "true";
      check.textContent = !moved
        ? `Easy to see on this theme: ${r.toFixed(1)}:1 on the page, where a cursor needs 3:1.`
        : r >= 3
          ? "Easy to see on the page, but not over the background picture. The practice page draws the cursor a little closer to the text color there."
          : `Hard to see on this theme: ${r.toFixed(1)}:1 on the page, where a cursor needs 3:1. The practice page draws the cursor in the nearest color that reaches it.`;
    };
    syncs.push(() => { const l = cursorLook(prefs(), {}); pick.value = l.custom; show(l.color); paint(); });
    kind.addEventListener("change", () => { show(); paint(); });
    const save = (quiet) => writePreference("cursorColorCustom", pick.value.toLowerCase(), { quiet });
    pick.addEventListener("input", () => { save(true); paint(); });
    pick.addEventListener("change", () => { save(false); paint(); });
    /* A theme put on by the grid, the header's button or a picture
       changes what is easy to see. */
    const watch = new MutationObserver(() => requestAnimationFrame(paint));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "data-backdrop-dim"] });
    /* The Settings dialog closing ends it (panels.js). */
    if (signal) signal.addEventListener("abort", () => watch.disconnect());
  }

  const tape = document.getElementById("pref-tapeMargin");
  const out = document.getElementById("pref-tapeMargin-out");
  if (tape) {
    const label = () => { if (out) out.textContent = `${tape.value}%`; };
    syncs.push(() => { tape.value = String(cursorLook(prefs(), {}).tapeMargin); label(); });
    const save = (quiet) => {
      const v = Math.max(TAPE_MARGIN.min, Math.min(TAPE_MARGIN.max, Math.round(Number(tape.value) || TAPE_MARGIN.dflt)));
      writePreference("tapeMargin", v, { quiet });
    };
    tape.addEventListener("input", () => { label(); save(true); });
    tape.addEventListener("change", () => { label(); save(false); });
  }
  /* Show the profile's values; run again after a preset changes them. */
  const sync = () => syncs.forEach((f) => f());
  sync();
  return { sync };
}
