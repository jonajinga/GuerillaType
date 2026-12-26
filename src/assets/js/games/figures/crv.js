/* The Raven, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { feathers, within, scales } from "../constellations-pencil.js";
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
  /* The far wing. */
  k.solid(feathers([[34, 6], [20, -20], [18, -34]], [[80, -14], [70, -52], [30, -88]], 7, 5.4), { deep: 0.7, lean: 110, far: true });
  k.solid([T("26,10,12 24,-14,10 26,-40,6 28,-62,3")], { deep: 0.7, lean: 60, far: true });
  /* The tail. */
  k.solid(feathers([[-24, 26], [-28, 34], [-26, 42]], [[-78, 44], [-74, 62], [-60, 76]], 5, 6), { deep: 0.8, lean: 160 });
  /* Legs and feet. */
  k.solid([T("4,48,6 6,62,3 -2,80,2.4"), T("16,46,6 20,62,3 16,76,2.4")], { deep: 0.5 }); k.solid([T("-12,86,1.4 -2,80,2 8,86,1.4"), T("6,82,1.4 16,76,2 26,82,1.4")], { deep: 0.2, shade: "none" });
  /* The body and the neck. */
  k.solid([T("-28,30,11 -6,28,21 18,26,22 38,30,17 50,40,13.6")], { shade: "fur", lean: 190, deep: 0.9, fill: 0.85 });
  /* The near wing: long quills, then two rows of short ones. */
  k.solid(feathers([[10, 14], [-10, -14], [-22, -36]], [[-70, 14], [-88, -34], [-44, -92]], 9, 6), { deep: 0.8, lean: 40 });
  k.solid(feathers([[14, 16], [-2, -10], [-16, -34]], [[-36, 20], [-50, -16], [-38, -58]], 8, 4.6), { deep: 0.6, lean: 40 });
  k.solid([T("22,20,13 4,-2,10.6 -12,-32,7.4 -34,-66,3")], { deep: 0.6, lean: 60 }); k.ink(["10,12 -6,-10 -20,-40", "20,10 2,-14 -14,-44"], { width: 0.8 });
  /* The head, bent to look, and the heavy beak. */
  const h = within(k, 55, 48, 1, 76);
  h.solid([h.P("12,-9 26,-8 40,-1 47,8! 36,7 22,8 12,8")], { deep: 0.5, shade: "none", fill: 0.6 });
  h.solid([h.P("-16,10 -16,-8 -4,-16 10,-13 18,-4 16,7 4,13")], { shade: "fur", lean: 190, deep: 0.7, fill: 0.85 });
  h.ink(["14,1 28,1.4 42,5", "18,-5 23,-5"], { width: 0.9 }); h.dot(7, -5, 2.6); h.dot(7.4, -5, 1.1, 1, true);
}
