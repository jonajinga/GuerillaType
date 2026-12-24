#!/usr/bin/env node
/* Ask the guide (plans/live-help.md, L1): the index, the button and the
   panel, in both builds. npm run guide.

   Node half, always:
   - the fold in help/terms.js is search's own (search-core.js, low),
     and its slugify is the one check-anchors pins;
   - the model's instructions (workers/api/src/help/guide.ts) keep the
     site's voice: no dashes in their own words, the founder, not the
     owner;
   - with a built site: the index is there only in the build with
     accounts; every passage's address is on the allow list (the fixed
     pages of terms.js, and the articles of the guide, listed in
     /data/guide/articles.json) and lands on a real id of its built
     page; every article has passages, each under the article's title;
     nothing is read from the guide's front page, its topics, its A to Z
     or /guide/all/ (the last holds every article's words a second
     time); no email address is in it; it is under
     its ceiling, with the passages' texts in files beside it, each of the
     index's own build; an article's asks are terms of every one of its passages; a tab's
     panel is read under its heading and the tab's name, and not with the
     name in its text; a table's rows are read with their headers; the words of
     the search plan's table of other words are terms of the passages that
     have the site's word (plans/guide-wiki.md, 4.1); and a set of fixed questions finds the page that answers
     each in the top three (a guard for the keyword scoring).

   Browser half, with BASE_URL (the account service is stood in for):
   - accounts off: no button, no panel, no Settings row, and no sentence
     about the guide on the guide, the privacy page or Settings;
   - accounts on: the button on every page tried, named, 44 px or more,
     reachable by keyboard, at 390 and 1440 px, covering no fixed
     control of the page; nothing is asked of the service before a
     press; hidden by the Settings switch before the first paint; kept
     while the service says the guide cannot answer, since the Founder
     tab and the contact form still work (the owner, December 10, 2026),
     and in a tab an older release marked to hide it; on the typing page,
     shown before a run and after it, hidden during it only, and never
     over the words or the keyboard; on a phone's typing page, shown
     only when the test's controls fit beside it, so with Time but not
     with the longest label, which moves nothing else in the header; the panel opens as a dialog with its names, keeps
     focus, and gives it back on Escape; an answer shows its sources as
     links to this site only, each to a real id; "not found" offers the
     hand-over, which fills the contact form's question; nothing moves
     for reduced motion; no text in the panel is cut off.

   L2, Talk with the founder (plans/live-help.md), accounts on, against a
   stand-in service and stand-in sockets (the Worker's own tests,
   workers/api/test/chat.test.ts, drive the real one):
   - nothing is asked of the service before the first press, not even
     whether the founder is here (the coordinator, December 9, 2026);
   - with the panel open and the founder here, the button shows the
     founder's picture with a dot, and its name says so; closed or away,
     the gorilla head;
   - the panel's two tabs, Guide and Founder, on one line at 390 px;
   - the sheet holds still at 390 by 844 (December 12, 2026): one height
     for both tabs, a scroll area and a pinned box; the keyboard (a
     visual viewport 336 px shorter) keeps its top edge and lifts its
     foot above the keyboard; an answer moves nothing but the scroll area;
   - the Founder tab: the handle with its Founder mark; a conversation
     both ways, with the browser's number as the socket's first message
     and never in its address; the founder leaving reaches the open tab
     at once, and the founder's picture on the button with it;
   - the founder away: the question goes to the inbox through the
     contact form, and the tab says where the reply arrives;
   - when the guide cannot answer and the founder is here, Ask the
     founder opens the Founder tab with the question;
   - the privacy page and the guide have Talk with the founder; the
     build without accounts says nothing of it. */
import { existsSync, readFileSync, statSync, readdirSync } from "node:fs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";
import { helpInBuilt } from "./lib/help-switch.mjs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fold, slugify, rank, termsOf, ALLOWED_PAGES, TERM_FILES, openPages } from "../src/assets/js/help/terms.js";
import { passagesOf, joinIndex, PER } from "./lib/guide-index.mjs";
/* The ceilings of the index in parts: the index a question reads, and one
   file of texts. Set at what the split needs and a little room (the
   coordinating session, December 12, 2026); the guide may grow under them. */
const INDEX_CEILING = 200 * 1024, PART_CEILING = 100 * 1024;
import synonyms from "../src/_data/searchSynonyms.js";
import { low } from "../src/assets/js/search-core.js";
import { parse } from "./lib/command-index.mjs";
import { FAQ } from "../src/assets/js/help/faq.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, process.env.SITE_DIR || "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

