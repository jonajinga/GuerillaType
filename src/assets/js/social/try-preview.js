/* The fitting room's previews (panels/depot.js, social/item-sheet.js):
   what a thing does, shown before it is bought, for the kinds a picture
   cannot wear. Each is one press in the thing's own sheet, and nothing is
   saved.

     cursor      moves along a line of words, as it does in the test
     effect      plays once, as it does on the results card; it plays by
                 itself, too, as its sheet opens
     background  behind your picture, as at the head of the You page
     nameplate   with your own rank and name on it
     lights      on a keyboard, with a few keys pressed
     voice       heard: a few keys, the space bar and Enter
     the other parts of a keyboard, on the keyboard you use

   With less motion asked for, a cursor steps without gliding, an effect
   and moving lights hold still, and the sheet says so. The code that draws
   each comes only when it is asked for. */

import { getActive } from "../profiles.js";
import { itemById } from "../engine/depot.js";
import { rankByNo } from "../engine/rank.js";
import { readSessionCache } from "../util/session-cache.js";
import { htmlEscape } from "../util/dom.js";
import { reducedMotion } from "../util/motion.js";

const LINE = "The quick brown fox jumps over the lazy dog.";
export const SOUND_OFF = "Sound is off. Turn it on to hear this voice.";
/* The kinds with something to show, and the button that shows it. */
const PRESS = {
  cursor: "See it move", effect: "Play it once", background: "See it behind you", nameplate: "See your name on it",
  voices: "Hear it", lights: "See it lit", keycaps: "See it on your keyboard", cases: "See it on your keyboard", artisan: "See it on your keyboard",
  cables: "See it on your keyboard", rests: "See it on your keyboard", profiles: "See it on your keyboard", mats: "See it on your keyboard",
};
const kindOf = (id) => { const it = itemById(id); return !it ? "" : it.slot === "keyboard" ? it.group : it.slot; };
export const previewLabel = (id) => PRESS[kindOf(id)] || "";

let run = 0, timers = [], lights = null;
/* Stop whatever is playing: the sheet closed, or shows something else. */
export function stopPreview() {
  run++;
  for (const t of timers) clearTimeout(t);
  timers = [];
  if (lights) { lights.destroy(); lights = null; }
}
const after = (ms, fn) => { const mine = run; timers.push(setTimeout(() => { if (mine === run) fn(); }, ms)); };

const itemArt = async (id) => {
  const [lazy, views] = await Promise.all([import("../og/outfit-lazy.js"), import("../og/item-views.js")]);
  await lazy.loadDepotItems([id]);
  return { art: lazy.depotItemArt(id), views };
};
const me = () => {
  const p = getActive() || {}, s = readSessionCache();
  const rank = rankByNo(Number(((p.skill || {}).kept || {}).n) || 1);
  return { rank: rank ? rank.name : "", name: (s && s.user && s.user.handle) || p.name || "Your name" };
};

async function cursor(id, pic) {
  const { art, views } = await itemArt(id);
  pic.innerHTML = `<span class="try-line"${reducedMotion() ? "" : " data-glide"}><span class="try-line__at">${views.cursorSvg(art, { height: 34, seed: "try" })}</span>${[...LINE].map((c) => `<span class="try-line__ch">${htmlEscape(c)}</span>`).join("")}</span>`;
  const at = pic.querySelector(".try-line__at"), chs = [...pic.querySelectorAll(".try-line__ch")];
  const to = (k) => {
    const el = chs[Math.min(k, chs.length - 1)];
    at.style.transform = `translate(${el.offsetLeft + (k >= chs.length ? el.offsetWidth : 0)}px, ${el.offsetTop}px)`;
    chs.forEach((c, i) => c.toggleAttribute("data-typed", i < k));
  };
  to(0);
  for (let k = 1; k <= chs.length; k++) after(300 + k * 110, () => to(k));
  return "";
}
async function effect(id, pic) {
  const { art, views } = await itemArt(id);
  const still = reducedMotion();
  pic.innerHTML = views.effectSvg(art, { width: 240, seed: `try${run}`, play: !still, withCss: true });
  return still ? "You ask for less motion, so it holds still here and on your results card." : "";
}
async function background(id, pic, o) {
  const { art, views } = await itemArt(id);
  pic.innerHTML = `<span class="try-head"><span class="try-head__bg">${views.backgroundSvg(art, { width: 300, height: 150, seed: "try" })}</span><span class="try-head__pic">${await o.picture()}</span></span>`;
  return "";
}
async function nameplate(id, pic) {
  const { art, views } = await itemArt(id), who = me();
  pic.innerHTML = views.nameplateSvg(art, { width: 264, rank: who.rank, handle: who.name, seed: "try" });
  const fit = () => views.fitPlateText(pic.querySelector("svg"));
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
  return "";
}

