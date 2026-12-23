/* How the cursor looks: Settings > Text and cursor > Cursor (notes/cursor-options.md,
   the owner's request of 2 November 2026).

   The shape stays where it always was, in profile.settings.caret. The
   rest are preferences: the color, the blink, the thickness and height,
   whether the next letter takes the cursor's color, whether a mistake
   shows in the cursor, a fading trail, where the cursor stops on the
   tape, and the pace cursor's own shape. Every one is display only:
   none changes what a key means, what is recorded, or what a share link
   carries.

   On the page they are tokens in one attribute, data-cursor-look, on
   whatever holds the text (the practice page's stage, the Settings
   preview, the replay), which typing-surface.css reads, plus two colors
   worked out here in custom properties:
     --tt-cursor-ink     your own cursor color, moved toward the text
                         color until it reaches 3:1 on the page (the
                         ratio WCAG asks of a mark that is not text);
     --tt-cursor-letter  the next letter's color, at 4.5:1, as text.
   The theme's accent, text and error colors need no working out: every
   theme holds them at those ratios already (check-themes.mjs), and
   backdrop.js keeps them there over a picture.

   Used by the practice page (practice-boot.js), Settings (the preview
   and the first paint record) and the replay. The inline script in
   partials/practice/typing-shell.njk reads the same tokens from
   tt:first-test and holds a hand copy of inkToward() below, so the
   cursor in the first paint is the cursor the page keeps: change both
   (check-cursor-options.mjs compares them). */

/* Every shape, in the order Settings lists them. */
export const CURSOR_SHAPES = [
  "line", "thin", "thick", "ibeam", "double",
  "block", "half", "outline", "box", "bracket", "glow",
  "underline", "dot", "wedge",
  "spark", "none",
];
export const CURSOR_COLORS = ["accent", "text", "error", "custom"];
export const CURSOR_BLINKS = ["normal", "slow", "fast", "fade", "off"];
/* Pixels; "shape" leaves each shape its own. */
export const CURSOR_THICKNESS = ["shape", "1", "2", "3", "4", "6"];
export const CURSOR_HEIGHTS = ["text", "line", "letter"];
export const PACE_SHAPES = ["line", "thick", "block", "outline", "underline", "dot"];
export const TAPE_MARGIN = { min: 10, max: 90, dflt: 30 };
export const DEFAULT_CUSTOM_COLOR = "#e8590c";

/* Cursor glide speed for a person who has not chosen one: Fast, 80 ms (the
   owner, December 22, 2026; it was Slow, 180 ms). The profile holds the
   preference (caretSmoothSpeed) only once a person has picked a speed, so
   a speed someone chose, Slow included, is theirs and stays. */
export const CARET_SPEED = "fast";

const oneOf = (v, list, dflt) => (list.indexOf(v) !== -1 ? v : dflt);
const HEX = /^#[0-9a-f]{6}$/i;

/* One tolerant read of every cursor setting, from a profile's
   preferences and settings. Unknown values fall back to the default. */
export function cursorLook(prefs, settings) {
  const p = prefs || {};
  const s = settings || {};
  const margin = Math.round(Number(p.tapeMargin));
  return {
    shape: oneOf(s.caret, CURSOR_SHAPES, "line"),
    color: oneOf(p.cursorColor, CURSOR_COLORS, "accent"),
    custom: HEX.test(String(p.cursorColorCustom || "")) ? String(p.cursorColorCustom).toLowerCase() : DEFAULT_CUSTOM_COLOR,
    blink: oneOf(p.cursorBlink, CURSOR_BLINKS, "normal"),
    thickness: oneOf(String(p.cursorThickness == null ? "shape" : p.cursorThickness), CURSOR_THICKNESS, "shape"),
    height: oneOf(p.cursorHeight, CURSOR_HEIGHTS, "text"),
    letter: p.cursorLetter === true,
    wrong: p.cursorShowsErrors === true,
    trail: p.cursorTrail === true,
    tapeMargin: Number.isFinite(margin) && margin >= TAPE_MARGIN.min && margin <= TAPE_MARGIN.max ? margin : TAPE_MARGIN.dflt,
    pace: oneOf(p.paceCaretStyle, PACE_SHAPES, "line"),
  };
}

/* The data-cursor-look tokens, in a fixed order: "color-text blink-slow
   w3 h-line letter". Empty when everything is at its default. Only
   what changes the page before a key is pressed: the trail and the
   mistake color wait for a key, and the renderer is told of them. */
export function cursorTokens(look) {
  const l = look || cursorLook();
  const out = [];
  if (l.color !== "accent") out.push("color-" + l.color);
  if (l.blink !== "normal") out.push("blink-" + l.blink);
  if (l.thickness !== "shape") out.push("w" + l.thickness);
  if (l.height !== "text") out.push("h-" + l.height);
  if (l.letter) out.push("letter");
  return out.join(" ");
}

/* What the first paint needs (tt:first-test): c, the shape; x, the
   tokens; xc, your own color while it is chosen; tm, the tape stop when
   it is not 30 percent, since the tape's words start there. Only what
   differs from the default, so the record of someone who chose none is
   unchanged. */
export function firstPaintCursor(prefs, settings) {
  const l = cursorLook(prefs, settings);
  const out = { c: l.shape };
  const x = cursorTokens(l);
  if (x) out.x = x;
  if (l.color === "custom") out.xc = l.custom;
  if (l.tapeMargin !== TAPE_MARGIN.dflt) out.tm = l.tapeMargin;
  return out;
}

/* ---------- colors ---------- */

/* A hex color, long or short: the build minifies "#111111" in the
   stylesheet to "#111", which is how the page then reports it. */
