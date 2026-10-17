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

   It fails only on the areas the copy plan has finished, and reports the
   rest, so that each later phase switches its own area on. Finished
   (copy phase 2, 16 October 2026):
     A. every page description, and the site's own;
     B. the home, 404, offline and inbox pages;
     C. the menus (src/_data/megamenu.js) and the menu panel;
     D. the practice page's toolbar, tooltips, mode bar and keyboard;
     E. the help behind "How does this work?";
     F. every toast, confirmation, prompt, and error a reader sees;
     G. the results card.
   Public-domain texts, quotes and the like are never checked: they are
   typed as their authors wrote them.

   Usage: node scripts/check-voice.mjs            (npm run voice)
          node scripts/check-voice.mjs --report   also list every hit in the
                                                  areas not yet finished */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join, relative } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPORT = process.argv.includes("--report");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const read = (p) => readFileSync(join(ROOT, p), "utf8");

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

function problems(text) {
  const out = [];
  const t = String(text);
  if (/[—–]/.test(t)) out.push("dash");
  if (/\s--\s/.test(t)) out.push("\" -- \" as a dash");
  if (/\b(?:we|our|ours|we're|we've|we'll|we'd)\b/i.test(t) || /\bus\b/.test(t)) out.push("\"we\"");
  const low = t.toLowerCase();
  for (const w of HYPE) if (new RegExp(`\\b${w}\\b`).test(low)) out.push(`hype "${w}"`);
  for (const w of BRITISH) if (new RegExp(`\\b${w}\\b`).test(low)) out.push(`British "${w}"`);
  for (const [re, why] of NEVER) if (re.test(t)) out.push(why);
  if (/!(?=\s|$|["')])/.test(t)) out.push("exclamation mark");
  return out;
}

/* ── what a reader sees in each kind of file ───────────────────────── */
const ATTRS = /\b(?:data-tip|aria-label|title|placeholder|alt|aria-description)="([^"]*)"/g;
function templateCopy(src) {
  let s = src.replace(/^---[\s\S]*?\n---\n/, "");
  s = s.replace(/{#[\s\S]*?#}/g, " ").replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<code>[\s\S]*?<\/code>/gi, " code ");
  const attrs = [...s.matchAll(ATTRS)].map((m) => m[1]);
  s = s.replace(/{%[\s\S]*?%}/g, " ").replace(/{{[\s\S]*?}}/g, " ");
  const text = s.replace(/<[^>]+>/g, " ");
  return [text, ...attrs].join("\n").replace(/&nbsp;|&middot;|&amp;|&hellip;|&times;|&rsquo;/g, " ");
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
  chk(items.length >= 85, `every page has its description read (${items.length})`);
  area("no description breaks the voice", items);
}

console.log("\nB. the home, 404, offline and inbox pages");
area("their copy keeps the voice", ["src/index.njk", "src/404.njk", "src/offline.njk", "src/inbox.njk"].map((p) => [p, templateCopy(read(p))]));

console.log("\nC. the menus");
{
  const menu = (await import(pathToFileURL(join(ROOT, "src/_data/megamenu.js")).href)).default;
  const items = menu.flatMap((s) => [[`menu ${s.label}`, s.label], ...(s.featured ? [[`featured ${s.label}`, `${s.featured.title} ${(s.featured.cta || {}).label || ""}`]] : []),
    ...s.groups.flatMap((g) => [[`group ${g.title}`, g.title], ...g.items.map((i) => [`item ${i.label}`, `${i.label}. ${i.desc || ""}`])])]);
  items.push(["hamburger-panel.njk", templateCopy(read("src/_includes/partials/nav/hamburger-panel.njk"))]);
  items.push(["main.js menu search", messages(read("src/assets/js/main.js")).join("\n")]);
  area("menu labels, descriptions and the menu panel keep the voice", items);
}

console.log("\nD. the practice page's toolbar, mode bar and keyboard");
area("their labels and tooltips keep the voice", ["typing-shell", "mode-bar", "live-keyboard"].map((n) => {
  const p = `src/_includes/partials/practice/${n}.njk`;
  return [p, templateCopy(read(p))];
}));

console.log("\nE. the help dialog");
area("\"How does this work?\" keeps the voice", [["info-modal.js", strings(read("src/assets/js/info-modal.js")).filter(isCopy).map(htmlText).join("\n")]]);

console.log("\nF. messages, confirmations and errors");
{
  const files = walk("src/assets/js").filter((p) => p.endsWith(".js") && !/\/(og|sync|lb|viz|stats)\/|account-panel|leaderboards-boot|ranked|debug-overlay/.test(p));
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

/* ── the rest, reported ────────────────────────────────────────────── */
console.log("\nThe rest of the site (reported, not yet a gate)");
{
  const done = new Set(["src/index.njk", "src/404.njk", "src/offline.njk", "src/inbox.njk"]);
  const rest = [];
  for (const p of pages) if (!done.has(p) && !/_includes\/partials\/(practice|nav\/hamburger)/.test(p)) {
    for (const pr of problems(templateCopy(read(p)))) rest.push(`${p}: ${pr}`);
  }
  const byRule = {};
  for (const h of rest) { const r = h.split(": ").slice(1).join(": ").replace(/".*"/, "\"…\""); byRule[r] = (byRule[r] || 0) + 1; }
  console.log(`  note  ${rest.length} matches in ${new Set(rest.map((h) => h.split(":")[0])).size} other pages and templates: ` +
    Object.entries(byRule).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}`).join(", "));
  if (REPORT) for (const h of rest) console.log(`        ${h}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
