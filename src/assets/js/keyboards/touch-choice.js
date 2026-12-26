/* Which keyboard a person taps on this device, asked in one place by every page
   that types (plans/touch-keyboard.md).

   `mobileKeyboard` holds the choice (util/pref-write.js): "on", the site's, on
   any device; "off", the phone's, chosen with Close or in Settings. With none, a
   touch screen starts with the site's keyboard in the places named in FIRST,
   unless Settings says that it has a real keyboard. */
import { isMobileLike } from "../engine/typing-engine.js";
import { getActive } from "../profiles.js";
import { writePreference, writeSetting, tapChoice, rememberTap } from "../util/pref-write.js";
import { layoutFits, layoutFor, typingLayers } from "../engine/keyboard-layers.js";
import { layoutTitle } from "../engine/layouts.js";
import { resolveBuild } from "./build.js";
import { wornFor } from "./parts.js";
import { inChildRoom } from "../room.js";
import { baseLetter } from "../engine/plain-keys.js";

/* Where it comes up first: everywhere a person types (the owner, December 25,
   2026). A place taken out of this list starts with the phone's own again. */
export const FIRST = new Set(["game", "text"]);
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
export function layoutToTap(chosen, needed, lang = "") {
  if (layoutFits(chosen, needed)) return chosen;
  const other = layoutFor(needed, lang);
  return !other && tapChoice(prefs().mobileKeyboard) === "on" ? chosen : other;
}
/* The same for a round of a game, whose letters are those of its own words:
   { id, needed }, or null where the device's own keyboard serves. A game takes
   a plain letter for an accented one (games/letters.js), so a language with too
   many accents to lie under the keys (Vietnamese) is typed with plain ones. */
export function keysForRound(chosen, letters, lang = "") {
  const plain = Array.from(letters, (c) => (/^[a-z]$/i.test(baseLetter(c)) ? baseLetter(c) : c)).join("");
  for (const needed of [letters, plain]) {
    const id = layoutFits(chosen, needed) ? chosen : layoutFor(needed, lang);
    if (id) return { id, needed };
  }
  /* Two alphabets in one round, the words' and the game's own English: keys for
     each, and one key to go between them. */
  const latin = letters.replace(/[^\p{Script=Latin}]/gu, ""), rest = letters.replace(/\p{Script=Latin}/gu, "");
  if (!latin || !/\p{L}/u.test(rest)) return null;
  const first = keysForRound(chosen, rest, lang), second = first && keysForRound(chosen, latin, "en");
  return second ? { ...first, second: { layout: second.id, needed: second.needed } } : null;
}
const choose = (v) => { writePreference("mobileKeyboard", v); rememberTap(v); };
export const usePhones = () => choose("off");
/* Back to the site's: where it comes up by itself, no choice is needed. */
export const useSites = () => choose(prefs().physicalKeyboard === true ? "on" : "auto");

/* Its size and its form, kept on this device. */
export const SIZES = { min: 80, max: 140, step: 5 };
/* A child's hands land less surely, so a child's place starts with larger keys. */
const CHILD_SIZE = 115;
export const FORMS = ["full", "left", "right", "split"];
export function touchLook(p = prefs()) {
  const size = Number(p.touchKeysSize) || (inChildRoom() ? CHILD_SIZE : 100);
  return { size: Math.min(SIZES.max, Math.max(SIZES.min, size)), form: FORMS.includes(p.touchKeysForm) ? p.touchKeysForm : "full" };
}
export function keepLook({ size, form }) {
  if (size) writePreference("touchKeysSize", size, { quiet: true });
  if (form) writePreference("touchKeysForm", form, { quiet: true });
}
/* Put it up for a box that types a text, where it is this device's keyboard and a
   layout here types that text. False: the device's own is the one to use. */
export function tapKeys(input, needed, more = {}) {
  const id = siteKeyboard("text") && layoutToTap(((getActive() || {}).settings || {}).layout || "qwerty", needed);
  if (!id) { if (!keys || keys.on()) dropKeys(); return false; }
  putKeys({ input, layout: id, needed, look: touchLook(), onLook: keepLook, onClose: usePhones, onLayout: (l) => { writeSetting("layout", l); tapKeys(input, needed, more); }, ...more });
  return true;
}
/* What the first paint needs to draw these keys before any script of the page has
   loaded (partials/practice/early-keys.njk): the layout's name, its letters row by
   row, whether Shift stands under them, the size and form, and the build's shape.
   The colors are kept already (keyboards/skin.js). Null for the keys as they come. */
export function firstKeys(id) {
  const who = getActive() || {}, L = typingLayers(id, ""), look = touchLook(), worn = wornFor(who), r = resolveBuild(who.preferences || {}, undefined, worn);
  const plain = id === "qwerty" && look.size === 100 && look.form === "full" && r.legend.size === "medium" && r.legend.position === "center" && !worn.values.profile;
  return plain ? null : { n: layoutTitle(id), r: L.rows.map((row) => row.map((k) => k.base).join("")), b: L.modsBelow ? 1 : 0, w: L.width, z: look.size, f: look.form, p: [worn.values.profile || "low", r.legend.size, r.legend.position] };
}

/* The keys themselves (engine/virtual-keyboard.js) come only to a device that
   taps them, so that a computer never asks for the file. A page that imports
   them has them from its start; the typing page calls these three, and what it
   asks for before they are here is done when they are. */
let keys = null, waiting = null, lit = null;
export const offerKeys = (k) => { keys = k; };
export function putKeys(o) {
  if (keys) { waiting = null; keys.mount(o); return; }
  const first = !waiting, box = o.input || document.getElementById("tt-input");
  waiting = o;
  /* The device's own keyboard stays closed while they come. */
  if (box) { box.setAttribute("inputmode", "none"); box.setAttribute("readonly", ""); }
  if (first) import("../engine/virtual-keyboard.js").then(() => { const w = waiting; waiting = null; if (w) { keys.mount(w); if (lit != null) keys.light(lit); } }).catch(dropKeys);
}
export function dropKeys() {
  if (keys) { waiting = null; keys.unmount(); return; }
  const box = (waiting && waiting.input) || document.getElementById("tt-input");
  waiting = lit = null;
  /* And the first paint's (partials/practice/early-keys.njk), where the text
     turns out to want the device's own. */
  const early = document.getElementById("tt-vkbd");
  if (early) early.remove();
  document.body.classList.remove("has-vkbd");
  if (box && box.getAttribute("inputmode") === "none") { box.setAttribute("inputmode", box.dataset.inputmode || "text"); box.removeAttribute("readonly"); }
}
export const lightKey = (ch) => { if (keys) keys.light(ch); else lit = ch; };
