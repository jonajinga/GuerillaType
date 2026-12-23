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
       not a typing one: this project's own code is CC0, and it may only ship
       third-party data under public-domain, CC0, CC-BY or permissive
       terms, each recorded in THIRD-PARTY-NOTICES.md;
     - a list whose id is not in lib/og/labels.js produces share links
       the edge function drops the language from.

   Usage: node scripts/check-word-lists.mjs
          (no browser, no server; reads the repo, not _site) */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);   // src/_data/wordlists.js resolves its paths off cwd

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
const few = (arr, n = 6) => arr.slice(0, n).join(", ") + (arr.length > n ? ` … (+${arr.length - n})` : "");

/* Every list, shown or held back (lib/wordlist-registry.js); the site's
   own data file (src/_data/wordlists.js) holds only the shown ones. */
const REGISTRY = await import("../lib/wordlist-registry.js");
const wordlists = REGISTRY.ALL_LISTS;
const SHOWN = (await import("../src/_data/wordlists.js")).default;
const { isShareAlike } = await import("../lib/word-sources.js");
const LANGUAGES = (await import("../src/_data/languages.js")).default;
const { validate } = await import("../lib/og/validate.js");
const FONTS = await import("../src/assets/js/engine/typing-fonts.js");
const NOTICES = readFileSync("THIRD-PARTY-NOTICES.md", "utf8");

const EXPECTED_LANGS = [
  "es", "pt", "fr", "de", "it", "nl", "pl", "sv", "da", "no", "fi", "cs", "hu", "ro", "tr", "id", "tl", "vi", "ru", "uk",
  // 2026-11-01 (plans/options.md, section 3).
  "lt", "lv", "et", "sk", "hr", "ca", "gl", "eu", "oc", "is", "nn", "az", "ms", "sw", "eo", "la", "bg", "sr", "mk", "be", "el",
  // 2026-11-09: three more in Latin script and the first four written right to left.
  "sl", "sq", "bs", "ar", "he", "fa", "ur",
];
const EXPECTED_CODE = ["go", "c", "java", "csharp", "kotlin", "swift", "php", "ruby", "lua", "dart", "yaml", "json",
  // December 23, 2026: the forty of plans/word-lists.md, section 4.
  "haskell", "elixir", "erlang", "scala", "clojure", "commonlisp", "scheme", "ocaml", "fsharp", "nix", "r", "julia", "matlab", "fortran", "cobol", "pascal", "perl", "prolog", "latex", "markdown", "zig", "nim", "crystal", "objectivec", "groovy", "powershell", "visualbasic", "asm", "armasm", "regex", "verilog", "vhdl", "glsl", "wgsl", "graphql", "terraform", "dockerfile", "vim", "git", "unix"];
/* Licences this project may ship word data under. NonCommercial,
   NoDerivatives and the GPL family (GPL, LGPL, AGPL) are refused by name
   so a careless edit to the language table fails here rather than in a
   lawyer's inbox. ShareAlike (CC BY-SA) is allowed for word data, with
   credit, by the owner's decision of 2026-11-02; it never applies to
   code. A list under CC BY-SA must carry its licence in its own JSON
   file as well (section C3). */
const LICENCE_OK = /^(CC BY(-SA)? \d\.\d|CC0( \d\.\d)?|Public domain|MIT|BSD|Apache-2\.0)/i;
const LICENCE_BAD = /\b(NC|ND|GPL|LGPL|AGPL)\b/;

