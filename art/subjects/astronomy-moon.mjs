/* Astronomy, unit 2: The Moon (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/moon.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-astronomy.md. */
import { story, scene } from "../stories/moon.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "astronomy-moon", story, scene,
  lines: [["PHASES", "FACTS"], ["PHASES"], ["PHASES", "FACTS"], ["ECL", "QUESTIONS"], ["PHASES", "SAFE"], ["PHASES", "QUESTIONS"], ["PHASES", "SOUTHUP", "QUESTIONS"], ["PHASES", "FACTS", "ECLIPSES"], ["PHASES"], ["LOCK", "QUESTIONS"], ["QUESTIONS", "FACTS"], ["TIDES"]],
  terms: [
    { term: "phase", means: "One of the shapes that the Moon seems to take as we see more or less of its lit half.", line: 4, from: ["ECL", "PHASES"] },
    { term: "new Moon", means: "The phase when the Moon's lit half faces away from us, and we cannot see it.", line: 5, from: ["ECL", "PHASES"] },
    { term: "crescent", means: "The thin, curved shape of the Moon a few days before or after new Moon.", line: 6, from: ["ECL", "PHASES"] },
    { term: "full Moon", means: "The phase when we see the whole lit half of the Moon.", line: 8, from: ["ECL", "FACTS"] },
    { term: "far side", means: "The side of the Moon that never faces the Earth. It has day and night, as the near side does.", line: 11, from: ["FACTS", "QUESTIONS"] },
    { term: "tide", means: "The regular rise and fall of the sea, caused mostly by the pull of the Moon.", line: 12, from: ["ECL", "TIDES"] },
  ],
  check: [
    { term: "phase", ask: "Does the Earth's shadow make the phases of the Moon?", keys: [[["no", "nope", "does not", "doesnt", "never"]]], not: ["yes"], answer: "no", why: "The phases come from how much of the lit half we can see.", from: ["QUESTIONS"] },
    { term: "crescent", ask: "What do we call the thin, curved shape of the Moon a few days after new Moon?", keys: [[["crescent", "crescents"]]], not: ["what"], answer: "a crescent", why: "The rest of the Moon is there too, but it is night on that part.", from: ["ECL", "PHASES"] },
    { term: "new Moon", ask: "How much of the Moon does the Sun light at new Moon?", keys: [[["half", "50", "fifty", "1 2"]]], not: ["how"], answer: "half", why: "The lit half faces away from us, so we cannot see it.", from: ["PHASES", "QUESTIONS"] },
    { term: "full Moon", ask: "At full Moon, is the Moon on the same side of us as the Sun, or on the opposite side?", keys: [[["opposite", "other", "across"]]], not: ["or", "both", "neither"], answer: "on the opposite side", why: "That is why the full Moon rises as the Sun sets.", from: ["PHASES"] },
    { term: "far side", ask: "Does the Sun ever shine on the far side of the Moon?", keys: [[["yes", "yeah", "yep", "sometimes", "it does"]]], not: ["no", "not", "never", "always"], answer: "yes", why: "At new Moon the far side is in full sunlight.", from: ["QUESTIONS", "FACTS"] },
    { term: "tide", ask: "Whose pull does the most to raise the tides in the sea?", keys: [[["moon", "moons", "lunar"]]], not: ["whose", "both"], answer: "the Moon's", why: "The Sun pulls on the sea too, but it is much farther away.", from: ["TIDES"] },
  ],
  sources: {
    PHASES: S("Moon Phases", "NASA Science", "https://science.nasa.gov/moon/moon-phases/"),
    FACTS: S("Moon Facts", "NASA Science", "https://science.nasa.gov/moon/facts/"),
    LOCK: S("Tidal Locking", "NASA Science", "https://science.nasa.gov/moon/tidal-locking/"),
    TIDES: S("Tides", "NASA Science", "https://science.nasa.gov/moon/tides/"),
    ECLIPSES: S("Eclipses and the Moon", "NASA Science", "https://science.nasa.gov/moon/eclipses/"),
    QUESTIONS: S("Top Moon Questions", "NASA Science", "https://science.nasa.gov/moon/top-moon-questions/"),
    SOUTHUP: S("Moon Phase and Libration, 2025 South Up", "NASA Science", "https://science.nasa.gov/svs/moon-phase-and-libration-2025-south-up/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    SAFE: S("Eclipse Viewing Safety", "NASA Science", "https://science.nasa.gov/eclipses/safety/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
