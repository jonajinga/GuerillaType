/* Keep the Fire's own sounds, in the form of games/sounds.js. They keep
   low, as the wood is quiet; the fire's crackle is the quietest. */
export default {
  spark: { ms: 200, make: (v) => { v.noise({ band: 2200, ms: 110, peak: 0.12 }); v.tone({ from: 720, to: 380, ms: 150, peak: 0.14, wave: "triangle" }); } },
  /* With the music: a key is a note of its chord, and a word done its root.
     Both are written on A and moved to the note (`shift`). */
  note: { ms: 270, make: (v) => { v.tone({ from: 440, ms: 260, peak: 0.15, wave: "triangle" }); v.tone({ from: 880, ms: 90, peak: 0.035 }); } },
  root: { ms: 320, make: (v) => { v.tone({ from: 440, ms: 310, peak: 0.16, wave: "triangle" }); } },
  scatter: { ms: 260, make: (v) => { v.noise({ low: 1500, ms: 190, peak: 0.24 }); v.tone({ from: 260, to: 130, ms: 210, peak: 0.2 }); } },
  gnat: { ms: 110, make: (v) => { v.tone({ from: 1150, to: 860, ms: 85, peak: 0.13, wave: "triangle" }); } },
  logLost: { ms: 395, make: (v) => { v.noise({ low: 480, ms: 330, peak: 0.36 }); v.tone({ from: 175, to: 82, ms: 380, peak: 0.32, wave: "triangle" }); } },
  upgrade: { ms: 380, make: (v) => { [440, 554, 659].forEach((from, i) => v.tone({ from, ms: 190, peak: 0.16, wave: "triangle", at: i * 85 })); } },
  /* A card taken at a fire kept by several: low, and its own. */
  card: { ms: 420, make: (v) => { v.tone({ from: 196, to: 247, ms: 300, peak: 0.13, wave: "triangle" }); v.tone({ from: 294, ms: 220, peak: 0.07, wave: "triangle", at: 150 }); v.noise({ low: 700, ms: 150, peak: 0.07, at: 30 }); } },
  flare: { ms: 395, make: (v) => { v.noise({ band: 900, ms: 380, peak: 0.28 }); v.tone({ from: 210, to: 760, ms: 360, peak: 0.18 }); } },
  elder: { ms: 1100, long: true, make: (v) => { v.tone({ from: 116, to: 98, ms: 1000, peak: 0.3, wave: "triangle" }); v.tone({ from: 174, to: 147, ms: 900, peak: 0.14, wave: "triangle", at: 90 }); v.noise({ low: 260, ms: 900, peak: 0.16 }); } },
  dawn: { ms: 1500, long: true, make: (v) => { [294, 370, 440, 587].forEach((from, i) => v.tone({ from, ms: 1500 - i * 220 - 40, peak: 0.13, at: i * 220 })); } },
  /* Each fire has a crackle and a spark of its own; nothing else differs. Copper zips, driftwood ticks like glass, charcoal rings. */
  "crackle-copper": { ms: 240, make: (v) => { for (const at of [0, 60, 150]) v.noise({ band: 3400, ms: 22, peak: 0.18, at }); v.tone({ from: 880, to: 1180, ms: 90, peak: 0.05, wave: "triangle", at: 150 }); } },
  "crackle-driftwood": { ms: 240, make: (v) => { for (const at of [0, 90]) v.noise({ band: 5200, ms: 30, peak: 0.16, at }); v.tone({ from: 1560, to: 1480, ms: 110, peak: 0.05, at: 90 }); } },
  "crackle-charcoal": { ms: 240, make: (v) => { for (const at of [0, 70, 170]) v.noise({ band: 1500, ms: 30, peak: 0.2, at }); v.tone({ from: 620, to: 600, ms: 130, peak: 0.05, wave: "triangle", at: 70 }); } },
  "spark-copper": { ms: 200, make: (v) => { v.noise({ band: 3000, ms: 90, peak: 0.11 }); v.tone({ from: 520, to: 1040, ms: 150, peak: 0.13, wave: "triangle" }); } },
  "spark-driftwood": { ms: 200, make: (v) => { v.noise({ band: 5200, ms: 120, peak: 0.1 }); v.tone({ from: 1320, to: 1100, ms: 150, peak: 0.12 }); } },
  "spark-charcoal": { ms: 200, make: (v) => { v.noise({ band: 1400, ms: 100, peak: 0.12 }); v.tone({ from: 440, to: 430, ms: 170, peak: 0.15, wave: "triangle" }); } },
  /* The summit's own: the wind, in two gusts, low and seldom. */
  "gust-summit": { ms: 1300, long: true, make: (v) => { v.noise({ low: 420, ms: 1250, peak: 0.3 }); v.noise({ band: 760, ms: 900, peak: 0.14, at: 250 }); } },
  "gust-summit-2": { ms: 1700, long: true, make: (v) => { v.noise({ low: 320, ms: 1650, peak: 0.28 }); v.tone({ from: 196, to: 174, ms: 1200, peak: 0.05, at: 300 }); } },
  crackle: { ms: 240, make: (v) => { for (const at of [0, 45, 130, 190]) v.noise({ band: 2600, ms: 24, peak: 0.2, at }); } },
};
