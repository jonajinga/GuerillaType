/* Post-build: a Markdown copy beside every page meant to be found
   (the owner, December 16, 2026: "Markdown for agents").

   For each address in _site/sitemap.xml that COPIED names, the page's <main> becomes
   _site/<path>/index.md: front matter with its title, description and
   canonical address, then its words as Markdown, with headings, lists,
   tables, links made absolute, and a picture's alt text. The header, the
   menus, the footer, scripts, buttons, forms, anything hidden and the
   icons are left out. The page names its copy in its head
   (<link rel="alternate" type="text/markdown">), written in here so only
   a page with a copy names one. _headers serves the copies as
   text/markdown and keeps them out of search results (src/_headers).

   A request for a page with Accept: text/markdown is sent to its copy by
   a rule at the edge, which the owner sets in Cloudflare; nothing here
   runs per request.

   The converter is turndown with its GFM tables (both MIT), on the DOM
   turndown itself ships (domino). check-markdown holds the result. */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const TurndownService = require("turndown");
const { gfm } = require("turndown-plugin-gfm");
const domino = require("@mixmark-io/domino");

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");

/* What a reader of the page's words does not need. */
const DROP = [
  "script", "style", "template", "noscript", "svg", "canvas", "video", "audio", "iframe",
  "button", "form", "input", "select", "textarea", "label", "dialog", "nav",
  "[hidden]", "[aria-hidden='true']", ".visually-hidden", ".skip-link", "[data-md-skip]",
  /* The contents box beside an article, and the groups of a control
     (the test's lengths): their words are labels, not the page's. */
  "aside", "[role='radiogroup']", "[role='toolbar']", "[role='tablist']", "fieldset",
  /* Messages a page shows only when something happens. */
  "[role='status']", "[role='alert']", "[aria-live]",
].join(",");

const unescape = (s) => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

/* A tag's attributes, quoted or not, in any order (the pages are minified). */
function attrsOf(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map(([, raw]) => {
    const a = {};
    for (const [, k, v1, v2, v3] of raw.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) a[k.toLowerCase()] ??= v1 ?? v2 ?? v3 ?? "";
    return a;
  });
}

export function makeTurndown() {
  const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced", emDelimiter: "*" });
  td.use(gfm);
  /* A picture with no alt text only decorates: left out. */
  /* A link with no words (an icon alone) says nothing: left out. */
  td.addRule("empty-link", { filter: (n) => n.nodeName === "A" && !n.textContent.trim() && !n.querySelector("img[alt]:not([alt=''])"), replacement: () => "" });
  td.addRule("decorative-img", { filter: (n) => n.nodeName === "IMG" && !(n.getAttribute("alt") || "").trim(), replacement: () => "" });
  return td;
}

/* The Markdown copy of one built page, or null when it has no <main>. */
export function pageMarkdown(html, path, td = makeTurndown()) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(html);
  if (!main) return null;
  const metas = attrsOf(html, "meta");
  const title = unescape((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || "").trim();
  const description = unescape(metas.find((m) => m.name === "description")?.content || "");
  const canonical = attrsOf(html, "link").find((l) => l.rel === "canonical")?.href || SITE_URL + path;

  const doc = domino.createDocument(`<!doctype html><html><body><main>${main[1]}</main></body></html>`);
  const root = doc.querySelector("main");
  for (const el of [...root.querySelectorAll(DROP)]) el.remove();
  const base = new URL(path, SITE_URL);
  for (const a of root.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (/^(mailto:|tel:|javascript:)/i.test(href)) { a.removeAttribute("href"); continue; }
    try { a.setAttribute("href", new URL(href, base).toString()); } catch { a.removeAttribute("href"); }
  }
  /* A picture drawn in several versions (a phone's and a computer's, light
     and dark) is one picture: only the first of those with the same alt
     text under one parent stays. */
  const seenAlt = new Map();
  for (const img of [...root.querySelectorAll("img[src]")]) {
    const alt = (img.getAttribute("alt") || "").trim();
    const holder = img.closest("figure, picture, .site-shot, p") || img.parentNode;
    if (alt && seenAlt.get(holder)?.has(alt)) { img.remove(); continue; }
    if (alt) seenAlt.set(holder, (seenAlt.get(holder) || new Set()).add(alt));
    try { img.setAttribute("src", new URL(img.getAttribute("src"), base).toString()); } catch { img.remove(); }
  }

  const body = td.turndown(root).replace(/\n{3,}/g, "\n\n").trim();
  const front = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `url: ${JSON.stringify(canonical)}`,
    /* The site's search for agents, as each page's head names it. */
    "agent:",
    `  endpoint: ${JSON.stringify(`${SITE_URL}/.well-known/search?q={query}`)}`,
    '  method: "GET"',
    '  instructions: "Search the whole site; results are Markdown links with a short description."',
    `  documentation: ${JSON.stringify(`${SITE_URL}/llms.txt`)}`,
    "---",
  ].join("\n");
  return `${front}\n\n${body}\n`;
}

/* Which pages get a copy. Cloudflare Pages takes at most 20,000 files a
   deploy on the free plan (the owner, December 17, 2026), and the site is
   near 16,700, so only pages with real reading do: About, the guide, the
   encyclopedia's letters, plays, poems and parables. Not the app's pages,
   Settings, word lists or data. check-markdown fails a build that
   would send more than MAX_FILES files to the site's host, or that holds
   more than MAX_WHOLE with the reading data kept beside the pages.

   The whole may pass 20,000: the live site's reading data is on its data
   host and is never part of a deploy, and a copy of the site needs a
   data host too (docs/your-own-copy.md). MAX_WHOLE is there so that it
   grows by decision and not by accident. */
export const COPIED = ["/about/", "/guide/", "/library/encyclopedia/", "/plays/", "/poetry/", "/parables/"];
export const copied = (p) => COPIED.some((c) => p.startsWith(c));
export const MAX_FILES = 13000;
export const MAX_WHOLE = 24000;

/* Where a sitemap address's page and copy live in _site. */
const fileOf = (path) => join(SITE, decodeURI(path), "index.html");
const mdOf = (path) => join(SITE, decodeURI(path), "index.md");

async function main() {
  const t0 = Date.now();
  const sitemap = join(SITE, "sitemap.xml");
  if (!existsSync(sitemap)) { console.log("markdown-copies: no _site/sitemap.xml; skipped"); return; }
  const paths = [...(await readFile(sitemap, "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, loc]) => (loc.startsWith(SITE_URL) ? loc.slice(SITE_URL.length) || "/" : new URL(loc).pathname))
    .filter((p) => p.endsWith("/") && copied(p));
  const td = makeTurndown();
  let written = 0;
  for (const path of paths) {
    const file = fileOf(path);
    if (!existsSync(file)) continue;
    const html = await readFile(file, "utf8");
    const md = pageMarkdown(html, path, td);
    if (!md) continue;
    await writeFile(mdOf(path), md);
    written++;
    /* Name the copy in the page's head, after its canonical link. */
    const link = `<link rel="alternate" type="text/markdown" href="${path}index.md">`;
    if (!html.includes('type="text/markdown"')) {
      const at = /<link\b[^>]*\brel=["']?canonical["']?[^>]*>/i.exec(html);
      if (at) await writeFile(file, html.slice(0, at.index + at[0].length) + link + html.slice(at.index + at[0].length));
    }
  }
  console.log(`markdown-copies: ${written} copies in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
