#!/usr/bin/env node
/* Did the build actually write a card for everything that can be
   shared?
 *
 * Separate from `npm run og-render` on purpose. That gate renders three
 * fixed models and needs nothing on disk; this one reads _site and is
 * meaningless without a build, so it REFUSES to run instead of quietly
 * skipping. A gate that reports "0 failed" because it checked nothing
 * is the failure mode this project has already been bitten by.
 *
 * Run: npm run build && npm run og-images */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
process.chdir(ROOT);
const SITE = join(ROOT, "_site");
const OG = join(SITE, "og");

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const die = (msg) => { console.log(`  FAIL  ${msg}`); console.log("\nRUN ABORTED — counts below are partial."); console.log(`\n${pass} passed, ${fail + 1} failed`); process.exit(1); };

if (!existsSync(OG)) die("_site/og is missing — run `npm run build` first (OG_SKIP=1 skips this step).");

const json = (p) => JSON.parse(readFileSync(p, "utf8"));

// ── A. the cards the build lists ───────────────────────────────────
console.log("\nA. counts");

/* Since release 218 there is no card for each item: one card for each
   kind of text, one result card for each mode and one for any run
   (scripts/lib/og-cards.mjs). */
const { cardList, KIND_CARDS, RETIRED_DIRS, RUN_CARD } = await import("./lib/og-cards.mjs");
const { MODES } = await import("../lib/og/labels.js");
const listed = cardList(ROOT).map((c) => c.out);
const drawn = existsSync(OG) ? readdirSync(OG, { recursive: true }).filter((f) => f.endsWith(".png")).map((f) => `og/${f}`) : [];
const notDrawn = listed.filter((f) => !drawn.includes(f));
const offList = drawn.filter((f) => !listed.includes(f));
chk(notDrawn.length === 0, `every card on the list was drawn (${listed.length})`, notDrawn.slice(0, 5).join(", "));
chk(offList.length === 0, "no card is drawn off the list", offList.slice(0, 5).join(", "));
chk(listed.length < 60, "a few dozen cards in all, not one an item", `${listed.length} cards`);
chk(KIND_CARDS.every((c) => listed.includes(c.out)), `one card for each kind of text (${KIND_CARDS.length})`);
chk(Object.keys(MODES).every((m) => listed.includes(`og/run/${m}.png`)) && listed.includes(RUN_CARD),
  `one result card for each mode (${Object.keys(MODES).length}) and one for any run`);
const retired = [...Object.keys(RETIRED_DIRS), "quote", "drill", "result"].filter((d) => existsSync(join(OG, d)));
chk(retired.length === 0, "no folder of cards one an item, or one a speed, is left", retired.join(", "));

/* Each page that previews with a kind's card names it. */
const ogOf = (f) => (existsSync(f) ? readFileSync(f, "utf8").match(/<meta[^>]*property=["']?og:image["'\s>][^>]*>/g) || [] : []);
const pageCards = [
  ["quotes/index.html", "og/quotes.png"],
  ["idioms/index.html", "og/idioms.png"],
  ["parables/index.html", "og/parables.png"],
  ["poetry/index.html", "og/poems.png"],
  ["lessons/index.html", "og/lessons.png"],
  ["challenges/index.html", "og/challenges.png"],
];
const idiom = json(join(ROOT, "src/data/idioms.json")).find((x) => x && x.id);
const parable = json(join(ROOT, "src/data/parables.json")).find((x) => x && x.id);
const poem = json(join(ROOT, "src/data/poetry.json")).find((x) => x && x.id);
pageCards.push([`idioms/${idiom.id}/index.html`, "og/idioms.png"], [`parables/${parable.id}/index.html`, "og/parables.png"], [`poetry/${poem.id}/index.html`, "og/poems.png"]);
const wrong = pageCards.filter(([f, card]) => !ogOf(join(SITE, f)).some((t) => t.includes(`/${card}`)));
chk(wrong.length === 0, "each list page and an item of each kind names its kind's card", wrong.map(([f]) => f).join(", "));
const stale = [];
for (const f of [join(SITE, "index.html"), join(SITE, "read", "index.html"), join(SITE, "practice", "index.html"), ...pageCards.map(([f]) => join(SITE, f))]) {
  if (existsSync(f) && /\/og\/(?:quote|idiom|parable|poem|book|story|lesson|challenge|result)\//.test(readFileSync(f, "utf8"))) stale.push(f.slice(SITE.length));
}
chk(stale.length === 0, "no page points at a card one an item, or one a speed", stale.join(", "));

/* An old card's address, which a preview already shared may hold, leads
   to its kind's card (src/_redirects). */
const redirects = existsSync(join(SITE, "_redirects")) ? readFileSync(join(SITE, "_redirects"), "utf8") : "";
const lost = [...Object.entries(RETIRED_DIRS), ["quote", "og/quotes.png"], ["result", RUN_CARD]]
  .filter(([d, to]) => !redirects.includes(`/og/${d}/* /${to} 301`) || !listed.includes(to));
chk(lost.length === 0, "every old card's address leads to a card that is drawn", lost.map(([d]) => d).join(", "));

// ── C. the files are real cards ─────────────────────────────────────
console.log("\nC. the files themselves");

const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SAMPLE = [join(OG, "run", "time.png"), join(OG, "run.png"), join(OG, "quotes.png"), join(OG, "poems.png"), join(OG, "books.png"), join(OG, "stories.png")];
let bytes = 0, n = 0;
for (const f of SAMPLE) {
  if (!existsSync(f)) { chk(false, `sample exists: ${f.slice(SITE.length)}`); continue; }
  const buf = readFileSync(f);
  const ok = buf.subarray(0, 8).equals(SIG) && buf.subarray(12, 16).toString("latin1") === "IHDR"
    && buf.readUInt32BE(16) === 1200 && buf.readUInt32BE(20) === 630;
  chk(ok, `1200x630 PNG: ${f.slice(SITE.length)}`, `${(buf.length / 1024).toFixed(1)} KB`);
}
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(join(dir, e.name));
    else if (e.name.endsWith(".png")) { bytes += statSync(join(dir, e.name)).size; n++; }
  }
}
walk(OG);
chk(n === listed.length, "the whole set was written", `${n} PNGs, ${(bytes / 1048576).toFixed(1)} MB`);
chk(bytes / n > 5 * 1024, "average card is not an empty placeholder", `${(bytes / n / 1024).toFixed(1)} KB average`);

// ── D. the deployed rules ───────────────────────────────────────────
console.log("\nD. what ships with them");

const headers = existsSync(join(SITE, "_headers")) ? readFileSync(join(SITE, "_headers"), "utf8").split("\n") : [];
const i = headers.findIndex((l) => l.trim() === "/og/*");
const directives = [];
for (let k = i + 1; k < headers.length && /^\s+\S/.test(headers[k]); k++) directives.push(headers[k].trim());
chk(i >= 0 && directives.some((d) => /max-age=86400/.test(d)), "_site/_headers caches /og/*", directives.join(" | "));

const sw = existsSync(join(SITE, "sw.js")) ? readFileSync(join(SITE, "sw.js"), "utf8") : "";
chk(/startsWith\("\/og\/"\)/.test(sw), "_site/sw.js lets /og/ past the runtime cache");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
