#!/usr/bin/env node
/* What's new, the public changelog at /changelog/ (release 42,
   plans/board.md; the owner's decisions of 15 November 2026).

   One Markdown file per release in src/changelog/, built into one page,
   newest first, and an RSS feed. CHANGELOG.md stays the private notes:
   it mixes what a visitor notices with steps done by hand and the
   machinery, and none of that may reach these entries.

     A. The entries: each has a date, an order, a title and labels from
        src/_data/changeLabels.js, and at least one line, each starting
        New, Better or Fixed. The order follows the dates. A line only
        the build with accounts shows sits inside
        {% if site.accounts.enabled -%} ... {% endif -%}; an entry about
        accounts alone says `accounts: true` instead, and one about the
        picture library alone `library: true`.
     B. Every release since 1 has an entry: no whole number is missing
        up to the newest, and the lettered releases that are live
        (LETTERED, below) are there.
     C. The voice: npm run voice reads these files with every other page
        (area H); this runs it and keeps what it says about them, and
        checks a few rules of its own (no dash, no sentence that starts
        with a numeral, no date written as 2026-11-15 in a line).
     D. Public-clean: no term of scripts/lib/public-clean-terms.json.
     E. Behind the scenes: no entry speaks of a step done by hand, a
        secret, a service's settings, a deploy, the gates or the
        machinery (BEHIND, below).
     F. The rest of the release: the /changelog redirects are gone from
        src/_redirects; the footer links What's new right after Guide;
        the guide and the site map link it; CLAUDE.md asks every release
        for its entry.
     G. The build, when _site is there (either build: it tells them
        apart by the account meta on the Settings page): the page holds
        the newest day alone, and a page for each week lists this
        build's entries newest first, each with its id; its head
        links the feed; the feed is well-formed RSS 2.0 with one item
        per entry, in the same order, each linking to its place on the
        page; the guide and the footer link the page; the redirects
        are gone from the built _redirects; sitemap.xml has the page and
        no page per entry.
     H. With BASE_URL, in a browser at 390 and 1440 px: the page opens on
        the newest day with nothing sideways, a day of the calendar shows
        that day, an old entry's address opens that entry, and a search
        finds the oldest; the Filters
        button and the feed's button are 44 px; no text under 12 px; the
        Filters sheet narrows the list by a kind and by a label, and the
        address carries the choice; the footer of another page and the
        guide link the page; the feed parses in the browser.

   Run: node scripts/check-changelog.mjs   (npm run changelog)
        BASE_URL=http://127.0.0.1:8765 node scripts/check-changelog.mjs */
import { MARK, newestRelease } from "../lib/release.js";
import { matcherOf } from "./lib/public-clean.mjs";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GUIDE_ALL, GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = "src/changelog";
const SITE = join(ROOT, "_site");
const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  ok ? pass++ : fail++;
};
const some = (list) => list.slice(0, 4).join(" | ") + (list.length > 4 ? ` (+${list.length - 4})` : "");
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

/* The lettered releases that are live, from TODO.md, section 00. A new
   one is added here in the commit that adds its entry. */
const LETTERED = ["41a", "41b", "41c", "41d", "41e", "587a", "610a", "612a", "612b", "612c", "612d", "853a", "853b", "886a", "886b", "886c", "886d", "886e", "886f", "980a", "1008a"];

/* Releases built after later numbers: 51 and 52 were built (16 November
   2026) before 47 to 50, the board, its votes, the roadmap and similar
   posts, which need release 46 first (TODO.md, tier 7); 53 and 56 were
   built (16 November 2026) before 54 and 55, which need an account and
   release 37's tiers. A number here may be missing until its own commit
   adds its entry and takes it off this list. 55 took itself off with its
   entry (16 November 2026). 70, family groups, is built after 74 and
   75 (owner, 16 November 2026), so it stays here until its own commit
   once 71 is on main. 76 landed first; 74, 75 and 70 took themselves
   off with their entries. 81, the leaderboards hub, and 82, Dialogue
   mode, took themselves off with theirs (16 November 2026); 80, 83 and
   84 with theirs (17 November 2026). 89, built beside 90 (Webster's
   words and Dictionary mode), landed first with its entry, and none is
   waiting now. 201 and 202 landed with their entries (November 29, 2026). 208 and 209 landed with
   theirs, and none is waiting (November 29, 2026). 211 to 223 landed
   with their entries (November 30, 2026), and none is waiting. 225
   (order 253) is built beside 226 and lands with its entry, which takes
   it off this list (November 30, 2026). 243 landed with its entry.
   257 is built beside 258 and lands with its entry, which takes it off
   this list (December 1, 2026). */
const WAITING = [268];

/* Releases that never get a public entry: 77, the owner's desk designed
   again, is the owner's own tool, and the desk stays off the public site
   (CLAUDE.md, owner, 15 November 2026), so What's new says nothing of
   it; CHANGELOG.md, kept off the site, records it. 79 was the day's
   polish (task/79-polish), which went out under no number, as the
   entry "Small fixes" of November 16. 85 was the small fixes of 17
   November (task/85-small-fixes), out under no number as that day's
   entry "Small fixes", and 86 was the plays row of Library's Short
   texts (task/86-plays-row), released unnumbered. 109 is the desk's
   stats, the owner's own counts of the accounts, which stay off the
   public site with the rest of the desk, and 126 is the desk's
   Planner, the owner's drafts of a post a day. 190 is the desk made
   again (Today, and Stats with how people use the site), the owner's own
   page, never linked. 478 is the race room, L1 of live races (plans/
   duels-and-live-races.md, B19): in the account service and switched
   off, so a visitor sees nothing, and its entry in CHANGELOG.md says so;
   the first release a visitor sees of it (L2, release 479) has the entry.
   607 takes the live site's identity from the build's settings, and 608
   the thresholds of suspicion from the account service's
   (plans/open-source.md): the live site reads as before. 611 builds the
   same pages in less time. */
