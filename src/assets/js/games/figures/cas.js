/* Cassiopeia, for Star by Star: its story and its picture. */
import { E } from "../constellations-draw.js";
import { within, head, fist } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cas", `
  b Queen Cassiopeia sits in her chair among the stars.
  a Schedar, named from the Arabic, is the star at her breast.
  g She had called herself more beautiful than the sea nymphs,
  d so they chose this place for her, close to the pole,
  e where she must go around it with her head down.`,
  "Her five stars make a W when she is below the pole, and an M when she is above it. In 1572 a new star appeared near them, so bright that it was seen in full daylight.");

/* Cassiopeia on her chair, with a mirror. */
export function draw(k) {
  const w = within(k, 2, -3, 1, 151);
  /* The chair: its back leans out, and its legs are curved. */
  w.solid([w.T("-26,22,4 -30,44,4 -40,70,3.6 -54,94,3.2")], { deep: 0.5 }); w.solid([w.T("40,24,4 40,46,3.8 34,70,3.4 24,94,3")], { deep: 0.5, far: true });
  w.solid([w.T("-24,24,4.4 -34,2,4.2 -46,-26,4 -66,-54,4.4")], { deep: 0.5 }); w.solid([w.P("-60,-68 -76,-58 -72,-46 -56,-28! -50,-32 -56,-46")], { deep: 0.6 });
  w.solid([w.T("-30,24,4.6 6,26,5 44,24,4.4")], { deep: 0.4 }); w.ink(["-26,23 6,25 42,23"], { width: 0.7 });
  w.solid([w.P("-28,18 -8,12 20,12 40,14 42,20 6,22 -28,22")], { shade: "none", fill: 1.3 });
  /* The far arm, with the mirror. */
  w.solid([w.T("10,-72,7 28,-56,6 42,-62,5 50,-76,3.8")], { deep: 0.4 });
  w.solid([w.T("52,-76,1.8 57,-92,2")], { deep: 0.3 }); w.solid([w.E(61, -106, 11, 14, 16)], { deep: 0.3, shade: "none", fill: 1.4 }); w.ink([E(61, -106, 7.6, 10.4, 16), "56,-104 62,-112", "59,-100 66,-109"], { width: 0.8, even: true });
  /* Feet, gown, body. */
  w.solid([w.P("44,80 56,80 60,86 74,90 78,95! 46,95!")], { deep: 0.3 }); w.solid([w.T("56,94,3.4 80,95,3.2 34,95,3.2")], { deep: 0.4 });
  w.solid([w.P("-14,-82 -20,-72 -16,-54 -13,-36 -18,-14 -24,6 -18,18! 6,22 28,28 32,50 34,70 34,88! 44,84 52,89! 60,84 66,86! 62,58 60,34 56,14 44,6 26,2 14,-6 11,-22 11,-38 17,-54 18,-72 12,-82 6,-78 -6,-78"), w.T("-1,-92,5.6 0,-78,6.6")], { deep: 1.1, lean: 70 });
  w.ink(["-16,-66 -6,-54 2,-52", "16,-68 10,-56 2,-52", "-12,-28 -14,-8 -16,8", "-4,-28 -2,-6 10,6 28,10", "4,-28 8,-10 20,2 40,10", "-12,12 10,12 34,20 40,40 42,80", "50,16 52,44 54,82", "44,16 46,40 48,82", "56,30 60,54 62,82"]);
  w.solid([w.T("-14,-36,2.6 0,-32,2.8 12,-36,2.6")], { shade: "none", fill: 1.5, deep: 0.2 });
  /* The near arm rests on her knee. */
  w.solid([w.T("-14,-72,7.4 -20,-46,6.4 -8,-20,5.4 14,-4,4.4 26,2,3.6")], { deep: 0.5 }); w.ink(["-24,-50 -20,-42 -14,-36"], { width: 0.8 }); fist(w, 28, 3, 20, 0.9); fist(w, 50, -76, -80, 0.85); w.solid([w.T("8,-10,2 14,1,2")], { shade: "none", fill: 1.5, deep: 0.2 });
  head(w.in(2, -109, 0.64), { hair: "long", band: true });
  w.dot(-6, -82, 1); w.dot(0, -80, 1.2); w.dot(6, -82, 1);
}
