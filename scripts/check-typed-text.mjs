#!/usr/bin/env node
/* The typed collections, set as the copy guide sets literature
   (plans/copy.md, Typography; the owner's decisions of November 7,
   2026, after notes/style-review.md).

   Literature keeps its real dashes, curly quotes and accents, and the
   plain key types each of them (src/assets/js/engine/plain-keys.js).
   This gate holds the texts to one form for each thing, so the old
   mixtures cannot come back: the same sentence typed "ago--never" in
   one place and "ago -- never" in another; an em dash flattened to a
   single hyphen glued to a comma ("prison,-the"); three spellings of
   an ellipsis; a printer's capitals at a chapter's start; verse run
   into prose.

     A. the rules, on probes, so the gate can fail
     B. quotes, poems, parables and idioms
     C. the live books (the ones in bookDrafts.js are held back and
        left as they are), and C2 the short stories
     D. the lessons taken from literature, speeches and essays, and the
        lessons about dashes
     E. verse keeps its lines in lessons and quotes
     F. the engine, the census and this gate agree on the characters

   No browser, no server. Run: node scripts/check-typed-text.mjs
   (npm run typed-text) */
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { typesetProse, realDashes, smartQuotes, openingCaps, typedOk } from "./lib/typeset.mjs";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const load = async (p) => (await import(pathToFileURL(join(ROOT, p)).href)).default;

