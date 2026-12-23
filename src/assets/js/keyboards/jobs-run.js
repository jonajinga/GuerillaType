/* Doing a job (keyboards/jobs.js). Each is done the way the site's own
   control does it, through the same writer, so Settings, the menus and the
   page follow, and a few words say what was done. It works on the site's
   volume and theme, never the computer's. Loaded when the first job is done. */
import { getActive } from "../profiles.js";
import { writePreference, applyPreference } from "../util/pref-write.js";
import { toast } from "../util/dom.js";
import { setSoundOn, soundIsOn } from "../util/sound-switch.js";
import { JOBS } from "./jobs.js";

const prefs = () => ((getActive() || {}).preferences) || {};
const step = (v, by, lo, hi, q = 100) => Math.max(lo, Math.min(hi, Math.round((v + by) * q) / q));
const pct = (v) => `${Math.round(v * 100)} percent`;
const tell = (key) => window.dispatchEvent(new CustomEvent("gt:settings-changed", { detail: { key } }));
async function write(key, value) {
  if (!writePreference(key, value, { quiet: true })) return false;
  await applyPreference(key, prefs());
  tell(key);
  return true;
}
const NO_ROOM = "This browser has no room left, so that change was not kept.";
const said = async (ok, words) => ((await ok) ? words : NO_ROOM);

const volume = () => (typeof prefs().soundVolume === "number" ? prefs().soundVolume : 0.5);
export const setVolume = (v) => said(write("soundVolume", step(v, 0, 0, 1)), `Volume: ${pct(step(v, 0, 0, 1))}`);
const bgVolume = () => (typeof prefs().bgVolume === "number" ? prefs().bgVolume : 0.3);
export const setBgVolume = (v) => said(write("bgVolume", step(v, 0, 0, 1)), `Background sound: ${pct(step(v, 0, 0, 1))}`);
const textSize = () => Number(prefs().fontSize) || 1.8;
export const setTextSize = (v) => { const s = step(v, 0, 1.2, 3.2, 10); return said(write("fontSize", s), `Text size: ${s.toFixed(1)}`); };
async function sound(on) {
  const to = on === undefined ? !soundIsOn(prefs()) : on;
  await setSoundOn(to);
  tell("soundMuted");
  return to ? "Sound on" : "Sound off";
}
/* The lights belong to the build, so its own page's writer changes them. */
async function light(what) {
  const [K, B, P, L] = await Promise.all([import("../social/my-keyboard.js"), import("./build.js"), import("./parts.js"), import("../viz/live-keyboard.js")]);
  const kb = K.buildsNow(), b = kb.builds.find((x) => x.id === kb.active) || kb.builds[0], worn = P.wornFor(getActive()), now = B.resolveBuild(prefs(), b, worn).light;
  let patch, words;
  if (what === "dim" || what === "lit") {
    const i = Math.max(0, Math.min(B.BRIGHTNESS.length - 1, B.BRIGHTNESS.indexOf(now.brightness) + (what === "dim" ? -1 : 1)));
    patch = { brightness: B.BRIGHTNESS[i] }; words = `Lights: ${B.BRIGHT_NAMES[B.BRIGHTNESS[i]].toLowerCase()}`;
  } else {
    /* Only the free lights here: one that is owned is worn as a part, on the workbench. */
    const list = B.LIGHT_MODES.filter((m) => !B.PART_LIGHTS.includes(m)), i = list.indexOf(now.mode), mode = list[(Math.max(0, i) + (what === "prev" ? list.length - 1 : 1)) % list.length];
    patch = { mode }; words = `Lights: ${B.LIGHT_NAMES[mode].toLowerCase()}`;
  }
  let next = B.withSetting(kb, b.id, { light: patch });
  if (patch.mode) next = P.withPart(next, b.id, "lights", null) || next;
  if (!K.saveKeyboard(next)) return NO_ROOM;
  L.setKeyboardBuild(B.resolveBuild(prefs(), undefined, P.wornFor(getActive())));
  return words;
}
const go = (url) => () => { if (!(window.gtOpenPanel && window.gtOpenPanel(url, document.activeElement))) location.href = url; return ""; };
const call = (name, none) => () => { const f = window[name]; if (typeof f !== "function") return none || ""; f(); return ""; };
const onTest = (can, open) => () => { const k = window.ttCommandHooks; if (!k || !k[can] || !k[can]()) return "There is no test on this page."; k[open](); return ""; };

const DO = {
  soft: () => setVolume(volume() - 0.1), loud: () => setVolume(volume() + 0.1), mute: () => sound(), off: () => sound(false), on: () => sound(true),
  play: async () => { const m = await import("../bg-sound-ui.js"), was = m.bgStatus(); if (!was.row || was.p.sound === "off") return "Choose a background sound first, in Settings."; await m.toggleBg(); return was.playing ? "Background sound paused" : "Background sound playing"; },
  skip: async () => { const m = await import("../bg-sound-ui.js"); if (!m.bgStatus().playing) return "No background sound is playing."; m.nextBg(); return "Next track"; },
  bgsoft: () => setBgVolume(bgVolume() - 0.1), bgloud: () => setBgVolume(bgVolume() + 0.1),
  fresh: () => { if (window.ttRestart) { window.ttRestart(); return ""; } return go("/practice/")(); },
  again: () => { const k = window.ttCommandHooks; if (!k || !k.canRepeat() || !window.ttRepeat) return "There is no test to repeat yet."; window.ttRepeat(); return ""; },
  hide: () => { const to = prefs().showVirtualKeyboard !== true; return said(write("showVirtualKeyboard", to), to ? "Keyboard shown" : "Keyboard hidden"); },
  rules: onTest("canRules", "openRules"), mods: onTest("canMods", "openMods"),
  theme: call("toggleTheme"),
  small: () => setTextSize(textSize() - 0.1), large: () => setTextSize(textSize() + 0.1),
  dim: () => light("dim"), lit: () => light("lit"), prev: () => light("prev"), next: () => light("next"),
  find: call("openSearch"), shortcuts: call("openShortcuts"),
  practice: go("/practice/"), lessons: go("/lessons/"), library: go("/library/"), stats: go("/stats/"), bench: go("/keyboard/"),
};
export const KNOB = {
  volume: { get: volume, set: setVolume },
  bg: { get: bgVolume, set: setBgVolume },
  text: { get: () => (textSize() - 1.2) / 2, set: (v) => setTextSize(1.2 + v * 2) },
};

/* Do each in turn, and say in one line what was done. */
export async function runJobs(list, { running = false, quiet = false } = {}) {
  const out = [];
  for (const id of list) {
    const j = JOBS[id];
    if (!j || !DO[id] || (running && !j.run)) continue;
    try { const w = await DO[id](); if (w) out.push(w.replace(/\.$/, "")); } catch { out.push(`${j.name} could not be done here`); }
  }
  const line = out.length ? `${out.map((w, i) => (i ? w.charAt(0).toLowerCase() + w.slice(1) : w)).join(", ")}.` : "";
  if (line && !quiet) toast(line);
  return line;
}
