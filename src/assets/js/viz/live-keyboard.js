/* Live virtual keyboard. Renders an SVG of the active layout below the
   typing surface and highlights the next-expected key in the accent
   color. Below the keyboard, names the finger that should press it.

   What it lights is a setting (Settings > Visual aids > What the
   keyboard lights; plans/options.md, section 1): "next", the next key,
   as it always did; "react", each key for a moment as it is pressed;
   "static", nothing at all. Its size is a fraction of its full width,
   in --kb-scale on the keyboard (live-aids.css).

   Its shape, its labels and how many keys it draws are settings too
   (the owner's request of 2 November 2026); viz/keyboard-geometry.js
   says where every cap goes, from the same table layout emulation
   types from. It shows on phones and tablets as well as computers,
   scaled to the width of the screen.

   THE FADING KEYBOARD, BLANK CAPS AND THE HIDDEN BOARD (release 312;
   plans/keyboards.md, Teaching). Key labels may be "fading": each
   letter keeps its legend until the person has learned the key (viz/
   key-fade.js says which, read once when a run starts), and then its cap
   is blank. A legend is shown at its usual contrast or not drawn, never
   in a half tone. A key missed during the run gets its legend back for
   the rest of it. "blank" has always drawn every cap without a legend.
   Hide the keyboard while I type puts the whole keyboard out of sight
   from the first key of a run, brings it back at a mistake, and puts it
   away again at the first right key after two seconds with no mistake.
   It fades, or is instant when motion is reduced or the keyboard is kept
   still (live-aids.css), keeps its room so the text never moves, and
   asks the flash guard before it shows.

   A BUILD (release K3, "The workbench, free"; keyboards/build.js). The
   keyboard is drawn from the active build: its form (the shape), where
   a legend sits and whether Shift marks show (set when it is drawn),
   how big a legend is, how a key feels as it goes down (a small press,
   not a light), and which calm light it shows. setKeyboardBuild() puts
   all of that on the keyboard's box at once; nothing but attributes and
   custom properties change, so a keypress costs what it did. The press
   is the only new per-key work: the keydown handler names the cap from a
   table made when the keyboard was drawn and asks for one frame, and the
   frame does the rest.

   A WHOLE KEYBOARD (December 2026; board-forms.js). A build's board is drawn
   in its own form, with its function row, its arrows or its two halves,
   inside its case. The case is part of the drawing then, so the box round it
   has no frame (data-cased). `look.stage` adds the case of a plain shape and
   what a build wears round the keyboard, a mat, a wrist rest and a cable: on
   the workbench, on a public page, and under the typing text, which draw a
   build with one function (keyboards/shown.js). `look.typed` says that the
   drawing is typed on, so the finger colors a person turned on lie over it,
   and `look.fn` draws an Fn key by the space bar of a board without one.

   LIGHTS, ALL OF THEM (release K6; keyboards/lights.js). Ripple, Wave,
   Breathing, Color cycle, Finger zones and Heat are a soft glow under and
   around the caps, and the underglow an edge light behind the board. The
   code that draws them loads only when a build uses one. CALM OR EFFECTS
   (Settings, Keyboard): in Effects, which is how it starts, every light plays
   during a run; in Calm a light that is not calm rests on Steady while a run
   is going, and comes back when it ends. The workbench is never in a run, so it shows the light as
   chosen. The keydown handler hands a key to the light and asks for a
   frame, as it does for the press. */

import { lineOf } from "./free-board.js";
import { capture, play, finish, forget, seek, changeOf, morphing } from "./morph.js";
import { reducedMotion, onMotionChange } from "../util/motion.js";
import { fingerForKey, bucketLabel, NUMPAD_KEYS, keyCellFor, getLayout } from "../engine/layouts.js";
import { capsOf, stageOf, knownLook, keyboardLook, viewBoxFor, homeBumps, KB_LOOK_DEFAULTS, CELL_H, GAP, PITCH_X, PITCH_Y, SHELL_PAD } from "./keyboard-geometry.js";
import { createFlashGuard } from "./flash-guard.js";
import { writeText } from "../util/write-text.js";
import { LIGHT_CSS, GLOW, TRAVEL, PRESS, CALM_LIGHTS, GLOW_LIGHTS, PRESS_LIGHTS } from "../keyboards/build.js";

const NS = "http://www.w3.org/2000/svg";
const FN_W = 56;   // the drawn Fn key's width, in the drawing's units

let svg = null;
let fingerEl = null;
let currentLayout = "qwerty";
let currentLook = { ...KB_LOOK_DEFAULTS };
/* The look as it was asked for, to tell whether the next one is another. */
let askedLook = null;
/* Where a legend sits on its cap, and whether a second, smaller mark
   shows the Shift character (a build's choices; keyboards/build.js). */
let legendAt = "center";
let showShifted = false;
/* The profile of the caps (release K5; keyboards/parts.js). Every key stands
   on a base (December 2026), so a press sinks into something: "low" on a
   short one, the same in every row; "sculpted" tilted by its row, tall in
   front at the top of the board and showing its back below the middle, with
   a scooped top; "round" on a tall one, with a domed top that takes the
   light. `front` and `back` are what shows of the base below and above the
   cap, `side` at each side. */
let profile = "low";
const PROFILE = {
  low: { front: [6, 6, 6, 6, 6, 6], back: [0, 0, 0, 0, 0, 0], side: 3, r: 5, base: 6 },
  sculpted: { front: [12, 11, 8, 5, 4, 4], back: [0, 0, 0, 3, 5, 5], side: 5, r: 6, base: 5 },
  round: { front: [9, 9, 9, 9, 9, 9], back: [1, 1, 1, 1, 1, 1], side: 5, r: 17, base: 14 },
};
let mode = "next";
let reactBound = false;
let shiftBound = false;
let shiftView = false;
const MODES = ["next", "react", "static"];
/* A mistake's marks last this long (release 304), and ask the flash
   guard before they start (viz/flash-guard.js). */
const MISS_MS = 400;
const guard = createFlashGuard();
/* The hidden board: "off" (the switch is off), "armed" (on, and the run
   has not begun, so the keyboard shows), "hidden", and "shown" (a mistake
   brought it back). A right key hears of it once, to see whether two
   seconds have passed without a mistake; nothing else is read per key. */
let veil = "off";
let veilMissAt = 0;
const CLEAN_MS = 2000;
const BOARD = "__board";
let fadeOn = false;
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);

/* WHAT IS LIT (release 304). A cap is lit while it carries a mark: the
   next key, the key just pressed, a mistake's glow or its outline. Each
   mark has a reason, and the flash guard (viz/flash-guard.js) hears of a
   cap only when it goes from dark to lit and back, so two marks on one
   cap are one flash, and a cap that would flash a fourth time in a
   second is not lit: the key is held as it is. */
const reasons = new WeakMap();   // cap -> the reasons it is lit
const capId = (cap) => `${cap.dataset.key}|${cap.dataset.code || ""}|${cap.dataset.hand || ""}`;
function litOn(cap, reason, cls) {
  let set = reasons.get(cap);
  if (!set) reasons.set(cap, (set = new Set()));
  if (set.size === 0 && guard.start(capId(cap), performance.now()) === "refuse") return false;
  set.add(reason);
  cap.classList.add(cls);
  return true;
}
function litOff(cap, reason, cls) {
  cap.classList.remove(cls);
  const set = reasons.get(cap);
  if (set && set.delete(reason) && set.size === 0) guard.stop(capId(cap), performance.now());
}

/* How long a pressed key stays lit: 180 ms, and 120 for the Trail, which
   then fades by a transition (live-aids.css). */
let pressMs = 180;

/* What the keyboard lights. Anything but "next" clears the next-key
   mark and the finger line, which only make sense with it. */
export function setKeyboardMode(m) {
  mode = MODES.includes(m) ? m : "next";
  const host = document.getElementById("tt-live-keyboard");
  if (host) host.dataset.mode = mode;
  if (mode !== "next") {
    if (svg) svg.querySelectorAll(".live-kb__key.is-next").forEach((k) => litOff(k, "next", "is-next"));
    if (fingerEl) fingerEl.textContent = "";
  }
  if (mode === "react" && !reactBound) {
    /* Capture phase, so a handler that stops the key cannot hide it. */
    document.addEventListener("keydown", lightPressed, true);
    reactBound = true;
  }
}