/* One form for each thing. Each returns the first offending stretch. */
const RULES = {
  "a dash written as \"--\"": /\S{0,12}(?:\w--[\w"'‘“]|\w -- \w|\w--$|\s--\s)\S{0,12}/m,
  "an em dash flattened to a hyphen glued to punctuation": /\S{0,12}[,;:!?]-[A-Za-z"'‘“]\S{0,12}/,
  "a spaced ellipsis (\". . .\")": /.{0,12}(?<!\. )\. \. \.(?! \.).{0,12}/,
  "an ellipsis glyph (typed as \"...\")": /.{0,12}….{0,12}/,
};
const STRAIGHT = /.{0,16}["'].{0,16}/;
function offenses(where, text, { quotes = true, typed = true, glued = true } = {}) {
  const out = [];
  for (const [rule, re] of Object.entries(RULES)) { if (!glued && /glued/.test(rule)) continue; const m = String(text).match(re); if (m) out.push(`${where}: ${rule}: …${m[0]}…`); }
  if (quotes) { const m = String(text).match(STRAIGHT); if (m) out.push(`${where}: a straight quotation mark or apostrophe: …${m[0]}…`); }
  if (typed && !typedOk(text)) out.push(`${where}: a character no plain key types`);
  return out;
}
const report = (list) => list.slice(0, 4).join(" | ") + (list.length > 4 ? ` (+${list.length - 4})` : "");

console.log("\n## A. The rules can fail");
chk(offenses("probe", "ago--never").length && offenses("probe", "ago -- never").length && offenses("probe", "prison,-the").length
  && offenses("probe", "so . . . then").length && offenses("probe", "so…").length && offenses("probe", "don't").length,
  "each rule catches its fault");
chk(offenses("probe", "ago—never, it’s “yes”, door-nail, 1939–1945, so...").length === 0, "and passes the text as it should be");
chk(realDashes("a--b") === "a—b" && smartQuotes("\"it's\"") === "“it’s”" && openingCaps("MARLEY was dead") === "Marley was dead",
  "the setting rules turn the old forms into the new");
chk(typesetProse(typesetProse("He said--\"'Tis so . . .\"")) === typesetProse("He said--\"'Tis so . . .\""), "setting twice changes nothing");

console.log("\n## B. Quotes, poems, parables and idioms");
{
  const bad = [];
  let n = 0;
  for (const q of readJson("src/data/quotes.json")) { n++; bad.push(...offenses(q.id, q.text)); }
  for (const p of readJson("src/data/poetry.json")) { n++; bad.push(...offenses(p.id, p.text), ...offenses(`${p.id} title`, p.title)); }
  for (const p of readJson("src/data/parables.json")) { n++; bad.push(...offenses(p.id, p.text), ...(p.moral ? offenses(`${p.id} moral`, p.moral) : [])); }
  for (const i of readJson("src/data/idioms.json")) { n++; bad.push(...offenses(i.id, i.text)); }
  /* 1,323 since 242 quotes left on 8 November 2026. */
  chk(n > 1200, `the four collections are read (${n} items)`);
  chk(bad.length === 0, "each keeps real dashes, curly quotes and one ellipsis", report(bad));
}

console.log("\n## C. The live books");
{
  const drafts = await load("src/_data/bookDrafts.js");
  const dir = join(ROOT, "src/data/books");
  const bad = [], caps = [];
  let books = 0, paras = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const slug = f.slice(0, -5);
    if (drafts[slug]) continue;
    books++;
    const b = JSON.parse(readFileSync(join(dir, f), "utf8"));
    const fromSe = !!(b.source && b.source.name === "Standard Ebooks");
    for (const [ci, ch] of (b.chapters || []).entries()) {
      for (const [pi, p] of (ch.paragraphs || []).entries()) {
        paras++;
        /* The symbols a book really holds (£, °, the Gold-Bug's daggers)
           are pinned and explained by check-typeable-census. */
        /* A Standard Ebooks edition was never flattened, so a hyphen after a
           comma there is the author's ("have-a-fire,-die-of-cold"). */
        if (bad.length < 50) bad.push(...offenses(`${slug} ${ci}:${p.id}`, p.text, { typed: false, glued: !fromSe }));
        if (pi === 0 && openingCaps(p.text) !== p.text) caps.push(`${slug} ${ci}`);
      }
    }
  }
  chk(books >= 70 && paras > 150000, `the live books are read (${books} books, ${paras.toLocaleString()} paragraphs)`);
  chk(bad.length === 0, "every paragraph keeps real dashes, curly quotes and one ellipsis", report(bad));
  chk(caps.length === 0, "no chapter opens with a word in the printer's capitals", report(caps));
}

console.log("\n## C2. The short stories");
{
  const dir = join(ROOT, "src/data/stories");
  const bad = [];
  let n = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const st = JSON.parse(readFileSync(join(dir, f), "utf8"));
    n++;
    for (const ch of st.chapters || []) for (const p of ch.paragraphs || []) if (bad.length < 50) bad.push(...offenses(`${f.slice(0, -5)} ${p.id}`, p.text, { typed: false }));
  }
  chk(n > 500, `the stories are read (${n})`);
  chk(bad.length === 0, "every story keeps real dashes, curly quotes and one ellipsis", report(bad));
}

console.log("\n## D. The lessons from literature, speeches and essays");
{
  /* The same choice scripts/typeset-texts.mjs makes: a code, data or
     punctuation lesson keeps every character as a keyboard sends it,
     and is checked only for dashes and ellipses below. */
  const LITERARY = new Set(["prose", "literature", "poetry", "speech", "history", "essay", "endurance", "science"]);
  const NOT = new Set(["code", "programming", "tech", "data", "finance", "legal", "medical", "chess", "symbols", "math", "numbers", "punctuation", "mastery", "specialized"]);
  const lessons = await load("src/_data/lessons.js");
  const lit = lessons.filter((l) => l.source === "literal" && typeof l.text === "string" && (l.tags || []).some((t) => LITERARY.has(t)) && !(l.tags || []).some((t) => NOT.has(t)) && !/`/.test(l.text));
  const bad = lit.flatMap((l) => offenses(`lesson ${l.id}`, l.text));
  chk(lit.length > 100, `the literary lessons are read (${lit.length})`);
  chk(bad.length === 0, "each keeps real dashes, curly quotes and one ellipsis", report(bad));
  /* A punctuation lesson teaches the keys, so its quotes may be
     straight; a dash in it is still a dash. */
  const punct = lessons.filter((l) => l.source === "literal" && (l.tags || []).includes("punctuation") && !(l.tags || []).some((t) => ["code", "programming"].includes(t)));
  const pbad = punct.flatMap((l) => offenses(`lesson ${l.id}`, l.text, { quotes: false }));
  chk(punct.length > 10 && pbad.length === 0, `the punctuation lessons' dashes are dashes (${punct.length} lessons)`, report(pbad));
  const dashes = lessons.find((l) => /^Em and en dashes$/.test(l.title));
  chk(!!dashes && /—/.test(dashes.text) && /–/.test(dashes.text), "the lesson called \"Em and en dashes\" types both", dashes ? dashes.text.slice(0, 60) : "missing");
}

console.log("\n## E. Verse keeps its lines");
{
  const lessons = await load("src/_data/lessons.js");
  const flat = lessons.filter((l) => (l.tags || []).includes("poetry") && typeof l.text === "string" && !/\n/.test(l.text)).map((l) => l.id);
  chk(flat.length === 0, "every lesson from a poem keeps its line breaks", flat.join(", "));
  /* Quotes the review found run together, held to their lines. */
  const VERSE = ["q-frost-road", "q-whitman-multitudes", "q-keats-truth-beauty", "q-emily-dickinson-bird", "q-coleridge-water", "q-byron-mad"];
  const quotes = readJson("src/data/quotes.json");
  const qflat = VERSE.filter((id) => { const q = quotes.find((x) => x.id === id); return !q || !/\n/.test(q.text); });
  chk(qflat.length === 0, "the quotes from verse keep their lines", qflat.join(", "));
  const runIn = lessons.filter((l) => l.id === 71).map((l) => l.text)[0] || "";
  chk(/\nOver many a quaint/.test(runIn), "and each line keeps its capital (The Raven: \"Over many a quaint\")");
}

console.log("\n## F. The engine, the census and this gate agree");
{
  const { DASHES, typesAs } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/plain-keys.js")).href);
  const allowed = [...DASHES, "‘", "’", "“", "”"].every((c) => typedOk(c));
  chk(allowed, "every character the plain keys type is allowed in a typed text");
  chk([...DASHES].every((d) => typesAs("-", d)) && typesAs("'", "’") && typesAs("\"", "“") && typesAs("e", "é", true) && !typesAs("e", "é", false),
    "the engine types each with its plain key, and a plain letter only in library texts");
  chk(!typedOk("…") && !typedOk("′"), "an ellipsis glyph and a prime are not typed text");
}

console.log("\n## G. No lesson types a text still under copyright");
{
  /* The owner's decision (November 7, 2026): a lesson types only
     public-domain text, published before PD_BEFORE or a US government work.
     These were found and replaced; their words must not come back. */
  const lessons = await load("src/_data/lessons.js");
  const GONE = [/Sagan/, /Hemingway/, /Churchill/, /Mandela/, /Havel/, /Chief Seattle/, /Look again at that dot/, /We shall fight on the beaches/,
    /He was an old man who fished alone/, /Whoever you are, no matter how lonely/, /How can you buy or sell the sky/, /post-totalitarian system/, /We dedicate this day to all the heroes/];
  const back = lessons.filter((l) => GONE.some((re) => re.test(`${l.title} ${l.text || ""}`))).map((l) => `${l.id} ${l.title}`);
  chk(back.length === 0, "none of the nine replaced texts is back", back.join(", "));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
