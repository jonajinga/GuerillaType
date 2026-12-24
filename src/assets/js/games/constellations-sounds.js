/* The sounds of Star by Star: few, low, and each for something a word did
   (games/sounds.js, whose top says how a sound is written). A letter alone is
   silent.

     rise    the first key of a line: a rocket leaves the shore
     word    a small note at the end of each word, a step up each time
     star    a bell for a star, low for a bright one and high for a faint one
             (star0 to star5), under the breath of the burst
     join    the lines join: the figure's own bells, softly, one by one
   The shell makes the sound of a wrong key. */
const bell = (v, f, peak = 0.2, at = 0, ms = 380) => { v.tone({ from: f, ms, peak, at }); v.tone({ from: f * 2.76, ms: Math.min(180, ms), peak: peak * 0.24, at }); };
/* D, F sharp, A, B, D, F sharp: whatever stars come together sound well. */
const NOTES = [294, 370, 440, 494, 587, 740];
export const noteOf = (mag) => Math.max(0, Math.min(5, Math.round(mag * 1.25)));
export default {
  rise: { ms: 390, make: (v) => { v.tone({ from: 120, to: 52, ms: 150, peak: 0.3 }); v.noise({ band: 900, ms: 380, peak: 0.07 }); } },
  word: { ms: 150, make: (v) => { v.tone({ from: 294, ms: 140, peak: 0.07 }); } },
  ...Object.fromEntries(NOTES.map((f, i) => [`star${i}`, { ms: 390, make: (v) => { v.noise({ low: 1200, ms: 190, peak: 0.16 - i * 0.015 }); bell(v, f, 0.24); } }])),
  join: { ms: 1900, long: true, make: (v) => { [0, 2, 4, 3, 5, 4].forEach((n, i) => bell(v, NOTES[n], 0.15, i * 190, 700)); } },
};
