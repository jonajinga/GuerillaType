#!/usr/bin/env node
/* Open and free: no payments anywhere, and the site's own work in the
   public domain (the owner's decisions of 8 November 2026).

   It used to check the support page against src/_data/support.js. The
   site now takes no payments of any kind, so the support page, the
   supporters wall and the data behind them are gone, and the site's own
   code and words are dedicated to the public domain under CC0 1.0. This
   gate reads the source and the built site, and checks:

     A. The pages that went are gone, and their addresses lead on:
        /support/ and /supporters/ to the contact page, /about/ and
        /faq/ to their sections of the guide, /inbox/ to the home page.
     B. No page links to a payment processor or a donation page, names
        one, or asks for money; the word "donation" appears only to say
        there are none. The library's texts are left out: a book may
        speak of donations.
     C. The pages that say so say so: the terms, the guide's About this
        site, and the contact page, whose line says the best support is
        feedback.
     D. The license: the license page dedicates the site's own code and
        words to the public domain under CC0 1.0 and links the legal
        code, and names no earlier license for the site; the
        repository's LICENSE is the CC0 1.0 legal code;
        package.json says CC0-1.0; THIRD-PARTY-NOTICES.md says what the
        dedication covers; and no built page calls the site proprietary
        or claims a copyright for it.
     E. No page invites a pull request.

   Usage: node scripts/check-support-copy.mjs   (needs a build in _site)
          npm run support-copy */
import { smartQuotes } from "../src/assets/js/util/typeset.js";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
  ["/about/", "/guide/#about"], ["/faq/", "/guide/#faq"], ["/inbox/", "/"],
]) {
  chk(!existsSync(join(SITE, from, "index.html")), `${from} is not built`);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/#]/g, "\\$&");
  chk(new RegExp(`^${esc(from)}\\s+${esc(to)}\\s+301$`, "m").test(redirects)
    && new RegExp(`^${esc(from.replace(/\/$/, ""))}\\s+${esc(to)}\\s+301$`, "m").test(redirects), `${from} redirects to ${to}, with and without its slash`);
}
for (const f of ["src/_data/support.js", "src/_data/supporters.js", "src/_data/announcements.js", "src/support.njk", "src/supporters.njk", "src/inbox.njk", "src/about.md", "src/faq.md"]) {
  chk(!existsSync(join(ROOT, f)), `${f} is gone`);
}
const guide = page("/guide/") || "";
chk(/\sid="?about["\s>]/.test(guide) && /\sid="?faq["\s>]/.test(guide), "the guide has the two sections the old addresses lead to, by id");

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
/* A library text is a public-domain work: it may speak of donations,
   tips or a sponsor, and that is its author's business, not the site's. */
const CORPUS = /^\/(library|stories|quotes|poetry|idioms|parables|wordlists|read|r|s|u)\//;
const PROCESSOR = /(?:ko-fi\.com|stripe\.com|github\.com\/sponsors|patreon\.com|paypal\.(?:com|me)|buymeacoffee\.com|liberapay\.com|opencollective\.com|\/donate\b)/i;
const linkOffenders = [], wordOffenders = [];
for (const f of all) {
  const route = f.slice(SITE.length).replace(/index\.html$/, "");
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/\shref=["']?([^"'\s>]+)/gi)) {
    if (PROCESSOR.test(m[1])) linkOffenders.push(`${route}: ${m[1]}`);
  }
  if (CORPUS.test(route)) continue;
  const t = text(html);
  for (const m of t.matchAll(/[^.!?]*\b(?:donat\w*|ko-?fi|stripe|github sponsors|supporters? wall|tip jar|one-time tips?|chip in|buy (?:me|us) a coffee)\b[^.!?]*[.!?]?/gi)) {
    /* Saying there are none is the point; anything else is an ask. */
    if (/\bno (?:payments|donations)\b|\bno donations\b|asks for no donations|no paid tier/i.test(m[0])) continue;
    wordOffenders.push(`${route}: ${m[0].trim().slice(0, 90)}`);
  }
}
chk(linkOffenders.length === 0, "no page links to a payment processor or a donation page", linkOffenders.slice(0, 4).join(" | "));
chk(wordOffenders.length === 0, "no page names a way to give or asks for money", wordOffenders.slice(0, 4).join(" | "));
const nav = (await import(join(ROOT, "src", "_data", "navigation.js"))).default;
chk(!nav.footer.some((i) => /support|donat/i.test(i.href + i.label)), "the footer has no Support link");

