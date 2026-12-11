/* The guide as a set of pages (plans/guide-wiki.md, sections 2 and 5):
   twelve topics, and under them one article for each part of the guide.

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
import games from "./games.js";

const PARTS = resolve(dirname(fileURLToPath(import.meta.url)), "..", "_includes", "partials", "guide");

/* [slug, part file (the slug and ".md" when left out), title (the part's
   own first heading when left out), accounts] */
const a = (slug, part, title, accounts) => ({ slug, part: part || `${slug}.md`, title, accounts: !!accounts });

const TOPICS = [
  { id: "start-here", title: "Start here", line: "The first ten minutes, and what the site is.", groups: [
    { title: "First steps", articles: [a("quick-start", 0, "Quick start"), a("new-to-touch-typing", 0, "New to touch typing"), a("where-to-go-next", 0, "Where to go next")] },
    { title: "About the site", articles: [a("about", 0, "About this site")] },
  ] },
  { id: "typing-tests", title: "Typing tests", line: "The test on the first page, and what follows a run.", groups: [
    { title: "The test", articles: [a("practice-modes", 0, "Practice modes"), a("sharing-a-run", 0, "Sharing a run"), a("tags-pins-and-favorites", "tags-presets-and-favorites.md", "Tags, pins and favorites")] },
  ] },
  { id: "rules-and-modifiers", title: "Rules and modifiers", line: "How strict a test is, and the twists you can add to it.", groups: [
    { title: "Rules and modifiers", articles: [a("test-behavior", 0, "Test behavior"), a("test-modifiers", 0, "Test modifiers")] },
  ] },
  { id: "more-ways-to-practice", title: "More ways to practice", line: "Every mode beyond the plain test.", groups: [
    { title: "Modes", articles: [a("dictation", 0, "Dictation"), a("dispatcher", 0, "Dispatcher"), a("more-modes", 0, "More modes"), a("endless-runs", 0, "Endless runs"), a("endurance", 0, "Endurance")] },
  ] },
  { id: "lessons-drills-and-challenges", title: "Lessons, drills, and challenges", line: "The course, and the short work around it.", groups: [
    { title: "Learn", articles: [a("lessons", 0, "Lessons"), a("drills", 0, "Drills"), a("challenges", 0, "Challenges")] },
  ] },
  { id: "games", title: "Games", line: "The typing games, and why they are here.", groups: [
    { title: "Games", articles: [a("games", 0, "Games")] },
  ] },
  { id: "library-and-reading", title: "Library and reading", line: "Books and every other text to type or read.", groups: [
    { title: "Long texts", articles: [a("library", 0, "Library"), a("plays", 0, "Plays"), a("short-stories", 0, "Short stories"), a("speeches", 0, "Speeches"), a("wikipedia", 0, "Wikipedia"), a("1911-encyclopedia", "encyclopedia.md", "The 1911 encyclopedia")] },
    { title: "Short texts", articles: [a("quotes-idioms-parables-and-poems", 0, "Quotes, idioms, parables, and poems"), a("songs", 0, "Songs"), a("rhymes-and-tongue-twisters", 0, "Rhymes and tongue twisters"), a("self-talk", 0, "Self-talk"), a("facts", 0, "Facts")] },
    { title: "Reading", articles: [a("reading", 0, "Reading")] },
    { title: "Your own", articles: [a("your-texts", 0, "Your texts"), a("completion-tracking-and-reset", 0, "Completion tracking and reset")] },
  ] },
  { id: "progress-and-rewards", title: "Progress and rewards", line: "What practice earns, and where it shows.", groups: [
    { title: "Levels", articles: [a("xp-and-levels", 0, "XP and levels"), a("service", 0, "Service")] },
    { title: "Missions and coins", articles: [a("missions", 0, "Missions"), a("guerillacoin", "supply-depot.md", "GuerillaCoin")] },
  ] },
  { id: "stats", title: "Stats", line: "Every report on the Stats page, and how to read it.", groups: [
    { title: "Stats", articles: [a("stats", 0, "Stats")] },
  ] },
  { id: "settings", title: "Settings", line: "Every setting, group by group.", groups: [
    { title: "Settings", articles: [a("settings", 0, "Settings")] },
  ] },
  { id: "compete-and-people", title: "Compete and people", accounts: true, line: "Boards, duels, friends, and camps.", groups: [
    { title: "Accounts", articles: [a("accounts", "accounts-leaderboards-and-public-profiles.md", "Accounts, leaderboards and public profiles", true)] },
  ] },
  { id: "your-data-and-help", title: "Your data and help", line: "Profiles, privacy, devices, and where to ask.", groups: [
    { title: "Your data", articles: [a("profiles", 0, "Profiles"), a("privacy", 0, "Privacy")] },
    { title: "Devices", articles: [a("mobile", 0, "Mobile"), a("offline-and-installing", 0, "Offline and installing"), a("fullscreen", 0, "Fullscreen")] },
    { title: "Finding things", articles: [a("search", 0, "Search"), a("keyboard-shortcuts", 0, "Keyboard shortcuts")] },
    { title: "Help", articles: [a("contact-and-suggestions", 0, "Contact and suggestions"), a("ask-the-guide", 0, "Ask the guide", true), a("troubleshooting", 0, "Troubleshooting"), a("faq", 0, "Questions and answers")] },
  ] },
];

/* ---- every part, once */
{
  const files = readdirSync(PARTS).filter((f) => f.endsWith(".md")).sort();
  const seen = new Map();
  for (const t of TOPICS) for (const g of t.groups) for (const x of g.articles) {
    if (!existsSync(resolve(PARTS, x.part))) throw new Error(`guideWiki: the article "${x.slug}" names ${x.part}, which is not in partials/guide/`);
    if (seen.has(x.part)) throw new Error(`guideWiki: ${x.part} is named twice, by "${seen.get(x.part)}" and "${x.slug}"`);
    seen.set(x.part, x.slug);
  }
  const loose = files.filter((f) => !seen.has(f));
  if (loose.length) throw new Error(`guideWiki: ${loose.join(", ")} in partials/guide/ ${loose.length === 1 ? "is" : "are"} in no article; add ${loose.length === 1 ? "it" : "them"} to src/_data/guideWiki.js`);
  const slugs = new Set();
  for (const t of TOPICS) for (const g of t.groups) for (const x of g.articles) {
    if (slugs.has(x.slug)) throw new Error(`guideWiki: the address /guide/${x.slug}/ is used twice`);
    slugs.add(x.slug);
  }
  const reserved = ["topics", "a-z"];
  for (const s of slugs) if (reserved.includes(s)) throw new Error(`guideWiki: "${s}" is an address of the topics pages`);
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
    const m = /^(.+?[.?!])(?:\s|$)/.exec(text);
    return m ? m[1] : "";
  }
  return "";
}

const DESCRIPTION_MIN = 40;
const DESCRIPTION_MAX = 155;
const TITLE_MAX = 45;

const shown = (x) => accounts || !x.accounts;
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
        first: first.anchor,
        sections: inner.length,
        ids: [...new Set(ids)],
        heads: inner,
        description: fits(o) ? o : `${x.title}, in the guide: ${t.line.charAt(0).toLowerCase()}${t.line.slice(1)}`,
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
