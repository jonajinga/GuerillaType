#!/usr/bin/env node
/* Long facts (plans/rating-and-competition.md, "Long facts"; P8). Offline.

   A batch of long facts lives in scripts/lib/long-facts/<batch>.json
   (README there). Every fact is held to the plan's rules:

     shape      the fields are there, the id starts "lf-", the band names
                one of three
     length     200 to 550 characters, 40 to 100 words, and the band
                (short 200 to 299, medium 300 to 424, long 425 to 550)
                is the one its length falls in
     sentences  two to four whole sentences
     voice      the voice gate's rules (no dash, American spelling ...)
     article    no run of 8 words or more shared with the article's text
                at its revision (.cache/long-facts/, fetched once by
                import-long-facts.mjs --fetch)
     duplicate  shares no more than 30% of its 4-word runs with another
                long fact or with any of the short facts
     numbers    every number is in the cited source's page, as written
                or converted (the rules are below)
     stale      a fact with one of the short facts' stale words carries
                its year, and says it
     typeable   every character can be typed with a plain key
     filter     the word filter blocks nothing

   And for the batch: no id twice, and a batch is built into
   src/data/long-facts/ only with the owner's sign-off in
   notes/long-facts/<batch>.md (at most one fault in the sample of 20),
   and the built files are exactly what the import script gives.

   With no batch the rules pass vacuously, and the gate says so. Its own
   tests, a few made-up FIXTURE facts held in this file and never built,
   show each rule failing when it should.

   Numbers (kept few): a number in a fact is found in the source when
     1. the source has the same value, a thousands comma or none
        ("1,200" is "1200"), and "3.5 million" is 3,500,000;
     2. the source spells it with a word, zero and two to twenty, the
        tens, and "hundred" ("twenty-five" is 25), or the other way
        round ("one" is left out of a fact's numbers: it is mostly a
        pronoun);
     3. miles for kilometers and kilometers for miles, within 3%;
     4. Fahrenheit for Celsius and Celsius for Fahrenheit, within 1
        degree.

   Run: node scripts/check-long-facts.mjs */

import fs from "node:fs";
import path from "node:path";
import { batchNames, readBatch, signOff, signedBatches, buildShards, cacheFile, OUT, SHARDS, BANDS, wordCount, NOTES_DIR } from "./import-long-facts.mjs";
import { typesetProse, typedOk } from "./lib/typeset.mjs";
import { plainKey, baseLetter } from "../src/assets/js/engine/plain-keys.js";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { problems } from "./lib/voice-rules.mjs";
import { STALE } from "./lib/stale-words.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");

/* ── the rules ─────────────────────────────────────────────────────── */

const words = (t) => String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const runs = (ws, n) => { const out = new Set(); for (let i = 0; i + n <= ws.length; i++) out.add(ws.slice(i, i + n).join(" ")); return out; };

export const sentenceCount = (t) => t.replace(/\b(?:[A-Z]\.){1,3}|\b(?:Mr|Mrs|Dr|St|Mt|vs)\./g, "x").split(/(?<=[.!?])["”’)]*\s+(?=[A-Z"“])/).length;

const SMALL = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const TENS = "twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety";
const ONES = "one|two|three|four|five|six|seven|eight|nine";
const WORD_NUM = new RegExp(`\\b(?:(${TENS})[- ](${ONES})|${Object.keys(SMALL).join("|")})\\b`, "gi");
const DIGIT_NUM = /(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:\s+(thousand|million|billion|trillion))?(?:\s*(km|kilomet(?:er|re)s?|miles?|mi|°\s?[CF]|degrees\s+(?:Celsius|Fahrenheit)))?(?![A-Za-z\d])/gi;
const SCALE = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };
const unitOf = (u) => {
  if (!u) return "";
  const l = u.toLowerCase();
  return /^(km|kilomet)/.test(l) ? "km" : /^mi/.test(l) ? "mi" : /celsius|c$/.test(l) ? "C" : "F";
};

/* Every number in a text, as { v: value, unit: "" | "km" | "mi" | "C" | "F" }.
   For a fact, "one" is not counted; for a source it is. */
