#!/usr/bin/env node
/* Correspondence (release 262; plans/modes.md, item 3; the owner's
   choice of November 29, 2026, confirmed December 1): famous letters in
   the public domain, each short and whole, one test each, written to
   src/data/correspondence/ (src/assets/js/puzzles/pd-texts.js). Named
   so as not to be taken for Letter practice.

   Every letter is cut from a printed edition that Project Gutenberg
   transcribed, read from the Project Gutenberg mirror into
   .cache/correspondence-src/ (created empty by this script; the cache
   is not committed, the data is). Each edition was printed before PD_BEFORE,
   so it is in the public domain in the United States, and so is every
   translation used here.

   LETTERS below names each letter by its first and last lines as its
   edition prints them, and who wrote it, to whom, and when. The text
   between is the letter, every word as printed: only an editor's
   footnote numbers and Gutenberg's underscores for italics are taken
   out, and the text is set as all literature on the site is (real
   dashes, curly quotes). Where the printer set a letter's first words in
   capitals ("MY DEAR ANNA"), `open` gives them in ordinary case, and the
   import checks that only the case changed. A letter the edition prints
   only in part (marked with "...", or "[Fragment.]") is not taken: each
   letter here is whole as its edition prints it.

   Dates the edition gives in brackets are its editor's; `dateText`
   gives what is known and no more ("1820" where the edition dates a
   letter only by its place among others).

     node scripts/import-correspondence.mjs           writes the files
     node scripts/import-correspondence.mjs --check   fails if they are stale
     node scripts/import-correspondence.mjs --list    prints each letter's words */

