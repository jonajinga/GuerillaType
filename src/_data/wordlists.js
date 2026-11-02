/* Word-list metadata. The actual word arrays live as JSON files in
   /src/data/words/ and are fetched by the engine at runtime. This data
   file drives the /wordlists/ index and per-list pages. */

import fs from "node:fs";
import path from "node:path";
import LANGUAGES from "./languages.js";

const WORDS_DIR = path.resolve("src/data/words");

const META = [
  {
    id: "en-1k",
    name: "English 1k",
    summary: "The 1,000 most common English words. The default for time and words modes, and the list for raw speed benchmarks.",
    flavor: "Easy. Conversational.",
    bestFor: "Warm-ups · daily speed runs · benchmarks",
  },
  {
    id: "en-5k",
    name: "English 5k",
    summary: "Top 5,000 English words. Adds words like infrastructure, generally, paragraph for vocabulary breadth.",
    flavor: "Medium. Reading-paper level.",
    bestFor: "Vocabulary · longer runs",
  },
  {
    id: "en-10k",
    name: "English 10k",
    summary: "Top 10,000 English words. Realistic prose distribution, closer to what you'd type in a long document.",
    flavor: "Harder. Newspaper level.",
    bestFor: "Long runs · prose practice",
  },
  {
    id: "en-20k",
    name: "English 20k",
    summary: "Top 20,000 English words. Wide vocabulary, at magazine and journal level. Ranked by how often each word appears in a trillion words of web text.",
    flavor: "Wider. Magazine level.",
    bestFor: "Vocabulary-heavy practice · range",
  },
  {
    id: "en-50k",
    name: "English 50k",
    summary: "Top 50,000 English words. Full-spectrum vocabulary, with regional terms, technical jargon and archaic forms. For long runs.",
    flavor: "Encyclopedic. Wide-ranging.",
    bestFor: "Long runs · breadth",
  },
  /* Hand-picked, in the repository since its first commit (2026-05-09),
     with no record of what it was picked from. The audit of 2026-11-02
     (notes/wordlist-sources.md) found every word in the public-domain
     ENABLE list and all but three ("deflagrate", "perorate",
     "puissant", all real words) in the en_US Hunspell dictionary, and
     the words rare as claimed (median wordfreq Zipf 2.6). */
  {
    id: "en-advanced",
    name: "English advanced vocabulary",
    summary: "Curated SAT/GRE-level vocabulary: abnegation, perspicacious, sycophant, zephyr. Stretches both your typing and your word recall.",
    flavor: "Demanding. Multi-syllable.",
    bestFor: "Advanced typists · vocabulary builders · SAT/GRE prep",
  },
  {
    id: "code-js",
    name: "Code: JavaScript",
    summary: "Real JavaScript tokens: function, const, return, =>, =. Includes braces and operators.",
    flavor: "Symbols-heavy.",
    bestFor: "Developers · symbol drilling",
  },
  {
    id: "code-py",
    name: "Code: Python",
    summary: "Pythonic syntax: def, lambda, import, decorators. Colons, indentation, dunders.",
    flavor: "Indentation-aware.",
    bestFor: "Python developers",
  },
  {
    id: "code-html",
    name: "Code: HTML",
    summary: "Tags and attributes. <div class=\"...\">, <a href=\"...\">, common patterns.",
    flavor: "Brackets and quotes.",
    bestFor: "Front-end · markup",
  },
  {
    id: "punctuation",
    name: "Punctuation drill",
    summary: "Periods, commas, semicolons, colons, question and exclamation marks, quotes, parentheses, brackets, braces and dashes. Use this if your error rate spikes on quotes or parentheses.",
    flavor: "Marks only.",
    bestFor: "Punctuation accuracy",
  },
  {
    id: "numbers",
    name: "Numbers drill",
    summary: "Pure digit-row practice. Phone numbers, mixed integers, decimals, dates.",
    flavor: "Top-row drill.",
    bestFor: "Spreadsheet typing · data entry",
  },
  {
    id: "scrabble",
    name: "Scrabble trainer",
    /* The lengths are read from the list, so the summary cannot drift
       from it again (it once promised 7-letter words and bingos). Every
       word was checked on 2026-11-02 against ENABLE (public domain),
       TWL06 and Collins (SOWPODS); the six that none of them has were
       taken out. */
    summary: (words) => {
      const len = words.map((w) => w.length);
      return `Short words handy in Scrabble, ${Math.min(...len)} to ${Math.max(...len)} letters: the two-letter words, high-value letter combos and Q-without-U words. Train both your typing and your Scrabble vocabulary.`;
    },
    flavor: "Game-strategy vocabulary.",
    bestFor: "Word-game players · vocabulary recall",
    rights: "Every word is in at least one of the standard word-game lists: ENABLE (public domain), TWL06 or Collins. The Scrabble® trademark belongs to Hasbro/Mattel. This list is not affiliated with the official tournament dictionaries (TWL / SOWPODS).",
  },
  {
    id: "code-ts",
    name: "Code: TypeScript",
    summary: "TypeScript-specific syntax: interfaces, generics, utility types, type guards. Pairs well with the JavaScript list.",
    flavor: "Type-heavy.",
    bestFor: "TypeScript developers · generics drilling",
  },
  {
    id: "code-rust",
    name: "Code: Rust",
    summary: "Rust keywords and idioms: fn, mut, impl, trait, Vec<T>, Option, Result, ownership operators.",
    flavor: "Borrow-checker fluent.",
    bestFor: "Rust developers · systems programming",
  },
  {
    id: "code-sql",
    name: "Code: SQL",
    summary: "SQL keywords across SELECT, JOIN, GROUP BY, window functions, DDL, transactions. Mostly uppercase, so it drills the shift key too.",
    flavor: "All-caps SHIFT workout.",
    bestFor: "Database developers · data analysts",
  },
  {
    id: "code-bash",
    name: "Code: Bash",
    summary: "Shell commands, flags, redirects, and parameter expansions. cd, ls, grep, awk, sed, pipes, &&, $(...).",
    flavor: "Symbol-soup.",
    bestFor: "Sysadmins · CLI fluency",
  },
  {
    id: "code-css",
    name: "Code: CSS",
    summary: "CSS properties, values, functions, and selectors. flexbox, grid, custom properties, modern color functions.",
    flavor: "Hyphens and colons.",
    bestFor: "Front-end · stylesheet authors",
  },
  {
    id: "pangrams",
    name: "Pangrams",
    summary: "Sentences that use every letter of the alphabet at least once. Great for full-keyboard practice in short bursts.",
    flavor: "Sentence-length.",
    bestFor: "Alphabet coverage · warm-ups",
  },
  {
    id: "misspellings",
    name: "Commonly misspelled",
    summary: "Words English speakers most often mistype: accommodate, embarrass, occurrence, separate. Slow down and get them right.",
    flavor: "Tricky spellings.",
    bestFor: "Accuracy · spelling memory",
  },
  {
    id: "latin-phrases",
    name: "Latin phrases",
    summary: "Everyday Latin phrases that crop up in English writing: bona fide, ad hoc, ipso facto, quid pro quo.",
    flavor: "Multi-word entries.",
    bestFor: "Academic and legal writing · vocabulary",
  },
  {
    id: "countries",
    name: "Countries of the world",
    // The 193 members of the United Nations and its two observer states.
    summary: (words) => `All ${words.length.toLocaleString("en-US")} members and observer states of the United Nations. Spelling, capitalization, multi-word names like Saint Vincent and the Grenadines.`,
    flavor: "Proper nouns.",
    bestFor: "Geography buffs · capital letters · long words",
  },
  {
    id: "capitals",
    name: "Capitals of the world",
    summary: "Capital cities for every country, from Tokyo to Ouagadougou. Heavy on proper nouns and unfamiliar spellings.",
    flavor: "Proper nouns. Tricky spellings.",
    bestFor: "Geography buffs · uncommon letter combos",
  },
  {
    id: "missed",
    name: "My missed words",
    summary: "The words you've missed most in recent runs, drawn from your error history. The more often you miss a word, the more often it comes up.",
    flavor: "Personal weak spots.",
    bestFor: "Error correction · adaptive practice",
    runtime: true,
  },
];

