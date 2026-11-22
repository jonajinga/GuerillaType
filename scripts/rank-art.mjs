// Writes lib/og/rank-art.js and src/assets/img/ranks/ from the approved
// insignia (art/ranks/draw.mjs, approved 22 November 2026, brass #A27A0C).
// Run: node scripts/rank-art.mjs. scripts/check-ranks.mjs fails when
// either is stale, so the drawings in the site are always the approved ones.
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RANKS as DRAWN, BRASS, fileBase } from "../art/ranks/draw.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ART_JS = join(ROOT, "lib/og/rank-art.js");
export const IMG_DIR = join(ROOT, "src/assets/img/ranks");
const ART_DIR = join(ROOT, "art/ranks");

export function artSource() {
  const rows = DRAWN.map((r) => `  { n: ${r.n}, id: ${JSON.stringify(r.id)}, name: ${JSON.stringify(r.name)}, body: ${JSON.stringify(r.body())} },`).join("\n");
  return `/* The rank insignia and their patches (plans/guerrilla-theme.md,
   "Approvals of 22 November 2026": four families, chevrons; chevrons on
   a brass bar; key caps; brass stars, then a star in a laurel). Written
   by scripts/rank-art.mjs from art/ranks/draw.mjs; do not edit by hand,
   scripts/check-ranks.mjs fails if this drifts from the drawings.

   Plain ESM with no imports and nothing of the browser, like
   picture.js beside it: the pages (copied to /assets/js/og/), the share
   cards and the gates draw from it. The names and levels are
   src/assets/js/engine/rank.js's; the names are here as well only so a
   share card can write one, and check-ranks holds the two lists equal.

   Colors (CLAUDE.md): ink and paper follow the viewer's theme, through
   the custom properties --rank-ink and --rank-paper the page sets
   (components/social.css); a share card passes its own. Brass ${BRASS} is
   the one fixed color. */

export const BRASS = ${JSON.stringify(BRASS)};

/* Each rank's drawing on a 24 box, in classes: ink, ink-line, brass. */
export const RANK_ART = Object.freeze([
${rows}
]);

const PATCH_D = "M3,13 C3,6 9,3 15,3 C21,3 27,6 27,13 V27.5 C27,29.5 25.5,31 23.5,31 H6.5 C4.5,31 3,29.5 3,27.5 Z";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const artOf = (n) => RANK_ART[Number(n) - 1] || null;

/* A drawing's classes as attributes, so many can share one page with no
   stylesheet of their own. */
function paint(body, ink, paper) {
  return body
    .replace(/class="ink-line"/g, \`fill="none" stroke="\${ink}" stroke-width="1.6" stroke-linecap="round"\`)
    .replace(/class="ink"/g, \`fill="\${ink}"\`)
    .replace(/class="paper"/g, \`fill="\${paper}"\`)
    .replace(/class="brass"/g, \`fill="\${BRASS}"\`);
}

const INK = "var(--rank-ink, #111)";
const PAPER = "var(--rank-paper, #fff)";

/* The insignia as an SVG string, \`size\` px square (16 beside a codename,
   48 for your own rank). Hidden from a screen reader unless \`label\` is
   given: the rank's name is always written beside it. */
export function insigniaSvg(n, opts = {}) {
  const a = artOf(n);
  if (!a) return "";
  const size = Math.max(8, Math.round(Number(opts.size) || 16));
  const a11y = opts.label ? \`role="img" aria-label="\${esc(opts.label)}"\` : \`aria-hidden="true" focusable="false"\`;
  return \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="\${size}" height="\${size}" \${a11y} data-rank="\${a.id}">\${paint(a.body, opts.ink || INK, opts.paper || PAPER)}</svg>\`;
}

/* The patch's drawing on its 30 by 34 box: a paper halo that parts it
   from the picture, the arch-topped patch, the insignia on it. */
export function patchBody(n, opts = {}) {
  const a = artOf(n);
  if (!a) return "";
  const ink = opts.ink || INK, paper = opts.paper || PAPER;
  return \`<path fill="none" stroke="\${paper}" stroke-width="5.6" stroke-linejoin="round" d="\${PATCH_D}"/>\`
    + \`<path fill="\${paper}" stroke="\${ink}" stroke-width="2.2" stroke-linejoin="round" d="\${PATCH_D}"/>\`
    + \`<g transform="translate(5.4 9.2) scale(0.8)">\${paint(a.body, ink, paper)}</g>\`;
}

/* The patch as an SVG string, \`width\` px wide (34/30 as tall). */
export function patchSvg(n, opts = {}) {
  const body = patchBody(n, opts);
  if (!body) return "";
  const w = Math.max(8, Math.round(Number(opts.width) || 30));
  const h = Math.round((w * 34) / 30);
  return \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 34" width="\${w}" height="\${h}" aria-hidden="true" focusable="false" data-rank-patch="\${artOf(n).id}">\${body}</svg>\`;
}

/* The patch's share of a picture's width, and the smallest picture that
   carries one (32 px; under it the patch would be a smudge). */
export const PATCH_SHARE = 0.42;
export const PATCH_MIN_PX = 32;
`;
}

/* The served files: the approved SVGs, as drawn. */
export function servedFiles() {
  return readdirSync(ART_DIR).filter((f) => /^rank-\d\d-[a-z-]+(-patch)?\.svg$/.test(f)).sort()
    .map((f) => ({ name: f, text: readFileSync(join(ART_DIR, f), "utf8") }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(ART_JS, artSource());
  mkdirSync(IMG_DIR, { recursive: true });
  const files = servedFiles();
  for (const f of files) writeFileSync(join(IMG_DIR, f.name), f.text);
  console.log(`wrote lib/og/rank-art.js and ${files.length} files in src/assets/img/ranks/ (${DRAWN.map(fileBase).length} ranks)`);
}