import fs from "node:fs";
import { sourceText, paragraphsOf, wordCount, slugOf } from "./lib/pd-text.mjs";
import { typedOk } from "./lib/typeset.mjs";
import { writeShards, shardsCurrent } from "./lib/pd-shards.mjs";
import { PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

export const OUT = "src/data/correspondence";
export const CACHE = ".cache/correspondence-src";
export const MIN_WORDS = 30;
export const MAX_WORDS = 1000;
const MIRROR = (n) => `https://gutenberg.pglaf.org/cache/epub/${n}/pg${n}.txt`;
const EBOOK = (n) => `https://www.gutenberg.org/ebooks/${n}`;

/* The editions. `title` is the book's; `credit` names its editor or
   translator; `printed` the edition and year. */
export const SOURCES = [
  { id: "lincoln", ebook: 14721, title: "Speeches and Letters of Abraham Lincoln, 1832–1865", credit: "edited by Merwin Roe", printed: "J. M. Dent and Sons, 1907" },
  { id: "adams", ebook: 34123, title: "Familiar Letters of John Adams and His Wife Abigail Adams, During the Revolution", credit: "edited by Charles Francis Adams", printed: "Hurd and Houghton, 1876" },
  { id: "keats", ebook: 60433, title: "Letters of John Keats to Fanny Brawne", credit: "edited by Harry Buxton Forman", printed: "Reeves and Turner, 1878" },
  { id: "austen", ebook: 42078, title: "The Letters of Jane Austen", credit: "selected by Sarah Chauncey Woolsey", printed: "Roberts Brothers, 1892" },
  { id: "darwin1", ebook: 2087, title: "The Life and Letters of Charles Darwin, Volume I", credit: "edited by Francis Darwin", printed: "1887" },
  { id: "darwin2", ebook: 2088, title: "The Life and Letters of Charles Darwin, Volume II", credit: "edited by Francis Darwin", printed: "1887" },
  { id: "franklin", ebook: 48138, title: "The Complete Works in Philosophy, Politics and Morals of the Late Dr. Benjamin Franklin, Volume III", credit: "", printed: "Longman, Hurst, Rees and Orme, 1806" },
  { id: "jefferson", ebook: 56035, title: "The Writings of Thomas Jefferson, Volume VII", credit: "edited by H. A. Washington", printed: "H. W. Derby, 1861" },
  { id: "napoleon", ebook: 37499, title: "Napoleon’s Letters to Josephine, 1796–1812", credit: "translated by Henry Foljambe Hall", printed: "J. M. Dent and Co., 1901" },
  { id: "twain2", ebook: 3194, title: "Mark Twain’s Letters, Volume 2, 1867–1875", credit: "arranged by Albert Bigelow Paine", printed: "Harper and Brothers, 1917" },
  { id: "twain3", ebook: 3195, title: "Mark Twain’s Letters, Volume 3, 1876–1885", credit: "arranged by Albert Bigelow Paine", printed: "Harper and Brothers, 1917" },
  { id: "twain4", ebook: 3196, title: "Mark Twain’s Letters, Volume 4, 1886–1900", credit: "arranged by Albert Bigelow Paine", printed: "Harper and Brothers, 1917" },
  { id: "lamb", ebook: 10125, title: "The Best Letters of Charles Lamb", credit: "edited by Edward Gilpin Johnson", printed: "A. C. McClurg and Company, 1892" },
].map((s) => ({ ...s, host: "Project Gutenberg", url: EBOOK(s.ebook), fetched: MIRROR(s.ebook), rights: `Printed before ${PD_BEFORE}, so in the public domain in the United States.` }));

/* Each letter: its edition, the first line of its text (`from`, found
   after `after` when given) and its last (`to`, or several found in
   turn), and what is known of it. */
const L = (src, from, to, writer, recipient, date, dateText, more = {}) => ({ src, from, to, writer, recipient, date, dateText, ...more });
export const LETTERS = [
  /* Lincoln */
  L("lincoln", "Dear Madam, I have been shown in the files", "ABRAHAM LINCOLN.", "Abraham Lincoln", "Lydia Bixby", "1864-11-21", "November 21, 1864"),
  L("lincoln", "My dear little Miss, Your very agreeable letter", "affectation if I were to begin it now?", "Abraham Lincoln", "Grace Bedell", "1860-10-19", "October 19, 1860"),
  L("lincoln", "I have just read yours of the 19th instant", "men everywhere could be free.", "Abraham Lincoln", "Horace Greeley", "1862-08-22", "August 22, 1862"),
  L("lincoln", "My dear General, I do not remember that you and I ever met", "A. LINCOLN.", "Abraham Lincoln", "Ulysses S. Grant", "1863-07-13", "July 13, 1863"),
  L("lincoln", "My dear Wife, All as well as usual", "This is the last we know of poor", "Abraham Lincoln", "Mary Todd Lincoln", "1863-08-08", "August 8, 1863"),
  L("lincoln", "My dear Sir, Months ago I should have acknowledged", "me make your personal acquaintance.", "Abraham Lincoln", "James H. Hackett", "1863-08-17", "August 17, 1863"),
  L("lincoln", "Please read and answer this letter as though I was not President", "interested that you shall not be encumbered", "Abraham Lincoln", "Ulysses S. Grant", "1865-01-19", "January 19, 1865"),
  L("lincoln", "Dear Johnston, Your request for eighty dollars", "than eighty times eighty dollars to you.", "Abraham Lincoln", "John D. Johnston", "1851-01-02", "January 2, 1851"),
  L("lincoln", "Dear Brother, When I came into Charleston day before yesterday", "pleasant.", "Abraham Lincoln", "John D. Johnston", "1851-11-04", "November 4, 1851"),
  L("lincoln", "My dear Sir, I congratulate you on having fixed your name in history", "suggestion, not to the public, but to you alone.", "Abraham Lincoln", "Michael Hahn", "1864-03-13", "March 13, 1864"),
  L("lincoln", "Not expecting to see you again before the spring campaign opens", ["And now, with a brave army", "you."], "Abraham Lincoln", "Ulysses S. Grant", "1864-04-30", "April 30, 1864"),
  /* John and Abigail Adams */
  L("adams", "I wish you would ever write me a letter half as long as I write you", "ones. Adieu.", "Abigail Adams", "John Adams", "1776-03-31", "March 31, 1776"),
  L("adams", "Had a Declaration of Independency been made seven months ago", "should rue it, which I trust in God we shall not.", "John Adams", "Abigail Adams", "1776-07-03", "July 3, 1776"),
  L("adams", "I am very well yet. Write to me as often as you can", "Adieu.", "John Adams", "Abigail Adams", "1774-09-20", "September 20, 1774"),
  L("adams", "I would not lose the opportunity of writing to you, though I must be", "jealous of each other--fearful, timid, skittish.", "John Adams", "Abigail Adams", "1774-09-25", "September 25, 1774"),
  L("adams", "This letter, I presume, will go by the brave and amiable General", "parish of St. John's, which is one third of it, was with us before.", "John Adams", "Abigail Adams", "1775-06-18", "June 18, 1775"),
  /* Keats to Fanny Brawne */
  L("keats", "My sweet Girl,", "Ah hertè mine!", "John Keats", "Fanny Brawne", "1819-10-11", "October 11, 1819", { after: "VII." }),
  L("keats", "My dearest Girl,", "JOHN KEATS.", "John Keats", "Fanny Brawne", "1819-10-13", "October 13, 1819", { after: "VIII." }),
  L("keats", "My sweet Fanny,", "JOHN KEATS.", "John Keats", "Fanny Brawne", "1819-10-19", "October 19, 1819", { after: "IX." }),
  L("keats", "My dearest Girl,", "J. K.", "John Keats", "Fanny Brawne", "1820", "1820", { after: "XI." }),
  L("keats", "My dearest Girl,", "J. K.", "John Keats", "Fanny Brawne", "1820", "1820", { after: "XIII." }),
  L("keats", "My dearest Girl, how could it ever have been my wish", "J. K.", "John Keats", "Fanny Brawne", "1820", "1820", { after: "XIV." }),
  L("keats", "My dearest Fanny,", "J. K.", "John Keats", "Fanny Brawne", "1820", "1820", { after: "XV." }),
  L("keats", "My dearest Fanny,", "Remember me to your Mother.", "John Keats", "Fanny Brawne", "1820", "1820", { after: "XVI." }),
  L("keats", "My sweet love, I shall wait patiently till tomorrow", "J. K.", "John Keats", "Fanny Brawne", "1820", "1820", { after: "XII." }),
  /* Jane Austen */
  L("austen", "MY DEAR CASSANDRA,--Here I am once more", "Everybody's love.", "Jane Austen", "Cassandra Austen", "1796-08", "August 1796", { open: "My dear Cassandra" }),
  L("austen", "MY DEAR CASSANDRA,--Frank is made.", "Yours affectionately,      JANE.", "Jane Austen", "Cassandra Austen", "1798-12-28", "December 28, 1798", { open: "My dear Cassandra" }),
  L("austen", "MY DEAR ANNA,--I met Harriet Benn yesterday.", "Your affectionate aunt,       J. A.", "Jane Austen", "Anna Lefroy", "1814-11-21", "November 21, 1814", { open: "My dear Anna" }),
  L("austen", "MY DEAR ANNA,--I assure you we all came away", "J. AUSTEN.", "Jane Austen", "Anna Lefroy", "1814-11-28", "November 28, 1814", { open: "My dear Anna" }),
  L("austen", "MY DEAR ANNA,--Cassy desires her best thanks", "Yours affectionately,       J. A.", "Jane Austen", "Anna Lefroy", "1816-06-23", "June 23, 1816", { open: "My dear Anna" }),
  /* Charles Darwin */
  L("darwin1", "I am just arrived; you will guess the reason.", "How soon shall I come to you in the morning?", "Charles Darwin", "John Stevens Henslow", "1831-09-02", "September 2, 1831", { after: "CHARLES DARWIN TO J.S. HENSLOW. Cambridge, Red Lion", from0: "My dear Sir," }),
  L("darwin1", "My dear Henslow,", "Farewell for the present, Yours most truly obliged, CHARLES DARWIN.", "Charles Darwin", "John Stevens Henslow", "1836-10-06", "October 6, 1836", { after: "CHARLES DARWIN TO J.S. HENSLOW. Shrewsbury, Thursday, October 6, [1836]." }),
  L("darwin1", "My dear Lyell,", "Yours most truly, C. DARWIN.", "Charles Darwin", "Charles Lyell", "1859-03-30", "March 30, 1859", { after: "CHARLES DARWIN TO C. LYELL. Down, March 30th [1859]." }),
  L("darwin1", "My dear Sir,", "My dear Sir, yours very sincerely, C. DARWIN.", "Charles Darwin", "John Murray", "1859-07-25", "July 25, 1859", { after: "CHARLES DARWIN TO J. MURRAY. Down, July 25th [1859]." }),
  L("darwin2", "My dear Falconer,", "I remain, my dear Falconer, Yours most truly, CHARLES DARWIN.", "Charles Darwin", "Hugh Falconer", "1859-11-11", "November 11, 1859", { after: "CHARLES DARWIN TO HUGH FALCONER. Down, November 11th [1859]." }),
  L("darwin2", "Dear Sir,", "Yours very faithfully, CHARLES DARWIN.", "Charles Darwin", "Louis Agassiz", "1868-08-19", "August 19, 1868", { after: "CHARLES DARWIN TO L. AGASSIZ. Down, August 19, 1868." }),
  L("darwin2", "Dear Sir,", "Dear Sir, Yours faithfully, CH. DARWIN.", "Charles Darwin", "W. T. Van Dyck", "1882-04-03", "April 3, 1882", { after: "CHARLES DARWIN TO W.T. VAN DYCK. Down, April 3, 1882." }),
  L("darwin2", "My dear H.,", "Yours affectionately, C. DARWIN.", "Charles Darwin", "Joseph Dalton Hooker", "1874-09-30", "September 30, 1874", { after: "CHARLES DARWIN TO J.D. HOOKER. Down, September 30, 1874." }),
  L("darwin2", "My dear Dr. Ogle,", "Yours very sincerely, CH. DARWIN.", "Charles Darwin", "William Ogle", "1882-02-22", "February 22, 1882", { after: "CHARLES DARWIN TO W. OGLE. Down, February 22, 1882." }),
  /* Benjamin Franklin */
  L("franklin", "I condole with you. We have lost a most dear and valuable", "B. FRANKLIN.", "Benjamin Franklin", "Elizabeth Hubbard", "1756-02-22", "February 22, 1756"),
  L("franklin", "I received your kind letter, with your excellent advice", "B. FRANKLIN.", "Benjamin Franklin", "Samuel Mather", "1784-05-12", "May 12, 1784", { from0: "REV. SIR,", open0: ["REV. SIR,", "Rev. Sir,"] }),
  L("franklin", "I received my dear friend's two letters, one for Wednesday", "B. FRANKLIN.", "Benjamin Franklin", "Madame Brillon", "1779-11-10", "November 10, 1779"),
  L("franklin", "You may remember, my dear friend, that when we lately spent that", "B. FRANKLIN.", "Benjamin Franklin", "Madame Brillon", "1778", "1778"),
  /* Thomas Jefferson */
  L("jefferson", "This letter will, to you, be as one from the dead.", "10. When angry, count ten, before you speak; if very angry, an hundred.", "Thomas Jefferson", "Thomas Jefferson Smith", "1825-02-21", "February 21, 1825"),
  L("jefferson", "The public papers, my dear friend, announce the fatal event", "again. God bless you and support you under your heavy affliction.", "Thomas Jefferson", "John Adams", "1818-11-13", "November 13, 1818"),
  L("jefferson", "DEAR SIR,--My grandson, Thomas J. Randolph, the bearer of this letter,", "but indifferent, but not so my friendship and respect for you.", "Thomas Jefferson", "John Adams", "1826-03-25", "March 25, 1826", { open: "Dear Sir" }),
  /* Napoleon to Josephine */
  L("napoleon", "My waking thoughts are all of thee.", "N. B.", "Napoleon Bonaparte", "Josephine de Beauharnais", "1796", "1796"),
  L("napoleon", "_My Dear_,--I trust soon to learn that the waters", "NAPOLEON.", "Napoleon Bonaparte", "Josephine", "1804-08-03", "August 3, 1804"),
  L("napoleon", "_My Dear_,--I arrived at Calais at midnight", "NAPOLEON.", "Napoleon Bonaparte", "Josephine", "1804-08-06", "August 6, 1804"),
  L("napoleon", "_My Dear_,--I have had no letter from you for several days", "NAPOLEON.", "Napoleon Bonaparte", "Josephine", "1804-08-14", "August 14, 1804"),
  L("napoleon", "_My Dear_,--I have received your letter. I long to see you", "NAPOLEON.", "Napoleon Bonaparte", "Josephine", "1810-02-19", "February 19, 1810"),
  L("napoleon", "Savary, as soon as he arrived, brought me your letter", "NAPOLEON.", "Napoleon Bonaparte", "Josephine", "1810", "1810"),
  /* Mark Twain */
  L("twain2", "MY DEAR HOWELLS,--Now you will find us the most reasonable people", "MARK.", "Mark Twain", "William Dean Howells", "1876-03-01", "March 1, 1876", { open: "My dear Howells" }),
  L("twain2", "DEAR HOWELLS,--You or Aldrich or both of you must come to Hartford", "We send best regards.", "Mark Twain", "William Dean Howells", "1876-03-20", "March 20, 1876", { open: "Dear Howells" }),
  L("twain3", "Day after tomorrow we leave for the hills beyond Elmira", "SAMUEL L. CLEMENS.", "Mark Twain", "Thomas Bailey Aldrich", "1877-06-03", "June 3, 1877"),
  L("twain4", "DEAR KIPLING,--It is reported that you are about to visit India.", "S. L. CLEMENS.", "Mark Twain", "Rudyard Kipling", "1895-08", "August 1895", { open: "Dear Kipling" }),
  L("twain4", "Livy darling, I hain't got no time to write today", "SAML.", "Mark Twain", "Olivia Clemens", "1891-09-30", "September 30, 1891"),
  L("twain4", "DEAR JOE,--I have been ten days floating down the Rhone on a raft", "MARK.", "Mark Twain", "Joseph H. Twichell", "1891-10-01", "October 1, 1891", { open: "Dear Joe" }),
  /* Charles Lamb */
  L("lamb", "My Dearest Friend,--White, or some of my friends", ["and all of us!", "C. LAMB."], "Charles Lamb", "Samuel Taylor Coleridge", "1796-09-27", "September 27, 1796"),
  L("lamb", "My Dear Coleridge,--I don't know why I write", "C. LAMB.", "Charles Lamb", "Samuel Taylor Coleridge", "1800-05-12", "May 12, 1800"),
];

/* The letter's lines in its edition, or a reason it was not found. */
function cutLetter(lines, l) {
  let at = 0;
  if (l.after) {
    at = lines.findIndex((x) => x.trim() === l.after || (l.after.length > 12 && x.includes(l.after)));
    if (at < 0) return { why: `"${l.after}" not found` };
  }
  const start = lines.findIndex((x, i) => i >= at && x.includes(l.from));
  if (start < 0) return { why: `"${l.from}" not found` };
  let end = start;
  for (const t of [].concat(l.to)) {
    end = lines.findIndex((x, i) => i >= end && x.includes(t));
    if (end < 0) return { why: `"${t}" not found after its start` };
  }
  let first = start;
  /* A salutation on the line before the text (`from0`), taken with it. */
  if (l.from0) {
    const s = lines.slice(Math.max(0, start - 6), start).map((x) => x.trim()).lastIndexOf(l.from0);
    if (s < 0) return { why: `"${l.from0}" not found before the text` };
    first = Math.max(0, start - 6) + s;
  }
  return { lines: lines.slice(first, end + 1), line: first + 1 };
}

/* The printer's capitals at the start, in ordinary case. */
function opened(paras, l) {
  for (const [key, open] of [["open", l.open], ["open0", l.open0 && l.open0[1]]]) {
    if (!open) continue;
    const from = key === "open0" ? l.open0[0] : open.toUpperCase();
    const i = paras.findIndex((p) => p.startsWith(from));
    if (i < 0 || from.toLowerCase() !== open.toLowerCase()) throw new Error(`${l.writer} to ${l.recipient}: "${from}" is not where the letter starts`);
    paras[i] = open + paras[i].slice(from.length);
  }
  return paras;
}

export async function build() {
  const texts = {};
  for (const s of SOURCES) texts[s.id] = (await sourceText(s.fetched, CACHE, `pg${s.ebook}.txt`)).split("\n");
  const letters = [], missing = [];
  const ids = new Set();
  for (const l of LETTERS) {
    const cutl = cutLetter(texts[l.src], l);
    if (cutl.why) { missing.push(`${l.writer} to ${l.recipient}, ${l.dateText}: ${cutl.why}`); continue; }
    const paras = opened(paragraphsOf(cutl.lines), l);
    const src = SOURCES.find((s) => s.id === l.src);
    let id = slugOf(`${l.writer.split(" ").pop()} to ${l.recipient.split(" ").pop()} ${l.date}`, 10);
    for (let k = 2; ids.has(id); k++) id = `${id.replace(/-\d+$/, "")}-${k}`;
    ids.add(id);
    letters.push({
      id, title: `${l.writer} to ${l.recipient}`, writer: l.writer, recipient: l.recipient,
      date: l.date, dateText: l.dateText, year: Number(l.date.slice(0, 4)),
      paras, words: wordCount(paras), source: src.id, ref: `Project Gutenberg ebook ${src.ebook}, line ${cutl.line}`,
    });
  }
  /* In the order they were written. */
  letters.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const bad = letters.filter((x) => !x.paras.every(typedOk) || x.words < MIN_WORDS || x.words > MAX_WORDS || x.paras.some((p) => /\[|\]|\.\.\.\s*$/.test(p)));
  return { data: { sources: SOURCES.map(({ fetched, ...s }) => s), minWords: MIN_WORDS, maxWords: MAX_WORDS, letters }, missing, bad };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const { data, missing, bad } = await build();
  if (process.argv.includes("--list")) {
    for (const x of data.letters) console.log(`${x.words}\t${x.id}\t${x.title}, ${x.dateText}\n\t${x.paras[0].slice(0, 80)}\n\t${x.paras[x.paras.length - 1].slice(-80)}`);
    console.log(`${data.letters.length} letters`);
  }
  if (missing.length) { console.error("not found:\n  " + missing.join("\n  ")); process.exit(1); }
  if (bad.length) { console.error("out of bounds, or a character no key types, or an editor's bracket:", bad.map((x) => `${x.id} (${x.words} words)`)); process.exit(1); }
  if (process.argv.includes("--list")) process.exit(0);
  const { letters, ...meta } = data;
  if (process.argv.includes("--check")) {
    if (!shardsCurrent("correspondence", OUT, meta, letters)) { console.error(`${OUT} is stale: run node scripts/import-correspondence.mjs`); process.exit(1); }
    console.log(`${OUT} is current (${letters.length} letters)`);
  } else {
    writeShards("correspondence", OUT, meta, letters);
    console.log(`${letters.length} letters written to ${OUT}/`);
  }
}
