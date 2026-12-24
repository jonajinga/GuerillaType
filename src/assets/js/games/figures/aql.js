/* The Eagle, for Star by Star: its story and its picture. */
import { feathers, within } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Aql", `
  g The eagle was the bird of Zeus, and carried his lightning.
  a Altair is from the Arabic for the flying eagle.
  b Ganymede was the son of Tros, a king of Troy.
  d Zeus wanted him to pour the drink of the gods,
  z so he sent the eagle down to carry the boy to heaven.
  l The father wept until Zeus gave him horses
  h of the kind that carry the gods,
  q and told him that his son would never grow old.`,
  "Altair is one corner of the Summer Triangle. The other two are Vega, in the Lyre, and Deneb, in the Swan.");

/* The Eagle, with the lightning in his claws. */
export function draw(k) {
  const w = within(k, 0, 0, 1, -45), side = (m) => {
    const h = w.in(0, 0, 1, 0, m);
    const root = [[12, -8], [30, -34], [52, -54], [70, -60]], tip = [[26, 26], [62, 34], [92, 16], [112, -18]], mid = [[20, 10], [46, 4], [70, -12], [88, -34]];
    for (const f of feathers(root, tip, 15, 5.6)) h.solid([h.map(f)], { deep: 0.35, lean: 20 }); for (const f of feathers(root, mid, 13, 5)) h.solid([h.map(f)], { deep: 0.3, shade: "none", fill: 1.2 });
    h.solid([h.T("10,-26,12 28,-44,9 48,-60,7 66,-66,5 78,-62,3.4")], { shade: "fur", lean: 150, deep: 0.8 }); h.ink(feathers(root, tip, 15, 0.1).map((s) => [s[1], s[Math.floor(s.length / 9)], s[Math.floor(s.length / 5)]]), { width: 0.45, alpha: 0.55 });
  };
  /* The tail. */
  for (const f of feathers([[-7, 44], [0, 46], [7, 44]], [[-30, 96], [0, 108], [30, 96]], 9, 5.6)) w.solid([w.map(f)], { deep: 0.4, lean: 80 });
  /* The lightning, under the feet. */
  w.solid([w.P("-58,70! -30,54! -34,64! -4,52! 4,62! 30,48! 26,60! 58,40! 34,68! 36,58! 8,74! 0,62! -28,76! -26,66!")], { shade: "none", fill: 1.7, deep: 0.2 });
  side(false); side(true);
  w.solid([w.P("0,-60 -11,-52 -18,-34 -18,-8 -14,20 -8,42 0,50 8,42 14,20 18,-8 18,-34 11,-52")], { shade: "fur", lean: 90, deep: 1 });
  w.ink([[-9, -30], [0, -26], [9, -30], [-5, -14], [5, -14], [-10, 0], [0, 2], [10, 0], [-5, 16], [5, 16], [0, 30]].map(([x, y]) => `${x - 4},${y - 3} ${x},${y + 3} ${x + 4},${y - 3}`), { width: 0.8 });
  for (const s of [-1, 1]) { w.solid([w.T(`${s * 8},26,8 ${s * 13},42,6 ${s * 14},52,3.4`)], { shade: "fur", lean: 90, deep: 0.6 }); w.ink([`${s * 14},54 ${s * 8},58 ${s * 7},66`, `${s * 14},54 ${s * 14},60 ${s * 14},69`, `${s * 14},54 ${s * 20},57 ${s * 22},64`], { width: 1.6 }); }
  /* The head, turned to the side. */
  w.solid([w.P("-12,-48 -13,-64 -8,-76 2,-82 13,-79 18,-71 16,-62 12,-54 12,-46")], { shade: "fur", lean: 80, deep: 0.6 }); w.solid([w.P("15,-77 25,-77 32,-70 32,-60! 26,-65 17,-65")], { deep: 0.3, shade: "none", fill: 1.5 });
  w.ink(["6,-75 13,-74 17,-72", "17,-69 24,-69 29,-66", "-8,-62 -4,-56 -6,-50", "0,-64 3,-57 0,-51", "7,-62 9,-56 6,-50"]); w.dot(11, -70.6, 1.8); w.dot(11.4, -70.6, 0.9, 1, true); w.dot(22, -73, 0.7);
}
