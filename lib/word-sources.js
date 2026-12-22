/* Where word lists come from: one record per source, used by the
   language table (src/_data/languages.js), the registry
   (src/_data/wordlists.js), the build (scripts/build-lang-lists.mjs) and
   the gate (scripts/check-word-lists.mjs), so a list's credit is written
   in one place. The list pages, /wordlists/, the practice page's credit
   line and /license/ print these fields.

   Every record has: type, name, url (the file or page the words came
   from), homeUrl, licence, licenceUrl (where the source states it),
   licenceTextUrl (the licence deed), attribution (whom to credit),
   retrieved (the date it was read).

   ShareAlike (CC BY-SA) word data is allowed, with credit, since the
   owner's decision of 2026-11-02 (notes/wordlist-sources.md). A list made
   from it is CC BY-SA itself: the build writes its licence and credit
   into the list's own JSON file ({ licence, ..., words }), and nothing
   else (another list, code) is made from it, but for English, every
   word (EVERY_WORD, below), which the owner asked to hold English 20k
   and 50k and which is CC BY-SA itself. */

const BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";

/* Tatoeba sentence exports (CC BY 2.0 FR). Files are named by ISO 639-3
   code. Tatoeba's licensing FAQ asks for a link to tatoeba.org and the
   licence name; CC BY asks reusers to name the authors, link the licence
   and say the work was changed. */
export function tatoeba(iso3, retrieved) {
  return {
    type: "tatoeba",
    name: `Tatoeba sentence export: ${iso3}_sentences.tsv.bz2`,
    url: `https://downloads.tatoeba.org/exports/per_language/${iso3}/${iso3}_sentences.tsv.bz2`,
    licence: "CC BY 2.0 FR",
    licenceUrl: "https://tatoeba.org/en/downloads",
    licenceTextUrl: "https://creativecommons.org/licenses/by/2.0/fr/",
    homeUrl: "https://tatoeba.org",
    attribution: "the contributors of Tatoeba",
    retrieved,
  };
}

/* wordfreq 3.1.1 by Robyn Speer: word frequencies blended from up to
   eight kinds of text, data CC BY-SA 4.0. Its README ("License") asks
   that the SUBTLEX authors be credited and that SUBTLEX stay clearly
   free, that Google Books Ngram be acknowledged with a link, and that
   OpenSubtitles be credited; `includes` says all of that, and the list
   pages print it. `lang` is wordfreq's own code (nb, fil); `said` names the
   language in words for the list's page, where a code says nothing. */
const LANGUAGE_NAMES = new Intl.DisplayNames(["en"], { type: "language" });
export const WORDFREQ_VERSION = "3.1.1";
export function wordfreq(lang, retrieved) {
  return {
    type: "wordfreq",
    lang,
    name: `wordfreq ${WORDFREQ_VERSION}, language "${lang}"`,
    said: `version ${WORDFREQ_VERSION}, ${LANGUAGE_NAMES.of(lang)}`,
    url: "https://github.com/rspeer/wordfreq",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://github.com/rspeer/wordfreq#license",
    licenceTextUrl: BY_SA_4,
    homeUrl: "https://github.com/rspeer/wordfreq",
    attribution: "Robyn Speer",
    includes: lang === "en"
      ? "Wikipedia, subtitles from OpenSubtitles and from SUBTLEX-US and SUBTLEX-UK (by Marc Brysbaert and colleagues, freely available data), news, books from Google Books Ngram (books.google.com/ngrams), web text, Twitter and Reddit"
      : "Wikipedia, subtitles from OpenSubtitles, web text and, depending on the language, news, Twitter and Reddit",
    retrieved,
  };
}

/* Hermit Dave's FrequencyWords: word counts from the OpenSubtitles 2018
   corpus (OPUS), content CC BY-SA 4.0. Pinned to one commit so a rebuild
   reads the same file. OPUS asks that OpenSubtitles.org be credited. */
export const FREQUENCYWORDS_COMMIT = "525f9b560de45753a5ea01069454e72e9aa541c6";
export function frequencyWords(lang, retrieved) {
  return {
    type: "frequencywords",
    lang,
    name: `FrequencyWords, OpenSubtitles 2018: ${lang}_50k.txt`,
    url: `https://github.com/hermitdave/FrequencyWords/blob/${FREQUENCYWORDS_COMMIT}/content/2018/${lang}/${lang}_50k.txt`,
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://github.com/hermitdave/FrequencyWords#license",
    licenceTextUrl: BY_SA_4,
    homeUrl: "https://github.com/hermitdave/FrequencyWords",
    attribution: "Hermit Dave",
    includes: "subtitles from OpenSubtitles.org, through the OpenSubtitles 2018 collection at OPUS",
    retrieved,
  };
}

