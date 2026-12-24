/* How computers work, unit 2: Memory (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/memory.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-computers.md. */
import { story, scene } from "../stories/memory.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "computers-memory", story, scene,
  lines: [["RINGS", "WOVEN"], ["SETS", "RINGS"], ["RINGS", "MATH"], ["REFRESH", "RINGS"], ["RINGS"], ["RINGS", "WOVEN"], ["WOVEN"], ["WOVEN"], ["CHIPS", "POWER"], ["RINGS", "ORBITER"], ["MATH", "GLOSSARY"], ["COPIES"]],
  terms: [
    { term: "address", means: "The number of a place in memory. It says where a byte is, not what it is.", line: 2, from: ["RINGS", "SETS"] },
    { term: "read", means: "To copy bits out of memory. They stay in their place.", line: 4, from: ["RINGS", "REFRESH"] },
    { term: "write", means: "To put new bits in a place. They take the place of the old ones.", line: 5, from: ["RINGS"] },
    { term: "read-only memory", means: "Memory that can be read but not changed in use.", line: 8, from: ["WOVEN"] },
    { term: "storage", means: "Where a computer keeps files. It holds its bits with the power off.", line: 10, from: ["RINGS", "ORBITER"] },
    { term: "gigabyte", means: "1,000,000,000 bytes.", line: 11, from: ["MATH", "GLOSSARY"] },
  ],
  check: [
    { term: "address", ask: "What do we call the number of a place in memory?", keys: [[["address", "addresses"]]], not: ["what"], answer: "its address", why: "The address says where a byte is, and not what it is.", from: ["RINGS"] },
    { term: "read", ask: "The byte at address 3 is read. Is it still at address 3 afterward?", keys: [[["yes", "yep", "yeah", "it is", "it stays", "still there"]]], not: ["no", "not", "gone", "lost", "empty"], answer: "yes", why: "To read a byte is to copy it, and the byte stays where it was.", from: ["REFRESH", "RINGS"] },
    { term: "write", ask: "Address 6 holds 73. Then 79 is written there. What does address 6 hold now?", keys: [[["79", "seventy nine", "seventynine"]]], not: ["what", "and", "both", "or"], answer: "79", why: "A new byte takes the place of the old one.", from: ["RINGS"] },
    { term: "read-only memory", ask: "Four wires come to a ring. The first goes through it, the second goes past it, and the last two go through. Which 4 bits are they?", keys: [[["1011", "1 0 1 1", "10 11", "one zero one one"]]], not: ["or"], answer: "1011", why: "Through the ring is 1, and past it is 0. Once woven, the bits could be read but not changed.", from: ["WOVEN"] },
    { term: "storage", ask: "The power stops. Which keeps its bits, the board of lamps or storage?", keys: [[["storage"]]], not: ["or", "both", "neither", "which"], answer: "storage", why: "The board needs power to keep a byte, and storage does not.", from: ["ORBITER", "CHIPS"] },
    { term: "gigabyte", ask: "Which is more, a kilobyte or a gigabyte?", keys: [[["gigabyte", "gigabytes", "gig", "gb"]]], not: ["or", "both", "which", "megabyte", "megabytes"], answer: "a gigabyte", why: "A gigabyte is 1,000,000 kilobytes.", from: ["MATH", "GLOSSARY"] },
  ],
  sources: {
    RINGS: S("Computers in Spaceflight: The NASA Experience, Chapter 1, The Gemini Digital Computer, Hardware", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch1-2.html"),
    WOVEN: S("Computers in Spaceflight: The NASA Experience, Chapter 2, The Apollo guidance computer, Hardware", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch2-5.html"),
    ORBITER: S("Mars Odyssey", "NASA Science", "https://science.nasa.gov/mission/odyssey/"),
    GLOSSARY: S("Hubble Glossary", "NASA Science", "https://science.nasa.gov/mission/hubble/multimedia/hubble-glossary/"),
    MATH: S("Space Math: Remote Sensing", "NASA", "https://assets.science.nasa.gov/content/dam/science/hpd/heat/space-math/problem-sets/Space%20Math_Remote%20Sensing.pdf"),
    SETS: S("Character Sets: Introduction", "Library of Congress", "https://www.loc.gov/marc/specifications/speccharintro.html"),
    CHIPS: S("Computers in Spaceflight: The NASA Experience, Chapter 4, The future of the shuttle's computers", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch4-8.html"),
    POWER: S("Computers in Spaceflight: The NASA Experience, Chapter 6, Voyager, The flying computer center", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch6-2.html"),
    REFRESH: S("Computers in Spaceflight: The NASA Experience, Chapter 3, The Skylab Computer System, Hardware", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch3-2.html"),
    COPIES: S("Preserving Your Digital Memories", "National Archives", "https://www.archives.gov/files/preservation/formats/pdf/preserving-your-digital-memories.pdf"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