const NO_ENTRY = [77, 79, 85, 86, 109, 126, 190, 478, 585, 587, 607, 608, 611];

/* Numbers that were never used: 615 and 616 were promised to the word
   lists and the list mixes, which shipped later as 652 and 653. Every
   other placeholder is renumbered at ship (git log, "Renumber at ship"). */
const UNUSED = [615, 616];

/* Words of the machinery and of the work behind it. An entry says what a
   visitor sees and does; these belong in CHANGELOG.md. */
const BEHIND = [
  [/\bwrangler\b/i, "wrangler"], [/\bsecrets?\b(?! Santa)/i, "a secret"], [/\bmigrations?\b/i, "a migration"],
  [/\bdeploy(?:s|ed|ing|ment)?\b/i, "a deploy"], [/\bD1\b/, "D1"], [/\bworkers?\b/i, "the Worker"],
  [/\bcloudflare\b/i, "Cloudflare"], [/\bcalm\b/, "calm"], [/\bgates?\b/i, "a gate"], [/\bceilings?\b/i, "a ceiling"],
  [/release-check/i, "release-check"], [/\bby hand\b/i, "a step by hand"], [/\bnpm\b/i, "npm"], [/\beleventy\b/i, "Eleventy"],
  [/\bgit(?:hub)?\b/i, "git"], [/\bcommits?\b/i, "a commit"], [/(?<!\bthree )\bbranch(?:es)?\b/i, "a branch"], [/\brepository\b/i, "the repository"],
  [/\bowner(?:'s)?\b/i, "the owner (pages speak as I)"], [/\bTODO\b/, "TODO"], [/\bCHANGELOG\b/, "CHANGELOG"],
  [/\bAPI\b/, "an API"], [/\bendpoints?\b/i, "an endpoint"], [/\benvironment variables?\b/i, "an environment variable"],
  [/\b[A-Z][A-Z0-9]+_[A-Z0-9_]+\b/, "a setting's name in capitals"], [/\bschema\b/i, "a schema"], [/\blocalStorage\b/i, "localStorage"],
  [/\bservice worker\b/i, "the service worker"], [/\bPages project\b/i, "the Pages project"], [/\bbuild cache\b/i, "the build cache"],
  [/\bUmami\b/i, "the counting service by name"], [/\baccount service\b/i, "the account service"], [/\btokens?\b/i, "a token"],
  [/\bhandoff\b/i, "a handoff"], [/\b[\w-]+\.(?:m?js|njk|json|ts|md|css)\b/, "a file name"], [/\bscripts?\//i, "a path"],
];

/* ── reading an entry ──────────────────────────────────────────────── */
const KIND_LINE = /^- (New|Better|Fixed): (\S.*)$/;
const IF_ON = "{% if site.accounts.enabled -%}";
/* The picture library stands only in a build with a data host. */
const IF_LIBRARY = "{% if pictureLibrary.on -%}";
const END_IF = "{% endif -%}";
function parse(file) {
  const src = read(`${DIR}/${file}`);
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(src);
  if (!m) return { file, bad: ["no front matter"] };
  const fm = {};
  for (const line of m[1].split("\n")) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
    else if (/^".*"$/.test(v)) v = JSON.parse(v);
    else if (/^-?\d+$/.test(v)) v = Number(v);
    else if (v === "true" || v === "false") v = v === "true";
    fm[kv[1]] = v;
  }
  const lines = [];
  const bad = [];
  let on = false;
  for (const raw of m[2].split("\n")) {
    const line = raw.trimEnd();
    if (!line) continue;
    if (line === IF_ON) { if (on) bad.push("an if inside an if"); on = true; continue; }
    if (line === IF_LIBRARY) { if (on) bad.push("an if inside an if"); on = "library"; continue; }
    if (line === END_IF) { if (!on) bad.push("an endif with no if"); on = false; continue; }
    const k = KIND_LINE.exec(line);
    if (!k) { bad.push(`a line that is not "- New: ", "- Better: " or "- Fixed: ": ${line.slice(0, 60)}`); continue; }
    lines.push({ kind: k[1], text: k[2], accounts: on === true });
  }
  if (on) bad.push("an if with no endif");
  return { file, slug: file.replace(/\.md$/, ""), fm, lines, bad, body: m[2] };
}

const files = readdirSync(join(ROOT, DIR)).filter((f) => f.endsWith(".md")).sort();
const entries = files.map(parse);
const { labels: LABELS, kinds: KINDS } = (await import(pathToFileURL(join(ROOT, "src/_data/changeLabels.js")).href)).default;
const labelIds = new Set(LABELS.map((l) => l.id));

console.log("\nA. the entries");
chk(entries.length >= 45, `the entries are read (${entries.length} in ${DIR})`);
chk(LABELS.length >= 10 && new Set(LABELS.map((l) => l.id)).size === LABELS.length && LABELS.every((l) => /^[a-z]+(?:-[a-z]+)*$/.test(l.id) && l.name),
  "the labels are one list of unique ids with names (src/_data/changeLabels.js)", `${LABELS.length} labels`);
chk(JSON.stringify(KINDS.map((k) => k.name)) === JSON.stringify(["New", "Better", "Fixed"]), "the kinds are New, Better and Fixed");
chk(entries.every((e) => !e.bad || e.bad.length === 0), "every line of every entry is a kind and its words, and every if has its endif",
  some(entries.filter((e) => e.bad && e.bad.length).map((e) => `${e.file}: ${e.bad[0]}`)));
const dateOk = (d) => d instanceof Date || /^\d{4}-\d\d-\d\d$/.test(String(d));
chk(entries.every((e) => e.fm && dateOk(e.fm.date) && Number.isInteger(e.fm.order) && typeof e.fm.title === "string" && e.fm.title.trim()),
  "every entry has a date (YYYY-MM-DD), a whole-number order and a title", some(entries.filter((e) => !(e.fm && dateOk(e.fm.date) && Number.isInteger(e.fm.order) && e.fm.title)).map((e) => e.file)));
const orders = entries.map((e) => e.fm.order);
chk(new Set(orders).size === orders.length, "no two entries share an order");
const byOrder = entries.slice().sort((a, b) => a.fm.order - b.fm.order);
const backwards = byOrder.filter((e, i) => i && String(e.fm.date) < String(byOrder[i - 1].fm.date)).map((e) => `${e.file} (${e.fm.date}) after ${byOrder[byOrder.indexOf(e) - 1].file}`);
chk(backwards.length === 0, "a later order never has an earlier date", some(backwards));
chk(entries.every((e) => Array.isArray(e.fm.labels) && e.fm.labels.length >= 1 && e.fm.labels.every((l) => labelIds.has(l))),
  "every entry has a label or more, each from the list", some(entries.filter((e) => !(Array.isArray(e.fm.labels) && e.fm.labels.length && e.fm.labels.every((l) => labelIds.has(l)))).map((e) => `${e.file}: ${e.fm.labels}`)));
chk(entries.every((e) => e.lines.length >= 1 && e.lines.length <= 9), "every entry has one to nine lines", some(entries.filter((e) => !(e.lines.length >= 1 && e.lines.length <= 9)).map((e) => `${e.file} (${e.lines.length})`)));
chk(entries.every((e) => e.fm.accounts === true || e.lines.some((l) => !l.accounts)), "an entry the build without accounts shows has a line it shows",
  some(entries.filter((e) => e.fm.accounts !== true && !e.lines.some((l) => !l.accounts)).map((e) => e.file)));
chk(entries.every((e) => !(e.fm.accounts === true && e.lines.some((l) => l.accounts))), "an entry about accounts alone needs no if of its own",
  some(entries.filter((e) => e.fm.accounts === true && e.lines.some((l) => l.accounts)).map((e) => e.file)));
const titleBad = entries.filter((e) => !/^[A-Z"*]/.test(e.fm.title) || /[.!:]$/.test(e.fm.title) || e.fm.title.length > 80).map((e) => `${e.file}: ${e.fm.title}`);
chk(titleBad.length === 0, "every title starts with a capital, is short, and has no period at the end", some(titleBad));
const longLines = entries.flatMap((e) => e.lines.filter((l) => l.text.length > 260).map((l) => `${e.file}: ${l.text.slice(0, 50)}`));
chk(longLines.length === 0, "every line is short (260 characters at most)", some(longLines));

console.log("\nB. every release since 1");
const rel = entries.filter((e) => e.fm.release != null);
const relKey = (e) => `${e.fm.release}${e.fm.part ? ` part ${e.fm.part}` : ""}`;
chk(rel.every((e) => /^\d+[a-z]?$/.test(String(e.fm.release))), "every release is a number, or a number and a letter", some(rel.filter((e) => !/^\d+[a-z]?$/.test(String(e.fm.release))).map((e) => e.file)));
chk(new Set(rel.map(relKey)).size === rel.length, "no release has two entries (a second part says part: 2)");
chk(rel.every((e) => e.slug === `release-${e.fm.release}${e.fm.part ? `-part-${e.fm.part}` : ""}`) && entries.filter((e) => e.fm.release == null).every((e) => !/^release-/.test(e.slug)),
  "a release's file is release-<number>.md, and only a release's is", some(entries.filter((e) => (e.fm.release != null) !== /^release-/.test(e.slug) || (e.fm.release != null && e.slug !== `release-${e.fm.release}${e.fm.part ? `-part-${e.fm.part}` : ""}`)).map((e) => e.file)));
/* The number the footer shows (lib/release.js), on entries made up here. */
{
  const e = (o) => `---\n${Object.entries(o).map(([k, v]) => `${k}: ${v}`).join("\n")}\n---\n- New: A line.\n`;
  const made = [e({ release: 9, order: 1 }), e({ release: 12, order: 3 }), e({ release: 11, order: 4 }), e({ release: "12a", order: 5 }), e({ order: 6, title: '"Small fixes"' }), e({ release: 13, order: 7, accounts: true }), e({ release: 14, order: 8, library: true })];
  chk(newestRelease(made, false).number === 11 && newestRelease(made, true).number === 13 && newestRelease(made, false, true).number === 14 && newestRelease([made[3], made[4]], true) === null,
    "the footer's number is the newest entry's with a whole number, by order, and an entry about accounts counts only with them, as one about the picture library does with a data host");
}
const whole = rel.map((e) => String(e.fm.release)).filter((r) => /^\d+$/.test(r)).map(Number);
const top = Math.max(0, ...whole);
const gaps = [];
for (let n = 1; n <= top; n++) if (!whole.includes(n) && !WAITING.includes(n) && !NO_ENTRY.includes(n) && !UNUSED.includes(n)) gaps.push(n);
chk(top >= 42 && gaps.length === 0, `every release from 1 to ${top} has an entry${WAITING.some((n) => n < top && !whole.includes(n)) ? ` (${WAITING.filter((n) => !whole.includes(n)).join(", ")} waiting)` : ""}`, gaps.length ? `missing: ${gaps.join(", ")}` : "");
chk(WAITING.every((n) => !whole.includes(n)), "a release with an entry is off the waiting list", WAITING.filter((n) => whole.includes(n)).join(", "));
chk(NO_ENTRY.every((n) => !whole.includes(n)), `a release about the owner's desk has no public entry (${NO_ENTRY.join(", ")})`, NO_ENTRY.filter((n) => whole.includes(n)).join(", "));
const lettered = new Set(rel.map((e) => String(e.fm.release)));
chk(LETTERED.every((r) => lettered.has(r)), `the lettered releases that are live have entries (${LETTERED.join(", ")})`, LETTERED.filter((r) => !lettered.has(r)).join(", "));

console.log("\nC. the voice");
{
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/check-voice.mjs")], { cwd: ROOT, encoding: "utf8", env: { ...process.env, VOICE_ALL: "1" }, maxBuffer: 1 << 26 });
  const out = `${r.stdout || ""}`;
  chk(/passed, \d+ failed/.test(out), "npm run voice ran", r.status == null ? "it did not finish" : "");
  const ours = out.split("\n").filter((l) => /src\/changelog/.test(l) && /::/.test(l)).map((l) => l.trim());
  chk(ours.length === 0, "npm run voice finds nothing in the entries", some(ours));
  const mine = [];
  for (const e of entries) {
    for (const t of [e.fm.title, ...e.lines.map((l) => l.text)]) {
      if (/[\u2014\u2013]/.test(t)) mine.push(`${e.file}: a dash`);
      if (/(?:^|[.?]\s+)\d/.test(t)) mine.push(`${e.file}: a sentence starts with a numeral: ${t.slice(0, 40)}`);
      if (/\b\d{4}-\d\d-\d\d\b/.test(t)) mine.push(`${e.file}: a date written as numbers`);
      if (/!/.test(t)) mine.push(`${e.file}: an exclamation mark`);
      if (/\b(?:we|our|ours|us)\b/.test(t)) mine.push(`${e.file}: "we"`);
      if (/[^.?"*)]$/.test(t) && t !== e.fm.title) mine.push(`${e.file}: a line that does not end its sentence: ${t.slice(-30)}`);
    }
  }
  chk(mine.length === 0, "no dash, no sentence that starts with a numeral, no date as numbers, every line a whole sentence", some(mine));
}

console.log("\nD. public-clean");
{
  const conf = JSON.parse(read("scripts/lib/public-clean-terms.json"));
  const groups = conf.groups.map((g) => ({ name: g.name, find: matcherOf(g, conf.salt) }));
  const allowed = conf.allowed.map((a) => a.text);
  const hits = [];
  for (const e of entries) {
    let t = read(`${DIR}/${e.file}`);
    for (const a of allowed) t = t.split(a).join(" ");
    for (const g of groups) { const m = g.find(t)[0]; if (m) hits.push(`${e.file}: [${g.name}] "${m.text}"`); }
  }
  chk(groups.length >= 4, `the terms are read (${groups.length} groups)`);
  chk(hits.length === 0, "no entry names a person, a business or another product, or talks about money", some(hits));
}

console.log("\nE. nothing behind the scenes");
{
  const hits = [];
  for (const e of entries) {
    for (const t of [e.fm.title, ...e.lines.map((l) => l.text)]) {
      for (const [re, why] of BEHIND) if (re.test(t)) hits.push(`${e.file}: ${why}`);
    }
  }
  chk(hits.length === 0, "no entry speaks of a step by hand, a secret, a service's settings, a deploy, the gates or the machinery", some(hits));
  /* The design's working name stays off the site (the owner, 23 November
     2026: "in what's new don't ever mention Apple"). */
  const named = entries.filter((e) => [e.fm.title, ...e.lines.map((l) => l.text)].some((t) => /\bapple\b/i.test(String(t || "")))).map((e) => e.file);
  chk(named.length === 0, "no entry names Apple", named.join(", "));
}

console.log("\nF. the rest of the release");
{
  const redirects = read("src/_redirects").split("\n").filter((l) => /^\/changelog\b/.test(l.trim()));
  chk(redirects.length === 0, "src/_redirects no longer sends /changelog anywhere", redirects.join(" | "));
  const nav = (await import(pathToFileURL(join(ROOT, "src/_data/navigation.js")).href)).default;
  const shown = nav.footer.filter((i) => !i.menuOnly);
  const at = shown.findIndex((i) => i.href === "/changelog/");
  /* First in the footer since the Guide left it for the phone menu
     alone (the owner, 22 November 2026). */
  /* The page is The Wire since 22 November 2026 (the owner: "whats new
     is now The Wire"); "what's new" stays among its keywords. */
  /* Second since the Assembly went first (the owner, 22 November 2026). */
  chk(at === 1 && shown[0].href === "/board/" && shown[at].label === "What's new" && /what's new/.test(shown[at].keywords || ""), "the footer links What's new, after Feedback, and search still finds it as what's new", shown.map((i) => i.label).join(", "));
  const guideParts = readdirSync(join(ROOT, "src/_includes/partials/guide")).filter((f) => /\.md$/.test(f)).map((f) => read(`src/_includes/partials/guide/${f}`)).join("\n");
  chk(/\]\(\/changelog\/\)/.test(guideParts), "the guide links What's new");
  chk(/href="\/changelog\/"/.test(read("src/sitemap-human.njk")) && /href="\/changelog\/feed\.xml"/.test(read("src/sitemap-human.njk")), "the site map links What's new and its feed");
  chk(/public What's new entry/.test(read("CLAUDE.md")), "CLAUDE.md asks every release for its What's new entry");
  const page = read("src/changelog.njk");
  chk(/^permalink: \/changelog\/$/m.test(page) && /feed: \{ url: "\/changelog\/feed\.xml"/.test(page) && /^title: "What's new"$/m.test(page) && /feed: \{[^}]*title: "What's new at GuerillaType"/.test(page) && /<h1 class="page-title__heading">What's new<\/h1>/.test(page), "the page is What's new, at /changelog/, with its heading, and names its feed What's new");
}

/* ── the build ─────────────────────────────────────────────────────── */
console.log("\nG. the build");
const haveSite = existsSync(join(SITE, "changelog", "index.html"));
let ACCOUNTS = process.env.GT_ACCOUNTS === "1", LIBRARY = false;
let expected = [];
if (!haveSite) console.log("  SKIP  no _site/changelog/ to read: build first (npm run build)");
else {
  const settings = existsSync(join(SITE, "settings", "index.html")) ? readFileSync(join(SITE, "settings", "index.html"), "utf8") : "";
  /* The catalog is there in every build, and empty in one with no data host. */
  const catalog = join(SITE, "data", "pictures.json");
  LIBRARY = existsSync(catalog) && JSON.parse(readFileSync(catalog, "utf8")).pictures.length > 0;
  if (settings) ACCOUNTS = /<meta\b[^>]*\bname=["']?gt-api["']?/i.test(settings);
  expected = byOrder.slice().reverse().filter((e) => (ACCOUNTS || e.fm.accounts !== true) && (LIBRARY || e.fm.library !== true));
  const html = readFileSync(join(SITE, "changelog", "index.html"), "utf8");
  const rowsOf = (h) => [...h.matchAll(/<li\b[^>]*class="?changelog__entry[^>]*>/g)].map((m) => ({ id: (/\bid="?([\w-]+)/.exec(m[0]) || [])[1], date: (/data-date="?([\d-]+)/.exec(m[0]) || [])[1] }));
  /* The page has the newest day, and a page for each week has the rest
     (December 26, 2026): older entries are not in the first page's HTML,
     and with scripts off a day of the calendar leads to its week. */
  const weeks = readdirSync(join(SITE, "changelog")).filter((f) => /^\d{4}-\d\d-\d\d$/.test(f)).sort().reverse();
  const rows = weeks.flatMap((m) => rowsOf(readFileSync(join(SITE, "changelog", m, "index.html"), "utf8")));
  const front = rowsOf(html);
  chk(front.length > 0 && JSON.stringify(front) === JSON.stringify(rows.filter((r) => r.date === rows[0].date)), "the page holds the newest day, whole, and no older entry", `${front.length} entries`);
  const months = [...new Set(rows.map((r) => r.date.slice(0, 7)))], monthLinks = [...html.matchAll(/<a\b[^>]*href="?\/changelog\/(\d{4}-\d\d-\d\d)\/"?\s*>([^<]+)</g)];
  chk(monthLinks.length === months.length && monthLinks.every((x) => weeks.includes(x[1])), `with scripts off, a plain link leads to each month (${monthLinks.map((x) => x[2]).join(", ")})`);
  const linked = weeks.map((w) => (/<nav\b[^>]*changelog__months[\s\S]*?<\/nav>/.exec(readFileSync(join(SITE, "changelog", w, "index.html"), "utf8")) || [""])[0]);
  chk(weeks.every((w, i) => (!weeks[i + 1] || linked[i].includes(`/changelog/${weeks[i + 1]}/`)) && (!i || linked[i].includes(`/changelog/${weeks[i - 1]}/`))), `and each of the ${weeks.length} weeks to the ones beside it`);
  const days = JSON.parse(readFileSync(join(SITE, "changelog", "days.json"), "utf8"));
  chk(JSON.stringify(Object.entries(days).flatMap(([d, ids]) => ids.map((id) => ({ id, date: d })))) === JSON.stringify(rows), "days.json says which day every entry is on");
  const dayLinks = [...html.matchAll(/<a\b[^>]*class="?month__day[^>]*>/g)].map(([t]) => (/href="?([^"\s>]+)/.exec(t) || [])[1]);
  const weekHtml = new Map(weeks.map((m) => [m, readFileSync(join(SITE, "changelog", m, "index.html"), "utf8")]));
  chk(dayLinks.length > 0 && dayLinks.every((h) => { const x = /^\/changelog\/(\d{4}-\d\d-\d\d)\/#(day-[\d-]+)$/.exec(h || ""); return x && new RegExp(`id="?${x[2]}\\b`).test(weekHtml.get(x[1]) || ""); }), "and each day of the calendar to that day on its week's page", dayLinks.slice(0, 2).join(", "));
  chk(rows.length === expected.length, `the weeks list this build's entries (${ACCOUNTS ? "accounts on" : "accounts off"})`, `${rows.length} of ${expected.length}`);
  chk(JSON.stringify(rows.map((r) => r.id)) === JSON.stringify(expected.map((e) => e.slug)), "newest first, each with its file's name as its id",
    rows.map((r) => r.id).slice(0, 4).join(", "));
  chk(rows.every((r, i) => !i || r.date <= rows[i - 1].date), "the dates never rise down the page");
  /* The minifier may write a tag's attributes in any order. */
  chk([...html.matchAll(/<link\b[^>]*>/g)].some(([t]) => /\brel="?alternate\b/.test(t) && /\btype="?application\/rss\+xml\b/.test(t) && /\bhref="?[^"\s>]*\/changelog\/feed\.xml\b/.test(t)), "the page's head links its feed");
  chk(/<footer\b[\s\S]*?href="?\/changelog\/"?[\s\S]*?<\/footer>/.test(html), "the footer links the page");
  /* The footer's release number (release 617, lib/release.js), on every
     page that has the footer: the newest numbered entry of this build,
     and a link to that entry. The mark it takes the place of is never
     left in a page. */
  const newest = expected.find((e) => /^\d+$/.test(String(e.fm.release)));
  const linkRe = new RegExp(`<a\\b[^>]*href="?/changelog/#release-${newest.fm.release}"?[^>]*><span>Release</span> <b>${newest.fm.release}</b></a>`);
  const wrong = [], marked = [], opened = [];
  let footers = 0;
  for (const f of readdirSync(SITE, { recursive: true })) {
    if (!f.endsWith(".html")) continue;
    const page = readFileSync(join(SITE, f), "utf8");
    if (page.includes(MARK)) marked.push(f);
    const foot = /<footer\b[^>]*site-footer[\s\S]*?<\/footer>/.exec(page);
    if (!foot) continue;
    footers++;
    if (!linkRe.test(foot[0])) wrong.push(f);
    if (/aria-expanded="?true/.test(foot[0]) || (foot[0].match(/aria-expanded="?false/g) || []).length < 5) opened.push(f);
  }
  chk(footers > 100 && wrong.length === 0, `the footer of every page says Release ${newest.fm.release} and links that entry (${footers} pages)`, some(wrong));
  chk(opened.length === 0, "every section of the footer starts closed on every page (December 22, 2026)", some(opened));
  chk(marked.length === 0, "no page is left with the number's mark", some(marked));
  chk(rows.some((r) => r.id === `release-${newest.fm.release}`), "and the entry it links is on a week's page");
  const guide = existsSync(join(SITE, GUIDE_ALL_FILE)) ? readFileSync(join(SITE, GUIDE_ALL_FILE), "utf8") : "";
  chk(/<main\b[\s\S]*href="?\/changelog\/"?[\s\S]*<\/main>/.test(guide), "the guide links the page in its own words");
  const onKinds = expected.filter((e) => e.lines.some((l) => ACCOUNTS || !l.accounts));
  chk(onKinds.length === expected.length, "every entry of this build shows a line or more");

  /* The feed. A small reader of XML: every tag closes in order, every
     attribute is quoted, and every & is an entity. */
  const feedFile = join(SITE, "changelog", "feed.xml");
  const xml = existsSync(feedFile) ? readFileSync(feedFile, "utf8") : "";
  chk(!!xml, "the feed is built at /changelog/feed.xml");
  const wellFormed = (s) => {
    if (!/^<\?xml version="1\.0" encoding="utf-8"\?>/i.test(s)) return "it does not start with the XML declaration";
    const body = s.replace(/^<\?xml[^>]*\?>/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
    const stack = [];
    let last = 0, roots = 0;
    for (const m of body.matchAll(/<(\/?)([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>/g)) {
      const text = body.slice(last, m.index);
      if (/[<>]/.test(text.replace(/&gt;/g, ""))) return `a stray < or > near ${text.slice(0, 40)}`;
      if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(text)) return `a bare & near ${text.slice(0, 40)}`;
      last = m.index + m[0].length;
      if (m[1]) { if (stack.pop() !== m[2]) return `</${m[2]}> closes the wrong tag`; }
      else if (!m[4]) { if (!stack.length) roots++; stack.push(m[2]); }
      else if (!stack.length) roots++;
    }
    if (/\S/.test(body.slice(last))) return "something after the last tag";
    if (stack.length) return `<${stack.pop()}> never closes`;
    if (roots !== 1) return `${roots} root elements`;
    return "";
  };
  const why = xml ? wellFormed(xml) : "no feed";
  chk(!why, "the feed is well-formed XML", why);
  chk(/^<\?xml[^>]*\?>\s*<rss version="2\.0"[^>]*>\s*<channel>/.test(xml) && /<channel>[\s\S]*?<title>[^<]+<\/title>[\s\S]*?<link>[^<]*\/changelog\/<\/link>[\s\S]*?<description>[^<]+<\/description>/.test(xml),
    "it is RSS 2.0: one channel with its title, its link to the page and its description");
  chk(/<channel>\s*<title>What(?:'|&#39;|’)s new at GuerillaType<\/title>/.test(xml), "the feed's title is What's new at GuerillaType", (/<channel>\s*<title>([^<]*)/.exec(xml) || [])[1]);
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => ({
    title: (/<title>([^<]*)<\/title>/.exec(m[1]) || [])[1], link: (/<link>([^<]*)<\/link>/.exec(m[1]) || [])[1],
    guid: (/<guid[^>]*>([^<]*)<\/guid>/.exec(m[1]) || [])[1], date: (/<pubDate>([^<]*)<\/pubDate>/.exec(m[1]) || [])[1],
    description: (/<description>([^<]*)<\/description>/.exec(m[1]) || [])[1] }));
  chk(items.length === expected.length, "one item per entry of this build", `${items.length} of ${expected.length}`);
  const linkBad = items.filter((it, i) => !expected[i] || !it.link || !it.link.endsWith(`/changelog/#${expected[i].slug}`) || it.guid !== it.link).map((it) => it.link);
  chk(linkBad.length === 0, "each item links its entry's place on the page, in the page's order, with that link as its guid", some(linkBad));
  const dateBad = items.filter((it, i) => !expected[i] || !/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d\d (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d\d:\d\d:\d\d GMT$/.test(it.date || "")
    || new Date(it.date).toISOString().slice(0, 10) !== String(expected[i].fm.date instanceof Date ? expected[i].fm.date.toISOString().slice(0, 10) : expected[i].fm.date)).map((it) => it.date);
  chk(dateBad.length === 0, "each item's date is its entry's, as RSS writes a date", some(dateBad));
  chk(items.every((it) => it.title && it.description && /&lt;li/.test(it.description)), "each item has its title and its lines, escaped");
  const builtRedirects = existsSync(join(SITE, "_redirects")) ? readFileSync(join(SITE, "_redirects"), "utf8") : "";
  chk(!!builtRedirects && !/^\/changelog\b/m.test(builtRedirects), "the built _redirects sends /changelog nowhere");
  const sitemap = existsSync(join(SITE, "sitemap.xml")) ? readFileSync(join(SITE, "sitemap.xml"), "utf8") : "";
  chk(/<loc>[^<]*\/changelog\/<\/loc>/.test(sitemap) && !/<loc>[^<]*\/changelog\/(?!\d{4}-\d\d-\d\d\/<)[^<]+<\/loc>/.test(sitemap) && !/false<\/loc>/.test(sitemap),
    "sitemap.xml has the page, and none but the weeks' under it");
  const stray = readdirSync(join(SITE, "changelog")).filter((f) => !["index.html", "feed.xml", "days.json"].includes(f) && !/^\d{4}-\d\d-\d\d$/.test(f));
  chk(stray.length === 0, "no entry is built as a page of its own", stray.join(", "));
}

/* ── the browser ───────────────────────────────────────────────────── */
console.log("\nH. in a browser");
if (!BASE) console.log("  SKIP  no BASE_URL: serve _site and set it to check the page in a browser");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1440]) {
      const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e.message || e)));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      await page.goto(`${BASE}/changelog/`, { waitUntil: "load" });
      await page.waitForTimeout(300);
      const tag = `${width} px:`;
      const shown = () => page.$$eval(".changelog__entry", (els) => els.filter((e) => !e.hidden && e.getClientRects().length).map((e) => ({ id: e.id, date: e.dataset.date, kind: e.dataset.fKind, label: e.dataset.fLabel })));
      if (!expected.length) expected = byOrder.slice().reverse().filter((e) => (ACCOUNTS || e.fm.accounts !== true) && (LIBRARY || e.fm.library !== true));
      /* The list shows 200 rows, then Show more (util/list-controls.js);
         past 200 entries, Show more is pressed until every one shows. */
      const found = () => page.waitForFunction(() => document.getElementById("changelog-day").hidden, null, { timeout: 10000 }).catch(() => {});
      const showAll = async () => {
        for (let i = 0; i < 10; i++) {
          const more = await page.$(".lc-more:not([hidden]) [data-lc-more]");
          if (!more) break;
          await more.evaluate((b) => b.click()); // under the open sheet, a pointer cannot
          await page.waitForTimeout(150);
        }
      };
      await showAll();
      const all = expected, day = (e) => (e.fm.date instanceof Date ? e.fm.date.toISOString().slice(0, 10) : String(e.fm.date));
      const front = await shown(), newestDay = expected.filter((e) => day(e) === day(expected[0]));
      chk(JSON.stringify(front.map((r) => r.id)) === JSON.stringify(newestDay.map((e) => e.slug)), `${tag} the page opens on the newest day, newest first`, `${front.length} of ${newestDay.length}`);
      chk((await page.textContent("#lc-changelog [data-lc-count]")) === `${expected.length.toLocaleString("en-US")} changes`, `${tag} and counts every entry`, await page.textContent("#lc-changelog [data-lc-count]"));
      /* Another day, from the calendar Stats has. */
      const other = day(expected.find((e) => day(e) !== day(expected[0]) && day(e).slice(0, 7) === day(expected[0]).slice(0, 7)) || expected.find((e) => day(e) !== day(expected[0])));
      if (!(await page.$(`.month__day[data-day="${other}"]`))) await page.click('.month__nav[data-step="-1"]');
      await page.click(`.month__day[data-day="${other}"]`);
      await page.waitForFunction((d) => { const e = document.querySelector(".changelog__entry:not([hidden])"); return e && e.dataset.date === d; }, other, { timeout: 10000 }).catch(() => {});
      await showAll();
      const pressed = await shown();
      chk(JSON.stringify(pressed.map((r) => r.id)) === JSON.stringify(expected.filter((e) => day(e) === other).map((e) => e.slug)) && page.url().endsWith(`/changelog/#day-${other}`), `${tag} a day pressed shows that day's entries, in the page, and the address names the day`, `${other}: ${pressed.length}`);
      /* Each day says its date and its count; the shade is not alone. */
      const names = await page.$$eval(".month__day[href]", (els) => els.map((e) => [e.dataset.day, e.getAttribute("aria-label")]));
      chk(names.length > 0 && names.every(([d, n]) => new RegExp(` ${Number(d.slice(8))}, ${d.slice(0, 4)}: ${expected.filter((e) => day(e) === d).length} changes?$`).test(n)), `${tag} each day of the calendar is named by its date and its count`, JSON.stringify(names[0]));
      await page.goto(`${BASE}/privacy/`, { waitUntil: "load" });
      await page.goto(`${BASE}/changelog/#day-${other}`, { waitUntil: "load" });
      await page.waitForFunction((d) => { const e = document.querySelector(".changelog__entry:not([hidden])"); return e && e.dataset.date === d; }, other, { timeout: 10000 }).catch(() => {});
      chk((await shown()).every((r) => r.date === other) && (await page.getAttribute("#changelog-day time", "datetime")) === other, `${tag} an address that names a day opens the day`);
      const edges = await page.evaluate(() => { const r = (s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); return e ? Math.round(e.getBoundingClientRect().right) : null; }; return [r(".page-title__actions a:last-child"), r("[data-lc-open]"), r("#changelog-day"), r(".changelog__entry")]; });
      chk(edges.every((x) => x != null && Math.abs(x - edges[1]) <= 1), `${tag} the title's buttons, Filters, the day, and its entries end at one right edge`, edges.join(", "));
      /* Every address an entry has had opens that entry: the first ever,
         one in the middle, and one with no number. */
      for (const id of ["release-1", expected[Math.floor(expected.length / 2)].slug, expected.find((e) => e.fm.release == null).slug]) {
        await page.goto(`${BASE}/privacy/`, { waitUntil: "load" }); // another page, so the address is opened, not followed
        await page.goto(`${BASE}/changelog/#${id}`, { waitUntil: "load" });
        await page.waitForFunction((i) => { const e = document.getElementById(i); return e && e.matches(":target") && e.firstElementChild.open; }, id, { timeout: 10000 }).catch(() => {});
        const at = await page.evaluate((i) => { const e = document.getElementById(i); return e && { open: e.firstElementChild.open, top: Math.round(e.getBoundingClientRect().top), lines: !!e.querySelector(".changelog__lines").getClientRects().length, day: document.querySelector("#changelog-day time").dateTime === e.dataset.date }; }, id);
        chk(at && at.open && at.lines && at.day && at.top >= 0 && at.top < 400, `${tag} /changelog/#${id} opens that entry`, JSON.stringify(at));
      }
      await page.goto(`${BASE}/changelog/`, { waitUntil: "load" });
      await page.waitForTimeout(300);
      const look = await page.evaluate(() => {
        const box = (s) => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; };
        const small = [...document.querySelectorAll("main *")].filter((el) => el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getClientRects().length
          && !el.closest(".visually-hidden") && parseFloat(getComputedStyle(el).fontSize) < 11.95).map((el) => `${el.className || el.tagName}: ${getComputedStyle(el).fontSize}`);
        return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, filters: box("#lc-changelog [data-lc-open]"), feed: box("#changelog-feed"), small: [...new Set(small)].slice(0, 4) };
      });
      chk(look.sideways <= 0, `${tag} nothing scrolls sideways`, look.sideways);
      chk(look.filters && look.filters.h >= 44 && look.feed && look.feed.h >= 44 && look.feed.w >= 44, `${tag} Filters and the feed's button are 44 px or more`, JSON.stringify(look));
      chk(look.small.length === 0, `${tag} no text under 12 px`, look.small.join(", "));

      /* Filters: a kind, then a label, from the sheet. */
      await page.click("#lc-changelog [data-lc-open]");
      await page.waitForSelector("#lc-changelog-sheet[open]", { timeout: 5000 }).catch(() => {});
      chk(await page.$("#lc-changelog-sheet[open]") != null, `${tag} Filters opens its sheet`);
      await page.selectOption("#lc-changelog-sheet [data-lc-filter='kind']", "fixed");
      await found();
      await showAll();
      const fixed = await shown();
      chk(fixed.length > 0 && fixed.length < all.length && fixed.every((r) => r.kind.split(" ").includes("fixed")), `${tag} Fixed narrows the list to the entries with a fix`, `${fixed.length} of ${all.length}`);
      chk(/[?&]kind=fixed\b/.test(page.url()), `${tag} the address carries the choice`, page.url());
      await page.selectOption("#lc-changelog-sheet [data-lc-filter='kind']", "");
      await page.selectOption("#lc-changelog-sheet [data-lc-filter='label']", "library");
      await found();
      await showAll();
      const lib = await shown();
      chk(lib.length > 0 && lib.length < all.length && lib.every((r) => r.label.split(" ").includes("library")), `${tag} a label narrows the list to its entries`, `${lib.length} of ${all.length}`);
      await page.click("#lc-changelog-sheet [data-lc-clear]").catch(() => {});
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
      await showAll();
      chk((await shown()).length === newestDay.length, `${tag} Clear filters shows the day again`);
      await page.fill("#changelog-search", expected[expected.length - 1].fm.title);
      await page.waitForTimeout(600);
      await found();
      chk((await shown()).some((r) => r.id === expected[expected.length - 1].slug), `${tag} a search finds the oldest entry`);
      await page.goto(`${BASE}/changelog/?kind=fixed`, { waitUntil: "load" });
      await page.waitForTimeout(300);
      await found();
      await showAll();
      const again = await shown();
      chk(again.length === fixed.length, `${tag} the address opens the list as it was chosen`, `${again.length}`);
      await page.evaluate(() => { try { localStorage.removeItem("tt:list:changelog"); } catch {} });

      /* The footer on another page, and the guide. */
      await page.goto(`${BASE}/privacy/`, { waitUntil: "load" });
      const foot = await page.$$eval(".site-footer a", (els) => els.map((a) => [a.textContent.trim(), a.getAttribute("href")]));
      chk(foot.some(([t, h]) => h === "/changelog/" && /^What['’]s new$/.test(t)), `${tag} the footer of another page links What's new`, foot.map((f) => f[0]).join(", "));
      await page.goto(`${BASE}${GUIDE_ALL}`, { waitUntil: "load" });
      chk(await page.$("main a[href='/changelog/']") != null, `${tag} the guide links What's new`);
      const feed = await page.evaluate(async () => {
        const t = await (await fetch("/changelog/feed.xml")).text();
        const d = new DOMParser().parseFromString(t, "application/xml");
        return { error: !!d.querySelector("parsererror"), version: d.documentElement.getAttribute("version"), items: d.querySelectorAll("channel > item").length };
      });
      chk(!feed.error && feed.version === "2.0" && feed.items === all.length, `${tag} the browser reads the feed as RSS 2.0, an item per entry`, JSON.stringify(feed));
      chk(errors.length === 0, `${tag} no error in the console`, errors.slice(0, 2).join(" | "));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