/* The keyboard's width, from half to all of its full width. */
export function setKeyboardSize(v) {
  const n = Number(v);
  const s = Number.isFinite(n) && n >= 0.5 && n < 1 ? Math.round(n * 100) / 100 : 1;
  const host = document.getElementById("tt-live-keyboard");
  if (!host) return;
  if (s === 1) host.style.removeProperty("--kb-scale");
  else host.style.setProperty("--kb-scale", String(s));
}

/* Reduced motion on the keyboard (Settings > Keyboard > Reduce motion on
   the keyboard; release 304). The page's own switch; a device that asks
   for reduced motion gets the same through the stylesheet. With it a
   mistake is a still mark and the next key does not pulse. */
export function setKeyboardStill(on) {
  const host = document.getElementById("tt-live-keyboard");
  if (host) host.toggleAttribute("data-still", !!on);
  if (stillOn !== !!on) { stillOn = !!on; applyLights(); }
}

/* THE BUILD (release K3). `r` is keyboards/build.js resolveBuild(): the
   light (a mode, a color and how much of it shows), the feel and the
   depth of a press, and the size of a legend. The form, the legend's
   place and the Shift marks are part of the drawing, so they come with
   mountLiveKeyboard's look; the rest is put on the box here. */
const MODE_OF_LIGHT = { off: "static", steady: "static", press: "react", trail: "react", ripple: "static", wave: "static", breathing: "static", cycle: "static", afterglow: "static", zones: "static", heat: "static", next: "next" };
/* The build as last given, whether a run is going, Calm or Effects, the
   site's switch for stillness, and the keys that run warm (Heat). */
let buildR = null, runOn = false, calm = false, stillOn = false, heatMap = {};
let reduceBound = false;
const isStill = () => stillOn || reducedMotion();
/* The light that shows now: in Calm, during a run, any light that is not
   calm rests on Steady (plans/keyboards.md, Lights). */
export const effectiveLight = (mode, running, isCalm) => (isCalm && running && !CALM_LIGHTS.includes(mode) ? "steady" : mode);

export function setKeyboardBuild(r) {
  const host = document.getElementById("tt-live-keyboard");
  if (!host || !r) return;
  const light = r.light;
  buildR = r;
  host.style.setProperty("--kb-light", LIGHT_CSS[light.color] || LIGHT_CSS.accent);
  host.style.setProperty("--kb-glow", String(GLOW[light.brightness] || GLOW.medium));
  host.dataset.legendSize = r.legend.size;
  host.dataset.feel = r.feel;
  const press = PRESS[r.feel] || PRESS.linear;
  host.style.setProperty("--kb-travel", `${TRAVEL[r.depth] || TRAVEL.normal}px`);
  host.style.setProperty("--kb-down", `${press.down}ms`);
  host.style.setProperty("--kb-up", `${press.up}ms`);
  host.style.setProperty("--kb-ease-down", press.easeDown);
  host.style.setProperty("--kb-ease-up", press.easeUp);
  applyLights();
  if (!pressBound) {
    /* Capture phase, like the lights, so a handler that stops the key
       cannot hide it. */
    document.addEventListener("keydown", pressDown, true);
    document.addEventListener("keyup", pressUp, true);
    window.addEventListener("blur", releaseAll);
    pressBound = true;
  }
}

/* Calm or Effects while a test runs (Settings, Keyboard), and the keys
   that run warm for Heat, read once when a test starts. */
export function setKeyboardEffects(effects) {
  const next = !effects;
  if (next === calm) return;
  calm = next;
  applyLights();
}
export function setKeyboardHeat(map) {
  heatMap = map && typeof map === "object" ? map : {};
  if (lights) lights.setHeat(heatMap);
}

/* Put the light that shows now on the box and, for the glow modes, hand it
   to the glow code (keyboards/lights.js), loaded the first time it is
   wanted. */
let lights = null, lightsLoad = null, lightCfg = null, placedKeys = [], placedW = 1000;
function applyLights() {
  const host = document.getElementById("tt-live-keyboard");
  if (!host || !buildR) return;
  if (!reduceBound) { onMotionChange(applyLights); reduceBound = true; }
  const r = buildR, set = r.light.mode, eff = effectiveLight(set, runOn, calm);
  host.dataset.light = eff;
  host.dataset.lightSet = set;
  applyAlive();
  pressMs = eff === "trail" ? 120 : 180;
  setKeyboardMode(MODE_OF_LIGHT[eff] || "static");
  const under = r.underglow || "";
  const glow = GLOW_LIGHTS.includes(eff);
  if (!glow && !under && !lights) { lightCfg = null; return; }
  lightCfg = {
    mode: glow ? eff : "off", color: r.light.color, color2: r.light.color2, brightness: r.light.brightness, speed: r.light.speed,
    still: isStill(), under, underMode: !calm || !runOn ? (eff === "breathing" ? "breathing" : "steady") : "steady", heat: heatMap,
  };
  if (lights) lights.configure(lightCfg);
  else if (!lightsLoad) {
    lightsLoad = import("../keyboards/lights.js").then((m) => {
      const h = document.getElementById("tt-live-keyboard");
      if (!h || !svg) return;
      lights = m.createLights({ host: h, svg });
      lights.rebuild(placedKeys, placedW);
      if (lightCfg) lights.configure(lightCfg);
    }).catch(() => { lightsLoad = null; });
  }
}

/* WHAT IS ALIVE (release K8; keyboards/alive.js). A Unique keyboard on the
   desk of the person's quarters gives the keyboard one live element: lights
   that follow the time of day, a carriage, or an edge light that beats with
   the keys. The code that draws it loads the first time one is asked for. In
   Calm, while a test is going, it holds one still frame, and with motion
   reduced it holds one everywhere (the same rule as the lights). */
let alive = null, aliveLoad = null, aliveKind = "";
export function setKeyboardAlive(kind) {
  aliveKind = typeof kind === "string" ? kind : "";
  applyAlive();
}
function applyAlive() {
  const host = document.getElementById("tt-live-keyboard");
  if (!host) return;
  if (aliveKind) host.dataset.alive = aliveKind; else host.removeAttribute("data-alive");
  if (!aliveKind && !alive) return;
  const cfg = { kind: aliveKind, still: isStill(), rest: calm && runOn, under: !(buildR && buildR.underglow) };
  if (alive) { alive.configure(cfg); return; }
  if (aliveLoad) return;
  aliveLoad = import("../keyboards/alive.js").then((m) => {
    const h = document.getElementById("tt-live-keyboard");
    if (!h || !svg) { aliveLoad = null; return; }
    alive = m.createAlive({ host: h, svg });
    alive.configure({ kind: aliveKind, still: isStill(), rest: calm && runOn, under: !(buildR && buildR.underglow) });
  }).catch(() => { aliveLoad = null; });
}

/* THE PRESS. A key goes down while it is held and comes up when it is let
   go (is-down; live-aids.css moves the cap, the legend and the bump by the
   build's travel in the build's time, and not at all with reduced motion).
   The handler finds the caps in a table made when the board was drawn and
   asks for one frame; the class is put on in that frame. */
let pressBound = false;
let caps = new Map();          // event.code -> the caps that key presses
let down = new Set();          // the caps held down now
let toDown = [], toUp = [], pressFrame = 0;
function pressDown(e) {
  if (e.repeat || !svg || caps.size === 0) return;
  const list = caps.get(e.code);
  if (!list && !(alive && aliveKind === "carriage")) return;
  const host = document.getElementById("tt-live-keyboard");
  if (!host || host.hidden || notTheTests(e.target)) return;
  /* A typewriter's carriage moves for a key the drawn board may not show (Backspace). */
  if (!list) { alive.press(e.code); return; }
  toDown.push(list);
  if (!pressFrame) pressFrame = requestAnimationFrame(flushPress);
  if (alive && aliveKind) alive.press(e.code);
  if (lights && lightCfg && PRESS_LIGHTS.includes(lightCfg.mode)) lights.press(list);
}
function pressUp(e) {
  const list = caps.get(e.code);
  if (!list || (!down.size && !toDown.length)) return;
  toUp.push(list);
  if (!pressFrame) pressFrame = requestAnimationFrame(flushPress);
}
function flushPress() {
  pressFrame = 0;
  /* A key that went down and up inside one frame is shown down for that frame
     and comes up in the next: a quick tap is seen, and no key stays down. */
  const downs = toDown, quick = toUp.filter((u) => downs.includes(u)), ups = quick.length ? toUp.filter((u) => !downs.includes(u)) : toUp;
  toUp = quick; toDown = [];
  if (quick.length) pressFrame = requestAnimationFrame(flushPress);
  for (const list of ups) for (const cap of list) { cap.classList.remove("is-down"); down.delete(cap); }
  for (const list of downs) for (const cap of list) { cap.classList.add("is-down"); down.add(cap); }
}
function releaseAll() {
  for (const cap of down) cap.classList.remove("is-down");
  down.clear(); toDown = []; toUp = [];
}

