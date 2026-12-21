#!/usr/bin/env node
/* check-agent-search: the site's search for agents, /.well-known/search
   (lib/agent-search.js, functions/.well-known/search.js; the owner,
   December 16, 2026).

   It runs the handler in node against the build in _site (or SITE), with
   a fake request and a reader of _site's files, as Pages would through
   its ASSETS binding; no wrangler. What must hold, in either build:
   A. A known word finds a known page: "typing golf" finds Typing Golf's
      page, and "about" finds /about/.
   B. The answer is text/markdown with Accept-Query: q and five minutes of
      cache; it opens "# Search results for: <q>", lists at most 20
      Markdown links to this site, each with a line, and ends with how
      many matched.
   C. No q, an empty one, and one over 200 characters are each a 400 in
      Markdown that says how to ask.
   D. Pages runs code for /.well-known/search and nothing broader
      (src/_routes.json), from functions/.well-known/search.js.
   E. A sample of pages names the endpoint in its head: agent:endpoint,
      agent:method, agent:instructions and agent:documentation.
   F. It fits the free plan's 10 ms of CPU a request (the owner, December
      17, 2026): over the sample queries, each run five times, a query in
      a fresh instance (the shard read and parsed) takes under COLD_MS of
      CPU at the median, the slowest query's median is under COLD_MAX, and
      a query in a warm instance takes under WARM_MS at the median; the shards are built, each under SHARD_KB. Reading a
      file is I/O through ASSETS, not CPU, so the files' bytes are read
      before the clock starts. */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { makeHandler, makeState } from "../lib/agent-search.js";
import { readdirSync, statSync } from "node:fs";
import { low } from "../src/assets/js/search-core.js";
import { shardOf, wordsOf, STOP } from "../lib/agent-search-keys.js";

const COLD_MS = 3, COLD_MAX = 5, WARM_MS = 3, SHARD_KB = 200;

const ROOT = process.cwd();
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");

let fails = 0;
const chk = (ok, label, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
};

