#!/usr/bin/env node
/* Free: no payments anywhere, and the site's own work in the
   public domain (the owner's decisions of 8 November 2026).

   It used to check the support page against its data file. The site now
   takes no payments of any kind, so that page, its wall of names and the
   data behind them are gone, and the site's own words are
   dedicated to the public domain under CC0 1.0. This gate reads the
   source and the built site, and checks:

     A. The pages that went are gone, and their addresses lead on: the
        support page and its wall to the contact page, /faq/ to its
        section of the guide, /inbox/ to the home page. /about/ is a
        page again since release 521, and is built.
     B. No page links to a way to pay or uses a word about money from
        the "money" group of scripts/lib/public-clean-terms.json (the
        words are kept there, so this file need not repeat them). The
        library's texts are left out: a book, a speech, a song or a
        quote may speak of money.
     C. The pages that say so say so: the terms, the guide's About this
        site (whose line says the best support is feedback), and Why
        contribute. The contact page's opening line went in the quiet
        sweep (plans/quiet.md, section 7, stream G): the page opens on
        its question.
     D. The license: the license page dedicates the site's own
        words to the public domain under CC0 1.0 and links the legal
        code; the repository's LICENSE is the CC0 1.0 legal code;
        package.json says CC0-1.0; THIRD-PARTY-NOTICES.md says what the
        dedication covers; and no built page claims a copyright for the
        site or speaks of a license it had before (the "license history"
        group of scripts/lib/public-clean-terms.json).
     E. Help comes through the contact form (12 November 2026), and
        the site's pages of help do not speak of open source. Since the
        owner opened the project on December 20, 2026 (release 581), the
        repository carries CODE_OF_CONDUCT.md and its issue forms, and
        the license page alone links to the repository; no other page
        does.

   Usage: node scripts/check-support-copy.mjs   (needs a build in _site)
          npm run support-copy */
