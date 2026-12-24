/* One AudioContext for the page, shared by the key sounds
   (engine/sounds.js) and the background sound (engine/bg-sound.js),
   with a gain stage for each: iOS limits how many contexts a page may
   hold, and one context keeps one audio session.

   Made lazily, never before the page has had a press or a key
   (navigator.userActivation), so a call before a gesture is a silent
   no-op rather than a console warning. The two stages are plain gain
   nodes into the destination: the key sounds keep their own volume on
   each note, and the background sets its stage to its own volume. */

let ctx = null;
let keyBus = null;
let bgBus = null;

export function activated() {
  const ua = typeof navigator !== "undefined" ? navigator.userActivation : null;
  return !ua || ua.hasBeenActive !== false;
}

/* The context, made on the first call after a gesture; null before
   one, or where the browser has no Web Audio. */
export function audioContext() {
  /* A closed context can make no sound again: a new one replaces it. */
  if (ctx && ctx.state !== "closed") return ctx;
  if (!activated()) return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx({ latencyHint: "interactive" });
  } catch {
    ctx = null;
  }
  return ctx;
}

/* The context if it was made already; never makes one. */
export function existingContext() {
  return ctx && ctx.state !== "closed" ? ctx : null;
}

/* The context, resumed if the browser suspended it. */
export function liveContext() {
  const c = audioContext();
  if (!c) return null;
  if (c.state === "suspended") { try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch {} }
  return c;
}

/* Where the key sounds go. */
export function keyOutput(c) {
  if (!keyBus || keyBus.context !== c) {
    keyBus = c.createGain();
    keyBus.gain.value = 1;
    keyBus.connect(c.destination);
  }
  return keyBus;
}

/* Where the background goes; its gain is the background volume. */
export function bgOutput(c) {
  if (!bgBus || bgBus.context !== c) {
    bgBus = c.createGain();
    bgBus.gain.value = 0;
    bgBus.connect(c.destination);
  }
  return bgBus;
}

/* Whether a key sound is chosen (sounds.js says so as its choices
   change). The background rests the context when it stops only while no
   key sound is on, or each key would wait for the hardware to wake. */
let keysOn = false;
export function setKeySoundsOn(on) { keysOn = !!on; }
export function keySoundsOn() { return keysOn; }

/* Whether a background sound plays (bg-sound.js says so as it changes). The
   games' music gives way to it (games/score/music.js). */
let background = false;
export function setBackgroundOn(on) { background = !!on; }
export function backgroundOn() { return background; }
