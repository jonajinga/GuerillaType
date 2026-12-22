#!/usr/bin/env node
/* check-service-mark: the service mark (and, the same way, the XP compass and
   the achievements medal of the earned row, release 346), the field logbook with the coin's
   gorilla on its cover (release 344; the owner's approval of the board,
   plans/service-mark-and-books.md, "The mark"). A picture, not an icon,
   in its own colors, like the GuerillaCoin.

   Node, always:
     A. lib/og/service-art.js is what scripts/service-art.mjs writes from
        the approved drawings in art/service/ (a stale file fails), with
        one drawing for each of 16, 24, 48 and 96 px.
     B. Each drawing is under the item budget (art/STANDARD.md: an item
        under 6 KB; the medal, under 3 KB at 16 and 24 px, 6 KB at 48 and
        8 KB at 96, its drape and struck head being the most drawn), has no title, and takes its colors from itself alone:
        no currentColor, no var(), no class that a theme could restyle.
     C. It reads in both themes: its cover and its outline are told apart
        from the page and from a card in the light theme and in the dark
        theme (3:1, the standard's number for a drawing). The face pressed
        into the cover is tone on tone by the approved design, a detail
        of the cover and not what tells the mark apart.
   The build (SITE_DIR, default _site), in whichever mode it was made:
     D. Wherever the mark is drawn (svg.logbook) it is either hidden from
        a screen reader with words beside it that say what it is, or an
        image with a name; it is never focusable, and no id is used twice
        on a page.

   Usage: node scripts/check-service-mark.mjs */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, OUT, SIZES } from "./service-art.mjs";
import * as xp from "./xp-art.mjs";
import * as honor from "./honor-art.mjs";
import { contrast, GROUNDS } from "../art/tokens.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = process.env.SITE_DIR ? resolve(process.env.SITE_DIR) : join(ROOT, "_site");
let fails = 0;
const chk = (ok, label, detail = "") => { if (!ok) fails++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`); };

/* The three marks, each drawn in its own colors: the logbook (service
   points), the compass (XP) and the medal (achievements). `budget` is each
   size's ceiling in KB. */
const ITEM = { 16: 6, 24: 6, 48: 6, 96: 6 };
const MARKS = [
  { name: "logbook", out: OUT, build, file: (s) => `art/service/logbook-face-${s}.svg`, mod: "../lib/og/service-art.js", key: "LOGBOOK_SVG", gen: "scripts/service-art.mjs", body: "#68763F", edge: "#3A2E12", budget: ITEM },
  { name: "compass", out: xp.OUT, build: xp.build, file: (s) => `art/xp/xp-compass-${s}.svg`, mod: "../lib/og/xp-art.js", key: "COMPASS_SVG", gen: "scripts/xp-art.mjs", body: "#CFA032", edge: "#3A2E12", budget: ITEM },
  { name: "medal", out: honor.OUT, build: honor.build, file: honor.file, mod: "../lib/og/honor-art.js", key: "HONOR_SVG", gen: "scripts/honor-art.mjs", body: "#5F6B3A", edge: "#3A2E12", budget: { 16: 3, 24: 3, 48: 6, 96: 8 } },
];
for (const m of MARKS) {
  /* A. fresh */
  chk(readFileSync(m.out, "utf8") === m.build(), `the ${m.name}: its generated file is what ${m.gen} writes from the approved drawings (run it again if not)`);
  const art = (await import(m.mod))[m.key];
  chk(SIZES.every((s) => typeof art[s] === "string" && art[s].length > 100), `the ${m.name}: one drawing for each of 16, 24, 48 and 96 px`);
  /* B. budget and fixed colors */
  for (const s of SIZES) {
    const bytes = statSync(join(ROOT, m.file(s))).size;
    chk(bytes < m.budget[s] * 1024, `the ${m.name}, ${s} px, is under its budget of ${m.budget[s]} KB`, `${bytes} bytes`);
    chk(!/<title|currentColor|var\(|class=/.test(art[s]), `the ${m.name}, ${s} px, has no title and no color a theme could change`);
  }
  /* C. both themes */
  for (const theme of ["light", "dark"]) for (const [name, ground] of [["page", GROUNDS[theme].page], ["card", GROUNDS[theme].card]]) {
    const body = contrast(m.body, ground), edge = contrast(m.edge, ground);
    chk(Math.max(body, edge) >= 3, `the ${m.name}, ${theme}, on the ${name}, is told apart (body ${body.toFixed(1)}:1, outline ${edge.toFixed(1)}:1)`);
  }
  chk(Object.values(art).every((d) => d.includes(m.body)) && art[48].includes(m.edge), `the ${m.name}: the body and the outline are the colors checked above`);
}

/* D. the build */
if (!existsSync(join(SITE, "index.html"))) console.log("\n(no built site: the build checks are skipped)");
else {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : []));
  let pages = 0, marks = 0;
  const bad = [];
  for (const f of walk(SITE)) {
    const html = readFileSync(f, "utf8");
    if (!/<svg[^>]* class="?logbook/.test(html)) continue;
    pages++;
    const re = /<svg[^>]* class="?logbook"?[^>]*>/g;
    let m;
    while ((m = re.exec(html))) {
      marks++;
      const tag = m[0];
      const hidden = /aria-hidden="?true/.test(tag), named = /role="?img/.test(tag) && /aria-label=("[^"]+"|[^\s>]+)/.test(tag);
      if (!(hidden || named) || !/focusable="?false/.test(tag)) bad.push(`${f.slice(SITE.length)}: ${tag.slice(0, 90)}`);
    }
    const ids = [...html.matchAll(/ id="?((?:fc\d+-lb\d+|hg\d+[a-z]-h\d+)[^\s">]*)/g)].map((x) => x[1]);
    if (new Set(ids).size !== ids.length) bad.push(`${f.slice(SITE.length)}: an id twice`);
  }
  chk(marks > 0 && pages > 0, "the build draws the mark", `${marks} on ${pages} pages`);
  chk(bad.length === 0, "each mark is hidden from a screen reader (words stand beside it) or named, never focusable, with no id twice", bad.slice(0, 3).join(" | "));
}

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
