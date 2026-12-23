/* The arts and the things people make: movements, styles, dances, music,
   words, dress, cloth, and craft. The fields are described in ../themes.mjs.
   Every name is a term a language translates, and stands in a language only
   where its Wikipedia has an article on it (`paged`). */
const EN = `?i rdfs:label ?en . FILTER(LANG(?en) = "en")`;
const S = (min) => `?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* What is filed under a kind, two steps down at most (or three, where the
   kinds are finer): further down, the source's tree wanders ("white
   privilege" under clothing, by way of a figure of speech). */
const near = (id, min = 1) => `?i wdt:P31|wdt:P279|(wdt:P31/wdt:P279)|(wdt:P279/wdt:P279) wd:${id} . ${S(min)}`;
const near3 = (id, min = 1) => `?i wdt:P279|(wdt:P279/wdt:P279)|(wdt:P279/wdt:P279/wdt:P279) wd:${id} . ${S(min)}`;
/* Unfit for a classroom, or of a movement of hate. */
const UNFIT = /erotic|porn|\bsex|nud(?:e|ity)|fetish|lingerie|\bbras?\b|brassiere|thong|panties|underwear|undergarment|codpiece|penis|phall|strip(?:tease|per)|chastity|condom|bondage|corset|jockstrap|g-string|pasties|nipple|hentai|yaoi|yuri|bara\b|gore\b|splatter|nazi|fascis|white power|hatecore|suicid|cannab|stoner|drug|cocaine|opium|whore|slut|bitch|pimp|gangsta|horrorcore|lap dance|twerk|grinding|torture|gallows|noose|slave|blackface|minstrel|Satan|dildo|strap-on|garter|suspender belt|breast binding|binder$/i;
/* A page's title, not the name of a kind. */
const TITLES = /^(?:dance|cheerleading|road signs|school uniforms|crafts?|architecture|theat(?:er|re)|literature|music|comics|poetry) (?:in|of) |^(?:traditional |national )?(?:clothing|costumes?|dress) (?:of|in) |creation myth$|armorial|licen[cs]e plate|registration plate|coat of arms/i;
const IN_PLACE = / in (?:the )?(?:[A-Z]|\d)/;
const art = (slug, name, short, about, select, has, not, more = {}) => ({ slug, family: "arts", name, short, about, select, max: 5000, terms: true, paged: true, noNumerals: true, drop: [UNFIT, TITLES, IN_PLACE, more.drop].flat().filter(Boolean), facts: { has: { en: has }, not }, ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== "drop")) });

export default [
  art("art-movements", "Art movements", "Art movements", "movements and schools of art", near("Q968159"), "Impressionism", "sonnet", { styles: true }),
  art("architectural-styles", "Architectural styles", "Building styles", "styles of architecture", near("Q32880"), "Gothic architecture", "sonnet", { styles: true, drop: /\broof$|house$/ }),
  art("building-parts", "Parts of a building", "Building parts", "the parts of a building", near3("Q391414", 2), "column", "sonnet"),
  art("dances", "Dances", "Dances", "dances of the world", [near("Q107357104"), near("Q11639")], "waltz", "sonnet"),
  art("music-genres", "Kinds of music", "Kinds of music", "kinds of music", near("Q188451", 2), "jazz", "sonnet", { drop: /\bmusic (?:of|in) /i }),
  art("music-terms", "Musical terms and forms", "Musical terms", "the terms and forms of music", [near("Q20202269", 0), near("Q862597")], "fugue", "sonnet"),
  art("literary-genres", "Kinds of writing", "Kinds of writing", "kinds of writing: novels, tales, poems, and plays", near("Q223393"), "fairy tale", "waltz"),
  art("figures-of-speech", "Figures of speech", "Figures of speech", "figures of speech and other devices of style", near("Q182545", 0), "metaphor", "waltz"),
  art("clothing", "Clothing", "Clothing", "clothes, hats, and shoes", near3("Q11460"), "kimono", "waltz"),
  art("textiles", "Cloth and textiles", "Cloth, textiles", "cloth, and things made of cloth", near3("Q28823"), "silk", "waltz"),
  art("furniture", "Furniture", "Furniture", "furniture", near3("Q14745"), "chair", "waltz"),
  art("crafts", "Crafts", "Crafts", "crafts of the hand", [near("Q2207288"), "?i wdt:P279 wd:Q11177771 . " + S(1)], "pottery", "waltz"),
  art("ship-types", "Ships and boats", "Ships and boats", "kinds of ship and boat", near("Q2235308"), "schooner", "waltz"),
];