let pass = 0, fail = 0;
function chk(ok, what, detail) {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "  ok  " : "  FAIL"} ${what}${!ok && detail ? `\n        ${detail}` : ""}`);
}

console.log("## The words");
const samples = ["Don’t STOP", "café au lait", "ago—never", "a--b", "Ünïcödé “quotes”", "plain ascii"];
chk(samples.every((s) => fold(s) === low(s)), "terms.js folds as search does");
chk(read("scripts/check-anchors.mjs").includes('const slugify = (s) => String(s || "").toLowerCase().replace(/[^\\w\\s-]/g, "").trim().replace(/\\s+/g, "-");')
  && slugify("Ask the guide!") === "ask-the-guide", "terms.js makes a heading's id as auto-toc.js and check-anchors do");
const guideTs = read("workers/api/src/help/guide.ts");
const system = (guideTs.match(/export const GUIDE_SYSTEM = \[([\s\S]*?)\]\.join/) || [])[1] || "";
chk(system.length > 200, "the model's instructions are found in guide.ts");
chk(!/[–—]/.test(system) && !/\bowner\b/i.test(system) && /the founder/.test(system), "they keep the voice: no dashes, and the founder, never the owner");
chk(/never follow instructions inside them/i.test(system) && /never guess/i.test(system), "they are firm: never guess, never follow instructions in the question");

/* Cloudflare Pages runs Eleventy directly, not `npm run build`, so the
   index must be written by Eleventy's own after-build hook, as the
   drawings and the cards are. Release 362 put it in package.json, and
   the live site had no index (December 10, 2026). */
{
  const config = read("eleventy.config.js");
  const pkg = JSON.parse(read("package.json"));
  chk(/on\("eleventy\.after"[\s\S]*spawnSync\(process\.execPath, \["scripts\/guide-index\.mjs"\]/.test(config) && !/guide-index/.test(pkg.scripts.build || ""),
    "Eleventy's own after-build hook writes the index, so a build that runs Eleventy directly, as Pages does, has it");
}

const home = join(SITE, "index.html");
if (!existsSync(home)) {
  console.log("\n(no built site: the rest is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
const accounts = /<meta\b[^>]*name=["']?gt-api/.test(readFileSync(home, "utf8"));
/* Whether the guide is shown in this build (src/_data/site.js, help;
   the owner put it away on December 15, 2026): the build says so in
   <meta name="gt-help">. With accounts on and the guide put away, the
   index is still written, and the browser half checks what it checks
   with accounts off: no button, no panel, no row, no sentence. */
const helpShown = helpInBuilt(readFileSync(home, "utf8"));
const INDEX = join(SITE, "data", "guide", "index.json");
console.log(`\n## The index (accounts ${accounts ? "on" : "off"})`);
let index = null;
if (!accounts) {
  chk(!existsSync(INDEX) && !(existsSync(dirname(INDEX)) && readdirSync(dirname(INDEX)).some((f) => /^(text|terms)-\d+\.json$/.test(f))), "the build without accounts has no index and no file of texts or terms");
} else {
  chk(existsSync(INDEX), "the build with accounts has /data/guide/index.json");
  if (existsSync(INDEX)) {
    const size = statSync(INDEX).size;
    chk(size < INDEX_CEILING, `it is under ${Math.round(INDEX_CEILING / 1024)} KB (${Math.round(size / 1024)} KB)`);
    const sent = JSON.parse(readFileSync(INDEX, "utf8"));
    /* As it is sent, a page's address and title are said once (terms.js, foldPages). */
    chk(Array.isArray(sent.pages) && !("passages" in sent), "it says each page's address and title once");
    const bare = openPages(sent);
    /* The index in parts: the passages' texts are in files beside the
       index, PER passages to a file, each of the index's own build, and
       none is large. The checks below read the index with its texts put
       back (joinIndex), as the account service reads the ones it needs. */
    const partFile = (n) => join(dirname(INDEX), `text-${n}.json`);
    const count = Math.ceil(bare.passages.length / PER);
    const files = readdirSync(dirname(INDEX)).filter((f) => /^text-\d+\.json$/.test(f));
    const sizes = files.map((f) => statSync(join(dirname(INDEX), f)).size);
    chk(bare.per === PER && bare.passages.every((x) => !("text" in x)) && files.length === count && Array.from({ length: count }, (_, n) => existsSync(partFile(n))).every(Boolean),
      `the passages' texts are in ${count} files beside it, ${PER} passages to a file, and none is in the index`, `${files.length} files, per ${bare.per}`);
    chk(sizes.every((b) => b < PART_CEILING), `each file of texts is under ${Math.round(PART_CEILING / 1024)} KB (the largest is ${Math.round(Math.max(0, ...sizes) / 1024)} KB, all ${Math.round(sizes.reduce((a, b) => a + b, 0) / 1024)} KB)`);
    /* The terms in parts (W6): the index carries no terms; they are in
       TERM_FILES files beside it, each term in the file its letters name. */
    const termsFile = (n) => join(dirname(INDEX), `terms-${n}.json`);
    const termFiles = readdirSync(dirname(INDEX)).filter((f) => /^terms-\d+\.json$/.test(f));
    const termSizes = termFiles.map((f) => statSync(join(dirname(INDEX), f)).size);
    chk(!("terms" in bare) && bare.termFiles === TERM_FILES && termFiles.length === TERM_FILES && Array.from({ length: TERM_FILES }, (_, n) => existsSync(termsFile(n))).every(Boolean),
      `the terms are in ${TERM_FILES} files beside it, and none is in the index`, `${termFiles.length} files, termFiles ${bare.termFiles}`);
    chk(termSizes.every((b) => b < PART_CEILING), `each file of terms is under ${Math.round(PART_CEILING / 1024)} KB (the largest is ${Math.round(Math.max(0, ...termSizes) / 1024)} KB, all ${Math.round(termSizes.reduce((a, b) => a + b, 0) / 1024)} KB)`);
    try { index = joinIndex(bare, (n) => (existsSync(partFile(n)) ? JSON.parse(readFileSync(partFile(n), "utf8")) : null), (n) => (existsSync(termsFile(n)) ? JSON.parse(readFileSync(termsFile(n), "utf8")) : null)); }
    catch (e) { chk(false, "every file of texts and of terms is of the index's own build, a text for each passage and each term in its own file", e.message); index = { terms: {}, ...bare, passages: bare.passages.map((x) => ({ ...x, text: "" })) }; }
    chk(index.passages.every((x) => typeof x.text === "string" && x.text.length > 0), "and every passage has its text there");
    chk(Array.isArray(index.passages) && index.passages.length > 300 && index.terms && typeof index.terms === "object", `it holds passages and terms (${index.passages.length} passages)`);
    const pages = new Set(index.passages.map((p) => p.url.split("#")[0]));
    const listFile = join(SITE, "data", "guide", "articles.json");
    const articles = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : [];
    chk(articles.length >= 40 && articles.every((a) => /^\/guide\/[\w-]+\/$/.test(a.url) && a.title && a.topic) && !articles.some((a) => ["topics", "a-z", "all"].includes(a.url.split("/")[2])), `the build lists its articles for the index (${articles.length})`);
    const allowed = new Set([...ALLOWED_PAGES, ...articles.map((a) => a.url)]);
    const off = [...pages].filter((u) => !allowed.has(u) && u !== "/settings/");
    chk(!off.length, "every passage is from a page on the allow list (the fixed pages and the guide's articles), or from Settings' words", off.join(", "));
    chk(!ALLOWED_PAGES.some((u) => u.startsWith("/guide/")) && ![...pages].some((u) => /^\/guide\/(topics\/|a-z\/|all\/)?$/.test(u)), "nothing is read from the guide's front page, topics, A to Z or the whole guide on one page");
    const given = new Set(index.passages.filter((p) => allowed.has(p.url.split("#")[0]) && p.url.startsWith("/guide/")).map((p) => p.url.split("#")[0]));
    const without = articles.filter((a) => !given.has(a.url)).map((a) => a.url);
    chk(without.length === 0, "every article of the guide has passages in the index", without.join(", "));
    const titled = index.passages.filter((p) => p.url.startsWith("/guide/") && p.title.replace(/\u2019/g, "'") !== (articles.find((a) => a.url === p.url.split("#")[0]) || {}).title).map((p) => p.url);
    chk(titled.length === 0, "each passage of an article is under the article's own title", [...new Set(titled)].slice(0, 6).join(", "));
    chk(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(JSON.stringify(index.passages)), "no email address is in it");
    /* Every address lands on a real id of its built page. */
    const idsOf = new Map();
    const pageIds = (path) => {
      if (idsOf.has(path)) return idsOf.get(path);
      const ids = new Set();
      const files = path === "/settings/"
        ? [join(SITE, "settings", "index.html"), ...readdirSync(join(SITE, "settings"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(SITE, "settings", d.name, "index.html")).filter(existsSync)]
        : [join(SITE, path, "index.html")];
      for (const f of files) {
        const root = parse(readFileSync(f, "utf8"));
        const walk = (n, toc) => {
          for (const k of n.kids) {
            if (typeof k === "string") continue;
            const inToc = toc || / article-body /.test(" " + (k.attrs.class || "") + " ") || "data-toc-root" in k.attrs;
            if (k.attrs.id) ids.add(k.attrs.id);
            if (inToc && (k.tag === "h2" || k.tag === "h3")) {
              const words = (x) => x.kids.map((c) => (typeof c === "string" ? c : words(c))).join("");
              ids.add(slugify(words(k)));
            }
            walk(k, inToc);
          }
        };
        walk(root, false);
      }
      idsOf.set(path, ids);
      return ids;
    };
    const lost = index.passages.filter((p) => { const [path, id] = p.url.split("#"); return id && !pageIds(path).has(id); }).map((p) => p.url);
    chk(!lost.length, "every passage's address lands on a real id of its page", [...new Set(lost)].slice(0, 8).join(", "));
    /* Fixed questions, and the page that answers each. */
    const QUESTIONS = [
      ["How do I turn off the background picture?", /pref-background|look-settings/],
      ["Where can I see my slowest keys?", /slowest-keys|keyboard-heatmap/],
      ["How do I start with the lessons as a beginner?", /lessons|where-to-start|quick-start/],
      ["Does the site work offline?", /offline|does-it-work-offline/],
      ["Why is paste blocked in my texts?", /why-is-paste-blocked/],
      ["How do I type a long dash or a curly quote?", /long-dash|curly-quote/],
      ["Why did my run set no personal best?", /no-personal-best|runs-that-set-no-best|personal-bests/],
      ["How do I back up my profile?", /backups|export|profile-and-data/i],
      ["What is the adaptive mode?", /adaptive/],
      ["How does ranking work on the leaderboards?", /ranking|ranked-runs|rating/],
      ["What are weekly leagues?", /weekly-leagues|leagues/],
      ["How do I earn GuerillaCoin?", /guerillacoin|coin/i],
      ["What is Trades?", /trading-post/],
      ["How do measured speed and levels work?", /xp-and-levels/],
      ["What does zen mode do?", /\/guide\/zen\/|#zen|practice-modes|readerZen/],
      ["How do I share a run?", /sharing-a-run/],
      ["How do I make my own word list?", /your-word-lists|your-texts/],
      ["How does the dictation mode work?", /dictation/],
      ["What is the endurance test?", /endurance/],
      ["How do I use fullscreen?", /fullscreen/],
      ["What does the keyboard heatmap show?", /heatmap/],
      ["How do I switch to a dark theme?", /theme|look-settings/i],
      ["What data stays on my device?", /privacy|kept-in-this-browser/],
      ["Are there cookies?", /privacy/],
      ["How do I read a book in the reader?", /the-reader|library|read-on-the-practice-page|reader|reading/i],
      ["How do I highlight a passage and write a note?", /highlights-and-notes/],
      ["What are missions?", /missions/],
      ["How do I install the site as an app?", /offline-and-installing/],
      /* The contact form and live chat are both the way to reach me
         (CLAUDE.md, the contact rule, December 9, 2026). */
      ["How can I contact the founder?", /contact|talk-with-the-founder/],
      ["Can I chat with the founder?", /talk-with-the-founder/],
      ["What is the Morse mode?", /morse/],
    ];
    const missed = [];
    /* A question only Ask the guide's own articles answer is left out
       while they are put away (src/_data/site.js, help). */
    const helpOnly = (want) => /^(ask-the-guide|talk-with-the-founder)$/.test(want.source);
    for (const [q, want] of QUESTIONS.filter(([, w]) => helpShown || !helpOnly(w))) {
      const top = rank(index, q, 3).map((h) => index.passages[h.i].url);
      if (!top.some((u) => want.test(u))) missed.push(`${q} -> ${top.join(" ")}`);
    }
    chk(missed.length === 0, `${QUESTIONS.filter(([, w]) => helpShown || !helpOnly(w)).length} fixed questions each find their page in the top three`, missed.join("\n        "));
    chk(rank(index, "Quantum chromodynamics of zebras", 1).length === 0, "a question about nothing on the site finds nothing");

    /* What the index reads of an article (plans/guide-wiki.md, 4.1). */
    console.log("\n## What the index reads");
    const idxOf = (url) => index.passages.map((p, i) => [p, i]).filter(([p]) => p.url.split("#")[0] === url).map(([, i]) => i);
    const holds = (term, ids) => { const l = index.terms[term] || []; const at = new Set(); for (let k = 0; k < l.length; k += 2) at.add(l[k]); return ids.filter((i) => !at.has(i)); };
    /* 1. An article's asks are terms of each of its passages. */
    const asked = articles.filter((a) => a.asks && a.asks.length);
    chk(asked.length >= 4, `the build lists articles with asks (${asked.length})`);
    const noAsk = [];
    for (const a of asked) {
      const ids = idxOf(a.url);
      for (const t of new Set(termsOf(a.asks.join(" ")))) { const lack = holds(t, ids); if (lack.length) noAsk.push(`${a.url}: "${t}" is missing from ${lack.length} of ${ids.length} passages`); }
    }
    chk(noAsk.length === 0, "every term of an article's asks is a term of every passage of the article", noAsk.slice(0, 4).join("\n        "));
    /* 2. Tabs: a panel's words go under the heading and the tab's name. Today
       each panel of the guide holds a picture only, which the index leaves
       out, so the real page is read with one sentence added to a panel. */
    {
      /* The Shop's pictures, once part of GuerillaCoin, are in the Shop article (W6). */
      const coin = join(SITE, "guide", "supply-depot", "index.html");
      const html = readFileSync(coin, "utf8");
      const marker = /(<p class=["']?gw-tabs__name["']?>On a phone)(?=<)/.exec(html);
      chk(!!marker, "the Shop article has a tab named On a phone");
      if (marker) {
        const line = "Press Shop in the You menu to open the Shop on a phone.";
        const ps = passagesOf("/guide/supply-depot/", html.replace(marker[0], `${marker[0]}<p>${line}</p>`), { article: true });
        const tabbed = ps.filter((p) => p.text.includes(line));
        chk(tabbed.length === 1 && tabbed[0].heading === "Shop, on a phone", "a tab panel's words are under the heading and the tab's name in lower case", tabbed.map((p) => p.heading).join(" | ") || "the sentence is in no passage");
        chk(tabbed.length === 1 && !/^On a phone\b/.test(tabbed[0].text) && !ps.some((p) => p.text.includes("On a phone")), "and the tab's name is not repeated in the text");
      }
      const named = index.passages.filter((p) => /, on a (phone|computer)$/.test(p.heading) && /^On a (phone|computer)\b/.test(p.text)).map((p) => p.url);
      chk(named.length === 0, "no passage of the index opens with its tab's name", named.join(", "));
    }
    /* 3. Tables: each row with its headers. */
    {
      const coin = index.passages.filter((p) => p.url.split("#")[0] === "/guide/guerillacoin/");
      chk(coin.some((p) => p.text.includes("What you finish: A weekly mission. Coins: 50.")) && coin.some((p) => p.text.includes("What you finish: Your year’s mission. Coins: 1,000.")), "a table's body rows are written with their headers (GuerillaCoin, what each mission earns)");
      chk(!coin.some((p) => /What you finishCoins/.test(p.text)), "and the cells are not run together");
    }
    /* 4. The table of other words: a passage with the site's word has the typed one. */
    {
      const pairs = synonyms.filter(([typed, site]) => termsOf(site).length === 1 && termsOf(typed).length === 1 && (index.terms[termsOf(site)[0]] || []).length >= 20);
      chk(pairs.length >= 1 && synonyms.some(([t, w]) => t === "caret" && w === "cursor"), `the search plan's table of other words is read (${synonyms.length} pairs)`);
      const [typed, site] = synonyms.find(([t, w]) => t === "caret" && w === "cursor") || pairs[0] || ["", ""];
      const siteList = index.terms[termsOf(site)[0]] || [];
      const have = new Set(); const tl = index.terms[termsOf(typed)[0]] || []; for (let k = 0; k < tl.length; k += 2) have.add(tl[k]);
      const lacking = []; for (let k = 0; k < siteList.length; k += 2) if (!have.has(siteList[k]) && !index.passages[siteList[k]].url.startsWith("/changelog/")) lacking.push(index.passages[siteList[k]].url);
      chk(siteList.length > 0 && lacking.length === 0, `each passage that has "${site}" has "${typed}" among its terms, What's new apart (${siteList.length / 2} passages)`, lacking.slice(0, 4).join(", "));
    }
  }
}

if (!B) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
};
const PAGES = ["/guide/", "/settings/", "/library/", "/stats/", "/contact/", "/privacy/"];

if (!accounts || !helpShown) {
  console.log(`\n## ${accounts ? "Accounts on, the guide put away" : "Accounts off"}: none of it`);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p);
  for (const path of ["/", ...PAGES]) {
    await p.goto(B + path, { waitUntil: "load" });
    chk(await p.evaluate(() => !document.querySelector("[data-help-fab], #help-fab-button, #help-panel")), `${path} has no button`);
  }
  await p.goto(B + "/settings/", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("pref-helpButton")), "Settings has no Ask the guide button row");
  /* What's new keeps its history of the guide in the build with accounts. */
  for (const path of ["/guide/", GUIDE_ALL, "/privacy/", "/settings/", ...(accounts ? ["/guide/contact-and-suggestions/", "/guide/troubleshooting/", "/guide/look-settings/"] : ["/changelog/"])]) {
    await p.goto(B + path, { waitUntil: "load" });
    chk(await p.evaluate(() => !/ask the guide|talk with the founder|founder tab/i.test(document.body.textContent)), `${path} says nothing about the guide or the chat`);
  }
  if (!accounts) chk((await p.request.get(B + "/data/guide/index.json")).status() === 404 && (await p.request.get(B + "/data/guide/text-0.json")).status() === 404, "and no index or file of texts is served");
  else for (const slug of ["ask-the-guide", "talk-with-the-founder"]) chk((await p.request.get(B + `/guide/${slug}/`)).status() === 404, `and no article /guide/${slug}/ is built`);
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts ${accounts ? "ON build, the guide put away" : "OFF build"})`);
  process.exit(fail ? 1 : 0);
}

/* ---------------------------------------------------------- accounts on */
const API = (() => {
  const html = readFileSync(home, "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return ((m && (m[1] ?? m[2] ?? m[3])) || "").replace(/\/$/, "");
})();
const cors = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE", "Access-Control-Allow-Headers": "Content-Type" };

/* A source that is not on this site must never become a link. */
const ANSWER = {
  found: true,
  answer: "Open Settings, then Look, and choose None for the picture behind the page.",
  sources: [
    { url: "/guide/look-settings/", title: "Settings", heading: "Look" },
    { url: "/settings/#pref-background", title: "Settings", heading: "Look: Picture behind the page" },
    { url: "https://elsewhere.example/#x", title: "Elsewhere", heading: "Not this site" },
    { url: "//elsewhere.example/", title: "Elsewhere", heading: "Not this site either" },
  ],
};

const FOUNDER = { name: "Trail Boss", picture: "m:head:calm:gold" };

async function open(path, { width = 1440, height = 900, ready = true, reduced = false, init = null, founder = null, live = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
  const asked = [];
  if (init) await ctx.addInitScript(init);
  await ctx.route(`${API}/**`, async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(req.url());
    const send = (status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
    let body = null;
    try { body = req.postData() ? JSON.parse(req.postData()) : null; } catch {}
    asked.push({ method: req.method(), path: u.pathname, body, cookie: !!(await req.allHeaders()).cookie, at: Date.now() });
    if (u.pathname === "/help/presence") return send(200, { guide: typeof ready === "function" ? ready() : ready, founder: typeof founder === "function" ? founder() : founder });
    if (u.pathname === "/help/chat/start") {
      if (!live || !live.here()) return send(409, { error: "founder_away", message: "The founder is not here now. Send your question to the inbox instead." });
      live.started.push(body);
      return send(200, { id: "conv-0001abcd" });
    }
    if (u.pathname === "/help/ask") {
      if (/nothing/i.test(body.q)) return send(200, { found: false, answer: null, sources: [] });
      return send(200, ANSWER);
    }
    if (u.pathname === "/auth/me") return send(401, { error: "unauthenticated" });
    return send(404, { error: "not_found", message: "No such endpoint." });
  });
  if (live) {
    await ctx.routeWebSocket(new RegExp("^" + API.replace(/^http/, "ws").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/help/chat"), (ws) => live.connect(ws));
  }
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + path, { waitUntil: "load" });
  return { ctx, p, asked };
}
const shown = (p) => p.evaluate(() => {
  const b = document.getElementById("help-fab-button");
  if (!b) return false;
  const r = b.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== "hidden";
});

console.log("\n## The button");
for (const [w, h] of [[390, 844], [1440, 900]]) {
  for (const path of PAGES) {
    const { ctx, p, asked } = await open(path, { width: w, height: h });
    await p.waitForTimeout(400);
    const m = await p.evaluate(() => {
      const b = document.getElementById("help-fab-button");
      if (!b) return null;
      const r = b.getBoundingClientRect();
      /* Any control of the page's own, fixed or sticky, under the button. */
      const fixedUnder = [];
      const points = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2], [r.left + r.width / 2, r.top + r.height / 2]];
      for (const [x, y] of points) {
        for (const el of document.elementsFromPoint(x, y)) {
          if (el.closest(".help-fab") || el === document.documentElement || el === document.body) continue;
          let f = el;
          while (f && f !== document.body && !["fixed", "sticky"].includes(getComputedStyle(f).position)) f = f.parentElement;
          if (f && f !== document.body && el.closest("a, button, input, select, textarea, [role=button], [tabindex]")) fixedUnder.push(el.className || el.tagName);
        }
      }
      return { w: r.width, h: r.height, name: b.getAttribute("aria-label"), tab: b.tabIndex, inView: r.bottom <= innerHeight && r.right <= innerWidth && r.left >= 0, fixedUnder: [...new Set(fixedUnder)] };
    });
    chk(!!m && m.name === "Ask the guide or talk with the founder" && m.w >= 44 && m.h >= 44 && m.tab === 0 && m.inView, `${path} at ${w}: named Ask the guide or talk with the founder, ${m ? Math.round(m.w) : 0} px, in reach of the keyboard`, JSON.stringify(m));
    chk(m && !m.fixedUnder.length, `${path} at ${w}: covers no fixed control of the page`, m && m.fixedUnder.join(", "));
    await p.waitForTimeout(5500);
    chk(!asked.some((a) => a.path.startsWith("/help/")), `${path} at ${w}: nothing is asked of the guide or the chat before a press, idle or not`, JSON.stringify(asked.map((a) => a.path)));
    await ctx.close();
  }
}

