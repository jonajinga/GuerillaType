/* The physical sciences: the sky, the laboratory, physics, and mathematics.
   The fields are described in ../themes.mjs. */
const EN = "?i rdfs:label ?en . FILTER(LANG(?en) = \"en\")";
const S = (min) => `?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* Everything of a class: its instances and subclasses, however far down. */
const under = (q, min = 1) => `?i (wdt:P31|wdt:P279)/wdt:P279* wd:${q} . ${S(min)}`;
/* One unit under every metric prefix, or squared, is the same word over
   again, so such a form is asked for only where it is well known. */
const PREFIXED = 'FILTER(?s >= 30 || !REGEX(?en, "^(quetta|ronna|yotta|zetta|exa|peta|tera|giga|mega|kilo|hecto|deca|deka|deci|centi|milli|micro|nano|pico|femto|atto|zepto|yocto|ronto|quecto|kibi|mebi|gibi|tebi|pebi|exbi|zebi|yobi|square |cubic |unit of )| per |reciprocal ", "i"))';
/* A minor planet's label begins with its number ("4 Vesta"). */
const NUMBERED = "^\\(?\\d+\\)? +";

export default [
  {
    slug: "star-names", family: "science", name: "Names of stars", short: "Star names", about: "proper names of stars",
    /* Items with a spectral class. A catalog number holds a digit, and a
       Bayer or variable-star designation is a letter and a genitive, so
       only one word, or a name ending in "star", is asked for. */
    select: `?i wdt:P215 ?sp . ${S(3)} FILTER(REGEX(?en, "^[A-Z][a-z'\u2019]+$|[Ss]tar$|^(Proxima|Cor|Kaus|Rigil|Zubenel|Deneb) [A-Z][a-z]+$"))`,
    max: 5000,
    facts: { has: { en: "Sirius" }, not: "Andromeda Galaxy" },
  },
  {
    slug: "asteroids", family: "science", name: "Names of asteroids", short: "Asteroids", about: "named asteroids",
    select: ["?i wdt:P31 wd:Q3863; wikibase:sitelinks ?s . FILTER(?s >= 25)", "VALUES ?i { wd:Q596 wd:Q3030 } ?i wikibase:sitelinks ?s ."],
    max: 5000, noNumerals: true,
    strip: Object.fromEntries(["en", "ar", "nl", "fr", "de", "id", "it", "pl", "pt", "ru", "es", "tr"].map((l) => [l, NUMBERED])),
    facts: { has: { en: "Vesta" }, not: "Sirius" },
  },
  {
    slug: "moon-craters", family: "science", name: "Craters of the Moon", short: "Moon craters", about: "names of craters on the Moon",
    /* A satellite crater is a name and a letter ("Abbe H"). */
    select: `?i wdt:P31 wd:Q1348589 . ${S(1)} FILTER(!REGEX(?en, " [A-Z]{1,2}$"))`,
    max: 5000,
    facts: { has: { en: "Archimedes" }, not: "Olympus Mons" },
  },
  {
    slug: "lab-equipment", family: "science", name: "Laboratory equipment", short: "Lab equipment", about: "laboratory equipment",
    select: [`?i wdt:P279+ wd:Q834028 . ${S(1)} FILTER(!REGEX(?en, "agar|broth|medium|treatment|reningsverk|Kl..r", "i"))`, `?i wdt:P279+ wd:Q657709 . ${S(1)}`],
    max: 5000, oneSmall: true, terms: true,
    facts: { has: { en: "beaker" }, not: "hammer" },
  },
  {
    slug: "alloys", family: "science", name: "Alloys", short: "Alloys", about: "alloys",
    select: under("Q37756"),
    max: 5000, terms: true,
    facts: { has: { en: "bronze" }, not: "iron" },
  },
  {
    slug: "dyes-pigments", family: "science", name: "Dyes and pigments", short: "Dyes, pigments", about: "dyes and pigments",
    select: [under("Q161179"), under("Q189720")].map((q) => q + ' FILTER(!REGEX(?en, "^Fragment"))'),
    max: 5000, oneSmall: true, terms: true,
    facts: { has: { en: "saffron" }, not: "turpentine" },
  },
  {
    slug: "units", family: "science", name: "Units of measurement", short: "Units", about: "units of measurement",
    /* A unit says which quantity it measures (P111). */
    select: `?i wdt:P111 ?pq . ${S(1)} FILTER NOT EXISTS { ?i wdt:P31/wdt:P279* wd:Q8142 } ${PREFIXED}`,
    max: 5000, oneSmall: true, terms: true,
    facts: { has: { en: "kilogram" }, not: "dollar" },
  },
  {
    slug: "physics-quantities", family: "science", name: "Physical quantities", short: "Quantities", about: "physical quantities and constants",
    select: [`?i wdt:P4020 ?d . ${S(1)}`, `?i wdt:P31/wdt:P279? wd:Q107715 . ${S(2)}`],
    max: 5000, terms: true,
    facts: { has: { en: "energy" }, not: "kilogram" },
  },
  {
    slug: "shapes", family: "science", name: "Shapes and solids", short: "Shapes", about: "geometric shapes and solids",
    select: [under("Q37555"), under("Q172937"), `?i (wdt:P31|wdt:P279) wd:Q815741 . ${S(5)}`].map((q) => q + " FILTER NOT EXISTS { ?i wdt:P625 ?at }"),
    max: 5000, oneSmall: true, terms: true,
    facts: { has: { en: "triangle" }, not: "theorem" },
  },
  {
    slug: "theorems", family: "science", name: "Theorems", short: "Theorems", about: "named theorems",
    select: `?i wdt:P31 wd:Q65943 . ${S(1)}`,
    max: 5000, terms: true,
    facts: { has: { en: "Pythagorean theorem" }, not: "triangle" },
  },
  {
    slug: "math-terms", family: "science", name: "Mathematics terms", short: "Math terms", about: "mathematical concepts and branches of mathematics",
    select: [`?i wdt:P31 wd:Q24034552 . ${S(5)}`, `?i wdt:P31 wd:Q1936384 . ${S(3)}`, `?i wdt:P31 wd:Q122223767 . ${S(1)}`],
    max: 5000, oneSmall: true, terms: true,
    facts: { has: { en: "topology" }, not: "Pythagoras" },
  },
  {
    slug: "spacecraft", family: "science", name: "Spacecraft and satellites", short: "Spacecraft", about: "spacecraft, space probes, satellites, and space telescopes",
    select: [under("Q26529"), under("Q148578"), under("Q40218", 3)],
    max: 5000,
    facts: { has: { en: "Rosetta" }, not: "Andromeda Galaxy" },
  },
];
