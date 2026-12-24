/* Cuts the site's poems out of public-domain books of verse, into
   src/data/poems/, one file for a book, so a line can be mended by hand.

     node scripts/import-verse.mjs [--report <file>]

   It reads what scripts/fetch-verse.mjs saved in .cache/poems/: the text
   of each Standard Ebooks edition (se/) and each Project Gutenberg book
   (pg/) named in scripts/verse/sources.mjs. The pages are data: they are
   read, and nothing from them is run. scripts/check-verse-source.mjs then
   compares every poem with its book by a reading of its own, and holds
   back what does not agree (src/data/poems-held.json). */
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { MOVED_POEMS, GONE_POEMS } from "../src/assets/js/engine/poem-id.js";
import { sePoems } from "./verse/se.mjs";
import { htmlLines, textLines } from "./verse/lines.mjs";
import { cut, tidyTitle, typeset, ROMAN } from "./verse/cut.mjs";
import { SE, PG, MANY } from "./verse/sources.mjs";
import { JOINED, RETITLE, NO_POEM } from "./verse/joined.mjs";
import { COUNTED, MENDED, STEADY, TURNED, unturn, unturnNames } from "./verse/mended.mjs";
import { MORE } from "./verse/more.mjs";
import { POETS } from "./verse/poets.mjs";
import { FORMS, SUBJECTS, subjectsOf, formOf } from "./verse/shelves.mjs";
import { setWords } from "./verse/cut.mjs";

const seDir = ".cache/poems/se", pgDir = ".cache/poems/pg";
const at = process.argv.indexOf("--report"), report = at > 0 ? process.argv[at + 1] : "";
const OUT = "src/data/poems";
const LEXICON = new Set(JSON.parse(readFileSync("src/data/words/en-50k.json", "utf8")).words ?? JSON.parse(readFileSync("src/data/words/en-50k.json", "utf8")));
setWords(LEXICON);
const LONGEST = 17000; // words; the epics are in the book library, with chapters