/* The keyboard on the person's desk, worn as colors (release 306, WQ7;
   keyboards/skin.js): { id, vars } as the skin module keeps it, or null
   for the plain keyboard. Only custom properties and one attribute on the
   keyboard's box change, so no cap moves, nothing is drawn again, and the
   marks, the bumps and the flash guard work as they did. */
export function setKeyboardSkin(skin) {
  const host = document.getElementById("tt-live-keyboard");
  if (!host) return;
  for (const name of [...host.style]) if (name.startsWith("--kbs-")) host.style.removeProperty(name);
  /* An artisan key rides with the skin (release K5), drawn on the cap and
     not as colors. A skin of no colors (a profile or an artisan key on the
     plain keyboard) sets no data-skin, so the plain colors stay. */
  setKeyboardArtisan(skin && skin.artisan);
  if (!skin || !skin.vars || !Object.keys(skin.vars).length) { host.removeAttribute("data-skin"); return; }
  for (const [name, value] of Object.entries(skin.vars)) host.style.setProperty(name, value);
  host.setAttribute("data-skin", skin.id);
}

/* The fading keyboard (release 312): the letters whose caps are blank,
   from viz/key-fade.js, or null when the labels are not "fading". Only
   the data-fade mark on each cap changes. */
export function setKeyboardFade(blank) {
  fadeOn = Array.isArray(blank);
  if (!svg) return;
  const gone = new Set(fadeOn ? blank : []);
  svg.querySelectorAll(".live-kb__key--char").forEach((g) => {
    const base = (g.dataset.base || "").toLowerCase();
    if (gone.has(base)) g.setAttribute("data-fade", "blank");
    else g.removeAttribute("data-fade");
  });
}

/* A lesson that teaches the keys labels only the keys taught so far
   (`l.tk`, _data/lessons.js), found as the next key is, by the cap that
   types each character. The other caps are drawn and blank, and the bumps
   stay. Null labels every key. */
export function setKeyboardTaught(chars) {
  if (!svg) return;
  const taught = new Set();
  if (chars) for (const ch of chars) for (const cap of capsFor(ch).keys) taught.add(cap);
  svg.querySelectorAll(".live-kb__key--char").forEach((g) => g.toggleAttribute("data-untaught", taught.size > 0 && !taught.has(g)));
  /* The Fn key drawn by the space bar is not taught there either. */
  const fn = svg.querySelector(".live-kb__fn"); if (fn) fn.toggleAttribute("data-untaught", taught.size > 0);
}

/* A part going on, on the workbench alone: the new colors cross the keyboard
   from left to right, each key dipping as it changes ("colors"), or the keys
   of another board come up in the same order ("board"). Called before the
   colors change. Nothing moves with less motion asked for. */
let dressTimer = 0;
export function dressKeyboard(kind) {
  const host = document.getElementById("tt-live-keyboard");
  if (!host || !svg || host.hidden) return;
  clearTimeout(dressTimer);
  host.removeAttribute("data-dressing");
  if (host.hasAttribute("data-still") || reducedMotion()) return;
  for (const k of placedKeys) k.g.style.setProperty("--kb-x", (k.x / placedW).toFixed(3));
  void svg.getBoundingClientRect();
  /* The keys of another board are already on their way (viz/morph.js). */
  if (kind === "board" && morphing()) return;
  host.setAttribute("data-dressing", kind);
  void svg.getBoundingClientRect();
  dressTimer = setTimeout(() => host.removeAttribute("data-dressing"), 640);
}

/* The hidden board (release 312). Set when a test starts: the keyboard
   shows until the first key. */
export function setKeyboardHidden(on) {
  runOn = false;
  applyLights();
  veil = on ? "armed" : "off";
  veilMissAt = 0;
  guard.stop(BOARD, performance.now());
  const host = document.getElementById("tt-live-keyboard");
  if (host) host.removeAttribute("data-veil");
}
/* The first key of the run: out of sight. */
export function beginKeyboardVeil() {
  /* The run has begun: in Calm, a light that is not calm rests (in the
     next frame, so the key itself pays nothing). */
  if (!runOn) { runOn = true; if (buildR && effectiveLight(buildR.light.mode, true, calm) !== buildR.light.mode) requestAnimationFrame(applyLights); else if (aliveKind && calm) applyAlive(); }
  if (veil === "armed") hideBoard();
}
/* The run is over: the keyboard shows again, as it is between runs. */
export function endKeyboardVeil() {
  if (runOn) { runOn = false; applyLights(); }
  if (veil === "off") return;
  veil = "armed";
  const host = document.getElementById("tt-live-keyboard");
  if (host) host.removeAttribute("data-veil");
}
function hideBoard() {
  const host = document.getElementById("tt-live-keyboard");
  if (!host) return;
  veil = "hidden";
  guard.stop(BOARD, performance.now());
  host.setAttribute("data-veil", "hidden");
}
function showBoard() {
  const host = document.getElementById("tt-live-keyboard");
  if (!host) return;
  /* A fade from nothing is a flash: ask the guard, which holds the
     board as it is if one more would be a fourth in a second. At the
     most it is asked once every two seconds. */
  if (guard.start(BOARD, performance.now()) === "refuse") return;
  veil = "shown";
  host.removeAttribute("data-veil");
}

/* A test that types from somewhere other than a field the page owns. */
const notTheTests = (t) => t && t.id !== "tt-input" && !(t.dataset && t.dataset.kbTry !== undefined) && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""));

/* React: the key just pressed, lit for a moment. By physical key
   (event.code, which every cap carries as data-code), so it is the
   cap under the finger, whatever the layout; the numpad, which has no
   codes, and Enter go by the key's name. Keys typed into another field
   (a search box, a dialog) are not the test's and light nothing. */
function lightPressed(e) {
  if (mode !== "react" || !svg) return;
  const host = document.getElementById("tt-live-keyboard");
  if (!host || host.hidden) return;
  if (notTheTests(e.target)) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  let keys = [];
  if (e.code === "Space" || e.key === " ") keys = Array.from(svg.querySelectorAll('[data-key="_space"]'));
  else if (e.key === "Enter") keys = Array.from(svg.querySelectorAll('[data-key="_enter"]'));
  else if (e.key === "Backspace") keys = Array.from(svg.querySelectorAll('[data-key="_backspace"]'));
  else if (e.key === "Shift") keys = Array.from(svg.querySelectorAll(e.code === "ShiftRight" ? '[data-key="_shift-r"]' : '[data-key="_shift-l"]'));
  if (!keys.length && e.code) keys = Array.from(svg.querySelectorAll(`[data-code="${cssEscape(e.code)}"]`));
  if (!keys.length && e.key && e.key.length === 1) keys = Array.from(svg.querySelectorAll(`[data-key="${cssEscape(e.key.toLowerCase())}"]`));
  for (const key of keys) {
    if (!key.classList.contains("is-pressed") && !litOn(key, "pressed", "is-pressed")) continue;
    clearTimeout(key._pressTimer);
    key._pressTimer = setTimeout(() => litOff(key, "pressed", "is-pressed"), pressMs);
  }
}

/* THE SHOWCASE (release K7, the showcase). A key typed by a
   recording on a public page, or in the workbench, goes down or comes up
   as if a hand had pressed it: the same press, the same light, the same
   guard. `ch` is the character, or "Backspace", "Enter" or " ". Nothing
   here runs unless a page asks, and the typing page never does. */
