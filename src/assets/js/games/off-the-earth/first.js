/* The first ones, 1957 to 1969: the first chapter of Off the Earth. A line
   for each event, and the scene it brings (off-the-earth-sky.js). Every line
   was read in the pages named in art/off-the-earth/sources.json.

   A scene: the ground, the date, whose it was, and what stands on it. A part:
   { of, at: [across, down], size, turn, from } in units of the stage. */
import { tale } from "../constellations-rules.js";

export const story = tale("first", `
  a The first satellite was a bright ball that beeped as it went round.
  b The dog Laika went up a month later, and did not come home.
  c Belka and Strelka went round 17 times, and came home alive.
  d Yuri Gagarin, the first person in space, came down in a field.
  e Half a million people on the beaches watched Alan Shepard go up.
  f Katherine Johnson checked the numbers by hand before John Glenn flew.
  g At sunrise he saw bright specks all around him, like fireflies.
  h Valentina Tereshkova, the first woman in space, saw cities at night.
  i Alexei Leonov was the first to step out, held to his ship by a line.
  j Ed White said that going back in was the saddest moment of his life.
  k Two crews flew side by side, and once were only a foot apart.
  l Neil Armstrong and David Scott were the first to join two ships.
  m Not everyone came home.
  n Two tortoises went around the Moon and came back to the Earth.
  o William Anders saw the Earth come up, and he took its picture.
  p Two people walked from one ship to another, and brought the mail.
  q Apollo 10 went down to nine miles above the Moon, then rose again.
`, "Nearly twelve years, from one bright ball to the edge of a landing.");

/* Those who died in flight, or in training for it, in these years. */
export const REMEMBERED = ["Valentin Bondarenko", "Theodore Freeman", "Elliot See", "Charles Bassett", "Virgil Grissom", "Edward White", "Roger Chaffee", "Vladimir Komarov", "Clifton Williams", "Michael Adams", "Robert Lawrence", "Yuri Gagarin", "Vladimir Seregin"];

