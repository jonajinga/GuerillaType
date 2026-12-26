/* The Serpent Bearer, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { within, head, fist, person, scales } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

/* A child's place (html[data-child]) hears of the fall, and not of the death. */
const young = typeof document !== "undefined" && !!document.documentElement?.hasAttribute?.("data-child");

export const story = tale("Oph", `
  a The man who holds the Serpent is Aesculapius, the healer.
  b A bull from the sea frightened the horses of Hippolytus,
  h ${young ? "and he fell from his chariot, and lay on the ground." : "and they dragged him over the rocks until he died."}
  z Aesculapius took herbs from an ivory box.
  e Their use was learned from a snake that helped a snake.
  d Three times he touched the young man's breast,
  k and three times he spoke the healing words.
  x Hippolytus lifted his head from the ground.
  q Jupiter struck the healer with lightning, and made him a god.`,
  "In 1604 people saw a star blow up in the Serpent Bearer. At its brightest it outshone Jupiter, and for three weeks it was seen by day.");

/* The healer, with the serpent about him. */
export function draw(k) {
  const L = [[-118, 34, 1], [-108, 18, 3], [-94, 6, 4.6], [-76, 4, 5.8], [-56, 14, 6.6], [-36, 24, 7], [-10, 22, 7.2], [16, 8, 7], [36, -4, 6.8], [52, -10, 6.6], [70, -10, 6.4], [86, -20, 6.2], [90, -38, 6], [80, -52, 6]];
  const snake = (l) => { k.solid([T(l)], { deep: 0.8, lean: 60 }); k.ink(scales(l, Math.max(6, l.length * 3)).map((q) => T(q.map(([x, y]) => [x, y, 0.3]))), { width: 0.55, alpha: 0.7 }); };
  /* It goes behind his back. */
  snake(L);
  const b = person(k, { sl: [-53, -51], sr: [2, -75], hl: [-14, 26], hr: [18, 14], al: [[-84, -36], [-78, 4]], ar: [[40, -56], [52, -12]], ll: [[-22, 60], [-26, 92], [-44, 98]], lr: [[50, 48], [46, 88], [66, 92]], far: ["lr"], hem: 0.66 });
  /* His cloak, over one shoulder. */
  k.solid([P("4,-82! 10,-70 -4,-44 -24,-16 -44,2! -52,-8 -36,-30 -18,-56")], { deep: 0.8, lean: 120 }); k.ink(["2,-72 -14,-44 -42,-8", "-4,-68 -22,-40 -46,-12"], { width: 0.8 });
  fist(k, -77, 4, 80, 1); fist(k, 52, -11, 60, 1);
  const s = within(k, 78, -56, 0.72, -150, false);
  s.solid([s.P("-12,8 -14,-7 -4,-13 10,-12 26,-6 34,0 28,6 12,9 -2,11")], { deep: 0.5 }); s.ink(["34,1 44,2", "44,2 52,-3", "44,2 52,7", "10,5 24,3 31,1"], { width: 0.9 }); s.dot(12, -5, 2.2);
  const h = within(k, -41, -92, 0.86, -22); head(h, { beard: true, band: false });
}