export function showKey(ch, isDown) {
  if (!svg || typeof ch !== "string" || !ch) return;
  const named = { Backspace: "Backspace", Enter: "Enter", "\n": "Enter", " ": "Space" };
  const lay = getLayout(currentLayout);
  let code = named[ch] || "", shifted = false;
  if (!code) {
    const cell = keyCellFor(ch, currentLayout);
    code = (cell && cell.code) || "";
    const k = code && lay && (lay.codes[code] || lay.extra[code]);
    shifted = !!k && ch !== k.base && (ch === k.shift || (isLetter(ch) && ch !== ch.toLowerCase()));
  }
  if (!code) return;
  const key = ch === "\n" ? "Enter" : ch;
  const send = (e) => { if (isDown) { pressDown(e); lightPressed(e); } else pressUp(e); };
  if (shifted) {
    const first = svg.querySelector(`[data-code="${cssEscape(code)}"]`);
    send({ key: "Shift", code: first && first.dataset.hand === "right" ? "ShiftLeft" : "ShiftRight", repeat: false, target: null });
  }
  send({ key, code, repeat: false, target: null });
}

/* "shift" labels: the caps show the Shift layer while Shift is held,
   and a letter's capital while Caps Lock is on. */
function watchShift(e) {
  if (!svg || currentLook.labels !== "shift") return;
  if (notTheTests(e.target)) return;
  const shift = !!e.shiftKey;
  const caps = !!(e.getModifierState && e.getModifierState("CapsLock"));
  paintLabels(shift, caps);
}
function paintLabels(shift, caps) {
  if (!svg) return;
  const key = `${shift ? 1 : 0}${caps ? 1 : 0}`;
  if (key === shiftView) return;
  shiftView = key;
  svg.querySelectorAll(".live-kb__key--char").forEach((g) => {
    const t = g.querySelector(".live-kb__lbl");
    if (!t) return;
    const base = g.dataset.base || "", sh = g.dataset.shift || base;
    t.textContent = shift || (caps && isLetter(base)) ? sh : base;
  });
}

/* WEAR (keyboards/wear.js): the caps a person types on most take a slight shine,
   a light on the top edge of the cap and never under its letter. `map` is
   { code: 0 to 1 }, or null for caps with none. Drawn with the keys, so it
   costs a keypress nothing. */
let wearMap = null;
export function setKeyboardWear(map) { wearMap = map && typeof map === "object" ? map : null; paintWear(); }
function paintWear() {
  if (!svg) return;
  svg.querySelectorAll(".live-kb__shine").forEach((n) => n.remove());
  if (!wearMap) return;
  for (const [code, v] of Object.entries(wearMap)) for (const g of caps.get(code) || []) {
    const cap = g.querySelector("rect.live-kb__cap"); if (!cap) continue;
    const n = (a) => Number(cap.getAttribute(a)), w = n("width"), s = el("rect", { x: n("x") + w * 0.16, y: n("y") + 3, width: w * 0.68, height: 5, rx: 2.5, ry: 2.5, class: "live-kb__shine", "fill-opacity": (Math.min(1, v) * 0.8).toFixed(2) });
    cap.after(s);
  }
}

/* THE MORPH (viz/morph.js). A keyboard that is on the page and is drawn again
   in another layout or form moves there: in Settings, on the workbench, and
   under the typing text between runs. Never during a run, never while a page
   is still putting its keyboard together. What moved is kept for the workbench to tell. */
/* The places of a free board as last drawn (viz/free-board.js). */
let drawnLine = "";
let settled = 0, lastChange = null;
const SETTLE_MS = 1200;
export const keyboardChange = () => lastChange;
export const seekKeyboard = (v) => seek(v);
function mayMorph(layoutName, look) {
  const host = document.getElementById("tt-live-keyboard");
  if (!placedKeys.length || !host || host.hidden || document.hidden || !settled || performance.now() - settled < SETTLE_MS) return false;
  if (isStill() || document.body.hasAttribute("data-running") || layoutName === "numpad" || currentLayout === "numpad") return false;
  return currentLayout !== layoutName || !askedLook !== !look || (!!look && (askedLook.board !== look.board || lineOf(look.board) !== drawnLine || askedLook.shape !== look.shape));
}
/* The first key pressed ends a morph and takes the marks off, after the key
   has been answered. */
function endMarks() {
  document.removeEventListener("keydown", endMarks, true);
  requestAnimationFrame(() => { finish(); if (svg) for (const g of svg.querySelectorAll(".is-moved")) g.classList.remove("is-moved"); });
}

export function mountLiveKeyboard(layoutName = "qwerty", look) {
  svg = document.getElementById("tt-live-keyboard-svg");
  fingerEl = document.getElementById("tt-live-keyboard-finger");
  if (!svg) return;
  const oldKeys = placedKeys, otherLayout = currentLayout !== layoutName, was = mayMorph(layoutName, look) ? capture(svg, placedKeys) : null;
  if (!was) { forget(); lastChange = null; }
  currentLayout = layoutName;
  askedLook = look || null;
  drawnLine = lineOf((look && look.board) || "");
  /* The number pad's own layout has one drawing, with no case. */
  const drawn = knownLook(look) || {}, pad = layoutName === "numpad";
  currentLook = { ...keyboardLook({ keyboardShape: drawn.shape, keyboardLabels: drawn.labels, keyboardKeys: drawn.keys }), board: pad ? "" : drawn.board || "", stage: (!pad && drawn.stage) || null, typed: !!drawn.typed, marks: !!drawn.marks, fn: !!drawn.fn };
  legendAt = look && ["top-left", "front"].includes(look.position) ? look.position : "center";
  showShifted = !!(look && look.shifted);
  profile = look && (look.profile === "sculpted" || look.profile === "round") ? look.profile : "low";
  const host = document.getElementById("tt-live-keyboard");
  if (host) {
    host.dataset.profile = profile;
    host.dataset.shape = currentLook.shape;
    host.dataset.labels = currentLook.labels;
    host.dataset.keys = currentLook.keys;
    if (currentLook.board) host.dataset.board = currentLook.board; else host.removeAttribute("data-board");
    /* On the workbench and on a public page the keyboard is a picture of the
       build, in its own colors: the finger colors are for typing. */
    host.toggleAttribute("data-stage", !!currentLook.stage && !currentLook.typed);
    host.toggleAttribute("data-cased", !!(currentLook.board || currentLook.stage));
  }
  buildSvg(layoutName);
  if (was) {
    lastChange = { ...changeOf(oldKeys, placedKeys), layout: otherLayout };
    if (otherLayout) for (const k of lastChange.keys) k.g.classList.add("is-moved");
    if (play(svg, placedKeys, was)) document.addEventListener("keydown", endMarks, true);
  }
  watchWidth();
  if (currentLook.labels === "shift" && !shiftBound) {
    document.addEventListener("keydown", watchShift, true);
    document.addEventListener("keyup", watchShift, true);
    window.addEventListener("blur", () => paintLabels(false, false));
    shiftBound = true;
  }
}

export function showLiveKeyboard(visible) {
  const host = document.getElementById("tt-live-keyboard");
  if (host) host.hidden = !visible;
  settled = visible ? settled || performance.now() : 0;
  if (visible) { fitLegends(); setTimeout(warmBoldLegends, 0); }
}

/* The keyboard follows the room it has: its words are fitted again. */
let widthWatch = null;
function watchWidth() {
  if (widthWatch || typeof ResizeObserver !== "function") return;
  const host = document.getElementById("tt-live-keyboard");
  if (!host) return;
  widthWatch = new ResizeObserver(() => {
    if (!host.hidden) fitLegends();
  });
  widthWatch.observe(host);
}
/* The names on the keys are 12 px or more where the caps have room for it. On
   a phone a whole board's caps are smaller than that, so there a name is as
   large as its own cap holds and no larger (the owner, December 23, 2026: "key
   text overflows and needs to be made smaller so they fit on each key"). A word
   that would be under 6 px gives way to a mark or a shorter name (STANDS). */
const MIN_PX = 12, LEAST_PX = 6;
const CAP_TALL = 0.68, CAP_WIDE = 0.8; // how much of a cap a letter may take
/* A saved picture is larger than the page's own drawing, so its words are fitted
   to the keys and not to the screen while `take` reads it, all in one turn, so
   nothing on the page is seen to change. The workbench asks for it. */
