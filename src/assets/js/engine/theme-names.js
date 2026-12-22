/* Written by scripts/wordlists/build-themes.mjs. Do not edit by hand.
   Each themed word list: its name, its family and the languages it comes
   in (engine/themed-lists.js). */
export const FAMILIES = [["science","Science"],["nature","Living things"],["culture","Culture"]];
export const LIST_LANGS = {"en":"English","ar":"Arabic","nl":"Dutch","fr":"French","de":"German","id":"Indonesian","it":"Italian","pl":"Polish","pt":"Portuguese","ru":"Russian","es":"Spanish","tr":"Turkish","sci":"Scientific names"};
export const THEMES = {
  "elements": ["Chemical elements","science","en ar nl fr de id it pl pt ru es tr"],
  "constellations": ["Constellations","science","en ar nl fr de id it pl pt ru es tr"],
  "planets-moons": ["Planets and moons","science","en ar nl fr de id it pl pt ru es tr"],
  "dog-breeds": ["Dog breeds","nature","en nl fr de id it pl pt ru es tr"],
  "cat-breeds": ["Cat breeds","nature","en nl fr id"],
  "birds-of-prey": ["Birds of prey","nature","en ar nl fr de id pl pt ru es sci"],
  "instruments": ["Musical instruments","culture","en ar nl fr de id it pl pt ru es tr"],
  "programming-languages": ["Programming languages","culture","en ar nl fr de id it pl pt es tr"],
  "gods": ["Gods of Greece and Rome","culture","en ar nl fr de id it pl pt ru es tr"],
  "languages": ["Languages of the world","culture","en ar nl fr de id it pl pt ru es tr"],
  "sports": ["Sports","culture","en ar nl fr de id it pl pt ru es tr"],
  "flowering-plants": ["Flowering plants","nature","en ar nl fr de id pl pt ru es tr sci"],
  "trees": ["Trees","nature","en ar nl fr de pl ru tr sci"],
  "conifers": ["Conifers","nature","en ar nl fr de pl ru sci"],
  "orchids": ["Orchids","nature","en ar de ru sci"],
  "daisies": ["Daisies and their kin","nature","en ar nl fr de pl ru sci"],
  "legumes": ["Peas, beans, and legumes","nature","en ar nl fr de pl ru sci"],
  "grasses": ["Grasses, sedges, and rushes","nature","en ar nl fr de pl ru sci"],
  "ferns": ["Ferns and clubmosses","nature","en ar sci"],
  "mosses": ["Mosses","nature","en pl sci"],
  "cacti": ["Cacti and stonecrops","nature","en ar ru sci"],
  "rose-family": ["Roses and their kin","nature","en ar de pl ru sci"],
  "mint-family": ["Mints and their kin","nature","en ar de pl ru sci"],
  "lilies": ["Lilies and bulbs","nature","en ar de pl ru sci"],
  "fruits": ["Fruits and their varieties","nature","en ar nl fr de id it pl pt ru es tr"],
  "vegetables": ["Vegetables","nature","en fr de it"],
  "herbs-spices": ["Herbs and spices","nature","en ar nl fr de ru"],
  "plant-parts": ["Parts of a plant","nature","en ar nl fr de id it pl pt ru es"],
  "plant-families": ["Plant families","nature","en ar de pl ru"],
  "element-symbols": ["Element symbols","science",""],
};
