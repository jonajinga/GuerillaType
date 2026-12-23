/* Word-list metadata: every list, shown or held back. The actual word
   arrays live as JSON files in /src/data/words/ and are fetched by the
   engine at runtime. Two Eleventy data files read this module:
   src/_data/wordlists.js (the lists the site offers, which drives
   /wordlists/, the list pages, the pickers, search and the sitemaps) and
   src/_data/wordlistsHidden.js (the lists held back, by name only, so a
   saved setting or an old best can still be named). It lives in lib/
   because an Eleventy data file may only have a default export (see
   src/_data/wordlistGroups.js), and the gates need both halves.

   A list is `hidden` when no source passes the bar in
   notes/wordlist-sources.md: its file stays in src/data/words/, but it is
   not offered, listed, searched, counted or published. */

import fs from "node:fs";
import path from "node:path";
import LANGUAGES from "../src/_data/languages.js";
import { FAMILIES, TOP, isDeep } from "../src/assets/js/engine/themed-lists.js";
import { tatoeba, wordfreq, wikidata, WIKIPEDIA_MISSPELLED, WEBSTER_1913, EVERY_WORD, wordsOf } from "./word-sources.js";

const WORDS_DIR = path.resolve("src/data/words");

/* The English lists (rebuilt 2026-11-02 by scripts/build-lang-lists.mjs):
   1k to 10k counted from Tatoeba's English sentences, 20k and 50k ranked
   by wordfreq, where Tatoeba is too small. The counts in the summaries
   are read from the files. */
const EN_TATOEBA = tatoeba("eng", "2026-11-02");
const EN_WORDFREQ = wordfreq("en", "2026-11-02");
const n = (words) => words.length.toLocaleString("en-US");

