/* Chemistry, unit 2: The periodic table (plans/stories-and-courses.md, C3). Its words and its drawing
   are in art/stories/table.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/table.mjs";

const NIGMS = "National Institute of General Medical Sciences", EO = "NASA Science, Earth Observatory", read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "chemistry-table", story, scene,
  lines: [["UGLOSS", "NUM"], ["SVS", "NUM"], ["NUM", "UGLOSS", "N7303", "SUNF", "HE", "BATT"], ["DIG", "WEBBM", "DEVA", "CARB"], ["EARTHF", "AIRS", "CDCF", "MLTOOTH", "NPS25", "CASS"], ["CDCNA", "MOONCOMP", "WHEEL"], ["CRYS", "PHOS", "HAAK"], ["POOL", "HUBTECH", "CASS"], ["ALP", "BI23", "NUM", "LIARG"], ["CASS", "NUM", "ALP"], ["NUM"], ["NUM", "WEBBKN"]],
  terms: [
    { term: "periodic table", means: "A chart of all the known elements, in order by their protons.", from: ["SVS", "NUM"] },
    { term: "atomic number", means: "How many protons an atom of an element has. Oxygen's atomic number is 8.", from: ["SVS", "NUM"] },
    { term: "symbol", means: "One or two letters that stand for an element, such as H or He.", from: ["NUM"] },
    { term: "noble gas", means: "A gas of the last column, such as neon, whose atoms rarely join others.", from: ["CASS", "NUM"] },
    { term: "halogen", means: "An element of the column before the last, such as chlorine, one electron short of a full set.", from: ["NUM"] },
  ],
  check: [
    { term: "periodic table", ask: "What decides the order of the elements in the periodic table?", keys: [[["proton", "protons"]], [["atomic number", "atomic numbers"]]], answer: "the count of protons", why: "Each element has one proton more than the one before it.", from: ["SVS", "NUM"] },
    { term: "atomic number", ask: "Oxygen has 8 protons. How many has fluorine, one square to the right?", keys: [[["9", "nine"]], [["one more"]]], answer: "nine", why: "The elements stand in order by their protons, so the next one has one more.", from: ["NUM", "SVS"] },
    { term: "symbol", ask: "What is the symbol for helium?", keys: [[["he"]]], answer: "He", why: "H alone is hydrogen. He, with a capital H and a small e, is helium.", from: ["UGLOSS", "NUM"] },
    { term: "periodic table", ask: "Where in the table do you look for elements that are alike?", keys: [[["column", "columns"]], [["up and down", "above or below", "above and below", "above it", "below it", "straight up", "straight down", "top to bottom"]]], not: ["row", "rows"], answer: "in the same column", why: "Elements in a column have similar outer electrons, and so they are often alike.", from: ["ALP", "NUM"] },
    { term: "noble gas", ask: "Why do neon atoms rarely join other atoms?", keys: [[["full", "complete", "completed", "filled"]], [["all"], ["electron", "electrons"]], [["no room", "no space", "nothing missing", "none missing", "no need", "enough electrons"]]], not: ["isnt", "empty", "almost", "nearly", "short"], answer: "Their outer electrons make a full set", why: "The set has no room for another atom's electrons.", from: ["NUM", "CASS"] },
    { term: "halogen", ask: "Fluorine is one short of a full set. One what?", keys: [[["electron", "electrons"]]], not: ["proton", "neutron", "protons", "neutrons"], answer: "one electron", why: "A fluorine atom often takes one more electron, and then its set is full.", from: ["NUM"] },
  ],
  sources: {
    NUM: S("Chemistry by the Numbers", NIGMS, "https://nigms.nih.gov/biobeat/2024/10/chemistry-by-the-numbers"),
    SVS: S("Periodic Table of the Elements: Origins of the Elements", "NASA Science", "https://science.nasa.gov/svs/periodic-table-of-the-elements-origins-of-the-elements/"),
    UGLOSS: S("Universe glossary", "NASA Science", "https://science.nasa.gov/universe/glossary/"),
    SUNF: S("Sun: Facts", "NASA Science", "https://science.nasa.gov/sun/facts/"),
    HE: S("Helium: An Abundant History and a Shortage Threatening Scientific Tools", NIGMS, "https://nigms.nih.gov/biobeat/2020/05/helium-an-abundant-history-and-a-shortage-threatening-scientific-tools"),
    BATT: S("Where Batteries Begin", EO, "https://science.nasa.gov/earth/earth-observatory/where-batteries-begin-144393/"),
    DIG: S("Digging Beryllium for James Webb", EO, "https://science.nasa.gov/earth/earth-observatory/digging-beryllium-for-james-webb-148574/"),
    WEBBM: S("Webb's Mirrors", "NASA Science", "https://science.nasa.gov/mission/webb/webbs-mirrors/"),
    DEVA: S("Frequently Asked Questions", "Death Valley National Park, National Park Service", "https://www.nps.gov/deva/faqs.htm"),
    N7303: S("Elements by ICP, Method 7303", "National Institute for Occupational Safety and Health", "https://www.cdc.gov/niosh/docs/2003-154/pdfs/7303.pdf"),
    LIARG: S("Mining Lithium in Argentina", EO, "https://science.nasa.gov/earth/earth-observatory/mining-lithium-in-argentina-152528/"),
    CARB: S("Carbon building blocks", NIGMS, "https://nigms.nih.gov/image-gallery/2506"),
    EARTHF: S("Facts About Earth", "NASA Science", "https://science.nasa.gov/earth/facts/"),
    AIRS: S("Making Oxygen and Carbon Dioxide", "NASA", "https://www.nasa.gov/wp-content/uploads/2023/06/making-o2-and-co2.pdf"),
    CDCF: S("Community Water Fluoridation Frequently Asked Questions", "Centers for Disease Control and Prevention", "https://www.cdc.gov/fluoridation/faq/index.html"),
    MLTOOTH: S("Tooth Decay", "MedlinePlus, National Library of Medicine", "https://medlineplus.gov/toothdecay.html"),
    NPS25: S("Preservation Brief 25: The Preservation of Historic Signs", "National Park Service", "https://www.nps.gov/orgs/1739/upload/preservation-brief-25-signs.pdf"),
    CDCNA: S("About Sodium and Health", "Centers for Disease Control and Prevention", "https://www.cdc.gov/salt/about/index.html"),
    MOONCOMP: S("Moon Composition", "NASA Science", "https://science.nasa.gov/moon/composition/"),
    WHEEL: S("Curiosity's and Perseverance's Wheels", "NASA Science", "https://science.nasa.gov/resource/curiositys-and-perseverances-wheels/"),
    CRYS: S("Crystallization", "NASA Science", "https://science.nasa.gov/biological-physical/stories/crystallization/"),
    PHOS: S("Phosphorus: Glowing, Flammable, and Essential to Our Cells", NIGMS, "https://nigms.nih.gov/biobeat/2020/07/phosphorus-glowing-flammable-and-essential-to-our-cells"),
    HAAK: S("Ha'akulamanu (Sulphur Banks)", "Hawai'i Volcanoes National Park, National Park Service", "https://www.nps.gov/places/haakulamanu.htm"),
    POOL: S("Home Pool and Hot Tub Water Treatment and Testing", "Centers for Disease Control and Prevention", "https://www.cdc.gov/healthy-swimming/about/home-pool-and-hot-tub-water-treatment-and-testing.html"),
    HUBTECH: S("Technology Benefits", "NASA Science", "https://science.nasa.gov/mission/hubble/impacts-and-benefits/technology-benefits/"),
    ALP: S("Where do life's building blocks come from?", "NASA Science", "https://science.nasa.gov/astrobiology/learning-resources/alp/where-lifes-building-blocks-come-from/"),
    BI23: S("Heliophysics Big Idea 2.3", "NASA Science", "https://science.nasa.gov/learn/heat/big-ideas/big-idea-2-3/"),
    CASS: S("Cassini Significant Events 09/10/08 - 09/16/08", "NASA Science", "https://science.nasa.gov/missions/cassini/cassini-significant-events-091008-091608/"),
    WEBBKN: S("NASA's Webb Makes First Detection of Heavy Element from Star Merger", "NASA Science", "https://science.nasa.gov/missions/webb/nasas-webb-makes-first-detection-of-heavy-element-from-star-merger/"),
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
