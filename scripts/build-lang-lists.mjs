/* Build the per-language frequency word lists (src/data/words/<code>-1k.json
   and <code>-5k.json) from the Tatoeba sentence exports.

     node scripts/build-lang-lists.mjs            rebuild every language
     node scripts/build-lang-lists.mjs es fr      rebuild a subset
     node scripts/build-lang-lists.mjs --inspect  also write a per-word TSV
                                                  (kept and dropped, with the
                                                  reason) next to the cache

   WHY TATOEBA
   The lists ship with the site under their own licence, so the source has to be
   public domain, CC0, CC BY or permissively licensed, and the licence has
   to be one we could read for ourselves. Tatoeba states it on its download
   page: "These files are released under CC BY 2.0 FR."
   (https://tatoeba.org/en/downloads). The Leipzig Corpora Collection would
   give larger news corpora, but its site sits behind a bot check, so its
   terms could not be read first-hand when this was written (2026-10-06),
   and the CLARIN catalogue lists several of its corpora as CC BY-NC 4.0.
   Until a person has read and recorded those terms it stays out.
   Never swap in another typing site's data (GPL-3.0), or any list under a
   NonCommercial, NoDerivatives or GPL-family licence. ShareAlike word
   data (CC BY-SA) has been allowed, with credit, since the owner's
   decision of 2026-11-02 (notes/wordlist-sources.md); a list built from
   it is CC BY-SA itself and carries that licence in its own JSON file.

   Tatoeba is short everyday sentences written by volunteers, which suits a
   typing tutor better than news prose: the top of every list is the
   conversational core of the language. The price is size. A few languages
   have under 50,000 sentences, and their 5k tail is made of words seen only
   a handful of times, so a 5k list is only written when its last word still
   clears MIN_COUNT_5K.

   The exports are regenerated every Saturday. Downloads are cached in
   .cache/lang-corpora/ (gitignored, never commit them) and reused, so the
   output is reproducible for as long as the cache is kept. Delete a cached
   file to pull a newer export; expect the tail of the lists to move a
   little when you do. LANG_CORPORA_DIR points the cache somewhere else,
   for example a folder of downloads kept outside the repository.

   Rebuild only the languages you mean to change (name them on the command
   line). The first twenty were counted from the export of 2026-10-03 and
   the languages added on 2026-11-01 from the export of 2026-10-31; ten of
   the first twenty (de it nl pl pt ro tr vi uk, and lt) were rebuilt on
   2026-11-02 from the export of 2026-10-31 to apply the audit's stoplists.
   A full rebuild from a newer export moves the tail of every list.

   WHY WORDS ARE RANKED BY CONTEXTS, NOT RAW COUNTS
   Tatoeba has contributors who add one sentence pattern tens of thousands
   of times with a slot changed ("Va a costruire scuole in Marocco", then
   every building and every country). By raw count that put "costruire" and
   "nazionalita" in the Italian top 60. So a word scores one point per
   distinct (previous word, word, next word) triple it appears in: a
   pattern repeated 40,000 times is worth a few dozen points, while a
   genuinely common word turns up between thousands of different
   neighbours and keeps its rank. The counts printed and the MIN_COUNT
   thresholds below are these context counts.

   WHY EACH FILTER EXISTS
   - Alphabet. A word must be spelled entirely with the language's own
     `letters` and `marks` from src/_data/languages.js. This one rule
     removes digits, other scripts, mis-tagged sentences in other
     languages, and most foreign names, and it guarantees a learner on
     that keyboard layout can type every word.
   - NFC and folding. Contributors type the same letter in several ways
     (decomposed accents, Romanian cedilla s and t, typographic
     apostrophes). Without folding, one word is counted as two and the
     odd-looking twin leaks into the list.
   - Locale lowercasing. Turkish and Azerbaijani lowercase I to dotless i
     and dotted capital I to i. The default mapping would silently turn
     half their vocabulary into words that do not exist.
   - Middle dot. Catalan writes l·l inside words (col·legi) and Occitan
     n·h and s·h. The dot is not one of the ASCII marks a list may hold,
     so a word that contains one is dropped whole, rather than split into
     halves that are not words.
   - Proper nouns. A word that is capitalised in the middle of a sentence
     most of the time is a name, a place or a brand. Only mid-sentence
     occurrences vote, because the first word of every sentence is
     capitalised whatever it is. German capitalises every noun, so the
     vote is switched off there and a stoplist does the job instead. Month
     and weekday names that a language capitalises are kept on purpose
     (`keep`): they are vocabulary, not names.
   - Apostrophes. In French and Italian the part before an apostrophe is
     an elided clitic (l, d, qu, dell): a fragment nobody types on its
     own, so it is dropped and the word after it is counted. In Ukrainian
     the apostrophe is a spelling mark and stays. Everywhere else it marks
     a suffix glued to a name (Turkish), a contraction or a foreign
     possessive, and the whole token is dropped.
   - Hyphens. Splitting a hyphenated token is only safe where both halves
     are words. French inversion (voulez-vous) and Indonesian reduplication
     (anak-anak) are, so they are split. Portuguese and Romanian clitics,
     and Russian and Ukrainian particles, leave stems that are not words
     (faze, intr, nibud), so there the token is dropped. Tagalog spelling
     needs the hyphen, so it is kept as a mark.
   - One-letter tokens are initials, list bullets and fragments, except the
     few real one-letter words listed per language.
   - Vowel. A token with no vowel is an abbreviation or an interjection
     (km, hmm, pst). Czech, Slovak, Croatian, Serbian and Macedonian are
     allowed r (and Czech and Slovak l) as syllable nuclei (krk, vlk, срце),
     and Bulgarian ъ, which is a vowel there (съм, път).
   - Stoplists. Whatever the rules cannot see: fragments left by
     elision, English leaking in through quoted titles, names the vote
     misses, and a short list of slurs that have no place in a drill. They
     live in this file so the output never depends on hand edits to the
     JSON. */

import { BLOCKED_INTL, BLOCKED_EN } from "../src/assets/js/engine/wordfilter.js";
import { BLOCKED_BY_LANG } from "../src/assets/js/engine/wordfilter-langs.js";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import languages from "../src/_data/languages.js";
import { tatoeba as tatoebaSource, wordfreq as wordfreqSource, WORDFREQ_VERSION, FREQUENCYWORDS_COMMIT, listFile } from "../lib/word-sources.js";

// ---------------------------------------------------------------------------
// The one source table: site language code -> corpus id and download URL.
// ---------------------------------------------------------------------------
const EXPORTS = "https://downloads.tatoeba.org/exports/per_language";
const tatoeba = (iso3) => ({ id: `${iso3}_sentences`, url: `${EXPORTS}/${iso3}/${iso3}_sentences.tsv.bz2` });
const SOURCES = {
  es: tatoeba("spa"), pt: tatoeba("por"), fr: tatoeba("fra"), de: tatoeba("deu"),
  it: tatoeba("ita"), nl: tatoeba("nld"), pl: tatoeba("pol"), sv: tatoeba("swe"),
  da: tatoeba("dan"), no: tatoeba("nob"), fi: tatoeba("fin"), cs: tatoeba("ces"),
  hu: tatoeba("hun"), ro: tatoeba("ron"), tr: tatoeba("tur"), id: tatoeba("ind"),
  tl: tatoeba("tgl"), vi: tatoeba("vie"), ru: tatoeba("rus"), uk: tatoeba("ukr"),
  // Added 2026-11-01.
  lt: tatoeba("lit"), eo: tatoeba("epo"), sk: tatoeba("slk"), lv: tatoeba("lvs"),
  az: tatoeba("aze"), is: tatoeba("isl"), ca: tatoeba("cat"), nn: tatoeba("nno"),
  hr: tatoeba("hrv"), et: tatoeba("est"), eu: tatoeba("eus"), gl: tatoeba("glg"),
  ms: tatoeba("zsm"), sw: tatoeba("swh"), oc: tatoeba("oci"),
  mk: tatoeba("mkd"), sr: tatoeba("srp"), bg: tatoeba("bul"), be: tatoeba("bel"),
  el: tatoeba("ell"), la: tatoeba("lat"),
  // Added 2026-11-09. Their lists are ranked by wordfreq or FrequencyWords;
  // Tatoeba only votes names out (sources in languages.js).
  sl: tatoeba("slv"), sq: tatoeba("sqi"), bs: tatoeba("bos"),
  ar: tatoeba("ara"), he: tatoeba("heb"), fa: tatoeba("pes"), ur: tatoeba("urd"),
  // English, added 2026-11-02: see ENGLISH below.
  en: tatoeba("eng"),
};

