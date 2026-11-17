#!/usr/bin/env node
/* Webster's Revised Unabridged Dictionary (1913) on the site (release 90,
   plans/boards.md, "Release 90, Webster's words and Dictionary mode"):
   Dictionary mode's entries and the English word lists drawn from it.

   THE SOURCE. Project Gutenberg ebook 29765, "Webster's Unabridged
   Dictionary" (by Various, released 22 August 2009, "Public domain in
   the USA."), the plain text of the 1913 Webster's Revised Unabridged
   Dictionary in one file, read from a Project Gutenberg mirror on 17
   November 2026 (SOURCE_URL; www.gutenberg.org was down for upkeep that
   day) and saved, byte for byte, as src/content/dictionary/
   webster-1913.txt, where the library keeps its other Gutenberg texts.
   SOURCE_SHA256 is that file's hash: the import refuses a file that
   differs. The file is data, never code: this script reads it as text.
   Project Gutenberg's header and footer (from the top of the file to
   "*** START OF ...", and from "*** END OF ..." on) are stripped as the
   other Gutenberg imports strip them (scripts/lib/webster.mjs, body).

   Two steps, so the build and the gate never need the network:

     node scripts/import-webster.mjs --fetch
       Downloads SOURCE_URL into a new, empty directory under .cache/,
       checks its hash and saves it as src/content/dictionary/
       webster-1913.txt.

     node scripts/import-webster.mjs
       Turns the saved source into:
         src/data/dictionary/<n>.json   Dictionary mode's entries, a
                                        file for each of DICTIONARY_SHARDS
                                        (src/assets/js/engine/dictionary.js),
                                        each entry in the file its id
                                        hashes to
         src/data/words/en-uncommon.json, en-long.json, en-field-*.json,
                                        en-every.json
                                        the word lists (lib/wordlist-registry.js)
         notes/data/webster-report.json the counts, the lists of what was
                                        held back and why, and the check of
                                        the English lists against the
                                        dictionary's headwords
       Running it twice writes the same files.

     node scripts/import-webster.mjs --check
       Writes nothing; fails when a file is not what the source gives.
       scripts/check-dictionary.mjs runs it.

   WHAT AN ENTRY IS (Dictionary mode): one headword, its part of speech
   and its first definition in living use, typed as
   "lucid (adj.): Shining; bright; resplendent." Only an entry
     - whose headword is one word of letters (a hyphen inside allowed),
       written in lower case in at least MODE_MIN_BOOKS of the library's
       Standard Ebooks editions (the modern check, below), so a name, a
       Latin genus and a spelling of 1913 stay out;
     - with a part of speech the test can name (noun, adjective, verb,
       adverb, preposition, conjunction, interjection, pronoun); a past
       tense or participle ("p. p.") is a form of another entry;
     - whose sense is not marked old (Obs., Archaic, Prov., Scot., Local,
       Slang and the like): the first sense that is not, so a word whose
       first sense is obsolete gives its next one;
     - that is not only a cross-reference ("See ...", "Same as ...",
       "Alt. of ...") or an abbreviation;
     - whose words are clean: no pronunciation marks (* " `), no
       bracket, brace or straight quote (the source's quotations and
       labels), balanced parentheses, a definition of at least
       DEF_MIN characters that ends a sentence, nothing the
       transcription broke where it dropped Greek, every character one a
       key types (engine/plain-keys.js: a plain letter types its accented
       form, as in a book), and the whole line at most LINE_MAX
       characters;
     - with no word the word filter blocks (engine/wordfilter.js) in its
       headword or its definition, and whose id is not in the skip list
       (scripts/lib/webster-skip.json), read by hand for entries the
       filter does not catch: 1913's words on race, religion, sex and
       disability among them.
   The bracketed etymology and the pronunciation are not typed. "-- " in
   the transcription is the printed dash and is typed as one.

   THE MODERN CHECK. Webster's of 1913 spells as 1913 did ("connexion",
   "to-day", "shew"). A word counts as modern here when the library's
   Standard Ebooks editions (src/data/books, every book whose source is
   Standard Ebooks; their editors bring spelling up to date) print it in
   lower case in at least MODERN_MIN_BOOKS of them, and VarCon (src/data/
   spelling/en-gb.json, the British spelling map the site already has)
   does not list it as a British spelling. English 50k is not used for
   it: that list is wordfreq's (CC BY-SA 4.0), and the dictionary's own
   lists are not made from a ShareAlike list (lib/word-sources.js);
   English 50k only marks which words are common, for Uncommon words,
   which leaves them out. English, every word holds English 50k as the
   owner asked, and so is CC BY-SA itself.

   THE WORD LISTS. Words of letters a to z, the modern check, the word
   filter, and:
     en-uncommon  Webster headwords not in English 50k;
     en-long      Webster headwords of LONG_MIN to WORD_MAX letters (a
                  longer word ran a 320 px phone's line off the screen);
     en-field-*   one list for each field label the dictionary gives
                  most often (FIELDS, chosen by count): a headword whose
                  first sense carries that label;
     en-every     English, every word (owner, 17 November 2026): every
                  headword and every word of EVERY_FROM of at most
                  WORD_MAX letters (English 1k to 50k and advanced, already
                  filtered), and the plurals and -s, -ed, -ing, -er and
                  -est forms of all of them (inflections) that pass the
                  same checks themselves, so each is printed in lower
                  case in at least MODERN_MIN_BOOKS editions. Not ranked
                  by frequency. Under CC BY-SA 4.0, for English 20k and
                  50k (lib/word-sources.js, EVERY_WORD).
   Each in the dictionary's order (alphabetical). */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { entries, posName, isOldSense, isCrossRef, tidyDefinition, body } from "./lib/webster.mjs";
