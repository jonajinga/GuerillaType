/* What a keyboard sounds like (release K4, "Your keyboard's sound";
   plans/keyboards.md, "Switches and sound").

   The sound "Your keyboard" makes follows two things, and this module
   reads both for the engine (engine/sounds.js loads it only when that
   sound is the chosen one):

     feel      linear, tactile or clicky: the active build's, as the
               workbench decides it (keyboards/build.js, resolveBuild);
     case      plastic, wood, metal or acrylic: the material of the case of
               the keyboard on the desk of the person's quarters. A build
               has no case of its own yet, so the desk's is the one; with
               no keyboard on the desk the case is plain plastic.

   Both follow the one rule of the workbench: what a build sets, the build
   wins; what it leaves unset follows what it always followed. */

import { getActive } from "../profiles.js";
import { CASES } from "../quarters/art/art-tokens.js";
import { resolveBuild } from "./build.js";
import { deskKeyboardId } from "./skin.js";
import { keyboardInfo } from "./draw.js";

export const MATERIALS = ["plastic", "wood", "metal", "acrylic"];

/* The case of a keyboard definition, as a kind of material. */
export function caseKindOf(def) {
  const c = def && def.case;
  if (!c) return "plastic";
  const mat = c.material && CASES[c.material];
  const kind = mat ? mat.kind : c.kind;
  return MATERIALS.includes(kind) ? kind : "plastic";
}

/* The feel and the case now, for a profile (the active one by default). */
export function voiceOf(p = getActive()) {
  const prefs = (p && p.preferences) || {};
  let material = "plastic";
  try {
    const id = deskKeyboardId(p);
    const info = id && keyboardInfo(id);
    if (info) material = caseKindOf(info.def);
  } catch { /* no desk keyboard */ }
  return { feel: resolveBuild(prefs).feel, material };
}
