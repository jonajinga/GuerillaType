/* Animals: living species under their clades, breeds of farm animals,
   and animals long gone. */

/* Well-known species (at least `min` sitelinks) under any of the clades,
   walking up the tree from the species ("forward"), which a large clade
   needs to finish in time. `not` names clades to leave out. */
const species = (clades, min, not = "") =>
  `?i wdt:P105 wd:Q7432; wikibase:sitelinks ?s . FILTER(?s >= ${min}) VALUES ?o { ${clades} } ?i wdt:P171+ ?o . hint:Prior hint:gearing "forward". ${not ? `FILTER NOT EXISTS { VALUES ?x { ${not} } ?i wdt:P171+ ?x } ` : ""}?i wdt:P225 ?taxon .`;
/* Genera of animals long gone. */
const genera = (clades, min, not = "") =>
  `?i wdt:P105 wd:Q34740; wikibase:sitelinks ?s . FILTER(?s >= ${min}) VALUES ?o { ${clades} } ?i wdt:P171+ ?o . hint:Prior hint:gearing "forward". ${not ? `FILTER NOT EXISTS { VALUES ?x { ${not} } ?i wdt:P171+ ?x } ` : ""}`;
const breeds = (classes, min) => `VALUES ?c { ${classes} } ?i wdt:P31 ?c; wikibase:sitelinks ?s . FILTER(?s >= ${min})`;

const living = (slug, name, short, about, clades, min, has, not, more = {}) => ({
  slug, family: "nature", name, short, about, select: species(clades, min, more.minus),
  max: 1000, common: true, scientific: true, facts: { has, not },
});

const BIRDS = "wd:Q5113";
const BUTTERFLIES = "wd:Q59905 wd:Q41559 wd:Q156449 wd:Q158717 wd:Q232936 wd:Q838733";