let fullSize = false;
export function atFullSize(take) { fullSize = true; try { fitLegends(); return take(); } finally { fullSize = false; fitLegends(); } }
/* A name stands in the middle of the face of its key (the owner, December 23,
   2026: "Make sure they are actually centered too"). It is set on its baseline,
   a part of its own size below the middle: half the height of a capital for a
   figure or a capital, and for small letters halfway between that and half the
   height of an x, so that a row of them keeps one line. Beside a second mark in
   the corner a name stands a little lower, clear of it. */
const LOWER = /\p{Ll}/u;
function centerLegends(tight) {
  for (const t of svg.querySelectorAll(".live-kb__lbl[data-mid]")) {
    const g = t.parentNode, caps = g.querySelectorAll("rect.live-kb__cap"), cap = caps[caps.length - 1];
    if (!cap) continue;
    const n = (a) => Number(cap.getAttribute(a)) || 0;
    const beside = !tight && g.querySelector(".live-kb__shifted") ? 5 : 0;
    t.setAttribute("x", n("x") + n("width") / 2);
    t.setAttribute("y", n("y") + n("height") / 2 + beside);
    t.setAttribute("dy", LOWER.test(t.textContent) ? "0.32em" : "0.365em");
  }
}
/* What stands for a word too small to read: a mark, or a shorter name. */
const STANDS = {
  home: (x, y, s) => `M${x - s} ${y - s}H${x + s * 0.5}L${x - s * 0.1} ${y - s * 0.4}L${x + s} ${y + s * 0.6}L${x + s * 0.6} ${y + s}L${x - s * 0.4} ${y - s * 0.1}L${x - s} ${y + s * 0.5}Z`,
  end: (x, y, s) => `M${x + s} ${y + s}H${x - s * 0.5}L${x + s * 0.1} ${y + s * 0.4}L${x - s} ${y - s * 0.6}L${x - s * 0.6} ${y - s}L${x + s * 0.4} ${y + s * 0.1}L${x + s} ${y - s * 0.5}Z`,
  pgup: (x, y, s) => `M${x} ${y - s}L${x + s} ${y - s * 0.1}H${x - s}ZM${x} ${y}L${x + s} ${y + s * 0.9}H${x - s}Z`,
  pgdn: (x, y, s) => `M${x} ${y + s}L${x + s} ${y + s * 0.1}H${x - s}ZM${x} ${y}L${x + s} ${y - s * 0.9}H${x - s}Z`,
  ins: (x, y, s) => `M${x - s * 0.25} ${y - s}h${s * 0.5}v${s * 0.75}h${s * 0.75}v${s * 0.5}h${-s * 0.75}v${s * 0.75}h${-s * 0.5}v${-s * 0.75}h${-s * 0.75}v${-s * 0.5}h${s * 0.75}Z`,
  del: (x, y, s) => `M${x - s} ${y - s * 0.65}L${x - s * 0.65} ${y - s}L${x} ${y - s * 0.35}L${x + s * 0.65} ${y - s}L${x + s} ${y - s * 0.65}L${x + s * 0.35} ${y}L${x + s} ${y + s * 0.65}L${x + s * 0.65} ${y + s}L${x} ${y + s * 0.35}L${x - s * 0.65} ${y + s}L${x - s} ${y + s * 0.65}L${x - s * 0.35} ${y}Z`,
  back: (x, y, s) => `M${x - s} ${y}L${x} ${y - s * 0.8}V${y - s * 0.25}H${x + s}V${y + s * 0.25}H${x}V${y + s * 0.8}Z`,
  enter: (x, y, s) => `M${x - s} ${y + s * 0.2}L${x - s * 0.2} ${y - s * 0.5}V${y}H${x + s * 0.55}V${y - s * 0.8}H${x + s}V${y + s * 0.4}H${x - s * 0.2}V${y + s * 0.9}Z`,
  tab: (x, y, s) => `M${x - s} ${y - s * 0.25}H${x - s * 0.1}V${y - s * 0.8}L${x + s * 0.6} ${y}L${x - s * 0.1} ${y + s * 0.8}V${y + s * 0.25}H${x - s}ZM${x + s * 0.7} ${y - s * 0.8}H${x + s}V${y + s * 0.8}H${x + s * 0.7}Z`,
  shift: (x, y, s) => `M${x} ${y - s}L${x + s} ${y}H${x + s * 0.45}V${y + s * 0.9}H${x - s * 0.45}V${y}H${x - s}Z`,
  caps: (x, y, s) => `M${x} ${y - s}L${x + s} ${y}H${x + s * 0.45}V${y + s * 0.35}H${x - s * 0.45}V${y}H${x - s}ZM${x - s * 0.45} ${y + s * 0.6}H${x + s * 0.45}V${y + s}H${x - s * 0.45}Z`,
  esc: "es", ctrl: "ct", alt: "al", menu: "mn", prt: "pr", scr: "sl", pse: "pa", num: "nu", f10: "10", f11: "11", f12: "12",
};
STANDS.backspace = STANDS.back;
const TOGETHER = [["home", "end", "pgup", "pgdn", "ins", "del"], ["f10", "f11", "f12"]];
/* How wide a word of these names is drawn, in shares of its size: measured in the
   face it is drawn in, once for each word, and again when the face has loaded. */
let pen = null, face = "", wide = new Map(), waited = false;
function refit() {
  const t = svg.querySelector(".live-kb__lbl--mod");
  if (!t) return;
  const cs = getComputedStyle(t), now = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  if (now !== face) { face = now; wide = new Map(); }
  if (!waited && document.fonts && document.fonts.status !== "loaded") { waited = true; document.fonts.ready.then(() => { wide = new Map(); fitLegends(); }); }
}
function widthOf(word) {
  if (!wide.has(word)) { pen ||= document.createElement("canvas").getContext("2d"); pen.font = face; wide.set(word, pen.measureText(word).width / 100 + 0.04); }
  return wide.get(word);
}
function fitLegends() {
  const host = document.getElementById("tt-live-keyboard");
  if (svg && host) centerLegends(false);
  if (!svg || !host || !(currentLook.board || currentLook.stage)) { if (host) { for (const n of ["--kb-min", "--kb-round", "--kb-side", "--kb-low"]) host.style.removeProperty(n); host.removeAttribute("data-tight"); } return; }
  const w = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
  if (!w.width || !w.height || !vb || !vb.width) return;
  /* the drawing keeps its shape, so the tighter of the two sides sets its size */
  const scale = Math.min(w.width / vb.width, w.height / vb.height);
  /* Where the drawing stands in its box, for what goes round it: the edge light
     under the case, and the knob (live-aids.css). */
  const at = host.getBoundingClientRect(), dx = (w.width - vb.width * scale) / 2, dy = (w.height - vb.height * scale) / 2, side = (v) => `${Math.max(0, Math.round(v * 10) / 10)}px`;
  host.style.setProperty("--kb-round", `${side(w.top - at.top + dy)} ${side(at.right - w.right + dx)} ${side(at.bottom - w.bottom + dy)} ${side(w.left - at.left + dx)}`);
  host.style.setProperty("--kb-side", side(at.right - w.right + dx));
  host.style.setProperty("--kb-low", side(at.bottom - w.bottom + dy));
  /* The narrowest and the lowest cap that types a character sets the letters. */
  let cw = Infinity, ch = Infinity;
  for (const g of svg.querySelectorAll(".live-kb__key:not(.live-kb__key--mod):not(.live-kb__key--space)")) {
    const caps = g.querySelectorAll("rect.live-kb__cap"), cap = caps[caps.length - 1];
    if (cap) { cw = Math.min(cw, Number(cap.getAttribute("width"))); ch = Math.min(ch, Number(cap.getAttribute("height"))); }
  }
  const holds = Math.floor(Math.min(ch * CAP_TALL, (cw * CAP_WIDE) / 0.6) * 10) / 10;
  const min = fullSize ? MIN_PX : Math.min(holds, Math.ceil((MIN_PX * 10) / scale) / 10);
  host.style.setProperty("--kb-min", `${min}px`);
  /* with letters this large for their caps there is no room for a second mark */
  host.toggleAttribute("data-tight", min > 24);
  centerLegends(min > 24);
  const size = Math.max(14, min), least = fullSize ? 0 : LEAST_PX / scale;
  refit();
  const names = [...svg.querySelectorAll(".live-kb__lbl--mod")];
  const sizeOf = (t, w) => { const room = Number(t.dataset.room) || 0, need = widthOf(w) * size; return need > room && room > 0 ? Math.floor((size * room * 10) / need) / 10 : size; };
  /* Keys that belong together change together: a row never has one word among marks. */
  const gone = new Set();
  for (const t of names) { const w = (t.dataset.word ??= t.textContent), i = TOGETHER.findIndex((g) => g.includes(w)); if (i >= 0 && !fullSize && sizeOf(t, w) < least) gone.add(i); }
  for (const t of names) {
    /* A word too wide for the face of its key is set smaller to fit it. One that
       would be under 6 px there gives way to a mark, or to a shorter name. */
    const word = t.dataset.word, room = Number(t.dataset.room) || 0, stand = STANDS[word], sized = (w) => sizeOf(t, w);
    let now = word, fits = gone.has(TOGETHER.findIndex((g) => g.includes(word))) ? 0 : sized(word);
    if (!fullSize && fits < least && typeof stand === "string") { now = stand; fits = sized(stand); }
    const mark = !fullSize && fits < least && typeof stand === "function";
    if (t.textContent !== now) t.textContent = now;
    t.toggleAttribute("data-off", !fullSize && (room <= 0 || fits < least));
    if (fits < size) t.style.fontSize = `${fits}px`; else if (t.style.fontSize) t.style.removeProperty("font-size");
    const g = t.parentNode, had = g.querySelector(".live-kb__stand");
    if (!mark) { if (had) had.remove(); continue; }
    if (had) continue;
    const all = g.querySelectorAll(".live-kb__cap"), cap = all[all.length - 1], n = (a) => Number(cap.getAttribute(a));
    /* the tall Enter's face is a path: its name's own place is the middle */
    const box = cap.tagName === "rect" ? { x: n("x") + n("width") / 2, y: n("y") + n("height") / 2 } : { x: Number(t.getAttribute("x")), y: Number(t.getAttribute("y")) - 4 };
    g.appendChild(el("path", { d: stand(box.x, box.y, 16), class: "live-kb__sym live-kb__stand" }));
  }
}

