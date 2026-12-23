/* The themed word lists built from Wikidata (plans/word-lists.md,
   phase 1). One entry a theme: what to ask Wikidata, how to order the
   answer, and what must be true of the lists it makes.

   Wikidata's structured data, labels included, is CC0 1.0, so every list
   made here is CC0 too, like the rest of the project's own work. Nothing
   from Wikipedia or Wiktionary is read.

   Fields:
     slug       the theme's part of each list's id: <lang>-<slug>.
     name       the list's name in English, the site's language.
     short      the name on a link preview's chip (with " (es)" for
                another language), at most 22 characters.
     about      what the words are, for the summary ("chemical elements").
     select     the SPARQL body, or a list of them joined, for a field
                too large for one. It binds ?i (the item) and ?s (its
                sitelinks: how many Wikipedias have an article on it),
                and may bind ?n (a fixed order), ?sym (a symbol) and
                ?taxon (a taxon's Latin name).
     order      "fixed": by ?n; otherwise by sitelinks, most first, which
                puts the best-known entries at the head.
     closed     the size of a closed set. The English list must hold all
                of it; another language at least CLOSED_SHARE of it.
     max        the most entries a list keeps: the whole field, best
                known first (owner, December 22, 2026), 5,000 for most
                themes and 10,000 where a field truly has them. The site
                offers the first 300 as the best known.
     marks      characters besides letters, spaces, hyphens and
                apostrophes a label may hold ("C++", "C#").
     minLetters the fewest letters an entry may have (2 unless set).
     strip      per language, a pattern taken off the front of a label.
     noNumerals true where an entry with a Roman numeral as a word is a
                number, not a name ("Jupiter LII").
     common     true where the label is a common name: a label equal to
                the taxon's Latin name is dropped (plan, section 5.4).
     terms      true where the names are words a language translates
                ("igneous rock"), not proper names. With this or
                `common`, a label of two words or more that is the
                English one unchanged is dropped from another language:
                it is almost always a gap filled with English.
     keep, drop patterns the English name must match, or must not, for the
                item to stand in any language: what makes a name a
                procedure, and the classes that never do.
     itis       the clades, by scientific name, whose common names ITIS
                adds (fetch-itis.mjs); needs ?taxon.
     paged      true where a name stands in a language only if that language's
                Wikipedia has an article on the item, which leaves out the
                labels copied from another language.
     scientific true where the taxa's Latin names make a list of their
                own (SCIENTIFIC), with the binomials, best known first.
     family     the family the theme stands in (FAMILIES).
     langs      the languages to build, when not all of LANGS.
     facts      has: a member a list must hold, either per language or
                once, in English (then the same item is looked for in
                every language that names it); not: one it must not (the
                gate check-wordlist-themes reads these). */

import first from "./themes/first.mjs";
import earthlife from "./themes/earthlife.mjs";
import animals from "./themes/animals.mjs";
import plants from "./themes/plants.mjs";
import physical from "./themes/physical.mjs";
import places from "./themes/places.mjs";
import arts from "./themes/arts.mjs";
import food from "./themes/food.mjs";
import history from "./themes/history.mjs";
import games from "./themes/games.mjs";
import faith from "./themes/faith.mjs";

/* English, the ten main languages of the plan's first tier, and Arabic
   (plans/word-lists.md, section 5.2). A theme is built in each of them
   that its labels carry far enough. */
export const LANGS = ["en", "ar", "nl", "fr", "de", "id", "it", "pl", "pt", "ru", "es", "tr"];
export const LANG_NAMES = { en: "English", ar: "Arabic", nl: "Dutch", fr: "French", de: "German", id: "Indonesian", it: "Italian", pl: "Polish", pt: "Portuguese", ru: "Russian", es: "Spanish", tr: "Turkish" };

/* A list past DEEP entries is offered twice from one file: the best known,
   its first TOP entries, under the id "<id>-top", and all of it (owner,
   December 22, 2026). */
export const DEEP = 1000;
export const TOP = 300;

/* The families the themes stand in, in the order /wordlists/ shows them. */
export const FAMILIES = [["medicine", "Medicine and the body"], ["science", "Science"], ["nature", "Living things"], ["places", "Places"], ["arts", "The arts"], ["food", "Food"], ["history", "History"], ["work", "Law and work"], ["sports", "Sports and games"], ["myth", "Myth and legend"], ["faith", "Faith"], ["culture", "Culture"]];

/* A theme's scientific names are one more list on its page, by this id
   and in no language but Latin's letters. */
export const SCIENTIFIC = { code: "sci", name: "Scientific names", max: 10000 };
export const MIN = 100;          // a list's floor (plan, section 7)
export const CLOSED_MIN = 40;    // the floor for a closed set (question 10)
export const CLOSED_SHARE = 0.7; // another language keeps a closed set at 70 percent (section 5.4)


/* Each file of themes/ holds the themes of one part of the catalog, in
   the order a family lists them. Its held entries sit in hold/ under the
   same name. */
export const THEMES = [...earthlife.filter((t) => t.family === "medicine"), ...first, ...earthlife.filter((t) => t.family !== "medicine"), ...physical, ...animals, ...plants, ...places, ...arts, ...food, ...history, ...games, ...faith];

/* Element symbols: one list, the same in every language, made from the
   elements snapshot (its ?sym), in the order of their atomic numbers. */
export const SYMBOLS = { id: "element-symbols", name: "Element symbols", short: "Element symbols", from: "elements", closed: 118 };

/* The languages a snapshot keeps labels for: English and every language
   in src/_data/languages.js, by Wikidata's own codes (Norwegian Bokmål
   is "nb" there, "no" here), so phase 1's report can measure how far
   each theme's labels reach. */
export const WIKIDATA_CODE = { no: "nb" };