/* English (added 2026-11-02, when the old lists from Norvig's counts of the
   Google Web Trillion Word Corpus were found to come from data whose
   licence forbids redistribution; notes/wordlist-sources.md). It is not in
   src/_data/languages.js, which is the table of the OTHER languages, so
   its entry lives here. The 1k, 5k and 10k are counted from Tatoeba like
   every other language. Tatoeba is too small for a stable 20k or 50k (word
   20,000 is seen in 8 contexts), so those two are ranked by wordfreq. All
   five then keep only words the en_US Hunspell dictionary (SCOWL, MIT and
   BSD licensed) accepts in lower case: that drops names, words English
   capitalizes (days, months, languages), British spellings (the site is
   written in American English) and web junk. "i" is the one exception: the
   lists are lowercase throughout. Needs the hunspell command; the
   dictionary is fetched from the npm registry (dictionary-en 4.0.0). */
const ENGLISH = {
  code: "en", name: "English", letters: "abcdefghijklmnopqrstuvwxyz", marks: "", oneLetter: ["a", "i"],
  lists: ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k"],
  source: tatoebaSource("eng", "2026-11-02"),
  sources: { "en-20k": wordfreqSource("en", "2026-11-02"), "en-50k": wordfreqSource("en", "2026-11-02") },
};
const HUNSPELL_EN = { url: "https://registry.npmjs.org/dictionary-en/-/dictionary-en-4.0.0.tgz", dir: "dictionary-en-4.0.0" };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = process.env.LANG_CORPORA_DIR ? path.resolve(process.env.LANG_CORPORA_DIR) : path.join(ROOT, ".cache", "lang-corpora");
// Dotless and dotted i are two letters in these languages.
const TURKIC = new Set(["tr", "az"]);
const OUT_DIR = path.join(ROOT, "src", "data", "words");

// A word that is capitalised mid-sentence more often than this is a name.
const PROPER_RATIO = 0.5;
// The 1k list is always written; below this many sightings a word in the
// tail is as likely a typo or a one-off as vocabulary, so the 5k is skipped
// rather than padded with noise.
const MIN_COUNT_1K = 3;
const MIN_COUNT_5K = 5;

// ---------------------------------------------------------------------------
// Per-language policy. Anything not listed falls back to DEFAULT_POLICY.
//   apostrophe  "drop" | "elide" | "keep"   (see header)
//   hyphen      "drop" | "split" | "keep"
//   joiner      a character that joins two halves of one word (the
//               Catalan middle dot); a word that holds it is dropped
//   proper      false switches the capitalisation vote off
//   fold        [from, to] character pairs applied before anything else
//   syllabic    extra letters that can carry a syllable without a vowel
//   keep        words that survive the capitalisation vote
//   stop        words removed by inspection of the output
// ---------------------------------------------------------------------------
const DEFAULT_POLICY = { apostrophe: "drop", hyphen: "drop", joiner: "", proper: true, fold: [], syllabic: "", keep: [], stop: [] };

const words = (s) => s.split(/\s+/).filter(Boolean);
/* Folds that delete: the Arabic harakat, shadda, sukun, superscript
   alef and tatweel (U+064B to U+0652, U+0670, U+0640), and the Hebrew
   niqqud and cantillation (U+0591 to U+05C7, but not the maqaf U+05BE,
   which is punctuation). Written as code points: they are invisible on
   their own. */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ARABIC_MARKS = [...range(0x64b, 0x652), 0x670, 0x640].map((cp) => [String.fromCodePoint(cp), ""]);
const HEBREW_MARKS = range(0x591, 0x5c7).filter((cp) => cp !== 0x5be).map((cp) => [String.fromCodePoint(cp), ""]);

