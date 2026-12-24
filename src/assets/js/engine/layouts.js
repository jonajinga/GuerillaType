/* Keyboard layouts.

   The per-layout key tables live in layout-registry.js; this module is
   everything that READS them: the geometry the three keyboard drawings
   share, the finger for a character, and the code -> character lookup
   layout emulation uses.

   By default input handling still uses KeyboardEvent.key (resolved by
   the OS) and the layout setting only tells the drawings which cap
   carries which character. With the "emulate this layout" preference
   on, engine/layout-emulation.js translates KeyboardEvent.code through
   translateCode() below instead. */

import { REGISTRY, LAYOUT_FAMILIES } from "./layout-registry.js";
import { isStep, readStep, stepsBetween } from "./bridge.js";
import { isOwn, readOwn, mapOf, ownId } from "./own-layout.js";

export { LAYOUT_FAMILIES };

/* Physical geometry of a PC numeric keypad: 4 columns x 5 rows.
   `w` / `h` are column / row spans (default 1); `label` overrides the
   glyph drawn on the cap for characters that have no printable form.
   This is the single source of truth for the pad — LAYOUTS.numpad is
   derived from it below, and both keyboard renderers draw from it, so
   the char inventory and the drawn pad can never drift apart. */
export const NUMPAD_KEYS = [
  { ch: "/", col: 1, row: 0 },
  { ch: "*", col: 2, row: 0 },
  { ch: "-", col: 3, row: 0 },
  { ch: "7", col: 0, row: 1 },
  { ch: "8", col: 1, row: 1 },
  { ch: "9", col: 2, row: 1 },
  { ch: "+", col: 3, row: 1, h: 2 },
  { ch: "4", col: 0, row: 2 },
  { ch: "5", col: 1, row: 2 },
  { ch: "6", col: 2, row: 2 },
  { ch: "1", col: 0, row: 3 },
  { ch: "2", col: 1, row: 3 },
  { ch: "3", col: 2, row: 3 },
  { ch: "\n", col: 3, row: 3, h: 2, label: "Ent" },
  { ch: "0", col: 0, row: 4, w: 2 },
  { ch: ".", col: 2, row: 4 },
];

function numpadRows() {
  const rows = [];
  for (const k of NUMPAD_KEYS) {
    if (!rows[k.row]) rows[k.row] = [];
    rows[k.row].push(k.ch);
  }
  return rows.map((r) => r.join(""));
}

/* The alphanumeric block in the order the registry's row strings are
   written. Exported so the layout gate checks the same list. */
export const ROW_CODES = [
  ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight", "Backslash"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"],
];

// Finger map (left=1..4, right=5..8): 1 pinky..4 index, 5 index..8 pinky.
// 9 / 10 are the thumbs (used by the numpad's wide 0 key).
/* Standard touch-typing columns, per row, in ROW_CODES order. A finger
   belongs to the physical key, so one table serves every two-handed
   layout: Dvorak moves the letters, not the hands. */
const FINGER_ROWS = [
  [1, 1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8, 8],
  [1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8, 8, 8],
  [1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8],
  [1, 2, 3, 4, 4, 5, 5, 6, 7, 8],
];

// Declared up here because layoutRows() runs while this module loads.
const BUCKET_FOR_FINGER = {
  1: "L_pinky", 2: "L_ring", 3: "L_middle", 4: "L_index",
  5: "R_index", 6: "R_middle", 7: "R_ring", 8: "R_pinky",
  9: "L_thumb", 10: "R_thumb",
};

/* One-handed Dvorak: the whole board is worked by one hand, whose four
   fingers rest on D-T-H-E. In the left-hand arrangement those caps sit
   on KeyF..KeyJ (pinky..index); in the right-hand one on KeyG..KeyK
   (index..pinky). Everything outside the home four is reached by the
   nearest edge finger. `col` counts from the row's first letter key,
   so the number row's Backquote is column -1. */
function oneHandFinger(hand, col) {
  if (hand === "left") return col <= 3 ? 1 : col === 4 ? 2 : col === 5 ? 3 : 4;
  return col <= 4 ? 5 : col === 5 ? 6 : col === 6 ? 7 : 8;
}