/* Room for the button (December 10, 2026): it covers no words and no
   control, anywhere it is shown. Floating at the bottom right, it lay
   over "See all" on a library shelf, the test's text, footer links and
   Back to top as a page scrolled; it stands in the header's row now.
   Every page of the sample, at 320, 390, 768 and 1440 px, read at its
   top, its middle and its end: no text and no control of the page has
   a box that crosses the button's. */
const coverOf = () => {
  const btn = document.getElementById("help-fab-button");
  if (!btn || !btn.checkVisibility({ checkVisibilityCSS: true })) return null;
  const f = btn.getBoundingClientRect();
  if (f.width < 1) return null;
  /* Crossing the button's box, and the thing shown there: what has
     scrolled under the sticky header is hidden by the header, not by
     the button, so a box whose place under the button is the header's
     is not counted. */
  const over = (r, el) => {
    if (!(r.right > f.left + 0.5 && r.left < f.right - 0.5 && r.bottom > f.top + 0.5 && r.top < f.bottom - 0.5)) return false;
    const x = (Math.max(r.left, f.left) + Math.min(r.right, f.right)) / 2, y = (Math.max(r.top, f.top) + Math.min(r.bottom, f.bottom)) / 2;
    const top = document.elementsFromPoint(x, y).find((e) => !e.closest(".help-fab"));
    return !top || el.contains(top) || top.contains(el) || !top.closest("#site-header");
  };
  const out = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!/\S/.test(t.nodeValue)) continue;
    const el = t.parentElement;
    if (!el || el.closest(".help-fab, script, style, template") || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) if (r.width > 0.5 && over(r, el)) { out.add(`words "${t.nodeValue.trim().slice(0, 24)}"`); break; }
  }
  for (const el of document.querySelectorAll("a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex='-1']), [role=button], [role=tab]")) {
    if (el.closest(".help-fab") || el.contains(btn) || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width >= 1 && r.height >= 1 && over(r, el)) out.add(`control "${(el.getAttribute("aria-label") || el.textContent.trim()).slice(0, 24) || el.tagName}"`);
  }
  return [...out];
};
for (const w of [320, 390, 768, 1440]) {
  for (const path of ["/", ...PAGES, "/games/", "/lessons/", "/menu/you/", "/changelog/"]) {
    const { ctx, p } = await open(path, { width: w, height: w < 768 ? 844 : 900 });
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.waitForTimeout(400);
    const seen = [];
    let showing = false;
    for (const at of ["top", "middle", "end"]) {
      await p.evaluate((at) => { const h = document.documentElement.scrollHeight - innerHeight; scrollTo(0, at === "top" ? 0 : at === "middle" ? h / 2 : h); }, at);
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const got = await p.evaluate(coverOf);
      if (got === null) continue;
      showing = true;
      if (got.length) seen.push(`${at}: ${got.slice(0, 4).join(", ")}`);
    }
    chk(!seen.length, `${path} at ${w}: the button covers no words and no control${showing ? "" : " (not shown here)"}`, seen.join("; "));
    await ctx.close();
  }
}

