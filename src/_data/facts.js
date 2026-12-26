/* The facts (notes/facts.md; the owner's decisions of 8 November 2026):
   src/data/facts/<n>.json holds them (scripts/import-facts.mjs), each
   with the source it was checked against. What the list at /facts/ and
   the search's /data/facts.json read: each fact with its topic and
   length, by topic and then in the list's order; and how many sources
   there are. longTopics: each topic that has long facts, { id, name,
   facts }, for the folds at /facts/ and the page of each at
   /facts/<topic>/.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import fs from "node:fs";
import path from "node:path";
import { topicName } from "../assets/js/shorts/data.js";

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
  for (const f of fs.readdirSync(LONG_DIR)) if (/^[a-z]+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(LONG_DIR, f), "utf8")));
  return Object.values(recs).sort((a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) || (a.id < b.id ? -1 : 1));
}

const byTopic = (long) => TOPICS.map((id) => ({ id, name: topicName(id), facts: long.filter((f) => f.topic === id) })).filter((t) => t.facts.length);

function load() {
  const long = loadLong(), longTopics = byTopic(long);
  if (!fs.existsSync(MANIFEST) || !fs.existsSync(DIR)) return { list: [], long, longTopics, sources: 0, topics: {} };
  const recs = {};
  for (const f of fs.readdirSync(DIR)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
  const M = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  const order = new Map(M.facts.map((f, i) => [f.id, i]));
  const list = M.facts.map((f) => recs[f.id]).filter(Boolean)
    .sort((a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) || order.get(a.id) - order.get(b.id));
  const topics = {};
  for (const f of list) topics[f.topic] = (topics[f.topic] || 0) + 1;
  return { list, long, longTopics, sources: fs.existsSync(SOURCES) ? JSON.parse(fs.readFileSync(SOURCES, "utf8")).length : M.sources.length, topics };
}

export default load();
