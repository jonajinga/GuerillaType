/* Chemistry, unit 5: Acids and bases (plans/stories-and-courses.md, C3). Its words and its drawing are
   in art/stories/acids.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/acids.mjs";

const NIGMS = "National Institute of General Medical Sciences", EO = "NASA Science, Earth Observatory", NPS = "National Park Service", read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "chemistry-acids", story, scene,
  lines: [["ECL", "NPSOA"], ["O2CO2", "BASES"], ["ESTM", "NPSPC", "FISH", "JAVA", "NATRON"], ["FISH", "NPSOA", "ECL"], ["TRACE"], ["O2CO2", "BASES", "NPSPC"], ["CC3", "NPSPC"], ["JECA", "CAVE", "GRBA", "OZAR"], ["CC3", "NPSOA", "FISH", "OSVC"]],
  terms: [
    { term: "acid", means: "A substance that gives off hydrogen ions in water. Lemon juice and vinegar are acids.", from: ["ECL", "NPSOA"] },
    { term: "base", means: "A substance that takes up hydrogen ions, as baking soda does. Some bases give off hydroxide ions.", from: ["O2CO2", "BASES", "ECL"] },
    { term: "pH", means: "A number that tells how acidic or how basic a liquid is. The lower it is, the more acidic.", from: ["ESTM", "FISH", "NPSOA"] },
    { term: "neutral", means: "Neither acidic nor basic. Pure water is neutral, at pH 7.", from: ["ESTM", "NPSPC"] },
    { term: "indicator", means: "A substance whose color shows whether a liquid is acidic or basic.", from: ["TRACE"] },
    { term: "carbonic acid", means: "The weak acid that water and carbon dioxide make.", from: ["NPSOA", "CC3"] },
  ],
  check: [
    { term: "acid", ask: "Which ions does an acid give off in water?", keys: [[["hydrogen", "protons", "h"]]], not: ["hydroxide"], answer: "hydrogen ions", why: "The more hydrogen ions there are in the water, the more acidic it is.", from: ["ECL", "NPSOA"] },
    { term: "base", ask: "Lemon juice, baking soda, vinegar: which one is a base?", keys: [[["baking", "bicarbonate"]], [["soda"]]], not: ["lemon", "vinegar"], answer: "baking soda", why: "Baking soda takes up hydrogen ions. Lemon juice and vinegar give them off.", from: ["O2CO2", "BASES", "CLEAN"] },
    { term: "pH", ask: "What is wrong with this sentence: \"The sea is an acid now\"?", keys: [[["basic", "base", "alkaline"]], [["above 7", "over 7", "more than 7", "higher than 7", "about 8", "is 8", "8 1", "around 8"]], [["not an acid", "isnt an acid", "not acid", "isnt acid", "not acidic", "isnt acidic", "never an acid", "no acid"]]], not: ["nothing"], answer: "It is still basic", why: "Its pH is about 8.1, which is above 7. It is only less basic than before.", from: ["CC3", "NPSOA", "FISH"] },
    { term: "neutral", ask: "What pH does pure water have?", keys: [[["7", "seven"]]], answer: "7", why: "7 is the middle of the scale, neither acidic nor basic.", from: ["ESTM", "NPSPC"] },
    { term: "pH", ask: "How many times as many hydrogen ions are there at pH 3 as at pH 4?", keys: [[["ten", "10", "10x", "tenfold"]]], not: ["hundred", "100"], answer: "ten times", why: "Each step down the scale is ten times as many.", from: ["FISH", "APPJ", "NPSOA"] },
    { term: "carbonic acid", ask: "What does rain take up from the air that makes it a little acidic?", keys: [[["dioxide", "co2"]]], not: ["monoxide"], answer: "carbon dioxide", why: "Carbon dioxide and water make carbonic acid, a weak acid.", from: ["CC3", "NPSPC"] },
    { term: "indicator", ask: "Red cabbage juice shows by its color whether a liquid is an acid or a base. What is such a substance called?", keys: [[["indicator", "indicators"]]], answer: "an indicator", why: "An indicator goes one color in an acid and another in a base.", from: ["TRACE"] },
  ],
  sources: {
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    NPSOA: S("Ocean Acidification", NPS, "https://www.nps.gov/subjects/oceans/acidification.htm"),
    O2CO2: S("Making Oxygen and Carbon Dioxide", "NASA, Museum in a Box", "https://www.nasa.gov/wp-content/uploads/2023/06/making-o2-and-co2.pdf"),
    BASES: S("In Other Words: Not All Bases Are in the Ballpark", NIGMS, "https://nigms.nih.gov/biobeat/2023/03/in-other-words-not-all-bases-are-in-the-ballpark"),
    ESTM: S("Monitoring Estuaries", "NOAA, National Ocean Service", "https://oceanservice.noaa.gov/education/tutorial_estuaries/est10_monitor.html"),
    NPSPC: S("Physical & Chemical Changes in Matter", NPS, "https://www.nps.gov/teachers/classrooms/physical-chemical-changes-in-matter.htm"),
    FISH: S("How Will Changing Ocean Chemistry Affect the Shellfish We Eat?", "NOAA Fisheries", "https://www.fisheries.noaa.gov/feature-story/how-will-changing-ocean-chemistry-affect-shellfish-we-eat"),
    JAVA: S("Acid Lake in Java", EO, "https://science.nasa.gov/earth/earth-observatory/acid-lake-in-java-84305/"),
    NATRON: S("Lake Natron, Tanzania", EO, "https://science.nasa.gov/earth/earth-observatory/lake-natron-tanzania-3042/"),
    APPJ: S("Museum Handbook, Part I, Appendix J: Curatorial Care of Paper Objects", NPS, "https://www.nps.gov/subjects/museums/upload/MHI_AppJ_PaperObjects.pdf"),
    TRACE: S("Contact Tracing, Student Instructions", "CDC Museum, Centers for Disease Control and Prevention", "https://www.cdc.gov/museum/pdf/cdcm-pha-stem-lesson-contact-tracing-instructions.pdf"),
    CLEAN: S("Cleaning Water", "NASA", "https://www.nasa.gov/wp-content/uploads/2012/02/146846main_cleaning_water_educator.pdf"),
    CC3: S("The Carbon Cycle", EO, "https://science.nasa.gov/earth/earth-observatory/the-carbon-cycle/"),
    JECA: S("Geology of Jewel Cave", "Jewel Cave National Monument, National Park Service", "https://www.nps.gov/jeca/learn/nature/geology-of-jewel-cave.htm"),
    CAVE: S("Geologic Formations", "Carlsbad Caverns National Park, National Park Service", "https://www.nps.gov/cave/learn/nature/geologicformations.htm"),
    GRBA: S("Cave Geology in Depth", "Great Basin National Park, National Park Service", "https://www.nps.gov/grba/planyourvisit/cave-geology-in-depth.htm"),
    OZAR: S("How Stalactites and Stalagmites Form", "Ozark National Scenic Riverways, National Park Service", "https://www.nps.gov/ozar/learn/education/speleothems.htm"),
    OSVC: S("What is Ocean Acidification?", "NOAA, National Ocean Service", "https://oceanservice.noaa.gov/facts/acidification.html"),
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