/* A phone's own keyboard comes up over the drawing and leaves a strip of it
   between the two (the owner's picture, December 23, 2026). Where more than a
   quarter of the drawing is covered it is out of sight until the keyboard goes;
   its place is kept, so no text moves. Read when the space changes and once more
   when the page has settled, never at a key. */
function coverCheck() {
  const host = document.getElementById("tt-live-keyboard"), vv = window.visualViewport;
  if (!host || host.hidden || !vv) return;
  let covered = false;
  if (Math.abs((vv.scale || 1) - 1) < 0.05 && vv.height < window.innerHeight * 0.8) {
    const r = host.getBoundingClientRect();
    covered = r.height > 0 && r.bottom - (vv.offsetTop + vv.height) > r.height / 4;
  }
  host.toggleAttribute("data-covered", covered);
}
if (typeof window !== "undefined" && window.visualViewport) {
  let later = 0;
  window.visualViewport.addEventListener("resize", () => { coverCheck(); clearTimeout(later); later = setTimeout(coverCheck, 400); });
}

/* A marked key's legend is bold (live-aids.css: is-next, is-pressed,
   is-missed), and the bold of its face loads the first time a key is
   marked. With React the first mark is a key typed, so the face loaded
   in the middle of a run and that key took four milliseconds and more
   (release 460). Asked for once the keyboard shows, before any key. */
const warmedFaces = new Set();
function warmBoldLegends() {
  if (!svg || !document.fonts || typeof document.fonts.load !== "function") return;
  for (const el of [svg.querySelector(".live-kb__lbl:not(.live-kb__lbl--mod)"), svg.querySelector(".live-kb__lbl--mod")]) {
    if (!el) continue;
    let fam = "";
    try { fam = getComputedStyle(el).fontFamily; } catch {}
    if (!fam || warmedFaces.has(fam)) continue;
    warmedFaces.add(fam);
    document.fonts.load(`700 16px ${fam}`, el.textContent || "a").catch(() => {});
  }
}

/* The caps that type a character. Space and Enter have no printable
   glyph, so their caps carry token ids instead of the raw character.
   Found by physical key first. That lights the right cap for a shifted
   character ("!" is the 1 key), for a capital whose lower case is not a
   simple toLowerCase() (Turkish dotted capital I), and for an accented
   letter the layout only reaches through its base letter. The data-key
   lookup stays as the fallback and for the token caps (a split board
   has a space bar for each thumb). */
function capsFor(ch) {
  const target = ch === " " ? "_space" : ch === "\n" ? "_enter" : ch.toLowerCase();
  const cell = (ch === " " || ch === "\n") ? null : keyCellFor(ch, currentLayout);
  let keys = cell && cell.code ? Array.from(svg.querySelectorAll(`[data-code="${cell.code}"]`)) : [];
  if (!keys.length) keys = Array.from(svg.querySelectorAll(`[data-key="${cssEscape(target)}"]`));
  return { keys, cell };
}

/* highlightChar(ch) — show the next expected key. Pass null to clear. */
export function highlightChar(ch) {
  /* A right key, two seconds after the last mistake: the board goes
     back out of sight. */
  if (veil === "shown" && performance.now() - veilMissAt >= CLEAN_MS) hideBoard();
  if (!svg || mode !== "next") return;
  /* The caps that should be lit, so that a cap that stays lit is left
     as it is (a repeated letter does not flash), and the rest change. */
  const want = new Set();
  let cell = null;
  if (ch) {
    const found = capsFor(ch);
    cell = found.cell;
    for (const k of found.keys) want.add(k);
    /* A character on the Shift layer lights the Shift key of the other
       hand too, where Shift is drawn. */
    if (cell && cell.code && found.keys.length) {
      const lay = getLayout(currentLayout);
      const k = lay && (lay.codes[cell.code] || lay.extra[cell.code]);
      const shifted = k && ch !== k.base && (ch === k.shift || (isLetter(ch) && ch !== ch.toLowerCase()));
      if (shifted) {
        const shiftKey = svg.querySelector(found.keys[0].dataset.hand === "right" ? '[data-key="_shift-l"]' : '[data-key="_shift-r"]');
        if (shiftKey) want.add(shiftKey);
      }
    }
  }
  svg.querySelectorAll(".live-kb__key.is-next").forEach((k) => { if (!want.has(k)) litOff(k, "next", "is-next"); });
  for (const k of want) if (!k.classList.contains("is-next")) litOn(k, "next", "is-next");
  if (!ch) {
    if (fingerEl) fingerEl.textContent = "";
    return;
  }
  if (fingerEl) {
    const f = fingerForKey(ch, currentLayout);
    writeText(fingerEl, f
      ? `Use ${bucketLabel(f)} for ${ch === " " ? "space" : `“${ch}”`}`
      : "");
  }
}

/* MISTAKES ON THE KEYS (release 304). A wrong key shows where it went:
   the key that should have been pressed glows warm (is-missed), the key
   that was pressed is outlined (is-wrong) and shakes a little (is-shaking),
   for 400 ms. By character, through the same lookup as the next key, so
   the caps are the right ones on every layout. The typing engine calls
   this from inside the key handler, so it does nothing there but ask for
   a frame; the marks are put on in that frame. Each cap asks the flash
   guard first (viz/flash-guard.js): a cap that would flash a fourth time
   in a second is held as it is. Nothing is drawn in the "static" mode,
   which lights nothing. With reduced motion (the device's, or the switch
   in Settings) the same marks show and nothing moves (live-aids.css). */
export function markMistake(pressed, expected) {
  if (!svg || (mode === "static" && !fadeOn && veil === "off")) return;
  requestAnimationFrame(() => {
    /* The hidden board comes back, and a blank cap that was meant gets
       its legend back for the rest of the run (release 312). */
    if (veil !== "off") { veilMissAt = performance.now(); if (veil === "hidden") showBoard(); }
    if (fadeOn && typeof expected === "string" && expected) {
      for (const cap of capsFor(expected).keys) cap.removeAttribute("data-fade");
    }
    if (mode !== "static") showMistake(pressed, expected);
  });
}
function showMistake(pressed, expected) {
  const host = document.getElementById("tt-live-keyboard");
  if (!svg || !host || host.hidden) return;
  const want = typeof expected === "string" && expected ? capsFor(expected).keys : [];
  const hit = typeof pressed === "string" && pressed && pressed !== expected ? capsFor(pressed).keys : [];
  const mark = (cap, reason, cls, shake) => {
    const fresh = !cap.classList.contains(cls);
    if (fresh && !litOn(cap, reason, cls)) return;
    if (fresh && shake) cap.classList.add("is-shaking");
    clearTimeout(cap[`_${reason}Timer`]);
    cap[`_${reason}Timer`] = setTimeout(() => { litOff(cap, reason, cls); cap.classList.remove("is-shaking"); }, MISS_MS);
  };
  for (const cap of want) mark(cap, "missed", "is-missed", !hit.length);
  for (const cap of hit) mark(cap, "wrong", "is-wrong", true);
}