const META = [
  {
    id: "en-1k",
    name: "English 1k",
    summary: (words) => `The ${n(words)} most common English words, counted from everyday sentences written for language learners. The default for time and words modes, and the list for raw speed benchmarks.`,
    source: EN_TATOEBA,
    flavor: "Easy. Conversational.",
    bestFor: "Warm-ups · daily speed runs · benchmarks",
  },
  {
    id: "en-5k",
    name: "English 5k",
    summary: (words) => `The ${n(words)} most common English words, counted from the same everyday sentences as English 1k.`,
    source: EN_TATOEBA,
    flavor: "Medium. Reading-paper level.",
    bestFor: "Vocabulary · longer runs",
  },
  {
    id: "en-10k",
    name: "English 10k",
    summary: (words) => `The ${n(words)} most common English words, counted from the same everyday sentences as English 1k. Wider vocabulary for long runs.`,
    source: EN_TATOEBA,
    flavor: "Harder. Wider everyday vocabulary.",
    bestFor: "Long runs · prose practice",
  },
  {
    id: "en-20k",
    name: "English 20k",
    summary: (words) => `The ${n(words)} most common English words, ranked by how often they appear across books, news, subtitles, Wikipedia and the web.`,
    source: EN_WORDFREQ,
    flavor: "Wider. Magazine level.",
    bestFor: "Vocabulary-heavy practice · range",
  },
  {
    id: "en-50k",
    name: "English 50k",
    summary: (words) => `The ${n(words)} most common English words, ranked the same way as English 20k. Rarer words for long runs.`,
    source: EN_WORDFREQ,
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
  /* Release 90, the owner's ask of 17 November 2026: every word of the
     lists above and of the Webster headwords, up to 14 letters, with
     their plain inflections; a headword or a form only when it is
     printed in lower case in at least three of the library's Standard
     Ebooks editions (scripts/import-webster.mjs). CC BY-SA 4.0, since
     it holds English 20k and 50k (lib/word-sources.js, EVERY_WORD).
     Alphabetical, not ranked; a test draws from it as from any list.
     The count is read from the file, rounded to the thousand. */
  {
    id: "en-every",
    name: "English, every word",
    summary: (words) => `About ${(Math.round(words.length / 1000) * 1000).toLocaleString("en-US")} words, mostly rare, from Webster's dictionary of 1913 and the site's English lists. In alphabetical order, not by how common they are.`,
    source: EVERY_WORD,
    flavor: "Mostly rare. Every word real.",
    bestFor: "Breadth · words you have never typed",
  },
  /* Release 90: headwords of Webster's Revised Unabridged Dictionary
     (1913), by scripts/import-webster.mjs. Each word is in lower case in
     at least three of the library's Standard Ebooks editions, so the
     dictionary's 1913 spellings ("connexion", "to-day") stay out, and
     passes the word filter. In the dictionary's order, A to Z. */
  {
    id: "en-uncommon",
    name: "Uncommon words",
    /* The examples are pinned by scripts/check-dictionary.mjs to be in
       the list. */
    summary: (words) => `${n(words)} words from Webster's dictionary of 1913 that are not in English 50k, though books still print them: caitiff, gallimaufry, plangent, stithy.`,
    source: WEBSTER_1913,
    flavor: "Rare. Bookish.",
    bestFor: "Vocabulary · unfamiliar letter runs",
  },
  {
    id: "en-long",
    name: "Long words",
    summary: (words) => `${n(words)} words of ${Math.min(...words.map((w) => w.length))} letters or more from Webster's dictionary of 1913, each still printed in books.`,
    source: WEBSTER_1913,
    flavor: "Long. Steady rhythm.",
    bestFor: "Endurance · long words without a break",
  },
  ...[
    ["zoology", "Zoology words", "animals"],
    ["botany", "Botany words", "plants"],
    ["medicine", "Medical words", "medicine"],
    ["law", "Law words", "law"],
    ["music", "Music words", "music"],
    ["sailing", "Sailing words", "ships and sailing"],
    ["anatomy", "Anatomy words", "the body"],
    ["chemistry", "Chemistry words", "chemistry"],
    ["architecture", "Architecture words", "building"],
  ].map(([slug, name, about]) => ({
    id: `en-field-${slug}`,
    name,
    summary: (words) => `${n(words)} words of ${about}: the headwords Webster's dictionary of 1913 marks with that field.`,
    source: WEBSTER_1913,
    flavor: "One field's words.",
    bestFor: "Vocabulary of one field · students of it",
  })),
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
       taken out. On 2026-12-21 the list was rebuilt to public-domain
       sources alone (plans/open-source.md, OS3): a word stays only if it
       is in ENABLE or, for four (mam, puh, ren, soc), among the headwords
       of Webster's 1913; 38 others and 31 repeats went
       (THIRD-PARTY-NOTICES.md). */
    summary: (words) => {
      const len = words.map((w) => w.length);
      return `Short words handy in Scrabble, ${Math.min(...len)} to ${Math.max(...len)} letters: the two-letter words, high-value letter combos and Q-without-U words. Train both your typing and your Scrabble vocabulary.`;
    },
    flavor: "Game-strategy vocabulary.",
    bestFor: "Word-game players · vocabulary recall",
    rights: "Every word is in ENABLE, a public-domain list of words for word games, or, for four, in Webster's Revised Unabridged Dictionary of 1913, also in the public domain. The Scrabble® trademark belongs to Hasbro/Mattel. This list is not affiliated with the official tournament dictionaries (TWL / SOWPODS).",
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
    // Most of its words are in Wikipedia's "Commonly misspelled English
    // words" (CC BY-SA 4.0), so the list is shared under that licence.
    source: WIKIPEDIA_MISSPELLED,
  },
  {
    id: "latin-phrases",
    name: "Latin phrases",
    summary: "Everyday Latin phrases that crop up in English writing: bona fide, ad hoc, ipso facto, quid pro quo.",
    flavor: "Multi-word entries.",
    bestFor: "Academic and legal writing · vocabulary",
  },
  /* Spelling and usage (plans/word-lists.md, section 4): written for the
     site (notes/wordlist-sources.md, section 13). */
  {
    id: "homophones",
    name: "Homophones",
    summary: (words) => `${n(words)} sets of words that sound alike and are spelled apart, such as their, there, and they're. Sound alike, that is, in most American speech.`,
    flavor: "Several words an entry.",
    bestFor: "Spelling · writers",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "accented-words",
    name: "Words with accents",
    summary: (words) => `${n(words)} words and phrases English has borrowed and kept the accents of, such as café, façade, and déjà vu.`,
    flavor: "Accents.",
    bestFor: "Accented letters · writers",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "contractions",
    name: "Contractions",
    summary: (words) => `${n(words)} contractions, from don't and it's to could've and shan't. Each has an apostrophe.`,
    flavor: "Apostrophes.",
    bestFor: "The apostrophe",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "hyphenated-words",
    name: "Hyphenated words",
    summary: (words) => `${n(words)} words joined by a hyphen, such as well-known, two-thirds, and merry-go-round.`,
    flavor: "Hyphens.",
    bestFor: "The hyphen · writers",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "acronyms-everyday",
    name: "Everyday abbreviations",
    summary: (words) => `${n(words)} abbreviations and acronyms seen every day, from USA and PIN to HTML. Mostly capitals: a drill for the shift key.`,
    flavor: "Capitals.",
    bestFor: "Capital letters · the shift key",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "palindromes",
    name: "Palindromes",
    summary: (words) => `${n(words)} words and lines that read the same from either end, from noon and kayak to never odd or even.`,
    flavor: "Words and phrases.",
    bestFor: "A change from the usual",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "words-backward",
    name: "Words that turn around",
    summary: (words) => `${n(words)} pairs of words, each the other spelled backward, such as stressed desserts and drawer reward.`,
    flavor: "Two words an entry.",
    bestFor: "A change from the usual",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "sound-words",
    name: "Words that sound like what they mean",
    summary: (words) => `${n(words)} words made to sound like what they name, such as buzz, crackle, and tick-tock.`,
    flavor: "One theme.",
    bestFor: "Young typists · a change from the usual",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "collective-nouns",
    name: "Names for groups",
    summary: (words) => `${n(words)} names for a group of animals or things, from a pride of lions to a ream of paper.`,
    flavor: "Several words an entry.",
    bestFor: "Vocabulary · short words between long ones",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "word-parts",
    name: "Beginnings and endings of words",
    summary: (words) => `${n(words)} parts that words are built from: beginnings such as un- and inter-, and endings such as -able and -tion.`,
    flavor: "Hyphens.",
    bestFor: "The hyphen · spelling",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "silent-letters",
    name: "Words with silent letters",
    summary: (words) => `${n(words)} words with a letter that is written and not said, such as knee, lamb, and island.`,
    flavor: "Tricky spellings.",
    bestFor: "Spelling · accuracy",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "double-letters",
    name: "Words with double letters",
    summary: (words) => `${n(words)} words with a letter doubled, such as committee, balloon, and bookkeeper.`,
    flavor: "Tricky spellings.",
    bestFor: "Double taps · spelling",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  /* Computing words (plans/word-lists.md, section 4): written for the
     site (notes/wordlist-sources.md, section 13). */
  {
    id: "computer-parts",
    name: "Parts of a computer",
    summary: (words) => `${n(words)} parts of a computer and things that plug into one, from the keyboard to the vacuum tube.`,
    flavor: "One theme.",
    bestFor: "Students of computing · vocabulary",
    group: "Science", lang: "en", script: "Latn",
  },
  {
    id: "networking-words",
    name: "Networking words",
    summary: (words) => `${n(words)} words of computer networks, such as packet, router, and handshake.`,
    flavor: "One theme.",
    bestFor: "Students of computing · vocabulary",
    group: "Science", lang: "en", script: "Latn",
  },
  {
    id: "file-extensions",
    name: "File extensions",
    summary: (words) => `${n(words)} endings of file names, from .txt and .jpg to .tar.gz. Each begins with a period, and the letters are small.`,
    flavor: "Periods.",
    bestFor: "The period key · symbol drilling",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  {
    id: "keyboard-words",
    name: "Keyboard words",
    summary: (words) => `${n(words)} words about keyboards and typing, such as switch, keycap, and home row.`,
    flavor: "One theme.",
    bestFor: "Typists · keyboard builders",
    group: "Drills and collections", lang: "en", script: "Latn",
  },
  /* Written for the site: no database holds them under CC0
     (notes/wordlist-sources.md). */
  {
    id: "medical-roots",
    name: "Medical word roots",
    summary: (words) => `${n(words)} parts that medical words are built from: beginnings such as cardio- and hyper-, and endings such as -itis and -ectomy.`,
    flavor: "One theme.",
    bestFor: "Students of medicine and nursing · the hyphen",
    group: "Medicine and the body",
    lang: "en", script: "Latn",
  },
  {
    id: "medical-abbreviations",
    name: "Medical abbreviations",
    summary: (words) => `${n(words)} abbreviations used on charts and wards, from BP and ECG on. Mostly capitals: a drill for the shift key.`,
    flavor: "One theme.",
    bestFor: "Students of medicine and nursing · capital letters",
    group: "Medicine and the body",
    lang: "en", script: "Latn",
  },
  {
    id: "countries",
    name: "Countries of the world",
    /* The 193 members of the United Nations, its two observer states,
       and Taiwan (the owner's decision of 7 November 2026). */
    summary: (words) => `${words.length.toLocaleString("en-US")} countries: every member and observer state of the United Nations, and Taiwan. Spelling, capitalization, multi-word names like Saint Vincent and the Grenadines.`,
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
/* How each kind of source ranked the words, for the summary. */
const RANKED_BY = {
  tatoeba: "how often they occur in everyday sentences",
  wordfreq: "how often they appear across Wikipedia, subtitles, the web and other text",
  frequencywords: "how often they appear in film and TV subtitles",
};
/* Scripts written right to left: their lists carry dir "rtl", which the
   list pages and the typing surface read. Both have no capital letters,
   so their summaries do not say "lowercase". */
const RTL_SCRIPTS = new Set(["Arab", "Hebr"]);
const CASELESS = RTL_SCRIPTS;
const LANG_META = LANGUAGES.flatMap((l) => (l.lists || []).map((id) => {
  const size = id.slice(id.indexOf("-") + 1);
  const s = SIZE[size] || SIZE["1k"];
  const source = (l.sources && l.sources[id]) || l.source;
  return {
    id,
    name: `${l.name} ${size}`,
    summary: (words) => `The ${n(words)} most common ${l.name} words (${l.nativeName}), ranked by ${RANKED_BY[source.type]}. ${CASELESS.has(l.script) ? "Written right to left. No names, no digits." : "Lowercase, no names, no digits."}`,
    flavor: s.flavor,
    bestFor: s.bestFor,
    lang: BCP47[l.code] || l.code,
    script: l.script,
    ...(RTL_SCRIPTS.has(l.script) ? { dir: "rtl" } : {}),
    group: "Other languages",
    source,
    hidden: (l.hidden || []).includes(id),
  };
}));

/* A list whose entries are mostly words, and one that is a tool or a
   notation, with no developers of its own. */
const CODE_FLAVOR = {
  "code-cobol": "Capitals.",
  "code-git": "Commands.",
  "code-unix": "Commands.",
  "code-vim": "Commands.",
};
const CODE_FOR = {
  "code-asm": "Low-level programmers · short words and numbers",
  "code-armasm": "Low-level programmers · short words and numbers",
  "code-cobol": "COBOL developers · the shift key",
  "code-dockerfile": "Anyone who builds containers · symbol drilling",
  "code-git": "Anyone who uses Git · the hyphen",
  "code-latex": "Writers of papers · the backslash and the braces",
  "code-markdown": "Anyone who writes in Markdown · symbol drilling",
  "code-regex": "Anyone who searches text · symbol drilling",
  "code-unix": "Anyone who works in a terminal · the hyphen",
  "code-vim": "Anyone who edits in Vim · symbol drilling",
};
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
  // The forty of plans/word-lists.md, section 4, December 23, 2026.
  ["code-haskell", "Haskell", "Haskell keywords and idioms: data, where, ->, ::, <$>, >>=, Maybe and Just, the everyday Prelude names."],
  ["code-elixir", "Elixir", "Elixir keywords and idioms: def, do and end, |>, atoms, pattern matching, the standard modules."],
  ["code-erlang", "Erlang", "Erlang keywords and idioms: receive, spawn, ->, atoms, tuples, the standard modules."],
  ["code-scala", "Scala", "Scala keywords and idioms: val, case class, given, =>, Option and Some, the collection names."],
  ["code-clojure", "Clojure", "Clojure forms and functions: defn, let, ->>, keywords, maps and vectors, the sequence names."],
  ["code-commonlisp", "Common Lisp", "Common Lisp forms and functions: defun, let*, setf, loop, #', the list names. Hyphens and parentheses."],
  ["code-scheme", "Scheme", "Scheme forms and functions: define, lambda, call/cc, names that end in ? and !, vectors and strings."],
  ["code-ocaml", "OCaml", "OCaml keywords and idioms: let rec, match and with, ->, ::, |>, the standard modules."],
  ["code-fsharp", "F#", "F# keywords and idioms: let mutable, match and with, |>, ->, async, the List and Seq names."],
  ["code-nix", "Nix", "Nix keywords and built-in functions: let and in, inherit, //, ${, the names under builtins."],
  ["code-r", "R", "R keywords and functions: <-, %in%, |>, function, data frames, the everyday statistics names."],
  ["code-julia", "Julia", "Julia keywords and idioms: function and end, @time, .+, ::, names that end in !, arrays."],
  ["code-matlab", "MATLAB", "MATLAB keywords and functions: function and end, .*, ~=, @(x), matrices and plots."],
  ["code-fortran", "Fortran", "Fortran keywords and functions: implicit none, integer, allocatable, ::, .and., array names."],
  ["code-cobol", "COBOL", "COBOL divisions, verbs, and clauses, in capitals: PERFORM, MOVE, PIC, WORKING-STORAGE. A drill for the shift key."],
  ["code-pascal", "Pascal", "Pascal keywords and idioms: begin and end, :=, procedure, records, with everyday Object Pascal names."],
  ["code-perl", "Perl", "Perl keywords and idioms: my, $_, @ARGV, =~, qw(), hashes, references, the built-in functions."],
  ["code-prolog", "Prolog", "Prolog operators and predicates: :-, \\+, is, lists, findall and assertz, among them names common to many systems."],
  ["code-latex", "LaTeX", "LaTeX commands and environments: \\begin and \\end, \\frac, \\section, Greek letters, math signs. A drill for the backslash."],
  ["code-markdown", "Markdown", "Markdown marks: headings, lists, links, tables, code fences, and the HTML tags often set among them."],
  ["code-zig", "Zig", "Zig keywords and built-ins: comptime, defer, orelse, @import, !void, .?, the std names."],
  ["code-nim", "Nim", "Nim keywords and idioms: proc, var, echo, .., pragmas, templates, the sequence names."],
  ["code-crystal", "Crystal", "Crystal keywords and idioms: def and end, macros, nilable types, channels, the everyday class names."],
  ["code-objectivec", "Objective-C", "Objective-C keywords and everyday classes: @interface, @property, nonatomic, NSString, blocks."],
  ["code-groovy", "Groovy", "Groovy keywords and idioms: def, closures, ?., ?:, *., the collection names."],
  ["code-powershell", "PowerShell", "PowerShell commands, operators, and variables: Get-ChildItem, -eq, $_, @(), [string]."],
  ["code-visualbasic", "Visual Basic", "Visual Basic keywords and everyday names: Dim, As Integer, End Sub, AndAlso, Nothing."],
  ["code-asm", "x86 assembly", "x86 assembly in the Intel form: mov, lea, jmp, the registers, sizes, directives, brackets."],
  ["code-armasm", "ARM assembly", "64-bit ARM assembly: ldr, str, cbz, the registers, condition names, #0, [sp, #16], directives."],
  ["code-regex", "Regular expressions", "Pieces of regular expressions: classes, anchors, groups, lookarounds, counts, from more than one flavor. Nearly all symbols."],
  ["code-verilog", "Verilog", "Verilog and SystemVerilog: module, always_ff, posedge, <=, 1'b0, system tasks such as $display."],
  ["code-vhdl", "VHDL", "VHDL keywords and types: entity, architecture, process, std_logic, <=, :=, rising_edge."],
  ["code-glsl", "GLSL", "GLSL, the shading language of OpenGL: vec3, uniform, gl_Position, mix, smoothstep, layout."],
  ["code-wgsl", "WGSL", "WGSL, the shading language of WebGPU: @vertex, vec4f, var<uniform>, textureSample, workgroups."],
  ["code-graphql", "GraphQL", "GraphQL keywords and names: query, fragment, type, ID!, @include, introspection, paging fields."],
  ["code-terraform", "Terraform", "Terraform blocks, arguments, and functions: resource, variable, for_each, \"${var.name}\", jsonencode."],
  ["code-dockerfile", "Dockerfile", "Dockerfile instructions in capitals and what goes with them: FROM, COPY, --from=build, /app, &&."],
  ["code-vim", "Vim", "Vim commands: motions, ciw, dd, :wq, :%s, registers, windows, settings."],
  ["code-git", "Git", "Git commands and their options: git add -p, git log --oneline, git rebase -i. Many hyphens."],
  ["code-unix", "Unix", "Unix commands with their options: ls -la, grep -rn, tar -xzf, chmod 755, | sort -u."],
].map(([id, lang, summary]) => ({
  id, name: `Code: ${lang}`, summary,
  flavor: CODE_FLAVOR[id] || "Symbols-heavy.",
  bestFor: CODE_FOR[id] || `${lang} developers · symbol drilling`,
}));

/* The lists drawn from the library's own books (plans/word-lists.md,
   section 4.13; scripts/wordlists/build-book-lists.mjs). Each says what
   was counted and claims no more. */
const WRITERS = [
  ["austen", "Jane Austen"], ["buchan", "John Buchan"], ["burroughs", "Edgar Rice Burroughs"], ["chesterton", "G. K. Chesterton"],
  ["conrad", "Joseph Conrad"], ["darwin", "Charles Darwin"], ["dickens", "Charles Dickens"], ["doyle", "Arthur Conan Doyle"],
  ["eliot", "George Eliot"], ["gibbon", "Edward Gibbon"], ["hardy", "Thomas Hardy"], ["james", "Henry James"],
  ["lawrence", "D. H. Lawrence"], ["london", "Jack London"], ["melville", "Herman Melville"], ["morris", "William Morris"],
  ["pepys", "Samuel Pepys"], ["shakespeare", "William Shakespeare"], ["shaw", "George Bernard Shaw"], ["stevenson", "Robert Louis Stevenson"],
  ["trollope", "Anthony Trollope"], ["twain", "Mark Twain"], ["wells", "H. G. Wells"], ["wodehouse", "P. G. Wodehouse"],
];
const AGES = [[1500, 1660], [1661, 1799], [1800, 1836], [1837, 1869], [1870, 1900], [1901, 1914], [1915, 1935]];
const BOOK_LISTS = [
  ...WRITERS.map(([slug, name]) => ({
    id: `writer-${slug}`, name: `Words of ${name}`,
    summary: (words) => `${n(words)} words that ${name} used at least five times as often as the rest of the library here, by a count of its books, the most used first.`,
    flavor: "One writer.", bestFor: "Readers · older words",
  })),
  ...AGES.map(([from, to]) => ({
    id: `age-${from}-${to}`, name: `Words of ${from} to ${to}`,
    summary: (words) => `${n(words)} words used at least three times as often in the library's English books from ${from} to ${to} as in the rest of it, by a count of its books, the most used first.`,
    flavor: "One age.", bestFor: "Readers · older words",
  })),
  {
    id: "names-from-novels", name: "Names from the novels",
    summary: (words) => `${n(words)} names that novelists made up, or made famous, such as Scrooge and Middlemarch, from the library here, the most used first.`,
    flavor: "Capital letters.", bestFor: "Readers · the shift key",
  },
].map((l) => ({ ...l, group: "Writers and ages", lang: "en", script: "Latn" }));

/* The themed lists (plans/word-lists.md, phase 1): built from Wikidata
   snapshots by scripts/wordlists/build-themes.mjs, which writes their
   catalog, lib/wordlist-themes.json. CC0, like the project's own work. A
   theme in another language carries that language's tag, so its words
   are read and searched as that language. */
const THEME_CATALOG = JSON.parse(fs.readFileSync(path.resolve("lib/wordlist-themes.json"), "utf8"));
const FAMILY_NAME = Object.fromEntries(FAMILIES);
const LANG_NAME = Object.fromEntries([["en", "English"], ...LANGUAGES.map((l) => [l.code, l.name])]);
const SCRIPT_OF = Object.fromEntries([["en", "Latn"], ["sci", "Latn"], ...LANGUAGES.map((l) => [l.code, l.script])]);
const THEME_META = THEME_CATALOG.map((c) => {
  /* A theme's scientific names: Latin's letters, in no one's language,
     so their tag is Latin's. */
  const sci = c.lang === "sci";
  const inLang = c.lang && c.lang !== "en" && !sci ? `, in ${LANG_NAME[c.lang]}` : "";
  const order = c.order === "fixed" ? "in the order of their atomic numbers" : "the best known first";
  const summary = c.id === "element-symbols"
    ? (words) => `The ${n(words)} symbols of the chemical elements, ${words[0]} to ${words[words.length - 1]}, in the order of their atomic numbers. Short, with capital letters: a drill for the shift key.`
    : sci ? (words) => `The scientific names of ${n(words)} ${c.about}, as Wikidata has them, the best known first. Each is a genus with a capital letter and a species without one.`
    : c.written ? (words) => `All ${n(words)} ${c.about}${inLang}, in their own order.`
    : (words) => `${c.closed && words.length === c.closed ? `All ${n(words)}` : n(words)} ${c.about}${inLang}, as Wikidata names them, ${order}.`;
  return {
    id: c.id,
    name: c.name,
    summary,
    flavor: c.closed && c.count === c.closed ? "The whole set." : "One theme.",
    bestFor: sci ? "Biology students · capitals and unusual letter runs" : c.lang && c.lang !== "en" ? `Typing ${LANG_NAME[c.lang]} · the names of one theme` : "The names of one theme · new letter runs",
    ...(sci ? { lang: "la", script: "Latn" } : c.lang ? { lang: c.lang, script: SCRIPT_OF[c.lang] || "Latn" } : { lang: "en", script: "Latn" }),
    ...(RTL_SCRIPTS.has(SCRIPT_OF[c.lang]) ? { dir: "rtl" } : {}),
    /* Each theme stands in its family (scripts/wordlists/themes.mjs,
       FAMILIES), whatever its language, and has one page for them all. */
    group: FAMILY_NAME[c.family],
    theme: c.theme,
    version: c.lang || "en",
    page: `/wordlists/${c.theme}/`,
    report: true,
    source: { ...wikidata(c.retrieved, c.snapshot), ...(c.also ? { also: { name: "ITIS", fullName: "Integrated Taxonomic Information System", homeUrl: "https://www.itis.gov", retrieved: c.also.retrieved } } : {}) },
  };
});

/* Which section of /wordlists/, and which group of the two pickers, a
   list belongs to. Derived from the id so the existing entries above
   did not need touching. The group ORDER is src/_data/wordlistGroups.js;
   the data files that read this module keep to a default export only
   (see the note there). */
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
const ALL_META = [...META, ...THEME_META, ...BOOK_LISTS, ...LANG_META, ...CODE_NEW].map((m) => {
  const group = groupOf(m);
  return group === "English" ? { lang: "en", script: "Latn", ...m, group } : { ...m, group };
});

// At build time, attach the actual word array + count to each entry so
// templates can render the full list without a runtime fetch.
const lists = ALL_META.map((m) => {
  const file = path.join(WORDS_DIR, `${m.id}.json`);
  let words = [];
  // A list under ShareAlike is { licence, ..., words } (lib/word-sources.js).
  try { words = wordsOf(JSON.parse(fs.readFileSync(file, "utf8"))); } catch (e) { words = []; }
  return {
    ...m,
    summary: typeof m.summary === "function" ? m.summary(words) : m.summary,
    count: words.length,
    words,
    /* A list in another script needs a keyboard that types it; its page
       says which. */
    ...(m.script && m.script !== "Latn" ? { keyboard: LANG_NAME[m.lang] || m.name } : {}),
    hidden: !!m.hidden,
    permalink: m.page || `/wordlists/${m.id}/`,
    practiceUrl: `/practice/?mode=words&words=25&lang=${encodeURIComponent(m.id)}`,
  };
});

/* Every list, shown or held back. */
export const ALL_LISTS = lists;
/* The lists the site offers. */
export const SHOWN_LISTS = lists.filter((l) => !l.hidden);
/* The lists held back, as much of them as a name needs. */
export const HIDDEN_LISTS = lists.filter((l) => l.hidden).map(({ id, name, lang, script, group }) => ({ id, name, lang, script, group }));

/* One page each: a list's own, and a theme's, with the languages it
   comes in on it, English first, the others by name, and its scientific
   names last (`versions`). */
const versionOrder = (l) => (l.version === "en" ? "0" : l.version === "sci" ? "2" : `1${LANG_NAME[l.version]}`);
export const LIST_PAGES = SHOWN_LISTS.flatMap((l) => {
  if (!l.theme) return [l];
  if (l.version !== "en") return [];
  const all = SHOWN_LISTS.filter((x) => x.theme === l.theme).sort((a, b) => versionOrder(a).localeCompare(versionOrder(b), "en"));
  return [{ ...l, versions: all.map((v) => ({ code: v.version, id: v.id, name: v.version === "sci" ? "Scientific names" : LANG_NAME[v.version], lang: v.lang, dir: v.dir || "", count: v.count, summary: v.summary, keyboard: v.keyboard , ...(isDeep(v.id) ? { top: TOP } : {}) })) }];
});
