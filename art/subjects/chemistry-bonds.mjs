/* Chemistry, unit 3: Bonds (plans/stories-and-courses.md, C3). Its words and its drawing are in
   art/stories/bonds.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/bonds.mjs";

const NIGMS = "National Institute of General Medical Sciences", EO = "NASA Science, Earth Observatory", read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "chemistry-bonds", story, scene,
  lines: [["NIGG", "HGLOSS", "NUM"], ["NUM", "ECL"], ["NUM", "ST"], ["CC3", "UGLOSS"], ["UGLOSS", "NIGG", "ECL"], ["ECL", "NUM"], ["NIGG", "SEAR", "DEVA"], ["WEBB", "ED08", "NIGG"], ["ST", "NUM", "STE"]],
  terms: [
    { term: "chemical bond", means: "The pull that keeps atoms joined.", from: ["NIGG", "HGLOSS"] },
    { term: "covalent bond", means: "A bond made by sharing: some electrons belong to both atoms.", from: ["NUM", "ECL"] },
    { term: "ion", means: "An atom, or a group of joined atoms, that has a charge. It has lost or gained electrons.", from: ["NIGG", "UNION", "UGLOSS"] },
    { term: "ionic bond", means: "The pull between a positive ion and a negative ion.", from: ["ECL", "NUM"] },
    { term: "crystal", means: "Matter whose tiny parts are set in an order that repeats, as the ions in salt are.", from: ["NIGG"] },
    { term: "hydrogen bond", means: "A weak pull, such as the one between the hydrogen side of a water molecule and the oxygen side of the next.", from: ["ST", "NIGG"] },
  ],
  check: [
    { term: "covalent bond", ask: "What do two atoms share in a covalent bond?", keys: [[["electron", "electrons"]]], answer: "electrons", why: "In a covalent bond, some electrons belong to both atoms.", from: ["NUM", "ECL"] },
    { term: "ion", ask: "An atom gives up one electron. Is its charge now positive or negative?", keys: [[["positive", "plus"]]], not: ["negative", "minus"], answer: "positive", why: "An electron is negative, so an atom that has lost one is positive.", from: ["ECL", "UGLOSS"] },
    { term: "ionic bond", ask: "Why do a sodium ion and a chlorine ion attract each other?", keys: [[["opposite", "opposites", "unlike"]], [["positive", "plus"], ["negative", "minus"]], [["different"], ["charge", "charges"]], [["gave", "gives", "lost", "loses", "given"], ["took", "takes", "gained", "gains", "taken", "got", "gets"]]], not: ["same", "alike"], answer: "They have opposite charges", why: "The sodium ion is positive and the chlorine ion is negative.", from: ["ECL", "NUM"] },
    { term: "crystal", ask: "What is wrong with this sentence: \"A grain of salt is one pair of ions\"?", keys: [[["many", "crystal", "crystals", "pattern", "millions", "billions", "trillions", "lots", "countless", "huge", "thousands"]], [["more than", "more ions", "lot of", "lots of", "not one", "not just", "isnt just", "not only", "isnt one", "all around", "loads of"]]], answer: "It has a great many ions", why: "They are set in an order that repeats, all through the grain.", from: ["NIGG", "SEAR"] },
    { term: "chemical bond", ask: "Why does copper carry electricity well?", keys: [[["electron", "electrons"], ["free", "freely", "move", "moves", "moving", "loose", "loosely", "flow", "flows", "travel", "shared", "share", "roam"]]], not: ["cannot", "cant"], answer: "Its electrons are free to move", why: "The atoms of copper share electrons, and moving electrons make a current.", from: ["WEBB", "ED08"] },
    { term: "hydrogen bond", ask: "Water molecules in a drop pull weakly on one another. What are these bonds called?", keys: [[["hydrogen", "h"]]], answer: "hydrogen bonds", why: "They are much weaker than the covalent bonds inside each molecule.", from: ["ST", "NUM"] },
  ],
  sources: {
    NIGG: S("Glossary", NIGMS, "https://nigms.nih.gov/education/glossary"),
    HGLOSS: S("Hubble Glossary", "NASA Science", "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/"),
    UGLOSS: S("Universe glossary", "NASA Science", "https://science.nasa.gov/universe/glossary/"),
    NUM: S("Chemistry by the Numbers", NIGMS, "https://nigms.nih.gov/biobeat/2024/10/chemistry-by-the-numbers"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    ST: S("STEMonstrations Classroom Connections: Surface Tension", "NASA", "https://www.nasa.gov/wp-content/uploads/2023/03/stemonstrations-surface-tension.pdf"),
    UNION: S("In Other Words: What Being Unionized Means for Molecules", NIGMS, "https://nigms.nih.gov/biobeat/2024/04/in-other-words-what-being-unionized-means-for-molecules"),
    CC3: S("The Carbon Cycle", EO, "https://science.nasa.gov/earth/earth-observatory/the-carbon-cycle/"),
    SEAR: S("The Allure of Searles Lake Salts", EO, "https://science.nasa.gov/earth/earth-observatory/the-allure-of-searles-lake-salts-153874/"),
    DEVA: S("Salt Flats", "Death Valley National Park, National Park Service", "https://www.nps.gov/deva/learn/nature/salt-flats.htm"),
    WEBB: S("Webb FAQs", "NASA Science", "https://science.nasa.gov/mission/webb/faqs-full/"),
    ED08: S("Earth Day Activity Book 2008", "NASA Science", "https://science.nasa.gov/wp-content/uploads/2023/10/Earth_Day_Activity_Book_2008.pdf"),
    STE: S("Launchpad: Surface Tension On-Board the International Space Station", "NASA Science, eClips", "https://science.nasa.gov/eclips/videos/surface-tension-on-board-the-international-space-station/"),
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
