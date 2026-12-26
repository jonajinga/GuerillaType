/* The games' themes (score/notes.js says how one is read). Every note is our
   own. `level` sets a theme under its own game's keys: npm run game-music
   measures both. */

/* Keep the Fire: D minor, slow, and the A major of it, which its cards sing. */
export const FIRE = {
  name: "fire", bpm: 66, level: 0.84, push: 0.72, heart: true,
  chords: [[38, 62, 65, 69, 74, 77], [34, 62, 65, 70, 74, 77], [43, 62, 67, 70, 74, 79], [45, 61, 64, 69, 73, 76]],
  far: ["4 . . . . . . . . . 3 . . . . .", ". . . . 5 . . . . . . . . . . .", ". . . . . . 3 . . . . . 4 . . .", ". . . . . . . . . . . . . . . ."],
  pulse: "9 . . . 5 . . . 7 . . . 5 . . .",
  bright: ["3 . 5 . 4 . 3 . 5 . 4 . 3 . 4 .", "3 . 4 . 5 . 4 . 3 . 5 . 4 . . ."], brush: "4 2 3 2 5 2 3 2 4 2 3 2 5 2 3 3",
};
/* Typing Race: D major, over the four chords its keys play. */
export const RACE = {
  name: "race", bpm: 112, level: 0.72, push: 0.6, sing: 0.78,
  chords: [[38, 62, 66, 69, 74, 78], [35, 62, 66, 71, 74, 78], [43, 62, 67, 71, 74, 79], [45, 61, 64, 69, 73, 76]],
  far: ["1 . . 3 . . 2 . . . 3 . . . . .", "1 . . 2 . . 3 . . . 4 . . . 2 ."],
  walk: "7 . . . . . 4 . 6 . . . . . 4 .",
  pulse: "9 . 4 . 6 . 4 . 8 . 4 . 6 . 5 .",
  bright: ["3 . 4 5 . 4 . 3 4 . 5 . 4 . 3 .", "5 . 4 3 . 4 . 5 4 . 3 . 5 . 4 ."], brush: "6 2 3 2 7 2 3 2 6 2 3 2 7 2 4 3",
};
/* Boss Battle: a gait and three drums for each lair, a drum for each third of a
   beast. The chords are the lair's own (games/bout/sound.js, PLACES), so its keys
   and its music are in one key. */
const LAIRS = {
  press: { bpm: 96, beat: "9 . . . . . . . 7 . . . . . . .", more: ". . . . 6 . . 4 . . . . 7 . . .", most: "4 . 3 . 4 . 3 3 4 . 3 . 4 . 3 3" },
  hill: { bpm: 76, beat: "9 . . . . . 5 . 7 . . . . . . .", more: ". . . . 6 . . . . . 4 . 6 . . .", most: "4 . 2 3 4 . 2 . 4 . 2 3 4 . 3 ." },
  forge: { bpm: 84, beat: "9 . . . 5 . . . 8 . . . 5 . . .", more: ". . 5 . . . 7 . . . 5 . . . 7 4", most: "3 . 5 . 3 . 5 . 3 . 5 . 3 3 5 ." },
  lock: { bpm: 80, beat: "9 . . . . . . 5 . . 7 . . . . .", more: ". . . . 7 . . . . . . . 6 . 4 .", most: "4 . 3 . 5 . 3 . 4 . 3 3 5 . 3 ." },
  /* The clock of the belfry ticks on this beat. */
  belfry: { bpm: 120, beat: "9 . . . . . . . 6 . . . . . . .", more: ". . . . 7 . . . . . . . 7 . . 4", most: "5 . 3 . 5 . 3 . 5 . 3 . 5 . 3 3" },
};
/* Skyline Guard: D minor, in the four chords its keys play (games/sky-sound.js,
   TABLES), walking. */
