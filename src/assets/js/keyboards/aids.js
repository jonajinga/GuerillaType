/* The teaching aids that start on, and a build with a look of its own
   (December 23, 2026). The finger colors tint every cap, and Fading blanks the
   letters a person has learned. Both start on, so nobody asked for them; on a
   keyboard a person has built they would hide the very colors and names that
   were chosen. So each rests where the build wears keycaps, a case, or a board
   of its own, or sets its own legends, unless the person set the switch
   themselves: preferencesAt has a stamp when they have. On the plain keyboard
   nothing changes. In a lesson that teaches the keys the resting finger colors
   show as a mark at the foot of each cap ("marks").

   Pure but for reading what is owned. */
import { activeBuild } from "./build.js";
import { wornFor } from "./parts.js";

export const RESTING = Object.freeze(["keyboardFingerColors", "keyboardLabels"]);
/* Has the build a look of its own? */
export function hasOwnLook(who, build, worn) {
  const p = (who && who.preferences) || {}, b = build || activeBuild(p), v = (worn || wornFor(who, build)).values;
  if (Object.keys((b.settings && b.settings.legend) || {}).length) return true;
  return p.plainKeyboard !== true && !!(v.keycaps || v.case || v.board);
}
/* Does this aid, which is on, rest on this build? */
export function aidRests(who, key, build, worn) {
  const p = (who && who.preferences) || {}, at = (who && who.preferencesAt) || {};
  if (at[key] || !(key === "keyboardFingerColors" ? p[key] === true : p[key] === undefined || p[key] === "fading")) return false;
  return hasOwnLook(who, build, worn);
}
/* How the finger colors show: "on" over the caps, "rest", or "off". */
export const fingerColorsOf = (who) => (((who && who.preferences) || {}).keyboardFingerColors !== true ? "off" : aidRests(who, "keyboardFingerColors") ? "rest" : "on");
