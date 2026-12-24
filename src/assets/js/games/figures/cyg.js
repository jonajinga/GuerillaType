/* The Swan, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { feathers } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cyg", `
  a Deneb is an Arabic word that means the tail.
  g It is the tail of a swan with its wings spread.
  h Ovid tells how a king named Cycnus became a swan.
  e His friend fell burning from the chariot of the sun,
  z and Cycnus wept for him beside the river
  d until his hair turned to gray feathers.
  i His neck grew long, and his feet grew webs.
  k Now he keeps to wide lakes, far from fire.
  b Albireo, his beak, is two stars, one gold and one blue.`,
  "Far from city lights, you can see that the swan's neck lies along the Milky Way. A telescope parts the gold star from the blue.");

export function draw(k) {
  /* The far edge of each wing is its long feathers; the near one, its short. */
  const up = [[6, -2], [20, -16], [36, -28], [46, -44], [54, -62], [62, -80]], upTip = [[-10, -40], [2, -58], [16, -76], [30, -90], [46, -100], [66, -106]], upMid = [[-2, -24], [12, -40], [27, -54], [39, -68], [51, -82], [64, -94]];
  const dn = [[-4, 12], [-18, 28], [-32, 42], [-46, 51], [-58, 57], [-72, 60]], dnTip = [[-42, 2], [-62, 12], [-80, 24], [-92, 38], [-100, 52], [-104, 66]], dnMid = [[-24, 6], [-40, 20], [-56, 33], [-69, 44], [-80, 54], [-88, 62]];
  for (const [root, tip, mid] of [[up, upTip, upMid], [dn, dnTip, dnMid]]) { for (const f of feathers(root, tip, 17, 4.6)) k.solid([f], { deep: 0.35, lean: 20 }); for (const f of feathers(root, mid, 15, 4)) k.solid([f], { deep: 0.3, shade: "none", fill: 1.2 }); }
  k.ink([...feathers(up, upTip, 17, 0.1), ...feathers(dn, dnTip, 17, 0.1)].map((s) => [s[1], s[Math.floor(s.length / 4)], s[Math.floor(s.length / 2.2)]]), { width: 0.45, alpha: 0.55 });
  for (const f of feathers([[-14, -18], [-18, -16], [-22, -12]], [[-22, -50], [-34, -46], [-42, -36]], 7, 4.4)) k.solid([f], { deep: 0.3 });
  k.solid([T("4,0,11 20,-15,9.6 36,-27,8.4 46,-44,6.8 55,-63,5.4 62,-79,3.4"), T("-2,10,11 -17,26,9.8 -31,40,8.6 -46,50,6.8 -59,56,5.2 -72,60,3"), T("-22,-29,6 -14,-17,12 0,4,16 13,19,12.4 24,30,8.4 36,42,6 48,55,5 58,67,5 66,74,6.4 70,78,5.4")], { shade: "fur", lean: 46, deep: 1 });
  k.solid([P("70,72 75,75 83,82 90,91! 80,90 72,86 68,82")], { deep: 0.3, shade: "none", fill: 0.5 }); k.ink(["74,79 81,84 88,90", "70,71 67,77 71,84"]); k.dot(67.6, 74.4, 1.2, 1, true);
  k.ink(["-10,-14 0,-2 8,10", "-4,-20 8,-4 16,8", "20,22 30,33 42,46", "-14,-6 -6,6 0,14"], { width: 0.7, alpha: 0.6 });
}