export const CITY = {
  name: "city", bpm: 104, level: 1.1, push: 0.66, sing: 0.9,
  chords: [[38, 62, 65, 69, 72, 74], [34, 62, 65, 70, 72, 74], [41, 60, 65, 69, 72, 77], [36, 62, 67, 71, 72, 74]],
  far: ["1 . . . . . 3 . . . . . 2 . . .", ". . . . 4 . . . . . . . . . . ."],
  walk: "7 . . . . . . . 5 . . . . . 3 .",
  pulse: "9 . . 5 . . 7 . 8 . . 5 . . 6 .",
  bright: ["3 . 4 . 5 . . 4 3 . 4 . 2 . . .", "5 . 4 . 3 . . 4 5 . 3 . 4 . . ."], brush: "5 . 3 2 6 . 3 2 5 . 3 2 6 . 4 3",
};
/* Star Shooter: slower and open, over the chords of its glass. */
export const SPACE = {
  name: "space", bpm: 84, level: 1.2, push: 0.7, sing: 0.95,
  chords: [[40, 59, 64, 66, 71, 73], [33, 57, 62, 64, 69, 71], [42, 57, 61, 66, 69, 73], [37, 56, 61, 64, 68, 71]],
  far: ["5 . . . . . . . . . 3 . . . . .", ". . . . . . 4 . . . . . . . 2 ."],
  pulse: "9 . . . 6 . 4 . 8 . . . 6 . 4 .",
  bright: ["2 . 4 . 5 . 4 . 3 . 5 . 4 . 2 .", "3 . 5 . 4 . 2 . 4 . 5 . 3 . . ."], brush: "4 . 2 . 5 . 2 3 4 . 2 . 5 . 3 3",
};
/* Catch the Word: an evening in G. The chords use only the five notes the
   game's keys play (games/catch.js), so that any key agrees with any of them. */
export const ORCHARD = {
  name: "orchard", bpm: 92, level: 0.95, push: 0.66, sing: 0.9,
  chords: [[43, 62, 67, 71, 74, 79], [40, 62, 64, 67, 71, 76], [36, 62, 64, 67, 69, 76], [38, 62, 64, 67, 69, 74]],
  far: ["1 . . . . . 3 . . . . . . . 4 .", ". . . . 2 . . . . . 5 . . . . ."],
  walk: "6 . . . . . . . 5 . . . 3 . . .",
  pulse: "9 . . . 6 . . 4 8 . . . 6 . . .",
  bright: ["3 . 5 . 4 . 3 . . . 2 . 4 . . .", "5 . 4 . 3 . 2 . . . 3 . 4 . 5 ."], brush: "4 2 5 2 4 2 5 3 4 2 5 2 4 3 5 3",
};
/* Punctuation Storm: D minor, rolling, in the five notes of the game's keys
   (games/storm.js). */
export const GALE = {
  name: "gale", bpm: 100, level: 1, push: 0.75, sing: 0.95,
  chords: [[38, 62, 65, 69, 72, 74], [41, 60, 65, 67, 69, 77], [43, 62, 65, 67, 72, 74], [36, 60, 62, 67, 69, 72]],
  far: ["5 . . . . . . . . . 3 . . . . .", ". . . . . . . . 4 . . . . . 2 ."],
  walk: "7 . . 4 . . 6 . . . 4 . . . . .",
  pulse: "9 . . 5 . . 7 . . 5 . . 7 . 5 .",
  bright: ["2 . . 3 . . 5 . . 4 . . 3 . 4 .", "5 . . 4 . . 3 . . 4 . . 2 . 3 ."], brush: "5 2 2 4 2 2 6 2 2 4 2 2 5 2 4 3",
};
/* All Hands: C major, the key of its bells, at the gait of an engine that turns
   well. The chords keep off the notes that its bells and its chord for a leg
   made would rub against. */
