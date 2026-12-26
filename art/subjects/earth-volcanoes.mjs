/* The Earth, unit 3: Volcanoes and earthquakes (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/volcano.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-earth.md. */
import { story, scene } from "../stories/volcano.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "earth-volcanoes", story, scene,
  lines: [["VOLCANO", "PARTS"], ["VOLCANO"], ["VOLCANO", "EVIDENCE", "UNDERSEA"], ["PARTS"], ["CINDER", "PARTS"], ["PARTS", "LAVA"], ["SHIELD"], ["LAVA", "PARTS"], ["FAULTS"], ["FAULTS", "QUAKE"], ["QUAKE"], ["THEORY", "UNDERSEA"]],
  terms: [
    { term: "volcano", means: "An opening in the ground that lets out magma and gas, and the mountain that grows around it.", line: 1, from: ["VOLCANO", "PARTS"] },
    { term: "vent", means: "The opening where lava, ash, or gas comes out.", line: 4, from: ["PARTS"] },
    { term: "lava", means: "Magma that has come out of the ground.", line: 8, from: ["VOLCANO", "PARTS"] },
    { term: "fault", means: "A crack in the crust along which rock has moved.", line: 9, from: ["FAULTS"] },
    { term: "earthquake", means: "A shaking of the ground, made when the sides of a fault slip.", line: 10, from: ["QUAKE", "FAULTS"] },
    { term: "seismometer", means: "An instrument that records the waves from earthquakes.", line: 11, from: ["QUAKE"] },
  ],
  check: [
    { term: "volcano", ask: "Which comes first in a volcano, the mountain or the opening?", keys: [[["opening", "vent", "hole"]]], not: ["which", "mountain", "both"], answer: "the opening", why: "What comes out of the opening piles up, and so the mountain grows.", from: ["VOLCANO", "PARTS"] },
    { term: "vent", ask: "What do we call the opening at the top of a conduit?", keys: [[["vent", "vents"]]], not: ["what"], answer: "a vent", why: "Magma comes up through the conduit and out at the vent.", from: ["PARTS"] },
    { term: "lava", ask: "What is magma called once it has come out of the ground?", keys: [[["lava"]]], not: ["what"], answer: "lava", why: "It is the same melted rock, and only its name changes.", from: ["VOLCANO", "PARTS"] },
    { term: "fault", ask: "What do we call a crack along which rock has moved?", keys: [[["fault", "faults"]]], not: ["what"], answer: "a fault", why: "The layers on its two sides no longer meet.", from: ["FAULTS"] },
    { term: "earthquake", ask: "The sides of a fault stick for a long time. What happens when they slip?", keys: [[["earthquake", "earthquakes", "quake"]]], not: ["what", "volcano"], answer: "an earthquake", why: "The rock had been bending as the plates crept on, and the slip sends out waves.", from: ["FAULTS", "QUAKE"] },
    { term: "seismometer", ask: "Which instrument draws the waves from an earthquake as a zigzag line?", keys: [[["seismometer", "seismometers", "seismograph", "seismographs"]]], not: ["which"], answer: "a seismometer", why: "A heavy weight holds its pen still while the ground moves the paper.", from: ["QUAKE"] },
  ],
  sources: {
    VOLCANO: S("What Is a Volcano?", "NASA Space Place", "https://spaceplace.nasa.gov/volcanoes2/en/"),
    QUAKE: S("What Is an Earthquake?", "NASA Space Place", "https://spaceplace.nasa.gov/earthquakes/en/"),
    PARTS: S("Anatomy of a Volcano", "National Park Service", "https://www.nps.gov/subjects/volcanoes/anatomy-of-a-volcano.htm"),
    CINDER: S("Cinder Cones", "National Park Service", "https://www.nps.gov/articles/000/cinder-cones.htm"),
    SHIELD: S("Shield Volcanoes", "National Park Service", "https://www.nps.gov/articles/000/shield-volcanoes.htm"),
    LAVA: S("Lava Flows", "National Park Service", "https://www.nps.gov/subjects/volcanoes/lava-flows.htm"),
    FAULTS: S("Faults and Fractures", "National Park Service", "https://www.nps.gov/articles/faults-and-fractures.htm"),
    EVIDENCE: S("Evidence of Plate Motions", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-evidence-of-plate-motions.htm"),
    THEORY: S("Plate Tectonics, The Unifying Theory of Geology", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-the-unifying-theory-of-geology.htm"),
    UNDERSEA: S("Do volcanoes occur in the ocean?", "NOAA", "https://oceanservice.noaa.gov/facts/volcanoes.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
