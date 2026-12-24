/* Physics, unit 1: Motion (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/motion.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-physics.md. */
import { story, scene } from "../stories/motion.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "physics-motion", story, scene,
  lines: [["ECL"], ["ECL"], ["ECL"], ["ECL"], ["ECL", "HUB"], ["ECL", "HUB"], ["ECL"], ["ECL"], ["ECL", "LAWS"], ["ECL", "LAWS", "SECOND"], ["ECL", "LAWS", "SECOND"], ["FIRST", "LAWS"]],
  terms: [
    { term: "motion", means: "What a thing is in while its place is changing.", line: 1, from: ["ECL"] },
    { term: "speed", means: "How far a thing goes in a given time: the distance divided by the time.", line: 3, from: ["ECL"] },
    { term: "velocity", means: "Speed together with its direction.", line: 5, from: ["ECL", "HUB"] },
    { term: "acceleration", means: "How quickly velocity changes, in speed, in direction, or in both.", line: 8, from: ["ECL", "LAWS"] },
    { term: "mass", means: "How much matter there is in a thing.", line: 10, from: ["ECL"] },
    { term: "inertia", means: "How a thing resists a change in its motion, whether it is still or moving.", line: 9, from: ["ECL", "LAWS"] },
    { term: "force", means: "What can start, stop, or turn a thing. A push is a force, and so is a pull.", line: 11, from: ["ECL", "SECOND"] },
  ],
  check: [
    { term: "speed", ask: "A dog runs 10 meters in 2 seconds. What is its speed in meters per second?", keys: [[["5", "five", "5m", "5ms", "5mps"]]], not: ["mph", "miles", "minute", "minutes", "hour", "km", "kmh"], answer: "5 meters per second", why: "Divide the distance by the time: 10 divided by 2 is 5.", from: ["ECL"] },
    { term: "velocity", ask: "Two ducks swim just as fast, one north and one south. What is different, their speed or their velocity?", keys: [[["velocity", "velocities"]]], not: ["what", "both", "neither"], answer: "their velocity", why: "Velocity has a direction, and they go different ways.", from: ["ECL", "HUB"] },
    { term: "acceleration", ask: "A bus turns a corner at a steady speed. Does it accelerate? Answer yes or no.", keys: [[["yes", "yeah", "yep"]]], not: ["no", "nope"], answer: "yes", why: "Its direction changes, so its velocity changes.", from: ["ECL"] },
    { term: "inertia", ask: "What word names the way a still thing stays still and a moving thing keeps moving?", keys: [[["inertia"]]], not: ["momentum"], answer: "inertia", why: "A thing goes on as it is unless a force changes that.", from: ["ECL", "LAWS"] },
    { term: "mass", ask: "Two carts are alike, but one is empty and one is full of bricks. Which is harder to start?", keys: [[["full", "fuller", "bricks", "loaded", "heavy", "heavier", "heaviest"]], [["more mass", "more inertia", "most mass", "greater mass", "bigger mass", "second"]]], not: ["which", "both", "neither"], answer: "the full one", why: "The full cart has more mass, and so more inertia.", from: ["ECL", "LAWS", "SECOND"] },
    { term: "force", ask: "All the forces on a gliding stone cancel out. Will it slow down? Answer yes or no.", keys: [[["no", "nope"]], [["will not", "wont", "does not", "doesnt", "never"]], [["keeps going", "keep going", "same speed", "keeps its speed"]]], not: ["yes", "yeah", "yep"], answer: "no", why: "When the forces cancel, its speed stays the same.", from: ["FIRST", "LAWS"] },
  ],
  sources: {
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    HUB: S("Hubble Glossary", "NASA Science", "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/"),
    FIRST: S("Aircraft Motion: Newton's First Law", "NASA", "https://www.nasa.gov/aeronautics/aeronautics-stem/bga/aircraft-motion-newtons-first-law/"),
    LAWS: S("Newton's Laws of Motion", "NASA", "https://www.nasa.gov/aeronautics/aeronautics-stem/beginners-guide-to-aeronautics/newtons-laws-of-motion/"),
    SECOND: S("STEMonstrations Classroom Connections: Newton's Second Law", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/02/stemonstrations_newtons-second-law.pdf"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