import { isBlocked, blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { listFile, EVERY_WORD } from "../lib/word-sources.js";
import { plainKey, baseLetter } from "../src/assets/js/engine/plain-keys.js";
import { DICTIONARY_SHARDS, dictionaryShardOf, dictionaryLine } from "../src/assets/js/engine/dictionary.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);

export const SOURCE_FILE = "src/content/dictionary/webster-1913.txt";
export const SOURCE_URL = "https://gutenberg.pglaf.org/2/9/7/6/29765/29765-0.txt";
export const SOURCE_PAGE = "https://www.gutenberg.org/ebooks/29765";
export const SOURCE_SHA256 = "4d9c7a6f3b27add378aea8db3afc4d9190c2f4a6bd4341755b514155ab91873a";
export const OUT_DIR = "src/data/dictionary";
export const WORDS_DIR = "src/data/words";
export const REPORT = "notes/data/webster-report.json";
export const SKIP_FILE = "scripts/lib/webster-skip.json";

/* A word list's word is in lower case in at least 3 editions; a
   Dictionary mode headword in at least 10, so a test's word is one a
   reader may have met. A word printed with a capital in more than
   PROPER_RATIO times as many editions as in lower case is a name. */
export const MODERN_MIN_BOOKS = 3;
export const MODE_MIN_BOOKS = 10;
export const PROPER_RATIO = 8;
export const LONG_MIN = 10;
export const DEF_MIN = 12;
export const LINE_MAX = 260;
export const WORD_MAX = 14;
/* The fields with a list of their own: the labels the dictionary sets on
   a headword's first sense most often, among the words that pass the
   checks above (counted at the import of 17 November 2026; the report
   has every label's count). Each needs at least FIELD_MIN words. */
export const FIELD_MIN = 100;
export const FIELDS = [
  ["Zoöl.", "zoology", "Zoology words"],
  ["Bot.", "botany", "Botany words"],
  ["Med.", "medicine", "Medical words"],
  ["Law", "law", "Law words"],
  ["Mus.", "music", "Music words"],
  ["Naut.", "sailing", "Sailing words"],
  ["Anat.", "anatomy", "Anatomy words"],
  ["Chem.", "chemistry", "Chemistry words"],
  ["Arch.", "architecture", "Architecture words"],
];

/* Words that hold an entry back though the word filter lets them
   through, because 1913 used them of people in a way that wounds now:
   the names it gave other faiths and peoples, its words for women it
   despised and for the sale of sex, its words for people with an
   intellectual disability, and "niggard", which is no slur but reads as
   one. Whole words, in the headword or the definition. Read on 17
   November 2026 from every kept entry that held one of some two hundred
   sensitive words (plans/boards.md, "Release 90"); the rest of what
   those readings found is in the skip list, by id. */
export const HOLD_TERMS = `
  niggard niggards niggardly niggardliness
  mohammedan mohammedans mohammedanism moslem moslems hindoo hindoos
  mulatto mulattoes quadroon quadroons octoroon octoroons half-breed half-breeds half-caste
  savages heathen heathens heathenism heathendom papist papists popery popish infidel infidels
  idiot idiots idiocy imbecile imbeciles imbecility moron morons feebleminded feeble-minded
  harlot harlots harlotry strumpet strumpets prostitute prostitutes prostitution
  lewd lewdness lecher lechers lechery lecherous lascivious lasciviousness lustful libidinous
  whoremonger whoremaster bawd bawds bawdy bawdyhouse brothel brothels concubine concubines concubinage
  courtesan courtesans wench wenches trollop trull doxy hussy minx slattern sluttish
  sodomy sodomite buggery venery venereal syphilis copulate aphrodisiac
  eunuch eunuchs emasculate effeminate effeminacy womanish unmanly
  coolie coolies cooly gypsy gypsies gipsy
`.trim().split(/\s+/);
/* A word list is stricter than a definition, since its words come with
   no sense to soften them: a word that begins with one of these is left
   out of the lists drawn from the dictionary ("niggerhead", "negress",
   "whoredom", "onanism"), as well as every word of HOLD_TERMS. Chosen so
   that no innocent word begins with one ("whore", not "whor", which would
   take "whorl"; "adulteress", not "adulter", which would take
   "adulteration", the spoiling of food). */
export const LIST_STEMS = `
  nigg negr mulatt quadroon octoroon darky darkey gyps gips coolie
  whore slut bawd harlot strumpet wench lech lasciv libid prurien
  fornic adulteress adulterous adulterer adultery concubin catamit onan prostit sodom bugger
  copul castrat emascul menstru venere syphil gonorr eunuch cuckold unsex bastard
  heathen idolat popish popery papist infidel idiot imbecil cretin moron
`.trim().split(/\s+/);
const LIST_STEM_RE = new RegExp(`^(?:${LIST_STEMS.join("|")})`);
const HOLD_RE = new RegExp(`(?<![\\p{L}-])(?:${HOLD_TERMS.join("|")})(?![\\p{L}-])`, "gu");

/* English, every word (release 90): the lists whose words it holds,
   besides the headwords and their forms. English 20k and 50k are
   wordfreq's, under CC BY-SA 4.0, so the list is shared under it too. */
export const EVERY_ID = "en-every";
export const EVERY_FROM = ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "en-advanced"];
const SHARE_ALIKE_LISTS = new Set(["en-20k", "en-50k"]);

