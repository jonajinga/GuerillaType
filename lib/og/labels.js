/* Every string a share card can draw that came from a URL.
 *
 * This is the privacy boundary of the whole sharing feature, so read
 * the rule before adding anything: **no text from a query string is
 * ever drawn on a card.** A query parameter can only select a key in
 * one of the maps below, and the card draws the map's VALUE. A link
 * carrying `lang=BUY%20CHEAP%20PILLS` cannot put those words on an
 * image served from guerillatype.com, because that key is not here.
 *
 * The other half of the rule lives in resolve.js: content text is
 * looked up from the repo's own JSON by a public id, never taken from
 * the URL.
 *
 * scripts/check-og-render.mjs asserts these maps cover every id in
 * src/_data/wordlists.js, src/_data/modes.js and
 * src/assets/js/engine/layouts.js. Adding a word list without adding it
 * here fails that gate rather than shipping a card with a blank chip.
 */

/* Mode ids the engine actually runs with (typing-engine.js:358-361,478
   plus practice-boot's CORPUS_MODES), not just the six on /modes/. */
import { THEME_LABELS } from "./theme-labels.js";

export const MODES = {
  time: "Time",
  words: "Words",
  quote: "Quote",
  zen: "Zen",
  custom: "Custom",
  adaptive: "Adaptive",
  /* Letters practice (engine/letters.js): its share link carries the mode (release 191, F11). */
  letters: "Letters",
  lesson: "Lesson",
  drill: "Drill",
  challenge: "Challenge",
  book: "Book",
  poem: "Poem",
  idiom: "Idiom",
  parable: "Parable",
  fable: "Fable",
  tape: "Tape",
  game: "Game",
  /* A Wikipedia article (src/assets/js/wikipedia/), its own mode. */
  wikipedia: "Wikipedia",
  /* A speech (src/_data/speeches.js), typed as a book, its own mode. */
  speech: "Speech",
  /* A song (src/assets/js/songs/), its own mode. */
  song: "Song",
  /* An article of the 1911 encyclopedia (src/assets/js/eb1911/), its own
     mode (release 264). */
  encyclopedia: "Encyclopedia",
  /* A self-talk line and a fact (src/assets/js/shorts/), each its own mode. */
  selftalk: "Self-talk",
  fact: "Fact",
  /* A rhyme and a tongue twister (src/assets/js/rhymes/), each its own mode. */
  rhyme: "Rhyme",
  twister: "Tongue twister",
};

/* Word lists. Keys are every id in src/_data/wordlists.js; the values
   are the short forms from modes.js LANGUAGES where one exists, because
   these are drawn in a chip with about 22 characters of room. */
