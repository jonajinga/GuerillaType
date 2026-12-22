/* The hand guide: two hands drawn under the text, the finger that types
   the next key lit, and moving from its home key toward that key (the
   owner's request of 9 November 2026: "an animated hand guide").

   WHERE THE FINGERS COME FROM. Nothing here knows a layout. The finger
   for a character, and where its key sits, come from the layout tables
   every keyboard drawing reads (engine/layouts.js, from the registry in
   engine/layout-registry.js): keyCellFor() names the physical key and
   its finger, layoutRows() places the key. A layout added to the
   registry gets the guide with no change here. The one thing written
   down below is where each finger rests: the home row's keys, which are
   the same physical keys on every two-handed layout (Dvorak moves the
   letters, not the hands), plus the two one-handed Dvoraks and the
   numpad, which rest elsewhere.

   MOVEMENT. handTarget() says how far the finger travels, in key widths
   across and rows up or down, from its home key to the key it types.
   The drawing turns that into a short glide from home toward the key,
   and the finger stays there until the key is typed; the next key
   starts again from home. With reduced motion asked for (the system
   setting), nothing moves: the finger is lit where it rests, and the
   key it types is named above it.

   THE DRAWING is this file's own: rounded shapes for a palm and five
   fingers, seen from above with the palms down, the right hand a
   mirror of the left. It is decoration for the eyes; a screen reader
   is told the keys and their fingers by the lesson's header and, when
   it is on, by Spoken words (a11y/speech.js). */

import { reducedMotion } from "../util/motion.js";
import { keyCellFor, getLayout, layoutRows, NUMPAD_KEYS } from "../engine/layouts.js";
import { REGISTRY } from "../engine/layout-registry.js";
import { handGuideLesson } from "../engine/course.js";

/* Settings > Keyboard > Hand guide. "lessons", the default, shows it in
   the lessons that teach the keys (engine/course.js HAND_GUIDE_CHIPS). */
export const HAND_GUIDE = ["lessons", "on", "off"];
export const handGuideOf = (v) => (HAND_GUIDE.includes(v) ? v : "lessons");

/* Whether this run shows the guide. `run` is { mode, lessonId }. */
export function handGuideWanted(pref, run) {
  /* Held for release 17 (src/_data/held.js): the page has no box for it. */
  if (typeof document !== "undefined" && !document.getElementById("tt-hands")) return false;
  const v = handGuideOf(pref);
  if (v === "on") return true;
  if (v === "off") return false;
  const r = run || {};
  return r.mode === "lesson" && r.lessonId != null && handGuideLesson(r.lessonId);
}

/* Whether the keyboard comes with the hands: in the lessons that teach
   the keys, whatever On-screen keyboard says about the rest, so a person
   who does not know where F is can see it. Hand guide off turns it off
   there too. */
export function lessonKeyboardWanted(pref, run) {
  const r = run || {};
  return handGuideOf(pref) !== "off" && r.mode === "lesson" && r.lessonId != null && handGuideLesson(r.lessonId);
}

/* Where each finger rests, by physical key. */
const HOME_TWO = {
  L_pinky: "KeyA", L_ring: "KeyS", L_middle: "KeyD", L_index: "KeyF",
  R_index: "KeyJ", R_middle: "KeyK", R_ring: "KeyL", R_pinky: "Semicolon",
};
/* The one-handed Dvoraks put the resting hand in the middle of the
   board (engine/layouts.js, oneHandFinger). */
const HOME_LEFT = { L_pinky: "KeyF", L_ring: "KeyG", L_middle: "KeyH", L_index: "KeyJ" };
const HOME_RIGHT = { R_index: "KeyG", R_middle: "KeyH", R_ring: "KeyJ", R_pinky: "KeyK" };
/* The numpad is the right hand's: index on 4, middle on 5, ring on 6,
   the pinky beside Plus and the thumb over 0. */
const HOME_PAD = { R_index: "4", R_middle: "5", R_ring: "6", R_pinky: "+", R_thumb: "0" };

