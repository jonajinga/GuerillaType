/* Writing well, unit 2: The comma (plans/stories-and-courses.md, C4). Its words and its drawing are in
   art/stories/comma.mjs; here are its terms, its check, and its source, which is the one old book of unit 1.
   By line, its rules are 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, and 4. */
import { story, scene } from "../stories/comma.mjs";

const read = "2026-12-24", BOOK = ["BOOK"];
export const unit = {
  id: "writing-comma", story, scene,
  lines: story.pages.flatMap((p) => p.lines).map(() => BOOK),
  terms: [
    { term: "list", means: "Things or actions named one after another.", line: 2, from: BOOK },
    { term: "aside", means: "Extra words that break into a sentence to add a fact.", line: 4, from: BOOK },
    { term: "dependent clause", means: "A part with a subject and a verb that cannot stand alone.", line: 8, from: BOOK },
    { term: "restrictive clause", means: "A clause that tells which one is meant. It takes no commas.", line: 6, from: BOOK },
    { term: "main clause", means: "The part of a sentence that could be a sentence by itself.", line: 8, from: BOOK },
    { term: "conjunction", means: "A joining word, such as \"and\" or \"but.\"", line: 10, from: BOOK },
  ],
  check: [
    { term: "list", ask: "Add one comma. Change nothing else.", seen: "We packed a tent, a lamp and two blankets.", mend: ["We packed a tent, a lamp, and two blankets."], answer: "We packed a tent, a lamp, and two blankets.", why: "This is a list of three. The second thing needs a comma after it too.", from: BOOK },
    { term: "aside", ask: "Add one comma. Change nothing else.", seen: "My uncle, a retired sailor taught me to tie knots.", mend: ["My uncle, a retired sailor, taught me to tie knots."], answer: "My uncle, a retired sailor, taught me to tie knots.", why: "The aside has a comma before it. It needs one after it too.", from: BOOK },
    { term: "restrictive clause", ask: "Does this speak of all the players, or only some? Answer with one word.", seen: "The players who were late missed the bus.", keys: [[["some"]]], not: ["all"], answer: "some", why: "With no commas, \"who were late\" tells which players are meant.", from: BOOK },
    { term: "dependent clause", ask: "Add one comma. Change nothing else.", seen: "If you call Rosa will open the door.", mend: ["If you call, Rosa will open the door."], answer: "If you call, Rosa will open the door.", why: "\"If you call\" comes first. A comma shows where it ends.", from: BOOK },
    { term: "main clause", ask: "Which words here could be a sentence by themselves?", seen: "Although the road was icy, we got home safely.", keys: [[["we"], ["home"], ["safely"]]], not: ["although", "road", "icy"], answer: "we got home safely", why: "\"Although the road was icy\" cannot stand alone. The rest can.", from: BOOK },
    { term: "conjunction", ask: "Which word here needs a comma before it?", seen: "The train was late but nobody seemed to mind.", keys: [[["but"]]], not: ["train", "late", "nobody"], answer: "but", why: "\"But\" joins two whole sentences here. A comma goes before it.", from: BOOK },
  ],
  sources: {
    BOOK: { title: "The Elements of Style", publisher: "the book of 1918 by William Strunk Jr., in Wikisource's transcription as read that day", url: "https://en.wikisource.org/wiki/The_Elements_of_Style", read },
  },
  read: { day: read, by: "a second reader who had not written it" },
};
