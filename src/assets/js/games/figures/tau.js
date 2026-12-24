/* The Bull, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { curls } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Tau", `
  a Aldebaran, the follower, comes after the Pleiades.
  e Near it is Ain, the Arabic word for an eye.
  g Jupiter took the shape of a bull as white as snow.
  d Europa, a king's daughter, hung flowers on his horns,
  l and when she sat on his back, he walked into the sea.
  z He carried her far out, and she held on by a horn.
  b El Nath, the butting one, is the tip of the other horn.`,
  "In 1054, astronomers in China saw what looked like a new star by the southern horn. For nearly a month it showed in the daytime. What is left of it is the Crab Nebula.");

/* The Bull, as he walks into the sea, a wave already behind him, with Europa's garland on his horns. His face looks out between
   the two eyes, Aldebaran and Ain. */
export function draw(k) {
  const q = (s, t) => `${(26.5 + s * 0.81 - t * 0.585).toFixed(1)},${(21.5 + s * 0.585 + t * 0.81).toFixed(1)}`;
  k.solid([T("104,52,19 112,76,12.5 106,92,8.6 108,110,7 107,122,6"), P("99,119 116,119 119,131! 97,131!")], { deep: 1, lean: 70 });
  k.solid([P("20,-4 34,-26 52,-46 74,-60 98,-58 120,-50 142,-49 158,-38 167,-18 168,6 162,32 150,54 128,66 108,74 92,84 76,78 62,62 50,46 36,34 24,18"), T("82,58,18 70,78,13 54,86,9.4 42,94,7.4 42,106,6.2 48,117,5.6"), P("41,113 55,113 60,125! 38,125!")], { shade: "fur", lean: 24, deep: 0.9 });
  k.ink(["60,-46 70,-30 72,-8 64,14", "84,-52 92,-30 92,-6 84,18", "110,-46 116,-20 112,8 102,30", "60,34 74,42 92,40", "66,48 78,54 90,52", "96,66 90,50 96,34", "56,80 64,86 72,84", "44,98 50,100", "140,-40 152,-22 154,4 146,28", "120,30 130,40 144,42"]);
  /* The tail, thrown up. */
  k.solid([T("158,-34,3.6 172,-44,3 182,-58,2.6 180,-74,2.4 170,-80,2.2"), P("172,-76 164,-76 156,-84 150,-96! 162,-94 172,-90 178,-82")], { shade: "fur", lean: 60, deep: 0.4 });
  /* The curls between the shoulders. */
  k.ink(curls([[40, -26], [56, -42], [74, -52], [92, -52]], 7, 6), { width: 0.85 });
  /* The sea he walks into, or out of. */
  k.solid([P("112,82 122,62 132,42 150,28 172,28 184,42 178,56 164,56 160,46 168,42! 154,42 148,56 158,70 180,72 198,58 204,76 192,92 160,98 128,94")], { shade: "none", fill: 0.55 });
  k.ink(["124,80 144,87 170,86 196,74", "130,68 136,50 152,38", "176,34 180,42 175,50", "64,104 76,100 88,104 100,100", "120,104 134,98 148,104 162,98 176,102", "18,130 34,125 50,131 66,126 82,132 98,127 114,133 130,127 148,132", "40,139 56,135 72,140 88,135 104,140"]);
  /* Horns: each ends at its star. */
  k.solid([T("21,6,6.6 10,-12,6 -12,-25,4.9 -37,-38,3.3 -59,-58,1.5 -62,-62,.8")], { shade: "hatch", lean: 60, deep: 0.5 });
  k.solid([T("10,19,6.6 -8,29,6 -34,29,4.9 -60,15,3.3 -82,-6,1.5 -85,-10,.8")], { shade: "hatch", lean: 60, deep: 0.5 });
  k.ink(["12,-4 6,-14", "4,-12 0,-20", "-6,-17 -9,-25", "2,22 -2,31", "-8,24 -11,33", "-20,25 -22,34"], { width: 0.9 });
  /* Ears, and the face. */
  k.solid([P(`${q(-10, -13)} ${q(-17, -24)} ${q(-14, -36)}! ${q(-4, -30)} ${q(-2, -15)}`), P(`${q(-10, 13)} ${q(-17, 24)} ${q(-14, 36)}! ${q(-4, 30)} ${q(-2, 15)}`)], { deep: 0.8 });
  k.ink([`${q(-9, -17)} ${q(-11, -30)}`, `${q(-9, 17)} ${q(-11, 30)}`]);
  k.solid([P(`${q(-19, 0)} ${q(-18, -11)} ${q(-10, -16)} ${q(2, -15.5)} ${q(14, -10.5)} ${q(24, -9)} ${q(33, -11)} ${q(40, -6)} ${q(42, 0)} ${q(40, 6)} ${q(33, 11)} ${q(24, 9)} ${q(14, 10.5)} ${q(2, 15.5)} ${q(-10, 16)} ${q(-18, 11)}`)], { shade: "fur", lean: 36, deep: 0.5 });
  k.ink(curls([[14, 6], [12, 12], [8, 18]], 4, 5.2), { width: 0.85 });
  k.ink([`${q(-3, -17)} ${q(-4, -11)} ${q(0, -7)}`, `${q(-3, 17)} ${q(-4, 11)} ${q(0, 7)}`, `${q(3, -14)} ${q(4, -10)} ${q(1, -7)}`, `${q(3, 14)} ${q(4, 10)} ${q(1, 7)}`, `${q(6, -5)} ${q(18, -4)} ${q(27, -6)}`, `${q(6, 5)} ${q(18, 4)} ${q(27, 6)}`, `${q(30, -8)} ${q(33, -6)} ${q(33, -3)}`, `${q(30, 8)} ${q(33, 6)} ${q(33, 3)}`, `${q(38, -7)} ${q(37, 0)} ${q(38, 7)}`, `${q(36, 0)} ${q(38, 0)}`]);
  k.dot(+q(32.5, -5).split(",")[0], +q(32.5, -5).split(",")[1], 1.5, 0.9); k.dot(+q(32.5, 5).split(",")[0], +q(32.5, 5).split(",")[1], 1.5, 0.9);
  /* The garland. */
  k.ink(["-4,-20 -14,-6 -16,10 -10,27"], { width: 1.1 });
  for (const [x, y] of [[-8, -15], [-14, -5], [-17, 5], [-15, 16]]) { k.solid([0, 1, 2, 3, 4].map((i) => E(x + Math.cos(i * 1.257) * 3, y + Math.sin(i * 1.257) * 3, 2.5, 2.1, i * 72)), { shade: "none", fill: 0.95 }); k.dot(x, y, 1.2, 0.9); }
}
