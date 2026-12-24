/* Writing well, unit 4: Quotation marks (plans/stories-and-courses.md, C4). Its words and its drawing are
   in art/stories/quotes.mjs; here are its terms, its check, and its sources: "Quotations" in chapter IV of
   the one old book, and, for a quotation broken in two and for points inside the marks, page 44 of the
   federal manual of 1928, with a later printing of it that agrees. */
import { story, scene } from "../stories/quotes.mjs";

const read = "2026-12-24", B = "BOOK", M = "MANUAL", L = "LATER";
export const unit = {
  id: "writing-quotes", story, scene,
  lines: [[B, M, L], [B], [B], [B], [B], [B], [M, L], [M, L, B], [B], [B], [M, L], [B, M, L]],
  terms: [
    { term: "quotation", means: "Somebody's very words, set down just as they were.", line: 2, from: [B, M, L] },
    { term: "quotation marks", means: "The pair of marks around words that somebody said or wrote.", line: 2, from: [B, M, L] },
    { term: "speaker", means: "The one whose words they are.", line: 8, from: [B] },
    { term: "indirect discourse", means: "Telling what somebody said without a quotation.", line: 6, from: [B] },
    { term: "proverb", means: "A short, old saying that most people know.", line: 10, from: [B] },
  ],
  check: [
    { term: "quotation marks", ask: "Add two marks. Change nothing else.", seen: "The guide said, The bridge is open.", mend: ["The guide said, \"The bridge is open.\""], answer: "The guide said, \"The bridge is open.\"", why: "\"The bridge is open\" are the guide's very words. Marks go around them.", from: [B, M, L] },
    { term: "quotation", ask: "Add one mark. Change nothing else.", seen: "Omar asked \"Is it raining?\"", mend: ["Omar asked, \"Is it raining?\""], answer: "Omar asked, \"Is it raining?\"", why: "The spoken words come last. A comma goes before them.", from: [B] },
    { term: "indirect discourse", ask: "Take out two marks. Change nothing else.", seen: "Lena said that \"the soup was hot.\"", mend: ["Lena said that the soup was hot."], answer: "Lena said that the soup was hot.", why: "After \"said that,\" the words are told and not quoted.", from: [B] },
    { term: "speaker", ask: "Who is speaking? Answer with one name.", seen: "\"My sister,\" said Max, \"won the race.\"", keys: [[["max"]]], not: ["sister"], answer: "Max", why: "The marks go around the words of Max. His sister is only spoken of.", from: [M, L] },
    { term: "quotation", ask: "How many words did Ada say? Answer with a number.", seen: "\"Come in,\" said Ada, and she shut the door.", keys: [[["two", "2"]]], answer: "two", why: "Only the words inside the marks are hers.", from: [B, M, L] },
    { term: "proverb", ask: "Does this saying need quotation marks? Answer yes or no.", seen: "Better late than never, as they say.", keys: [[["no"]]], not: ["yes"], answer: "no", why: "Everybody knows this saying. It needs no marks.", from: [B] },
  ],
  sources: {
    BOOK: { title: "The Elements of Style", publisher: "the book of 1918 by William Strunk Jr., in Wikisource's transcription as read that day", url: "https://en.wikisource.org/wiki/The_Elements_of_Style", read },
    MANUAL: { title: "Style Manual of the Government Printing Office, page 44", publisher: "Government Printing Office, Washington, 1928, in the text of its scan", url: "https://archive.org/details/123457_1928", read },
    LATER: { title: "Style Manual of the Government Printing Office, pages 144 to 146", publisher: "Government Printing Office, Washington, 1973, in the text of its scan", url: "https://archive.org/details/123457_1973", read },
  },
  read: { day: read, by: "a second reader who had not written it" },
};
