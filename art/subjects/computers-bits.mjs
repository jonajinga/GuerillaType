/* How computers work, unit 1: Bits (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/bits.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-computers.md. */
import { story, scene } from "../stories/bits.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "computers-bits", story, scene,
  lines: [["SETS", "RULER"], ["RULER", "REMOTE"], ["REMOTE", "MATH"], ["MATH"], ["SETS", "MATH", "REMOTE"], ["MATH"], ["MATH"], ["LATIN", "SETS", "UNICODE"], ["LATIN", "MATH"], ["REMOTE"], ["SOUND"], ["MATH", "LATIN", "REMOTE"]],
  terms: [
    { term: "bit", means: "A binary digit, 0 or 1.", line: 1, from: ["SETS"] },
    { term: "binary", means: "Made of two. Binary numbers are written with only 0 and 1.", line: 1, from: ["SETS", "RULER"] },
    { term: "pattern", means: "One way to set a row of bits. Two bits have 4 patterns: 00, 01, 10, and 11.", line: 3, from: ["REMOTE"] },
    { term: "byte", means: "A group of 8 bits. It has 256 patterns.", line: 5, from: ["SETS", "REMOTE"] },
    { term: "code", means: "An agreed list that says what each number or pattern stands for.", line: 8, from: ["SETS", "LATIN"] },
    { term: "pixel", means: "One small square of a picture on a screen.", line: 10, from: ["REMOTE"] },
  ],
  check: [
    { term: "bit", ask: "How many values can one bit have?", keys: [[["2", "two"]], [["0", "zero"], ["1", "one"]]], not: ["3", "three", "between"], answer: "2", why: "A bit is 0 or 1, and nothing else.", from: ["SETS"] },
    { term: "byte", ask: "How many bits are in 1 byte?", keys: [[["8", "eight"]]], not: ["or", "eighty"], answer: "8", why: "On the raccoon's board, each lamp is a bit, and the whole row is a byte.", from: ["SETS", "MATH"] },
    { term: "binary", ask: "Read this byte as a number: 0000 0110. The last 4 places are worth 8, 4, 2, and 1.", keys: [[["6", "six"]]], not: ["or"], answer: "6", why: "The places worth 4 and 2 are on, and 4 + 2 = 6.", from: ["MATH"] },
    { term: "pattern", ask: "3 bits have 8 patterns. How many patterns do 4 bits have?", keys: [[["16", "sixteen"]]], not: ["or"], answer: "16", why: "Each new bit doubles the patterns, and 2 times 8 is 16.", from: ["MATH"] },
    { term: "code", ask: "In the code on the toad's chart, the capital letters are numbered in order, and A is 65. What number is B?", keys: [[["66", "sixty six", "sixtysix"]]], not: ["or"], answer: "66", why: "B comes right after A, and 66 comes right after 65.", from: ["LATIN"] },
    { term: "pixel", ask: "What do we call one small square of a picture on a screen?", keys: [[["pixel", "pixels", "picsel"]]], not: ["what", "pixie"], answer: "a pixel", why: "Each pixel of a gray picture is kept as a number.", from: ["REMOTE"] },
  ],
  sources: {
    REMOTE: S("Remote Sensing", "NASA Science, Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/remote-sensing/"),
    SETS: S("Character Sets: Introduction", "Library of Congress", "https://www.loc.gov/marc/specifications/speccharintro.html"),
    LATIN: S("Character Sets: Basic Latin (ASCII)", "Library of Congress", "https://www.loc.gov/marc/specifications/codetables/BasicLatin.html"),
    MATH: S("Space Math: Remote Sensing", "NASA", "https://assets.science.nasa.gov/content/dam/science/hpd/heat/space-math/problem-sets/Space%20Math_Remote%20Sensing.pdf"),
    SOUND: S("Linear Pulse Code Modulated Audio (LPCM)", "Library of Congress", "https://www.loc.gov/preservation/digital/formats/fdd/fdd000011"),
    UNICODE: S("Character Sets: UCS/Unicode Environment", "Library of Congress", "https://www.loc.gov/marc/specifications/speccharucs.html"),
    RULER: S("Binary Code Ruler", "NASA", "https://www.nasa.gov/stem-content/binary-code-ruler/"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
