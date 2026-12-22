/* Written by scripts/wordlists/build-themes.mjs: the name of each themed
   word list on a link preview's chip, and the languages it comes in. Do
   not edit by hand. */
const SHORT = {
  "elements": ["Elements","en ar nl fr de id it pl pt ru es tr"],
  "constellations": ["Constellations","en ar nl fr de id it pl pt ru es tr"],
  "planets-moons": ["Planets and moons","en ar nl fr de id it pl pt ru es tr"],
  "dog-breeds": ["Dog breeds","en nl fr de id it pl pt ru es tr"],
  "cat-breeds": ["Cat breeds","en nl fr id"],
  "birds-of-prey": ["Birds of prey","en ar nl fr de id pl pt ru es sci"],
  "instruments": ["Instruments","en ar nl fr de id it pl pt ru es tr"],
  "programming-languages": ["Coding languages","en ar nl fr de id it pl pt es tr"],
  "gods": ["Greek, Roman gods","en ar nl fr de id it pl pt ru es tr"],
  "languages": ["World languages","en ar nl fr de id it pl pt ru es tr"],
  "sports": ["Sports","en ar nl fr de id it pl pt ru es tr"],
  "mammals": ["Mammals","en ar nl fr de id it pl pt ru es tr sci"],
  "sea-mammals": ["Sea mammals","en ar nl de pl pt ru sci"],
  "primates": ["Primates","en ar nl fr de id pl pt ru sci"],
  "carnivores": ["Carnivores","en ar nl fr de id pl pt ru tr sci"],
  "rodents": ["Rodents","en ar nl fr de id pl ru sci"],
  "bats": ["Bats","en nl de id pl ru sci"],
  "birds": ["Birds","en ar nl fr de id it pl pt ru es tr sci"],
  "songbirds": ["Songbirds","en ar nl fr de id it pl pt ru es tr sci"],
  "parrots": ["Parrots","en ar nl fr de id pl pt ru es tr sci"],
  "fish": ["Fish","en ar nl fr de id pl pt ru es tr sci"],
  "sharks-rays": ["Sharks, rays","en ar nl de id ru es sci"],
  "reptiles": ["Reptiles","en ar nl fr de id pl pt ru es sci"],
  "snakes": ["Snakes","en ar nl de id pl ru es sci"],
  "amphibians": ["Amphibians","en ar nl de pl ru es sci"],
  "butterflies": ["Butterflies","en fr sci"],
  "dragonflies": ["Dragonflies","en nl de sci"],
  "dinosaurs": ["Dinosaurs","en ar nl fr de id it pl pt ru es tr"],
  "horse-breeds": ["Horse breeds","en nl fr de it pl ru es"],
  "element-symbols": ["Element symbols",""],
};
export const THEME_LABELS = {};
for (const [slug, [short, langs]] of Object.entries(SHORT)) {
  if (!langs) THEME_LABELS[slug] = short;
  for (const l of langs ? langs.split(" ") : []) THEME_LABELS[`${l}-${slug}`] = l === "en" ? short : `${short} (${l === "sci" ? "Latin" : l})`;
}
