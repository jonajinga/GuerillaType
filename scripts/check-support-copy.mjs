#!/usr/bin/env node
/* Donations: the pages agree with the one data file, and the promises hold.

   src/_data/support.js is the only place a way to give is written down.
   This gate reads it and the built site, and checks:

     A. /support/ offers exactly the ways whose links are filled in, each
        as a plain link to the processor, and says the rest are being
        set up. Nothing from a payment processor is loaded on the page:
        no script, no iframe, no image from their domains. The privacy
        page promises that, and this is what keeps it true.
     B. /supporters/ lists every curated name and nothing else, or says
        the wall is empty.
     C. The pages that talk about money say the same thing: donations
        buy nothing, every feature stays free for everyone, gifts are not
        refundable except by mistake, the processors are named, and the
        site never sees a card.
     D. The pages that lead to the support page still do: the footer,
        the menu, the contribute hub, the cost page, why-contribute.
     E. No page still invites a pull request, and no page says donors
        get a perk.

   Usage: node scripts/check-support-copy.mjs   (needs a build in _site)
          npm run support-copy */
import { smartQuotes } from "../src/assets/js/util/typeset.js";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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
/* Visible text, roughly: scripts, styles and tags out, entities in. */
/* The build sets the site's own words with curly quotes (eleventy.config.js
   curly-copy; plans/copy.md, Typography), so a pinned sentence is looked
   for as the build sets it. */
const asBuilt = (s) => smartQuotes(" " + s).slice(1);
const text = (html) => (html || "")
  .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
  // Inline tags join their words to what follows: "the <a>support page</a>."
  // reads "the support page.", not "the support page ."
  .replace(/<\/?(?:a|strong|em|b|i|code|span|abbr|time|small|mark)\b[^>]*>/gi, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&hellip;/g, "...")
  .replace(/\s+/g, " ");

