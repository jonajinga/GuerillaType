/* The Raven, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { at, within, scales } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Crv", `
  a Apollo sent a raven with a cup, to bring water from a spring.
  e He saw a fig tree, and waited under it for the figs to ripen.
  g Then he flew back with a snake, and said that it had kept him.
  d Apollo knew that this was a lie.
  b Now the raven, the snake, and the cup shine side by side.`,
  "In the Raven two galaxies have been running into each other for a few hundred million years.");

/* The raven with its wings up, over the snake that it blamed. */
export function draw(k) {
  /* The snake it brought. */
  const S = [[-96, 92, 1], [-78, 84, 3.4], [-58, 90, 4.6], [-36, 98, 5], [-12, 90, 5.2], [10, 82, 5.2], [32, 92, 5], [50, 102, 4.6], [70, 98, 4.4]]; k.solid([T(S)], { deep: 0.6, lean: 60 }); k.ink(scales(S.slice(1), 22).map((q) => T(q.map(([x, y]) => [x, y, 0.3]))), { width: 0.5, alpha: 0.7 });
  const s = within(k, 72, 97, 0.6, -14); s.solid([s.P("-10,8 -12,-7 0,-11 16,-7 26,0 18,6 4,9")], { deep: 0.5 }); s.dot(8, -4, 2.2); s.ink(["26,1 36,0", "36,0 43,-5", "36,0 43,5"], { width: 1 });
  /* A quill: narrow at the root, broad most of its way, round at the tip. */
  const quills = (roots, tips, n, r, how) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), [a, b] = at(roots, t), [c, d] = at(tips, t), go = (q, w) => [a + (c - a) * q + (d - b) * 0.07 * Math.sin(q * Math.PI), b + (d - b) * q - (c - a) * 0.07 * Math.sin(q * Math.PI), w * r]; k.solid([T([go(0, 0.6), go(0.35, 0.95), go(0.7, 1), go(0.9, 0.72), go(1, 0.26)])], { deep: 0.35, ...how }); const v = [go(0.12, 0), go(0.55, 0), go(0.95, 0)]; k.ink(v.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "), { width: 0.45, alpha: how.far ? 0.35 : 0.6 }); } };
  /* The far wing. */
  quills([[36, 8], [38, -10], [34, -34]], [[82, -4], [88, -44], [60, -84], [36, -97]], 13, 6.4, { far: true, lean: 110 });
  quills([[32, 8], [34, -10], [31, -34]], [[60, 0], [64, -28], [50, -56], [34, -66]], 9, 5.4, { far: true, lean: 110, shade: "none" });
  k.solid([T("26,12,11 31,-10,8.4 28,-34,6 27,-56,3")], { deep: 0.6, lean: 60, far: true, shade: "fur" });
  /* The tail, a wedge. */
  quills([[-22, 26], [-25, 33], [-22, 41]], [[-74, 40], [-86, 56], [-82, 70], [-62, 78]], 8, 6.2, { lean: 160 });
  /* Legs and feet: three toes before and one behind, a hooked claw to each. */
  const foot = (x, y) => { k.solid([T(`${x},${y},2.6 ${x - 7},${y + 2},2.3 ${x - 12},${y + 7},1.6`)], { deep: 0.3 }); for (const [a, b] of [[15, 1], [11, 6], [4, 9]]) { k.solid([T(`${x},${y},2.6 ${x + a * 0.55},${y - 1 + b * 0.4},2.5 ${x + a},${y + 1 + b},2`)], { deep: 0.3 }); k.solid([T(`${x + a - 0.6},${y + b},1.9 ${x + a + 3.4},${y + b + 1.4},1.4 ${x + a + 4.4},${y + b + 6.4},0.3`)], { shade: "none", fill: 1.7, deep: 0.2 }); } k.solid([T(`${x - 11},${y + 6},1.7 ${x - 14.6},${y + 8},1.2 ${x - 14.8},${y + 13},0.3`)], { shade: "none", fill: 1.7, deep: 0.2 }); };
  k.solid([T("18,46,8 23,58,4 21,78,2.4")], { deep: 0.5 }); foot(21, 78);
  k.solid([T("2,46,9 6,60,4.4 -4,82,2.5")], { deep: 0.5 }); foot(-4, 82);
  k.ink(["4.6,66 8,67.4", "2.4,71 5.6,72.4", "0,76 3.4,77.4", "20.4,64 24,65", "19.8,69 23.4,70"], { width: 0.6 });
  /* The body and the neck. */
  k.solid([T("-28,31,10 -8,29,20 18,27,22 38,31,17 50,40,14")], { shade: "fur", lean: 190, deep: 0.9, fill: 0.85 });
  /* The near wing: long quills, two rows of short ones, and the arm. */
  quills([[8, 22], [-6, 2], [-12, -22], [-12, -44]], [[-62, 30], [-88, 2], [-97, -36], [-76, -78], [-46, -101]], 17, 7, { lean: 40 });
  quills([[10, 20], [-3, 0], [-9, -24], [-10, -44]], [[-34, 25], [-56, -2], [-60, -34], [-40, -72]], 13, 6, { lean: 40, shade: "none" });
  quills([[12, 18], [0, -2], [-6, -26], [-8, -44]], [[-12, 22], [-30, -4], [-34, -32], [-24, -58]], 10, 5, { lean: 40, shade: "none" });
  k.solid([T("24,22,13 9,-2,10 -3,-28,7.6 -14,-52,4.6 -22,-68,1.6")], { deep: 0.6, lean: 230, shade: "fur" });
  /* The head, bent to look: a shaggy throat, and a deep bill that hooks. */
  const h = within(k, 55, 48, 1, 72);
  h.solid([h.P("10,3 22,5 34,7.6 41,11! 31,13.6 18,13 8,12")], { deep: 0.4, shade: "none", fill: 0.7 });
  h.solid([h.P("8,-12 19,-14.6 31,-12.4 41,-4.6 46.4,5 46.6,15! 41.6,9 34,6.4 22,5 9,4.6")], { deep: 0.6, shade: "none", fill: 0.7 });
  h.solid([h.P("-18,10 -17,-8 -5,-17 9,-15.4 16.4,-9 17,0 13,8 10,13 12,18! 5,16 5,22! -2,17 -4,24! -9,16")], { shade: "fur", lean: 190, deep: 0.7, fill: 0.85 });
  h.ink(["12,4.4 24,5.4 36,8.2", "14,-11 21,-9 27,-6.4", "14,-8 20,-6 25,-3.6", "14,-5 19,-3.4 23,-1.4", "30,-9 37,-4 42,3"], { width: 0.8 }); h.dot(7, -5.4, 2.7); h.dot(7.5, -5.4, 1.2, 1, true);
}
