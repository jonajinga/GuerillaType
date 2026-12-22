/* Keep the Fire's own sounds, in the form of games/sounds.js. They keep
   low, as the wood is quiet; the fire's crackle is the quietest. */
export default {
  spark: { ms: 200, make: (v) => { v.noise({ band: 2200, ms: 110, peak: 0.12 }); v.tone({ from: 720, to: 380, ms: 150, peak: 0.14, wave: "triangle" }); } },
  scatter: { ms: 260, make: (v) => { v.noise({ low: 1500, ms: 190, peak: 0.24 }); v.tone({ from: 260, to: 130, ms: 210, peak: 0.2 }); } },
  gnat: { ms: 110, make: (v) => { v.tone({ from: 1150, to: 860, ms: 85, peak: 0.13, wave: "triangle" }); } },
  logLost: { ms: 395, make: (v) => { v.noise({ low: 480, ms: 330, peak: 0.36 }); v.tone({ from: 175, to: 82, ms: 380, peak: 0.32, wave: "triangle" }); } },
  upgrade: { ms: 380, make: (v) => { [440, 554, 659].forEach((from, i) => v.tone({ from, ms: 190, peak: 0.16, wave: "triangle", at: i * 85 })); } },
  flare: { ms: 395, make: (v) => { v.noise({ band: 900, ms: 380, peak: 0.28 }); v.tone({ from: 210, to: 760, ms: 360, peak: 0.18 }); } },
  elder: { ms: 1100, long: true, make: (v) => { v.tone({ from: 116, to: 98, ms: 1000, peak: 0.3, wave: "triangle" }); v.tone({ from: 174, to: 147, ms: 900, peak: 0.14, wave: "triangle", at: 90 }); v.noise({ low: 260, ms: 900, peak: 0.16 }); } },
  dawn: { ms: 1500, long: true, make: (v) => { [294, 370, 440, 587].forEach((from, i) => v.tone({ from, ms: 1500 - i * 220 - 40, peak: 0.13, at: i * 220 })); } },
  crackle: { ms: 240, make: (v) => { for (const at of [0, 45, 130, 190]) v.noise({ band: 2600, ms: 24, peak: 0.2, at }); } },
};
