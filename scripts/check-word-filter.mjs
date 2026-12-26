#!/usr/bin/env node
/* The word filter (src/assets/js/engine/wordfilter.js): no obscene,
   offensive or sexual word anywhere the site puts words in front of
   someone, and nothing filtered that the owner said must not be.

   The owner's rule (2026-10-15): filter every word list, generated
   test, lesson, drill, challenge, game and page of the site's own. Do
   not filter public-domain books, quotes, idioms, poems or parables, or
   a person's own texts.

     A. The matcher: whole words only. "assess", "Scunthorpe",
        "cocktail", "classic" and "therapist" pass; "Ass", "ass." and
        "bull-shit" do not. Other languages use their own list, so
        Swedish "slut" (end) and Danish "tit" (often) pass.
     B. Every word list in src/data/words/ is clean, by its language.
     C. Lessons, drills and challenges are clean, except the literary
        passages among the lessons (by tag, or by an author named in
        the title), which are typed as written.
     D. The games' own word pools are clean (Story Mode's passages are
        public domain and exempt), and so are the words they draw from
        the person's word list's language (games/words.js): each
        language's words are filtered by that language's list, in the
        browser too.
     E. The site's own copy is clean: templates, pages, data and
        the strings in its scripts.
     F. Generated practice words never spell a blocked word: the
        home-row lessons build words from a few letters, and "ass" is
        all home row.
     G. What must not be filtered is not: the library, quotes, idioms,
        poems and parables are untouched, and the filter is never
        imported where a person's own text is read.
     H. The builders filter too, so a rebuilt list comes out clean.

   No browser, no server. Usage: node scripts/check-word-filter.mjs
   (npm run word-filter) */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join, relative } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`);
}
const few = (a, n = 8) => a.slice(0, n).join(", ") + (a.length > n ? ` (+${a.length - n})` : "");

const f = await mod("src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG, langOf } = await mod("src/assets/js/engine/wordfilter-langs.js");

/* Names that contain a blocked word and are not one. Of Human Bondage
   is Maugham's novel (1915), named by its slug in src/_data/bookDrafts.js;
   the filter never touches a public-domain book, and "bondage" joined
   the blocked words with the new English lists. "The Owl and the
   Pussy-Cat" is Edward Lear's poem (1871), a picture story typed as he
   wrote it: only its whole title passes, since every sentence of ours
   calls her the Cat (the owner, December 23, 2026). "A Negro Explorer at
   the North Pole" is Matthew Henson's own title for his own account (1912):
   the whole title passes, and the word by itself does not. */
const NAMES = [/\bThe Owl and the Pussy-Cat\b/g, /\bMoby[- ]Dick\b/gi, /\bPhilip K\. Dick\b/g, /\bof[- ]human[- ]bondage\b/gi, /\ba[- ]negro[- ]explorer[- ]at[- ]the[- ]north[- ]pole\b/gi];
const unname = (t) => NAMES.reduce((s, re) => s.replace(re, " "), String(t));

console.log("\nA. whole words only, by language");
{
  const pass_ = ["assess", "Scunthorpe", "cocktail", "classic", "therapist", "passage", "shitake", "Dickens", "analysis", "sextant", "cumulative"];
  const caught = ["ass", "Ass", "ass.", "(ass)", "bull-shit", "FUCK", "fuck's"];
  chk(pass_.every((w) => !f.isBlocked(w)), "innocent words that contain a blocked one pass", pass_.filter((w) => f.isBlocked(w)).join(","));
  chk(caught.every((w) => f.isBlocked(w)), "the blocked word is caught in any case, with punctuation, and in a compound", caught.filter((w) => !f.isBlocked(w)).join(","));
  /* The slurs and sexual words release 90's check found in English 20k
     and 50k (plans/boards.md, "Release 90"), added by the owner's yes
     of 17 November 2026, with the two plurals 50k also held. */
  const added = "mick clit lube dong pedophilia wog poof poofs hajji limey coolie coolies gringo gringos dongs foreplay perv pervs hottie hotties wussy gimpy".split(" ");
  chk(added.every((w) => f.isBlocked(w)), `the ${added.length} words added on 17 November 2026 are blocked`, added.filter((w) => !f.isBlocked(w)).join(","));
  chk(!f.isBlocked("slut", BLOCKED_BY_LANG.sv) && !f.isBlocked("tit", BLOCKED_BY_LANG.da) && !f.isBlocked("dick", BLOCKED_BY_LANG.de) && !f.isBlocked("negro", BLOCKED_BY_LANG.es) && !f.isBlocked("cum", BLOCKED_BY_LANG.ro),
    "a word that is ordinary in its own language passes there (sv slut, da tit, de dick, es negro, ro cum)");
  chk(f.isBlocked("fuck", BLOCKED_BY_LANG.sv) && f.isBlocked("putain", BLOCKED_BY_LANG.fr), "and English swearing is still caught in other languages' lists");
  const LANGS = (await mod("src/_data/languages.js")).default;
  const unfiltered = LANGS.map((l) => l.code).filter((c) => !BLOCKED_BY_LANG[c] || BLOCKED_BY_LANG[c].size < 5);
  chk(LANGS.length >= 40 && unfiltered.length === 0, `every language with a word list has a list of its own (${LANGS.length} languages)`, unfiltered.join(","));
  chk(!f.isBlocked("penis", BLOCKED_BY_LANG.eo) && !f.isBlocked("ríða", BLOCKED_BY_LANG.is) && !f.isBlocked("kuja", BLOCKED_BY_LANG.hr) && !f.isBlocked("com", BLOCKED_BY_LANG.ca),
    "the languages added on 2026-11-01 keep their everyday words (eo penis 'tried', is ríða 'ride', hr kuja 'female dog', ca com 'how')");
  chk(f.isBlocked("kurac", BLOCKED_BY_LANG.hr) && f.isBlocked("курва", BLOCKED_BY_LANG.mk) && f.isBlocked("μαλάκας", BLOCKED_BY_LANG.el) && f.isBlocked("sikim", BLOCKED_BY_LANG.az),
    "and their own lists catch their words (hr kurac, mk курва, el μαλάκας, az sikim)");
}

console.log("\nB. the word lists");
{
  const dir = join(ROOT, "src/data/words");
  const bad = [];
  for (const file of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    if (file === "latin-phrases.json") continue;   // Latin: "magna cum laude"
    const lang = langOf(file);
    const other = lang ? BLOCKED_BY_LANG[lang] : null;
    if (lang && !other) { bad.push(`${file}: no list for ${lang}`); continue; }
    // A list under ShareAlike is { licence, ..., words } (lib/word-sources.js).
    const json = JSON.parse(readFileSync(join(dir, file), "utf8"));
    const words = Array.isArray(json) ? json : json.words;
    const hits = words.flatMap((w) => f.blockedIn(w, other));
    if (hits.length) bad.push(`${file}: ${few(hits, 4)}`);
  }
  chk(bad.length === 0, "no word list holds a blocked word", few(bad, 4));
  /* The frozen copies the daily boards type (release 22;
     scripts/build-ranked-lang-words.mjs), each by its own language. */
  const rdir = join(ROOT, "src/assets/js/engine/ranked-words");
  const rbad = [];
  let rn = 0;
  for (const file of readdirSync(rdir).filter((x) => /^[a-z]{2,3}\.js$/.test(x) && x !== "all.js")) {
    const lang = file.slice(0, -3);
    const other = BLOCKED_BY_LANG[lang];
    if (!other) { rbad.push(`${file}: no list for ${lang}`); continue; }
    const words = (await import(pathToFileURL(join(rdir, file)).href)).default;
    rn++;
    const hits = words.flatMap((w) => f.blockedIn(w, other));
    if (hits.length) rbad.push(`${file}: ${few(hits, 4)}`);
  }
  chk(rn >= 40 && rbad.length === 0, `no daily board's word copy holds a blocked word, by its language (${rn} languages)`, few(rbad, 4));
  {
    const all = (await import(pathToFileURL(join(rdir, "code-all.js")).href)).default;
    const hits = Object.values(all).flatMap((list) => list.flatMap((w) => f.blockedIn(w)));
    chk(Object.keys(all).length >= 20 && hits.length === 0, `no code board's word copy holds a blocked word (${Object.keys(all).length} lists)`, few(hits, 4));
  }
}

