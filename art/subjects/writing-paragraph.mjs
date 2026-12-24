/* Writing well, unit 5: The paragraph (plans/stories-and-courses.md, C4). Its words and its drawing are in
   art/stories/paragraph.mjs; here are its terms, its check, and its sources: rules 9 and 10 of the one
   old book. */
import { story, scene } from "../stories/paragraph.mjs";

const read = "2026-12-24", B = "BOOK";
export const unit = {
  id: "writing-paragraph", story, scene,
  lines: [[B], [B], [B], [B], [B], [B], [B], [B], [B], [B], [B], [B]],
  terms: [
    { term: "paragraph", means: "A part of a piece of writing, with one topic. It begins on a new line.", line: 3, from: [B] },
    { term: "topic", means: "The one thing that a paragraph is about.", line: 2, from: [B] },
    { term: "topic sentence", means: "The sentence that says what the paragraph is about.", line: 8, from: [B] },
    { term: "digression", means: "Words that wander away from the topic.", line: 10, from: [B] },
    { term: "dialogue", means: "The talk between people in a story.", line: 6, from: [B] },
  ],
  check: [
    { term: "paragraph", ask: "Take out the sentence that does not belong.", seen: "Owls hunt at night. Bread is cheap. They hear very well.", mend: ["Owls hunt at night. They hear very well."], answer: "Owls hunt at night. They hear very well.", why: "The paragraph is about owls. Bread is another topic.", from: [B] },
    { term: "topic sentence", ask: "Put the topic sentence first. Keep every word.", seen: "It has a long crack. It buzzes when I play it. My guitar is old.", mend: ["My guitar is old. It has a long crack. It buzzes when I play it.", "My guitar is old. It buzzes when I play it. It has a long crack."], answer: "My guitar is old. It has a long crack. It buzzes when I play it.", why: "Now the reader knows what it is. The other sentences show that the guitar is old.", from: [B] },
    { term: "topic", ask: "Who or what is this paragraph about? Answer with one word.", seen: "My dog is clever. He opens doors, and he finds my lost shoes.", keys: [[["dog", "dogs"]]], not: ["doors", "shoes"], answer: "dog", why: "The first sentence names the dog, and the next one shows that he is clever.", from: [B] },
    { term: "dialogue", ask: "How many paragraphs should this be? Answer with a number.", seen: "\"Are you cold?\" asked Ben. \"No,\" said Ruth. \"I am,\" said Lee.", keys: [[["three", "3"]]], not: ["one", "two", "four", "five", "six"], answer: "three", why: "Three people speak, one after another. Each time, a new paragraph begins.", from: [B] },
    { term: "digression", ask: "The last sentence wanders from the topic. What is that called?", seen: "The storm was strong. Two trees fell. My uncle likes cheese.", keys: [[["digression"]]], answer: "digression", why: "The fallen trees show how strong the storm was. The cheese has nothing to do with it.", from: [B] },
    { term: "paragraph", ask: "In a story, somebody else begins to speak. What do you begin?", keys: [[["paragraph"]], [["new line"]]], not: ["sentence"], answer: "new paragraph", why: "A new paragraph shows that the speaker has changed.", from: [B] },
  ],
  sources: {
    BOOK: { title: "The Elements of Style", publisher: "the book of 1918 by William Strunk Jr., in Wikisource's transcription as read that day", url: "https://en.wikisource.org/wiki/The_Elements_of_Style", read },
  },
  read: { day: read, by: "a second reader who had not written it" },
};
