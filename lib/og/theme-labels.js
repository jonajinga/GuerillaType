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
  "element-symbols": ["Element symbols",""],
};
export const THEME_LABELS = {};
for (const [slug, [short, langs, deep = ""]] of Object.entries(SHORT)) {
  if (!langs) THEME_LABELS[slug] = short;
  for (const l of langs ? langs.split(" ") : []) THEME_LABELS[`${l}-${slug}`] = l === "en" ? short : `${short} (${l === "sci" ? "Latin" : l})`;
  for (const l of deep ? deep.split(" ") : []) THEME_LABELS[`${l}-${slug}-top`] = THEME_LABELS[`${l}-${slug}`];
}
