/* The 911 dispatcher mode (release 265), for its page and the guide:
   every count and every list worked out from the calls' own data
   (src/assets/js/dispatcher/calls.js). A default export only (see
   src/_data/quotes.js). */
import { SCENARIOS, STREETS, STREET_TYPES, DIRECTIONS, UNITS, TARGET, POINTS, FIELDS, ALPHABETS } from "../assets/js/dispatcher/calls.js";

export default {
  calls: SCENARIOS.length,
  streets: STREETS.length,
  high: SCENARIOS.filter((s) => s.high).length,
  target: TARGET,
  points: POINTS,
  possible: Object.values(POINTS).reduce((a, b) => a + b, 0),
  fields: FIELDS.map(([id, label, hint]) => ({ id, label, hint })),
  /* The Postal Service's abbreviations the calls use, as rows of the guide's table. */
  types: STREET_TYPES.map(([word, abbr]) => ({ word, abbr })),
  directions: DIRECTIONS.map(([word, abbr]) => ({ word, abbr })),
  units: [...UNITS.home, ...UNITS.business].map(([word, abbr]) => ({ word: word[0].toUpperCase() + word.slice(1), abbr })),
  alphabets: Object.entries(ALPHABETS).map(([id, a]) => ({ id, name: a.name, first: a.words.slice(0, 4).join(", ") })),
};