const POLICY = {
  // English: "i" survives the vote (it is always capitalized); the English
  // leak list does not apply to English itself. The stoplist is what the
  // check against Webster's dictionary (release 90, notes/data/
  // webster-report.json) found in English 20k and 50k that is no word:
  // Roman numerals, abbreviations, fragments and commands. Taken out of
  // the two files on 17 November 2026; a rebuild leaves them out too.
  en: {
    keep: words("i"),
    stop: words(`xii xviii xxi xxii xxiii xxiv xxvi xxvii xxviii xxix xxxi xxxii xxxiii xxxiv xxxvi xxxvii xxxix lii lvi lxi lxii
      avg hwy econ ecu assn misc dpi neg uhf assoc emf attn natl biol excl pkwy elem qty enc liq contd geom gov govt dept reg org chem
      yr yrs comm div seq yd supt dist supp ult atty opp rte asst inst ibid resp acct isl hosp foll educ secy doz geog ea situ
      grep regex mkay pwned warez xor`),
    english: true,
  },
  es: { stop: words("") },
  // idéia is the spelling the 2009 reform replaced (ideia); sra is an abbreviation.
  pt: { keep: words("sul mundial"), stop: words("idéia sra") },
  // ait: the Kabyle name particle outvotes the subjunctive. hui, week, end
  // and al are what is left of aujourd'hui, week-end and Al-Something.
  fr: { apostrophe: "elide", hyphen: "split", keep: words("ait nord"), stop: words("hui al week end") },
  // No capitalisation vote in German, so names, places and brands are
  // listed. Found by inspection: words other languages voted proper, words
  // that keep starting sentences without an article, and the usual exonyms.
  de: {
    proper: false,
    stop: words(
      "tom toms maria marias mary marys marie johannes johann johanna john elke thomas anna anne hans peter paul karl stefan " +
      "wilhelm hansen michael david robert george tony julia lisa linda alice kate jane jack jim bob bill mike ken dan mark " +
      "juan sami layla laila ziri yanni rima markku liisa marika smith jackson tanaka einstein kolumbus jesus müller schmidt " +
      "boston london paris berlin rom wien tokio tokyo kyoto chicago washington york new algier hawaii fuji köln münchen " +
      "hamburg moskau peking mailand venedig athen prag warschau zürich bayern " +
      "deutschland deutschlands frankreich frankreichs österreich schweiz italien spanien portugal england großbritannien " +
      "irland schottland belgien niederlande holland dänemark schweden norwegen finnland island polen ungarn tschechien " +
      "russland russlands ukraine griechenland türkei ägypten algerien marokko israel iran irak syrien indien china chinas " +
      "japan japans korea nordkorea südkorea australien australiens neuseeland kanada mexiko brasilien argentinien kuba " +
      "amerika amerikas nordamerika südamerika europa europas afrika asien kalifornien texas kabylei usa " +
      "facebook google twitter youtube toki mars jupiter venus ali " +
      // Spellings the 1996 reform replaced (dass, muss, bisschen, wie viel).
      "daß muß mußt mußte müßt bißchen läßt wußte ißt wieviel zuviel jedesmal letztemal"
    ),
  },
  // hot and dog are the halves of "hot dog".
  it: { apostrophe: "elide", keep: words("nord"), stop: words("hot dog") },
  // eén is één written wrong, hadt an archaic form, noobs English.
  nl: { stop: words("eén hadt noobs") },
  // sie is się without its ogonek.
  pl: { stop: words("sie") },
  sv: { stop: words("") },
  da: { stop: words("") },
  // Found by inspecting the wordfreq list (2026-11-02): places, abbreviations (Ap, OL) and fragments.
  no: { stop: words("trondheim stavanger tromsø jan ap ol di") },
  fi: { stop: words("") },
  // tom is the locative of ten (o tom, v tom); the name must not take it out.
  cs: { syllabic: "rl", keep: words("tom"), stop: words("dan petr") },
  hu: { stop: words("") },
  // Cedilla s and t (U+015F, U+0163) folded onto the comma-below letters. Written as
  // code points because the two pairs are indistinguishable on screen. dna is the
  // abbreviation of doamna; in is în without its circumflex.
  ro: { fold: [[0x15f, 0x219], [0x163, 0x21b], [0x15e, 0x218], [0x162, 0x21a]].map((pair) => pair.map((cp) => String.fromCodePoint(cp))), stop: words("dna in") },
  // vatandaşılar is a typo of vatandaşlar; rock is English.
  tr: { stop: words("vatandaşılar rock") },
  // Anda (formal you) is capitalised by convention. nya, mu, kah and lah
  // are enclitics split off by the hyphen rule; as is the initialism AS.
  id: {
    hyphen: "split",
    keep: words("anda senin selasa rabu kamis jumat sabtu minggu januari februari maret april mei juni juli agustus september oktober november desember"),
    stop: words("nya mu kah lah as"),
  },
  tl: {
    hyphen: "keep",
    keep: words("lunes martes miyerkules huwebes biyernes sabado linggo enero pebrero marso abril mayo hunyo hulyo agosto setyembre oktubre nobyembre disyembre"),
    stop: words("and city track"),
  },
  // These syllables are capitalised inside country names (Việt Nam, Trung
  // Quốc) but are everyday morphemes in their own right.
  // cuả is của with its tone mark on the wrong vowel.
  vi: { keep: words("nam trung bắc pháp đức mỹ"), stop: words("good go sam karl cuả") },
  // тому and самі are common pronoun forms that the name Tom/Sami outvotes.
  ru: { keep: words("тому"), stop: words("") },
  // Misspellings (допомагати, втекти, ввечері, природно) and a Russianism (брюки).
  uk: { apostrophe: "keep", keep: words("тому самі"), stop: words("допомогати втікти ввечорі природньо брюки") },

  // ---- Added 2026-11-01 ----
  // dėmėsio is a typo of dėmesio; perdaug and darkart are two words run together.
  lt: { stop: words("dėmėsio perdaug darkart") },
  // saule (sun) is capitalised in the zodiac and planet sentences.
  // Places and abbreviations found by inspecting the wordfreq list (2026-11-02).
  lv: { keep: words("saule saules"), stop: words("rīgas latvija latviju latvijai liepājas saeimas ventspils jelgavas daugavpils cēsu valmieras jēkabpils utt de la eur lu") },
  // English "okei", a misspelling of võib-olla, and a name, found in the FrequencyWords list.
  et: { stop: words("okei võibolla jeesus") },
  // zem (earth, ground) and pán (sir, Mr) are everyday words that the
  // planet and the Lord outvote.
  sk: { syllabic: "rlŕĺ", keep: words("zem zeme pán"), stop: words("") },
  // Serbian forms (ekavian, or without diacritics) and names that reach the
  // FrequencyWords list through subtitles labeled Croatian (2026-11-02).
  hr: { syllabic: "r", stop: words("šta ovde gde vreme uvek video ko ce cu sta jel dr gđo frank joe isuse") },
  // com (how, as) is the commonest Catalan adverb, not the web suffix;
  // día is Spanish.
  ca: { apostrophe: "elide", hyphen: "split", joiner: "·", keep: words("com"), stop: words("día josep jordi carles jaume david girona tarragona lo los ne") },
  // le is Spanish; Galician writes lle.
  // Spanish (el, sí, qué) and names found in the FrequencyWords list.
  gl: { stop: words("le el sí qué lannister vietnam orleáns compostela cineclube") },
  // samik is the name Sami with the ergative ending, nearly always first.
  eu: { stop: words("samik oh mike benga") },
  oc: { apostrophe: "elide", hyphen: "split", joiner: "·", keep: words("com"), stop: words("le") },
  // Names and places found by inspecting the wordfreq list (2026-11-02).
  is: { stop: words("reykjavík reykjavíkur akureyri vestmannaeyjum svíþjóð jón jónsson þór gunnar guðmundur sigurður ólafur páll davíð reynir bjarni jesús magnús anna david paul harry james de") },
  nn: { stop: words("") },
  // con, uilyam and emili are John, William and Emily; ne is Turkish.
  az: { stop: words("con uilyam emili ne") },
  // Days and months are capitalised, as in Indonesian; utara (north) is
  // capitalised inside place names.
  ms: {
    keep: words("isnin selasa rabu khamis jumaat sabtu ahad januari februari mac april mei jun julai ogos september oktober november disember utara"),
    // Found by inspecting the wordfreq list (2026-11-02): English, the states
    // (capitalized names), people's names and abbreviations (yg, mohd).
    stop: words(
      "okay no bye best life single love man team group bro go hi oh united de en yg mohd " +
      "david james ahmad ali muhammad johor kedah sarawak kelantan selangor terengganu melaka pahang umno shah tun"
    ),
  },
  // Days and months are capitalised; bwana (sir, mister) is an everyday word.
  sw: {
    keep: words("jumatatu jumanne jumatano alhamisi ijumaa jumamosi jumapili januari februari machi aprili mei juni julai agosti septemba oktoba novemba desemba bwana"),
    stop: words(""),
  },
  // interreto (the internet) is a common noun that is often capitalised.
  eo: { keep: words("interreto interreton"), stop: words("") },
  // felix (happy) and corvus (raven) are Latin words as well as Tatoeba's
  // characters; the moon and the sun are capitalised as heavenly bodies.
  la: { keep: words("felix corvus luna lunae lunam solis"), stop: words("") },
  // ъ is a vowel in Bulgarian (съм, път, мъж). спри (stop!) and луната
  // (the moon) are everyday words the capitalisation vote catches.
  bg: { syllabic: "ъ", keep: words("спри луната"), stop: words("") },
  sr: { syllabic: "р", stop: words("") },
  // ве (you) and вашиот (your) are capitalised when they are polite.
  mk: { syllabic: "р", keep: words("ве вашиот"), stop: words("калифорнија истанбул јордан гевгелија ерменија обама твитови ѓа сјо") },
  // барковіч is a surname that only opens sentences.
  be: { apostrophe: "keep", stop: words("барковіч") },
  // Greek writes languages in lower case and capitalises the days, which
  // are vocabulary; φυσικά (of course) is caught by the vote too. The
  // stoplist holds accents on one-syllable words, which monotonic Greek
  // does not write (μιά, ποιός, τί), and pieces left by elision (γι', απ').
  el: {
    keep: words("γαλλικά γερμανικά ισπανικά ιταλικά ιαπωνικά γιαπωνέζικα δευτέρα τρίτη τετάρτη πέμπτη παρασκευή σάββατο κυριακή φυσικά"),
    stop: words("μιά ποιός ποιά ποιό ποιοί ποιές ποιούς τί γιά πιά πιό τες στε μαι γι απ"),
  },
  // ---- Added 2026-11-09 ----
  /* Names, places, demonyms (capitalized in Slovenian), abbreviations and
     foreign words, found by reading the wordfreq list with the Slovenian
     Hunspell dictionary as a lookup (2026-11-09). */
  sl: {
    syllabic: "r",
    stop: words(
      "john maribor david michael evrope james paul celje nemčiji slovenci san kranj slovencev daniel italiji martin richard don " +
      "ljubljane robert charles avstriji andrej nemčija jože simon thomas van evropo adam arthur carl ed ameriki jones ljubljano " +
      "celju janeza lee franc ptuj tomaž franciji borut jesenice petra američani jean pariz scott bill kamnik kranju marie smith " +
      "alan anton evropa milan rusija andreja dunaju ana joe matej miha parizu avstrije italija jugoslavije londonu ben igor marjan " +
      "bistrica jackson patrick louis matjaž avstrija elizabeth nemci velenje brian johna leo tim bojan italijo johnson nemčijo aleš " +
      "gradec ivana maria brežice jordan jurij rusi boris boštjan carlos gregor jan rusijo triglav ameriko avstrijo king marije novak " +
      "primož španiji alp id jane martina albert britaniji domžale kristus miller nina norman tina trbovlje viktor eva oliver amerika " +
      "jožef margaret mojca alpe clark francis gradcu joseph jožeta kevin iv kočevje maribora paula sarah zagrebu " +
      "postojna škofja alenka antona davis dunaj franca mateja mitja rimu ross " +
      "ljubljana ljubljani slovenija sloveniji slovenije slovenijo " +
      "npr oz dr zda itd ii iii al ih rtv rs prof pr str ipd el anna roger chris steve online eric victor anne gordon google jacob kim pro harold alice ma op jennifer"
    ),
  },
  /* Subtitles often drop the diacritics (nje for një, eshte for është);
     those spellings, abbreviations and names, found by reading the
     FrequencyWords list (2026-11-09). */
  sq: {
    stop: words(
      "eshte eshtë nje per une mire kete ketë ketu cfare cfarë çfare jane nese keshtu vetem gjithe dicka gje asgje jete kohe " +
      "bere bej tjeter vertete vertet shum shume ate tende keto here ndonje cdo asnje jashte shtepi shkojme gjithcka pare dite kane " +
      "falemnderit zoteri jesh kesh nesh jem tu mu nju xhon xhek krisht jezus kan beje qene atehere"
    ),
  },
  /* Bosnian is written in the ijekavian form (gdje, vrijeme); the
     subtitles labeled Bosnian carry ekavian forms (gde, vreme) and words
     without their diacritics (sta, zasto), which are taken out with a
     few names and abbreviations. Found by reading the FrequencyWords
     list with the Croatian Hunspell dictionary as a lookup (2026-11-09). */
  bs: {
    syllabic: "r",
    stop: words(
      "ovde gde uvek vreme lepo mesto čovek čoveče hteo verujem dve razumem verovatno dete deo videla devojka devojke nedelje ceo " +
      "videti negde osećam voleo htela sta ce cu zasto jos nesto cemo znas vec nece mozda nista mozes necu zelim moze ces mislis cemu " +
      "ceš imas cekaj hocu hoces jel ajde gđo gdine jack isuse mozemo želeo john sedi pomoci"
    ),
  },
  /* The right-to-left languages. Short vowels and other diacritics are
     removed (everyday text leaves them out, and a word must not count
     twice), and so is the tatweel, a stretch stroke. Persian and Urdu
     write keh and yeh with their own letters, and Urdu heh too, so the
     Arabic forms are folded onto them. */
  /* The stoplists below come from reading each list (2026-11-09): names
     and places (there is no capital letter to vote them out), brands,
     the letters of abbreviations spelled out, pieces of words written
     apart (Persian ها, Urdu گردی), and in Arabic the spellings that drop
     the hamza (انا for أنا, الى for إلى), which are common in quick
     typing but not the standard spelling the list teaches. */
  ar: {
    fold: ARABIC_MARKS,
    stop: words(
      "ان انا انت انه انها انك الان الى فى اذا او اي احد اكثر افضل الي الا الذى التى شئ اللي مش سي دي ال داعش تويتر وان اخر ايضا " +
      "محمد أحمد عمر حسن خالد حسين يوسف إبراهيم محمود عبدالله جون " +
      "السعودية مصر اليمن العراق إيران سوريا الكويت لبنان إسرائيل المغرب أمريكا روسيا القاهرة الصين تركيا فلسطين قطر " +
      "البحرين أفريقيا نيويورك عمان أوروبا الإمارات الهند غزة تونس الجزائر الرياض دمشق فرنسا السودان اليابان الأردن"
    ),
  },
  he: {
    fold: HEBREW_MARKS,
    stop: words(
      "ישראל בישראל לישראל ירושלים בירושלים תל בתל חיפה יורק אירופה משה דוד יהודה יצחק יוסף יעקב שלמה כהן אברהם לוי מאיר שמואל שמעון " +
      "דה עמ וכו"
    ),
  },
  fa: {
    fold: [...ARABIC_MARKS, ["ك", "ک"], ["ي", "ی"], ["ى", "ی"]],
    stop: words(
      "ها های می نمی تر ترین ای اش ام اند ست اس ان بن " +
      "ایران تهران آمریکا اصفهان ترکیه عراق افغانستان سوریه اروپا روسیه تبریز مشهد عربستان شیراز خراسان فارس چین " +
      "علی محمد حسین حسن رضا احمد مهدی سید عباس آلمان تلگرام العاده فرانسه"
    ),
  },
  ur: {
    fold: [...ARABIC_MARKS, ["ك", "ک"], ["ي", "ی"], ["ى", "ی"], ["ه", "ہ"]],
    stop: words(
      "پی ٹی ایم ایس بی ڈی این آف آر ایل ایف ای ایچ جے یو اے سی او اینڈ ٹاؤن نیوز نیب پیپلز طالبان گردی الاقوامی الدین الحق اپ لیئے " +
      "نواز عمران شریف زرداری بھٹو شہباز مودی آصف مریم فضل اقبال چوہدری خواجہ سنگھ یوسف رضا خان علی محمد حسین احمد حسن محمود فیصل " +
      "پرویز جاوید اکبر مرزا نوازشریف عباس مدینہ الرحمن " +
      "پاکستان پنجاب لاہور امریکہ کراچی بھارت کشمیر سندھ ایران افغانستان ہندوستان سعودی دہلی لندن اسرائیل بلوچستان برطانیہ امریکا روس یمن ترکی پشاور خیبر انڈیا"
    ),
  },
};

