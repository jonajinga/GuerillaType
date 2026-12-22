/* A keyboard of your own: a build (release K3, "The workbench, free";
   plans/keyboards.md, "The workbench" and "Data").

   A person keeps up to six builds in preferences.keyboard,

     { active: "<id>", builds: [{ id, name, parts: [], settings: {...} }] }

   and one of them is the keyboard under the typing text. `parts` is the
   list of Supply Depot item ids a build wears (release K5, keyboards/
   parts.js: the board first of all, then keycaps, a case, a profile, an
   artisan key, a cable, a wrist rest, a mat, a voice); an id is worn only while the person owns it,
   checked each time the build is read and never by deleting the id;
   `settings` holds the free choices, and every one is optional:

     form       one of the seven shapes of today (viz/keyboard-geometry.js)
     keycaps    "ink" (ink and paper, whatever the desk holds) or unset
     legend     { size, position, shifted }
     feel       linear | tactile | clicky;  depth  shallow | normal | deep
     light      { mode, color, color2, brightness, speed }
     underglow  a light color: an edge light under the case; unset is off

   WHAT A BUILD AND THE REST COMBINE TO (the one rule): a part a build
   wears wins over its board, and its board over the plain one; a thing a
   build sets, the build wins; a thing it leaves unset follows what it
   always followed. So the form follows Settings, Keyboard shape, the
   lights follow Settings, What the keyboard lights, and the keycaps follow
   the build's board (keyboards/skin.js) unless the build chose ink and
   paper or Settings says Use the plain keyboard. Key labels (Fading, Lowercase, Capitals, Blank, Shift),
   the keys drawn, the layout, size, the finger colors, Keep the keyboard
   still and Hide the keyboard while I type stay in Settings, Keyboard.

   SYNC. preferences.keyboard is a map, so sync settles it part by part
   (profiles.js stampChanges, sync/merge.js lwwFields): `active` goes to
   the device that changed it last, and `builds` as one list to the
   device that changed it last. After every fold the map is cleaned here
   (cleanKeyboard): at most six builds, none twice, and an `active` that
   names no build becomes the first.

   Pure: no DOM, no storage, no imports, so profiles, the fold, the
   workbench and the gates read one module. The seven shapes are copied
   here from viz/keyboard-geometry.js (that module loads the layouts, too
   much for the fold); scripts/check-workbench.mjs holds the two equal. */

export const BUILDS_MAX = 6;
/* What can be alive in a Unique keyboard (release K8; keyboards/alive.js). */
export const ALIVE_KINDS = ["daylight", "carriage", "rhythm"];
export const FORMS = ["staggered", "split", "matrix", "split-matrix", "alice", "steno", "steno-matrix"];
export const FEELS = ["linear", "tactile", "clicky"];
export const DEPTHS = ["shallow", "normal", "deep"];
export const LEGEND_SIZES = ["small", "medium", "large"];
export const LEGEND_POSITIONS = ["center", "top-left", "front"];
/* The lights (release K6, "Lights, all of them"). "next" and "press" are
   what Settings calls the next key and each key as you press it, "off" is
   nothing. Ripple, Wave and Color cycle are sold in the Supply Depot (one
   part each, keyboards/parts.js, kind "lights"); the rest are free. */
export const LIGHT_MODES = ["off", "steady", "press", "trail", "ripple", "wave", "breathing", "cycle", "afterglow", "zones", "heat", "next"];
export const SOLD_LIGHTS = ["ripple", "wave", "cycle"];
/* Afterglow (release K8) is earned with a spotless run at 80 wpm and never
   sold; a build wears it as it wears a sold light, only while it is owned. */
export const EARNED_LIGHTS = ["afterglow"];
export const PART_LIGHTS = [...SOLD_LIGHTS, ...EARNED_LIGHTS];
/* While a test runs and Settings says Calm, only these play; any other
   mode rests on Steady until the run ends. Effects lets every mode play. */
