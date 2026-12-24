/* Chemistry, unit 6: States of matter (plans/stories-and-courses.md, C3). Its words and its drawing are
   in art/stories/states.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/states.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "chemistry-states", story, scene,
  lines: [["PHASE", "NPSPC", "SUNALP"], ["PHASE", "NPSPC", "ECL", "SUNALP"], ["PHASE", "ECL", "SUNALP"], ["MHI4", "ECL"], ["WCONV", "OFREEZE", "PHASE"], ["SUITS", "PARA", "YELL"], ["HAVO", "CLOUDS", "STEAMF"], ["CLOUDS", "EVTR"], ["BRCA", "ALPW", "CASP", "MARSW"], ["HELIO", "PHASE", "CURI"]],
  terms: [
    { term: "solid", means: "Matter that keeps its shape. Its particles shake in place.", from: ["PHASE", "SUNALP"] },
    { term: "liquid", means: "Matter that flows into the shape of what holds it, but takes up no more room than before.", from: ["PHASE", "NPSPC"] },
    { term: "gas", means: "Matter that fills all the room it has. Its particles are far apart.", from: ["PHASE", "SUNALP"] },
    { term: "evaporation", means: "The change of a liquid to a gas at its surface, as when a puddle dries.", from: ["ECL", "CLOUDS"] },
    { term: "condensation", means: "The change of a gas to a liquid, as when dew forms.", from: ["ECL", "MHI4"] },
    { term: "plasma", means: "A state like a gas, in which electrons have come away from the atoms.", from: ["HELIO", "PHASE"] },
  ],
  check: [
    { term: "solid", ask: "What do the particles of a solid do?", keys: [[["shake", "shakes", "shaking", "vibrate", "vibrates", "vibrating", "wobble", "jiggle", "jiggles", "wiggle", "shiver", "tremble"]], [["move", "stay", "moving"], ["place", "spot"]]], not: ["fly", "flow", "slip"], answer: "They shake in place", why: "They are close together, and none leaves its place.", from: ["SUNALP"] },
    { term: "gas", ask: "In which of the three states are the particles farthest apart?", keys: [[["gas", "gases", "vapor", "gaseous"]]], not: ["liquid", "solid"], answer: "in a gas", why: "In a solid and in a liquid the particles are close together.", from: ["SUNALP"] },
    { term: "liquid", ask: "Water is poured from a tall glass into a bowl. What changes, its shape or the room it takes up?", keys: [[["shape"]]], not: ["room", "both", "neither"], answer: "its shape", why: "A liquid takes the shape of what holds it, and there is still as much of it.", from: ["PHASE", "NPSPC"] },
    { term: "evaporation", ask: "A puddle dries on a cool day. Where does the water go?", keys: [[["air", "sky", "atmosphere", "vapor", "gas"]], [["evaporate", "evaporates", "evaporated", "evaporation"]]], not: ["nowhere"], answer: "into the air", why: "It turns to vapor at its surface. It need not boil.", from: ["CLOUDS"] },
    { term: "condensation", ask: "What is wrong with this sentence: \"The white cloud over a kettle is a gas\"?", keys: [[["drops", "drop", "droplet", "droplets", "liquid", "condensed", "condenses", "condensation"]], [["tiny", "little", "small"], ["water"]], [["not a gas", "isnt a gas", "not gas", "isnt gas"]]], not: ["nothing"], answer: "It is tiny drops of water", why: "The gas, water vapor, cannot be seen. In cooler air it turns to drops.", from: ["HAVO", "CLOUDS"] },
    { term: "plasma", ask: "What is the fourth state of matter, which the Sun is made of?", keys: [[["plasma", "plasmas"]]], answer: "plasma", why: "In a plasma, electrons have come away from the atoms.", from: ["HELIO"] },
    { term: "solid", ask: "What is wrong with this sentence: \"When ice melts, its molecules melt too\"?", keys: [[["same", "unchanged"]], [["still water", "still h2o", "not melt", "dont melt", "do not melt", "never melt", "not change", "dont change", "do not change", "not changed", "cant melt", "cannot melt"]], [["move", "slip", "slide", "loose", "looser", "apart"]]], not: ["nothing"], answer: "The molecules stay the same", why: "They only come loose from their places. Each is still a molecule of water.", from: ["PHASE", "NPSPC"] },
  ],
  sources: {
    PHASE: S("Phases of Matter", "NASA", "https://www.nasa.gov/aeronautics/aeronautics-stem/bga/phases-of-matter/"),
    NPSPC: S("Physical & Chemical Changes in Matter", "National Park Service", "https://www.nps.gov/teachers/classrooms/physical-chemical-changes-in-matter.htm"),
    SUNALP: S("How was the Sun different when it formed compared to now?", "NASA Science, Astrobiology Learning Progressions", "https://science.nasa.gov/astrobiology/learning-resources/alp/sun-when-it-formed/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    MHI4: S("Museum Handbook, Part I, Chapter 4: Museum Collections Environment", "National Park Service", "https://www.nps.gov/subjects/museums/upload/MHI_Ch4_Environment.pdf"),
    WCONV: S("Webb Conversations: Freezing NASA's Webb Telescope Is a Matter of Survival", "NASA", "https://www.nasa.gov/universe/webb-conversations-freezing-nasas-webb-telescope-is-a-matter-of-survival/"),
    OFREEZE: S("Can the ocean freeze?", "NOAA, National Ocean Service", "https://oceanservice.noaa.gov/facts/oceanfreeze.html"),
    SUITS: S("Why Do We Really Need Pressure Suits?", "NASA, Museum in a Box", "https://www.nasa.gov/wp-content/uploads/2023/05/dressing-for-altitude-nov-2017.pdf"),
    PARA: S("Magma Melts and Eruption Types", "Grand Canyon-Parashant National Monument, National Park Service", "https://www.nps.gov/para/learn/nature/magma-melts-and-eruption-types.htm"),
    YELL: S("Hydrothermal Features", "Yellowstone National Park, National Park Service", "https://www.nps.gov/yell/learn/nature/hydrothermal-features.htm"),
    HAVO: S("Lava Lakes", "Hawai'i Volcanoes National Park, National Park Service", "https://www.nps.gov/havo/learn/nature/lava-lakes.htm"),
    CLOUDS: S("How Do Clouds Form?", "NASA Science, for kids", "https://science.nasa.gov/kids/earth/how-do-clouds-form/"),
    STEAMF: S("Steam Fog over the Great Lakes", "NASA Science, Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/steam-fog-over-the-great-lakes-82777/"),
    EVTR: S("Evaporation and Transpiration", "NASA Science, Scientific Visualization Studio", "https://science.nasa.gov/svs/evaporation-and-transpiration/"),
    BRCA: S("Hoodoos", "Bryce Canyon National Park, National Park Service", "https://www.nps.gov/brca/learn/nature/hoodoos.htm"),
    ALPW: S("Why is water so important for life as we know it?", "NASA Science, Astrobiology Learning Progressions", "https://science.nasa.gov/astrobiology/learning-resources/alp/water-so-important-for-life/"),
    CASP: S("Ice on the Caspian Sea", "NASA Science, Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/ice-on-the-caspian-sea-80745/"),
    MARSW: S("NASA Explores a Winter Wonderland on Mars", "NASA", "https://www.nasa.gov/solar-system/nasa-explores-a-winter-wonderland-on-mars/"),
    HELIO: S("The Heliopedia", "NASA Science", "https://science.nasa.gov/reference/the-heliopedia/"),
    CURI: S("Plasma, Plasma, Everywhere!", "NASA, Curious Universe", "https://www.nasa.gov/podcasts/curious-universe/plasma-plasma-everywhere/"),
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
