/* The keyboard shaped to the hands (plans/keyboards-free.md, release 4), as
   places of a free board (viz/free-board.js): two halves, each finger's keys in
   a column of its own set at that finger's height, and keys for the thumbs.

   handPlaces({ angle, gap, fan, heights, thumb }):
     angle    how far each half is turned inward, in degrees
     gap      the space between the halves, in key widths
     fan      how far the columns follow the fingers, 0 to 1
     heights  the measured heights of the little, ring, middle and index
              fingers, in key heights, the highest 0; or none for the usual hand
     extra    with the key an ISO board has beside its left Shift
     thumb    how far the thumb reaches in under the hand, in key widths

   Every key a layout types with is there, an ISO board's too, so any layout
   can be typed on it. Pure. */
import { UNIT, turned, bounds } from "../viz/free-board.js";

/* A usual hand: the little finger lowest, the middle one highest. */
export const USUAL = [0.8, 0.3, 0, 0.22];
export const HAND_LIMITS = { angle: [0, 30], gap: [0.5, 6], fan: [0, 1], thumb: [0, 0.75] };
const LEFT = [["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5"], ["_tab", "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT"], ["_caps", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG"], ["_shift-l", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB"], [null, "Equal", "IntlBackslash"]];
const RIGHT = [["Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus"], ["KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft"], ["KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"], ["KeyN", "KeyM", "Comma", "Period", "Slash", "_shift-r"], [null, null, null, "Backslash", "BracketRight"]];
/* The thumbs' keys: name, across, down, turn, width, height, for the left. */
const THUMBS = [["ControlLeft", "ControlRight", 3.1, 4.45, 0, 1, 1], ["AltLeft", "Fn", 4.25, 4.62, 10, 1, 1], ["_backspace", "_enter", 5.45, 4.6, 20, 1, 1.5], ["_space", "_space.2", 6.55, 5.1, 30, 1, 1.75]];

export function handPlaces({ angle = 12, gap = 2.5, fan = 1, heights = USUAL, thumb = 0, extra = false } = {}) {
  const [p, r, m, i] = heights, cols = [p + 0.15, p, r, m, i, i + 0.16], down = (n) => cols[n] * fan;
  const put = (key, x, y, turn = 0, w = 1, h = 1) => ({ key, x: (x + w / 2) * UNIT, y: (y + h / 2) * UNIT, w: w * UNIT, h: h * UNIT, r: turn });
  const half = (rows, right) => rows.flatMap((row, y) => row.map((key, n) => key && (extra || key !== "IntlBackslash") && put(key, n, y + down(right ? 5 - n : n))).filter(Boolean));
  let L = half(LEFT, false), R = half(RIGHT, true);
  /* Where the index finger is short, the thumbs' keys go down with its columns. */
  const drop = Math.max(0, cols[5] - 0.38) * fan;
  for (const [l, rk, x, y0, turn, w, h] of THUMBS) {
    const y = y0 + drop;
    const at = x + (x > 4.5 ? thumb : 0);
    L.push(put(l, at, y, turn, w, h));
    /* The right hand is the left's mirror image. */
    R.push(put(rk, 6 - at - w, y, -turn, w, h));
  }
  const mid = (ps) => { const b = bounds(ps); return [((b.x0 + b.x1) / 2) * UNIT, ((b.y0 + b.y1) / 2) * UNIT]; };
  L = turned(L, angle, ...mid(L)); R = turned(R, -angle, ...mid(R));
  const move = (gap - (bounds(R).x0 - bounds(L).x1)) * UNIT;
  const all = [...L, ...R.map((k) => ({ ...k, x: k.x + move }))], b = bounds(all);
  return all.map((k) => ({ key: k.key, x: Math.round(k.x - b.x0 * UNIT), y: Math.round(k.y - b.y0 * UNIT), w: Math.round(k.w), h: Math.round(k.h), r: Math.round(k.r) }));
}
