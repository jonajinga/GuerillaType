/* Chemistry, unit 1: Atoms (plans/stories-and-courses.md, C3). Its words and its drawing are in
   art/stories/atoms.mjs; here are its terms, its check, and its sources. */
import { story, scene } from "../stories/atoms.mjs";

export const unit = {
  id: "chemistry-atoms", story, scene,
  lines: [["NUM", "NG"], ["ROMAN", "NANO", "WEBB"], ["UGLOSS", "HGLOSS", "NUM"], ["OXY", "NUM"], ["NUM"], ["UGLOSS", "AMES"], ["NUM", "UGLOSS", "OXY", "PT", "CDC"], ["NUM", "FORCES"], ["HGLOSS", "NUM", "OCEAN"]],
  terms: [
    { term: "nucleus", means: "The very small middle part of an atom, where nearly all of the mass is.", from: ["UGLOSS"] },
    { term: "proton", means: "A part of the nucleus with a positive charge. The count of them decides the element.", from: ["NUM", "UGLOSS"] },
    { term: "neutron", means: "A part of the nucleus with no charge. Most hydrogen atoms have none.", from: ["NUM", "UGLOSS", "HGLOSS"] },
    { term: "electron", means: "A part of the atom with a negative charge, in the cloud around the nucleus.", from: ["NUM", "OXY"] },
    { term: "element", means: "A substance whose atoms all have the same count of protons. Carbon and oxygen are elements.", from: ["HGLOSS", "UGLOSS", "NUM"] },
    { term: "molecule", means: "A group of atoms joined to one another, such as the three in a molecule of water.", from: ["HGLOSS"] },
  ],
  check: [
    { term: "nucleus", ask: "Which part of an atom is tiny, and holds nearly all of its mass?", keys: [[["nucleus", "nuclei"]]], not: ["which"], answer: "the nucleus", why: "The nucleus is a tiny part of the atom, yet nearly all the mass is there.", from: ["UGLOSS"] },
    { term: "proton", ask: "An atom has 6 protons. Which element is it?", keys: [[["carbon", "c"]]], answer: "carbon", why: "Every carbon atom has 6 protons, and no other element has that count.", from: ["CDC"] },
    { term: "electron", ask: "Which part of an atom has a negative charge?", keys: [[["electron", "electrons"]]], not: ["which"], answer: "the electron", why: "Electrons are negative, protons are positive, and neutrons have no charge.", from: ["NUM"] },
    { term: "neutron", ask: "Which part of the nucleus has no charge?", keys: [[["neutron", "neutrons"]]], not: ["which"], answer: "the neutron", why: "The nucleus holds protons, which are positive, and neutrons, which have no charge.", from: ["NUM"] },
    { term: "element", ask: "What is wrong with this sentence: \"Add a proton to a carbon atom, and you still have carbon\"?", keys: [[["nitrogen"]], [["element", "elements", "atom"], ["different", "another", "new", "other", "changes", "changed", "change"]], [["not carbon", "isnt carbon", "no longer carbon", "wont be carbon", "wouldnt be carbon", "not be carbon", "not have carbon", "not still carbon", "stops being carbon"]], [["seven", "7"]]], answer: "It is nitrogen now", why: "The count of protons decides the element, and 7 is nitrogen.", from: ["CDC", "NUM"] },
    { term: "molecule", ask: "Which two elements are in H2O?", keys: [[["hydrogen", "h"], ["oxygen", "o"]]], answer: "hydrogen and oxygen", why: "H stands for hydrogen, and O for oxygen. The 2 means two hydrogen atoms.", from: ["HGLOSS", "NUM"] },
  ],
  sources: {
    CDC: { title: "The Radioactive Atom: An Overview", publisher: "Centers for Disease Control and Prevention", url: "https://www.cdc.gov/radiation-health/about/radioactive-atom.html", read: "2026-12-24" },
    NUM: { title: "Chemistry by the Numbers", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2024/10/chemistry-by-the-numbers", read: "2026-12-24" },
    NG: { title: "Glossary (entry: Atom)", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/education/glossary", read: "2026-12-24" },
    UGLOSS: { title: "Universe glossary", publisher: "NASA Science", url: "https://science.nasa.gov/universe/glossary/", read: "2026-12-24" },
    HGLOSS: { title: "Hubble Glossary", publisher: "NASA Science", url: "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/", read: "2026-12-24" },
    ROMAN: { title: "NASA's Roman Successfully Masks Glare of Nearby Star Beta Carinae", publisher: "NASA Science", url: "https://science.nasa.gov/missions/roman-space-telescope/nasas-roman-successfully-masks-glare-of-nearby-star-beta-carinae/", read: "2026-12-24" },
    WEBB: { title: "Webb FAQs", publisher: "NASA Science", url: "https://science.nasa.gov/mission/webb/faqs-full/", read: "2026-12-24" },
    NANO: { title: "Science Snippet: Zooming In on Nanoparticles", publisher: "National Institute of General Medical Sciences", url: "https://nigms.nih.gov/biobeat/2023/12/science-snippet-zooming-in-on-nanoparticles", read: "2026-12-24" },
    AMES: { title: "Interesting Fact of the Month 2022", publisher: "NASA, Space Science and Astrobiology at Ames", url: "https://www.nasa.gov/space-science-and-astrobiology-at-ames/interesting-fact-of-the-month-current/interesting-fact-of-the-month-2022/", read: "2026-12-24" },
    OXY: { title: "Paleoclimatology: The Oxygen Balance", publisher: "NASA Science, Earth Observatory", url: "https://science.nasa.gov/earth/earth-observatory/paleoclimatology-the-oxygen-balance/", read: "2026-12-24" },
    PT: { title: "Periodic Table of the Elements: Origins of the Elements", publisher: "NASA Science", url: "https://science.nasa.gov/svs/periodic-table-of-the-elements-origins-of-the-elements/", read: "2026-12-24" },
    FORCES: { title: "Forces", publisher: "NASA Science", url: "https://science.nasa.gov/universe/overview/forces/", read: "2026-12-24" },
    OCEAN: { title: "Ocean Worlds", publisher: "NASA", url: "https://www.nasa.gov/specials/ocean-worlds/", read: "2026-12-24" },
  },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
