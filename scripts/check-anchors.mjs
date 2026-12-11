#!/usr/bin/env node
/* check-anchors: every address into Settings and the guide stays alive.

   A link to a setting is /settings/#<an element's id>, and a link into
   the guide was /guide/#<a heading's id>. The menus, the search, the
   command line, other pages, the guide itself and people's bookmarks
   hold such addresses. Since release 421 the guide's words are in its
   articles (/guide/<article>/), the whole guide on one page is
   /guide/all/, and /guide/ is its front page, which sends an old
   /guide/#<id> to the article that holds the id. Both pages were
   reworked by several people at once, so the ids they had on 13
   November 2026 are kept:

     scripts/lib/anchors/settings-ids.json   every element id inside
                                             <main> on /settings/
     scripts/lib/anchors/guide-ids.json      the id of every heading (h2
                                             and h3) in the guide's text,
                                             read from /guide/all/

   Each file has "ids" (on the page in both builds), "accountsOn" and
   "accountsOff" (on the page in that build only), and "aliases".

   What must hold, for the build in _site:
     A. The lists and the built pages are read (floors, so a reader that
        reads nothing cannot pass), and auto-toc.js still makes a
        heading's id by the rule this gate uses.
     B. Every id in a list is on its built page, or it is a key in that
        file's "aliases" and the id it names is on the page. An alias
        says: this id is gone, and its address now leads to that one.
        The page's script has to make it so; the gate checks only that
        the new id exists, and that an alias is for an id in the list.
        For the guide the page is /guide/all/, where every heading is.
        And each id kept for the guide (an alias too) is in the table
        on the front page, /guide/ (the script#guide-moved JSON), which
        is how an old /guide/#<id> finds its article: the address the
        table gives is a built page, and has the id on it, or, for the
        article's own first heading, is the article's page.

   So an id may be renamed or dropped only with an alias, and the alias
   is where the next person learns that the old address must still work.

     C. Stats (release 255): the ids of the parts that merged into
        others (Recent runs, the Records timeline, Keys at a glance,
        the character report's heading, the lesson chart) are each
        named in data-alias by the part that took their place, and no
        element has them as its own id. stats/views.js, panels.js and
        the page's first-paint script go to that part.

   The ids outside <main> (the header, the menus, the bottom bar) are
   the site's frame, the same on every page, and nobody links to them
   on Settings; they are not kept. A guide heading with no id of its own
   gets one from its words when the page loads (auto-toc.js, slugify):
   the gate works that id out the same way, as src/_data/faqIndex.js
   does at build time.

   Usage: node scripts/check-anchors.mjs          after a build; Node only
          SITE=<folder> node scripts/check-anchors.mjs     another build
          node scripts/check-anchors.mjs --add <off> <on>
              adds to the lists every id on those two builds (accounts
              off, accounts on) that they lack. Nothing is ever taken
              out, and the aliases are left alone. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { parse } from "./lib/command-index.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LISTS = join(ROOT, "scripts", "lib", "anchors");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 600) : ""}`);
}

/* ── reading a built page ─────────────────────────────────────────── */
function* inside(node) {
  for (const k of node.kids) if (typeof k !== "string") { yield k; yield* inside(k); }
}
const words = (n) => n.kids.map((k) => (typeof k === "string" ? k : words(k))).join("");
const hasClass = (n, c) => (" " + (n.attrs.class || "") + " ").includes(" " + c + " ");
const within = (n, test) => { for (let x = n; x; x = x.parent) if (test(x)) return true; return false; };
/* auto-toc.js, slugify(): change both together, or every link into the
   guide breaks. */
const slugify = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

