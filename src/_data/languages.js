/* The language table. One entry per non-English typing language, and the
   only place a language's alphabet is written down: Eleventy exposes it
   as global data, scripts/build-lang-lists.mjs imports it to decide which
   characters a word may contain, and the gates import it to check the
   shipped lists against the same rule.

   letters   every lowercase letter a word in this language's lists may
             contain (NFC, no duplicates). Kept strict on purpose: a
             letter that is not in the language's own alphabet is how
             foreign names and loanword noise get filtered out, so it is
             only listed when the official alphabet includes it.
   marks     non-letter characters allowed INSIDE a word. Plain ASCII
             only (U+0027 apostrophe, U+002D hyphen), and only where the
             orthography cannot do without them.
   oneLetter the real one-letter words; every other single letter in a
             corpus is an initial, a list bullet or a clitic fragment.
   lists     ids of the word lists actually shipped in src/data/words/.
             Most languages have a 1k only: their corpus is too small for
             the tail of a 5k to be more than one-off words, and the build
             refuses to write one. Keep this field in step with what the
             build prints.
   source    where the counts came from and under what licence. The same
             facts are recorded in THIRD-PARTY-NOTICES.md.
   sources   lists ranked by a published frequency list instead of this
             language's Tatoeba counts, by id: wordfreq or FrequencyWords
             (CC BY-SA 4.0, allowed since 2026-11-02). Tatoeba still votes
             names out of them. Chosen where Tatoeba is too small for a
             stable list (notes/wordlist-sources.md, section 8).
   hidden    lists held back from the site: no source passes the bar in
             notes/wordlist-sources.md yet. The file stays in
             src/data/words/, but no picker, page, search, sitemap or
             count shows it, it is not published, and a saved setting
             that names it falls back to English 1k with a note.

   Most lists are derived from the Tatoeba sentence export for that
   language (CC BY 2.0 FR); `sources` names the exceptions. See the header of build-lang-lists.mjs for
   why Tatoeba and not a news corpus.

   script    "Latn", "Cyrl", "Grek", "Arab" or "Hebr". The typing fonts
             that draw each script are recorded in engine/typing-fonts.js
             (SCRIPT_BY_LANG and each family's `scripts` and `lacks`).
             Arabic and Hebrew script are written right to left; the
             registry marks their lists `dir: "rtl"` (RTL_SCRIPTS below)
             and the typing surface lays them out that way.

   Languages considered on 2026-11-01 and left out: Afrikaans,
   Irish, Welsh, Uzbek and Mongolian (too few Tatoeba
   sentences for 1,000 words seen three times; Slovenian, Albanian and
   Bosnian came in on 2026-11-09 from published frequency lists); Kabyle, Tatar, Kazakh,
   Kurdish and Turkmen (no word filter written with enough confidence,
   and for Tatar and Kazakh letters most typing fonts lack); Armenian and
   Georgian (no typing font draws them); the constructed languages other
   than Esperanto (little demand, and Toki Pona has too few words).
   Looked at again on 2026-11-09: Afrikaans, Breton, Kazakh and Armenian
   have under 15,000 words in FrequencyWords and too few Tatoeba
   sentences, and FrequencyWords' Georgian is Cyrillic subtitles decoded
   as Georgian, so none of them has a source that passes the bar yet;
   Malagasy has neither. */

import { tatoeba as tatoebaSource, wordfreq, frequencyWords } from "../../lib/word-sources.js";

const RETRIEVED = "2026-10-06";
// The languages added on 2026-11-01 were counted from the export of 2026-10-31.
const RETRIEVED_2 = "2026-11-01";
/* Ten languages were rebuilt on 2026-11-02, from the same export of
   2026-10-31, to take out words the audit found wrong (old German
   spellings, Romanian "in" for "în", typos; notes/wordlist-sources.md). */
const RETRIEVED_3 = "2026-11-02";
// Built from a published frequency list instead of Tatoeba counts.
const RETRIEVED_EXT = "2026-11-02";

/* The source records (what the list pages, /license/ and the practice
   credit line print) live in lib/word-sources.js, shared with the
   registry and the build. Tatoeba files are named by ISO 639-3 code, the
   site by ISO 639-1. */
const tatoeba = (iso3, retrieved = RETRIEVED) => tatoebaSource(iso3, retrieved);

