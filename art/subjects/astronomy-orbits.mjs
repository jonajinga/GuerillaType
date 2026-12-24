/* Astronomy, unit 5: Orbits (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/orbits.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-astronomy.md. */
import { story, scene } from "../stories/orbits.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "astronomy-orbits", story, scene,
  lines: [["BASICS4", "MICRO"], ["BASICS4"], ["MICRO"], ["MICRO", "BASICS4"], ["BASICS4", "BASICS2"], ["MICRO"], ["MICRO"], ["BASICS3", "BASICS2", "SUN"], ["KEPLER", "BASICS3"], ["ECL", "BASICS3", "ENCKE"], ["MERCURY", "KEPLER"], ["MERCURY", "NEPTUNE", "WHATIS"]],
  terms: [
    { term: "satellite", means: "Anything that goes around a larger body in space. The Moon is the Earth's own; others are built and launched.", line: 5, from: ["ECL", "MICRO"] },
    { term: "space station", means: "A satellite that people live and work in.", line: 6, from: ["MICRO"] },
    { term: "free fall", means: "Falling with nothing but gravity acting on a thing.", line: 6, from: ["MICRO"] },
    { term: "ellipse", means: "A flattened circle. The orbits of the planets are ellipses, and very nearly circles.", line: 9, from: ["KEPLER", "BASICS3"] },
    { term: "comet", means: "A small body of ice, dust, and rock, with a long orbit around the Sun. It has a tail when it is near the Sun.", line: 10, from: ["ECL"] },
    { term: "year", means: "The time that a planet takes to go around the Sun once.", line: 12, from: ["NEPTUNE", "MERCURY"] },
  ],
  check: [
    { term: "satellite", ask: "High above the air, does a satellite need an engine to keep it going?", keys: [[["no", "nope", "never", "does not", "doesnt", "it needs none"]]], not: ["yes"], answer: "no", why: "Almost nothing slows it down there, so it keeps its speed.", from: ["BASICS4", "BASICS2"] },
    { term: "free fall", ask: "People float in a space station. Is it because there is no gravity there, or because they are falling?", keys: [[["falling", "fall", "falls", "freefall"]]], not: ["is"], answer: "they are falling", why: "They and the station fall around the Earth together.", from: ["MICRO"] },
    { term: "space station", ask: "Does the Earth's gravity reach the space station?", keys: [[["yes", "yeah", "yep", "it does"]]], not: ["no", "not", "never"], answer: "yes", why: "It is about 90 percent as strong there as on the ground.", from: ["MICRO"] },
    { term: "ellipse", ask: "What do we call the shape of a planet's orbit, a circle that is a little flattened?", keys: [[["ellipse", "ellipses", "elliptical"]]], not: ["what", "eclipse", "eclipses"], answer: "an ellipse", why: "A planet's is so little flattened that it looks like a circle.", from: ["KEPLER", "BASICS3"] },
    { term: "comet", ask: "Where does a comet go fastest: near the Sun, or far from it?", keys: [[["near", "nearest", "nearer", "close", "closest", "closer"]]], not: ["where", "or", "far", "both"], answer: "near the Sun", why: "The Sun's pull speeds it up on the way in, and slows it down on the way out.", from: ["BASICS3"] },
    { term: "year", ask: "Which planet has the longer year, Mercury or Neptune?", keys: [[["neptune", "neptunes"]]], not: ["which", "or", "both", "neither"], answer: "Neptune", why: "Neptune goes more slowly, and has much farther to go.", from: ["MERCURY", "NEPTUNE"] },
  ],
  sources: {
    MICRO: S("What Is Microgravity?", "NASA", "https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/"),
    KEPLER: S("Orbits and Kepler's Laws", "NASA Science", "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"),
    BASICS3: S("Basics of Space Flight, Chapter 3: Gravity & Mechanics, third page", "NASA Science", "https://science.nasa.gov/learn/basics-of-space-flight/chapter3-3/"),
    BASICS2: S("Basics of Space Flight, Chapter 3: Gravity & Mechanics, second page", "NASA Science", "https://science.nasa.gov/learn/basics-of-space-flight/chapter3-2/"),
    SUN: S("Sun: Facts", "NASA Science", "https://science.nasa.gov/sun/facts/"),
    BASICS4: S("Basics of Space Flight, Chapter 3: Gravity & Mechanics, fourth page", "NASA Science", "https://science.nasa.gov/learn/basics-of-space-flight/chapter3-4/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    ENCKE: S("2P/Encke", "NASA Science", "https://science.nasa.gov/solar-system/comets/2p-encke/"),
    MERCURY: S("Mercury: Facts", "NASA Science", "https://science.nasa.gov/mercury/facts/"),
    NEPTUNE: S("Neptune: Facts", "NASA Science", "https://science.nasa.gov/neptune/facts/"),
    WHATIS: S("What is a Planet?", "NASA Science", "https://science.nasa.gov/solar-system/planets/what-is-a-planet/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