/* The non-English languages (twenty with M7b, more since). Their
   entries are generated from src/_data/languages.js (one table:
   alphabet, script, source and licence per language) so a language
   cannot be registered here without its provenance, and the per-list
   pages can print it.
   `lang` is a BCP-47 tag: the list id says "no" (what people look
   for), the tag says "nb" (what Bokmal is). */
const BCP47 = { no: "nb" };
const SIZE = {
  "1k": { n: "1,000", flavor: "Everyday vocabulary.", bestFor: "Warm-ups · speed runs · learning the keyboard for this language" },
  "5k": { n: "5,000", flavor: "Wider vocabulary.", bestFor: "Long runs · rarer letters and letter pairs" },
};
const LANG_META = LANGUAGES.flatMap((l) => (l.lists || []).map((id) => {
  const size = id.slice(id.indexOf("-") + 1);
  const s = SIZE[size] || SIZE["1k"];
  return {
    id,
    name: `${l.name} ${size}`,
    summary: `The ${s.n} most common ${l.name} words (${l.nativeName}), ranked by how often they occur in everyday sentences. Lowercase, no names, no digits.`,
    flavor: s.flavor,
    bestFor: s.bestFor,
    lang: BCP47[l.code] || l.code,
    script: l.script,
    group: "Other languages",
    source: l.source,
  };
}));

