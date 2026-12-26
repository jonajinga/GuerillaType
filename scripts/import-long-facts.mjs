#!/usr/bin/env node
/* Long facts (plans/rating-and-competition.md, "Long facts" and P8): two
   to four plain sentences each, in the site's own words, every one
   checked against the source the Wikipedia article cites for it.

   A batch is scripts/lib/long-facts/<batch>.json (see its README). This
   builds src/data/long-facts/<topic>.json from every batch that has the
   sign-off, notes/long-facts/<batch>.md, and from no other. With
   no signed batch it builds nothing, and the site says nothing of long
   facts.

     node scripts/import-long-facts.mjs                  build
     node scripts/import-long-facts.mjs --fetch          first fetch each fact's article (at its
                                                         revision) and its source page into
                                                         .cache/long-facts/, once; needs a network;
                                                         then writes each batch's record
     node scripts/import-long-facts.mjs --evidence       write each batch's record from pages
                                                         already fetched
     npm run long-facts -- --compare=<batch>             for each fact, the numbers its article does
                                                         not have, and what the article says
                                                         nearest to it (needs the fetched pages)
     npm run long-facts -- --sample=<batch>              print 20 facts for the read, or --count=10

   The fetched pages are the gate's evidence (scripts/check-long-facts.mjs
   reads them offline). They are never written into the repository; a
   small record made from them is, scripts/lib/long-facts/evidence/
   <batch>.json, so the gate can check a batch on a machine that has not
   fetched its pages (scripts/lib/long-facts-rules.mjs). */

import fs from "node:fs";
import path from "node:path";
import { EVIDENCE_DIR, evidenceFile, batchEvidence, numbers, numberSpans, numberFound, words } from "./lib/long-facts-rules.mjs";
import { typesetProse } from "./lib/typeset.mjs";
import { longTopic, longPart, longFile, SHELVES, TOPICS } from "../src/assets/js/shorts/data.js";

export const BATCH_DIR = "scripts/lib/long-facts";
export const NOTES_DIR = "notes/long-facts";
export const OUT = "src/data/long-facts";
export const CACHE = ".cache/long-facts";

export const wordCount = (s) => (String(s).match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || []).length;

/* The bands, in characters (the plan's "Long facts"). */
export const BANDS = { short: [200, 299], medium: [300, 424], long: [425, 550] };

export const batchNames = () => (fs.existsSync(BATCH_DIR) ? fs.readdirSync(BATCH_DIR) : []).filter((f) => /^[a-z0-9]+(-[a-z0-9]+)*\.json$/.test(f)).map((f) => f.slice(0, -5)).sort();
export const readBatch = (name) => JSON.parse(fs.readFileSync(path.join(BATCH_DIR, `${name}.json`), "utf8"));

/* A batch's sign-off, read from notes/long-facts/<batch>.md: a line
   "Signed off: 2027-01-05" and a line "Faults in the sample of 20: 0".
   A batch with more than one fault in its 20 is read again in full, so
   it is held back until the note says so by a new date and fewer faults. */
export function signOff(name, dir = NOTES_DIR) {
  const p = path.join(dir, `${name}.md`);
  if (!fs.existsSync(p)) return { ok: false, why: "no note" };
  const t = fs.readFileSync(p, "utf8");
  const day = /^Signed off: (20\d\d-\d\d-\d\d)\s*$/m.exec(t);
  const faults = /^Faults in the sample of (?:10|20): (\d+)\s*$/m.exec(t);
  if (!day) return { ok: false, why: "no \"Signed off: <date>\" line" };
  if (!faults) return { ok: false, why: "no \"Faults in the sample of 20: <n>\" line" };
  if (Number(faults[1]) > 1) return { ok: false, why: `${faults[1]} faults in the sample of 20, so the batch is read again in full` };
  return { ok: true, day: day[1], faults: Number(faults[1]) };
}

export const signedBatches = () => batchNames().filter((n) => signOff(n).ok);

/* Every signed fact, a file to a topic: { space: { <id>: record } }, each in
   the order of its ids. An id names its topic, and the pages find a fact's
   file by it, so one that names another stops the build. */
export function buildTopics(names = signedBatches()) {
  const out = {};
  const all = names.flatMap(readBatch).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const [topic] of TOPICS) {
    for (const f of all.filter((x) => x.topic === topic)) {
      if (f.shelf && !SHELVES.some(([id, , of]) => id === f.shelf && of === topic)) throw new Error(`${f.id} names a shelf ${topic} has not: ${f.shelf}`);
      if (longTopic(f.id) !== topic) throw new Error(`${f.id} is about ${topic}, and its id names another topic`);
      (out[topic] ||= {})[f.id] = {
        id: f.id, text: typesetProse(f.text), words: wordCount(f.text), topic: f.topic, ...(f.shelf ? { shelf: f.shelf } : {}), band: f.band, long: true,
        source: { title: f.source.title, publisher: f.source.publisher, url: f.source.url, checked: f.checked },
      };
    }
  }
  return out;
}