console.log("\nC. lessons, drills and challenges");
const lessons = (await mod("src/_data/lessons.js")).default;
{
  const LIT = /prose|literature|poetry|poem|speech|document|history/;
  const literary = (l) => (l.tags || []).some((t) => LIT.test(t)) || / -- /.test(l.title || "") || /\([A-Z][a-z]+\)$/.test(l.title || "");
  const bad = [];
  for (const l of lessons) {
    if (literary(l)) continue;
    const hits = f.blockedIn(unname([l.title, l.text || "", (l.words || []).join(" ")].join(" ")));
    if (hits.length) bad.push(`lesson ${l.id}: ${hits.join(",")}`);
  }
  chk(bad.length === 0, "no lesson of the site's own holds a blocked word", few(bad));
  const exempt = lessons.filter(literary).length;
  chk(exempt > 50 && exempt < lessons.length / 2, "the literary passages are exempt, and only they", `${exempt} of ${lessons.length}`);
  const drills = (await mod("src/_data/drills.js")).default;
  const dBad = drills.filter((d) => f.blockedIn(unname([d.name, d.desc, (d.words || []).join(" "), d.text || ""].join(" "))).length).map((d) => d.id);
  chk(dBad.length === 0, "no drill holds a blocked word", dBad.join(","));
  const challenges = (await mod("src/_data/challenges.js")).default;
  const cBad = challenges.filter((c) => f.blockedIn(unname(JSON.stringify(c))).length).map((c) => c.id);
  chk(cBad.length === 0, "no challenge holds a blocked word", cBad.join(","));
}