// English that leaks in through quoted titles and mis-tagged sentences,
// and initialisms that happen to contain a vowel. Only words that are not
// also everyday words in one of the languages (Catalan and Occitan keep com).
const ENGLISH_LEAK = words("the you that with this what your they there would about tatoeba ok usa ufo vip www http https com pona");

// Tatoeba's stock characters where they only ever open a sentence, so the
// capitalisation vote has nothing to go on. A blanket "never seen in lower
// case" rule was tried instead and dropped mostly real words: imperatives,
// interjections, Finnish -ko questions and Tagalog verbs all start
// sentences. Only names that are not a word in any of the languages, or
// that a language keeps (Latin felix and corvus).
const NAMES = words(
  "ann antonio betty claudio corvus dmitri fadil felix fjodor fuji gabriel george georges geogre mayuko mennad nancy " +
  "lukas samis taro tomi vladimir yanni yoko yumi ziri"
);

// Slurs. Deliberately short: ordinary profanity stays, these do not.
const SLURS = words(
  "nigger nigga neger nikker negr neekeri kanake schwuchtel flikker nègre négro pédé bougnoule youpin " +
  "maricón frocio czarnuch buzerant buzi poponar jidan ibne жид жиды пидор пидорас ниггер чурка хач підор кацап"
);