const PAGES = [
  {
    /* Since release 128 Settings is /settings/, the list of its groups,
       and a page for each group, /settings/<group>/: an id is kept when
       it is on any of them, since /settings/#<id> is sent on to the page
       that holds it (src/settings.njk). */
    name: "Settings", file: "settings-ids.json", path: "settings/index.html", also: "settings", floor: 700,
    what: "Every element id inside <main> on the built /settings/ page, as it stood on 13 November 2026 (scripts/check-anchors.mjs). An id that leaves the page is listed under aliases, with the id its address now leads to.",
    /* Every element inside <main> that has an id. */
    ids(root) {
      const main = [...inside(root)].find((n) => n.tag === "main");
      return main ? [...inside(main)].filter((n) => n.attrs.id).map((n) => n.attrs.id) : [];
    },
  },
  {
    name: "the guide", file: "guide-ids.json", path: "guide/all/index.html", floor: 100,
    what: "The id of every heading (h2 and h3) in the text of the built /guide/all/ page (until release 421 the text of /guide/), as it stood on 13 November 2026 (scripts/check-anchors.mjs): its own id, or the one auto-toc.js makes from its words. An id that leaves the page is listed under aliases, with the id its address now leads to.",
    /* The headings auto-toc.js lists, with the ids it leaves them. */
    ids(root) {
      const body = [...inside(root)].find((n) => hasClass(n, "article-body") || "data-toc-root" in n.attrs);
      if (!body) return [];
      const heads = [...inside(body)].filter((n) => (n.tag === "h2" || n.tag === "h3") && words(n).trim()
        && !within(n, (x) => "data-toc-skip" in x.attrs || x.attrs["aria-hidden"] === "true" || hasClass(x, "print-only")));
      return heads.map((h, i) => h.attrs.id || slugify(words(h)) || `s-${i}`);
    },
  },
];

function read(site, page) {
  const file = join(site, page.path);
  if (!existsSync(file)) return null;
  const root = parse(readFileSync(file, "utf8"));
  /* The build says whether accounts are on through the API tag in its head. */
  const accounts = [...inside(root)].some((n) => n.tag === "meta" && n.attrs.name === "gt-api");
  const ids = page.ids(root);
  /* The pages in the folders beside it (Settings' group pages). */
  if (page.also) {
    const dir = join(site, page.also);
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      const f = join(dir, d.name, "index.html");
      if (d.isDirectory() && existsSync(f)) ids.push(...page.ids(parse(readFileSync(f, "utf8"))));
    }
  }
  return { ids: [...new Set(ids)], accounts };
}
const load = (page) => {
  const f = join(LISTS, page.file);
  const empty = { page: "/" + page.path.replace(/index\.html$/, ""), what: page.what, ids: [], accountsOn: [], accountsOff: [], aliases: {} };
  return existsSync(f) ? { ...empty, ...JSON.parse(readFileSync(f, "utf8")) } : empty;
};

/* ── --add: put the ids of two builds into the lists ──────────────── */
const add = process.argv.indexOf("--add");
if (add !== -1) {
  const [off, on] = [process.argv[add + 1], process.argv[add + 2]].map((p) => p && resolve(p));
  if (!off || !on) { console.error("check-anchors: --add needs two built sites: accounts off, then accounts on."); process.exit(2); }
  mkdirSync(LISTS, { recursive: true });
  for (const page of PAGES) {
    const a = read(off, page), b = read(on, page);
    if (!a || !b || a.accounts || !b.accounts) { console.error(`check-anchors: ${page.path} must be in both builds, the first with accounts off and the second with accounts on.`); process.exit(2); }
    const list = load(page);
    const known = new Set([...list.ids, ...list.accountsOn, ...list.accountsOff]);
    const before = known.size;
    const inOn = new Set(b.ids), inOff = new Set(a.ids);
    for (const id of a.ids) if (!known.has(id)) { (inOn.has(id) ? list.ids : list.accountsOff).push(id); known.add(id); }
    for (const id of b.ids) if (!known.has(id)) { (inOff.has(id) ? list.ids : list.accountsOn).push(id); known.add(id); }
    writeFileSync(join(LISTS, page.file), JSON.stringify(list, null, 1) + "\n");
    console.log(`${page.file}: ${known.size - before} ids added; ${list.ids.length} in both builds, ${list.accountsOn.length} with accounts on only, ${list.accountsOff.length} with accounts off only`);
  }
  process.exit(0);
}