export function numbers(text, { keepOne = false } = {}) {
  const out = [];
  for (const m of String(text).matchAll(DIGIT_NUM)) {
    const v = Number(m[1].replace(/,/g, "") + (m[2] || "")) * (m[3] ? SCALE[m[3].toLowerCase()] : 1);
    out.push({ v, unit: unitOf(m[4]) });
  }
  for (const m of String(text).matchAll(WORD_NUM)) {
    const w = m[0].toLowerCase();
    if (w === "one" && !keepOne) continue;
    out.push({ v: m[1] ? SMALL[m[1].toLowerCase()] + SMALL[m[2].toLowerCase()] : SMALL[w], unit: "" });
  }
  return out;
}

export function numberFound(n, have) {
  const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  return have.some((s) =>
    same(s.v, n.v)
    || (n.unit === "mi" && s.unit === "km" && Math.abs(s.v * 0.621371 - n.v) <= 0.03 * n.v)
    || (n.unit === "km" && s.unit === "mi" && Math.abs(s.v * 1.609344 - n.v) <= 0.03 * n.v)
    || (n.unit === "F" && s.unit === "C" && Math.abs(s.v * 9 / 5 + 32 - n.v) <= 1)
    || (n.unit === "C" && s.unit === "F" && Math.abs((s.v - 32) * 5 / 9 - n.v) <= 1));
}

const REQUIRED = ["id", "topic", "band", "text", "article", "source", "checked"];

/* The faults of one fact: a list of rule names, empty when it is sound.
   ctx = { article, source (their text, or null when not fetched),
           others: [{ id, text }] the other long facts and the short ones }.
   "evidence" is a fault of its own: a fact whose pages are not in the
   cache cannot be checked, and is not sound. */