export const scenes = [
  { year: 1957.76, when: "October 4, 1957", who: "Sputnik 1", ground: "day", parts: [{ of: "sputnik", at: [0.04, -0.12], size: 0.62, turn: -0.12, from: [-0.5, 0.12], roll: 0.03 }], beep: [-0.115, -0.105] },
  { year: 1957.84, when: "November 3, 1957", who: "Laika, Sputnik 2", ground: "coast", cabin: [0, 0.015, 0.258], parts: [{ of: "laika", at: [0, 0.04], size: 0.41, from: [0, 0.05], inside: true }, { of: "port", at: [0, 0.015], size: 0.64 }] },
  { year: 1960.64, when: "August 20, 1960", who: "Belka and Strelka", ground: "field", parts: [{ of: "chute", at: [0.42, 0.13], size: 0.34, still: true }, { of: "belka", at: [-0.17, 0.17], size: 0.46, from: [0, 0.06], foot: 0.02 }, { of: "strelka", at: [0.16, 0.18], size: 0.45, from: [0, 0.07], foot: 0.02 }] },
  { year: 1961.28, when: "April 12, 1961", who: "Yuri Gagarin, Vostok 1", ground: "field", parts: [{ of: "chute", at: [-0.42, 0.16], size: 0.6, still: true }, { of: "orange", at: [0.1, 0.107], size: 0.364, from: [0, 0.02], shadow: true }, { of: "villagers", at: [-0.26, 0.24], size: 0.28, from: [-0.08, 0], shadow: true }] },
  { year: 1961.34, when: "May 5, 1961", who: "Alan Shepard, Freedom 7", ground: "beach", parts: [{ of: "redstone", at: [0.12, -0.2], size: 0.075, from: [-0.05, 0.36], flame: true, turn: 0.05 }, { of: "crowd", at: [0, 0.31], size: 1.16, still: true }] },
  { year: 1961.9, when: "1962", who: "Katherine Johnson", ground: "room", parts: [{ of: "desk", at: [0.02, 0.17], size: 0.98, still: true, foot: 0.1 }] },
  { year: 1962.14, when: "February 20, 1962", who: "John Glenn, Friendship 7", ground: "dawn", parts: [{ of: "mercury", at: [-0.08, -0.13], size: 0.5, from: [-0.4, 0.05], turn: 0.1, roll: 0.04 }], flies: true },
  { year: 1963.46, when: "June 16, 1963", who: "Valentina Tereshkova, Vostok 6", ground: "night", parts: [{ of: "vostokn", at: [0.02, -0.14], size: 0.56, from: [0.4, -0.04], turn: -0.1, roll: 0.03 }] },
  { year: 1965.21, when: "March 18, 1965", who: "Alexei Leonov, Voskhod 2", ground: "coast", parts: [{ of: "voskhod", at: [-0.24, -0.02], size: 0.5, turn: -0.06 }, { of: "walker", at: [0.24, -0.16], size: 0.31, from: [-0.36, -0.02], turn: 0.3, roll: 0.13, tie: [-0.305, -0.155, "#ece6d2"] }] },
  { year: 1965.42, when: "June 3, 1965", who: "Ed White, Gemini 4", ground: "day", flip: true, parts: [{ of: "gemini", at: [-0.2, 0.03], size: 0.56, turn: -0.2 }, { of: "flyer", at: [0.27, -0.17], size: 0.32, from: [-0.28, 0.12], turn: 0.26, roll: 0.1, tie: [-0.155, -0.03, "#ffcf66"] }] },
  { year: 1965.96, when: "December 15, 1965", who: "Gemini 6A and Gemini 7", ground: "coast", flip: true, parts: [{ of: "gemini", at: [-0.24, -0.07], size: 0.5, from: [-0.14, 0.04], turn: 0.04, roll: 0.02 }, { of: "gemini", at: [0.25, -0.1], size: 0.46, from: [0.3, -0.05], turn: -0.04, flip: true, roll: -0.02 }] },
  { year: 1966.2, when: "March 16, 1966", who: "Neil Armstrong and David Scott, Gemini 8", ground: "day", parts: [{ of: "docked", at: [0, -0.1], size: 0.94, from: [0, 0.06], turn: 0.06, roll: 0.015 }] },
  { year: 1967.2, when: "1961 to 1968", who: "", ground: "stars", lights: true, parts: [] },
  { year: 1968.71, when: "September 18, 1968", who: "Two tortoises, Zond 5", ground: "far", parts: [{ of: "zond", at: [0.17, -0.17], size: 0.52, from: [0.36, -0.1], turn: -0.06, roll: 0.03 }, { of: "tortoise", at: [-0.27, -0.02], size: 0.29, from: [-0.05, 0.02], inside: true }, { of: "port", at: [-0.27, -0.03], size: 0.42 }], cabin: [-0.27, -0.03, 0.17] },
  { year: 1968.98, when: "December 24, 1968", who: "Borman, Lovell, and Anders, Apollo 8", ground: "rise", globe: [0.1, -0.15, 0.2, 0.2], parts: [] },
  { year: 1969.04, when: "January 16, 1969", who: "Khrunov and Yeliseyev, Soyuz 4 and 5", ground: "coast", parts: [{ of: "soyuz", at: [0, -0.02], size: 0.96, from: [0, 0.05], turn: -0.02, roll: 0.012 }, { of: "walker", at: [0.03, -0.2], size: 0.13, from: [0.1, 0.02], turn: 0.5, roll: 0.1 }, { of: "walker", at: [-0.13, -0.17], size: 0.12, from: [0.1, 0.02], turn: -0.35, roll: 0.12, flip: true }] },
  { year: 1969.39, when: "May 22, 1969", who: "Stafford and Cernan, Apollo 10", ground: "low", globe: [-0.3, -0.27, 0.05, 0], parts: [{ of: "lander", at: [0.06, -0.08], size: 0.5, from: [0.02, -0.05], turn: 0.02, roll: 0.02 }] },
];