if (!existsSync(join(SITE, "data", "search-pages.json"))) {
  console.error(`check-agent-search: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}

const handle = makeHandler({
  origin: SITE_URL,
  readJson: async (path) => {
    const f = join(SITE, path);
    return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
  },
});
const ask = async (qs) => {
  const res = await handle(new Request(`${SITE_URL}/.well-known/search${qs}`));
  return { res, text: await res.text() };
};

console.log("A. known words find known pages");
const golf = await ask("?q=typing+golf");
chk(golf.text.includes(`](${SITE_URL}/practice/typing-golf/)`), '"typing golf" finds Typing Golf', golf.text.split("\n").slice(0, 6).join(" | "));
const about = await ask("?q=about");
chk(about.text.includes(`](${SITE_URL}/about/)`), '"about" finds /about/', about.text.split("\n").slice(0, 6).join(" | "));

console.log("\nB. the answer");
const { res, text } = golf;
chk(res.status === 200 && res.headers.get("content-type") === "text/markdown; charset=utf-8", "200, text/markdown; charset=utf-8", `${res.status} ${res.headers.get("content-type")}`);
chk(res.headers.get("accept-query") === "q" && res.headers.get("cache-control") === "public, max-age=300", "Accept-Query: q, and five minutes of cache", `${res.headers.get("accept-query")} / ${res.headers.get("cache-control")}`);
chk(text.startsWith("# Search results for: typing golf\n"), 'it opens "# Search results for: <q>"');
const wide = await ask("?q=story");
const rows = wide.text.split("\n").filter((l) => l.startsWith("- ["));
chk(rows.length > 0 && rows.length <= 20, `at most 20 results (${rows.length} for "story")`);
chk(rows.every((l) => /^- \[[^\]]+\]\(https:\/\/guerillatype\.com\/[^)]*\): \S/.test(l.replace(SITE_URL, "https://guerillatype.com"))), "each is a link to this site with a line", rows.find((l) => !/\): \S/.test(l)) || "");
chk(/matched(; the best \d+ are listed)?\.\n$/.test(wide.text), "it ends with how many matched", wide.text.split("\n").slice(-3).join(" | "));

console.log("\nC. a query it cannot take");
for (const [qs, name] of [["", "no q"], ["?q=", "an empty q"], ["?q=" + "a".repeat(201), "a q of 201 characters"]]) {
  const r = await ask(qs);
  chk(r.res.status === 400 && /^text\/markdown/.test(r.res.headers.get("content-type") || "") && /\/\.well-known\/search\?q=/.test(r.text), `${name} is a 400 in Markdown that says how to ask`, `${r.res.status} ${r.text.slice(0, 80)}`);
}

console.log("\nD. only this address runs code");
const routes = JSON.parse(readFileSync(join(ROOT, "src", "_routes.json"), "utf8"));
chk(routes.include.includes("/.well-known/search") && !routes.include.some((p) => p.startsWith("/.well-known/") && p !== "/.well-known/search"), "_routes.json names /.well-known/search, and nothing broader under /.well-known/");
chk(existsSync(join(ROOT, "functions", ".well-known", "search.js")), "functions/.well-known/search.js is there");

console.log("\nE. the pages name it");
const attrs = (raw) => { const a = {}; for (const [, k, v1, v2, v3] of raw.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) a[k.toLowerCase()] ??= v1 ?? v2 ?? v3 ?? ""; return a; };
const want = { "agent:endpoint": `${SITE_URL}/.well-known/search?q={query}`, "agent:method": "GET", "agent:documentation": `${SITE_URL}/llms.txt` };
for (const p of ["/", "/about/", "/guide/faq/", "/library/moby-dick/", "/settings/"]) {
  const f = join(SITE, p, "index.html");
  if (!existsSync(f)) { chk(false, `${p} is built`); continue; }
  const metas = [...readFileSync(f, "utf8").matchAll(/<meta\b([^>]*)>/gi)].map((m) => attrs(m[1]));
  const got = (n) => metas.find((m) => m.name === n)?.content;
  chk(Object.entries(want).every(([k, v]) => got(k) === v) && /^Search the whole site/.test(got("agent:instructions") || ""), `${p} names the search in its head`);
}

console.log("\nF. the time a query takes");
{
  const dir = join(SITE, "data", "agent-search");
  const shards = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const big = shards.filter((f) => statSync(join(dir, f)).size > SHARD_KB * 1024);
  chk(shards.length > 50 && big.length === 0, `the shards are built (${shards.length}), each under ${SHARD_KB} KB`, big.join(" "));
  /* The titles are in it (December 21, 2026): the index was once built
     before search-titles.json was written, and a fresh build lost every
     shard only a title has. Each title's words lead to a shard that holds
     a row. */
  {
    const tf = join(SITE, "data", "search-titles.json");
    const titles = existsSync(tf) ? JSON.parse(readFileSync(tf, "utf8")) : { rows: [] };
    const want = new Set();
    for (const r of titles.rows || []) {
      if (!Array.isArray(r) || !r[1] || !r[3]) continue;
      for (const w of wordsOf(low(`${r[1]} ${String(r[2] || "").replace(/\d+/g, " ")}`))) if (w.length > 1 && !STOP.has(w)) want.add(shardOf(w));
    }
    const lost = [...want].filter((k) => { const f = join(dir, `${k}.json`); return !existsSync(f) || !(JSON.parse(readFileSync(f, "utf8")).rows || []).length; });
    chk((titles.rows || []).length > 1000 && !lost.length, `the index holds the titles (${(titles.rows || []).length} rows, ${want.size} shards with a title)`, lost.slice(0, 20).join(" "));
  }
  const bytes = new Map();
  for (const f of shards) bytes.set(`/data/agent-search/${f}`, readFileSync(join(dir, f), "utf8"));
  const readJson = async (p) => (bytes.has(p) ? JSON.parse(bytes.get(p)) : null);
  const QS = ["typing golf", "about", "pride and prejudice", "moby dik", "settings", "shakespeare", "sonnet", "lessons", "speed", "mark twain", "dark mode", "zzqx"];
  const req = (q) => new Request(`${SITE_URL}/.well-known/search?q=${encodeURIComponent(q)}`);
  const cpu = async (fn) => { const c = process.cpuUsage(); await fn(); const d = process.cpuUsage(c); return (d.user + d.system) / 1000; };
  /* Once over every query first, so the engine's own warming up is not counted as the site's. */
  for (const q of QS) await makeHandler({ origin: SITE_URL, readJson, state: makeState() })(req(q));
  /* Five fresh instances for each query; a pause to collect garbage lands
     on one run or another, never on all, so each query is judged by its
     median. */
  const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const f = (x) => x.toFixed(2);
  const coldByQ = [], warm = [];
  for (const q of QS) {
    const runs = [];
    for (let round = 0; round < 5; round++) {
      const h = makeHandler({ origin: SITE_URL, readJson, state: makeState() });
      runs.push(await cpu(() => h(req(q))));
      warm.push(await cpu(() => h(req(`${q} `))));
    }
    coldByQ.push([q, median(runs)]);
  }
  const cold = coldByQ.map(([, t]) => t);
  const worst = coldByQ.reduce((a, b) => (b[1] > a[1] ? b : a));
  chk(median(cold) < COLD_MS && worst[1] < COLD_MAX, `a fresh instance: median ${f(median(cold))} ms; the slowest query, "${worst[0]}", ${f(worst[1])} ms (under ${COLD_MS} and ${COLD_MAX})`);
  chk(median(warm) < WARM_MS, `a warm instance: median ${f(median(warm))} ms (under ${WARM_MS})`);
}

console.log(fails ? `\ncheck-agent-search: ${fails} failed` : "\ncheck-agent-search: all passed");
process.exit(fails ? 1 : 0);