/* ── the gate ─────────────────────────────────────────────────────── */
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const few = (a) => a.slice(0, 12).join(", ") + (a.length > 12 ? ` (+${a.length - 12})` : "");

console.log("\nA. the lists and the built pages");
const work = [];
for (const page of PAGES) {
  const list = load(page);
  const built = read(SITE, page);
  const kept = list.ids.length + list.accountsOn.length + list.accountsOff.length;
  chk(list.ids.length >= page.floor, `the list for ${page.name} is read (${list.ids.length} ids, ${list.accountsOn.length} more with accounts on, ${list.accountsOff.length} with accounts off)`);
  chk(new Set([...list.ids, ...list.accountsOn, ...list.accountsOff]).size === kept, `and names no id twice`);
  chk(!!built && built.ids.length >= page.floor, `the built page is read (${built ? `${built.ids.length} ids, accounts ${built.accounts ? "on" : "off"}` : `no ${page.path} in ${SITE}: build the site first`})`);
  if (built) work.push({ page, list, built });
}
const toc = readFileSync(join(ROOT, "src", "assets", "js", "auto-toc.js"), "utf8");
chk(toc.includes(`return String(s || "").toLowerCase().replace(/[^\\w\\s-]/g, "").trim().replace(/\\s+/g, "-");`) && toc.includes("if (!h.id) h.id = slugify(h.textContent) || `s-${i}`;"),
  "auto-toc.js still makes a heading's id the way this gate works it out");

/* The guide follows its aliases in the browser (auto-toc.js) from
   util/guide-aliases.js, which must say what the list says. */
{
  const { GUIDE_ALIASES } = await import("../src/assets/js/util/guide-aliases.js");
  const list = load(PAGES[1]).aliases;
  const same = JSON.stringify(Object.entries(GUIDE_ALIASES).sort()) === JSON.stringify(Object.entries(list).sort());
  chk(same && /GUIDE_ALIASES/.test(toc), "the guide's aliases in util/guide-aliases.js, which auto-toc.js follows, are the list's", same ? `${Object.keys(list).length} aliases` : "they differ");
}

console.log("\nB. every id kept is on its page, or has an alias that is");
for (const { page, list, built } of work) {
  const here = new Set(built.ids);
  const want = [...list.ids, ...(built.accounts ? list.accountsOn : list.accountsOff)];
  const gone = [], astray = [];
  let byAlias = 0;
  for (const id of want) {
    if (here.has(id)) continue;
    if (!Object.hasOwn(list.aliases, id)) gone.push(id);
    else if (here.has(list.aliases[id])) byAlias++;
    else astray.push(`${id} to ${list.aliases[id]}`);
  }
  chk(gone.length === 0, `${page.name}: each of the ${want.length} ids kept for this build is on the page${byAlias ? `, ${byAlias} through an alias` : ""}`,
    gone.length ? `gone: ${few(gone)}. Put the id back, or list it under "aliases" in scripts/lib/anchors/${page.file} with the id its address now leads to.` : "");
  chk(astray.length === 0, `${page.name}: every alias leads to an id on the page`, few(astray));
  const kept = new Set([...list.ids, ...list.accountsOn, ...list.accountsOff]);
  const stray = Object.keys(list.aliases).filter((id) => !kept.has(id));
  chk(stray.length === 0, `${page.name}: every alias is for an id in the list`, few(stray));
}

