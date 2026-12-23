/* The on-screen keyboard's shape, labels and key count, and where each
   cap goes (Settings > Keyboard > On-screen keyboard; the owner's
   request of 2 November 2026). No DOM here, so the practice page, the
   Settings page and the gates all ask the same questions of one module:

     keyboardLook(prefs)        the three choices, cleaned;
     keyboardCaps(layout, look) every cap to draw, in key widths;
     viewBoxFor(layout, look)   the drawing's box, which the first paint
                                needs before the drawing exists;
     boxKey(layout, look)       what that box depends on (tt:first-test kl);
     drawnLook(look)            the look as this screen has room for it.

   A WHOLE KEYBOARD (look.board, one of board-forms.js BOARD_FORMS) is drawn
   in its own form, inside its case. On a screen too narrow to read one, the
   typing page draws its typing keys alone (drawnLook), as it always did.

   The caps come from layoutRows() in engine/layouts.js, the same table
   layout emulation types from, so a drawing cannot show a character
   that emulation would not type on that key.

   SHAPES. "staggered" is a row-staggered board, the one most people
   own: each row starts a little further right. "matrix" lines every
   key up in columns (an ortholinear board). The two split shapes are
   those two with a gap between the hands; which hand a key belongs to
   is a fact about the physical key (the 6, Y, H and N keys start the
   right hand), so the split falls in the same place for every layout.
   "alice" (added 2026-11-09) is the split board with each half turned
   inward, ALICE_TURN degrees, the way an Alice-style ergonomic board
   is built: the inner ends of the rows rise toward the middle. The
   turn is carried on each cap (rot, around px, py in drawing units)
   and the box is worked out from the turned corners. "steno" and
   "steno-matrix" draw the keys a stenography program uses on an
   ordinary keyboard (Plover's map): the top and home rows from Q and A
   to [ and ', the number bar, and C V and N M for the thumbs' vowels,
   in staggered rows or in straight columns split between the hands.
   They draw no Tab, Shift or Enter, whatever the key count.

   KEY COUNTS. "letters" draws the three letter rows and the space bar,
   trimmed at each end to the keys that carry letters (Dvorak keeps its
   ' , . because they sit between letters; QWERTY drops [ ] \ ; ' , . /
   at the row ends), which is the smallest board and the easiest to read
   on a phone. "numbers", the default, adds the number row and every
   key of the letter rows: the drawing the site always had. "full" adds
   Tab, Caps Lock, both Shifts, Enter and Backspace.

   LABELS. "lower" prints each key's unshifted character, "upper" a
   letter's capital (the layout's own Shift character, so Turkish ı
   shows I and i shows İ), "blank" prints nothing, for practice without
   looking, "shift" prints the unshifted layer and switches to the
   Shift layer while Shift is held (viz/live-keyboard.js), and "fading"
   prints each letter's lowercase until the person has learned the key,
   then nothing (release 312; viz/key-fade.js says which). */

import { layoutRows, getLayout, ROW_CODES } from "../engine/layouts.js";
import { REGISTRY } from "../engine/layout-registry.js";
import { boardCaps, casesOf, shapeOfForm, isForm, shellsOf } from "./board-forms.js";
import { isFreeId, lineOf } from "./free-board.js";

export const KB_SHAPES = ["staggered", "split", "matrix", "split-matrix", "alice", "steno", "steno-matrix"];
export const KB_LABELS = ["lower", "upper", "blank", "shift", "fading"];
export const KB_KEYS = ["letters", "numbers", "full"];
export const KB_LOOK_DEFAULTS = { shape: "staggered", labels: "fading", keys: "numbers" };

/* The three choices from a profile's preferences, each one of its
   allowed values, so a stored value from a future or broken profile
   draws the default instead of nothing. */
export function keyboardLook(prefs) {
  const p = prefs || {};
  return {
    shape: KB_SHAPES.includes(p.keyboardShape) ? p.keyboardShape : KB_LOOK_DEFAULTS.shape,
    labels: KB_LABELS.includes(p.keyboardLabels) ? p.keyboardLabels : KB_LOOK_DEFAULTS.labels,
    keys: KB_KEYS.includes(p.keyboardKeys) ? p.keyboardKeys : KB_LOOK_DEFAULTS.keys,
  };
}

