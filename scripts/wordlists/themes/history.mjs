/* History, and law and work. The fields are described in ../themes.mjs.
   A name stands in a language only where its Wikipedia has an article on it
   (`paged`). No theme here is a list of persons: the repository names none. */
const EN = `?i rdfs:label ?en . FILTER(LANG(?en) = "en")`;
const S = (min) => `?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* What is filed as one of a kind, or of a kind one step below it. */
const one = (id, min = 1) => `?i wdt:P31/wdt:P279? wd:${id} . ${S(min)}`;
/* What is filed under a kind, two steps down at most. */
const near = (id, min = 1) => `?i wdt:P31|wdt:P279|(wdt:P31/wdt:P279)|(wdt:P279/wdt:P279) wd:${id} . ${S(min)}`;
/* The wars of living memory are left out: people still grieve for them. */
const OLD = "FILTER NOT EXISTS { ?i wdt:P585|wdt:P580 ?d . FILTER(YEAR(?d) >= 1946) }";
const UNFIT = /massacre|genocid|holocaust|pogrom|\brape|sexual|prostitut|\bsex\b|brothel|suicid|slave|nazi|gestapo|\bSS\b|terroris|lynch|torture|concentration camp|incest|sodomy|buggery|pedophil|child abuse|paedophil|adulter|bestiality|necrophil|infanticid|cannibal|gigolo|escort|porn|strip(?:tease|per)|castrat|eunuch|executioner|hangman|assassin|hitman|drug|pimp|\bAryan\b|White Terror|Red Terror/i;
/* A page's title, an event, or one cabinet. */
const TITLES = /^(?:lists?|history|politics|government|fall|collapse|dissolution|capitulation|constitution|economy|culture|religion) of |\bcabinet\b|Party System|Burger Court|chivalry|hospitality|bishop|parish|shareware|shared source|Hooker|orbitoclast|tobacco pipe|smoking pipe|Internet user|delinquent|modern slavery/i;
const h = (slug, family, name, short, about, select, has, not, more = {}) => ({ slug, family, name, short, about, select, max: 5000, paged: true, drop: [UNFIT, TITLES, more.drop].flat().filter(Boolean), facts: { has: { en: has }, not }, ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== "drop")) });

export default [
  h("historical-states", "history", "Lands and empires of the past", "Past empires", "the countries, kingdoms, and empires of the past", [one("Q3024240", 12), near("Q48349", 3)], "Ottoman Empire", "contract"),
  h("dynasties", "history", "Dynasties", "Dynasties", "dynasties and ruling houses", one("Q164950", 4), "Han dynasty", "contract"),
  h("historical-periods", "history", "Ages and periods", "Ages and periods", "the ages and periods of history", one("Q11514315", 4), "Middle Ages", "contract", { drop: /New Wave|Cinema|^(?:ARA|USS|HMS) |Party$/ }),
  h("ancient-peoples", "history", "Peoples of the past", "Ancient peoples", "the peoples and tribes of the past", one("Q4204501", 3), "Etruscans", "contract"),
  h("ancient-cultures", "history", "Cultures of prehistory", "Early cultures", "the cultures that archaeologists have named", one("Q465299", 1), "Clovis culture", "contract"),
  h("battles", "history", "Battles", "Battles", "battles", `?i wdt:P31 wd:Q178561 . ${S(20)} ${OLD}`, "Battle of Waterloo", "contract"),
  h("wars", "history", "Wars", "Wars", "wars", `${one("Q198", 10)} ${OLD}`, "Hundred Years' War", "contract"),
  h("treaties", "history", "Treaties", "Treaties", "treaties and agreements between countries", one("Q131569", 6), "Treaty of Versailles", "contract"),
  h("law-terms", "work", "Words of the law", "Words of the law", "words of the law", [one("Q2135465", 2), near("Q93288", 2)], "contract", "Ottoman Empire", { terms: true, notIn: ["treaties"], drop: /(?:treaty|charter|concordat|constitution|peace) of [A-Z]|nationality law$|[A-Z]\w+ (?:Agreement|Pact|Accords?|Charter)s?$/ }),
  h("occupations", "work", "Trades and occupations", "Occupations", "trades and occupations", ["?i wdt:P31 wd:Q28640 . " + S(3), "?i wdt:P31 wd:Q12737077 . " + S(3)], "teacher", "Ottoman Empire", { terms: true }),
  h("tools", "work", "Tools", "Tools", "tools", [near("Q2578402", 1), "?i wdt:P279 wd:Q39546 . " + S(2)], "screwdriver", "Ottoman Empire", { terms: true }),
  h("government", "work", "Government", "Government", "forms and offices of government", [near("Q1307214", 2), near("Q17279032", 6)], "democracy", "hammer", { terms: true, drop: /^(?:vice )?(?:president|governor|mayor|premier|prime minister|minister|king|member) of\b|^Republic |protectorate/i }),
];
