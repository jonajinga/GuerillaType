#!/usr/bin/env node
/* The voice (plans/copy.md): one person writing to one reader, plainly,
   in American English, with one word for one thing.

   The rules this gate can see:
     - no em or en dash, and no " -- " standing in for one;
     - the site speaks as "I": no "we", "our" or "us";
     - no hype ("world-class", "seamless", "blazing" ...);
     - none of the words the glossary rules out ("session" for a run,
       "caret", "custom text", "WPM" in capitals, "dashboard",
       "insights", "practice surface", "wipe", "lifetime best" ...);
     - American spelling ("favorite", "behavior", "color", "license");
     - no exclamation marks.

   Every area is a gate (copy phase 2, 16 October 2026; phases 4 and 5
   and the rest of the templates, 17 October):
     A. every page description, and the site's own;
     B. the home, 404 and offline pages (and the inbox's, until it went
        on 8 November 2026);
     C. the menus (src/_data/navigation.js): the header and its panels,
        the bottom bar, the phone menu and the footer;
     D. the practice page's toolbar, tooltips, mode bar and keyboard;
     E. the short list of keyboard shortcuts that ? opens (it took the
        place of the "How it works" window on 1 November 2026);
     F. every toast, confirmation, prompt, and error a reader sees;
     G. the results card;
     H. every other page and template, front matter and macro
        arguments included;
     I. the catalogs: challenge, drill, word-list, lesson, stage and
        achievement names and descriptions;
     J. every string a reader sees in the stats, sync, leaderboard and
        account scripts (1 November 2026): not only their messages, as
        in F, but their table cells, tooltips, empty states and labels;
     N. the words of every setting (src/assets/js/util/settings-copy.js,
        13 November 2026): the Settings page, Test rules
        and the header's panels print each name, explanation and choice
        from that file, so they are read there, and its headings are
        read with the other headings in K.
   Public-domain texts, quotes, lesson texts, word lists and the like are
   never checked: they are typed as their authors wrote them. A phrase
   that only looks like a broken rule (a sign-in session, a proper name)
   is excused by exact match in ALLOWED below, never by a looser rule.

   Usage: node scripts/check-voice.mjs            (npm run voice)
          node scripts/check-voice.mjs --report   also list every line that
                                                  breaks a rule in H and I */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { pageSource, pageFiles } from "./lib/page-source.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPORT = process.argv.includes("--report");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
/* Read with LF line ends, so a Windows checkout (core.autocrlf) is read
   exactly as CI reads it. */
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

/* ── the rules ─────────────────────────────────────────────────────── */
const BRITISH = ["favourite", "favourites", "favourited", "behaviour", "behaviours", "colour", "colours", "coloured", "licence", "licences",
  "centre", "centres", "organise", "organised", "realise", "realised", "recognise", "recognised", "optimise", "optimised", "analyse",
  "analysed", "grey", "travelled", "travelling", "cancelled", "cancelling", "modelling", "labelled", "labelling", "catalogue", "catalogues",
  "programme", "practise", "practised", "metre", "metres", "theatre", "defence", "offence", "judgement", "enrol", "fulfil", "whilst",
  "amongst", "learnt", "spelt", "full stop", "full stops", "personalised", "customise", "customised", "summarise", "minimise", "maximise",
  "prioritise", "categorise", "apologise", "emphasise", "visualise", "normalise", "normalised", "sanitised", "utilise"];
const HYPE = ["world-class", "best-in-class", "seamless", "seamlessly", "blazing", "supercharge", "supercharged", "magic", "magical",
  "ultimate", "effortless", "effortlessly", "lightning-fast", "game-changer", "game-changing", "revolutionary", "next-level"];
const NEVER = [
  [/\bsessions?\b/i, "\"session\": a run or a test (the glossary keeps \"session\" for signing in)"],
  [/\bcarets?\b/i, "\"caret\": the cursor"],
  [/\bcustom texts?\b/i, "\"custom text\": your texts"],
  [/\bWPM\b/, "\"WPM\" in capitals: wpm after a number, speed otherwise"],
  [/\bdashboard\b/i, "\"dashboard\": stats"],
  [/\binsights\b/i, "\"insights\": stats"],
  [/\b(?:practice|typing) surface\b/i, "\"practice surface\": the practice page"],
  [/\bwipe[sd]?\b|\bwiping\b/i, "\"wipe\": delete"],
  [/\b(?:lifetime|mode) bests?\b/i, "\"lifetime best\": personal best"],
  [/\bcorpus\b/i, "\"corpus\": the library"],
];

