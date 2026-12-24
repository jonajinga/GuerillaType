/* Writing well, unit 6: Omit needless words (plans/stories-and-courses.md, C4). Its words and its drawing
   are in art/stories/needless.mjs; here are its terms, its check, and its sources: rules 11, 12, 13, and
   18 of the one old book. */
import { story, scene } from "../stories/needless.mjs";

const read = "2026-12-24", B = "BOOK";
export const unit = {
  id: "writing-needless", story, scene,
  lines: [[B], [B], [B], [B], [B], [B], [B], [B], [B], [B], [B], [B], [B]],
  terms: [
    { term: "concise", means: "With no needless words. Even a long sentence can be concise.", line: 2, from: [B] },
    { term: "active voice", means: "The form of a verb that shows the subject acting.", line: 5, from: [B] },
    { term: "passive voice", means: "The form of a verb that shows something done to the subject.", line: 4, from: [B] },
    { term: "positive form", means: "A plain statement of what is so, without the word \"not.\"", line: 7, from: [B] },
    { term: "emphasis", means: "The special force that a word is given.", line: 12, from: [B] },
  ],
  check: [
    { term: "concise", ask: "Take out four words. Change nothing else.", seen: "We all stayed home on Monday because of the fact that it snowed all night.", mend: ["We all stayed home on Monday because it snowed all night."], answer: "We all stayed home on Monday because it snowed all night.", why: "\"Because\" says it all. The other four words add nothing.", from: [B] },
    { term: "active voice", ask: "Make this active. Begin with \"Nora.\"", seen: "The window was opened by Nora.", mend: ["Nora opened the window."], answer: "Nora opened the window.", why: "Nora is the one who acts, and now she is the subject.", from: [B] },
    { term: "passive voice", ask: "Does this tell who broke the cup? Answer yes or no.", seen: "The cup was broken before lunch.", keys: [[["no"]]], not: ["yes"], answer: "no", why: "The passive voice can leave out the one who acts.", from: [B] },
    { term: "positive form", ask: "Say in one word what Sam was.", seen: "Sam came in. He was not early, and he was not on time.", keys: [[["late", "tardy"]]], not: ["not", "early", "time"], answer: "late", why: "Two things that he was not make one thing that he was.", from: [B] },
    { term: "emphasis", ask: "Begin with \"After,\" and end with \"the cup.\" Keep every word.", seen: "We won the cup after ten years of trying.", mend: ["After ten years of trying, we won the cup.", "After ten years of trying we won the cup."], answer: "After ten years of trying, we won the cup.", why: "The end is usually the strongest place, and the cup is the news.", from: [B] },
    { term: "concise", ask: "Which two words can go?", seen: "My aunt, who is a pilot, lives near the sea.", keys: [[["who"], ["is"]]], not: ["my", "aunt", "a", "pilot", "lives", "near", "sea"], answer: "who is", why: "My aunt, a pilot, says the same.", from: [B] },
  ],
  sources: {
    BOOK: { title: "The Elements of Style", publisher: "the book of 1918 by William Strunk Jr., in Wikisource's transcription as read that day", url: "https://en.wikisource.org/wiki/The_Elements_of_Style", read },
  },
  read: { day: read, by: "a second reader who had not written it" },
};
