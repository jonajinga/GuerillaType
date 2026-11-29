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
  /* 2026-11-01: more languages (plans/parity.md, section 3). */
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
  /* st:<id> a self-talk line, ft:<id> a fact, their words from their
     kind's files (/data/self-talk/<n>.json, /data/facts/<n>.json). */
  st: "selftalk",
  ft: "fact",
  /* rh:<id>:<chapter>:<page> and tw:<id>:<chapter>:<page>, a rhyme and a
     tongue twister, their words from their kinds' files
     (/data/rhymes/<n>.json, /data/twisters/<n>.json), never from the link. */
  rh: "rhyme",
  tw: "twister",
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
  selftalk: "SELF-TALK",
  fact: "FACT",
  rhyme: "RHYME",
  twister: "TONGUE TWISTER",
};

/* Accuracy bands for the Free-plan result grid. A pre-rendered card
   cannot carry "96.4%", so it carries the band the number falls in.
   Order matters: BANDS is iterated low to high by bandFor(). */
export const BANDS = {
  u80: "under 80%",
  80: "80 to 89%",
  90: "90 to 94%",
  95: "95 to 97%",
  98: "98 to 99%",
  100: "100%",
};

export const BAND_IDS = ["u80", "80", "90", "95", "98", "100"];

/* accuracy (0-100) -> band id. Anything not a finite number lands in
   the lowest band rather than throwing, because this runs in a request
   path in Phase D2. */
export function bandFor(acc) {
  const a = Number(acc);
  if (!Number.isFinite(a)) return "u80";
  if (a >= 100) return "100";
  if (a >= 98) return "98";
  if (a >= 95) return "95";
  if (a >= 90) return "90";
  if (a >= 80) return "80";
  return "u80";
}

/* Seconds -> the string the result row shows. 90 -> "1:30", 45 -> "45s". */
export function durationLabel(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}