function build(entry) {
  const codes = {};
  ROW_CODES.forEach((row, ri) => {
    row.forEach((code, ci) => {
      const col = ri === 0 ? ci - 1 : ci;
      codes[code] = {
        base: Array.from(entry.base[ri])[ci],
        shift: Array.from(entry.shift[ri])[ci],
        finger: entry.hand ? oneHandFinger(entry.hand, col) : FINGER_ROWS[ri][ci],
        row: ri,
      };
    });
  });
  if (entry.intl) {
    codes.IntlBackslash = {
      base: entry.intl[0], shift: entry.intl[1], row: 3,
      finger: entry.hand ? oneHandFinger(entry.hand, -1) : 1,
    };
  }
  // Keys that exist on some boards only (ABNT2's IntlRo). Emulation
  // honours them; the drawings do not show them.
  const extra = {};
  for (const code of Object.keys(entry.extra || {})) {
    extra[code] = { base: entry.extra[code][0], shift: entry.extra[code][1], finger: 8, row: 3 };
  }
  /* A key the layout leaves blank (a modifier, on Neo) types nothing:
     its cap is drawn empty and emulation passes it by. */
  for (const code of entry.blank || []) if (codes[code]) { codes[code].base = ""; codes[code].shift = ""; }
  return {
    id: entry.id, name: entry.name, family: entry.family, note: entry.note || "",
    form: entry.intl ? "iso" : "ansi", dead: entry.dead || "", deadMap: entry.deadMap || {}, codes, extra,
  };
}

/* Each layout is worked out when it is first asked for, and kept: every
   typing page loads this file, and a person types on one or two of them. */
const lazy = (all, id, make) => Object.defineProperty(all, id, {
  enumerable: true, configurable: true,
  get() { const value = make(); Object.defineProperty(all, id, { value, enumerable: true, configurable: true, writable: true }); return value; },
});
const BUILT = {};
for (const e of REGISTRY) lazy(BUILT, e.id, () => build(e));

/* Every selectable layout, in menu order. Numpad is a partial layout
   with its own geometry, so it has no code table. */
export const LAYOUT_LIST = [
  /* credit: a layout whose author asks to be named (Workman). Absent
     on every other entry. */
  ...REGISTRY.map((e) => ({ id: e.id, name: e.name, family: e.family, note: e.note || "", ...(e.credit ? { credit: e.credit } : {}) })),
  { id: "numpad", name: "Numpad", family: "Pad", note: "10-key calculator pad" },
];

export function getLayout(id) {
  return BUILT[id] || (isStep(id) ? stepLayout(id) : null);
}

/* A STEP OF THE BRIDGE (engine/bridge.js) is a layout too, made from its
   address the first time anything asks for it: "qwerty~dvorak~3" is QWERTY
   with three steps' letters where Dvorak has them. It is not in the lists a
   person chooses from, and it needs layout emulation, since no computer has
   it. Null for an address that names no step. */
function stepLayout(id) {
  if (isOwn(id)) return ownLayout(id);
  const s = readStep(id), a = s && BUILT[s.from], b = s && getLayout(s.to);
  if (!a || !b) return null;
  const step = stepsBetween(a, b)[s.n - 1];
  if (!step) return null;
  const codes = {};
  for (const [code, [base, shift]] of Object.entries(step.keys)) {
    const k = a.codes[code] || b.codes[code];
    codes[code] = { ...k, base, shift };
  }
  const last = step.marks ? b : a;
  BUILT[id] = { ...last, id, name: `${shortName(a)} to ${shortName(b)}, step ${s.n}`, note: "", form: codes.IntlBackslash && codes.IntlBackslash.base ? "iso" : last.form, codes };
  RAW[id] = rowsOf(id);
  return BUILT[id];
}
/* A PERSON'S OWN LAYOUT (engine/own-layout.js): a layout with keys that traded
   places. Only its one shortest address names it. */
function ownLayout(id) {
  const o = readOwn(id), a = o && BUILT[o.base];
  if (!a) return null;
  const at = mapOf(o.swaps);
  if (ownId(o.base, at) !== id) return null;
  const codes = {};
  for (const [code, k] of Object.entries(a.codes)) { const from = a.codes[at[code]]; if (!from) return null; codes[code] = { ...k, base: from.base, shift: from.shift }; }
  BUILT[id] = { ...a, id, name: `Your own, from ${shortName(a)}`, note: "", codes };
  RAW[id] = rowsOf(id);
  return BUILT[id];
}
const shortName = (l) => l.name.replace(/\s*\(.*\)\s*$/, "");
/* A layout's name, a step's included; the id itself for one not known. */
export const layoutTitle = (id) => (getLayout(id) || {}).name || (id === "numpad" ? "Numpad" : String(id || ""));

