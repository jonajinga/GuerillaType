#!/usr/bin/env node
/* The site's promises about privacy must survive the Share button.

   Background: every page on this site used to say some version of
   "nothing leaves your device". Sharing makes that false the moment a
   reader presses Share -- a link is built, it goes to other people, and
   the numbers in it reach a server. A second claim, "analytics are wired
   in but disabled by default", had already been false since Umami was
   switched on in src/_data/site.js.

   Two facts about analytics, both settled on 2026-09-16 and both
   easy to get wrong in copy: the share page loads no analytics at all
   (base.njk skips the trackers when a page sets noAnalytics, and /r/
   does), and everywhere else the tracker carries data-exclude-search
   and data-exclude-hash, so what it records is a path with no query
   and no fragment. An earlier draft of this page said Umami recorded
   the share link's query string; it does not, and a privacy page that
   over-reports is as wrong as one that under-reports.

   So this gate reads the BUILT site, not the sources, because what a
   reader sees is _site: markdown becomes HTML, tinyhtml minifies it, and
   a gate grepping the .md files would pass while the published page said
   something else. Two consequences:

     - HTML is turned back into visible text before anything is asserted
       (section A proves the extractor works on a fixture, so this file
       cannot pass by seeing nothing).
     - A stale _site tests the previous commit, so section A refuses to
       run if _site is older than the copy it is about to check.

   What it enforces:

     B. Phrases that are now simply wrong ("no backend", "disabled by
        default", "nothing is sent to a server") appear on no page.
     C. Phrases that are true only with the Share exception ("leaves your
        device" and its relatives) appear only in a sentence that names
        Share.
     D. The new copy is actually there, as exact sentences, on the pages
        that owe the reader an explanation.
     E. The copy that must SURVIVE is still there, so nothing passes B-D
        by deleting a page.
     F. og-default.svg is gone from _site and from src, and the PNG that
        replaced it is still there.

   No browser, no server: plain Node over files on disk.

   Run: OG_SKIP=1 npm run build && npm run share-copy */
