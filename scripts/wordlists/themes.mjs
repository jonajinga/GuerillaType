/* The themed word lists built from Wikidata (plans/word-lists.md,
   phase 1). One entry a theme: what to ask Wikidata, how to order the
   answer, and what must be true of the lists it makes.

   Wikidata's structured data, labels included, is CC0 1.0, so every list
   made here is CC0 too, like the rest of the project's own work. Nothing
   from Wikipedia or Wiktionary is read.

   Fields:
     slug       the theme's part of each list's id: <lang>-<slug>.
     name       the list's name in English, the site's language.
     short      the name on a link preview's chip (with " (es)" for
                another language), at most 22 characters.
     about      what the words are, for the summary ("chemical elements").
     select     the SPARQL body. It binds ?i (the item) and ?s (its
                sitelinks: how many Wikipedias have an article on it),
                and may bind ?n (a fixed order), ?sym (a symbol) and
                ?taxon (a taxon's Latin name).
     order      "fixed": by ?n; otherwise by sitelinks, most first, which
                puts the best-known entries at the head.
     closed     the size of a closed set. The English list must hold all
                of it; another language at least CLOSED_SHARE of it.
     max        the most entries a list keeps (plan, section 7: 5,000 at
                most for a theme).
     marks      characters besides letters, spaces, hyphens and
                apostrophes a label may hold ("C++", "C#").
     minLetters the fewest letters an entry may have (2 unless set).
     strip      per language, a pattern taken off the front of a label.
     noNumerals true where an entry with a Roman numeral as a word is a
                number, not a name ("Jupiter LII").
     common     true where the label is a common name: a label equal to
                the taxon's Latin name is dropped (plan, section 5.4).
     langs      the languages built in this phase.
     facts      members a list must hold, and one it must not (the gate
                check-wordlist-themes reads these). */

/* Phase 1 built English, Spanish and German; phase 2 adds French and
   Arabic, the first list written right to left (plans/word-lists.md). */
export const LANGS = ["en", "es", "de", "fr", "ar"];
export const LANG_NAMES = { en: "English", es: "Spanish", de: "German", fr: "French", ar: "Arabic" };
export const MIN = 100;          // a list's floor (plan, section 7)
export const CLOSED_MIN = 40;    // the floor for a closed set (question 10)
export const CLOSED_SHARE = 0.7; // another language keeps a closed set at 70 percent (section 5.4)

const PLANETS = "wd:Q308 wd:Q313 wd:Q2 wd:Q111 wd:Q319 wd:Q193 wd:Q324 wd:Q332";

