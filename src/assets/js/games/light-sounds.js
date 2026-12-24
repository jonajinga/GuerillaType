/* The sounds of Coming to Light: few, low, and each for something the
   typing did (games/sounds.js, whose top says how a sound is written). A
   letter alone is silent.

     dip     the first key: the sheet goes into its tray
     word    a small drop at the end of each word
     part    a line is done and its part stands clear; `soft` when it does not
     whole   the whole picture is up
   The shell makes the sound of a wrong key. */
const drop = (v, f, peak = 0.16, at = 0, ms = 390) => { v.tone({ from: f, to: f * 0.985, ms, peak, at }); v.tone({ from: f * 2, ms: ms * 0.4, peak: peak * 0.18, at }); };
export default {
  dip: { ms: 400, make: (v) => { v.noise({ low: 420, ms: 400, peak: 0.12 }); v.tone({ from: 150, to: 98, ms: 220, peak: 0.12 }); } },
  word: { ms: 130, make: (v) => { v.tone({ from: 262, to: 247, ms: 120, peak: 0.06 }); } },
  part: { ms: 400, make: (v) => { drop(v, 196, 0.16, 0, 380); drop(v, 294, 0.12, 80, 310); } },
  soft: { ms: 400, make: (v) => { drop(v, 165, 0.12); } },
  whole: { ms: 1900, long: true, make: (v) => { [147, 220, 294, 370].forEach((f, i) => drop(v, f, 0.13, i * 210, 900)); } },
};
