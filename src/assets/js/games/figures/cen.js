/* The Centaur, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { at, within, head, fist, hoofAt } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cen", `
  a No other centaur was as wise, or as just, as Chiron.
  b He lived in an old cave of stone on Mount Pelion,
  e and taught the young Achilles music there.
  z Heracles came to visit, with his club and his lion's skin.
  n The old man was handling the guest's poisoned arrows
  q when one slipped and went into his left foot.
  i He mixed herbs from the hills, but the poison was too strong.
  h Achilles wept by him as if for a father,
  g and begged him to live, and not to leave him.
  d On the ninth day he was in the sky,
  p with fourteen stars around him.`,
  "His bright front foot is Alpha Centauri. It is three stars, not one, and they are the nearest to our sun, about four light-years away.");

/* Chiron, with a harp, and the herbs that he knew. */
export function draw(k) {
  const fur = { shade: "fur", lean: 166 };
  k.solid([P("96,8 110,0 124,8 130,28 126,54! 120,40 114,58! 110,38 102,28")], { deep: 0.6, lean: 80 }); k.ink(["102,10 116,16 122,36", "102,16 112,24 114,44"]);
  k.solid([T("-14,30,12 -8,50,8 -28,60,6 -38,66,4.6")], { ...fur, far: true }); hoofAt(k, -42, 68, 50);
  k.solid([T("74,28,15 66,54,8.6 76,70,6 66,90,4.8 64,98,4.2")], { ...fur, far: true }); hoofAt(k, 62, 102, 0);
  k.solid([P("-46,-8 -48,10 -42,30 -28,42 -4,44 26,40 52,46 78,48 98,36 104,18 96,2 74,-6 46,-4 20,0 -4,-4 -14,-14"), T("-32,22,14 -52,38,8.6 -68,46,6.2 -66,58,4.8 -65,66,4.2"), T("84,26,18 90,50,11 84,64,7 94,84,5.2 96,96,4.4")], fur); hoofAt(k, -66, 70, 10); hoofAt(k, 97, 100, 0);
  k.ink(["-40,14 -30,28 -18,34", "70,0 62,18 68,36", "4,36 26,34 42,38", "-58,38 -54,46", "82,56 88,62", "-6,2 -2,16 2,28", "92,14 86,30"]);
  /* The body. */
  k.solid([P("-46,-80 -60,-76 -64,-66 -58,-48 -52,-30 -50,-12 -50,2! -30,10 -10,2! -12,-14 -10,-30 -6,-48 -2,-66 -6,-76 -20,-80"), T("-33,-94,6.8 -33,-78,8.4")], { deep: 1 });
  k.ink(["-54,-56 -44,-50 -33,-54 -22,-50 -12,-56", "-33,-54 -32,-34 -31,-10", "-46,-38 -40,-35", "-26,-35 -20,-38", "-44,-22 -38,-20", "-26,-20 -20,-23", "-46,-74 -33,-68 -20,-74"]);
  k.solid([P("-54,-12 -32,-4 -8,-12 -6,6! -14,4 -18,14! -28,6 -34,16! -42,6 -52,10!")], { deep: 0.7, lean: 80 }); k.ink(["-46,-4 -48,6", "-36,0 -36,12", "-24,0 -24,10", "-14,-4 -13,4"], { width: 0.8 });
  /* The harp, and the arm that holds it. */
  const h = within(k, -106, -52, 0.36, -10); h.solid([h.T("-34,30,7 -48,4,7 -40,-30,6.4 -52,-58,5 -40,-66,3")], { deep: 0.5 }); h.solid([h.T("34,30,7 48,4,7 40,-30,6.4 52,-58,5 40,-66,3")], { deep: 0.5 }); h.solid([h.T("-52,-44,4 52,-44,4")], { deep: 0.3 }); h.ink([-22, -11, 0, 11, 22].map((x) => `${x},-44 ${x * 0.85},0 ${x * 0.7},36`), { width: 0.8, even: true }); h.solid([h.P("-46,30 -30,24 0,26 30,24 46,30 40,56 20,70 0,72 -20,70 -40,56")], { deep: 1, lean: 30 }); h.ink(["-24,38 0,34 24,38 20,56 0,62 -20,56 -24,38"], { width: 0.8 });
  k.solid([T("-57,-69,8.8 -72,-56,7.4 -78,-42,6 -84,-34,4.6")], { deep: 0.5 }); fist(k, -87, -32, 150, 1); k.ink(["-76,-60 -80,-52"], { width: 0.8 });
  /* The other arm, and a handful of herbs. */
  k.solid([T("-8,-69,8.8 10,-54,7.4 24,-62,6 31,-78,4.6")], { deep: 0.5 }); k.ink(["12,-48 20,-50"], { width: 0.8 });
  const sprig = (t, n) => { const L = t.split(" ").map((v) => v.split(",").map(Number)); k.ink([t], { width: 1.1, even: true }); for (let i = 0; i < n; i++) { const [x, y] = at(L, 0.35 + (i / n) * 0.62), s = i % 2 ? 1 : -1, a = -Math.PI / 2 + s * 0.8 + (L.at(-1)[0] - L[0][0]) * 0.012; k.solid([T([[x, y, 0.6], [x + Math.cos(a) * 6, y + Math.sin(a) * 6, 2.4], [x + Math.cos(a) * 12, y + Math.sin(a) * 12, 0.5]])], { shade: "none", deep: 0.2, fill: 1.2 }); } };
  sprig("34,-78 30,-104 20,-126", 7); sprig("34,-78 38,-106 38,-134", 8); sprig("34,-78 46,-102 58,-122", 7); k.ink(["34,-78 35,-70 32,-64", "35,-78 38,-70 38,-64"], { width: 1 }); fist(k, 33, -82, -80, 1);
  head(within(k, -35, -112, 0.72, 0, true), { beard: true });
  const w = within(k, -35, -112, 0.72, 0, true); for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.32, x = -1 + Math.cos(a) * 17, y = -4 + Math.sin(a) * 19; w.solid([w.T(`${x},${y},1 ${x + Math.cos(a + 0.9) * 5},${y + Math.sin(a + 0.9) * 5},3 ${x + Math.cos(a + 0.9) * 11},${y + Math.sin(a + 0.9) * 11},.6`)], { shade: "none", deep: 0.2, fill: 1.3 }); }
}
