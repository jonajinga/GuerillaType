#!/usr/bin/env node
/* Every registered word list is what the registry says it is.

   Written with the twenty non-English languages (M7b). Until then the
   lists were English and hand-curated, and nothing checked them. Forty
   generated lists in alphabets nobody on the project reads fluently
   need a machine to hold the line, and the failures worth catching are
   quiet ones:

     - a list registered in src/_data/wordlists.js whose JSON file is
       missing or empty renders a card with "0 words" and a practice
       link that types nothing;
     - a word in NFD looks identical on screen and can never be typed
       correctly, because the keyboard sends NFC;
     - one Cyrillic or Greek look-alike inside a Latin list is
       untypeable on that language's keyboard;
     - a list without a recorded source and licence is a legal problem,
       not a typing one: this project is proprietary and may only ship
       third-party data under public-domain, CC0, CC-BY or permissive
       terms, each recorded in THIRD-PARTY-NOTICES.md;
     - a list whose id is not in lib/og/labels.js produces share links
       the edge function drops the language from.

   Usage: node scripts/check-word-lists.mjs
          (no browser, no server; reads the repo, not _site) */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);   // src/_data/wordlists.js resolves its paths off cwd

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
const few = (arr, n = 6) => arr.slice(0, n).join(", ") + (arr.length > n ? ` … (+${arr.length - n})` : "");

const wordlists = (await import("../src/_data/wordlists.js")).default;
const LANGUAGES = (await import("../src/_data/languages.js")).default;
const { validate } = await import("../lib/og/validate.js");
const FONTS = await import("../src/assets/js/engine/typing-fonts.js");
const NOTICES = readFileSync("THIRD-PARTY-NOTICES.md", "utf8");

const EXPECTED_LANGS = [
  "es", "pt", "fr", "de", "it", "nl", "pl", "sv", "da", "no", "fi", "cs", "hu", "ro", "tr", "id", "tl", "vi", "ru", "uk",
  // 2026-11-01 (plans/parity.md, section 3).
  "lt", "lv", "et", "sk", "hr", "ca", "gl", "eu", "oc", "is", "nn", "az", "ms", "sw", "eo", "la", "bg", "sr", "mk", "be", "el",
];
const EXPECTED_CODE = ["go", "c", "java", "csharp", "kotlin", "swift", "php", "ruby", "lua", "dart", "yaml", "json"];
/* Licences this project may ship word data under. NonCommercial,
   NoDerivatives and the GPL family (GPL, LGPL, AGPL) are refused by name
   so a careless edit to the language table fails here rather than in a
   lawyer's inbox. ShareAlike (CC BY-SA) is allowed for word data, with
   credit, by the owner's decision of 2026-11-02; it never applies to
   code. A list under CC BY-SA must carry its licence in its own JSON
   file as well (section C3). */
const LICENCE_OK = /^(CC BY(-SA)? \d\.\d|CC0( \d\.\d)?|Public domain|MIT|BSD|Apache-2\.0)/i;
const LICENCE_BAD = /\b(NC|ND|GPL|LGPL|AGPL)\b/;

console.log("## A. The registry and the files agree");
const byId = new Map(wordlists.map((l) => [l.id, l]));
/* Words the site-wide word filter took out of a list after it was built
   (scripts/filter-words.mjs). A 5k list that lost six is 4,994 long until
   it is next rebuilt from its corpus, when the builder filters as it ranks
   and the list is full length again. */
const REMOVED = existsSync(join(ROOT, "src/_data/wordFilterRemoved.json"))
  ? JSON.parse(readFileSync(join(ROOT, "src/_data/wordFilterRemoved.json"), "utf8")) : {};
chk(byId.size === wordlists.length, "no list id is registered twice", `${wordlists.length} lists`);
const missing = wordlists.filter((l) => !existsSync(join("src/data/words", l.id + ".json"))).map((l) => l.id);
chk(missing.length === 0, "every registered list has its JSON file", few(missing));
const empty = wordlists.filter((l) => !l.runtime && l.count < 10).map((l) => l.id);
chk(empty.length === 0, "no registered list is empty", few(empty));
const shape = wordlists.filter((l) => !Array.isArray(l.words) || l.words.some((w) => typeof w !== "string" || !w.length)).map((l) => l.id);
chk(shape.length === 0, "every list is a flat array of non-empty strings", few(shape));
const nfc = wordlists.filter((l) => l.words.some((w) => w !== w.normalize("NFC"))).map((l) => l.id);
chk(nfc.length === 0, "every word in every list is NFC-normalised", few(nfc));
/* Five lists that predate this gate repeat entries (a token listed
   twice in a hand-written code list, a digit group in the numbers
   drill). Whether a repeat there is a slip or deliberate weighting is
   an editorial question, so they are pinned rather than rewritten:
   any OTHER list with a repeat fails, and so does a pin that has gone
   stale. */
