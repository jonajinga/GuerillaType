/* The Dragon, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { at, within, scales } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Dra", `
  l Ladon was the dragon who guarded the golden apples.
  k They grew in the garden of Atlas,
  a where the nymphs sang as they went about their work.
  i Then Heracles shot the dragon and took the apples.
  q A day later the sailors of the Argo passed that way,
  h mad with thirst, and looking for a spring.
  z They saw the dragon lying by the trunk of the apple tree.
  y He lay quite still, except for the end of his tail.
  c There was poison from the Hydra on the arrows,
  e and the flies that came to his wounds died there.
  d The nymphs were weeping, and held their arms above their heads.
  x The nymphs turned to dust when the men came close.
  b Orpheus begged them for water. They pitied the men,
  g and told them of a spring that Heracles had kicked from a rock.`,
  "Thuban, a star in the Dragon's tail, was the pole star when the pyramids of Egypt were new.");

/* The Dragon, wound about the pole of the sky. */
export function draw(k) {
  const L = [[74, -78, 1], [72, -64, 3], [63, -46, 5.4], [59, -24, 7], [54, -3, 8.4], [44, 20, 9.4], [28, 36, 10.4], [8, 41, 11], [-7, 31, 11.2], [-24, 13, 11], [-33, -14, 10.6], [-46, -30, 10], [-64, -34, 9.6], [-74, -22, 9.4], [-72, -4, 9.4], [-62, 20, 9], [-55, 42, 8.4], [-52, 56, 8]];
  /* Small wings, folded up from his back. */
  const wing = (x, y, z, d, f) => { const w = within(k, x, y, z, d, f); w.solid([w.P("0,0 6,-22 22,-44 46,-58! 42,-42 52,-34! 40,-26 46,-14! 30,-10 28,2! 14,2")], { deep: 0.6, lean: 60 }); w.ink(["4,-4 20,-34 44,-56", "6,-2 24,-20 50,-33", "8,0 24,-8 44,-14"], { width: 0.9 }); };
  wing(-32, 0, 0.8, -160, true); wing(-26, 4, 0.95, 18, false);
  k.solid([T(L)], { deep: 0.8, lean: 60 });
  k.ink(scales(L.slice(2), 44).map((q) => T(q.map(([x, y]) => [x, y, 0.3]))), { width: 0.55, alpha: 0.7 });
  /* A crest down the spine. */
  const spine = Array.from({ length: 30 }, (_, i) => { const t = 0.06 + (i / 30) * 0.9, [x, y, r] = at(L, t), [x2, y2] = at(L, t + 0.012), a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), h = r * 0.62 + 2; return [[x + c * r * 0.9 - s * 2.4, y + s * r * 0.9 + c * 2.4], [x + c * (r + h) - s * -2, y + s * (r + h) + c * -2], [x + c * r * 0.9 + s * 2.4, y + s * r * 0.9 - c * 2.4]]; }); k.solid(spine, { shade: "none", deep: 0.2, fill: 1.3, edge: 0.7 });
  /* The barb of the tail. */
  k.solid([P("74,-74 64,-84 76,-102! 86,-86! 76,-88 78,-76")], { deep: 0.3, shade: "none", fill: 1.3 });
  /* The head, with its jaws open. */
  const h = within(k, -53, 66, 0.92, 78);
  h.solid([h.P("-14,6 0,12 12,20 24,30 38,40! 24,42 6,34 -8,22")], { deep: 0.4 }); h.solid([h.T("6,14,2 22,20,2 36,21,1.5 48,16,0.6"), h.T("36,21,1.3 48,26,0.6")], { shade: "none", fill: 1.7, deep: 0.1, edge: 0.7 });
  h.solid([h.P("-18,8 -20,-8 -8,-17 6,-15 18,-9 36,-8 48,-2 50,6! 40,7 26,6 12,10 -4,14")], { deep: 0.7, lean: 20 });
  h.solid([h.T("-10,-12,4 -24,-22,3 -40,-24,0.8"), h.T("-4,-15,3.4 -14,-28,2.6 -28,-34,0.7")], { deep: 0.4, shade: "none", fill: 1.3 });
  h.solid([28, 35, 42].map((x) => h.P(`${x},5! ${x + 2},12! ${x + 4},5!`)).concat([[14, 21], [21, 27], [28, 33]].map(([x, y]) => h.P(`${x},${y}! ${x + 5},${y - 5}! ${x + 5},${y + 4}!`))), { shade: "none", fill: 1.8, deep: 0, edge: 0.6 });
  h.ink(["4,-10 11,-11 16,-7", "40,-3 44,-3", "-12,-2 -4,2 -6,10", "24,-3 34,-3"], { width: 0.8 }); h.dot(10, -6, 2.1); h.dot(10.4, -6, 0.9, 1, true);
}