/* The files the pages read, by name: { "animals": { parts, facts } }
   (src/assets/js/shorts/data.js says how they are cut). */
export function buildFiles(names = signedBatches()) {
  const out = {};
  for (const [topic, all] of Object.entries(buildTopics(names))) {
    const parts = longPart(Object.keys(all).at(-1));
    for (let k = 1; k <= parts; k++) out[longFile(topic, k)] = { parts, facts: Object.fromEntries(Object.entries(all).filter(([id]) => longPart(id) === k)) };
  }
  return out;
}

/* Where a fact's two pages are kept. */
export const cacheFile = (batch, id, kind) => path.join(CACHE, batch, `${id}.${kind}.txt`);

/* A page as plain text: tags, scripts and styles out, entities decoded,
   white space folded. Enough to find words and numbers in; the gate
   never shows it to anyone. */
export function plainText(html) {
  return String(html)
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<sup\b[^>]*class="[^"]*reference[^"]*"[\s\S]*?<\/sup>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"").replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ").trim();
}

const UA = "GuerillaTypeFactCheck/1.0 (reads one page once for a checked fact)";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
/* A busy shared address answers HTTP 429 and says how long to wait; the
   wait is kept, a few times. Any other refusal is final. */
async function get(url, tries = 4) {
  const r = await fetch(url, { headers: { "user-agent": UA } });
  if (r.status === 429 && tries > 1) {
    await sleep(1000 * Math.min(120, Number(r.headers.get("retry-after")) || 20));
    return get(url, tries - 1);
  }
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

/* A paper is cited by the page a person opens, at PubMed or PubMed
   Central, and those pages turn programs away. The same library serves
   the abstract, or the free paper, to programs at an address of its own,
   and that is the one read here. */
export function programAddress(url) {
  const a = /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/$/.exec(url), p = /^https:\/\/www\.ncbi\.nlm\.nih\.gov\/pmc\/articles\/PMC(\d+)\/$/.exec(url);
  const at = "https://www.ncbi.nlm.nih.gov/research/bionlp/RESTful";
  return a ? `${at}/pubmed.cgi/BioC_json/${a[1]}/unicode` : p ? `${at}/pmcoa.cgi/BioC_json/PMC${p[1]}/unicode` : null;
}
/* The words of a paper in that service's form: its passages in order. */
export function paperText(json) {
  const out = [];
  (function walk(x) {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") { if (Array.isArray(x.passages)) for (const q of x.passages) if (q.text) out.push(q.text); if (x.documents) walk(x.documents); }
  })(JSON.parse(json));
  if (!out.length) throw new Error("no words in the paper's record");
  return out.join(" ").replace(/\s+/g, " ").trim();
}
async function sourceText(url) {
  const at = programAddress(url);
  return at ? paperText(await get(at)) : plainText(await get(url));
}

/* The article's body at its revision: the API's parse of that revision id,
   so a later edit cannot move the evidence. The API answers a busy shared
   address with HTTP 429, so when it refuses, the same revision is read
   from the ordinary page view (index.php?oldid=), which is served from the
   cache and names its page and revision. Either way the revision must
   belong to the article the fact names, or nothing is kept. */
async function articleAt(f) {
  const rev = String(f.article.revision), want = String(f.article.title);
  const same = (t) => String(t).replace(/_/g, " ") === want;
  try {
    const j = JSON.parse(await get(`https://en.wikipedia.org/w/api.php?action=parse&oldid=${encodeURIComponent(rev)}&prop=text&format=json&formatversion=2`));
    if (j.parse && typeof j.parse.text === "string") {
      if (!same(j.parse.title)) throw new Error(`revision ${rev} is of "${j.parse.title}", not "${want}"`);
      return j.parse.text;
    }
  } catch (e) { if (/ is of "/.test(e.message)) throw e; }
  const page = await get(`https://en.wikipedia.org/w/index.php?oldid=${encodeURIComponent(rev)}`);
  const name = /"wgPageName":"((?:[^"\\]|\\.)*)"/.exec(page), id = /"wgRevisionId":(\d+)/.exec(page);
  if (!name || !id || id[1] !== rev) throw new Error(`no text at revision ${rev}`);
  const title = JSON.parse(`"${name[1]}"`);
  if (!same(title)) throw new Error(`revision ${rev} is of "${title.replace(/_/g, " ")}", not "${want}"`);
  const start = page.lastIndexOf("<", page.indexOf('id="mw-content-text"')), end = page.lastIndexOf("<", page.indexOf('id="catlinks"'));
  return page.slice(Math.max(start, 0), end > start ? end : undefined);
}

/* The article's text at its revision and the source's page. */
export async function fetchFact(batch, f) {
  fs.mkdirSync(path.join(CACHE, batch), { recursive: true });
  const art = cacheFile(batch, f.id, "article"), src = cacheFile(batch, f.id, "source");
  const done = [];
  if (!fs.existsSync(art)) {
    fs.writeFileSync(art, plainText(await articleAt(f)) + "\n");
    done.push("article");
  }
  if (!fs.existsSync(src)) {
    fs.writeFileSync(src, (await sourceText(f.source.url)) + "\n");
    done.push("source");
  }
  return done;
}