const KNOWN_REPEATS = new Set(["code-py", "code-html", "code-ts", "numbers", "scrabble"]);
const dupes = wordlists.filter((l) => new Set(l.words).size !== l.words.length).map((l) => l.id);
const newDupes = dupes.filter((id) => !KNOWN_REPEATS.has(id));
chk(newDupes.length === 0, "no list repeats a word (five older lists are pinned)", few(newDupes));
const stale = [...KNOWN_REPEATS].filter((id) => !dupes.includes(id));
chk(stale.length === 0, "and every pinned list still needs its pin", few(stale));
const ungrouped = wordlists.filter((l) => !l.group).map((l) => l.id);
chk(ungrouped.length === 0, "every list has a group for /wordlists/ and the pickers", few(ungrouped));

console.log("\n## B. The languages");
const codes = LANGUAGES.map((l) => l.code);
const absent = EXPECTED_LANGS.filter((c) => !codes.includes(c));
chk(absent.length === 0, `all ${EXPECTED_LANGS.length} expected languages are in src/_data/languages.js`, few(absent));
chk(new Set(codes).size === codes.length, "no language code is in the table twice");
for (const l of LANGUAGES) {
  const allowed = new Set(Array.from(l.letters + (l.marks || "")));
  const problems = [];
  if (!["Latn", "Cyrl", "Grek"].includes(l.script)) problems.push(`script ${l.script}`);
  if (l.letters !== l.letters.normalize("NFC")) problems.push("alphabet not NFC");
  if (new Set(Array.from(l.letters)).size !== Array.from(l.letters).length) problems.push("alphabet repeats a letter");
  if (!/^['-]*$/.test(l.marks || "")) problems.push("marks beyond apostrophe and hyphen");
  if (!(l.lists || []).includes(`${l.code}-1k`)) problems.push("no 1k list");
  for (const id of l.lists || []) {
    const reg = byId.get(id);
    if (!reg) { problems.push(`${id} not registered`); continue; }
    const want = id.endsWith("-1k") ? 1000 : id.endsWith("-5k") ? 5000 : null;
    const removed = REMOVED[id] || 0;
    if (want && reg.count + removed !== want) problems.push(`${id} has ${reg.count} words${removed ? ` and ${removed} filtered out` : ""}, expected ${want}`);
    if (!reg.lang || reg.script !== l.script) problems.push(`${id} lacks lang/script`);
    const lower = (w) => (["tr", "az"].includes(l.code) ? w.toLocaleLowerCase(l.code) : w.toLowerCase());
    const notLower = reg.words.filter((w) => w !== lower(w));
    if (notLower.length) problems.push(`${id} not lowercase: ${few(notLower, 3)}`);
    const off = reg.words.filter((w) => Array.from(w).some((ch) => !allowed.has(ch)));
    if (off.length) problems.push(`${id} outside the alphabet: ${few(off, 3)}`);
    const short = reg.words.filter((w) => Array.from(w).length === 1 && !(l.oneLetter || []).includes(w));
    if (short.length) problems.push(`${id} stray one-letter tokens: ${few(short, 5)}`);
    const edge = reg.words.filter((w) => /^['-]|['-]$/.test(w));
    if (edge.length) problems.push(`${id} words starting or ending in a mark: ${few(edge, 3)}`);
  }
  // The 1k is the head of the 5k, so the two never disagree on rank.
  const k1 = byId.get(`${l.code}-1k`), k5 = byId.get(`${l.code}-5k`);
  if (k1 && k5 && k1.words.some((w, i) => k5.words[i] !== w)) problems.push("1k is not the first 1,000 of the 5k");
  chk(problems.length === 0, `${l.name} (${l.code}): ${(l.lists || []).join(", ")}`, problems.join("; "));
}

/* A list in a script the chosen typing font cannot draw is shown in a
   stand-in family (look.js, reconcileFontForWordlist). That only works
   if the browser side knows each language's script, and if the
   stand-in draws everything. typing-fonts.js is a browser module and
   cannot import this table, so the two are held together here. */
console.log("\n## B2. Typing fonts know every language's script");
{
  const want = (l) => (l.script === "Cyrl" ? "cyrillic" : l.script === "Grek" ? "greek" : l.code === "vi" ? "vietnamese" : null);
  const wrong = LANGUAGES.filter((l) => FONTS.scriptForWordlist(`${l.code}-1k`) !== want(l)).map((l) => `${l.code}: ${FONTS.scriptForWordlist(`${l.code}-1k`)}`);
  chk(wrong.length === 0, "scriptForWordlist names the script of every language list", few(wrong));
  const stray = Object.keys(FONTS.SCRIPT_BY_LANG).filter((c) => !codes.includes(c));
  chk(stray.length === 0, "and names no language the table lacks", few(stray));
  const scripts = new Set(LANGUAGES.map(want).filter(Boolean));
  const noName = [...scripts].filter((sc) => !FONTS.SCRIPT_NAMES[sc] || !FONTS.FALLBACK_FOR[sc]);
  chk(noName.length === 0, "every script has a name for the notice and a stand-in family", few(noName));
  const lacked = [...new Set(FONTS.TYPING_FONTS.flatMap((f) => f.lacks || []))];
  const badLack = lacked.filter((c) => { const l = LANGUAGES.find((x) => x.code === c); return !l || FONTS.LANG_NAMES[c] !== l.name; });
  chk(lacked.length > 0 && badLack.length === 0, "every language a family lacks is in the table, named as the table names it", few(badLack));
  const standIns = [...new Set(Object.values(FONTS.FALLBACK_FOR))].map((id) => FONTS.fontById(id));
  const weak = standIns.filter((f) => !f || (f.lacks || []).length || [...scripts].some((sc) => !f.scripts.includes(sc))).map((f) => (f ? f.id : "missing"));
  chk(standIns.length > 0 && weak.length === 0, "the stand-in family draws every script and every language", few(weak));
  const pt = FONTS.fontById("pt-mono"), noto = FONTS.fontById("noto-sans-mono");
  chk(!FONTS.fontCovers(pt, null, "az") && FONTS.fontCovers(noto, null, "az") && !FONTS.fontCovers(pt, "greek", "el") && FONTS.fontCovers(pt, "cyrillic", "ru"),
    "fontCovers can refuse a family for a script or for one language's letters (PT Mono: Greek and Azerbaijani)");
}

console.log("\n## C. Provenance: a source and an allowed licence, recorded");
chk(/^## Word lists/m.test(NOTICES), "THIRD-PARTY-NOTICES.md has a Word lists section");
for (const l of LANGUAGES) {
  const s = l.source || {};
  const problems = [];
  if (!/^https:\/\//.test(s.url || "")) problems.push("no source URL");
  if (!LICENCE_OK.test(s.licence || "") || LICENCE_BAD.test(s.licence || "")) problems.push(`licence "${s.licence}" is not on the allowed list`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.retrieved || "")) problems.push("no retrieval date");
  if (s.url && !NOTICES.includes(s.url)) problems.push("source URL not in THIRD-PARTY-NOTICES.md");
  if (!NOTICES.includes(`${l.code}-1k`)) problems.push("list id not in THIRD-PARTY-NOTICES.md");
  /* CC BY wants the credit where the work is offered, and the repo is
     private: the list pages print these three fields (2026-10-06
     licence review), so they must be there. */
  if (!/^https:\/\/creativecommons\.org\/licenses\/by\/2\.0\/fr\/?$/.test(s.licenceTextUrl || "")) problems.push("no link to the CC BY 2.0 FR deed");
  if (s.homeUrl !== "https://tatoeba.org") problems.push("no link to tatoeba.org");
  if (!/contributors of Tatoeba/.test(s.attribution || "")) problems.push("no attribution line");
  chk(problems.length === 0, `${l.name}: ${s.licence || "?"}`, problems.join("; "));
}
chk(NOTICES.includes("https://creativecommons.org/licenses/by/2.0/fr/"), "THIRD-PARTY-NOTICES.md links the licence deed");
/* The places a visitor can actually see, since this repository is
   private and the notices file above credits nobody in public
   (layouts review, 2026-10-08). /license/ is where every footer and
   every list page sends people for third-party notices, so it must
   name Tatoeba and link the deed; the practice page is where the lists
   are typed, so it must carry the credit line; /humans.txt must not
   call everything public domain. And no deed link may be
   rel="license", which would declare GuerillaType's own page CC BY. */
const src = (p) => readFileSync(join(ROOT, p), "utf8");
const LIC = src("src/license.md");
chk(LIC.includes("https://tatoeba.org") && LIC.includes("https://creativecommons.org/licenses/by/2.0/fr/"), "/license/ credits Tatoeba and links the CC BY 2.0 FR deed");
const SHELL = src("src/_includes/partials/practice/typing-shell.njk");
const creditLine = (SHELL.match(/<p id="tt-list-credit"[\s\S]*?<\/p>/) || [""])[0];
chk(creditLine.includes("https://tatoeba.org") && creditLine.includes("https://creativecommons.org/licenses/by/2.0/fr/") && /data-credit=/.test(SHELL)
  && /function syncListCredit/.test(src("src/assets/js/pages/practice-boot.js")),
  "the practice page carries the credit line, and the picker marks the lists that need it");
chk(/tatoeba/i.test(src("src/humans.txt")) && !/Content is public domain\./.test(src("src/humans.txt")), "/humans.txt credits Tatoeba and no longer calls all content public domain");
const relLicence = ["src/wordlists.njk", "src/wordlist-detail.njk", "src/_includes/partials/practice/typing-shell.njk"].filter((p) => /rel="[^"]*license/.test(src(p)));
chk(relLicence.length === 0, "no deed link is rel=license (the licence covers Tatoeba's sentences, not our pages)", few(relLicence));

/* Tatoeba's regulars (Tom, Mary and friends) star in a large share of its
   sentences. The build drops names by a capitalisation vote; this pins
   that none of them ranks in any list's first hundred. Czech "tom" is the
   locative of "ten" and Russian/Ukrainian "тому" is a pronoun form, both
   documented in build-lang-lists.mjs, so they are allowed through. */
console.log("\n## C2. Tatoeba regulars stay out of the head of every list");
const REGULARS = new Set(["mary", "marie", "maria", "john", "ken", "mike", "jack", "boston", "том", "мэри", "мері", "мэры", "мери", "tomas", "tomás", "tomek", "toms", "tomo", "manjo", "τομ", "μαίρη"]);
const HOMOGRAPHS = new Set(["cs:tom", "ru:тому", "uk:тому"]);
for (const l of LANGUAGES) {
  const hits = [];
  for (const id of l.lists || []) {
    const reg = byId.get(id);
    if (!reg) continue;
    reg.words.slice(0, 100).forEach((w, i) => {
      if ((REGULARS.has(w) || w === "tom") && !HOMOGRAPHS.has(`${l.code}:${w}`)) hits.push(`${id}: ${w}@${i}`);
    });
  }
  chk(hits.length === 0, `${l.name}: no Tatoeba regular in the first 100`, few(hits));
}

console.log("\n## D. Code lists");
const codeMissing = EXPECTED_CODE.filter((c) => !byId.has(`code-${c}`));
chk(codeMissing.length === 0, "the twelve new code lists are registered", few(codeMissing));
const nonAscii = wordlists.filter((l) => l.id.startsWith("code-") && l.words.some((w) => /[^\x20-\x7E]/.test(w))).map((l) => l.id);
chk(nonAscii.length === 0, "code lists are printable ASCII", few(nonAscii));

console.log("\n## E. Share links accept every list id");
const rejected = wordlists.filter((l) => {
  const v = validate(new URLSearchParams({ v: "1", mode: "time", lang: l.id, wpm: "60", acc: "97" }));
  return !v || v.lang !== l.id || !v.langLabel;
}).map((l) => l.id);
chk(rejected.length === 0, "lib/og/validate.js keeps the lang of every registered list", few(rejected));
const bogus = validate(new URLSearchParams({ v: "1", mode: "time", lang: "xx-1k", wpm: "60", acc: "97" }));
chk(!bogus || !bogus.lang, "and still drops an id that is not registered (the check can fail)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
