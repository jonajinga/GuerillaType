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
     evidence   each fact has its record in
                scripts/lib/long-facts/evidence/<batch>.json, which stands
                in for the pages on a machine that has not fetched them,
                and which must be exactly what the pages give where they
                are fetched (scripts/lib/long-facts-rules.mjs)
     duplicate  shares no more than 30% of its 4-word runs with another
                long fact or with any of the short facts
     numbers    every number is in the cited source's page, as written
                or converted (the rules are below)
     stale      a fact with one of the short facts' stale words carries
                its year, and says it
     typeable   every character can be typed with a plain key
     filter     the word filter blocks nothing

   And for the batch: no id twice, and a batch is built into
   src/data/long-facts/ only with a sign-off in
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
import FACTS_DATA from "../src/_data/facts.js";
import { shelfOf } from "../src/assets/js/shorts/data.js";
import { gzipSync } from "node:zlib";
import { batchNames, readBatch, signOff, signedBatches, buildFiles, cacheFile, OUT, BANDS, wordCount, NOTES_DIR } from "./import-long-facts.mjs";
import { typesetProse, typedOk } from "./lib/typeset.mjs";
import { plainKey, baseLetter } from "../src/assets/js/engine/plain-keys.js";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { problems } from "./lib/voice-rules.mjs";
import { STALE } from "./lib/stale-words.mjs";
import { words, runs, numbers, numberFound, evidenceOf, evidenceFaults, evidenceFile, readEvidence } from "./lib/long-facts-rules.mjs";

export { numbers, numberFound };

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");

/* ── the rules ─────────────────────────────────────────────────────── */

export const sentenceCount = (t) => t.replace(/\b(?:[A-Z]\.){1,3}|\b(?:Mr|Mrs|Dr|St|Mt|vs)\./g, "x").split(/(?<=[.!?])["”’)]*\s+(?=[A-Z"“])/).length;

const REQUIRED = ["id", "topic", "band", "text", "article", "source", "checked"];