/* The label a cap prints, for the label style. */
function capLabel(cap) {
  if (cap.kind !== "char") return cap.label || "";
  const style = currentLook.labels;
  if (style === "blank") return "";
  if (style === "upper" && isLetter(cap.base)) return cap.shift || cap.base;
  return cap.base;
}

function buildSvg(layoutName) {
  if (!svg) return;
  svg.innerHTML = "";
  guard.reset();
  shiftView = false;
  caps = new Map(); down = new Set(); toDown = []; toUp = [];
  placedKeys = []; placedW = 1000;
  svg.classList.toggle("live-kb__svg--numpad", layoutName === "numpad");
  if (layoutName === "numpad") {
    if (lights) lights.rebuild([], 1);
    return buildNumpad();
  }
  const id = getLayout(layoutName) ? layoutName : "qwerty";
  let { caps: drawn } = capsOf(id, currentLook);
  const box = viewBoxFor(id, currentLook), whole = !!currentLook.board;
  svg.setAttribute("viewBox", box);
  placedW = Number(String(box).split(/\s+/)[2]) || 1000;
  if (whole || currentLook.stage) drawStage(stageOf(id, currentLook));
  /* The keys where the index fingers rest carry a small ridge, as on a
     hardware keyboard (keyboard-geometry.js, homeBumps). */
  const bumps = new Set(homeBumps(id));

  /* The Fn key of a board without one of its own stands by the space bar, as
     low as it and turned with it (keyboards/fn-layer.js opens the jobs with it). */
  if (currentLook.fn && !drawn.some((c) => c.id === "_fn")) {
    const bar = drawn.find((c) => c.kind === "space"), x = bar ? bar.x - (FN_W + GAP) / PITCH_X : -1;
    if (x >= 0) drawn = [...drawn, { ...bar, id: "_fn", code: "", base: "", shift: "", x, w: (FN_W + GAP) / PITCH_X, finger: "", kind: "mod", label: "Fn", right: false, low: true }];
  }

  for (const cap of drawn) {
    const x = cap.x * PITCH_X;
    const space = cap.kind === "space" || cap.low;
    /* The space bar sits a little lower and shorter, as it always has; on a
       whole keyboard it is in line with the keys beside it. */
    const y = cap.y * PITCH_Y + (space && !whole ? 6 : 0);
    const w = cap.w * PITCH_X - GAP;
    const h = space && !whole ? CELL_H - 6 : cap.h * PITCH_Y - GAP;
    const round = cap.round;
    const attrs = { class: `live-kb__key live-kb__key--${cap.kind}${cap.id === "_fn" ? " live-kb__fn" : ""}`, "data-key": cap.id, "data-finger": currentLook.stage && !currentLook.typed ? "" : cap.finger || "", "data-hand": cap.right ? "right" : "left" };
    if (cap.code && cap.kind === "char") {
      attrs["data-code"] = cap.code;
      attrs["data-base"] = cap.base;
      attrs["data-shift"] = cap.shift;
    } else if (cap.kind === "mod" && cap.code) attrs["data-code"] = cap.code;
    if (cap.accent) attrs["data-accent"] = "";
    if (cap.place) attrs["data-place"] = cap.place;
    /* Alice turns each half inward (keyboard-geometry.js). */
    if (cap.rot) attrs.transform = `rotate(${cap.rot} ${cap.px} ${cap.py})`;
    const g = el("g", attrs);
    /* The base, and the cap on it, drawn a little narrower and shorter; the
       legend moves with the middle of the cap. */
    const P = PROFILE[profile] || PROFILE.low, row = Math.min(5, Math.max(0, Math.round(cap.y)));
    const front = P.front[row], back = P.back[row], side = P.side, lift = (front - back) / 2;
    const top = { x: x + side, y: y + back, w: w - 2 * side, h: h - front - back };
    if (cap.notch) {
      /* The tall ISO Enter: full width in the top row, narrower below. */
      const nx = x + cap.notch * PITCH_X, tall = (s, b, f) => `M${x + s} ${y + b}H${x + w - s}V${y + h - f}H${nx + s}V${y + CELL_H - f}H${x + s}Z`;
      g.appendChild(el("path", { d: tall(0, 0, 0), class: "live-kb__wall" }));
      g.appendChild(el("path", { d: tall(side, back, front), class: "live-kb__cap" }));
    } else {
      const r = round ? h / 2 : P.base, rt = round ? top.h / 2 : Math.min(P.r, top.h / 2);
      g.appendChild(el("rect", { x, y, width: w, height: h, rx: r, ry: r, class: "live-kb__wall" }));
      g.appendChild(el("rect", { x: top.x, y: top.y, width: top.w, height: top.h, rx: rt, ry: rt, class: "live-kb__cap" }));
      /* What the top of a cap does with the light: a scoop, or a dome. */
      if (profile === "sculpted" && !round) g.appendChild(el("path", { d: `M${top.x + 5} ${top.y + 3}H${top.x + top.w - 5}Q${top.x + top.w / 2} ${top.y + 12} ${top.x + 5} ${top.y + 3}Z`, class: "live-kb__top live-kb__top--scoop" }));
      else if (profile === "round") g.appendChild(el("rect", { x: top.x + 9, y: top.y + 3, width: Math.max(6, top.w - 18), height: 5, rx: 2.5, ry: 2.5, class: "live-kb__top live-kb__top--dome" }));
    }
    if (cap.code && bumps.has(cap.code)) {
      g.setAttribute("data-home", "true");
      g.appendChild(bump(x + w / 2, y + back));
    }
    /* The finger's color as a mark at the foot of the cap, ringed in the ink that
       is read on it, so the cap keeps its own color (keyboards/aids.js). */
    if (currentLook.marks && cap.finger && !cap.notch) g.appendChild(el("rect", { x: x + w / 2 - 11, y: top.y + top.h - 7.5, width: 22, height: 5, rx: 2.5, ry: 2.5, class: "live-kb__mark" }));
    const label = capLabel(cap);
    if (label || cap.kind === "char") {
      /* Where the legend sits: the middle, the top left corner, or the
         front edge (a build's choice). A modifier's name keeps the
         middle: it is a word. */
      const here = cap.kind === "char" ? legendAt : "center";
      const up = lift;
      const t = el("text", here === "top-left"
        ? { x: x + 9 + side, y: y + 20 + back, "text-anchor": "start", class: "live-kb__lbl" }
        : here === "front"
          ? { x: x + w / 2, y: y + h - 14 - front, "text-anchor": "middle", class: "live-kb__lbl" }
          : { x: x + w / 2, y: y + (space ? CELL_H / 2 : CELL_H / 2 + 5) - up, "text-anchor": "middle", "data-mid": "", class: cap.kind === "char" ? "live-kb__lbl" : "live-kb__lbl live-kb__lbl--mod" });
      t.textContent = label;
      if (cap.kind !== "char") t.dataset.room = String(Math.round(top.w - 8 - (round ? 4 : 0) - (profile === "round" ? 6 : 0)));
      g.appendChild(t);
    }
    if (cap.sym) g.appendChild(el("path", { d: SYM[cap.sym](x + w / 2, y + h / 2 - lift, 10), class: "live-kb__sym" }));
    /* The Shift mark, small, in the other corner: only where it is a
       different character that is not a capital. */
    if (showShifted && cap.kind === "char" && cap.shift && cap.shift !== cap.base && !isLetter(cap.base) && currentLook.labels !== "blank") {
      const m = el("text", { x: x + w - 6 - side, y: y + 15 + back, "text-anchor": "end", class: "live-kb__shifted" });
      m.textContent = cap.shift;
      g.appendChild(m);
    }
    placedKeys.push({ g, x, y, w, h, transform: attrs.transform || "", finger: cap.finger || "", ch: cap.kind === "char" && cap.base ? String(cap.base).toLowerCase() : "", id: capId(g), code: cap.code || "" });
    const codes = cap.code && cap.kind === "char" ? [cap.code] : cap.kind === "space" ? ["Space"] : cap.id === "_enter" ? (currentLook.board === "full" ? ["Enter"] : ["Enter", "NumpadEnter"]) : cap.id === "_backspace" ? ["Backspace"] : cap.id === "_shift-l" ? ["ShiftLeft"] : cap.id === "_shift-r" ? ["ShiftRight"] : cap.code ? [cap.code] : [];
    for (const c of codes) {
      if (!caps.has(c)) caps.set(c, []);
      caps.get(c).push(g);
    }
    svg.appendChild(g);
  }
  paintArtisan();
  paintWear();
  if (lights) lights.rebuild(placedKeys, placedW);
  if (alive) alive.rebuild();
}

