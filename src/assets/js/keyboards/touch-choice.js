/* Which keyboard a person taps on this device, asked in one place by every page
   that types (plans/touch-keyboard.md).

   `mobileKeyboard` holds the choice (util/tap-choice.js): "on", the site's, on
   any device; "off", the phone's, chosen with Close or in Settings. With none, a
   touch screen starts with the site's keyboard in the places named in FIRST,
   unless Settings says that it has a real keyboard. */
import { isMobileLike } from "../engine/typing-engine.js";
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { tapChoice } from "../util/tap-choice.js";
import { layoutFits, layoutFor } from "../engine/keyboard-layers.js";

/* Where it comes up first. The test and the rest join when the owner says so. */
export const FIRST = new Set(["game"]);
const prefs = () => ((getActive() || {}).preferences) || {};
const asked = () => { try { return new URLSearchParams(location.search).get("vkbd"); } catch { return null; } };

/* Is the site's keyboard the one for this place ("game" or "text")? */
export function siteKeyboard(place, p = prefs()) {
  const q = asked();
  if (q === "1") return true;
  const is = tapChoice(p.mobileKeyboard);
  if (q === "0" || is === "off") return false;
  if (is === "on") return true;
  return FIRST.has(place) && isMobileLike() && p.physicalKeyboard !== true;
}
/* A touch screen whose person chose the phone's keyboard: show the way back. */
export const onPhones = (p = prefs()) => tapChoice(p.mobileKeyboard) === "off" && isMobileLike();
/* The layout to draw for a text: the person's, or one of its script; "" where
   no layout here types it, and the phone's own keyboard is the one to use. */
export function layoutToTap(chosen, needed) {
  if (layoutFits(chosen, needed)) return chosen;
  const other = layoutFor(needed);
  return !other && tapChoice(prefs().mobileKeyboard) === "on" ? chosen : other;
}
export const usePhones = () => writePreference("mobileKeyboard", "off");
/* Back to the site's: where it comes up by itself, no choice is needed. */
export const useSites = () => writePreference("mobileKeyboard", prefs().physicalKeyboard === true ? "on" : "auto");

/* Its size and its form, kept on this device. */
export const SIZES = { min: 80, max: 140, step: 5 };
export const FORMS = ["full", "left", "right", "split"];
export function touchLook(p = prefs()) {
  const size = Number(p.touchKeysSize) || 100;
  return { size: Math.min(SIZES.max, Math.max(SIZES.min, size)), form: FORMS.includes(p.touchKeysForm) ? p.touchKeysForm : "full" };
}
export function keepLook({ size, form }) {
  if (size) writePreference("touchKeysSize", size, { quiet: true });
  if (form) writePreference("touchKeysForm", form, { quiet: true });
}
