/* Live virtual keyboard. Renders an SVG of the active layout below the
   typing surface and highlights the next-expected key in the accent
   color. Below the keyboard, names the finger that should press it.

   What it lights is a setting (Settings > Visual aids > What the
   keyboard lights; plans/parity.md, section 1): "next", the next key,
   as it always did; "react", each key for a moment as it is pressed;
   "static", nothing at all. Its size is a fraction of its full width,
   in --kb-scale on the keyboard (live-aids.css).

   Its shape, its labels and how many keys it draws are settings too
   (the owner's request of 2 November 2026); viz/keyboard-geometry.js
   says where every cap goes, from the same table layout emulation
   types from. It shows on phones and tablets as well as computers,
   scaled to the width of the screen. */

import { fingerForKey, bucketLabel, NUMPAD_KEYS, keyCellFor, getLayout } from "../engine/layouts.js";
import { keyboardCaps, keyboardLook, viewBoxFor, KB_LOOK_DEFAULTS, CELL_H, GAP, PITCH_X, PITCH_Y } from "./keyboard-geometry.js";

const NS = "http://www.w3.org/2000/svg";

let svg = null;
let fingerEl = null;
let currentLayout = "qwerty";
let currentLook = { ...KB_LOOK_DEFAULTS };
let mode = "next";
let reactBound = false;
let shiftBound = false;
let shiftView = false;
const MODES = ["next", "react", "static"];
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);

/* What the keyboard lights. Anything but "next" clears the next-key
   mark and the finger line, which only make sense with it. */
export function setKeyboardMode(m) {
  mode = MODES.includes(m) ? m : "next";
  const host = document.getElementById("tt-live-keyboard");
  if (host) host.dataset.mode = mode;
  if (mode !== "next") {
    if (svg) svg.querySelectorAll(".live-kb__key.is-next").forEach((k) => k.classList.remove("is-next"));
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

/* A test that types from somewhere other than a field the page owns. */
const notTheTests = (t) => t && t.id !== "tt-input" && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""));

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
    key.classList.add("is-pressed");
    clearTimeout(key._pressTimer);
    key._pressTimer = setTimeout(() => key.classList.remove("is-pressed"), 180);
  }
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

export function mountLiveKeyboard(layoutName = "qwerty", look) {
  svg = document.getElementById("tt-live-keyboard-svg");
  fingerEl = document.getElementById("tt-live-keyboard-finger");
  if (!svg) return;
  currentLayout = layoutName;
  currentLook = keyboardLook({ keyboardShape: look && look.shape, keyboardLabels: look && look.labels, keyboardKeys: look && look.keys });
  const host = document.getElementById("tt-live-keyboard");
  if (host) {
    host.dataset.shape = currentLook.shape;
    host.dataset.labels = currentLook.labels;
    host.dataset.keys = currentLook.keys;
  }
  buildSvg(layoutName);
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
}