/* The marks on the keys that say no word: the arrows and the system key. */
const SYM = {
  up: (x, y, s) => `M${x} ${y - s}L${x + s} ${y + s * 0.7}H${x - s}Z`,
  down: (x, y, s) => `M${x} ${y + s}L${x + s} ${y - s * 0.7}H${x - s}Z`,
  left: (x, y, s) => `M${x - s} ${y}L${x + s * 0.7} ${y - s}V${y + s}Z`,
  right: (x, y, s) => `M${x + s} ${y}L${x - s * 0.7} ${y - s}V${y + s}Z`,
  diamond: (x, y, s) => `M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`,
};
/* The case, and what a build wears round it, under the keys. The colors come
   from the skin (--kbs-*) and from the box (--kb-mat, --kb-rest, --kb-cable:
   keyboards/extras.js). */
function drawStage(st) {
  const g = el("g", { class: "live-kb__stage", "aria-hidden": "true" });
  if (st.mat) g.appendChild(el("rect", { x: st.mat.x, y: st.mat.y, width: st.mat.w, height: st.mat.h, rx: 22, class: "live-kb__mat" }));
  if (st.cable) {
    const { x, y, to } = st.cable, d = `M${x} ${y + 6}C${x} ${y - 40} ${x + 60} ${y - 34} ${x + 130} ${y - 34}S${to - 60} ${y - 26} ${to} ${y - 32}`;
    g.appendChild(el("path", { d, class: "live-kb__cable-edge" }));
    g.appendChild(el("path", { d, class: "live-kb__cable" }));
  }
  if (st.rest) {
    const { x, y, w, h } = st.rest;
    g.appendChild(el("rect", { x, y, width: w, height: h, rx: h / 2, class: "live-kb__rest" }));
    g.appendChild(el("rect", { x: x + 8, y: y + 5, width: w - 16, height: 6, rx: 3, class: "live-kb__rest-shine" }));
  }
  /* The case of a free board: first the edge of every piece, then their faces
     over the edges between, so the pieces read as one. */
  if (st.shells) {
    const P = SHELL_PAD, at = (c) => ({ x: c.x * PITCH_X - P, y: c.y * PITCH_Y - P, width: c.w * PITCH_X - GAP + 2 * P, height: c.h * PITCH_Y - GAP + 2 * P, rx: 18, ...(c.rot ? { transform: `rotate(${c.rot} ${c.px} ${c.py})` } : {}) });
    for (const face of [0, 1]) for (const c of st.shells) g.appendChild(el("rect", { ...at(c), class: `live-kb__case live-kb__shell${face ? " live-kb__shell--face" : ""}` }));
  } else for (const c of st.cases) g.appendChild(el("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 18, class: "live-kb__case" }));
  svg.appendChild(g);
}

/* THE ARTISAN KEY (release K5; keyboards/parts.js). One key drawn from the
   site's set takes the place of the legend on Escape, or, on a board without
   one, on the Backquote key, which is in Escape's place. The art loads once, when a build wears one;
   a board drawn again (another layout) gets it again. */
let artisanShape = "", artisanMod = null, faceMod = null, facePic, faceRun = 0;
/* "gorilla" is the key that wears a person's picture (keyboards/face-key.js):
   the reader's own, or that of the person whose keyboard this is. */
const FACE = "gorilla";
export function setKeyboardPerson(pic) { facePic = typeof pic === "string" ? pic : undefined; }
export function setKeyboardArtisan(shape) {
  artisanShape = typeof shape === "string" ? shape : "";
  const face = artisanShape === FACE;
  if (!artisanShape || (face ? faceMod : artisanMod)) { paintArtisan(); return; }
  (face ? import("../keyboards/face-key.js") : import("../keyboards/art/qwerty.js")).then((m) => { if (face) faceMod = m; else artisanMod = m; paintArtisan(); }).catch(() => {});
}
function paintArtisan() {
  if (!svg) return;
  svg.querySelectorAll(".live-kb__artisan").forEach((n) => n.remove());
  svg.querySelectorAll(".live-kb__key[data-artisan]").forEach((n) => n.removeAttribute("data-artisan"));
  const mine = ++faceRun, face = artisanShape === FACE;
  if (!artisanShape || !(face ? faceMod : artisanMod)) return;
  const key = svg.querySelector('[data-key="_esc"]') || svg.querySelector('[data-code="Backquote"]');
  const cap = key && key.querySelector(".live-kb__cap");
  if (!cap || cap.tagName.toLowerCase() !== "rect") return;
  const x = +cap.getAttribute("x"), y = +cap.getAttribute("y"), w = +cap.getAttribute("width"), h = +cap.getAttribute("height");
  const g = el("g", { class: "live-kb__artisan", "aria-hidden": "true" });
  if (face) faceMod.faceMark({ pic: facePic }).then((s) => { if (mine === faceRun && s) g.innerHTML = faceMod.placed(s, x + w / 2, y + h / 2, Math.min(w, h) * 0.88); });
  else g.innerHTML = artisanMod.artisan(artisanShape, { x: x + w * 0.16, y: y + h * 0.1, w: w * 0.68, h: h * 0.7 }, { ink: "currentColor", paper: "var(--bg-2)" });
  key.setAttribute("data-artisan", artisanShape);
  key.appendChild(g);
}

/* The 10-key pad, drawn from the NUMPAD_KEYS geometry table so the
   caps, the char inventory and the finger map all come from one source.
   Every cap gets data-finger so the highlight styling can key off the
   finger the same way the main-board keyboard does. There is no
   spacebar on a numpad, so none is drawn. */
function buildNumpad() {
  const bumps = new Set(homeBumps("numpad"));
  const cellW = 60, cellH = 52, gap = 6, pad = 12;
  svg.setAttribute("viewBox", viewBoxFor("numpad"));

  for (const k of NUMPAD_KEYS) {
    const w = (k.w || 1) * (cellW + gap) - gap;
    const h = (k.h || 1) * (cellH + gap) - gap;
    const x = pad + k.col * (cellW + gap);
    const y = pad + k.row * (cellH + gap);
    const finger = fingerForKey(k.ch, "numpad");
    const id = k.ch === "\n" ? "_enter" : k.ch;
    const g = el("g", { class: "live-kb__key", "data-key": id, "data-finger": finger || "" });
    const P = PROFILE.low, front = P.front[0];
    g.appendChild(el("rect", { x, y, width: w, height: h, rx: P.base, ry: P.base, class: "live-kb__wall" }));
    g.appendChild(el("rect", { x: x + P.side, y, width: w - 2 * P.side, height: h - front, rx: P.r, ry: P.r, class: "live-kb__cap" }));
    if (bumps.has(k.ch)) {
      g.setAttribute("data-home", "true");
      g.appendChild(bump(x + w / 2, y));
    }
    const t = el("text", { x: x + w / 2, y: y + (h - front) / 2 + 7, "text-anchor": "middle", "data-mid": "", class: "live-kb__lbl live-kb__lbl--big" });
    t.textContent = k.label || k.ch;
    g.appendChild(t);
    svg.appendChild(g);
  }
}

/* The home row ridge: a short bar near the top edge of the cap, above
   the letter, where no letter's top or tail reaches it at any size. */
function bump(cx, top) {
  return el("rect", { x: cx - 8, y: top + 3, width: 16, height: 3, rx: 1.5, ry: 1.5, class: "live-kb__bump" });
}

function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}

function cssEscape(s) {
  return String(s).replace(/(["\\])/g, "\\$1");
}