/* The layout the drawing shows (Settings > Keyboard > On-screen
   keyboard > Layout the keyboard draws, added 2026-11-09): the
   keyboard layout itself unless another is chosen, for someone who
   types one layout but wants to see where keys sit on another. A
   numpad run always draws the numpad, and an id that is no longer a
   layout draws the typing layout. */
export function drawnLayout(prefs, typingLayout) {
  const own = typingLayout || "qwerty";
  const pick = prefs && prefs.keyboardLayout;
  if (own === "numpad" || !pick || pick === "numpad" || !getLayout(pick)) return own;
  return pick;
}

/* What the drawing's box depends on: the layout, and the shape and key
   count when they are not the defaults (labels never change the box).
   The numpad has one shape. Stored as tt:first-test kl beside the box
   (kv), so a box kept for one board is never used for another. */
export function boxKey(layout, look) {
  const id = layout || "qwerty";
  const l = drawnLook(look || KB_LOOK_DEFAULTS);
  if (id !== "numpad" && l.board) return `${id}~board-${l.board}${isFreeId(l.board) ? `-${lineOf(l.board).length}-${sum(lineOf(l.board))}` : ""}`;
  if (id === "numpad" || (l.shape === "staggered" && l.keys === "numbers")) return id;
  return `${id}~${l.shape}~${l.keys}`;
}

/* The look as this screen has room for it. A whole keyboard under the typing
   text needs NARROW px to be read; on less, its typing keys are drawn, in its
   own shape, with the keys the person chose. `stage` (the workbench, a public
   page) always shows the whole of it: there it is a picture. */
/* A short number for a line, so a free board that was changed has another box. */
const sum = (t) => { let v = 7; for (let i = 0; i < t.length; i++) v = (v * 31 + t.charCodeAt(i)) % 1000003; return v; };
export const NARROW = 640;
export const narrowScreen = () => typeof window !== "undefined" && window.innerWidth > 0 && window.innerWidth < NARROW;
export function drawnLook(look, narrow = narrowScreen()) {
  if (!look || !isForm(look.board)) return look && look.board ? { ...look, board: "" } : look;
  if (look.stage || !narrow) return look;
  return { ...look, board: "", shape: shapeOfForm(look.board), round: look.board === "typewriter" };
}

/* Drawing units: a cap 64 wide and 56 tall, 6 apart. */
export const CELL_W = 64, CELL_H = 56, GAP = 6;
export const PITCH_X = CELL_W + GAP, PITCH_Y = CELL_H + GAP;
const SPLIT_GAP = 1;   // key widths between the hands

/* The first key of the right hand in each row of ROW_CODES. */
const RIGHT_FROM = ["Digit6", "KeyY", "KeyH", "KeyN"];
function rightHand(code) {
  for (let r = 0; r < ROW_CODES.length; r++) {
    const i = ROW_CODES[r].indexOf(code);
    if (i !== -1) return i >= ROW_CODES[r].indexOf(RIGHT_FROM[r]);
  }
  return code === "IntlRo";
}

const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);
/* The first key of each letter row's block (row 1 to 3 of the drawing). */
const BLOCK_START = [null, "KeyQ", "KeyA", "KeyZ"];

/* The keys of one drawn row for a key count: every key, or for
   "letters" the span from the block's first key (or a letter on the
   ISO key before it) to the last key carrying a letter. */
function rowSpan(row, ri, keys) {
  if (keys !== "letters") return row;
  let start = row.findIndex((c) => c.code === BLOCK_START[ri]);
  if (start > 0 && isLetter(row[start - 1].ch)) start -= 1;
  let end = -1;
  row.forEach((c, i) => { if (isLetter(c.ch)) end = i; });
  if (start < 0 || end < start) return row.filter((c) => isLetter(c.ch));
  return row.slice(start, end + 1);
}

