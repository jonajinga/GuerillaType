/* The snapshot left on the Moon: four people, painted small (models-two.mjs),
   before a garden, printed with a white edge and put in a clear sleeve. */
import { paint, FIELD_LIGHT, fbm, noise, clamp, mix, smooth } from "./solid.mjs"; import { family } from "./models-two.mjs";
export function snapshot(k = 1) {
  const w = Math.round(760 * k), h = Math.round(580 * k), m = Math.round(34 * k), e = Math.round(26 * k), pw = Math.round(w - 2 * (m + e)), ph = Math.round(h - 2 * (m + e)), who = paint(family, { size: [pw, ph], eye: [0, 1.25, 8], look: [0, 1.0, 0], wide: 0.36, light: FIELD_LIGHT, aa: k < 1 ? 1 : 2, hair: 0.7 }), px = Buffer.alloc(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = (j * w + i) * 4, a = i - m - e, b = j - m - e, edge = Math.min(i, j, w - 1 - i, h - 1 - j) / k, glare = 1 + 0.3 * smooth(0.5, 0, Math.abs((i + j * 0.7) / w - 0.62) * 3.2); let c, al = 255;
    if (a >= 0 && b >= 0 && a < pw && b < ph) { const u = a / pw, v = b / ph, leaf = fbm(u * 9, v * 9, 3, 5), hedge = smooth(0.66, 0.6, v + 0.08 * (leaf - 0.5)), p = (b * pw + a) * 4, t = who[p + 3] / 255; c = [0, 1, 2].map((q) => mix(mix([120, 138, 74][q] * (0.75 + 0.5 * noise(u * 60, v * 200, 1)), [52, 84, 42][q] * (0.45 + 1.1 * leaf), hedge), who[p + q], t)); c = c.map((v1, q) => mix(v1, [196, 160, 120][q], 0.16)); }
    else if (edge > 34 - 6) c = [232, 229, 218]; else { c = [186, 190, 196]; al = edge < 3 ? 210 : 120; }
    for (let q = 0; q < 3; q++) px[o + q] = clamp(c[q] * glare * 0.94, 0, 255); px[o + 3] = al;
  } return [px, w, h];
}
