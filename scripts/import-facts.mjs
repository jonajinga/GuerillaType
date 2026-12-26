#!/usr/bin/env node
/* Facts (notes/facts.md; the owner's decisions of 8 November 2026): one
   or two plain sentences each, in the site's own words (CC0), each
   checked against a reliable source that is recorded with it.

   scripts/lib/facts.json lists the sources (title, publisher, address
   and the day each was checked) and the facts (topic, words, source).
   This writes the facts' files, src/data/facts/<n>.json, each fact with
   its source, and the list of every source with the facts it backs,
   src/data/fact-sources.json, which the reader links to.

     node scripts/import-facts.mjs */

import fs from "node:fs";
import path from "node:path";
import { typesetProse, typedOk } from "./lib/typeset.mjs";
import { SHORTS, shortShard, TOPICS } from "../src/assets/js/shorts/data.js";

export const MANIFEST = "scripts/lib/facts.json";
export const OUT = "src/data/facts";
export const SOURCES_OUT = "src/data/fact-sources.json";
export const SHARDS = SHORTS.fact.shards;
export const TOPIC_IDS = TOPICS.map((t) => t[0]);

export const readManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
export const wordCount = (s) => (String(s).match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || []).length;

export function buildShards(M = readManifest()) {
  const src = new Map(M.sources.map((s) => [s.id, s]));
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const f of M.facts) {
    const s = src.get(f.source);
    shards[shortShard("fact", f.id)][f.id] = {
      id: f.id, text: typesetProse(f.text), words: wordCount(f.text), topic: f.topic,
      source: { title: s.title, publisher: s.publisher, url: s.url, checked: s.checked },
    };
  }
  return shards;
}

/* The long facts as they are built (scripts/import-long-facts.mjs, which
   runs first), in the order of their ids. */
export const LONG = "src/data/long-facts";
export const readLong = () => (fs.existsSync(LONG) ? fs.readdirSync(LONG).filter((f) => /^[a-z]+(-\d+)?\.json$/.test(f)) : [])
  .flatMap((f) => Object.values(JSON.parse(fs.readFileSync(path.join(LONG, f), "utf8")).facts)).sort((a, b) => (a.id < b.id ? -1 : 1));

/* Every source behind a fact, short or long: the short facts' in the
   manifest's order, then the long facts' in the order they come. One
   address is one source, with the day it was last checked. */
export function buildSources(M = readManifest(), long = readLong()) {
  const out = M.sources.map((s) => ({ title: s.title, publisher: s.publisher, url: s.url, checked: s.checked, facts: M.facts.filter((f) => f.source === s.id).map((f) => f.id) }));
  const at = new Map(out.map((s) => [s.url, s]));
  for (const f of long) {
    let s = at.get(f.source.url);
    if (!s) { s = { title: f.source.title, publisher: f.source.publisher, url: f.source.url, checked: f.source.checked, facts: [] }; at.set(s.url, s); out.push(s); }
    if (f.source.checked > s.checked) s.checked = f.source.checked;
    s.facts.push(f.id);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const M = readManifest();
  const shards = buildShards(M);
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  shards.forEach((o, n) => fs.writeFileSync(path.join(OUT, `${n}.json`), JSON.stringify(o) + "\n"));
  fs.writeFileSync(SOURCES_OUT, JSON.stringify(buildSources(M), null, 1) + "\n");
  const bad = shards.flatMap((o) => Object.values(o)).filter((r) => !typedOk(r.text)).map((r) => r.id);
  if (bad.length) console.warn(`not typeable: ${bad.join(", ")}`);
  console.log(`${M.facts.length} facts in ${SHARDS} files, ${buildSources(M).length} sources, the long facts' among them`);
}