import { smartQuotes } from "../src/assets/js/util/typeset.js";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GUIDE_ALL, guideHref } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? "  " + String(detail).slice(0, 220) : ""}`);
};
const page = (route) => {
  const f = join(SITE, route, "index.html");
  return existsSync(f) ? readFileSync(f, "utf8") : null;
};
/* The build sets the site's own words with curly quotes (eleventy.config.js
   curly-copy; plans/copy.md, Typography), so a pinned sentence is looked
   for as the build sets it. */
const asBuilt = (s) => smartQuotes(" " + s).slice(1);
/* Visible text, roughly: scripts, styles and tags out, entities in. */
const text = (html) => (html || "")
  .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
  .replace(/<\/?(?:a|strong|em|b|i|code|span|abbr|time|small|mark)\b[^>]*>/gi, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&hellip;/g, "...")
  .replace(/\s+/g, " ");

if (!existsSync(join(SITE, "index.html"))) {
  console.log("  FAIL  _site/index.html is missing: build first");
  console.log("\n0 passed, 1 failed"); process.exit(1);
}

console.log("\nA. the pages that went are gone, and their addresses lead on");
const redirects = readFileSync(join(ROOT, "src", "_redirects"), "utf8");
for (const [from, to] of [
  ["/support/", "/contact/"], ["/supporters/", "/contact/"],
  ["/faq/", guideHref("faq", SITE)], ["/inbox/", "/"],
]) {
  chk(!existsSync(join(SITE, from, "index.html")), `${from} is not built`);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/#]/g, "\\$&");
  chk(new RegExp(`^${esc(from)}\\s+${esc(to)}\\s+301$`, "m").test(redirects)
    && new RegExp(`^${esc(from.replace(/\/$/, ""))}\\s+${esc(to)}\\s+301$`, "m").test(redirects), `${from} redirects to ${to}, with and without its slash`);
}
/* /about/ came back as a page of its own in release 521, "What is
   GuerillaType?", which the owner asked for on December 13, 2026
   (plans/compare.md), so it is built and no redirect sends it away;
   until then it led to the guide's Who it is for. */
chk(existsSync(join(SITE, "about", "index.html")), "/about/ is built (release 521)");
chk(!/^\/about\/?\s/m.test(redirects), "/about/ is not redirected away");
for (const f of ["src/_data/supporters.js", "src/_data/announcements.js", "src/supporters.njk", "src/inbox.njk", "src/about.md", "src/faq.md"]) {
  chk(!existsSync(join(ROOT, f)), `${f} is gone`);
}
/* The owner, December 10, 2026: free, with one gift link (plans/support.md).
   The switch and the page came back as the support places, which build
   nothing until the switch is on (npm run support proves that); they are
   the files public-clean names under "support", and no others. */
{
  const terms = JSON.parse(readFileSync(join(ROOT, "scripts", "lib", "public-clean-terms.json"), "utf8"));
  const repo = (terms.support && terms.support.repo) || [];
  const places = repo.includes("src/_data/support.js") && repo.includes("src/support.njk");
  chk(places, "src/_data/support.js and src/support.njk are back only as support places, named in public-clean's support list");
}
const guide = page(GUIDE_ALL) || "";
chk(/\sid="?who-it-is-for["\s>]/.test(guide) && /\sid="?faq["\s>]/.test(guide), "the guide has the two sections the old addresses lead to, by id");

console.log("\nB. no page asks for money");
const all = [];
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "og" && n !== "assets" && n !== "data") walk(p); }
    else if (n === "index.html" || n.endsWith(".html")) all.push(p);
  }
})(SITE);
chk(all.length > 200, "the built site was read", `${all.length} pages`);
/* A library text is a third party's words (a book, story, speech, song,
   rhyme, quote, fact or article): it may speak of money, and that is its
   author's business, not the site's. */
const CORPUS = /^\/(library|stories|quotes|poetry|idioms|parables|wordlists|speeches|songs|rhymes|self-talk|facts|tongue-twisters|first-lines|last-lines|wikipedia|read|r|s|u)\//;
/* The money words, as check-public-clean.mjs reads them: a space in a
   term is an optional separator, and * any letters. */
const TERMS = JSON.parse(readFileSync(join(ROOT, "scripts", "lib", "public-clean-terms.json"), "utf8"));
const MONEY_TERMS = TERMS.groups.find((g) => g.name === "money").terms;
const reSrc = (t) => {
  const core = t.toLowerCase().replace(/^\*|\*$/g, "");
  const body = core.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s._-]?");
  return (t.startsWith("*") ? "\\w*" : "\\b") + body + (t.endsWith("*") ? "\\w*" : "\\b");
};
const MONEY = new RegExp(MONEY_TERMS.map(reSrc).join("|"), "i");
const HISTORY = new RegExp(TERMS.groups.find((g) => g.name === "license history").terms.map(reSrc).join("|"), "i");
const MONEY_SENTENCE = new RegExp(`[^.!?]*(?:${MONEY_TERMS.map(reSrc).join("|")})[^.!?]*[.!?]?`, "gi");
const linkOffenders = [], wordOffenders = [];
/* The one sentence about money the owner wrote for About's "Why I made
   it" (December 15, 2026), pinned word for word and on that page only.
   The same word anywhere else, or in another sentence there, fails. */
const ABOUT_MONEY = "It costs me little to run for now, and I have no plans to monetize it or to lock anything behind a paywall.";
for (const f of all) {
  const route = f.slice(SITE.length).replace(/index\.html$/, "");
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/\shref=["']?([^"'\s>]+)/gi)) {
    /* A text's id is made from its words (q-author-first-words-of-the-quote),
       so the id in an address is the text's, not a link to a way to pay: the
       quote, qid and book values are left out, the rest of the address is read. */
    const href = m[1].replace(/([?&](?:quote|qid|book)=)[^&#]*/g, "$1");
    if (MONEY.test(href)) linkOffenders.push(`${route}: ${m[1]}`);
  }
  if (CORPUS.test(route)) continue;
  const t = text(html);
  for (const m of t.matchAll(MONEY_SENTENCE)) {
    if (route === "/about/" && m[0].trim() === ABOUT_MONEY) continue;
    wordOffenders.push(`${route}: ${m[0].trim().slice(0, 90)}`);
  }
}
chk(linkOffenders.length === 0, "no page links to a way to pay", linkOffenders.slice(0, 4).join(" | "));
chk(wordOffenders.length === 0, "no page uses a word about money", wordOffenders.slice(0, 4).join(" | "));
const nav = (await import(join(ROOT, "src", "_data", "navigation.js"))).default;
chk(!nav.footer.some((i) => /support/i.test(i.href + i.label)), "the footer has no Support link");

console.log("\nC. the pages say it");
const say = (route, sentence) => {
  const html = page(route);
  if (html === null) { chk(false, `${route} was built`, "missing"); return; }
  chk(text(html).includes(asBuilt(sentence)), `${route} says "${sentence.slice(0, 64)}${sentence.length > 64 ? "..." : ""}"`);
};
say("/terms/", "Every feature is free for every visitor. The site takes no payments of any kind.");
say(GUIDE_ALL, "Free, with no payments of any kind. Every feature is there for every visitor, and there is no advertising.");
say(GUIDE_ALL, "The best support is feedback.");
say("/why-contribute/", "Nothing is held back, and there are no payments of any kind.");

console.log("\nD. the license");
const lic = page("/license/") || "";
const licText = text(lic);
chk(licText.includes(asBuilt("Everything GuerillaType made is dedicated to the public domain under the CC0 1.0 Universal Public Domain Dedication")), "the license page dedicates everything the site made to the public domain under CC0 1.0");
chk(/href="?https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0\/legalcode"?/.test(lic), "and links the legal code");
chk(licText.includes(asBuilt("The dedication covers only what is the site's own.")), "and says what it does not cover");
chk(/\bThird-party assets\b/.test(licText) && /Tatoeba/.test(licText) && /CC BY-SA 4\.0/.test(licText), "the third-party licenses are still listed");
const legal = existsSync(join(ROOT, "LICENSE")) ? readFileSync(join(ROOT, "LICENSE"), "utf8") : "";
chk(/^Creative Commons Legal Code\s+CC0 1\.0 Universal\b/.test(legal) && /Statement of Purpose/.test(legal) && /Public License Fallback/.test(legal) && /Limitations and Disclaimers/.test(legal),
  "LICENSE is the CC0 1.0 legal code", `${legal.length} characters`);
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
chk(pkg.license === "CC0-1.0", "package.json says CC0-1.0", pkg.license);
const notices = readFileSync(join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");
chk(/public domain under CC0 1\.0/.test(notices.slice(0, 1200)) && !HISTORY.test(notices), "THIRD-PARTY-NOTICES.md says what the dedication covers, and nothing of an earlier license");
const claims = [];
for (const f of all) {
  const route = f.slice(SITE.length).replace(/index\.html$/, "");
  if (CORPUS.test(route)) continue;
  const t = text(readFileSync(f, "utf8"));
  if (HISTORY.test(t)) claims.push(`${route}: ${t.match(HISTORY)[0]}`);
  /* Quoted third-party notices keep their own "All rights reserved"
     (Ispell's, on the license page); a claim for the site would name it. */
  if (/©\s*\d{4}\s+GuerillaType/i.test(t) || /Copyright\s+©?\s*\d{4}\s+(?!by Kevin|by Benjamin|1993, Geoff)[^.]*All rights reserved/i.test(t)) claims.push(`${route}: copyright claim`);
}
chk(claims.length === 0, "no page claims a copyright for the site or speaks of an earlier license", claims.slice(0, 4).join(" | "));

console.log("\nE. help comes through the contact form; the pages of help do not speak of open source");
{
  const OPEN = /open[- ]source|source code|anyone may help|code and (?:its|the site's) own words|own code and words|github\.com\/[^"\s]*guerillatype/i;
  for (const route of [GUIDE_ALL, "/contact/", "/terms/", "/why-contribute/", "/sitemap/", "/"]) {
    const html = page(route) || "";
    const m = text(html).match(OPEN);
    chk(!m, `${route} does not speak of open source or of the code as public`, m ? m[0] : "");
  }
  chk(/href="?\/contact\/["\s>]/.test(page(GUIDE_ALL) || ""), "the guide sends feedback to the contact page");
}
{
  /* The license page links to the repository, by the owner's decision of
     December 20, 2026 (release 581); no other page does. */
  const bad = [];
  const REPO_LINK = /github\.com\/[^"\s]*guerillatype/i;
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "og") walk(p); }
    else if (e.name.endsWith(".html") && p !== join(SITE, "license", "index.html") && REPO_LINK.test(readFileSync(p, "utf8"))) bad.push(p.slice(SITE.length));
  } };
  walk(SITE);
  chk(bad.length === 0, "no page but the license page links to the repository on GitHub", bad.slice(0, 4).join(", "));
  chk(/href="?https:\/\/github\.com\/[^"\s>/]+\/GuerillaType"?[\s>]/.test(lic), "the license page links to the repository");
}
for (const kept of ["CODE_OF_CONDUCT.md", "CONTRIBUTING.md", ".github/ISSUE_TEMPLATE/bug.yml", ".github/PULL_REQUEST_TEMPLATE.md"]) {
  chk(existsSync(join(ROOT, kept)), `the repository carries ${kept} (release 581)`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