/* String literals of a script, without its comments. */
const strings = (src) => (src.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) || []).join(" ");

console.log("\nD. the games' word pools");
{
  /* The four games of 8 November 2026 (notes/games-review.md) and Star
     Shooter (release 110) share one shell, and their own words are in
     src/assets/js/games/: each game's module, the shell, and the words
     they share (games/words.js). */
  const dir = join(ROOT, "src/assets/js/games");
  const files = readdirSync(dir).filter((g) => g.endsWith(".js"));
  /* Word Stack and Word Snake were retired in release 127, when Skyline
     Guard came. */
  const games = ["catch", "race", "boss", "storm", "stars", "skyline", "fire"].filter((g) => files.includes(`${g}.js`));
  const bad = files.map((g) => [g, f.blockedIn(unname(strings(readFileSync(join(dir, g), "utf8"))))]).filter(([, h]) => h.length).map(([g, h]) => `${g}: ${h.join(",")}`);
  chk(games.length === 7 && !files.some((g) => /^(stack|snake)/.test(g)) && files.includes("words.js") && bad.length === 0, `no game's own words are blocked (${games.length} games, in ${files.length} modules)`, bad.join(" | "));

  /* Since 8 November 2026 Catch the Word, Typing Race and Boss Battle
     draw from the language of the person's word list. The filter the
     games run in the browser (cleanWords) takes out each language's own
     blocked words and the short English set, and keeps an everyday word
     that is blocked only in English. */
  globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
  const G = await mod("src/assets/js/games/words.js");
  const { RTL_LANGS } = await mod("src/assets/js/engine/text-direction.js");
  const es = BLOCKED_BY_LANG.es;
  const sample = ["casa", "mierda", "shit", "negro", "tarde", "Casa", "l'eau", "dos"];
  chk(JSON.stringify(G.cleanWords(sample, { lang: "es", other: es })) === JSON.stringify(["casa", "negro", "tarde", "dos"]), "a game in Spanish drops Spanish and English blocked words, capitals and marks, and keeps \"negro\" (black)", JSON.stringify(G.cleanWords(sample, { lang: "es", other: es })));
  chk(JSON.stringify(G.cleanWords(["house", "negro", "shit", "café"])) === JSON.stringify(["house"]), "a game in English drops English blocked words and any letter outside a to z");
  const words = (id) => { const j = JSON.parse(readFileSync(join(ROOT, "src/data/words", `${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words; };
  const shown = (await mod("src/_data/languagesShown.js")).default;
  const langs = shown.filter((l) => l.lists.some((id) => /^[a-z]{2,3}-1k$/.test(id))).map((l) => l.lists.find((id) => /-1k$/.test(id)).slice(0, -3));
  const dirty = [], small = [];
  for (const lang of langs) {
    const pool = G.cleanWords(words(`${lang}-1k`), { lang, other: BLOCKED_BY_LANG[lang] || null });
    const hit = pool.filter((w) => f.isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));
    if (hit.length) dirty.push(`${lang}: ${hit.join(",")}`);
    // A language written right to left plays in English (loadWords, "rtl").
    if (RTL_LANGS.has(lang)) continue;
    for (const game of ["catch", "race", "boss", "stars", "skyline", "fire"]) if (!G.fits(pool, game)) small.push(`${lang} ${game}`);
  }
  chk(langs.length > 30 && dirty.length === 0, `every language a game can draw from is clean (${langs.length} languages)`, dirty.join(" | "));
  chk(small.join() === "vi catch,vi fire", "every language serves every game but Vietnamese, whose short words leave Catch the Word and Keep the Fire in English (Star Shooter and, since Release 668, Boss Battle ask for words short enough to play in Vietnamese)", small.join(", "));
  chk(G.fits(G.cleanWords(words("en-1k")), "catch") && G.fits(G.cleanWords(words("en-1k")), "boss") && G.fits(G.cleanWords(words("en-1k")), "race") && G.fits(G.cleanWords(words("en-1k")), "stars") && G.fits(G.cleanWords(words("en-1k")), "skyline"), "English 1k, the fallback, serves every game");
  chk(G.listLang("es-5k") === "es" && G.listLang("no-1k") === "no" && G.listLang("en-advanced") === "en" && G.listLang("code-js") === "en" && G.listLang("numbers") === "en" && G.listLang(undefined) === "en", "a list's language is its prefix; a list that is not a language's is English");
}

console.log("\nE. the site's own copy");
{
  /* The daily boards' word copies are word lists, checked by their own
     language under B; the year texts are passages, which the filter
     never touches. */
  /* The quote boards' frozen quotes and the weekly challenge's book
     passages (release 31) are literature, which the filter never
     touches either; the code boards' words are word lists, checked
     under B. */
  const EXEMPT = /(^|\/)(wordfilter(-langs)?\.js|lessons\.js|drills\.js|challenges\.js|story-boot\.js|ranked-words\.js|ranked-year-texts\.js|ranked-quotes\.js|ranked-dialogue\.js|ranked-songs\.js|ranked-passages\.js|ranked-words\/[a-z]{2,3}\.js|ranked-words\/code-[a-z-]+\.js|ranked-words\/all\.js)$/;
  const SKIP_DIRS = new Set(["vendor", "content", "data", "books", "img", "fonts"]);
  const walk = (d, out = []) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p, out); } else out.push(p); } return out; };
  const bad = [];
  let n = 0;
  for (const p of walk(join(ROOT, "src"))) {
    const rel = relative(ROOT, p).split("\\").join("/");
    if (EXEMPT.test(rel)) continue;
    let t;
    if (p.endsWith(".js")) t = strings(readFileSync(p, "utf8"));
    else if (/\.(njk|md|html|txt)$/.test(p)) t = readFileSync(p, "utf8");
    else continue;
    n++;
    const hits = f.blockedIn(unname(t));
    if (hits.length) bad.push(`${rel}: ${[...new Set(hits)].join(",")}`);
  }
  chk(n > 150 && bad.length === 0, `no page, post, template or script string holds a blocked word (${n} files)`, few(bad, 5));
}

console.log("\nF. generated practice words");
{
  const { lessonText } = await mod("src/assets/js/engine/lesson-text.js");
  const en1k = JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"));
  /* Key-set lessons small enough that their generated filler can spell a
     blocked word: the home row holds a, s and d. */
  const keyed = lessons.filter((l) => l.keys && /a/.test(l.keys) && /s/.test(l.keys));
  const seen = [];
  for (const l of keyed) {
    for (let i = 0; i < 40; i++) seen.push(...f.blockedIn(lessonText(l, en1k, {}, null)));
  }
  chk(keyed.length > 0 && seen.length === 0, `${keyed.length} key-set lessons, 40 texts each: no blocked word generated`, few([...new Set(seen)]));
  const src = readFileSync(join(ROOT, "src/assets/js/engine/lesson-text.js"), "utf8");
  chk(/isBlocked\(/.test(src), "lesson-text.js rejects a generated word the filter blocks");
}

console.log("\nG. what must not be filtered is not");
{
  /* Words the filter blocks that must still be there, because these
     collections are typed as written: Aesop's ass and the idiom "a cock
     and bull story". The quote that swore (Alice Walker's, from The Color
     Purple) left the site on 8 November 2026 with the other quotes still
     under copyright, and no quote left holds a blocked word, so for
     quotes the check is that their loader never asks the filter. */
  const item = (file, id) => {
    const d = JSON.parse(readFileSync(join(ROOT, "src/data", file), "utf8"));
    return (Array.isArray(d) ? d : Object.values(d)).find((x) => x && x.id === id) || null;
  };
  const kept = [
    ["parables.json", "p-aesop-ass-and-the-lap-dog", "Ass"],
    ["idioms.json", "id-cock-bull", "cock"],
  ].map(([file, id, word]) => [id, word, JSON.stringify(item(file, id) || "")]);
  const lost = kept.filter(([, word, text]) => !new RegExp(`\\b${word}\\b`).test(text)).map(([id]) => id);
  chk(lost.length === 0, "parables and idioms keep words the filter would block (Aesop's ass, a cock and bull story)", lost.join(","));
  const quoteSrc = ["src/assets/js/engine/quotes.js"].filter((p) => /wordfilter/.test(readFileSync(join(ROOT, p), "utf8")));
  chk(quoteSrc.length === 0, "quotes are typed as written: the quote loader does not import the filter", quoteSrc.join(","));
  const books = readdirSync(join(ROOT, "src/content/books"));
  const moby = readFileSync(join(ROOT, "src/content/books", books.find((b) => /moby/.test(b))), "utf8");
  chk(books.length > 50 && /\bMoby[- ]Dick\b/.test(moby) && f.blockedIn(moby).length > 0, "the library's books are unfiltered (Moby-Dick still has every word)", `${f.blockedIn(moby).length} words the filter would block`);
  const own = ["src/assets/js/engine/custom-text.js", "src/assets/js/engine/custom-store.js", "src/assets/js/pages/custom-boot.js"];
  const importing = own.filter((p) => /wordfilter/.test(readFileSync(join(ROOT, p), "utf8")));
  chk(importing.length === 0, "a person's own text is never filtered: the custom-text code does not import the filter", importing.join(","));
  const lit = lessons.find((l) => l.id === 496);
  chk(!!lit && /Observe the ass/.test(lit.text), "a public-domain passage among the lessons keeps its words (Twain, lesson 496)");
}

console.log("\nH. the builders filter");
{
  // Since 2026-11-02 one builder makes every frequency list, English too.
  const langs = readFileSync(join(ROOT, "scripts/build-lang-lists.mjs"), "utf8");
  chk(/BLOCKED_EN/.test(langs) && /wordfilter\.js/.test(langs), "build-lang-lists.mjs applies the English filter to the English lists");
  chk(/wordfilter-langs\.js/.test(langs), "build-lang-lists.mjs uses the filter");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
