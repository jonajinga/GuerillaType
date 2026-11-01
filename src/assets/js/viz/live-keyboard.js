/* Live virtual keyboard. Renders an SVG of the active layout below the
   typing surface and highlights the next-expected key in the accent
   color. Below the keyboard, names the finger that should press it.

   What it lights is a setting (Settings > Visual aids > What the
   keyboard lights; plans/parity.md, section 1): "next", the next key,
   as it always did; "react", each key for a moment as it is pressed;
   "static", nothing at all. Its size is a fraction of its full width,
   in --kb-scale on the keyboard (live-aids.css). */

import { keyMap, fingerForKey, bucketLabel, LAYOUTS, NUMPAD_KEYS, layoutRows, keyCellFor } from "../engine/layouts.js";

const NS = "http://www.w3.org/2000/svg";

let svg = null;
let fingerEl = null;
let keyMapByChar = {};
let currentLayout = "qwerty";
let currentChar = null;
let mode = "next";
let reactBound = false;
const MODES = ["next", "react", "static"];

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

/* React: the key just pressed, lit for a moment. By physical key
   (event.code, which every cap carries as data-code), so it is the
   cap under the finger, whatever the layout; the numpad, which has no
   codes, and Enter go by the key's name. Keys typed into another field
   (a search box, a dialog) are not the test's and light nothing. */
function lightPressed(e) {
  if (mode !== "react" || !svg) return;
  const host = document.getElementById("tt-live-keyboard");
  if (!host || host.hidden) return;
  const t = e.target;
  if (t && t.id !== "tt-input" && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  let key = null;
  if (e.code === "Space" || e.key === " ") key = svg.querySelector('[data-key="_space"]');
  else if (e.key === "Enter") key = svg.querySelector('[data-key="_enter"]');
  if (!key && e.code) key = svg.querySelector(`[data-code="${cssEscape(e.code)}"]`);
  if (!key && e.key && e.key.length === 1) key = svg.querySelector(`[data-key="${cssEscape(e.key.toLowerCase())}"]`);
  if (!key) return;
  key.classList.add("is-pressed");
  clearTimeout(key._pressTimer);
  key._pressTimer = setTimeout(() => key.classList.remove("is-pressed"), 180);
}

export function mountLiveKeyboard(layoutName = "qwerty") {
  svg = document.getElementById("tt-live-keyboard-svg");
  fingerEl = document.getElementById("tt-live-keyboard-finger");
  if (!svg) return;
  currentLayout = layoutName;
  buildSvg(layoutName);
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
  currentChar = ch;
  // Space and Enter have no printable glyph, so their caps carry token
  // ids instead of the raw character.
  const target = ch === " " ? "_space" : ch === "\n" ? "_enter" : ch.toLowerCase();
  /* Find the cap by physical key first. That lights the right cap for
     a shifted character ("!" is the 1 key), for a capital whose lower
     case is not a simple toLowerCase() (Turkish dotted capital I), and
     for an accented letter the layout only reaches through its base
     letter. The data-key lookup stays as the fallback and for the two
     token caps. */
  const cell = (ch === " " || ch === "\n") ? null : keyCellFor(ch, currentLayout);
  const keyEl = (cell && cell.code && svg.querySelector(`[data-code="${cell.code}"]`))
    || svg.querySelector(`[data-key="${cssEscape(target)}"]`);
  if (keyEl) keyEl.classList.add("is-next");
  if (fingerEl) {
    const f = fingerForKey(ch, currentLayout);
    fingerEl.textContent = f
      ? `Use ${bucketLabel(f)} for ${ch === " " ? "space" : `“${ch}”`}`
      : "";
  }
}

function buildSvg(layoutName) {
  if (!svg) return;
  svg.innerHTML = "";
  svg.classList.toggle("live-kb__svg--numpad", layoutName === "numpad");
  if (layoutName === "numpad") {
    return buildNumpad();
  }
  const rows = layoutRows(LAYOUTS[layoutName] ? layoutName : "qwerty");
  const map = keyMap(layoutName);
  keyMapByChar = map;

  const cellW = 64, cellH = 56, gap = 6;
  // Each cell carries its x in key widths (see layoutRows), which is
  // what lets an ISO board draw its extra bottom-row cap.
  const widest = Math.max(...rows.map((r) => r[r.length - 1].x + 1));
  const W = widest * (cellW + gap);
  const H = rows.length * (cellH + gap) + cellH + 24;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  rows.forEach((row, ri) => {
    row.forEach((cell) => {
      const ch = cell.ch;
      const x = cell.x * (cellW + gap);
      const y = ri * (cellH + gap);
      const finger = cell.finger;
      const g = el("g", { class: "live-kb__key", "data-key": ch, "data-code": cell.code, "data-finger": finger || "" });
      g.appendChild(el("rect", { x, y, width: cellW, height: cellH, rx: 3, ry: 3, class: "live-kb__cap" }));
      const t = el("text", { x: x + cellW / 2, y: y + cellH / 2 + 5, "text-anchor": "middle", class: "live-kb__lbl" });
      t.textContent = ch;
      g.appendChild(t);
      svg.appendChild(g);
    });
  });

  // Spacebar
  const sx = 4.25 * (cellW + gap);
  const sy = rows.length * (cellH + gap) + 6;
  const sg = el("g", { class: "live-kb__key", "data-key": "_space", "data-finger": "R_thumb" });
  sg.appendChild(el("rect", { x: sx, y: sy, width: cellW * 5, height: cellH - 6, rx: 3, ry: 3, class: "live-kb__cap" }));
  const st = el("text", { x: sx + (cellW * 5) / 2, y: sy + cellH / 2, "text-anchor": "middle", class: "live-kb__lbl" });
  st.textContent = "space";
  sg.appendChild(st);
  svg.appendChild(sg);
}

/* The 10-key pad, drawn from the NUMPAD_KEYS geometry table so the
   caps, the char inventory and the finger map all come from one source.
   Every cap gets data-finger so the highlight styling can key off the
   finger the same way the main-board keyboard does. There is no
   spacebar on a numpad, so none is drawn. */
function buildNumpad() {
  const cellW = 60, cellH = 52, gap = 6, pad = 12;
  const cols = 4, rowCount = 5;
  const W = cols * (cellW + gap) - gap + pad * 2;
  const H = rowCount * (cellH + gap) - gap + pad * 2;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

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