export const CALM_LIGHTS = ["off", "steady", "press", "trail", "next", "zones", "heat"];
/* The lights that move on their own or with a press: they take a speed. */
export const MOVING_LIGHTS = ["ripple", "wave", "breathing", "cycle"];
/* The lights a press starts (Ripple spreads from the key, Afterglow stays on it). */
export const PRESS_LIGHTS = ["ripple", "afterglow"];
/* The lights drawn as a glow under the caps (keyboards/lights.js). */
export const GLOW_LIGHTS = ["ripple", "wave", "breathing", "cycle", "afterglow", "zones", "heat"];
export const SPEEDS = ["slow", "medium", "fast"];
export const SPEED_NAMES = { slow: "Slow", medium: "Medium", fast: "Fast" };
/* The lights that take a color of the person's: not the cycle (its own
   colors), the finger zones (the fingers' colors) or Heat (warm). */
export const COLORED_LIGHTS = ["steady", "press", "trail", "ripple", "wave", "breathing"];
export const LIGHT_COLORS = ["accent", "ink", "amber", "green", "blue", "violet"];
export const BRIGHTNESS = ["dim", "medium", "bright"];

/* The names a build can have: chosen from this list and never typed, as
   a pet's name and a handle are, so nothing typed can show on a public
   page. A name is never taken off without joining KEPT_NAMES, which are
   not offered to a new build but are still good on one that has them;
   and none is added while an older page may still be open, since that page
   would give a build with a name it does not know another one. */
export const BUILD_NAMES = [
  "Everyday", "Morning", "Evening", "Weekend", "Warm-up", "Sprint", "Marathon", "Home row",
  "Quiet hours", "Night shift", "Long haul", "Workhorse", "Practice", "Trail mix",
];
const KEPT_NAMES = ["Corner desk", "Back porch"];
export const isBuildName = (n) => BUILD_NAMES.includes(n) || KEPT_NAMES.includes(n);

/* What each light color is, as a CSS color. "accent" and "ink" follow the
   site's theme; the others are mid tones that read on both. */
export const LIGHT_CSS = { accent: "var(--accent)", ink: "var(--fg-0)", amber: "#d9a21b", green: "#6f9a1f", blue: "#3f8fa0", violet: "#7d82d6" };
/* How much of the ring shows. */
export const GLOW = { dim: 0.45, medium: 0.7, bright: 1 };
/* How far a key goes down, in the drawing's units, and the press of each
   feel (plans/keyboards.md, Switches and sound): linear goes down in 60
   ms and up in 120, tactile in 70 with a small bump, clicky in 45 and up
   in 150. Each comes up a little past its place and settles, the clicky one
   most (December 2026). */
export const TRAVEL = { shallow: 2, normal: 3.5, deep: 5 };
export const PRESS = {
  linear: { down: 60, up: 120, easeDown: "linear", easeUp: "cubic-bezier(.25,1.3,.45,1)" },
  tactile: { down: 70, up: 130, easeDown: "cubic-bezier(.3,1.6,.5,1)", easeUp: "cubic-bezier(.25,1.55,.45,1)" },
  clicky: { down: 45, up: 150, easeDown: "linear", easeUp: "cubic-bezier(.25,1.8,.45,1)" },
};

/* Words for each choice, for the page and for its text equivalent. */
export const FORM_NAMES = { staggered: "Staggered", split: "Split", matrix: "Straight columns", "split-matrix": "Split, straight columns", alice: "Alice", steno: "Steno", "steno-matrix": "Steno, straight columns" };
export const FEEL_NAMES = { linear: "Linear", tactile: "Tactile", clicky: "Clicky" };
export const DEPTH_NAMES = { shallow: "Shallow", normal: "Normal", deep: "Deep" };
export const SIZE_NAMES = { small: "Small", medium: "Medium", large: "Large" };
export const POSITION_NAMES = { center: "Center", "top-left": "Top left", front: "Front edge" };
export const LIGHT_NAMES = { off: "Off", steady: "Steady", press: "Glow on press", trail: "Trail", ripple: "Ripple", wave: "Wave", breathing: "Breathing", cycle: "Color cycle", afterglow: "Afterglow", zones: "Finger zones", heat: "Heat", next: "Next key" };
export const COLOR_NAMES = { accent: "Site color", ink: "Ink", amber: "Amber", green: "Green", blue: "Blue", violet: "Violet" };
export const BRIGHT_NAMES = { dim: "Dim", medium: "Medium", bright: "Bright" };

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const oneOf = (v, list) => (list.includes(v) ? v : undefined);
const ID = /^[a-z0-9]{1,12}$/;

