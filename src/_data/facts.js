/* The facts (notes/facts.md; the owner's decisions of 8 November 2026):
   src/data/facts/<n>.json holds them (scripts/import-facts.mjs), each
   with the source it was checked against. What the list at /facts/ and
   the search's /data/facts.json read: each fact with its topic and
   length, by topic and then in the list's order; and how many sources
   there are. longTopics: each shelf of long facts, { id, name,
   topic, facts }, for the folds at /facts/: a topic, or a part of one too
   large for one page (shorts/data.js, SHELVES). longPages: their plain
   pages, /facts/<shelf>/ and on.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import fs from "node:fs";
import path from "node:path";
import { topicName, SHELVES, shelfOf } from "../assets/js/shorts/data.js";

const MANIFEST = path.resolve("scripts/lib/facts.json");
const DIR = path.resolve("src/data/facts");
const LONG_DIR = path.resolve("src/data/long-facts");
const SOURCES = path.resolve("src/data/fact-sources.json");
const TOPICS = ["space", "body", "animals", "plants", "fossils", "earth", "oceans", "physics", "chemistry", "numbers", "language", "inventions", "flight", "geography", "history", "arts"];

/* The long facts (plans/rating-and-competition.md, "Long facts"), built
   by scripts/import-long-facts.mjs from the batches the owner has signed
   off. None until the first is: /facts/ then shows nothing of them. */
function loadLong() {
  if (!fs.existsSync(LONG_DIR)) return [];
  const recs = {};
  for (const f of fs.readdirSync(LONG_DIR)) if (/^[a-z]+(-\d+)?\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(LONG_DIR, f), "utf8")).facts);
  return Object.values(recs).sort((a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) || (a.id < b.id ? -1 : 1));
}

const byShelf = (long) => TOPICS.flatMap((t) => [[t, topicName(t), t], ...SHELVES.filter((s) => s[2] === t)])
  .map(([id, name, topic]) => ({ id, name, topic, facts: long.filter((f) => shelfOf(f) === id) })).filter((s) => s.facts.length);
/* The plain pages: a shelf of more than PAGE facts is cut into even pages,
   /facts/<shelf>/, /facts/<shelf>/2/ and on, so that none nears 60 KB. */
const PAGE = 130;
const pagesOf = (shelves) => shelves.flatMap((s) => {
  const of = Math.ceil(s.facts.length / PAGE), size = Math.ceil(s.facts.length / of);
  const url = (n) => (n > 1 ? `/facts/${s.id}/${n}/` : `/facts/${s.id}/`);
  return Array.from({ length: of }, (_, i) => ({ id: s.id, name: s.name, n: i + 1, of, url: url(i + 1), total: s.facts.length, facts: s.facts.slice(i * size, (i + 1) * size), pages: Array.from({ length: of }, (__, k) => ({ n: k + 1, url: url(k + 1) })) }));
});

function load() {
  const long = loadLong(), longTopics = byShelf(long), longPages = pagesOf(longTopics);
  if (!fs.existsSync(MANIFEST) || !fs.existsSync(DIR)) return { list: [], long, longTopics, longPages, sources: 0, topics: {} };
  const recs = {};
  for (const f of fs.readdirSync(DIR)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
  const M = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  const order = new Map(M.facts.map((f, i) => [f.id, i]));
  const list = M.facts.map((f) => recs[f.id]).filter(Boolean)
    .sort((a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) || order.get(a.id) - order.get(b.id));
  const topics = {};
  for (const f of list) topics[f.topic] = (topics[f.topic] || 0) + 1;
  return { list, long, longTopics, longPages, sources: fs.existsSync(SOURCES) ? JSON.parse(fs.readFileSync(SOURCES, "utf8")).length : M.sources.length, topics };
}

export default load();
