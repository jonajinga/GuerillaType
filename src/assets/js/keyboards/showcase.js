/* The showcase (release K7, "The showcase"; plans/keyboards.md, "The
   showcase"). A build drawn for somebody else's eyes, and a run typed out on
   it. It loads only when a page asks: the public page when its build comes
   on screen or Play is pressed, and the workbench when Play my best run is.
   The typing page never loads it.

   DRAWING. The build is the live keyboard's own drawing (viz/live-keyboard.js)
   in a box of the page's own, so a keyboard on a public page and the one under
   somebody's typing text are one picture: the same caps, the same lights, the
   same press. What the visitor has chosen in Settings does not change it: the
   build, its form, its legends and its light are the person's. The page shows
   a still frame; a recording moves the keys only while it plays.

   PLAYING. A run is a keystroke log (share/codec.js, the log the account
   service keeps for a leaderboard run and this browser keeps for a run of its
   own). Each key goes down and comes up on the drawing through showKey(),
   which does what a hand's key does: the press, the light the build has, the
   flash guard. A gap longer than a second is shortened to a second, as the
   replay page shortens it, so a run plays in a little less than its own time.
   The keys never leave the page: nothing is sent anywhere.

   SOUND. Off until the person turns it on. The voice is the build's own: its
   feel, the material of its case and the voice it wears, heard through the
   site's one sound engine (engine/sounds.js previewKeyboardKey). Turning it
   on here changes nothing the visitor has kept in Settings. */

import { mountLiveKeyboard, showLiveKeyboard, setKeyboardBuild, setKeyboardSize, setKeyboardStill, setKeyboardSkin, setKeyboardPerson, showKey } from "../viz/live-keyboard.js";
import { KB_LOOK_DEFAULTS } from "../viz/keyboard-geometry.js";
import { getLayout } from "../engine/layouts.js";
import { resolveBuild, buildLook, describeBuild } from "./build.js";
import { cleanPublicBuild, buildOfPublic } from "./public-build.js";
import { wornOf, partOf, pieceOf, PART_KINDS, PART_NAMES } from "./parts.js";
import { keyboardInfo, boardName } from "./draw.js";
import { stageFor, colorExtras } from "./extras.js";
import { skinOfValues } from "./skin.js";
import { caseKindOf } from "./voice.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, MARK_SKIP, decodeLog, fromBase64Url, withoutRule } from "../share/codec.js";

/* The longest the player waits between two keys, in milliseconds, and how
   long a key stays down. */
export const GAP_MAX = 1000;
export const HOLD_MS = 70;

/* A public build, checked again here: or null. */
export const checked = (raw) => cleanPublicBuild(raw, pieceOf);

/* What a keyboard on the page is drawn from: { build, worn, r }. */
export function wearOf(pub) {
  const build = buildOfPublic(pub), worn = wornOf(build, new Set(build.parts));
  return { build, worn, r: resolveBuild({}, build, worn) };
}

/* What it is made of, for the line under its name: "75 percent board, olive
   and sand keycaps, walnut case with dovetails.", or "" for the plain one. */
const AFTER = { keycaps: "keycaps", case: "case", profile: "profile", artisan: "on Escape", cable: "cable", rest: "wrist rest", mat: "mat", voice: "voice" };
/* A part's name without its kind. The key that wears a picture is yours to
   whoever owns it, and theirs to whoever reads their page. */
