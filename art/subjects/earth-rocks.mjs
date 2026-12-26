/* The Earth, unit 1: Rocks (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/rocks.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-earth.md. */
import { story, scene } from "../stories/rocks.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "earth-rocks", story, scene,
  lines: [["ROCKS", "MINERALS"], ["MINERALS", "HARDNESS"], ["IGNEOUS", "KINDS"], ["KINDS", "IGNEOUS"], ["IGNEOUS", "KINDS"], ["IGNEOUS"], ["WEATHER", "SAND", "SMOKY"], ["SEDIMENTARY", "SIZES"], ["SEDIMENTARY", "KINDS"], ["METAMORPHIC", "KINDS", "SMOKY"], ["TETON", "METAMORPHIC"], ["KINDS", "SMOKY", "SAND", "TETON"]],
  terms: [
    { term: "mineral", means: "A solid that forms in nature and is the same stuff all through, such as quartz.", line: 1, from: ["MINERALS"] },
    { term: "magma", means: "Melted rock below the ground.", line: 3, from: ["IGNEOUS", "KINDS"] },
    { term: "crystal", means: "A solid whose atoms are set in a pattern that repeats.", line: 4, from: ["MINERALS"] },
    { term: "igneous", means: "Made as magma or lava cools, as granite and basalt are.", line: 6, from: ["IGNEOUS", "KINDS"] },
    { term: "sedimentary", means: "Made of sand, mud, shells, or other stuff that settled in layers and became rock.", line: 9, from: ["SEDIMENTARY", "KINDS"] },
    { term: "metamorphic", means: "Changed by heat and pressure, without melting, as gneiss is.", line: 10, from: ["METAMORPHIC", "KINDS"] },
  ],
  check: [
    { term: "mineral", ask: "Granite is a mixture of quartz, feldspar, and mica. What do we call such solids?", keys: [[["mineral", "minerals"]]], not: ["what", "rock", "rocks"], answer: "minerals", why: "A rock is most often a mixture, and each mineral in it is one kind of stuff.", from: ["MINERALS", "ROCKS"] },
    { term: "magma", ask: "What is melted rock called while it is below the ground?", keys: [[["magma"]]], not: ["what", "lava"], answer: "magma", why: "It is called lava only when it comes out.", from: ["IGNEOUS"] },
    { term: "crystal", ask: "Which makes larger crystals, slow cooling or fast cooling?", keys: [[["slow", "slowly"]]], not: ["which", "fast", "faster", "quick", "quickly", "both", "neither", "not"], answer: "slow cooling", why: "Slow cooling gives the crystals a long time to grow.", from: ["KINDS", "IGNEOUS"] },
    { term: "igneous", ask: "Granite and basalt formed as melted rock cooled. Which kind of rock are they?", keys: [[["igneous"]]], not: ["which", "sedimentary", "metamorphic"], answer: "igneous", why: "The word is from ignis, the Latin for fire.", from: ["IGNEOUS"] },
    { term: "sedimentary", ask: "Which kind of rock is sandstone?", keys: [[["sedimentary"]]], not: ["which", "igneous", "metamorphic"], answer: "sedimentary", why: "Its sand settled in layers, and was pressed and cemented.", from: ["SEDIMENTARY"] },
    { term: "metamorphic", ask: "Does a rock melt when it becomes metamorphic?", keys: [[["no", "nope", "never", "it does not", "it doesnt", "stays solid"]]], not: ["yes", "idea"], answer: "no", why: "Heat and pressure change it while it is solid. If it melts, it is magma.", from: ["METAMORPHIC", "KINDS"] },
  ],
  sources: {
    ROCKS: S("Rocks", "National Park Service", "https://www.nps.gov/subjects/geology/rocks.htm"),
    MINERALS: S("Minerals", "National Park Service", "https://www.nps.gov/subjects/geology/minerals.htm"),
    HARDNESS: S("Mohs Hardness Scale", "National Park Service", "https://www.nps.gov/articles/mohs-hardness-scale.htm"),
    KINDS: S("How Rocks are Classified", "National Park Service", "https://www.nps.gov/subjects/geology/how-rocks-are-classified.htm"),
    IGNEOUS: S("Igneous Rocks", "National Park Service", "https://www.nps.gov/subjects/geology/igneous.htm"),
    SEDIMENTARY: S("Sedimentary Rocks", "National Park Service", "https://www.nps.gov/subjects/geology/sedimentary.htm"),
    METAMORPHIC: S("Metamorphic Rocks", "National Park Service", "https://www.nps.gov/subjects/geology/metamorphic.htm"),
    WEATHER: S("Weathering", "National Park Service", "https://www.nps.gov/subjects/erosion/weathering.htm"),
    SIZES: S("Coastal Sediments, Material Size", "National Park Service", "https://www.nps.gov/articles/coastal-sediments-material-size.htm"),
    SAND: S("How does sand form?", "NOAA", "https://oceanservice.noaa.gov/facts/sand.html"),
    SMOKY: S("Geology, Great Smoky Mountains", "National Park Service", "https://www.nps.gov/grsm/learn/nature/geology.htm"),
    TETON: S("Geologic Activity, Grand Teton", "National Park Service", "https://www.nps.gov/grte/learn/nature/geology.htm"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