// ---------------------------------------------------------------------------
// bzip2. Tatoeba only publishes .bz2 and Node has no bzip2 in its standard
// library; a small decoder here is cheaper than taking on a dependency for
// one build script. Block CRCs are verified so a truncated download or a
// decoder bug fails loudly instead of producing a plausible-looking list.
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i << 24;
    for (let k = 0; k < 8; k++) c = c & 0x80000000 ? (c << 1) ^ 0x04c11db7 : c << 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function bunzip2(src) {
  let pos = 0, bitBuf = 0, bitCnt = 0;
  const bits = (n) => {
    while (bitCnt < n) {
      if (pos >= src.length) throw new Error("bz2: unexpected end of data");
      bitBuf = ((bitBuf << 8) | src[pos++]) >>> 0;
      bitCnt += 8;
    }
    const v = (bitBuf >>> (bitCnt - n)) & ((1 << n) - 1);
    bitCnt -= n;
    bitBuf &= (1 << bitCnt) - 1;
    return v;
  };
  const bits32 = () => bits(16) * 65536 + bits(16);

  let out = Buffer.allocUnsafe(Math.max(1 << 20, src.length * 5));
  let outLen = 0;
  const grow = (need) => {
    if (outLen + need <= out.length) return;
    const bigger = Buffer.allocUnsafe(Math.max(out.length * 2, outLen + need));
    out.copy(bigger, 0, 0, outLen);
    out = bigger;
  };

  for (;;) {
    if (bits(8) !== 0x42 || bits(8) !== 0x5a || bits(8) !== 0x68) throw new Error("bz2: not a bzip2 stream");
    const level = bits(8) - 0x30;
    if (level < 1 || level > 9) throw new Error("bz2: bad block size");
    const blockMax = level * 100000;
    const ll = new Uint8Array(blockMax);
    const next = new Uint32Array(blockMax);

    for (;;) {
      const magicHi = bits(24), magicLo = bits(24);
      if (magicHi === 0x177245 && magicLo === 0x385090) { bits32(); break; }
      if (magicHi !== 0x314159 || magicLo !== 0x265359) throw new Error("bz2: bad block header");
      const wantCrc = bits32();
      if (bits(1)) throw new Error("bz2: randomised blocks are not supported");
      const origPtr = bits(24);

      // Which byte values occur in this block.
      const used16 = bits(16);
      const mtf = new Uint8Array(256);
      let nInUse = 0;
      for (let i = 0; i < 16; i++) {
        if (!(used16 & (0x8000 >> i))) continue;
        const row = bits(16);
        for (let j = 0; j < 16; j++) if (row & (0x8000 >> j)) mtf[nInUse++] = i * 16 + j;
      }
      if (!nInUse) throw new Error("bz2: empty symbol map");
      const alphaSize = nInUse + 2;
      const eob = nInUse + 1;

      const nGroups = bits(3);
      const nSelectors = bits(15);
      if (nGroups < 2 || nGroups > 6 || !nSelectors) throw new Error("bz2: bad table counts");
      const groupOrder = [0, 1, 2, 3, 4, 5];
      const selectors = new Uint8Array(nSelectors);
      for (let i = 0; i < nSelectors; i++) {
        let j = 0;
        while (bits(1)) if (++j >= nGroups) throw new Error("bz2: bad selector");
        const g = groupOrder[j];
        groupOrder.splice(j, 1);
        groupOrder.unshift(g);
        selectors[i] = g;
      }

      // One canonical Huffman table per group.
      const tables = [];
      for (let g = 0; g < nGroups; g++) {
        const lengths = new Uint8Array(alphaSize);
        let len = bits(5), minLen = 20, maxLen = 1;
        for (let s = 0; s < alphaSize; s++) {
          for (;;) {
            if (len < 1 || len > 20) throw new Error("bz2: bad code length");
            if (!bits(1)) break;
            len += bits(1) ? -1 : 1;
          }
          lengths[s] = len;
          if (len < minLen) minLen = len;
          if (len > maxLen) maxLen = len;
        }
        const perm = new Uint16Array(alphaSize);
        const limit = new Int32Array(22), base = new Int32Array(22);
        let code = 0, idx = 0;
        for (let l = minLen; l <= maxLen; l++) {
          let count = 0;
          for (let s = 0; s < alphaSize; s++) if (lengths[s] === l) perm[idx + count++] = s;
          limit[l] = code + count - 1;
          base[l] = code - idx;
          idx += count;
          code = (code + count) << 1;
        }
        tables.push({ perm, limit, base, minLen, maxLen });
      }

      // Huffman -> run lengths -> move-to-front, straight into the BWT column.
      const byteCount = new Uint32Array(256);
      let count = 0, selIdx = 0, left = 0, table = null;
      let inRun = false, run = 0, runBit = 1;
      for (;;) {
        if (!left) {
          if (selIdx >= nSelectors) throw new Error("bz2: ran out of selectors");
          table = tables[selectors[selIdx++]];
          left = 50;
        }
        left--;
        let l = table.minLen, v = bits(l);
        while (l <= table.maxLen && v > table.limit[l]) { v = (v << 1) | bits(1); l++; }
        if (l > table.maxLen) throw new Error("bz2: bad Huffman code");
        const sym = table.perm[v - table.base[l]];

        if (sym < 2) {
          if (!inRun) { inRun = true; run = 0; runBit = 1; }
          run += runBit << sym;
          runBit <<= 1;
          continue;
        }
        if (inRun) {
          inRun = false;
          if (count + run > blockMax) throw new Error("bz2: block overflow");
          const b = mtf[0];
          ll.fill(b, count, count + run);
          byteCount[b] += run;
          count += run;
        }
        if (sym === eob) break;
        if (count >= blockMax) throw new Error("bz2: block overflow");
        const i = sym - 1;
        const b = mtf[i];
        mtf.copyWithin(1, 0, i);
        mtf[0] = b;
        ll[count++] = b;
        byteCount[b]++;
      }
      if (origPtr >= count) throw new Error("bz2: bad BWT pointer");

      // Undo the Burrows-Wheeler transform.
      let sum = 0;
      for (let i = 0; i < 256; i++) { const c = byteCount[i]; byteCount[i] = sum; sum += c; }
      for (let i = 0; i < count; i++) next[byteCount[ll[i]]++] = i;

      // Undo the first-stage run-length coding (4 equal bytes + a repeat count).
      grow(count);
      let crc = 0xffffffff, p = next[origPtr], prev = -1, same = 0;
      for (let k = 0; k < count; k++) {
        const b = ll[p];
        p = next[p];
        if (same === 4) {
          grow(b + count - k);
          for (let r = 0; r < b; r++) {
            out[outLen++] = prev;
            crc = ((crc << 8) ^ CRC_TABLE[(crc >>> 24) ^ prev]) >>> 0;
          }
          same = 0;
          prev = -1;
          continue;
        }
        if (b === prev) same++;
        else { prev = b; same = 1; }
        out[outLen++] = b;
        crc = ((crc << 8) ^ CRC_TABLE[(crc >>> 24) ^ b]) >>> 0;
      }
      if ((~crc >>> 0) !== wantCrc) throw new Error("bz2: block CRC mismatch");
    }

    // A .bz2 file may hold several streams back to back.
    bitCnt -= bitCnt % 8;
    bitBuf &= (1 << bitCnt) - 1;
    if (!bitCnt && pos >= src.length) break;
  }
  return out.subarray(0, outLen);
}