export const LANGS = {
  "en-1k": "English 1k",
  "en-5k": "English 5k",
  "en-10k": "English 10k",
  "en-20k": "English 20k",
  "en-50k": "English 50k",
  "en-advanced": "English advanced",
  "en-every": "English, every word",
  "en-uncommon": "Uncommon words",
  "en-long": "Long words",
  "en-field-zoology": "Zoology words",
  "en-field-botany": "Botany words",
  "en-field-medicine": "Medical words",
  "en-field-law": "Law words",
  "en-field-music": "Music words",
  "en-field-sailing": "Sailing words",
  "en-field-anatomy": "Anatomy words",
  "en-field-chemistry": "Chemistry words",
  "en-field-architecture": "Architecture words",
  "code-js": "Code: JS",
  "code-ts": "Code: TypeScript",
  "code-py": "Code: Python",
  "code-html": "Code: HTML",
  "code-css": "Code: CSS",
  "code-rust": "Code: Rust",
  "code-sql": "Code: SQL",
  "code-bash": "Code: Bash",
  punctuation: "Punctuation",
  numbers: "Numbers",
  scrabble: "Scrabble",
  pangrams: "Pangrams",
  misspellings: "Misspelled words",
  "latin-phrases": "Latin phrases",
  "medical-roots": "Medical roots",
  "medical-abbreviations": "Medical shorthand",
  "writer-austen": "Words: Austen",
  "writer-buchan": "Words: Buchan",
  "writer-burroughs": "Words: Burroughs",
  "writer-chesterton": "Words: Chesterton",
  "writer-conrad": "Words: Conrad",
  "writer-darwin": "Words: Darwin",
  "writer-dickens": "Words: Dickens",
  "writer-doyle": "Words: Conan Doyle",
  "writer-eliot": "Words: George Eliot",
  "writer-gibbon": "Words: Gibbon",
  "writer-hardy": "Words: Hardy",
  "writer-james": "Words: Henry James",
  "writer-lawrence": "Words: Lawrence",
  "writer-london": "Words: Jack London",
  "writer-melville": "Words: Melville",
  "writer-morris": "Words: Morris",
  "writer-pepys": "Words: Pepys",
  "writer-shakespeare": "Words: Shakespeare",
  "writer-shaw": "Words: Shaw",
  "writer-stevenson": "Words: Stevenson",
  "writer-trollope": "Words: Trollope",
  "writer-twain": "Words: Mark Twain",
  "writer-wells": "Words: H. G. Wells",
  "writer-wodehouse": "Words: Wodehouse",
  "age-1500-1660": "Words, 1500-1660",
  "age-1661-1799": "Words, 1661-1799",
  "age-1800-1836": "Words, 1800-1836",
  "age-1837-1869": "Words, 1837-1869",
  "age-1870-1900": "Words, 1870-1900",
  "age-1901-1914": "Words, 1901-1914",
  "age-1915-1935": "Words, 1915-1935",
  "names-from-novels": "Names in novels",
  "homophones": "Homophones",
  "accented-words": "Accented words",
  "contractions": "Contractions",
  "hyphenated-words": "Hyphenated words",
  "acronyms-everyday": "Abbreviations",
  "palindromes": "Palindromes",
  "words-backward": "Words reversed",
  "sound-words": "Sound words",
  "collective-nouns": "Names for groups",
  "word-parts": "Word parts",
  "silent-letters": "Silent letters",
  "double-letters": "Double letters",
  "computer-parts": "Computer parts",
  "networking-words": "Networking words",
  "file-extensions": "File extensions",
  "keyboard-words": "Keyboard words",
  countries: "Countries",
  capitals: "Capitals",
  missed: "Missed words",
  /* M7b: twenty languages, two sizes each, and twelve more code lists.
     Like everything in this file these are fixed labels: a link can
     select one, never supply one. */
  "es-1k": "Spanish 1k", "es-5k": "Spanish 5k",
  "pt-1k": "Portuguese 1k", "pt-5k": "Portuguese 5k",
  "fr-1k": "French 1k", "fr-5k": "French 5k",
  "de-1k": "German 1k", "de-5k": "German 5k",
  "it-1k": "Italian 1k", "it-5k": "Italian 5k",
  "nl-1k": "Dutch 1k", "nl-5k": "Dutch 5k",
  "pl-1k": "Polish 1k", "pl-5k": "Polish 5k",
  "sv-1k": "Swedish 1k",
  "da-1k": "Danish 1k",
  "no-1k": "Norwegian 1k",
  "fi-1k": "Finnish 1k", "fi-5k": "Finnish 5k",
  "cs-1k": "Czech 1k", "cs-5k": "Czech 5k",
  "hu-1k": "Hungarian 1k", "hu-5k": "Hungarian 5k",
  "ro-1k": "Romanian 1k",
  "tr-1k": "Turkish 1k", "tr-5k": "Turkish 5k",
  "id-1k": "Indonesian 1k",
  "tl-1k": "Tagalog 1k", "tl-5k": "Tagalog 5k",
  "vi-1k": "Vietnamese 1k",
  "ru-1k": "Russian 1k", "ru-5k": "Russian 5k",
  "uk-1k": "Ukrainian 1k", "uk-5k": "Ukrainian 5k",
  /* 2026-11-01: more languages (plans/options.md, section 3). */
  "lt-1k": "Lithuanian 1k", "lt-5k": "Lithuanian 5k",
  "lv-1k": "Latvian 1k",
  "et-1k": "Estonian 1k",
  "sk-1k": "Slovak 1k",
  "hr-1k": "Croatian 1k",
  "ca-1k": "Catalan 1k",
  "gl-1k": "Galician 1k",
  "eu-1k": "Basque 1k",
  "oc-1k": "Occitan 1k",
  "is-1k": "Icelandic 1k",
  "nn-1k": "Norwegian Nynorsk 1k",
  "az-1k": "Azerbaijani 1k",
  "ms-1k": "Malay 1k",
  "sw-1k": "Swahili 1k",
  "eo-1k": "Esperanto 1k", "eo-5k": "Esperanto 5k",
  "la-1k": "Latin 1k", "la-5k": "Latin 5k",
  "bg-1k": "Bulgarian 1k",
  "sr-1k": "Serbian 1k",
  "mk-1k": "Macedonian 1k", "mk-5k": "Macedonian 5k",
  "be-1k": "Belarusian 1k",
  "el-1k": "Greek 1k",
  // Added 2026-11-09.
  "sl-1k": "Slovenian 1k", "sl-5k": "Slovenian 5k",
  "sq-1k": "Albanian 1k",
  "bs-1k": "Bosnian 1k",
  "ar-1k": "Arabic 1k",
  "he-1k": "Hebrew 1k",
  "fa-1k": "Persian 1k",
  "ur-1k": "Urdu 1k",
  "code-go": "Code: Go",
  "code-c": "Code: C",
  "code-java": "Code: Java",
  "code-csharp": "Code: C#",
  "code-kotlin": "Code: Kotlin",
  "code-swift": "Code: Swift",
  "code-php": "Code: PHP",
  "code-ruby": "Code: Ruby",
  "code-lua": "Code: Lua",
  "code-dart": "Code: Dart",
  "code-yaml": "Code: YAML",
  "code-json": "Code: JSON",
  "code-haskell": "Code: Haskell",
  "code-elixir": "Code: Elixir",
  "code-erlang": "Code: Erlang",
  "code-scala": "Code: Scala",
  "code-clojure": "Code: Clojure",
  "code-commonlisp": "Code: Common Lisp",
  "code-scheme": "Code: Scheme",
  "code-ocaml": "Code: OCaml",
  "code-fsharp": "Code: F#",
  "code-nix": "Code: Nix",
  "code-r": "Code: R",
  "code-julia": "Code: Julia",
  "code-matlab": "Code: MATLAB",
  "code-fortran": "Code: Fortran",
  "code-cobol": "Code: COBOL",
  "code-pascal": "Code: Pascal",
  "code-perl": "Code: Perl",
  "code-prolog": "Code: Prolog",
  "code-latex": "Code: LaTeX",
  "code-markdown": "Code: Markdown",
  "code-zig": "Code: Zig",
  "code-nim": "Code: Nim",
  "code-crystal": "Code: Crystal",
  "code-objectivec": "Code: Obj-C",
  "code-groovy": "Code: Groovy",
  "code-powershell": "Code: PowerShell",
  "code-visualbasic": "Code: Visual Basic",
  "code-asm": "Code: x86 assembly",
  "code-armasm": "Code: ARM assembly",
  "code-regex": "Code: Regex",
  "code-verilog": "Code: Verilog",
  "code-vhdl": "Code: VHDL",
  "code-glsl": "Code: GLSL",
  "code-wgsl": "Code: WGSL",
  "code-graphql": "Code: GraphQL",
  "code-terraform": "Code: Terraform",
  "code-dockerfile": "Code: Dockerfile",
  "code-vim": "Code: Vim",
  "code-git": "Code: Git",
  "code-unix": "Code: Unix",
  /* The themed lists (plans/word-lists.md, phase 1), written by
     scripts/wordlists/build-themes.mjs. */
  ...THEME_LABELS,
};

