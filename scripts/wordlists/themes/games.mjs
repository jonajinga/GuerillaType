/* Sports and games. The fields are described in ../themes.mjs. A name
   stands in a language only where its Wikipedia has an article on it
   (`paged`). A game that one company sells is left out, since the
   repository names no business, and so are toys, which are nearly all
   products. */
/* In English, or under "mul", a label that serves every language. */
const EN = `FILTER EXISTS { ?i rdfs:label ?en . FILTER(LANG(?en) IN ("en", "mul")) }`;
const S = (min) => `?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
const near = (id, min = 1) => `?i wdt:P31|wdt:P279|(wdt:P31/wdt:P279)|(wdt:P279/wdt:P279) wd:${id} . ${S(min)}`;
/* What has a publisher, a maker, a designer, an owner, or a brand. */
const FREE = "FILTER NOT EXISTS { ?i wdt:P123|wdt:P176|wdt:P287|wdt:P127|wdt:P1716|wdt:P178 ?made } FILTER NOT EXISTS { ?i wdt:P31/wdt:P279* wd:Q431289 }";
const UNFIT = /\bsex|dildo|vibrator|erotic|strip |\bdrug|drinking|\bbeer|\bdrunk|suicid|torture|execution|\bgun\b|\bguns\b|pistol|rifle|firearm|shotgun|revolver|grenade|\bbomb|nazi|cigar|tobacco|choking|penis|condom|\bporn|whip|flogg|Russian roulette|slave|bdsm|bondage|fetish|doping|steroid|casino|slot machine|bookmaker|cockfight|dog fight|bullfight|baiting|hunting/i;
const TITLES = /^(?:lists?|history|rules|glossary|index|outline|timeline|world|national|international) (?:of|championship)|\b(?:championship|championships|league|federation|association$|tournament|world cup|olympics|company|inc|ltd|\d{4})\b|®|™|video game|computer game|collectible|trading card|role-playing/i;
const g = (slug, name, short, about, select, has, not, more = {}) => ({ slug, family: "sports", name, short, about, select, max: 5000, paged: true, drop: [UNFIT, TITLES, more.drop].flat().filter(Boolean), facts: { has: { en: has }, not }, ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== "drop")) });

export default [
  g("board-games", "Board games", "Board games", "board games, tile games, and dice games of old", [near("Q131436", 2) + FREE, near("Q1272194", 2) + FREE, near("Q1515156", 2) + FREE], "backgammon", "javelin", { terms: true }),
  g("card-games", "Card games", "Card games", "card games", near("Q142714", 2) + FREE, "whist", "javelin", { terms: true }),
  g("childrens-games", "Children's games", "Children's games", "games that children play, and games of old", [near("Q1509934", 1) + FREE, near("Q676977", 1) + FREE, `VALUES ?i { wd:Q460875 } ${S(1)}`], "hopscotch", "javelin", { terms: true }),
  g("chess-openings", "Chess openings", "Chess openings", "chess openings", near("Q103632", 1), "King's Gambit", "javelin"),
  g("chess-terms", "Words of chess", "Words of chess", "words of chess", [near("Q66739921", 1), near("Q1055911", 1), near("Q299191", 1), `VALUES ?i { wd:Q138 wd:Q136 wd:Q137 wd:Q102877 wd:Q842046 wd:Q20819848 wd:Q205730 wd:Q215599 wd:Q110079 wd:Q831765 wd:Q208440 } ${S(1)}`], "checkmate", "javelin", { terms: true, notIn: ["chess-openings"] }),
  g("martial-arts", "Martial arts", "Martial arts", "martial arts", near("Q11417", 2), "judo", "javelin", { terms: true }),
  g("sports-positions", "Positions in a team", "Team positions", "the positions players take in team sports", near("Q1781513", 1), "goalkeeper", "whist", { terms: true }),
  g("sports-equipment", "Sports equipment", "Sports equipment", "things that sports are played with", near("Q768186", 2) + FREE, "dumbbell", "whist", { terms: true }),
  g("sports-terms", "Words of sport", "Words of sport", "words of sport", [near("Q28829877", 1), near("Q77733378", 1)], "offside", "whist", { terms: true, notIn: ["sports-positions", "sports-equipment", "chess-terms", "chess-openings"] }),
  g("exercises", "Exercises and gymnastics", "Exercises", "exercises, gymnastics, and yoga poses", [near("Q219067", 2), near("Q466797", 3)], "handstand", "whist", { terms: true }),
];
