/* Physics, unit 3: Energy (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/energy.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-physics.md. */
import { story, scene } from "../stories/energy.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "physics-energy", story, scene,
  lines: [["ECL"], ["COASTER", "HUB"], ["COASTER"], ["ECL", "COASTER"], ["COASTER", "ECL"], ["COASTER"], ["COASTER"], ["COASTER"], ["COASTER"], ["ECL", "HUB"], ["THERMAL", "NPS"], ["THERMAL"]],
  terms: [
    { term: "energy", means: "What it takes to lift a thing, set it moving, or warm it. It has many forms.", line: 1, from: ["ECL"] },
    { term: "potential energy", means: "Stored energy. A raised thing has it, because the Earth pulls on it.", line: 2, from: ["COASTER", "HUB"] },
    { term: "joule", means: "A unit of energy. Lifting a small apple 1 meter takes about 1.", line: 4, from: ["ECL", "COASTER"] },
    { term: "kinetic energy", means: "The energy that a thing has because it moves.", line: 5, from: ["ECL", "HUB"] },
    { term: "friction", means: "The rubbing of one thing on another. It turns energy of motion into thermal energy.", line: 8, from: ["COASTER"] },
    { term: "thermal energy", means: "The energy of a thing's moving particles. The warmer a thing is, the more it has. People often call it heat.", line: 11, from: ["NPS", "THERMAL"] },
  ],
  check: [
    { term: "kinetic energy", ask: "Where does a roller coaster car have the most kinetic energy, at the top of a hill or at the bottom?", keys: [[["bottom", "lowest", "foot"]]], not: ["where", "or", "both"], answer: "at the bottom", why: "It is fastest there, and the faster it goes, the more it has.", from: ["COASTER"] },
    { term: "potential energy", ask: "A book lies still on a high shelf. Does being high up give it potential energy or kinetic energy?", keys: [[["potential"]]], not: ["does", "or", "both", "neither"], answer: "potential energy", why: "It was lifted against the Earth's pull, and that stored the energy.", from: ["COASTER", "HUB"] },
    { term: "friction", ask: "When you rub your hands together, what does friction turn their motion into?", keys: [[["thermal", "heat", "warmth", "warm", "warmer", "hot"]]], not: ["what"], answer: "thermal energy", why: "Your hands get warmer. Many people call it heat.", from: ["COASTER"] },
    { term: "thermal energy", ask: "You touch an ice cube. Does thermal energy go into your hand, or out of it?", keys: [[["out", "leaves", "leave", "leaving"]], [["into the ice", "to the ice", "in the ice", "from my hand", "from your hand", "from the hand"]]], not: ["does", "or", "both"], answer: "out of it", why: "It goes from the warmer thing to the cooler one, and the ice is cooler.", from: ["THERMAL"] },
    { term: "joule", ask: "The meter is a unit of length. What is the unit of energy?", keys: [[["joule", "joules", "j", "calorie", "calories"]]], not: ["what"], answer: "the joule", why: "Lifting a small apple 1 meter takes about 1 joule.", from: ["ECL", "COASTER"] },
    { term: "energy", ask: "A ball rolls over the grass, slows down, and stops. Has its energy been used up? Answer yes or no.", keys: [[["no", "nope", "not used up", "not gone"]], [["thermal", "heat", "warmed", "changed", "spread"]]], not: ["yes", "yeah", "yep"], answer: "no", why: "It has turned into thermal energy, in the ball, the grass, and the air.", from: ["COASTER", "ECL"] },
  ],
  sources: {
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    COASTER: S("STEMonstrations Classroom Connections: Kinetic and Potential Energy", "NASA", "https://www.nasa.gov/wp-content/uploads/2023/03/stemonstrations-kinetic-potential-energy.pdf"),
    HUB: S("Hubble Glossary", "NASA Science", "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/"),
    THERMAL: S("Thermal Energy Transfer, Classroom Connection", "NASA", "https://www.nasa.gov/wp-content/uploads/2024/04/thermal-energy-transfer-classroom-connection-final-v508.pdf"),
    NPS: S("Heat, Light, and Sound", "National Park Service", "https://www.nps.gov/teachers/classrooms/heat-light-and-sound.htm"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
