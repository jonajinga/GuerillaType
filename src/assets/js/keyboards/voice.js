/* What a keyboard sounds like (release K4, "Your keyboard's sound";
   plans/keyboards.md, "Switches and sound").

   The sound "Your keyboard" makes follows two things, and this module
   reads both for the engine (engine/sounds.js loads it only when that
   sound is the chosen one):

     feel      linear, tactile, or clicky: the active build's, as the
               workbench decides it (keyboards/build.js, resolveBuild);
     case      plastic, wood, metal or acrylic: the material of the case the
               active build wears (a case the person owns, keyboards/
               parts.js) and, where it wears none, of its board; with
               neither, plain plastic.
     tone      a voice the build wears (Deep, Quiet or Typewriter, bought in
               the Supply Depot and checked against what is owned), which
               takes the place of the feel's own voice; where the build
               wears none, the voice of a partner keyboard that is its board
               (release K9; keyboards/desk-build.js), which plays with that
               keyboard without buying it; "" for the feel's.

     make      what else colors it (engine/sounds.js, shape): the profile of
               the caps, a mat under the board, and the board's size.

   All follow the one rule of the workbench: what a build sets, the build
   wins; what it leaves unset follows what it always followed. */

import { getActive } from "../profiles.js";
import { CASES } from "../quarters/art/art-tokens.js";
import { resolveBuild } from "./build.js";
import { boardIdOf } from "./skin.js";
import { wornFor } from "./parts.js";
import { keyboardInfo } from "./draw.js";
import { knowDeskPartner } from "./desk-partner.js";

export const MATERIALS = ["plastic", "wood", "metal", "acrylic"];

/* The case of a keyboard definition, as a kind of material. */
export function caseKindOf(def) {
  const c = def && def.case;
  if (!c) return "plastic";
  const mat = c.material && CASES[c.material];
  const kind = mat ? mat.kind : c.kind;
  return MATERIALS.includes(kind) ? kind : "plastic";
}

/* The feel, the case and the voice now, for a profile (the active one by
   default; `build` to ask of another). */
export function voiceOf(p = getActive(), build) {
  const prefs = (p && p.preferences) || {};
  let material = "plastic", tone = "", make = {};
  try {
    const all = wornFor(p, build), worn = all.values;
    tone = worn.voice || (all.desk && all.desk.voice) || "";
    make = { profile: worn.profile || "low", mat: !!worn.mat, form: all.form || "" };
    if (worn.case) material = caseKindOf({ case: { material: worn.case } });
    else {
      const id = boardIdOf(p, build);
      const info = id && keyboardInfo(id);
      if (info) material = caseKindOf(info.def);
    }
  } catch { /* nothing worn, no board */ }
  return { feel: resolveBuild(prefs, build).feel, material, tone, make };
}

/* The partners' list read when the desk holds a partner's keyboard the page
   has not heard of (a build with accounts), so its voice is known. */
export const voiceReady = (p = getActive()) => knowDeskPartner(p);
