/* What the guide says about the keyboards you own, the workbench and the
   keyboard's lights, from the catalog and the builds' own tables
   (engine/keyboard-catalog.js, keyboards/build.js, keyboards/parts.js),
   never written by hand: how many things each group of the Keyboards shelf
   holds, which are earned and how, which lights are free, sold, earned or
   calm, and how many builds a person keeps. A default export only (see
   wordlistGroups.js for why). */
import { KEYBOARDS, KEYBOARD_GROUPS } from "../assets/js/engine/keyboard-catalog.js";
import { FEATS } from "../assets/js/engine/depot.js";
import {
  BUILDS_MAX, BUILD_NAMES, LIGHT_MODES, LIGHT_NAMES, SOLD_LIGHTS, EARNED_LIGHTS, CALM_LIGHTS, MOVING_LIGHTS, LIGHT_COLORS, COLOR_NAMES,
  BRIGHTNESS, BRIGHT_NAMES, SPEEDS, SPEED_NAMES, FEELS, FEEL_NAMES, DEPTHS, DEPTH_NAMES, ALIVE_KINDS,
} from "../assets/js/keyboards/build.js";
import { PART_KINDS, PART_NAMES } from "../assets/js/keyboards/parts.js";

const low = (s) => s.replace(/^./, (c) => c.toLowerCase());
const and = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);
const or = (xs) => (xs.length < 3 ? xs.join(" or ") : `${xs.slice(0, -1).join(", ")}, or ${xs[xs.length - 1]}`);
const earned = KEYBOARDS.filter((k) => k.grade === "revolutionary");
const names = (modes) => modes.map((m) => LIGHT_NAMES[m]);

export default {
  /* One row for each group of the shelf, with how many things it holds (the earned ones included). */
  groups: KEYBOARD_GROUPS.map((g) => ({ id: g.id, name: g.head, count: KEYBOARDS.filter((k) => k.group === g.id).length })),
  /* The things that are earned, never sold: what each is and how it is earned. */
  earned: earned.map((k) => ({ name: k.name, how: FEATS[k.id] ? low(FEATS[k.id].how.replace(/^Earned (by|with) /, "")) : "" })),
  earnedCount: earned.length,
  alive: ALIVE_KINDS.length,
  /* The workbench: builds, parts and the free choices. */
  buildsMax: BUILDS_MAX,
  buildNames: BUILD_NAMES.length,
  partKinds: PART_KINDS.length,
  partNames: and(PART_KINDS.map((k) => low(PART_NAMES[k]))),
  feels: and(FEELS.map((f) => low(FEEL_NAMES[f]))),
  depths: or(DEPTHS.map((d) => low(DEPTH_NAMES[d]))),
  /* The lights: all of them, the sold ones, the earned one, and the calm ones. */
  lights: { count: LIGHT_MODES.length, all: and(names(LIGHT_MODES).map(low)), sold: and(names(SOLD_LIGHTS)), soldCount: SOLD_LIGHTS.length,
    earned: and(names(EARNED_LIGHTS)), calm: and(names(CALM_LIGHTS).map(low)), calmCount: CALM_LIGHTS.length,
    moving: and(names(MOVING_LIGHTS).map(low)), colors: and(LIGHT_COLORS.map((c) => low(COLOR_NAMES[c]))),
    brightness: and(BRIGHTNESS.map((b) => low(BRIGHT_NAMES[b]))), speeds: and(SPEEDS.map((s) => low(SPEED_NAMES[s]))),
    free: names(LIGHT_MODES.filter((m) => !SOLD_LIGHTS.includes(m) && !EARNED_LIGHTS.includes(m))).length },
};
