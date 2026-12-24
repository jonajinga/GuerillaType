/* Physics, unit 6: Electricity (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/electricity.mjs; here are its terms, its check, and its sources. Mistakes that these pages
   hold, and that no line may repeat, are in notes/boards/stories/subject-physics.md. */
import { story, scene } from "../stories/electricity.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "physics-electricity", story, scene,
  lines: [["HUBBLE"], ["TOOLKIT"], ["TOOLKIT", "OHM"], ["TOOLKIT"], ["TOOLKIT", "OHM"], ["TOOLKIT"], ["ECL", "OHM"], ["TOOLKIT", "ECL"], ["OHM"], ["TOOLKIT", "OHM"], ["TOOLKIT", "ECL"], ["TOOLKIT"]],
  terms: [
    { term: "electron", means: "A tiny bit of matter with a negative charge. Every atom has them.", line: 1, from: ["HUBBLE"] },
    { term: "circuit", means: "A closed path that current can flow around.", line: 4, from: ["TOOLKIT"] },
    { term: "current", means: "The flow of electrons, measured in amperes.", line: 5, from: ["TOOLKIT"] },
    { term: "conductor", means: "A thing that lets current pass easily, such as copper. An insulator, such as rubber, does not.", line: 8, from: ["TOOLKIT", "ECL"] },
    { term: "voltage", means: "How hard a battery pushes electrons along, measured in volts.", line: 9, from: ["OHM"] },
    { term: "resistance", means: "How much a thing holds current back, measured in ohms.", line: 10, from: ["TOOLKIT", "OHM"] },
  ],
  check: [
    { term: "circuit", ask: "A battery and a lamp are joined by one wire, and the lamp is dark. What does it need before it can light?", keys: [[["second", "another", "closed", "complete", "circuit", "loop", "two", "2", "back", "other"]], [["more"], ["wire", "wires"]]], not: ["what"], answer: "a second wire, to close the path", why: "Electrons need a path that goes all the way around.", from: ["TOOLKIT"] },
    { term: "current", ask: "What do we call the flow of electrons around a circuit?", keys: [[["current", "electricity"]]], not: ["what"], answer: "current", why: "It is measured in amperes.", from: ["TOOLKIT", "OHM"] },
    { term: "electron", ask: "Electrons have gone through the lamp. Where do they go next?", keys: [[["back", "battery", "around", "round", "circuit"]], [["other"], ["wire"]]], not: ["where"], answer: "back to the battery", why: "The lamp uses up no electrons. They flow on around the circuit.", from: ["OHM"] },
    { term: "conductor", ask: "Which lets current pass easily, copper or rubber?", keys: [[["copper"]]], not: ["which", "or", "both", "neither"], answer: "copper", why: "Copper is a conductor, and rubber is an insulator.", from: ["TOOLKIT"] },
    { term: "voltage", ask: "A lamp is moved from a 1.5 volt battery to a 3 volt one. Does more current flow through it, or less?", keys: [[["more", "greater", "higher", "larger", "bigger", "increases"]]], not: ["or", "does", "decrease", "decreases"], answer: "more", why: "More volts push harder, and drive more current.", from: ["OHM"] },
    { term: "resistance", ask: "A battery of 6 volts pushes current through 3 ohms. How many amperes flow?", keys: [[["2", "two", "2a", "2amps"]]], not: ["how"], answer: "2 amperes", why: "Divide the volts by the ohms: 6 divided by 3 is 2.", from: ["OHM", "TOOLKIT"] },
  ],
  sources: {
    TOOLKIT: S("Electromagnetic Toolkit", "NASA, Marshall Space Flight Center", "https://www.nasa.gov/wp-content/uploads/2023/11/eme-toolkit.pdf"),
    OHM: S("X-57 Maxwell: Ohm's Law Activity Guide", "NASA", "https://www.nasa.gov/wp-content/uploads/2018/07/x-57-ohms-law-activity-guide.pdf"),
    HUBBLE: S("Hubble Glossary", "NASA Science", "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/"),
    ECL: S("NASA eClips Glossary", "NASA Science", "https://science.nasa.gov/eclips/resources/glossary/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