import { smartQuotes } from "../src/assets/js/util/typeset.js";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, basename } from "node:path";
import { pageFiles } from "./lib/page-source.mjs";
import { GUIDE_ALL, GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
/* The build sets the site's own words with curly quotes (eleventy.config.js
   curly-copy; plans/copy.md, Typography), so a pinned sentence is looked
   for as the build sets it. */
const asBuilt = (s) => smartQuotes(" " + s).slice(1);


const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const SITE = resolve(ROOT, "_site");

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const die = (msg) => { console.log(`  FAIL  ${msg}`); console.log("\nRUN ABORTED — counts below are partial."); console.log(`\n${pass} passed, ${fail + 1} failed`); process.exit(1); };

/* ── HTML → the words a reader sees ──────────────────────────────────
   Scripts and styles go first (the analytics page inlines a JSON blob
   that would otherwise be "text"). Then tags, then the handful of
   entities this site's copy actually uses, then whitespace. */
const ENTITIES = {
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'",
  "&nbsp;": " ", "&mdash;": "—", "&ndash;": "–", "&rarr;": "→", "&larr;": "←",
  "&middot;": "·", "&times;": "×", "&hellip;": "…", "&check;": "✓", "&copy;": "©",
};
function visibleText(html) {
  let s = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  /* Block-level tags become a space so two paragraphs do not weld into
     one word; inline tags vanish so "after the <code>#</code>." reads as
     "after the #." and a sentence stays a sentence. */
  s = s.replace(/<\/?(p|div|section|article|header|footer|nav|li|ul|ol|h[1-6]|br|tr|td|th|table|blockquote|figure|main|aside|dl|dt|dd)\b[^>]*>/gi, " ");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/&[a-z#0-9]+;/gi, (m) => (m in ENTITIES ? ENTITIES[m] : (/^&#(\d+);$/.test(m) ? String.fromCodePoint(Number(m.slice(2, -1))) : m)));
  return s.replace(/\s+/g, " ").trim();
}

function htmlFiles(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) htmlFiles(p, acc);
    else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const cache = new Map();
function pageText(route) {
  if (cache.has(route)) return cache.get(route);
  const f = route === "/" ? join(SITE, "index.html") : join(SITE, route.replace(/^\/|\/$/g, ""), "index.html");
  if (!existsSync(f)) return null;
  const t = visibleText(readFileSync(f, "utf8"));
  cache.set(route, t);
  return t;
}

/* The sentence an occurrence sits in, so "unless you press Share" has to
   be in the same breath as the claim, not somewhere else on the page. */
function sentenceAround(text, idx) {
  const before = text.lastIndexOf(". ", idx);
  const startCandidates = [before, text.lastIndexOf("! ", idx), text.lastIndexOf("? ", idx)].filter((n) => n >= 0);
  const start = startCandidates.length ? Math.max(...startCandidates) + 2 : 0;
  const rest = text.slice(idx);
  const end = rest.search(/[.!?](\s|$)/);
  return text.slice(start, end === -1 ? text.length : idx + end + 1);
}

// ── A. the gate is looking at something real ────────────────────────
console.log("\nA. build freshness and the text extractor");

if (!existsSync(join(SITE, "index.html"))) die("_site/index.html is missing — run `OG_SKIP=1 npm run build` first.");

const SOURCES = [
  "src/privacy.md", "src/guide.md",
  "src/index.njk", "src/why-contribute.njk",
  "src/_data/site.js",
];
const builtAt = statSync(join(SITE, "index.html")).mtimeMs;
const newestSrc = Math.max(...SOURCES.flatMap((f) => pageFiles(f)).map((f) => statSync(resolve(ROOT, f)).mtimeMs));
chk(builtAt >= newestSrc, "_site is newer than the copy it is about to check",
  builtAt >= newestSrc ? "" : `_site is ${Math.round((newestSrc - builtAt) / 1000)}s stale`);
if (builtAt < newestSrc) die("stale build — every assertion below would describe the previous commit.");

/* If the extractor is broken, every "phrase is absent" check below
   passes for the wrong reason. So prove it on a fixture first. */
const fx = visibleText(
  `<style>p{color:red}</style><script>var x="no backend";</script>` +
  `<p>Nothing leaves your device <b>unless</b> you press Share.</p>` +
  `<p>The words ride after the <code>#</code>.&nbsp;A share link is public.</p>` +
  `<ul><li>one</li><li>two</li></ul>`
);
chk(fx === "Nothing leaves your device unless you press Share. The words ride after the #. A share link is public. one two",
  "extractor turns minified HTML into the sentence a reader sees", JSON.stringify(fx));
chk(!fx.includes("no backend"), "extractor drops script bodies (a banned phrase in JS must not count as copy)");
chk(sentenceAround(fx, fx.indexOf("leaves your device")) === "Nothing leaves your device unless you press Share.",
  "sentenceAround returns the sentence, not the paragraph", JSON.stringify(sentenceAround(fx, fx.indexOf("leaves your device"))));
const fx2 = "Nothing leaves your device. Sharing is a separate feature.";
chk(!/share/i.test(sentenceAround(fx2, fx2.indexOf("leaves your device"))),
  "sentenceAround does NOT reach into the next sentence for its qualifier", JSON.stringify(sentenceAround(fx2, fx2.indexOf("leaves your device"))));

const files = htmlFiles(SITE);

/* Accounts are a build flag (src/_data/site.js). With them on, the
   device-only promises are qualified ("signed out, ...") and new pages
   owe new sentences; with them off, the old promises stand unqualified.
   The build says which it is through the API tag on the settings page,
   so the lists below carry a third element where the two builds differ:
   "on" or "off". */
const ACCOUNTS = /<meta\b[^>]*\bname=["']?gt-api["']?/i.test(readFileSync(join(SITE, "settings", "index.html"), "utf8"));
console.log(`\nThis build has accounts ${ACCOUNTS ? "ON" : "OFF"}. Sentences owed only by the other build are skipped.`);
const forThisBuild = (list) => list.filter((row) => !row[2] || (row[2] === "on") === ACCOUNTS);
chk(files.length > 200, "html pages scanned", `${files.length} files`);

// ── B. phrases that are now simply false, anywhere on the site ──────
console.log("\nB. claims that are no longer true at all");

/* Each of these was on the site on 2026-09-16 and each is wrong now:
   Umami is on (site.js umami.enabled), and a share link does reach a
   server. There is no qualified form of them, so they are banned. */
const BANNED = [
  "disabled by default",
  "wired in but disabled",
  "no backend",
  "Nothing is sent to a server",
  "None of it leaves your browser",
];
/* True with accounts off, false with them on. There is no qualified form
   of "no accounts". The changelog is exempt: its older entries describe
   the site as it was, and history is not retracted. */
const BANNED_WITH_ACCOUNTS = ["No accounts.", "There are no accounts", "has no accounts", "no accounts, no cookies", "localStorage only", "There is no database.", "No application server", "no application server to provision", "Bests stay on this device", "No cookies for tracking, sessions", "without adding accounts", "There's no data to sell"];
/* And the other way round: a build without accounts must not talk about
   an account service it does not have (the changelog and roadmap, which
   describe what is coming, excepted). */
const BANNED_WITHOUT_ACCOUNTS = ["account service", "sign-in link"];
for (const phrase of [...BANNED, ...(ACCOUNTS ? BANNED_WITH_ACCOUNTS : BANNED_WITHOUT_ACCOUNTS)]) {
  const hits = [];
  for (const f of files) {
    if (ACCOUNTS && BANNED_WITH_ACCOUNTS.includes(phrase) && /[\\/]changelog[\\/]/.test(f)) continue;
    if (!ACCOUNTS && BANNED_WITHOUT_ACCOUNTS.includes(phrase) && /[\\/](changelog|roadmap)[\\/]/.test(f)) continue;
    let html = readFileSync(f, "utf8");
    /* The comparison (release 522, plans/compare.md) quotes what was
       seen on each compared site, such as an "emailed sign-in link": those
       cells describe that site, not this one, so the accounts-off
       words are not looked for in them. GuerillaType's own cells
       (cmp-ours) and the rest of the page are still read. The built
       page leaves out </td>, so a cell ends at the next table tag. */
    if (!ACCOUNTS && BANNED_WITHOUT_ACCOUNTS.includes(phrase) && /[\\/]compare[\\/]/.test(f)) html = html.replace(/<td(?![^>]*\bcmp-ours\b)(?:\s[^>]*)?>[\s\S]*?(?=<\/?(?:td|th|tr|thead|tbody|tfoot|table)\b)/gi, " ");
    const t = visibleText(html);
    if (t.toLowerCase().includes(phrase.toLowerCase())) hits.push(f.slice(SITE.length));
  }
  chk(hits.length === 0, `no page says "${phrase}"`, hits.slice(0, 4).join(", "));
}

/* Round 4. "browsers never send it to a server" is an overreach, and
   it was on nine pages. What is true: the fragment is never in an HTTP
   request to THIS site, which is a fact about how browsers work. What
   is not true: that no server anywhere ever holds your words. Pick
   Telegram or email in the share sheet and the whole link, fragment and
   all, IS the message -- the service carrying it has the text, because
   the recipient has to be able to read it. So a page may say "to this
   site", and it may say where the words travel, but it may not promise
   "anywhere", "anyone" or "a server". */
const OVERREACH = [
  /browsers?\s+(?:never\s+sends?|do(?:es)?\s+not\s+send)[^.]{0,40}\b(?:any\s+server|a\s+server|anyone|anywhere)\b/i,
  /never\s+reach(?:es|ed)?\s+a\s+server/i,
  /a\s+server\s+never\s+sees/i,
];
const overreaching = [];
for (const f of files) {
  const t = visibleText(readFileSync(f, "utf8"));
  for (const re of OVERREACH) {
    const m = t.match(re);
    if (m) overreaching.push(`${f.slice(SITE.length)}: "${m[0]}"`);
  }
}
chk(overreaching.length === 0,
  "no page promises the part after # reaches no server at all (it reaches whoever you send the link to)",
  overreaching.slice(0, 4).join(" | "));

// ── C. phrases that are true only with the Share exception ──────────
console.log("\nC. every 'nothing leaves' claim carries the Share exception");

const QUALIFIED = [
  "leaves your device",
  "leave your device",
  "leaves the device",
  "leaves this device",
  "leaves your browser",
  "leave your browser",
];
let unqualified = [];
let qualifiedSeen = 0;
for (const f of files) {
  const t = visibleText(readFileSync(f, "utf8"));
  for (const phrase of QUALIFIED) {
    let i = t.toLowerCase().indexOf(phrase);
    while (i !== -1) {
      const sentence = sentenceAround(t, i);
      /* "Privacy says what leaves your device" names where to read it,
         and promises nothing (December 16, 2026). */
      if (/share/i.test(sentence)) qualifiedSeen++;
      else if (/\bwhat (?:it |the site )?(?:leaves|leave)\b|\bwhat leaves\b/i.test(sentence)) { /* a pointer, not a claim */ }
      else unqualified.push(`${f.slice(SITE.length)}: "${sentence.slice(0, 110)}"`);
      i = t.toLowerCase().indexOf(phrase, i + phrase.length);
    }
  }
}
/* Six until the about page joined the guide (8 November 2026), where
   its claim and the guide's own were one sentence twice. */
chk(qualifiedSeen >= 5, "the qualified claims are still on the site (this gate is not passing on an empty site)", `${qualifiedSeen} occurrences`);
chk(unqualified.length === 0, "no page claims nothing leaves the device without naming Share", unqualified.slice(0, 4).join(" | "));

// ── D. the new copy, as exact sentences, on the pages that owe it ───
console.log("\nD. what the pages now say");

const MUST = [
  ["/privacy/", "Sharing a result or a page"],
  /* Wikipedia (8 November 2026): looking up an article asks this site. */
  /* A background picture from an address (9 November 2026) asks that site for it. */
  ["/privacy/", "Nothing leaves your device unless you press Share, look up a Wikipedia article (the Wikipedia modifier looks one up for you), use a typing font that comes from a font service, or choose a background picture from another site's address.", "off"],
  /* A private progress link (release 73) sends a few stats when it is
     made, with or without an account. */
  /* Release 363: the guide and chat send what you write; the box asks whether I am online. */
  /* Release 532 put Ask the guide, the coach and chat behind switches, so the
     sentence is pinned in the parts that hold whichever is on. */
  ["/privacy/", "Signed out, nothing leaves your device unless you press Share, race, look up a Wikipedia article (the Wikipedia modifier looks one up for you),", "on"],
  ["/privacy/", "apart from the anonymous requests for the site totals,", "on"],
  ["/privacy/", "a ranked board's spread of speeds, a quote's board, today's daily board, and the weekly hour's text.", "on"],
  ["/privacy/", "Making a progress link, or being in a class or a family, sends a few of your stats, with or without an account.", "on"],
  ["/privacy/", "Signed out, pressing Share, making a progress link, and being in a class or a family are the only ways anything about your typing leaves this device", "on"],
  ["/privacy/", "Wikipedia sees this site's request, not your address, your browser, your cookies, or anything else about you: nothing from your request is passed on. This site keeps no record of who asked for what."],
  ["/privacy/", "Search words and the names of articles never reach the analytics."],
  /* Release 41c: word lists and texts go to the account too. */
  ["/privacy/", "Signed in, your profiles, word lists, and texts also go to your own account", "on"],
  /* The rating (release 37, Q10): what it keeps and who sees it. */
  ["/privacy/", "For each season the server keeps, for each text you typed, your best run on it: its board, layout, speed, accuracy, length, difficulty, points, and time, and the rating worked out from them.", "on"],
  ["/privacy/", "Turn Show my rating off and only you see your rating;", "on"],
  ["/privacy/", "If you sign in", "on"],
  ["/privacy/", "Google and GitHub also offer your name and their picture of you. Neither is stored.", "on"],
  ["/privacy/", "What sync never stores.", "on"],
  /* Your own background picture (look extras) is kept on the device too. */
  /* Release 41c: what goes now, and the caps a text is held to. */
  ["/privacy/", "The text you typed in a run, apart from your own texts and word lists. The keystroke replays of runs that are not personal bests. Your own background picture. The text of the Wikipedia articles you opened, apart from the words you highlight in them. A text of yours past 2,000,000 characters, or past the 20,000,000 your account holds, its title, and your highlights and notes on it. The words you mistype in your own texts. A profile you keep on this device only.", "on"],
  ["/privacy/", "So are your word lists, the keys that delete your short links and update or withdraw your progress links, the keystroke replay of each personal best, and your texts, up to 2,000,000 characters each and 20,000,000 in all. A text past that stays on this device, and Your texts marks it On this device only.", "on"],
  ["/privacy/", "Then the words of each of your texts, held once for all your devices, up to 2,000,000 characters a text and 20,000,000 in all, counted by the server, a removed text included until you delete it for good; a text past that stays on its device, with its title and your highlights on it.", "on"],
  ["/privacy/", "A text's words leave your account when you delete the text for good, which a removed text is after 30 days if you do not put it back first, or when it grows past 2,000,000 characters. A personal best's replay leaves it when the best is beaten.", "on"],
  ["/privacy/", "Signed in, it goes to your own account with the rest of the profile, as a book's place does. The text of the articles does not, apart from the words you highlight in them.", "on"],
  ["/privacy/", "The copies are merged in your browser, never on the server, which only holds them.", "on"],
  ["/privacy/", "Signed in, one first-party cookie holds your session", "on"],
  ["/privacy/", "Delete account", "on"],
  /* Public profiles (M4): what is published, that it is off until
     turned on, and how it is withdrawn. Your public page (/you/page/)
     says the same list in its own words, behind its information button. */
  ["/privacy/", "A public profile starts on: once you sign in, your browser publishes a short summary of the profile you have open", "on"],
  ["/privacy/", "the service keeps that you turned it off, so no device of yours publishes it again until you turn it back on.", "on"],
  ["/privacy/", "Show my level and streak covers your level with the keyboard layout it is on, your measured speed, the speed your level is worked out from, a skill number that comes with them and that the page does not show, and your current streak.", "on"],
  /* The public page is open to people you blocked too, and says so. */
  ["/privacy/", "A page anyone can open without an account shows it to everyone, a person you blocked included: a leaderboard, an open duel's page, a race open to watch, and your public page while it is on.", "on"],
  /* Rank over time (release 36, the later part): what is kept, and for
     how long. */
  ["/privacy/", "The server keeps each day's places for a year, or until you turn them off.", "on"],
  ["/privacy/", "A part you turn off is not sent at all.", "on"],
  ["/privacy/", "Every one of those is a number or a name from the site's own lists.", "on"],
  ["/privacy/", "It never shows your email address, your profile's name, the text you typed, or anything you wrote: there is no field on it for words.", "on"],
  ["/privacy/", "The numbers from your browser are labeled as recorded there, because nothing checked them; only replayed leaderboard runs are labeled verified.", "on"],
  ["/privacy/", "Turn the switch off. The summary is deleted from the server at once, not hidden, and the address stops working", "on"],
  ["/privacy/", "Deleting your account deletes the public profile with everything else.", "on"],
  ["/you/page/", "Public page", "on"],
  ["/you/page/", "A profile name, an email address, or text you typed.", "on"],
  ["/you/page/", "Turning the page off deletes it at once.", "on"],
  /* Leaderboards (M5): what a submission stores and publishes, how it
     comes down, what a signed-out visitor's browser asks for, reports
     and blocks, and board conduct. */
  /* Runs post themselves (23 November 2026). */
  ["/privacy/", "Signed in, a ranked run, a test on the main page with a ranked board's exact settings, and a run of a quote that has a board of its own go to the leaderboard as soon as they end, if your browser finds them ones the server would take and Post my runs to the boards is on.", "on"],
  /* Post my runs to the boards (24 November 2026): the boards' own
     switch, which the service holds for every device. */
  ["/privacy/", "Turn it off and no run of yours reaches a board, from any device: the server keeps that you turned it off, and the time, and refuses every run you send until you turn it back on.", "on"],
  ["/privacy/", "your runs on the leaderboards, your public page, your rating", "on"],
  ["/privacy/", "Posting a run sends its numbers, its keystroke log, and the keyboard layout chosen in Settings.", "on"],
  /* Release 31: "faster than N%" compares a run with a board's spread
     in the browser; the request carries nothing about the run. */
  ["/privacy/", "your speed is not sent, and the comparison is made in your browser.", "on"],
  ["/privacy/", "All of that is public: anyone can see the entry and watch the replay of the keystroke log", "on"],
  ["/privacy/", "Remove my entries, under More on the leaderboards page, deletes every entry and every keystroke log of yours at once, and deleting your account does the same.", "on"],
  /* Release 89: what is left in a cache after Remove my entries (a
     proof is kept by none; a board only by the browser that asked, for
     its minute), and how long a report on an entry is kept. */
  ["/privacy/", "No cache keeps a replay, so from then on nobody can watch yours.", "on"],
  ["/privacy/", "Cloudflare keeps no copy of a board; a browser that opened one keeps it for a minute, so it can show your entry there until that minute is out.", "on"],
  ["/privacy/", "A report on your entry stays for 30 days after you remove the entry, so removing and resubmitting does not clear it; deleting either account deletes it at once.", "on"],
  ["/privacy/", "A report on an entry is deleted within an hour of 30 days after the entry is removed, or of 180 days after the report was made, whichever comes first; deleting either account deletes it at once.", "on"],
  /* The boards load on open, for everyone (plans/quiet.md, section 7,
     answer 2): what that request is, and that nothing of it is kept. */
  ["/privacy/", "Opening the leaderboards page asks the account service for the board on screen: its entries.", "on"],
  ["/privacy/", "Signed out, each request carries no cookie and nothing about you, and the service keeps no record of it", "on"],
  ["/privacy/", "Report on someone's entry, or on someone's race run, duel run, or open duel run, sends one of three fixed reasons, never words of your own, and so does Report on a public page.", "on"],
  ["/privacy/", "Block hides a person's entries from you and ends any follow between you", "on"],
  /* The inbox (release 35): what a notice is, what it keeps, who can
     send which, the daily limit, and how long a notice lasts. */
  ["/privacy/", "Nothing in a notice is words anybody wrote: it is numbers, a phrase from the site's own short list, a run's link, a camp's generated name, a book of the library, or which of the site's own things a friend suggests.", "on"],
  ["/privacy/", "the end of the race offers them Tell, and nothing is sent unless they press it.", "on"],
  ["/privacy/", "Your inbox names the sender only if you are friends; anyone else shows as Someone.", "on"],
  ["/privacy/", "Race notices are on until you turn them off in the inbox.", "on"],
  ["/privacy/", "Duels, reactions and phrases, and suggestions from friends are on until you turn them off in the inbox (phrases come with Reactions), and only friends can send them.", "on"],
  /* Suggest to a friend (release 57): what a suggestion keeps, and its
     own daily cap. */
  ["/privacy/", "Your inbox names it by the site's own title for it, and shows nothing it cannot find.", "on"],
  ["/privacy/", "At most 5 of them can be suggestions, counted the same way.", "on"],
  /* Handicap duels (release 58): the average kept, and who sees it. */
  ["/privacy/", "The other player sees your average only after you accept the handicap, and declining ends the duel.", "on"],
  ["/privacy/", "One account can send at most 20 notices, camp invitations, and asks to be a study partner or to type a book together a day, friend requests among them", "on"],
  ["/privacy/", "A notice in the inbox is deleted 30 days after it was made, or sooner when you delete it. A duel and a best of three are kept.", "on"],
  ["/privacy/", "a run of your own text never could.", "on"],
  ["/privacy/", "The inbox's Tell, a duel, and a camp race send a run only when you use them", "on"],
  ["/you/inbox/", "A notice is deleted after 30 days. Apart from duels and asks to race, nobody can send more than 20 a day.", "on"],
  /* The friends feed and groups (release 39; plans/boards.md, F2, F3,
     F7 and F8): sharing is off until turned on, what an event carries,
     who sees it, that turning a switch off deletes, and how long each
     thing is kept. Accounts-on only: check-inbox holds that the page
     without accounts says nothing of groups or a feed. */
  ["/privacy/", "Share with friends there starts on, and beneath it, a switch for each of the three kinds says which go; each starts on.", "on"],
  ["/privacy/", "your browser sends the account service the speed and the kind of test, which book of the library it was, or which of the site's achievements, and never the text you typed.", "on"],
  ["/privacy/", "Only your friends see it, and never anyone you have blocked or who has blocked you.", "on"],
  ["/privacy/", "Turning Share with friends off deletes everything you shared, and turning a kind off deletes what it shared.", "on"],
  ["/privacy/", "An item in the friends feed is deleted 14 days after it was made, or as soon as you turn off Share with friends or its kind.", "on"],
  ["/privacy/", "your friends see a personal best, a book finished, or an achievement unless you turn off Share with friends", "on"],
  /* Release 67: a group whose maker enters it in the group league is
     seen by name, score and place. */
  ["/privacy/", "Nobody else sees the camp at all, except by its name in the camp league, which every camp of 5 or more is in unless the person who made it turns that off (see The camp league).", "on"],
  ["/privacy/", "three numbers for the week. The account service keeps them only while you are in a camp, and only while Count me in camp totals is on.", "on"],
  ["/privacy/", "a week's time typed, runs, and best run for your camps are deleted two weeks after the week began, as soon as you are in no camp, or when you turn off Count me in camp totals.", "on"],
  /* A group race (release 41e): what it keeps, who sees it, how long. */
  ["/privacy/", "A camp race keeps each member's speed, which the server works out by replaying the keystrokes, and only the camp sees it.", "on"],
  ["/privacy/", "closes it or deletes their account, and a race in it is kept until then;", "on"],
  [GUIDE_ALL, "Each camp has a Camp race row:", "on"],
  ["/you/friends/", "On from the start. Your friends see the kinds you leave on beneath it. Turning it, or one kind, off deletes what it shared.", "on"],
  ["/you/friends/", "Each item is deleted after 14 days.", "on"],
  /* Study partners and books together (release 39, F9 and F10). */
  ["/privacy/", "the last day each of you typed, as your own device dates it; your browser sends that date when you type, and only while you have a partner.", "on"],
  ["/privacy/", "Your partner sees your rank, your codename, and whether you typed today, at the top of You, and nothing else.", "on"],
  ["/privacy/", "the chapter each of you has reached, which your browser sends when you type in that book or open Books together or the book's page.", "on"],
  ["/privacy/", "Only the two of you see it, on Books together and on the book's page.", "on"],
  ["/privacy/", "A study partner, and a book typed together, stays until either of you ends it or deletes their account, or until you stop being friends; Block deletes every one between you.", "on"],
  ["/you/books/", "Either of you can leave, which deletes it for both.", "on"],
  [GUIDE_ALL, "Yours go to your friends while Share with friends is on there, as it starts, and the switches beneath it choose which kinds go.", "on"],
  /* Social-lite (M9): what the profile holds besides runs, and that none
     of it is words; and that following is by exact handle, with no
     directory. */
  ["/privacy/", "The result tags on offer come from a fixed list of words, the lettered settings presets of before are named by a letter or by their test, a pin is an address on this site and the name the page gives it, and favorites and ratings are an id from the site's lists and a number, so none of those holds words you typed.", "on"],
  /* The names a person does type travel too, privately; the page has to
     say so rather than claim the profile holds no words at all. */
  ["/privacy/", "These do: the name of the profile, the tags you write yourself, the names you give your presets, the names you give to saved history filters, the names of your collections, your notes on runs and on texts, your word lists, and your texts and their titles.", "on"],
  /* Add friend (release 83): a request, which tells the person asked. */
  ["/privacy/", "and you can type their codename exactly under People: there is no search and no list of anyone's codenames to browse.", "on"],
  ["/privacy/", "Add friend sends someone a friend request: it follows them, and a notice in their inbox says so", "on"],
  ["/privacy/", "Decline ends it, and they are not told.", "on"],
  ["/privacy/", "Only you see those lists. Nobody is told when you block them, or when you decline their request.", "on"],
  ["/privacy/", "and a ranked run, a test with a ranked board's exact settings, or a run of a quote with a board of its own goes to its leaderboard as soon as it ends, if the server would take it and Post my runs to the boards is on, and so does a round of a game.", "on"],
  ["/terms/", "A ranked run is typed by you, at your keyboard, in one go", "on"],
  ["/terms/", "Entries are removed, and accounts kept off the boards or removed, where a run looks typed by a program, is not humanly possible, or breaks these rules.", "on"],
  ["/terms/", "Remove my entries, under More on the leaderboards page, takes all of it down at any time.", "on"],
  /* The FAQ joined the guide on 8 November 2026: its answers are in the
     sections they repeated, and the rest are under Questions and answers. */
  [GUIDE_ALL, "and opens the leaderboards, friends, duels, camps, and the rest of Compete.", "on"],
  [GUIDE_ALL, "Any other run is sent as soon as it ends: the server replays your keystrokes, puts its own numbers on the board", "on"],
  [GUIDE_ALL, "Why no leaderboards?", "off"],
  // Moved from the leaderboards heading to the guide on 31 October 2026.
  [GUIDE_ALL, "Every number on a board was measured by the server", "on"],
  // The ranked runs' rules, from the practice page's Start panel to the
  // guide, behind the Ranked runs page's information button (quiet sweep).
  [GUIDE_ALL, "There is no pause. Esc or End test ends a ranked run, and a run ended early does not go on a board.", "on"],
  [GUIDE_ALL, "There are no leaderboards and no online scoring", "off"],
  [GUIDE_ALL, "Sign in on both devices", "on"],
  [GUIDE_ALL, "Other keystroke replays and your background picture stay on the device they were made on.", "on"],
  [GUIDE_ALL, "To keep a profile on one device only, turn its switch off under Profiles in your account, on You → Account.", "on"],
  ["/you/account/", "Sync now", "on"],
  ["/you/account/", "Profiles in your account", "on"],
  ["/you/account/", "Switch a profile off to keep it on this device only.", "on"],
  [GUIDE_ALL, "That is a convenience, not a backup", "on"],  // the backup post's sentence, in the guide since 31 October 2026
  ["/privacy/", "the words ride in the fragment, the part of a link after #"],
  /* A shared run carries your picture, in both builds, and signed in it
     names you by default, with Share without my name to leave the handle
     out (release 41b, the owner's rule of 15 November 2026;
     share/share-handle.js). */
  ["/privacy/", "Then the mode, the word list, the keyboard layout, whether the run was a personal best, whether a challenge was cleared, the date, your picture unless you chose No picture, a version number for the link format, and a public content id", "off"],
  ["/privacy/", "Then the mode, the word list, the keyboard layout, whether the run was a personal best, whether a challenge was cleared, the date, your picture unless you chose No picture, your codename and rank when you share signed in, a version number for the link format, and a public content id", "on"],
  ["/privacy/", "Signed in, a run you share names you by default: its link carries your codename, your rank, and your picture. The page it opens shows your codename and your picture, with Add friend, and says the run was shared under that name and that the name has not been checked.", "on"],
  ["/privacy/", "It says you typed the run, and shows your rank, only when the account service keeps that run on a leaderboard under your codename.", "on"],
  ["/privacy/", "the page asks the account service for that run, by its codename, its board, and its dates, to check it.", "on"],
  ["/privacy/", "To share without your name, turn on Share without my name on the share sheet; it stays on in this browser until you turn it off, and the link then carries your picture alone.", "on"],
  ["/privacy/", "Signed out, a run carries your picture, unless you chose No picture, and no name.", "on"],
  ["/privacy/", "A run you share carries your picture, unless you chose No picture, and no name, and the page it opens shows it.", "off"],
  ["/privacy/", "Everyone who sees your codename on the site sees your picture beside it", "on"],
  [GUIDE_ALL, "Share without my name", "on"],
  ["/privacy/", "That is everything the site puts before the #."],
  ["/privacy/", "It never carries the text you typed, the title of one of your texts, or your keystrokes."],
  /* Release 244: one card for each kind of text and each mode since release 218. */
  ["/privacy/", "None of them shows a speed: a shared run's speed travels only in the link's words, its title and description."],
  ["/privacy/", "Browsers never send that part to this site"],
  ["/privacy/", "The fragment travels with the link, though, so it reaches whoever you send the link to, and whatever service carries it on the way."],
  ["/privacy/", "A share link is public."],
  ["/privacy/", "Nothing is drawn per visitor"],
  ["/privacy/", "Cloudflare's standard edge logs record the request for a share link"],
  ["/privacy/", "That still holds for a shared result, and the share page goes further: it loads no analytics at all, so nothing on it is counted or reported."],
  ["/privacy/", "The page a share link opens loads no analytics at all, so nothing about a shared result is counted or reported."],
  ["/privacy/", "The tracker is loaded with data-exclude-search and data-exclude-hash, so /practice/?book=custom:c_9f3a1b is recorded as /practice/."],
  ["/privacy/", "The pre-built preview image can never show one of your texts"],
  ["/privacy/", "Umami is the only analytics this site runs."],
  /* The about page and the FAQ joined the guide on 8 November 2026:
     its Sharing a run section holds the FAQ's two answers on links. */
  [GUIDE_ALL, "The site counts page views with Umami, cookieless and without personal data"],
  [GUIDE_ALL, "Browsers never send that part to this site."],
  [GUIDE_ALL, "it travels with the link, so it goes wherever you send it."],
  [GUIDE_ALL, "Sharing a run"],
  [GUIDE_ALL, "A link has two parts, and the difference is the whole privacy story."],
  [GUIDE_ALL, "The words of one of your texts travel in the part of the link after the #."],
  [GUIDE_ALL, "So a long link never shows this site your words. Where you send the link is your choice, and whoever opens it sees everything in it."],
  [GUIDE_ALL, "Nothing is shared until you press Share."],
  [GUIDE_ALL, "the mode, the word list, the keyboard layout, whether it was a personal best, whether a challenge was cleared, the date, a version number for the link format"],
  [GUIDE_ALL, "The page that opens a share link loads no analytics at all, so nothing about the run is counted or reported."],
  [GUIDE_ALL, "unless you press Share"],
  [GUIDE_ALL, "Nothing leaves your device unless you press Share, look up a Wikipedia article, use a typing font that comes from a font service, or choose a background picture from another site.", "off"],
  /* Release 72 added the quiet ticker's note of a book read to its end
     or a lesson stage passed. */
  /* Release 363: asking the guide and writing to me in chat send what you write. */
  [GUIDE_ALL, "Signed out, nothing leaves your device unless you press Share, race on the Race page or from a race's link, make a progress link, join a class or a family, look up a Wikipedia article,", "on"],
  [GUIDE_ALL, "apart from an anonymous count of each run for the site totals, which may name one word of the site's own word lists, an anonymous note when you read a book of the library to its end or pass a lesson stage, and anonymous requests for what everyone shares, such as how a ranked board is spread across speeds, the typical typist's speed on a text, the day's count of personal bests, the words everyone misses, or the runs on today's daily board, which carry nothing you typed.", "on"],
  ["/why-contribute/", "The one other way is a run that goes to a leaderboard: signed in, a ranked run posts itself when it ends", "on"],
  [GUIDE_ALL, "The words reach anyone else only by a file you send or a share link you build yourself."],
  [GUIDE_ALL, "The text stays on your device unless you share a run of it or send it as a file", "off"],
  [GUIDE_ALL, "The text stays on your device. Signed in, the account service stores its words too, compressed, so your other devices can fetch them. They are not locked with a key that only you hold, so the service that stores them could read them. No other visitor can open them, I use them for nothing else, and removing a text for good, or deleting your account, deletes them.", "on"],
  /* Settings' Backup and transfer said "Everything stays on your device
     until you export it, or share a result" until release 41a, part 2,
     which took privacy sentences off the screens (plans/boards.md,
     41a.4); the privacy page and the guide keep the fact. */
  ["/why-contribute/", "nothing you actually type ever leaves your browser unless you press Share or search Wikipedia here"],
  [GUIDE_ALL, "the words ride in the part of the link after the #"],
  /* Short links (1 November 2026): a run of a public text may be kept
     on this site so its link can be short. Every one of these is true
     with the store bound and without it: "may", and the fallback said
     out loud. scripts/check-short-links.mjs holds the behavior. */
  ["/privacy/", "A short link, for a run of a public text."],
  ["/privacy/", "Share may ask this site to keep the run so that its link can be short"],
  ["/privacy/", "To make one, your browser sends this site everything the long link carries, the part after the # included"],
  ["/privacy/", "The site keeps exactly that for a year, and then deletes it."],
  ["/privacy/", "Nothing kept with it says who made it: no account, no IP address, no name.", "off"],
  /* With accounts, "else": the short link keeps what the long one
     carries, the handle included when it carries one. */
  ["/privacy/", "Nothing else kept with it says who made it: no account, no IP address, no name.", "on"],
  ["/privacy/", "Anyone with the short link can open the run, as with the long one; it is listed nowhere, and nobody can find it without the link."],
  ["/privacy/", "When a short link cannot be made, Share uses the long link instead."],
  ["/privacy/", "The one exception is a short link, below, which Share makes by sending the run to this site itself."],
  ["/privacy/", "When this browser makes a short link, it keeps a key that can delete it, in localStorage and nowhere else.", "off"],
  /* Release 41c: the keys go to the account, so a link can be deleted from any device. */
  ["/privacy/", "When this browser makes a short link, it keeps a key that can delete it, in localStorage, and signed in in your own account too, so any device you sign in on can delete it.", "on"],
  ["/privacy/", "deletes the run from this site at once; for about a minute after, a copy can still open in other parts of Cloudflare's network."],
  ["/privacy/", "A run of one of your texts never gets a short link, so sharing it never sends its words to this site."],
  ["/privacy/", "Analytics never hear a short link or its code."],
  [GUIDE_ALL, "To make it, Share sends this site the whole run, the part after the # included"],
  [GUIDE_ALL, "and the site keeps it for a year so that the short link can open it. It holds no account and no address."],
  [GUIDE_ALL, "A run of one of your texts never gets one."],
  [GUIDE_ALL, "A run of your own text never gets a short link."],
  [GUIDE_ALL, "a short link keeps a run of a public text on this site for a year"],
  [GUIDE_ALL, "A run of one of your texts keeps the long link, with its words after the #."],
  [GUIDE_ALL, "A run of a public text, such as a word list, a quote, or a lesson, may get a short link instead"],
  /* Release 41a, part 2 (plans/boards.md, 41a.4): privacy sentences came
     off the screens, down to one plain fact where a person must act or
     could lose something. Each fact a screen gave up stays here. */
  ["/privacy/", "If you add a passkey, the site stores its id and public key, a name taken from your browser, such as Chrome on Windows, and the dates it was added and last used.", "on"],
  ["/privacy/", "Under You → Inbox, the account service keeps notices for you, and only you see them.", "on"],
  ["/privacy/", "Report on someone's entry, or on someone's race run, duel run, or open duel run, sends one of three fixed reasons, never words of your own, and so does Report on a public page. It records who reported which entry, run, or page, the reason, and the time, and only the site's owner sees it.", "on"],
  ["/privacy/", "Your browser then loads it from that site on every page, so that site sees your IP address and when you visit, as with any picture on the web."],
  ["/privacy/", "The passages you highlight and the notes you write are kept in this browser's IndexedDB storage"],
  ["/privacy/", "Nobody else can see them."],
  ["/privacy/", "The Mastodon server you share to, if you gave one."],
  ["/privacy/", "Wikipedia sees this site's request, not your address"],
  /* Release 46: the form sends to this site, which keeps the message. */
  [GUIDE_ALL, "Your message is kept on this site, where only you and I can read it, and my reply appears beside it, under You, then Messages."],
  ["/privacy/", "No IP address and nothing about your browser is kept with it."],
  ["/privacy/", "When a message arrives, the service tells me its topic and its reference, never its words."],
];
for (const [route, sentence] of forThisBuild(MUST)) {
  const t = pageText(route);
  if (t === null) { chk(false, `${route} was built`, "missing"); continue; }
  chk(t.includes(asBuilt(sentence)), `${route} says "${sentence.slice(0, 58)}${sentence.length > 58 ? "…" : ""}"`);
}

/* A list that says "that is everything" has to match the thing that
   decides what a link may carry. lib/og/validate.js is that thing: every
   key it accepts must be named in the privacy page's enumeration, or the
   page is telling the reader a shorter story than the code allows. This
   caught the first version of this copy, which stopped at "the mode, the
   date, and a public content id" and left out lang, lay, pb and ok. */
const VALIDATOR_KEYS = {
  wpm: "wpm", raw: "raw wpm", acc: "accuracy", con: "consistency", dur: "duration",
  n: "character counts", err: "character counts", w: "how many words it had", mode: "the mode",
  lang: "the word list", lay: "the keyboard layout",
  pb: "personal best", ok: "challenge was cleared",
  d: "the date", src: "public content id",
  v: "version number",
  /* The sharer's handle, carried only with accounts, signed in, unless
     Share without my name is on (share/share-handle.js), so only that
     build's page owes it. */
  by: "your codename",
  /* Their rank (plans/guerrilla-theme.md), carried only beside by. */
  rk: "rank when you share",
  /* The sharer's picture, in both builds since release 41b: beside the
     handle, or alone. */
  pic: "your picture",
};
const validatorSrc = readFileSync(resolve(ROOT, "lib/og/validate.js"), "utf8");
/* Three shapes in that file: the num/pick/date helpers take the key as
   a literal, `src` is read with params.has("src") + parseSrc, and the
   format version is read with params.get("v") (validate.js:87,
   `if (params.get("v") !== "1") return null`). Miss the second and the
   gate would never check that "which item you typed" is documented;
   miss the third, as the first version of this check did, and the
   accepted list is 14 keys where the link carries 15. The bare
   `params.get(key)` calls inside the helpers take a variable, not a
   literal, so they do not match and do not need to. */
const accepted = [...new Set([
  ...[...validatorSrc.matchAll(/(?:num|pick|date)\(params, "([a-z]+)"/g)].map((m) => m[1]),
  ...[...validatorSrc.matchAll(/params\.has\("([a-z]+)"\)/g)].map((m) => m[1]),
  ...[...validatorSrc.matchAll(/params\.get\("([a-z]+)"\)/g)].map((m) => m[1]),
])];
chk(accepted.length >= 15, "read the accepted query keys out of lib/og/validate.js", accepted.join(" "));
chk(accepted.includes("v"), "the format version is among them (it is read with params.get, not num/pick/date)");
chk(accepted.includes("lang") && accepted.includes("lay") && accepted.includes("pb") && accepted.includes("ok") && accepted.includes("src"),
  "the four keys the first draft of this copy missed are among them", "lang lay pb ok src");
const undocumented = accepted.filter((k) => !(k in VALIDATOR_KEYS));
chk(undocumented.length === 0, "every key validate.js accepts has a phrase this gate knows about", undocumented.join(", "));

/* The privacy page must explain the fragment, and it must do it in the
   sharing section. Checking the whole page is not enough: the word
   "fragments" is in the mega-menu on every page of this site (Punctuation
   Storm), so a page-wide `includes("fragment")` passes on the OLD privacy
   page, which said nothing about sharing at all. Measured, not guessed --
   it passed on the reverted build. */
const priv = pageText("/privacy/") || "";
const secStart = priv.indexOf("Sharing a result or a page");
const secEnd = priv.indexOf("What a message keeps", secStart + 1);
const shareSection = secStart === -1 ? "" : priv.slice(secStart, secEnd === -1 ? priv.length : secEnd);
chk(shareSection.length > 800, "the sharing section is a real section, not a heading with nothing under it", `${shareSection.length} chars`);
chk(shareSection.includes("after #") || shareSection.includes("fragment"), "the sharing section explains the part after # / the fragment");
chk(shareSection.includes("after #") && shareSection.includes("fragment"), "the sharing section uses both 'after #' and 'fragment'");

const missingFromCopy = [...new Set(accepted.filter((k) => (k !== "by" && k !== "rk") || ACCOUNTS).map((k) => VALIDATOR_KEYS[k]).filter(Boolean))]
  .filter((phrase) => !shareSection.toLowerCase().includes(phrase.toLowerCase()));
chk(missingFromCopy.length === 0,
  "the sharing section names every field validate.js lets into a link", missingFromCopy.join(", "));

/* Which destinations get the fragment is a privacy claim, so read it out
   of the share sheet instead of trusting the copy. share.js marks every
   target `variant: "full"` (the whole link, fragment included, because
   it goes to a person) or `variant: "short"` (query only, no words). A
   target flipped from short to full would quietly start carrying the
   reader's own text to that service while this page still said it did
   not -- the same failure the validate.js cross-check above exists for. */
const shareSrc = readFileSync(resolve(ROOT, "src/assets/js/share/share.js"), "utf8");
const targets = [...shareSrc.matchAll(/id:\s*"([a-z]+)",\s*label:\s*"([^"]+)",[^\n]*?variant:\s*"(short|full)"/g)]
  .map((m) => ({ label: m[2], variant: m[3] }));
chk(targets.length >= 10, "read the share sheet's destinations out of src/assets/js/share/share.js",
  targets.map((t) => `${t.label}:${t.variant}`).join(" "));

const btnStart = priv.indexOf("Which buttons carry your words");
const btnEnd = priv.indexOf("The preview image", btnStart + 1);
const btnPara = btnStart === -1 || btnEnd === -1 ? "" : priv.slice(btnStart, btnEnd);
/* Split by sentence, not at a phrase: the names sit BEFORE "get a link
   with nothing after the #", so slicing at that phrase files every one
   of them on the wrong side. That is what the first version did, and
   the check caught it. */
const btnSentences = btnPara.split(/(?<=\.)\s+/);
const carriesFragment = btnSentences.filter((x) => /whole link/i.test(x)).join(" ");
const carriesNothing = btnSentences.filter((x) => /nothing after the #/i.test(x)).join(" ");
chk(carriesFragment.length > 80 && carriesNothing.length > 40,
  "the privacy page splits the destinations into the ones that carry the fragment and the ones that do not",
  `${carriesFragment.length} / ${carriesNothing.length} chars`);
const named = (hay, label) => new RegExp(`\\b${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(hay);
const misfiled = targets.filter((t) => (t.variant === "full"
  ? !named(carriesFragment, t.label) || named(carriesNothing, t.label)
  : !named(carriesNothing, t.label) || named(carriesFragment, t.label)));
chk(misfiled.length === 0, "every share destination is named on the right side of that split",
  misfiled.map((t) => `${t.label} is "${t.variant}" in share.js`).join(", "));

/* The fragment carries three things, not two. The words and the replay
   were always in the copy; the five practice settings were not, and
   they are what makes a replay exact -- the same keystrokes under
   different rules produce a different screen (codec.js:60-72). Read the
   bits out of codec.js so a sixth one cannot be added silently, and
   require every one of them in the paragraph that describes the part
   after the #, not merely somewhere on the page. */
const PREF_PHRASES = {
  stopOnError: "stop cursor on error", spaceSkipsWords: "space skips words",
  forgiveErrors: "forgive errors", ignoreCapitalization: "ignore capitalization",
  skipPunctuation: "skip punctuation",
  lazyMode: "lazy mode", strictSpace: "strict space",
  quickEndOff: "quick end",
};
const codecSrc = readFileSync(resolve(ROOT, "src/assets/js/share/codec.js"), "utf8");
const prefBits = [...codecSrc.matchAll(/\["([A-Za-z]+)",\s*\d+\]/g)].map((m) => m[1]);
chk(prefBits.length >= 5, "read the practice settings out of src/assets/js/share/codec.js", prefBits.join(" "));
const undocumentedBits = prefBits.filter((k) => !(k in PREF_PHRASES));
chk(undocumentedBits.length === 0, "every setting the fragment carries has a phrase this gate knows about",
  undocumentedBits.join(", "));

const fragStart = priv.indexOf("What travels after the #");
const fragEnd = priv.indexOf("Which buttons carry your words", fragStart + 1);
const fragPara = fragStart === -1 || fragEnd === -1 ? "" : priv.slice(fragStart, fragEnd);
chk(fragPara.length > 400, "the fragment paragraph is a real paragraph", `${fragPara.length} chars`);
const missingBits = prefBits.map((k) => PREF_PHRASES[k]).filter(Boolean)
  .filter((phrase) => !fragPara.toLowerCase().includes(phrase));
chk(missingBits.length === 0,
  "the fragment paragraph names every practice setting that travels after the #", missingBits.join(", "));


/* The FAQ's answer, in the guide's Sharing a run since 8 November 2026. */
const faqFrag = (pageText(GUIDE_ALL) || "");
const faqStart = faqFrag.indexOf("After the # comes anything the site cannot look up for itself");
const faqPara = faqStart === -1 ? "" : faqFrag.slice(faqStart, faqStart + 400);
const faqMissing = prefBits.map((k) => PREF_PHRASES[k]).filter(Boolean)
  .filter((phrase) => !faqPara.toLowerCase().includes(phrase));
chk(faqMissing.length === 0, "the guide's Sharing a run names them too", faqMissing.join(", ") || (faqStart === -1 ? "the guide's paragraph was not found" : ""));

/* Naming all five is not the whole claim: the sentence also COUNTS
   them. A verifier added a sixth bit to codec.js, its phrase here, and
   "blind mode" to both paragraphs, and every check above went green
   while the pages still read "the five practice settings" in front of
   a list of six. So the numeral is checked against prefBits.length as
   well, wherever the site states one. */
const NUMWORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const expectedWord = NUMWORDS[prefBits.length] || String(prefBits.length);
const COUNTED = /the (zero|one|two|three|four|five|six|seven|eight|nine|ten) practice settings/gi;
for (const [label, para] of [["the privacy page's fragment paragraph", fragPara], ["the guide's Sharing a run", faqPara]]) {
  const found = [...para.matchAll(COUNTED)].map((m) => m[1].toLowerCase());
  chk(found.length > 0 && found.every((w) => w === expectedWord),
    `${label} counts the practice settings correctly ("the ${expectedWord} practice settings")`,
    found.length === 0 ? "no count in that sentence at all" : `says "${found.join('", "')}" for ${prefBits.length} bits in codec.js`);
}
/* Same sentence, other pages: any page that carries the numeral too, and a fix that reached only the two paragraphs above
   would leave those two lying. */
const miscounted = [];
for (const f of files) {
  const t = visibleText(readFileSync(f, "utf8"));
  for (const m of t.matchAll(COUNTED)) {
    if (m[1].toLowerCase() !== expectedWord) miscounted.push(`${f.slice(SITE.length)}: "${m[0]}"`);
  }
}
chk(miscounted.length === 0, `every page that counts the practice settings says ${expectedWord}`, miscounted.slice(0, 4).join(" | "));

/* Two destinations are NOT in INTENTS, so the loop above never sees
   them: Copy link is a call site (`const url = (c && c.fullUrl) ||
   location.href`) and the native sheet builds its own payload
   (`url: ctx.fullUrl`). Flip both to shortUrl and every check above
   stays green while /privacy/ still promises they carry the whole
   link -- the "helper wired into one of four call sites" failure, in
   miniature. The side is derived from share.js, not assumed, and an
   unrecognised call site fails rather than passing quietly. */
const CALL_SITES = [
  { what: "Copy link", label: "Copy link",
    full: /const url = \(c && c\.fullUrl\)/, short: /const url = \(c && c\.shortUrl\)/ },
  { what: "the native share sheet", label: "share sheet",
    full: /url: ctx\.fullUrl/, short: /url: ctx\.shortUrl/ },
];
for (const cs of CALL_SITES) {
  const isFull = cs.full.test(shareSrc), isShort = cs.short.test(shareSrc);
  const side = isFull && !isShort ? "full" : (isShort && !isFull ? "short" : "unknown");
  const onFull = named(carriesFragment, cs.label), onShort = named(carriesNothing, cs.label);
  const ok = side === "full" ? (onFull && !onShort) : side === "short" ? (onShort && !onFull) : false;
  chk(ok, `${cs.what} carries the link share.js gives it, and /privacy/ files it on that side`,
    side === "unknown"
      ? "neither the fullUrl nor the shortUrl form of that call site is in share.js -- refusing to guess"
      : `share.js: ${side}; /privacy/: ${onFull ? "with the whole link" : onShort ? "with the short link" : "not named at all"}`);
}

/* The short link's two numbers, read out of the file that sets them
   rather than trusted: how long a run is kept, and how long a code is.
   Change LIFETIME_DAYS to 90 and every page that says "for a year"
   would be wrong, so this fails until they say something else. */
{
  const shortSrc = readFileSync(resolve(ROOT, "lib/og/short-run.js"), "utf8");
  const days = Number((shortSrc.match(/export const LIFETIME_DAYS = (\d+);/) || [])[1]);
  const codeLen = Number((shortSrc.match(/export const CODE_LENGTH = (\d+);/) || [])[1]);
  chk(days > 0 && codeLen > 0, "read the short link's lifetime and code length out of lib/og/short-run.js", `${days} days, ${codeLen} characters`);
  const yearWords = days === 365 ? "for a year" : null;
  const codeWords = `${NUMWORDS[codeLen] || codeLen} letters and digits`;
  const shortPages = [["/privacy/", priv], [GUIDE_ALL, pageText(GUIDE_ALL) || ""]];
  for (const [route, t] of shortPages) {
    chk(!!yearWords && t.includes(yearWords), `${route} says how long a short link lasts in the words the code allows ("${yearWords}")`);
  }
  chk(priv.includes(codeWords) && (pageText(GUIDE_ALL) || "").includes(codeWords), `the privacy page and the guide say a code is ${codeWords}`);
}

/* The about page's old analytics claim, checked on its own because it
   was the one a task named; the about page is a section of the guide now. */
const about = pageText(GUIDE_ALL) || "";
chk(!/disabled by default/i.test(about), "the guide does not say analytics are disabled by default");
chk(!/Umami and Cloudflare Web Analytics are wired in/i.test(about), "the guide does not lump Umami in with the switched-off one");

// ── E. what must have survived ──────────────────────────────────────
console.log("\nE. the copy that must not have been deleted to pass");

const SURVIVE = [
  ["/privacy/", "No accounts. No signup. No email collection.", "off"],
  ["/privacy/", "Accounts are optional.", "on"],
  ["/privacy/", "This site uses no cookies.", "off"],
  ["/privacy/", "Signed out, this site uses no cookies.", "on"],
  ["/privacy/", "None of these include user-typed text"],
  ["/privacy/", "Export: Settings → Export JSON gives you your full profile, with its highlights and notes."],
  [GUIDE_ALL, "Profiles, runs, daily activity, your texts"],
  [GUIDE_ALL, "Where your data is."],
  [GUIDE_ALL, "Paste is blocked"],
  [GUIDE_ALL, "There is no sync between devices, by design.", "off"],
  [GUIDE_ALL, "Sign in on both devices, and your profiles are kept the same everywhere you sign in.", "on"],
  [GUIDE_ALL, "No cookies for tracking, sessions, or fingerprinting.", "off"],
  [GUIDE_ALL, "No cookies for tracking or fingerprinting.", "on"],
  [GUIDE_ALL, "There is no upload, no sync, no telemetry.", "off"],
  [GUIDE_ALL, "There is no telemetry.", "on"],
];
for (const [route, sentence] of forThisBuild(SURVIVE)) {
  const t = pageText(route);
  if (t === null) { chk(false, `${route} was built`, "missing"); continue; }
  chk(t.includes(asBuilt(sentence)), `${route} still says "${sentence.slice(0, 48)}${sentence.length > 48 ? "…" : ""}"`);
}

/* The FAQ is the guide's Questions and answers since 8 November 2026,
   and the about page its About this site. */
const guideHtml = readFileSync(join(SITE, GUIDE_ALL_FILE), "utf8");
chk(/<h2 id="?faq"?[\s>]/.test(guideHtml) && /<h2 id="?who-it-is-for"?[\s>]/.test(guideHtml), "the guide has Questions and answers and Who it is for, by id");
chk((pageText(GUIDE_ALL) || "").length > 60000, "the guide is a full page, not a stub", `${(pageText(GUIDE_ALL) || "").length} chars`);

// ── F. the SVG share card is gone ───────────────────────────────────
console.log("\nF. og-default.svg");

const strays = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (basename(p) === "og-default.svg") strays.push(p.slice(SITE.length));
  }
})(SITE);
chk(strays.length === 0, "og-default.svg is not in _site",
  strays.length ? strays.join(", ") + "  (Eleventy does not prune passthrough copies between builds — if you just reverted src/, run `npm run clean` and build again)" : "");
chk(!existsSync(resolve(ROOT, "src/assets/img/og-default.svg")), "og-default.svg is not in src/assets/img either");
chk(existsSync(resolve(ROOT, "src/assets/img/og-default.png")), "the PNG that replaced it IS still there (deleting both is not a pass)");

let refs = [];
for (const f of files) {
  if (readFileSync(f, "utf8").includes("og-default.svg")) refs.push(f.slice(SITE.length));
}
chk(refs.length === 0, "no built page mentions og-default.svg", refs.slice(0, 3).join(", "));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