/* Every cap of a board, in key widths, top-left at 0,0:
     { id, code, base, shift, x, y, w, h, finger, kind, label }
   kind is "char" (a key that types a character), "space", or "mod"
   (Tab, Caps Lock, Shift, Enter, Backspace, drawn for "full"). id is
   what the drawing puts in data-key: the unshifted character, or a
   token (_space, _enter, _shift-l...) for a key without one. y counts
   rows. Returns { caps, width, height } in key widths and rows, with
   the space bar's row last. `right` says which hand's half the key is
   in. The tall ISO Enter has h 2 and `notch`, how much narrower its
   lower half is, in key widths. */
export function keyboardCaps(layoutId, look) {
  const l = look || KB_LOOK_DEFAULTS;
  const lay = getLayout(layoutId) || getLayout("qwerty");
  if (l.shape === "steno" || l.shape === "steno-matrix") return stenoCaps(lay, l);
  const iso = lay.form === "iso";
  const matrix = l.shape === "matrix" || l.shape === "split-matrix";
  const alice = l.shape === "alice";
  const split = l.shape === "split" || l.shape === "split-matrix" || alice;
  const full = l.keys === "full";
  let rows = layoutRows(lay.id);
  /* ABNT2's thirteenth bottom-row key sits on every ABNT2 board, so it
     is drawn after the slash. An `extra` IntlBackslash (Russian,
     Ukrainian) belongs to a different board, the 102-key one, and is
     left out: layout emulation still honors it there. */
  if (lay.extra && lay.extra.IntlRo) {
    const k = lay.extra.IntlRo;
    const last = rows[3][rows[3].length - 1];
    rows = rows.map((r) => r.slice());
    rows[3].push({ code: "IntlRo", ch: k.base, shift: k.shift, x: last.x + 1, finger: "R_pinky" });
  }
  const firstRow = l.keys === "letters" ? 1 : 0;
  const caps = [];
  const out = [];
  for (let ri = firstRow; ri < rows.length; ri++) {
    const span = rowSpan(rows[ri], ri, l.keys);
    const y = ri - firstRow;
    span.forEach((c, ci) => {
      let x = c.x;
      /* A matrix board puts the Q, A and Z keys under the 1, one
         column in from the number row's first key; an ISO board's extra
         key takes the column before Z. */
      if (matrix) x = (ri === 0 ? 0 : 1) + ci - (ri === 3 && span[0].code === "IntlBackslash" ? 1 : 0);
      out.push({ id: c.ch, code: c.code, base: c.ch, shift: c.shift, x, y, w: 1, h: 1, finger: c.finger, kind: "char", right: rightHand(c.code) });
    });
  }
  /* "full": the modifier keys around the rows, as on a real board. On a
     staggered board they fill each row out to the same right edge; on a
     matrix board they are one key wide. */
  if (full) {
    const rowsOf = (y) => out.filter((c) => c.y === y);
    const edge = (y) => { const r = rowsOf(y); return r.length ? Math.max(...r.map((c) => c.x + c.w)) : 0; };
    const startOf = (y) => { const r = rowsOf(y); return r.length ? Math.min(...r.map((c) => c.x)) : 0; };
    const mod = (id, label, x, y, w, finger, right, h = 1) => out.push({ id, code: "", base: "", shift: "", x, y, w, h, finger, kind: "mod", label, right });
    const y0 = 0, y1 = 1, y2 = 2, y3 = 3;
    if (matrix) {
      mod("_backspace", "back", edge(y0), y0, 1, "R_pinky", true);
      mod("_tab", "tab", startOf(y1) - 1, y1, 1, "L_pinky", false);
      mod("_caps", "caps", startOf(y2) - 1, y2, 1, "L_pinky", false);
      mod("_enter", "enter", edge(y2), y2, 1, "R_pinky", true);
      mod("_shift-l", "shift", startOf(y3) - 1, y3, 1, "L_pinky", false);
      mod("_shift-r", "shift", edge(y3), y3, 1, "R_pinky", true);
    } else {
      const right = 15;
      mod("_backspace", "backspace", edge(y0), y0, right - edge(y0), "R_pinky", true);
      mod("_tab", "tab", 0, y1, startOf(y1), "L_pinky", false);
      mod("_caps", "caps", 0, y2, startOf(y2), "L_pinky", false);
      if (iso) {
        /* The tall ISO Enter: drawn from the end of the top letter row
           down through the home row (live-keyboard.js draws its notch). */
        const notch = Math.max(0, edge(y2) - edge(y1));
        mod("_enter", "enter", edge(y1), y1, right - edge(y1), "R_pinky", true, 2);
        out[out.length - 1].notch = notch;
      } else {
        /* ANSI: the backslash key is a key and a half wide. */
        const bs = rowsOf(y1).find((c) => c.code === "Backslash");
        if (bs) bs.w = right - bs.x;
        mod("_enter", "enter", edge(y2), y2, right - edge(y2), "R_pinky", true);
      }
      mod("_shift-l", "shift", 0, y3, startOf(y3), "L_pinky", false);
      mod("_shift-r", "shift", edge(y3), y3, right - edge(y3), "R_pinky", true);
    }
  }
  /* The split: every right-hand key moves right by the gap. */
  if (split) for (const c of out) if (c.right) c.x += SPLIT_GAP;
  /* Line the board up at the left edge (a matrix board's modifiers sit
     left of column 0; "letters" drops the number row's stagger). */
  const minX = Math.min(...out.map((c) => c.x));
  if (minX !== 0) for (const c of out) c.x -= minX;
  const letterRows = out.filter((c) => c.kind === "char");
  const bottom = Math.max(...out.map((c) => c.y + c.h - 1));
  const sy = bottom + 1;
  /* The space bar, under the bottom letter row: from the C key to the M
     key on one board; on a split board one bar for each thumb, under
     X to B and as wide again from N. */
  const at = (code) => { const c = letterRows.find((k) => k.code === code); return c ? c.x : null; };
  const pick = (...codes) => { for (const code of codes) { const v = at(code); if (v != null) return v; } return null; };
  if (split) {
    const lx = pick("KeyX", "KeyZ") ?? 1, lEnd = (pick("KeyB", "KeyV") ?? lx + 2) + 1;
    const rx = pick("KeyN", "KeyM") ?? lEnd + SPLIT_GAP, rEnd = rx + (lEnd - lx);
    out.push({ id: "_space", code: "Space", base: " ", shift: " ", x: lx, y: sy, w: lEnd - lx, h: 1, finger: "L_thumb", kind: "space", label: "space", right: false });
    out.push({ id: "_space", code: "Space", base: " ", shift: " ", x: rx, y: sy, w: rEnd - rx, h: 1, finger: "R_thumb", kind: "space", label: "space", right: true });
  } else {
    const sx = pick("KeyC", "KeyX", "KeyZ") ?? 2;
    const sEnd = (pick("KeyM", "KeyN", "KeyB") ?? sx + 4) + 1;
    out.push({ id: "_space", code: "Space", base: " ", shift: " ", x: sx, y: sy, w: sEnd - sx, h: 1, finger: "R_thumb", kind: "space", label: "space", right: true });
  }
  for (const c of out) caps.push(c);
  const width = Math.max(...out.map((c) => c.x + c.w));
  if (alice) return turnHalves(caps, width, sy + 1);
  return { caps, width, height: sy + 1 };
}