/* Keyboard layouts — the keys of LAYOUTS in engine/layouts.js. */
export const LAYOUTS = {
  qwerty: "QWERTY",
  dvorak: "Dvorak",
  colemak: "Colemak",
  workman: "Workman",
  numpad: "Numpad",
  // M7b: the rest of the layout registry (engine/layout-registry.js).
  "qwerty-uk": "QWERTY (UK)",
  "polish": "Polish",
  "azerty": "AZERTY",
  "qwertz": "QWERTZ",
  "spanish": "Spanish",
  "italian": "Italian",
  "abnt2": "ABNT2",
  "nordic": "Nordic",
  "danish": "Danish",
  "norwegian": "Norwegian",
  "czech": "Czech",
  "hungarian": "Hungarian",
  "turkish-q": "Turkish Q",
  "russian": "Russian",
  "ukrainian": "Ukrainian",
  "dvorak-l": "Dvorak left-hand",
  "dvorak-r": "Dvorak right-hand",
  "dvorak-prog": "Programmer Dvorak",
  "colemak-dh": "Colemak-DH",
  "norman": "Norman",
  "halmak": "Halmak",
  "engram": "Engram",
  "graphite": "Graphite",
  "canary": "Canary",
  "gallium": "Gallium",
  "sturdy": "Sturdy",
  "semimak": "Semimak",
  // 2026-11-09.
  "us-intl": "US International",
  "canadian-fr": "Canadian French",
  "canadian-multi": "Canadian Multilingual",
  "azerty-be": "AZERTY (Belgium)",
  "azerty-afnor": "AZERTY (France, AFNOR)",
  "qwertz-ch": "QWERTZ (Swiss German)",
  "qwertz-ch-fr": "QWERTZ (Swiss French)",
  "portuguese": "Portuguese (Portugal)",
  "spanish-latam": "Spanish (Latin America)",
  "icelandic": "Icelandic",
  "estonian": "Estonian",
  "lithuanian": "Lithuanian",
  "slovak": "Slovak (QWERTZ)",
  "croatian": "Croatian / Slovenian / Bosnian",
  "romanian": "Romanian (standard)",
  "turkish-f": "Turkish F",
  "albanian": "Albanian",
  "esperanto": "Esperanto",
  "belarusian": "Belarusian",
  "bulgarian": "Bulgarian (BDS)",
  "bulgarian-phonetic": "Bulgarian (phonetic)",
  "serbian": "Serbian (Cyrillic)",
  "macedonian": "Macedonian",
  "greek": "Greek",
  "arabic": "Arabic",
  "persian": "Persian",
  "urdu": "Urdu (phonetic)",
  "hebrew": "Hebrew",
  "dvorak-uk": "Dvorak (UK)",
  "dvorak-es": "Dvorak (Spanish)",
  "svorak": "Svorak (Swedish Dvorak)",
  "dvorak-no": "Dvorak (Norwegian)",
  "colemak-dh-iso": "Colemak-DH (ISO)",
  "bepo": "BÉPO",
  "neo": "Neo 2",
  "bone": "Bone",
  "qgmlwy": "Carpalx QGMLWY",
  "qgmlwb": "Carpalx QGMLWB",
};