/* The faults of one fact: a list of rule names, empty when it is sound.
   ctx = { article, source (their text, or null when not fetched),
           evidence (the fact's committed record, or null when there is
           none; left out, as in the fixtures, it is not compared),
           others: [{ id, text }] the other long facts and the short ones }.
   With the pages, the rules read them, and the record must be exactly
   what they give. Without them, the record stands in for them
   (scripts/lib/long-facts-rules.mjs). "evidence" is a fault of its own:
   a fact with neither its pages nor a sound record cannot be checked,
   and is not sound. */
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
  if (ctx.article != null && ctx.source != null) {
    const mine = runs(words(t), 8), theirs = runs(words(ctx.article), 8);
    if ([...mine].some((r) => theirs.has(r))) bad("article");
    const have = numbers(ctx.source, { keepOne: true });
    if (numbers(t).some((x) => !numberFound(x, have))) bad("numbers");
    if (ctx.evidence !== undefined && JSON.stringify(ctx.evidence) !== JSON.stringify(evidenceOf(f, ctx.article, ctx.source))) bad("evidence");
  } else if (ctx.evidence) {
    for (const rule of evidenceFaults(f, ctx.evidence)) bad(rule);
  } else bad("evidence");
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
  chk(!faults(fixture({ text: FIX_TEXT.replace("140 steps", "25 million steps") }), { ...FIX_CTX, source: FIX_SOURCE + " The rock is 25 Ma old." }).includes("numbers"), "numbers: 25 million is found as 25 Ma");
  rule("evidence (nothing fetched)", fixture(), { ...FIX_CTX, article: null }, "evidence");
  const REC = evidenceOf(fixture(), FIX_ARTICLE, FIX_SOURCE);
  const OFF = { ...FIX_CTX, article: null, source: null };
  chk(faults(fixture(), { ...OFF, evidence: REC }).length === 0, "evidence: the record stands in for pages not fetched", faults(fixture(), { ...OFF, evidence: REC }).join(", "));
  chk(REC.numbers.every((x) => typeof x.quote === "string" && x.quote.split(" ").length <= 16), "evidence: each number keeps a few words of the source", REC.numbers.map((x) => x.quote).join(" | "));
  rule("evidence (nothing fetched and no record)", fixture(), { ...OFF, evidence: null }, "evidence");
  rule("evidence (the text changed after the record)", fixture({ text: FIX_TEXT.replace("small museum", "little museum") }), { ...OFF, evidence: REC }, "evidence");
  rule("evidence (another revision)", fixture({ article: { title: "FIXTURE", revision: "2" } }), { ...OFF, evidence: REC }, "evidence");
  rule("evidence (a record unlike the pages)", fixture(), { ...FIX_CTX, evidence: { ...REC, source: "0".repeat(64) } }, "evidence");
  rule("article (by the record: 8 words shared)", fixture(), { ...OFF, evidence: { ...REC, shared8: 1 } }, "article");
  rule("numbers (by the record: a number with no quote)", fixture(), { ...OFF, evidence: { ...REC, numbers: REC.numbers.slice(1) } }, "numbers");
  rule("numbers (by the record: a quote without the number)", fixture(), { ...OFF, evidence: { ...REC, numbers: REC.numbers.map((x, i) => (i ? x : { ...x, quote: "the lamp was lit" })) } }, "numbers");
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
    const rec = readEvidence(b);
    chk(!!rec && rec.batch === b && Object.keys(rec.facts || {}).join(" ") === facts.map((f) => f.id).join(" "), `${b}: its record holds every fact, in order`, evidenceFile(b));
    let fetched = 0;
    for (const f of facts) {
      const ctx = { article: read(cacheFile(b, f.id, "article")), source: read(cacheFile(b, f.id, "source")), evidence: (rec && rec.facts && rec.facts[f.id]) || null, others: others(f) };
      if (ctx.article != null && ctx.source != null) fetched++;
      const w = faults(f, ctx);
      if (w.length) bad.push(`${f.id} (${w.join(" ")})`);
    }
    chk(bad.length === 0, `${b}: every fact keeps every rule`, some(bad));
    if (fetched === facts.length) console.log(`  (${b}: checked against the fetched pages, and the record matches them)`);
    else console.log(`  (${b}: ${facts.length - fetched} of ${facts.length} facts checked against the committed record alone, since their pages are not fetched here; the comparison with the pages was skipped. To make it too: node scripts/import-long-facts.mjs --fetch)`);
    const so = signOff(b);
    console.log(`  ${so.ok ? "(signed off " + so.day + ")" : "(not built: " + so.why + ")"}`);
  }
}

console.log("\n## C. The built files");
{
  const built = signedBatches();
  const want = buildFiles(built);
  const total = Object.values(want).reduce((n, o) => n + Object.keys(o.facts).length, 0);
  const have = fs.existsSync(OUT) ? fs.readdirSync(OUT) : [];
  const wrong = [];
  for (const [topic, o] of Object.entries(want)) {
    const file = path.join(OUT, `${topic}.json`);
    if ((fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null) !== JSON.stringify(o) + "\n") wrong.push(topic);
  }
  chk(wrong.length === 0 && have.every((f) => f.endsWith(".json") && want[f.slice(0, -5)]), "src/data/long-facts/ is exactly what the import script gives", some(wrong));
  chk(total === 0 ? !fs.existsSync(OUT) || have.length === 0 : true, total === 0 ? "with no signed batch, nothing is built" : `${total} long facts built from ${built.length} signed batches`);
  const unsigned = names.filter((b) => !built.includes(b));
  const leaked = unsigned.flatMap((b) => readBatch(b).map((f) => f.id)).filter((id) => have.some((f) => fs.readFileSync(path.join(OUT, f), "utf8").includes(`"${id}"`)));
  chk(leaked.length === 0, "no fact of an unsigned batch is built", some(leaked));
  chk(fs.existsSync(NOTES_DIR) || !names.length, "the notes folder exists when a batch does");
}

