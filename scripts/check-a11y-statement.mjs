#!/usr/bin/env node
/* The accessibility statement, /accessibility/ (release 279;
   plans/accessibility.md, phase 6, item 4; the owner, December 1, 2026:
   "aim at WCAG 2.2 AA and say plainly where the site falls short").

   A statement is only worth reading while it is true, so this gate ties
   its key sentences to what they speak of. A sentence pinned here
   changes in the same commit as this gate (CLAUDE.md).

   Node (the source):
     A. The page: an article titled Accessibility, whose key sentences
        say the site aims at WCAG 2.2 AA and does not claim it, that the
        hand tests are not done, which games need sight and speed, and
        how to report a problem through the contact form. It claims no
        conformance, holds no email address and nothing that invites
        one, and none of its lines is the accounts build's alone.
     B. What it says is so: every link into Settings is an id Settings
        keeps (scripts/lib/anchors/settings-ids.json), the guide link a
        heading of the guide; Read the test aloud has the three
        levels the page lists, each word first; the games it names are
        games, and real-time ones; the fonts it names are fonts made to
        be easy to read; the contrast ratios are the theme gate's, and
        the sizes the calm gate's. The hand tests have no results
        recorded (notes/screen-reader-hand-tests.md): when they do, the
        sentences that say they are not done must change.
     C. It is linked: the footer's The site group, the site map, search,
        Settings under Accessibility, and the guide's Accessibility;
        calm measures it; plans/accessibility.md says item 4 is done;
        release-check runs this gate in both builds.
   The build (_site, either build; skipped, and said so, without one):
     D. /accessibility/ is built with its h1 and every pinned sentence as
        the build sets it; every page's footer, /settings/accessibility/,
        /sitemap/, /sitemap.xml and the search data link it; no "@" in
        its main text.

   Usage: node scripts/check-a11y-statement.mjs    (npm run a11y-statement)
          after OG_SKIP=1 npm run build for the build half */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { smartQuotes } from "../src/assets/js/util/typeset.js";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const imp = async (p) => (await import(pathToFileURL(join(ROOT, p)).href)).default;

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "  " + String(detail).slice(0, 300) : ""}`);
};

/* The sentences the statement must keep, as written in the source. */
const PINNED = [
  "I aim for the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA on every page.",
  "The site does not meet that standard everywhere yet, so I do not claim that it does.",
  "I have not done those tests yet.",
  "Until they pass, I do not claim that the site meets the standard.",
  "In Catch the Word, Punctuation Storm, Star Shooter, and Skyline Guard, words fall or drift toward you and must be typed before they land.",
  "Escape pauses every game.",
  "In some themes the two are close in color, so the cursor is the surest guide to your place.",
  "If something on the site gets in your way, tell me through the contact form, under Report a problem.",
];
/* Markdown links out, so a pinned sentence reads as the page does. */
const plain = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "");

// ───────────────────────────────────────────────────────────── A. the page
console.log("\nA. the page");
const SRC = read("src/accessibility.md");
const fm = (SRC.match(/^---\n([\s\S]*?)\n---\n/) || [])[1] || "";
const body = SRC.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/\{#[\s\S]*?#\}/g, " ");
const flat = plain(body).replace(/\s+/g, " ");
chk(/^layout: layouts\/article\.njk$/m.test(fm) && /^title: "Accessibility"$/m.test(fm) && /^description: ".+"$/m.test(fm),
  "an article titled Accessibility, with a description", fm);
const missing = PINNED.filter((s) => !flat.includes(s));
chk(missing.length === 0, `its ${PINNED.length} key sentences are there, word for word`, missing.join(" | "));
chk(/\]\(\/contact\/\?about=problem\)/.test(body), "Report a problem links the contact form with the topic chosen");
const heads = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
chk(JSON.stringify(heads) === JSON.stringify(["Where the site stands", "What helps", "How I check it", "Where it falls short", "Report a problem"]),
  "its parts: where the site stands, what helps, how I check it, where it falls short, and how to report a problem", heads.join(" | "));
const claims = flat.match(/\b(?:conforms?|conformant|compliant|compliance|fully accessible|meets WCAG|level AAA)\b/i);
chk(!claims, "it claims no conformance until the hand tests pass (plans/accessibility.md, phase 6)", claims && claims[0]);
const mail = SRC.match(/e-?mail|mailto:|@[a-z0-9-]+\.[a-z]/i);
chk(!mail, "no email address, and no word inviting one (CLAUDE.md)", mail && mail[0]);
chk(!/site\.accounts|\{%-?\s*if\b/.test(body), "nothing on it belongs to one build: every sentence is true in both");

// ───────────────────────────────────────────────────── B. what it says is so
console.log("\nB. what it says is so");
{
  const anchors = JSON.parse(read("scripts/lib/anchors/settings-ids.json"));
  const kept = new Set([...(anchors.ids || []), ...Object.keys(anchors.aliases || {})]);
  const toSettings = [...body.matchAll(/\]\(\/settings\/#([\w-]+)\)/g)].map((m) => m[1]);
  const lost = toSettings.filter((id) => !kept.has(id));
  chk(toSettings.length >= 8 && lost.length === 0, `its links into Settings are ids Settings keeps in both builds (${toSettings.length})`, lost.join(", "));
  /* A heading of the guide written with its own id (<h3 id="...">). */
  const guide = pageSource("src/guide.md");
  const toGuide = [...body.matchAll(/\]\(\/guide\/#([\w-]+)\)/g)].map((m) => m[1]);
  chk(toGuide.length >= 1 && toGuide.every((id) => new RegExp(`<h[23] id="${id}"`).test(guide)), "its link into the Field Manual is a heading of the guide", toGuide.join(", "));
  chk(existsSync(join(ROOT, "src/dictation.njk")), "Dictation, which it links, is a page");
  /* Release 279 made the jump from a page's contents honor reduced
     motion, so the page no longer lists it among the shortfalls. */
  const toc = read("src/assets/js/auto-toc.js");
  chk(/if \(behavior === "smooth" && reduceMotion\(\)\) behavior = "auto";/.test(toc) && /prefers-reduced-motion: reduce/.test(toc) && !/heading from a page's contents still slides/.test(flat),
    "a jump from a page's contents is made at once with reduced motion, and the page does not say it slides");
  chk(/^## 14\. Reporting a problem/m.test(read("notes/screen-reader-hand-tests.md")) && /spam check/.test(read("notes/screen-reader-hand-tests.md")),
    "the hand tests check the contact form, its spam check included, as the way to report a problem");
}
{
  const { controls } = await import(pathToFileURL(join(ROOT, "src/assets/js/util/settings-copy.js")).href);
  const ra = controls["pref-readAloud"];
  const labels = (ra && ra.choices || []).map((c) => c.label);
  chk(JSON.stringify(labels) === JSON.stringify(["Each word as you reach it", "Each word, and every mistake", "Nothing while you type"]),
    "Read the test aloud has the three levels the page lists, in its order", labels.join(" | "));
  chk(/sets what you hear while you type: each word as you reach it, each word and every mistake, or nothing until the end\./.test(flat),
    "and the page lists them so");
  const meta = await import(pathToFileURL(join(ROOT, "src/assets/js/util/settings-meta.js")).href);
  chk(meta.DEFAULTS && meta.DEFAULTS["pref-readAloud"] === "words", "each word is the default", meta.DEFAULTS && meta.DEFAULTS["pref-readAloud"]);
  const sw = controls["pref-singleKeyShortcutsOff"];
  chk(!!sw && /Turn off/.test(sw.label), "the one-key shortcuts can be turned off, as it says", sw && sw.label);
}
{
  const games = await imp("src/_data/games.js");
  const named = (/In (.+?), words fall or drift toward you/.exec(flat) || [, ""])[1].replace(/,? and /, ", ").split(/, /).filter(Boolean);
  const byTitle = new Map(games.map((g) => [g.title, g]));
  const unknown = named.filter((n) => !byTitle.has(n));
  chk(named.length >= 2 && unknown.length === 0, `the games it names are games (${named.join(", ")})`, unknown.join(", "));
  const notFalling = named.filter((n) => byTitle.has(n) && !/\b(?:fall|falling|drift)/i.test(`${byTitle.get(n).goal} ${byTitle.get(n).hook}`));
  chk(notFalling.length === 0, "each is a game of falling or drifting words, by its own description", notFalling.join(", "));
  const shell = read("src/assets/js/games/shell.js");
  chk(/onEscape: \(\) => \{ if \(state === "play" \|\| state === "count"\) pause\(\)/.test(shell), "Escape pauses a game in the game shell, as it says");
}
{
  const { TYPING_FONTS } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/typing-fonts.js")).href);
  const named = (/such as (.+?)\. The \[?text size/.exec(body) || [, ""])[1].replace(/,? and /, ", ").split(/, /).filter(Boolean);
  const bad = named.filter((n) => !TYPING_FONTS.some((f) => f.family === n && f.group === "read"));
  chk(named.length >= 2 && bad.length === 0, `the fonts it names are typing fonts made to be easy to read (${named.join(", ")})`, bad.join(", "));
}
{
  const themes = read("scripts/check-themes.mjs");
  chk(/\["fg-0", 4\.5\]/.test(themes) && /\["focus", 3\]/.test(themes) && /\["bad", 3\]/.test(themes) && /\["accent", 3\]/.test(themes)
    && /4\.5 to 1 for text and 3 to 1 for the rest/.test(flat), "the contrast it names is the theme gate's: 4.5 to 1 for text, 3 to 1 for the cursor, the wrong-key color and the focus ring");
  const measure = read("scripts/lib/calm/measure.mjs");
  chk(/target = 44,/.test(measure) && /minText = 12\b/.test(measure) && /controls smaller than 44 pixels, text smaller than 12 pixels, and anything that scrolls sideways/.test(flat),
    "the sizes it names are the calm gate's: controls under 44 px, text under 12 px, and sideways scroll");
}
{
  const notes = read("notes/screen-reader-hand-tests.md");
  const results = /^#+ *(?:Results|What I heard|Tested on|Test results)\b/im.test(notes);
  chk(!results, "the hand tests have no results recorded yet, so the page may say they are not done; when they do, change those sentences and this check together");
}

// ───────────────────────────────────────────────────────────── C. linked
console.log("\nC. linked from every place a person looks");
{
  process.env.GT_ACCOUNTS = "";
  const nav = await imp("src/_data/navigation.js");
  const f = nav.footer.find((i) => i.href === "/accessibility/");
  chk(!!f && f.label === "Accessibility" && !f.menuOnly && /accessibility/.test(f.keywords) && /screen reader/.test(f.keywords),
    "the footer links it as Accessibility, with words search finds it by", f && JSON.stringify(f));
  const at = nav.footer.findIndex((i) => i.href === "/accessibility/");
  chk(at > 0 && nav.footer[at - 1].href === "/privacy/", "right after Privacy");
  const site = (nav.directory || []).find((g) => g.id === "site");
  chk(!!site && site.items.some((i) => i.href === "/accessibility/"), "so the footer's The site group holds it");
  chk(nav.searchIndex.some((i) => i.url === "/accessibility/"), "and the search index lists it");
}
{
  const search = read("src/assets/js/search.js");
  chk(/\{ title: "Accessibility", url: "\/accessibility\/", section: "More", keywords: "[^"]*screen reader[^"]*" \}/.test(search), "search's own list names it, with its words");
  {
    const map = read("src/sitemap-human.njk");
    const group = (/<h2>Legal and accessibility<\/h2>[\s\S]*?<\/details>/.exec(map) || [""])[0];
    chk(/<li><a href="\/accessibility\/">Accessibility<\/a>: /.test(group), "the site map lists it, under Legal and accessibility");
  }
  const settings = pageSource("src/settings.njk");
  const acc = read("src/_includes/partials/settings/accessibility.njk");
  chk(/row\.opens\("accessibility-page-link", \{ label: "The accessibility page", href: "\/accessibility\/" \}\)/.test(acc)
    && acc.indexOf("accessibility-page-link") < acc.indexOf('row.endgroup("screen-reader")') && acc.indexOf("accessibility-page-link") > acc.indexOf('row.group("screen-reader")')
    && settings.includes("accessibility-page-link"),
    "Settings, Accessibility, has The accessibility page under Screen reader");
  const before = JSON.parse(read("scripts/lib/settings-pages/before.json"));
  chk(["off", "on"].every((b) => (before[b].accessibility || []).includes("accessibility-page-link")), "and check-settings-pages expects it there in both builds");
  chk(/\]\(\/accessibility\/\)/.test(read("src/_includes/partials/guide/about.md")), "the guide's Accessibility links it");
  chk(/slug: "accessibility", url: "\/accessibility\/", builds: BOTH/.test(read("scripts/lib/calm/pages.mjs")), "calm measures it, in both builds");
  chk(/\*\*Item 4 done on December 1, 2026 \(release 279\)/.test(read("plans/accessibility.md")), "plans/accessibility.md says phase 6's statement is done");
  const rc = read("scripts/release-check.mjs");
  const both = (/const BOTH_BUILDS = \[([\s\S]*?)\];/.exec(rc) || [, ""])[1];
  chk(/"a11y-statement"/.test(both), "release-check runs this gate in both builds");
}

// ─────────────────────────────────────────────────────────── D. the build
console.log("\nD. the build");
const built = (p) => { const f = join(SITE, p); return existsSync(f) ? readFileSync(f, "utf8") : null; };
const html = built("accessibility/index.html");
if (!built("index.html")) {
  console.log("  SKIP  no _site to read: build first (OG_SKIP=1 npm run build)");
} else {
  const accounts = /<meta name="?gt-api"?/.test(built("index.html"));
  console.log(`  (accounts ${accounts ? "on" : "off"})`);
  const asBuilt = (s) => smartQuotes(" " + s).slice(1);
  const text = (h) => (h || "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/?(?:a|strong|em|b|i|code|span|abbr|time|small|mark)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&#8217;/g, "’")
    .replace(/\s+/g, " ");
  chk(!!html, "/accessibility/ is built");
  const main = ((html || "").match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  chk(/<h1\b[^>]*>Accessibility<\/h1>/.test(main), "with its h1");
  const words = text(main);
  const lost = PINNED.map(asBuilt).filter((s) => !words.includes(s) && !words.includes(s.replace(/’/g, "'")));
  chk(lost.length === 0, "every pinned sentence is on the built page", lost.join(" | "));
  chk(!/@/.test(words), "no @ in its words");
  const foot = (h) => ((h || "").match(/<footer\b[\s\S]*?<\/footer>/) || [""])[0];
  const pages = ["index.html", "privacy/index.html", "settings/index.html", "guide/index.html", "accessibility/index.html"];
  const noFoot = pages.filter((p) => !/href="?\/accessibility\/"?[^>]*>Accessibility</.test(foot(built(p))));
  chk(noFoot.length === 0, "the footer links it on every page read", noFoot.join(", "));
  chk(/aria-current="?page"?/.test((foot(html).match(/<a[^>]*href="?\/accessibility\/"?[^>]*>/) || [""])[0]), "and marks it as the current page on its own");
  chk(/id="?accessibility-page-link"?[^>]*href="?\/accessibility\/"?|href="?\/accessibility\/"?[^>]*id="?accessibility-page-link"?/.test(built("settings/accessibility/index.html") || ""), "/settings/accessibility/ has The accessibility page");
  chk(/href="?\/accessibility\/"?/.test(((built("sitemap/index.html") || "").match(/<main\b[\s\S]*?<\/main>/) || [""])[0]), "the site map links it");
  chk(/\/accessibility\/<\/loc>/.test(built("sitemap.xml") || ""), "sitemap.xml lists it");
  chk(/"url":"\/accessibility\/"/.test(built("data/search-pages.json") || ""), "the search data lists it");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
