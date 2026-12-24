/* Writing well, unit 3: The apostrophe (plans/stories-and-courses.md, C4). Its words and its drawing are
   in art/stories/apostrophe.mjs; here are its terms, its check, and its sources: rule 1 of the one old
   book of units 1 and 2, and, for owners in the plural and for shortened words, page 47 of a federal
   manual of 1928, with a later printing of it that agrees. On a name that ends in s the later one differs, so
   no question asks for one form or the other. Both are allowed for this subject by name in the courses gate. */
import { story, scene } from "../stories/apostrophe.mjs";

const read = "2026-12-24", B = "BOOK", M = "MANUAL", L = "LATER";
export const unit = {
  id: "writing-apostrophe", story, scene,
  lines: [[B, M, L], [B, M, L], [B, M], [M, L], [M, L], [M, L], [M, L], [B, L], [B, M, L], [M, L], [M, L, B], [M, L]],
  terms: [
    { term: "apostrophe", means: "The mark (') that shows an owner or a shortened word.", line: 3, from: [B, M, L] },
    { term: "possessive", means: "The form of a word that shows an owner.", line: 2, from: [B, M, L] },
    { term: "singular", means: "The form of a word that means only one.", line: 2, from: [B, M, L] },
    { term: "plural", means: "The form of a word that means more than one.", line: 5, from: [M, L] },
    { term: "possessive pronoun", means: "A word that stands for an owner, such as \"its\" or \"hers.\"", line: 9, from: [B] },
    { term: "contraction", means: "Two words run together into one, such as \"don't.\"", line: 11, from: [M, L] },
  ],
  check: [
    { term: "possessive", ask: "Add one mark. Change nothing else.", seen: "Only one dogs bowl was empty.", mend: ["Only one dog's bowl was empty."], answer: "Only one dog's bowl was empty.", why: "There is one owner. Add an apostrophe before the s.", from: [B, M, L] },
    { term: "singular", ask: "How many cats own these beds? Answer with a number.", seen: "The cat's beds were by the fire.", keys: [[["one", "1"]]], not: ["two", "many", "more"], answer: "one", why: "The apostrophe comes before the s, right after one cat.", from: [B, M, L] },
    { term: "plural", ask: "Move one mark. Change nothing else.", seen: "The three girl's tent was dry.", mend: ["The three girls' tent was dry."], answer: "The three girls' tent was dry.", why: "There are three owners. \"Girls\" ends in s, and the apostrophe comes after it.", from: [M, L] },
    { term: "possessive pronoun", ask: "Take out one mark. Change nothing else.", seen: "The tree dropped it's leaves.", mend: ["The tree dropped its leaves."], answer: "The tree dropped its leaves.", why: "\"It's\" means \"it is\" here. \"Its\" shows the owner.", from: [B, M, L] },
    { term: "contraction", ask: "Which two words does the shortened word stand for?", seen: "We're nearly at the top.", keys: [[["we are"]]], not: ["top"], answer: "we are", why: "\"We\" and \"are\" are run together, and an apostrophe takes the place of the a.", from: [M, L] },
    { term: "apostrophe", ask: "Does the apostrophe go before the s of \"womens\" or after it? Answer with one word.", seen: "The womens choir sang first.", keys: [[["before"]]], not: ["after"], answer: "before", why: "\"Women\" is a word for many that ends without s. Add an apostrophe and s.", from: [M, L] },
  ],
  sources: {
    BOOK: { title: "The Elements of Style", publisher: "the book of 1918 by William Strunk Jr., in Wikisource's transcription as read that day", url: "https://en.wikisource.org/wiki/The_Elements_of_Style", read },
    MANUAL: { title: "Style Manual of the Government Printing Office, page 47", publisher: "Government Printing Office, Washington, 1928, in the text of its scan", url: "https://archive.org/details/123457_1928", read },
    LATER: { title: "Style Manual of the Government Printing Office, pages 131 and 132", publisher: "Government Printing Office, Washington, 1973, in the text of its scan", url: "https://archive.org/details/123457_1973", read },
  },
  read: { day: read, by: "a second reader who had not written it" },
};