const plain = (/** @type {string} */ s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
const slug = (/** @type {string} */ s) => plain(s.replace(/[’']/g, "")).replace(/ /g, "-");
const linesOf = (/** @type {any[]} */ body) => body.flatMap((b) => (Array.isArray(b) ? b : b.p ? [b.p] : []));

// --- names --------------------------------------------------------------------------------------------------------------------

/** @type {Map<string, string>} */
const byName = new Map();
/** @type {Record<string, any>} */
const poets = {};
for (const [key, [name, born, died, about, aka]] of Object.entries(POETS)) {
  poets[key] = { key, name, born, died, about, n: 0 };
  for (const x of [name, ...(aka || "").split(";").filter(Boolean)]) byName.set(plain(x), key);
}
for (const x of ["unknown", "anonymous", "anon", "old song", "traditional", "old carol", "author unknown", "ballad", "old ballad", "old english carol", "from the greek"]) byName.set(x, "anon");
for (const [x, k] of [["mother goose", "goose"], ["alice gary", "alice-cary"], ["charlotte bronte", "bronte"], ["emily bronte", "bronte"], ["anne bronte", "bronte"], ["emily jane bronte", "bronte"], ["george gordon byron", "byron"], ["lord byron", "byron"], ["george gordon noel byron", "byron"], ["george noel gordon lord byron", "byron"], ["alfred tennyson lord tennyson", "tennyson"], ["alfred lord tennyson", "tennyson"], ["percy b shelley", "shelley"], ["h w longfellow", "longfellow"], ["r l stevenson", "stevenson"], ["william butler yeats", "yeats"], ["h h", "helen-hunt-jackson"], ["helen hunt jackson", "helen-hunt-jackson"], ["thomas stearns eliot", "eliot"], ["t s eliot", "eliot"], ["elizabeth barrett barrett browning", "ebb"], ["dante gabriel charles rossetti", "dgrossetti"], ["ada crapsey", "crapsey"], ["christina g rosetti", "crossetti"], ["lord tennyson", "tennyson"], ["ben johnson", "ben-jonson"]]) byName.set(x, k);
for (const [k, name, born, died] of /** @type {[string, string, number, number][]} */ ([["helen-hunt-jackson", "Helen Hunt Jackson", 1830, 1885]])) poets[k] = { key: k, name, born, died, about: "", n: 0 };
/** The poet an anthology names, with the years it gives; a poet new to the library is added. */
function poetOf(/** @type {string} */ printed) {
  let name = printed.replace(/[_*†]/g, "").replace(/\s+/g, " ").trim();
  const y = /\[?\(?\b(?:b\. ?|c\. ?|\?)?(1[0-9]{3})(?:\??\s*[-–—]\s*\??(1[0-9]{3})?)?/.exec(name);
  if (y) name = name.slice(0, y.index).replace(/[\s[(,?]+$/, "");
  name = name.replace(/\s*[[(].*$/, "").replace(/[.,:;]+$/, "").replace(/^(by|from|after|translated by)\s+/i, "").trim();
  if (name === name.toUpperCase()) name = tidyTitle(name);
  name = name.replace(/\b(Of|The)\b/g, (m, _w, i) => (i ? m.toLowerCase() : m));
  const k = plain(name);
  if (byName.has(k)) return byName.get(k) || "";
  // The same poet with more or fewer names or initials: "H. W. Longfellow", "Henry W. Longfellow".
  const w = k.replace(/ (jr|sr)$/, "").split(" "), sur = w[w.length - 1];
  if (w.length > 1 && !/,/.test(name)) for (const [other, key] of byName) {
    const v = other.split(" ");
    if (v.length < 2 || v[v.length - 1] !== sur || key === "anon") continue;
    const a = w.slice(0, -1), b = v.slice(0, -1), same = (/** @type {string} */ x, /** @type {string} */ y) => x === y || (x.length === 1 && y[0] === x) || (y.length === 1 && x[0] === y);
    if (same(a[0], b[0]) && (a.length === 1 || b.length === 1 || a.slice(1).every((x, i) => !b[i + 1] || same(x, b[i + 1]))) && (a[0].length > 1 || a.length > 1 || b[0].length === 1)) { byName.set(k, key); return key; }
  }
  if (!name.split(/[ ]/).every((x) => /^[“”(]?\p{Lu}/u.test(x) || /^(of|de|la|le|van|von|der|du|d’.*|and)$/.test(x)) || (/,/.test(name) && !/, (Lord|Earl|Duke|Jr|Sr|Marquis|Viscount|of|Baron|Countess|Duchess|Lady|Sir)\b/.test(name)) || /^(If|When|Which|But|Try|And|What|That|How|Oh|O|For|I)\b/.test(name)) return "";
  if (!/^[\p{L}][\p{L}.’'“”, -]{3,44}$/u.test(name) || name.split(" ").length > 6 || name.split(" ").length < 2 || /\b(contents|impression|omnibus|index|book|poems|songs?|carol|bible|psalm|version|ballad|century|series|part|chorus|the|from|translated|collected)\b/i.test(name)) return "";
  const key = slug(name);
  byName.set(k, key);
  poets[key] ||= { key, name: typeset(name), born: 0, died: 0, about: "", n: 0 };
  return key;
}
const years = (/** @type {string} */ key, /** @type {string} */ printed) => { const p = poets[key], m = /(1[0-9]{3})\??\s*[-–—]\s*\??(1[0-9]{3})?/.exec(printed); if (p && m && !p.born && !(key in POETS)) { p.born = Number(m[1]); p.died = Number(m[2] || 0); } };

// --- the poems ----------------------------------------------------------------------------------------------------------------

/** @type {any[]} */
const poems = [];
/** @type {any[]} */
const books = [];
/** @type {Record<string, number>} */
const left = {};
const drop = (/** @type {string} */ why, /** @type {any} */ p) => { left[why] = (left[why] || 0) + 1; lost.push(`${why}\t${p?.book ?? ""}\t${p?.poet ?? ""}\t${p?.title ?? ""}`); };
/** @type {string[]} */
const lost = [];
/** @type {any[]} */
const twice = [];
const firsts = new Map(), titled = new Map();

/** Title pages, thanks and lists that are set as verse is. */
const PAGES = new Set(["sassoon_the-war-poems", "carroll_words-by-lewis-carroll", "lanier_poems-of-sidney-lanier", "lanier_mr-laniers-published-works-previous-to-the-present-volume", "crane_privately-reprinted", "bridges_the-growth-of-love", "bridges_new-poems", "holmes_the-poetical-works", "greenaway_under-the-window", "ledwidge_the-complete-poems", "lampman_archibald-lampman", "pound_cathay", "chinese_cathay", "graves_robert-graves", "belloc_first-published-by-eveleigh-nash-1907", "millay_thanks-are-due-to-the-editors-of-ainslies-the-dial-pearsons", "greenaway_engraved-and-printed-by-edmund-evans-ltd"]);
const BROKEN = new Set([400, 424, 596, 11986, 63010, 1021, 16265, 22922, 27175, 27176, 29879]);
const JUNK = /^(other notes to|with an appreciation|this book is|(first|second|third|fourth) quarter$|appendix|completion of the copyright|by|edited by|poems by|printed|published|new york|london|boston|houghton|the macmillan|the real mother goose|list of|a list of|alphabetical|expanded contents|principal chinese|books of|pictures and rhymes|memorial|dedication|dedicated|end of|poetry of|letter to|a backward glance|.* and other (verses|poems|rhymes)$|page|chorus|count|part the|illustrated|selections|to the publisher|biograph|prefat|h\. ?d$|b\. ?t\. ?b|with an? essay|with and essay|notes? to|the seeker$|earlier poems$|sonnets$|decorat|transcrib|copyright|author’s|works|.*\bco$|.*& (co|sons)\b|\W*$)/i;
const BAD = /[[\]|{}<>\\]|footnote|illustration|\bpg\b|project gutenberg|https?:|^\t*(line|ll?\.) ?\d|\b1[5-9]\d\d\b.*\b1[5-9]\d\d\b/i;
const capital = (/** @type {string} */ t) => t.replace(/\p{Lu}{3,}/gu, (w) => (ROMAN.test(w) || !/\p{Ll}/u.test(t) ? w : w[0] + w.slice(1).toLowerCase())).replace(/\b(Mr|Mrs|Dr)\. (And|Of|The)\b/g, (_, a, b) => `${a}. ${b.toLowerCase()}`).replace(/\s*\.$/, (m) => (/\b(Mr|Mrs|St|Jr|Esq|etc)$/.test(t.slice(0, -1)) ? m : ""));

function add(/** @type {any} */ p, /** @type {any} */ book, /** @type {any} */ o) {
  const body = p.body.map((/** @type {any} */ b) => (Array.isArray(b) ? b.map((l) => l.replace(/\u00ad/g, "").replace(/\[(\d+|[a-z*])\]|\{\d+\}|\s*\|\s*$/g, "").replace(/\[(?!illus|page|foot)([^\]]*)\]?/gi, "$1").replace(/^([^[]*)\]/, "$1").trimEnd()).filter((l) => l.trim()) : b)).filter((/** @type {any} */ b) => !Array.isArray(b) || b.length);
  /* A first line set apart by its tall letter goes back to its stanza. */
  if (body.length > 2 && body.every(Array.isArray) && body[0].length === 1 && body[1].length > 1 && body.slice(2).every((/** @type {any} */ b) => b.length === body[1].length + 1)) body.splice(0, 2, [...body[0], ...body[1]]);
  // The first words in capitals are the printer's flourish, at the head of a poem and of its parts.
  for (const [i, one] of body.entries()) {
    if (!Array.isArray(one) || (i && book.from !== "pg") || !/\p{Ll}{2}/u.test(one.slice(1, 3).join(" ") + one[0])) continue;
    if (i && !/^\W*\p{Lu}{2,}[’'\p{Lu}]* \p{Ll}/u.test(one[0])) continue;
    one[0] = one[0].replace(/^(\W*)(\p{Lu}[\p{Lu}’'-]+(?:[ ,]+(?:\p{Lu}[\p{Lu}’'-]+|[IOA])(?![\p{Ll}]))*)(?=[\s,;:.!?—]|$)/u, (_m, a, b) => a + b.split(" ").map((/** @type {string} */ w, /** @type {number} */ i) => (i === 0 ? w[0] + w.slice(1).toLowerCase() : /^[IO]\b/.test(w) ? w : w.toLowerCase())).join(" "));
  }
  if (COUNTED.has(book.ref)) for (const b of body) if (Array.isArray(b)) b.forEach((/** @type {string} */ l, /** @type {number} */ i) => { b[i] = l.replace(/(?<=[^\s\d])\s+\d{1,4}$/, ""); });
  /* Stars that part two stanzas, on a line of their own. */
  for (let i = body.length - 1; i >= 0; i--) if (Array.isArray(body[i]) && body[i].some((/** @type {string} */ l) => /^[\s*]*\*[\s*]*$/.test(l))) {
    const parts = [[]]; for (const l of body[i]) if (/^[\s*]*\*[\s*]*$/.test(l)) parts.push([]); else parts.at(-1)?.push(l);
    body.splice(i, 1, ...parts.filter((x) => x.length));
  }
  if (TURNED.has(book.ref)) body.splice(0, body.length, ...unturn(body, LEXICON));
  if (STEADY.has(book.ref)) body.splice(0, body.length, ...unturnNames(body));
  /* The sisters who wrote a book together set their letters under their poems. */
  const end = body.at(-1);
  if (book.ref === 77549 && Array.isArray(end) && /^[aj]\.t\.$/i.test(end.at(-1).trim())) end.pop();
  /* A line in brackets, alone over the first stanza, says what the poem is. */
  const over = Array.isArray(body[0]) && body.length > 1 && !p.sub && p.title && body[0].length === 1 ? /^_?\((.*)\)\.?_?$/.exec(body[0][0].trim())?.[1] : "";
  if (over) { body.shift(); p = { ...p, sub: over.replace(/_/g, "").replace(/\.$/, "") }; }
  const lines = linesOf(body);
  const row = { ...p, body, poet: p.poet || o.poet, book: book.i, child: o.child ? 1 : 0 };
  let title = capital((p.title || "").replace(/_/g, "").replace(/\u00ad/g, "").replace(/[*†]+$/, "").trim()), sub = capital((p.sub || "").replace(/_/g, "").replace(/\u00ad/g, "").trim());
  row.title = title;
  if (!lines.length) return;
  const first = lines[0].replace(/_/g, "").trim();
  if ((JUNK.test(title) || o.not?.test(title)) && title) return drop("not a poem", row);
  const words = lines.join(" ").split(/\s+/).length;
  if (words > LONGEST) return drop("too long", row);
  if (words < 8 || (words < 25 && lines.length < 3)) return drop("too short", row);
  if (lines.filter((/** @type {string} */ l) => BAD.test(l)).length) return drop("editor's marks", row);
  if (title && plain(title) === plain(book.name) && words < 40) return drop("not a poem", row);
  if (!p.prose && lines.length > 3 && lines.filter((/** @type {string} */ l) => l.length > 160).length > lines.length / 2 && !o.prose && row.poet !== "whitman") return drop("prose", row);
  if (book.from === "pg" && !o.prose && !p.prose && body.some((b) => b.p)) return drop("prose among its verse", row);
  /* A book whose pages lost some of its stanza breaks, or made others:
     a poem with many stanzas of one line is held to be broken. */
  if (BROKEN.has(book.ref)) { const st = body.filter(Array.isArray); if (st.length > 2 && st.filter((b) => b.length === 1).length > st.length * 0.25) return drop("its stanzas are broken", row); }
  /* A page that lost the ends of its lines, so that a stanza is one line
     or two: a word with a capital stands in the middle of each. */
  if (o.lines && lines.filter((/** @type {string} */ l) => l.length > 80 && (l.match(/(?<=[\p{Ll},;:—’!?] )\p{Lu}\p{Ll}*/gu) || []).length > 1).length > Math.max(1, lines.length * 0.2)) return drop("its lines run together", row);
  // Lines that name a speaker over and over: a play, not a poem.
  const said = lines.map((l) => /^\W*(\p{Lu}[\p{Lu}’ ]{2,24})[.:]_?(\s|$)/u.exec(l)?.[1]).filter(Boolean);
  const short = lines.map((l) => /^\s*(\p{Lu}\p{Ll}{1,5})\. \p{Lu}/u.exec(l)?.[1]).filter((w) => w && !/^(Mr|Mrs|Dr|St)$/.test(w));
  if (short.length > 3 && new Set(short).size < short.length) return drop("a play", row);
  if (said.length > 4 && new Set(said).size < said.length) return drop("a play", row);
  const text = [title, sub, ...lines, ...body.filter((/** @type {any} */ b) => b.h || b.e).map((/** @type {any} */ b) => b.h || b.e.join(" "))].join(" ");
  const alias = plain(poets[row.poet].name).split(" ").pop() || "";
  if (/^_?(all rights reserved|pictures & rhymes for children|by the same author)/i.test(lines[0]?.trim() || "")) return drop("not a poem", row);
  if (PAGES.has(`${row.poet}_${slug(title || first)}`)) return drop("not a poem", row);
  // The same poem from two books: the first book named in sources.mjs has it.
  const key = `${alias} ${plain(first).split(" ").slice(0, 10).join(" ")}`;
  if (firsts.has(key)) {
    // Two printings of one poem are a check on each other: how many of their words differ. Two poems may share a first line.
    const was = firsts.get(key), all = plain(lines.join(" ")).split(" "), have = new Set(was.words), own = new Set(all);
    const differ = all.filter((w) => !have.has(w)).length + was.words.filter((/** @type {string} */ w) => !own.has(w)).length;
    if (report && Math.abs(all.length - was.words.length) < 6) twice.push([was.id, all.length, differ]);
    if (differ < 0.8 * Math.min(all.length, was.words.length))
    return drop("a repeat", row);
  }
  const bag = new Set(plain(lines.slice(0, 30).join(" ")).split(" "));
  const tk = `${alias} ${plain(title)}`;
  for (const other of titled.get(tk) || []) { let n = 0; for (const w of bag) if (other.has(w)) n++; if (n > 0.6 * Math.min(bag.size, other.size)) return drop("a repeat", row); }
  if (title) titled.set(tk, [...(titled.get(tk) || []), bag]);
  firsts.set(key, { words: plain(lines.join(" ")).split(" "), id: () => row.id });
  const num = (p.num || (ROMAN.test(title) ? title : "")).replace(/_|\.$/g, "").toUpperCase();
  if (ROMAN.test(title)) { title = ""; }
  if (!title && sub && !ROMAN.test(sub)) { title = sub; sub = ""; }
  if (!title) {
    // No title: the first line stands for one, and the sequence and its number below it.
    title = first.replace(/[,;:.—–-]+$/, "").replace(/^[“‘](?=[^”’]*$)/, "");
    row.byFirst = 1;
    if (num) sub = [o.each || (p.over || []).at(-1) || "", num].filter(Boolean).join(" "); 
  }
  row.title = typeset(title).replace(/\u2060/g, ""); row.sub = sub.length > 140 ? "" : sub; row.first = first; row.words = words; row.n = lines.length; row.tr = o.tr || "";
  poems.push(row);
}

/* The years a Standard Ebooks edition says its poems were published in,
   from its colophon: the first and the last. */
function seYears(dir) {
  const t = readFileSync(join(dir, "src/epub/text/colophon.xhtml"), "utf8").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/[\u2060]/g, "");
  const m = /published (?:in|between|from) ([^.]{4,40})/.exec(t), y = m ? m[1].match(/\b1[5-9]\d\d\b/g) : null;
  if (y) return [Number(y[0]), Number(y[1] || y[0])];
  if (/Rub.iy.t/.test(t)) return [1859, 1889];
  throw new Error(`no year in ${dir}`);
}
for (const [repo, name, poet, o = {}] of /** @type {any[]} */ (SE)) {
  const dir = join(seDir, repo);
  const [from1, to1] = seYears(dir), book = { i: books.length, name, poet, from: "se", ref: repo, year: to1, since: from1 === to1 ? 0 : from1, n: 0 };
  books.push(book);
  for (const p of sePoems(dir)) add(p, book, { ...o, poet: o.coleridge?.test(p.title) ? "coleridge" : poet });
}
for (const m of MORE) {
  const book = { i: books.length, name: m.book, poet: m.poet, from: m.from, ref: m.ref, year: m.year, n: 0 };
  books.push(book);
  add({ title: m.title, sub: m.sub || "", num: "", body: m.text.split("\n\n").map((x) => x.split("\n")) }, book, { poet: m.poet, child: m.child });
}
/* Proofread at Wikisource, and saved here since it serves pages slowly. */
for (const b of JSON.parse(readFileSync("scripts/verse/wikisource.json", "utf8"))) {
  const book = { i: books.length, name: b.name, poet: b.poet, from: "ws", ref: b.ref, year: b.year, n: 0 };
  books.push(book);
  for (const p of b.poems) add({ ...p, body: p.body.map((x) => (typeof x === "string" ? x.split("\n") : x)) }, book, { poet: b.poet });
}
/* The poems a book ran together, each by itself. */
function parted(/** @type {any} */ p, /** @type {number} */ id) {
  const names = JOINED[id], own = plain(p.title || ""), out = [p], who = p.poet;
  if (NO_POEM[id]?.test(own)) { drop("not a poem", p); return []; }
  const as = RETITLE[`${id}|${own}`]; if (as) { p.title = as[0]; p.sub = as[1] || ""; }
  if (!names) return out;
  let cur = p, body = p.body; cur.body = [];
  const quiet = (/** @type {any} */ b) => !b.p && (b.h !== undefined || b.length === 1);
  for (let i = 0; i < body.length; i++) {
    const b = body[i], one = b.h ?? (Array.isArray(b) && b.length < 3 ? String(b[0]?.t ?? b[0]) : ""), hit = one && i && names.find((n) => plain(one.replace(/[’']/g, "")) === (Array.isArray(n) ? n[0] : n));
    if (!hit) { cur.body.push(b); continue; }
    /* A numeral, or the name of whoever wrote or translated the poem before, stands over the new name. */
    while (cur.body.length && quiet(cur.body.at(-1))) { const t = String(cur.body.at(-1).h ?? cur.body.at(-1)[0]?.t ?? cur.body.at(-1)[0]).trim(); if (!t || ROMAN.test(t) || (!/\d{4}\.$/.test(t) && t === t.toUpperCase()) || Array.isArray(hit)) cur.body.pop(); else break; }
    if (Array.isArray(hit)) cur.poet = hit[1];
    cur = { ...p, title: tidyTitle(one.replace(/^\d+\. |^[IVX]+\. |[.?]$/g, "")), sub: "", num: "", body: [], motto: undefined, tune: undefined, date: undefined };
    if (Array.isArray(hit)) cur.poet = who;
    out.push(cur);
    /* A line in brackets under the name says what the poem is. */
    if (Array.isArray(b) && b.length === 2) cur.sub = String(b[1]?.t ?? b[1]).replace(/^\((.*)\)$/, "$1");
    for (let next = body[i + 1]; next; next = body[++i + 1]) {
      const l = next.h !== undefined ? [String(next.h)] : Array.isArray(next) ? next.map((/** @type {any} */ x) => String(x.t ?? x).trim()) : [], t = l.join(" ");
      if (l.length === 1 && (/^\(.*\)$/.test(t) || (next.h && /^Or, /.test(t)))) cur.sub = t.replace(/^\((.*)\)$/, "$1");
      else if (l.length && l.length < 5 && (/^\(.*\)$/.test(t) || /^(two poems, written|a fantasy, dedicated|paraphrase of)/i.test(t))) cur.motto = l;
      else break;
    }
  }
  return out;
}
/* Books that set a place, a translator or a next part's name after a
   poem: 1 keeps the words as the poem's date and place, 2 drops them. */
const TAIL = { 2997: 1, 3168: 1, 3255: 1, 4758: 1, 2863: 1, 8497: 1, 579: 1, 8775: 2, 28375: 2, 66619: 2, 8426: 2, 15529: 2, 1287: 2, 11986: 2, 50155: 2, 55564: 2, 2621: 2, 1279: 2, 3545: 2 };
const read = (/** @type {number} */ id, /** @type {any} */ o) => {
  let s = readFileSync(join(pgDir, `${id}.${o.txt ? "txt" : "html"}`), "utf8");
  for (const [a, b] of o.fix || []) s = s.replace(a, b);
  o = { ...o, tail: TAIL[id] };
  return cut(o.txt ? textLines(s) : htmlLines(s, o), o);
};
for (const [id, name, year, poet, o = {}] of /** @type {any[]} */ (PG)) {
  let book = books.find((b) => b.ref === id);
  if (!book) { book = { i: books.length, name, poet, from: "pg", ref: id, year, n: 0 }; books.push(book); }
  for (const q of read(id, o)) for (const p of parted(q, id)) if (!o.stanzas || /^\t*There (was|is)/.test(p.body[0][0])) add({ ...p, poet: "" }, book, { ...o, poet });
}
for (const [id, name, year, o] of /** @type {any[]} */ (MANY)) {
  const book = { i: books.length, name, poet: "", from: "pg", ref: id, year, n: 0 };
  books.push(book);
  for (const q of read(id, o)) for (const p of parted(q, id)) {
    const key = p.poet ? poetOf(p.poet) : "";
    if (!key) { drop("no poet", { ...p, book: book.i }); continue; }
    years(key, `${p.poet} ${p.poetYears || ""}`);
    add({ ...p, poet: key }, book, o);
  }
}

// --- names for addresses, shelves ----------------------------------------------------------------------------------------------

// Names the books give that nobody would look for.
const RENAME = /** @type {Record<string, [string, string?]>} */ ({
  "shakespeare|even as the sun with purple": ["Venus and Adonis"], "shakespeare|from the besieged ardea": ["The Rape of Lucrece"], "whitman|i wander all night in my vision": ["The Sleepers"],
  "crane|i explain the silvered passing of a ship": ["I Explain the Silvered Passing of a Ship"],
  "henley|out of the night that covers me": ["Invictus"], "holmes|ay tear her tattered ensign down": ["Old Ironsides"], "longfellow|listen my children and you shall hear": ["Paul Revere’s Ride", "The Landlord’s Tale"],
  "tennyson|sweet and low sweet and low": ["Sweet and Low"], "clement-clarke-moore|twas the night before christmas when all": ["A Visit from St. Nicholas"], "burns|scots wha hae wi wallace bled": ["Scots Wha Hae", "Robert Bruce’s March to Bannockburn"],
  "wordsworth|i wandered lonely as a cloud": ["I Wandered Lonely as a Cloud", "Daffodils"], "clement-moore|twas the night before christmas when all": ["A Visit from St. Nicholas"],
});
/* One or two numbered parts under a longer poem's name, cut from their
   fellows: each would stand as if it were the whole, so it is left out. */
const PIECE = /^(.*?)[ ,]+([IVXLC]+|\d+)$/, group = new Map();
const pieceOf = (p) => { const m = p.byFirst && PIECE.exec(p.sub || ""); return m && !/sonnet/i.test(m[1]) ? `${p.book} ${m[1]}` : ""; };
for (const p of poems) { const k = pieceOf(p); if (k) group.set(k, (group.get(k) || 0) + 1); }
for (let i = poems.length - 1; i >= 0; i--) { const k = pieceOf(poems[i]); if (k && group.get(k) < 4) { drop("a part that cannot say so", poems[i]); poems.splice(i, 1); } }

/* Poems whose names have grown since they were given an address. */
const ADDRESS = /** @type {Record<string, string>} */ ({
  "william-shakespeare--venus-and-adonis": "william-shakespeare--even-as-the-sun-with-purple-colourd-face",
  "james-russell-lowell--the-vision-of-sir-launfal-part-second": "james-russell-lowell--prelude-to-part-second",
  "stephen-crane--i-have-heard-the-sunset-song-of-the-birches": "stephen-crane--i-have-heard-the-sunset-song-of-the",
  "stephen-crane--there-was-a-land-where-lived-no-violets": "stephen-crane--there-was-a-land-where-lived-no",
  "stephen-crane--when-the-prophet-a-complacent-fat-man": "stephen-crane--when-the-prophet-a-complacent-fat",
});
const ids = new Set();
for (const p of poems) { const k = `${p.poet}|${plain(p.first)}`; for (const [x, [t, s]] of Object.entries(RENAME)) if (k.startsWith(x)) { p.title = t; p.sub = s || ""; delete p.byFirst; } }
for (const p of poems) {
  /* The poet's name and the title, with "--" between: the poem's address
     is /poem/<poet>/<title>/, and an id is at most 80 letters, digits and
     hyphens everywhere on the site. */
  p.title = p.title.replace(/(^|—)([IVX][ivx]+)$/, (/** @type {string} */ m) => m.toUpperCase());
  const who = slug(poets[p.poet].name).slice(0, 36).replace(/-+$/, "");
  const named = `${who}--${slug(p.title).split("-").slice(0, 9).join("-").slice(0, 71 - who.length).replace(/-+$/, "") || "poem"}`;
  const base = ADDRESS[named] || named;
  let id = base, k = 2;
  while (ids.has(id)) id = `${base}-${k++}`;
  ids.add(id); p.id = id;
  poets[p.poet].n++; books[p.book].n++;
  p.form = formOf(p); p.subjects = subjectsOf(p);
}
const kept = Object.values(poets).filter((p) => p.n);
const last = (/** @type {any} */ p) => (p.born || p.died || !/^(The|Old|Cowboy|Mother|Poets|Anonymous)|and /.test(p.name) ? plain(p.name.replace(/^(Lord|Sir|Lady) /, "").replace(/,.*| (Jr|Sr)\.?$/, "")).replace(/^(.*) (\S+)$/, "$2 $1") : plain(p.name));
kept.sort((a, b) => last(a).localeCompare(last(b)));
kept.forEach((p, i) => { p.i = i; });
const booksKept = books.filter((b) => b.n);
booksKept.forEach((b, i) => { b.i = i; });
// Poems stand by poet, and within a poet in the order of the books.
const order = new Map(kept.map((p) => [p.key, p.i]));
poems.forEach((p, i) => { p.was = i; });
poems.sort((a, b) => (order.get(a.poet) || 0) - (order.get(b.poet) || 0) || a.was - b.was);

// --- writing -------------------------------------------------------------------------------------------------------------------

/* An address the site has given is not lost: a poem that goes or takes
   another name is written down in engine/poem-id.js, where old links look. */
const before = existsSync(OUT) ? readdirSync(OUT).flatMap((f) => JSON.parse(readFileSync(join(OUT, f), "utf8")).poems.map((/** @type {any} */ p) => p.id)) : [];
const lostIds = before.filter((/** @type {string} */ id) => !ids.has(id) && !MOVED_POEMS[id] && !GONE_POEMS[id]);
if (lostIds.length) throw new Error(`These poems would lose their addresses. Name each in MOVED_POEMS or GONE_POEMS (src/assets/js/engine/poem-id.js): ${lostIds.join(", ")}`);
for (const [id, was, is] of MENDED) {
  const p = poems.find((x) => x.id === id), text = p?.body.map((x) => (Array.isArray(x) ? x.join("\n") : `\0${JSON.stringify(x)}`)).join("\n\n");
  /* A mend that joins two lines holds whatever the second one's indent. */
  const seen = text && new RegExp(was.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\n(?![\n\t])/g, "\n\t*")).exec(text)?.[0];
  if (!text || !seen) throw new Error(`${id}: "${was}" is not in its book any more; take its mend out of scripts/verse/mended.mjs`);
  p.body = text.replace(seen, () => is).split("\n\n").map((x) => (x[0] === "\0" ? JSON.parse(x.slice(1)) : x.split("\n")));
}
/* The name of a first part, which was read as a motto of the whole. */
{ const p = poems.find((x) => x.id === "vachel-lindsay--the-congo"), h = p?.body.findIndex((/** @type {any} */ x) => x.h) ?? -1; if (h === 0 && p.motto?.length === 1) { p.sub = p.body[0].h; p.body[0] = { h: p.motto[0] }; delete p.motto; } }
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const put = (f, v) => writeFileSync(join(OUT, f), v);
const row = (p) => ({ id: p.id, title: p.title, ...(p.byFirst ? { first: 1 } : {}), ...(p.sub ? { sub: p.sub } : {}), ...(books[p.book].poet === p.poet ? {} : { poet: p.poet }), ...(p.tune ? { tune: p.tune } : {}), ...(p.motto ? { motto: p.motto } : {}), ...(p.date ? { date: p.date } : {}), ...(p.tr ? { tr: p.tr } : {}), ...(p.child ? { child: 1 } : {}), form: p.form, subjects: p.subjects, body: p.body.map((x) => (Array.isArray(x) ? x.join("\n") : x)) });
const FROM = { se: (r) => `https://github.com/standardebooks/${r}`, pg: (r) => `https://www.gutenberg.org/ebooks/${r}`, ws: (r) => `https://en.wikisource.org/wiki/${r}` };
for (const b of booksKept) {
  const list = poems.filter((p) => books[p.book] === b);
  const { from, ref, name, year, poet } = b;
  put(`${from}-${String(ref).toLowerCase()}.json`, `{"name":${JSON.stringify(name)},"year":${year || 0},${b.since ? `"since":${b.since},` : ""}"poet":${JSON.stringify(poet)},"from":${JSON.stringify(from)},"at":${JSON.stringify(FROM[from](ref))},"poems":[\n${list.map((p) => JSON.stringify(row(p))).join(",\n")}\n]}\n`);
}
writeFileSync("src/data/poets.json", `[\n${kept.map((p) => JSON.stringify([p.key, p.name, p.born, p.died, p.about])).join(",\n")}\n]\n`);
if (report) writeFileSync(report, JSON.stringify({ twice: twice.map(([id, ...n]) => [id(), ...n]), left, lost }));
console.log(`${poems.length} poems by ${kept.length} poets from ${booksKept.length} books.`, left);
