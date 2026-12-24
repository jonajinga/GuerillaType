/* Writing well, unit 1: The sentence (plans/stories-and-courses.md, C4). Its words and its drawing are in
   art/stories/sentence.mjs; here are its terms, its check, and its source.

   The source is one old book, by its 1918 text alone. By line, its rules are 6, 6, 5, 5, 5, 7, 7, 16,
   16 and 7, 16, 6, and 6.

   A question with `mend` is answered with a whole sentence, and `seen` is the sentence at fault
   (src/assets/js/story/check.js). A term's `line` is the one whose picture shows it. */
import { story, scene } from "../stories/sentence.mjs";

const read = "2026-12-24", BOOK = ["BOOK"];
export const unit = {
  id: "writing-sentence", story, scene,
  lines: story.pages.flatMap((p) => p.lines).map(() => BOOK),
  terms: [
    { term: "semicolon", means: "The mark (;) that can join two whole sentences into one.", line: 4, from: BOOK },
    { term: "independent clause", means: "A part of a sentence that could stand alone as a sentence.", line: 5, from: BOOK },
    { term: "subject", means: "The person or thing that the verb tells about.", line: 7, from: BOOK },
    { term: "phrase", means: "A few words that go together without a subject and verb of their own.", line: 2, from: BOOK },
    { term: "modifier", means: "A word or group of words that tells you more about another word.", line: 9, from: BOOK },
  ],
  check: [
    { term: "semicolon", ask: "Name the mark that joins the two halves.", seen: "The lamp went out; we sat in the dark.", keys: [[["semicolon", "semi colon"]]], alone: ";", answer: "a semicolon", why: "Each half could stand alone. A comma there would not be enough.", from: BOOK },
    { term: "phrase", ask: "Join these with one mark. Keep every word.", seen: "We camped by the lake. A quiet place with no road.", mend: ["We camped by the lake, a quiet place with no road.", "We camped by the lake: a quiet place with no road."], answer: "We camped by the lake, a quiet place with no road.", why: "\"A quiet place with no road\" is only a phrase. A comma ties it to its sentence.", from: BOOK },
    { term: "independent clause", ask: "Mend the marks and the capitals. Add at most one small word.", seen: "The old bridge is closed, we must walk home by the long road.", mend: ["The old bridge is closed; we must walk home by the long road.", "The old bridge is closed. We must walk home by the long road.", "The old bridge is closed, and we must walk home by the long road."], answer: "The old bridge is closed; we must walk home by the long road.", why: "Each half could stand alone. A comma between them is not enough.", from: BOOK },
    { term: "subject", ask: "As it is written, who is barking? Answer with one name.", seen: "Barking at the gate, Ana saw the dog.", keys: [[["ana"]]], not: ["dog"], answer: "Ana", why: "The opening phrase goes with the subject, and the subject is Ana.", from: BOOK },
    { term: "modifier", ask: "Go by the place of the words. Who wears the red hat? Answer in a word or two.", seen: "The boy waved to the bear in a red hat.", keys: [[["bear"]]], not: ["boy"], answer: "the bear", why: "The words stand next to the bear. A reader will take them to describe it.", from: BOOK },
    { term: "modifier", ask: "Keep every word. Change only the order.", seen: "He bought a kite from a man with a long tail.", mend: ["He bought a kite with a long tail from a man.", "From a man, he bought a kite with a long tail.", "From a man he bought a kite with a long tail.", "He bought from a man a kite with a long tail.", "He bought a long-tailed kite from a man.", "He bought a long tailed kite from a man.", "He bought a kite that had a long tail from a man."], answer: "He bought a kite with a long tail from a man.", why: "The long tail belongs to the kite. Put those words beside it.", from: BOOK },
  ],
  sources: {
    BOOK: { title: "The Elements of Style", publisher: "the book of 1918 by William Strunk Jr., in Wikisource's transcription as read that day", url: "https://en.wikisource.org/wiki/The_Elements_of_Style", read },
  },
  read: { day: read, by: "a second reader who had not written it" },
};
