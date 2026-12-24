/* Astronomy, unit 6: Stars and galaxies (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/stars.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-astronomy.md. */
import { story, scene } from "../stories/stars.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "astronomy-stars", story, scene,
  lines: [["STARS", "SUN"], ["SUN", "HUBBLE"], ["LIGHTYEAR"], ["LIGHTYEAR", "TYPES"], ["STARS", "TYPES", "GLOSSARY"], ["STARS", "TYPES"], ["ORION", "TYPES"], ["TYPES", "STARS"], ["TYPES", "REMNANT", "STARS", "ORION"], ["REMNANT", "STARS"], ["STARS", "GALAXIES"], ["VEGA", "LIGHTYEAR"]],
  terms: [
    { term: "light-year", means: "The distance that light goes in a year, about 9.5 trillion kilometers.", line: 3, from: ["LIGHTYEAR"] },
    { term: "nebula", means: "A cloud of gas and dust in space. Stars form in some of them.", line: 5, from: ["GLOSSARY"] },
    { term: "fusion", means: "The joining of small nuclei into a larger one. In stars it turns hydrogen into helium, and gives off energy.", line: 6, from: ["STARS", "TYPES"] },
    { term: "supernova", means: "The sudden, bright end of a very heavy star.", line: 9, from: ["TYPES"] },
    { term: "galaxy", means: "A great family of stars, gas, and dust, held together by gravity. There are many of them.", line: 11, from: ["GALAXIES", "GLOSSARY"] },
    { term: "Milky Way", means: "Our own galaxy, and the faint band that it makes across our sky.", line: 11, from: ["GALAXIES"] },
  ],
  check: [
    { term: "light-year", ask: "Is a light-year a time or a distance?", keys: [[["distance", "distances", "length", "how far"]]], not: ["or", "both", "neither"], answer: "a distance", why: "It is how far light goes in a year.", from: ["LIGHTYEAR"] },
    { term: "nebula", ask: "What do we call a cloud of gas and dust in space, where stars form?", keys: [[["nebula", "nebulae", "nebulas"]]], not: ["what"], answer: "a nebula", why: "Gravity pulls parts of it together, and they become stars.", from: ["GLOSSARY"] },
    { term: "fusion", ask: "Hydrogen turns into helium in the middle of a star, and the star shines. What do we call this?", keys: [[["fusion", "fusing"]]], not: ["what", "fission"], answer: "fusion", why: "Small nuclei join into a larger one, and energy comes out.", from: ["STARS", "TYPES"] },
    { term: "supernova", ask: "Is the Sun large enough to end in a supernova?", keys: [[["no", "nope", "never", "too small", "it is not", "isnt"]]], not: ["yes"], answer: "no", why: "Only stars more than about 8 times as heavy as the Sun do that.", from: ["TYPES"] },
    { term: "galaxy", ask: "What holds the stars of a galaxy together?", keys: [[["gravity", "gravitation", "gravitational"]]], not: ["what"], answer: "gravity", why: "It holds the planets to the Sun in the same way.", from: ["GALAXIES", "STARS"] },
    { term: "Milky Way", ask: "What is the name of our galaxy?", keys: [[["milky way", "milkyway", "milky"]]], not: ["what"], answer: "the Milky Way", why: "The faint band in the night sky is our own galaxy, seen from inside.", from: ["GALAXIES"] },
  ],
  sources: {
    STARS: S("Stars", "NASA Science", "https://science.nasa.gov/universe/stars/"),
    TYPES: S("Types", "NASA Science", "https://science.nasa.gov/universe/stars/types/"),
    GALAXIES: S("Galaxies", "NASA Science", "https://science.nasa.gov/universe/galaxies/"),
    SUN: S("Sun: Facts", "NASA Science", "https://science.nasa.gov/sun/facts/"),
    LIGHTYEAR: S("What is a light-year?", "NASA Science", "https://science.nasa.gov/exoplanets/what-is-a-light-year/"),
    REMNANT: S("Webb Reveals Never-Before-Seen Details in Cassiopeia A", "NASA Science", "https://science.nasa.gov/missions/webb/webb-reveals-never-before-seen-details-in-cassiopeia-a/"),
    VEGA: S("Tiny Particles, So Far Away", "NASA Science", "https://science.nasa.gov/photojournal/tiny-particles-so-far-away/"),
    ORION: S("Discovering the Universe Through the Constellation Orion", "NASA Science", "https://science.nasa.gov/universe/discovering-the-universe-through-the-constellation-orion/"),
    HUBBLE: S("Why Have a Telescope in Space?", "NASA Science", "https://science.nasa.gov/mission/hubble/overview/why-have-a-telescope-in-space/"),
    GLOSSARY: S("Hubble Glossary", "NASA Science", "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
