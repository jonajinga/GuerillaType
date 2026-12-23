/* Measure my hands (plans/keyboards-free.md, release 4): a hand laid on the
   glass of a tablet or a large phone is five touches, and they say how high
   each finger reaches beside the others and where the thumb falls. That is all
   the hand-shaped board needs (keyboards/hand-form.js).

   Nothing is measured but the five points, and nothing is kept but the shape
   they give. A phone or a screen that cannot feel five fingers says so.

   readHand(points, pxPerKey) is pure: [{x, y}] five of them, in any order, for
   a right hand or a left; { heights, thumb, right } or null when they are not
   a hand laid flat with the fingers up. */
import { HAND_LIMITS } from "./hand-form.js";
const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));

export function readHand(points, pxPerKey) {
  if (!Array.isArray(points) || points.length !== 5 || !(pxPerKey > 0)) return null;
  const p = points.map(({ x, y }) => ({ x, y })).sort((a, b) => a.y - b.y);
  /* The thumb is the lowest, and well to one side. */
  const thumb = p.pop(), four = p.sort((a, b) => a.x - b.x), right = thumb.x < (four[0].x + four[3].x) / 2;
  if (right) four.reverse();   // from the little finger to the index, on either hand
  const wide = Math.abs(four[3].x - four[0].x) / pxPerKey;
  if (wide < 1.2 || wide > 9 || thumb.y - Math.max(...four.map((f) => f.y)) < 0.3 * pxPerKey) return null;
  /* A hand laid at a slant is set upright: the fingers' own line, less the little finger's usual drop. */
  const top = Math.min(...four.map((f) => f.y));
  const heights = four.map((f) => Math.round(clamp((f.y - top) / pxPerKey, [0, 1.6]) * 20) / 20);
  const reach = (right ? thumb.x - four[3].x : four[3].x - thumb.x) / pxPerKey;
  /* The usual thumb falls about one key inside the index finger. */
  return { heights, thumb: Math.round(clamp(-reach - 1, HAND_LIMITS.thumb) * 20) / 20, right };
}
/* Two hands make one board: the middle of what each says. */
export function together(a, b) {
  if (!a || !b) return a || b;
  const mid = (x, y) => Math.round(((x + y) / 2) * 20) / 20;
  return { heights: a.heights.map((h, i) => mid(h, b.heights[i])), thumb: mid(a.thumb, b.thumb) };
}
export const canFeel = () => typeof navigator !== "undefined" && navigator.maxTouchPoints >= 5;

/* The sheet with the glass. `env`: { h, dialog, onDone(shape) }. A key on a real
   board is 19 mm, and a CSS inch is 96 px on nearly every tablet, so a key is
   72 px; what matters is how the fingers stand beside each other. */
const KEY_PX = 72, HOLD_MS = 700;
export function openMeasure({ h, dialog, onDone }) {
  const line = dialog.querySelector("[data-hand-line]"), glass = dialog.querySelector("[data-hand-glass]");
  const got = [], down = new Map(); let timer = 0;
  const say = (t) => { line.textContent = t; };
  const draw = () => { glass.replaceChildren(...[...down.values()].map((p) => { const b = glass.getBoundingClientRect(), d = h("span", { class: "hand-dot", "aria-hidden": "true" }); d.style.left = `${p.x - b.x}px`; d.style.top = `${p.y - b.y}px`; return d; })); };
  const settle = () => {
    clearTimeout(timer);
    if (down.size !== 5) return;
    timer = setTimeout(() => {
      const r = readHand([...down.values()], KEY_PX);
      if (!r) { say("That did not read as a hand. Lay all five fingertips down, with your fingers pointing up, and hold still."); return; }
      if (got.length && got[0].right === r.right) { say("That is the same hand. Now the other one."); return; }
      got.push(r);
      if (got.length === 1) { say(`Good. Now lay your ${r.right ? "left" : "right"} hand down the same way.`); return; }
      dialog.close();
      onDone(together(got[0], got[1]));
    }, HOLD_MS);
  };
  const on = (e) => { e.preventDefault(); down.set(e.pointerId, { x: e.clientX, y: e.clientY }); draw(); settle(); };
  const moved = (e) => { if (!down.has(e.pointerId)) return; const p = down.get(e.pointerId); if (Math.hypot(p.x - e.clientX, p.y - e.clientY) < 6) return; down.set(e.pointerId, { x: e.clientX, y: e.clientY }); draw(); settle(); };
  const off = (e) => { down.delete(e.pointerId); clearTimeout(timer); draw(); };
  const c = new AbortController(), o = { signal: c.signal };
  glass.addEventListener("pointerdown", on, o); glass.addEventListener("pointermove", moved, o);
  for (const t of ["pointerup", "pointercancel"]) glass.addEventListener(t, off, o);
  dialog.addEventListener("close", () => { clearTimeout(timer); c.abort(); glass.replaceChildren(); }, { once: true });
  say("Lay one hand on the space below, all five fingertips down and your fingers pointing up. Hold still.");
  dialog.showModal();
}