/* The plain inflections of a word that a word list may hold: plurals and
   -s, -ed, -ing, -er and -est, each spelled every way English spells
   them (a final e dropped, y to i, the last consonant doubled). Most
   candidates are no word at all; only one the editions print (the
   modern check) is kept, so the spelling rules need not be exact. `pos`
   is the set of parts of speech the dictionary gives the word (empty
   when it has no entry): a word it knows gets -ed and -ing only as a
   verb, and -est only as an adjective or adverb, so 1913's "thou
   scornest" is not taken for a superlative. */
export function inflections(w, pos = new Set()) {
  const known = pos.size > 0;
  const verb = !known || pos.has("v.");
  const comparable = !known || pos.has("adj.") || pos.has("adv.");
  const out = new Set();
  const last = w.slice(-1);
  const cons = /[bcdfghjklmnpqrstvwxz]/;
  const yCons = last === "y" && w.length > 2 && cons.test(w.at(-2));
  const stem = yCons ? w.slice(0, -1) + "i" : w;
  const dbl = w.length > 2 && cons.test(last) && !/[wxy]/.test(last) && /[aeiou]/.test(w.at(-2)) && !/[aeiou]/.test(w.at(-3) || "") ? w + last : null;
  out.add(yCons ? stem + "es" : w + "s");
  if (/(?:s|x|z|ch|sh|o)$/.test(w)) out.add(w + "es");
  const sufs = ["er", ...(verb ? ["ed"] : []), ...(comparable ? ["est"] : [])];
  for (const suf of sufs) {
    if (last === "e") out.add(w + suf.slice(1));
    else out.add(stem + suf);
    if (dbl) out.add(dbl + suf);
  }
  if (verb) {
    /* "dying", "making", "seeing"; never "makeing". */
    if (w.endsWith("ie")) out.add(w.slice(0, -2) + "ying");
    else if (last === "e" && !/[eoy]e$/.test(w)) out.add(w.slice(0, -1) + "ing");
    else out.add(w + "ing");
    if (dbl) out.add(dbl + "ing");
  }
  out.delete(w);
  return out;
}

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const readJson = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : d);
const wordsOf = (j) => (Array.isArray(j) ? j : (j && Array.isArray(j.words) ? j.words : []));

