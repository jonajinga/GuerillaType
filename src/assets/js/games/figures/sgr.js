/* The Archer, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { within, head, fist, hoofAt } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Sgr", `
  g The Archer is half man and half horse.
  d The middle of his bow is an orange star,
  e and the south end of it is the brightest star he has.
  l He aims his arrow at Antares, the heart of the Scorpion.
  f He is older than the Greeks. On the Euphrates,
  s long before them, he was called the Strong One
  t and the Giant King of War.
  z Far beyond his stars is the crowded middle of our galaxy.`,
  "In August, look here with binoculars for the Lagoon Nebula, a cloud where new stars are being made.");

/* The horse half of a centaur, its chest at the middle, facing right. */
export function draw(k) {
  const fur = { shade: "fur", lean: 14 };
  k.solid([P("-150,84 -166,78 -182,88 -190,108 -186,132! -180,118 -176,138! -168,120 -160,128! -156,108")], { deep: 0.6, lean: 100 }); k.ink(["-156,88 -174,96 -182,118", "-154,94 -168,104 -172,126"]);
  k.solid([T("-52,82,13 -28,96,8.4 -6,86,6.4 6,102,5 10,112,4.4")], { ...fur, far: true }); hoofAt(k, 12, 116, -14);
  k.solid([T("-130,108,17 -108,134,10 -118,152,6.6 -104,170,5")], { ...fur, far: true }); hoofAt(k, -102, 174, -10);
  k.solid([P("-82,42 -104,58 -128,66 -148,78 -158,98 -150,120 -130,130 -104,120 -82,112 -58,106 -42,90 -36,66 -42,46"), T("-60,82,15 -36,72,9.6 -10,64,7 -2,82,5.4 -4,94,4.6"), T("-136,108,19 -128,138,12 -146,156,7.4 -140,176,5.6 -136,182,4.8")], fur); hoofAt(k, -4, 98, 10); hoofAt(k, -134, 186, 0);
  k.ink(["-56,94 -70,96 -84,92", "-122,80 -134,96 -130,116", "-94,104 -78,108", "-40,78 -30,80", "-20,60 -12,62", "-142,146 -136,152", "-100,66 -90,82 -90,98"]);
  /* The far arm, and the bow in its hand. */
  k.solid([T("-34,-22,8.6 -10,-20,7.4 18,-10,6 40,-3,4.6")], { deep: 0.5 }); k.ink(["-12,-24 -6,-17", "10,-10 26,-4"], { width: 0.8 });
  k.solid([T("18,-84,1.8 22,-74,2.8 30,-62,3.8 43,-40,4.4 50,-18,4.2 50,-1,4.6 51,18,4.2 49,42,4.4 38,64,3.8 30,76,2.8 24,86,1.8")], { deep: 0.6, lean: 90 }); k.ink(["31,-58 44,-34 49,-12", "50,12 48,38 38,60"], { width: 0.7 }); k.solid([T("49,-9,4.6 50,-1,5 50.6,8,4.6")], { shade: "none", fill: 1.6, deep: 0.2 });
  /* The body. */
  k.solid([P("-66,-32 -82,-26 -90,-10 -84,14 -80,34 -82,50! -58,58 -36,50! -32,34 -28,14 -22,-8 -26,-26 -40,-32"), T("-49,-62,7.2 -51,-46,7.6 -52,-30,9.4")], { deep: 1 });
  k.ink(["-74,-10 -62,-2 -52,-6 -40,-2 -30,-10", "-52,-6 -54,20 -56,42", "-72,12 -64,16", "-46,16 -38,12", "-70,28 -62,30", "-48,30 -40,28", "-66,-26 -52,-20 -38,-26"]);
  k.solid([P("-86,40 -58,48 -32,40 -32,58! -42,56 -46,66! -56,58 -64,68! -72,58 -84,64!")], { deep: 0.7, lean: 80 }); k.ink(["-76,48 -78,58", "-64,50 -64,62", "-52,50 -54,60", "-42,46 -42,56"], { width: 0.8 });
  /* The quiver's strap, the head. */
  k.solid([T("-34,-28,1.8 -58,6,2 -80,34,1.8")], { shade: "none", fill: 1.4, deep: 0.2 });
  head(within(k, -48, -76, 0.78, 4), { beard: false }); k.solid([T("-61,-83,1.8 -52,-88,2 -38,-85,1.8")], { shade: "none", fill: 1.5, deep: 0.2 }); k.solid([T("-61,-83,1.6 -74,-80,1.8 -86,-86,1.2")], { shade: "none", fill: 1.5, deep: 0.2 }); k.solid([T("-61,-83,1.6 -72,-73,1.8 -84,-74,1.2")], { shade: "none", fill: 1.5, deep: 0.2 });
  /* The string, the arrow, the arm that draws them. */
  k.ink([[[18, -84], [-5, -63], [-28, -41]], [[-28, -41], [-2, 22], [24, 86]]], { width: 0.7, even: true });
  k.solid([T("-60,-52,1.3 18,-20,1.4 88,8,1.3")], { deep: 0.2 }); k.solid([P("104,15! 84,14! 88,8! 88,0!")], { deep: 0.4, fill: 1.4 }); for (const o of [0, 6, 12]) k.ink([`${-60 + o},${-52 + o * 0.4} ${-68 + o},${-62 + o * 0.4}`, `${-60 + o},${-52 + o * 0.4} ${-70 + o},${-48 + o * 0.4}`], { width: 1.3 });
  k.solid([T("-78,-20,9.4 -88,-24,8.6 -95,-32,7.4 -74,-40,6.2 -50,-43,5 -36,-42,4.4")], { deep: 0.6 }); k.ink(["-98,-28 -92,-22", "-84,-34 -70,-36"], { width: 0.8 }); fist(k, -30, -41, 0, 1.05); fist(k, 49, -1, 0, 1.1);
}
