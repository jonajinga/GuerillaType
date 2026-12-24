/* Chemistry, unit 4: Reactions (plans/stories-and-courses.md, C3). Its words and its drawing are in
   art/stories/reactions.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/reactions.mjs";

const NIGMS = "National Institute of General Medical Sciences", EO = "NASA Science, Earth Observatory", ALP = "NASA Science, Astrobiology", NPS = "National Park Service", read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "chemistry-reactions", story, scene,
  lines: [["EARLY", "ECL", "COM"], ["PHASE", "NPSPC"], ["SHUT", "ECL"], ["ECL", "COM"], ["COM", "NPSPC"], ["COMB", "ECL", "FTRI2"], ["MOONR", "O2CO2"], ["COMB", "SRCS", "CC3"], ["NIGG", "ENZG", "META", "FFLY", "NFFLY"]],
  terms: [
    { term: "chemical reaction", means: "A change that leaves atoms joined in new ways, as new substances.", from: ["EARLY", "ECL"] },
    { term: "reactant", means: "What a reaction starts with, such as the hydrogen and oxygen that make water.", from: ["COM"] },
    { term: "product", means: "A substance that a reaction makes.", from: ["COM"] },
    { term: "chemical equation", means: "A line that shows what goes into a reaction and what comes out, with the count of each.", from: ["ECL", "COM"] },
    { term: "combustion", means: "Another word for burning, in which a fuel reacts fast with oxygen and heat comes out.", from: ["COMB"] },
    { term: "catalyst", means: "A helper in a reaction. With it the reaction goes faster, and at the end it is there again.", from: ["NIGG", "ENZG", "META"] },
  ],
  check: [
    { term: "chemical reaction", ask: "Paper is torn, and paper is burned. Which one is a chemical reaction?", keys: [[["burn", "burns", "burned", "burning", "burnt", "fire"]]], not: ["tearing", "torn", "tear", "both", "neither"], answer: "the burning", why: "Burning makes new substances. Torn paper is still paper.", from: ["NPSPC"] },
    { term: "product", ask: "Hydrogen and oxygen react. What is the product?", keys: [[["water", "h2o", "steam"]]], not: ["peroxide"], answer: "water", why: "The hydrogen and the oxygen are the reactants, and water is what they make.", from: ["SHUT", "ECL"] },
    { term: "reactant", ask: "Hydrogen and oxygen react and make water. What are the hydrogen and the oxygen called?", keys: [[["reactant", "reactants"]]], not: ["product", "products"], answer: "reactants", why: "A reaction starts with its reactants and ends with its products.", from: ["COM"] },
    { term: "chemical equation", ask: "What does the first 2 mean in 2H2 + O2 -> 2H2O?", keys: [[["two", "2"], ["molecule", "molecules"]], [["two of hydrogen", "2 of hydrogen", "two hydrogens", "2 hydrogens", "two h2", "2 h2", "two of h2", "2 of h2", "two lots", "twice"]]], not: ["atoms", "atom", "oxygen", "water"], answer: "two molecules of hydrogen", why: "A number in front counts molecules, and a small number after a letter counts atoms.", from: ["COM", "ECL"] },
    { term: "chemical reaction", ask: "What is wrong with this sentence: \"When a log burns, its atoms are destroyed\"?", keys: [[["gas", "gases", "smoke", "ash", "air", "vapor", "steam", "dioxide"]], [["not destroyed", "arent destroyed", "never destroyed", "not lost", "arent lost", "never lost", "not gone", "dont disappear", "do not disappear", "cant be destroyed", "cannot be destroyed", "not disappear", "still there", "still here", "still exist", "none are lost", "no atom is lost", "no atoms are lost"]], [["atom", "atoms", "they"], ["stay", "stays", "remain", "remains", "move", "moved", "join", "joined", "rearranged", "rearrange", "regrouped", "kept", "saved", "same", "part"]]], not: ["nothing"], answer: "Its atoms are not destroyed", why: "They go off in gases and smoke, or stay in the ash.", from: ["COM", "NPSPC"] },
    { term: "combustion", ask: "Which gas from the air does a fire need?", keys: [[["oxygen", "o2"]]], not: ["dioxide"], answer: "oxygen", why: "A fire needs fuel, oxygen, and heat. Take one away and it goes out.", from: ["ECL", "FTRI2"] },
    { term: "catalyst", ask: "What becomes of a catalyst when the reaction is over?", keys: [[["nothing", "unchanged", "same", "reused", "remains", "remain"]], [["still there", "still here", "is left", "left over", "used again", "use again", "works again", "not used up", "isnt used up", "never used up", "not changed", "isnt changed", "does not change", "doesnt change", "not destroyed", "isnt destroyed", "comes out", "stays", "it is free", "over again", "over and over", "do it again", "there again"]]], not: ["gone", "disappears"], answer: "It is still there, unchanged", why: "A catalyst is not used up, so it can do its work again.", from: ["ENZG", "META"] },
  ],
  sources: {
    EARLY: S("What was the Earth like right after it formed?", ALP, "https://science.nasa.gov/astrobiology/learning-resources/alp/earth-right-after-it-formed/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
    COM: S("Conservation of Mass", "NASA, STEMonstrations", "https://www.nasa.gov/wp-content/uploads/2023/04/conservation-of-mass-cc-ms-version1e.pdf"),
    NPSPC: S("Physical & Chemical Changes in Matter", NPS, "https://www.nps.gov/teachers/classrooms/physical-chemical-changes-in-matter.htm"),
    PHASE: S("Phases of Matter", "NASA", "https://www.nasa.gov/aeronautics/aeronautics-stem/bga/phases-of-matter/"),
    SHUT: S("The Space Shuttle", "NASA", "https://www.nasa.gov/reference/the-space-shuttle/"),
    COMB: S("Combustion", "NASA", "https://www.nasa.gov/aeronautics/aeronautics-stem/bga/combustion/"),
    FTRI2: S("Wildland Fire Facts: There Must Be All Three", NPS, "https://www.nps.gov/articles/wildlandfire-facts-fuel-heat-oxygen.htm"),
    MOONR: S("The Moon Is Rusting, and Researchers Want to Know Why", "NASA", "https://www.nasa.gov/solar-system/moon/the-moon-is-rusting-and-researchers-want-to-know-why/"),
    O2CO2: S("Making Oxygen and Carbon Dioxide", "NASA, Museum in a Box", "https://www.nasa.gov/wp-content/uploads/2023/06/making-o2-and-co2.pdf"),
    SRCS: S("What are the sources of life's building blocks within the Earth?", ALP, "https://science.nasa.gov/astrobiology/learning-resources/alp/sources-of-lifes-building-blocks/"),
    CC3: S("The Carbon Cycle", EO, "https://science.nasa.gov/earth/earth-observatory/the-carbon-cycle/"),
    NIGG: S("Glossary", NIGMS, "https://nigms.nih.gov/education/glossary"),
    ENZG: S("Enzyme", "National Human Genome Research Institute", "https://www.genome.gov/genetics-glossary/Enzyme"),
    META: S("What Is Metabolism?", NIGMS, "https://nigms.nih.gov/biobeat/2024/06/what-is-metabolism"),
    FFLY: S("Synchronous Fireflies", "Great Smoky Mountains National Park, National Park Service", "https://www.nps.gov/grsm/learn/nature/fireflies.htm"),
    NFFLY: S("Chasing Fireflies - and Better Cellular Imaging Techniques", NIGMS, "https://nigms.nih.gov/biobeat/2017/07/chasing-fireflies-and-better-cellular-imaging-techniques"),
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
