/* The Twins, for Star by Star: its story and its picture. */
import { within, head, fist } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Gem", `
  a Castor and Pollux were the sons of Leda.
  t They sailed with the crew of the ship Argo,
  e and helped to save her when a storm nearly sank her.
  m Sailors in a gale called on the two of them,
  h and saw the brothers fly over the waves with yellow wings,
  i and then the wind fell and the sea was still.
  b Pollux could not die, but his brother could.
  u Castor was killed with a sword in a fight.
  d Pollux was offered a place in heaven,
  z but he asked to share it with his brother,
  g so the two of them take turns there,
  l and both are stars that help a ship in trouble.`,
  "Castor is a double star. The Geminids, one of the best showers of meteors in the year, come from this part of the sky in the middle of December.");

/* The Twins, arm in arm, in the round caps they wear on old coins. */
export function draw(k) {
  const w = within(k, 0, 0, 1, -57.3);
  const man = (x) => {
    const m = w.in(x, 0);
    m.solid([m.T("8,-14,10 9,20,8.4 8,34,7 8,48,7.4 7,66,5 7,78,4.2"), m.P("2,76 12,76 15,82 24,86 27,90! 2,90!")], { deep: 0.8 }); m.solid([m.T("-8,-14,10 -9,18,8.4 -9,34,7 -11,48,7.4 -11,66,5 -11,78,4.2"), m.P("-17,76 -6,76 -5,82 4,87 6,91! -17,91!")], { deep: 0.8 });
    m.ink(["-14,32 -9,29 -4,33", "3,32 8,29 13,33", "-13,38 -9,41 -5,38", "4,38 8,41 12,38", "-10,50 -9,60 -11,70", "9,50 9,60 7,70", "-17,79 -6,79", "-17,82 -5,82", "2,79 12,79", "2,82 14,82", "-16,88 4,88", "3,87.4 25,87.4"], { width: 0.8 });
    m.solid([m.P("-14,-80 -20,-74 -18,-60 -14,-46 -13,-34 -16,-20! 0,-14 16,-20! 13,-34 14,-46 18,-60 20,-74 14,-80 6,-76 -6,-76"), m.T("0,-92,5 0,-78,6")], { deep: 0.9 });
    m.ink(["-14,-64 -6,-58 0,-62 6,-58 14,-64", "0,-62 0,-44", "-9,-50 -4,-48", "4,-48 9,-50"], { width: 0.9 });
    m.solid([m.P("-14,-38 0,-34 14,-38 18,-16 22,4! 14,1 8,8! 0,2 -8,9! -14,1 -22,5! -18,-16")], { deep: 1, lean: 76 }); m.ink(["-11,-30 -15,-10 -17,0", "-4,-30 -6,-10 -7,4", "4,-30 6,-10 7,3", "11,-30 15,-10 17,-1"]); m.solid([m.T("-14,-37,2.4 0,-33,2.6 14,-37,2.4")], { shade: "none", fill: 1.5, deep: 0.2 });
  };
  /* Cloaks behind. */
  w.solid([w.P("-40,-76 -50,-40 -56,0 -62,36! -50,30 -42,40! -34,30 -26,-10 -20,-60")], { deep: 0.9, lean: 80 }); w.ink(["-42,-62 -48,-20 -52,24", "-36,-50 -40,-10 -42,28"]);
  w.solid([w.P("40,-76 52,-44 58,-4 66,34! 54,28 46,38! 38,28 28,-10 20,-60")], { deep: 0.9, lean: 80 }); w.ink(["42,-62 50,-20 56,22", "36,-50 42,-10 46,26"]);
  /* Castor's spear. */
  w.solid([w.T("58,-128,1.4 56,-20,1.7 54,92,1.4")], { deep: 0.2 }); w.solid([w.P("58,-150! 63,-134 58,-124! 53,-134")], { deep: 0.4 });
  /* The arms between them, one behind each neck. */
  w.solid([w.T("6,-72,6.6 -10,-80,5.6 -26,-82,4.6")], { deep: 0.4 });
  man(22); man(-22);
  w.solid([w.T("-6,-72,7 4,-60,6 18,-66,4.8 28,-74,4")], { deep: 0.5 }); fist(w, 31, -76, -30, 0.85);
  /* The outer arms. */
  w.solid([w.T("40,-72,7.4 50,-54,6.4 58,-36,5.2 57,-22,4.2")], { deep: 0.5 }); fist(w, 57, -19, 90, 0.95);
  w.solid([w.T("-39,-72,7.4 -54,-52,6.6 -66,-28,5.4 -78,-4,4.4")], { deep: 0.5 }); fist(w, -80, 1, 110, 1.1); w.ink(["-79,-8 -71,-5", "-77,-13 -69,-10", "-75,-18 -67,-14", "-80,-4 -67,-13", "-60,-42 -56,-34"], { width: 0.8 });
  head(w.in(20, -103, 0.56), { cap: true }); head(w.in(-20, -103, 0.56, 0, true), { cap: true });
}
