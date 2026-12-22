#!/usr/bin/env node
/* Webster's words and Dictionary mode (release 90; plans/boards.md,
   "Release 90, Webster's words and Dictionary mode").

   The node half reads the import's output (src/data/dictionary/, the
   word lists in src/data/words/) and holds it to its rules:

     A. The source: Project Gutenberg ebook 29765, saved byte for byte
        (its hash), its header and footer found and stripped, and every
        file the import writes is what that source gives.
     B. Every sense's shape (release 236, the whole dictionary): an id
        whose key is its headword's, a headword, a part of speech when
        the source gives one, a number when its entry has more than one,
        and a line a key types; a line with a word over
        DICTIONARY_WORD_MAX is left out of the random draw.
     C. The lengths: short, medium and long each well filled.
     D. No pronunciation mark (* " `), no bracketed etymology, no "Etym"
        or "Defn", no cross-reference; brackets only round the source's
        labels at a definition's end ("[Obs.]").
     E. No word the word filter blocks, and none of the three entries
        the skip list holds (since release 236, the owner's choice of
        November 30, 2026, HOLD_TERMS holds back only list words).
     F. The files: DICTIONARY_SHARDS of them, each entry in the file its
        id names, no id twice, each file small.
     P. The ids of before release 236 (notes/data/webster-legacy.json,
        written from main at 5ad781fff): every one is still there, on the
        sense it named, and they alone are today's words (t).
     G. The tiers: Uncommon words hold no word of English 50k; Long
        words have LONG_MIN letters or more; each field list has
        FIELD_MIN words or more; every word is lower case a to z, passes
        the word filter and LIST_STEMS, and is not a 1913 spelling
        ("connexion", "to-day", "shew"); each is registered with
        Webster's as its source; the junk the check of the English lists
        found is out of English 20k and 50k and in the builder's
        stoplist; English, every word holds every word of the English
        lists and of the headwords up to WORD_MAX letters, with their
        forms that pass the modern check, alphabetical, filtered, under
        CC BY-SA 4.0.
     H. Today's word is the same all day and changes with the day.
     I. The schedule of missed words: back in 1 day, then 3, then 7,
        then learned; missed again, it starts over.

   The browser half, with BASE_URL, on a computer and a phone:

     J. ?mode=dictionary runs one entry, in the Mode list after Dialogue,
        with Today and the four lengths; the caption credits the
        dictionary; it loads with no layout shift.
     K. Typed to its end, the card's Source row credits the dictionary;
        the run sets a dictionary best for its length; Next word brings
        another of the same length.
     L. Today's word is the entry the day picks.
     M. A word typed badly comes back: the schedule holds it, and once
        it is due a test of its length types it, captioned as missed.
     N. The new word lists load in a word test, English, every word
        among them.
     O. The menu's Library holds Dictionary, in Words and facts (the
        owner, 22 November 2026), which opens the dictionary, A to Z,
        since release 214 (scripts/check-dictionary-page.mjs holds that
        page); the phone sheet lists the mode.

   Run: node scripts/check-dictionary.mjs
        BASE_URL=http://127.0.0.1:PORT node scripts/check-dictionary.mjs */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  DICTIONARY_SHARDS, DICTIONARY_LENGTHS, DICTIONARY_WORD_MAX, dictionaryShardOf, dictionaryLine, dictionaryBucket, dictionaryDrawable, inDictionaryBand, todaysPick,
  wordOfDayHash, recordReview, dueReviews, readReview, REVIEW_DAYS, REVIEW_KEY,
} from "../src/assets/js/engine/dictionary.js";
import { blockedIn, isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
import { body } from "./lib/webster.mjs";
import { keyOf, idKeys, entryOf } from "../lib/dictionary-az.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const W = await import("./import-webster.mjs");

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const few = (a, n = 5) => a.slice(0, n).join(", ") + (a.length > n ? ` (+${a.length - n})` : "");
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const wordsOf = (j) => (Array.isArray(j) ? j : j.words);
const keysFor = (s) => [...s].map((c) => keyFor(c, true)).join("");

console.log("A. The source");
const buf = fs.readFileSync(W.SOURCE_FILE);
chk(crypto.createHash("sha256").update(buf).digest("hex") === W.SOURCE_SHA256, `${W.SOURCE_FILE} is the file read from ${W.SOURCE_URL}, byte for byte`, W.SOURCE_SHA256.slice(0, 16));
const text = buf.toString("utf8");
chk(/\*\*\* START OF THE PROJECT GUTENBERG EBOOK 29765 \*\*\*/.test(text) && /\*\*\* END OF THE PROJECT GUTENBERG EBOOK 29765 \*\*\*/.test(text), "it is Project Gutenberg ebook 29765, its start and end lines in place");
const b = body(text);
chk(!/PROJECT GUTENBERG|Project Gutenberg/.test(b) && /^\s*A\n/.test(b) && /ZYTHUM/.test(b.slice(-2000)), "the header and footer are stripped: the words run from A to ZYTHUM and name no Project Gutenberg");
chk(W.SOURCE_PAGE === "https://www.gutenberg.org/ebooks/29765" && /Not GCIDE/.test(fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8")), "the notices credit the ebook, and say it is not GCIDE");
const res = W.buildAll();
/* The files as the import writes them (W.files), English, every word
   with its licence beside the words. The report is left out: it is
   notes, not data the site serves. */
const stale = [];
for (const [p, s] of W.files(res)) {
  if (p === W.REPORT) continue;
  if (!fs.existsSync(p) || fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n") !== s) stale.push(p);
}
chk(stale.length === 0, "every file the import writes is what the source gives (node scripts/import-webster.mjs)", few(stale));
chk(!res.writeLists && ![...W.files(res).keys()].some((p) => p.startsWith(W.WORDS_DIR)), "the import leaves the word lists as they are (only --lists writes them), since lessons and tests rely on them");
console.log(`  (read ${res.report.entriesRead.toLocaleString("en-US")} entries; kept ${res.report.dictionary.entries.toLocaleString("en-US")} entries, ${res.report.dictionary.senses.toLocaleString("en-US")} senses; held back by the word filter ${res.report.heldBackByFilter}; skip-listed ${res.report.skipListed})`);

/* The data as committed. */
const files = fs.readdirSync(W.OUT_DIR).filter((f) => f.endsWith(".json")).sort((a, b2) => parseInt(a, 10) - parseInt(b2, 10));
const entries = [];
for (const f of files) for (const x of readJson(path.join(W.OUT_DIR, f))) entries.push({ ...x, _file: parseInt(f, 10) });

console.log("\nB. Every sense's shape");
{
  const bad = entries.filter((x) => !/^[a-z0-9äëïöüéèàâêîôûç]+(?:-[a-z0-9äëïöüéèàâêîôûç]+)*$/.test(x.id) || x.id.length > 80 || !idKeys(x.id).includes(keyOf(x.w))
    || typeof x.w !== "string" || !x.w.trim() || (x.p !== undefined && (typeof x.p !== "string" || !x.p)) || (x.n !== undefined && !(Number.isInteger(x.n) && x.n >= 1))
    || typeof x.d !== "string" || !/\p{L}{2}/u.test(x.d) || (x.t !== undefined && x.t !== 1)
    || Object.keys(x).some((k) => !["id", "w", "p", "n", "d", "t", "_file"].includes(k)));
  chk(entries.length >= 140000 && bad.length === 0, `${entries.length.toLocaleString("en-US")} senses, each an id that names its headword, a headword, a definition, and a part of speech and number where there are any`, few(bad.map((x) => x.id)));
  const byEntry = new Map();
  for (const x of entries) { const e = entryOf(x.id); if (!byEntry.has(e)) byEntry.set(e, []); byEntry.get(e).push(x); }
  const numbering = [...byEntry].filter(([, xs]) => { const ns = xs.map((x) => x.n || 0).sort((a, b) => a - b); return xs.length === 1 ? ns[0] !== 0 : ns.some((n, i) => n !== i + 1) || new Set(xs.map((x) => `${x.w}|${x.p}`)).size !== 1; });
  chk(numbering.length === 0 && byEntry.size >= 100000, `${byEntry.size.toLocaleString("en-US")} entries: one sense unnumbered, several numbered 1, 2, 3, each under one headword and part of speech`, few(numbering.map(([e]) => e)));
  const untyped = entries.filter((x) => !W.typeable(dictionaryLine(x)));
  chk(untyped.length === 0, "every character is one a key types (a plain letter types its accented form); Greek and the like are left out", few(untyped.map((x) => x.id)));
  const wide = entries.filter((x) => dictionaryLine(x).split(" ").some((w) => [...w].length > DICTIONARY_WORD_MAX));
  chk(wide.length > 0 && wide.every((x) => !dictionaryDrawable(x) && !inDictionaryBand(x, dictionaryBucket(x)) && !inDictionaryBand(x, "any")) && entries.filter(dictionaryDrawable).length === entries.length - wide.length,
    `a line with a word over ${DICTIONARY_WORD_MAX} characters is left out of the random draw, so a test drawn on a 320 px phone fits (${wide.length.toLocaleString("en-US")} of them, Type still opens them)`);
  chk(dictionaryLine({ w: "lucid", p: "adj.", d: "Shining; bright; resplendent." }) === "lucid (adj.): Shining; bright; resplendent." && dictionaryLine({ w: "lucid", p: "adj.", n: 1, d: "Shining." }) === "lucid (adj.) 1: Shining." && dictionaryLine({ w: "American plan", d: "In hotels." }) === "American plan: In hotels.",
    "the line a test types is \"lucid (adj.): Shining; bright; resplendent.\", with the sense's number when there are several (\"lucid (adj.) 1: ...\"), and no part of speech when the source gives none");
  const lucid = entries.find((x) => x.id === "lucid");
  chk(!!lucid && dictionaryLine(lucid) === "lucid (adj.) 1: Shining; bright; resplendent." && entries.some((x) => x.id === "lucid-s2"), "and lucid is in the dictionary as the owner's example reads, now its first sense of several", lucid ? dictionaryLine(lucid) : "missing");
  const names = ["American plan", "air engine", "Abaddon"].filter((w) => !entries.some((x) => x.w === w));
  chk(!names.length, "names and phrases are kept (American plan, air engine, Abaddon)", names.join(", "));
}

console.log("\nC. The lengths");
{
  const by = { short: 0, medium: 0, long: 0 };
  for (const x of entries) by[dictionaryBucket(x)]++;
  chk(DICTIONARY_LENGTHS.every((k) => by[k] >= 20000), "short, medium and long each have tens of thousands of senses", JSON.stringify(by));
  chk(JSON.stringify(by) === JSON.stringify(res.report.dictionary.lengths), "the report counts them", JSON.stringify(res.report.dictionary.lengths));
}

console.log("\nD. No pronunciation, etymology or cross-reference");
{
  const marks = entries.filter((x) => /[*`"#{}<>|_\\]/.test(x.w + x.d) || /[[\]]/.test(x.d.replace(/(?: \[[^\][]+\])+$/, "")) || /[[\]]/.test(x.w));
  chk(marks.length === 0, "no pronunciation mark (* \" `) or markup, and brackets only round the labels at a definition's end", few(marks.map((x) => x.id)));
  const words = entries.filter((x) => /\b(Etym|Defn|Syn|Ant)(?![a-z])/.test(x.d) || /\bGr\.\s*[,;.)]/.test(x.d));
  chk(words.length === 0, "no Etym, Defn, Syn or a Greek word the transcription dropped", few(words.map((x) => x.id)));
  const refs = entries.filter((x) => /^(See|Same as|Alt\. of|Pl\. of)\b/.test(x.d));
  chk(refs.length === 0, "no sense that only sends the reader elsewhere", few(refs.map((x) => x.id)));
  const obs = entries.filter((x) => / \[Obs\.\]/.test(x.d));
  chk(obs.length >= 5000 && !obs.some((x) => x.t), `old senses are kept with the source's label, [Obs.] (${obs.length.toLocaleString("en-US")}), and none is a word of the day`, obs.length);
}

console.log("\nE. Nothing the filter holds back, and the broken entries out");
{
  const blocked = entries.filter((x) => blockedIn(dictionaryLine(x)).length);
  chk(blocked.length === 0, "no word the word filter blocks, in a headword or a definition", few(blocked.map((x) => x.id)));
  /* The owner, November 30, 2026: "None of those words concern me, add
     them all except the ones where the definition is broken in the
     file." HOLD_TERMS keeps words out of the word lists only (G). */
  const skip = readJson(W.SKIP_FILE);
  const ids = new Set(entries.map((x) => entryOf(x.id)));
  const listed = skip.skip.filter((s) => ids.has(s.id)).map((s) => s.id);
  chk(JSON.stringify(skip.skip.map((s) => s.id)) === JSON.stringify(["devil", "gulf", "intercourse"]) && skip.skip.every((s) => s.why) && listed.length === 0, "the skip list holds only the three entries the transcription broke, and they are left out", few(listed));
  for (const id of ["gypsy", "idiot", "harlot", "savage-2", "papoose", "heathen", "cripple"]) chk(ids.has(id), `${id}, which HOLD_TERMS or the skip list held back before, is in the dictionary`);
  chk(res.report.heldBackByFilter > 0 && !("heldBackByTerms" in res.report) && res.report.skipListed === 3, "the report counts what the filter and the skip list held back", `${res.report.heldBackByFilter}, ${res.report.skipListed}`);
}

console.log("\nF. The files");
{
  chk(files.length === DICTIONARY_SHARDS && DICTIONARY_SHARDS === 256 && files.every((f, i) => f === `${i}.json`), `${DICTIONARY_SHARDS} files, 0.json to ${DICTIONARY_SHARDS - 1}.json`, files.length);
  chk(/var XS = 256,/.test(fs.readFileSync("src/_includes/partials/practice/early-data.njk", "utf8")), "the early script's hand copy names the same number of files");
  chk(entries.every((x) => x._file === dictionaryShardOf(x.id)), "each entry is in the file its id names (engine/dictionary.js)");
  const ids = entries.map((x) => x.id);
  chk(new Set(ids).size === ids.length, "no id twice", ids.length - new Set(ids).size);
  const sizes = files.map((f) => fs.statSync(path.join(W.OUT_DIR, f)).size);
  const total = sizes.reduce((a, c) => a + c, 0);
  chk(Math.max(...sizes) < 100 * 1024, "no file over 100 KB, so a test fetches one small file", `largest ${Math.round(Math.max(...sizes) / 1024)} KB, ${(total / 1e6).toFixed(2)} MB in all`);
}

console.log("\nG. The tiers");
{
  const REG = await import("../lib/wordlist-registry.js");
  const byId = new Map(REG.ALL_LISTS.map((l) => [l.id, l]));
  const en50 = new Set(wordsOf(readJson("src/data/words/en-50k.json")));
  const ids = ["en-uncommon", "en-long", ...W.FIELDS.map(([, slug]) => `en-field-${slug}`)];
  const stemRe = new RegExp(`^(?:${W.LIST_STEMS.join("|")})`);
  const hold = new Set(W.HOLD_TERMS);
  for (const id of ids) {
    const words = readJson(`src/data/words/${id}.json`);
    const reg = byId.get(id);
    const problems = [];
    if (!Array.isArray(words) || !words.length) problems.push("empty");
    if (words.some((w) => !/^[a-z]+$/.test(w))) problems.push("not a to z");
    if (words.some((w) => isBlocked(w) || hold.has(w) || stemRe.test(w))) problems.push(`held word: ${few(words.filter((w) => isBlocked(w) || hold.has(w) || stemRe.test(w)), 3)}`);
    if (new Set(words).size !== words.length) problems.push("a word twice");
    if (words.some((w, i) => i && words[i - 1].localeCompare(w, "en") > 0)) problems.push("not in the dictionary's order");
    if (["connexion", "to-day", "shew", "colour", "gaol"].some((w) => words.includes(w))) problems.push("a 1913 or British spelling");
    if (!reg || !reg.source || reg.source.type !== "webster" || reg.hidden || reg.group !== "English") problems.push("not registered with Webster's as its source");
    if (id === "en-uncommon" && words.some((w) => en50.has(w))) problems.push(`in English 50k: ${few(words.filter((w) => en50.has(w)), 3)}`);
    if (id === "en-long" && words.some((w) => w.length < W.LONG_MIN || w.length > W.WORD_MAX)) problems.push("a word under LONG_MIN or over WORD_MAX letters");
    if (id.startsWith("en-field-") && words.length < W.FIELD_MIN) problems.push(`${words.length} words`);
    chk(problems.length === 0, `${id}: ${words.length.toLocaleString("en-US")} words, "${reg ? reg.name : "?"}"`, problems.join("; "));
  }
  const unc = readJson("src/data/words/en-uncommon.json");
  chk(["caitiff", "gallimaufry", "plangent", "stithy"].every((w) => unc.includes(w)) && /caitiff, gallimaufry, plangent, stithy/.test(byId.get("en-uncommon").summary), "Uncommon words' summary names words that are in it");
  const sizes = Object.values(res.report.fieldCounts);
  const chosen = W.FIELDS.map(([label]) => res.report.fieldCounts[label] || 0);
  chk(chosen.every((n) => n >= W.FIELD_MIN) && Object.entries(res.report.fieldCounts).filter(([l, n]) => n >= W.FIELD_MIN && !W.FIELDS.some(([x]) => x === l)).length === 0 && sizes.length > W.FIELDS.length,
    `the fields with a list are exactly those with ${W.FIELD_MIN} words or more`, JSON.stringify(res.report.fieldCounts).slice(0, 200));
  const JUNK = ["xii", "xxiv", "avg", "hwy", "govt", "misc", "dept", "ibid", "regex", "pwned"];
  const builder = fs.readFileSync("scripts/build-lang-lists.mjs", "utf8");
  const left = ["en-20k", "en-50k"].flatMap((id) => wordsOf(readJson(`src/data/words/${id}.json`)).filter((w) => JUNK.includes(w)).map((w) => `${id}:${w}`));
  chk(left.length === 0 && JUNK.every((w) => new RegExp(`\\b${w}\\b`).test(builder.slice(builder.indexOf("en: {"), builder.indexOf("english: true")))),
    "the junk the dictionary check found is out of English 20k and 50k, and in the builder's English stoplist", few(left));
  /* English, every word (owner, 17 November 2026): the union of the
     headwords, the English lists and the forms that pass the modern
     check, through the word filter, alphabetical, CC BY-SA 4.0 in its
     own file; its summary's count is read from it. */
  {
    const json = readJson(`src/data/words/${W.EVERY_ID}.json`);
    const words = wordsOf(json);
    const set = new Set(words);
    const reg = byId.get(W.EVERY_ID);
    const problems = [];
    if (words.length < 60000) problems.push(`only ${words.length} words`);
    if (words.some((w) => isBlocked(w))) problems.push(`blocked: ${few(words.filter((w) => isBlocked(w)), 3)}`);
    if (set.size !== words.length) problems.push("a word twice");
    if (words.some((w, i) => i && words[i - 1].localeCompare(w, "en") > 0)) problems.push("not in alphabetical order");
    const missing = W.EVERY_FROM.flatMap((id) => wordsOf(readJson(`src/data/words/${id}.json`)).filter((w) => [...w].length <= W.WORD_MAX && !set.has(w)).map((w) => `${id}:${w}`));
    if (missing.length) problems.push(`lacks list words: ${few(missing, 3)}`);
    const heads = new Set(wordsOf(readJson("src/data/words/en-uncommon.json")));
    if ([...heads].some((w) => w.length <= W.WORD_MAX && !set.has(w))) problems.push("lacks an Uncommon word");
    /* No word over WORD_MAX, a list word included, so a 320 px phone's
       line never scrolls (check-combinations, "every word"). */
    if (words.some((w) => [...w].length > W.WORD_MAX)) problems.push(`a word over ${W.WORD_MAX} letters: ${few(words.filter((w) => [...w].length > W.WORD_MAX), 3)}`);
    /* "shew" stays out of the dictionary's own lists, but English 50k
       holds it, and this list holds every word of English 50k of at
       most WORD_MAX letters. */
    if (["connexion", "to-day", "gaol", "makeing", "scornest", "mick", "gringos"].some((w) => set.has(w))) problems.push(`a 1913 spelling, a made-up form or a blocked word: ${["connexion", "to-day", "gaol", "makeing", "scornest", "mick", "gringos"].filter((w) => set.has(w))}`);
    if (!["caitiff", "plangent", "online", "pizza", "abandons", "abandoning", "boatfuls"].every((w) => set.has(w))) problems.push("lacks a headword, a list word or a form it should hold");
    if (Array.isArray(json) || json.licence !== "CC BY-SA 4.0" || !/wordfreq/.test(json.attribution) || !/Tatoeba/.test(json.attribution)) problems.push("its file does not carry CC BY-SA 4.0 and its credits");
    if (!reg || reg.name !== "English, every word" || reg.group !== "English" || reg.hidden || !reg.source || reg.source.type !== "every" || reg.source.licence !== "CC BY-SA 4.0") problems.push("not registered as English, every word, CC BY-SA");
    const about = (Math.round(words.length / 1000) * 1000).toLocaleString("en-US");
    if (!reg || !reg.summary.startsWith(`About ${about} words, mostly rare,`) || !/not by how common/.test(reg.summary)) problems.push(`summary: ${reg ? reg.summary : "?"}`);
    if (res.report.every.words !== words.length || !(res.report.every.inflections > 0)) problems.push("the report does not count it");
    chk(problems.length === 0, `${W.EVERY_ID}: ${words.length.toLocaleString("en-US")} words, ${(fs.statSync(`src/data/words/${W.EVERY_ID}.json`).size / 1e6).toFixed(2)} MB, "${reg ? reg.name : "?"}"`, problems.join("; "));
    chk(W.inflections("make", new Set(["v."])).has("making") && !W.inflections("make", new Set(["v."])).has("makeing") && W.inflections("carry").has("carried") && W.inflections("big", new Set(["adj."])).has("biggest") && !W.inflections("scorn", new Set(["v.", "n."])).has("scornest"),
      "the forms: making, never makeing; carried; biggest; and -est only for a word the dictionary calls an adjective or adverb");
  }
  const report = readJson(W.REPORT);
  chk(["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "en-advanced"].every((id) => report.listCheck[id] && Array.isArray(report.listCheck[id].list)), "the report lists, for each English list, the words not in the dictionary");
}

console.log("\nH. Today's word");
{
  const day = 20409;
  chk(wordOfDayHash(day) === wordOfDayHash(day) && new Set([0, 1, 2, 3, 4, 5, 6].map((k) => wordOfDayHash(day + k))).size === 7, "the same all day, and another the next");
  const pick = (d) => { const h = wordOfDayHash(d); return todaysPick(readJson(path.join(W.OUT_DIR, `${h % DICTIONARY_SHARDS}.json`)), h); };
  const month = Array.from({ length: 30 }, (_, k) => pick(day + k));
  chk(new Set(month.map((x) => x && x.id)).size >= 28, "a month of days gives a month of words");
  chk(month.every((x) => x && x.t === 1), "and each is a word the mode held before release 236, which passed the modern check (t)", month.filter((x) => !x || !x.t).length);
}

console.log("\nP. The ids of before release 236");
{
  const legacy = readJson(W.LEGACY_FILE).ids;
  const byId = new Map(entries.map((x) => [x.id, x]));
  const lost = Object.keys(legacy).filter((id) => !byId.has(id));
  chk(Object.keys(legacy).length === 30780 && lost.length === 0, "every one of the 30,780 ids Dictionary mode held on main is still there, so typed marks and favorites stay", few(lost));
  const today = entries.filter((x) => x.t).map((x) => x.id);
  chk(today.length === 30780 && today.every((id) => id in legacy), "they, and they alone, are today's words", today.length);
  /* Each on the sense it named: a few read on main (5ad781fff). */
  const was = {
    lucid: "Shining; bright; resplendent.",
    abandon: "To give up absolutely; to forsake entirely; to renounce utterly; to relinquish all connection with or concern on; to desert, as a person to whom one owes allegiance or fidelity; to quit; to surrender.",
    yard: "A measure of length, equaling three feet, or thirty-six inches, being the standard of English and American measure.",
    "abode-2": "Stay or continuance in a place; sojourn.",
  };
  const moved = Object.entries(was).filter(([id, d]) => !byId.has(id) || !byId.get(id).d.startsWith(d));
  chk(!moved.length && byId.has("abode-2-s1") && / \[Obs\.\]$/.test(byId.get("abode-2-s1").d), "each on the sense it named: abode-2 is still \"Stay or continuance\", its obsolete first sense now abode-2-s1", few(moved.map(([id]) => id)));
  const other = entries.filter((x) => !(x.id in legacy) && !/-s\d+$/.test(x.id) && entryOf(x.id) !== x.id);
  chk(other.length === 0 && entries.every((x) => entryOf(x.id) === x.id || /-s\d+$/.test(x.id)), "a new sense's id is its entry's and -s with its place, which no entry's id ends in");
}

console.log("\nI. The schedule of missed words");
{
  const mem = new Map();
  const store = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  const D = 86400000, t0 = Date.UTC(2026, 10, 17, 12);
  const item = { id: "lucid", len: "short" };
  let r = recordReview(item, 99, true, t0, store);
  chk(r.what === "" && !readReview(store).lucid, "a word typed well that was never missed is not scheduled");
  r = recordReview(item, 80, true, t0, store);
  chk(r.what === "missed" && readReview(store).lucid.due === t0 + REVIEW_DAYS[0] * D && readReview(store).lucid.len === "short", `typed under 95%, it is due in ${REVIEW_DAYS[0]} day`);
  chk(dueReviews("short", t0 + D / 2, store).length === 0 && dueReviews("short", t0 + D, store)[0] === "lucid" && dueReviews("any", t0 + D, store)[0] === "lucid" && dueReviews("long", t0 + D, store).length === 0,
    "it is due a day later, for a test of its length or of any length");
  r = recordReview(item, 99, true, t0 + D, store);
  chk(r.what === "next" && readReview(store).lucid.due === t0 + D + REVIEW_DAYS[1] * D, `typed well when due, it comes back after ${REVIEW_DAYS[1]} days`);
  r = recordReview(item, 99, true, t0 + 4 * D, store);
  chk(r.what === "next" && readReview(store).lucid.due === t0 + 4 * D + REVIEW_DAYS[2] * D, `then after ${REVIEW_DAYS[2]} days`);
  r = recordReview(item, 99, true, t0 + 11 * D, store);
  chk(r.what === "learned" && !readReview(store).lucid, "then it is learned and leaves the schedule");
  recordReview(item, 50, true, t0, store);
  recordReview(item, 99, true, t0 + D, store);
  r = recordReview(item, 90, true, t0 + 4 * D, store);
  chk(r.what === "missed" && readReview(store).lucid.step === 0 && readReview(store).lucid.due === t0 + 5 * D, "missed again on a review, it starts over");
  r = recordReview({ id: "bear-2", len: "medium" }, 99, false, t0, store);
  chk(r.what === "missed", "a word left unfinished counts as missed");
  chk(REVIEW_KEY === "tt:dictionary-review" && /tt:dictionary-review/.test(fs.readFileSync("src/_includes/partials/practice/early-data.njk", "utf8")), "the early script reads the same schedule");
}

if (process.env.BASE_URL) await browserHalf(process.env.BASE_URL.replace(/\/$/, ""));
else console.log("\n(BASE_URL not set: the browser half is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

async function browserHalf(B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const DESK = { viewport: { width: 1440, height: 900 } };
  const PHONE = {
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  };
  const OBSERVE = () => {
    window.__ls = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push({ v: e.value, input: e.hadRecentInput }); }).observe({ type: "layout-shift", buffered: true }); } catch {}
  };
  const shift = (p) => p.evaluate(() => (window.__ls || []).filter((e) => !e.input).reduce((n, e) => n + e.v, 0));
  const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
  const targetOf = (p) => p.evaluate(() => { const t = window.__tt.target; return Array.isArray(t) ? t.join(" ") : String(t); });
  const byLine = new Map(entries.map((x) => [dictionaryLine(x), x]));
  const caption = (p) => p.evaluate(() => { const c = document.getElementById("tt-caption"); return c && !c.hidden ? [...c.children].map((s) => s.textContent.replace(/\s+/g, " ").trim()).join(" / ") : ""; });
  const focus = (p, vpName) => (vpName === "phone" ? p.tap("#tt-text").catch(() => {}) : p.click("#tt-text").catch(() => {}));
  const finished = (p) => p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 60000 }).then(() => p.waitForTimeout(800));

  for (const [vpName, vp] of [["computer", DESK], ["phone", PHONE]]) {
    console.log(`\nJ to O. On a ${vpName}`);
    const ctx = await browser.newContext(vp);
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
    p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.goto(B + "/practice/?mode=dictionary&dictionary=medium", { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(vpName === "phone" ? 2500 : 1200);
    const g = await p.evaluate(() => {
      const bar = document.getElementById("tt-mode-bar");
      return {
        mode: window.__tt.mode,
        modes: [...bar.querySelectorAll("#tt-mode-panel [data-mode-row][data-test]")].map((x) => x.dataset.modeRow),
        lens: [...bar.querySelectorAll("[data-dictionary]")].map((x) => x.dataset.dictionary),
        names: [...bar.querySelectorAll("[data-dictionary]")].map((x) => x.textContent.trim()),
        checked: (bar.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]') || {}).dataset?.modeRow,
        len: (bar.querySelector('[data-dictionary][aria-checked="true"]') || {}).dataset?.dictionary,
        kind: document.getElementById("tt-text").dataset.kind,
        summary: document.getElementById("tt-mode-summary-text").textContent.trim(),
      };
    });
    const text = await targetOf(p);
    const entry = byLine.get(text);
    chk(g.mode === "dictionary" && g.checked === "dictionary" && g.len === "medium" && g.kind === "dictionary", `J. ${vpName}: ?mode=dictionary runs a dictionary test, medium checked`, JSON.stringify(g));
    chk(g.modes.indexOf("dictionary") === g.modes.indexOf("dialogue") + 1 && JSON.stringify(g.lens) === JSON.stringify(["today", "short", "medium", "long", "any"]) && g.names[0] === "Today",
      `J. ${vpName}: Dictionary sits after Dialogue, with Today, short, medium, long and any`, `${g.modes.join(" ")} / ${g.names.join(" ")}`);
    chk(!!entry && dictionaryBucket(entry) === "medium", `J. ${vpName}: one entry of medium length, as the data has it`, text.slice(0, 90));
    const cap = await caption(p);
    chk(/Webster’s Revised Unabridged Dictionary \(1913\)/.test(cap), `J. ${vpName}: the caption credits the dictionary`, cap);
    chk(g.summary === "Dictionary · medium", `J. ${vpName}: the phone button names it`, g.summary);
    const ls = await shift(p);
    chk(ls < 0.01, `J. ${vpName}: loading shifts less than 0.01`, ls.toFixed(4));

    // K. Typed to its end, well.
    await focus(p, vpName);
    await p.keyboard.type(keysFor(text), { delay: 45 });
    await finished(p);
    const k = await p.evaluate(async () => {
      const row = document.querySelector("#results-source-row .results__row-body");
      const next = [...document.querySelectorAll("#tt-results button, #tt-results a")].find((x) => /^\s*Next word/.test(x.textContent));
      const me = (await import("/assets/js/profiles.js")).getActive() || {};
      return {
        source: row ? row.textContent.replace(/\s+/g, " ").trim() : "",
        link: !!(row && row.querySelector('a[href="https://www.gutenberg.org/ebooks/29765"]')),
        next: next ? next.textContent.replace(/\s+/g, " ").trim() : "",
        best: Object.keys(me.testBests || {}).filter((x) => x.startsWith("dictionary:")),
        review: localStorage.getItem("tt:dictionary-review"),
      };
    });
    chk(/^From Webster’s Revised Unabridged Dictionary \(1913\), in the public domain, from the text of Project Gutenberg\.$/.test(k.source) && k.link, `K. ${vpName}: the card's Source row credits the dictionary and its transcription`, k.source);
    chk(k.best.length === 1 && /^dictionary:medium\|-\|-\|/.test(k.best[0]), `K. ${vpName}: the run sets a best for a medium definition`, JSON.stringify(k.best));
    chk(!k.review || !JSON.parse(k.review)[entry && entry.id], `K. ${vpName}: a word typed well is not scheduled`, k.review || "");
    chk(/^Next word/.test(k.next), `K. ${vpName}: the card's next action is Next word`, k.next);
    await p.evaluate(() => { const x = [...document.querySelectorAll("#tt-results button, #tt-results a")].find((y) => /Next word/.test(y.textContent)); if (x) x.click(); });
    await p.waitForFunction((t) => { const x = window.__tt && window.__tt.target; return x && String(x) !== t && document.querySelector("#tt-text .tt-char"); }, text, { timeout: 15000 }).catch(() => {});
    const again = await targetOf(p);
    chk(again !== text && byLine.has(again) && dictionaryBucket(byLine.get(again)) === "medium", `K. ${vpName}: Next word brings another medium entry`, again.slice(0, 60));

    // L. Today's word.
    await p.goto(B + "/practice/?mode=dictionary&dictionary=today", { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(800);
    const now = await p.evaluate(() => Date.now());
    const h = wordOfDayHash(Math.floor(now / 86400000));
    const today = todaysPick(readJson(path.join(W.OUT_DIR, `${h % DICTIONARY_SHARDS}.json`)), h);
    chk(await targetOf(p) === dictionaryLine(today), `L. ${vpName}: Today types the day's word, the same for everyone`, dictionaryLine(today).slice(0, 70));
    chk(/^Today’s word \/ from Webster/.test(await caption(p)), `L. ${vpName}: and the caption says it is today's word`, await caption(p));

    // M. A word typed badly comes back.
    await p.goto(B + "/practice/?mode=dictionary&dictionary=short", { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(800);
    const missText = await targetOf(p);
    const missed = byLine.get(missText);
    await focus(p, vpName);
    await p.keyboard.type(keysFor(missText).replace(/[a-z]/g, (c, i) => (i % 3 === 0 ? (c === "q" ? "w" : "q") : c)), { delay: 30 });
    await finished(p).catch(() => {});
    const sched = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:dictionary-review") || "{}"));
    const card = await p.evaluate(() => { const x = document.querySelector("#tt-results [data-dictionary-review]"); return x ? x.textContent.replace(/\s+/g, " ").trim() : ""; });
    chk(!!missed && sched[missed.id] && sched[missed.id].len === "short" && sched[missed.id].due > now, `M. ${vpName}: a word typed under 95% goes on this device's schedule`, JSON.stringify(sched).slice(0, 120));
    chk(/comes back tomorrow on this device/.test(card), `M. ${vpName}: and the card says it comes back tomorrow`, card);
    await p.evaluate((id) => { const m = JSON.parse(localStorage.getItem("tt:dictionary-review") || "{}"); m[id].due = Date.now() - 1000; localStorage.setItem("tt:dictionary-review", JSON.stringify(m)); }, missed && missed.id);
    await p.goto(B + "/practice/?mode=dictionary&dictionary=short", { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(800);
    chk(await targetOf(p) === missText, `M. ${vpName}: once due, a short test types it again`, (await targetOf(p)).slice(0, 60));
    chk(/^A word you missed \/ from Webster/.test(await caption(p)), `M. ${vpName}: captioned as a word you missed`, await caption(p));

    // N. The new word lists load in a test.
    for (const id of ["en-uncommon", "en-long", "en-field-botany", W.EVERY_ID]) {
      await p.goto(B + `/practice/?mode=words&words=10&lang=${id}`, { waitUntil: "load" });
      await ready(p);
      const list = new Set(wordsOf(readJson(`src/data/words/${id}.json`)));
      const got = await p.evaluate(() => ({ lang: window.__tt.language || "", words: String(window.__tt.target).split(" ").filter(Boolean) }));
      chk(got.words.length >= 10 && got.words.every((w) => list.has(w)), `N. ${vpName}: a word test on ${id} types its words`, got.words.slice(0, 5).join(" "));
    }

    // O. The phone sheet and the menu.
    if (vpName === "phone") {
      await p.goto(B + "/practice/?mode=dictionary", { waitUntil: "load" });
      await ready(p);
      await p.tap("#tt-mode-summary");
      await p.waitForTimeout(500);
      chk(await p.evaluate(() => !!document.querySelector('#tt-mode-sheet[open] [data-mode-row="dictionary"]')), "O. phone: the sheet lists Dictionary");
      await p.keyboard.press("Escape").catch(() => {});
    } else {
      await p.goto(B + "/menu/library/all/", { waitUntil: "load" }); /* release 433: Everything in Library */
      const row = await p.evaluate(() => { const a = [...document.querySelectorAll("main #words a")].find((x) => x.textContent.trim().startsWith("Dictionary")); return a ? a.getAttribute("href") : ""; });
      chk(row === "/library/dictionary/", "O. the menu's Library page holds Dictionary, in Words and facts, which opens the dictionary, A to Z (release 214)", row);
      await p.goto(B + "/license/", { waitUntil: "load" });
      const lic = await p.evaluate(() => { const x = document.getElementById("webster"); return x ? x.parentElement.textContent.replace(/\s+/g, " ") : ""; });
      chk(/Webster[’']s Revised Unabridged Dictionary \(1913\)/.test(lic) && /Uncommon words/.test(lic) && /ebook #29765/.test(lic), "O. /license/ credits the dictionary and names its lists", lic.slice(0, 120));
      await p.goto(B + "/wordlists/en-uncommon/", { waitUntil: "load" });
      chk(await p.evaluate(() => /Webster’s Revised Unabridged Dictionary/.test(document.body.textContent) && !!document.querySelector('a[href="https://www.gutenberg.org/ebooks/29765"]')), "O. Uncommon words' page names its source");
      await p.goto(B + "/wordlists/en-every/", { waitUntil: "load" });
      chk(await p.evaluate(() => /Webster’s Revised Unabridged Dictionary/.test(document.body.textContent) && !!document.querySelector('a[href="https://www.gutenberg.org/ebooks/29765"]') && !!document.querySelector('a[href="https://github.com/rspeer/wordfreq"]') && !!document.querySelector('a[href="https://tatoeba.org"]') && !!document.querySelector('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]')),
        "O. English, every word's page credits Webster's, wordfreq and Tatoeba, and names CC BY-SA 4.0");
      await p.goto(B + "/practice/", { waitUntil: "load" });
      chk(await p.evaluate(() => { const o = document.querySelector('option[value="en-every"]'); return !!o && o.textContent.trim() === "English, every word" && o.dataset.creditKind === "every" && /English/.test((o.closest("optgroup") || {}).label || ""); }),
        "O. the test's word lists offer English, every word under English, with its credit");
    }
    chk(errs.length === 0, `${vpName}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
  await browser.close();
}
