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

   Usage: node scripts/wordlists/fetch-wikidata.mjs [slug ...]   (network) */
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES, LANGS } from "./themes.mjs";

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

/* One query, or one for each part of a theme too large for one. */
export function itemsQuery(t) {
  const one = (body) => `${PREFIX} SELECT DISTINCT ?i ?s ?n ?sym ?taxon WHERE { ${body} }`;
  return Array.isArray(t.select) ? t.select.map(one) : one(t.select);
}
export function labelsQuery(ids) {
  return `${PREFIX} SELECT ?i ?l WHERE { VALUES ?i { ${ids.map((id) => "wd:" + id).join(" ")} } ?i rdfs:label ?l . FILTER(LANG(?l) IN (${CODES.map((c) => `"${c}"`).join(", ")})) }`;
}
export const itemsHash = (items) => createHash("sha256").update(JSON.stringify(items)).digest("hex");

const wanted = process.argv.slice(2);
const today = new Date().toISOString().slice(0, 10);
mkdirSync(join(HERE, "snapshots"), { recursive: true });
for (const t of THEMES.filter((x) => !wanted.length || wanted.includes(x.slug))) {
  const rows = [];
  for (const q of [itemsQuery(t)].flat()) { for (const b of await sparql(q)) rows.push(b); await sleep(2000); }
  const byId = new Map();
  for (const b of rows) {
    const id = qid(b.i.value);
    const it = byId.get(id) || { id, sitelinks: 0 };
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
  const items = [...byId.values()].map((it) => ({ ...it, labels: Object.fromEntries(Object.entries(it.labels || {}).sort(([a], [b]) => a.localeCompare(b))) }))
    .sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  const snap = {
    theme: t.slug,
    source: "Wikidata (https://www.wikidata.org), CC0 1.0",
    endpoint: ENDPOINT,
    retrieved: today,
    itemsQuery: itemsQuery(t),
    labelsQuery: labelsQuery(["<each item>"]).replace("wd:<each item>", "<each item, 300 at a time>"),
    langs: LANGS,
    sha256: itemsHash(items),
  };
  /* The items one to a line, so a refreshed snapshot shows what changed. */
  const text = JSON.stringify(snap, null, 1).replace(/\n\}$/, `,\n "items": [\n${items.map((i) => JSON.stringify(i)).join(",\n")}\n ]\n}\n`);
  /* Compressed, since a deep theme holds thousands of items in a dozen
     languages. The SHA-256 is of the items, not of the file. */
  writeFileSync(join(HERE, "snapshots", `${t.slug}.json.gz`), gzipSync(text, { level: 9 }));
  rmSync(join(HERE, "snapshots", `${t.slug}.json`), { force: true });
  console.log(`${t.slug}: ${items.length} items, ${items.filter((i) => i.labels.en).length} with an English label`);
  await sleep(3000);
}