/* The free choices, each one of its allowed values or left out. */
export function cleanSettings(raw) {
  const s = obj(raw), out = {};
  const form = oneOf(s.form, FORMS); if (form) out.form = form;
  if (s.keycaps === "ink") out.keycaps = "ink";
  const lg = obj(s.legend), legend = {};
  const size = oneOf(lg.size, LEGEND_SIZES); if (size) legend.size = size;
  const position = oneOf(lg.position, LEGEND_POSITIONS); if (position) legend.position = position;
  if (typeof lg.shifted === "boolean") legend.shifted = lg.shifted;
  if (Object.keys(legend).length) out.legend = legend;
  const feel = oneOf(s.feel, FEELS); if (feel) out.feel = feel;
  const depth = oneOf(s.depth, DEPTHS); if (depth) out.depth = depth;
  const li = obj(s.light), light = {};
  const mode = oneOf(li.mode, LIGHT_MODES); if (mode) light.mode = mode;
  const color = oneOf(li.color, LIGHT_COLORS); if (color) light.color = color;
  const color2 = oneOf(li.color2, LIGHT_COLORS); if (color2) light.color2 = color2;
  const speed = oneOf(li.speed, SPEEDS); if (speed) light.speed = speed;
  const brightness = oneOf(li.brightness, BRIGHTNESS); if (brightness) light.brightness = brightness;
  if (Object.keys(light).length) out.light = light;
  const under = oneOf(s.underglow, LIGHT_COLORS); if (under) out.underglow = under;
  return out;
}

/* The first name on the list that no build holds. */
export function nextName(builds) {
  const used = new Set((builds || []).map((b) => b.name));
  return BUILD_NAMES.find((n) => !used.has(n)) || BUILD_NAMES[0];
}
const newId = (taken) => {
  for (let i = 0; i < 50; i++) {
    const id = "b" + Math.random().toString(36).slice(2, 7);
    if (!taken.has(id)) return id;
  }
  return "b" + Date.now().toString(36);
};

/* One build, cleaned, or null when it is not one. */
function cleanBuild(raw, taken, names) {
  const b = obj(raw);
  if (typeof b.id !== "string" || !ID.test(b.id) || taken.has(b.id)) return null;
  const name = isBuildName(b.name) && !names.has(b.name) ? b.name : nextNameFrom(names);
  taken.add(b.id); names.add(name);
  return { id: b.id, name, parts: Array.isArray(b.parts) ? b.parts.filter((x) => typeof x === "string" && x.length <= 60).slice(0, 40) : [], settings: cleanSettings(b.settings) };
}
const nextNameFrom = (names) => BUILD_NAMES.find((n) => !names.has(n)) || BUILD_NAMES[0];

/* preferences.keyboard as it should be kept: at most six builds, none
   twice, and an active build that exists. Anything that is not a map of
   builds is no keyboard at all: null, which reads as the one default
   build. */
export function cleanKeyboard(raw) {
  const k = obj(raw);
  if (!Array.isArray(k.builds)) return null;
  const taken = new Set(), names = new Set(), builds = [];
  for (const r of k.builds) {
    if (builds.length >= BUILDS_MAX) break;
    const b = cleanBuild(r, taken, names);
    if (b) builds.push(b);
  }
  if (!builds.length) return null;
  return { active: taken.has(k.active) ? k.active : builds[0].id, builds };
}

/* The build every person starts with: one, with nothing chosen, so
   everything follows what it followed before builds. */
export const defaultBuild = () => ({ id: "b1", name: BUILD_NAMES[0], parts: [], settings: {} });

/* The person's builds, as they stand (the default one when none is kept)
   and the id of the active one. */
