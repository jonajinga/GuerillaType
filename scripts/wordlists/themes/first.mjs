/* The first eleven themes (phases 1 and 2, December 21 and 22, 2026).
   The fields are described in ../themes.mjs. */
const PLANETS = "wd:Q308 wd:Q313 wd:Q2 wd:Q111 wd:Q319 wd:Q193 wd:Q324 wd:Q332";

export default [
  {
    slug: "elements", family: "science", name: "Chemical elements", short: "Elements", about: "chemical elements",
    select: "?i wdt:P31 wd:Q11344; wdt:P1086 ?n. FILTER(?n >= 1 && ?n <= 118) OPTIONAL { ?i wdt:P246 ?sym } ?i wikibase:sitelinks ?s .",
    order: "fixed", closed: 118, max: 118,
    facts: { has: { en: "oxygen", es: "oxígeno", de: "Sauerstoff", fr: "oxygène", ar: "أكسجين" }, not: "kryptonite" },
  },
  {
    slug: "constellations", family: "science", name: "Constellations", short: "Constellations", about: "constellations",
    /* The modern constellations each carry their three-letter
       abbreviation (P1813); the old and obsolete ones do not. */
    select: "?i wdt:P31/wdt:P279* wd:Q8928; wdt:P1813 ?ab; wikibase:sitelinks ?s . FILTER(?s >= 5)",
    closed: 88, max: 88,
    facts: { has: { en: "Orion", es: "Orión", de: "Orion", fr: "Orion", ar: "الجبار" }, not: "Argo Navis" },
  },
  {
    slug: "planets-moons", family: "science", name: "Planets and moons", short: "Planets and moons", about: "planets, dwarf planets and their named moons",
    /* The eight planets, the dwarf planets (Q2199) with an article in at
       least 40 Wikipedias, and the moons of both. A moon still known by
       a number ("Jupiter LII", "S/2004 S 7") is left out. */
    select: `{ VALUES ?i { ${PLANETS} } } UNION { ?i wdt:P31 wd:Q2199; wikibase:sitelinks ?d . FILTER(?d >= 40) } UNION { ?i wdt:P31/wdt:P279* wd:Q2537; wdt:P397 ?p . { VALUES ?p { ${PLANETS} } } UNION { ?p wdt:P31 wd:Q2199; wikibase:sitelinks ?e . FILTER(?e >= 40) } } ?i wikibase:sitelinks ?s .`,
    max: 400, noNumerals: true,
    facts: { has: { en: "Jupiter", es: "Júpiter", de: "Jupiter", fr: "Jupiter", ar: "المشتري" }, not: "Sun" },
  },
  {
    slug: "dog-breeds", family: "nature", name: "Dog breeds", short: "Dog breeds", about: "dog breeds",
    select: "?i wdt:P31 wd:Q39367; wikibase:sitelinks ?s . FILTER(?s >= 2)",
    max: 400,
    facts: { has: { en: "beagle", es: "beagle", de: "Beagle", fr: "beagle" }, not: "Siamese" },
  },
  {
    slug: "cat-breeds", family: "nature", name: "Cat breeds", short: "Cat breeds", about: "cat breeds",
    select: "?i wdt:P31 wd:Q43577; wikibase:sitelinks ?s .",
    max: 300,
    facts: { has: { en: "Siamese", es: "Siamés", de: "Siamkatze", fr: "siamois" }, not: "Beagle" },
  },
  {
    slug: "birds-of-prey", family: "nature", name: "Birds of prey", short: "Birds of prey", about: "birds of prey: eagles, hawks, falcons, owls and their kin",
    /* Species of the hawks and eagles, the falcons and the owls, by
       their order three or four steps up the tree of life. */
    select: "?i wdt:P105 wd:Q7432; wdt:P225 ?taxon. { ?i wdt:P171/wdt:P171/wdt:P171 ?o } UNION { ?i wdt:P171/wdt:P171/wdt:P171/wdt:P171 ?o } VALUES ?o { wd:Q19870 wd:Q21736 wd:Q25371 } ?i wikibase:sitelinks ?s .",
    max: 1000, common: true, scientific: true, itis: ["Accipitriformes", "Falconiformes", "Strigiformes"],
    facts: { has: { en: "golden eagle", es: "águila real", de: "Steinadler", fr: "aigle royal", ar: "عقاب ذهبية" }, not: "Sparrow" },
  },
  {
    slug: "instruments", family: "culture", name: "Musical instruments", short: "Instruments", about: "musical instruments",
    /* Every kind of instrument, however far down the tree, with an
       article in at least 25 Wikipedias. */
    select: "?i wdt:P279+ wd:Q34379; wikibase:sitelinks ?s . FILTER(?s >= 25)",
    max: 300,
    facts: { has: { en: "violin", es: "violín", de: "Violine", fr: "violon", ar: "كمان" }, not: "microphone" },
  },
  {
    slug: "programming-languages", family: "culture", name: "Programming languages", short: "Coding languages", about: "programming languages",
    select: "?i wdt:P31/wdt:P279* wd:Q9143; wikibase:sitelinks ?s . FILTER(?s >= 8)",
    max: 500, marks: "+#", minLetters: 1,
    facts: { has: { en: "C++", es: "C++", de: "C++", fr: "C++", ar: "سي++" }, not: "English" },
  },
  {
    slug: "gods", family: "culture", name: "Gods of Greece and Rome", short: "Greek, Roman gods", about: "gods and goddesses of Greece and Rome",
    select: "{ ?i wdt:P31 wd:Q22989102 } UNION { ?i wdt:P31 wd:Q11688446 } ?i wikibase:sitelinks ?s . FILTER(?s >= 3)",
    max: 500,
    facts: { has: { en: "Zeus", es: "Zeus", de: "Zeus", fr: "Zeus", ar: "زيوس" }, not: "Odin" },
  },
  {
    slug: "languages", family: "culture", name: "Languages of the world", short: "World languages", about: "languages of the world",
    select: "?i wdt:P31 wd:Q1288568; wikibase:sitelinks ?s . FILTER(?s >= 40)",
    max: 500,
    /* Spanish labels often begin "idioma" or "lengua" ("idioma bodo");
       the list keeps the name alone, as the other labels do. */
    strip: { es: "^(?:idioma|lengua) " },
    facts: { has: { en: "Swahili", es: "suajili", de: "Swahili", fr: "swahili", ar: "السواحلية" }, not: "Python" },
  },
  {
    slug: "sports", family: "culture", name: "Sports", short: "Sports", about: "sports",
    select: "?i wdt:P31 wd:Q31629; wikibase:sitelinks ?s . FILTER(?s >= 15)",
    max: 300,
    facts: { has: { en: "tennis", es: "tenis", de: "Tennis", fr: "tennis", ar: "كرة المضرب" }, not: "violin" },
  },
];

