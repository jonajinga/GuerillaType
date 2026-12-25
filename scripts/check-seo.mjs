#!/usr/bin/env node
/* check-seo: what a search engine needs of every page meant to be found
   (the search audit, December 16, 2026). check-page-meta holds the titles
   and descriptions; this holds the rest.

   A page meant to be found is one the build lists in sitemap.xml. What
   must hold, for the build in _site (or SITE), run with the same
   GT_ACCOUNTS as the build:
   A. No page in the sitemap carries noindex, and no page that carries
      none is left out of it, apart from those NOT_LISTED names; and no
      page carries noindex but those in KEEP_NOINDEX, each with its reason
      (the owner, December 16, 2026: all pages indexed and in the sitemap).
   B. Each has exactly one h1.
   C. Each has one canonical link, to its own address on the site.
   D. Each is linked from at least one other page, or from /sitemap/.
   E. Every <img> on it has an alt attribute (empty for a picture that only
      decorates).
   F. Its JSON-LD parses, and each item has what its type needs: WebSite,
      Organization, SoftwareApplication, WebPage, BreadcrumbList (positions
      1, 2, 3 in order, an item on every step but the last), Book, FAQPage
      (each Question with an acceptedAnswer's text, every question and
      answer shown on the page) and HowTo (steps with text, each shown on
      the page).
   With --report it lists every failure, not the first eight.
   Node only: it reads the built files, no browser. */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";

const ROOT = process.cwd();
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const SITE_URL = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");
const REPORT = process.argv.includes("--report");
const SHOW = REPORT ? Infinity : 8;

/* Pages without noindex that are deliberately not in the sitemap. */
/* The 404 page, and /u/ with no codename, which the profile function
   answers with the status 404 (functions/u/[[handle]].js). */
const NOT_LISTED = (u) => u === "/404.html" || u === "/u/";
/* A page whose heading is drawn from the text its address names, so it
   holds no h1 until then: the reader (src/read.njk, reader/reader.js). */
const SCRIPT_TITLED = new Set(["/read/"]);

/* Every page is meant to be found (the owner, December 16, 2026: "I want
   all pages indexed and on the sitemap"). These alone carry noindex, each
   for its reason; any other page that does fails. */
const KEEP_NOINDEX = [
  [/^\/(board\/)?404\.html$/, "an error page, answered with the status 404"],
  [/^\/desk\/$/, "the owner's desk, which stays off the public site (CLAUDE.md)"],
  [/^\/endless\/$|^\/modes\/[^/]+\/$/, "an old address that forwards to the typing test"],
  /* Your room's address while the room is put away (site.quarters.shown false; December 20, 2026): it carries noindex only then. */
  [/^\/you\/room\/$/, "Your room, put away for now (site.quarters.shown), which says it is away"],
  [/^\/[prsf]\/$/, "the shell of one person's private link (a progress link, a shared run, a short link, an invite), whose code is the only key to it"],
  [/^\/welcome\/$/, "built where nothing links to it until the owner replaces the front page"],
  [/^\/poem\/$/, "the shell of a shared poem's page; functions/poem/ opens each poem's own address to search engines"],
];