export function buildsOf(prefs) {
  const k = cleanKeyboard(obj(prefs).keyboard);
  return k || { active: "b1", builds: [defaultBuild()] };
}
export function activeBuild(prefs) {
  const k = buildsOf(prefs);
  return k.builds.find((b) => b.id === k.active) || k.builds[0];
}

/* What a build comes to, with what it leaves unset taken from the
   person's Settings: one object for the drawing, the page and the gates. */
export function resolveBuild(prefs, build, worn) {
  const p = obj(prefs), b = build || activeBuild(p), s = b.settings;
  /* A partner keyboard as the board (release K9; keyboards/desk-build.js,
     carried on `worn.desk`) lends its lights, underglow and legends to what
     the build leaves unset: the build wins, then the desk, then the plain. */
  const d = obj(worn && worn.desk), dl = obj(d.lights), dg = obj(d.legend);
  const setMode = s.light && s.light.mode;
  let mode = setMode || dl.mode || ({ next: "next", react: "press", static: "off" }[p.keyboardMode] || "next");
  /* A light that is sold shows only while the build wears it, and the
     person owns it: otherwise the site's own Steady (keyboards/parts.js,
     as every part is checked). `worn` is parts.js wornOf(); without it
     the caller asks for the choice as made. A sold light that the keyboard
     on the desk names plays with it, since the keyboard was bought; the
     earned Afterglow never does. */
  const fromDesk = !setMode && !!dl.mode && SOLD_LIGHTS.includes(mode);
  if (worn && PART_LIGHTS.includes(mode) && !(worn.values && worn.values.lights === mode) && !fromDesk) mode = "steady";
  return {
    id: b.id, name: b.name,
    form: s.form || (FORMS.includes(p.keyboardShape) ? p.keyboardShape : "staggered"),
    formSet: !!s.form,
    keycaps: s.keycaps === "ink" ? "ink" : "",
    legend: { size: (s.legend && s.legend.size) || dg.size || "medium", position: (s.legend && s.legend.position) || dg.position || "center", shifted: s.legend && typeof s.legend.shifted === "boolean" ? s.legend.shifted : !!dg.shifted },
    feel: s.feel || "linear",
    depth: s.depth || "normal",
    light: { mode, modeSet: !!setMode, fromDesk: !setMode && !!dl.mode && mode === dl.mode, color: (s.light && s.light.color) || dl.color || "accent", color2: (s.light && s.light.color2) || dl.color2 || "violet", brightness: (s.light && s.light.brightness) || dl.brightness || "medium", speed: (s.light && s.light.speed) || dl.speed || "medium" },
    underglow: s.underglow || d.underglow || "",
  };
}

/* The look the drawing is made in (keyboardLook()'s three choices), with
   the build's form in place of Settings' shape where the build chose one, and
   its board, which has a form of its own (viz/board-forms.js). */
export function buildLook(prefs, baseLook, build, worn) {
  const r = resolveBuild(prefs, build, worn && worn.desk ? { desk: worn.desk } : undefined);
  /* `worn` is keyboards/parts.js wornOf(): the profile is a part, so it is
     drawn with the keys (a Sculpted or Round cap is shaped when it is made). */
  const profile = worn && worn.values && worn.values.profile;
  return { ...baseLook, shape: r.form, shifted: r.legend.shifted, position: r.legend.position, board: (worn && worn.form) || "", profile: profile === "sculpted" || profile === "round" ? profile : "low" };
}

/* Does the active build list any part? (Not whether it is owned: that
   needs the Depot, keyboards/parts.js.) */
export const listsParts = (prefs) => activeBuild(obj(prefs)).parts.length > 0;

/* Does this profile draw the plain keyboard: Settings says so, or the
   active build chose ink and paper? Then the keyboard on the desk lends
   its colors to nothing (keyboards/skin.js, stats). */
export const keepsPlain = (prefs) => obj(prefs).plainKeyboard === true || resolveBuild(prefs).keycaps === "ink";

