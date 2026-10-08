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
             Six languages have a 1k only: their corpus is too small for
             the tail of a 5k to be more than one-off words, and the build
             refuses to write one. Keep this field in step with what the
             build prints.
   source    where the counts came from and under what licence. The same
             facts are recorded in THIRD-PARTY-NOTICES.md.

   Every list is derived from the Tatoeba sentence export for that
   language (CC BY 2.0 FR). See the header of build-lang-lists.mjs for
   why Tatoeba and not a news corpus. */

const RETRIEVED = "2026-10-06";
const LICENCE_URL = "https://tatoeba.org/en/downloads";
/* The licence deed itself, and the project home. CC BY asks reusers to
   name the authors, link the licence and say the work was changed, and
   Tatoeba's licensing FAQ asks for a link to tatoeba.org and the licence
   name; wordlist-detail.njk prints all of that from these fields. */
const LICENCE_TEXT_URL = "https://creativecommons.org/licenses/by/2.0/fr/";
const TATOEBA_URL = "https://tatoeba.org";

// Tatoeba files are named by ISO 639-3 code, the site by ISO 639-1.
function tatoeba(iso3) {
  return {
    name: `Tatoeba sentence export: ${iso3}_sentences.tsv.bz2`,
    url: `https://downloads.tatoeba.org/exports/per_language/${iso3}/${iso3}_sentences.tsv.bz2`,
    licence: "CC BY 2.0 FR",
    licenceUrl: LICENCE_URL,
    licenceTextUrl: LICENCE_TEXT_URL,
    homeUrl: TATOEBA_URL,
    attribution: "the contributors of Tatoeba",
    retrieved: RETRIEVED,
  };
}

// Vietnamese writes tone as a second diacritic on the vowel, which gives
// 12 vowels x 6 tones. Composing them here instead of typing 72 look-alike
// characters by hand keeps the set complete and provably NFC.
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
    source: tatoeba("por"),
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
    source: tatoeba("deu"),
  },
  {
    // The Italian alphabet has 21 letters; j k w x y only occur in
    // loanwords and foreign names, so they stay out.
    code: "it", name: "Italian", nativeName: "Italiano", script: "Latn",
    letters: "abcdefghilmnopqrstuvzàèéìòóù",
    marks: "",
    oneLetter: ["a", "e", "è", "i", "o"],
    lists: ["it-1k", "it-5k"],
    source: tatoeba("ita"),
  },
  {
    code: "nl", name: "Dutch", nativeName: "Nederlands", script: "Latn",
    letters: "abcdefghijklmnopqrstuvwxyzáäèéêëíïóöúü",
    marks: "",
    oneLetter: ["u"],
    lists: ["nl-1k", "nl-5k"],
    source: tatoeba("nld"),
  },
  {
    // q v x are not Polish letters.
    code: "pl", name: "Polish", nativeName: "Polski", script: "Latn",
    letters: "aąbcćdeęfghijklłmnńoóprsśtuwyzźż",
    marks: "",
    oneLetter: ["a", "i", "o", "u", "w", "z"],
    lists: ["pl-1k", "pl-5k"],
    source: tatoeba("pol"),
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
    source: tatoeba("ron"),
  },
  {
    // Dotted i and dotless ı are different letters; q w x are not Turkish.
    code: "tr", name: "Turkish", nativeName: "Türkçe", script: "Latn",
    letters: "abcçdefgğhıijklmnoöprsştuüvyzâîû",
    marks: "",
    oneLetter: ["o"],
    lists: ["tr-1k", "tr-5k"],
    source: tatoeba("tur"),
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
    source: tatoeba("vie"),
  },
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
    source: tatoeba("ukr"),
  },
];