/* Alice: each half turned inward around the top of its inner edge, so
   the rows rise toward the middle. */
export const ALICE_TURN = 10;
function capBox(c) {
  const space = c.kind === "space";
  const x = c.x * PITCH_X, y = c.y * PITCH_Y + (space ? 6 : 0);
  return { x, y, w: c.w * PITCH_X - GAP, h: space ? CELL_H - 6 : c.h * PITCH_Y - GAP };
}
function turnHalves(caps, width, height) {
  const left = caps.filter((c) => !c.right), right = caps.filter((c) => c.right);
  const lx = Math.max(...left.map((c) => c.x + c.w)) * PITCH_X - GAP / 2;
  const rx = Math.min(...right.map((c) => c.x)) * PITCH_X - GAP / 2;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of caps) {
    c.rot = c.right ? ALICE_TURN : -ALICE_TURN;
    c.px = c.right ? rx : lx;
    c.py = 0;
    const a = (c.rot * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
    const b = capBox(c);
    for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]]) {
      const tx = c.px + (x - c.px) * cos - (y - c.py) * sin;
      const ty = c.py + (x - c.px) * sin + (y - c.py) * cos;
      x0 = Math.min(x0, tx); y0 = Math.min(y0, ty); x1 = Math.max(x1, tx); y1 = Math.max(y1, ty);
    }
  }
  const r = (v) => Math.round(v * 100) / 100;
  /* The box, in drawing units, with the same room under the board as
     the other shapes. */
  const box = [r(x0), r(y0), r(x1 - x0), r(y1 - y0 + 24)];
  return { caps, width, height, box };
}