export function faults(f, ctx) {
  const out = [];
  const bad = (rule) => { if (!out.includes(rule)) out.push(rule); };
  const t = typeof f.text === "string" ? f.text : "";
  if (REQUIRED.some((k) => f[k] == null || f[k] === "")
    || !/^lf-[a-z0-9]+(-[a-z0-9]+)*$/.test(f.id || "") || String(f.id).length > 80
    || !/^[a-z]+(-[a-z]+)*$/.test(f.topic || "")
    || !f.article || !f.article.title || !/^\d+$/.test(String(f.article.revision || ""))
    || !f.source || !f.source.title || !f.source.publisher || !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//.test(f.source.url || "")
    || !/^20\d\d-\d\d-\d\d$/.test(f.checked || "")
    || (f.year != null && !Number.isInteger(f.year))) bad("shape");
  if (!BANDS[f.band]) bad("shape");
  const n = wordCount(t);
  if (t.length < 200 || t.length > 550 || n < 40 || n > 100) bad("length");
  const band = Object.keys(BANDS).find((b) => t.length >= BANDS[b][0] && t.length <= BANDS[b][1]);
  if (BANDS[f.band] && band !== f.band) bad("band");
  const s = sentenceCount(t);
  if (s < 2 || s > 4 || !/[.!?]["”’)]*$/.test(t)) bad("sentences");
  if (problems(t).length) bad("voice");
  if (blockedIn(t).length) bad("filter");
  const typeset = typesetProse(t);
  if (!typedOk(typeset) || [...typeset].some((ch) => !/^[\x20-\x7E]$/.test(baseLetter(plainKey(ch))))) bad("typeable");
  if (STALE.test(t) && !(Number.isInteger(f.year) && t.includes(String(f.year)))) bad("stale");
  if (f.year != null && !t.includes(String(f.year))) bad("stale");
  if (ctx.article == null || ctx.source == null) { bad("evidence"); }
  else {
    const mine = runs(words(t), 8), theirs = runs(words(ctx.article), 8);
    if ([...mine].some((r) => theirs.has(r))) bad("article");
    const have = numbers(ctx.source, { keepOne: true });
    if (numbers(t).some((x) => !numberFound(x, have))) bad("numbers");
  }
  const g = runs(words(t), 4);
  if (g.size) for (const o of ctx.others || []) {
    if (o.id === f.id) continue;
    const og = runs(words(o.text), 4);
    if (!og.size) continue;
    let k = 0;
    for (const r of g) if (og.has(r)) k++;
    if (k / Math.min(g.size, og.size) > 0.3) { bad("duplicate"); break; }
  }
  return out;
}

/* ── fixtures: made-up, marked, never built ────────────────────────── */

/* FIXTURE: an invented lighthouse. Nothing here is a claim about the
   world; it exists so each rule has something to fail on. */
const FIX_SOURCE = "FIXTURE source page. The Marlow Lighthouse was built on a rock that lies 19 kilometers from the coast. The lamp was first lit in 1887. Keepers climbed one hundred and forty steps, 140 in all, and the tower is 31 degrees Celsius warm in July near the lamp.";
const FIX_ARTICLE = "FIXTURE article text. Many visitors enjoy boat tours that pass the old signal station and the harbor wall before turning back toward the town at dusk.";
const FIX_TEXT = "The Marlow Lighthouse stands on a rock about 12 miles from the shore. Its lamp was first lit in 1887. Keepers climbed 140 steps each night to tend it, and the tower grew warm near the lamp in summer. Today the lamp runs by itself, and the old keepers' rooms hold a small museum of tools, charts, and logbooks for visitors.";
const fixture = (over = {}) => ({
  id: "lf-fixture-lighthouse", topic: "fixture", band: "medium", text: FIX_TEXT,
  article: { title: "FIXTURE", revision: "1" }, source: { title: "FIXTURE", publisher: "FIXTURE", url: "https://example.org/fixture/" }, checked: "2027-01-01", ...over,
});
const FIX_CTX = { article: FIX_ARTICLE, source: FIX_SOURCE, others: [{ id: "fixture-other", text: "Gulls nest on the harbor wall each spring, and the town counts the chicks from a boat." }] };

console.log("\n## A. The rules, on fixtures (made up; never built)");
{
  const good = faults(fixture(), FIX_CTX);
  const body = FIX_TEXT.length;
  chk(good.length === 0, "a sound fixture has no fault", `${good.join(", ")} (${body} characters, ${wordCount(FIX_TEXT)} words)`);
  const rule = (name, f, ctx = FIX_CTX, want = name) => chk(faults(f, ctx).includes(want), `${name}: fails when it should`);
  rule("shape (no source url)", fixture({ source: { title: "x", publisher: "y" } }), FIX_CTX, "shape");
  rule("shape (id without lf-)", fixture({ id: "fixture-1" }), FIX_CTX, "shape");
  rule("shape (an unknown band)", fixture({ band: "huge" }), FIX_CTX, "shape");
  rule("length (too short)", fixture({ text: "The Marlow Lighthouse stands on a rock. Its lamp was first lit in 1887." }), FIX_CTX, "length");
  rule("length (too long)", fixture({ text: (FIX_TEXT + " ").repeat(3).trim() }), FIX_CTX, "length");
  rule("band (named wrongly)", fixture({ band: "long" }), FIX_CTX, "band");
  rule("sentences (one)", fixture({ text: FIX_TEXT.replace(/\. (?=[A-Z])/g, "; ") }), FIX_CTX, "sentences");
  rule("sentences (six)", fixture({ text: FIX_TEXT.replace("a small museum", "a museum. Tours run daily. Boats call. Guides talk") }), FIX_CTX, "sentences");
  rule("voice (a dash)", fixture({ text: FIX_TEXT.replace("Its lamp", "Its lamp \u2014 a bright one \u2014 ") }), FIX_CTX, "voice");
  rule("voice (British spelling)", fixture({ text: FIX_TEXT.replace("Marlow Lighthouse", "Marlow Lighthouse, a favourite sight,") }), FIX_CTX, "voice");
  rule("filter (a blocked word)", fixture({ text: FIX_TEXT.replace("small museum", "crap museum") }), FIX_CTX, "filter");
  rule("typeable (a character with no plain key)", fixture({ text: FIX_TEXT.replace("charts", "charts \u2603") }), FIX_CTX, "typeable");
  rule("stale (a stale word, no year)", fixture({ text: FIX_TEXT.replace("Today the lamp", "Currently the lamp") }), FIX_CTX, "stale");
  chk(!faults(fixture({ text: FIX_TEXT.replace("Today the lamp", "In 2024, the lamp"), year: 2024 }), FIX_CTX).includes("stale"), "stale: a year in the text clears it");
  rule("article (8 words shared)", fixture(), { ...FIX_CTX, article: "FIXTURE " + FIX_TEXT.split(". ")[2] }, "article");
  chk(!faults(fixture(), { ...FIX_CTX, article: "FIXTURE keepers climbed 140 steps each night to" }).includes("article"), "article: seven shared words are allowed");
  rule("duplicate (a near copy)", fixture(), { ...FIX_CTX, others: [{ id: "fixture-copy", text: FIX_TEXT.replace("Today the lamp runs by itself", "Now the lamp turns alone") }] }, "duplicate");
  rule("numbers (one not in the source)", fixture({ text: FIX_TEXT.replace("140 steps", "150 steps") }), FIX_CTX, "numbers");
  rule("numbers (a year changed)", fixture({ text: FIX_TEXT.replace("1887", "1888") }), FIX_CTX, "numbers");
  chk(!faults(fixture(), FIX_CTX).includes("numbers"), "numbers: 12 miles is found as 19 kilometers; 1887 and 140 as written");
  chk(!faults(fixture({ text: FIX_TEXT.replace("1887", "1,887") }), FIX_CTX).includes("numbers"), "numbers: a thousands comma makes no difference");
  chk(!faults(fixture({ text: FIX_TEXT.replace("140 steps", "twenty-five steps") }), { ...FIX_CTX, source: FIX_SOURCE + " There are 25 landings." }).includes("numbers"), "numbers: a word is found as digits");
  chk(!faults(fixture({ text: FIX_TEXT.replace("grew warm near the lamp in summer", "reached 88 degrees Fahrenheit near the lamp") }), FIX_CTX).includes("numbers"), "numbers: 88 degrees Fahrenheit is found as 31 Celsius");
  rule("evidence (nothing fetched)", fixture(), { ...FIX_CTX, article: null }, "evidence");
}

/* ── the real batches ──────────────────────────────────────────────── */

const names = batchNames();
const shortFacts = fs.existsSync("scripts/lib/facts.json") ? JSON.parse(fs.readFileSync("scripts/lib/facts.json", "utf8")).facts.map((f) => ({ id: f.id, text: f.text })) : [];
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null);

console.log("\n## B. The batches");
if (!names.length) {
  chk(true, "no batch yet: every rule above passes vacuously, and nothing is built");
} else {
  const everyId = new Map();
  const all = names.flatMap((b) => readBatch(b).map((f) => ({ b, f })));
  for (const { b, f } of all) everyId.set(f.id, (everyId.get(f.id) || 0) + 1);
  const twice = [...everyId].filter(([, n]) => n > 1).map(([id]) => id);
  chk(twice.length === 0, "no id is in two places", some(twice));
  const shortIds = new Set(shortFacts.map((s) => s.id));
  chk(all.every(({ f }) => !shortIds.has(f.id)), "no id is a short fact's");
  for (const b of names) {
    const facts = readBatch(b);
    chk(Array.isArray(facts) && facts.length > 0, `${b}: a list of facts`, `${facts.length}`);
    const others = (f) => [...all.filter((x) => x.f.id !== f.id).map((x) => ({ id: x.f.id, text: x.f.text })), ...shortFacts];
    const bad = [];
    for (const f of facts) {
      const ctx = { article: read(cacheFile(b, f.id, "article")), source: read(cacheFile(b, f.id, "source")), others: others(f) };
      const w = faults(f, ctx);
      if (w.length) bad.push(`${f.id} (${w.join(" ")})`);
    }
    chk(bad.length === 0, `${b}: every fact keeps every rule`, some(bad));
    const so = signOff(b);
    console.log(`  ${so.ok ? "(signed off " + so.day + ")" : "(not built: " + so.why + ")"}`);
  }
}

console.log("\n## C. The built files");
{
  const built = signedBatches();
  const want = buildShards(built);
  const total = want.reduce((n, o) => n + Object.keys(o).length, 0);
  const have = fs.existsSync(OUT) ? fs.readdirSync(OUT) : [];
  const wrong = [];
  for (let n = 0; n < SHARDS; n++) {
    const file = path.join(OUT, `${n}.json`);
    const body = Object.keys(want[n]).length ? JSON.stringify(want[n]) + "\n" : null;
    if ((fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null) !== body) wrong.push(String(n));
  }
  chk(wrong.length === 0 && have.every((f) => /^\d+\.json$/.test(f) && Number(f.slice(0, -5)) < SHARDS), "src/data/long-facts/ is exactly what the import script gives", some(wrong));
  chk(total === 0 ? !fs.existsSync(OUT) || have.length === 0 : true, total === 0 ? "with no signed batch, nothing is built" : `${total} long facts built from ${built.length} signed batches`);
  const unsigned = names.filter((b) => !built.includes(b));
  const leaked = unsigned.flatMap((b) => readBatch(b).map((f) => f.id)).filter((id) => have.some((f) => fs.readFileSync(path.join(OUT, f), "utf8").includes(`"${id}"`)));
  chk(leaked.length === 0, "no fact of an unsigned batch is built", some(leaked));
  chk(fs.existsSync(NOTES_DIR) || !names.length, "the owner's notes folder exists when a batch does");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