export const THEMES = [
  {
    slug: "elements", name: "Chemical elements", short: "Elements", about: "chemical elements",
    select: "?i wdt:P31 wd:Q11344; wdt:P1086 ?n. FILTER(?n >= 1 && ?n <= 118) OPTIONAL { ?i wdt:P246 ?sym } ?i wikibase:sitelinks ?s .",
    order: "fixed", closed: 118, max: 118,
    facts: { has: { en: "oxygen", es: "oxígeno", de: "Sauerstoff", fr: "oxygène", ar: "أكسجين" }, not: "kryptonite" },
  },
  {
    slug: "constellations", name: "Constellations", short: "Constellations", about: "constellations",
    /* The modern constellations each carry their three-letter
       abbreviation (P1813); the old and obsolete ones do not. */
    select: "?i wdt:P31/wdt:P279* wd:Q8928; wdt:P1813 ?ab; wikibase:sitelinks ?s . FILTER(?s >= 5)",
    closed: 88, max: 88,
    facts: { has: { en: "Orion", es: "Orión", de: "Orion", fr: "Orion", ar: "الجبار" }, not: "Argo Navis" },
  },
  {
    slug: "planets-moons", name: "Planets, dwarf planets and moons", short: "Planets and moons", about: "planets, dwarf planets and their named moons",
    /* The eight planets, the dwarf planets (Q2199) with an article in at
       least 40 Wikipedias, and the moons of both. A moon still known by
       a number ("Jupiter LII", "S/2004 S 7") is left out. */
    select: `{ VALUES ?i { ${PLANETS} } } UNION { ?i wdt:P31 wd:Q2199; wikibase:sitelinks ?d . FILTER(?d >= 40) } UNION { ?i wdt:P31/wdt:P279* wd:Q2537; wdt:P397 ?p . { VALUES ?p { ${PLANETS} } } UNION { ?p wdt:P31 wd:Q2199; wikibase:sitelinks ?e . FILTER(?e >= 40) } } ?i wikibase:sitelinks ?s .`,
    max: 400, noNumerals: true,
    facts: { has: { en: "Jupiter", es: "Júpiter", de: "Jupiter", fr: "Jupiter", ar: "المشتري" }, not: "Sun" },
  },
  {
    slug: "dog-breeds", name: "Dog breeds", short: "Dog breeds", about: "dog breeds",
    select: "?i wdt:P31 wd:Q39367; wikibase:sitelinks ?s . FILTER(?s >= 2)",
    max: 400,
    facts: { has: { en: "beagle", es: "beagle", de: "Beagle", fr: "beagle" }, not: "Siamese" },
  },
  {
    slug: "cat-breeds", name: "Cat breeds", short: "Cat breeds", about: "cat breeds",
    select: "?i wdt:P31 wd:Q43577; wikibase:sitelinks ?s .",
    max: 300,
    facts: { has: { en: "Siamese", es: "Siamés", de: "Siamkatze", fr: "Siamois" }, not: "Beagle" },
  },
  {
    slug: "birds-of-prey", name: "Birds of prey", short: "Birds of prey", about: "birds of prey: eagles, hawks, falcons, owls and their kin",
    /* Species of the hawks and eagles, the falcons and the owls, by
       their order three or four steps up the tree of life. */
    select: "?i wdt:P105 wd:Q7432; wdt:P225 ?taxon. { ?i wdt:P171/wdt:P171/wdt:P171 ?o } UNION { ?i wdt:P171/wdt:P171/wdt:P171/wdt:P171 ?o } VALUES ?o { wd:Q19870 wd:Q21736 wd:Q25371 } ?i wikibase:sitelinks ?s .",
    max: 600, common: true,
    facts: { has: { en: "Golden Eagle", es: "Águila real", de: "Steinadler", fr: "Aigle royal", ar: "عقاب ذهبية" }, not: "Sparrow" },
  },
  {
    slug: "instruments", name: "Musical instruments", short: "Instruments", about: "musical instruments",
    /* Every kind of instrument, however far down the tree, with an
       article in at least 25 Wikipedias. */
    select: "?i wdt:P279+ wd:Q34379; wikibase:sitelinks ?s . FILTER(?s >= 25)",
    max: 300,
    facts: { has: { en: "violin", es: "violín", de: "Violine", fr: "violon", ar: "كمان" }, not: "microphone" },
  },
  {
    slug: "programming-languages", name: "Programming languages", short: "Coding languages", about: "programming languages",
    select: "?i wdt:P31/wdt:P279* wd:Q9143; wikibase:sitelinks ?s . FILTER(?s >= 8)",
    max: 500, marks: "+#", minLetters: 1,
    facts: { has: { en: "C++", es: "C++", de: "C++", fr: "C++", ar: "سي++" }, not: "English" },
  },
  {
    slug: "gods", name: "Gods of Greece and Rome", short: "Greek, Roman gods", about: "gods and goddesses of Greece and Rome",
    select: "{ ?i wdt:P31 wd:Q22989102 } UNION { ?i wdt:P31 wd:Q11688446 } ?i wikibase:sitelinks ?s . FILTER(?s >= 3)",
    max: 500,
    facts: { has: { en: "Zeus", es: "Zeus", de: "Zeus", fr: "Zeus", ar: "زيوس" }, not: "Odin" },
  },
  {
    slug: "languages", name: "Languages of the world", short: "World languages", about: "languages of the world",
    select: "?i wdt:P31 wd:Q1288568; wikibase:sitelinks ?s . FILTER(?s >= 40)",
    max: 500,
    /* Spanish labels often begin "idioma" or "lengua" ("idioma bodo");
       the list keeps the name alone, as the other labels do. */
    strip: { es: "^(?:idioma|lengua) " },
    facts: { has: { en: "Swahili", es: "suajili", de: "Swahili", fr: "swahili", ar: "السواحلية" }, not: "Python" },
  },
  {
    slug: "sports", name: "Sports", short: "Sports", about: "sports",
    select: "?i wdt:P31 wd:Q31629; wikibase:sitelinks ?s . FILTER(?s >= 15)",
    max: 300,
    facts: { has: { en: "tennis", es: "tenis", de: "Tennis", fr: "tennis", ar: "كرة المضرب" }, not: "violin" },
  },
];

/* Element symbols: one list, the same in every language, made from the
   elements snapshot (its ?sym), in the order of their atomic numbers. */
export const SYMBOLS = { id: "element-symbols", name: "Element symbols", short: "Element symbols", from: "elements", closed: 118 };

/* The languages a snapshot keeps labels for: English and every language
   in src/_data/languages.js, by Wikidata's own codes (Norwegian Bokmål
   is "nb" there, "no" here), so phase 1's report can measure how far
   each theme's labels reach. */
export const WIKIDATA_CODE = { no: "nb" };
