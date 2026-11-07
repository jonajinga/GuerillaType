#!/usr/bin/env node
/* Audit every word list against the bar in notes/wordlist-sources.md.

   Read-only: it never writes to src/. It reads the registry
   (lib/wordlist-registry.js, shown and held-back lists), the language table (src/_data/languages.js),
   every JSON file in src/data/words/ (registered or not) and the key
   drills in src/_data/drills.js, and prints one row per list with what
   it found.

     node scripts/audit-word-lists.mjs                  structural checks only (offline)
     node scripts/audit-word-lists.mjs --refs DIR       also dictionary and frequency checks
     node scripts/audit-word-lists.mjs --norvig FILE    also rebuild en-5k to en-50k from count_1w.txt
     node scripts/audit-word-lists.mjs --rebuilt DIR    also compare each language list with a fresh rebuild
     node scripts/audit-word-lists.mjs --json FILE      also write every finding as JSON

   STRUCTURAL CHECKS (always): size against the size the id or the summary
   states, repeats, digits, characters outside the list's alphabet, NFC,
   case, stray one-letter tokens, very long tokens, words the site's word
   filter blocks, words on the audit's own suspect list (below), whether
   each English list is the head of the next, and, for the hand-made
   collections, whatever can be checked by machine (every pangram has all
   26 letters, every key drill keeps to its keys, the capitals match the
   countries one to one).

   REFERENCE CHECKS (--refs DIR). Nothing here is copied into the
   repository: the references are lookups made during the audit, and most
   of the dictionaries are GPL or LGPL, so they must stay outside it.
   DIR holds:
     - Hunspell dictionaries, read by the hunspell command (1.7, on PATH),
       installed with
         npm i --prefix DIR dictionary-en dictionary-es ...
       (one dictionary-<code> per language in HUNSPELL below; the npm
       packages are only a convenient way to fetch the .aff and .dic files).
       A word the dictionary accepts is "ok"; one it accepts only
       capitalized is a name; one it accepts only in capitals is an
       acronym; anything else is "unknown" (a non-word, a typo, a foreign
       word or a word the dictionary lacks).
     - zipf/<code>.tsv: word <tab> Zipf frequency, exported from wordfreq
       3.1.1 (data CC BY-SA 4.0, used here only to look things up):
         pip install wordfreq==3.1.1
         python3 -c "import wordfreq,math,sys; [open(f'{sys.argv[1]}/{l}.tsv','w').writelines(f'{w}\t{math.log10(p*1e9):.2f}\n' for w,p in wordfreq.get_frequency_dict(l).items() if p*1e9>=10) for l in sys.argv[2:]]" DIR/zipf en es pt fr de it nl pl sv da nb fi cs hu ro tr id fil vi lt lv sk sh ca is ms ru uk bg mk el
       A word in a non-English list that is common in English (Zipf 3.5 or
       more) and rare or absent in the list's language (under 2) is
       counted as likely English.
     - enable1.txt: the public-domain ENABLE word list, for the Scrabble
       trainer (https://www.norvig.com/ngrams/enable1.txt).

   SOURCE CHECKS. --norvig FILE reruns the filter of the old build-word-lists.mjs
   (removed 2026-11-02; this check only explains the lists it made)
   on Norvig's count_1w.txt and compares position by position. --rebuilt
   DIR compares each language list with the JSON of the same name in DIR,
   written by running build-lang-lists.mjs in a scratch copy of the repo
   against a fresh Tatoeba export (the exports change weekly, so the tail
   is expected to move a little). Never run the build in this checkout
   for an audit: it writes straight into src/data/words/.

   THE SUSPECT LIST. Words that are no ordinary vocabulary on a typing
   tutor (pornographic search terms, drug spam, site names) and that the
   word filter does not list. It exists only to measure how much of that
   a list holds; it is not a filter and nothing reads it. */