/* The misspellings list: most of its words are in Wikipedia's article
   "Commonly misspelled English words" (text CC BY-SA 4.0). */
export const WIKIPEDIA_MISSPELLED = {
  type: "wikipedia",
  name: "Wikipedia: Commonly misspelled English words",
  url: "https://en.wikipedia.org/wiki/Commonly_misspelled_English_words",
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://en.wikipedia.org/wiki/Wikipedia:Copyrights",
  licenceTextUrl: BY_SA_4,
  homeUrl: "https://en.wikipedia.org/wiki/Commonly_misspelled_English_words",
  attribution: "Wikipedia contributors",
  retrieved: "2026-11-02",
};

/* Webster's Revised Unabridged Dictionary (1913), public domain, from
   the plain text of Project Gutenberg ebook 29765 (release 90,
   scripts/import-webster.mjs): the headwords of Uncommon words, Long
   words and the field lists. The modern check that keeps 1913's
   spellings out reads the library's Standard Ebooks editions (CC0). */
export const WEBSTER_1913 = {
  type: "webster",
  name: "Webster's Revised Unabridged Dictionary (1913), Project Gutenberg ebook #29765",
  url: "https://www.gutenberg.org/ebooks/29765",
  licence: "Public domain",
  licenceUrl: "https://www.gutenberg.org/policy/permission.html",
  licenceTextUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  homeUrl: "https://www.gutenberg.org/ebooks/29765",
  attribution: "the editors of the 1913 edition, by way of Project Gutenberg",
  includes: "the library's Standard Ebooks editions, which decide which spellings are modern",
  retrieved: "2026-11-17",
};

/* English, every word (release 90, scripts/import-webster.mjs): the
   union of the Webster headwords that pass the modern check, the words
   of English 1k to 50k and advanced, and the plain inflections of all of
   them that pass the same check. The owner asked for English 20k and 50k
   in it (17 November 2026); they are wordfreq's, under CC BY-SA 4.0, so
   this one list is made from ShareAlike data and is shared under CC
   BY-SA 4.0 itself, its licence in its own file as for 20k and 50k.
   `parts` are the three sources it credits: Webster's (public domain),
   wordfreq (CC BY-SA 4.0) and Tatoeba (CC BY 2.0 FR, English 1k to 10k). */
export const EVERY_WORD = {
  type: "every",
  name: "Webster's Revised Unabridged Dictionary (1913), with English 1k to 50k and advanced",
  url: "https://www.gutenberg.org/ebooks/29765",
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://github.com/rspeer/wordfreq#license",
  licenceTextUrl: BY_SA_4,
  homeUrl: "https://www.gutenberg.org/ebooks/29765",
  attribution: "the editors of Webster's 1913 by way of Project Gutenberg, Robyn Speer (wordfreq) and the contributors of Tatoeba",
  note: "A changed work: GuerillaType joined these words from its sources, filtered them and put them in alphabetical order. Shared under the same license.",
  parts: [WEBSTER_1913, wordfreq("en", "2026-11-02"), tatoeba("eng", "2026-11-02")],
  retrieved: "2026-11-17",
};

/* Wikidata (plans/word-lists.md, phase 1): the themed lists take the
   names Wikidata gives its items in each language. Wikidata's structured
   data, labels included, is dedicated to the public domain under CC0 1.0
   (https://www.wikidata.org/wiki/Wikidata:Licensing), so these lists are
   CC0 like the project's own work and need no credit; the site gives one
   anyway. `snapshot` is the dated file in scripts/wordlists/snapshots/ the
   list was built from (scripts/wordlists/build-themes.mjs). */
export function wikidata(retrieved, snapshot) {
  return {
    type: "wikidata",
    name: `Wikidata, from the query service (${snapshot})`,
    url: "https://query.wikidata.org/",
    licence: "CC0 1.0",
    licenceUrl: "https://www.wikidata.org/wiki/Wikidata:Licensing",
    licenceTextUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    homeUrl: "https://www.wikidata.org",
    attribution: "the contributors of Wikidata",
    snapshot,
    retrieved,
  };
}

/* True for a source whose licence passes ShareAlike on to the list. */
export const isShareAlike = (source) => !!source && /\bBY-SA\b/.test(source.licence || "");

/* The JSON a list is published as: a plain array, or, for a list under
   ShareAlike, the array with its licence and credit beside it. */
export function listFile(words, source) {
  if (!isShareAlike(source)) return words;
  return {
    licence: source.licence,
    licenceUrl: source.licenceTextUrl,
    source: source.name,
    sourceUrl: source.url,
    attribution: source.attribution,
    note: source.note || "A changed work: GuerillaType filtered and ranked these words. Shared under the same license.",
    words,
  };
}

/* The words of a list file in either shape. */
export const wordsOf = (json) => (Array.isArray(json) ? json : (json && Array.isArray(json.words) ? json.words : []));
