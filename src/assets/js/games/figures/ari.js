/* The Ram, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { curls, hoofAt } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Ari", `
  41 Phrixus and Helle fled from Ino, their stepmother,
  a on a ram whose wool was gold.
  b Helle fell into the sea, and it was named for her.
  g When the ram reached the shore, it became these stars.`,
  "The sea where she fell was the Hellespont. The golden fleece was hung in a grove, and the crew of the Argo set out to find it.");

/* The Ram with the golden wool, swimming. */
export function draw(k) {
  const fur = { shade: "fur", lean: 24 };
  k.solid([T("0,40,13 18,64,8.6 42,68,6 54,84,4.6")], { ...fur, far: true }); k.solid([T("-74,26,15 -92,50,8.6 -86,68,6 -102,84,4.6")], { ...fur, far: true }); hoofAt(k, 57, 88, -36); hoofAt(k, -105, 88, 30);
  k.solid([T("-92,-44,8 -108,-40,8 -118,-26,7 -120,-12,5")], { deep: 0.6, shade: "none" }); k.ink(curls([[-94, -44], [-108, -38], [-118, -24]], 5, 4.6), { width: 0.8 });
  k.solid([T("8,36,15 22,60,10 52,58,6.8 72,72,5.4 78,78,4.6"), T("-64,26,18 -74,54,11 -58,72,7 -68,90,5.2 -66,96,4.6")], fur); hoofAt(k, 80, 82, -36); hoofAt(k, -66, 99, 0);
  /* The wool. */
  const edge = [[-96, -48], [-76, -58], [-52, -52], [-28, -46], [-4, -44], [20, -36], [38, -18], [44, 6], [40, 30], [24, 48], [0, 54], [-28, 54], [-54, 52], [-80, 44], [-98, 24], [-106, -4], [-106, -30]];
  k.solid([...edge.map(([x, y]) => E(x, y, 13, 12)), P(edge.map((p) => p.join(",")).join(" "))], { deep: 1.2, lean: 30 });
  const rows = [[[-90, -40], [-40, -40], [20, -24]], [[-94, -18], [-36, -18], [28, -4]], [[-92, 4], [-34, 2], [28, 16]], [[-84, 26], [-34, 24], [20, 34]], [[-66, 44], [-30, 44], [4, 46]]]; rows.forEach((r, i) => k.ink(curls(r, 10 - (i % 2), 6.2), { width: 0.85 }));
  /* The head, with its nose at the last star. */
  k.solid([P("40,18 26,24 22,34! 38,34 48,28")], { deep: 0.5 });
  k.solid([P("34,-6 44,-12 56,-8 66,4 76,20 88,36 98,50 98,60 90,66 80,64 70,56 58,48 44,38 34,22")], { ...fur, lean: 48, deep: 0.6 });
  k.ink(["66,18 70,14 75,18 71,21 66,18", "64,13 70,10 76,14", "92,52 95,50 96,54", "96,59 88,58 82,54", "56,40 66,46 74,54", "80,34 74,36"], { width: 1 }); k.dot(70.6, 17.6, 1.5);
  /* The horn, once and a half round. */
  const horn = Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = -1.25 - t * 7.4, r = 25 * (1 - t * 0.78); return [39 + Math.cos(a) * r * 0.98, 14 + Math.sin(a) * r, 8.6 * (1 - t * 0.8)]; }); k.solid([T(horn)], { deep: 0.6, lean: 100 });
  k.ink(horn.slice(1, 18).map(([x, y, r], i) => { const [u, v] = horn[i + 2], l = Math.hypot(u - x, v - y) || 1, nx = -(v - y) / l, ny = (u - x) / l; return `${x + nx * r * 0.86},${y + ny * r * 0.86} ${x + (u - x) * 0.4},${y + (v - y) * 0.4} ${x - nx * r * 0.86},${y - ny * r * 0.86}`; }), { width: 0.8 });
  const wave = (y, a, b) => Array.from({ length: 49 }, (_, i) => { const x = a + ((b - a) * i) / 48; return [x, y - Math.abs(Math.sin(x / 9.5)) * 5 + Math.sin(x / 31) * 2]; }); k.ink([wave(106, -126, 112), wave(114, -100, 92), wave(121, -66, 60)], { width: 1.05 });
}