export const VOYAGE = {
  name: "voyage", bpm: 102, level: 0.72, push: 0.56, sing: 0.75,
  chords: [[36, 60, 64, 67, 72, 76], [45, 60, 64, 69, 72, 76], [41, 60, 65, 69, 72, 79], [43, 62, 67, 69, 72, 74]],
  far: ["1 . . . 3 . . . . . . . 5 . . .", ". . . . . . 4 . . . . . . . . .", "2 . . . . . . . 4 . . . . . 3 .", ". . . . . . . . . . . . . . . ."],
  walk: "7 . . . . . 4 . . . 6 . . . . .",
  pulse: "9 . 5 . . . 7 . . . 6 . 5 . . .",
  beat: "9 . . . . . 4 . . . 7 . . . . .", more: ". . . . 6 . . . . . . . 7 . . 4", most: "5 . 2 3 4 . 2 . 5 . 3 2 4 . 3 .",
  bright: ["3 . . 4 . 5 . . 4 . 3 . . 2 3 .", "5 . . 4 . 3 . . 2 . 3 . . 4 5 ."],
};
/* Fireworks: G major, the notes the booms are tuned to (fx/shell-sound.js), and
   only five of its notes, since a rocket that joins may ring over any chord. It is
   silent in the first act and rises by degrees in the second (`rise`, seconds). */
export const SHOW = {
  name: "show", bpm: 92, level: 0.72, push: 0.6, sing: 0.8, rise: 5,
  chords: [[43, 62, 67, 71, 74, 79], [40, 64, 67, 71, 74, 76], [45, 62, 64, 69, 74, 76], [38, 62, 67, 69, 74, 76]],
  far: ["2 . . . . . 4 . . . . . 3 . . .", ". . . . 5 . . . . . . . . . . .", "3 . . . . . 2 . . . . . 4 . . .", ". . . . . . . . 5 . . . . . . ."],
  pulse: "7 . 4 . 7 . 5 . 8 . 5 . 9 . 6 7",
  beat: "9 . . . . . . 4 7 . . . . . . .", more: ". . . . 7 . . . . . 3 . 7 . . 4", most: "5 . 3 . 4 . 3 2 5 . 3 . 4 3 4 3",
  bright: ["2 . 3 . 5 . 4 3 . 4 . 5 . 3 . .", "5 . 4 . 3 . 4 . . 5 4 . 3 . 2 ."],
};
/* Tug of War: eight beats to a heave, which is 3.8 seconds (games/tug-rules.js,
   BEAT_MS), so that each heave falls on the first beat of a chord. The one great
   drum is the heave's; the rest walk up to it. The chords are the place's own. */
const HEAVE = 3.8;
export const tugTheme = (name, chords) => ({
  name, bpm: 480 / HEAVE, level: 0.9, push: 0.7, sing: 1.1, chords,
  far: ["1 . . . . . . . . . . . . . . .", ". . . . . . . . 3 . . . 2 . . ."], pulse: "9 . . . 5 . . . 7 . . . 5 . . .",
  beat: ["9 . . . . . . . . . . . . . . .", ". . . . . . . . 3 . . . 5 . . ."],
  more: [". . . . 5 . . . . . . . 5 . . .", ". . . . 5 . . . . . . . 6 . 5 ."],
  most: ["4 . 3 . 4 . 3 . 4 . 3 . 4 . 3 .", "4 . 3 . 4 . 3 . 5 . 4 . 5 4 5 6"],
  bright: ["3 . . . 4 . . . 5 . . . 4 . . .", "3 . . . 4 . . . 5 . 4 . 3 . 4 ."],
});
export const LAIR_NAMES = Object.keys(LAIRS);
export const lairTheme = (name, chords) => ({
  name, level: 1, push: 0.7, sing: 1.4, chords, ...LAIRS[name],
  far: ["2 . . . . . . . . . . . . . . .", ". . . . . . . . 3 . . . . . . ."], pulse: "9 . 4 . 6 . 4 . 7 . 4 . 6 . 4 .",
  bright: ["3 . . 4 . . 5 . 4 . . 3 . . 4 .", "5 . . 4 . . 3 . 4 . . 5 . . 3 ."],
});