/* -- fetching ------------------------------------------------------- */

async function fetchSource() {
  const dir = path.join(".cache", `webster-${Date.now()}`);
  fs.mkdirSync(dir, { recursive: true });
  const res = await fetch(SOURCE_URL, { headers: { "User-Agent": "GuerillaType-import/1.0" } });
  if (!res.ok) throw new Error(`${SOURCE_URL}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(dir, "29765-0.txt"), buf);
  const h = sha256(buf);
  if (h !== SOURCE_SHA256) throw new Error(`the download's hash is ${h}, not ${SOURCE_SHA256}: look at ${dir} before changing SOURCE_SHA256`);
  fs.mkdirSync(path.dirname(SOURCE_FILE), { recursive: true });
  fs.writeFileSync(SOURCE_FILE, buf);
  console.log(`saved ${SOURCE_FILE} (${buf.length.toLocaleString("en-US")} bytes, sha256 ${h})`);
}

/* -- the modern check ------------------------------------------------ */

/* How many Standard Ebooks editions print each word in lower case, and
   how many print it with a capital ("Russia", "Christianity", and every
   word at the start of a sentence). */
export function modernCounts(booksDir = "src/data/books") {
  const counts = new Map();
  const capitals = new Map();
  let books = 0;
  for (const f of fs.readdirSync(booksDir).sort()) {
    if (!f.endsWith(".json")) continue;
    const raw = fs.readFileSync(path.join(booksDir, f), "utf8");
    if (!raw.includes('"name":"Standard Ebooks"')) continue;
    const book = JSON.parse(raw);
    if (!book.source || book.source.name !== "Standard Ebooks") continue;
    books++;
    const seen = new Set();
    const caps = new Set();
    for (const c of book.chapters || []) for (const p of c.paragraphs || []) {
      for (const m of String(p.text || "").matchAll(/\p{L}+(?:-\p{L}+)*/gu)) {
        const w = m[0];
        if (/^[a-z]+(?:-[a-z]+)*$/.test(w)) seen.add(w);
        else if (/^[A-Z][a-z]+$/.test(w)) caps.add(w.toLowerCase());
      }
    }
    for (const w of seen) counts.set(w, (counts.get(w) || 0) + 1);
    for (const w of caps) capitals.set(w, (capitals.get(w) || 0) + 1);
  }
  return { counts, capitals, books };
}

export function britishSpellings() {
  /* en-gb.json maps an American spelling to its British one. */
  const pairs = Object.entries(readJson("src/data/spelling/en-gb.json", {}).words || {});
  const american = new Set(pairs.map(([a]) => a));
  return new Set(pairs.map(([, b]) => b).filter((b) => !american.has(b)));
}

/* -- what a key types -------------------------------------------------- */

const ASCII = /^[\x20-\x7E]$/;
export function typeable(s) {
  for (const ch of String(s)) {
    if (ASCII.test(ch)) continue;
    const k = plainKey(ch);
    if (k !== ch && ASCII.test(k)) continue;
    const b = baseLetter(ch);
    if (b !== ch && /^[A-Za-z]$/.test(b)) continue;
    return false;
  }
  return true;
}

/* -- the entries --------------------------------------------------------- */

const HEAD_OK = /^[a-zäëïöüéèàâêîôûç]+(?:-[a-zäëïöüéèàâêîôûç]+)*$/;
const plainHead = (h) => h.normalize("NFC").toLowerCase();
/* The letters a word list keeps: a to z, as the other English lists. */
const LIST_OK = /^[a-z]+$/;

function cleanReason(def, line) {
  if (def.length < DEF_MIN) return "short";
  if (!/^[\p{Lu}]/u.test(def)) return "start";
  if (!/[.!?]$/.test(def)) return "end";
  if (/[*`"#[\]{}<>|_\\@~^=+]/.test(def)) return "marks";
  const opens = (def.match(/\(/g) || []).length, closes = (def.match(/\)/g) || []).length;
  if (opens !== closes) return "parens";
  if (/\(\s*[),;.]|\(\s*$|\s[,;:]\s|\bEtym\b|\bDefn\b|\bAnt:|\bSyn\.|\bGr\.\s*[,;.)]|\s\(\s|\bpl\.\s*$|\p{L}- \p{L}/u.test(def)) return "broken";
  if (/\b(?:[A-Z]\.\s?){2,}[A-Z]?\.?$/.test(def)) return "abbrev";
  if (!typeable(line)) return "untypeable";
  if (line.length > LINE_MAX) return "long";
  /* The typing surface never breaks a word, and a 320 px phone's line
     holds about 21 characters at the default text layout but fewer with
     wide letter spacing and justified text (check-combinations' widest
     settings scrolled sideways on "ultrafashionable", 16, and on
     "notwithstanding", 15): no word, with what clings to it
     ("anthropoid)," or a compound joined by hyphens), over WORD_MAX. */
  if (line.split(" ").some((w) => [...w].length > WORD_MAX)) return "word too long";
  return "";
}

export function buildAll() {
  if (!fs.existsSync(SOURCE_FILE)) throw new Error(`${SOURCE_FILE} is missing: run node scripts/import-webster.mjs --fetch`);
  const buf = fs.readFileSync(SOURCE_FILE);
  const hash = sha256(buf);
  if (hash !== SOURCE_SHA256) throw new Error(`${SOURCE_FILE} has sha256 ${hash}, not ${SOURCE_SHA256}`);
  const text = buf.toString("utf8");
  const all = entries(text);
  const skipJson = readJson(SKIP_FILE, { skip: [], words: [] });
  const skip = new Map((skipJson.skip || []).map((s) => [s.id, s.why]));
  const skipWords = new Set((skipJson.words || []).map((s) => s.word));
  const { counts: modern, capitals, books } = modernCounts();
  const british = britishSpellings();
  /* Modern: in lower case in enough editions, not a British spelling,
     and not a name the editions nearly always capitalize ("russia",
     "christianity", "charlotte" are in lower case here and there). */
  const isModern = (w, min = MODERN_MIN_BOOKS) => {
    const lo = modern.get(w) || 0;
    return lo >= min && !british.has(w) && (capitals.get(w) || 0) <= lo * PROPER_RATIO;
  };
  const en50k = new Set(wordsOf(readJson(path.join(WORDS_DIR, "en-50k.json"), [])));

  /* Ids: the headword in lower case, and "-2", "-3" for the second and
     third entries of the same spelling, in the source's order. */
  const seen = new Map();
  const why = {};
  const held = { filter: [], terms: [], skip: [] };
  const kept = [];
  const note = (k) => { why[k] = (why[k] || 0) + 1; };
  for (const e of all) {
    const head = plainHead(e.head);
    const n = (seen.get(head) || 0) + 1;
    seen.set(head, n);
    e.id = n === 1 ? head : `${head}-${n}`;
    e.word = head;
    if (!HEAD_OK.test(head)) { note("headword not one word"); continue; }
    const pos = posName(e.pos);
    if (!pos) { note("no part of speech"); continue; }
    if (!isModern(head, MODE_MIN_BOOKS)) { note("headword not modern"); continue; }
    const live = e.senses.filter((s) => s.text && !isOldSense(s));
    if (!live.length) { note(e.senses.length ? "only old senses" : "no sense"); continue; }
    const s = live[0];
    if (isCrossRef(s.text)) { note("cross-reference"); continue; }
    const def = tidyDefinition(s.text);
    const item = { id: e.id, w: head, p: pos, d: def };
    const line = dictionaryLine(item);
    const bad = cleanReason(def, line);
    if (bad) { note(`definition ${bad}`); continue; }
    const blocked = [...new Set([...blockedIn(head), ...blockedIn(def)])];
    if (blocked.length) { held.filter.push({ id: e.id, words: blocked }); continue; }
    const loaded = (line.toLowerCase().match(HOLD_RE) || []);
    if (loaded.length) { held.terms.push({ id: e.id, words: [...new Set(loaded)] }); continue; }
    if (skip.has(e.id)) { held.skip.push(e.id); continue; }
    if (s.field) item.f = s.field;
    kept.push(item);
  }

  /* The word lists. */
  const holdWords = new Set(HOLD_TERMS);
  const listWord = (w) => LIST_OK.test(w) && isModern(w) && !isBlocked(w) && !holdWords.has(w) && !LIST_STEM_RE.test(w) && !skipWords.has(w);
  const heads = [];
  const headSet = new Set();
  const firstField = new Map();
  for (const e of all) {
    const w = e.word;
    if (!posName(e.pos) || !LIST_OK.test(w)) continue;
    /* A spelling the dictionary only sends elsewhere ("Colour ... See
       Color") or knows only as old is not a word to list. */
    const live = e.senses.filter((s) => s.text && !isOldSense(s));
    if (!live.length || isCrossRef(live[0].text)) continue;
    if (!headSet.has(w)) { headSet.add(w); heads.push(w); }
    const s = e.senses[0];
    if (s && s.field && !firstField.has(w)) firstField.set(w, s.field);
  }
  const sorted = (arr) => [...new Set(arr)].sort((a, b) => a.localeCompare(b, "en"));
  const lists = {
    "en-uncommon": sorted(heads.filter((w) => listWord(w) && !en50k.has(w))),
    "en-long": sorted(heads.filter((w) => w.length >= LONG_MIN && w.length <= WORD_MAX && listWord(w))),
  };
  const fieldCounts = {};
  for (const [w, f] of firstField) if (listWord(w)) fieldCounts[f] = (fieldCounts[f] || 0) + 1;
  for (const [label, slug] of FIELDS) {
    lists[`en-field-${slug}`] = sorted([...firstField].filter(([w, f]) => f === label && listWord(w)).map(([w]) => w));
    if (lists[`en-field-${slug}`].length < FIELD_MIN) throw new Error(`the ${label} list has ${lists[`en-field-${slug}`].length} words, under FIELD_MIN (${FIELD_MIN})`);
  }

  /* English, every word: the headwords that pass listWord and are at
     most WORD_MAX letters, every word of the site's English lists
     (EVERY_FROM, already filtered) of at most WORD_MAX letters too, and
     the plain inflections of all of them that pass the same checks
     themselves. A list word over WORD_MAX ("internationally", from
     English 50k) is left out for the reason an entry's is: the surface
     never breaks a word, and on a 320 px phone at the widest text
     settings such a word ran the line off the screen. */
  const everyHeads = heads.filter((w) => w.length <= WORD_MAX && listWord(w));
  const everyHeadSet = new Set(everyHeads);
  const fromLists = {};
  const siteWords = [];
  const tooLong = new Set();
  for (const id of EVERY_FROM) {
    const words = wordsOf(readJson(path.join(WORDS_DIR, `${id}.json`), []));
    fromLists[id] = words.length;
    for (const w of words) {
      if (isBlocked(w)) continue;
      if ([...w].length > WORD_MAX) tooLong.add(w);
      else siteWords.push(w);
    }
  }
  const base = new Set([...everyHeads, ...siteWords]);
  const formOk = (f) => f.length <= WORD_MAX && !base.has(f) && listWord(f);
  const posOf = new Map();
  for (const e of all) {
    const p = posName(e.pos);
    if (!p) continue;
    if (!posOf.has(e.word)) posOf.set(e.word, new Set());
    posOf.get(e.word).add(p);
  }
  const formSet = new Set();
  for (const w of base) {
    if (!LIST_OK.test(w)) continue;
    for (const f of inflections(w, posOf.get(w))) if (formOk(f)) formSet.add(f);
  }
  const everyWord = sorted([...base, ...formSet]);
  lists[EVERY_ID] = everyWord;
  const onlyShareAlike = new Set(EVERY_FROM.filter((id) => SHARE_ALIKE_LISTS.has(id)).flatMap((id) => wordsOf(readJson(path.join(WORDS_DIR, `${id}.json`), []))));
  for (const id of EVERY_FROM) if (!SHARE_ALIKE_LISTS.has(id)) for (const w of wordsOf(readJson(path.join(WORDS_DIR, `${id}.json`), []))) onlyShareAlike.delete(w);
  for (const w of everyHeads) onlyShareAlike.delete(w);
  for (const w of formSet) onlyShareAlike.delete(w);
  for (const w of tooLong) onlyShareAlike.delete(w);
  const every = {
    words: everyWord.length,
    headwords: everyHeads.length,
    fromLists,
    listWordsNotHeadwords: [...new Set(siteWords)].filter((w) => !everyHeadSet.has(w)).length,
    listWordsOverWordMax: tooLong.size,
    inflections: formSet.size,
    onlyFromShareAlikeLists: onlyShareAlike.size,
  };

  /* The check of the English lists against the dictionary: a word that
     is neither a headword nor a form the dictionary gives ("[imp. & p.
     p. Exalted; p. pr. & vb. n. Exalting.]", "pl. Pateræ") nor a plain
     inflection of a headword. */
  const forms = new Set(headSet);
  for (const e of all) {
    for (const h of e.heads) forms.add(plainHead(h));
    for (const m of e.header.matchAll(/\[([^\]]*)\]/g)) for (const t of m[1].matchAll(/\b[A-Za-z]+\b/g)) forms.add(t[0].toLowerCase());
    for (const m of e.header.matchAll(/\bpl\.\s+([A-Za-z]+)/g)) forms.add(m[1].toLowerCase());
  }
  const known = (w) => {
    if (forms.has(w)) return true;
    const tries = [];
    for (const [suf, rep] of [["s", ""], ["es", ""], ["ies", "y"], ["ed", ""], ["ed", "e"], ["ied", "y"], ["ing", ""], ["ing", "e"], ["er", ""], ["er", "e"], ["est", ""], ["est", "e"], ["ly", ""], ["ly", "le"], ["ily", "y"], ["ically", "ic"], ["ness", ""], ["iness", "y"], ["ment", ""], ["ers", ""], ["ers", "e"], ["'s", ""], ["s'", ""], ["n't", ""]]) {
      if (w.endsWith(suf) && w.length > suf.length + 1) tries.push(w.slice(0, -suf.length) + rep);
    }
    for (const t of [...tries]) if (/(.)\1$/.test(t)) tries.push(t.slice(0, -1));
    return tries.some((t) => forms.has(t));
  };
  const listCheck = {};
  for (const id of ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "en-advanced"]) {
    const words = wordsOf(readJson(path.join(WORDS_DIR, `${id}.json`), []));
    const missing = words.filter((w) => !known(w.toLowerCase()));
    listCheck[id] = { words: words.length, notInDictionary: missing.length, list: missing };
  }

  /* The shards. */
  const shards = Array.from({ length: DICTIONARY_SHARDS }, () => []);
  for (const it of kept) shards[dictionaryShardOf(it.id)].push(it);

  const report = {
    source: { file: SOURCE_FILE, url: SOURCE_URL, page: SOURCE_PAGE, sha256: hash, bytes: buf.length },
    modernCheck: { standardEbooks: books, minBooks: MODERN_MIN_BOOKS, britishSpellings: british.size },
    entriesRead: all.length,
    headwords: headSet.size,
    kept: kept.length,
    heldBackByFilter: held.filter.length,
    heldBackByTerms: held.terms.length,
    skipListed: held.skip.length,
    skipList: skip.size,
    leftOut: Object.fromEntries(Object.entries(why).sort((a, b) => b[1] - a[1])),
    lists: Object.fromEntries(Object.entries(lists).map(([k, v]) => [k, v.length])),
    every,
    fieldCounts: Object.fromEntries(Object.entries(fieldCounts).sort((a, b) => b[1] - a[1]).slice(0, 40)),
    heldBack: held,
    listCheck,
  };
  return { kept, shards, lists, report };
}

/* -- writing ------------------------------------------------------------ */

const shardJson = (items) => JSON.stringify(items) + "\n";
/* English, every word is under CC BY-SA 4.0: its file carries the
   licence beside the words (lib/word-sources.js, listFile). */
const listJson = (words, id) => JSON.stringify(id === EVERY_ID ? listFile(words, EVERY_WORD) : words) + "\n";

export function files(res) {
  const out = new Map();
  res.shards.forEach((items, n) => out.set(path.join(OUT_DIR, `${n}.json`), shardJson(items)));
  for (const [id, words] of Object.entries(res.lists)) out.set(path.join(WORDS_DIR, `${id}.json`), listJson(words, id));
  out.set(REPORT, JSON.stringify(res.report, null, 1) + "\n");
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--fetch")) { await fetchSource(); return; }
  const res = buildAll();
  const out = files(res);
  if (args.includes("--check")) {
    const wrong = [...out].filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n") !== s).map(([p]) => p);
    if (wrong.length) { console.error(`not what the source gives: ${wrong.join(", ")}`); process.exit(1); }
    console.log(`import-webster: all ${out.size} files are what the source gives`);
    return;
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const f of fs.readdirSync(OUT_DIR)) if (!out.has(path.join(OUT_DIR, f))) fs.rmSync(path.join(OUT_DIR, f));
  fs.mkdirSync(path.dirname(REPORT), { recursive: true });
  for (const [p, s] of out) fs.writeFileSync(p, s);
  const r = res.report;
  console.log(`read ${r.entriesRead.toLocaleString("en-US")} entries (${r.headwords.toLocaleString("en-US")} headwords); kept ${r.kept.toLocaleString("en-US")}; held back by the word filter ${r.heldBackByFilter}, by the terms ${r.heldBackByTerms}; skip-listed ${r.skipListed}`);
  console.log("left out:", r.leftOut);
  console.log("lists:", r.lists);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message || e); process.exit(1); });
}
