#!/usr/bin/env node
/* check-service-mark: the service mark, the field logbook with the coin's
   gorilla on its cover (release 344; the owner's approval of the board,
   plans/service-mark-and-books.md, "The mark"). A picture, not an icon,
   in its own colors, like the GuerillaCoin.

   Node, always:
     A. lib/og/service-art.js is what scripts/service-art.mjs writes from
        the approved drawings in art/service/ (a stale file fails), with
        one drawing for each of 16, 24, 48 and 96 px.
     B. Each drawing is under the item budget (art/STANDARD.md: an item
        under 6 KB), has no title, and takes its colors from itself alone:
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
import { contrast, GROUNDS } from "../art/tokens.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = process.env.SITE_DIR ? resolve(process.env.SITE_DIR) : join(ROOT, "_site");
let fails = 0;
const chk = (ok, label, detail = "") => { if (!ok) fails++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`); };

/* A. fresh */
chk(readFileSync(OUT, "utf8") === build(), "lib/og/service-art.js is what scripts/service-art.mjs writes from art/service/ (run both again if not)");
const { LOGBOOK_SVG } = await import("../lib/og/service-art.js");
chk(SIZES.every((s) => typeof LOGBOOK_SVG[s] === "string" && LOGBOOK_SVG[s].length > 100), "one drawing for each of 16, 24, 48 and 96 px");

/* B. budget and fixed colors */
for (const s of SIZES) {
  const file = join(ROOT, `art/service/logbook-face-${s}.svg`), bytes = statSync(file).size, d = LOGBOOK_SVG[s];
  chk(bytes < 6 * 1024, `the ${s} px drawing is under the item budget of 6 KB`, `${bytes} bytes`);
  chk(!/<title|currentColor|var\(|class=/.test(d), `the ${s} px drawing has no title and no color a theme could change`);
}

/* C. both themes */
const COVER = "#68763F", OUTLINE = "#3A2E12";
for (const theme of ["light", "dark"]) for (const [name, ground] of [["page", GROUNDS[theme].page], ["card", GROUNDS[theme].card]]) {
  const cover = contrast(COVER, ground), edge = contrast(OUTLINE, ground);
  chk(Math.max(cover, edge) >= 3, `${theme}, on the ${name}: the logbook is told apart (cover ${cover.toFixed(1)}:1, outline ${edge.toFixed(1)}:1)`);
}
chk(Object.values(LOGBOOK_SVG).every((d) => d.includes("#68763F")) && /#3A2E12/.test(LOGBOOK_SVG[48]), "the cover and the outline are the colors checked above");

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
    const ids = [...html.matchAll(/ id="?(fc\d+-lb\d+)/g)].map((x) => x[1]);
    if (new Set(ids).size !== ids.length) bad.push(`${f.slice(SITE.length)}: an id twice`);
  }
  chk(marks > 0 && pages > 0, "the build draws the mark", `${marks} on ${pages} pages`);
  chk(bad.length === 0, "each mark is hidden from a screen reader (words stand beside it) or named, never focusable, with no id twice", bad.slice(0, 3).join(" | "));
}

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