/* The rows a keyboard drawing should paint, in visual order. On an ISO
   board the Backslash cap is drawn at the end of the home row (it sits
   beside the tall Enter) and IntlBackslash opens the bottom row. Each
   cell: { code, ch, shift, finger } with `finger` a bucket name. */
export function layoutRows(id) {
  const lay = getLayout(id) || BUILT.qwerty;
  const iso = lay.form === "iso";
  const order = ROW_CODES.map((r) => r.slice());
  if (iso) {
    order[1].pop();
    order[2].push("Backslash");
    order[3].unshift("IntlBackslash");
  }
  /* Left edge of each row in key widths: the number row starts at the
     edge, then Tab (1.5), Caps Lock (1.75) and left Shift (2.25, or
     1.25 on ISO where the extra key takes a full cap out of it). */
  const offset = [0, 1.5, 1.75, iso ? 1.25 : 2.25];
  return order.map((row, ri) => row.map((code, ci) => {
    const k = lay.codes[code];
    return { code, ch: k.base, shift: k.shift, x: offset[ri] + ci, finger: BUCKET_FOR_FINGER[k.finger] || null };
  }));
}

/* Legacy shape: id -> four strings of base-layer characters, as drawn,
   without the Backquote cap. Kept because it is the list of layout ids
   other code enumerates (the share-label gate reads its keys), and
   because the numpad still lives here. */
const rowsOf = (id) => layoutRows(id).map((row, ri) => row.slice(ri === 0 ? 1 : 0).map((k) => k.ch).join(""));
const RAW = {};
for (const e of REGISTRY) lazy(RAW, e.id, () => rowsOf(e.id));
/* A step of the bridge is found here by its address, and is not in the list. */
export const LAYOUTS = new Proxy(RAW, { get: (t, id) => (id in t ? t[id] : isStep(id) && getLayout(id) ? t[id] : undefined), ownKeys: (t) => Object.keys(t).filter((k) => !isStep(k)) });
// 10-key calculator pad. Derived from NUMPAD_KEYS above.
LAYOUTS.numpad = numpadRows();

/* Layouts that only cover part of the board. A numpad user still types
   prose in other modes, so fingerForKey() falls back to the main-board
   map for characters the partial layout doesn't carry — otherwise
   selecting "numpad" would silently zero out per-finger stats for every
   letter the user types. */
const PARTIAL_LAYOUTS = new Set(["numpad"]);

/* Standard 10-key touch technique: the whole pad is worked by the right
   hand, anchored on 4-5-6. Index owns the 7/4/1 column, middle owns
   8/5/2, ring owns 9/6/3 plus the decimal point beneath it, pinky
   stretches to the operator column (/ * - +) and Enter, and the thumb
   takes the wide 0. Without this table the pad inherits the main-board
   map, which puts 1-2-3-4-5 on the LEFT hand — the exact opposite of
   how a numpad is actually played. */
const FINGER_NUMPAD = {
  "7":5, "4":5, "1":5,
  "8":6, "5":6, "2":6,
  "9":7, "6":7, "3":7, ".":7,
  "/":8, "*":8, "-":8, "+":8, "\n":8,
  "0":10,
};

/* char -> { row, col, finger, code } for one layout, both layers. Built
   once per layout: fingerForKey() runs on every keystroke through the
   adaptive model, and the old code rebuilt this object each time. */
const CHAR_MAPS = {};
function charMap(layoutName) {
  if (CHAR_MAPS[layoutName]) return CHAR_MAPS[layoutName];
  const map = {};
  if (layoutName === "numpad") {
    LAYOUTS.numpad.forEach((row, ri) => {
      Array.from(row).forEach((ch, ci) => { map[ch] = { row: ri, col: ci, finger: FINGER_NUMPAD[ch] || 0 }; });
    });
  } else {
    const lay = getLayout(layoutName) || BUILT.qwerty;
    const put = (ch, cell) => { if (ch && !map[ch]) map[ch] = cell; };
    // Base layer first, so a character on both layers of different
    // keys ("1" on AZERTY is a shifted cap) resolves to its base key.
    for (const layer of ["base", "shift"]) {
      for (const table of [lay.codes, lay.extra]) {
        for (const code of Object.keys(table)) {
          const k = table[code];
          const row = ROW_CODES[k.row] || [];
          put(k[layer], { row: k.row, col: Math.max(0, row.indexOf(code)), finger: k.finger, code });
        }
      }
    }
  }
  CHAR_MAPS[layoutName] = map;
  return map;
}

