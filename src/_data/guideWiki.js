/* The guide as a set of pages (plans/guide-wiki.md, sections 2 and 5):
   twelve topics, and under them one article for each part of the guide.

   The map itself, topics, groups and articles, is one file a topic in
   scripts/lib/guide/map/.

   The parts in src/_includes/partials/guide/ stay the one source of the
   words. /guide/ still includes every one of them, in page order
   (src/guide.md); an article page (src/guide-article.md) includes one,
   with its first heading taken off, because the page's title is that
   heading, and the headings under it moved up a level.

   Every part is used exactly once: the build stops if a part is missing
   here, named twice, or named but not in the folder. A topic or an
   article marked `accounts` is only in the build with accounts on, as
   its part is only in the guide there (src/guide.md).

   Exports (all for this build):
     topics     [{ id, title, line, url, groups: [{ title, articles }], articles }]
     articles   every article in topic order: { slug, title, part, url, topic,
                group, first, sections, ids, description, metaTitle }
     byLetter   [{ key, label, articles }] for the A to Z page
     idMap      for every heading id on /guide/all/ in this build, the address it
                also lives at: the article's first heading is /guide/<slug>/,
                any other is /guide/<slug>/#<id>
     aliases    the ids the guide once had, and the id each leads to now
                (scripts/lib/anchors/guide-ids.json)
     hrefOf(id) the address of an id, an old one too, or null
     moved      the forwarding table the front page carries (src/guide-front.md):
                for every id kept for this build, in a short form, where it is
                now ("slug" is /guide/slug/, "slug#" is /guide/slug/#<the id>,
                "slug#other" is /guide/slug/#other)
     finds      the entries of /data/guide/find.json */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { forThisBuild, headingsOf, slugify, accountsOn } from "../../scripts/lib/guide/heads.mjs";
import { helpShows } from "../../scripts/lib/help-switch.mjs";
import games from "./games.js";
import MAP from "../../scripts/lib/guide/map/index.mjs";

const KEPT = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "scripts", "lib", "anchors", "guide-articles.json"), "utf8"));
const PARTS = resolve(dirname(fileURLToPath(import.meta.url)), "..", "_includes", "partials", "guide");

/* The map is one file a topic (scripts/lib/guide/map/<topic-id>.mjs, listed in
   map/index.mjs). An article entry is
     { slug, title, part? ("<slug>.md" when left out), accounts?, summary?,
       asks?: [phrases a person would type], covers?: [feature keys],
       also?: [slugs], open?: [{ label, href }] }
   `asks` and `summary` go to Ask the guide's index, `covers` to
   scripts/check-guide-coverage.mjs, `also` to the See also list at the foot
   of the article, and `open` to the way in under its opening paragraph. */
const TOPICS = MAP;

