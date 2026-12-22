/* Animals: living species under their clades, horse breeds, and the
   genera of the dinosaurs. A common-name list takes every species that
   Wikidata gives an English name other than its Latin one; the
   scientific list comes from the same items. */

const EN = 'rdfs:label ?en . FILTER(LANG(?en) = "en")';
const NAMED = `?i wdt:P225 ?taxon; wikibase:sitelinks ?s; ${EN} FILTER(STR(?en) != ?taxon) FILTER(?s >= 1)`;
/* Species under a clade small enough to be walked from the top. */
const under = (clades) => `VALUES ?o { ${clades} } ?i wdt:P171+ ?o; wdt:P105 wd:Q7432 . ${NAMED}`;
/* A larger clade is walked from each species up ("forward"), in bands of
   sitelinks so that no one query runs too long. */
const bands = (body, cuts) => cuts.map((from, k) => body(`FILTER(?s >= ${from}${k + 1 < cuts.length ? ` && ?s < ${cuts[k + 1]}` : ""})`));
const up = (clade, cuts) => bands((range) => `?i wikibase:sitelinks ?s . ${range} ?i wdt:P105 wd:Q7432; wdt:P225 ?taxon . ?i wdt:P171+ wd:${clade} . hint:Prior hint:gearing "forward". ?i ${EN} FILTER(STR(?en) != ?taxon)`, cuts);

const living = (slug, name, short, about, select, has, not, max = 5000) => ({
  slug, family: "nature", name, short, about, select, max, common: true, scientific: true, facts: { has, not },
});

export default [
  living("mammals", "Mammals", "Mammals", "mammals", under("wd:Q7377"), "lion", "penguin"),
  living("sea-mammals", "Whales, dolphins, and seals", "Sea mammals", "sea mammals: whales, dolphins, seals, sea lions, and sea cows", under("wd:Q160 wd:Q30263 wd:Q25431"), "blue whale", "great white shark"),
  living("primates", "Primates", "Primates", "primates: apes, monkeys, lemurs, and their kin", under("wd:Q7380"), "common chimpanzee", "giant panda"),
  living("carnivores", "Carnivores", "Carnivores", "carnivores: cats, dogs, bears, weasels, seals, and their kin", under("wd:Q25306"), "tiger", "great white shark"),
  living("rodents", "Rodents", "Rodents", "rodents: mice, rats, squirrels, beavers, and their kin", under("wd:Q10850"), "house mouse", "European rabbit"),
  living("bats", "Bats", "Bats", "bats", under("wd:Q28425"), "common vampire bat", "barn owl"),
  living("birds", "Birds", "Birds", "birds", under("wd:Q5113"), "mallard", "common vampire bat", 10000),
  living("songbirds", "Songbirds", "Songbirds", "songbirds", under("wd:Q194240"), "House Sparrow", "Mallard"),
  living("parrots", "Parrots", "Parrots", "parrots, parakeets, macaws, cockatoos, and their kin", under("wd:Q31431"), "Budgerigar", "Toco Toucan"),
  /* FishBase's species id marks the fish. */
  living("fish", "Fish", "Fish", "fish", bands((range) => `?i wdt:P938 ?fb; wikibase:sitelinks ?s . ${range} ?i wdt:P225 ?taxon . ?i ${EN} FILTER(STR(?en) != ?taxon)`, [1, 8, 9, 10, 11, 13, 17]), "Atlantic salmon", "blue whale", 10000),
  living("sharks-rays", "Sharks and rays", "Sharks, rays", "sharks and rays", under("wd:Q194257"), "great white shark", "Atlantic salmon"),
  living("reptiles", "Reptiles", "Reptiles", "reptiles: snakes, lizards, turtles, and crocodiles", ["wd:Q25537662", "wd:Q223044 wd:Q25363 wd:Q15099738"].map(under).concat(`?i wdt:P171+ wd:Q122422; wdt:P105 wd:Q7432 . MINUS { ?i wdt:P171+ wd:Q25537662 } ${NAMED}`), "Komodo dragon", "common frog", 10000),
  living("snakes", "Snakes", "Snakes", "snakes", under("wd:Q25537662"), "king cobra", "slow worm"),
  living("amphibians", "Frogs and other amphibians", "Amphibians", "amphibians: frogs, toads, salamanders, and newts", under("wd:Q10908"), "common frog", "Komodo dragon"),
  living("insects", "Insects", "Insects", "insects", up("Q1390", [8, 9, 10, 12, 16, 25]), "monarch butterfly", "European garden spider"),
  living("butterflies-moths", "Butterflies and moths", "Butterflies", "butterflies and moths", up("Q28319", [5, 8, 10, 14]), "monarch butterfly", "western honey bee"),
  living("beetles", "Beetles", "Beetles", "beetles", up("Q22671", [5, 8, 9, 10, 14]), "seven-spot ladybird", "western honey bee"),
  living("spiders", "Spiders", "Spiders", "spiders", up("Q1357", [1, 8, 10]), "European garden spider", "common octopus"),
  living("mollusks", "Snails, clams, and octopuses", "Mollusks", "mollusks: snails, clams, squid, octopuses, and their kin", up("Q25326", [3, 8, 9, 10, 13]), "common octopus", "European lobster"),
  {
    slug: "dinosaurs", family: "nature", name: "Dinosaurs", short: "Dinosaurs", about: "dinosaurs, by the names of their genera",
    select: `?i wdt:P171+ wd:Q430; wdt:P105 wd:Q34740 . MINUS { ?i wdt:P171+ wd:Q5113 } ?i wikibase:sitelinks ?s; ${EN} FILTER(?s >= 1)`,
    max: 5000, facts: { has: "Tyrannosaurus", not: "Pteranodon" },
  },
  {
    slug: "horse-breeds", family: "nature", name: "Horse and pony breeds", short: "Horse breeds", about: "horse and pony breeds",
    select: `?i wdt:P31 wd:Q1160573; wikibase:sitelinks ?s; ${EN} FILTER(?s >= 1)`,
    max: 5000, facts: { has: "Shetland pony", not: "Hereford" },
  },
];
