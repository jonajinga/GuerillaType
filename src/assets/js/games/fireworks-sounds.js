/* Fireworks' own sounds, in the form of games/sounds.js: a sound's `ms`
   is the longest it may last, `v.tone` and `v.noise` are the two voices,
   and a peak is out of 1. A show can ask for a hundred in a minute, so
   each is soft, and a burst is felt more than heard. */
export default {
  launch: { ms: 300, make: (v) => { v.noise({ band: 1500, ms: 260, peak: 0.1 }); v.tone({ from: 340, to: 900, ms: 280, peak: 0.07 }); } },
  burstSmall: { ms: 220, make: (v) => { v.noise({ low: 1500, ms: 200, peak: 0.24 }); v.tone({ from: 170, to: 80, ms: 150, peak: 0.18 }); } },
  burst: { ms: 320, make: (v) => { v.noise({ low: 1050, ms: 300, peak: 0.32 }); v.tone({ from: 130, to: 58, ms: 230, peak: 0.28 }); } },
  burstLarge: { ms: 390, make: (v) => { v.noise({ low: 720, ms: 380, peak: 0.4 }); v.tone({ from: 105, to: 46, ms: 320, peak: 0.36 }); } },
  crackle: { ms: 380, make: (v) => { for (const at of [0, 60, 105, 170, 215, 290, 340]) v.noise({ band: 4200, ms: 28, peak: 0.13, at }); } },
  /* A rising note for each rocket that joins (games/sounds.js, combo). */
  join: { ms: 260, make: (v) => { v.tone({ from: 392, ms: 240, peak: 0.14, wave: "triangle" }); } },
  dud: { ms: 160, make: (v) => { v.noise({ low: 420, ms: 140, peak: 0.6 }); } },
  /* One low note when a volley is lost. */
  lapse: { ms: 380, make: (v) => { v.tone({ from: 147, to: 131, ms: 360, peak: 0.24, wave: "triangle" }); } },
  salute: { ms: 380, make: (v) => { [0, 90, 180].forEach((at) => v.noise({ low: 1700, ms: 110, peak: 0.24, at })); } },
  setOff: { ms: 395, make: (v) => { v.noise({ low: 560, ms: 390, peak: 0.44 }); v.tone({ from: 90, to: 40, ms: 380, peak: 0.36 }); [392, 494, 587].forEach((from) => v.tone({ from, ms: 340, peak: 0.08, wave: "triangle" })); } },
  shell: { ms: 390, make: (v) => { [523, 659, 988].forEach((from, i) => v.tone({ from, ms: 200, peak: 0.15, wave: "triangle", at: i * 85 })); } },
  finale: { ms: 1600, long: true, make: (v) => { for (let i = 0; i < 16; i++) v.noise({ low: 260 + i * 14, ms: 160, peak: 0.12 + i * 0.018, at: i * 90 }); } },
};