/* The keyboard in use, wearing the person's own parts and this one. */
async function onKeyboard(id, pic) {
  const [draw, parts, mine] = await Promise.all([import("../keyboards/draw.js"), import("../keyboards/parts.js"), import("./my-keyboard.js")]);
  const p = getActive(), part = parts.partOf(id);
  const worn = { ...parts.wornFor(p).values, ...(part && part.kind !== "voice" && part.kind !== "lights" ? { [part.kind]: part.value } : {}) };
  pic.innerHTML = await draw.keyboardSvg(mine.boardNow(p) || draw.PLAIN_ID, "card", { width: 300, worn });
  return part;
}
async function lit(id, pic) {
  const part = await onKeyboard(id, pic);
  const svg = pic.querySelector("svg");
  if (!svg || !part) return "";
  const { createLights } = await import("../keyboards/lights.js");
  const caps = [...svg.querySelectorAll("use")].filter((u) => { const b = u.getBBox(); return b.width > 8 && b.height > 8; });
  const layer = caps[0] && caps[0].parentNode;
  if (!layer) return "";
  const still = reducedMotion();
  lights = createLights({ host: pic, svg: layer });
  const placed = caps.map((g, i) => { const b = g.getBBox(); return { g, id: `try${i}`, x: b.x + 4, y: b.y + 4, w: b.width - 8, h: b.height - 8, transform: g.getAttribute("transform") || "", finger: 1, ch: "" }; });
  lights.rebuild(placed, 300);
  lights.configure({ mode: part.value, color: "amber", color2: "violet", brightness: "bright", speed: "fast", still });
  /* The keys here stand close, with no room between them for a glow, so
     the light lies on the keys. */
  const glow = layer.querySelector(".live-kb__lights");
  if (glow) layer.append(glow);
  /* A few keys, one after another, for the lights that answer a press. */
  for (let k = 0; k < 6; k++) after(300 + k * 420, () => { if (lights) lights.press([caps[(17 + k * 7) % caps.length]]); });
  return still ? "You ask for less motion, so moving lights hold still here and as you type." : "";
}
async function hear(id) {
  const [sounds, parts, voices] = await Promise.all([import("../engine/sounds.js"), import("../keyboards/parts.js"), import("../keyboards/voice.js")]);
  const p = getActive(), part = parts.partOf(id), prefs = sounds.soundPrefsOf(p && p.preferences);
  if (prefs.theme === "off") return SOUND_OFF;
  sounds.setSoundPrefs(prefs);
  const v = { ...voices.voiceOf(p), tone: part ? part.value : "" };
  [..."type", " ", "Enter"].forEach((key, k) => {
    const say = (up) => sounds.previewKeyboardKey(key, v, up);
    if (!k) say(false); else after(k * 170, () => say(false));
    after(k * 170 + 80, () => say(true));
  });
  return "";
}

/* Show what a thing does, in the sheet's picture `pic`. Answers the line
   to say with it, or "". `o.picture()` draws your character. */
export async function playPreview(id, pic, o = {}) {
  stopPreview();
  const kind = kindOf(id);
  if (kind === "voices") return hear(id);
  pic.classList.add("item-sheet__pic--wide");
  if (kind === "cursor") return cursor(id, pic);
  if (kind === "effect") return effect(id, pic);
  if (kind === "background") return background(id, pic, o);
  if (kind === "nameplate") return nameplate(id, pic);
  if (kind === "lights") return lit(id, pic);
  await onKeyboard(id, pic);
  return "";
}
