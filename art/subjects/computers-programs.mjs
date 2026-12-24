/* How computers work, unit 4: Programs (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/programs.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-computers.md. */
import { story, scene } from "../stories/programs.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "computers-programs", story, scene,
  lines: [["SEQUENCE", "TERMS"], ["SHUTTLE", "TERMS"], ["CODING"], ["TERMS"], ["TERMS", "CODING"], ["VARIABLES", "TERMS"], ["TERMS"], ["LANGUAGE"], ["LANGUAGE", "TERMS"], ["TERMS", "TESTING"], ["CODING"], ["CODING", "TESTING"]],
  terms: [
    { term: "program", means: "A list of instructions for a computer to follow.", line: 1, from: ["SEQUENCE", "TERMS"] },
    { term: "compiler", means: "A program that turns the words of a language into bits for a machine.", line: 5, from: ["TERMS"] },
    { term: "variable", means: "A named place in memory. A program can read what is in it and change it.", line: 6, from: ["VARIABLES", "TERMS"] },
    { term: "loop", means: "A part of a program that is done again and again.", line: 8, from: ["LANGUAGE"] },
    { term: "IF", means: "Tests whether a thing is true, and does what is in its brackets only if it is.", line: 9, from: ["LANGUAGE", "TERMS"] },
    { term: "bug", means: "A mistake in a program. Finding and mending bugs is called debugging.", line: 10, from: ["TERMS", "CODING"] },
  ],
  check: [
    { term: "program", ask: "What do we call a list of instructions for a computer?", keys: [[["program", "programs", "programme"]]], not: ["what", "programmer"], answer: "a program", why: "The computer follows it one instruction at a time, in order.", from: ["SEQUENCE", "TERMS"] },
    { term: "compiler", ask: "Which program turns the words of a language into bits for the machine?", keys: [[["compiler", "compilers"]]], not: ["which", "computer", "computers"], answer: "a compiler", why: "A machine works with bits, and not with words.", from: ["TERMS"] },
    { term: "variable", ask: "count holds 5. Then comes the card SET count TO count + 1. What does count hold now?", keys: [[["6", "six"]]], not: ["what", "or"], answer: "6", why: "The card reads the 5, adds 1, and puts 6 in the same place.", from: ["TERMS", "VARIABLES"] },
    { term: "loop", ask: "How many steps does the cart take for REPEAT 4 [STEP STEP]?", keys: [[["8", "eight"]]], not: ["how", "or", "eighty"], answer: "8", why: "There are 2 steps in the brackets, and 4 times 2 is 8.", from: ["LANGUAGE"] },
    { term: "IF", ask: "The card says IF wall [TURN LEFT], and there is no wall. Does the cart turn?", keys: [[["no", "nope", "it does not", "it doesnt"]]], not: ["yes", "says", "idea"], answer: "no", why: "The test is false, so the cart skips the brackets, and goes on to the next card.", from: ["LANGUAGE"] },
    { term: "bug", ask: "What do we call a mistake in a program?", keys: [[["bug", "bugs"]]], not: ["what"], answer: "a bug", why: "Everybody makes them, and debugging is how they are mended.", from: ["TERMS"] },
  ],
  sources: {
    SEQUENCE: S("Science", "NASA Science", "https://science.nasa.gov/mission/voyager/science/"),
    CODING: S("Computers in Spaceflight: The NASA Experience, Chapter 2, The Apollo guidance computer, Software", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch2-6.html"),
    SHUTTLE: S("Computers in Spaceflight: The NASA Experience, Chapter 4, Developing software for the space shuttle", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch4-5.html"),
    TESTING: S("Advanced Vehicle Automation and Computers Aboard the Shuttle", "NASA", "https://www.nasa.gov/history/sts1/pages/computer.html"),
    VARIABLES: S("Computers in Spaceflight: The NASA Experience, Chapter 6, Voyager, The flying computer center", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Ch6-2.html"),
    TERMS: S("Computers in Spaceflight: The NASA Experience, Appendix I, Glossary Of Computer Terms", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Appendix-I.html"),
    LANGUAGE: S("Computers in Spaceflight: The NASA Experience, Appendix II, HAL/S, A Real-Time Language for Spaceflight", "NASA", "https://www.nasa.gov/wp-content/uploads/static/history/computers/Appendix-II.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
