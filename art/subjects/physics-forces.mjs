/* Physics, unit 2: Forces (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/forces.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-physics.md. */
import { story, scene } from "../stories/forces.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
const N = "https://www.nasa.gov/aeronautics/aeronautics-stem/";
export const unit = {
  id: "physics-forces", story, scene,
  lines: [["ECL", "DRAG"], ["ECL", "FIRST"], ["ECL", "SECOND"], ["SECOND"], ["LAWS", "SECOND"], ["LAWS", "THIRD"], ["THIRD", "ECL"], ["WEIGHT", "ECL", "MICRO", "LAWS"], ["MVW", "FALL"], ["DRAG", "ECL"], ["MICRO", "FALL"], ["MICRO", "FALL2"]],
  terms: [
    { term: "balanced forces", means: "Forces on one thing that cancel, so that its motion does not change.", line: 2, from: ["ECL"] },
    { term: "unbalanced forces", means: "Forces on one thing that do not cancel, so that its motion changes.", line: 3, from: ["ECL", "SECOND"] },
    { term: "force pair", means: "The two equal forces that two things put on each other, in opposite directions.", line: 7, from: ["THIRD", "LAWS"] },
    { term: "gravity", means: "The pull that any two things have on each other because of their mass.", line: 8, from: ["MVW", "MICRO"] },
    { term: "weight", means: "The pull of gravity on a thing. It is less on the Moon, though the mass is the same.", line: 9, from: ["ECL", "MVW"] },
    { term: "drag", means: "The push of air or water against a thing that moves through it.", line: 10, from: ["DRAG", "ECL"] },
  ],
  check: [
    { term: "balanced forces", ask: "A sled glides straight on at a steady speed. Are the forces on it balanced? Answer yes or no.", keys: [[["yes", "yeah", "yep"]]], not: ["no", "nope"], answer: "yes", why: "Its motion does not change, so the forces cancel.", from: ["ECL", "FIRST"] },
    { term: "unbalanced forces", ask: "A cart rolls to the right. The only push on it points left. What happens to its speed?", keys: [[["slow", "slows", "slower", "slowed", "slowing", "less", "lower", "decreases", "decrease", "drops", "down", "falls", "smaller", "reduces", "reduced", "stops"]]], not: ["what", "increase", "increases", "increased"], answer: "It slows down", why: "The push is against the way it moves.", from: ["ECL", "SECOND"] },
    { term: "force pair", ask: "A cub pushes on a big bear. Does the bear push back harder, less hard, or just as hard?", keys: [[["just as hard", "as hard as", "exactly as hard", "equally", "equal", "same"]]], not: ["does", "or"], alone: "as hard", answer: "just as hard", why: "The two forces of a pair are equal, whatever the size of the two.", from: ["LAWS", "THIRD"] },
    { term: "weight", ask: "A rock is taken from the Earth to the Moon. Which changes, its mass or its weight?", keys: [[["weight", "weighs", "lighter"]]], not: ["which", "both", "neither"], answer: "its weight", why: "The Moon pulls it less. There is as much of the rock as before.", from: ["MVW", "FALL"] },
    { term: "drag", ask: "What force slows a feather as it falls through the air?", keys: [[["drag"]], [["air resistance", "air friction"]]], not: [], answer: "drag", why: "Air pushes against whatever moves through it.", from: ["MICRO", "DRAG"] },
    { term: "gravity", ask: "With no air in the way, a marble and a bowling ball are dropped from one height at once. Which lands first?", keys: [[["neither", "both", "same", "together", "tie", "equal", "none"]]], not: ["which"], answer: "neither", why: "Gravity speeds up all falling things alike when no air is in the way.", from: ["MICRO", "FALL"] },
  ],
  sources: {
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    LAWS: S("Newton's Laws of Motion", "NASA", `${N}beginners-guide-to-aeronautics/newtons-laws-of-motion/`),
    FIRST: S("Aircraft Motion: Newton's First Law", "NASA", `${N}bga/aircraft-motion-newtons-first-law/`),
    SECOND: S("STEMonstrations Classroom Connections: Newton's Second Law", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/02/stemonstrations_newtons-second-law.pdf"),
    THIRD: S("STEMonstrations Classroom Connections: Newton's Third Law", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/03/stemonstrations_newtons-third-law.pdf"),
    WEIGHT: S("What is Weight?", "NASA", `${N}bga/what-is-weight/`),
    DRAG: S("What is Drag?", "NASA", `${N}bga/what-is-drag/`),
    MICRO: S("What Is Microgravity? (Grades 5-8)", "NASA", "https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/"),
    MVW: S("Mass vs. Weight: Introduction", "NASA", "https://www.nasa.gov/wp-content/uploads/2011/10/591747main_mvw_intro.pdf"),
    FALL: S("Free Falling Objects", "NASA", `${N}bga/free-falling-objects/`),
    FALL2: S("Motion of Free Falling Object", "NASA", `${N}bga/motion-of-free-falling-object/`),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