console.log("\nB2. every guide id kept is in the front page's table, and the table's address has it");
{
  const guide = work.find((w) => w.page.file === "guide-ids.json");
  const front = join(SITE, "guide", "index.html");
  if (!guide || !existsSync(front)) chk(false, "the guide's front page is read", `no guide/index.html in ${SITE}: build the site first`);
  else {
    const root = parse(readFileSync(front, "utf8"));
    const tag = [...inside(root)].find((n) => n.tag === "script" && n.attrs.id === "guide-moved");
    let table = null;
    try { table = JSON.parse(words(tag)); } catch { /* reported below */ }
    chk(!!table && typeof table === "object", "the front page carries its table of old addresses (script#guide-moved)");
    if (table) {
      const { list, built } = guide;
      const want = [...list.ids, ...(built.accounts ? list.accountsOn : list.accountsOff)];
      const missing = want.filter((id) => !Object.hasOwn(table, id));
      chk(missing.length === 0, `each of the ${want.length} ids kept for this build is in the table (${Object.keys(table).length} entries)`, few(missing));
      /* The table's short form (src/_data/guideWiki.js, moved): "slug" is
         the article's page, "slug#" the id itself in it, "slug#other" an
         id the old one now leads to. */
      const pageIds = new Map();
      const idsOn = (slug) => {
        if (pageIds.has(slug)) return pageIds.get(slug);
        const file = join(SITE, "guide", slug, "index.html");
        let ids = null;
        if (existsSync(file)) {
          const r = parse(readFileSync(file, "utf8"));
          const main = [...inside(r)].find((n) => n.tag === "main") || r;
          ids = new Set();
          for (const n of inside(main)) {
            if (n.attrs.id) ids.add(n.attrs.id);
            if ((n.tag === "h2" || n.tag === "h3") && words(n).trim()) ids.add(slugify(words(n)));
          }
        }
        pageIds.set(slug, ids);
        return ids;
      };
      const nowhere = [];
      for (const id of want) {
        const v = table[id];
        if (typeof v !== "string") continue;
        const [slug, hash] = v.split("#");
        const ids = idsOn(slug);
        const at = hash === undefined ? "" : hash === "" ? id : hash;
        if (!ids) nowhere.push(`${id} to /guide/${slug}/, which is not built`);
        else if (at && !ids.has(at)) nowhere.push(`${id} to /guide/${slug}/#${at}, which is not on that page`);
      }
      chk(nowhere.length === 0, "every address in the table is a built article, with the id on it (or, for an article's first heading, the article's page)", few(nowhere));
      const stray = Object.keys(table).filter((id) => !list.ids.includes(id) && !list.accountsOn.includes(id) && !list.accountsOff.includes(id) && !Object.hasOwn(list.aliases, id));
      chk(stray.length === 0, "the table holds only ids the list keeps, or their aliases", few(stray));
    }
  }
}

console.log("\nC. Stats: the ids of merged parts lead to the parts that took their place");
{
  /* Each retired id, and the id of the element that must list it in
     data-alias. */
  const STATS_RETIRED = {
    "recent-runs": "history-section", "recent-runs-title": "history-section", "sessions-list": "history-section",
    "records": "personal-bests", "timeline-of-records": "personal-bests", "records-list": "personal-bests",
    "keys-at-a-glance": "heatmap", "keys-at-a-glance-title": "heatmap", "key-strip-host": "heatmap",
    "character-report-title": "character-report", "lesson-trends-svg": "lesson-trends",
  };
  const file = join(SITE, "stats", "index.html");
  if (!existsSync(file)) chk(false, "the built Stats page is read", `no stats/index.html in ${SITE}: build the site first`);
  else {
    const all = [...inside(parse(readFileSync(file, "utf8")))];
    const ids = new Set(all.map((n) => n.attrs.id).filter(Boolean));
    const holder = (id) => all.find((n) => String(n.attrs["data-alias"] || "").split(/\s+/).includes(id));
    const wrong = Object.entries(STATS_RETIRED).filter(([id, to]) => { const h = holder(id); return !h || h.attrs.id !== to || ids.has(id); });
    chk(wrong.length === 0, `each of the ${Object.keys(STATS_RETIRED).length} retired Stats ids is an alias on the part that took its place, and no element's own id`, few(wrong.map(([id, to]) => `${id} (want data-alias on #${to})`)));
    const views = await readFile(join(ROOT, "src", "assets", "js", "stats", "views.js"), "utf8");
    const panels = await readFile(join(ROOT, "src", "assets", "js", "panels.js"), "utf8");
    const tpl = await readFile(join(ROOT, "src", "stats.njk"), "utf8");
    chk(/data-alias~=/.test(views) && /data-alias~=/.test(panels) && /data-alias~=/.test(tpl), "stats/views.js, panels.js and the first-paint script in stats.njk all follow data-alias");
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