const BUCKET = { 1: "L_pinky", 2: "L_ring", 3: "L_middle", 4: "L_index", 5: "R_index", 6: "R_middle", 7: "R_ring", 8: "R_pinky", 9: "L_thumb", 10: "R_thumb" };
const NUMPAD_FINGER = { "7": 5, "4": 5, "1": 5, "8": 6, "5": 6, "2": 6, "9": 7, "6": 7, "3": 7, ".": 7, "/": 8, "*": 8, "-": 8, "+": 8, "\n": 8, "0": 10 };
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);
/* The farthest a finger is drawn travelling, in key widths: Backslash
   is nearly three keys from the right pinky's home, and the drawing
   would leave its box. The direction is what matters. */
export const MAX_REACH = 2.25;
const clamp = (v) => Math.max(-MAX_REACH, Math.min(MAX_REACH, v));
const round = (v) => Math.round(v * 100) / 100;

/* One-handed layouts, from the registry's own `hand` field. */
const HAND_OF = {};
for (const e of REGISTRY) if (e.hand) HAND_OF[e.id] = e.hand;
export const homeKeys = (layoutId) => (layoutId === "numpad" ? HOME_PAD : HAND_OF[layoutId] === "left" ? HOME_LEFT : HAND_OF[layoutId] === "right" ? HOME_RIGHT : HOME_TWO);

/* Where every drawn key of a layout sits: code -> { x, row }, x in key
   widths from the board's left edge (staggered, as layoutRows draws it). */
const PLACES = {};
function places(layoutId) {
  if (PLACES[layoutId]) return PLACES[layoutId];
  const out = {};
  if (layoutId === "numpad") {
    for (const k of NUMPAD_KEYS) out[k.ch] = { x: k.col + ((k.w || 1) - 1) / 2, row: k.row + ((k.h || 1) - 1) / 2 };
  } else {
    layoutRows(layoutId).forEach((row, ri) => row.forEach((k) => { out[k.code] = { x: k.x, row: ri }; }));
  }
  PLACES[layoutId] = out;
  return out;
}

/* The finger for a character, where it rests, and how far it goes.

   handTarget(ch, layoutId) -> null, or {
     ch, finger: "L_index" (engine/layouts.js FINGER_BUCKETS), hand:
     "left" | "right", home: the code of its resting key, code: the key
     it types (null for space and Return), dx: key widths across (plus
     is to the right of the board), dy: rows (minus is up, toward the
     number row), shift: null, or { finger, dx, dy } for the pinky that
     holds Shift for a capital or a Shift character }.

   Null when the layout has no key for the character (a Cyrillic letter
   on QWERTY): the hands then rest, and nothing is lit. */
export function handTarget(ch, layoutId = "qwerty") {
  if (ch == null || ch === "") return null;
  const s = String(ch);
  const id = layoutId === "numpad" || getLayout(layoutId) ? layoutId : "qwerty";
  const home = homeKeys(id);
  const thumb = (id === "numpad" || HAND_OF[id] === "right") ? "R_thumb" : HAND_OF[id] === "left" ? "L_thumb" : "R_thumb";
  if (s === " " && id !== "numpad") return { ch: s, finger: thumb, hand: thumb[0] === "L" ? "left" : "right", home: "Space", code: null, dx: 0, dy: 0.25, shift: null };
  if (id === "numpad") {
    const n = NUMPAD_FINGER[s];
    if (!n) return null;
    const finger = BUCKET[n];
    const p = places("numpad");
    const from = p[home[finger]], to = p[s];
    return { ch: s, finger, hand: "right", home: home[finger], code: s, dx: round(clamp(to.x - from.x)), dy: round(to.row - from.row), shift: null };
  }
  const lay = getLayout(id);
  /* Return: the right pinky, out past the quote key. */
  if (s === "\n") {
    const finger = HAND_OF[id] === "left" ? "L_pinky" : "R_pinky";
    return { ch: s, finger, hand: finger[0] === "L" ? "left" : "right", home: home[finger], code: null, dx: finger[0] === "L" ? -MAX_REACH : MAX_REACH, dy: 0, shift: null };
  }
  const cell = keyCellFor(s, id);
  if (!cell || !cell.code || !BUCKET[cell.finger]) return null;
  const finger = BUCKET[cell.finger];
  const p = places(id);
  const from = p[home[finger]], to = p[cell.code];
  if (!from || !to) return null;
  const hand = finger[0] === "L" ? "left" : "right";
  const k = lay.codes[cell.code] || lay.extra[cell.code];
  const shifted = !!k && s !== k.base && (s === k.shift || (isLetter(s) && s !== s.toLowerCase()));
  let shift = null;
  if (shifted) {
    /* The other hand's pinky holds Shift; on a one-handed board, the
       same hand's. Shift sits a row down, out past the last letter. */
    const other = HAND_OF[id] ? hand : hand === "left" ? "right" : "left";
    shift = other === "left" ? { finger: "L_pinky", dx: -1.25, dy: 1 } : { finger: "R_pinky", dx: 1.75, dy: 1 };
  }
  return { ch: s, finger, hand, home: home[finger], code: cell.code, dx: round(clamp(to.x - from.x)), dy: round(to.row - from.row), shift };
}

