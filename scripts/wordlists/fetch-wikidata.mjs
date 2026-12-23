#!/usr/bin/env node
/* Fetch the Wikidata snapshots the themed word lists are built from
   (plans/word-lists.md, section 7, "The pipeline").

   For each theme in themes.mjs: one query for the items (their sitelinks,
   and a fixed order, symbol or taxon name where the theme asks), then
   their labels in each language of themes.mjs (LANGS; the first eleven
   snapshots hold every language of src/_data/languages.js),
   a few hundred items a request. The answer is written, sorted and with
   nothing of the moment in it but the date, to
   scripts/wordlists/snapshots/<slug>.json, with the queries that made it
   and a SHA-256 of its items. The lists are built from these files, never
   from the live service (build-themes.mjs), so a rebuild gives the same
   bytes until someone means to refresh a snapshot.

   Wikidata's data is CC0 1.0. Requests go one at a time, a few seconds
   apart, with a User-Agent that names the site and its contact page.

   Wikidata now keeps a name written the same in many languages under
   "mul", and takes the English label away: Bali, Malta, punk rock. A theme
   that asks for an English label asks for either (asked). The snapshots
   made before December 23, 2026 asked for the English one alone; --missed
   asks only for what they passed over, and adds it, touching nothing that
   is there. The snapshot then says when and with what query (`missed`),
   and marks each item `late`, so that the build never lets one take the
   place of an entry that was there, or push one past a list's end.

   Usage: node scripts/wordlists/fetch-wikidata.mjs [--missed] [slug ...]   (network) */
import { writeFileSync, mkdirSync, rmSync, existsSync, readFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES, LANGS } from "./themes.mjs";
import { ALSO } from "./also.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ENDPOINT = "https://query.wikidata.org/sparql";
const UA = "GuerillaTypeWordLists/1.0 (https://guerillatype.com/contact/)";
const PREFIX = "PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>";
/* "mul" is Wikidata's label for a name written the same in every
   language ("Python", "C++"); an item that has one often has no label of
   its own in each language, so the build falls back to it. */
const CODES = ["mul", ...LANGS];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sparql(query) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "User-Agent": UA, Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" },
      body: "query=" + encodeURIComponent(query),
    });
    if (r.ok) {
      /* A slow answer can be cut off half way; it is asked again. */
      try { return JSON.parse(await r.text()).results.bindings; } catch { if (attempt === 6) throw new Error("Wikidata's answer was cut off"); }
    } else if (attempt === 6 || r.status === 400) throw new Error(`Wikidata answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const wait = Number(r.headers.get("retry-after")) || 0;
    await sleep(Math.max(wait * 1000, 10000 * attempt));
  }
}
const qid = (v) => v.replace("http://www.wikidata.org/entity/", "");

const ENGLISH = 'FILTER(LANG(?en) = "en")';
const asked = (body) => body.replaceAll(ENGLISH, 'FILTER(LANG(?en) IN ("en", "mul"))');
/* The same, for the names that have no English label and one under "mul". */
const named = (t) => (ALSO[t.slug] ? [`${PREFIX} SELECT DISTINCT ?i ?s ?taxon WHERE { VALUES ?i { ${ALSO[t.slug].split(" ").map((q) => "wd:" + q).join(" ")} } ?i wikibase:sitelinks ?s . OPTIONAL { ?i wdt:P225 ?taxon } }`] : []);
export const missedQuery = (t) => [...named(t), ...[t.select || []].flat().filter((b) => b.includes(ENGLISH)).map((b) => `${PREFIX} SELECT DISTINCT ?i ?s ?n ?sym ?taxon WHERE { ${b.replaceAll(ENGLISH, 'FILTER(LANG(?en) = "mul") FILTER NOT EXISTS { ?i rdfs:label ?eng . FILTER(LANG(?eng) = "en") }')} }`)];
/* One query, or one for each part of a theme too large for one. */
export function itemsQuery(t) {
  if (t.clade) return [...cladeQueries(t.clade), ...(t.without ? cladeQueries(t.without) : []), generaQuery(["<each genus>"]).replace("wd:<each genus>", "<each genus, 200 at a time>")];
  const one = (body) => `${PREFIX} SELECT DISTINCT ?i ?s ?n ?sym ?taxon WHERE { ${asked(body)} }`;
  const own = [t.select].flat().map(one);
  return ALSO[t.slug] || Array.isArray(t.select) ? [...own, ...named(t)] : own[0];
}
export function labelsQuery(ids) {
  return `${PREFIX} SELECT ?i ?l WHERE { VALUES ?i { ${ids.map((id) => "wd:" + id).join(" ")} } ?i rdfs:label ?l . FILTER(LANG(?l) IN (${CODES.map((c) => `"${c}"`).join(", ")})) }`;
}
/* Which of the lists' languages have a Wikipedia article on the item, for a
   theme that keeps a name only where its language has one (`paged`). */
export function pagesQuery(ids) {
  return `${PREFIX} PREFIX schema: <http://schema.org/> SELECT ?i ?w WHERE { VALUES ?i { ${ids.map((id) => "wd:" + id).join(" ")} } VALUES ?w { ${LANGS.map((c) => `<https://${c}.wikipedia.org/>`).join(" ")} } ?a schema:about ?i ; schema:isPartOf ?w . }`;
}
export const itemsHash = (items) => createHash("sha256").update(JSON.stringify(items)).digest("hex");