// Vietnamese writes tone as a second diacritic on the vowel, which gives
// 12 vowels x 6 tones. Composing them here instead of typing 72 look-alike
// characters by hand keeps the set complete and provably NFC.
/* The 2026-11-09 languages: Slovenian from wordfreq, Albanian and
   Bosnian from FrequencyWords, and the right-to-left languages from
   wordfreq. Their Tatoeba exports (the export of 2026-11-07) only vote
   names out. */
const RETRIEVED_4 = "2026-11-09";

const VI_VOWELS = ["a", "ă", "â", "e", "ê", "i", "o", "ô", "ơ", "u", "ư", "y"];
const VI_TONES = [0, 0x300, 0x301, 0x309, 0x303, 0x323].map((cp) => (cp ? String.fromCodePoint(cp) : ""));
const VI_LETTERS =
  "bcdđghklmnpqrstvx" +
  VI_VOWELS.map((v) => VI_TONES.map((t) => (v + t).normalize("NFC")).join("")).join("");

export default [
  {
    code: "es", name: "Spanish", nativeName: "Español", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzáéíóúüñ",
    marks: "",
    oneLetter: ["a", "e", "o", "u", "y"],
    lists: ["es-1k", "es-5k"],
    source: tatoeba("spa"),
  },
  {
    code: "pt", name: "Portuguese", nativeName: "Português", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzáàâãçéêíóôõú",
    marks: "",
    oneLetter: ["a", "e", "o", "à", "é"],
    lists: ["pt-1k", "pt-5k"],
    source: tatoeba("por", RETRIEVED_3),
  },
  {
    code: "fr", name: "French", nativeName: "Français", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzàâæçéèêëîïôœùûüÿ",
    marks: "",
    oneLetter: ["a", "à", "y"],
    lists: ["fr-1k", "fr-5k"],
    source: tatoeba("fra"),
  },
  {
    code: "de", name: "German", nativeName: "Deutsch", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzäöüß",
    marks: "",
    oneLetter: [],
    lists: ["de-1k", "de-5k"],
    source: tatoeba("deu", RETRIEVED_3),
  },
  {
    // The Italian alphabet has 21 letters; j k w x y only occur in
    // loanwords and foreign names, so they stay out.
    code: "it", name: "Italian", nativeName: "Italiano", script: "Latn",
    letters: "abcdefghilmnopqrstuvzàèéìòóù",
    marks: "",
    oneLetter: ["a", "e", "è", "i", "o"],
    lists: ["it-1k", "it-5k"],
    source: tatoeba("ita", RETRIEVED_3),
  },
  {
    code: "nl", name: "Dutch", nativeName: "Nederlands", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzáäèéêëíïóöúü",
    marks: "",
    oneLetter: ["u"],
    lists: ["nl-1k", "nl-5k"],
    source: tatoeba("nld", RETRIEVED_3),
  },
  {
    // q v x are not Polish letters.
    code: "pl", name: "Polish", nativeName: "Polski", script: "Latn",
    letters: "aąbcćdeęfghijklłmnńoóprsśtuwyzźż",
    marks: "",
    oneLetter: ["a", "i", "o", "u", "w", "z"],
    lists: ["pl-1k", "pl-5k"],
    source: tatoeba("pol", RETRIEVED_3),
  },
  {
    code: "sv", name: "Swedish", nativeName: "Svenska", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzåäöé",
    marks: "",
    oneLetter: ["i", "å", "ö"],
    lists: ["sv-1k"],
    source: tatoeba("swe"),
  },
  {
    code: "da", name: "Danish", nativeName: "Dansk", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzæøåé",
    marks: "",
    oneLetter: ["i", "å", "ø"],
    lists: ["da-1k"],
    source: tatoeba("dan"),
  },
  {
    code: "no", name: "Norwegian Bokmål", nativeName: "Norsk bokmål", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzæøåéòóô",
    marks: "",
    oneLetter: ["i", "å"],
    lists: ["no-1k"],
    sources: { "no-1k": wordfreq("nb", RETRIEVED_EXT) },
    source: tatoeba("nob"),
  },
  {
    code: "fi", name: "Finnish", nativeName: "Suomi", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzåäöšž",
    marks: "",
    oneLetter: [],
    lists: ["fi-1k", "fi-5k"],
    source: tatoeba("fin"),
  },
  {
    code: "cs", name: "Czech", nativeName: "Čeština", script: "Latn",
    letters: "aábcčdďeéěfghiíjklmnňoópqrřsštťuúůvwxyýzž",
    marks: "",
    oneLetter: ["a", "i", "k", "o", "s", "u", "v", "z"],
    lists: ["cs-1k", "cs-5k"],
    sources: { "cs-5k": wordfreq("cs", RETRIEVED_EXT) },
    source: tatoeba("ces"),
  },
  {
    code: "hu", name: "Hungarian", nativeName: "Magyar", script: "Latn",
    letters: "aábcdeéfghiíjklmnoóöőpqrstuúüűvwxyz",
    marks: "",
    oneLetter: ["a", "ő", "s"],
    lists: ["hu-1k", "hu-5k"],
    source: tatoeba("hun"),
  },
  {
    // ș and ț are the comma-below letters (U+0219, U+021B). The build
    // folds the legacy cedilla forms onto them.
    code: "ro", name: "Romanian", nativeName: "Română", script: "Latn",
    letters: "aăâbcdefghiîjklmnopqrsștțuvwxyz",
    marks: "",
    oneLetter: ["a", "e", "o"],
    lists: ["ro-1k"],
    source: tatoeba("ron", RETRIEVED_3),
  },
  {
    // Dotted i and dotless ı are different letters; q w x are not Turkish.
    code: "tr", name: "Turkish", nativeName: "Türkçe", script: "Latn",
    letters: "abcçdefgğhıijklmnoöprsştuüvyzâîû",
    marks: "",
    oneLetter: ["o"],
    lists: ["tr-1k", "tr-5k"],
    source: tatoeba("tur", RETRIEVED_3),
  },
  {
    code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyz",
    marks: "",
    oneLetter: [],
    lists: ["id-1k"],
    source: tatoeba("ind"),
  },
  {
    // The hyphen is part of the spelling: it separates a consonant-final
    // prefix from a vowel-initial root (mag-aral) and joins reduplicated
    // words (araw-araw).
    code: "tl", name: "Tagalog", nativeName: "Tagalog", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzñ",
    marks: "-",
    oneLetter: ["o"],
    lists: ["tl-1k", "tl-5k"],
    hidden: ["tl-5k"],
    source: tatoeba("tgl"),
  },
  {
    // f j w z are not Vietnamese letters. Lists are per syllable, which
    // is how Vietnamese is spaced and typed.
    code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", script: "Latn",
    letters: VI_LETTERS,
    marks: "",
    oneLetter: ["à", "ạ", "ô", "ổ", "ở", "ừ", "y", "ý"],
    lists: ["vi-1k"],
    source: tatoeba("vie", RETRIEVED_3),
  },
  /* ---- Added 2026-11-01 (plans/parity.md, section 3): Latin script. ---- */
  {
    code: "lt", name: "Lithuanian", nativeName: "Lietuvių", script: "Latn",
    letters: "aąbcčdeęėfghiįyjklmnoprsštuųūvzž",
    marks: "",
    oneLetter: ["o", "į"],
    lists: ["lt-1k", "lt-5k"],
    source: tatoeba("lit", RETRIEVED_3),
  },
  {
    code: "lv", name: "Latvian", nativeName: "Latviešu", script: "Latn",
    letters: "aābcčdeēfgģhiījkķlļmnņoprsštuūvzž",
    marks: "",
    oneLetter: [],
    lists: ["lv-1k"],
    sources: { "lv-1k": wordfreq("lv", RETRIEVED_EXT) },
    source: tatoeba("lvs", RETRIEVED_2),
  },
  {
    // c q w x y only occur in foreign names and loanwords.
    code: "et", name: "Estonian", nativeName: "Eesti", script: "Latn",
    letters: "abdefghijklmnoprsšzžtuvõäöü",
    marks: "",
    oneLetter: [],
    lists: ["et-1k"],
    sources: { "et-1k": frequencyWords("et", RETRIEVED_EXT) },
    source: tatoeba("est", RETRIEVED_2),
  },
  {
    code: "sk", name: "Slovak", nativeName: "Slovenčina", script: "Latn",
    letters: "aáäbcčdďeéfghiíjklĺľmnňoóôpqrŕsštťuúvwxyýzž",
    marks: "",
    oneLetter: ["a", "i", "k", "o", "s", "u", "v", "z"],
    lists: ["sk-1k"],
    source: tatoeba("slk", RETRIEVED_2),
  },
  {
    code: "hr", name: "Croatian", nativeName: "Hrvatski", script: "Latn",
    letters: "abcčćdđefghijklmnoprsštuvzž",
    marks: "",
    oneLetter: ["a", "i", "k", "o", "s", "u"],
    lists: ["hr-1k"],
    sources: { "hr-1k": frequencyWords("hr", RETRIEVED_EXT) },
    source: tatoeba("hrv", RETRIEVED_2),
  },
  {
    // l·l is written with a middle dot, which no list may hold, so the
    // build drops those words (col·legi) rather than split them.
    code: "ca", name: "Catalan", nativeName: "Català", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzàçèéíïòóúü",
    marks: "",
    oneLetter: ["a", "i", "o"],
    lists: ["ca-1k"],
    sources: { "ca-1k": wordfreq("ca", RETRIEVED_EXT) },
    source: tatoeba("cat", RETRIEVED_2),
  },
  {
    // The Galician alphabet has 23 letters; j k w y are for loanwords.
    code: "gl", name: "Galician", nativeName: "Galego", script: "Latn",
    letters: "abcdefghilmnñopqrstuvxzáéíóúü",
    marks: "",
    oneLetter: ["a", "e", "o", "á", "ó"],
    lists: ["gl-1k"],
    sources: { "gl-1k": frequencyWords("gl", RETRIEVED_EXT) },
    source: tatoeba("glg", RETRIEVED_2),
  },
  {
    // c q v w y only occur in loanwords and names.
    code: "eu", name: "Basque", nativeName: "Euskara", script: "Latn",
    letters: "abdefghijklmnñoprstuxz",
    marks: "",
    oneLetter: [],
    lists: ["eu-1k"],
    sources: { "eu-1k": frequencyWords("eu", RETRIEVED_EXT) },
    source: tatoeba("eus", RETRIEVED_2),
  },
  {
    code: "oc", name: "Occitan", nativeName: "Occitan", script: "Latn",
    letters: "abcdefghijlmnopqrstuvxzàáçèéíïòóúü",
    marks: "",
    oneLetter: ["a", "e", "o", "i"],
    lists: ["oc-1k"],
    source: tatoeba("oci", RETRIEVED_2),
  },
  {
    code: "is", name: "Icelandic", nativeName: "Íslenska", script: "Latn",
    letters: "aábdðeéfghiíjklmnoóprstuúvxyýþæö",
    marks: "",
    oneLetter: ["á", "í"],
    lists: ["is-1k"],
    sources: { "is-1k": wordfreq("is", RETRIEVED_EXT) },
    source: tatoeba("isl", RETRIEVED_2),
  },
  {
    code: "nn", name: "Norwegian Nynorsk", nativeName: "Norsk nynorsk", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzæøåéêòóô",
    marks: "",
    oneLetter: ["i", "å"],
    lists: ["nn-1k"],
    hidden: ["nn-1k"],
    source: tatoeba("nno", RETRIEVED_2),
  },
  {
    // Dotted i and dotless ı are different letters, as in Turkish, and the
    // build lowercases with the Azerbaijani rules.
    code: "az", name: "Azerbaijani", nativeName: "Azərbaycanca", script: "Latn",
    letters: "abcçdeəfgğhxıijkqlmnoöprsştuüvyz",
    marks: "",
    oneLetter: ["o"],
    lists: ["az-1k"],
    hidden: ["az-1k"],
    source: tatoeba("aze", RETRIEVED_2),
  },
  {
    code: "ms", name: "Malay", nativeName: "Bahasa Melayu", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyz",
    marks: "",
    oneLetter: [],
    lists: ["ms-1k"],
    sources: { "ms-1k": wordfreq("ms", RETRIEVED_EXT) },
    source: tatoeba("zsm", RETRIEVED_2),
  },
  {
    code: "sw", name: "Swahili", nativeName: "Kiswahili", script: "Latn",
    letters: "abcdefghijklmnoprstuvwyz",
    marks: "",
    oneLetter: [],
    lists: ["sw-1k"],
    hidden: ["sw-1k"],
    source: tatoeba("swh", RETRIEVED_2),
  },
  {
    code: "eo", name: "Esperanto", nativeName: "Esperanto", script: "Latn",
    letters: "abcĉdefgĝhĥijĵklmnoprsŝtuŭvz",
    marks: "",
    oneLetter: [],
    lists: ["eo-1k", "eo-5k"],
    source: tatoeba("epo", RETRIEVED_2),
  },
  {
    // The classical letters, with u and v told apart as most modern
    // editions do. j, the macrons (ā ē ī ō ū) and the ligatures æ and œ
    // are left out: Tatoeba writes them in a minority of sentences, and
    // keeping them would count one word under two spellings.
    code: "la", name: "Latin", nativeName: "Latina", script: "Latn",
    letters: "abcdefghiklmnopqrstuvxyz",
    marks: "",
    oneLetter: ["a", "e"],
    lists: ["la-1k", "la-5k"],
    hidden: ["la-5k"],
    source: tatoeba("lat", RETRIEVED_2),
  },
  /* ---- Added 2026-11-09 (plans/parity.md, section 3): Latin script. ---- */
  {
    // q w x y only occur in foreign names. r carries a syllable (vrt, smrt).
    code: "sl", name: "Slovenian", nativeName: "Slovenščina", script: "Latn",
    letters: "abcčdefghijklmnoprsštuvzž",
    marks: "",
    oneLetter: ["a", "h", "i", "k", "o", "s", "v", "z"],
    lists: ["sl-1k", "sl-5k"],
    sources: { "sl-1k": wordfreq("sl", RETRIEVED_4), "sl-5k": wordfreq("sl", RETRIEVED_4) },
    source: tatoeba("slv", RETRIEVED_4),
  },
  {
    // The digraphs (dh, gj, ll, nj, rr, sh, th, xh, zh) are typed as two
    // letters; w is not Albanian.
    code: "sq", name: "Albanian", nativeName: "Shqip", script: "Latn",
    letters: "abcçdeëfghijklmnopqrstuvxyz",
    marks: "",
    oneLetter: ["a", "e", "i", "o", "u"],
    lists: ["sq-1k"],
    sources: { "sq-1k": frequencyWords("sq", RETRIEVED_4) },
    source: tatoeba("sqi", RETRIEVED_4),
  },
  {
    // Gaj's Latin alphabet, as Croatian.
    code: "bs", name: "Bosnian", nativeName: "Bosanski", script: "Latn",
    letters: "abcčćdđefghijklmnoprsštuvzž",
    marks: "",
    oneLetter: ["a", "i", "k", "o", "s", "u"],
    lists: ["bs-1k"],
    sources: { "bs-1k": frequencyWords("bs", RETRIEVED_4) },
    source: tatoeba("bos", RETRIEVED_4),
  },
  /* ---- Cyrillic. ---- */
  {
    code: "ru", name: "Russian", nativeName: "Русский", script: "Cyrl",
    letters: "абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
    marks: "",
    oneLetter: ["а", "в", "и", "к", "о", "с", "у", "я"],
    lists: ["ru-1k", "ru-5k"],
    source: tatoeba("rus"),
  },
  {
    // The apostrophe is a spelling mark in Ukrainian (п'ять, м'який).
    code: "uk", name: "Ukrainian", nativeName: "Українська", script: "Cyrl",
    letters: "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя",
    marks: "'",
    oneLetter: ["а", "в", "з", "і", "й", "о", "у", "я", "є"],
    lists: ["uk-1k", "uk-5k"],
    source: tatoeba("ukr", RETRIEVED_3),
  },
  /* Added 2026-11-01. */
  {
    // ѝ (her) is left out: the standard Bulgarian keyboard has no key for it.
    code: "bg", name: "Bulgarian", nativeName: "Български", script: "Cyrl",
    letters: "абвгдежзийклмнопрстуфхцчшщъьюя",
    marks: "",
    oneLetter: ["а", "в", "и", "с", "у"],
    lists: ["bg-1k"],
    source: tatoeba("bul", RETRIEVED_2),
  },
  {
    // Cyrillic, the official script. Tatoeba's Serbian is half Latin; those
    // sentences are not transliterated, so only the Cyrillic half counts.
    code: "sr", name: "Serbian", nativeName: "Српски", script: "Cyrl",
    letters: "абвгдђежзијклљмнњопрстћуфхцчџш",
    marks: "",
    oneLetter: ["а", "и", "к", "о", "с", "у"],
    lists: ["sr-1k"],
    source: tatoeba("srp", RETRIEVED_2),
  },
  {
    // ѐ and ѝ, accented to tell homographs apart, are left out for the same
    // reason as Bulgarian ѝ.
    code: "mk", name: "Macedonian", nativeName: "Македонски", script: "Cyrl",
    letters: "абвгдѓежзѕијклљмнњопрстќуфхцчџш",
    marks: "",
    oneLetter: ["а", "в", "е", "и", "о", "с", "у"],
    lists: ["mk-1k", "mk-5k"],
    sources: { "mk-5k": wordfreq("mk", RETRIEVED_EXT) },
    source: tatoeba("mkd", RETRIEVED_2),
  },
  {
    // The apostrophe is a spelling mark, as in Ukrainian (сям'я, з'ява).
    code: "be", name: "Belarusian", nativeName: "Беларуская", script: "Cyrl",
    letters: "абвгдеёжзійклмнопрстуўфхцчшыьэюя",
    marks: "'",
    oneLetter: ["а", "з", "і", "у", "ў"],
    lists: ["be-1k"],
    hidden: ["be-1k"],
    source: tatoeba("bel", RETRIEVED_2),
  },
  /* ---- Greek (added 2026-11-01). ---- */
  {
    // Monotonic Greek, as typed today: one accent (tonos), the diaeresis,
    // and final sigma ς as its own letter.
    code: "el", name: "Greek", nativeName: "Ελληνικά", script: "Grek",
    letters: "αβγδεζηθικλμνξοπρσςτυφχψωάέήίόύώϊϋΐΰ",
    marks: "",
    oneLetter: ["η", "ή", "ο"],
    lists: ["el-1k"],
    source: tatoeba("ell", RETRIEVED_2),
  },
  /* ---- Right to left (added 2026-11-09). Abjads: short vowels are not
     written, so the vowel rule of the build does not apply, and there is
     no capital letter to vote names out with, so names were taken out by
     reading each list. Diacritics (harakat, niqqud) and the tatweel are
     not letters here: everyday text leaves them out. ---- */
  {
    // The hamza seats (أ إ آ ؤ ئ ء), ta marbuta and alif maqsura are
    // letters of their own with their own keys.
    code: "ar", name: "Arabic", nativeName: "العربية", script: "Arab",
    letters: "ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي",
    marks: "",
    oneLetter: [],
    lists: ["ar-1k"],
    /* Held for release 29, with right-to-left typing (TODO.md, section 00). */
    hidden: ["ar-1k"],
    sources: { "ar-1k": wordfreq("ar", RETRIEVED_4) },
    source: tatoeba("ara", RETRIEVED_4),
  },
  {
    // The 22 letters and the five final forms, without niqqud.
    code: "he", name: "Hebrew", nativeName: "עברית", script: "Hebr",
    letters: "אבגדהוזחטיכךלמםנןסעפףצץקרשת",
    marks: "",
    oneLetter: [],
    lists: ["he-1k"],
    /* Held for release 29, with right-to-left typing (TODO.md, section 00). */
    hidden: ["he-1k"],
    sources: { "he-1k": wordfreq("he", RETRIEVED_4) },
    source: tatoeba("heb", RETRIEVED_4),
  },
  {
    // Persian keh and yeh (ک ی), not the Arabic forms, which the build
    // folds onto them. A word written with the zero-width non-joiner
    // (می‌شود) is left out: the character is invisible on screen.
    code: "fa", name: "Persian", nativeName: "فارسی", script: "Arab",
    letters: "ءآأؤئابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی",
    marks: "",
    oneLetter: [],
    lists: ["fa-1k"],
    /* Held for release 29, with right-to-left typing (TODO.md, section 00). */
    hidden: ["fa-1k"],
    sources: { "fa-1k": wordfreq("fa", RETRIEVED_4) },
    source: tatoeba("pes", RETRIEVED_4),
  },
  {
    // Urdu heh goal and do-chashmi heh (ہ ھ) and bari yeh (ے) are their
    // own letters; the Arabic heh, keh and yeh are folded onto Urdu's.
    // ۂ, ۓ and أ are left out: the Urdu keyboard has no key for them
    // (they are typed as a letter and a hamza mark, two characters).
    code: "ur", name: "Urdu", nativeName: "اردو", script: "Arab",
    letters: "ءآؤئابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھیے",
    marks: "",
    oneLetter: [],
    lists: ["ur-1k"],
    /* Held for release 29, with right-to-left typing (TODO.md, section 00). */
    hidden: ["ur-1k"],
    sources: { "ur-1k": wordfreq("ur", RETRIEVED_4) },
    source: tatoeba("urd", RETRIEVED_4),
  },
];