/* Exact phrases that look like a broken rule and are not one. Each is
   removed from the text before the rules run, so the rest of the same
   sentence is still checked. Keep this list short and exact: a phrase
   goes here only when it is a sign-in session, a proper name, or a
   real file name, never to excuse copy that should be rewritten. */
const ALLOWED = [
  // The footer's line, in the owner's own words (24 November 2026).
  "Power to the typists!",
  // "session" in the one sense the glossary keeps: being signed in.
  "one cookie holds your session",           // guide, privacy (the cookie)
  "one first-party cookie holds your session", // privacy
  "per session, when it started",             // privacy: what is stored per sign-in
  "A session lasts 30 days at most",          // privacy: how long a sign-in lasts
  "an expired session's record",              // privacy
  "Sessions may be ended",                    // terms: sign-ins may be ended
  "No cookies for tracking, sessions, or",    // guide, privacy (no session cookie when signed out)
  "every profile copy, every session, every link", // privacy: what deleting an account deletes
  "could not be reached to confirm this session", // account panel: the sign-in could not be checked
  "Ends your session on every device",        // account panel: Sign out everywhere
  // An analytics visit, in Umami's own words, on the privacy page.
  "Umami uses anonymous hash-based session keys",
  // Proper names and real file names, spelled as their owners spell them.
  "Revolutionary",                            // a grade of gear, the owner's own name for it (plans/guerrilla-theme.md)
  "Ubuntu Font Licence",                      // the license's own title
  "O Pioneers!",                              // Willa Cather's novel, a lesson title
  "Kipling: If—",                             // Kipling's poem is titled "If—", a lesson title
];

const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";