import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT); // wordlists.js resolves its paths off cwd
const WORDS = join(ROOT, "src/data/words");

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const REFS = arg("--refs") && resolve(arg("--refs"));
const NORVIG = arg("--norvig") && resolve(arg("--norvig"));
const REBUILT = arg("--rebuilt") && resolve(arg("--rebuilt"));
const JSON_OUT = arg("--json") && resolve(arg("--json"));

// Every list, shown or held back (lib/wordlist-registry.js).
const wordlists = (await import(pathToFileURL(join(ROOT, "lib/wordlist-registry.js")).href)).ALL_LISTS;
const LANGUAGES = (await import(pathToFileURL(join(ROOT, "src/_data/languages.js")).href)).default;
const DRILLS = (await import(pathToFileURL(join(ROOT, "src/_data/drills.js")).href)).default;
const { isBlocked } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/wordfilter.js")).href);
const { BLOCKED_BY_LANG } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/wordfilter-langs.js")).href);
const REMOVED = existsSync(join(ROOT, "src/_data/wordFilterRemoved.json"))
  ? JSON.parse(readFileSync(join(ROOT, "src/_data/wordFilterRemoved.json"), "utf8")) : {};

const byId = new Map(wordlists.map((l) => [l.id, l]));
const langByCode = new Map(LANGUAGES.map((l) => [l.code, l]));
// A list under ShareAlike is { licence, ..., words } (lib/word-sources.js).
const read = (id) => { const j = JSON.parse(readFileSync(join(WORDS, `${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words || []; };
const fileIds = readdirSync(WORDS).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
const few = (arr, n = 8) => arr.slice(0, n).join(" ") + (arr.length > n ? ` (+${arr.length - n})` : "");

const SUSPECT = new Set(`
hentai bukkake upskirt upskirts voyeur voyeurweb voyuer gangbang bdsm bondage bestiality beastiality beastality zoophilia
transexual transexuales transsexual travesti shemales cumshot cumshots creampie handjobs fisting squirting spanking
erotic erotica nudist nudity busty babes twinks milf milfs milfhunter titten dicke nutten sexo sexcam livesex worldsex
livecam bangbus pichunter thumbzilla thehun xnxx lolita strapon threesome peeing pissing fetish
viagra cialis levitra phentermine xanax tramadol valium hydrocodone ambien propecia adipex fioricet ultram zoloft paxil prozac
`.trim().split(/\s+/));

/* What a list should be made of. */
const kindOf = (id) => {
  if (id === "missed") return "runtime";
  if (/^en-\d+k$/.test(id) || langByCode.has(id.split("-")[0]) && /-\d+k$/.test(id)) return "frequency";
  return "hand-made";
};
const langOfList = (id) => {
  if (id.startsWith("en-") || ["misspellings", "scrabble", "pangrams", "punctuation", "missed"].includes(id)) return "en";
  const c = id.split("-")[0];
  return langByCode.has(c) && /-\d+k$/.test(id) ? c : null;
};
/* The size a list claims: the id (1k, 5k, 50k) or a number in its summary. */
function statedSize(id, meta) {
  const m = /-(\d+)k$/.exec(id);
  if (m) return Number(m[1]) * 1000;
  const s = (meta && meta.summary) || "";
  const n = /\b(?:The|All) ([\d,]{3,})\b/.exec(s);
  return n ? Number(n[1].replace(/,/g, "")) : null;
}

// ---------------------------------------------------------------------------
// References (optional).
// ---------------------------------------------------------------------------
const HUNSPELL = {
  en: ["en"], es: ["es"], pt: ["pt", "pt-br"], fr: ["fr"], de: ["de"], it: ["it"], nl: ["nl"], pl: ["pl"], sv: ["sv"],
  da: ["da"], no: ["nb"], nn: ["nn"], cs: ["cs"], hu: ["hu"], ro: ["ro"], tr: ["tr"], vi: ["vi"], lt: ["lt"], lv: ["lv"],
  et: ["et"], sk: ["sk"], hr: ["hr"], ca: ["ca"], gl: ["gl"], eu: ["eu"], oc: ["oc"], is: ["is"], eo: ["eo"], la: ["la"],
  ru: ["ru"], uk: ["uk"], bg: ["bg"], sr: ["sr"], mk: ["mk"], el: ["el"],
};
const WORDFREQ = {
  en: "en", es: "es", pt: "pt", fr: "fr", de: "de", it: "it", nl: "nl", pl: "pl", sv: "sv", da: "da", no: "nb", fi: "fi",
  cs: "cs", hu: "hu", ro: "ro", tr: "tr", id: "id", tl: "fil", vi: "vi", lt: "lt", lv: "lv", sk: "sk", hr: "sh", ca: "ca",
  is: "is", ms: "ms", ru: "ru", uk: "uk", bg: "bg", mk: "mk", el: "el",
};
/* The words of `words` the dictionaries for `code` reject, by the
   hunspell command. Null when the dictionaries or the command are missing. */
function rejectedBy(code, words) {
  if (!REFS || !HUNSPELL[code]) return null;
  const dicts = HUNSPELL[code].map((d) => join(REFS, "node_modules", `dictionary-${d}`, "index")).filter((p) => existsSync(`${p}.dic`));
  if (!dicts.length) return null;
  const run = spawnSync("hunspell", ["-d", dicts.join(","), "-l", "-i", "utf-8"], { input: words.join("\n") + "\n", encoding: "utf8", maxBuffer: 1 << 26 });
  if (run.error || run.status !== 0) return null;
  const bad = new Set(run.stdout.split("\n").filter(Boolean));
  // hunspell splits at apostrophes and hyphens, so a word is rejected when any part is.
  return new Set(words.filter((w) => bad.has(w) || w.split(/['-]/).some((part) => bad.has(part))));
}
const zipfTables = new Map();
function zipf(code) {
  if (!REFS || !WORDFREQ[code]) return null;
  if (zipfTables.has(code)) return zipfTables.get(code);
  const file = join(REFS, "zipf", `${WORDFREQ[code]}.tsv`);
  let t = null;
  if (existsSync(file)) {
    t = new Map();
    for (const line of readFileSync(file, "utf8").split("\n")) { const i = line.indexOf("\t"); if (i > 0) t.set(line.slice(0, i), Number(line.slice(i + 1))); }
  }
  zipfTables.set(code, t);
  return t;
}
const ENABLE = REFS && existsSync(join(REFS, "enable1.txt"))
  ? new Set(readFileSync(join(REFS, "enable1.txt"), "utf8").split(/\r?\n/).filter(Boolean)) : null;

const upper1 = (w, code) => (["tr", "az"].includes(code) ? w[0].toLocaleUpperCase(code) : w[0].toUpperCase()) + w.slice(1);
const upperAll = (w, code) => (["tr", "az"].includes(code) ? w.toLocaleUpperCase(code) : w.toUpperCase());

function dictionaryVerdicts(words, code) {
  const no1 = rejectedBy(code, words);
  if (!no1) return null;
  const cap = [...no1].map((w) => upper1(w, code));
  const no2 = rejectedBy(code, cap) || new Set(cap);
  const caps = [...no1].map((w) => upperAll(w, code));
  const no3 = rejectedBy(code, caps) || new Set(caps);
  const v = { ok: [], name: [], acronym: [], unknown: [] };
  for (const w of words) {
    if (!no1.has(w)) v.ok.push(w);
    // German capitalizes every noun, so a capitalized-only hit there is a noun, not a name.
    else if (!no2.has(upper1(w, code))) (code === "de" ? v.ok : v.name).push(w);
    else if (!no3.has(upperAll(w, code))) v.acronym.push(w);
    else v.unknown.push(w);
  }
  return v;
}

/* Common in English and rare in the list's language. Where wordfreq has
   no table for the language, "rare" means the language's dictionary
   rejects it. */
function likelyEnglish(words, code) {
  const en = zipf("en");
  if (!en) return null;
  const common = words.filter((w) => (en.get(w) || 0) >= 3.5);
  const here = zipf(code);
  if (here) return common.filter((w) => (here.get(w) || 0) < 2);
  const no = rejectedBy(code, common);
  return no ? common.filter((w) => no.has(w)) : null;
}

// ---------------------------------------------------------------------------
// The audit.
// ---------------------------------------------------------------------------
const ids = [...new Set([...wordlists.map((l) => l.id), ...fileIds])];
const rows = [];
for (const id of ids) {
  const meta = byId.get(id) || null;
  const words = existsSync(join(WORDS, `${id}.json`)) ? read(id) : [];
  const code = langOfList(id);
  const lang = code && code !== "en" ? langByCode.get(code) : null;
  const kind = kindOf(id);
  const r = { id, registered: !!meta, group: meta ? meta.group : "(not registered)", kind, n: words.length, notes: [] };
  console.error(`${id}`);

  const stated = statedSize(id, meta);
  const removed = REMOVED[id] || 0;
  r.stated = stated;
  r.removedByFilter = removed;
  if (stated && words.length !== stated) r.notes.push(`size ${words.length} against ${stated} stated${removed ? ` (${removed} taken out by the word filter)` : ""}`);

  const seen = new Set(), dupes = [];
  for (const w of words) { if (seen.has(w)) dupes.push(w); seen.add(w); }
  r.dupes = dupes;
  if (dupes.length) r.notes.push(`repeats: ${few(dupes)}`);

  r.notNFC = words.filter((w) => w !== w.normalize("NFC"));
  if (r.notNFC.length) r.notes.push(`not NFC: ${few(r.notNFC)}`);

  const isCode = id.startsWith("code-");
  const wordy = kind === "frequency" || ["en-advanced", "misspellings", "scrabble", "missed"].includes(id);
  if (wordy) {
    r.digits = words.filter((w) => /\p{N}/u.test(w));
    if (r.digits.length) r.notes.push(`digits: ${few(r.digits)}`);
    const allowed = lang ? new Set([...lang.letters, ...lang.marks]) : new Set("abcdefghijklmnopqrstuvwxyz");
    const lower = (w) => (lang && ["tr", "az"].includes(lang.code) ? w.toLocaleLowerCase(lang.code) : w.toLowerCase());
    r.odd = words.filter((w) => [...lower(w)].some((ch) => !allowed.has(ch)));
    if (r.odd.length) r.notes.push(`outside the alphabet: ${few(r.odd)}`);
    r.notLower = id === "misspellings" ? [] : words.filter((w) => w !== lower(w));
    if (r.notLower.length) r.notes.push(`not lowercase: ${few(r.notLower)}`);
    const one = new Set(lang ? lang.oneLetter : ["a", "i"]);
    r.oneLetter = words.filter((w) => [...w].length === 1 && !one.has(w));
    if (r.oneLetter.length) r.notes.push(`stray one-letter: ${few(r.oneLetter)}`);
    r.long = words.filter((w) => [...w].length > 18);
    if (r.long.length) r.notes.push(`over 18 letters: ${few(r.long)}`);
    if (code === "en") {
      const missingOneLetter = ["a", "i"].filter((w) => !words.includes(w) && kind === "frequency");
      if (missingOneLetter.length && words.length >= 1000) r.notes.push(`lacks the one-letter words ${missingOneLetter.join(" ")}`);
    }
  }
  if (isCode) {
    const bad = words.filter((w) => /[^\x20-\x7E]/.test(w));
    if (bad.length) r.notes.push(`not printable ASCII: ${few(bad)}`);
  }

  if (code) {
    const other = lang ? (BLOCKED_BY_LANG[lang.code] || null) : null;
    r.filterHits = words.filter((w) => isBlocked(w, other));
    if (r.filterHits.length) r.notes.push(`blocked by the word filter: ${r.filterHits.length}`);
  }
  if (code === "en") {
    r.suspects = words.filter((w) => SUSPECT.has(w.toLowerCase()));
    if (r.suspects.length) r.notes.push(`audit suspects (not in the filter): ${few(r.suspects, 12)}`);
  }

  // Dictionary and frequency references.
  if (wordy && code) {
    const v = dictionaryVerdicts(words, code);
    if (v) {
      r.dictionary = { ok: v.ok.length, name: v.name.length, acronym: v.acronym.length, unknown: v.unknown.length,
        nameSample: v.name.slice(0, 15), acronymSample: v.acronym.slice(0, 15), unknownSample: v.unknown.slice(0, 20) };
      const notOk = v.name.length + v.acronym.length + v.unknown.length;
      r.notes.push(notOk ? `dictionary: ${notOk} of ${words.length} not ordinary words (${v.name.length} names, ${v.acronym.length} acronyms, ${v.unknown.length} unknown)` : "dictionary: every word accepted");
    }
    if (lang) {
      const e = likelyEnglish(words, lang.code);
      if (e) { r.likelyEnglish = e; r.notes.push(e.length ? `likely English: ${e.length} (${few(e, 10)})` : "likely English: none"); }
    }
  }
  if (id === "latin-phrases" && REFS) {
    const parts = [...new Set(words.flatMap((p) => p.split(/\s+/)))];
    const v = dictionaryVerdicts(parts, "la");
    if (v) {
      const lacks = new Set(v.unknown);
      const bad = words.filter((p) => p.split(/\s+/).some((w) => lacks.has(w)));
      r.dictionary = { unknownSample: bad };
      if (bad.length) r.notes.push(`phrases with a word the Latin dictionary lacks: ${bad.join(" | ")}`);
    }
  }
  if (id === "scrabble" && ENABLE) {
    const notIn = words.filter((w) => !ENABLE.has(w.toLowerCase()));
    r.notInEnable = notIn;
    r.notes.push(`not in ENABLE: ${notIn.length}${notIn.length ? ` (${few(notIn, 15)})` : ""}`);
  }
  if (id === "pangrams") {
    const short = words.filter((s) => { const L = new Set(s.toLowerCase().replace(/[^a-z]/g, "")); return L.size < 26; });
    if (short.length) r.notes.push(`not pangrams: ${short.join(" | ")}`);
    else r.notes.push("every sentence has all 26 letters");
  }
  rows.push(r);
}

// English family: which list is the head of which.
{
  const fam = ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k"].map((id) => [id, read(id)]);
  for (let i = 0; i + 1 < fam.length; i++) {
    const [a, wa] = fam[i], [b, wb] = fam[i + 1];
    const head = wa.every((w, k) => wb[k] === w);
    const setB = new Set(wb);
    const shared = wa.filter((w) => setB.has(w)).length;
    const row = rows.find((x) => x.id === a);
    row.notes.push(head ? `is the head of ${b}` : `is NOT the head of ${b} (${shared} of ${wa.length} words also in ${b})`);
  }
}

// Countries and capitals pair up one to one.
{
  const c = read("countries"), k = read("capitals");
  const row = rows.find((x) => x.id === "capitals");
  row.notes.push(c.length === k.length ? `one capital per country (${k.length})` : `${k.length} capitals for ${c.length} countries`);
}

// Key drills keep to their keys.
/* Only drills whose keys are all letters promise "only these keys"; the
   punctuation, symbol and code drills name the keys they focus on and
   use letters freely. An entry may hold several words. */
const drillRows = DRILLS.filter((d) => d.keys && Array.isArray(d.words)).map((d) => {
  const pure = /^\p{L}+$/u.test(d.keys);
  const keys = new Set([...d.keys.toLowerCase(), " "]);
  const off = pure ? d.words.flatMap((e) => e.split(/\s+/)).filter((w) => [...w.toLowerCase()].some((ch) => !keys.has(ch))) : [];
  const rep = d.words.filter((w, i) => d.words.indexOf(w) !== i);
  return { id: `drill:${d.id}`, keys: d.keys, pure, n: d.words.length, off, rep };
});

// Source check: English from Norvig's counts.
if (NORVIG) {
  const BLOCK = new Set(("fuck shit cunt cock dick pussy tits ass asshole bitch bastard damn hell piss crap whore slut retard retarded " +
    "fag faggot nigger nigga kike spic chink gook wetback dyke tranny negro queer homo jap cracker raghead pron porn sex sexy xxx milf " +
    "pussycat boobs boob tit anal oral masturbate masturbation cum semen sperm penis vagina clit clitoris scrotum orgasm orgy sodomy " +
    "rape rapist molest molester pedo pedophile").split(" ")); // as in the old scripts/build-word-lists.mjs
  const out = [], seen = new Set();
  for (const line of readFileSync(NORVIG, "utf8").split("\n")) {
    const w = line.split("\t")[0].trim().toLowerCase();
    if (!w || w.length < 2 || !/^[a-z]+$/.test(w) || BLOCK.has(w) || isBlocked(w) || seen.has(w)) continue;
    seen.add(w); out.push(w);
    if (out.length >= 60000) break;
  }
  for (const id of ["en-5k", "en-10k", "en-20k", "en-50k"]) {
    const ship = read(id), n = Number(/-(\d+)k$/.exec(id)[1]) * 1000;
    let same = 0; for (let i = 0; i < ship.length; i++) if (ship[i] === out[i]) same++;
    rows.find((x) => x.id === id).notes.push(`Norvig rebuild: ${same} of ${ship.length} words at the same rank${ship.length < n ? `; the rebuild has ${n - ship.length} more at the tail` : ""}`);
  }
  const en1k = read("en-1k"), top = new Set(out.slice(0, 1000));
  rows.find((x) => x.id === "en-1k").notes.push(`Norvig: ${en1k.filter((w) => top.has(w)).length} of ${en1k.length} words in Norvig's top 1,000`);
}

// Source check: languages against a fresh rebuild.
if (REBUILT) {
  for (const r of rows.filter((x) => x.kind === "frequency" && !x.id.startsWith("en-"))) {
    const f = join(REBUILT, `${r.id}.json`);
    if (!existsSync(f)) { r.notes.push("rebuild: no list of that name (the corpus no longer yields it)"); continue; }
    const ship = read(r.id), fresh = JSON.parse(readFileSync(f, "utf8")), fs = new Set(fresh);
    const shared = ship.filter((w) => fs.has(w)).length;
    let top = 0; for (let i = 0; i < 100; i++) if (ship[i] === fresh[i]) top++;
    const set100 = new Set(fresh.slice(0, 100));
    const top100 = ship.slice(0, 100).filter((w) => set100.has(w)).length;
    r.rebuild = { shared, of: ship.length, topSameRank: top, top100Shared: top100 };
    r.notes.push(`rebuild: ${shared} of ${ship.length} words shared; top 100: ${top100} shared, ${top} at the same rank`);
  }
}

// ---------------------------------------------------------------------------
// Report.
// ---------------------------------------------------------------------------
console.log("| list | kind | words | findings |\n|---|---|---|---|");
for (const r of rows) console.log(`| ${r.id}${r.registered ? "" : " (unregistered)"} | ${r.kind} | ${r.n} | ${r.notes.join("; ") || "nothing found"} |`);
console.log("\n| key drill | words | findings |\n|---|---|---|");
for (const d of drillRows) console.log(`| ${d.id} | ${d.n} | ${[!d.pure ? "focus keys only (not checked)" : d.off.length ? `off its keys (${d.keys}): ${few(d.off, 20)}` : "keeps to its keys", d.rep.length ? `repeats: ${few(d.rep)}` : ""].filter(Boolean).join("; ")} |`);
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ rows, drills: drillRows }, null, 1));
