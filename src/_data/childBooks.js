/* The reading of a child's place (decided in the owner's place, December
   24, 2026): what the Library holds for a child, and no more.

     mine      the children's books, by slug, and `at`, where each stands in
               the library's list (/data/library-similar.json counts by it)
     stories   the short stories out of a children's book of the library,
               and the fairy tales, as the poems of a child's place are
               those out of children's books
     quotes    the quotes out of a children's book of the library
     shut      the old ballads, which are of murder and seduction more often
               than not; the songs of such things, and of drink, that a
               reading found (src/data/songs-grown.json); and the songs and
               rhymes with a coarse word
     dares     the challenges whose text is no child's: each says where its
               text comes from, and one from a source not named in FIT is
               closed, so a new kind of challenge is closed until it is read
     authors   whose page has something of these, or of the kinds a child
               has whole
     weights   the quotes' files, weighed for these quotes alone
               (engine/quotes.js)

   An old book's words for a people close nothing (the owner, December 24,
   2026). Nothing here is chosen by hand, but the coarse words. Read by
   src/child-place-js.njk, which guards a child's place with it, and by
   src/child-place-css.njk, which hides the links to the rest.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import books from "./books.js";
import stories from "./stories.js";
import quotes from "./quotes.js";
import authorIndex from "./authorIndex.js";
import challenges from "./challengesJson.js";
import { shardWeights } from "../assets/js/engine/quotes.js";
import { readdirSync, readFileSync } from "node:fs";

const kids = books.filter((b) => b.genre === "children");
const at = [], mine = [];
books.forEach((b, i) => { if (b.genre === "children") { mine.push(b.slug); at.push(i); } });

const words = (x) => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(words) : x && typeof x === "object" ? Object.values(x).flatMap(words) : []);
const COARSE = /(?<!\p{L})(whores?|bastards?|shite|rapes?|raped|sluts?|harlots?|strumpets?)(?!\p{L})/iu;

/* "Household Tales, translated by Margaret Hunt (Standard Ebooks)" is of
   the book Household Tales. A title such as Short Fiction, which many books have,
   says nothing, and only the edition's address does. */
const plain = (s) => String(s || "").toLowerCase().replace(/’/g, "'").trim();
const urls = new Set(kids.map((b) => b.source && b.source.url).filter(Boolean).map((u) => u.replace(/\/$/, ""))), names = new Set(kids.map((b) => `${plain(b.title)}|${plain(b.author)}`));
const titles = new Set(kids.map((b) => plain(b.title)).filter((t) => !/^(short|collected|selected)?\s*(fiction|stories|tales)$/.test(t)));
const ofBook = (s) => plain(s.source).replace(/\s*\([^()]*\)$/, "");
const fit = stories.filter((s) => urls.has(String(s.sourceUrl || "").replace(/\/$/, "")) || titles.has(ofBook(s).split(", ")[0]) || /\bfairy tales\b/.test(ofBook(s)));

const list = (Array.isArray(quotes) ? quotes : quotes.all || quotes.list || []);
const said = list.filter((q) => names.has(`${plain(q.source)}|${plain(q.author)}`) && !COARSE.test(q.text));
/* The words of the songs and the rhymes are in their files. */
/* Songs of murder, seduction, and drink, found by reading each of the 800
   that are no ballads. */
const GROWN = new Set(JSON.parse(readFileSync("src/data/songs-grown.json", "utf8")));
const shutOf = (kind, dir) => readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => { const d = JSON.parse(readFileSync(`${dir}/${f}`, "utf8")); return Array.isArray(d) ? d.map((x) => [x.id || x.slug, x]) : d.id || d.slug ? [[d.id || d.slug, d]] : Object.entries(d); })
  .filter(([id, x]) => id && x && x.chapters && (x.kind === "ballad" || GROWN.has(id) || words(x.chapters).some((t) => COARSE.test(t)))).map(([id]) => `${kind}:${id}`);
const shut = [...shutOf("song", "src/data/songs"), ...shutOf("rhyme", "src/data/rhymes")];

/* Words, lists, and marks; pangrams; a text of the child's own; and quotes,
   which come out of the child's quotes. */
const FIT = new Set(["wordlist", "lang", "code", "symbols", "numbers", "punctuation", "mountain", "pangrams", "literal", "quote", "yours"]);
const grown = new Set(challenges.filter((c) => !c.alias && !FIT.has((c.source || {}).type)).map((c) => c.id));
const dares = challenges.filter((c) => grown.has(c.alias || c.id)).map((c) => c.id);

/* The kinds a child has whole, or by the poems' own rule. */
const WHOLE = ["poem", "song", "rhyme", "twister", "parable", "selftalk"];
const by = new Set([...kids, ...fit, ...said].map((x) => x.author));
const authors = authorIndex.authors.filter((a) => a.kinds.some((k) => WHOLE.includes(k)) || a.names.some((n) => by.has(n))).map((a) => a.slug);

const not = (start, keep) => `a[href^="${start}"]:not(${keep.map((s) => `[href^="${start}${s}"]`).join(",")})`;
const links = [
  `a[href^="/library/"]:not([href="/library/"],[href^="/library/?"],[href^="/library/#"],[href^="/library/dictionary/"],${mine.map((s) => `[href^="/library/${s}/"]`).join(",")})`,
  `a[href^="/stories/"]:not([href="/stories/"],[href^="/stories/?"],${fit.map((s) => `[href^="/stories/${s.slug}/"]`).join(",")})`,
  ...["dialogue", "encyclopedia", "wikipedia"].map((m) => `a[href^="/practice/?mode=${m}"]`),
  `a[href^="/practice/?ranked="]`,
].join(",");

export default { mine, at, stories: fit.map((s) => s.slug), quotes: said.map((q) => q.id), shut, dares, authors, weights: shardWeights(said), links };
