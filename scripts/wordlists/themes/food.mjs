/* Food: what people cook, bake, and set on the table. The fields are
   described in ../themes.mjs. As with the arts, a name stands in a language
   only where its Wikipedia has an article on it (`paged`). */
const EN = `?i rdfs:label ?en . FILTER(LANG(?en) = "en")`;
/* What is filed under a kind, two steps down at most. */
const near = (id, min = 1) => `?i wdt:P31|wdt:P279|(wdt:P31/wdt:P279)|(wdt:P279/wdt:P279) wd:${id} . ?i wikibase:sitelinks ?s . FILTER(?s >= ${min}) ${EN}`;
/* Unfit for a classroom, or cruel. */
const UNFIT = /\bdog meat|cat meat|cannib|human|placenta|penis|testic|bull's|rocky mountain oyster|breast|nipple|foie gras|fetus|blood of|monkey|ortolan|cocaine|cannab|hash brownie|space cake|vodka|whisk|beer|wine|liqueur|\brum\b|brandy|cocktail|shooter|\bsex\b|negro|whore|puttanesca|virgin|nun's|priest/i;
const TITLES = / (?:PAT|PDO|PGI|DOP|IGP)$| as food$|cuisine|^(?:list|history) of|festival|^(?:food|cooking|bread|cheeses?) (?:in|of) /i;
const food = (slug, name, short, about, select, has, not, more = {}) => ({ slug, family: "food", name, short, about, select, max: 5000, terms: true, paged: true, noNumerals: true, drop: [UNFIT, TITLES], facts: { has: { en: has }, not }, ...more });

export default [
  food("cheeses", "Cheeses", "Cheeses", "cheeses of the world", near("Q10943"), "Parmesan", "bagel"),
  food("breads", "Breads", "Breads", "breads of the world", near("Q7802"), "bagel", "Parmesan"),
  food("cakes-sweets", "Cakes and sweets", "Cakes and sweets", "cakes, cookies, pies, and other sweets", [near("Q13276"), near("Q182940")], "cheesecake", "bagel"),
  food("soups-sauces", "Soups and sauces", "Soups and sauces", "soups, stews, and sauces", [near("Q41415"), near("Q178359")], "borscht", "bagel"),
  food("pasta", "Pasta", "Pasta", "the shapes and dishes of pasta", near("Q178"), "spaghetti", "bagel"),
  food("dishes", "Dishes of the world", "World dishes", "dishes of the world", near("Q746549", 2), "paella", "Parmesan", { notIn: ["cheeses", "breads", "cakes-sweets", "soups-sauces", "pasta"] }),
  food("kitchen-words", "Words of the kitchen", "Kitchen words", "the tools and the ways of cooking", [near("Q3773693"), near("Q1039303")], "rolling pin", "paella"),
];
