/* GET /.well-known/search?q=... -- the site's own search, for agents
   (the owner, December 16, 2026). functions/.well-known/search.js hands
   this the way to read the site's built files; scripts/check-agent-search.mjs
   runs it in node against _site.

   It searches what the site search's first step searches, every page
   with its synonyms and every title and author, with the site's own
   matching (src/assets/js/search-core.js). The free plan allows about
   10 ms of CPU a request (the owner, December 17, 2026), so it reads the
   prebuilt inverted index of scripts/agent-search-index.mjs: the shard of
   the query's longest word (and of a synonym's, when the query holds
   one), and scores only the entries of the words that start with that
   word. A shard is read once for the instance. The answer is Markdown:

     # Search results for: <q>
     - [Title](https://guerillatype.com/path/): what it is
     ...
     <how many matched>

   at most MAX results, best first. An empty or missing q, or one longer
   than MAX_Q characters, is a 400 that says how to ask. No query is
   logged or kept. */

import { pageEntry, titleEntries, makeIndex, answer, low, distance } from "../src/assets/js/search-core.js";
import { shardOf, wordsOf, STOP } from "./agent-search-keys.js";

export const MAX = 20;
export const MAX_Q = 200;
const HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Accept-Query": "q",
  "X-Robots-Tag": "noindex",
};

/* For each instance: each shard's index, once it has been made. */
export function makeState() {
  return { shards: new Map() };
}

/* Markdown-safe text for a link's words and a line. */
const md = (s) => String(s || "").replace(/\s+/g, " ").trim().replace(/([\\[\]*_`<>])/g, "\\$1");

/* The word a query is looked up by: its longest word of two characters
   or more that says something (one too common to, when that is all). */
export function keyWordOf(n) {
  const words = wordsOf(n).filter((w) => w.length > 1);
  const told = words.filter((w) => !STOP.has(w));
  return (told.length ? told : words).reduce((x, y) => (y.length > x.length ? y : x), "");
}

/* One shard, read once for the instance. */
async function shardOf2(state, readJson, key) {
  if (state.shards.has(key)) return state.shards.get(key);
  const d = (await readJson(`/data/agent-search/${key}.json`)) || null;
  state.shards.set(key, d);
  return d;
}

/* The entries a word reaches in its shard: those of every word that
   starts with it, or, when none does, those of the nearest word (one
   letter away for four to seven letters, two from eight), the way the
   site search sets a mistyped word right. Made into entries with the
   site search's own constructors. */
function entriesFor(d, w) {
  if (!d || !d.t) return [];
  const terms = Object.keys(d.t);
  let hit = terms.filter((t) => t.startsWith(w));
  if (!hit.length && w.length >= 4) {
    const max = w.length >= 8 ? 2 : 1;
    let best = null, bd = max + 1;
    for (const t of terms) { const dd = distance(w, t.slice(0, Math.max(w.length, Math.min(t.length, w.length + max))), max); if (dd < bd) { bd = dd; best = t; } }
    if (best) hit = [best];
  }
  const places = new Set(hit.flatMap((t) => d.t[t]));
  const np = (d.pages || []).length;
  const pages = [], rows = [];
  for (const i of places) (i < np ? pages.push(d.pages[i]) : rows.push(d.rows[i - np]));
  return [...pages.map(pageEntry), ...titleEntries({ kinds: d.kinds, rows })];
}

/* What a result is, in a few words: a page's section, or a text's kind
   and its author or line. */
function lineOf(r) {
  if (r.kind === "Page") return r.sub ? `a page in ${r.sub}` : "a page";
  return [r.kind, r.sub].filter(Boolean).join(": ");
}

export function makeHandler({ readJson, origin = "https://guerillatype.com", state = makeState() }) {
  const site = origin.replace(/\/$/, "");
  return async function handle(request) {
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") || "").replace(/\s+/g, " ").trim();
    const how = `Add a query of up to ${MAX_Q} characters: ${site}/.well-known/search?q=typing+golf. The answer lists up to ${MAX} pages and texts as Markdown links, each with a short description.`;
    if (!q || q.length > MAX_Q) {
      const head = q ? `# Query too long\n\nA query is at most ${MAX_Q} characters.` : "# Search GuerillaType";
      return new Response(`${head}\n\n${how}\n`, { status: 400, headers: { ...HEADERS, "Cache-Control": "public, max-age=3600" } });
    }
    let index;
    try {
      const n = low(q).trim();
      const w = keyWordOf(n);
      const d = w ? await shardOf2(state, readJson, shardOf(w)) : null;
      if (w && !d && !(await shardOf2(state, readJson, "se"))) throw new Error("no shards");
      const synonyms = (d && d.synonyms) || [];
      let entries = entriesFor(d, w);
      /* A synonym the query holds reaches its own word's entries too. */
      const padded = ` ${n} `;
      for (const [from, to] of synonyms) {
        const f = low(from).trim();
        if (!f || !padded.includes(` ${f} `)) continue;
        const w2 = keyWordOf(low(to));
        if (w2) entries = entries.concat(entriesFor(await shardOf2(state, readJson, shardOf(w2)), w2));
      }
      const seen = new Set();
      entries = entries.filter((e) => { const k = e.url + "\n" + e.title; if (seen.has(k)) return false; seen.add(k); return true; });
      index = makeIndex(entries, synonyms);
    } catch {
      return new Response("# Search is not available\n\nThe site's search data could not be read. Try again in a minute.\n", { status: 503, headers: { ...HEADERS, "Cache-Control": "no-store" } });
    }
    const r = answer(index, { q, top: MAX, fix: true });
    const results = r.results || [];
    const lines = [`# Search results for: ${md(q)}`, ""];
    if (r.corrected) lines.push(`Nothing matched as typed; these are the results for: ${md(r.corrected)}`, "");
    for (const x of results) {
      const href = /^https?:/.test(x.url) ? x.url : site + x.url;
      lines.push(`- [${md(x.title)}](${href}): ${md(lineOf(x))}`);
    }
    if (results.length) lines.push("");
    const total = r.total || 0;
    lines.push(total === 0 ? "No page or text matched." : total === 1 ? "1 page or text matched." : total > results.length ? `${total} pages and texts matched; the best ${results.length} are listed.` : `${total} pages and texts matched.`);
    return new Response(lines.join("\n") + "\n", { status: 200, headers: { ...HEADERS, "Cache-Control": "public, max-age=300" } });
  };
}
