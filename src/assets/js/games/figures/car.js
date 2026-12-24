/* The Keel, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Car", `
  a The Keel is a part of the Argo, the ship that Jason sailed.
  b Athena had set in her a beam of oak that could speak.
  w Two rocks in the sea crashed together, and stood in her way.
  q The crew sent a dove between them, to see if it would live,
  u and the rocks took only the ends of its tail.
  i Then they rowed, and the sea threw them back.
  e Athena held off one rock with her hand and pushed the ship on,
  c and the two rocks have never moved since.`,
  "Among her stars is the Carina Nebula. In it is Eta Carinae, whose largest star gives out 5 million times as much light as the sun.");

/* The Argo under sail. The Keel is all that is left of her in the sky. */
export function draw(k) {
  /* The mast, the yard and the sail. */
  k.solid([T("-4,30,3 -4,-40,2.6 -4,-116,1.8")], { deep: 0.3 });
  k.ink(["-4,-114 40,-60 86,-14", "-4,-114 -46,-50 -86,10"], { width: 0.8, even: true });
  k.solid([P("-66,-94! -30,-96 24,-96 58,-94! 62,-70 58,-40 50,-14! 22,-6 -30,-6 -58,-14! -76,-40 -76,-70")], { deep: 1.2, lean: 82 });
  k.ink(["-38,-94 -46,-50 -34,-8", "-10,-95 -12,-50 -8,-7", "20,-95 24,-50 18,-7", "-74,-56 0,-48 60,-56", "-68,-30 0,-22 55,-30"], { width: 0.75 });
  /* A sun on the sail. */
  k.solid(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, x = -6 + Math.cos(a) * 14, y = -52 + Math.sin(a) * 14, c = Math.cos(a), s = Math.sin(a); return [[x - s * 3, y + c * 3], [x + c * 10, y + s * 10], [x + s * 3, y - c * 3]]; }).concat([E(-6, -52, 13, 13)]), { shade: "none", fill: 1.5, deep: 0.2 });
  k.solid([T("-74,-95,2.2 -4,-98,2.8 66,-95,2.2")], { deep: 0.3 }); k.solid([P("-4,-116 14,-120 30,-114! 14,-110 -4,-108")], { shade: "none", deep: 0.3, fill: 1.3 });
  /* The oars, then the hull over them. */
  for (let i = 0; i < 9; i++) { const x = -44 + i * 12; k.solid([T([[x, 34, 1.1], [x - 12, 62, 1.1], [x - 16, 72, 1.2]]), E(x - 19, 79, 2.8, 8, 24)], { deep: 0.2, shade: "none", edge: 0.8 }); }
  k.solid([T("80,20,2 90,46,2 96,66,2"), P("92,58 100,58 106,82 98,86")], { deep: 0.3 });
  k.solid([P("-92,16! -60,20 -20,24 24,24 62,16 82,0 90,-18 86,-32 74,-38! 90,-46 104,-34 104,-10 94,18 74,40 40,54 -6,58 -46,56 -74,50 -112,54! -98,42 -104,30")], { deep: 1, lean: 6 });
  k.ink(["-96,28 -50,34 10,36 60,28 92,-2", "-92,40 -46,46 8,48 60,40 90,14", "-60,26 -20,30 24,30 64,22 88,-6", "88,-40 98,-30 98,-12"], { width: 0.9 });
  /* Shields along the side, and the eye at the bow. */
  for (let i = 0; i < 9; i++) { const x = -48 + i * 12.4, y = 22 + (i < 6 ? i * 0.5 : 2.5 - (i - 5) * 1.6); k.solid([E(x, y, 5.8, 5.8)], { deep: 0.4, fill: 1.4 }); k.dot(x, y, 1.4, 0.9); }
  k.solid([P("-94,34 -86,29 -77,34 -86,39")], { shade: "none", fill: 1.8, deep: 0.1 }); k.dot(-85.6, 34, 2.4, 1, true);
  k.solid([T("-92,18,3 -100,4,3 -98,-10,2.6 -88,-14,1.6")], { deep: 0.3 });
  /* The sea. */
  k.ink(["-126,66 -110,60 -96,68 -80,62 -66,70", "112,74 98,92 80,86 64,94 46,88 28,96 10,90 -8,97 -26,91 -44,98 -62,92 -80,99 -98,93"], { width: 1.1 });
}
