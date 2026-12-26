/* The Earth, unit 2: Inside the Earth (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/inside.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-earth.md. */
import { story, scene } from "../stories/inside.mjs";

const read = "2026-12-26";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "earth-inside", story, scene,
  lines: [["FAN", "FACTS"], ["FAN", "FACTS"], ["FAN", "FACTS", "QUAKE"], ["FACTS", "FAN", "MAGNET"], ["FACTS", "FAN", "MAGNET"], ["QUAKE", "THEORY"], ["QUAKE", "THEORY", "SHIFT"], ["THEORY", "BOUNDARIES", "SHIFT"], ["RIDGE", "MOUNTAINS"], ["BOUNDARIES", "EVIDENCE", "MOUNTAINS"], ["BOUNDARIES", "SLIDING"], ["SHIFT", "THEORY", "BOUNDARIES"]],
  terms: [
    { term: "crust", means: "The thin outer layer of the Earth, made of rock.", line: 1, from: ["FAN", "FACTS"] },
    { term: "mantle", means: "The thick layer of hot rock, nearly all solid, between the crust and the core.", line: 3, from: ["FAN", "QUAKE"] },
    { term: "core", means: "The metal center of the Earth. Its outer part is liquid, and its inner part is solid.", line: 4, from: ["FACTS", "FAN"] },
    { term: "seismic wave", means: "A shaking that travels through the Earth from an earthquake.", line: 6, from: ["QUAKE"] },
    { term: "plate", means: "One of the great stiff pieces of the Earth's outer shell. It moves slowly.", line: 7, from: ["QUAKE", "THEORY"] },
    { term: "boundary", means: "An edge where two plates meet.", line: 11, from: ["BOUNDARIES"] },
  ],
  check: [
    { term: "crust", ask: "Which layer of the Earth is the thinnest?", keys: [[["crust"]]], not: ["which", "mantle", "core"], answer: "the crust", why: "It is only about 30 kilometers thick under land, and less under the sea.", from: ["FAN", "FACTS"] },
    { term: "mantle", ask: "Is the mantle a sea of magma?", keys: [[["no", "nope", "it is not", "it isnt", "solid"]]], not: ["yes", "idea"], answer: "no", why: "It is hot rock, and nearly all of it is solid.", from: ["QUAKE", "FAN"] },
    { term: "core", ask: "Which part of the core is liquid, the inner or the outer?", keys: [[["outer"]]], not: ["which", "inner", "both", "neither"], answer: "the outer", why: "The inner core is hotter still, but it is pressed so hard that it is solid.", from: ["FACTS", "FAN"] },
    { term: "seismic wave", ask: "What do earthquakes send through the Earth, to show what is inside?", keys: [[["wave", "waves", "vibrations"]]], not: ["what", "caves"], answer: "seismic waves", why: "Stations record them far away, and so tell what the waves passed through.", from: ["QUAKE", "THEORY"] },
    { term: "plate", ask: "About how far does a plate move in a year?", keys: [[["centimeters", "centimeter", "centimetres", "cm", "inch", "inches"]]], not: ["how", "hundred", "hundreds", "thousand", "thousands", "million", "100", "1000"], answer: "a few centimeters", why: "That is about as fast as a fingernail grows.", from: ["BOUNDARIES", "SHIFT"] },
    { term: "boundary", ask: "What do we call the edge where two plates meet?", keys: [[["boundary", "boundaries"]]], not: ["what"], answer: "a boundary", why: "There plates move apart, push together, or slide past each other.", from: ["BOUNDARIES"] },
  ],
  sources: {
    FACTS: S("Facts About Earth", "NASA Science", "https://science.nasa.gov/earth/facts/"),
    FAN: S("Make a Fan with Earth's Layers", "NASA Space Place", "https://spaceplace.nasa.gov/earth-fan/en/"),
    QUAKE: S("What Is an Earthquake?", "NASA Space Place", "https://spaceplace.nasa.gov/earthquakes/en/"),
    MAGNET: S("Earth's Magnetosphere", "NASA Science", "https://science.nasa.gov/science-research/earth-science/earths-magnetosphere-protecting-our-planet-from-harmful-space-energy/"),
    THEORY: S("Plate Tectonics, The Unifying Theory of Geology", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-the-unifying-theory-of-geology.htm"),
    BOUNDARIES: S("Types of Plate Boundaries", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-types-of-plate-boundaries.htm"),
    EVIDENCE: S("Evidence of Plate Motions", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-evidence-of-plate-motions.htm"),
    MOUNTAINS: S("Collisional Mountain Ranges", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-collisional-mountain-ranges.htm"),
    SLIDING: S("Transform Plate Boundaries", "National Park Service", "https://www.nps.gov/subjects/geology/plate-tectonics-transform-plate-boundaries.htm"),
    SHIFT: S("What is Tectonic Shift?", "NOAA", "https://oceanservice.noaa.gov/facts/tectonics.html"),
    RIDGE: S("What is the longest mountain range on earth?", "NOAA", "https://oceanservice.noaa.gov/facts/midoceanridge.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