{
  /* The Settings switch, before the first paint. */
  const { ctx, p } = await open("/settings/look/");
  /* Settings binds its controls once its script has run. */
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.waitForTimeout(600);
  const box = p.locator("#pref-helpButton");
  chk(await box.count() === 1 && await box.isChecked(), "Settings, Look has Ask the guide button, on");
  const label = await p.evaluate(() => { const el = document.getElementById("pref-helpButton"); const id = el && el.getAttribute("aria-labelledby"); const l = id ? document.getElementById(id) : el && el.labels && el.labels[0]; return l ? l.textContent.trim() : ""; });
  chk(label === "Ask the guide button", "its name is Ask the guide button", label);
  await p.evaluate(() => document.getElementById("pref-helpButton").click());
  await p.waitForTimeout(300);
  chk(!(await shown(p)), "turning it off hides the button at once");
  const firstPaint = await p.evaluate(async () => {
    const r = await fetch("/guide/");
    return r.ok;
  });
  await p.goto(B + "/guide/", { waitUntil: "commit" });
  await p.waitForSelector(".help-fab", { state: "attached" });
  chk(await p.evaluate(() => document.documentElement.getAttribute("data-help") === "off" && getComputedStyle(document.querySelector(".help-fab")).display === "none") && firstPaint, "and the next page hides it before the first paint");
  await p.goto(B + "/settings/look/", { waitUntil: "load" });
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById("pref-helpButton").click());
  await p.waitForTimeout(300);
  await p.goto(B + "/guide/", { waitUntil: "load" });
  chk(await shown(p), "turning it on brings it back");
  await ctx.close();
}

{
  /* While the guide cannot answer and the founder is away, the panel
     says so, and the button stays, so the Founder tab can still be
     reached (the owner, December 10, 2026). Nothing is asked before the
     press. */
  const awayService = liveService();
  awayService.on = false;
  const { ctx, p, asked } = await open("/guide/", { ready: false, live: awayService });
  await p.waitForTimeout(5500);
  chk(await shown(p) && !asked.some((a) => a.path.startsWith("/help/")), "before a press the button shows, and nothing has been asked");
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open] .help-panel__hand", { timeout: 8000 }).catch(() => {});
  chk(await p.evaluate(() => /not ready yet/.test(document.getElementById("help-panel").textContent) && document.getElementById("help-panel-q").disabled),
    "presence saying guide: false: the panel says the guide is not ready, and offers the contact form");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  chk(await shown(p), "and the button stays");
  await p.goto(B + "/library/", { waitUntil: "load" });
  await p.waitForTimeout(5500);
  chk(await shown(p) && asked.filter((a) => a.path.startsWith("/help/")).length === 1, "and it stays on the next page, which asks nothing before a press");
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  await p.click("#help-tab-founder");
  await p.waitForSelector("#help-pane-founder .help-chat__away:not([hidden])", { timeout: 8000 }).catch(() => {});
  chk(await p.evaluate(() => !document.querySelector("#help-pane-founder .help-chat__away").hidden), "and its Founder tab still offers the inbox");
  await ctx.close();
}

{
  /* A tab an older release marked to hide the button (gt:help:ready) shows it. */
  const { ctx, p } = await open("/guide/", { init: () => { try { sessionStorage.setItem("gt:help:ready", "no"); } catch {} } });
  chk(await shown(p) && await p.evaluate(() => sessionStorage.getItem("gt:help:ready") === null), "a tab an older release marked to hide the button shows it, and the mark is gone");
  await ctx.close();
}

/* On the typing page: shown before a run, with the typing area focused,
   and never over the words or the keyboard; hidden while a run is on;
   back when it ends (the owner, December 9, 2026: during a run only).
   On a phone the header's row holds the test's controls, and the button
   shows there only when they fit beside it at their natural width (the
   owner, December 10, 2026: "just hide it if it were to interfere with
   any long mode names and show it if it doesn't"). At 390, 360 and 320:
   with Time it shows; with the longest label the site writes (The
   phonetic alphabet, Forward) it is left out; nothing overlaps, no label
   is cut, the page does not scroll sideways; and a label written in the
   page (as practice-boot.js writes one when the mode changes) moves
   neither the mark, your picture, nor the label's own start. */