function problems(text) {
  const out = [];
  let t = String(text);
  for (const phrase of ALLOWED) t = t.split(phrase).join(" ");
  if (/[—–]/.test(t)) out.push("dash");
  if (/\s--\s/.test(t)) out.push("\" -- \" as a dash");
  if (/\b(?:we|our|ours|we're|we've|we'll|we'd)\b/i.test(t) || /\bus\b/.test(t)) out.push("\"we\"");
  const low = t.toLowerCase();
  for (const w of HYPE) if (new RegExp(`\\b${w}\\b`).test(low)) out.push(`hype "${w}"`);
  for (const w of BRITISH) if (new RegExp(`\\b${w}\\b`).test(low)) out.push(`British "${w}"`);
  for (const [re, why] of NEVER) if (re.test(t)) out.push(why);
  if (/!(?=\s|$|["')])/.test(t)) out.push("exclamation mark");
  /* Typography (plans/copy.md, November 7, 2026). */
  /* "+" stays in a key combination (Alt + letter, Control + Command +
     F, written as <kbd> or code) and a formula (anything with "="). */
  if (/[A-Za-z0-9)] [+&] [A-Za-z(]/.test(t.replace(/\b(?:Alt|Ctrl|Control|Shift|Cmd|Command|Option|Fn|code) \+ (?=\S)/g, "")) && !/=/.test(t)) out.push("\"+\" or \"&\" for \"and\"");
  if (new RegExp(`\\b\\d{1,2} (?:${MONTHS}) \\d{4}\\b`).test(t)) out.push("date as day month year: write \"November 7, 2026\"");
  for (const m of t.matchAll(/(?<![\d,.#:/x-])\d{4,}(?![\d,.:-]|px|ms|p\b)/g)) {
    const n = Number(m[0]);
    if (m[0].length > 4 || n < 1500 || n > 2099) { out.push(`"${m[0]}": a number of four digits or more takes commas`); break; }
  }
  if (/(?<![\d.:/#-])\d{1,3}-\d{1,3}(?![\d-])/.test(t)) out.push("a hyphen for a range: write \"5 to 15\"");
  if (/\bvs\b(?!\.)/.test(t)) out.push("\"vs\" without its period");
  if (/\be\.g\.|\bi\.e\./.test(t)) out.push("\"e.g.\" or \"i.e.\": write \"for example\" or \"that is\"");
  if (/\(c\)\s*\d{4}/i.test(t)) out.push("\"(c)\": write \"©\"");
  return out;
}

/* ── what a reader sees in each kind of file ───────────────────────── */
const ATTRS = /\b(?:data-tip|aria-label|title|placeholder|alt|aria-description)="([^"]*)"/g;
/* The words a reader sees in a page or template: its text, the
   attributes above, and the copy in its front matter (title, lede, call
   to action ...). Code is not copy: <code>, Markdown `code` spans, and
   the address half of a Markdown link ("](/settings/#test-behaviour)")
   are dropped, so a file name or an anchor is never read as a sentence. */
const FM_COPY_KEYS = /^\s*-?\s*(?:title|eyebrow|lede|description|body|label|heading|subtitle|summary|intro|note|cta_?\w*):\s*(.+)$/;
function frontMatterCopy(fm) {
  const out = [];
  for (const line of fm.split("\n")) {
    const m = line.match(FM_COPY_KEYS);
    if (m && !/^["'{\[]/.test(m[1].trim())) out.push(m[1]);
  }
  for (const q of fm.match(/"(?:[^"\\\n]|\\.)*"/g) || []) out.push(q.slice(1, -1));
  return out.map((s) => s.replace(/{{[\s\S]*?}}/g, " ")).filter((s) => /[A-Za-z]{2,}\s+[A-Za-z]/.test(s) && !/^\/\S*$/.test(s.trim()));
}
function templateCopy(src) {
  const fm = (src.match(/^---\n([\s\S]*?)\n---\n/) || [])[1] || "";
  let s = src.replace(/^---\n[\s\S]*?\n---\n/, "");
  s = s.replace(/{#[\s\S]*?#}/g, " ").replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<code>[\s\S]*?<\/code>/gi, " code ")
    .replace(/`[^`\n]*`/g, " code ").replace(/\]\([^)\s]*\)/g, "]");
  const attrs = [...s.matchAll(ATTRS)].map((m) => m[1]);
  /* Words passed to a macro or set in a tag ({{ cf.text("Drill title",
     hint="...") }}, {% set note = "..." %}) are shown too. */
  const tagged = (s.match(/{%[\s\S]*?%}|{{[\s\S]*?}}/g) || []).flatMap((t) =>
    (t.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g) || []).map((q) => q.slice(1, -1)))
    .filter((q) => /[A-Za-z]{2,}\s+[A-Za-z]/.test(q) && !/^[.#][\w-]|^\/|https?:\/\//.test(q));
  s = s.replace(/{%[\s\S]*?%}/g, " ").replace(/{{[\s\S]*?}}/g, " ");
  const text = s.replace(/<[^>]+>/g, " ");
  return [text, ...attrs, ...tagged, ...frontMatterCopy(fm)].join("\n").replace(/&nbsp;|&middot;|&amp;|&hellip;|&times;|&rsquo;/g, " ");
}
/* A script without its comments, so a remark about the code is not read
   as copy ("//" inside a string, as in a URL, is left alone). */
const uncomment = (src) => src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const strings = (src) => (uncomment(src).match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) || []).map((q) => q.slice(1, -1));
/* A string a person reads, not code: letters and a space, and not CSS,
   a selector, a URL or a regular expression. */
const isCopy = (s) => /[A-Za-z]{2,}\s+[A-Za-z]/.test(s) && !/^[\w-]+(?:\s[\w-]+)*$/.test(s.trim()) === false ? true
  : /[A-Za-z]{2,}\s+[A-Za-z]/.test(s) && !/[{};]\s*$|^\s*[.#][\w-]+|https?:\/\/\S+$|=>|\$\{[^}]*\}\s*$/.test(s);
const htmlText = (s) => {
  const attrs = [...s.matchAll(ATTRS)].map((m) => m[1]);
  return [s.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/\$\{[^}]*\}/g, " "), ...attrs].join("\n");
};
/* The messages a reader sees from a script: toast(), dialogs and
   errors thrown to be shown. */
function messages(src) {
  const out = [];
  for (const m of src.matchAll(/\btoast\(\s*([`"'])((?:\\.|(?!\1)[\s\S])*?)\1/g)) out.push(m[2]);
  for (const call of src.matchAll(/\b(?:confirmModal|promptModal)\(\{([\s\S]*?)\}\)/g)) {
    for (const m of call[1].matchAll(/\b(?:title|message|label|placeholder|confirmLabel|cancelLabel):\s*([`"'])((?:\\.|(?!\1)[\s\S])*?)\1/g)) out.push(m[2]);
    for (const m of call[1].matchAll(/\?\s*([`"'])((?:\\.|(?!\1)[\s\S])*?)\1\s*:\s*([`"'])((?:\\.|(?!\3)[\s\S])*?)\3/g)) out.push(m[2], m[4]);
  }
  for (const m of src.matchAll(/throw new Error\(\s*([`"'])((?:\\.|(?!\1)[\s\S])*?)\1/g)) out.push(m[2]);
  for (const m of src.matchAll(/textContent\s*=\s*([`"'])((?:\\.|(?!\1)[\s\S])*?)\1/g)) out.push(m[2]);
  for (const m of src.matchAll(/innerHTML\s*=\s*`([\s\S]*?)`/g)) out.push(htmlText(m[1]));
  return out.map((s) => s.replace(/\$\{[^}]*\}/g, " "));
}

/* ── the areas ─────────────────────────────────────────────────────── */
const walk = (d, out = []) => {
  for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) { if (!["vendor", "content", "data", "books", "img", "fonts", "og"].includes(e.name)) walk(p, out); }
    else out.push(p);
  }
  return out;
};
const pages = walk("src").filter((p) => /\.(njk|md)$/.test(p));

function area(name, items) {
  const hits = [];
  for (const [where, text] of items) for (const pr of problems(text)) hits.push(`${where}: ${pr}`);
  chk(hits.length === 0, name, hits.slice(0, 6).join(" | ") + (hits.length > 6 ? ` (+${hits.length - 6})` : ""));
  if (process.env.VOICE_ALL) for (const [where, text] of items) { const pr = problems(text); if (pr.length) console.log(`        ${where} :: ${pr.join(", ")} :: ${String(text).replace(/\s+/g, " ").slice(0, 260)}`); }
  return hits;
}

console.log("\nA. page descriptions");
{
  const items = [];
  for (const p of pages) {
    const fm = (read(p).match(/^---([\s\S]*?)\n---/) || [])[1] || "";
    for (const m of fm.matchAll(/^\s*description:\s*(.*)$/gm)) items.push([p, m[1].replace(/{{[^}]*}}/g, " ")]);
  }
  const site = read("src/_data/site.js").match(/description:\s*"([^"]*)"/);
  items.push(["src/_data/site.js", site ? site[1] : ""]);
  /* A floor, so a broken reader cannot pass by reading nothing. It was
     85 with the blog's 23 posts, its index and its tag pages, and the
     contribute hub's nine forms; one contact page replaced the forms and
     the blog went (31 October 2026), leaving 54 pages with a
     description. The about page and the FAQ joined the guide, and the
     page about money, its wall of names and the inbox went (8 November
     2026), leaving 49. */
  chk(items.length >= 45, `every page has its description read (${items.length})`);
  area("no description breaks the voice", items);
}

console.log("\nB. the home, 404 and offline pages");
area("their copy keeps the voice", ["src/index.njk", "src/404.njk", "src/offline.njk"].map((p) => [p, templateCopy(read(p))]));

console.log("\nC. the menus");
{
  const nav = (await import(pathToFileURL(join(ROOT, "src/_data/navigation.js")).href)).default;
  /* With each section's lead title and a group's `rest` title (the
     Apple way, 22 November 2026). */
  const items = nav.sections.flatMap((s) => [[`section ${s.label}`, s.label], ...(s.lead ? [[`lead ${s.lead}`, s.lead]] : []),
    ...s.groups.flatMap((g) => [...(g.label ? [[`group ${g.label}`, g.label]] : []), ...(g.rest ? [[`group ${g.rest}`, g.rest]] : []), ...g.items.map((i) => [`item ${i.label}`, i.label])])]);
  for (const i of nav.footer) items.push([`footer ${i.label}`, i.label]);
  chk(items.length >= 35, `the navigation's labels are read (${items.length})`);
  for (const f of ["header", "tab-bar", "picture-menu"]) items.push([`${f}.njk`, templateCopy(read(`src/_includes/partials/nav/${f}.njk`))]);
  items.push(["site-footer.njk", templateCopy(read("src/_includes/partials/footer/site-footer.njk"))]);
  /* What nav.js writes beside the links and into their names. */
  const navJs = read("src/assets/js/nav.js");
  items.push(["nav.js", [...messages(navJs), ...[...navJs.matchAll(/`((?:You|level|best)[^`]*)`/g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, " "))].join("\n")]);
  area("menu labels, the header, the bar, the phone menu and the footer keep the voice", items);
}

console.log("\nD. the practice page's toolbar, mode bar and keyboard");
area("their labels and tooltips keep the voice", ["typing-shell", "live-stats", "live-keyboard"].map((n) => {
  const p = `src/_includes/partials/practice/${n}.njk`;
  return [p, templateCopy(pageSource(p, read))];
}));

console.log("\nE. the shortcuts list");
area("the keyboard shortcuts list keeps the voice", ["src/assets/js/shortcuts.js"].map((p) => [p.replace("src/assets/js/", ""), strings(read(p)).filter(isCopy).map(htmlText).join("\n")]));

console.log("\nF. messages, confirmations and errors");
{
  /* engine/teasing.js is left out on purpose: the owner's exception to
     the voice (plans/copy.md, "Teasing remarks"); check-settings-extras
     holds its lines to the rules they keep. */
  const files = walk("src/assets/js").filter((p) => p.endsWith(".js") && !/\/(og|sync|lb|viz|stats)\/|account-panel|leaderboards-boot|ranked|debug-overlay|engine\/teasing\.js/.test(p));
  const items = files.flatMap((p) => messages(read(p)).filter(isCopy).map((m) => [p.replace("src/assets/js/", ""), m]));
  chk(items.length > 80, `messages found across the scripts (${items.length})`);
  area("every message a reader sees keeps the voice", items);
}

console.log("\nG. the results card");
{
  const src = read("src/assets/js/pages/practice-boot.js");
  const start = src.indexOf("function renderResults(");
  const body = src.slice(start, src.indexOf("\nfunction ", start + 30));
  const items = strings(body).filter(isCopy).map((s) => ["renderResults", htmlText(s)]);
  chk(items.length > 30, `the card's strings are read (${items.length})`);
  area("the results card keeps the voice", items);
}

console.log("\nH. every other page and template");
{
  const done = new Set(["src/index.njk", "src/404.njk", "src/offline.njk",
    "src/_includes/partials/nav/header.njk", "src/_includes/partials/nav/tab-bar.njk", "src/_includes/partials/nav/picture-menu.njk", "src/_includes/partials/footer/site-footer.njk",
    ...pageFiles("src/_includes/partials/practice/typing-shell.njk", read), "src/_includes/partials/practice/live-stats.njk", "src/_includes/partials/practice/live-keyboard.njk"]);
  const items = [];
  for (const p of pages) if (!done.has(p)) {
    const src = read(p);
    /* A template that writes a script, a feed or a data file (sw.js,
       sitemap.xml, /data/*.json ...) has no page text: only its strings
       are read, and its code comments are not. */
    const out = ((src.match(/^---\n[\s\S]*?\n---\n/) || [""])[0].match(/^permalink:\s*["']?([^"'\n]*)/m) || [])[1] || "";
    if (/\.(?:js|json|xml|txt|webmanifest)$/.test(out.trim())) {
      items.push([p, strings(src.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/{[{%#][\s\S]*?[}%#]}/g, " ")).filter(isCopy).join("\n")]);
    } else {
      /* Line by line, so a failure names the sentence, not just the file. */
      for (const line of templateCopy(src).split("\n")) if (line.trim()) items.push([p, line.replace(/\s+/g, " ").trim()]);
    }
  }
  chk(items.length > 1500, `the pages and templates are read (${items.length} lines in ${new Set(items.map((i) => i[0])).size} files)`);
  area("their copy keeps the voice", items);
  if (REPORT) for (const [where, text] of items) { const pr = problems(text); if (pr.length) console.log(`        ${where} :: ${pr.join(", ")} :: ${text.slice(0, 200)}`); }
}

console.log("\nI. the catalogs");
{
  /* What each catalog shows a reader: names, titles and descriptions.
     The words, lesson texts and quotes themselves are typed, not read,
     and are left as their authors wrote them. */
  const FIELDS = new Set(["name", "title", "label", "desc", "blurb", "summary", "flavor", "bestFor", "group", "hint", "tagline", "note"]);
  const pick = (where, v, out, key = "") => {
    if (Array.isArray(v)) v.forEach((x) => pick(where, x, out, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) pick(where, x, out, k);
    else if (typeof v === "string" && FIELDS.has(key)) out.push([`${where} ${key}`, v]);
    return out;
  };
  const load = async (p) => import(pathToFileURL(join(ROOT, p)).href);
  const cwd = process.cwd();
  process.chdir(ROOT); // wordlists.js counts its words relative to the repo
  const items = [];
  try {
    pick("challenges.js", (await load("src/_data/challenges.js")).default, items);
    pick("drills.js", (await load("src/_data/drills.js")).default, items);
    pick("wordlists.js", (await load("src/_data/wordlists.js")).default, items);
    /* A reading passage's title is its author and the work's own title
       (release 247): the author's words, as the passage is, so not held to
       the site's voice. */
    pick("lessons.js", (await load("src/_data/lessons.js")).default.map((l) => (l.author ? { ...l, title: undefined, work: undefined } : l)), items);
    pick("course.js", (await load("src/assets/js/engine/course.js")).STAGES, items);
    pick("modes.js", (await load("src/_data/modes.js")).default, items);
    pick("achievements.js", (await load("src/assets/js/engine/achievements.js")).ALL_ACHIEVEMENTS, items);
    pick("navigation.js", (await load("src/_data/navigation.js")).default, items);
    /* the pets (release 308): each pet's name, line and place, each home, and the names a pet is given */
    const PC = await load("src/assets/js/engine/pet-catalog.js");
    for (const x of PC.PET_ANIMALS) for (const k of ["name", "line", "lives"]) items.push([`pet-catalog.js ${x.id} ${k}`, x[k]]);
    for (const x of PC.PET_HOMES) items.push([`pet-catalog.js ${x.id} name`, x.name]);
    for (const n of (await load("src/_data/pet-names.js")).default) items.push(["pet-names.js", n]);
  } finally { process.chdir(cwd); }
  chk(items.length > 1000, `catalog names and descriptions are read (${items.length})`);
  area("challenges, drills, word lists, lessons, stages and achievements keep the voice", items);
  if (REPORT) for (const [where, text] of items) { const pr = problems(text); if (pr.length) console.log(`        ${where} :: ${pr.join(", ")} :: ${text.slice(0, 200)}`); }
}

console.log("\nJ. the stats, sync, leaderboard and account scripts");
{
  /* Every string in these scripts that reads as words, not only the
     messages F reads: a table cell, a tooltip, an empty state. A class
     list ("btn btn--small session-row__share") is code, not copy. */
  const files = walk("src/assets/js").filter((p) => p.endsWith(".js") && (/\/(sync|lb|viz|stats|auth)\//.test(p)
    || /\/(account|pages\/account-panel|pages\/leaderboards-boot|pages\/ranked-run|pages\/stats-boot|pages\/u-boot)\.js$/.test(p)));
  const classList = (t) => /^[\w-]+(?:\s+[\w-]+)*$/.test(t.trim()) && /__|--/.test(t);
  const items = files.flatMap((p) => strings(read(p)).filter(isCopy).filter((t) => !classList(t)).map((t) => [p.replace("src/assets/js/", ""), htmlText(t)]));
  chk(files.length >= 30 && items.length > 300, `their strings are read (${items.length} in ${files.length} files)`);
  area("what they show keeps the voice", items);
  /* A dash alone in a cell or a tooltip ("—" where there is no number)
     is not a sentence, so the rules above never see it; a screen reader
     reads it aloud as "dash". An empty cell, or a word, says it better. */
  const lone = files.flatMap((p) => strings(read(p)).filter((t) => /^\s*[—–]\s*$/.test(t)).map(() => p.replace("src/assets/js/", "")));
  chk(lone.length === 0, "no dash stands alone for a missing value", lone.join(", "));
}

console.log("\nK. headings");
{
  /* Every heading of every page and template: sentence case, and no
     period at the end (plans/copy.md, rule 13 and Typography; the
     Standard Ebooks manual, 8.1.3). A name keeps its own capitals: a
     heading that is only a name is listed in NAMES, exactly. */
  const SMALL = new Set("a an the and but or nor for so yet as at by in of on to up via per with from into onto over than vs".split(" "));
  const NAMES = new Set(["GuerillaType"]);
  const titleCase = (h) => {
    const w = h.replace(/\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g, " ").match(/[A-Za-z][\w'’-]*/g) || [];
    const rest = w.slice(1).filter((x) => !SMALL.has(x.toLowerCase()) && !/^[A-Z0-9]+$/.test(x));
    return rest.length >= 2 && rest.every((x) => /^[A-Z]/.test(x));
  };
  const heads = [];
  /* A heading the Settings page prints from the settings' words. */
  {
    const C = await import(pathToFileURL(join(ROOT, "src/assets/js/util/settings-copy.js")).href);
    for (const c of C.categories) { heads.push(["settings-copy.js", c.title]); for (const g of c.groups) if (g.title) heads.push(["settings-copy.js", g.title]); }
  }
  for (const p of pages) {
    const src = read(p).replace(/^---\n[\s\S]*?\n---\n/, "").replace(/{#[\s\S]*?#}/g, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<script[\s\S]*?<\/script>/gi, " ");
    for (const m of src.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)) heads.push([p, m[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()]);
    for (const m of src.matchAll(/^#{1,6} +(.+)$/gm)) heads.push([p, m[1].trim()]);
  }
  const bad = [];
  for (const [p, h] of heads) {
    if (!h || /^\{[{%]/.test(h)) continue;
    if (/[^.]\.$/.test(h) && !/\b(?:etc|vs|Mr|Mrs|Dr|St)\.$/.test(h)) bad.push(`${p}: "${h}" ends in a period`);
    if (!NAMES.has(h) && titleCase(h)) bad.push(`${p}: "${h}" is in Title Case`);
  }
  chk(heads.length > 250, `the headings are read (${heads.length})`);
  chk(bad.length === 0, "every heading is in sentence case, with no period at the end", bad.slice(0, 6).join(" | ") + (bad.length > 6 ? ` (+${bad.length - 6})` : ""));
}

console.log("\nL. the built pages set curly quotes");
{
  /* Curly quotes in the site's own words are made at build time
     (eleventy.config.js, curly-copy; plans/copy.md, Typography), so the
     sources keep straight ones and this reads the build. Straight marks
     stay in code, keys and anything a reader types. Skipped, and said
     so, when there is no build to read. */
  const SITE = join(ROOT, "_site");
  const PAGES = ["index.html", "guide/index.html", GUIDE_ALL_FILE, "privacy/index.html", "terms/index.html", "license/index.html", "contact/index.html", "settings/index.html", "stats/index.html", "offline/index.html", "games/index.html", "library/index.html", "custom/index.html"];
  let haveSite = true;
  try { readdirSync(SITE); } catch { haveSite = false; }
  if (!haveSite) console.log("  SKIP  no _site to read: build first (npm run build)");
  else {
    const bad = [];
    let read = 0, curly = 0;
    for (const p of PAGES) {
      let html;
      try { html = readFileSync(join(SITE, p), "utf8"); } catch { continue; }
      read++;
      const body = html.slice(html.search(/<body[\s>]/i))
        .replace(/<(script|style|code|kbd|pre|textarea|svg|template)\b[\s\S]*?<\/\1>/gi, " ")
        .replace(/<span[^>]*class="?[\w-]*__keys?[^>]*>[\s\S]*?<\/span>/g, " ")
        /* A tag, read past its quoted attributes: a tip's own markup
           ("<strong>…</strong><br>…") sits inside data-tip. */
        .replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>/g, " ")
        .replace(/&#39;|&#x27;|&quot;|&#34;/g, (e) => (e === "&quot;" || e === "&#34;" ? "\"" : "'"));
      curly += (body.match(/[\u2018\u2019\u201C\u201D]/g) || []).length;
      const m = body.match(/.{0,30}[A-Za-z]['"][A-Za-z ].{0,20}|.{0,20} ['"][A-Za-z].{0,30}/);
      if (m) bad.push(`${p}: \u2026${m[0].replace(/\s+/g, " ")}\u2026`);
    }
    chk(read >= 12 && curly > 150, `the pages are read (${read}), with their curly quotes (${curly})`);
    chk(bad.length === 0, "no straight quotation mark or apostrophe is left in their words", bad.slice(0, 4).join(" | "));
  }
}

console.log("\nM. the facts");
{
  /* The facts at /facts/ are the site's own words (notes/facts.md), so
     they keep the voice as any other copy does; self-talk lines are
     public-domain texts and are not read. */
  const M = JSON.parse(read("scripts/lib/facts.json"));
  const items = M.facts.map((f) => [`facts.json ${f.id}`, f.text]);
  chk(items.length >= 100, `the facts are read (${items.length})`);
  area("every fact keeps the voice", items);
}

console.log("\nN. the words of the settings");
{
  /* Every string a reader sees from util/settings-copy.js: each
     category's and group's heading and the line under it, and each
     control's name, the names other places use for it, its explanation
     (in both builds) and its choices. Read as a template's text is: tags
     and code dropped, and a number the template counts ({fonts}) read
     as a number. */
  const C = await import(pathToFileURL(join(ROOT, "src/assets/js/util/settings-copy.js")).href);
  const words = (s) => String(s).replace(/<code>[\s\S]*?<\/code>/gi, " code ").replace(/<kbd>[\s\S]*?<\/kbd>/gi, " key ").replace(/<[^>]+>/g, " ")
    .replace(/\{\w+\}/g, "12").replace(/&nbsp;|&middot;|&amp;|&hellip;|&times;|&rsquo;/g, " ").replace(/\s+/g, " ").trim();
  const items = [];
  const add = (where, s) => { if (typeof s === "string" && s) items.push([`settings-copy.js ${where}`, words(s)]); };
  for (const c of C.categories) {
    add(`${c.id} title`, c.title); add(`${c.id} sub`, c.sub);
    for (const g of c.groups) {
      for (const k of ["title", "shortLabel", "sub", "subAccounts", "footnote"]) add(`${g.id} ${k}`, g[k]);
      for (const [id, x] of Object.entries(g.controls)) {
        for (const k of ["label", "shortLabel", "startLabel", "headerLabel", "spoken", "hint", "hintAccounts"]) add(`${id} ${k}`, x[k]);
        for (const n of x.oldNames) add(`${id} old name`, n);
        for (const o of x.choices || []) { add(`${id} choice ${o.value}`, o.label); add(`${id} choice ${o.value}, short`, o.short); if (o.group) add(`${id} choices' heading`, o.group); }
      }
    }
  }
  for (const r of C.renames) add(`rename to`, r.to);
  chk(items.length > 700, `the settings' names, explanations and choices are read (${items.length})`);
  area("every word of a setting keeps the voice", items);
  if (REPORT) for (const [where, text] of items) { const pr = problems(text); if (pr.length) console.log(`        ${where} :: ${pr.join(", ")} :: ${text.slice(0, 200)}`); }
}

console.log("\nO. a page's lede is in its i box");
{
  /* The owner, November 29, 2026, with the Quotes title and its line
     "4,887 quotes from books, poems, plays and speeches published before
     1931.": "Subtext like this belongs in the i modal, that way these
     types of pages are kept cleaner." The large title (partials/
     apple.njk, title) prints no lede: its information button opens a
     small window whose first words are the lede. So a page that gives a
     lede gives the button too, and no page writes a lede of its own
     beside an information button. Four headers written by hand before
     that day moved in release 379 (Dictation, Endurance, Strength in
     Numbers and a game's start screen): each one's line is the first
     words of its window now. The Assembly keeps its line, which is the
     page's three ways on and no explanation (check-board holds it, by
     the rule of December 9, 2026); a new one fails. */
  const WAITING = new Set(["src/board.njk"]);
  const MOVED = [["src/dictation.njk", "Your device reads the text aloud, and you type what you hear."], ["src/endurance.njk", "Long runs, with the speed and accuracy of every minute."],
    ["src/totals.njk", "What everyone has typed together."], ["src/_includes/partials/game-shell.njk", "{{ g.goal }}"]];
  const unmoved = MOVED.filter(([f, line]) => {
    const src = read(f);
    return /page-title__lede/.test(src) || !/class="info-btn"[^>]*data-opens="page-about"/.test(src) || !src.includes(`{% infoSheet "page-about",`) || !src.includes(`<p class="info-sheet__lede">${line}</p>{% endinfoSheet %}`);
  }).map(([f]) => f);
  chk(!unmoved.length, "Dictation, Endurance, Site stats and a game's start screen print no line under the title: it is the first line of the information window", unmoved.join(", "));
  const files = [];
  (function walk(dir) {
    for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (!/^(data|assets)$/.test(e.name) || dir !== "src") walk(rel); }
      else if (e.name.endsWith(".njk")) files.push(rel);
    }
  })("src");
  const apple = read("src/_includes/partials/apple.njk");
  const macro = (/\{% macro title\(([\s\S]*?)\{% endmacro %\}/.exec(apple) || ["", ""])[0];
  chk(!!macro && !/<p\b[^>]*page-title__lede/.test(macro) && /infoSheet "page-about"[^%]*%\}<p class="info-sheet__lede">\{\{ o\.lede \}\}/.test(macro),
    "the large title prints no lede under it, and its information button opens the lede's window");
  const bare = [], beside = [];
  let calls = 0;
  for (const f of files) {
    const src = read(f);
    for (const m of src.matchAll(/apple\.title\(([^\n]*)/g)) {
      if (!/\blede:/.test(m[1])) continue;
      calls++;
      if (!/\binfo:\s*\{/.test(m[1])) bare.push(f);
    }
    if (/lede:\s*lede\b/.test(src)) bare.push(`${f} (passes a lede on)`);
    for (const h of src.matchAll(/<header\b[^>]*\bpage-title\b[\s\S]*?<\/header>/g)) {
      if (/info-btn/.test(h[0]) && /page-title__lede/.test(h[0]) && !WAITING.has(f)) beside.push(f);
    }
  }
  chk(calls >= 15 && !bare.length, `every large title with a lede has an information button to hold it (${calls})`, bare.join(", "));
  chk(!beside.length, "no page writes a lede beside its information button", beside.join(", "));
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("How the site is written, and why: plans/copy.md and docs/rules.md, \"The voice\". Each failure above names the file and the words to change.");
process.exit(fail ? 1 : 0);
