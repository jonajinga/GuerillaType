/* How computers work, unit 3: Logic (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/logic.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-computers.md. */
import { story, scene } from "../stories/logic.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "computers-logic", story, scene,
  lines: [["LAWS"], ["LAWS", "GLOSSARY"], ["FINDING", "GUIDE", "LAWS"], ["FINDING", "GUIDE"], ["MATH"], ["GLOSSARY"], ["GLOSSARY"], ["GLOSSARY", "CHIPS"], ["GUIDE"], ["GUIDE"], ["MATH", "FLIGHT"], ["GLOSSARY", "FLIGHT"]],
  terms: [
    { term: "NOT", means: "Turns a bit around. NOT 0 is 1, and NOT 1 is 0.", line: 2, from: ["GLOSSARY"] },
    { term: "AND", means: "Gives 1 only if both of its bits are 1.", line: 3, from: ["FINDING", "GUIDE"] },
    { term: "OR", means: "Gives 1 if one of its bits is 1, or both are.", line: 4, from: ["FINDING", "GUIDE"] },
    { term: "logic gate", means: "A small circuit that takes in bits and gives out 1 bit, by a rule such as AND, OR, or NOT.", line: 6, from: ["GLOSSARY"] },
    { term: "output", means: "The bit that comes out of a gate. The bits that go in are its inputs.", line: 7, from: ["GLOSSARY"] },
    { term: "transistor", means: "A tiny switch in a chip, with no moving parts. Electricity turns it on and off.", line: 8, from: ["GLOSSARY", "CHIPS"] },
  ],
  check: [
    { term: "AND", ask: "What is 1 AND 0?", keys: [[["0", "zero", "false"]]], not: ["what", "or"], answer: "0", why: "AND gives 1 only if both bits are 1.", from: ["FINDING", "GUIDE"] },
    { term: "OR", ask: "What is 1 OR 1?", keys: [[["1", "one", "true"]]], not: ["what", "0", "zero", "2", "two"], answer: "1", why: "OR needs at least one 1, and it allows both.", from: ["FINDING", "GUIDE"] },
    { term: "logic gate", ask: "What do we call a small circuit that does AND, OR, or NOT?", keys: [[["gate", "gates"]]], not: ["what"], answer: "a logic gate", why: "Each gate follows one simple rule.", from: ["GLOSSARY"] },
    { term: "output", ask: "Two bits go into an OR gate, and both are 0. What is its output?", keys: [[["0", "zero", "false"]]], not: ["what", "1", "one"], answer: "0", why: "The output is the bit that comes out. OR gives 0 only when both bits are 0.", from: ["GLOSSARY", "FINDING"] },
    { term: "transistor", ask: "What do we call the tiny switches that gates are made of?", keys: [[["transistor", "transistors"]]], not: ["what"], answer: "transistors", why: "A NOT gate can be made with only 2 of them.", from: ["GLOSSARY", "CHIPS"] },
    { term: "NOT", ask: "Do the brackets first. What is NOT (0 OR 1)?", keys: [[["0", "zero", "false"]]], not: ["what", "or"], answer: "0", why: "(0 OR 1) = 1, and NOT 1 = 0.", from: ["GUIDE", "GLOSSARY"] },
  ],
  sources: {
    LAWS: S("An Investigation of the Laws of Thought", "Project Gutenberg", "https://www.gutenberg.org/ebooks/15114"),
    FINDING: S("Searching Across Finding Aids", "Library of Congress", "https://guides.loc.gov/finding-aids/searching"),
    GUIDE: S("PubMed User Guide", "National Library of Medicine", "https://pubmed.ncbi.nlm.nih.gov/help/"),
    CHIPS: S("The NASA ASIC Guide, Section 1, Chapter 1", "NASA", "https://parts.jpl.nasa.gov/asic/Sect.1.1.html"),
    FLIGHT: S("Computers in Spaceflight: The NASA Experience, Chapter 2, The Apollo guidance computer, Hardware", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch2-5.html"),
    MATH: S("Space Math: Remote Sensing", "NASA", "https://assets.science.nasa.gov/content/dam/science/hpd/heat/space-math/problem-sets/Space%20Math_Remote%20Sensing.pdf"),
    GLOSSARY: S("The NASA ASIC Guide, Glossary", "NASA", "https://parts.jpl.nasa.gov/asic/Glossary.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