const hex = (v) => {
  let m = /^#([0-9a-f]{3})$/i.exec(String(v || "").trim());
  const h = m ? m[1].replace(/./g, "$&$&") : ((m = /^#([0-9a-f]{6})$/i.exec(String(v || "").trim())) ? m[1] : null);
  if (!h) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lum = (c) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* `color` mixed toward `text` in twentieths, the least that reaches
   `min` against every paper; the text color itself when even that
   falls short. Colors are hex, as every theme's tokens are; anything
   else returns null. The inline script in typing-shell.njk
   holds a copy of this: change both. */
export function inkToward(color, text, papers, min) {
  const c = hex(color), t = hex(text), bgs = (papers || []).map(hex).filter(Boolean);
  if (!c || !t || !bgs.length) return null;
  for (let i = 20; i >= 0; i--) {
    const k = i / 20;
    const m = c.map((v, j) => Math.round(v * k + t[j] * (1 - k)));
    if (bgs.every((bg) => ratio(m, bg) >= min)) return toHex(m);
  }
  return toHex(t);
}

/* The contrast of `color` on a paper, to one decimal, for Settings. */
export function contrastOn(color, paper) {
  const a = hex(color), b = hex(paper);
  return a && b ? Math.round(ratio(a, b) * 10) / 10 : null;
}

/* The papers a cursor can sit on: the page, and with a background
   picture dimmed behind it, the page mixed with white and with black at
   that dimming (engine/backgrounds.js explains the two worst cases).
   `tokens` holds the theme's colors as hex; `dim` the picture's
   dimming, 0 or nothing for none. */
export function cursorPapers(tokens, dim) {
  const paper = hex(tokens["bg-0"]);
  if (!paper) return [];
  const out = [toHex(paper)];
  if (dim > 0 && dim < 1) {
    for (const end of [[255, 255, 255], [0, 0, 0]]) out.push(toHex(end.map((v, i) => v + (paper[i] - v) * dim)));
  }
  return out;
}

/* The two worked-out colors for a look, from the theme's tokens:
   { ink, letter }, each a hex color or null when CSS has it already. */
export function cursorInks(look, tokens, dim) {
  const t = tokens || {};
  const papers = cursorPapers(t, dim);
  let ink = null, letter = null;
  if (look.color === "custom") ink = inkToward(look.custom, t["fg-0"], papers, 3);
  if (look.letter && look.color !== "text") {
    const from = look.color === "custom" ? look.custom : look.color === "error" ? t.bad : t.accent;
    /* On the page, and on the current word's band when that is on. */
    letter = inkToward(from, t["fg-0"], t["bg-2"] ? papers.concat([t["bg-2"]]) : papers, 4.5);
  }
  return { ink, letter };
}

/* The theme's colors as the page has them now, as hex. A probe resolves
   whatever a token is written in. With a picture behind the page,
   backdrop.js has already moved the colors that need it; `dim` comes
   from the attribute it writes. */
function readTokens(doc) {
  const d = doc || document;
  const cs = getComputedStyle(d.documentElement);
  const out = {};
  for (const k of ["bg-0", "bg-2", "fg-0", "accent", "bad"]) out[k] = cs.getPropertyValue("--" + k).trim();
  return out;
}
function backdropDim(doc) {
  const d = doc || document;
  const v = Number(d.documentElement.getAttribute("data-backdrop-dim"));
  return d.documentElement.hasAttribute("data-backdrop") && v > 0 ? v : 0;
}

/* Put a look on an element that holds typing text. */
export function applyCursorLook(el, look) {
  if (!el) return;
  const tokens = cursorTokens(look);
  if (tokens) el.setAttribute("data-cursor-look", tokens);
  else el.removeAttribute("data-cursor-look");
  /* Where the tape's words start and its cursor stays. */
  if (look.tapeMargin !== TAPE_MARGIN.dflt) el.style.setProperty("--tt-tape-at", look.tapeMargin + "%");
  else if (el.style.getPropertyValue("--tt-tape-at")) el.style.removeProperty("--tt-tape-at");
  paintCursorInks(el, look);
}
/* Whether a look has colors to work out at all: your own color, or the
   next letter in a color other than the text's. */
export const needsInks = (look) => !!look && (look.color === "custom" || (look.letter && look.color !== "text"));
export function paintCursorInks(el, look) {
  if (!el) return;
  const { ink, letter } = needsInks(look) ? cursorInks(look, readTokens(el.ownerDocument), backdropDim(el.ownerDocument)) : { ink: null, letter: null };
  const put = (k, v) => {
    if (v) { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); }
    else if (el.style.getPropertyValue(k)) el.style.removeProperty(k);
  };
  put("--tt-cursor-ink", ink);
  put("--tt-cursor-letter", letter);
}

/* Work the colors out again whenever the theme or the picture changes
   (the header's light and dark button, a theme built in Settings,
   backdrop.js moving the colors). Returns a function that stops it. */
export function watchCursorInks(el, getLook) {
  if (!el || typeof MutationObserver === "undefined") return () => {};
  let queued = 0;
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = requestAnimationFrame(() => { queued = 0; paintCursorInks(el, getLook()); });
  });
  mo.observe(el.ownerDocument.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "class", "data-backdrop", "data-backdrop-dim"] });
  /* backdrop.js writes its colors into a style element in the head. */
  const head = el.ownerDocument.head;
  if (head) mo.observe(head, { childList: true, subtree: true, characterData: true });
  return () => { mo.disconnect(); if (queued) cancelAnimationFrame(queued); };
}

/* What the renderer needs to know: the parts that act on a key. */
export function rendererCursor(look) {
  return { letter: !!look.letter, wrong: !!look.wrong, trail: !!look.trail, tapeAt: look.tapeMargin / 100 };
}