/* ---- every part, once, and every field well formed */
{
  const files = readdirSync(PARTS).filter((f) => f.endsWith(".md")).sort();
  const seen = new Map();
  const slugs = new Set();
  const here = (t, x) => `guideWiki: the article "${x.slug}" (map/${t.id}.mjs)`;
  const ids = new Set();
  for (const t of TOPICS) {
    if (ids.has(t.id)) throw new Error(`guideWiki: the topic "${t.id}" is in the map twice`);
    ids.add(t.id);
    for (const g of t.groups) for (const x of g.articles) {
      if (!x.slug || !/^[a-z0-9-]+$/.test(x.slug)) throw new Error(`guideWiki: map/${t.id}.mjs has an article with the slug ${JSON.stringify(x.slug)}; a slug is lower case words joined by hyphens`);
      if (!x.title) throw new Error(`${here(t, x)} has no title`);
      x.part = x.part || `${x.slug}.md`;
      x.accounts = !!x.accounts;
      if (!existsSync(resolve(PARTS, x.part))) throw new Error(`${here(t, x)} names ${x.part}, which is not in partials/guide/`);
      if (seen.has(x.part)) throw new Error(`guideWiki: ${x.part} is named twice, by "${seen.get(x.part)}" and "${x.slug}"`);
      seen.set(x.part, x.slug);
      if (Object.hasOwn(KEPT.moved || {}, x.slug)) throw new Error(`${here(t, x)}: "${x.slug}" is a key of "moved" in scripts/lib/anchors/guide-articles.json, so it was an address that now leads elsewhere; choose another slug`);
      if (slugs.has(x.slug)) throw new Error(`guideWiki: the address /guide/${x.slug}/ is used twice`);
      slugs.add(x.slug);
    }
  }
  const loose = files.filter((f) => !seen.has(f));
  if (loose.length) throw new Error(`guideWiki: ${loose.join(", ")} in partials/guide/ ${loose.length === 1 ? "is" : "are"} in no article; add ${loose.length === 1 ? "it" : "them"} to its topic's file in scripts/lib/guide/map/`);
  const reserved = ["topics", "a-z", "all"];
  for (const s of slugs) if (reserved.includes(s)) throw new Error(`guideWiki: "${s}" is an address of the guide's own pages`);
  const strings = (x, t, key) => {
    const v = x[key];
    if (v === undefined) return;
    if (!Array.isArray(v) || v.some((e) => typeof e !== "string" || !e.trim())) throw new Error(`${here(t, x)}: \`${key}\` must be an array of non-empty strings`);
  };
  for (const t of TOPICS) for (const g of t.groups) for (const x of g.articles) {
    for (const key of ["asks", "covers", "also"]) strings(x, t, key);
    if (x.summary !== undefined && (typeof x.summary !== "string" || !x.summary.trim())) throw new Error(`${here(t, x)}: \`summary\` must be a non-empty string`);
    for (const y of x.also || []) {
      if (!slugs.has(y)) throw new Error(`${here(t, x)}: \`also\` names "${y}", which is no article`);
      if (y === x.slug) throw new Error(`${here(t, x)}: \`also\` names the article itself`);
    }
    if (x.open !== undefined) {
      if (!Array.isArray(x.open) || !x.open.length) throw new Error(`${here(t, x)}: \`open\` must be a list of { label, href }`);
      for (const o of x.open) {
        if (!o || typeof o.label !== "string" || !o.label.trim()) throw new Error(`${here(t, x)}: an \`open\` entry has no label`);
        if (typeof o.href !== "string" || !/^\/(?!\/)[^\s"'<>]*$/.test(o.href)) throw new Error(`${here(t, x)}: the \`open\` href ${JSON.stringify(o.href)} is not a path on this site (it starts with a single "/")`);
      }
    }
  }
}

const accounts = accountsOn();
const read = (part) => readFileSync(resolve(PARTS, part), "utf8");

/* The headings of a part as /guide/ has them: the games part makes one
   heading for each game (### {{ g.title }}), so those are read from
   the games' own data. */
function headsOfPart(part) {
  const src = forThisBuild(read(part), accounts, true);
  const out = [];
  for (const h of headingsOf(src)) {
    if (/\{\{/.test(h.q)) {
      if (h.q !== "{{ g.title }}") throw new Error(`guideWiki: ${part} has a heading with a variable, "${h.q}", that this file does not know how to read`);
      for (const g of games) out.push({ q: g.title, anchor: slugify(g.title), level: h.level });
    } else out.push(h);
  }
  return out;
}

/* Any other id a part writes by hand (an element that is not a heading). */
const explicitIds = (part) => [...forThisBuild(read(part), accounts, true).matchAll(/\bid="([^"{}]+)"/g)].map((m) => m[1]);

/* The first sentence of a part's opening paragraph, for the page's
   description. Only a plain paragraph counts; a part that opens with
   anything else gets its topic's line. */
function opening(part) {
  const src = forThisBuild(read(part), accounts, true).split("\n");
  let i = src.findIndex((l) => /^(#{2,3} |<h[23]\b)/.test(l));
  for (i = i + 1; i < src.length; i++) {
    const l = src[i].trim();
    if (!l) continue;
    if (/^(#{1,6} |<h[1-6]\b)/.test(l)) return "";
    if (/^(<|[-*+] |\d+\. |\||!|\{)/.test(l)) return "";
    const para = [];
    for (; i < src.length && src[i].trim() && !/^(#{1,6} |<)/.test(src[i].trim()); i++) para.push(src[i].trim());
    const text = para.join(" ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ").trim();
    if (/[{}]/.test(text)) return "";
    /* The first sentence, and the second with it when the first alone is
       too short for a search result (the search audit, December 16, 2026)
       and both fit. */
    const sentences = [...text.matchAll(/(.+?[.?!])(?:\s+|$)/g)].map((x) => x[1]);
    if (!sentences.length) return "";
    const two = sentences.length > 1 ? `${sentences[0]} ${sentences[1]}` : "";
    return sentences[0].length < DESCRIPTION_MIN && two && two.length <= DESCRIPTION_MAX ? two : sentences[0];
  }
  return "";
}

/* 70 since the search audit of December 16, 2026 (check-page-meta): a
   shorter description gives a search result too little to show. */
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 155;
const TITLE_MAX = 45;

/* An article marked `help` (Ask the guide, Talk with the founder) is in
   the build only while the guide is shown (src/_data/site.js, help; put
   away on December 15, 2026). */
const shown = (x) => (accounts || !x.accounts) && helpShows(x, accounts);
const topics = [];
const articles = [];
const idMap = {};

for (const t of TOPICS) {
  if (!shown(t)) continue;
  const topic = { id: t.id, title: t.title, line: t.line, url: `/guide/topics/${t.id}/`, groups: [], articles: [] };
  for (const g of t.groups) {
    const group = { title: g.title, articles: [] };
    for (const x of g.articles) {
      if (!shown(x)) continue;
      const heads = headsOfPart(x.part);
      if (!heads.length) throw new Error(`guideWiki: ${x.part} has no heading`);
      const url = `/guide/${x.slug}/`;
      const [first, ...inner] = heads;
      const ids = [...heads.map((h) => h.anchor), ...explicitIds(x.part)];
      const o = opening(x.part);
      const fits = (s) => s && s.length >= DESCRIPTION_MIN && s.length <= DESCRIPTION_MAX && /\.$/.test(s);
      const article = {
        slug: x.slug, title: x.title, part: x.part, url,
        topic: { id: t.id, title: t.title, url: topic.url },
        group: g.title,
        summary: x.summary || "",
        asks: x.asks || [],
        covers: x.covers || [],
        also: x.also || [],
        open: x.open || [],
        first: first.anchor,
        sections: inner.length,
        ids: [...new Set(ids)],
        heads: inner,
        description: fits(o) ? o : `${x.title}, in the guide to GuerillaType: ${t.line.charAt(0).toLowerCase()}${t.line.slice(1)}`,
        metaTitle: `${x.title} in the guide`.length <= TITLE_MAX ? `${x.title} in the guide` : x.title,
      };
      /* The first heading is the page itself; every other id is a place in it. */
      for (const id of article.ids) {
        if (id in idMap && idMap[id] !== (id === first.anchor ? url : `${url}#${id}`)) throw new Error(`guideWiki: the id "${id}" is in two parts (${idMap[id]} and ${url})`);
        idMap[id] = id === first.anchor ? url : `${url}#${id}`;
      }
      group.articles.push(article);
      topic.articles.push(article);
      articles.push(article);
    }
    if (group.articles.length) topic.groups.push(group);
  }
  if (topic.articles.length) topics.push(topic);
}

/* The other articles of an article's topic, in the topic's order: what
   the page offers after its words. */
/* See also: an article's own `also`, in order, then the articles that name
   it, in map order; no repeats, only articles of this build, eight at most.
   When there is one, it takes the place of "More in <topic>". */
{
  const by = new Map(articles.map((x) => [x.slug, x]));
  for (const x of articles) {
    const list = [];
    const add = (y) => { if (y && y !== x && !list.includes(y)) list.push(y); };
    for (const s of x.also) add(by.get(s));
    for (const y of articles) if (y.also.includes(x.slug)) add(y);
    x.seeAlso = list.slice(0, 8).map((y) => ({ title: y.title, url: y.url }));
  }
}

for (const t of topics) for (const x of t.articles) x.more = t.articles.filter((y) => y !== x).map((y) => ({ title: y.title, url: y.url }));

/* The A to Z: a leading "The ", "A " or "An " is passed over, and a
   title that starts with a digit is filed under "0 to 9". */
const sortKey = (title) => title.replace(/^(the|a|an)\s+/i, "");
const letterOf = (title) => {
  const c = sortKey(title).charAt(0).toUpperCase();
  return /[0-9]/.test(c) ? "0 to 9" : c;
};
const byLetter = [];
for (const x of [...articles].sort((p, q) => sortKey(p.title).localeCompare(sortKey(q.title), "en", { sensitivity: "base", numeric: true }))) {
  const key = letterOf(x.title);
  let bucket = byLetter.find((b) => b.key === key);
  if (!bucket) byLetter.push(bucket = { key, label: key, id: `letter-${key === "0 to 9" ? "0-9" : key.toLowerCase()}`, articles: [] });
  bucket.articles.push(x);
}
byLetter.sort((p, q) => (p.key === "0 to 9" ? -1 : q.key === "0 to 9" ? 1 : p.key.localeCompare(q.key)));

/* The ids the guide had on 13 November 2026, and the ones renamed since:
   an old id leads to the id it names (an id still on the page leads to
   itself). */
const kept = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "scripts", "lib", "anchors", "guide-ids.json"), "utf8"));
const aliases = kept.aliases || {};
const hrefOf = (id) => idMap[id] || (Object.hasOwn(aliases, id) && idMap[aliases[id]]) || null;

/* The forwarding table: every id kept for this build (and every alias),
   with the address it now has. The pages themselves are checked by
   scripts/check-anchors.mjs; an id with no address is left out here and
   fails there. */
const moved = {};
for (const id of [...kept.ids, ...(accounts ? kept.accountsOn : kept.accountsOff), ...Object.keys(aliases)]) {
  const to = hrefOf(id);
  if (!to) continue;
  const m = /^\/guide\/([\w-]+)\/(?:#([\w-]+))?$/.exec(to);
  moved[id] = m[2] ? `${m[1]}#${m[2] === id ? "" : m[2]}` : m[1];
}

/* A heading's words as a reader sees them, for the search's rows. */
const plainWords = (q) => q.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();

/* /data/guide/find.json: an entry for each article, and one for each of
   its headings (the search on the front page, src/assets/js/guide-find.js). */
const finds = [];
for (const x of articles) {
  finds.push({ title: x.title, url: x.url, section: x.topic.title, sub: "Guide" });
  for (const h of x.heads) finds.push({ title: plainWords(h.q), url: `${x.url}#${h.anchor}`, section: x.title, sub: "Guide", w: 0.8 });
}

export default { topics, articles, byLetter, idMap, aliases, hrefOf, moved, finds };
