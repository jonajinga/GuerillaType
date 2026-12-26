/* The Fishes, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { within } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Psc", `
  t Venus was running from the terrible Typhon,
  u in the days when Jupiter took up arms for heaven.
  f Her small son Cupid went with her.
  h They came to the river Euphrates,
  o and sat down at the edge of the water.
  a Poplars and reeds grew along the bank,
  n and there were willows that might hide them.
  m While she hid, the wind roared in the trees.
  z She turned pale with fear.
  e She thought that the enemy had come.
  d She held her son to her breast,
  i and called to the nymphs to help two gods.
  q At once she jumped.
  g Two fishes came up under them,
  k and held them up on their backs.
  l For that the two fishes were given their stars.`,
  "In the Fishes is Messier 74, a spiral galaxy seen face on. It is about 32 million light-years away, and one of the hardest things on Messier's list to see.");

/* Two fishes, and the cord that ties them tail to tail. */
export function draw(k) {
  const cord = "-37,-14,1.7 -44,-4,1.7 -52,4,1.7 -58,16,1.7 -68,30,1.7 -80,46,1.8 -86,55,2 -74,52,1.7 -62,43,1.7 -48,39,1.7 -34,34,1.7 -20,34,1.7 -4,35,1.7 14,40,1.7 30,43,1.7 42,43,1.7";
  k.solid([T(cord)], { shade: "none", fill: 1.5, deep: 0.1 });
  k.solid([T("-86,55,2.4 -98,64,2 -104,76,0.8"), T("-86,55,2.4 -86,70,2 -92,82,0.8")], { shade: "none", fill: 1.5, deep: 0.1 }); k.solid([E(-86, 54, 5.6)], { shade: "none", fill: 1.6, deep: 0.2 });
  const fish = (h) => {
    h.solid([h.P("-32,-2 -44,-14 -60,-22! -54,-8 -52,0 -54,8 -60,22! -44,14 -32,4")], { deep: 0.6, lean: 0 }); h.ink(["-36,-3 -46,-10 -56,-18", "-38,0 -50,0", "-36,4 -46,10 -56,18"], { width: 0.8 });
    h.solid([h.P("-14,-14 -8,-30! 2,-28 14,-24! 20,-14 6,-10"), h.P("-16,13 -22,26! -8,22 0,14"), h.P("10,15 6,28! 20,24 22,14")], { deep: 0.5, lean: 80 }); h.ink(["-6,-26 -6,-15", "4,-25 4,-15", "13,-21 13,-14", "-18,22 -10,14", "9,25 14,15"], { width: 0.8 });
    h.solid([h.P("-36,0 -22,-10 0,-18 22,-17 38,-9 48,0 40,8 24,16 2,18 -20,11")], { deep: 0.9, lean: 30 });
    /* Scales, in rows, behind the gill. */
    h.ink([-24, -15, -6, 3, 12].flatMap((x, i) => { const w = [5, 9, 13, 14, 13][i], n = [2, 3, 5, 5, 5][i]; return Array.from({ length: n }, (_, j) => { const y = -w + ((j + 0.5) * 2 * w) / n, q = w / n; return `${x - 3},${(y - q).toFixed(1)} ${x + 2.6},${y.toFixed(1)} ${x - 3},${(y + q).toFixed(1)}`; }); }), { width: 0.7, alpha: 0.85 });
    h.ink(["22,-15 17,-6 17,5 22,14", "47,2 42,4 38,3", "-34,0 -28,0"], { width: 0.95 }); h.solid([h.P("14,2 2,4 -6,10! 4,12 14,9")], { deep: 0.4, shade: "none", fill: 1.2 }); h.dot(33, -4, 2.8); h.dot(33.6, -4, 1.2, 1, true);
  };
  fish(within(k, -34, -49, 0.86, -78)); fish(within(k, 78, 48, 0.9, 6));
  k.ink(["2,-60 14,-66 24,-58 36,-64 48,-56", "24,-24 36,-30 46,-22 58,-28", "-8,2 4,-4 14,4 26,-2", "8,78 20,72 30,80 42,74"], { width: 1 });
}