// ---------------------------------------------------------------------------
// Download (cached).
// ---------------------------------------------------------------------------
async function fetchCorpus(source) {
  const file = path.join(CACHE_DIR, `${source.id}.tsv.bz2`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return file;
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const res = await fetch(source.url, { headers: { "user-agent": "GuerillaType build-lang-lists (one cached download per language)" } });
  if (!res.ok) throw new Error(`download failed: ${res.status} ${source.url}`);
  // Write to a temp name first so an interrupted download is never mistaken for a cached corpus.
  const tmp = `${file}.part`;
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  fs.renameSync(tmp, file);
  return file;
}

// ---------------------------------------------------------------------------
// Counting.
// ---------------------------------------------------------------------------
const TOKEN = /[\p{L}\p{M}\p{N}]+(?:['-][\p{L}\p{M}\p{N}]+)*/gu;
const APOSTROPHES = /[‘’ʼ`´′]/g;
const HYPHENS = new RegExp("[" + String.fromCodePoint(0x2010, 0x2011) + "]", "g");
// Characters that may sit between the end of one sentence and the first
// word of the next without making that word any less sentence-initial.
const OPENERS = new Set([..." \t\"'«»„“”‚([{—–-¿¡*_"]);
const ENDERS = new Set([...".!?:…"]);

function isSentenceInitial(text, start) {
  let i = start - 1;
  while (i >= 0 && OPENERS.has(text[i])) i--;
  return i < 0 || ENDERS.has(text[i]);
}

function countWords(tsv, lang, policy) {
  const allowed = new Set([...lang.letters, ...lang.marks]);
  const oneLetter = new Set(lang.oneLetter);
  const lower = TURKIC.has(lang.code) ? (s) => s.toLocaleLowerCase(lang.code) : (s) => s.toLowerCase();
  const upper = TURKIC.has(lang.code) ? (s) => s.toLocaleUpperCase(lang.code) : (s) => s.toUpperCase();
  // With a joiner, the token pattern takes it in, so the word is seen whole and dropped.
  const tokenRe = policy.joiner
    ? new RegExp(`[\\p{L}\\p{M}\\p{N}]+(?:['${policy.joiner}-][\\p{L}\\p{M}\\p{N}]+)*`, "gu")
    : TOKEN;
  const stats = new Map();
  const dropped = { digit: 0, apostrophe: 0, clitic: 0, hyphen: 0, joiner: 0, alphabet: 0, oneLetter: 0 };
  let sentences = 0, tokens = 0;

  // Every (previous word, word, next word) triple seen so far, as a 53-bit
  // hash: the strings themselves would cost gigabytes on the big corpora,
  // and a rare collision only shaves one count off one word.
  const seen = new Set();
  const isNewContext = (prev, word, next) => {
    let h1 = 0x811c9dc5, h2 = 0x9747b28c;
    for (const part of [prev, word, next]) {
      for (let i = 0; i <= part.length; i++) {
        const c = i < part.length ? part.charCodeAt(i) : 1;
        h1 = Math.imul(h1 ^ c, 16777619);
        h2 = Math.imul(h2 ^ c, 0x5bd1e995) ^ (h2 >>> 13);
      }
    }
    const key = (h1 >>> 0) * 2097152 + (h2 >>> 11);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  };

  const add = (piece, initial, prev, next) => {
    const word = lower(piece);
    for (const ch of word) if (!allowed.has(ch)) { dropped.alphabet++; return; }
    if ([...word].length === 1 && !oneLetter.has(word)) { dropped.oneLetter++; return; }
    let s = stats.get(word);
    if (!s) stats.set(word, (s = { n: 0, raw: 0, mid: 0, capMid: 0 }));
    s.raw++;
    if (isNewContext(prev, word, next)) s.n++;
    // An all-caps token is an initialism or shouting wherever it stands, so
    // it always votes; otherwise only mid-sentence occurrences do.
    const shout = piece.length > 1 && piece === upper(piece) && piece !== word;
    if (shout) { s.mid++; s.capMid++; }
    else if (!initial) { s.mid++; if (piece[0] !== lower(piece[0])) s.capMid++; }
  };

  let lineStart = 0;
  while (lineStart < tsv.length) {
    let lineEnd = tsv.indexOf("\n", lineStart);
    if (lineEnd < 0) lineEnd = tsv.length;
    // id <tab> lang <tab> text
    const textAt = tsv.indexOf("\t", tsv.indexOf("\t", lineStart) + 1) + 1;
    let text = textAt > lineStart && textAt <= lineEnd ? tsv.slice(textAt, lineEnd) : "";
    lineStart = lineEnd + 1;
    if (!text) continue;
    sentences++;
    text = text.normalize("NFC").replace(APOSTROPHES, "'").replace(HYPHENS, "-");
    for (const [from, to] of policy.fold) text = text.replaceAll(from, to);

    const matches = [...text.matchAll(tokenRe)];
    const folded = matches.map((m) => lower(m[0]));
    for (let t = 0; t < matches.length; t++) {
      const m = matches[t];
      const prev = t ? folded[t - 1] : "", next = t + 1 < matches.length ? folded[t + 1] : "";
      tokens++;
      let token = m[0];
      if (/\p{N}/u.test(token)) { dropped.digit++; continue; }
      if (policy.joiner && token.includes(policy.joiner)) { dropped.joiner++; continue; }
      const initial = isSentenceInitial(text, m.index);
      const elidedAfter = text[m.index + token.length] === "'";
      let tokenInitial = initial;

      if (policy.apostrophe === "drop") {
        if (elidedAfter || token.includes("'")) { dropped.apostrophe++; continue; }
      } else if (policy.apostrophe === "elide") {
        const cut = token.lastIndexOf("'");
        if (elidedAfter) { dropped.clitic++; continue; }
        if (cut >= 0) { dropped.clitic++; token = token.slice(cut + 1); tokenInitial = false; }
      }

      if (token.includes("-")) {
        if (policy.hyphen === "drop") { dropped.hyphen++; continue; }
        if (policy.hyphen === "split") {
          token.split("-").forEach((part, i) => add(part, tokenInitial && i === 0, prev, next));
          continue;
        }
      }
      add(token, tokenInitial, prev, next);
    }
  }
  return { stats, dropped, sentences, tokens };
}

// ---------------------------------------------------------------------------
// Ranking.
// ---------------------------------------------------------------------------
function vowelTest(lang, policy) {
  // Arabic and Hebrew script do not write short vowels: no test.
  if (lang.script === "Arab" || lang.script === "Hebr") return () => true;
  // A letter is a vowel if stripping its accents leaves one. This covers
  // every Latin alphabet in the table without a hand-kept list per language.
  const latin = new Set([..."aeiouyæœøıə"]);
  const cyrillic = new Set([..."аеёиоуыэюяєії"]);
  const greek = new Set([..."αεηιουω"]);
  const nucleus = new Set([...policy.syllabic]);
  for (const ch of lang.letters) {
    const bare = ch.normalize("NFD")[0];
    if (latin.has(bare) || latin.has(ch) || cyrillic.has(ch) || greek.has(bare)) nucleus.add(ch);
  }
  return (word) => { for (const ch of word) if (nucleus.has(ch)) return true; return false; };
}

/* The stoplist every source shares: the policy's own, the slurs, the
   names, the site's word filter, and English leaking into other
   languages. */
function stopSet(lang, policy) {
  const keep = new Set(policy.keep);
  const stop = new Set([...policy.stop, ...SLURS, ...NAMES.filter((w) => !keep.has(w)), ...(BLOCKED_BY_LANG[lang.code] || []), ...BLOCKED_INTL]);
  if (policy.english) for (const w of BLOCKED_EN) stop.add(w);
  else for (const w of ENGLISH_LEAK) if (!keep.has(w)) stop.add(w);
  return stop;
}

function rankWords(stats, lang, policy, max = 5000) {
  const hasVowel = vowelTest(lang, policy);
  const oneLetter = new Set(lang.oneLetter);
  const keep = new Set(policy.keep);
  /* The site-wide word filter (engine/wordfilter-langs.js and the English
     words that are no ordinary word anywhere else) as well as SLURS, so
     a rebuilt list comes out clean and still full length. */
  // A name in NAMES that is a word in this language is kept when the
  // policy says so (Latin felix); the slurs and the word filter never are.
  // English is only a leak where the word is not listed as kept vocabulary.
  const stop = stopSet(lang, policy);

  // Count first, then code point order, so ties never depend on Map order or ICU.
  const ranked = [...stats.entries()].sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const kept = [], rows = [];
  const dropped = { proper: 0, stop: 0, noVowel: 0, hyphenShape: 0 };
  for (const [word, s] of ranked) {
    if (kept.length >= max || s.n < MIN_COUNT_1K) break;
    let reason = "";
    if (policy.proper && !keep.has(word) && s.mid > 0 && s.capMid / s.mid > PROPER_RATIO) reason = "proper";
    else if (stop.has(word)) reason = "stop";
    else if (!hasVowel(word) && !oneLetter.has(word)) reason = "noVowel";
    // Where the hyphen is a mark it must join two real halves, not dangle.
    else if (word.includes("-") && !/^[^-]{2,}(-[^-]{2,})+$/u.test(word)) reason = "hyphenShape";
    if (reason) dropped[reason]++;
    else kept.push({ word, n: s.n });
    rows.push([reason || "kept", word, s.n, s.mid, s.capMid, s.raw].join("\t"));
  }
  return { kept, dropped, rows };
}

// ---------------------------------------------------------------------------
// Published frequency lists (CC BY-SA 4.0, allowed since 2026-11-02).
// ---------------------------------------------------------------------------
/* WHY THESE TWO, AND HOW THEY ARE CLEANED
   Where a language's Tatoeba corpus is too small for a stable list (the
   last word seen in fewer than 20 distinct contexts, or two halves of the
   corpus disagreeing on more than a sixth of it; notes/wordlist-sources.md),
   the list is ranked by a published frequency list instead, named per list
   in `sources` (src/_data/languages.js):
   - wordfreq 3.1.1, which blends at least three kinds of text per language
     and drops each word's highest and lowest source, so no one corpus's
     quirks (a film's character names, one site's jargon) carry a word.
     Preferred where it covers the language. Its "small" lists stop at a
     Zipf frequency of 3 (one in a million words), and the last word of a
     list must be at least that common (English, a "large" list, 1.5;
     see WORDFREQ_FLOOR). Read through Python (WORDFREQ_PYTHON,
     default python3) with wordfreq 3.1.1 installed.
   - FrequencyWords, Hermit Dave's counts of the OpenSubtitles 2018 corpus,
     where wordfreq has no data (Estonian, Basque, Galician) or merges the
     language with another (Croatian, which wordfreq counts together with
     Serbian and Bosnian). Subtitles repeat across releases of one film, so
     the last word of a list must occur at least 100 times.
   Both are lower case already, so names cannot be voted out by their
   capitals in the list itself. This language's Tatoeba counts do it
   instead: a word Tatoeba capitalizes mid-sentence more often than not is
   dropped, as in a Tatoeba list. The alphabet, the one-letter rule, the
   vowel rule, the stoplists and the word filter apply unchanged. English
   that leaks in is dropped when it is common in English (wordfreq Zipf 4
   or more) and, in this language, either a whole Zipf point rarer
   (wordfreq lists) or never seen in Tatoeba (FrequencyWords lists). */
/* wordfreq's "small" lists stop at Zipf 3. Its English list is "large"
   (seven kinds of text, billions of words), where a word at Zipf 1.5
   still occurs some thirty times per billion words, so English may go
   that far down. */
const WORDFREQ_FLOOR = { en: 1.5, default: 3.0 };
const FREQUENCYWORDS_FLOOR = 100;

function wordfreqRows(lang, n) {
  const file = path.join(CACHE_DIR, `wordfreq-${WORDFREQ_VERSION}-${lang}-${n}.tsv`);
  if (!fs.existsSync(file)) {
    const code = [
      "import sys, importlib.metadata as md",
      "import wordfreq",
      `v = md.version("wordfreq")`,
      `if v != "${WORDFREQ_VERSION}": sys.exit("wordfreq ${WORDFREQ_VERSION} is needed, found " + v)`,
      "lang, n = sys.argv[1], int(sys.argv[2])",
      "for w in wordfreq.top_n_list(lang, n, wordlist='best'):",
      "    print(w + '\\t' + format(wordfreq.zipf_frequency(w, lang), '.2f'))",
    ].join("\n");
    const run = spawnSync(process.env.WORDFREQ_PYTHON || "python3", ["-I", "-c", code, lang, String(n)], { encoding: "utf8", maxBuffer: 1 << 28 });
    if (run.status !== 0) throw new Error(`wordfreq export failed: ${(run.stderr || String(run.error)).trim()}`);
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(file, run.stdout);
  }
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => {
    const [w, z] = line.split("\t");
    return { word: w, f: Number(z) };
  });
}

async function frequencyWordsRows(lang) {
  const file = path.join(CACHE_DIR, `frequencywords-${FREQUENCYWORDS_COMMIT.slice(0, 7)}-${lang}_50k.txt`);
  if (!fs.existsSync(file) || !fs.statSync(file).size) {
    const url = `https://raw.githubusercontent.com/hermitdave/FrequencyWords/${FREQUENCYWORDS_COMMIT}/content/2018/${lang}/${lang}_50k.txt`;
    const res = await fetch(url, { headers: { "user-agent": "GuerillaType build-lang-lists" } });
    if (!res.ok) throw new Error(`download failed: ${res.status} ${url}`);
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => {
    const cut = line.lastIndexOf(" ");
    return { word: line.slice(0, cut), f: Number(line.slice(cut + 1)) };
  });
}

/* A published list, through the same filters as a Tatoeba list. */
function rankExternal(rows, lang, policy, stats, enZipf, ownZipf, max) {
  const hasVowel = vowelTest(lang, policy);
  const oneLetter = new Set(lang.oneLetter);
  const keep = new Set(policy.keep);
  const stop = stopSet(lang, policy);
  const allowed = new Set([...lang.letters, ...lang.marks]);
  const lower = TURKIC.has(lang.code) ? (w) => w.toLocaleLowerCase(lang.code) : (w) => w.toLowerCase();
  const kept = [], out = [], seen = new Set();
  const dropped = { alphabet: 0, oneLetter: 0, proper: 0, stop: 0, noVowel: 0, english: 0, hyphenShape: 0 };
  for (const row of rows) {
    if (kept.length >= max) break;
    let word = lower(row.word.normalize("NFC"));
    for (const [from, to] of policy.fold) word = word.replaceAll(from, to);
    if (seen.has(word)) continue;
    seen.add(word);
    const s = stats.get(word);
    const en = enZipf ? enZipf.get(word) || 0 : 0;
    let reason = "";
    if ([...word].some((ch) => !allowed.has(ch))) reason = "alphabet";
    else if ([...word].length === 1 && !oneLetter.has(word)) reason = "oneLetter";
    else if (policy.proper && !keep.has(word) && s && s.mid >= 2 && s.capMid / s.mid > PROPER_RATIO) reason = "proper";
    else if (stop.has(word)) reason = "stop";
    else if (!hasVowel(word) && !oneLetter.has(word)) reason = "noVowel";
    else if (word.includes("-") && !/^[^-]{2,}(-[^-]{2,})+$/u.test(word)) reason = "hyphenShape";
    else if (!keep.has(word) && en >= 4 && (ownZipf ? (ownZipf.get(word) || 0) < en - 1 : !s)) reason = "english";
    if (reason) dropped[reason]++;
    else kept.push({ word, n: row.f });
    out.push([reason || "kept", word, row.f, s ? s.n : 0, s ? s.mid : 0, s ? s.capMid : 0].join("\t"));
  }
  return { kept, dropped, rows: out };
}

/* English only: keep the words en_US Hunspell accepts in lower case. */
async function hunspellEnglish() {
  const dir = path.join(CACHE_DIR, HUNSPELL_EN.dir);
  if (!fs.existsSync(path.join(dir, "index.dic"))) {
    const res = await fetch(HUNSPELL_EN.url);
    if (!res.ok) throw new Error(`download failed: ${res.status} ${HUNSPELL_EN.url}`);
    fs.mkdirSync(dir, { recursive: true });
    const tgz = path.join(dir, "package.tgz");
    fs.writeFileSync(tgz, Buffer.from(await res.arrayBuffer()));
    const untar = spawnSync("tar", ["-xzf", tgz, "-C", dir, "--strip-components=1", "package/index.aff", "package/index.dic", "package/license"]);
    if (untar.status !== 0) throw new Error("could not unpack dictionary-en");
  }
  return (words) => {
    const run = spawnSync("hunspell", ["-d", path.join(dir, "index"), "-l", "-i", "utf-8"], { input: words.join("\n") + "\n", encoding: "utf8", maxBuffer: 1 << 28 });
    if (run.error || run.status !== 0) throw new Error(`hunspell failed: ${run.error ? run.error.message : run.stderr}`);
    const bad = new Set(run.stdout.split("\n").filter(Boolean));
    return new Set(words.filter((w) => w !== "i" && bad.has(w)));
  };
}

const sizeOf = (id) => Number(/-(\d+)k$/.exec(id)[1]) * 1000;

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const inspect = args.includes("--inspect");
const wanted = args.filter((a) => !a.startsWith("--"));
for (const code of wanted) if (!SOURCES[code]) throw new Error(`unknown language code: ${code}`);

let failed = false;
let enZipf = null;
const englishZipf = () => (enZipf ||= new Map(wordfreqRows("en", 150000).map((r) => [r.word, r.f])));
for (const lang of [...languages, ENGLISH]) {
  if (wanted.length && !wanted.includes(lang.code)) continue;
  try {
    const source = SOURCES[lang.code];
    const policy = { ...DEFAULT_POLICY, ...POLICY[lang.code] };
    const ext = lang.sources || {};
    const hidden = new Set(lang.hidden || []);
    const file = await fetchCorpus(source);
    const tsv = bunzip2(fs.readFileSync(file)).toString("utf8");
    const counted = countWords(tsv, lang, policy);
    /* A script without capital letters (Arabic, Hebrew) gives the vote no
       way to find names, so no Tatoeba list is written for it: its lists
       come from `sources`, read by hand. */
    const caseless = lang.script === "Arab" || lang.script === "Hebr";
    const tatoebaIds = lang.code === "en" ? lang.lists.filter((id) => !ext[id]) : caseless ? [] : [`${lang.code}-1k`, `${lang.code}-5k`].filter((id) => !ext[id]);
    // English loses words to the dictionary after ranking, so it ranks more.
    const tatoebaMax = Math.ceil(Math.max(1000, ...tatoebaIds.map(sizeOf)) * (lang.code === "en" ? 1.3 : 1));
    const ranked = rankWords(counted.stats, lang, policy, tatoebaMax);
    const dropped = { ...counted.dropped, ...ranked.dropped };
    let inspectRows = ranked.rows;
    const english = lang.code === "en" ? await hunspellEnglish() : null;
    const clean = (kept) => {
      if (!english) return kept;
      const bad = english(kept.map((k) => k.word));
      dropped.hunspell = (dropped.hunspell || 0) + bad.size;
      return kept.filter((k) => !bad.has(k.word));
    };
    const tatoebaKept = clean(ranked.kept);

    const write = (id, words, src) => fs.writeFileSync(path.join(OUT_DIR, `${id}.json`), JSON.stringify(listFile(words, src)));
    const wrote = [];
    // The Tatoeba lists: the 1k always, the larger ones only while their
    // last word still clears MIN_COUNT_5K (as before 2026-11-02).
    for (const id of tatoebaIds) {
      const n = sizeOf(id), out = path.join(OUT_DIR, `${id}.json`);
      if (n === 1000) {
        if (tatoebaKept.length >= 1000) { write(id, tatoebaKept.slice(0, 1000).map((k) => k.word), lang.source); wrote.push(`${id} (min count ${tatoebaKept[999].n})`); }
        else { failed = true; wrote.push(`NO ${id}: corpus too small`); }
      } else if (tatoebaKept.length >= n && tatoebaKept[n - 1].n >= MIN_COUNT_5K) {
        write(id, tatoebaKept.slice(0, n).map((k) => k.word), lang.source);
        wrote.push(`${id} (min count ${tatoebaKept[n - 1].n})`);
      } else {
        // A stale list from an earlier, larger export must not outlive the
        // decision to skip it; a hidden list's file is kept (the owner's rule).
        if (!hidden.has(id)) fs.rmSync(out, { force: true });
        const at = tatoebaKept.length >= n ? `word ${n} seen ${tatoebaKept[n - 1].n}x` : `only ${tatoebaKept.length} words seen ${MIN_COUNT_1K}x or more`;
        wrote.push(`no ${id} (${at})`);
      }
    }
    // The lists ranked by a published list.
    for (const [id, src] of Object.entries(ext)) {
      const n = sizeOf(id);
      const isWordfreq = src.type === "wordfreq";
      const rows = isWordfreq ? wordfreqRows(src.lang, Math.max(20000, n * 4)) : await frequencyWordsRows(src.lang);
      const own = isWordfreq ? new Map(rows.map((r) => [r.word, r.f])) : null;
      const r = rankExternal(rows, lang, policy, counted.stats, lang.code === "en" ? null : englishZipf(), own, Math.ceil(n * (lang.code === "en" ? 2 : 1.6)));
      const kept = clean(r.kept);
      inspectRows = inspectRows.concat(r.rows.map((row) => `${id}:${row}`));
      const floor = isWordfreq ? WORDFREQ_FLOOR[src.lang] || WORDFREQ_FLOOR.default : FREQUENCYWORDS_FLOOR;
      if (kept.length >= n && kept[n - 1].n >= floor) {
        write(id, kept.slice(0, n).map((k) => k.word), src);
        wrote.push(`${id} from ${src.type} (last ${kept[n - 1].n}; dropped ${Object.entries(r.dropped).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" ")})`);
      } else {
        failed = true;
        wrote.push(`NO ${id}: ${src.type} gives ${kept.length} words${kept.length >= n ? `, the last at ${kept[n - 1].n}, under ${floor}` : ""}`);
      }
    }

    if (inspect) {
      const dir = path.join(CACHE_DIR, "inspect");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${lang.code}.tsv`), "verdict\tword\tcontexts\tmid\tcapMid\traw\n" + inspectRows.join("\n") + "\n");
    }

    const d = dropped;
    console.log(
      `${lang.code}  ${source.id}  sentences ${counted.sentences}  tokens ${counted.tokens}  types ${counted.stats.size}` +
      `  dropped tokens: digit ${d.digit} apostrophe ${d.apostrophe} clitic ${d.clitic} hyphen ${d.hyphen} joiner ${d.joiner} alphabet ${d.alphabet} oneLetter ${d.oneLetter}` +
      `  dropped words: proper ${d.proper} stop ${d.stop} noVowel ${d.noVowel} hyphenShape ${d.hyphenShape}${d.hunspell ? ` hunspell ${d.hunspell}` : ""}` +
      `  wrote ${wrote.join(", ")}`
    );
  } catch (err) {
    failed = true;
    console.log(`${lang.code}  FAILED: ${err.message}`);
  }
}
if (failed) process.exitCode = 1;