/* ---- The drawing ---- */

const NS = "http://www.w3.org/2000/svg";
/* The left hand, palm down, in the drawing's units; the right hand is
   its mirror about x = 200. A key width is UNIT_X across, a row UNIT_Y. */
export const VIEW_BOX = "-30 -44 460 190";
const UNIT_X = 24, UNIT_Y = 16;
const FINGERS = [
  { name: "pinky", x: 40, tip: 40, w: 19 },
  { name: "ring", x: 64, tip: 24, w: 20 },
  { name: "middle", x: 88, tip: 16, w: 20 },
  { name: "index", x: 112, tip: 26, w: 20 },
];
const THUMB = { x: 126, y: 120, angle: 55, len: 48, w: 20 };
const PALM = "M30 78Q30 70 38 70L124 70Q134 70 134 80L130 126Q128 142 112 142L48 142Q32 142 31 128Z";

let host = null, svg = null, layout = "qwerty", current = null;
const still = () => reducedMotion();

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

/* Where a finger's tip is, in the drawing, before it moves. */
function tipOf(finger) {
  const side = finger[0], name = finger.slice(2);
  let x, y;
  if (name === "thumb") {
    const a = THUMB.angle * Math.PI / 180;
    x = THUMB.x + THUMB.len * Math.sin(a);
    y = THUMB.y - THUMB.len * Math.cos(a);
  } else {
    const f = FINGERS.find((g) => g.name === name);
    x = f.x; y = f.tip;
  }
  return { x: side === "L" ? x : 400 - x, y };
}

function drawHand(side) {
  const g = el("g", { class: `hand hand--${side === "L" ? "left" : "right"}` }, svg);
  if (side === "R") g.setAttribute("transform", "translate(400 0) scale(-1 1)");
  for (const f of FINGERS) {
    const fg = el("g", { class: "hand__finger", "data-finger": `${side}_${f.name}` }, g);
    el("rect", { class: "hand__shape", x: f.x - f.w / 2, y: f.tip, width: f.w, height: 132 - f.tip, rx: f.w / 2 }, fg);
    el("rect", { class: "hand__nail", x: f.x - f.w / 2 + 4.5, y: f.tip + 4, width: f.w - 9, height: 10, rx: 3.5 }, fg);
  }
  /* The thumb is placed by its own group, so the moving group inside it
     can take a CSS transform without losing the angle. */
  const place = el("g", { transform: `translate(${THUMB.x} ${THUMB.y}) rotate(${THUMB.angle})` }, g);
  const th = el("g", { class: "hand__finger hand__finger--thumb", "data-finger": `${side}_thumb` }, place);
  el("rect", { class: "hand__shape", x: -THUMB.w / 2, y: -THUMB.len, width: THUMB.w, height: THUMB.len + 16, rx: THUMB.w / 2 }, th);
  el("rect", { class: "hand__nail", x: -THUMB.w / 2 + 4.5, y: -THUMB.len + 4, width: THUMB.w - 9, height: 10, rx: 3.5 }, th);
  el("path", { class: "hand__palm", d: PALM }, g);
}

function bubble(cls) {
  const g = el("g", { class: `hand__key ${cls}`, "aria-hidden": "true" }, svg);
  el("rect", { class: "hand__key-cap", x: -13, y: -11, width: 26, height: 22, rx: 5 }, g);
  el("text", { class: "hand__key-lbl", x: 0, y: 1, "text-anchor": "middle" }, g);
  return g;
}

