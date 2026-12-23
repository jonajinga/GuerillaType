/* Animals: living species under their clades, horse breeds, and the
   genera of the dinosaurs. A common-name list takes every species that
   Wikidata gives an English name other than its Latin one; the
   scientific list comes from the same items. */

const EN = 'rdfs:label ?en . FILTER(LANG(?en) = "en")';
/* Species under a clade small enough to be walked from the top, in the
   order written: the service's own planner starts from the labels and runs
   out of time. `named` leaves out the species whose English label is only
   the Latin name; without it they stay, for the scientific list and ITIS. */
const under = (clades, named = false) => `hint:Query hint:optimizer "None". VALUES ?o { ${clades} } ?i wdt:P171+ ?o . ?i wdt:P105 wd:Q7432 . ?i wdt:P225 ?taxon . ?i wikibase:sitelinks ?s . FILTER(?s >= 1) ?i ${EN}${named ? " FILTER(STR(?en) != ?taxon)" : ""}`;
/* A field too large for one query, asked in bands of sitelinks. */
const bands = (body, cuts) => cuts.map((from, k) => body(`FILTER(?s >= ${from}${k + 1 < cuts.length ? ` && ?s < ${cuts[k + 1]}` : ""})`));

const living = (slug, name, short, about, select, has, not, itis, max = 10000) => ({
  slug, family: "nature", name, short, about, select, max, common: true, scientific: true, ...(itis ? { itis } : {}), facts: { has, not },
});
/* The same, for a clade walked in steps. Arabic is left out: most of its
   names here are the Latin ones spelled in Arabic letters. A theme names
   the other languages it leaves out: the Spanish bugs are, two in three of
   them, word for word from English, and half the Russian mollusks are
   spelled out from the Latin. */
const SURE = ["en", "es", "fr", "de", "it", "pt", "nl", "pl", "ru", "tr", "id"];
const crawling = (slug, name, short, about, clade, has, not, itis, more = {}) => ({ ...living(slug, name, short, about, undefined, has, not, itis), clade, langs: SURE, ...more });

