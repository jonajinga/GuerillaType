/* Written by scripts/wordlists/build-themes.mjs. Do not edit by hand.
   Each themed word list: its name, its family and the languages it comes
   in, then the languages whose list is deep enough to be offered by its
   best known too (engine/themed-lists.js). */
export const TOP = 300;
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
  "element-symbols": ["Element symbols","science",""],
};