export function keyMap(layoutName = "qwerty") {
  const map = { ...charMap(LAYOUTS[layoutName] ? layoutName : "qwerty") };
  // Always include space.
  map[" "] = { row: 4, col: 0, finger: 4, isSpace: true };
  return map;
}

export function fingerName(n) {
  return ["", "L pinky", "L ring", "L middle", "L index", "R index", "R middle", "R ring", "R pinky", "L thumb", "R thumb"][n] || "";
}

/* Stable bucket key for per-finger stats. The 1..8 finger numbering
   omits thumbs, so we expose a 10-bucket scheme that adds an explicit
   thumb bucket for spacebar. Use this instead of raw finger numbers
   when persisting per-finger samples. */
export const FINGER_BUCKETS = [
  "L_pinky", "L_ring", "L_middle", "L_index",
  "R_index", "R_middle", "R_ring", "R_pinky",
  "L_thumb", "R_thumb",
];

/* Letters with no NFD decomposition that are still, to a typist, "the
   key of their base letter plus a modifier". */
const BASE_LETTER = { "ł": "l", "ø": "o", "đ": "d", "ß": "s", "æ": "a", "œ": "o", "ı": "i", "ð": "d", "þ": "t" };

/* The character a typist reaches for when the exact one is not a cap
   on this layout: "é" on a US board is the E key plus something, "ą"
   on Polish (programmers) is AltGr+A. Attributing it to the base
   letter's finger keeps per-finger stats and the adaptive model working
   in every language instead of silently dropping accented letters. */
function baseLetter(c) {
  if (BASE_LETTER[c]) return BASE_LETTER[c];
  const stripped = c.normalize("NFD").replace(/\p{M}+/gu, "");
  return stripped && stripped !== c ? stripped : null;
}

/* Where a character sits on a layout: the exact cap, else its lower
   case, else its base letter. Null when the layout cannot produce it
   at all (a Cyrillic letter on QWERTY): callers skip it, they do not
   guess. Used by the drawings to light the right cap. */
export function keyCellFor(ch, layoutName = "qwerty") {
  if (ch == null) return null;
  const map = charMap(LAYOUTS[layoutName] ? layoutName : "qwerty");
  const s = String(ch);
  if (map[s]) return map[s];
  const lower = s.toLowerCase();
  if (map[lower]) return map[lower];
  const b = baseLetter(lower);
  return (b && map[b]) || null;
}

/* Returns the FINGER_BUCKETS key for a given character on the given
   layout. Returns null for unknown / unmapped chars. Spacebar maps to
   R_thumb by convention (most typists rest the right thumb on space). */
export function fingerForKey(ch, layoutName = "qwerty") {
  if (ch == null) return null;
  if (ch === " ") return "R_thumb";
  const cell = keyCellFor(ch, layoutName);
  let finger = (cell && cell.finger) || 0;
  // Partial layouts (numpad) borrow the main board for anything they
  // don't carry, so ordinary prose still records finger samples.
  if (!finger && PARTIAL_LAYOUTS.has(layoutName)) {
    const main = keyCellFor(ch, "qwerty");
    finger = (main && main.finger) || 0;
  }
  if (!finger) return null;
  return BUCKET_FOR_FINGER[finger] || null;
}

/* Layout emulation's lookup: the character `code` produces on this
   layout, or null when the layout says nothing about that key (Space,
   Enter, the numpad, a partial layout). */
export function translateCode(layoutName, code, shift) {
  const lay = getLayout(layoutName);
  if (!lay) return null;
  const k = lay.codes[code] || lay.extra[code];
  if (!k) return null;
  return (shift ? k.shift : k.base) || null;
}

export function bucketLabel(bucket) {
  return ({
    "L_pinky": "L pinky", "L_ring": "L ring", "L_middle": "L middle", "L_index": "L index",
    "R_index": "R index", "R_middle": "R middle", "R_ring": "R ring", "R_pinky": "R pinky",
    "L_thumb": "L thumb", "R_thumb": "R thumb",
  })[bucket] || bucket;
}
