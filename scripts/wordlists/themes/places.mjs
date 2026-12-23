/* Places: cities, waters, heights, and lands. The fields are described in
   ../themes.mjs. A place's name is a name in every language, so nothing here
   is `terms`; the word for the kind before it ("río", "lac") is made even by
   language in build-themes.mjs (PLACE_KIND). */
const EN = `?i rdfs:label ?en . FILTER(LANG(?en) = "en")`;
/* Items of a kind, or of a kind one step below it, with this many articles
   or more: the floor that keeps a field to places people write about. */
const kind = (id, min) => `?i wdt:P31/wdt:P279? wd:${id} . ?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* Not of this earth, or a district by the name of its city. */
const NOT_PLACES = /^(?:Mons|Montes|Mare|Sinus|Lacus) | (?:Mons|Patera|Tholus|Planitia|Chasma)$|\b(?:city|municipality|district|metropolitan area)$|^(?:City|Municipality) of\b/;
const place = (slug, name, short, about, select, has, not, more = {}) => ({ slug, family: "culture", kindOf: "place", name, short, about, select, max: 5000, paged: true, drop: NOT_PLACES, facts: { has: { en: has }, not }, ...more });

export default [
  /* Every city of a hundred thousand people or more. */
  place("cities", "Cities of the world", "Cities", "the world's cities of a hundred thousand people or more", `?i wdt:P1082 ?p . FILTER(?p >= 100000) ?i wdt:P31/wdt:P279* wd:Q515 . ?i wikibase:sitelinks ?s . ${EN}`, "Paris", "Nile"),
  place("ancient-cities", "Ancient cities", "Ancient cities", "the cities of the ancient world", kind("Q15661340", 5), "Babylon", "Nile"),
  place("rivers", "Rivers", "Rivers", "rivers", kind("Q4022", 15), "Nile", "Paris"),
  place("lakes", "Lakes", "Lakes", "lakes", kind("Q23397", 6), "Lake Baikal", "Paris"),
  place("seas", "Seas, bays, and straits", "Seas, bays", "seas, bays, gulfs, and straits", [kind("Q165", 3), kind("Q39594", 5), kind("Q37901", 4)], "Mediterranean Sea", "Nile"),
  place("waterfalls", "Waterfalls", "Waterfalls", "waterfalls", kind("Q34038", 3), "Niagara Falls", "Nile"),
  place("mountains", "Mountains", "Mountains", "mountains", kind("Q8502", 10), "Mount Everest", "Nile"),
  place("mountain-ranges", "Mountain ranges", "Mountain ranges", "mountain ranges", kind("Q46831", 5), "Himalayas", "Nile"),
  place("volcanoes", "Volcanoes", "Volcanoes", "volcanoes", kind("Q8072", 4), "Mount Vesuvius", "Nile"),
  place("islands", "Islands and archipelagos", "Islands", "islands and archipelagos", [kind("Q23442", 10), kind("Q33837", 5)], "Madagascar", "Nile"),
  place("peninsulas", "Peninsulas and capes", "Peninsulas", "peninsulas and capes", [kind("Q34763", 4), kind("Q185113", 4)], "Cape Horn", "Nile"),
  place("deserts", "Deserts", "Deserts", "deserts", kind("Q8514", 2), "Sahara", "Nile"),
  place("national-parks", "National parks", "National parks", "national parks", kind("Q46169", 4), "Yellowstone National Park", "Nile"),
];