export default [
  living("mammals", "Mammals", "Mammals", "mammals", under("wd:Q7377"), "lion", "penguin", ["Mammalia"]),
  living("sea-mammals", "Whales, dolphins, and seals", "Sea mammals", "sea mammals: whales, dolphins, seals, sea lions, and sea cows", under("wd:Q160 wd:Q30263 wd:Q25431"), "blue whale", "great white shark", ["Cetacea", "Sirenia", "Phocidae", "Otariidae", "Odobenidae"]),
  living("primates", "Primates", "Primates", "primates: apes, monkeys, lemurs, and their kin", under("wd:Q7380"), "chimpanzee", "giant panda", ["Primates"]),
  living("carnivores", "Carnivores", "Carnivores", "carnivores: cats, dogs, bears, weasels, seals, and their kin", under("wd:Q25306"), "tiger", "great white shark", ["Carnivora"]),
  living("rodents", "Rodents", "Rodents", "rodents: mice, rats, squirrels, beavers, and their kin", under("wd:Q10850"), "house mouse", "European rabbit", ["Rodentia"]),
  living("bats", "Bats", "Bats", "bats", under("wd:Q28425"), "common vampire bat", "barn owl", ["Chiroptera"]),
  living("birds", "Birds", "Birds", "birds", under("wd:Q5113", true), "mallard", "common vampire bat", ["Aves"]),
  living("songbirds", "Songbirds", "Songbirds", "songbirds", under("wd:Q194240"), "house sparrow", "mallard"),
  living("parrots", "Parrots", "Parrots", "parrots, parakeets, macaws, cockatoos, and their kin", under("wd:Q31431"), "budgerigar", "toco toucan", ["Psittaciformes"]),
  /* FishBase's species id marks the fish. */
  living("fish", "Fish", "Fish", "fish", bands((range) => `?i wdt:P938 ?fb; wikibase:sitelinks ?s . ${range} ?i wdt:P225 ?taxon . ?i ${EN} FILTER(STR(?en) != ?taxon)`, [1, 8, 9, 10, 11, 13, 17]), "Atlantic salmon", "blue whale", ["Actinopterygii", "Elasmobranchii", "Myxini", "Petromyzontiformes"]),
  living("sharks-rays", "Sharks and rays", "Sharks, rays", "sharks and rays", under("wd:Q194257"), "great white shark", "Atlantic salmon", ["Elasmobranchii"]),
  living("reptiles", "Reptiles", "Reptiles", "reptiles: snakes, lizards, turtles, and crocodiles", ["wd:Q122422", "wd:Q223044 wd:Q25363 wd:Q15099738"].map((c) => under(c, true)), "Komodo dragon", "common toad", ["Reptilia"]),
  living("snakes", "Snakes", "Snakes", "snakes", under("wd:Q25537662"), "king cobra", "slow worm", ["Serpentes"]),
  living("amphibians", "Frogs and other amphibians", "Amphibians", "amphibians: frogs, toads, salamanders, and newts", under("wd:Q10908"), "common frog", "Komodo dragon", ["Amphibia"]),
  /* The six families of butterflies, one query each. */
  living("butterflies", "Butterflies", "Butterflies", "butterflies", ["wd:Q59905", "wd:Q41559", "wd:Q156449", "wd:Q158717", "wd:Q232936", "wd:Q838733"].map((c) => under(c, true)), "monarch butterfly", "western honey bee", ["Papilionidae", "Pieridae", "Nymphalidae", "Lycaenidae", "Hesperiidae", "Riodinidae"]),
  living("dragonflies", "Dragonflies and damselflies", "Dragonflies", "dragonflies and damselflies", under("wd:Q25375"), "emperor dragonfly", "western honey bee", ["Odonata"]),
  /* Too many for one query: walked genus by genus (fetch-wikidata.mjs). */
  crawling("spiders", "Spiders", "Spiders", "spiders", "Q1357", "giant house spider", "western honey bee", ["Araneae"]),
  crawling("true-bugs", "Aphids, cicadas, and other bugs", "Bugs", "the true bugs: aphids, cicadas, shield bugs, and their kin", "Q26371", "bed bug", "western honey bee", ["Hemiptera"], { langs: SURE.filter((l) => l !== "es") }),
  crawling("grasshoppers", "Grasshoppers and crickets", "Grasshoppers", "grasshoppers, crickets, and locusts", "Q167810", "European mole cricket", "western honey bee", ["Orthoptera"]),
  crawling("crustaceans", "Crabs, shrimp, and their kin", "Crustaceans", "crustaceans: crabs, lobsters, shrimp, and their kin", "Q25364", "American lobster", "giant squid", ["Crustacea"]),
  crawling("mollusks", "Snails, clams, and other mollusks", "Mollusks", "mollusks: snails, slugs, clams, squid, and octopuses", "Q25326", "giant squid", "American lobster", ["Mollusca"], { langs: SURE.filter((l) => l !== "ru") }),
  crawling("bees-wasps-ants", "Bees, wasps, and ants", "Bees, wasps", "bees, wasps, ants, and sawflies", "Q22651", "honey bee", "European mole cricket", ["Hymenoptera"]),
  crawling("flies", "Flies and mosquitoes", "Flies", "flies, mosquitoes, and midges", "Q25312", "yellow fever mosquito", "western honey bee", ["Diptera"]),
  crawling("beetles", "Beetles", "Beetles", "beetles, weevils, and ladybirds", "Q22671", "Colorado potato beetle", "western honey bee", ["Coleoptera"]),
  crawling("moths", "Moths", "Moths", "moths", "Q28319", "luna moth", "monarch butterfly", ["Lepidoptera"], { without: "Q756153", notIn: ["butterflies"] }),
  {
    slug: "dinosaurs", family: "nature", name: "Dinosaurs", short: "Dinosaurs", about: "dinosaurs, by the names of their genera",
    /* The two great branches that hold no birds, and the families of the
       theropods: birds are dinosaurs too, and too many to set aside after. */
    select: ["Q191488", "Q133012", "Q131383", "Q14414", "Q33188038", "Q134188", "Q131199", "Q131396", "Q134196", "Q1225733", "Q2909215", "Q19921988", "Q131411", "Q130995", "Q132452", "Q2118897", "Q134186", "Q134201"]
      .map((c) => `hint:Query hint:optimizer "None". ?i wdt:P171+ wd:${c} . ?i wdt:P105 wd:Q34740 . ?i wikibase:sitelinks ?s . FILTER(?s >= 1) ?i ${EN}`),
    max: 5000, facts: { has: "Tyrannosaurus", not: "Pteranodon" },
  },
  {
    slug: "horse-breeds", family: "nature", name: "Horse and pony breeds", short: "Horse breeds", about: "horse and pony breeds",
    select: `?i wdt:P31 wd:Q1160573; wikibase:sitelinks ?s; ${EN} FILTER(?s >= 1)`,
    max: 5000, facts: { has: "Shetland pony", not: "Hereford" },
  },
];
