/* Plants and fungi: the themes of trees, flowers, fungi, food plants and
   botany's own words. The fields are described in ../themes.mjs.

   Wikidata names most plant species only in Latin, so a clade's query
   takes its better-known species whatever their label (their names in
   other languages, and the scientific list), and ITIS (CC0) adds its
   common names. */

/* The species under one order or family with an article in at least
   `floor` Wikipedias. */
const species = (root, floor) =>
  `?i wdt:P171+ wd:${root} . ?i wikibase:sitelinks ?s . FILTER(?s >= ${floor}) ?i wdt:P105 wd:Q7432 . ?i wdt:P225 ?taxon .`;
const under = (roots, floor) => roots.map((r) => species(r, floor));

export default [
  {
    slug: "flowering-plants", family: "nature", name: "Flowering plants", short: "Flowers", about: "flowering plants, wild and grown",
    select: under(["Q2022672", "Q27341", "Q689001", "Q21138", "Q21779", "Q1096533", "Q21788", "Q793205", "Q2538910", "Q21904", "Q132694", "Q21020", "Q21023", "Q21808", "Q21870", "Q2946383", "Q2716692", "Q290349", "Q21769", "Q21860", "Q21875", "Q905458", "Q747698", "Q21774", "Q21737", "Q2274399", "Q21881", "Q21761", "Q21754", "Q14272", "Q21846", "Q745931", "Q23937540", "Q21742", "Q21801", "Q53478", "Q27187", "Q21887", "Q21908", "Q23937548", "Q21866", "Q27421", "Q21891", "Q269303", "Q9055339", "Q653782", "Q1194372", "Q27287", "Q21838", "Q21021", "Q21895", "Q21851", "Q26316", "Q21855", "Q21723", "Q2704173", "Q23942653", "Q2064321", "Q203779", "Q21899", "Q25400", "Q155802", "Q25308", "Q157167", "Q155848", "Q155941", "Q14554941", "Q44448", "Q156360", "Q43238", "Q155843", "Q156169", "Q156529", "Q148821"], 15),
    max: 10000, common: true, scientific: true, itis: ["Magnoliopsida"],
    facts: { has: { en: "common sunflower" }, not: "Scots pine" },
  },
  {
    slug: "trees", family: "nature", name: "Trees", short: "Trees", about: "trees: conifers, oaks, willows, maples, and more",
    select: under(["Q1329304", "Q145977", "Q158487", "Q156064", "Q216944", "Q120228", "Q156311", "Q42292"], 5),
    max: 10000, common: true, scientific: true, itis: ["Pinopsida", "Fagaceae", "Salicaceae", "Betulaceae", "Juglandaceae", "Magnoliaceae", "Ulmaceae", "Acer"],
    facts: { has: { en: "English oak" }, not: "Tomato" },
  },
  {
    slug: "conifers", family: "nature", name: "Conifers", short: "Conifers", about: "conifers: pines, firs, cedars, and their kin",
    select: under(["Q1329304"], 1),
    max: 10000, common: true, scientific: true, itis: ["Pinopsida"],
    facts: { has: { en: "Scots pine" }, not: "White Oak" },
  },
  {
    slug: "orchids", family: "nature", name: "Orchids", short: "Orchids", about: "orchids",
    select: under(["Q25308"], 8),
    max: 10000, common: true, scientific: true, itis: ["Orchidaceae"],
    facts: { has: { en: "vanilla" }, not: "Tulip" },
  },
  {
    slug: "daisies", family: "nature", name: "Daisies and their kin", short: "Daisy family", about: "plants of the daisy family",
    select: under(["Q25400"], 5),
    max: 10000, common: true, scientific: true, itis: ["Asteraceae"],
    facts: { has: { en: "common sunflower" }, not: "Buttercup" },
  },
  {
    slug: "legumes", family: "nature", name: "Peas, beans, and legumes", short: "Legumes", about: "plants of the pea family",
    select: under(["Q44448"], 10),
    max: 10000, common: true, scientific: true, itis: ["Fabaceae"],
    facts: { has: { en: "soybean" }, not: "Wheat" },
  },
  {
    slug: "grasses", family: "nature", name: "Grasses, sedges, and rushes", short: "Grasses", about: "grasses, grains, sedges, and rushes",
    select: under(["Q43238", "Q155843", "Q156169"], 10),
    max: 10000, common: true, scientific: true, itis: ["Poaceae", "Cyperaceae", "Juncaceae"],
    facts: { has: { en: "maize" }, not: "Daisy" },
  },
  {
    slug: "ferns", family: "nature", name: "Ferns and clubmosses", short: "Ferns", about: "ferns, horsetails, and clubmosses",
    select: under(["Q373615", "Q1149748"], 5),
    max: 10000, common: true, scientific: true, itis: ["Polypodiopsida", "Lycopodiopsida"],
    facts: { has: { en: "male woodfern" }, not: "Dandelion" },
  },
  {
    slug: "mosses", family: "nature", name: "Mosses", short: "Mosses", about: "mosses",
    select: under(["Q25347"], 8),
    max: 10000, common: true, scientific: true, itis: ["Bryophyta"],
    facts: { has: { en: "prairie sphagnum" }, not: "Bracken" },
  },
  {
    slug: "cacti", family: "nature", name: "Cacti and stonecrops", short: "Cacti", about: "cacti, stonecrops, and other succulents of their families",
    select: under(["Q14560", "Q155938"], 2),
    max: 10000, common: true, scientific: true, itis: ["Cactaceae", "Crassulaceae"],
    facts: { has: { en: "saguaro" }, not: "Dandelion" },
  },
  {
    slug: "rose-family", family: "nature", name: "Roses and their kin", short: "Rose family", about: "plants of the rose family",
    select: under(["Q46299"], 4),
    max: 10000, common: true, scientific: true, itis: ["Rosaceae"],
    facts: { has: { en: "strawberry" }, not: "Dandelion" },
  },
  {
    slug: "mint-family", family: "nature", name: "Mints and their kin", short: "Mint family", about: "plants of the mint family",
    select: under(["Q53476"], 4),
    max: 10000, common: true, scientific: true, itis: ["Lamiaceae"],
    facts: { has: { en: "basil" }, not: "Dandelion" },
  },
  {
    slug: "lilies", family: "nature", name: "Lilies and bulbs", short: "Lilies", about: "lilies, irises, onions, and other plants from bulbs",
    select: under(["Q53478", "Q155848", "Q155941", "Q157167"], 6),
    max: 10000, common: true, scientific: true, itis: ["Liliales", "Amaryllidaceae", "Iridaceae", "Asparagaceae"],
    facts: { has: { en: "onion" }, not: "Dandelion" },
  },
  {
    slug: "fruits", family: "nature", name: "Fruits and their varieties", short: "Fruits", about: "fruits and their varieties",
    /* Every kind and variety of fruit, without what is made of one and
       without the registered regional products. */
    select: "?i wdt:P279+ wd:Q3314483; wikibase:sitelinks ?s . ?i rdfs:label ?en . FILTER(LANG(?en) = \"en\") FILTER(?s >= 1 && !REGEX(?en, \"PDO|PGI|IGP| PAT$|^(dried|canned|frozen|roasted|preserved|grated|pickled|marinated|stuffed|sliced) | (chips?|jam|juice|paste|spur type)$\", \"i\")) OPTIONAL { ?i wdt:P225 ?taxon }",
    max: 10000, langs: ["en", "ar", "nl", "fr", "de", "id", "it", "pl", "pt", "ru", "es"], common: true, terms: true, varieties: true,
    facts: { has: { en: "apple" }, not: "carrot" },
  },
  {
    slug: "vegetables", family: "nature", name: "Vegetables", short: "Vegetables", about: "vegetables and their varieties",
    select: "?i wdt:P279+ wd:Q11004; wikibase:sitelinks ?s . ?i rdfs:label ?en . FILTER(LANG(?en) = \"en\") FILTER(?s >= 1 && !REGEX(?en, \"PDO|PGI|IGP| PAT$|pickle|kimchi|zuke|torshi|salad|sprouting|^(dried|canned|frozen|roasted|preserved|pre-cut) \", \"i\")) MINUS { ?i wdt:P279* wd:Q10903920 } OPTIONAL { ?i wdt:P225 ?taxon }",
    max: 5000, common: true, terms: true, varieties: true,
    facts: { has: { en: "carrot" }, not: "banana" },
  },
  {
    slug: "herbs-spices", family: "nature", name: "Herbs and spices", short: "Herbs, spices", about: "herbs, spices, and seasonings",
    select: "VALUES ?c { wd:Q42527 wd:Q207123 } ?i wdt:P279+ ?c; wikibase:sitelinks ?s . ?i rdfs:label ?en . FILTER(LANG(?en) = \"en\") FILTER(?s >= 1 && !REGEX(?en, \"PDO|PGI|IGP| PAT$|^(dried|canned|frozen|deep-frozen|powdered|sliced|minced) |tomato|cannabis\", \"i\")) OPTIONAL { ?i wdt:P225 ?taxon }",
    /* Salts are minerals, and these words name no herb. */
    drop: /\bsalts?\b|sel gris|fleur de sel|kala namak|jugyeom|asín tibuok|^(?:aromatic plant|culinary herb|strewing herb|wild herb|sacred herbs|spice mix|herb vinegar|spinach|lemon powder|vanilla sugar|cinnamon sugar)$/i,
    max: 5000, common: true, terms: true, varieties: true,
    facts: { has: { en: "cinnamon" }, not: "carrot" },
  },
  {
    slug: "plant-parts", family: "nature", name: "Parts of a plant", short: "Plant parts", about: "parts of a plant and words of botany",
    /* The structures and organs of plants and fungi, and their sorts two
       steps down, without the fruits and foods that hang below them. */
    select: [
      "?i wdt:P31 ?c . VALUES ?c { wd:Q20011319 wd:Q24060707 wd:Q3389552 } ?i wikibase:sitelinks ?s .",
      "?i wdt:P279 ?c . VALUES ?c { wd:Q20011319 wd:Q24060707 wd:Q3389552 } ?i wikibase:sitelinks ?s .",
      "?c wdt:P279 ?k . VALUES ?k { wd:Q20011319 wd:Q24060707 } ?i wdt:P279 ?c . ?i wikibase:sitelinks ?s . FILTER(?s >= 4)",
    ],
    max: 1000, terms: true,
    /* No name is among them, so every first word is small. */
    lower: /(?!)/,
    facts: { has: { en: "petal" }, not: "carrot" },
  },
  {
    slug: "plant-families", family: "nature", name: "Plant families", short: "Plant families", about: "families of plants",
    select: [1, 2, 3].map((steps) => `VALUES ?o { wd:Q2022672 wd:Q27341 wd:Q689001 wd:Q21138 wd:Q21779 wd:Q1096533 wd:Q21788 wd:Q793205 wd:Q2538910 wd:Q21904 wd:Q132694 wd:Q21020 wd:Q21023 wd:Q21808 wd:Q21870 wd:Q2946383 wd:Q2716692 wd:Q290349 wd:Q21769 wd:Q21860 wd:Q21875 wd:Q905458 wd:Q747698 wd:Q21774 wd:Q21737 wd:Q2274399 wd:Q21881 wd:Q21761 wd:Q21754 wd:Q14272 wd:Q21846 wd:Q745931 wd:Q23937540 wd:Q21742 wd:Q21801 wd:Q53478 wd:Q27187 wd:Q21887 wd:Q21908 wd:Q23937548 wd:Q21866 wd:Q27421 wd:Q21891 wd:Q269303 wd:Q9055339 wd:Q653782 wd:Q1194372 wd:Q27287 wd:Q21838 wd:Q21021 wd:Q21895 wd:Q21851 wd:Q26316 wd:Q21855 wd:Q21723 wd:Q2704173 wd:Q23942653 wd:Q2064321 wd:Q203779 wd:Q21899 } ?i wdt:P105 wd:Q35409 . ?i ${Array(steps).fill("wdt:P171").join("/")} ?o . ?i wdt:P225 ?taxon . ?i wikibase:sitelinks ?s . FILTER(?s >= 5)`),
    max: 2000, langs: ["en", "ar", "de", "pl", "ru"],
    facts: { has: { en: "Rosaceae" }, not: "Felidae" },
  },
];
