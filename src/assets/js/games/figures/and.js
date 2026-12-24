/* Andromeda, for Star by Star: its story and its picture. */
import { E } from "../constellations-draw.js";
import { within, head } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("And", `
  a Alpheratz is the head of Andromeda, the woman in chains.
  d Her mother boasted that she was lovelier than the sea nymphs,
  b and so the daughter was chained to a rock for a sea monster.
  g Perseus saw her from the air, and almost forgot to fly.
  m He killed the monster with his sword, and they were married.
  n Among her stars is the nearest large galaxy to our own.`,
  "Away from city lights, you can see the Andromeda Galaxy without a telescope. It is 2.5 million light-years from here. November is the best month to look for it.");

/* Andromeda, chained by the wrists between two rocks. */
export function draw(k) {
  const w = within(k, -13, 7, 1, 120.9);
  const rock = (r) => { r.solid([r.P("-20,22! -24,4 -14,-6! -10,-20 4,-24! 12,-10 22,-6! 24,12 18,24! 0,20")], { deep: 1.2, lean: 60 }); r.ink(["-12,-4 -4,4 -8,18", "4,-20 6,-6 14,2", "-2,6 8,10 10,20"], { width: 0.8 }); };
  rock(w.in(-60, 34, 0.9)); rock(w.in(62, -146, 0.9, 170));
  const h = w.in(-9, -104, 0.62, -5);
  /* The feet, and the gown in its folds. */
  w.solid([w.P("-19,78 -8,78 -7,90 -12,99 -22,100! -20,92")], { deep: 0.3 }); w.solid([w.P("4,78 14,78 16,90 24,97! 10,99 5,92")], { deep: 0.3 });
  w.solid([w.T("21,-73,6.4 38,-82,5.4 45,-98,4.6 48,-116,3.6")], { deep: 0.4 });
  w.solid([w.T("-20,-74,6.6 -34,-56,5.6 -41,-36,4.8 -48,-12,3.6")], { deep: 0.4 });
  w.solid([w.P("-14,-84 -23,-76 -20,-58 -14,-40 -18,-22 -22,0 -26,30 -30,62 -36,86! -24,82 -14,88! -4,82 8,88! 20,82 32,86! 27,52 24,22 21,0 17,-22 13,-40 20,-58 24,-76 14,-84 6,-78 -6,-78"), w.T("-3,-92,5.4 -2,-78,6.4")], { deep: 1.1, lean: 80 });
  w.ink(["-18,-68 -8,-56 2,-52", "20,-68 12,-56 2,-52", "-16,-24 -20,8 -26,44 -30,76", "-8,-28 -8,10 -14,46 -16,80", "2,-28 4,14 -2,50 -4,78", "10,-28 14,12 10,48 9,80", "16,-20 20,20 20,52 22,76", "-14,-44 -10,-48 -6,-46", "14,-44 10,-48 6,-46"]);
  w.solid([w.T("-15,-38,2.6 0,-34,2.8 14,-38,2.6")], { shade: "none", fill: 1.5, deep: 0.2 }); w.ink(["-3,-34 -7,-16 -6,2", "1,-34 1,-18 5,-4"], { width: 0.9 });
  head(h, { hair: "long" });
  for (const [x, y, t] of [[-49, -7, 100], [48.6, -120, -84]]) { const a = w.in(x, y, 0.8, t); a.solid([a.E(0, 0, 5.4, 4.2), a.T("3,-2,1.8 9,-2.4,1.5"), a.T("3,.6,1.8 10,.8,1.5"), a.T("3,3,1.7 8.6,3.6,1.4")], { deep: 0.3 }); }
  w.solid([w.T("-51,-19,2 -42,-16,2")], { shade: "none", fill: 1.5, deep: 0.2 }); w.solid([w.T("43,-110,2 52,-109,2")], { shade: "none", fill: 1.5, deep: 0.2 });
  const link = (x, y, u, v) => { const n = Math.round(Math.hypot(u - x, v - y) / 5.6), t = (Math.atan2(v - y, u - x) * 180) / Math.PI; for (let i = 0; i <= n; i++) w.ink([E(x + ((u - x) * i) / n, y + ((v - y) * i) / n, 3.8, i % 2 ? 0.9 : 2.3, t)], { width: 0.9, even: true }); };
  link(-52, -18, -62, 24); link(51, -110, 62, -132);
}
