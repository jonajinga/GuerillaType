/* The keys where you slowed or slipped, on a small keyboard (release 312;
   plans/keyboards.md, "Where the keyboard shows": Results shows Heat only,
   with no lights and no sound). A row of the results card draws it from
   the run's own numbers (pages/practice-boot.js, slowKeysOfRun): each
   key the card lists is warmer the more it cost, in three steps, and has
   a dashed edge when it was missed, so neither the warmth nor a color
   alone tells it. Every other key is a plain cap with its letter. The
   drawing is a picture of what the list beside it says, and says it too,
   in words, for a screen reader (the label of the picture).

   The caps come from the same geometry as the keyboard under the text
   (viz/keyboard-geometry.js), in the run's layout, staggered, with the
   number row. The numpad has no such drawing and gets none. No DOM here:
   the card is built as a string. */
import { keyboardCaps, viewBoxFor, CELL_H, GAP, PITCH_X, PITCH_Y } from "./keyboard-geometry.js";

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LOOK = { shape: "staggered", labels: "lower", keys: "numbers" };
const nameOf = (ch) => (ch === " " ? "space" : ch);

/* One cap of the drawing: a rounded rectangle with its letter. `cls` is
   the class the cap and its letter are named from; `attrs` goes on the
   group. */
function capGroup(cap, attrs, cls) {
  const x = cap.x * PITCH_X, space = cap.kind === "space";
  const y = cap.y * PITCH_Y + (space ? 6 : 0);
  const w = cap.w * PITCH_X - GAP, h = space ? CELL_H - 6 : cap.h * PITCH_Y - GAP;
  const label = cap.kind === "char" ? cap.base : "";
  return `<g${attrs}><rect class="${cls}-cap" x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ry="3"/>${label ? `<text class="${cls}-lbl" x="${x + w / 2}" y="${y + CELL_H / 2 + 2}">${esc(label)}</text>` : ""}</g>`;
}

/* The run's keyboard for the replay (share/replay.js): every cap, none
   marked, for the player to warm as keys are pressed. `caps` is in the
   order of the groups, so the player finds a cap's group by its index.
   The numpad has no such drawing. */
export function pressKeyboard(layoutId) {
  if (layoutId === "numpad") return null;
  const { caps } = keyboardCaps(layoutId, LOOK);
  const svg = `<svg class="replay__kb-svg" viewBox="${viewBoxFor(layoutId, LOOK)}" aria-hidden="true" focusable="false">${caps.map((cap) => capGroup(cap, "", "replay__kb")).join("")}</svg>`;
  return { caps, svg };
}

/* A key's own numbers, in a few words: "90 ms, missed 3 of 12". */
export const keyNumbers = (k) => [k.ms ? `${k.ms} ms` : "", k.missed ? `missed ${k.missed} of ${k.n}` : `${k.n} typed, none missed`].filter(Boolean).join(", ");
/* What the picture says, in words; each marked key says its own numbers. */
export function slowKeysSentence(keys, what = "the keys to work on") {
  return `Keyboard with ${what} marked: ${keys.map((k) => nameOf(k.ch)).join(", ")}.`;
}

/* keys: [{ ch, ms, n, missed, score }], best first, as slowKeysOfRun
   gives them; `what` names them in the picture's label. Returns the picture as HTML, or "" when
   there is nothing to draw (no keys, or the numpad). */
export function slowKeyboardHtml(keys, layoutId, what) {
  if (!Array.isArray(keys) || !keys.length || layoutId === "numpad") return "";
  const { caps } = keyboardCaps(layoutId, LOOK);
  /* A key is told by the character it was typed as: its own, or the
     Shift character of the cap ("E" is the e key). */
  const byCap = new Map();
  let found = 0;
  for (const k of keys) {
    const cap = caps.find((c) => c.kind === "char" && (c.base === k.ch || c.shift === k.ch));
    if (!cap) continue;
    found++;
    const have = byCap.get(cap);
    if (!have) byCap.set(cap, { score: k.score, missed: k.missed, of: [k] });
    else { have.score = Math.max(have.score, k.score); have.missed += k.missed; have.of.push(k); }
  }
  /* Most of the keys have no cap here (an Arabic run on a Latin layout):
     no picture, rather than one that leaves them out. */
  if (!byCap.size || found * 2 < keys.length) return "";
  const top = Math.max(...[...byCap.values()].map((v) => v.score), 0);
  const heat = (v) => { const t = top > 0 ? v.score / top : 1; return t >= 0.75 ? 3 : t >= 0.4 ? 2 : 1; };
  /* A marked key takes the pointer, a tap and the keyboard's focus, and
     shows its numbers in a tooltip. */
  const parts = caps.map((cap) => {
    const mark = byCap.get(cap);
    if (!mark) return capGroup(cap, "", "results__slowkb");
    const say = mark.of.map((k) => `'${nameOf(k.ch)}': ${keyNumbers(k)}`).join("; ");
    return capGroup(cap, ` class="results__weakkey" tabindex="0" role="img" data-tip="${esc(say)}" data-tip-quiet aria-label="${esc(say)}" data-heat="${heat(mark)}"${mark.missed ? ' data-slip="true"' : ""}`, "results__slowkb");
  });
  return `<svg class="results__slowkb" viewBox="${viewBoxFor(layoutId, LOOK)}" role="group" aria-label="${esc(slowKeysSentence(keys, what))}" focusable="false">${parts.join("")}</svg>`;
}
