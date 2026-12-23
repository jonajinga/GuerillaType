/* The crew game's sounds, as data in the form of the site's game sounds:
   { ms, long?, make(v) } with v.tone and v.noise. Small, warm, wooden, and
   brassy. Every voice ends inside its sound's `ms`. `putter` is optional:
   nothing plays it unless a person chooses it. */

/* One small bell: a note, a fainter octave, and a brief bright strike. */
const bell = (v, from, ms, peak, at = 0) => {
  v.tone({ from, ms, peak, at });
  v.tone({ from: from * 2, ms: ms * 0.6, peak: peak * 0.3, at });
  v.tone({ from: from * 2.76, ms: ms * 0.3, peak: peak * 0.22, at });
};

export const CREW_SOUNDS = {
  /* A tiny slip of paper. */
  order: { ms: 130, make: (v) => { v.noise({ band: 3400, ms: 45, peak: 0.16 }); v.noise({ band: 2500, ms: 60, peak: 0.13, at: 60 }); } },
  /* A short toot down the speaking tube. */
  call: { ms: 240, make: (v) => { v.tone({ from: 330, to: 349, ms: 220, peak: 0.2, wave: "triangle" }); v.tone({ from: 660, to: 698, ms: 160, peak: 0.07 }); v.noise({ band: 900, ms: 60, peak: 0.08 }); } },
  /* A letter lost to the wind: one soft breath. */
  gap: { ms: 150, make: (v) => { v.noise({ band: 1000, ms: 140, peak: 0.22 }); } },
  /* The toot, muffled. */
  rough: { ms: 240, make: (v) => { v.tone({ from: 320, to: 300, ms: 210, peak: 0.16 }); v.noise({ low: 500, ms: 140, peak: 0.12 }); } },
  /* One small hand bell. */
  ring: { ms: 390, make: (v) => { bell(v, 1047, 380, 0.17); } },
  /* A wooden clack and a puff. The combo raises it. */
  work: { ms: 270, make: (v) => { v.tone({ from: 640, to: 330, ms: 55, peak: 0.26, wave: "triangle" }); v.noise({ band: 1900, ms: 25, peak: 0.16 }); v.noise({ low: 1100, ms: 200, peak: 0.2, at: 60 }); } },
  /* A duller clack. */
  turn: { ms: 90, make: (v) => { v.tone({ from: 320, to: 210, ms: 70, peak: 0.2, wave: "triangle" }); v.noise({ low: 800, ms: 30, peak: 0.12 }); } },
  /* A creak, then a flap of canvas. */
  out: { ms: 390, make: (v) => {
    [0, 34, 64, 90, 112].forEach((at, i) => v.tone({ from: 190 + i * 14, to: 180 + i * 14, ms: 40, peak: 0.13, wave: "triangle", at }));
    v.noise({ low: 750, ms: 110, peak: 0.28, at: 165 });
    v.noise({ low: 550, ms: 120, peak: 0.22, at: 265 });
  } },
  /* All hands: a gust that rises. */
  hands: { ms: 1100, long: true, make: (v) => {
    [380, 480, 620, 800, 1050].forEach((band, i) => v.noise({ band, ms: 420, peak: 0.12 + i * 0.045, at: i * 165 }));
    v.tone({ from: 196, to: 392, ms: 900, peak: 0.07, at: 150 });
  } },
  /* This seat landed the word: a knock and a bright answer. */
  landed: { ms: 210, make: (v) => { v.tone({ from: 587, ms: 90, peak: 0.19, wave: "triangle" }); v.tone({ from: 880, ms: 140, peak: 0.17, at: 65 }); } },
  /* The crew in step: three small bells together. */
  step: { ms: 390, make: (v) => { bell(v, 784, 380, 0.1); bell(v, 988, 360, 0.09, 18); bell(v, 1175, 340, 0.08, 36); } },
  /* Fog: a low soft pad. */
  fog: { ms: 1800, long: true, make: (v) => {
    [0, 280, 560].forEach((at) => { v.tone({ from: 147, to: 144, ms: 1200, peak: 0.1, at }); v.tone({ from: 221, to: 218, ms: 1100, peak: 0.055, wave: "triangle", at: at + 90 }); });
    v.noise({ low: 320, ms: 1500, peak: 0.1, at: 100 });
  } },
  /* A control blown to another panel: a flutter. */
  swap: { ms: 340, make: (v) => {
    for (let i = 0; i < 6; i++) v.noise({ band: i % 2 ? 2100 : 1400, ms: 40, peak: 0.19 - i * 0.012, at: i * 48 });
    v.tone({ from: 390, to: 620, ms: 280, peak: 0.07, at: 30 });
  } },
  /* A leg made: a bell, then a chord that settles. */
  leg: { ms: 1400, long: true, make: (v) => {
    bell(v, 1047, 500, 0.14);
    [262, 330, 392].forEach((from, i) => v.tone({ from, ms: 1050 - i * 40, peak: 0.11, wave: "triangle", at: 260 + i * 40 }));
  } },
  /* The run made: the fullest sound here, still modest. */
  made: { ms: 2400, long: true, make: (v) => {
    [523, 659, 784, 1047].forEach((from, i) => bell(v, from, 520, 0.13, i * 170));
    [262, 392, 523].forEach((from, i) => v.tone({ from, ms: 1500, peak: 0.1, wave: "triangle", at: 700 + i * 30 }));
    bell(v, 1319, 800, 0.1, 900);
    bell(v, 1047, 900, 0.08, 1350);
    v.noise({ band: 2600, ms: 700, peak: 0.05, at: 900 });
  } },
  /* The ship settles into the treetops: a slow soft descent and a rustle. */
  lost: { ms: 2200, long: true, make: (v) => {
    [330, 294, 247, 196].forEach((from, i) => v.tone({ from, to: from * 0.94, ms: 700, peak: 0.14, at: i * 300 }));
    [1300, 1420, 1500, 1640, 1760].forEach((at, i) => v.noise({ band: i % 2 ? 1700 : 1200, ms: 260, peak: 0.13 - i * 0.015, at }));
    v.noise({ low: 500, ms: 600, peak: 0.1, at: 1500 });
  } },
  /* Optional: a very quiet engine putter that loops every 2 s. */
  putter: { ms: 2000, long: true, make: (v) => {
    for (let i = 0; i < 8; i++) {
      const at = i * 250;
      v.tone({ from: i % 2 ? 92 : 104, to: 68, ms: 110, peak: 0.075, at });
      v.noise({ low: 380, ms: 80, peak: 0.06, at });
    }
  } },
};

export default CREW_SOUNDS;