const { isBlocked } = await import("../src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await import("../src/assets/js/engine/wordfilter-langs.js");

console.log("## A. The registry and the files agree");
const byId = new Map(wordlists.map((l) => [l.id, l]));
/* A list whose name states a size holds that many words (owner, December
   22, 2026: "make sure the 20k, 50k, etc lists actually have that many
   words in them"): different words, counted after the word filter, so a
   word added to the filter cannot quietly shorten a list. Until then a
   list the filter had cut was allowed to be short. The size is read from
   the id and from the name, held-back lists included. */
{
  const short = [], seen = [];
  for (const l of wordlists) {
    const m = /(?:^|[ -])(\d+)k$/i.exec(l.id) || /(?:^|\s)(\d+)k$/i.exec(l.name || "");
    if (!m) continue;
    const other = BLOCKED_BY_LANG[(/^([a-z]{2})-/.exec(l.id) || [])[1]];
    const good = new Set(l.words.map((w) => w.normalize("NFC")).filter((w) => !isBlocked(w, other || undefined)));
    seen.push(l.id);
    if (good.size !== Number(m[1]) * 1000 || l.words.length !== good.size) short.push(`${l.id}: ${good.size} different words of ${l.words.length}, not ${Number(m[1]) * 1000}`);
  }
  chk(seen.length > 60 && short.length === 0, `every list whose name states a size holds exactly that many different words after the filter (${seen.length} lists)`, few(short));
  const w20 = byId.get("en-20k").words, w50 = byId.get("en-50k").words;
  chk(w20.every((w, i) => w50[i] === w), "English 20k is the first 20,000 words of English 50k");
}
chk(byId.size === wordlists.length, "no list id is registered twice", `${wordlists.length} lists`);
const missing = wordlists.filter((l) => !existsSync(join("src/data/words", l.id + ".json"))).map((l) => l.id);
chk(missing.length === 0, "every registered list has its JSON file", few(missing));
const empty = wordlists.filter((l) => !l.runtime && l.count < 10).map((l) => l.id);
chk(empty.length === 0, "no registered list is empty", few(empty));
const shape = wordlists.filter((l) => !Array.isArray(l.words) || l.words.some((w) => typeof w !== "string" || !w.length)).map((l) => l.id);
chk(shape.length === 0, "every list is a flat array of non-empty strings", few(shape));
const nfc = wordlists.filter((l) => l.words.some((w) => w !== w.normalize("NFC"))).map((l) => l.id);
chk(nfc.length === 0, "every word in every list is NFC-normalised", few(nfc));
/* Four lists that predate this gate repeat entries (a token listed
   twice in a hand-written code list, a digit group in the numbers
   drill). Whether a repeat there is a slip or deliberate weighting is
   an editorial question, so they are pinned rather than rewritten:
   any OTHER list with a repeat fails, and so does a pin that has gone
   stale. */
const KNOWN_REPEATS = new Set(["code-py", "code-html", "code-ts", "numbers"]);
const dupes = wordlists.filter((l) => new Set(l.words).size !== l.words.length).map((l) => l.id);
const newDupes = dupes.filter((id) => !KNOWN_REPEATS.has(id));
chk(newDupes.length === 0, "no list repeats a word (four older lists are pinned)", few(newDupes));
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
  if (!["Latn", "Cyrl", "Grek", "Arab", "Hebr"].includes(l.script)) problems.push(`script ${l.script}`);
  if (l.letters !== l.letters.normalize("NFC")) problems.push("alphabet not NFC");
  if (new Set(Array.from(l.letters)).size !== Array.from(l.letters).length) problems.push("alphabet repeats a letter");
  if (!/^['-]*$/.test(l.marks || "")) problems.push("marks beyond apostrophe and hyphen");
  if (!(l.lists || []).includes(`${l.code}-1k`)) problems.push("no 1k list");
  for (const id of l.lists || []) {
    const reg = byId.get(id);
    if (!reg) { problems.push(`${id} not registered`); continue; }
    const want = id.endsWith("-1k") ? 1000 : id.endsWith("-5k") ? 5000 : null;
    if (want && reg.count !== want) problems.push(`${id} has ${reg.count} words, expected ${want}`);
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
  // The 1k is the head of the 5k when both come from one source, so the
  // two never disagree on rank. Since 2026-11-02 a 5k may come from
  // another source than its 1k (sources in languages.js).
  const k1 = byId.get(`${l.code}-1k`), k5 = byId.get(`${l.code}-5k`);
  if (k1 && k5 && k1.source === k5.source && k1.words.some((w, i) => k5.words[i] !== w)) problems.push("1k is not the first 1,000 of the 5k");
  chk(problems.length === 0, `${l.name} (${l.code}): ${(l.lists || []).join(", ")}`, problems.join("; "));
}

/* A list in a script the chosen typing font cannot draw is shown in a
   stand-in family (look.js, reconcileFontForWordlist). That only works
   if the browser side knows each language's script, and if the
   stand-in draws everything. typing-fonts.js is a browser module and
   cannot import this table, so the two are held together here. */
console.log("\n## B2. Typing fonts know every language's script");
{
  const want = (l) => (l.script === "Cyrl" ? "cyrillic" : l.script === "Grek" ? "greek" : l.script === "Arab" ? "arabic" : l.script === "Hebr" ? "hebrew" : l.code === "vi" ? "vietnamese" : null);
  const wrong = LANGUAGES.filter((l) => FONTS.scriptForWordlist(`${l.code}-1k`) !== want(l)).map((l) => `${l.code}: ${FONTS.scriptForWordlist(`${l.code}-1k`)}`);
  chk(wrong.length === 0, "scriptForWordlist names the script of every language list", few(wrong));
  const stray = Object.keys(FONTS.SCRIPT_BY_LANG).filter((c) => !codes.includes(c));
  chk(stray.length === 0, "and names no language the table lacks", few(stray));
  const scripts = new Set(LANGUAGES.map(want).filter(Boolean));
  /* Arabic and Hebrew script have no monospaced family: their own face
     (SCRIPT_FONTS) goes first in the stack instead of a stand-in. */
  const noName = [...scripts].filter((sc) => !FONTS.SCRIPT_NAMES[sc] || !(FONTS.FALLBACK_FOR[sc] || FONTS.SCRIPT_FONTS[sc]));
  chk(noName.length === 0, "every script has a name for the notice and a stand-in family or a face of its own", few(noName));
  const sfBad = Object.entries(FONTS.SCRIPT_FONTS).filter(([sc, f]) => !scripts.has(sc) || !f.family || !/^[a-z-]+$/.test(f.slug || "") || f.licence !== "OFL-1.1").map(([sc]) => sc);
  chk(sfBad.length === 0, "each script face serves a script in the table, by a Bunny slug, under the OFL", few(sfBad));
  const { dirForList, RTL_LANGS } = await import("../src/assets/js/engine/text-direction.js");
  const dirWrong = LANGUAGES.filter((l) => (dirForList(`${l.code}-1k`) === "rtl") !== (l.script === "Arab" || l.script === "Hebr")).map((l) => l.code);
  const dirStray = [...RTL_LANGS].filter((c) => !codes.includes(c));
  chk(dirWrong.length === 0 && dirStray.length === 0, "the typing surface runs right to left for exactly the Arabic- and Hebrew-script lists", few(dirWrong.concat(dirStray)));
  const lacked = [...new Set(FONTS.TYPING_FONTS.flatMap((f) => f.lacks || []))];
  const badLack = lacked.filter((c) => { const l = LANGUAGES.find((x) => x.code === c); return !l || FONTS.LANG_NAMES[c] !== l.name; });
  chk(lacked.length > 0 && badLack.length === 0, "every language a family lacks is in the table, named as the table names it", few(badLack));
  const standIns = [...new Set(Object.values(FONTS.FALLBACK_FOR))].map((id) => FONTS.fontById(id));
  const weak = standIns.filter((f) => !f || (f.lacks || []).length || [...scripts].some((sc) => !FONTS.SCRIPT_FONTS[sc] && !f.scripts.includes(sc))).map((f) => (f ? f.id : "missing"));
  chk(standIns.length > 0 && weak.length === 0, "the stand-in family draws every script and every language", few(weak));
  const pt = FONTS.fontById("pt-mono"), noto = FONTS.fontById("noto-sans-mono");
  chk(!FONTS.fontCovers(pt, null, "az") && FONTS.fontCovers(noto, null, "az") && !FONTS.fontCovers(pt, "greek", "el") && FONTS.fontCovers(pt, "cyrillic", "ru"),
    "fontCovers can refuse a family for a script or for one language's letters (PT Mono: Greek and Azerbaijani)");
}

console.log("\n## C. Provenance: a source and an allowed licence, recorded");
chk(/^## Word lists/m.test(NOTICES), "THIRD-PARTY-NOTICES.md has a Word lists section");
/* Each list's own source: a language's Tatoeba export, or the published
   list named for that id in `sources` (wordfreq, FrequencyWords, CC BY-SA
   4.0, allowed since 2026-11-02), and the English lists and the
   misspellings, which carry theirs in the registry. */
/* Webster's dictionary of 1913 (release 90) is in the public domain: its
   "deed" is the Public Domain Mark, and its home the Gutenberg ebook. */
/* Wikidata (the themed lists, plans/word-lists.md phase 1) is CC0 1.0. */
const DEEDS = { "CC BY 2.0 FR": "https://creativecommons.org/licenses/by/2.0/fr/", "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/", "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/", "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/" };
const HOMES = { tatoeba: "https://tatoeba.org", wordfreq: "https://github.com/rspeer/wordfreq", frequencywords: "https://github.com/hermitdave/FrequencyWords", wikipedia: "https://en.wikipedia.org/wiki/Commonly_misspelled_English_words", webster: "https://www.gutenberg.org/ebooks/29765", every: "https://www.gutenberg.org/ebooks/29765", wikidata: "https://www.wikidata.org" };
const sourced = wordlists.filter((w) => w.source);
for (const id of ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "misspellings"]) {
  chk(sourced.some((w) => w.id === id), `${id} names its source`);
}
for (const w of sourced) {
  const s = w.source;
  const problems = [];
  if (!/^https:\/\//.test(s.url || "")) problems.push("no source URL");
  if (!LICENCE_OK.test(s.licence || "") || LICENCE_BAD.test(s.licence || "")) problems.push(`licence "${s.licence}" is not on the allowed list`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.retrieved || "")) problems.push("no retrieval date");
  if (s.url && !NOTICES.includes(s.url)) problems.push("source URL not in THIRD-PARTY-NOTICES.md");
  /* A themed list is named there by its theme, whatever its language. */
  if (!NOTICES.includes(`\`${w.theme || w.id}\``)) problems.push("list id not in THIRD-PARTY-NOTICES.md");
  /* The licence asks for the credit where the work is offered, and the
     repo is private: the list pages print these fields, so they must be
     there (2026-10-06 licence review). */
  if (!DEEDS[s.licence] || s.licenceTextUrl !== DEEDS[s.licence]) problems.push("no link to the licence deed");
  if (!HOMES[s.type] || s.homeUrl !== HOMES[s.type]) problems.push(`no link to the source's home (${s.type})`);
  if (!s.attribution) problems.push("no attribution line");
  chk(problems.length === 0, `${w.id}: ${s.licence || "?"} (${s.type || "?"})`, problems.join("; "));
}

console.log("\n## C3. A ShareAlike list carries its licence in its own file");
{
  const shapes = [];
  for (const w of wordlists) {
    const json = JSON.parse(readFileSync(join("src/data/words", `${w.id}.json`), "utf8"));
    const sa = isShareAlike(w.source);
    if (sa && (Array.isArray(json) || json.licence !== w.source.licence || json.licenceUrl !== w.source.licenceTextUrl || !json.attribution || !Array.isArray(json.words))) shapes.push(`${w.id} lacks its licence`);
    if (!sa && !Array.isArray(json)) shapes.push(`${w.id} is not a plain array`);
  }
  chk(shapes.length === 0, "every CC BY-SA list's JSON names its licence, deed and authors; every other list is a plain array", few(shapes));
  const saIds = wordlists.filter((w) => isShareAlike(w.source)).map((w) => w.id);
  chk(saIds.length > 0 && !saIds.includes("en-1k"), "English 1k, which the first paint and ranked boards draw on, is not under ShareAlike", few(saIds));
}
chk(NOTICES.includes("https://creativecommons.org/licenses/by/2.0/fr/"), "THIRD-PARTY-NOTICES.md links the licence deed");
/* The places a visitor can actually see, since this repository is
   private and the notices file above credits nobody in public
   (layouts review, 2026-10-08). /license/ is where every footer and
   every list page sends people for third-party notices, so it must
   name Tatoeba and link the deed; the practice page is where the lists
   are typed, so its results card must carry the credit (in Details,
   since 2026-11-07: the owner asked for nothing under the text, and the
   licences allow any reasonable place, notes/credit-placement.md); and
   nothing may sit under the typing surface; /humans.txt must not
   call everything public domain. And no deed link may be
   rel="license", which would declare GuerillaType's own page CC BY. */
const src = (p) => readFileSync(join(ROOT, p), "utf8");
const LIC = src("src/license.md");
chk(LIC.includes("https://tatoeba.org") && LIC.includes("https://creativecommons.org/licenses/by/2.0/fr/"), "/license/ credits Tatoeba and links the CC BY 2.0 FR deed");
const SHELL = pageSource("src/_includes/partials/practice/typing-shell.njk");
const creditLine = (SHELL.match(/<template id="tt-list-credits">[\s\S]*?<\/template>/) || [""])[0];
const BOOT = src("src/assets/js/pages/practice-boot.js");
chk(creditLine.includes("https://tatoeba.org") && creditLine.includes("https://creativecommons.org/licenses/by/2.0/fr/") && /data-credit=/.test(SHELL)
  && /function sourceCreditLines/.test(BOOT) && !/getElementById\("tt-list-credits"\)/.test(BOOT.slice(BOOT.indexOf("function sourceCreditLines"), BOOT.indexOf("function sourceCreditLines") + 1500)),
  "the practice page keeps the credit text for the quiz and marks the lists that need it, and the results card no longer draws it (the list's page and /license/ do)");
chk(!/id="tt-list-credit"|syncListCredit|\.tt-list-credit/.test(SHELL + BOOT + src("src/assets/css/partials/components/test-bar.css")),
  "and no credit line is drawn under the typing surface");
chk(["wordfreq", "frequencywords", "wikipedia"].every((k) => creditLine.includes(`data-credit-kind="${k}"`)) && creditLine.includes("https://creativecommons.org/licenses/by-sa/4.0/")
  && /data-credit-kind=/.test(SHELL.replace(creditLine, "")),
  "and it has a CC BY-SA line for each ShareAlike source, chosen by the option's data-credit-kind");
chk(["https://github.com/rspeer/wordfreq", "https://github.com/hermitdave/FrequencyWords", "https://en.wikipedia.org/wiki/Commonly_misspelled_English_words", "https://creativecommons.org/licenses/by-sa/4.0/", "SUBTLEX"].every((u) => LIC.includes(u)),
  "/license/ credits wordfreq (with SUBTLEX), FrequencyWords and Wikipedia under CC BY-SA 4.0");
chk(/tatoeba/i.test(src("src/humans.txt")) && !/Content is public domain\./.test(src("src/humans.txt")), "/humans.txt credits Tatoeba and no longer calls all content public domain");
const relLicence = ["src/wordlists.njk", "src/wordlist-detail.njk", "src/_includes/partials/practice/typing-shell.njk"].filter((p) => /rel="[^"]*license/.test(pageSource(p)));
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
chk(codeMissing.length === 0, `the ${EXPECTED_CODE.length} newer code lists are registered`, few(codeMissing));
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

console.log("\n## H. Lists held back stay off the site, and the people who used them are told");
{
  /* A list with no source that passes the bar (notes/wordlist-sources.md)
     is `hidden` in languages.js or the registry: its file is kept, but no
     picker, page, search, sitemap, count or data export shows it, and a
     saved setting that names it falls back to English 1k with a note. */
  const hidden = wordlists.filter((w) => w.hidden).map((w) => w.id);
  const fromTable = LANGUAGES.flatMap((l) => l.hidden || []);
  chk(hidden.length > 0 && fromTable.every((id) => hidden.includes(id)), "every list languages.js holds back is hidden in the registry", few(hidden));
  chk(hidden.every((id) => existsSync(join("src/data/words", `${id}.json`))), "and its file is kept in src/data/words/");
  chk(hidden.every((id) => !SHOWN.some((w) => w.id === id)), "and it is not among the lists the site offers (src/_data/wordlists.js)");
  const cfg = src("eleventy.config.js");
  chk(/HIDDEN_LISTS/.test(cfg) && /rmSync\(path\.join\(dest, "words"/.test(cfg), "the build does not publish a hidden list's file");
  const boot = src("src/assets/js/pages/practice-boot.js");
  chk(/tt-held-back-lists/.test(SHELL) && /wordlistsHidden/.test(SHELL) && /HELD_BACK/.test(boot) && /state\.language = "en-1k"/.test(boot) && /tt:held-back-noted/.test(boot)
    && /Your history and personal bests are kept/.test(boot),
    "a saved setting or address naming one gets English 1k and a one-time note that history and bests are kept");
  chk(/wordlistsHidden/.test(src("src/stats.njk")), "the stats page can still name a best set on one");
  chk(/setLang\.value = "en-1k"/.test(src("src/assets/js/pages/settings-boot.js")), "Settings shows English 1k for a profile that still names one");
  const counts = ["src/guide.md", "src/license.md"].filter((p) => /\blanguages\.length|in languages %/.test(pageSource(p)));
  chk(counts.length === 0, "no page counts or lists the languages from languages.js, which includes held-back lists", few(counts));
  /* The built site, when there is one (npm run build): nothing of a
     hidden list is published. */
  if (existsSync("_site/wordlists/index.html")) {
    const site = (p) => (existsSync(join("_site", p)) ? readFileSync(join("_site", p), "utf8") : "");
    const leaks = [];
    for (const id of hidden) {
      if (existsSync(join("_site/data/words", `${id}.json`))) leaks.push(`${id}: data file`);
      if (existsSync(join("_site/wordlists", id))) leaks.push(`${id}: page`);
      if (site("wordlists/index.html").includes(`/wordlists/${id}/`)) leaks.push(`${id}: /wordlists/`);
      if (site("sitemap.xml").includes(`/wordlists/${id}/`)) leaks.push(`${id}: sitemap.xml`);
      if (site("sitemap/index.html").includes(`/wordlists/${id}/`)) leaks.push(`${id}: /sitemap/`);
      if (site("practice/index.html").includes(`<option value="${id}"`)) leaks.push(`${id}: practice picker`);
      if (settingsPagesHtml().includes(`<option value="${id}"`)) leaks.push(`${id}: settings picker`);
    }
    for (const f of ["search-pages.json", "search-index.json"]) if (hidden.some((id) => site(f).includes(`/wordlists/${id}/`))) leaks.push(f);
    chk(leaks.length === 0, "the built site publishes no page, file, picker entry, sitemap or search entry for a hidden list", few(leaks));
  } else {
    console.log("  SKIP  the built-site checks (no _site; run npm run build first)");
  }
}

/* Release 225 (plans/quiet.md, "The quiet pass", item 4): /wordlists/
   folds each group, as the lessons' stages are folded (release 224): a
   <details> whose row shows the group's name and its count of lists,
   every group closed as built (the planner, November 30, 2026: a new
   visitor sees the four groups on one screen), and the group of the
   profile's own list open when that list is not a new profile's. A row
   holds the list's name, size and Practice, with no line under it; what
   each list is sits in that list's own i box (release 571), and the
   search still finds a list by those words (data-more). With a
   served build (BASE_URL), the browser half: the default list opens
   nothing, the group of another list opens, Tab and Enter open a group, and a search
   opens every group it finds and clearing it puts them back. */
console.log("\nI. A list in another script says which keyboard it needs");
{
  const { ALL_LISTS } = await import("../lib/wordlist-registry.js");
  const other = ALL_LISTS.filter((l) => !l.hidden && l.script && l.script !== "Latn");
  const wrong = ALL_LISTS.filter((l) => !!l.keyboard !== !!(l.script && l.script !== "Latn"));
  chk(other.length > 0 && wrong.length === 0, `each of the ${other.length} lists in another script names a keyboard, and no list in the Latin script does`, wrong.slice(0, 5).map((l) => l.id).join(", "));
  const page = (l) => { const f = `_site/wordlists/${l.id}/index.html`; return existsSync(f) ? readFileSync(f, "utf8") : ""; };
  const built = ALL_LISTS.filter((l) => !l.hidden && page(l));
  if (built.length) {
    const flat = (h) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    const silent = built.filter((l) => l.keyboard && !flat(page(l)).includes(`You need a keyboard set to ${l.keyboard}, on your device or with Emulate this layout.`));
    chk(silent.length === 0, "and its page says so under its name", silent.slice(0, 5).map((l) => l.id).join(", "));
    const coded = built.filter((l) => /language (?:"|&quot;|“)[a-z]{2,3}(?:"|&quot;|”)/.test(page(l)));
    chk(coded.length === 0, "no list's page gives a language as a code, such as nb", coded.slice(0, 5).map((l) => l.id).join(", "));
  } else console.log("  SKIP  no built list pages");
}

console.log("\nThe page of every list, folded");
{
  const ML = (await import("../src/_data/modeLists.js")).default.wordlists;
  const { DEFAULTS } = await import("../src/assets/js/util/settings-meta.js");
  chk(ML.defaultList === DEFAULTS["set-language"] && ML.rows.some((r) => r.id === ML.defaultList), `the page knows a new profile's list (${DEFAULTS["set-language"]})`, ML.defaultList);
  if (existsSync("_site/wordlists/index.html")) {
    const html = readFileSync("_site/wordlists/index.html", "utf8");
    const folds = [...html.matchAll(/<details\b[^>]*\bdata-group-fold=(?:"|)?(g\d+)[^>]*>([\s\S]*?)<\/details>/g)];
    const want = ML.groups.map((g) => [g.key, g.label, `${g.rows.length} ${g.rows.length === 1 ? "list" : "lists"}`]);
    const got = folds.map((m) => {
      const sum = (m[2].match(/<summary[\s\S]*?<\/summary>/) || [""])[0].replace(/<[^>]+>/g, "|").split("|").map((t) => t.trim()).filter(Boolean);
      return [m[1], sum[0], sum[1]];
    });
    chk(JSON.stringify(got) === JSON.stringify(want), `each of the ${want.length} groups is a fold, its name and its count of lists on its row`, JSON.stringify(got));
    const open = folds.filter((m) => /^<details\b[^>]*\sopen\b/.test(m[0])).map((m) => m[1]);
    chk(open.length === 0, "as built, every group is closed", open.join());
    chk(!/wordlist-row__summary/.test(html) && (html.match(/\sdata-more=/g) || []).length >= ML.rows.filter((r) => r.line).length,
      "no row has a line under its name; the search still reads each summary");
    /* Release 571 (the owner, December 19, 2026: "do what is best"):
       each list's line moved to that list's own i box, and this one is a
       few plain sentences that point there. */
    const sheet = (html.match(/<dialog\b[^>]*\bid=(?:"|)?wordlists-about[\s\S]*?<\/dialog>/) || [""])[0];
    const sheetText = sheet.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    chk(!!sheet && !/<dt>/.test(sheet) && /its own i says what it holds/.test(sheetText) && sheetText.split(" ").length < 120, "the i box is a few plain sentences, with no line for each list, and says each list's own i says what it holds", `${sheetText.split(" ").length} words`);
    const withLine = ML.groups.flatMap((g) => g.rows.filter((r) => r.line && r.href));
    const missing = withLine.filter((r) => {
      const file = "_site" + r.href + (r.href.endsWith("/") ? "" : "/") + "index.html";
      if (!existsSync(file)) return false;
      const own = readFileSync(file, "utf8");
      const box = (own.match(/<dialog\b[^>]*\bid=(?:"|)?wordlist-about[\s\S]*?<\/dialog>/) || [""])[0];
      /* Letters and digits only: the build curls quotes and escapes marks. */
      const letters = (t) => t.replace(/[^\p{L}\p{N}]+/gu, "");
      const shown = letters(box.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, ""));
      return !shown.includes(letters(r.line).slice(0, 30));
    }).map((r) => r.name);
    chk(withLine.length > 0 && missing.length === 0, `each of the ${withLine.length} lists' own i box opens with its line`, missing.slice(0, 5).join(" | "));
    /* The owner, November 30, 2026: the credits fold under one row,
       "Sources and credits", in the groups' pattern, whole, the
       Tatoeba CC BY credit with its deed among them. */
    const src = (html.match(/<details\b[^>]*\bid=(?:"|)?wordlist-sources[\s\S]*?<\/details>/) || [""])[0];
    const srcText = src.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    chk(!!src && !/^<details\b[^>]*\sopen\b/.test(src) && /<summary[\s\S]*Sources and credits[\s\S]*<\/summary>/.test(src)
      && /Tatoeba/.test(srcText) && /CC BY 2\.0 FR/.test(srcText) && src.includes("creativecommons.org/licenses/by/2.0/fr/") && /wordfreq/.test(srcText) && /Webster/.test(srcText),
      "the credits are folded, whole, under Sources and credits, the Tatoeba CC BY credit and its deed among them", srcText.slice(0, 80));
    /* Release 294 (the owner, December 5, 2026): the credits are a small
       table of list, source and license, not three paragraphs. */
    /* The built page is minified (closing tags left out), so rows are cut at each <tr>. */
    const trows = src.split(/<tr\b[^>]*>/).slice(2);
    chk(/<table\b[^>]*fact-table/.test(src) && /<caption\b/.test(src)
      && /<th scope=(?:"|)col(?:"|)>List(?=<)[\s\S]*?<th scope=(?:"|)col(?:"|)>Source(?=<)[\s\S]*?<th scope=(?:"|)col(?:"|)>License(?=<)/.test(src)
      && trows.length >= 6 && trows.every((r) => /^<th scope=(?:"|)row(?:"|)>/.test(r) && (r.match(/<td\b/g) || []).length === 2),
      "the credits are a table with a caption and the columns List, Source and License, a row header in each of its rows", `${trows.length} rows`);
    chk(!/wordlist-group__note/.test(src.replace(/<p class="fact-table-note">/g, "")) && (src.match(/<p\b/g) || []).length === 1,
      "the credits hold one short note under the table and no paragraphs of source");
    chk(/class=(?:"|)?lc-results lc-results--folds\b/.test(html), "the list of folds is marked to drop the screen-high minimum, so no screen of white follows the closed groups");
    chk(/class=(?:"|)?info-btn[^>]*data-opens=(?:"|)?wordlists-about/.test(html) || /data-opens=(?:"|)?wordlists-about[^>]*class=(?:"|)?info-btn/.test(html), "the title's i button opens it");
  } else {
    console.log("  SKIP  the built page (no _site)");
  }
  const B = process.env.BASE_URL;
  if (B) {
    const { chromium } = await import("./lib/gate-browser.mjs");
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const folds = () => page.evaluate(() => [...document.querySelectorAll("[data-lc-groups] > details[data-group-fold]")].map((d) => ({ key: d.dataset.groupFold, open: d.open, hidden: d.hidden })));
    await page.goto(B + "/wordlists/", { waitUntil: "load" });
    let f = await folds();
    chk(f.every((x) => !x.open), "a new visitor sees every group closed", JSON.stringify(f));
    /* The owner, November 30, 2026: no screen of white between the
       last closed group and the Sources row (the list of folds drops
       the flat lists' screen-high minimum). */
    const gap = await page.evaluate(() => {
      const g = [...document.querySelectorAll("[data-lc-groups] > details[data-group-fold]")].filter((d) => !d.hidden).pop();
      const s = document.getElementById("wordlist-sources");
      return g && s ? Math.round(s.getBoundingClientRect().top - g.getBoundingClientRect().bottom) : null;
    });
    chk(gap !== null && gap >= 0 && gap <= 120, "the Sources row follows the last closed group within a small gap, no screen of white between", `gap ${gap}px`);
    await page.evaluate(async (id) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((p) => { p.settings = { ...(p.settings || {}), language: id }; return p; });
    }, ML.defaultList);
    await page.goto(B + "/wordlists/", { waitUntil: "load" });
    f = await folds();
    chk(f.every((x) => !x.open), `a profile on the default list (${ML.defaultList}) sees every group closed too`, JSON.stringify(f));
    const code = ML.groups.find((g) => g.label === "Code and drills");
    await page.evaluate(async (id) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((p) => { p.settings = { ...(p.settings || {}), language: id }; return p; });
    }, code.rows[0].id);
    await page.goto(B + "/wordlists/", { waitUntil: "load" });
    f = await folds();
    chk(f.filter((x) => x.open).map((x) => x.key).join() === code.key, `with ${code.rows[0].name} as the profile's list, Code alone is open`, JSON.stringify(f));
    const other = f.find((x) => !x.open).key;
    await page.focus(`[data-group-fold="${other}"] > summary`);
    await page.keyboard.press("Enter");
    f = await folds();
    chk(f.find((x) => x.key === other).open, "a group's row is reached by focus and opened with Enter");
    await page.waitForFunction(() => document.querySelector("[data-lc][data-lc-ready]"), null, { timeout: 15000 }).catch(() => {});
    await page.fill("[data-lc-q]", "words");
    await page.waitForTimeout(400);
    f = await folds();
    chk(f.every((x) => x.hidden || x.open), "while a search is on, every group that holds a match is open", JSON.stringify(f));
    await page.fill("[data-lc-q]", "");
    await page.waitForTimeout(400);
    f = await folds();
    chk(f.filter((x) => x.open).map((x) => x.key).sort().join() === [code.key, other].sort().join(), "clearing it leaves open only the groups that were open before", JSON.stringify(f));
    chk(errors.length === 0, "no page errors", errors.join(" | "));
    await browser.close();
  } else {
    console.log("  SKIP  the browser half (no BASE_URL)");
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
