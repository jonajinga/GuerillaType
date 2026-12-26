/* The Little Dog, for Star by Star: its story and its picture. */
import { within } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("CMi", `
  a Maera the dog led Erigone to her father, who had been killed.
  b Her grief touched Bacchus, and he set all three in the sky.`,
  "Its bright star is Procyon, a Greek name that means before the dog. In Greece it comes up before the Dog Star.");

/* A small rough-haired dog, running ahead. */
export function draw(k) {
  const d = within(k, -8, -11, 1.12, -27);
  /* The far legs, then the tail. */
  d.solid([d.T("34,14,9 52,28,6.4 72,30,4.4 82,34,3")], { deep: 0.6, far: true });
  d.solid([d.T("-44,8,13 -56,28,8 -78,30,5 -92,26,3")], { deep: 0.6, far: true });
  d.solid([d.T("-54,-14,5 -70,-28,5 -76,-46,4 -68,-60,1")], { shade: "fur", lean: 230, deep: 0.4 });
  d.solid([d.T("-46,-4,18 -22,-6,17 4,-2,18 30,-6,20 44,-20,14 54,-34,12")], { shade: "fur", lean: 186, deep: 0.8 });
  d.solid([d.T("-46,2,16 -52,26,9 -74,42,5.4 -88,42,3.6")], { shade: "fur", lean: 130, deep: 0.6 });
  d.solid([d.T("34,2,12 44,24,7.4 62,42,5 76,46,3.6")], { shade: "fur", lean: 70, deep: 0.6 });
  d.ink(["-30,-20 -34,-4 -46,10", "24,-20 20,-2 26,12", "-20,10 0,14 18,11", "-90,40 -86,45", "76,44 80,48"], { width: 0.8 });
  /* A collar. */
  d.solid([d.T("38,-34,2.6 46,-24,3 58,-20,2.6")], { shade: "none", fill: 1.7, deep: 0.2 }); d.solid([d.E(56, -15, 3.4)], { shade: "none", fill: 1.8, deep: 0.1 });
  /* The head: ears that fold, a short muzzle, and whiskers. */
  const h = d.in(62, -44, 1.06, 12);
  h.solid([h.P("-8,-12 -20,-24 -34,-22 -40,-12! -28,-12 -16,-2")], { deep: 0.5, lean: 200 });
  h.solid([h.P("-16,6 -18,-8 -8,-18 6,-18 16,-9 30,-6 38,0 36,8 24,12 10,13 -4,15")], { shade: "fur", lean: 190, deep: 0.6 });
  h.solid([h.P("10,10 24,9 32,11 28,19 20,24! 18,18 10,20!")], { shade: "fur", lean: 110, deep: 0.4 });
  h.solid([h.P("-2,-14 -14,-28 -26,-32 -36,-26! -26,-22 -20,-10 -10,-4")], { deep: 0.6, lean: 210 });
  h.solid([h.E(37, -2, 4, 3.4)], { shade: "none", fill: 0.4, deep: 0 });
  h.ink(["18,8 28,8.6 35,6", "4,-10 9,-13 14,-10", "-14,-26 -8,-14"], { width: 0.8 }); h.dot(9, -7, 2.3); h.dot(9.5, -7, 1, 1, true);
}
