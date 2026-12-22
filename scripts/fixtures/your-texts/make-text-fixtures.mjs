#!/usr/bin/env node
/* Writes the plain-text fixtures for the your-texts import gates
   (scripts/check-your-texts-import.mjs) into this folder.

   They are written by a script, not by hand, because each one stands
   for what a real source puts on the clipboard or in a file, and that
   means characters an editor would quietly change: no-break spaces,
   soft hyphens, zero-width spaces, carriage returns, decomposed
   accents. Each is spelled here as an escape, so the bytes are exactly
   what the comment says. All the prose is written for these fixtures.

   Run it again after editing: node scripts/fixtures/your-texts/make-text-fixtures.mjs */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DIR = dirname(fileURLToPath(import.meta.url));
const NBSP = " ", SHY = "­", ZWSP = "​", NBH = "‑", ELL = "…";
const EM = "—", EN = "–", LQ = "“", RQ = "”", LS = "‘", RS = "’";
const THIN = " ", NNBSP = " ";

const out = {};

/* Word, copied to the clipboard as plain text: one CRLF between
   paragraphs and no blank line, a tab before an indented first line, a
   bullet and a tab for a list item, curly quotes, a no-break space after
   "Mr.", a soft hyphen and a non-breaking hyphen inside words, an
   ellipsis glyph and an en dash in a range of years. */
out["word-paste.txt"] = [
  `The Lighthouse Keeper${RS}s Year`,
  `\tMr.${NBSP}Hollis kept the light on the point from 1951${EN}1979, and in all that time he missed one night. ${LQ}It was the fog,${RQ} he would say, ${LQ}not the man.${RQ}`,
  `He wrote everything down${ELL} the wind, the ships, the price of paraffin. His note${SHY}books filled a shelf in the kitchen, and his daughter still has them.`,
  `What he carried up the stairs each evening:`,
  `•\tA can of oil and a clean cloth`,
  `•\tThe log book, ruled by hand`,
  `•\tA flask of tea${EM}always tea`,
  `The council sent a well${NBH}meaning letter in his last year, thanking him for ${LS}decades of faithful service${RS}. He kept that too, though he said it got the dates wrong.`,
].join("\r\n") + "\r\n";

/* Google Docs, copied as plain text: one LF between paragraphs, a
   short heading line, a zero-width space where the editor left one,
   and a no-break space before a colon, as a French-trained typist sets
   it. */
out["gdocs-paste.txt"] = [
  "Chapter One",
  `The bus left at six, and Mara was the only one on it who did not have a basket. She sat at the back and watched the town go by in the dark${ZWSP}, the bakery lit, the school not.`,
  `By the time they reached the river the sky had gone from black to grey. The driver stopped to let a farmer on with two goats, and nobody said a word about it.`,
  "Chapter Two",
  `Her aunt met her at the square${NBSP}: a small woman in a large coat, holding a sign with Mara${RS}s name spelled wrong. ${LQ}You found us,${RQ} she said, as if there had been some doubt.`,
  `They walked up the hill to the house without talking, and Mara counted the steps because it was something to do. There were two hundred and twelve.`,
].join("\n") + "\n";

/* A PDF viewer, copied as plain text: every line ends where the page
   wrapped it, words broken at the margin keep their hyphen, a real
   compound ("twenty-five") happens to break at its own hyphen, the
   page number and the running head sit between two paragraphs, and
   paragraphs are told apart only by a short last line. */
out["pdf-viewer-paste.txt"] = [
  "The orchard had not been pruned in years, and the trees had",
  "grown into one another until it was hard to say where one",
  "ended. My grandfather walked me through it the first sum-",
  "mer I stayed with him, naming each tree as if it were a",
  "person he had known a long time.",
  "He said there were twenty-five of them once, though by then",
  "twenty-",
  "five was a generous count. Some had come down in a storm",
  "and been left where they fell, and moss had made them",
  "into long green benches.",
  "THE ORCHARD",
  "14",
  "In the autumn we picked what we could reach and left the",
  "rest for the birds. He was particular about the ladder, and",
  "about the baskets, and about nothing else at all. The ap-",
  "ples went into the cellar in rows, not touching, and the",
  "house smelled of them until spring.",
].join("\n") + "\n";

/* A web page, copied as plain text from a styled article: the site's
   own furniture around the article, a byline with a middle dot, blank
   lines between paragraphs, list items on single lines, a table pasted
   as tab-separated cells, and no-break spaces from the page's HTML. */
