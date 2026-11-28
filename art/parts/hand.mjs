/* A gorilla's hand resting on the keys, seen from the back: the wrist,
   the broad back of the hand, four thick fingers side by side curling
   down onto the keys (the middle two the longest), the thumb along the
   side. Flat in two tones like the mark: an ink hand, its fingers parted
   and its knuckles marked by paper, and a paper keyline where it lies on
   the ink keys (an outline only where two forms meet).

   On its own 24 grid. What the size carries (ppu: pixels per unit):
     under 1.6   the fingers parted only near their tips, by gaps a full
                 pixel wide, so the hand reads as fingers and not a blob
     1.6 and up  the gaps run up to the knuckles and each finger has a
                 crease at its middle joint */

import { path, rect, f } from "./geom.mjs";

const FINGERS = [[5.4, 18.4], [9.2, 19.6], [13.0, 19.4], [16.6, 17.8]];   // [center x, tip y]
const FW = 3.7, ROOT = 9.6;

export const HAND_SHAPE = (() => {
  const back = path([[4.6, 4.8], [9, 2.6], [14.6, 2.8], [18.6, 5.2], [20.2, 9.4], [18.8, 12.2, 0], [3.2, 12.2, 0], [2.6, 8.6]]);
  const wrist = path([[7.6, -2, 0], [15.6, -2, 0], [16.4, 1.6], [18.2, 5.4], [11.6, 4.2], [4.8, 5.6], [6.8, 1.8]]);
  const fingers = FINGERS.map(([x, tip]) => rect(x - FW / 2, ROOT, FW, tip - ROOT, FW / 2)).join(" ");
  const thumb = path([[17.4, 7.6], [20.4, 8.8], [22.4, 12.4], [21.6, 14.6], [19.6, 14], [17.6, 11]]);
  return [wrist, back, fingers, thumb];
})();

/* keyline: true (a paper keyline round the hand), false (none), "shapes"
   (only the hand's shapes, unfilled, to be used twice), "details" (only
   the gaps and the thumb's line, for a hand whose shapes are used). */
export function hand(t, { ppu = 4, keys = true, wrist = 2, keyline = true, creases = true } = {}) {
  const small = ppu < 1.6;
  const key = small ? 1.1 / ppu : 0.8;
  let s = "";
  if (keys) {
    // the keys the fingers rest on: two rows of ink caps on paper
    s += `<rect x="0" y="12.6" width="24" height="11.4" fill="${t.paper}"/>`;
    for (const [y, xs] of [[14.6, [0.6, 6.4, 12.2, 18]], [19.6, [-2.4, 3.4, 9.2, 15, 20.8]]]) for (const x of xs) s += `<path d="${rect(x, y, 5, 4.2, 0.9)}" fill="${t.ink}"/>`;
  }
  let [wristD, back, fingers, thumb] = HAND_SHAPE;
  // a longer wrist, to reach the arm
  if (wrist !== 2) wristD = path([[7.6, -wrist, 0], [15.6, -wrist, 0], [16.4, 1.6], [18.2, 5.4], [11.6, 4.2], [4.8, 5.6], [6.8, 1.8]]);
  const wrist_ = wristD;
  
  // the keyline: the whole hand drawn first in paper, a little larger
  // the fingers as rounded rectangles (the same shapes as HAND_SHAPE's, in
  // fewer bytes)
  const fingerEls = FINGERS.map(([x, tip]) => `<rect x="${f(x - FW / 2)}" y="${ROOT}" width="${FW}" height="${f(tip - ROOT)}" rx="${f(FW / 2)}"/>`).join("");
  const shapes = `<path d="${wrist_}"/><path d="${back}"/>${fingerEls}<path d="${thumb}"/>`;
  if (keyline === "shapes") return shapes;
  if (keyline === true) s += `<g fill="${t.paper}" stroke="${t.paper}" stroke-width="${f(key * 2)}" stroke-linejoin="round">${shapes}</g>`;
  if (keyline !== "details") s += `<g fill="${t.ink}">${shapes}</g>`;
  // the gaps between the fingers
  const gap = small ? Math.max(0.5, 1 / ppu) : 0.55;
  const from = small ? 14.6 : 10.8;
  for (let i = 0; i < 3; i++) {
    const x = (FINGERS[i][0] + FINGERS[i + 1][0]) / 2, end = Math.min(FINGERS[i][1], FINGERS[i + 1][1]) + 0.6;
    s += `<path d="M${f(x - gap / 2)},${f(from)} H${f(x + gap / 2)} V${f(end)} H${f(x - gap / 2)} Z" fill="${t.paper}"/>`;
  }
  // the thumb parted from the back of the hand
  s += `<path d="M${f(17.6)},${f(9.4)} C18.6,10.6 19.2,12 19.6,13.6" fill="none" stroke="${t.paper}" stroke-width="${f(small ? Math.max(0.5, 1 / ppu) : 0.55)}" stroke-linecap="round"/>`;
  if (!small && creases) {
    // a crease across each finger's middle joint
    s += FINGERS.map(([x, tip]) => `<path d="M${f(x - 0.9)},${f((ROOT + tip) / 2 + 1.2)} H${f(x + 0.9)}" stroke="${t.paper}" stroke-width=".4" stroke-linecap="round"/>`).join("");
  }
  return s;
}
export const handSvg = (t, size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><rect width="24" height="24" fill="${t.paper}"/>${hand(t, { ppu: size / 24 })}</svg>`;
