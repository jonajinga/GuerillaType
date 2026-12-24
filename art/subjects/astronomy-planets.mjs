/* Astronomy, unit 4: The Sun and its planets (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/planets.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-astronomy.md. */
import { story, scene } from "../stories/planets.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "astronomy-planets", story, scene,
  lines: [["SUN", "ECL"], ["SIZES", "SUN"], ["SUN", "SYSTEM"], ["PLANETS", "ORBITS"], ["PLANETS", "SYSTEM"], ["PLANETS", "SATURN", "JUPITER"], ["SIZES", "JUPITER"], ["SATURN"], ["SIZES", "SUN"], ["SIZES"], ["SIZES"], ["WHATIS", "DWARF"]],
  terms: [
    { term: "star", means: "A great ball of gas so hot that it glows. The Sun is the nearest one.", line: 1, from: ["ECL", "SUN"] },
    { term: "solar system", means: "The Sun and everything that goes around it.", line: 3, from: ["ECL", "SUN"] },
    { term: "planet", means: "A large, round body that goes around the Sun and has cleared its path of other things of its own size. There are eight.", line: 4, from: ["WHATIS", "PLANETS"] },
    { term: "giant planet", means: "One of the four large outer planets. It has no solid ground to stand on.", line: 6, from: ["PLANETS"] },
    { term: "scale", means: "The number by which every size and distance in a model or a map is made smaller.", line: 9, from: ["SIZES"] },
    { term: "dwarf planet", means: "A round body that goes around the Sun but has not cleared its path.", line: 12, from: ["WHATIS", "DWARF"] },
  ],
  check: [
    { term: "star", ask: "Is the Sun a planet or a star?", keys: [[["star"]]], not: ["or", "both", "neither"], answer: "a star", why: "It is a great ball of gas so hot that it glows. A planet does not shine by its own light.", from: ["SUN", "ECL"] },
    { term: "scale", ask: "In a model of the Sun and its planets, the Sun is a ball 1 meter wide. Is the Earth as big as a pea, an apple, or a football?", keys: [[["pea", "peas"]]], not: ["or"], answer: "a pea", why: "The Sun is about 109 times as wide as the Earth.", from: ["SIZES", "SUN"] },
    { term: "solar system", ask: "What force of the Sun holds the solar system together?", keys: [[["gravity", "gravitation", "gravitational"]]], not: ["what"], answer: "gravity", why: "The Sun has nearly all of the matter, and so the strongest pull.", from: ["SUN"] },
    { term: "planet", ask: "How many planets go around the Sun?", keys: [[["8", "eight"]]], not: ["how"], answer: "8", why: "Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.", from: ["PLANETS"] },
    { term: "giant planet", ask: "Could you stand on Jupiter?", keys: [[["no", "nope", "never", "cannot", "cant", "could not", "couldnt", "nobody"]]], not: ["yes"], answer: "no", why: "The giant planets have no solid ground.", from: ["PLANETS", "JUPITER"] },
    { term: "dwarf planet", ask: "What kind of planet do astronomers call Pluto?", keys: [[["dwarf", "dwarfs"]]], not: ["what", "giant"], answer: "a dwarf planet", why: "It is round, but it has not cleared its path of other things.", from: ["WHATIS", "DWARF"] },
  ],
  sources: {
    SIZES: S("Planet Sizes and Locations in Our Solar System", "NASA Science", "https://science.nasa.gov/solar-system/planet-sizes-and-locations-in-our-solar-system/"),
    PLANETS: S("About the Planets", "NASA Science", "https://science.nasa.gov/solar-system/planets/"),
    WHATIS: S("What is a Planet?", "NASA Science", "https://science.nasa.gov/solar-system/planets/what-is-a-planet/"),
    SYSTEM: S("Solar System: Facts", "NASA Science", "https://science.nasa.gov/solar-system/solar-system-facts/"),
    SUN: S("Sun: Facts", "NASA Science", "https://science.nasa.gov/sun/facts/"),
    DWARF: S("Pluto & Dwarf Planets", "NASA Science", "https://science.nasa.gov/dwarf-planets/"),
    ORBITS: S("Orbits and Kepler's Laws", "NASA Science", "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"),
    JUPITER: S("Jupiter Facts", "NASA Science", "https://science.nasa.gov/jupiter/facts/"),
    SATURN: S("Saturn: Facts", "NASA Science", "https://science.nasa.gov/saturn/facts/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