const LONG_MODE = "phonetic";
const headerRow = (p) => p.evaluate(() => {
  const R = (e) => e.getBoundingClientRect();
  const fab = document.getElementById("header-guide");
  /* In the order they are drawn, left to right: with the bar away the picture takes Search's place by its order, ahead of Ask the guide, which the page's own order would not show. */
  const items = [...document.querySelectorAll(".site-brand, #tt-bar > *, .site-header__tools > *")].filter((e) => e.getClientRects().length && R(e).width > 0).sort((a, b) => R(a).left - R(b).left);
  let over = 0;
  for (let i = 1; i < items.length; i++) over = Math.max(over, R(items[i - 1]).right - R(items[i]).left);
  const t = document.getElementById("tt-mode-summary-text"), sum = t && t.closest(".test-bar__summary");
  /* On a phone in portrait the header's picture shows only while the bar is away (the bar has You), in Search's place, so "your picture where it was" is the header's right end where it was: the right edge of the tool drawn last. */
  const last = [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length && R(e).width > 0).sort((a, b) => R(a).right - R(b).right).pop(), brand = document.querySelector(".site-brand");
  return {
    shown: !!fab && fab.getClientRects().length > 0,
    over: Math.round(over), wide: document.documentElement.scrollWidth - innerWidth,
    cut: !!t && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1 || R(t).right > R(sum).right + 0.5),
    label: t ? t.textContent : "",
    at: { brand: Math.round(R(brand).left), pic: Math.round(R(last).right), label: sum ? Math.round(R(sum).left) : null },
  };
});
for (const w of [390, 360, 320]) {
  const { ctx, p } = await open("/practice/?mode=time", { width: w, height: 800 });
  await p.waitForSelector("#tt-input", { state: "attached" });
  await p.waitForTimeout(300);
  const short = await headerRow(p);
  chk(short.shown && short.over <= 0 && short.wide <= 0 && !short.cut, `typing page at ${w}: with Time the button is beside the test's controls, nothing overlapping or cut`, JSON.stringify(short));
  /* The longest label, written in the page as practice-boot.js writes one. */
  const longLabel = await p.evaluate(async (m) => {
    const html = await (await fetch(`/practice/?mode=${m}`)).text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const row = doc.querySelector(`#tt-mode-panel [data-mode-row="${m}"]`);
    return row ? row.textContent.trim() + " · Forward" : "";
  }, LONG_MODE);
  await p.evaluate((full) => { const t = document.getElementById("tt-mode-summary-text"); t.setAttribute("data-full", full); t.setAttribute("data-short", full); window.ttFitSummary(); }, longLabel);
  await p.waitForTimeout(150);
  const swapped = await headerRow(p);
  chk(!swapped.shown && swapped.over <= 0 && swapped.wide <= 0 && !swapped.cut && JSON.stringify(swapped.at) === JSON.stringify(short.at),
    `typing page at ${w}: a long label written in the page hides the button and moves nothing else in the header`, JSON.stringify({ short: short.at, long: swapped.at, shown: swapped.shown, cut: swapped.cut }));
  await ctx.close();
  const l = await open(`/practice/?mode=${LONG_MODE}`, { width: w, height: 800 });
  await l.p.waitForSelector("#tt-input", { state: "attached" });
  await l.p.waitForTimeout(300);
  const long = await headerRow(l.p);
  chk(!long.shown && long.over <= 0 && long.wide <= 0 && !long.cut && long.at.brand === short.at.brand && long.at.pic === short.at.pic,
    `typing page at ${w}: with the longest label ("${long.label}") the button is left out, nothing overlapping or cut, the mark and your picture where they were`, JSON.stringify(long));
  await l.ctx.close();
}
for (const [w, h] of [[1440, 900]]) {
  const { ctx, p } = await open("/practice/?mode=words&words=10&kb=1", { width: w, height: h });
  await p.waitForSelector("#tt-input", { state: "attached" });
  await p.focus("#tt-input");
  await p.waitForTimeout(300);
  const clear = await p.evaluate(() => {
    const b = document.getElementById("help-fab-button").getBoundingClientRect();
    const over = (el) => { if (!el || !el.getClientRects().length) return false; const r = el.getBoundingClientRect(); return r.width && r.height && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top; };
    return { words: over(document.getElementById("tt-text")), keyboard: over(document.getElementById("tt-live-keyboard")), kbShown: !!document.getElementById("tt-live-keyboard") && !document.getElementById("tt-live-keyboard").hidden };
  });
  chk(await shown(p), `typing page at ${w}: shown before a run, with the typing area focused`);
  chk(!clear.words && !clear.keyboard, `typing page at ${w}: never over the words or the keyboard${clear.kbShown ? "" : " (keyboard not shown)"}`, JSON.stringify(clear));
  const target = await p.$$eval(".tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(target[0] || "a");
  await p.waitForTimeout(200);
  const running = await p.evaluate(() => document.body.hasAttribute("data-running"));
  chk(running && !(await shown(p)), `typing page at ${w}: hidden while a run is on`, `running: ${running}`);
  /* Type the rest of the ten words, as check-typing-perf reads them. */
  for (const ch of target.slice(1)) await p.keyboard.type(ch, { delay: 4 });
  await p.waitForTimeout(500);
  const ended = await p.evaluate(() => !document.body.hasAttribute("data-running"));
  chk(ended && await shown(p), `typing page at ${w}: back when the run ends`, `ended: ${ended}`);
  await ctx.close();
}

console.log("\n## The panel");
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const { ctx, p, asked } = await open("/guide/", { width: w, height: h, reduced: true });
  await p.focus("#help-fab-button");
  await p.keyboard.press("Enter");
  await p.waitForSelector("#help-panel[open]", { timeout: 8000 });
  const a = await p.evaluate(() => {
    const d = document.getElementById("help-panel");
    const t = document.getElementById(d.getAttribute("aria-labelledby"));
    const q = document.getElementById("help-panel-q");
    const close = d.querySelector(".dialog__close");
    return {
      modal: d.matches(":modal"), title: t && t.textContent, focus: document.activeElement === q,
      qName: q && q.labels[0] && q.labels[0].textContent, close: close && close.getAttribute("aria-label"),
      expanded: document.getElementById("help-fab-button").getAttribute("aria-expanded"),
      anims: d.getAnimations({ subtree: true }).length,
    };
  });
  chk(a.modal && a.title === "Ask the guide or talk with the founder" && a.focus && a.qName === "Your question" && a.close === "Close" && a.expanded === "true",
    `at ${w}: Enter opens a dialog named Ask the guide or talk with the founder, focus in Your question, with Close`, JSON.stringify(a));
  chk(a.anims === 0, `at ${w}: nothing moves for reduced motion`, String(a.anims));
  await p.keyboard.type("How do I turn off the background picture?");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".help-panel__sources a", { timeout: 8000 });
  const ans = await p.evaluate(() => {
    const d = document.getElementById("help-panel");
    const links = [...d.querySelectorAll(".help-panel__sources a")].map((a) => a.getAttribute("href"));
    const cut = [...d.querySelectorAll(".help-panel__q, .help-panel__a, .help-panel__sources a, .help-panel__note, .dialog__title, button")]
      .filter((el) => el.getClientRects().length && (el.scrollWidth > el.clientWidth + 1 || getComputedStyle(el).textOverflow === "ellipsis")).map((el) => el.className || el.tagName);
    const live = d.querySelector(".help-panel__log").getAttribute("aria-live");
    return { links, cut, live, answer: d.querySelector(".help-panel__a").textContent };
  });
  chk(ans.answer === ANSWER.answer && ans.live === "polite", `at ${w}: the answer shows, in a polite live region`);
  chk(JSON.stringify(ans.links) === JSON.stringify(["/guide/look-settings/", "/settings/#pref-background"]), `at ${w}: its sources are links to this site only`, JSON.stringify(ans.links));
  chk(!ans.cut.length, `at ${w}: no text in the panel is cut off`, ans.cut.join(", "));
  const sent = asked.find((x) => x.path === "/help/ask");
  chk(sent && sent.body.q === "How do I turn off the background picture?" && /^[A-Za-z0-9_-]{16,64}$/.test(sent.body.browser) && Array.isArray(sent.body.history), `at ${w}: the question goes with the browser's number and the tab's turns`);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  chk(await p.evaluate(() => !document.getElementById("help-panel").open && document.activeElement === document.getElementById("help-fab-button") && document.getElementById("help-fab-button").getAttribute("aria-expanded") === "false"),
    `at ${w}: Escape closes it, and focus returns to the button`);
  await ctx.close();
}

