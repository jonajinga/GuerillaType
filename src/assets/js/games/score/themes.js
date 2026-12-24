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
