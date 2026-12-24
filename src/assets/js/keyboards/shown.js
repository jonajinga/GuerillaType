/* THE KEYBOARD A PERSON BUILT, DRAWN (the owner, December 23, 2026: "I'd really
   like it if the keyboard a user designs is used one for one (look and act like)
   it on typing sessions and not a dumbed down version").

   One function draws a build for the workbench (pages/keyboard-page.js) and for
   every page it is typed on (pages/practice-boot.js: tests, lessons, drills,
   books, and live races), so the two cannot drift apart: the form, the case, the
   mat, the rest and the cable round it, the colors, the legends, the lights, the
   feel, the wear, and what is alive in it. scripts/check-keyboard-one-for-one.mjs
   draws the same builds on both pages and compares them part by part.

   What differs is what belongs to the person and not to the build, and it lies
   over the build where it is typed on: the next key, the finger colors, Fading,
   Blank keys, the size of the keyboard, and Calm. Finger colors and Fading rest
   on a build with a look of its own until a person asks for them (aids.js). The workbench shows every
   letter and plays every light. */
import { keyboardLook } from "../viz/keyboard-geometry.js";
import { mountLiveKeyboard, showLiveKeyboard, setKeyboardBuild, setKeyboardSize, setKeyboardStill, setKeyboardSkin, setKeyboardHeat, setKeyboardAlive, setKeyboardWear, setKeyboardEffects } from "../viz/live-keyboard.js";
import { heatLetters } from "../viz/key-fade.js";
import { resolveBuild, buildLook, cleanKeyboard } from "./build.js";
import { wornFor } from "./parts.js";
import { stageFor, colorExtras } from "./extras.js";
import { skinNow, skinLater, skinOf, aliveOf } from "./skin.js";
import { wearNow } from "./wear.js";
import { aidRests } from "./aids.js";

/* The look a build is drawn in. The first paint asks for it too, since it says
   how much room the drawing takes. A build has a number row: the settings keys
   live on it, so Letters only is for a person who has made no build. */
export function lookFor(who, build, worn, { bench = false, marks = false } = {}) {
  const p = (who && who.preferences) || {}, base = keyboardLook(p), built = bench || !!cleanKeyboard(p.keyboard);
  return {
    ...buildLook(p, { ...base, keys: built && base.keys === "letters" ? "numbers" : base.keys }, build, worn),
    labels: base.labels === "fading" && (bench || aidRests(who, "keyboardLabels", build, worn)) ? "lower" : base.labels,
    stage: stageFor(worn && worn.values), fn: true, typed: !bench, marks,
  };
}

/* Draw it. `who` is the profile. `o`:
     layout   the layout to draw;
     bench    the workbench: a picture of the build, at its full size;
     build    the build (the active one);
     fresh    caps with no wear, which are only being tried;
     marks    each finger's color as a mark at the foot of its caps;
     onSkin   hears the look and the colors just before they go on.
   Returns { look, worn, r, layout }. */
let run = 0;
export function showBuild(who, o = {}) {
  const p = (who && who.preferences) || {}, bench = !!o.bench, worn = wornFor(who, o.build), r = resolveBuild(p, o.build, worn);
  const look = lookFor(who, o.build, worn, { bench, marks: !!o.marks }), layout = o.layout || "qwerty", host = document.getElementById("tt-live-keyboard");
  mountLiveKeyboard(layout, look);
  let heat = {};
  if (r.light.mode === "heat") { try { heat = heatLetters(who, layout); } catch { /* no numbers yet */ } }
  setKeyboardHeat(heat);
  setKeyboardEffects(bench || p.keyboardEffects !== "calm");
  setKeyboardBuild(r);
  setKeyboardSize(bench ? 1 : p.keyboardSize);
  setKeyboardStill(p.keyboardStill === true);
  setKeyboardWear(o.fresh ? null : wearNow(p, worn));
  /* The colors kept from the last visit go on at once; else they are worked out. */
  const mine = ++run, kept = bench ? null : skinNow(who);
  if (!bench) setKeyboardSkin(kept);
  if (!kept) (bench ? skinOf(who, o.build) : skinLater(who)).then((rec) => { if (mine !== run) return; if (o.onSkin) o.onSkin(look, rec); setKeyboardSkin(rec); }).catch(() => {});
  setKeyboardAlive(aliveOf(who, o.build));
  colorExtras(host, worn.values);
  showLiveKeyboard(true);
  return { look, worn, r, layout };
}