let fails = 0;
const chk = (ok, label, bad = []) => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && bad.length ? `\n       ${bad.slice(0, SHOW).join("\n       ")}${bad.length > SHOW ? `\n       ... and ${bad.length - SHOW} more` : ""}` : ""}`);
};

if (!existsSync(join(SITE, "sitemap.xml"))) {
  console.error(`check-seo: no built site in ${SITE}; run the build first.`);
  process.exit(1);
}

const unescape = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const textOf = (html) => unescape(String(html).replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();
const norm = (s) => textOf(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();

/* A tag's attributes, quoted or not, in any order (the built pages are
   minified: <link href=https://... rel=canonical>). */
const attrs = (tag) => {
  const a = {};
  for (const [, k, v1, v2, v3] of tag.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) if (!(k.toLowerCase() in a)) a[k.toLowerCase()] = v1 ?? v2 ?? v3 ?? "";
  return a;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map((m) => attrs(m[1]));

const sitemap = readFileSync(join(SITE, "sitemap.xml"), "utf8");
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, l]) => decodeURI(l.startsWith(SITE_URL) ? l.slice(SITE_URL.length) || "/" : l)));

/* Every built HTML page: its address, whether it is noindex or a redirect, its links. */
const pages = new Map();
const linkedFrom = new Map();
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (dir === SITE && ["assets", "og", "data", "pagefind", "indexnow"].includes(e.name)) continue;
      walk(p);
      continue;
    }
    if (!e.name.endsWith(".html")) continue;
    const html = readFileSync(p, "utf8");
    const url = "/" + relative(SITE, p).split(sep).join("/").replace(/index\.html$/, "");
    const metas = tags(html, "meta");
    const robots = metas.find((m) => m.name?.toLowerCase() === "robots")?.content || "";
    const redirect = metas.some((m) => m["http-equiv"]?.toLowerCase() === "refresh");
    pages.set(url, { html, noindex: /noindex/i.test(robots), redirect });
    for (const a of tags(html, "a")) {
      if (!a.href) continue;
      let target = a.href.split(/[#?]/)[0];
      if (target.startsWith(SITE_URL)) target = target.slice(SITE_URL.length) || "/";
      if (!target.startsWith("/") || target.startsWith("//")) continue;
      try { target = decodeURI(target); } catch { /* keep it as written */ }
      if (target === url) continue;
      if (!linkedFrom.has(target)) linkedFrom.set(target, new Set());
      linkedFrom.get(target).add(url);
    }
  }
})(SITE);

/* A. noindex and the sitemap agree. */
const listedNoindex = [...listed].filter((u) => pages.get(u)?.noindex);
chk(listedNoindex.length === 0, `no page in the sitemap carries noindex (${listed.size} listed)`, listedNoindex);
const leftOut = [...pages].filter(([u, p]) => !p.noindex && !p.redirect && !listed.has(u) && !NOT_LISTED(u)).map(([u]) => u);
chk(leftOut.length === 0, "every page without noindex is in the sitemap", leftOut);

const strayNoindex = [...pages].filter(([u, p]) => p.noindex && !p.redirect && !KEEP_NOINDEX.some(([re]) => re.test(u))).map(([u]) => u);
chk(strayNoindex.length === 0, `no page carries noindex but the ${KEEP_NOINDEX.length} kinds kept out on purpose`, strayNoindex);

const found = [...listed].filter((u) => pages.has(u)).map((u) => [u, pages.get(u)]);

/* B. one h1. */
/* An h1 left empty for a script to fill (the duel card's on /d/) is not one a
   search engine reads; a page holds exactly one h1 with words. */
const h1s = (html) => [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].filter((m) => textOf(m[1])).length;
const h1 = found.filter(([u, p]) => !SCRIPT_TITLED.has(u) && h1s(p.html) !== 1).map(([u, p]) => `${u} (${h1s(p.html)})`);
chk(h1.length === 0, "every page has exactly one h1 with words", h1);

/* C. one canonical, to itself. */
const canon = found.filter(([u, p]) => {
  const all = tags(p.html, "link").filter((l) => l.rel === "canonical").map((l) => l.href);
  let to = all[0] || "";
  try { to = decodeURI(to); } catch { /* compare as written */ }
  return all.length !== 1 || to !== SITE_URL + u;
}).map(([u, p]) => `${u} -> ${tags(p.html, "link").filter((l) => l.rel === "canonical").map((l) => l.href).join(", ") || "none"}`);
chk(canon.length === 0, "every page has one canonical link, to its own address", canon);

/* D. linked from another page or /sitemap/. */
const orphans = found.filter(([u]) => u !== "/" && !(linkedFrom.get(u)?.size)).map(([u]) => u);
chk(orphans.length === 0, "every page is linked from another page or the site map", orphans);

/* E. alt on every image. */
const noAlt = [];
for (const [u, p] of found) {
  const imgs = (p.html.replace(/<template\b[\s\S]*?<\/template>/gi, "").match(/<img\b[^>]*>/gi) || []).filter((t) => !("alt" in attrs(t.slice(4, -1))));
  if (imgs.length) noAlt.push(`${u}: ${imgs[0].slice(0, 100)}`);
}
chk(noAlt.length === 0, "every image has an alt attribute", noAlt);

/* F. structured data. */
const need = {
  WebSite: ["name", "url"],
  Organization: ["name", "url"],
  SoftwareApplication: ["name", "applicationCategory", "operatingSystem", "offers"],
  WebPage: ["name", "url"],
  BreadcrumbList: ["itemListElement"],
  Book: ["name", "author", "url"],
  FAQPage: ["mainEntity"],
  HowTo: ["name", "step"],
};
const ld = [];
const types = new Map();
for (const [u, p] of found) {
  const blocks = [...p.html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter((m) => attrs(m[1]).type === "application/ld+json").map((m) => m[2]);
  if (!blocks.length) { ld.push(`${u}: no JSON-LD`); continue; }
  const body = p.html.replace(/<head\b[\s\S]*?<\/head>/i, "");
  const pageText = norm(body);
  for (const b of blocks) {
    let data;
    try { data = JSON.parse(b); } catch (e) { ld.push(`${u}: JSON-LD does not parse (${e.message})`); continue; }
    for (const it of data["@graph"] || [data]) {
      const type = it["@type"];
      types.set(type, (types.get(type) || 0) + 1);
      for (const k of need[type] || []) if (it[k] == null || it[k] === "" || (Array.isArray(it[k]) && !it[k].length)) ld.push(`${u}: ${type} has no ${k}`);
      if (type === "BreadcrumbList") {
        const el = it.itemListElement || [];
        el.forEach((x, i) => {
          if (x.position !== i + 1 || !x.name) ld.push(`${u}: breadcrumb step ${i + 1} is out of order or unnamed`);
          if (i < el.length - 1 && !x.item) ld.push(`${u}: breadcrumb step ${i + 1} has no item`);
        });
      }
      if (type === "Book" && it.datePublished && !/^\d{4}(-\d\d(-\d\d)?)?$/.test(it.datePublished)) ld.push(`${u}: Book datePublished "${it.datePublished}" is not an ISO date`);
      if (type === "FAQPage") {
        for (const q of it.mainEntity || []) {
          const a = q.acceptedAnswer?.text;
          if (q["@type"] !== "Question" || !q.name || !a) { ld.push(`${u}: a FAQPage question lacks its name or answer`); continue; }
          if (!pageText.includes(norm(q.name))) ld.push(`${u}: the question "${q.name}" is not on the page`);
          if (!pageText.includes(norm(a).slice(0, 80))) ld.push(`${u}: the answer to "${q.name}" is not on the page`);
        }
      }
      if (type === "HowTo") {
        for (const s of it.step || []) {
          if (s["@type"] !== "HowToStep" || !s.text) { ld.push(`${u}: a HowTo step lacks its text`); continue; }
          if (!pageText.includes(norm(s.text).slice(0, 80))) ld.push(`${u}: the step "${String(s.text).slice(0, 60)}" is not on the page`);
        }
      }
    }
  }
}
chk(ld.length === 0, `every page's structured data parses and has what its type needs (${[...types].map(([t, n]) => `${t} ${n}`).join(", ")})`, ld);

console.log(fails ? `\ncheck-seo: ${fails} failed` : "\ncheck-seo: all passed");
process.exit(fails ? 1 : 0);