/* A stenography board on an ordinary keyboard (Plover's map). Columns
   0 to 10 run from Q to [; the right hand starts at column 5 (Y, H, 6).
   "steno" keeps the keyboard's row stagger; "steno-matrix" lines the
   columns up and opens a gap between the hands. */
const STENO_ROWS = [
  ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"],
];
const STENO_THUMBS = [["KeyC", 2], ["KeyV", 3], ["KeyN", 6], ["KeyM", 7]];
export const STENO_CODES = STENO_ROWS.flat().concat(STENO_THUMBS.map(([c]) => c));
function stenoCaps(lay, l) {
  const matrix = l.shape === "steno-matrix";
  const cells = new Map(layoutRows(lay.id).flat().map((c) => [c.code, c]));
  const out = [];
  const firstRow = l.keys === "letters" ? 1 : 0;
  const stagger = matrix ? [0, 0, 0] : [0, 0.5, 0.75];
  const gap = (col) => (matrix && col >= 5 ? SPLIT_GAP : 0);
  const put = (code, x, y) => {
    const c = cells.get(code);
    if (!c) return;
    out.push({ id: c.ch, code, base: c.ch, shift: c.shift, x, y, w: 1, h: 1, finger: c.finger, kind: "char", right: rightHand(code) });
  };
  for (let ri = firstRow; ri < STENO_ROWS.length; ri++) {
    STENO_ROWS[ri].forEach((code, col) => put(code, stagger[ri] + col + gap(col), ri - firstRow));
  }
  /* The thumbs' row: C V under D F, N M under J K, a half row lower
     than a key row would be, as a steno machine's vowel keys sit. */
  const ty = STENO_ROWS.length - firstRow;
  for (const [code, col] of STENO_THUMBS) put(code, stagger[2] + col + 0.5 + gap(col), ty);
  const sy = ty + 1;
  const sx = Math.min(...out.filter((c) => c.y === ty).map((c) => c.x));
  const sEnd = Math.max(...out.filter((c) => c.y === ty).map((c) => c.x + c.w));
  out.push({ id: "_space", code: "Space", base: " ", shift: " ", x: sx, y: sy, w: sEnd - sx, h: 1, finger: "R_thumb", kind: "space", label: "space", right: true });
  const width = Math.max(...out.map((c) => c.x + c.w));
  return { caps: out, width, height: sy + 1 };
}

/* The drawing's viewBox, "0 0 W H", in drawing units. The default board
   keeps the box it always had (the widest row in key pitches, four rows
   of keys, the space bar's row and a little room under it), so a box a
   browser stored before these choices existed is still the right one. */
export function viewBoxFor(layoutId, look) {
  if (layoutId === "numpad") {
    const pad = 12, cols = 4, rowCount = 5, w = 60, h = 52, g = 6;
    return `0 0 ${cols * (w + g) - g + pad * 2} ${rowCount * (h + g) - g + pad * 2}`;
  }
  const l = drawnLook(look);
  if (l && (l.board || l.stage)) return stageOf(layoutId, l).box.join(" ");
  const { width, height, box } = keyboardCaps(layoutId, l);
  if (box) return box.join(" ");
  const W = Math.round(width * PITCH_X * 100) / 100;
  const H = (height - 1) * PITCH_Y + CELL_H + 24;
  return `0 0 ${W} ${H}`;
}

