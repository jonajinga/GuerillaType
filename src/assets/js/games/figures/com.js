/* Berenice's Hair, for Star by Star: its story and its picture. */
import { T, E } from "../constellations-draw.js";
import { at } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Com", `
  a A queen vowed her hair to the gods, if her king came home.
  b He came, and she gave it. Then it was stolen from the temple.
  g Conon, who knew the stars, found it shining in the sky.`,
  "In Berenice's Hair is the Black Eye, a galaxy with a dark band of dust. Its outer gas turns one way, and its inner gas and stars the other.");

/* One loose braid, tied near the top with a narrow ribbon. */
export function draw(k) {
  /* The way the braid hangs, [x, y, half its width], and a place on it: `t`
     along, `u` across, in half widths. */
  const way = [[88, -78, 15], [70, -80, 13], [48, -85, 16], [14, -89, 18], [-22, -88, 19], [-52, -76, 19], [-70, -52, 18.5], [-76, -22, 18], [-74, 8, 16.5], [-69, 34, 14.5], [-65, 56, 11.5], [-64, 72, 8]];
  const on = (t, u) => { const [x, y, r] = at(way, Math.max(0, Math.min(0.999, t))), [a, b] = at(way, Math.max(0, t - 0.03)), [c, d] = at(way, Math.min(0.999, t + 0.03)), l = Math.hypot(c - a, d - b) || 1; return [x + ((d - b) / l) * u * r, y - ((c - a) / l) * u * r, r]; };
  const line = (L) => L.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  /* The cut end, above the ribbon, and the loose end below: fine locks that
     stop a little unevenly. */
  const top = [[-8, 101, -96], [-5, 109, -91], [-2, 104, -87], [1, 112, -83], [4, 106, -78], [7, 110, -73], [9, 100, -69]];
  k.solid([T("70,-81,10 82,-82,11 92,-82,9 99,-82,5"), ...top.map(([o, x, y]) => T(`76,${-81 + o * 0.7},4 90,${-81.5 + o * 1.1},3.2 ${x},${y},0.5`))], { deep: 0.4, lean: 176 });
  k.ink([-8, -5.5, -3, -0.5, 2, 4.5, 7].map((o, i) => `72,${-81 + o * 0.8} 86,${-81.5 + o * 1.1} ${97 + (i % 3) * 3},${(-81.5 + o * 1.35).toFixed(1)}`), { width: 0.65 });
  const tail = [[-7, -73, 101], [-4, -68, 109], [0, -62, 113], [4, -57, 107], [7, -53, 99]];
  k.solid([T("-64,66,8 -64,78,10 -63,90,8 -62,100,3"), ...tail.map(([o, x, y]) => T(`${-64 + o * 0.5},72,4 ${-64 + o * 1.2},88,3.4 ${x},${y},0.5`))], { deep: 0.5, lean: 86 });
  k.ink([-6, -4, -2, 0, 2, 4, 6].map((o, i) => `${-64 + o * 0.8},70 ${-64 + o * 1.3},84 ${-63 + o * 1.4},${98 + (i % 3) * 3}`), { width: 0.65 });
  /* The plait: each lock comes from one side and goes in under the next. */
  k.solid([T(way.slice(2).map(([x, y, r]) => [x, y, r * 0.62]))], { deep: 0.6, shade: "none", fill: 0.5 });
  const n = 16; for (let i = n - 1; i >= 0; i--) {
    const s = i % 2 ? 1 : -1, t0 = 0.1 + (i / n) * 0.86, L = 0.13, lock = [[0, 0.5, 0.3], [0.22, 0.72, 0.46], [0.5, 0.52, 0.52], [0.78, 0.1, 0.4], [1, -0.34, 0.16]].map(([q, u, w]) => { const [x, y, r] = on(t0 + q * L, u * s); return [x, y, r * w]; });
    k.solid([T(lock)], { deep: 0.45, lean: 30 + i * 12 });
    k.ink([-0.62, -0.32, 0, 0.32, 0.62].map((v) => line([[0.04, 0.5, 0.26], [0.24, 0.72, 0.42], [0.5, 0.52, 0.48], [0.76, 0.12, 0.36], [0.95, -0.24, 0.16]].map(([q, u, w]) => on(t0 + q * L, (u + v * w) * s)))), { width: 0.6, alpha: 0.8 });
  }
  /* The ribbon: two turns about the braid, a small knot, and two tails. */
  k.solid([T("60,-72,2.4 56,-52,2.8 62,-34,2.8 57,-14,2.8 60,-2,2.4"), T("66,-72,2.4 74,-54,2.8 72,-36,2.8 80,-20,2.8 79,-9,2.4")], { shade: "none", deep: 0.3, fill: 1.7 });
  k.solid([T("60,-96,2.6 62.6,-82,3 61,-66,2.6"), T("67,-95,2.6 69,-81,3 67,-65,2.6")], { shade: "none", deep: 0.3, fill: 1.7 });
  k.solid([E(64.5, -73, 5, 4.4, 10)], { shade: "none", deep: 0.3, fill: 1.9 });
  k.ink(["62,-75 64,-72 63,-70", "66,-76 67,-73"], { width: 0.7 });
}