/* highlightChar(ch) — show the next expected key. Pass null to clear. */
export function highlightChar(ch) {
  if (!svg || mode !== "next") return;
  // Clear previous.
  svg.querySelectorAll(".live-kb__key.is-next").forEach((k) => k.classList.remove("is-next"));
  if (!ch) {
    if (fingerEl) fingerEl.textContent = "";
    return;
  }
  // Space and Enter have no printable glyph, so their caps carry token
  // ids instead of the raw character.
  const target = ch === " " ? "_space" : ch === "\n" ? "_enter" : ch.toLowerCase();
  /* Find the cap by physical key first. That lights the right cap for
     a shifted character ("!" is the 1 key), for a capital whose lower
     case is not a simple toLowerCase() (Turkish dotted capital I), and
     for an accented letter the layout only reaches through its base
     letter. The data-key lookup stays as the fallback and for the
     token caps (a split board has a space bar for each thumb). */
  const cell = (ch === " " || ch === "\n") ? null : keyCellFor(ch, currentLayout);
  let keys = cell && cell.code ? Array.from(svg.querySelectorAll(`[data-code="${cell.code}"]`)) : [];
  if (!keys.length) keys = Array.from(svg.querySelectorAll(`[data-key="${cssEscape(target)}"]`));
  for (const k of keys) k.classList.add("is-next");
  /* A character on the Shift layer lights the Shift key of the other
     hand too, where Shift is drawn. */
  if (cell && cell.code && keys.length) {
    const lay = getLayout(currentLayout);
    const k = lay && (lay.codes[cell.code] || lay.extra[cell.code]);
    const shifted = k && ch !== k.base && (ch === k.shift || (isLetter(ch) && ch !== ch.toLowerCase()));
    if (shifted) {
      const shiftKey = svg.querySelector(keys[0].dataset.hand === "right" ? '[data-key="_shift-l"]' : '[data-key="_shift-r"]');
      if (shiftKey) shiftKey.classList.add("is-next");
    }
  }
  if (fingerEl) {
    const f = fingerForKey(ch, currentLayout);
    fingerEl.textContent = f
      ? `Use ${bucketLabel(f)} for ${ch === " " ? "space" : `“${ch}”`}`
      : "";
  }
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
  shiftView = false;
  svg.classList.toggle("live-kb__svg--numpad", layoutName === "numpad");
  if (layoutName === "numpad") {
    return buildNumpad();
  }
  const id = getLayout(layoutName) ? layoutName : "qwerty";
  const { caps } = keyboardCaps(id, currentLook);
  svg.setAttribute("viewBox", viewBoxFor(id, currentLook));

  for (const cap of caps) {
    const x = cap.x * PITCH_X;
    const space = cap.kind === "space";
    /* The space bar sits a little lower and shorter, as it always has. */
    const y = cap.y * PITCH_Y + (space ? 6 : 0);
    const w = cap.w * PITCH_X - GAP;
    const h = space ? CELL_H - 6 : cap.h * PITCH_Y - GAP;
    const attrs = { class: `live-kb__key live-kb__key--${cap.kind}`, "data-key": cap.id, "data-finger": cap.finger || "", "data-hand": cap.right ? "right" : "left" };
    if (cap.code && cap.kind === "char") {
      attrs["data-code"] = cap.code;
      attrs["data-base"] = cap.base;
      attrs["data-shift"] = cap.shift;
    }
    /* Alice turns each half inward (keyboard-geometry.js). */
    if (cap.rot) attrs.transform = `rotate(${cap.rot} ${cap.px} ${cap.py})`;
    const g = el("g", attrs);
    if (cap.notch) {
      /* The tall ISO Enter: full width in the top row, narrower below. */
      const nx = x + cap.notch * PITCH_X;
      g.appendChild(el("path", { d: `M${x} ${y}H${x + w}V${y + h}H${nx}V${y + CELL_H}H${x}Z`, class: "live-kb__cap" }));
    } else {
      g.appendChild(el("rect", { x, y, width: w, height: h, rx: 3, ry: 3, class: "live-kb__cap" }));
    }
    const label = capLabel(cap);
    if (label || cap.kind === "char") {
      const t = el("text", { x: x + w / 2, y: y + (space ? CELL_H / 2 : CELL_H / 2 + 5), "text-anchor": "middle", class: cap.kind === "char" ? "live-kb__lbl" : "live-kb__lbl live-kb__lbl--mod" });
      t.textContent = label;
      g.appendChild(t);
    }
    svg.appendChild(g);
  }
}

/* The 10-key pad, drawn from the NUMPAD_KEYS geometry table so the
   caps, the char inventory and the finger map all come from one source.
   Every cap gets data-finger so the highlight styling can key off the
   finger the same way the main-board keyboard does. There is no
   spacebar on a numpad, so none is drawn. */
function buildNumpad() {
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
    g.appendChild(el("rect", { x, y, width: w, height: h, rx: 3, ry: 3, class: "live-kb__cap" }));
    const t = el("text", { x: x + w / 2, y: y + h / 2 + 7, "text-anchor": "middle", class: "live-kb__lbl live-kb__lbl--big" });
    t.textContent = k.label || k.ch;
    g.appendChild(t);
    svg.appendChild(g);
  }
}

function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}

function cssEscape(s) {
  return String(s).replace(/(["\\])/g, "\\$1");
}