console.log("\nC. the pages say it");
const say = (route, sentence) => {
  const html = page(route);
  if (html === null) { chk(false, `${route} was built`, "missing"); return; }
  chk(text(html).includes(asBuilt(sentence)), `${route} says "${sentence.slice(0, 64)}${sentence.length > 64 ? "..." : ""}"`);
};
say("/terms/", "Every feature is free for every visitor. The site takes no payments of any kind: there is no paid tier, and it asks for no donations.");
say("/guide/", "Free, with no payments of any kind. Every feature is there for every visitor. There is no paid tier, no advertising and no donations.");
say("/guide/", "The best support is feedback.");
say("/contact/", "The site is free, and the best way to support it is feedback: tell me what works, what does not, and what you would like to type.");
say("/why-contribute/", "There's no paid tier, and no payments of any kind: no donations either.");

console.log("\nD. the license");
const lic = page("/license/") || "";
const licText = text(lic);
chk(licText.includes(asBuilt("GuerillaType's own work is dedicated to the public domain under the CC0 1.0 Universal Public Domain Dedication")), "the license page dedicates the site's own work to the public domain under CC0 1.0");
chk(/href="?https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0\/legalcode"?/.test(lic), "and links the legal code");
chk(licText.includes(asBuilt("The dedication covers only what is the site's own.")), "and says what it does not cover");
/* The owner's decision of 8 November 2026: the license page names no
   earlier license and no relicensing; the site's own work is CC0, and
   that is all it says about it. The MIT that remains on the page is the
   third-party assets' own. */
const ownPart = licText.split(asBuilt("Third-party assets"))[0];
chk(!/\bMIT\b|earlier release|released before|relicens|proprietary/i.test(ownPart) && !/October 6, 2026/.test(licText), "the license page names no earlier license for the site", (ownPart.match(/[^.]*\b(MIT|earlier release|released before|relicens|proprietary)\b[^.]*\./i) || [""])[0]);
chk(/\bThird-party assets\b/.test(licText) && /Tatoeba/.test(licText) && /CC BY-SA 4\.0/.test(licText), "the third-party licenses are still listed");
const legal = existsSync(join(ROOT, "LICENSE")) ? readFileSync(join(ROOT, "LICENSE"), "utf8") : "";
chk(/^Creative Commons Legal Code\s+CC0 1\.0 Universal\b/.test(legal) && /Statement of Purpose/.test(legal) && /Public License Fallback/.test(legal) && /Limitations and Disclaimers/.test(legal),
  "LICENSE is the CC0 1.0 legal code", `${legal.length} characters`);
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
chk(pkg.license === "CC0-1.0", "package.json says CC0-1.0", pkg.license);
const notices = readFileSync(join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");
/* A quoted licence may speak of proprietary works (Colemak's does); the
   notices must not call this site one. */
chk(/public domain under CC0 1\.0/.test(notices.slice(0, 1200)) && !/(?:GuerillaType|this (?:site|project|code)) is proprietary/i.test(notices), "THIRD-PARTY-NOTICES.md says what the dedication covers, and does not call the site proprietary");
const claims = [];
for (const f of all) {
  const route = f.slice(SITE.length).replace(/index\.html$/, "");
  if (CORPUS.test(route)) continue;
  const t = text(readFileSync(f, "utf8"));
  if (/\bproprietary\b/i.test(t)) claims.push(`${route}: proprietary`);
  /* Quoted third-party notices keep their own "All rights reserved"
     (Ispell's, on the license page); a claim for the site would name it. */
  if (/©\s*\d{4}\s+GuerillaType/i.test(t) || /Copyright\s+©?\s*\d{4}\s+(?!by Kevin|by Benjamin|1993, Geoff)[^.]*All rights reserved/i.test(t)) claims.push(`${route}: copyright claim`);
}
chk(claims.length === 0, "no page calls the site proprietary or claims a copyright for it", claims.slice(0, 4).join(" | "));

console.log("\nE. nothing contradicts it");
const prs = [];
for (const f of all) {
  const t = text(readFileSync(f, "utf8"));
  if (/open a pull request|pull requests? (are )?welcome/i.test(t)) prs.push(f.slice(SITE.length));
}
chk(prs.length === 0, "no page invites a pull request", prs.slice(0, 4).join(" | "));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
