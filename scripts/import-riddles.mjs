#!/usr/bin/env node
/* Riddles (release 115): the riddles the Riddles mode asks, each with
   its answer as its book prints it, written to src/data/riddles.json.

   Two sources, both in the public domain in the United States:
     - the riddles among the rhymes (src/data/rhymes/, kind "riddle";
       notes/rhymes.md), read from there with the printing each was
       typed from, so they are not kept twice by hand;
     - riddles chosen from Dean Rivers, Conundrums, Riddles and Puzzles
       (The Penn Publishing Company, Philadelphia, 1903), from Project
       Gutenberg's text (ebook 52598), kept whole in src/content/riddles/.
       Most of the book is puns; RIVERS below lists the true riddles
       chosen from it, a question and its answer, each found in the text
       word for word. A riddle whose answer is a pun that needs its
       spelling explained, or that mocks women, a people or a faith, was
       not chosen.

   What is typed is the answer: the book's answer without a leading
   "a", "an" or "the" or its last full stop, in lower case ("A walnut."
   is typed "walnut"). A riddle whose answer is longer than four words,
   or holds a sign no key types, is left out. The card shows the riddle
   and the answer as the book prints them.

     node scripts/import-riddles.mjs           writes src/data/riddles.json
     node scripts/import-riddles.mjs --check   fails if the file is stale */

import fs from "node:fs";
import { typesetProse, typedOk } from "./lib/typeset.mjs";

export const OUT = "src/data/riddles.json";
export const RIVERS_FILE = "src/content/riddles/rivers-conundrums-riddles-and-puzzles.txt";
export const RIVERS_SOURCE = {
  id: "rivers",
  title: "Conundrums, Riddles and Puzzles",
  by: "Dean Rivers",
  printed: "The Penn Publishing Company, Philadelphia, 1903",
  rights: "Printed in 1903, so in the public domain in the United States.",
  host: "Project Gutenberg",
  url: "https://www.gutenberg.org/ebooks/52598",
};
export const MAX_ANSWER_WORDS = 4;

/* The riddles chosen from Rivers, as the book prints them. */
export const RIVERS = [
  ["What is better than God, worse than the devil, the dead live on, and the living would die if they lived on?", "Nothing."],
  ["What is the first thing a man sets in his garden?", "His foot."],
  ["What word of only three syllables combines in it twenty-six letters?", "Alphabet."],
  ["What is that which by losing an eye has nothing left but a nose?", "Noise."],
  ["What is that which is full of holes and yet holds water?", "A sponge."],
  ["What is the oldest table in the world?", "The multiplication table."],
  ["What is it we all frequently say we will do and no one has ever yet done?", "Stop a minute."],
  ["What is that which every living person has seen, but will never see again?", "Yesterday."],
  ["What is that which you can keep after giving to some one else?", "Your word."],
  ["What is that which we often return, but never borrow?", "Thanks."],
  ["What grows the less tired the more it works?", "A carriage wheel."],
  ["What is that which you break by even naming it?", "Silence."],
  ["What is that from which you may take away the whole and still have some left?", "The word wholesome."],
  ["What is that which never asks any questions, but requires so many answers?", "The door-bell."],
  ["What is that which occurs twice in a moment and not once in a thousand years?", "The letter M."],
  ["What word composed of five letters can you take the first two letters from and have one remain?", "Stone."],
  ["What is that which a cat has, but no other animal?", "Kittens."],
  ["What is that which has neither flesh nor bone, yet has four fingers and a thumb?", "A glove."],
  ["What happens when a light falls into the water at an angle of forty-five degrees?", "It goes out."],
  ["What is the difference between one yard and two yards?", "A fence."],
  ["If a man shot at two frogs and killed one, what would the other one do?", "Croak."],
  ["What grows bigger the more you contract it?", "Debt."],
  ["What is it that is a cat and not a cat, and yet is a cat?", "A kitten."],
  ["What is that which goes from Boston to Providence without once moving?", "The railroad."],
  ["What is everything doing at the same time?", "Growing older."],
  ["What belongs to yourself, and is used by your friends more than by yourself?", "Your name."],
  ["If Dick’s father be John’s son, what relation is Dick to John?", "His grandson."],
  ["What is that which is sometimes with a head, without a head, with a tail, and without a tail?", "A wig."],
  ["What is that which has a mouth but never speaks, and a bed but never lies in it?", "A river."],
  ["When does a farmer double up a sheep without hurting it?", "When he folds it."],
  ["What cord is that which is full of knots, which no one can untie, and which no one can tie?", "A cord of wood."],
  ["What part of a fish weighs most?", "The scales."],
  ["What is there about a house that seldom falls, but never hurts the occupant when it does?", "The rent."],
  ["When is a house like a bird?", "When it has wings."],
  ["What is it that a man, no matter how smart he is, overlooks?", "His own nose."],
  ["A duck before two ducks, a duck behind two ducks, and a duck between two ducks; how many ducks were there in all?", "Three."],
  ["What should be looked into?", "A mirror."],
  ["In what place are two heads better than one?", "In a barrel."],
  ["What is that which goes up the hill and down the hill and yet stands still?", "The road."],
  ["What is that which increases the more it is shared by others?", "Happiness."],
  ["What is taken from you before you get it?", "Your portrait."],
  ["What coat is finished without buttons and put on wet?", "A coat of paint."],
  ["How can you make a tall man short?", "Borrow money of him."],
  ["What is that, which though black itself, enlightens the world?", "Ink."],
  ["What is a good thing to part with?", "A comb."],
  ["If your uncle’s sister is not your aunt what relation is she to you?", "Your mother."],
  ["What can pass before the sun without making a shadow?", "The wind."],
  ["What is the beginning of every end, and the end of every place?", "The letter E."],
  ["What is that which Adam never saw, never possessed, yet left two to each of his children?", "Parents."],
  ["What makes everybody sick but those that swallow it?", "Flattery."],
  ["What is that which never flies except when its wings are broken?", "An army."],
  ["When is coffee like the soil?", "When it is ground."],
  ["When is a boat like a heap of snow?", "When it is adrift."],
  ["What relation is a child to its own father when it is not its own father’s son?", "A daughter."],
];

