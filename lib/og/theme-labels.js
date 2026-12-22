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
  "diseases": ["Diseases","en ar nl fr de id it pl pt ru es tr","en ar nl fr de id it pl pt ru es tr"],
  "medicines": ["Medicines","en ar nl fr de id it pl pt ru es tr","en ar nl fr de id it pl pt ru es"],
  "medical-procedures": ["Procedures","en ar nl fr de id it pl pt ru es tr","en"],
  "medical-instruments": ["Medical tools","en ar nl fr de it pl pt ru es"],
  "symptoms": ["Symptoms","en ar nl fr de id it pl pt ru es tr"],
  "medical-specialties": ["Specialties","en ar nl fr de it pl pt ru es tr"],
  "anatomy": ["Anatomy","en ar nl fr de id it pl pt ru es tr","en ar nl fr de it pl pt ru es"],
  "muscles": ["Muscles","en ar nl fr de it pl pt ru es"],
  "bones": ["Bones","en ar nl fr de it pl ru es"],
  "cell-types": ["Cell types","en ar nl fr de id it pl pt ru es tr"],
  "enzymes": ["Enzymes","en ar nl fr de id it pl pt ru es","en"],
  "minerals": ["Minerals","en ar nl fr de id it pl pt ru es tr","en fr de it pl es tr"],
  "rocks": ["Rocks","en ar nl fr de id it pl pt ru es tr","en"],
  "landforms": ["Landforms","en ar nl fr de id it pl pt ru es tr"],
  "weather": ["Weather","en ar nl fr de id it pl pt ru es tr"],
  "geologic-time": ["Geologic time","en ar nl fr de id it pl pt ru es"],
  "branches-of-science": ["Sciences","en ar nl fr de id it pl pt ru es tr"],
  "element-symbols": ["Element symbols",""],
};
export const THEME_LABELS = {};
for (const [slug, [short, langs, deep = ""]] of Object.entries(SHORT)) {
  if (!langs) THEME_LABELS[slug] = short;
  for (const l of langs ? langs.split(" ") : []) THEME_LABELS[`${l}-${slug}`] = l === "en" ? short : `${short} (${l === "sci" ? "Latin" : l})`;
  for (const l of deep ? deep.split(" ") : []) THEME_LABELS[`${l}-${slug}-top`] = THEME_LABELS[`${l}-${slug}`];
}
