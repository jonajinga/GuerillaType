/* Settings > Keyboard > On-screen keyboard: its shape, its labels and
   how many keys it draws (the owner's request of 2 November 2026), and
   the first paint's room for it.

   Each list saves its preference through util/pref-write.js, the code
   Quick settings in the test's More menu uses, with the value its
   option names, so the two cannot disagree. keyboardLook() cleans what
   the profile holds before a list shows it.

   The practice page draws the keyboard's room before any module loads,
   from the box kept in tt:first-test (kv, with kl naming the board it
   belongs to). A change here to the layout, the shape or the key count
   changes that box, so the box is worked out here, from the same
   geometry the drawing uses, and the next practice page opens with the
   right room. The same goes for turning the keyboard on or off, and the
   typing keyboard, which takes the drawing's place: k is whether the
   first paint keeps the room at all. */

import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { keyboardLook, viewBoxFor, boxKey, drawnLayout } from "../viz/keyboard-geometry.js";
import { keepsPlain } from "../keyboards/build.js";
import { lookFor } from "../keyboards/shown.js";
import { wornFor } from "../keyboards/parts.js";

const LISTS = [["keyboardShape", "shape"], ["keyboardLabels", "labels"], ["keyboardKeys", "keys"]];
const $ = (id) => document.getElementById(id);
const prefs = () => ((getActive() || {}).preferences) || {};

/* The record the first paint reads, brought up to date for the keyboard
   as the profile now stands. Written only after a person's change. */
export function patchKeyboardBox() {
  try {
    const p = getActive() || {};
    const pr = p.preferences || {};
    const layout = drawnLayout(pr, ($("set-layout") && $("set-layout").value) || (p.settings || {}).layout || "qwerty");
    /* The desk keyboard's colors, kept for the first paint (keyboards/
       skin.js), are dropped when the plain keyboard is chosen. */
    if (keepsPlain(pr)) localStorage.removeItem("tt:kb-skin");
    const had = localStorage.getItem("tt:first-test");
    const rec = (had ? JSON.parse(had) : null) || {};
    const k = pr.showVirtualKeyboard === true && pr.mobileKeyboard !== true;
    if (!had && !k && pr.mobileKeyboard !== true) return;
    rec.k = k ? 1 : 0;
    if (pr.mobileKeyboard === true) rec.tk = 1; else delete rec.tk;
    if (k) {
      /* The board of the active build and its form, or the shape it chose (keyboards/build.js). */
      const look = lookFor(pr, undefined, wornFor(p));
      rec.kv = viewBoxFor(layout, look);
      rec.kl = boxKey(layout, look);
    } else {
      delete rec.kv;
      delete rec.kl;
    }
    const json = JSON.stringify(rec);
    if (json !== had) localStorage.setItem("tt:first-test", json);
  } catch {}
}

export function mountKeyboardSettings() {
  const sync = () => {
    const look = keyboardLook(prefs());
    for (const [key, part] of LISTS) { const el = $("pref-" + key); if (el) el.value = look[part]; }
    /* The layout it draws: "" follows the keyboard layout. */
    const kl = $("pref-keyboardLayout");
    if (kl) { const v = prefs().keyboardLayout || ""; kl.value = v; if (kl.value !== v) kl.value = ""; }
  };
  sync();
  for (const [key] of LISTS) {
    const el = $("pref-" + key);
    if (!el) continue;
    const save = () => {
      if (prefs()[key] === el.value) return;
      writePreference(key, el.value);
      patchKeyboardBox();
    };
    el.addEventListener("change", save);
    el.addEventListener("input", save);
  }
  const kl = $("pref-keyboardLayout");
  if (kl) kl.addEventListener("change", () => {
    if ((prefs().keyboardLayout || "") === kl.value) return;
    writePreference("keyboardLayout", kl.value);
    patchKeyboardBox();
  });
  /* The layout, the switch for the keyboard and the typing keyboard's:
     settings-boot.js saves them; the box follows a moment later. */
  for (const id of ["set-layout", "pref-showVirtualKeyboard", "pref-mobileKeyboard", "pref-plainKeyboard"]) {
    const el = $(id);
    if (el) el.addEventListener("change", () => setTimeout(patchKeyboardBox, 0));
  }
  return { sync };
}
