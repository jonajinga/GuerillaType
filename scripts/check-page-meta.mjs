#!/usr/bin/env node
/* check-page-meta: every page's title and description, as search results,
   the browser tab and link previews show them (the owner's decisions of
   December 3, 2026).

   What must hold, for the build in _site (or SITE):
   - Every page has a title of 60 characters or fewer, " | GuerillaType"
     included, and a description of one sentence, 70 to 155 characters
     (the lower bound since the search audit of December 16, 2026).
   - No two pages share a title, and no two share a description.
   - Neither is ever cut: no ellipsis.
   - The home page's title is the owner's own.
   - Every line in src/_data/pageMeta.json names a page that is built, so a
     renamed page cannot leave its words behind unseen. A line marked
     "accounts": true is for a page only the build with accounts makes.

   The words come from src/_data/pageMeta.json, then from lib/page-meta.js
   for pages made from a template, then from the page's own title and
   description; src/_includes/layouts/base.njk puts them in the head.
   Node only: it reads the built files, no browser. */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
import { pdFill } from "../src/assets/js/engine/public-domain.js";

const ROOT = process.cwd();
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const HOME_TITLE = "GuerillaType | The maximalist typing site, free for everyone";
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

let fails = 0;
const chk = (ok, label, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
};

if (!existsSync(join(SITE, "index.html"))) {
  console.error(`check-page-meta: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}

const unescape = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function metas(html) {
  const out = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const a = {};
    for (const [, k, v1, v2, v3] of tag.matchAll(/([\w:-]+)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) a[k.toLowerCase()] = v1 ?? v2 ?? v3;
    if (a.name && a.content != null && !(a.name.toLowerCase() in out)) out[a.name.toLowerCase()] = unescape(a.content);
    if (a["http-equiv"]?.toLowerCase() === "refresh") out.__redirect = true;
  }
  return out;
}

const pages = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!["assets", "og", "data", "pagefind"].includes(e.name) || dir !== SITE) walk(p); continue; }
    if (!e.name.endsWith(".html")) continue;
    const html = readFileSync(p, "utf8").slice(0, 200000);
    const m = metas(html);
    if (m.__redirect) continue;
    const title = unescape((/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").trim());
    const url = "/" + relative(SITE, p).split(sep).join("/").replace(/index\.html$/, "");
    const heading = unescape((/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "").replace(/<[^>]+>/g, "").trim());
    pages.push({ url, title, heading, description: m.description ?? "", noindex: /noindex/.test(m.robots ?? "") });
  }
})(SITE);

const indexed = pages.filter((p) => !p.noindex);
const tooLongT = indexed.filter((p) => !p.title || p.title.length > 60);
chk(tooLongT.length === 0, `every title is 60 characters or fewer (${indexed.length} pages)`, tooLongT.slice(0, 8).map((p) => `${p.url} (${p.title.length}) ${p.title}`).join("\n       "));
const tooLongD = indexed.filter((p) => !p.description || p.description.length > 155);
chk(tooLongD.length === 0, "every description is 155 characters or fewer", tooLongD.slice(0, 8).map((p) => `${p.url} (${p.description.length}) ${p.description}`).join("\n       "));
// The search audit (December 16, 2026): a description shorter than 70
// characters gives a search result too little to show, and a search engine
// writes its own in its place.
const tooShortD = indexed.filter((p) => p.description && p.description.length < 70);
chk(tooShortD.length === 0, "every description is 70 characters or more", tooShortD.slice(0, 8).map((p) => `${p.url} (${p.description.length}) ${p.description}`).join("\n       ") + (tooShortD.length > 8 ? `\n       ... and ${tooShortD.length - 8} more` : ""));
// An ellipsis that is part of a work's own name (Some Do Not…) is shown in the
// page's heading too; any other is a cut.
const cut = indexed.filter((p) => /…|\.\.\./.test(p.title + p.description) && !/…|\.\.\./.test(p.heading));
chk(cut.length === 0, "no title or description is cut with an ellipsis", cut.slice(0, 8).map((p) => p.url).join(", "));

const byTitle = new Map();
for (const p of indexed) byTitle.set(p.title, [...(byTitle.get(p.title) || []), p.url]);
const shared = [...byTitle].filter(([, urls]) => urls.length > 1);
chk(shared.length === 0, "no two pages share a title", shared.slice(0, 8).map(([t, u]) => `${t}: ${u.join(", ")}`).join("\n       "));

const byDesc = new Map();
for (const p of indexed) if (p.description) byDesc.set(p.description, [...(byDesc.get(p.description) || []), p.url]);
const sharedD = [...byDesc].filter(([, urls]) => urls.length > 1);
chk(sharedD.length === 0, "no two pages share a description", sharedD.slice(0, 8).map(([d, u]) => `${d}: ${u.slice(0, 4).join(", ")}${u.length > 4 ? ` and ${u.length - 4} more` : ""}`).join("\n       ") + (sharedD.length > 8 ? `\n       ... and ${sharedD.length - 8} more` : ""));

const home = pages.find((p) => p.url === "/");
chk(home?.title === HOME_TITLE, "the home page has the owner's title", home?.title);

const pageMeta = JSON.parse(readFileSync(join(ROOT, "src/_data/pageMeta.json"), "utf8"));
const built = new Set(pages.map((p) => p.url));
// A line marked "accounts": true is for a page only the build with accounts makes.
const lost = Object.entries(pageMeta).filter(([u, e]) => !built.has(u) && (ACCOUNTS || !e.accounts)).map(([u]) => u);
chk(lost.length === 0, "every line in src/_data/pageMeta.json names a built page", lost.join(", "));
const unused = Object.entries(pageMeta).filter(([u, e]) => built.has(u) && e.description && pages.find((p) => p.url === u).description !== pdFill(e.description));
chk(unused.length === 0, "every description in src/_data/pageMeta.json reaches its page", unused.slice(0, 5).map(([u]) => u).join(", "));

console.log(fails ? `\npage-meta: ${fails} failed` : "\npage-meta: PASS");
process.exit(fails ? 1 : 0);
