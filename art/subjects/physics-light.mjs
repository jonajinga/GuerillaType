/* Physics, unit 5: Light (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/light.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-physics.md. */
import { story, scene } from "../stories/light.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "physics-light", story, scene,
  lines: [["ANATOMY", "SAFE"], ["YEAR", "ECL", "MOON"], ["NPS", "BLOOD"], ["BEHAV", "ECL"], ["BEHAV", "VISIBLE"], ["BEHAV", "ECL"], ["VISIBLE", "BEHAV"], ["VISIBLE", "INTRO"], ["BEHAV"], ["BEHAV", "ECL"], ["BEHAV", "BLOOD"], ["RAYS", "BLOOD"]],
  terms: [
    { term: "reflection", means: "The bouncing of light off a thing.", line: 4, from: ["ECL", "BEHAV"] },
    { term: "refraction", means: "The bending of light as it goes from one clear thing into another, such as from air into water.", line: 6, from: ["ECL", "BEHAV"] },
    { term: "prism", means: "A block of clear glass with flat, slanting sides, which parts light into its colors.", line: 7, from: ["VISIBLE", "BEHAV"] },
    { term: "visible light", means: "The light that our eyes can see, from red to violet.", line: 8, from: ["VISIBLE", "ECL"] },
    { term: "absorb", means: "To take in. A thing that absorbs light grows warmer.", line: 10, from: ["ECL", "BEHAV"] },
    { term: "scatter", means: "To send light off on all sides, as the air does with blue.", line: 11, from: ["BEHAV"] },
  ],
  check: [
    { term: "reflection", ask: "What do we call it when light bounces off a mirror?", keys: [[["reflection", "reflect", "reflects", "reflected", "reflecting"]]], not: ["refraction", "refract", "refracts", "refracted", "refracting", "what"], answer: "reflection", why: "Light that is reflected goes off in a new direction.", from: ["BEHAV", "ECL"] },
    { term: "refraction", ask: "What do we call it when light bends as it goes from air into water?", keys: [[["refraction", "refract", "refracts", "refracted", "refracting"]]], not: ["reflection", "reflect", "reflects", "reflected", "reflecting", "what"], answer: "refraction", why: "Light slows as it goes into the water, and that bends it.", from: ["BEHAV", "ECL"] },
    { term: "prism", ask: "Does a prism add color to white light, or part the colors that are in it?", keys: [[["part", "parts", "parted", "parting", "separate", "separates", "separated", "split", "splits", "spreads", "spread", "already"]]], not: ["does", "or"], answer: "It parts the colors", why: "All the colors are in the white light before it goes in.", from: ["VISIBLE", "BEHAV"] },
    { term: "visible light", ask: "Which color of the rainbow has the longest waves?", keys: [[["red"]]], not: ["which"], answer: "red", why: "Violet has the shortest, and the others lie between.", from: ["VISIBLE"] },
    { term: "absorb", ask: "Two stones lie in the sun, one black and one white. Which absorbs more light and grows warmer?", keys: [[["black", "dark", "darker"]]], not: ["which", "both", "neither"], answer: "the black one", why: "The white one sends most of the light back.", from: ["BEHAV", "ECL"] },
    { term: "scatter", ask: "Which color of light does the air scatter more, red or blue?", keys: [[["blue"]]], not: ["which", "or", "both"], answer: "blue", why: "Blue light comes from all over the sky, and so the sky looks blue.", from: ["BEHAV"] },
  ],
  sources: {
    ANATOMY: S("Anatomy of an Electromagnetic Wave", "NASA Science", "https://science.nasa.gov/ems/02_anatomy/"),
    BEHAV: S("Wave Behaviors", "NASA Science", "https://science.nasa.gov/ems/03_behaviors/"),
    VISIBLE: S("Visible Light", "NASA Science", "https://science.nasa.gov/ems/09_visiblelight/"),
    INTRO: S("Introduction to the Electromagnetic Spectrum", "NASA Science", "https://science.nasa.gov/ems/01_intro/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    NPS: S("Heat, Light, and Sound", "National Park Service", "https://www.nps.gov/teachers/classrooms/heat-light-and-sound.htm"),
    YEAR: S("What is a light-year?", "NASA Science", "https://science.nasa.gov/exoplanets/what-is-a-light-year/"),
    MOON: S("Moon Facts", "NASA Science", "https://science.nasa.gov/moon/facts/"),
    BLOOD: S("Super Blood Moon: Your Questions Answered", "NASA Science", "https://science.nasa.gov/solar-system/moon/super-blood-moon-your-questions-answered/"),
    RAYS: S("Crepuscular Rays and Light Scattering", "NASA Science, Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/crepuscular-rays-and-light-scattering-150090/"),
    SAFE: S("Eclipse Viewing Safety", "NASA Science", "https://science.nasa.gov/eclipses/safety/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
