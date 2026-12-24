/* The sounds of World by World: few, low, and each for something a word did
   (games/sounds.js, whose top says how a sound is written). A letter alone is
   silent.

     word            a small note at the end of each word, a step up each time
     thing0 to 9     a line is done and its thing is there: a soft chord, each
                     line's a step above the last
     whole           the world is whole: its notes once more, slowly
   The shell makes the sound of a wrong key. */
const NOTES = [147, 165, 196, 220, 247, 294, 330, 392, 440, 494];
export default {
  word: { ms: 150, make: (v) => { v.tone({ from: 247, ms: 140, peak: 0.06 }); } },
  ...Object.fromEntries(NOTES.map((f, i) => [`thing${i}`, { ms: 390, make: (v) => { [1, 1.5, 2.01].forEach((k, n) => v.tone({ from: f * k, ms: 380, peak: 0.2 / (n + 1), at: n * 40 })); } }])),
  whole: { ms: 2200, long: true, make: (v) => { [0, 2, 4, 5, 7, 9].forEach((n, i) => v.tone({ from: NOTES[n], ms: 900, peak: 0.13, at: i * 230 })); } },
};
