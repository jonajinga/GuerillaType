/* Pegasus, for Star by Star: its story and its picture. */
import { feathers, within, hoof } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Peg", `
  b Pegasus, the winged horse, sprang from the blood of Medusa.
  h He left the earth and flew up to the house of Zeus,
  And:a and there he brings the god his thunder and lightning.
  g Where his hoof struck the ground, a spring came up,
  a and the Muses loved him for it.
  z Bellerophon once rode him, and tried to reach heaven,
  q but Zeus sent an insect to sting the horse, and the man fell.
  e Enif, the last star, comes from the Arabic for the nose.`,
  "Four bright stars make the Great Square of Pegasus. One of them, Alpheratz, is also the head of Andromeda. In September, binoculars will show you Messier 15, a ball of stars about 12 billion years old.");

/* Pegasus in the air. He flies on his back in the sky, as his stars do. */
export function draw(k) {
  const w = within(k, 0, 0, 1, 180), fur = { shade: "fur", lean: 168 };
  const wing = (r, far) => { const root = [[14, -8], [34, -14], [50, -10]], a = [[30, -92], [92, -96], [124, -40]], m = [[24, -56], [66, -62], [92, -22]]; for (const f of feathers(root, a, 13, 5.4)) w.solid([w.in(r, 0).map(f)], { deep: 0.3, lean: 20, far }); if (!far) for (const f of feathers(root, m, 11, 5)) w.solid([w.in(r, 0).map(f)], { deep: 0.3, shade: "none", fill: 1.2 }); };
  wing(-16, true);
  /* Far legs. */
  w.solid([w.T("0,44,12 -20,56,8 -44,50,6 -62,66,4.6 -70,76,4")], { ...fur, far: true }); hoof(w, -73, 80, 40);
  w.solid([w.T("104,34,17 122,60,10 116,82,6.4 132,102,4.8 140,110,4")], { ...fur, far: true }); hoof(w, 143, 113, -50);
  /* The tail. */
  w.solid([w.P("116,4 134,-6 154,0 166,18 164,42! 156,30 158,52! 148,38 144,58! 138,36 134,22 122,16")], { deep: 0.6, lean: 60 }); w.ink(["122,8 142,8 156,28", "124,12 140,18 150,40"]);
  /* Body, neck, near legs. */
  w.solid([w.P("-2,-14 -20,-32 -38,-52 -54,-66 -64,-70 -72,-62 -66,-50 -50,-36 -38,-16 -30,6 -26,28 -14,48 8,56 40,54 70,58 96,56 116,40 124,20 116,2 96,-6 70,-2 40,2 18,-4"), w.T("-6,40,14 -14,62,9 -36,74,6.6 -34,94,5 -30,104,4.2"), w.T("104,32,19 104,62,12 88,78,7 98,102,5.2 104,112,4.2")], fur);
  hoof(w, -28, 108, -16); hoof(w, 107, 116, -30);
  /* The head: the muzzle ends at Enif. */
  w.solid([w.P("-56,-72 -54,-86! -64,-76"), w.P("-58,-74 -68,-74 -80,-64 -92,-50 -100,-40 -100,-32 -94,-28 -86,-30 -78,-36 -68,-42 -56,-44 -50,-54 -50,-66")], { ...fur, deep: 0.5, lean: 130 });
  w.ink(["-76,-58 -72,-61 -68,-58 -72,-56 -76,-58", "-97,-38 -94,-40 -93,-36", "-98,-32 -90,-34 -84,-38", "-56,-50 -62,-46 -68,-46", "-86,-54 -78,-60"], { width: 1 }); w.dot(-72, -58.4, 1.4);
  w.ink(["-24,20 -16,34 -6,42", "20,2 10,20 12,40", "92,0 84,20 88,42", "36,46 56,50 74,50", "-40,-30 -28,-10 -22,8", "-20,66 -28,72", "94,72 98,64"]);
  /* The mane, streaming. */
  for (const f of feathers([[-60, -72], [-40, -54], [-22, -34], [-4, -16]], [[-36, -92], [-10, -78], [10, -58], [22, -34]], 13, 3.6)) w.solid([w.map(f)], { deep: 0.3, shade: "none" });
  wing(0, false);
  w.ink(["20,-14 34,-20 46,-14"], { width: 1 });
}