/* The caps of a look: a whole keyboard's, or the typing keys'. */
export const capsOf = (layoutId, look) => (look && look.board ? boardCaps(look.board, layoutId) : keyboardCaps(layoutId, look));

/* THE STAGE: a keyboard drawn with its case, and with what lies round it, in
   drawing units: { box, cases, mat, rest, cable }. A whole keyboard has its
   case wherever it is drawn. `look.stage`, on the workbench and on a public
   page, adds the extras a build wears: { mat, rest, cable }, each true or
   not. The box holds all of it, so a saved picture has it too. */
export const CASE_PAD = 16;
/* How far each piece of a free board's case reaches past its key: enough that the pieces join. */
export const SHELL_PAD = 27;
export function stageOf(layoutId, look) {
  const got = capsOf(layoutId, look), st = look.stage || {}, r = (v) => Math.round(v * 100) / 100;
  const inner = look.board ? [0, 0, got.width * PITCH_X - GAP, got.height * PITCH_Y - GAP]
    : got.box ? [got.box[0], got.box[1], got.box[2], got.box[3] - 24] : [0, 0, got.width * PITCH_X - GAP, (got.height - 1) * PITCH_Y + CELL_H];
  const P = isFreeId(look.board) ? SHELL_PAD + 2 : CASE_PAD;
  const cases = look.board ? casesOf(look.board, got).map((c) => ({ x: r(c.x * PITCH_X - P), y: -P, w: r(c.w * PITCH_X - GAP + 2 * P), h: r(c.h * PITCH_Y - GAP + 2 * P) }))
    : [{ x: r(inner[0] - CASE_PAD), y: r(inner[1] - CASE_PAD), w: r(inner[2] + 2 * CASE_PAD), h: r(inner[3] + 2 * CASE_PAD) }];
  /* A free board has a case of many pieces, drawn under its keys. */
  const shells = look.board && shellsOf(look.board, got);
  let x0 = Math.min(...cases.map((c) => c.x)), y0 = cases[0].y, x1 = Math.max(...cases.map((c) => c.x + c.w)), y1 = y0 + cases[0].h;
  const w = x1 - x0, out = shells ? { cases, shells } : { cases };
  if (st.cable) { out.cable = { x: r(x0 + w * 0.62), y: y0, to: 0 }; y0 -= 46; }
  if (st.rest) { out.rest = { x: r(x0 + w * 0.19), y: r(y1 + 16), w: r(w * 0.62), h: 30 }; y1 += 16 + 30; }
  if (st.mat) { x0 -= 44; x1 += 44; y0 -= st.cable ? 8 : 40; y1 += st.rest ? 22 : 40; out.mat = { x: r(x0), y: r(y0), w: r(x1 - x0), h: r(y1 - y0) }; }
  if (out.cable) out.cable.to = r(x1);
  /* a pixel of room for the edge lines */
  out.box = [r(x0 - 3), r(y0 - 3), r(x1 - x0 + 6), r(y1 - y0 + 6)];
  return out;
}

/* HOME ROW BUMPS (release 304). A hardware keyboard has a small ridge
   on the keys where the index fingers rest, so a typist finds the home
   row by touch. The drawing marks the same keys, by physical key, so
   each layout's own letters carry it: F and J on QWERTY, U and H on
   Dvorak, T and N on Colemak. A one-handed layout rests one hand in
   the middle of the board (engine/layouts.js, oneHandFinger): the left
   hand's index finger on J, the right hand's on G. The numpad's ridge is
   on 5. These are the resting keys the hand guide uses, read from the
   same registry (viz/hand-guide.js, homeKeys; check-onscreen-keyboard.mjs
   holds the two together). Codes, except for the numpad, whose keys have
   none and go by character. */
const ONE_HAND = {};
for (const e of REGISTRY) if (e.hand) ONE_HAND[e.id] = e.hand;
export function homeBumps(layoutId) {
  if (layoutId === "numpad") return ["5"];
  if (ONE_HAND[layoutId] === "left") return ["KeyJ"];
  if (ONE_HAND[layoutId] === "right") return ["KeyG"];
  return ["KeyF", "KeyJ"];
}
