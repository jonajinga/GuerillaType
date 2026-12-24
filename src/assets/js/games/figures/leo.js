/* The Lion, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { feathers, claws } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Leo", `
  a Regulus has long been called the lion's heart.
  h The curve of stars above it is his head and mane.
  g He lived in a den near Nemea, and arrows fell from his hide.
  z Heracles broke a club on the lion's head,
  m then caught him by the neck and held on.
  e No steel could cut the skin afterward,
  d so he cut it with the lion's own claws
  q and wore it to keep himself from harm.
  b Denebola, the last star, means the lion's tail.`,
  "In April, look for a question mark turned backward. Regulus is the point at the foot of it.");

export function draw(k) {
  const fur = (lean, deep = 1) => ({ shade: "fur", lean, deep });
  k.solid([T("-30,14,15 -20,30,10 -24,44,6.4 -18,54,5.4 -8,56,4.8")], { ...fur(80), far: true }); k.solid([T("44,28,13 44,46,8 46,58,6.4 56,61,5")], { ...fur(80), far: true });
  k.solid([T("-52,-2,5.4 -66,12,4.2 -80,22,3.8 -95,24,3.8 -106,14,3.6 -108,0,3.4")], fur(150, 0.5));
  k.solid([P("-108,2 -116,-4 -120,-16 -114,-28! -110,-20 -104,-28! -101,-14 -103,-2")], fur(280, 0.7)); k.ink(["-109,-2 -113,-12 -114,-24", "-107,-2 -106,-14 -105,-24"]);
  k.solid([T("-42,2,20 -14,0,18.6 16,3,20 42,8,24"), T("-44,8,20 -47,26,13.4 -57,40,8.6 -54,52,7 -44,57,6.6 -36,57.6,5"), T("56,22,19 63,40,12 70,54,9 80,64,7.8 92,68,7 101,69,5.4")], fur(12));
  k.ink([...claws(-37, 55, 1), ...claws(101, 66, 1)], { width: 1.1 }); k.ink(["-30,-14 -26,2 -30,18 -40,28", "-52,18 -50,30 -56,38", "-16,16 4,20 24,24", "62,32 66,46 74,56", "0,-16 -2,-4 2,8"]);
  /* The mane, in locks, from the back of the neck round to the chest. */
  const inn = [[84, -58], [70, -56], [58, -46], [52, -32], [50, -16], [54, 0], [62, 12], [74, 18], [86, 12]], out = [[86, -76], [62, -76], [40, -62], [27, -42], [24, -18], [28, 6], [42, 26], [62, 36], [84, 28]];
  k.solid([...feathers(inn, out, 26, 6.4), P("86,-62 68,-60 54,-46 48,-26 50,-4 62,14 80,18 92,6 98,-20")], fur(200, 0.9));
  k.ink(feathers(inn.map(([x, y]) => [x + 4, y + 2]), out.map(([x, y]) => [x + 6, y + 3]), 22, 0.1).map((s) => [s[0], s[Math.floor(s.length / 4)], s[Math.floor(s.length / 2.2)]]), { width: 0.9, alpha: 0.7 });
  /* The face. */
  k.solid([E(76, -56, 6.4, 7, -30), P("70,-44 78,-55 90,-56 99,-48 105,-39 112,-33 113,-26 108,-19 99,-15 88,-14 76,-20 69,-32")], { deep: 0.6, lean: 50, shade: "fur" });
  k.ink(["86,-42 92,-45 98,-41", "88,-36.6 93,-39 97.6,-36 92,-34.6 88,-36.4", "101,-40 103,-32 106,-30", "105,-24 100,-22 95,-23", "105,-24 108,-22", "76,-58 74,-54 76,-50", "84,-24 90,-20 98,-18", "92,-29 84,-27 76,-28", "92,-27 85,-23 78,-22"]); k.dot(93.4, -36.8, 1.3); k.solid([P("105,-35 112,-34 112,-29 107,-28")], { shade: "none", fill: 0.15 });
}
