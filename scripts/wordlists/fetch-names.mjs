#!/usr/bin/env node
/* Fetch the proper names the animal lists keep their capitals by
   (plans/word-lists.md, section 7). Wikidata's demonyms (property P1549)
   and the English labels of countries, first-level units, islands,
   mountains, waters, deserts and large cities are asked for, then cut down
   to the words, and the names of several words, that the animal snapshots
   actually hold. That small set is written to
   snapshots/proper-names.json, which is all the builder reads
   (living-case.mjs). Run it again after a snapshot of animals is renewed.

   Wikidata's data is CC0 1.0. Requests go one at a time, apart, with a
   User-Agent that names the site and its contact page.

   Usage: node scripts/wordlists/fetch-names.mjs   (network) */
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadSnapshot } from "./build-themes.mjs";
import { THEMES } from "./themes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ENDPOINT = "https://query.wikidata.org/sparql";
const UA = "GuerillaTypeWordLists/1.0 (https://guerillatype.com/contact/)";
const PREFIX = "PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>";
const EN = 'FILTER(LANG(?l) = "en")';
const places = (cls, sitelinks) => cls.split(" ").map((c) => `${PREFIX} SELECT DISTINCT ?l WHERE { ?x wdt:P31 wd:${c}; wikibase:sitelinks ?s . FILTER(?s >= ${sitelinks}) ?x rdfs:label ?l . ${EN} }`);
const QUERIES = [
  `${PREFIX} SELECT DISTINCT ?l WHERE { ?x wdt:P1549 ?l . ${EN} }`,
  ...places("Q6256 Q3624078 Q3024240 Q5107 Q82794 Q1620908", 5),
  ...places("Q10864048 Q35657", 3),
  `${PREFIX} SELECT DISTINCT ?l WHERE { hint:Query hint:optimizer "None". ?c wdt:P279* wd:Q10864048 . ?x wdt:P31 ?c . ?x wikibase:sitelinks ?s . FILTER(?s >= 10) ?x rdfs:label ?l . ${EN} }`,
  ...places("Q23442 Q33837", 5),
  ...places("Q46831 Q8502 Q34763", 8),
  ...places("Q4022 Q23397 Q165 Q39594 Q37901", 10),
  ...places("Q8514 Q39816 Q4421 Q46169 Q35509", 5),
  ...places("Q515 Q1549591 Q5119", 40),
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function sparql(query) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "User-Agent": UA, Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" }, body: "query=" + encodeURIComponent(query) });
    if (r.ok) { try { return JSON.parse(await r.text()).results.bindings; } catch { /* cut off: asked again */ } }
    if (attempt === 6) throw new Error(`Wikidata answered ${r.status}`);
    await sleep(Math.max(Number(r.headers.get("retry-after")) || 0, 10 * attempt) * 1000);
  }
}
const norm = (s) => s.normalize("NFC").replace(/[\u2019\u02bc]/g, "'").replace(/\s+/g, " ").trim();
const parts = (s) => norm(s).toLowerCase().split(/[ -]/);

/* The words, and the runs of two to five words, that the animals hold. */
const words = new Set(), runs = new Set();
for (const t of THEMES.filter((x) => x.common)) for (const slug of [t.slug, ...(t.itis ? [`itis-${t.slug}`] : [])]) for (const i of loadSnapshot(slug).items) {
  const p = parts(i.labels.en || i.labels.mul || "");
  for (let a = 0; a < p.length; a++) { words.add(p[a]); for (let b = a + 2; b <= Math.min(p.length, a + 5); b++) runs.add(p.slice(a, b).join(" ")); }
}
const names = new Set();
for (const q of QUERIES) {
  for (const b of await sparql(q)) {
    const l = norm(b.l.value).replace(/ \(.*\)$|,.*$/, "");
    if (!/^\p{Lu}/u.test(l)) continue;
    const p = parts(l);
    if (p.length === 1 ? words.has(p[0]) : runs.has(p.join(" "))) names.add(l);
  }
  await sleep(1500);
}
const items = [...names].sort();
const snap = {
  theme: "proper-names",
  source: "Wikidata (https://www.wikidata.org), CC0 1.0",
  endpoint: ENDPOINT,
  retrieved: new Date().toISOString().slice(0, 10),
  queries: QUERIES,
  sha256: createHash("sha256").update(JSON.stringify(items)).digest("hex"),
};
writeFileSync(join(HERE, "snapshots", "proper-names.json"), JSON.stringify(snap, null, 1).replace(/\n\}$/, `,\n "items": [\n${items.map((i) => JSON.stringify(i)).join(",\n")}\n ]\n}\n`));
console.log(`${items.length} names`);
