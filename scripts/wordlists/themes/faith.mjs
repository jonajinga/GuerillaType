/* Myth and legend, and faith. The fields are described in ../themes.mjs.
   A name stands in a language only where its Wikipedia has an article on
   it (`paged`). Two families, and never one: "Myth and legend" holds the
   stories no one now worships by, and "Faith" the living faiths, each under
   its own name. Left out everywhere: a name its own people hold should not
   be written or said (see OUT), and every list of a people whose sacred
   beings outsiders have made into monsters. */
import { BIBLE } from "../scripture.mjs";

/* A name Wikidata writes the same in every language has its label under
   "mul", and no English one: Shiva and Krishna are such. */
const EN = `FILTER EXISTS { ?i rdfs:label ?en . FILTER(LANG(?en) IN ("en", "mul")) }`;
const S = (min) => `?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* One small query for each class: together they outrun Wikidata's clock. */
const is = (ids, min = 1) => ids.split(" ").map((q) => `?i wdt:P31 wd:${q} . ${S(min)}`);
const kinds = (ids, min = 1) => ids.split(" ").map((q) => `?i wdt:P31/wdt:P279? wd:${q} . ${S(min)}`);
/* What is part of a cycle of stories, or stands in it. */
const of = (ids, min = 3) => ids.split(" ").map((q) => `?i wdt:P361|wdt:P31|wdt:P1080|wdt:P463|wdt:P1441 wd:${q} . ${S(min)}`);
const sorts = (id, min = 1) => `?i wdt:P279|(wdt:P279/wdt:P279) wd:${id} . ${S(min)}`;
const OUT = /yahweh|jehovah|tetragrammaton|\bYHWH\b|\badonai\b|wendigo|windigo|skin-?walker|yee naaldlooshii|kachina|katsina|wandjina|mimi people|\bsatan|lucifer|devil|demon|antichrist/i;
const UNFIT = /\bsex|rape|incest|phall|penis|vagina|prostitut|castrat|suicid|sacrific|slave|nazi|film|series|video game|album|comic|\bband\b/i;
const TITLES = /^(?:lists?|history|index|glossary|family tree|genealogy) of |disambiguation|\b(?:mythology|in popular culture)$/i;
const m = (slug, family, name, short, about, select, has, not, more = {}) => ({ slug, family, name, short, about, select, max: 1000, paged: true, drop: [OUT, UNFIT, TITLES, more.drop].flat().filter(Boolean), facts: { has: { en: has }, not }, ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== "drop")) });

/* The great days Wikidata files under a class of their own. */
const GREAT = "Q26994 Q430574 Q748816 Q848070 Q867783 Q929250 Q967000 Q2667872 Q2979868 Q3351132 Q3538509 Q3630226 Q3635002 Q4854576 Q41662 Q82866 Q83012 Q121393 Q130881 Q215700 Q10244 Q10253 Q10259 Q10266 Q10274 Q29271 Q102477 Q162691 Q182242 Q201196 Q867780 Q1347838 Q4069073 Q180115 Q234915 Q483236 Q1151493 Q1154888 Q1520811 Q1736269 Q1771621 Q1778876 Q1969250 Q2612687 Q3351126 Q4845365 Q12174361 Q1139591 Q5519388";

export default [
  m("greek-heroes", "myth", "Names of the Greek myths", "Greek myths", "heroes, nymphs, and others of the Greek myths", [...is("Q22988604", 8), `VALUES ?i { wd:Q122248 wd:Q130832 wd:Q208588 wd:Q190103 wd:Q192082 wd:Q193115 wd:Q48961 wd:Q207368 wd:Q130818 wd:Q83160 } ${S(1)}`], "Achilles", "Osiris", { notIn: ["gods"] }),
  m("egyptian-gods", "myth", "Gods of ancient Egypt", "Egyptian gods", "gods and goddesses of ancient Egypt", [...kinds("Q146083", 3), `VALUES ?i { wd:Q84122 wd:Q32143 wd:Q169040 wd:Q191815 wd:Q129106 } ${S(1)}`], "Osiris", "Zeus"),
  m("norse-names", "myth", "Names of the Norse myths", "Norse myths", "gods, giants, and heroes of the Norse myths", [...kinds("Q16513881 Q16513904 Q16514343 Q16521098", 3), `VALUES ?i { wd:Q131087 wd:Q204608 } ${S(1)}`], "Odin", "Zeus"),
  m("celtic-names", "myth", "Names of the Celtic myths", "Celtic myths", "gods and heroes of the Celtic myths", [...kinds("Q465434", 3), ...of("Q654205 Q1106575 Q1134199 Q1471505 Q2243531 Q2301005 Q7382460")], "Lugh", "Zeus"),
  m("legendary-creatures", "myth", "Creatures of legend", "Legend creatures", "creatures of legend", [`?i wdt:P31|wdt:P279 wd:Q2239243 . ${S(10)}`, `?i wdt:P31/wdt:P279 wd:Q2239243 . ${S(12)}`, `?i wdt:P279/wdt:P279 wd:Q2239243 . ${S(12)}`, `VALUES ?i { wd:Q162797 wd:Q193165 wd:Q182559 wd:Q4995044 wd:Q12581 wd:Q83203 wd:Q128430 wd:Q214045 wd:Q822321 wd:Q163709 wd:Q208446 wd:Q2266278 wd:Q45529 } ${S(1)}`], "unicorn", "Zeus", { terms: true, langs: ["en", "nl", "fr", "de", "id", "it", "pl", "pt", "ru", "es", "tr"] }),
  m("legendary-places", "myth", "Places of legend", "Places of legend", "places of legend", kinds("Q3238337", 6), "Atlantis", "Zeus"),
  m("bible-books", "faith", "Books of the Bible", "Bible books", "books of the Bible, as Protestant churches count them", is("Q29154430", 20), "Psalms", "Zeus", { closed: 66, names: BIBLE, order: "fixed", langs: Object.keys(BIBLE) }),
  m("hindu-gods", "faith", "Hindu gods and goddesses", "Hindu gods", "gods and goddesses of Hinduism", [...kinds("Q979507", 10), `VALUES ?i { wd:Q11378 wd:Q42891 wd:Q132127 wd:Q160213 wd:Q917687 } ${S(1)}`], "Ganesha", "Zeus"),
  m("holy-days", "faith", "Holy days and festivals", "Holy days", "holy days, seasons, and festivals of the world's faiths", [...kinds("Q60075825 Q375011 Q94920 Q6484291 Q2559933", 5), `VALUES ?i { ${GREAT.split(" ").map((q) => "wd:" + q).join(" ")} } ${S(1)}`], "Passover", "Zeus"),
  m("places-of-worship", "faith", "Places of worship", "Places of worship", "places of worship, and the parts and houses that belong to them", [sorts("Q1370598", 2), sorts("Q24398318", 2), `VALUES ?i { wd:Q842402 wd:Q115278 wd:Q2613100 } ${S(1)}`], "synagogue", "Zeus", { terms: true }),
];