/* Twenty facts for the read, drawn by a seed taken from the batch
   id, so the same twenty come up every time. */
export function sample(name, n = 20) {
  const all = readBatch(name);
  let h = 2166136261;
  for (const c of name) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pool = all.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}

/* What the article says of a fact, for the reading that comes before a
   sample is drawn (the plan, "The comparison"): the fact's numbers the article
   does not have, and the four sentences of the article that share most
   with it, a word counting for more the rarer it is there. A number the
   article lacks may be right; one it gives differently is a dispute. It
   judges nothing: a person reads the two side by side. */
export function compareWithArticle(f, article) {
  const have = numbers(article, { keepOne: true });
  const missing = numberSpans(f.text).filter((n) => !numberFound(n, have)).map((n) => n.text);
  const mine = new Set(words(f.text).filter((w) => w.length > 3));
  const said = article.split(/(?<=[.!?])\s+(?=[A-Z])/).filter((s) => s.length > 40 && s.length < 700 && !/"wt"|\{\{/.test(s))
    .map((s) => ({ s, shared: [...new Set(words(s))].filter((w) => mine.has(w)) }));
  const seen = {};
  for (const x of said) for (const w of x.shared) seen[w] = (seen[w] || 0) + 1;
  const score = (x) => x.shared.reduce((n, w) => n + 1 / Math.sqrt(seen[w]), 0) * (/\d/.test(x.s) ? 1.3 : 1);
  return { missing, near: said.sort((a, b) => score(b) - score(a)).slice(0, 4).map((x) => x.s.replace(/\s+/g, " ").slice(0, 330)) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").slice(k.length + 3);
  const want = arg("sample");
  if (want) {
    if (!batchNames().includes(want)) { console.error(`no batch "${want}" in ${BATCH_DIR}/`); process.exit(1); }
    sample(want, Number(arg("count")) || 20).forEach((f, i) => {
      console.log(`${i + 1}. [${f.id}] ${f.topic}, ${f.band}, ${f.text.length} characters, ${wordCount(f.text)} words`);
      console.log(`   ${f.text}`);
      console.log(`   Source: ${f.source.title}, ${f.source.publisher}, ${f.source.url} (article "${f.article.title}", revision ${f.article.revision}; checked ${f.checked})\n`);
    });
    console.log(`Write the verdict on each in ${NOTES_DIR}/${want}.md, then "Signed off: <date>" and "Faults in the sample of 20: <n>".`);
    process.exit(0);
  }
  const against = arg("compare");
  if (against) {
    if (!batchNames().includes(against)) { console.error(`no batch "${against}" in ${BATCH_DIR}/`); process.exit(1); }
    for (const f of readBatch(against)) {
      const p = cacheFile(against, f.id, "article");
      if (!fs.existsSync(p)) { console.error(`${f.id}: its article is not fetched (--fetch)`); process.exitCode = 1; continue; }
      const c = compareWithArticle(f, fs.readFileSync(p, "utf8"));
      console.log(`${f.id}, against "${f.article.title}"\n  ${f.text}\n  Not in the article: ${c.missing.join("; ") || "nothing"}\n${c.near.map((s) => `    ${s}`).join("\n")}\n`);
    }
    process.exit(process.exitCode || 0);
  }
  if (process.argv.includes("--fetch")) {
    for (const name of batchNames()) {
      for (const f of readBatch(name)) {
        try { const d = await fetchFact(name, f); if (d.length) console.log(`${name}/${f.id}: fetched ${d.join(" and ")}`); }
        catch (e) { console.error(`${name}/${f.id}: ${e.message}`); process.exitCode = 1; }
      }
    }
  }
  if (process.argv.includes("--fetch") || process.argv.includes("--evidence")) {
    fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
    for (const name of batchNames()) {
      const rec = batchEvidence(name, readBatch(name), cacheFile);
      if (!rec) { console.error(`${name}: a page is not fetched, so its record is left as it was`); process.exitCode = 1; continue; }
      fs.writeFileSync(evidenceFile(name), JSON.stringify(rec, null, 1) + "\n");
      console.log(`${name}: record written to ${evidenceFile(name)}`);
    }
  }
  const names = signedBatches();
  for (const n of batchNames()) if (!names.includes(n)) console.log(`not built: ${n} (${signOff(n).why})`);
  const files = buildFiles(names);
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  let total = 0;
  for (const [name, o] of Object.entries(files)) { total += Object.keys(o.facts).length; fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(o) + "\n"); }
  if (!total) fs.rmSync(OUT, { recursive: true, force: true });
  console.log(`${total} long facts from ${names.length} signed batches. Now run scripts/import-facts.mjs, which lists their sources.`);
}