/* `src` prefixes: the only kinds of public content a link may name. */
export const KINDS = {
  q: "quote",
  id: "idiom",
  po: "poem",
  pa: "parable",
  bk: "book",
  ls: "lesson",
  ch: "challenge",
  dr: "drill",
  /* wk:<lang>-<pageId>-<revision>:<chapter>:<page>, a page of one
     version of a Wikipedia article. Its words are not on this site: the
     share page asks the site's relay for that version and cuts the page
     from it, as the practice page does. */
  wk: "wikipedia",
  /* sg:<id>:<chapter>:<page>, a page of a song, its words from the
     songs' files (/data/songs/<n>.json), never from the link. */
  sg: "song",
  /* eb:<id>:<chapter>:<page>, a page of an article of the 1911
     encyclopedia, its words from the encyclopedia's files
     (/data/eb1911/a/<n>.json), never from the link (release 264). */
  eb: "encyclopedia",
  /* st:<id> a self-talk line, ft:<id> a fact, their words from their
     kind's files (/data/self-talk/<n>.json, /data/facts/<n>.json). */
  st: "selftalk",
  ft: "fact",
  /* rh:<id>:<chapter>:<page> and tw:<id>:<chapter>:<page>, a rhyme and a
     tongue twister, their words from their kinds' files
     (/data/rhymes/<n>.json, /data/twisters/<n>.json), never from the link. */
  rh: "rhyme",
  tw: "twister",
  /* lt:<id> a letter, my:<id> a myth (release 262), their words from
     their kinds' files (/data/correspondence/<n>.json, /data/myths/<n>.json). */
  lt: "correspondence",
  my: "myth",
  /* rc:<id>, a recipe (release 263), its words from its chapter's file
     (/data/recipes/<n>.json, the chapter its id begins with), never
     from the link. */
  rc: "recipe",
};

/* Eyebrow line on a content card, per resolved kind. */
export const KIND_EYEBROW = {
  quote: "QUOTE",
  idiom: "IDIOM",
  poem: "POEM",
  parable: "PARABLE",
  book: "FROM THE LIBRARY",
  story: "SHORT STORY",
  speech: "SPEECH",
  lesson: "LESSON",
  challenge: "CHALLENGE",
  drill: "DRILL",
  wikipedia: "WIKIPEDIA",
  song: "SONG",
  encyclopedia: "1911 ENCYCLOPEDIA",
  selftalk: "SELF-TALK",
  fact: "FACT",
  rhyme: "RHYME",
  twister: "TONGUE TWISTER",
  correspondence: "LETTER",
  myth: "MYTH",
  recipe: "RECIPE",
};

/* Seconds -> the string the result row shows. 90 -> "1:30", 45 -> "45s". */
export function durationLabel(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}
