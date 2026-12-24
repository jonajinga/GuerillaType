/* Writing well, unit 1: The sentence (plans/stories-and-courses.md, C4). Its words and its drawing are in
   art/stories/sentence.mjs; here are its terms, its check, and its source.

   A question with `mend` is answered with a whole sentence. It is right when it is one of those listed,
   and there the marks and the capitals inside it count; the first capital and the last period are forgiven. `alone` is an answer that is right only by itself. */
import { story, scene } from "../stories/sentence.mjs";

const read = "2026-12-24", S = (part) => ({ title: `The Elements of Style, chapter ${part}`, publisher: "William Strunk Jr., 1918; the text at Wikisource", read });
export const unit = {
  id: "writing-sentence", story, scene,
  lines: [["RULES"], ["RULES"], ["RULES"], ["RULES"], ["RULES"], ["RULES"], ["RULES"], ["PRINC"], ["PRINC", "RULES"], ["PRINC"], ["RULES"], ["RULES"]],
  terms: [
    { term: "semicolon", means: "The mark (;) that can join two whole sentences into one.", from: ["RULES"] },
    { term: "independent clause", means: "A part of a sentence that could stand alone as a sentence.", from: ["RULES"] },
    { term: "subject", means: "The person or thing that the verb tells about.", from: ["RULES"] },
    { term: "phrase", means: "A few words that go together without a subject and verb of their own.", from: ["RULES"] },
    { term: "modifier", means: "A word or group of words that tells you more about another word.", from: ["PRINC"] },
  ],
  check: [
    { term: "semicolon", ask: "Name the mark that joins the two halves: \"The lamp went out; we sat in the dark.\"", keys: [[["semicolon", "semi colon"]]], alone: ";", answer: "a semicolon", why: "Each half could stand alone. A comma there would not be enough.", from: ["RULES"] },
    { term: "phrase", ask: "Join these with one mark. Keep every word. \"We camped by the lake. A quiet place with no road.\"", mend: ["We camped by the lake, a quiet place with no road.", "We camped by the lake: a quiet place with no road."], answer: "We camped by the lake, a quiet place with no road.", why: "\"A quiet place with no road\" is only a phrase. A comma ties it to its sentence.", from: ["RULES"] },
    { term: "independent clause", ask: "Change only the marks and the capitals. Add no words. \"The old bridge is closed, we must walk home by the long road.\"", mend: ["The old bridge is closed; we must walk home by the long road.", "The old bridge is closed. We must walk home by the long road.", "The old bridge is closed, and we must walk home by the long road."], answer: "The old bridge is closed; we must walk home by the long road.", why: "Each half could stand alone. A comma between them is not enough.", from: ["RULES"] },
    { term: "subject", ask: "As it is written, who is barking? Answer with one name. \"Barking at the gate, Ana saw the dog.\"", keys: [[["ana"]]], not: ["dog"], answer: "Ana", why: "The opening phrase goes with the subject, and the subject is Ana.", from: ["RULES"] },
    { term: "modifier", ask: "Go by the place of the words. Who wears the red hat? Answer in a word or two. \"The boy waved to the bear in a red hat.\"", keys: [[["bear"]]], not: ["boy"], answer: "the bear", why: "The words stand next to the bear. A reader will take them to describe it.", from: ["PRINC"] },
    { term: "modifier", ask: "Keep every word. Change only the order. \"He bought a kite from a man with a long tail.\"", mend: ["He bought a kite with a long tail from a man.", "From a man, he bought a kite with a long tail.", "From a man he bought a kite with a long tail.", "He bought from a man a kite with a long tail.", "He bought a long-tailed kite from a man.", "He bought a long tailed kite from a man.", "He bought a kite that had a long tail from a man."], answer: "He bought a kite with a long tail from a man.", why: "The long tail belongs to the kite. Put those words beside it.", from: ["PRINC"] },
  ],
  sources: { RULES: { ...S("II"), url: "https://en.wikisource.org/wiki/The_Elements_of_Style/Rules" }, PRINC: { ...S("III"), url: "https://en.wikisource.org/wiki/The_Elements_of_Style/Principles" } },
  read: { day: "2026-12-24", by: "a second reader who had not written it" },
};