/* The sentence a screen reader gets for the drawing. */
export function describeBuild(r, o = {}) {
  const parts = [
    `${FORM_NAMES[r.form]} form`,
    `${FEEL_NAMES[r.feel].toLowerCase()} switches, ${DEPTH_NAMES[r.depth].toLowerCase()} travel`,
    `${SIZE_NAMES[r.legend.size].toLowerCase()} legends, ${POSITION_NAMES[r.legend.position].toLowerCase()}${r.legend.shifted ? ", with shifted marks" : ""}`,
    `lights: ${LIGHT_NAMES[r.light.mode].toLowerCase()}${COLORED_LIGHTS.includes(r.light.mode) ? `, ${COLOR_NAMES[r.light.color].toLowerCase()}${r.light.mode === "wave" ? ` and ${COLOR_NAMES[r.light.color2].toLowerCase()}` : ""}` : ""}${r.light.mode === "off" || r.light.mode === "next" ? "" : `, ${BRIGHT_NAMES[r.light.brightness].toLowerCase()}`}${MOVING_LIGHTS.includes(r.light.mode) ? `, ${SPEED_NAMES[r.light.speed].toLowerCase()}` : ""}`,
  ];
  if (r.underglow) parts.push(`underglow: ${COLOR_NAMES[r.underglow].toLowerCase()}`);
  if (r.keycaps === "ink") parts.splice(1, 0, "ink and paper caps");
  if (o.parts && o.parts.length) parts.splice(1, 0, `parts: ${o.parts.join(", ")}`);
  return `${r.name}: ${parts.join("; ")}.${o.keys ? " " + o.keys : ""}`;
}

/* ---- changes, as new maps (the page keeps the old for Undo) ---------- */

export function withSetting(kb, id, patch) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  return cleanKeyboard({
    active: k.active,
    builds: k.builds.map((b) => (b.id === id ? { ...b, settings: mergeSettings(b.settings, patch) } : b)),
  });
}
/* A patch is the same shape as settings, a value of null taking one out. */
function mergeSettings(cur, patch) {
  const out = JSON.parse(JSON.stringify(cur || {}));
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = { ...(out[k] || {}) };
      for (const [k2, v2] of Object.entries(v)) { if (v2 === null) delete out[k][k2]; else out[k][k2] = v2; }
    } else if (v === null) delete out[k];
    else out[k] = v;
  }
  return out;
}
export function withActive(kb, id) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  return k.builds.some((b) => b.id === id) ? { ...k, active: id } : k;
}
/* A new build, copied from the one being made so it starts as it is,
   with the next name on the list. Returns { kb, id }, or null at six. */
export function withNewBuild(kb, fromId) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  if (k.builds.length >= BUILDS_MAX) return null;
  const from = k.builds.find((b) => b.id === fromId) || k.builds[0];
  const id = newId(new Set(k.builds.map((b) => b.id)));
  const made = { id, name: nextName(k.builds), parts: from.parts.slice(), settings: JSON.parse(JSON.stringify(from.settings)) };
  return { kb: { active: k.active, builds: [...k.builds, made] }, id };
}
/* A build taken out for good; the last one cannot be. */
export function withoutBuild(kb, id) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  if (k.builds.length < 2 || !k.builds.some((b) => b.id === id)) return null;
  const builds = k.builds.filter((b) => b.id !== id);
  return { active: k.active === id ? builds[0].id : k.active, builds };
}
/* The names a build may take: the one it has, then those no other build holds. */
export function namesFor(kb, id) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  const mine = (k.builds.find((b) => b.id === id) || {}).name, used = new Set(k.builds.map((b) => b.name));
  return [...(mine ? [mine] : []), ...BUILD_NAMES.filter((n) => !used.has(n))];
}
export function withName(kb, id, name) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  if (!namesFor(k, id).includes(name)) return null;
  return cleanKeyboard({ active: k.active, builds: k.builds.map((b) => (b.id === id ? { ...b, name } : b)) });
}
/* A build started over: its name and its place stay, and everything on it is
   the site's own again. What it wore is still the person's. */
export function startedOver(kb, id) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  if (!k.builds.some((b) => b.id === id)) return null;
  return cleanKeyboard({ active: k.active, builds: k.builds.map((b) => (b.id === id ? { ...b, parts: [], settings: {} } : b)) });
}