console.log("\n## D. The topics");
{
  /* A long fact may bring a topic no short fact has, and five files name
     the topics. One left out shows a bare "Fact", or drops the fact from
     the page's list. */
  const topics = [...new Set(signedBatches().flatMap((b) => readBatch(b).map((f) => f.topic)))];
  const named = {
    "src/_data/facts.js": (t) => `"${t}"`, "src/facts.njk": (t) => `["${t}", "`, "src/assets/js/shorts/data.js": (t) => `["${t}", "`,
    "src/assets/js/search-core.js": (t) => `${t}: "`, "src/_includes/partials/guide/facts.md": (t) => `"${t}": "`,
  };
  const left = Object.entries(named).flatMap(([file, form]) => { const s = fs.readFileSync(file, "utf8"); return topics.filter((t) => !s.includes(form(t))).map((t) => `${t} in ${file}`); });
  chk(left.length === 0, "every topic of a long fact is named in each file that names topics", some(left));
  const page = "_site/facts/index.html";
  if (!fs.existsSync(page)) console.log("  (skipped: no _site/facts/; run npm run build first)");
  else {
    /* The build drops quotes and moves attributes about, so each is read on its own. */
    const html = fs.readFileSync(page, "utf8"), all = signedBatches().flatMap(readBatch);
    const folds = [...html.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)]
      .map((m) => ({ topic: (/data-long-topic="?([a-z-]+)/.exec(m[1]) || [])[1], open: /\sopen(?=[\s=]|$)/.test(m[1]), body: m[2] })).filter((d) => d.topic);
    const shelves = FACTS_DATA.longTopics.map((x) => x.id), PAGES = FACTS_DATA.longPages;
    chk(folds.length === shelves.length && folds.every((d, i) => d.open === (i === 0)), "each shelf is a fold, and only the first is open", `${folds.length} folds`);
    chk(folds.every((d) => new RegExp(`href="?/facts/${d.topic}/`).test(d.body)) && /<noscript><style>#facts-long\[hidden\]/.test(html), "without scripts the folds show, each with the way to its topic's page");
    chk(!/fact=lf-/.test(html), "/facts/ holds no long fact itself");
    /* The most the page may be, compressed (plans/facts.md): 60 KB. */
    const kb = gzipSync(html, { level: 6 }).length / 1000;
    chk(kb < 60, "/facts/ is under 60 KB compressed", `${kb.toFixed(1)} KB`);
    const bad = [], fat = [];
    for (const t of shelves) {
      /* A long shelf runs over several pages, each with the way to the rest. */
      const own = PAGES.filter((x) => x.id === t), parts = own.map((x) => { const p = `_site${x.url}index.html`; return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; });
      const h = parts.join("\n");
      if (own.length > 1 && !parts.every((x) => own.every((o) => x.includes(o.url)))) bad.push(`${t}: a page without the way to the others`);
      const ids = [...h.matchAll(/\/read\/\?fact=(lf-[a-z]+-\d+)/g)].map((m) => m[1]).sort().join();
      if (ids !== all.filter((f) => shelfOf(f) === t).map((f) => f.id).sort().join()) bad.push(t);
      parts.forEach((x, i) => { const n = gzipSync(x, { level: 6 }).length / 1000; if (n >= 60) fat.push(`${own[i].url} ${n.toFixed(1)} KB`); });
    }
    chk(bad.length === 0, "each shelf's pages list every long fact of it once", some(bad));
    chk(fat.length === 0, "each of these pages is under 60 KB compressed", some(fat));
    const map = fs.readFileSync("_site/sitemap.xml", "utf8");
    chk(PAGES.every((x) => map.includes(x.url)), "the site map for search engines names every one of these pages", `${PAGES.length}`);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