/* A clade too large to be walked in one query (the beetles, the mollusks) is
   walked in steps (`clade`): its genera, the species whose common name
   Wikidata records, and then, some genera at a time, the species with a label
   in one of the lists' languages that is not their Latin name. A step that
   runs out of time is asked again of its parts. */
const LABELS = `?i rdfs:label ?l . FILTER(LANG(?l) IN (${LANGS.map((c) => `"${c}"`).join(", ")})) FILTER(LCASE(STR(?l)) != LCASE(STR(?taxon)))`;
const SPECIES = "?i wdt:P105 wd:Q7432 . ?i wdt:P225 ?taxon . ?i wikibase:sitelinks ?s . FILTER(?s >= 1)";
export const cladeQueries = (c) => [
  `${PREFIX} SELECT DISTINCT ?i WHERE { hint:Query hint:optimizer "None". wd:${c} ^wdt:P171+ ?i . ?i wdt:P105 wd:Q34740 }`,
  `${PREFIX} SELECT DISTINCT ?i ?s ?taxon WHERE { hint:Query hint:optimizer "None". wd:${c} ^wdt:P171+ ?i . ?i wdt:P1843 ?name . ${SPECIES} }`,
];
export const generaQuery = (ids) => `${PREFIX} SELECT DISTINCT ?i ?s ?taxon WHERE { VALUES ?g { ${ids.map((id) => "wd:" + id).join(" ")} } ?i wdt:P171 ?g . ${SPECIES} ${LABELS} }`;
const childrenQuery = (c) => `${PREFIX} SELECT DISTINCT ?i ?r WHERE { ?i wdt:P171 wd:${c} . OPTIONAL { ?i wdt:P105 ?r } }`;
async function once(query) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    let text = "", r;
    try {
      r = await fetch(ENDPOINT, { method: "POST", signal: AbortSignal.timeout(80000), headers: { "User-Agent": UA, Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" }, body: "query=" + encodeURIComponent(query) });
      text = await r.text();
    } catch { if (attempt > 1) return null; await sleep(5000); continue; }
    /* Cut off half way, or out of time: the caller asks for less. */
    if (r.ok) { try { const out = JSON.parse(text).results.bindings; await sleep(1500); return out; } catch { return null; } }
    if (/Timeout/.test(text)) return null;
    await sleep(Math.max(1000 * (Number(r.headers.get("retry-after")) || 0), 5000 * attempt));
  }
  return null;
}
async function walkClade(clade, without) {
  const genera = new Set(), rows = [], lost = [];
  const down = async (c, k, found, depth = 0) => {
    const out = await once(cladeQueries(c)[k]);
    if (out) { found(out); return; }
    const children = depth < 9 ? await once(childrenQuery(c)) : null;
    if (!children) { lost.push(c); return; }
    for (const b of children) {
      const rank = b.r ? qid(b.r.value) : "", id = qid(b.i.value);
      if (rank === "Q34740") genera.add(id);
      else if (rank !== "Q7432") await down(id, k, found, depth + 1);
    }
  };
  await down(clade, 0, (out) => out.forEach((b) => genera.add(qid(b.i.value))));
  await down(clade, 1, (out) => rows.push(...out));
  /* A branch with a theme of its own: the butterflies among the moths. */
  const aside = new Set();
  if (without) for (const k of [0, 1]) await down(without, k, (out) => out.forEach((b) => aside.add(qid(b.i.value))));
  for (const id of aside) genera.delete(id);
  console.log(`  ${clade}: ${genera.size} genera, ${rows.length} species with a recorded common name`);
  const some = async (ids) => {
    const out = await once(generaQuery(ids));
    if (out) rows.push(...out);
    else if (ids.length > 1) { const half = ids.length >> 1; await some(ids.slice(0, half)); await some(ids.slice(half)); }
    else lost.push(ids[0]);
  };
  const all = [...genera];
  for (let k = 0; k < all.length; k += 200) { await some(all.slice(k, k + 200)); if (k % 4000 === 0) console.log(`  ${k} of ${all.length}, ${rows.length} rows`); }
  if (lost.length) console.log(`  not answered: ${lost.join(" ")}`);
  return rows.filter((b) => !aside.has(qid(b.i.value)));
}

const readSnapshot = (slug) => { const p = join(HERE, "snapshots", `${slug}.json`); return existsSync(p) ? readFileSync(p, "utf8") : gunzipSync(readFileSync(p + ".gz")).toString("utf8"); };
const missed = process.argv.includes("--missed"), wanted = process.argv.slice(2).filter((a) => a !== "--missed");
const today = new Date().toISOString().slice(0, 10);
mkdirSync(join(HERE, "snapshots"), { recursive: true });
for (const t of THEMES.filter((x) => (!wanted.length || wanted.includes(x.slug)) && (!missed || missedQuery(x).length))) {
  const rows = [];
  const before = missed ? JSON.parse(readSnapshot(t.slug)) : null, had = new Set(before ? before.items.map((i) => i.id) : []);
  if (missed) for (const q of missedQuery(t)) { for (const b of await sparql(q)) if (!had.has(qid(b.i.value))) rows.push(b); await sleep(2000); }
  else if (t.clade) rows.push(...await walkClade(t.clade, t.without));
  else for (const q of [itemsQuery(t)].flat()) { for (const b of await sparql(q)) rows.push(b); await sleep(2000); }
  const byId = new Map();
  for (const b of rows) {
    const id = qid(b.i.value);
    const it = byId.get(id) || { id, sitelinks: 0, ...(missed ? { late: true } : {}) };
    it.sitelinks = Math.max(it.sitelinks, Number(b.s ? b.s.value : 0));
    if (b.n) it.n = Number(b.n.value);
    if (b.sym) it.symbol = b.sym.value;
    if (b.taxon) it.taxon = b.taxon.value;
    byId.set(id, it);
  }
  const ids = [...byId.keys()];
  for (let k = 0; k < ids.length; k += 300) {
    await sleep(2000);
    for (const b of await sparql(labelsQuery(ids.slice(k, k + 300)))) {
      const it = byId.get(qid(b.i.value));
      (it.labels ||= {})[b.l["xml:lang"]] = b.l.value;
    }
  }
  if (t.paged) for (let k = 0; k < ids.length; k += 300) {
    await sleep(1500);
    for (const b of await sparql(pagesQuery(ids.slice(k, k + 300)))) (byId.get(qid(b.i.value)).pages ||= []).push(b.w.value.slice(8).split(".")[0]);
  }
  for (const it of byId.values()) if (it.pages) it.pages = [...new Set(it.pages)].sort();
  const items = [...(before ? before.items : []), ...[...byId.values()].map((it) => ({ ...it, labels: Object.fromEntries(Object.entries(it.labels || {}).sort(([a], [b]) => a.localeCompare(b))) }))]
    .sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  if (before && !byId.size) { console.log(`${t.slug}: nothing missed`); await sleep(1000); continue; }
  const { items: _, sha256: __, ...kept } = before || {};
  const snap = before ? { ...kept, missed: { retrieved: today, itemsQuery: missedQuery(t), added: byId.size + ((before.missed || {}).added || 0) }, sha256: itemsHash(items) } : {
    theme: t.slug,
    source: "Wikidata (https://www.wikidata.org), CC0 1.0",
    endpoint: ENDPOINT,
    retrieved: today,
    itemsQuery: itemsQuery(t),
    labelsQuery: labelsQuery(["<each item>"]).replace("wd:<each item>", "<each item, 300 at a time>"),
    ...(t.paged ? { pagesQuery: pagesQuery(["<each item>"]).replace("wd:<each item>", "<each item, 300 at a time>") } : {}),
    langs: LANGS,
    sha256: itemsHash(items),
  };
  /* The items one to a line, so a refreshed snapshot shows what changed. */
  const text = JSON.stringify(snap, null, 1).replace(/\n\}$/, `,\n "items": [\n${items.map((i) => JSON.stringify(i)).join(",\n")}\n ]\n}\n`);
  /* Compressed, since a deep theme holds thousands of items in a dozen
     languages. The SHA-256 is of the items, not of the file. */
  writeFileSync(join(HERE, "snapshots", `${t.slug}.json.gz`), gzipSync(text, { level: 9 }));
  rmSync(join(HERE, "snapshots", `${t.slug}.json`), { force: true });
  console.log(`${missed ? `added ${byId.size}, ` : ""}${t.slug}: ${items.length} items, ${items.filter((i) => i.labels.en).length} with an English label`);
  await sleep(3000);
}