const CODE_NEW = [
  ["code-go", "Go", "Go keywords and idioms: func, chan, defer, :=, err and nil checks, the standard packages."],
  ["code-c", "C", "C keywords, the preprocessor and the standard library: #include, size_t, malloc, ->, printf."],
  ["code-java", "Java", "Java keywords, annotations and everyday classes: public static void, @Override, List<String>."],
  ["code-csharp", "C#", "C# keywords and idioms: namespace, async and await, =>, ?., ??, LINQ names."],
  ["code-kotlin", "Kotlin", "Kotlin keywords and idioms: fun, val, when, ?:, !!, data classes, coroutines."],
  ["code-swift", "Swift", "Swift keywords and idioms: let, guard, func, ->, optionals, property wrappers."],
  ["code-php", "PHP", "PHP keywords and idioms: <?php, $this, ->, =>, ::, array and string functions."],
  ["code-ruby", "Ruby", "Ruby keywords and idioms: def and end, blocks, symbols, attr_accessor, &."],
  ["code-lua", "Lua", "Lua keywords and idioms: local, function, then and end, nil, .., ~=, pairs."],
  ["code-dart", "Dart", "Dart keywords and idioms: final, late, Future, async and await, =>, ??, widgets."],
  ["code-yaml", "YAML", "YAML keys and markers: trailing colons, list dashes, anchors and aliases, document separators."],
  ["code-json", "JSON", "JSON pieces: quoted keys, braces and brackets, numbers, true, false and null."],
].map(([id, lang, summary]) => ({
  id, name: `Code: ${lang}`, summary, flavor: "Symbols-heavy.", bestFor: `${lang} developers · symbol drilling`,
}));

/* Which section of /wordlists/, and which group of the two pickers, a
   list belongs to. Derived from the id so the existing entries above
   did not need touching. The group ORDER is src/_data/wordlistGroups.js;
   keep this file to a default export only (see the note there). */
function groupOf(m) {
  if (m.group) return m.group;
  if (m.id.startsWith("en-")) return "English";
  if (m.id.startsWith("code-")) return "Code";
  return "Drills and collections";
}
/* Other languages in the order of their names, so a menu of some ninety
   lists can be scanned (sizes in number order: 1k before 5k before 10k).
   The table in languages.js keeps its own order, by script. */
LANG_META.sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
const ALL_META = [...META, ...LANG_META, ...CODE_NEW].map((m) => {
  const group = groupOf(m);
  return group === "English" ? { lang: "en", script: "Latn", ...m, group } : { ...m, group };
});

// At build time, attach the actual word array + count to each entry so
// templates can render the full list without a runtime fetch.
const lists = ALL_META.map((m) => {
  const file = path.join(WORDS_DIR, `${m.id}.json`);
  let words = [];
  try { words = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { words = []; }
  return {
    ...m,
    summary: typeof m.summary === "function" ? m.summary(words) : m.summary,
    count: words.length,
    words,
    permalink: `/wordlists/${m.id}/`,
    practiceUrl: `/practice/?mode=words&words=25&lang=${encodeURIComponent(m.id)}`,
  };
});

export default lists;
