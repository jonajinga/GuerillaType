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
  "flowering-plants": ["Flowers","en ar nl fr de id pl pt ru es tr sci"],
  "trees": ["Trees","en ar nl fr de pl ru tr sci"],
  "conifers": ["Conifers","en ar nl fr de pl ru sci"],
  "orchids": ["Orchids","en ar de ru sci"],
  "daisies": ["Daisy family","en ar nl fr de pl ru sci"],
  "legumes": ["Legumes","en ar nl fr de pl ru sci"],
  "grasses": ["Grasses","en ar nl fr de pl ru sci"],
  "ferns": ["Ferns","en ar sci"],
  "mosses": ["Mosses","en pl sci"],
  "cacti": ["Cacti","en ar ru sci"],
  "rose-family": ["Rose family","en ar de pl ru sci"],
  "mint-family": ["Mint family","en ar de pl ru sci"],
  "lilies": ["Lilies","en ar de pl ru sci"],
  "fruits": ["Fruits","en ar nl fr de id it pl pt ru es tr"],
  "vegetables": ["Vegetables","en fr de it"],
  "herbs-spices": ["Herbs, spices","en ar nl fr de ru"],
  "plant-parts": ["Plant parts","en ar nl fr de id it pl pt ru es"],
  "plant-families": ["Plant families","en ar de pl ru"],
  "element-symbols": ["Element symbols",""],
};
export const THEME_LABELS = {};
for (const [slug, [short, langs]] of Object.entries(SHORT)) {
  if (!langs) THEME_LABELS[slug] = short;
  for (const l of langs ? langs.split(" ") : []) THEME_LABELS[`${l}-${slug}`] = l === "en" ? short : `${short} (${l === "sci" ? "Latin" : l})`;
}
