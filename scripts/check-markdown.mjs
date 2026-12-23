#!/usr/bin/env node
/* check-markdown: the Markdown copy beside every page meant to be found
   (scripts/markdown-copies.mjs; the owner, December 16, 2026).

   What must hold, for the build in _site (or SITE), run with the same
   GT_ACCOUNTS as the build:
   A. Every address in the sitemap under COPIED (scripts/markdown-copies.mjs)
      has its index.md, and no other page has one.
   B. Each copy opens with front matter: a title that is the page's own
      <title>, its description, its canonical address as url, and the
      agent block naming the site's search (endpoint, method,
      instructions, documentation).
   C. No copy holds HTML from the page's machinery: no script, style,
      nav, button, form, input, svg, template or dialog tag.
   D. Each page names its copy in its head, and only its own copy.
   E. _headers serves *.md as text/markdown and noindex, and sends Vary:
      Accept with every page.
   F. The build sends at most MAX_FILES files to Cloudflare Pages, which takes
      at most 20,000 a deploy on the free plan (the owner, December 17, 2026).
      The reading data under MOVED_DIRS goes to the data host on the live
      site, so it is left out of that count. A copy of the site without a
      data host sends everything, so the whole stays within MAX_WHOLE too.
   Node only: it reads the built files, no browser. */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { readdirSync } from "node:fs";
import { copied, COPIED, MAX_FILES, MAX_WHOLE } from "./markdown-copies.mjs";
import { isMoved } from "../lib/data-origin.js";

const SITE = resolve(process.env.SITE || join(process.cwd(), "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");

let fails = 0;
const chk = (ok, label, bad = []) => {
  if (!ok) fails++;
  const list = Array.isArray(bad) ? bad : [bad];
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && list.length ? `\n       ${list.slice(0, 8).join("\n       ")}${list.length > 8 ? `\n       ... and ${list.length - 8} more` : ""}` : ""}`);
};

if (!existsSync(join(SITE, "sitemap.xml"))) {
  console.error(`check-markdown: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}

const unescape = (s) => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const paths = [...readFileSync(join(SITE, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, l]) => (l.startsWith(SITE_URL) ? l.slice(SITE_URL.length) || "/" : l)).filter((p) => p.endsWith("/") && copied(p));

const missing = [], badFront = [], machinery = [], badLink = [];
for (const p of paths) {
  const md = join(SITE, decodeURI(p), "index.md");
  const htmlFile = join(SITE, decodeURI(p), "index.html");
  if (!existsSync(md)) { missing.push(p); continue; }
  const text = readFileSync(md, "utf8");
  const html = existsSync(htmlFile) ? readFileSync(htmlFile, "utf8") : "";
  const title = unescape((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || "").trim();
  const fm = /^---\ntitle: (.*)\ndescription: (.*)\nurl: (.*)\nagent:\n  endpoint: "[^"]+\/\.well-known\/search\?q=\{query\}"\n  method: "GET"\n  instructions: "[^"]+"\n  documentation: "[^"]+\/llms\.txt"\n---\n/.exec(text);
  let ok = !!fm;
  try { ok = ok && JSON.parse(fm[1]) === title && typeof JSON.parse(fm[2]) === "string" && JSON.parse(fm[3]) === SITE_URL + p; } catch { ok = false; }
  if (!ok) badFront.push(`${p} ${fm ? fm[1] : "(no front matter)"} / ${title}`);
  const tag = /<\/?(script|style|nav|button|form|input|svg|template|dialog)\b/i.exec(text);
  if (tag) machinery.push(`${p}: <${tag[1]}>`);
  const alts = [...html.matchAll(/<link\b[^>]*type=["']?text\/markdown["']?[^>]*>/gi)].map((m) => (/href=["']?([^"'\s>]+)/.exec(m[0]) || [])[1]);
  if (alts.length !== 1 || alts[0] !== `${p}index.md`) badLink.push(`${p}: ${alts.join(", ") || "none"}`);
}
chk(paths.length > 100 && missing.length === 0, `A. every page of ${COPIED.join(", ")} has its Markdown copy (${paths.length})`, missing);
chk(badFront.length === 0, "B. each opens with its page's title, description and address", badFront);
chk(machinery.length === 0, "C. no copy holds a script, menu or control", machinery);
chk(badLink.length === 0, "D. each page names its own copy in its head", badLink);

/* _headers as rules. */
const rules = new Map();
let cur = null;
for (const line of readFileSync(join(SITE, "_headers"), "utf8").split("\n")) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  if (!/^\s/.test(line)) { cur = line.trim(); if (!rules.has(cur)) rules.set(cur, []); continue; }
  const m = /^\s+([\w-]+):\s*(.*)$/.exec(line);
  if (m && cur) rules.get(cur).push([m[1].toLowerCase(), m[2].trim()]);
}
const get = (path, name) => (rules.get(path) || []).filter(([k]) => k === name).map(([, v]) => v);
chk(get("/*.md", "content-type")[0] === "text/markdown; charset=utf-8" && /noindex/.test(get("/*.md", "x-robots-tag")[0] || ""), "E. _headers serves *.md as text/markdown, noindex");
chk(get("/*", "vary").some((v) => /\bAccept\b/.test(v)), "E. every page sends Vary: Accept");
/* F. the count of files, against the free plan's limit. */
let files = 0, sent = 0;
(function walk(d, rel) { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(join(d, e.name), `${rel}${e.name}/`); else { files++; if (!isMoved(rel + e.name)) sent++; } } })(SITE, "/");
chk(sent <= MAX_FILES, `F. the build sends ${sent} files to the site's host, at most ${MAX_FILES}`);
chk(files <= MAX_WHOLE, `F. with the reading data beside the pages it holds ${files} files, at most ${MAX_WHOLE}`);
/* And no page outside COPIED has a copy. */
const extra = [];
(function walk(d, rel) { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(join(d, e.name), `${rel}${e.name}/`); else if (e.name === "index.md" && !copied(rel)) extra.push(rel); } })(SITE, "/");
chk(extra.length === 0, "A. no page outside those has a copy", extra);

/* G. The steps after the build run inside Eleventy. Cloudflare Pages runs
   Eleventy itself, never `npm run build`, so a step that sat only in
   package.json never ran on the live site (December 17, 2026: no copies,
   and the search for agents answered 503). Each must be called from the
   eleventy.after hook in eleventy.config.js, and not from package.json's
   build as well, where it would run twice. */
{
  const ROOT = process.cwd();
  const config = readFileSync(join(ROOT, "eleventy.config.js"), "utf8");
  const build = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).scripts?.build || "";
  const STEPS = ["agent-search-index", "markdown-copies", "indexnow-pages"];
  const hook = /eleventyConfig\.on\(\s*["']eleventy\.after["'][\s\S]*?\[\s*"agent-search-index",\s*"markdown-copies",\s*"indexnow-pages"\s*\]/.test(config);
  chk(hook, `G. eleventy.config.js runs ${STEPS.join(", ")} in its eleventy.after hook`);
  const twice = STEPS.filter((s) => build.includes(`scripts/${s}.mjs`));
  chk(twice.length === 0, "G. package.json's build does not run them as well", twice);
}

console.log(fails ? `\ncheck-markdown: ${fails} failed` : "\ncheck-markdown: all passed");
process.exit(fails ? 1 : 0);
