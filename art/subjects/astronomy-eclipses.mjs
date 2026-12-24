/* Astronomy, unit 3: Eclipses (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/eclipses.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-astronomy.md. */
import { story, scene } from "../stories/eclipses.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "astronomy-eclipses", story, scene,
  lines: [["ORBIT", "ECL"], ["MOONECL", "ECL"], ["MOONECL", "RED"], ["RED", "MOONECL"], ["MOONECL", "ECLIPSES"], ["TYPES", "MOONECL"], ["SAFE"], ["TYPES", "GUIDE"], ["GUIDE", "TYPES", "MOONECL"], ["MOONECL"], ["ORBIT", "MOONECL"], ["ORBIT", "MOONECL", "TYPES"]],
  terms: [
    { term: "eclipse", means: "What happens when the shadow of the Earth falls on the Moon, or the Moon's on the Earth.", line: 1, from: ["ORBIT", "ECL"] },
    { term: "lunar eclipse", means: "An eclipse in which the full Moon passes through the Earth's shadow.", line: 2, from: ["MOONECL", "ECL"] },
    { term: "solar eclipse", means: "An eclipse in which the new Moon passes between the Sun and the Earth.", line: 6, from: ["MOONECL", "TYPES"] },
    { term: "eclipse glasses", means: "Special dark glasses made for looking at the Sun. Sunglasses are not safe for that.", line: 7, from: ["SAFE"] },
    { term: "partial eclipse", means: "An eclipse in which only a part is covered.", line: 8, from: ["TYPES", "MOONECL"] },
    { term: "total eclipse", means: "An eclipse in which the whole Sun is covered, or the whole Moon is in the dark part of the Earth's shadow.", line: 9, from: ["TYPES", "MOONECL"] },
  ],
  check: [
    { term: "eclipse", ask: "Why is there no eclipse in most months?", keys: [[["tilt", "tilts", "tilted", "tilting", "slant", "slanted"]], [["above", "below"]], [["not", "dont", "doesnt", "never", "arent"], ["line", "lined", "aligned", "straight"]], [["shadow", "shadows"], ["miss", "misses", "nothing"]]], not: ["why"], answer: "the Moon's orbit is tilted", why: "Most full Moons and new Moons pass above or below the line.", from: ["ORBIT", "MOONECL"] },
    { term: "lunar eclipse", ask: "Whose shadow falls on the Moon in a lunar eclipse?", keys: [[["earth", "earths", "ours"]]], not: ["whose"], answer: "the Earth's", why: "The Earth is between the Sun and the Moon then.", from: ["MOONECL", "ECL"] },
    { term: "solar eclipse", ask: "What passes between the Sun and the Earth in a solar eclipse?", keys: [[["moon", "moons"]]], not: ["what"], answer: "the Moon", why: "It is a new Moon, and its shadow falls on the Earth.", from: ["TYPES", "MOONECL"] },
    { term: "partial eclipse", ask: "In a partial eclipse of the Sun, does the Moon cover all of the Sun, or only some?", keys: [[["some", "part", "partly", "piece", "bit", "half", "most", "not all"]]], not: ["does", "or"], answer: "only some", why: "What is left often looks like a crescent on the card.", from: ["TYPES"] },
    { term: "total eclipse", ask: "Can everyone on the Earth see a total eclipse of the Sun when it comes?", keys: [[["no", "nope", "never", "cannot", "cant", "not everyone", "only", "few"]]], not: ["yes"], answer: "no", why: "It is total only in a long, narrow path.", from: ["GUIDE", "MOONECL"] },
    { term: "eclipse glasses", ask: "Are sunglasses safe enough for looking at the Sun?", keys: [[["no", "nope", "never", "not safe", "not enough", "they are not", "they arent"]]], not: ["yes"], answer: "no", why: "Even very dark sunglasses let through far too much sunlight. Only eclipse glasses will do.", from: ["SAFE"] },
  ],
  sources: {
    MOONECL: S("Eclipses and the Moon", "NASA Science", "https://science.nasa.gov/moon/eclipses/"),
    TYPES: S("Types of Solar Eclipses", "NASA Science", "https://science.nasa.gov/eclipses/types/"),
    SAFE: S("Eclipse Viewing Safety", "NASA Science", "https://science.nasa.gov/eclipses/safety/"),
    ORBIT: S("Lunar Eclipses and the Moon's Orbit", "NASA Science", "https://science.nasa.gov/svs/lunar-eclipses-and-the-moons-orbit-3/"),
    RED: S("Super Blood Moon: Your Questions Answered", "NASA Science", "https://science.nasa.gov/solar-system/moon/super-blood-moon-your-questions-answered/"),
    ECLIPSES: S("Eclipses", "NASA Science", "https://science.nasa.gov/eclipses/"),
    GUIDE: S("What to Expect: A Solar Eclipse Guide", "NASA Science", "https://science.nasa.gov/feature/solar-eclipse-guide/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