export default [
  living("mammals", "Mammals", "Mammals", "mammals", "wd:Q7377", 30, "lion", "penguin"),
  living("sea-mammals", "Whales, dolphins, and seals", "Sea mammals", "sea mammals: whales, dolphins, seals, sea lions, and sea cows", "wd:Q160 wd:Q30263 wd:Q25431", 3, "blue whale", "great white shark"),
  living("primates", "Primates", "Primates", "primates: apes, monkeys, lemurs, and their kin", "wd:Q7380", 5, "chimpanzee", "giant panda"),
  living("carnivores", "Carnivores", "Carnivores", "carnivores: cats, dogs, bears, weasels, seals, and their kin", "wd:Q25306", 8, "tiger", "great white shark"),
  living("rodents", "Rodents", "Rodents", "rodents: mice, rats, squirrels, beavers, and their kin", "wd:Q10850", 8, "house mouse", "European rabbit"),
  living("bats", "Bats", "Bats", "bats", "wd:Q28425", 5, "common vampire bat", "barn owl"),
  living("hoofed-animals", "Hoofed animals", "Hoofed", "hoofed animals: deer, antelope, cattle, horses, and their kin", "wd:Q25329 wd:Q25374", 8, "giraffe", "blue whale", { minus: "wd:Q160" }),
  living("marsupials", "Marsupials", "Marsupials", "marsupials", "wd:Q25336", 5, "koala", "platypus"),
  living("birds", "Birds", "Birds", "the best-known birds", BIRDS, 45, "mallard", "common vampire bat"),
  living("songbirds", "Songbirds", "Songbirds", "songbirds", "wd:Q194240", 20, "house sparrow", "mallard"),
  living("seabirds", "Seabirds", "Seabirds", "seabirds: albatrosses, petrels, penguins, gulls, auks, and their kin", "wd:Q21685 wd:Q9147 wd:Q21728 wd:Q27589 wd:Q28294 wd:Q205323 wd:Q12765692 wd:Q11846678", 8, "Atlantic puffin", "house sparrow"),
  living("waterfowl", "Ducks, geese, and swans", "Waterfowl", "waterfowl: ducks, geese, swans, and their kin", "wd:Q21651", 8, "mallard", "grey heron"),
  living("parrots", "Parrots", "Parrots", "parrots, parakeets, macaws, cockatoos, and their kin", "wd:Q31431", 8, "budgerigar", "toco toucan"),
  living("hummingbirds", "Hummingbirds", "Hummingbirds", "hummingbirds", "wd:Q43624", 5, "bee hummingbird", "house sparrow"),
  living("reptiles", "Reptiles", "Reptiles", "reptiles: snakes, lizards, turtles, and crocodiles", "wd:Q122422 wd:Q223044 wd:Q25363 wd:Q15099738", 12, "Komodo dragon", "common frog"),
  living("snakes", "Snakes", "Snakes", "snakes", "wd:Q25537662", 5, "king cobra", "slow worm"),
  living("lizards", "Lizards", "Lizards", "lizards", "wd:Q122422", 6, "Komodo dragon", "king cobra", { minus: "wd:Q25537662" }),
  living("turtles", "Turtles and tortoises", "Turtles", "turtles and tortoises", "wd:Q223044", 3, "green sea turtle", "Komodo dragon"),
  living("amphibians", "Frogs and other amphibians", "Amphibians", "amphibians: frogs, toads, salamanders, and newts", "wd:Q10908", 8, "common frog", "Komodo dragon"),
  living("fish", "Fish", "Fish", "fish", "wd:Q127282 wd:Q25371 wd:Q168422 wd:Q59166", 20, "Atlantic salmon", "blue whale"),
  living("sharks-rays", "Sharks and rays", "Sharks, rays", "sharks and rays", "wd:Q194257", 5, "great white shark", "Atlantic salmon"),
  living("insects", "Insects", "Insects", "insects", "wd:Q1390", 20, "monarch butterfly", "European garden spider"),
  living("butterflies", "Butterflies", "Butterflies", "butterflies", BUTTERFLIES, 8, "monarch butterfly", "western honey bee"),
  living("moths", "Moths", "Moths", "moths", "wd:Q28319", 8, "death's-head hawkmoth", "monarch butterfly", { minus: BUTTERFLIES }),
  living("beetles", "Beetles", "Beetles", "beetles", "wd:Q22671", 8, "seven-spot ladybird", "western honey bee"),
  living("dragonflies", "Dragonflies and damselflies", "Dragonflies", "dragonflies and damselflies", "wd:Q25375", 5, "emperor dragonfly", "western honey bee"),
  living("spiders", "Spiders", "Spiders", "spiders", "wd:Q1357", 5, "European garden spider", "deathstalker"),
  living("crustaceans", "Crustaceans", "Crustaceans", "crustaceans: crabs, lobsters, shrimp, and their kin", "wd:Q25364", 8, "European lobster", "common octopus"),
  living("mollusks", "Snails, clams, and octopuses", "Mollusks", "mollusks: snails, clams, squid, octopuses, and their kin", "wd:Q25326", 10, "common octopus", "European lobster"),
  living("corals-jellyfish", "Corals and jellyfish", "Corals, jellies", "corals, jellyfish, sea anemones, and their kin", "wd:Q25441", 5, "moon jellyfish", "common octopus"),
  {
    slug: "extinct-animals", family: "nature", name: "Extinct animals", short: "Extinct", about: "animals that have died out",
    select: "?i wdt:P141 wd:Q237350; wdt:P105 wd:Q7432; wikibase:sitelinks ?s . FILTER(?s >= 8) ?i wdt:P171+ wd:Q729 . hint:Prior hint:gearing \"forward\". ?i wdt:P225 ?taxon .",
    max: 600, common: true, scientific: true, facts: { has: "dodo", not: "lion" },
  },
  {
    slug: "dinosaurs", family: "nature", name: "Dinosaurs", short: "Dinosaurs", about: "dinosaurs, by the names of their genera",
    select: genera("wd:Q430", 15, BIRDS), max: 600, facts: { has: "Tyrannosaurus", not: "Pteranodon" },
  },
  {
    slug: "ancient-reptiles", family: "nature", name: "Flying and sea reptiles of old", short: "Ancient beasts", about: "pterosaurs and the sea reptiles of the age of dinosaurs",
    select: genera("wd:Q179204 wd:Q194515 wd:Q269195 wd:Q729456", 3), max: 400, facts: { has: "Pteranodon", not: "Tyrannosaurus" },
  },
  {
    slug: "horse-breeds", family: "nature", name: "Horse and pony breeds", short: "Horse breeds", about: "horse and pony breeds",
    select: breeds("wd:Q1160573", 3), max: 500, facts: { has: "Shetland pony", not: "Hereford" },
  },
  {
    slug: "cattle-breeds", family: "nature", name: "Cattle breeds", short: "Cattle breeds", about: "cattle breeds",
    select: breeds("wd:Q12045585", 2), max: 500, facts: { has: "Hereford", not: "Merino" },
  },
  {
    slug: "sheep-goat-breeds", family: "nature", name: "Sheep and goat breeds", short: "Sheep, goats", about: "sheep and goat breeds",
    select: breeds("wd:Q15622363 wd:Q15622387", 2), max: 500, facts: { has: "Merino", not: "Hereford" },
  },
  {
    slug: "poultry-breeds", family: "nature", name: "Chicken, duck, and pigeon breeds", short: "Poultry", about: "breeds of chickens, ducks, and pigeons",
    select: breeds("wd:Q15304943 wd:Q110536225 wd:Q15623573", 2), max: 500, facts: { has: "Orpington", not: "Merino" },
  },
];