/* "A walnut." as it is typed: "walnut". Null when it is too long. */
export function typedAnswer(answer) {
  const a = String(answer || "").trim().replace(/[.!]+$/, "").replace(/^(a|an|the)\s+/i, "").toLowerCase();
  const words = a.split(/\s+/).filter(Boolean);
  if (!a || words.length > MAX_ANSWER_WORDS || !typedOk(a) || /\d/.test(a)) return null;
  return a;
}
const slug = (s) => String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").slice(0, 7).join("-");
const flat = (s) => String(s).replace(/[“”]/g, "\"").replace(/[‘’]/g, "'").replace(/[—–]/g, "-").replace(/_/g, "").replace(/\s+/g, " ");

export function readRhymeRiddles(dir = "src/data/rhymes") {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => /^\d+\.json$/.test(x)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10))) {
    const all = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
    for (const r of Object.values(all)) if (r && r.kind === "riddle" && r.answer) out.push(r);
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

export function build(riversText = fs.readFileSync(RIVERS_FILE, "utf8"), rhymes = readRhymeRiddles()) {
  const report = { rhymes: 0, rivers: 0, tooLong: 0, missing: [] };
  const riddles = [];
  const sources = new Map();
  for (const r of rhymes) {
    const typed = typedAnswer(r.answer);
    if (!typed) { report.tooLong++; continue; }
    const key = `rhyme:${r.source}`;
    if (!sources.has(key)) sources.set(key, { id: key, title: r.source, by: r.writer && r.writer !== "Traditional" ? r.writer : "", printed: r.printed, rights: r.rights, host: r.host || "Project Gutenberg", url: r.sourceUrl });
    riddles.push({ id: r.id, text: r.chapters.map((c) => c.paragraphs.map((p) => p.text).join("\n\n")).join("\n\n"), answer: r.answer.replace(/[.]?$/, "."), typed, source: key, ref: r.sourceRef || "", rhyme: r.id });
    report.rhymes++;
  }
  const flatSrc = flat(riversText);
  sources.set("rivers", RIVERS_SOURCE);
  for (const [q, a] of RIVERS) {
    const typed = typedAnswer(a);
    if (!typed) { report.tooLong++; continue; }
    if (!flatSrc.includes(flat(`${q} ${a}`))) { report.missing.push(q); continue; }
    const line = riversText.split("\n").findIndex((l) => flat(l).includes(flat(q).slice(0, 40))) + 1;
    riddles.push({ id: `rivers-${slug(q)}`, text: typesetProse(q.replace(/[’]/g, "'")), answer: typesetProse(a.replace(/[’]/g, "'")), typed, source: "rivers", ref: `Project Gutenberg ebook 52598, line ${line}` });
    report.rivers++;
  }
  const ids = new Set();
  for (const r of riddles) { if (ids.has(r.id)) throw new Error(`two riddles with the id ${r.id}`); ids.add(r.id); }
  return { data: { sources: [...sources.values()], riddles }, report };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const { data, report } = build();
  const json = JSON.stringify(data) + "\n";
  if (report.missing.length) { console.error("not found in the text:", report.missing); process.exit(1); }
  if (process.argv.includes("--check")) {
    const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (now !== json) { console.error(`${OUT} is stale: run node scripts/import-riddles.mjs`); process.exit(1); }
    console.log(`${OUT} is current (${data.riddles.length} riddles)`);
  } else {
    fs.writeFileSync(OUT, json);
    console.log(JSON.stringify(report));
  }
}