const shortName = (id) => partOf(id).name.replace(/^[^,]+,\s*/, "").replace(/^your /, "their ");
/* "walnut with dovetails" and "case" are "walnut case with dovetails". */
const withNoun = (t, noun) => { const i = t.indexOf(" with "); return i > 0 ? `${t.slice(0, i)} ${noun}${t.slice(i)}` : `${t} ${noun}`; };
/* The mark its board has earned by use, in words. */
export const markText = (pub) => (pub.mark ? `typed on for over ${pub.mark} hours` : "");
export function madeOf(pub) {
  const { worn } = wearOf(pub), info = worn.ids.board && keyboardInfo(worn.ids.board), out = [];
  if (pub.free) out.push("board of their own");
  if (info) { const t = boardName(info); out.push(/\bboard$|keyboard$/i.test(t) ? t : `${t} board`); }
  for (const k of PART_KINDS) if (worn.ids[k]) out.push(withNoun(shortName(worn.ids[k]), AFTER[k]));
  if (pub.mark) out.push(markText(pub));
  const t = out.join(", ");
  return t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}.` : "";
}

/* Draw the build in the box the page holds (#tt-live-keyboard with its svg).
   `layout` is the layout the person types on, when the site draws it. Still
   unless `moving`. Resolves to the sentence a screen reader gets. */
let run = 0;
export async function drawBuild(pub, { layout = "qwerty", moving = false, keepStill = false, pic } = {}) {
  const mine = ++run;
  const { build, worn, r } = wearOf(pub);
  const look = { ...buildLook({}, { ...KB_LOOK_DEFAULTS, labels: "lower", keys: "numbers" }, build, worn), stage: stageFor(worn.values) };
  mountLiveKeyboard(getLayout(layout) ? layout : "qwerty", look);
  setKeyboardBuild(r);
  setKeyboardSize(1);
  setKeyboardStill(keepStill || !moving);
  const skin = await skinOfValues({ ...worn.values, board: r.keycaps === "ink" ? "" : worn.values.board });
  if (mine === run) { setKeyboardPerson(pic); setKeyboardSkin(skin); colorExtras(document.getElementById("tt-live-keyboard"), worn.values); }
  showLiveKeyboard(true);
  const names = PART_KINDS.filter((k) => worn.ids[k]).map((k) => `${PART_NAMES[k].toLowerCase()} ${shortName(worn.ids[k]).toLowerCase()}`);
  const info = worn.ids.board && keyboardInfo(worn.ids.board);
  if (pub.free) names.unshift("a board of their own");
  if (info) names.unshift(`board ${boardName(info).toLowerCase()}`);
  if (pub.mark) names.push(markText(pub));
  return describeBuild(r, { parts: names });
}
export const setMoving = (on, keepStill) => setKeyboardStill(keepStill || !on);

/* ---- sound ---- */
let sounds = null;
async function engine() { return (sounds ||= await import("../engine/sounds.js")); }
/* What a key of this build sounds like: { feel, material, tone }. */
export function heardOf(pub) {
  const { worn, r } = wearOf(pub);
  const info = worn.ids.board && keyboardInfo(worn.ids.board);
  return { feel: r.feel, material: worn.values.case ? caseKindOf({ case: { material: worn.values.case } }) : caseKindOf(info && info.def), tone: worn.values.voice || "" };
}
/* Make the page ready to sound keys (a person's press has asked for it):
   the volume they keep, or half. Nothing is written to their profile. */
export async function readySound(volume) {
  const s = await engine();
  s.setSoundPrefs({ theme: "keyboard", volume: volume > 0 ? volume : 0.5, release: true, haptics: false, errorAlone: false });
  return s;
}
/* A few keys, as a sample. Resolves when they are done, or when `going` says
   that another has taken its place. */
export const sample = (pub, volume) => sampleHeard(heardOf(pub), volume);
export async function sampleHeard(heard, volume, word = "keyboard", going = () => true) {
  const s = await readySound(volume);
  return new Promise((done) => {
    let i = 0;
    const next = () => {
      if (i >= word.length || !going()) { done(); return; }
      const ch = word[i++];
      s.previewKeyboardKey(ch, heard);
      showKey(ch, true);
      setTimeout(() => { s.previewKeyboardKey(ch, heard, true); showKey(ch, false); setTimeout(next, 90); }, HOLD_MS);
    };
    next();
  });
}

/* ---- the log ---- */
/* Entries ([character, milliseconds] and the marks) from a proof's log
   (base64url of the log's bytes), or [] when it cannot be read. */
export function entriesOfProof(log) {
  try { return decodeLog(fromBase64Url(String(log || ""))).entries || []; } catch { return []; }
}

/* What the text on the page reads after this entry: the characters typed so
   far, with backspaces taking them back. */
export function typedAfter(text, ch) {
  if (ch === MARK_BACKSPACE) return text.slice(0, -1);
  if (ch === MARK_WORD_BACKSPACE) return text.replace(/\S*\s*$/, "");
  if (ch === MARK_PAUSE || ch === MARK_END || ch === MARK_SKIP || typeof ch !== "string") return text;
  return text + ch;
}

/* Play the log on the drawing. `o`: sound ({ heard, s } or null), speed (1),
   onText (the text so far), onEnd. Returns { stop(), playing() }. */
export function play(log, o = {}) {
  const entries = withoutRule(log);
  const speed = o.speed > 0 ? o.speed : 1;
  let i = 0, text = "", timer = 0, over = false;
  const down = new Map();
  const finish = (done) => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    for (const [k, t] of down) { clearTimeout(t); showKey(k, false); }
    down.clear();
    if (o.onEnd) o.onEnd(done);
  };
  const act = (ch) => {
    if (ch === MARK_END) { finish(true); return false; }
    text = typedAfter(text, ch);
    if (o.onText) o.onText(text);
    const key = ch === MARK_BACKSPACE || ch === MARK_WORD_BACKSPACE ? "Backspace" : ch === "\n" ? "Enter" : ch;
    if (typeof key !== "string" || !key || ch === MARK_PAUSE || ch === MARK_SKIP) return true;
    if (down.has(key)) { clearTimeout(down.get(key)); showKey(key, false); }
    showKey(key, true);
    if (o.sound) o.sound.s.previewKeyboardKey(key, o.sound.heard);
    down.set(key, setTimeout(() => {
      down.delete(key);
      showKey(key, false);
      if (o.sound) o.sound.s.previewKeyboardKey(key, o.sound.heard, true);
    }, HOLD_MS));
    return true;
  };
  const step = () => {
    if (over) return;
    if (i >= entries.length) { finish(true); return; }
    const e = entries[i++];
    const wait = Math.min(Math.max(0, Number(e[1]) || 0), GAP_MAX) / speed;
    timer = setTimeout(() => { if (act(e[0])) step(); }, wait);
  };
  step();
  return { stop: () => finish(false), playing: () => !over };
}
