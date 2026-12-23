/* What a key can do besides typing (plans/keyboards-free.md, release 2).

   A JOB is one thing the site can do, from the list below: the volume, the
   theme, a new text. A person gives a key up to four, done one after another.
   They are kept in preferences.keyJobs,

     { keys: { "<code>": ["<job>", ...] }, hold: "<code>", knob: "<what>",
       types: { "<code>": "<mark>" } }

   where a code is the browser's name for a physical key (KeyboardEvent.code).
   `keys` holds only what the person changed: a key not in it does what
   LAYER_JOBS says, and one with an empty list does nothing.

   WHEN A JOB IS DONE. A key that types, or that moves or edits text, does its
   job only while the jobs are shown: with Fn held on the workbench's drawing,
   its switch on, or, on any page, while the person's own hold key is down. Any
   other key (F1 to F24, a media key, Menu, Pause) does its job on its own. So
   typing is never disturbed. While a run is going only the jobs marked `run`
   are done (keyboards/jobs-run.js).

   `types` is the second layer of a layout: with the hold key down, a key types
   a mark of its own (engine/own-layout.js, pages/own-layout-page.js). It is one
   press and one mark, chosen from HOLD_MARKS, and it wins over a job.

   No job types a letter, and none is given to a key from the start but those
   of the layer, which nothing shows until it is asked for.

   Pure: no DOM, no storage, so the listener on every page, the workbench and
   the gate read one module. */

/* id: [name, the short word on a cap, may be done in a run] */
export const JOB_GROUPS = [
  ["Sound", { soft: ["Volume down", "Soft", 1], loud: ["Volume up", "Loud", 1], mute: ["Sound on or off", "Mute", 1], off: ["Sound off", "Off", 1], on: ["Sound on", "On", 1] }],
  ["Background sound", { play: ["Play or pause", "Play", 1], skip: ["Next track", "Skip", 1], bgsoft: ["Quieter", "Low", 1], bgloud: ["Louder", "High", 1] }],
  ["The test", { fresh: ["New test", "New", 1], again: ["Same words again", "Again", 1], hide: ["Keyboard on the page, on or off", "Keys"], rules: ["Test rules", "Rules"], mods: ["Modifiers", "Mods"] }],
  ["The look", { theme: ["Light or dark", "Theme"], small: ["Smaller text", "Small"], large: ["Larger text", "Large"] }],
  ["The keyboard's lights", { dim: ["Dimmer", "Dim"], lit: ["Brighter", "Lit"], prev: ["Light before", "Prev"], next: ["Next light", "Next"] }],
  ["Open", { find: ["Search", "Find"], shortcuts: ["Keyboard shortcuts", "Help"], practice: ["Practice", "Test"], lessons: ["Lessons", "Learn"], library: ["Library", "Books"], stats: ["Stats", "Stats"], bench: ["Workbench", "Build"] }],
];
export const JOBS = Object.freeze(Object.fromEntries(JOB_GROUPS.flatMap(([group, list]) => Object.entries(list).map(([id, [name, short, run]]) => [id, { id, name, short, run: !!run, group }]))));

/* The layer as it comes: the eight settings keys of release K6, and more. */
export const LAYER_JOBS = Object.freeze({
  Digit1: ["dim"], Digit2: ["lit"], Digit3: ["prev"], Digit4: ["next"], Digit5: ["soft"], Digit6: ["loud"], Digit7: ["off"], Digit8: ["on"],
  Digit9: ["play"], Digit0: ["skip"], Minus: ["small"], Equal: ["large"],
  KeyN: ["fresh"], KeyA: ["again"], KeyT: ["theme"], KeyK: ["hide"], KeyF: ["find"], KeyP: ["practice"], KeyL: ["lessons"], KeyB: ["library"], KeyS: ["stats"],
});
/* What the knob of a 75 percent board can turn. */
export const KNOBS = { volume: "Volume", bg: "Background sound", text: "Text size", light: "Brightness of the lights" };

/* The marks a key can type with the hold key down. */
export const HOLD_MARKS = ".,;:!?'\"-_()[]{}<>/\\|@#$%^&*+=~`0123456789";
export const MAX_JOBS = 4, MAX_KEYS = 120;
const CODE = /^[A-Z][A-Za-z0-9]{0,23}$/;
/* Keys that type, edit, or move about the page: they need the layer. */
const NEEDS_LAYER = /^(Key[A-Z]|Digit\d|Numpad.*|Space|Enter|Tab|Backspace|Delete|Escape|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Intl.*|Semicolon|Quote|Comma|Period|Slash|Arrow.*|Home|End|Page(Up|Down)|CapsLock|Lang\d|KanaMode|Convert|NonConvert)$/;
/* Keys that belong to the computer: never taken. */
const NEVER = /^(Shift|Control|Alt|Meta|OS|Fn|Unidentified|Power|Sleep|WakeUp)/;
/* What can be held to show the layer: a key that types and edits nothing. */
export const canHold = (code) => isKey(code) && !NEEDS_LAYER.test(code);
export const isKey = (code) => typeof code === "string" && CODE.test(code) && !NEVER.test(code);
export const actsAlone = (code) => canHold(code);

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export function cleanKeyJobs(raw) {
  const r = obj(raw), keys = {};
  for (const [code, list] of Object.entries(obj(r.keys)).slice(0, MAX_KEYS)) {
    if (!isKey(code) || !Array.isArray(list)) continue;
    keys[code] = [...new Set(list.filter((j) => Object.hasOwn(JOBS, j)))].slice(0, MAX_JOBS);
  }
  const out = { keys };
  if (canHold(r.hold)) out.hold = r.hold;
  if (Object.hasOwn(KNOBS, r.knob)) out.knob = r.knob;
  const types = {};
  for (const [code, m] of Object.entries(obj(r.types)).slice(0, MAX_KEYS)) if (isKey(code) && NEEDS_LAYER.test(code) && typeof m === "string" && m.length === 1 && HOLD_MARKS.includes(m)) types[code] = m;
  if (Object.keys(types).length) out.types = types;
  return out;
}
/* Every key with a job, as the person has it: { code: [jobs] }. */
export function keyJobsOf(prefs) {
  const k = cleanKeyJobs(obj(prefs).keyJobs), keys = { ...LAYER_JOBS, ...k.keys };
  for (const c of Object.keys(keys)) if (!keys[c].length || c === k.hold) delete keys[c];
  return { keys, hold: k.hold || "", knob: k.knob || "volume", types: k.types || {} };
}
/* The preference with one key's jobs changed. A key put back to what the
   layer gives it leaves the list. */
export function withKeyJobs(prefs, code, list) {
  const k = cleanKeyJobs(obj(prefs).keyJobs);
  if (!isKey(code)) return k;
  const own = LAYER_JOBS[code] || [];
  if (list && list.join() !== own.join()) k.keys[code] = list; else delete k.keys[code];
  return cleanKeyJobs(k);
}
/* A key's name for a list: "KeyR" is R, "F13" itself, "AudioVolumeUp" Audio volume up. */
const MARKS = { Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", ContextMenu: "Menu", IntlBackslash: "The key by left Shift" };
export function keyTitle(code, base = "") {
  if (base) return base.toUpperCase();
  if (MARKS[code]) return MARKS[code];
  const m = /^(?:Key|Digit)(.)$/.exec(code);
  if (m) return m[1];
  if (/^F\d+$/.test(code)) return code;
  const t = code.replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
export const jobsText = (list) => list.map((j, i) => (i ? JOBS[j].name.charAt(0).toLowerCase() + JOBS[j].name.slice(1) : JOBS[j].name)).join(", then ");