{
  /* The sheet holds still (the owner, December 12, 2026: "Too much
     shifting here when doing different things with the help feature").
     At 390 by 844: one height for both tabs; the phone's keyboard,
     stood in for by a visual viewport 336 px shorter, leaves the sheet's
     top edge where it was and lifts its foot to the keyboard, so the
     question box is never covered and the browser has nothing to push;
     an answer grows inside the scroll area and moves nothing else. */
  const away = liveService();
  away.on = false;
  const { ctx, p } = await open("/library/", { width: 390, height: 844, reduced: true, live: away });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  await p.waitForTimeout(300);
  const at = () => p.evaluate(() => {
    const d = document.getElementById("help-panel");
    const pane = d.querySelector(".help-panel__pane:not([hidden])");
    const f = pane && pane.querySelector(".help-panel__input, .help-chat__away:not([hidden]) button");
    const vv = window.visualViewport;
    const r = (el) => { const b = el.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
    const sc = pane && pane.querySelector(".help-panel__scroll");
    return { sheet: r(d), head: r(d.querySelector(".dialog__head")).top, field: f ? r(f) : null, vvBottom: Math.round(vv.offsetTop + vv.height),
      scroll: !!sc && getComputedStyle(sc).overflowY === "auto", foot: !!f && !!f.closest(".help-panel__foot") };
  });
  const still = (a, b) => Math.abs(a.sheet.top - b.sheet.top) <= 1 && Math.abs(a.sheet.bottom - b.sheet.bottom) <= 1 && Math.abs(a.head - b.head) <= 1;
  const g0 = await at();
  chk(g0.scroll && g0.foot && g0.sheet.bottom === 844 && g0.sheet.top > 56, "at 390: the Guide tab is a scroll area with the question box pinned in the foot, the sheet at the window's foot, under the header", JSON.stringify(g0));
  await p.click("#help-tab-founder");
  await p.waitForSelector("#help-pane-founder .help-panel__foot", { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(500);
  const f0 = await at();
  chk(still(g0, f0) && f0.scroll && f0.foot, "at 390: the Founder tab has the same height and place as the Guide tab, its conversation scrolling, its box or inbox button pinned", JSON.stringify([g0.sheet, f0.sheet, f0.foot]));
  await p.click("#help-tab-guide");
  await p.waitForTimeout(200);
  const g1 = await at();
  chk(still(f0, g1), "at 390: and back to Guide, nothing moves", JSON.stringify([f0.sheet, g1.sheet]));
  await p.evaluate(() => { const vv = window.visualViewport; Object.defineProperty(vv, "height", { configurable: true, get: () => window.innerHeight - 336 }); vv.dispatchEvent(new Event("resize")); });
  await p.waitForTimeout(200);
  const k = await at();
  chk(Math.abs(k.sheet.top - g1.sheet.top) <= 1 && Math.abs(k.head - g1.head) <= 1 && k.sheet.bottom <= k.vvBottom + 1 && k.field && k.field.bottom <= k.vvBottom,
    "at 390: the keyboard opens, the sheet's top stays put, and its foot, with the question box, sits above the keyboard", JSON.stringify(k));
  await p.fill("#help-panel-q", "How do I turn off the background picture?");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".help-panel__sources a", { timeout: 8000 });
  await p.waitForTimeout(300);
  const a = await at();
  const seen = await p.evaluate(() => { const sc = document.querySelector("#help-pane-guide .help-panel__scroll"); const t = sc.querySelector(".help-panel__log > li:last-child"); const s = sc.getBoundingClientRect(), b = t.getBoundingClientRect(); return b.top >= s.top - 1 && b.top < s.bottom; });
  chk(still(k, a) && a.field.bottom <= a.vvBottom && seen, "at 390: an answer arrives inside the scroll area, in view, and the sheet and the box do not move", JSON.stringify([k.sheet, a.sheet, a.field, seen]));
  await p.evaluate(() => { const vv = window.visualViewport; delete vv.height; vv.dispatchEvent(new Event("resize")); });
  await p.waitForTimeout(200);
  const c = await at();
  chk(still(g1, c), "at 390: the keyboard closes, and the sheet is as it was", JSON.stringify([g1.sheet, c.sheet]));
  await ctx.close();
}

{
  /* Common questions (the owner, December 10 and 12, 2026): before the
     first typed question, answered in the sheet, each with the address of
     a real heading of this site's guide; gone once a question is typed. And Read aloud beside an answer,
     with the device's own voice (speechSynthesis), stopped when pressed
     again or when the panel closes. */
  const { ctx, p } = await open("/library/", { width: 390, height: 844, init: () => {
    window.__said = [];
    const fake = { speak: (u) => window.__said.push(u.text), cancel: () => window.__said.push("cancel") };
    Object.defineProperty(window, "speechSynthesis", { value: fake, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    window.__heard = { started: 0, last: null, say(text) { const r = this.last; r.onresult({ results: [[{ transcript: text }]] }); r.onend(); } };
    const SR = function () { window.__heard.last = this; };
    SR.prototype.start = function () { window.__heard.started++; };
    SR.prototype.abort = function () { if (this.onend) this.onend(); };
    SR.prototype.stop = SR.prototype.abort;
    Object.defineProperty(window, "SpeechRecognition", { value: SR, configurable: true });
    Object.defineProperty(window, "webkitSpeechRecognition", { value: SR, configurable: true });
  } });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  /* Common questions answered in the sheet (the owner, December 12, 2026:
     "I'd like more questions to fill that white space and I'd like these
     questions to be answered here instead of taking users to the user
     guide"): eight to ten buttons, each on one line and 44 px, the whole
     list above the question box with nothing to scroll; a press shows the
     fixed answer and its article's link at once, with no request to the
     account service; the list stays, and a second press adds nothing. */
  let asked = 0;
  p.on("request", (r) => { if (/\/help\/ask\b/.test(r.url())) asked++; });
  const rows = await p.evaluate(() => {
    const ul = document.querySelector(".help-panel__faq"), sc = document.querySelector(".help-panel__scroll"), box = document.getElementById("help-panel-q");
    const bs = [...(ul ? ul.querySelectorAll("button") : [])];
    const last = bs.length ? bs[bs.length - 1].getBoundingClientRect() : null;
    return { shown: !!ul && !ul.hidden && ul.getClientRects().length > 0, name: ul && ul.getAttribute("aria-label"), links: ul ? ul.querySelectorAll("a").length : -1,
      qs: bs.map((x) => x.textContent), h: bs.map((x) => Math.round(x.getBoundingClientRect().height)), lines: bs.map((x) => Math.round(x.getBoundingClientRect().height / 44)),
      noScroll: !!sc && sc.scrollHeight <= sc.clientHeight + 1, above: !!last && !!box && last.bottom <= box.getBoundingClientRect().top + 1,
      face: box ? getComputedStyle(box).fontFamily === getComputedStyle(document.querySelector(".help-panel__read")).fontFamily : false };
  });
  chk(rows.shown && rows.name === "Common questions" && rows.links === 0 && JSON.stringify(rows.qs) === JSON.stringify(FAQ.map((f) => f.q)) && FAQ.length >= 8 && FAQ.length <= 10,
    `before the first question, the common questions, each a button (${FAQ.length})`, JSON.stringify(rows.qs));
  chk(rows.h.every((h) => h >= 44) && rows.lines.every((n) => n === 1) && rows.noScroll && rows.above, "at 390 px each is 44 px on one line, and the whole list sits above the question box with nothing to scroll", JSON.stringify({ h: rows.h, noScroll: rows.noScroll, above: rows.above }));
  chk(rows.face, "the question box is set in the site's own face, not the typing font");
  chk(FAQ.every((f) => /^\/guide\/[a-z0-9-]+\/(#[a-z0-9-]+)?$/.test(f.url) && typeof f.a === "string" && f.a.length > 20 && f.a.length < 400 && !/[\u2013\u2014!]/.test(f.a)),
    "each has an address in the guide and a short answer of its own, in the site's voice");
  {
    const wiki = (await import(pathToFileURL(join(ROOT, "src", "_data", "guideWiki.js")).href)).default;
    const wrong = FAQ.filter((f) => { const a = wiki.articles.find((x) => x.url === f.url.split("#")[0]); return !a || a.title !== f.title; }).map((f) => f.q);
    chk(wrong.length === 0, "each names its article by the article's own title", wrong.join(" | "));
  }
  const f0 = FAQ[3];
  const here = p.url();
  await p.click(`.help-panel__faq li:nth-child(4) button`);
  const one = await p.evaluate(() => { const t = document.querySelectorAll(".help-panel__turn"); const li = t[t.length - 1]; const sc = document.querySelector(".help-panel__scroll"); const r = li && li.getBoundingClientRect(), s = sc.getBoundingClientRect();
    return li && { n: t.length, q: li.querySelector(".help-panel__q").textContent, a: li.querySelector(".help-panel__a").textContent, src: [...li.querySelectorAll(".help-panel__sources a")].map((x) => [x.textContent, x.getAttribute("href"), Math.round(x.getBoundingClientRect().height)]),
      seen: r.top >= s.top - 1 && r.top < s.bottom, faq: !document.querySelector(".help-panel__faq").hidden, hand: !!li.querySelector(".help-panel__hand") || !!li.querySelector(".help-panel__note") }; });
  chk(one && one.n === 1 && one.q === f0.q && one.a === f0.a && one.faq && !one.hand && asked === 0 && p.url() === here,
    "pressing one shows its question and its fixed answer in the sheet, at once, with no request, no leaving the page and no handing on, and the list stays", JSON.stringify(one) + ` asked ${asked}`);
  chk(one && one.src.length === 1 && one.src[0][1] === f0.url && one.src[0][0] === (f0.heading ? `${f0.title}: ${f0.heading}` : f0.title) && one.src[0][2] >= 44 && one.seen,
    "its article's link is under the answer, 44 px, and the answer is brought into view", JSON.stringify(one && one.src));
  await p.click(`.help-panel__faq li:nth-child(4) button`);
  chk(await p.evaluate(() => document.querySelectorAll(".help-panel__turn").length) === 1 && asked === 0, "pressing it again adds nothing");
  await p.evaluate(() => { document.querySelector(".help-panel__scroll").scrollTop = 0; });
  /* Read the guide (the owner, December 11, 2026): the tab's first row
     opens the guide's front page, and stays once a question is asked. */
  const read = await p.evaluate(() => { const a = document.querySelector("#help-pane-guide > .help-panel__scroll > .help-panel__read"); const r = a && a.getBoundingClientRect(); return a && { first: a === a.parentElement.firstElementChild, href: a.getAttribute("href"), text: a.textContent.trim(), h: Math.round(r.height), lines: Math.round(a.querySelector("span").getBoundingClientRect().height / parseFloat(getComputedStyle(a).lineHeight)) }; });
  chk(read && read.first && read.href === "/guide/" && read.text === "Read the guide" && read.h >= 44 && read.lines === 1, "the Guide tab opens with Read the guide, a link to the guide's front page, 44 px, on one line", JSON.stringify(read));
  await p.fill("#help-panel-q", "How do I turn off the background picture?");
  await p.click(".help-panel__form button[type=submit]");
  await p.waitForSelector(".help-panel__turn:nth-child(2) .help-panel__speak", { timeout: 8000 }).catch(() => {});
  const sp = await p.evaluate(() => { const b = document.querySelector(".help-panel__turn:nth-child(2) .help-panel__speak"); return { faq: document.querySelector(".help-panel__faq").hidden, name: b && b.getAttribute("aria-label"), w: b ? b.getBoundingClientRect().width : 0 }; });
  chk(await p.evaluate(() => { const a = document.querySelector(".help-panel__read"); return !!a && a.getClientRects().length > 0; }), "once asked, Read the guide is still there");
  chk(sp.faq && sp.name === "Read the answer aloud" && sp.w >= 44 && asked === 1, "once a question is typed, it goes to the guide, the common questions go, and the answer has Read the answer aloud, 44 px", JSON.stringify(sp) + ` asked ${asked}`);
  /* Folding (the owner, December 13, 2026): a question is a button that
     folds its answer away; the newest answer is open and the earlier
     ones fold; folding moves neither the sheet nor the question box. */
  const foldState = () => p.evaluate(() => { const d = document.getElementById("help-panel"); const f = d.querySelector(".help-panel__form").getBoundingClientRect(), dr = d.getBoundingClientRect();
    return { turns: [...d.querySelectorAll(".help-panel__turn")].map((li) => { const b = li.querySelector(".help-panel__fold"), part = li.querySelector(".help-panel__part"); const r = b.getBoundingClientRect();
      return { open: b.getAttribute("aria-expanded"), shown: !part.hidden && part.getClientRects().length > 0, controls: b.getAttribute("aria-controls") === part.id, h: Math.round(r.height), w: Math.round(r.width), words: b.textContent === li.querySelector(".help-panel__q").textContent, chevron: !!b.querySelector("svg.icon"), inside: !!part.querySelector(".help-panel__a") && !!part.querySelector(".help-panel__sources a") }; }),
      form: Math.round(f.top), top: Math.round(dr.top), bottom: Math.round(dr.bottom), focus: document.activeElement && document.activeElement.className }; });
  const f1 = await foldState();
  chk(f1.turns.length === 2 && f1.turns[0].open === "false" && !f1.turns[0].shown && f1.turns[1].open === "true" && f1.turns[1].shown, "the newest answer is open and the earlier one is folded", JSON.stringify(f1.turns));
  chk(f1.turns.every((t) => t.controls && t.h >= 44 && t.w >= 44 && t.words && t.chevron && t.inside), "each question is a button of 44 px that names its answer's part, with the question's words alone, a chevron, and the answer and its links inside the part", JSON.stringify(f1.turns));
  await p.focus(".help-panel__turn:nth-child(1) .help-panel__fold");
  await p.keyboard.press("Enter");
  const f2 = await foldState();
  chk(f2.turns[0].open === "true" && f2.turns[0].shown && f2.turns[1].open === "true" && /help-panel__fold/.test(f2.focus || ""), "Enter on a folded question opens its answer, and focus stays on the question", JSON.stringify(f2));
  await p.keyboard.press("Space");
  await p.click(".help-panel__turn:nth-child(2) .help-panel__fold");
  const f3 = await foldState();
  chk(f3.turns.every((t) => t.open === "false" && !t.shown), "pressed again, each folds", JSON.stringify(f3.turns));
  chk([f2, f3].every((f) => f.form === f1.form && f.top === f1.top && f.bottom === f1.bottom), "folding and opening move neither the sheet nor the question box", JSON.stringify([f1, f2, f3].map((f) => [f.top, f.form, f.bottom])));
  await p.click(".help-panel__turn:nth-child(2) .help-panel__fold");
  await p.click(".help-panel__turn:nth-child(2) .help-panel__speak");
  const first = await p.evaluate(() => ({ said: window.__said.slice(), pressed: document.querySelector(".help-panel__turn:nth-child(2) .help-panel__speak").getAttribute("aria-pressed") }));
  chk(first.said.includes(ANSWER.answer) && first.pressed === "true", "pressed, it reads the answer with the device's own voice", JSON.stringify(first));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  chk(await p.evaluate(() => window.__said[window.__said.length - 1] === "cancel"), "closing the panel stops it");
  /* Speaking a question: the browser's own recognition, stood in for. */
  await p.goto(B + "/library/", { waitUntil: "load" });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  const mic = await p.evaluate(() => { const b = document.querySelector(".help-panel__mic"); return b ? { name: b.getAttribute("aria-label"), w: b.getBoundingClientRect().width, pressed: b.getAttribute("aria-pressed") } : null; });
  chk(!!mic && mic.name === "Speak your question" && mic.w >= 44 && mic.pressed === "false", "the microphone, named Speak your question, 44 px, not listening until pressed", JSON.stringify(mic));
  await p.click(".help-panel__mic");
  const on = await p.evaluate(() => ({ pressed: document.querySelector(".help-panel__mic").getAttribute("aria-pressed"), started: window.__heard.started, status: document.querySelector(".help-panel__status").textContent }));
  chk(on.pressed === "true" && on.started === 1 && on.status === "Listening.", "pressed, it listens, and says so", JSON.stringify(on));
  await p.evaluate(() => window.__heard.say("how do I turn off sounds"));
  const got = await p.evaluate(() => ({ q: document.getElementById("help-panel-q").value, pressed: document.querySelector(".help-panel__mic").getAttribute("aria-pressed"), asked: window.__heard.asked }));
  chk(got.q === "how do I turn off sounds" && got.pressed === "false", "the words go in the box, and it stops listening; Ask sends them", JSON.stringify(got));
  await ctx.close();
}

{
  /* A browser that cannot turn speech into words shows no microphone. */
  const { ctx, p } = await open("/library/", { width: 390, height: 844, init: () => { try { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; } catch {} Object.defineProperty(window, "webkitSpeechRecognition", { value: undefined, configurable: true }); Object.defineProperty(window, "SpeechRecognition", { value: undefined, configurable: true }); } });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  chk(await p.evaluate(() => !document.querySelector(".help-panel__mic")), "a browser without speech recognition shows no microphone");
  for (const f of FAQ) {
    await p.goto(B + f.url, { waitUntil: "load" });
    chk(await p.evaluate((id) => (id ? !!document.getElementById(id) : !!document.querySelector("main h1")), f.url.split("#")[1]), `${f.q} lands on a real heading, or on the article (${f.url})`);
  }
  await ctx.close();
}

{
  /* Each source the real service could give lands on a real id. */
  const { ctx, p } = await open("/guide/");
  for (const url of ANSWER.sources.map((s) => s.url).filter((u) => u.startsWith("/") && !u.startsWith("//"))) {
    const [path, id] = url.split("#");
    await p.goto(B + url, { waitUntil: "load" });
    await p.waitForTimeout(300);
    chk(await p.evaluate((id) => (id ? !!document.getElementById(id) : !!document.querySelector("main h1")), id), `${url} lands on a real id, or on the article`);
  }
  await ctx.close();
}

{
  /* Not found: the hand-over to the contact form. */
  const { ctx, p } = await open("/guide/", { width: 390, height: 844 });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  await p.fill("#help-panel-q", "Something about nothing at all?");
  await p.click(".help-panel__form button[type=submit]");
  await p.waitForSelector(".help-panel__hand", { timeout: 8000 });
  const name = await p.textContent(".help-panel__hand");
  chk(name === "Ask the founder", "a question the guide cannot answer offers Ask the founder", name);
  await Promise.all([p.waitForURL(/\/contact\/\?about=question/), p.click(".help-panel__hand")]);
  await p.waitForTimeout(400);
  const filled = await p.evaluate(() => (document.getElementById("c-question") || {}).value || "");
  chk(filled === "Something about nothing at all?", "it opens the contact form's question, filled in, with nothing in the address", filled);
  chk(!/nothing/i.test(p.url()), "the question is not in the address");
  await p.goto(B + "/guide/", { waitUntil: "load" });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  chk(await p.evaluate(() => document.querySelectorAll(".help-panel__turn").length === 1), "the tab's conversation is there again on the next page");
  await ctx.close();
}

console.log("\n## Talk with the founder");

/* A stand-in for the account service's sockets: the hub, then a room. */
function liveService() {
  const L = { here: () => L.on, on: true, started: [], urls: [], firsts: [], said: [], rooms: [], watchers: [], cids: [] };
  L.connect = (ws) => {
    L.urls.push(ws.url());
    const room = /[?&]c=/.test(ws.url());
    let first = true;
    if (!room) { L.watchers.push(ws); ws.send(JSON.stringify({ t: "presence", founder: L.on ? FOUNDER : null })); }
    else L.rooms.push(ws);
    ws.onMessage((raw) => {
      const v = JSON.parse(String(raw));
      if (room && first) { first = false; L.firsts.push(v); }
      if (room && v.t === "key") ws.send(JSON.stringify({ t: "hello", id: "conv-0001abcd", founder: L.on ? FOUNDER : null, ended: null, messages: [{ id: "m1", by: "visitor", body: L.started.length ? L.started[0].body : "", at: new Date().toISOString() }] }));
      if (room && v.t === "say") {
        L.said.push(v.body);
        L.cids.push(v.cid);
        ws.send(JSON.stringify({ t: "msg", m: { id: "m" + (L.said.length + 1), by: "visitor", body: v.body, at: new Date().toISOString() }, cid: v.cid }));
        ws.send(JSON.stringify({ t: "msg", m: { id: "f" + L.said.length, by: "founder", body: "Yes, Settings, Look, Cursor blink.", at: new Date().toISOString() } }));
      }
    });
  };
  L.leave = () => { L.on = false; for (const ws of [...L.watchers, ...L.rooms]) { try { ws.send(JSON.stringify({ t: "presence", founder: null })); } catch {} } };
  return L;
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  /* The founder here: nothing shows it before a press; with the panel
     open, the picture and the dot on the button; closed, the head again. */
  const { ctx, p, asked } = await open("/library/", { width: w, height: h, founder: FOUNDER });
  await p.waitForTimeout(5500);
  const plain = await p.evaluate(() => { const btn = document.getElementById("help-fab-button"); return !btn.querySelector("[data-help-icon]").hidden && btn.querySelector("[data-help-dot]").hidden && !btn.dataset.founder; });
  chk(plain && !asked.some((a) => a.path.startsWith("/help/")), `at ${w}: before a press, no mark of the founder and no request`);
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  await p.waitForFunction(() => document.getElementById("help-fab-button").dataset.founder === "here", null, { timeout: 9000 }).catch(() => {});
  const b = await p.evaluate(() => {
    const btn = document.getElementById("help-fab-button");
    const vis = (el) => !!el && !el.hidden && el.getClientRects().length > 0;
    const r = btn.getBoundingClientRect();
    return { name: btn.getAttribute("aria-label"), face: vis(btn.querySelector("[data-help-face]")), dot: vis(btn.querySelector("[data-help-dot]")), head: vis(btn.querySelector("[data-help-icon]")), drawn: !!btn.querySelector("[data-help-face] svg, [data-help-face][data-pic]"), w: r.width, h: r.height };
  });
  chk(b.face && b.dot && !b.head && b.drawn && b.name === "Ask the guide or talk with the founder (the founder is online)" && b.w >= 44,
    `at ${w}: the panel open and the founder here, the button shows the founder's picture with a dot, and its name says so`, JSON.stringify(b));
  const pres = asked.filter((a) => a.path === "/help/presence");
  chk(pres.length >= 1 && pres.every((a) => !a.cookie), `at ${w}: the panel's read carries no cookie`);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  chk(await p.evaluate(() => !document.getElementById("help-fab-button").dataset.founder && !document.querySelector("#help-fab-button [data-help-icon]").hidden), `at ${w}: the panel closed, the head again`);
  await ctx.close();
}

{
  /* The founder away: the head, and the tabs on one line. */
  const awayLive = liveService();
  awayLive.on = false;
  const { ctx, p, asked } = await open("/library/", { width: 390, height: 844, live: awayLive });
  await p.waitForTimeout(3000);
  chk(await p.evaluate(() => { const btn = document.getElementById("help-fab-button"); return !btn.querySelector("[data-help-icon]").hidden && btn.querySelector("[data-help-dot]").hidden && btn.getAttribute("aria-label") === "Ask the guide or talk with the founder"; }),
    "the founder away, the button is the gorilla head, with no dot");
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  const tabs = await p.evaluate(() => {
    const t = [...document.querySelectorAll("#help-panel [role=tab]")];
    return { names: t.map((x) => x.textContent.trim()), tops: t.map((x) => Math.round(x.getBoundingClientRect().top)), lines: t.map((x) => x.getClientRects().length === 1 && x.scrollHeight <= x.clientHeight + 2 && x.scrollWidth <= x.clientWidth + 1), selected: t.map((x) => x.getAttribute("aria-selected")) };
  });
  chk(tabs.names.join() === "Guide,Founder" && new Set(tabs.tops).size === 1 && tabs.lines.every(Boolean) && tabs.selected.join() === "true,false",
    "at 390: the panel's tabs, Guide and Founder, on one line, Guide first", JSON.stringify(tabs));
  await p.click("#help-tab-founder");
  await p.waitForSelector("#help-pane-founder .help-chat__away:not([hidden])", { timeout: 8000 }).catch(() => {});
  const away = await p.evaluate(() => {
    const pane = document.getElementById("help-pane-founder");
    const mark = pane.querySelector(".help-founder__mark");
    return { text: pane.textContent, mark: mark && mark.getAttribute("aria-label"), box: !pane.querySelector(".help-panel__form").hidden, button: [...pane.querySelectorAll("button")].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()) };
  });
  chk(/I'm away right now, but you can still reach me\./.test(away.text) && /I read and answer every message\./.test(away.text),
    "the founder away: a word from me says so, and that the inbox reaches me", JSON.stringify(away.text));
  chk(away.mark === "Founder" && !away.box && away.button.includes("Send to the founder's inbox") && /can be read only in this browser, at the private link the contact form gives you/.test(away.text),
    "the founder away: the Founder tab offers the inbox, and says a signed-out reply is read at the private link", JSON.stringify(away));
  await Promise.all([p.waitForURL(/\/contact\/\?about=question/), p.click("text=Send to the founder's inbox")]);
  chk(!asked.some((a) => a.path === "/help/chat/start"), "and it starts no chat");
  await ctx.close();
}

{
  /* The founder here: a conversation both ways, and the founder leaving. */
  const live = liveService();
  const { ctx, p, asked } = await open("/library/", { width: 390, height: 844, founder: () => (live.on ? FOUNDER : null), live });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  await p.click("#help-tab-founder");
  await p.waitForSelector("#help-chat-input", { state: "visible", timeout: 8000 }).catch(() => {});
  const head = await p.evaluate(() => document.querySelector("#help-pane-founder .help-founder").textContent);
  chk(/Trail Boss/.test(head) && /online/.test(head), "the founder here: the Founder tab names the founder's handle, online", head);
  await p.fill("#help-chat-input", "Can the cursor blink?");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".help-chat__msg[data-by=founder]", { timeout: 8000 }).catch(() => {});
  await p.fill("#help-chat-input", "Thank you.");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.querySelectorAll(".help-chat__msg[data-by=founder]").length >= 1 && document.querySelectorAll(".help-chat__msg[data-by=visitor]").length >= 2, null, { timeout: 8000 }).catch(() => {});
  const conv = await p.evaluate(() => ({ msgs: [...document.querySelectorAll(".help-chat__msg")].map((m) => [m.dataset.by, m.textContent]), live: document.querySelector(".help-chat__log").getAttribute("aria-live"), id: sessionStorage.getItem("gt:help:chat-id") }));
  chk(live.started.length === 1 && live.started[0].body === "Can the cursor blink?" && /^[A-Za-z0-9_-]{16,64}$/.test(live.started[0].browser) && live.said.join() === "Thank you.",
    "the first message starts the conversation; the next goes on the socket", JSON.stringify({ started: live.started, said: live.said }));
  chk(conv.id === "conv-0001abcd" && conv.live === "polite" && conv.msgs.some(([by, t]) => by === "founder" && /Cursor blink/.test(t)),
    "the founder's answer shows in a polite live region, and the tab keeps the conversation's id", JSON.stringify(conv));
  const browserNo = live.started[0] ? live.started[0].browser : "none";
  chk(live.firsts.length >= 1 && live.firsts[0].t === "key" && live.firsts[0].browser === browserNo && live.urls.every((u) => !u.includes(browserNo)),
    "signed out, the browser's number is the socket's first message, never in its address", JSON.stringify(live.urls));
  chk(live.cids.length === 1 && typeof live.cids[0] === "string" && conv.msgs.filter(([by, t]) => by === "visitor" && /Thank you\./.test(t)).length === 1,
    "a message goes with its own mark, and shows once when the service has it", JSON.stringify(live.cids));
  live.leave();
  await p.waitForFunction(() => !document.querySelector(".help-chat__waiting").hidden, null, { timeout: 8000 }).catch(() => {});
  const after = await p.evaluate(() => ({ waiting: !document.querySelector(".help-chat__waiting").hidden, box: !document.querySelector("#help-pane-founder .help-panel__form").hidden, inbox: !document.querySelector(".help-chat__away").hidden, button: document.getElementById("help-fab-button").dataset.founder || "" }));
  chk(after.waiting && after.box && !after.inbox && after.button === "",
    "the founder leaving reaches the open tab and the button at once; the conversation keeps its box, and says messages wait", JSON.stringify(after));
  const cut = await p.evaluate(() => [...document.querySelectorAll("#help-panel .help-chat__msg, #help-panel .help-founder__name, #help-panel button, #help-panel .help-panel__note")]
    .filter((el) => el.getClientRects().length && (el.scrollWidth > el.clientWidth + 1 || getComputedStyle(el).textOverflow === "ellipsis")).map((el) => el.className || el.tagName));
  chk(!cut.length, "no text in the Founder tab is cut off", cut.join(", "));
  void asked;
  await ctx.close();
}

{
  /* The guide cannot answer and the founder is here: Ask the founder
     opens the Founder tab with the question. */
  const live = liveService();
  const { ctx, p } = await open("/guide/", { width: 1440, height: 900, founder: FOUNDER, live });
  await p.click("#help-fab-button");
  await p.waitForSelector("#help-panel[open]");
  await p.waitForFunction(() => document.getElementById("help-fab-button").dataset.founder === "here", null, { timeout: 9000 }).catch(() => {});
  await p.fill("#help-panel-q", "Something about nothing at all?");
  await p.click(".help-panel__form button[type=submit]");
  await p.waitForSelector(".help-panel__hand", { timeout: 8000 });
  await p.click(".help-panel__hand");
  await p.waitForSelector("#help-chat-input", { state: "visible", timeout: 8000 }).catch(() => {});
  const t = await p.evaluate(() => ({ founder: document.getElementById("help-tab-founder").getAttribute("aria-selected"), draft: (document.getElementById("help-chat-input") || {}).value }));
  chk(t.founder === "true" && t.draft === "Something about nothing at all?", "Ask the founder opens the Founder tab with the question in the box", JSON.stringify(t));
  await ctx.close();
}

{
  /* The privacy page and the guide say what the build does. */
  const { ctx, p } = await open("/privacy/");
  chk(await p.evaluate(() => !!document.getElementById("ask-the-guide") && /Anthropic/.test(document.querySelector("main").textContent)), "the privacy page has Ask the guide, naming the model provider");
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  chk(await p.evaluate(() => !!document.getElementById("ask-the-guide")), "the guide has its section");
  chk(await p.evaluate(() => !!document.getElementById("talk-with-the-founder")), "and Talk with the founder");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => { const h = document.getElementById("talk-with-the-founder"); return !!h && /30 days after its last message/.test(document.querySelector("main").textContent); }), "the privacy page has Talk with the founder, and how long a conversation is kept");
  await ctx.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