/* Draw the hands for a layout (its one-handed variants show the hand
   that types and leave the other faint). */
export function mountHandGuide(layoutId = "qwerty") {
  host = document.getElementById("tt-hands");
  svg = document.getElementById("tt-hands-svg");
  if (!host || !svg) return;
  layout = layoutId === "numpad" || getLayout(layoutId) ? layoutId : "qwerty";
  svg.setAttribute("viewBox", VIEW_BOX);
  svg.textContent = "";
  drawHand("L");
  drawHand("R");
  bubble("hand__key--main");
  bubble("hand__key--shift");
  const only = layout === "numpad" ? "right" : HAND_OF[layout] || "";
  if (only) host.dataset.only = only; else delete host.dataset.only;
  host.dataset.layout = layout;
  current = null;
  paint(null);
}

export function showHandGuide(visible) {
  const h = document.getElementById("tt-hands");
  if (h) h.hidden = !visible;
  if (!visible) { current = null; if (h) paint(null); }
}

export const handGuideShown = () => !!(host && !host.hidden && host.isConnected);

/* The next key to type (null rests the hands). */
export function handGuideNext(ch) {
  if (!host || !svg || !host.isConnected) return;
  const t = ch == null ? null : handTarget(ch, layout);
  const key = t ? `${t.finger}|${t.ch}|${t.shift ? 1 : 0}` : "";
  if (key === current) return;
  current = key;
  paint(t);
}

function label(ch) {
  return ch === " " ? "space" : ch === "\n" ? "return" : ch;
}

function paint(t) {
  if (!host || !svg) return;
  const calm = still();
  host.dataset.motion = calm ? "still" : "move";
  svg.querySelectorAll(".hand__finger.is-next, .hand__finger.is-shift").forEach((f) => {
    f.classList.remove("is-next", "is-shift");
    f.style.removeProperty("--tx");
    f.style.removeProperty("--ty");
  });
  const main = svg.querySelector(".hand__key--main"), sh = svg.querySelector(".hand__key--shift");
  for (const b of [main, sh]) if (b) b.classList.remove("is-on");
  /* The state, for the gate (check-hand-guide.mjs) and for styling. */
  host.dataset.finger = t ? t.finger : "";
  host.dataset.key = t ? t.ch : "";
  host.dataset.dx = t ? String(t.dx) : "";
  host.dataset.dy = t ? String(t.dy) : "";
  host.dataset.shift = t && t.shift ? t.shift.finger : "";
  if (!t) return;
  const move = (f, finger, dx, dy, cls, bub, text) => {
    if (!f) return;
    /* The right hand is drawn mirrored, so its moves across are too. */
    const tx = (finger[0] === "R" ? -dx : dx) * UNIT_X;
    const ty = dy * UNIT_Y;
    if (!calm) {
      f.style.setProperty("--tx", `${tx}px`);
      f.style.setProperty("--ty", `${ty}px`);
    }
    /* Start the glide again from home: the class comes off, the box is
       read, and the class goes back on. */
    void svg.getBoundingClientRect();
    f.classList.add(cls);
    if (bub) {
      const tip = tipOf(finger);
      const thumb = finger.endsWith("thumb");
      const x = tip.x + (calm || thumb ? 0 : dx * UNIT_X);
      const y = tip.y + (calm || thumb ? 0 : ty) - 18;
      bub.setAttribute("transform", `translate(${round(x)} ${round(y)})`);
      bub.querySelector("text").textContent = text;
      bub.classList.toggle("hand__key--wide", text.length > 1);
      const cap = bub.querySelector("rect");
      const w = text.length > 1 ? 14 + text.length * 8 : 26;
      cap.setAttribute("x", String(-w / 2));
      cap.setAttribute("width", String(w));
      void bub.getBoundingClientRect();
      bub.classList.add("is-on");
    }
  };
  move(svg.querySelector(`.hand__finger[data-finger="${t.finger}"]`), t.finger, t.dx, t.dy, "is-next", main, label(t.ch));
  if (t.shift) move(svg.querySelector(`.hand__finger[data-finger="${t.shift.finger}"]`), t.shift.finger, t.shift.dx, t.shift.dy, "is-shift", sh, "shift");
}
