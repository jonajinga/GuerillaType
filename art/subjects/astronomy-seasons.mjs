/* Astronomy, unit 1: Day, night, and seasons (plans/stories-and-courses.md). Its words and its drawing are
   in art/stories/seasons.mjs; here are its terms, its check, and its sources. Mistakes that these pages
   hold, and that no line may repeat, are in notes/boards/stories/subject-astronomy.md. */
import { story, scene } from "../stories/seasons.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "astronomy-seasons", story, scene,
  lines: [["WHAT", "ECL"], ["WHAT"], ["WHAT", "BASICS"], ["BIGIDEA", "BASICS", "SAFE"], ["BASICS", "FACTS", "ECL", "CYCLES"], ["FACTS", "SKYWATCH"], ["VIEW", "WHAT"], ["FACTS", "SKYWATCH", "VIEW", "SPACE"], ["FACTS", "JUNE"], ["SPACE", "VIEW"], ["SPACE", "WHAT"], ["LINE", "WHAT"]],
  terms: [
    { term: "axis", means: "The imaginary line that the Earth spins around, from pole to pole.", line: 1, from: ["WHAT", "ECL"] },
    { term: "orbit", means: "The path of one body around another, such as the Earth's path around the Sun.", line: 5, from: ["ECL"] },
    { term: "hemisphere", means: "Half of the Earth, north or south of the equator.", line: 7, from: ["WHAT"] },
    { term: "equator", means: "The imaginary circle around the Earth, halfway between the poles.", line: 10, from: ["WHAT", "BASICS"] },
    { term: "equinox", means: "A time, in March and in September, when day and night are nearly equal.", line: 10, from: ["VIEW", "SPACE"] },
    { term: "tilt", means: "The lean of the Earth's axis, 23.4 degrees from upright. It makes the seasons.", line: 12, from: ["FACTS", "ECL"] },
  ],
  check: [
    { term: "axis", ask: "What makes day and night: the Earth's spinning, or its trip around the Sun?", keys: [[["spin", "spins", "spinning", "turning", "turns", "rotation", "rotating", "rotates"]]], not: ["what", "or", "both", "neither"], answer: "its spinning", why: "The Earth turns on its axis and carries us into the light and out again.", from: ["WHAT", "BIGIDEA"] },
    { term: "equator", ask: "What do we call the circle around the Earth, halfway between the poles?", keys: [[["equator"]]], not: ["what", "equinox"], answer: "the equator", why: "It cuts the Earth into the Northern Hemisphere and the Southern Hemisphere.", from: ["WHAT", "BASICS"] },
    { term: "hemisphere", ask: "In July the Northern Hemisphere has summer. What season does the Southern Hemisphere have?", keys: [[["winter", "wintertime"]]], not: ["what", "or"], answer: "winter", why: "When one hemisphere leans toward the Sun, the other leans away.", from: ["WHAT", "FACTS"] },
    { term: "tilt", ask: "Why does the Earth have seasons: because its axis is tilted, or because it comes nearer the Sun?", keys: [[["tilt", "tilts", "tilted", "tilting", "lean", "leans", "leaning", "slant", "slanted"]]], not: ["why", "or", "both", "means", "learning"], answer: "its axis is tilted", why: "The Earth is nearest the Sun in January, when the north has winter.", from: ["LINE", "WHAT"] },
    { term: "orbit", ask: "About how many days does the Earth take to go once around the Sun?", keys: [[["365", "366"]], [["three"], ["hundred"], ["sixty"], ["five", "six"]], [["threehundredsixtyfive"]]], not: ["how"], answer: "365", why: "One trip along the orbit is a year.", from: ["FACTS", "BASICS"] },
    { term: "equinox", ask: "Twice a year, day and night are nearly equal. What do we call that time?", keys: [[["equinox", "equinoxes"]]], not: ["what", "equator"], answer: "an equinox", why: "Neither hemisphere leans toward the Sun then.", from: ["VIEW", "SPACE"] },
  ],
  sources: {
    FACTS: S("Facts About Earth", "NASA Science", "https://science.nasa.gov/earth/facts/"),
    WHAT: S("What Is Earth? (Grades 5-8)", "NASA", "https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-earth-grades-5-8/"),
    SPACE: S("Seeing Equinoxes and Solstices from Space", "NASA Science, Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/seeing-equinoxes-and-solstices-from-space-52248/"),
    JUNE: S("June Solstice Brings Summer, Winter Seasons", "NASA", "https://www.nasa.gov/blogs/watch-the-skies/2021/06/17/june-solstice-brings-summer-winter-seasons/"),
    BASICS: S("Basics of Space Flight, Chapter 2: Reference Systems", "NASA Science", "https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/"),
    SKYWATCH: S("What's Up: June 2025 Skywatching Tips from NASA", "NASA Science", "https://science.nasa.gov/solar-system/skywatching/whats-up-june-2025-skywatching-tips-from-nasa/"),
    LINE: S("Follow The Line", "NASA Science", "https://science.nasa.gov/svs/follow-the-line/"),
    VIEW: S("An Epic View of the Seasons", "NASA Science, Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/an-epic-view-of-the-seasons/"),
    BIGIDEA: S("Heliophysics Big Idea 1.1", "NASA Science", "https://science.nasa.gov/learn/heat/big-ideas/big-idea-1-1/"),
    CYCLES: S("Milankovitch (Orbital) Cycles and Their Role in Earth's Climate", "NASA Science", "https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    SAFE: S("Eclipse Viewing Safety", "NASA Science", "https://science.nasa.gov/eclipses/safety/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
