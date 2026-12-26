/* On the Moon, 1969 to 1972: the second chapter of Off the Earth. Every line
   was read in the pages named in art/off-the-earth/sources.json. How a scene
   is told: first.js. `cast` is the shadow of a thing on the ground, how far
   across and how far down it falls for each part of its height; `near` brings a
   small screen closer to what lies on the ground. */
import { tale } from "../constellations-rules.js";

export const story = tale("moon", `
  a Neil Armstrong flew past a field of boulders to find a clearer place.
  b He and Buzz Aldrin were the first people to walk on the Moon.
  c Michael Collins stayed in orbit. They came up and docked with him.
  d Apollo 12 was struck by lightning, and went on to the Moon.
  e An oxygen tank failed, and the crew used their lander as a lifeboat.
  f Luna 16 had no crew, and brought some of the Moon home by itself.
  g Lunokhod 1 rolled over the Moon, driven by teams of five on the Earth.
  h Stuart Roosa took 500 tree seeds around the Moon. Trees grew.
  i Alan Shepard, who first flew in 1961, hit a golf ball on the Moon.
  j Three who had lived in the first space station died on the way home.
  k David Scott was the first person to drive on the Moon.
  l He dropped a hammer and a feather, and they landed together.
  m He left a small figure there for fallen astronauts and cosmonauts.
  n Charles Duke left a picture of his family on the Moon.
  o On the way, the last Apollo crew took a picture of the whole Earth.
  p Harrison Schmitt found orange soil, and called out in surprise.
  q Eugene Cernan was the last of the twelve to climb the ladder.
`, "Twelve people walked on the Moon between 1969 and 1972.");

/* Those who died in flight, or in training for it, in these years. */
export const REMEMBERED = ["Georgi Dobrovolski", "Vladislav Volkov", "Viktor Patsayev"];

export const scenes = [
  { year: 1969.55, when: "July 20, 1969", who: "Neil Armstrong and Buzz Aldrin, Apollo 11", ground: "above", parts: [{ of: "lander", at: [0.04, -0.06], size: 0.5, from: [-0.24, -0.12], turn: 0.05, roll: 0.02 }] },
  { year: 1969.56, when: "July 20, 1969", who: "Neil Armstrong and Buzz Aldrin, Apollo 11", ground: "sea", parts: [{ of: "lander", at: [-0.33, -0.05], size: 0.36, still: true, cast: [0.9, 0.18, 0.86] }, { of: "pair", at: [0.17, 0.13], size: 0.46, from: [0, 0.02], cast: [1.2, 0.14, 0.93] }] },
  { year: 1969.57, when: "July 21, 1969", who: "Michael Collins, Apollo 11", ground: "behind", parts: [{ of: "columbia", at: [0, -0.1], size: 0.74, from: [0.4, -0.04], turn: 0.04, roll: 0.015 }] },
  { year: 1969.87, when: "November 14, 1969", who: "Apollo 12", ground: "storm", parts: [{ of: "bolt", at: [0.2, -0.29], size: 0.42, still: true }, { of: "saturn", at: [0.06, -0.06], size: 0.1, from: [0, 0.2], flame: true }] },
  { year: 1970.28, when: "April 1970", who: "Lovell, Swigert, and Haise, Apollo 13", ground: "far", parts: [{ of: "joined", at: [0.0, -0.13], size: 0.9, from: [-0.3, 0.02], turn: -0.08, roll: 0.02 }] },
  { year: 1970.72, when: "September 20, 1970", who: "Luna 16", ground: "nightfall", parts: [{ of: "luna", at: [0.02, 0.03], size: 0.5, from: [0, -0.02], cast: [0.8, 0.17, 0.88], still: true }] },
  { year: 1970.88, when: "November 17, 1970", who: "Lunokhod 1", ground: "rains", parts: [{ of: "lunokhod", at: [0.02, 0.05], size: 0.52, from: [0.16, -0.05], cast: [0.8, 0.2, 0.87], lands: true }] },
  { year: 1971.1, when: "February 1971", who: "Stuart Roosa, Apollo 14", ground: "field", parts: [{ of: "pale", at: [0.3, -0.21], size: 0.09, still: true }, { of: "sapling", at: [-0.08, 0.02], size: 0.42, from: [0, 0.1], lands: true, shadow: true }] },
  { year: 1971.12, when: "February 6, 1971", who: "Alan Shepard, Apollo 14", ground: "hills", parts: [{ of: "golfer", at: [-0.02, 0.08], size: 0.42, still: true, cast: [1.1, 0.13, 0.885] }, { of: "golfball", at: [0.36, -0.16], size: 0.013, from: [-0.24, 0.33], lands: true }] },
  { year: 1971.5, when: "June 30, 1971", who: "Soyuz 11", ground: "stars", lights: true, parts: [] },
  { year: 1971.58, when: "July 31, 1971", who: "David Scott and James Irwin, Apollo 15", ground: "hadley", parts: [{ of: "rover", at: [0.02, 0.1], size: 0.56, from: [-0.3, -0.06], cast: [-0.7, 0.2, 0.86], lands: true }] },
  { year: 1971.59, when: "August 2, 1971", who: "David Scott, Apollo 15", ground: "plain", flip: true, parts: [{ of: "dropper", at: [0, 0.07], size: 0.44, still: true, cast: [1.0, 0.12, 0.905] }, { of: "hammer", at: [-0.165, 0.165], size: 0.1, from: [0, -0.19], lands: true, shadow: true }, { of: "feather", at: [0.165, 0.163], size: 0.09, from: [0, -0.19], lands: true, shadow: true }] },
  { year: 1971.6, when: "August 2, 1971", who: "David Scott, Apollo 15", ground: "dust", near: [1.75, 0.58], parts: [{ of: "memorial", at: [0.02, 0.04], size: 0.5, still: true, under: [-0.03, 0.02] }] },
  { year: 1972.3, when: "April 1972", who: "Charles Duke, Apollo 16", ground: "dust", flip: true, near: [2, 0.56], parts: [{ of: "photo", at: [0, 0.03], size: 0.42, still: true, turn: -0.09, under: [0.007, 0.006] }] },
  { year: 1972.93, when: "December 7, 1972", who: "Cernan, Evans, and Schmitt, Apollo 17", ground: "stars", parts: [{ of: "earth", at: [0, -0.02], size: 0.56, from: [0, 0.03], lands: true }] },
  { year: 1972.95, when: "December 12, 1972", who: "Harrison Schmitt, Apollo 17", ground: "soil", parts: [{ of: "finder", at: [0.1, 0.07], size: 0.44, still: true, cast: [1.0, 0.12, 0.89] }] },
  { year: 1972.96, when: "December 14, 1972", who: "Eugene Cernan, Apollo 17", ground: "littrow", parts: [{ of: "ladder", at: [0.08, -0.01], size: 0.72, still: true, cast: [0.9, 0.18, 0.86] }] },
];