out["web-paste.txt"] = [
  "Skip to content",
  "",
  "How to Keep Bees in a Small Garden",
  "",
  "By Jo Arden · 6 min read",
  "",
  "Share",
  "",
  `A hive needs less room than most people think. Two square metres, a fence or a hedge to make the bees fly up and over, and water nearby are enough to start.`,
  "",
  "What you need first",
  "",
  "A hive with frames",
  "A veil and gloves",
  "A smoker and fuel",
  "",
  `Order the bees in winter. Suppliers sell out by March, and a colony that arrives in May has a${NBSP}short season to build up before the flowers go over.`,
  "",
  "Month\tTask",
  "April\tFirst inspection",
  "July\tTake the honey",
  "",
  "Advertisement",
  "",
  `Most of all, be patient. The first year is for the bees; the honey comes after.`,
  "",
].join("\n");

/* Other scripts. Greek, Russian, Arabic and Hebrew (right to left),
   Hindi, Japanese, Chinese, Korean and Thai, then emoji: a plain one,
   one with a skin tone, a family joined with zero-width joiners, a flag
   and a keycap. The French line is decomposed (NFD), as many PDFs hand
   it back. */
out["scripts.txt"] = [
  "Η θάλασσα ήταν ήρεμη το πρωί.",
  "",
  "Море было спокойным утром.",
  "",
  "كان البحر هادئا في الصباح.",
  "",
  "הים היה שקט בבוקר.",
  "",
  "सुबह समुद्र शांत था।",
  "",
  "朝の海は静かだった。船はまだ来ない。",
  "",
  "早上的大海很平静。",
  "",
  "아침 바다는 조용했다.",
  "",
  "ทะเลสงบในตอนเช้า",
  "",
  "La mer était calme ce matin-là, près du phare.",
  "",
  "We waved from the boat \u{1F44B} and the kids \u{1F44D}\u{1F3FD} cheered. Family day \u{1F468}‍\u{1F469}‍\u{1F467} under the flag \u{1F1EB}\u{1F1F7}, gate 1️⃣.",
  "",
].join("\n");

/* Code, pasted from an editor: tabs for indentation, a line indented
   with spaces, braces and operators. */
out["code.txt"] = [
  "function total(items) {",
  "\tlet sum = 0;",
  "\tfor (const it of items) {",
  "\t\tif (it.price > 0) sum += it.price * it.qty;",
  "\t}",
  "    return Math.round(sum * 100) / 100;",
  "}",
  "",
].join("\n");

/* Markdown, as a person writes it: headings, emphasis, a link, an
   image, inline code, a list, a quotation and a rule. */
out["notes.md"] = [
  "# A Short Guide to Bread",
  "",
  "Bread needs four things: *flour*, **water**, salt and time. Read the [baker's notes](https://example.com/notes) if you want more.",
  "",
  "![A loaf on a board](loaf.jpg)",
  "",
  "## The dough",
  "",
  "Mix the flour and water first and let them sit for half an hour. Then add the salt and the yeast, and knead until the dough is smooth and springs back when you press it with a finger.",
  "",
  "- 500 g of flour",
  "- 350 g of water",
  "- 10 g of salt",
  "",
  "## The bake",
  "",
  "> A hot oven forgives a great deal.",
  "",
  "Bake at `230` degrees for forty minutes. Let the loaf cool before you cut it, or the crumb will be gummy and the knife will tear it.",
  "",
  "---",
  "",
  "That is all there is to it, and the rest is practice.",
  "",
].join("\n");

/* A plain-text book with a contents list, chapter headings in three
   styles, and a line in capitals that is part of the prose. */
out["book-chapters.txt"] = [
  "THE SALT ROAD",
  "",
  "CONTENTS",
  "",
  "CHAPTER I. The Well",
  "CHAPTER II. The Market",
  "CHAPTER III. The Road Home",
  "",
  "CHAPTER I. The Well",
  "",
  "The well at the edge of the village had a stone lip worn smooth by a hundred years of buckets. Ana went there each morning before the sun was up, and each morning the same old dog walked with her as far as the last house and no farther.",
  "",
  "She liked the quiet. The village was loud all day with goats and children and the blacksmith, but at the well there was only the rope and the water and her own breath.",
  "",
  "CHAPTER II. The Market",
  "",
  "On the first day of the month the whole village walked to the market in the valley. They carried salt from the pans by the shore, wrapped in cloth, and came back with oil, needles and news.",
  "",
  "A sign over the gate said NO CARTS PAST THIS POINT, and everyone ignored it. Ana sold her salt by noon and spent the afternoon listening to a man who said he had seen the sea on the other side of the mountains.",
  "",
  "CHAPTER III. The Road Home",
  "",
  "They left late, with the light going, and walked most of the way home in the dark. Nobody minded. The road was one they had walked all their lives, and their feet knew it better than their eyes did.",
  "",
  "When they reached the well Ana stopped and drank, and the old dog came out from the last house to meet her, as if he had been waiting all day.",
  "",
].join("\n");

for (const [name, text] of Object.entries(out)) writeFileSync(join(DIR, name), text);
console.log(`wrote ${Object.keys(out).length} fixtures to ${DIR}`);