const support = (await import(pathToFileURL(join(ROOT, "src", "_data", "support.js")).href)).default;
/* Which build this is: the API tag is only in builds with accounts. */
const ACCOUNTS = /<meta\b[^>]*\bname=["']?gt-api["']?/i.test(readFileSync(join(SITE, "settings", "index.html"), "utf8"));
const supporters = (await import(pathToFileURL(join(ROOT, "src", "_data", "supporters.js")).href)).default;

const DOMAINS = { stripe: /stripe\.com|buy\.stripe\.com/i, kofi: /ko-fi\.com/i, sponsors: /github\.com\/sponsors/i };

console.log("\nA. the support page offers what the data file offers");
const sp = page("/support/");
chk(!!sp, "/support/ was built");
if (sp) {
  const t = text(sp);
  chk(/<h1[^>]*>\s*Support GuerillaType\s*<\/h1>/.test(sp), "it has the heading");
  const offered = support.ways.filter((w) => support.links[w.kind]);
  for (const w of support.ways) {
    const link = support.links[w.kind];
    const re = new RegExp(`<a\\b[^>]*href=["']?${link.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}["'\\s>]`, "i");
    if (link) {
      chk(re.test(sp), `offers ${w.label} as a plain link to ${link}`);
      chk(new RegExp(`data-support-kind=["']?${w.kind}`).test(sp), `and marks it as ${w.kind}`);
      chk(t.includes(asBuilt(w.body)), `with its own sentence`, w.body.slice(0, 50));
    } else {
      chk(!DOMAINS[w.kind].test(sp), `does not point at ${w.kind} while its link is empty`);
      chk(!t.includes(w.label), `and does not offer "${w.label}"`);
    }
  }
  if (offered.length) chk(!/data-support-pending/.test(sp), "does not say the ways are being set up when some are live");
  else chk(/data-support-pending/.test(sp) && /being set up/.test(t), "says the ways are being set up while no link is filled in");
  chk(!/<(script|iframe|img)\b[^>]*(stripe|ko-fi|kofi|github\.com\/sponsors)/i.test(sp), "loads no script, frame or image from a payment processor");
  // What a donation pays for is said in general words: no providers,
  // no prices (owner decision 2026-10-08: costs are not public).
  chk(/Keeping the site online, free and without ads/.test(t), "says what a donation pays for, in general words");
  chk(!/\$\d/.test(t), "and names no price");
  if (offered.length) chk(t.includes("this site never sees your card"), "says the site never sees a card, beside the ways to give");
  for (const s of [
    "Nothing is unlocked.",
    "no premium tier, no early access, no feature kept back for people who paid",
    "No subscription unless you want one.",
    "No receipts for tax.",
    "A payment made by mistake is refunded if you write within fourteen days.",
    "Names, and nothing else, go on the supporters wall",
  ]) chk(t.includes(asBuilt(s)), `says "${s.slice(0, 60)}"`);
}

console.log("\nB. the supporters wall");
const wall = page("/supporters/");
chk(!!wall, "/supporters/ was built");
if (wall) {
  const t = text(wall);
  chk(/Nobody is listed for paying; everybody here asked\. Amounts are never shown\./.test(t), "says how a name gets there and that amounts are never shown");
  if (supporters.length) {
    for (const s of supporters) chk(t.includes(s.name), `names ${s.name}`);
    chk(!/data-supporters-empty/.test(wall), "does not show the empty state with names on the wall");
    chk(!/\$\s?\d/.test(t), "shows no amounts");
  } else {
    chk(/data-supporters-empty/.test(wall) && /Nobody on the wall yet/.test(t), "shows the empty state while nobody is on the wall");
  }
}

console.log("\nC. the money pages agree");
const say = (route, sentence) => {
  const html = page(route);
  if (html === null) { chk(false, `${route} was built`, "missing"); return; }
  chk(text(html).includes(asBuilt(sentence)), `${route} says "${sentence.slice(0, 64)}${sentence.length > 64 ? "..." : ""}"`);
};
say("/terms/", "A donation is a gift to the site's maintainer, not a purchase.");
say("/terms/", "It buys no feature, no priority and no perk");
say("/terms/", "Gifts are not refundable, with one exception");
say("/terms/", "Payments are handled by Stripe, Ko-fi or GitHub Sponsors under their own terms; this site never sees your card.");
say("/privacy/", "Giving money happens on the processor's own page (Stripe, Ko-fi or GitHub Sponsors), under its privacy policy.");
say("/privacy/", "Nothing from any of them runs on this site: no script, no widget, no pixel.");
say("/why-contribute/", "Chip in.");
/* The contribute hub said "Support the site" until one contact page
   replaced it (31 October 2026); every page's footer links Support. */

console.log("\nD. the roads to the support page");
for (const route of ["/", "/contact/", "/why-contribute/", "/supporters/", "/privacy/", "/terms/"]) {
  const html = page(route);
  chk(!!html && /href=["']?\/support\/["'\s>]/.test(html), `${route} links to /support/`);
}
/* The footer, on every page, and the phone menu's More (decision 41 of
   31 October), name it Support. */
chk(/<footer[^>]*site-footer[\s\S]*href=["']?\/support\/["'\s>][^>]*>Support<\/a>/.test(page("/") || ""), "the footer has a Support link");
chk(/<dialog[^>]*id=["']?phone-menu["'\s>][\s\S]*href=["']?\/support\/["'\s>][^>]*>Support<\/a>[\s\S]*<\/dialog>/.test(page("/") || ""), "and so does the phone menu");

console.log("\nE. nothing contradicts it");
const all = [];
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "og") walk(p); }
    else if (n === "index.html") all.push(p);
  }
})(SITE);
chk(all.length > 200, "the built site was read", `${all.length} pages`);
const offenders = [];
for (const f of all) {
  const t = text(readFileSync(f, "utf8"));
  if (/open a pull request|pull requests? (are )?welcome/i.test(t)) offenders.push(f.slice(SITE.length) + ": pull request");
  if (/donor(s)? (get|receive|unlock)|perks? for (donors|supporters)|supporter(s)?-only|premium tier for/i.test(t) && !/No perks for donors|no perks/i.test(t)) offenders.push(f.slice(SITE.length) + ": perks");
}
chk(offenders.length === 0, "no page invites a pull request or promises donors a perk", offenders.slice(0, 4).join(" | "));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
