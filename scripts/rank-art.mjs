// Writes the standalone insignia files in src/assets/img/ranks/ from the
// drawings in lib/og/rank-art.js (direction C of the ranks design board,
// chosen December 7, 2026). The drawings themselves are that file's code;
// this script only serves each as an SVG, with the theme's ink and paper
// from the viewer's color scheme. Run: node scripts/rank-art.mjs.
// scripts/check-ranks.mjs fails when the files are stale.
import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RANK_ART, BRASS, insigniaSvg, patchSvg } from "../lib/og/rank-art.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const IMG_DIR = join(ROOT, "src/assets/img/ranks");

const STYLE = "<style>svg{--rank-ink:#111111;--rank-paper:#FFFFFF}@media (prefers-color-scheme:dark){svg{--rank-ink:#EDEDED;--rank-paper:#111111}}</style>";
const fileBase = (a) => `rank-${String(a.n).padStart(2, "0")}-${a.id}`;
const standalone = (svg, a) => svg.replace(/^(<svg[^>]*>)/, `$1<title>${a.name}</title>${STYLE}`).replace(/ aria-hidden="true" focusable="false"/, "") + "\n";

/* The served files: each rank's 128 px drawing and its patch. */
export function servedFiles() {
  const out = [];
  for (const a of RANK_ART) {
    out.push({ name: `${fileBase(a)}.svg`, text: standalone(insigniaSvg(a.n, { size: 128 }), a) });
    out.push({ name: `${fileBase(a)}-patch.svg`, text: standalone(patchSvg(a.n, { width: 112 }), a) });
  }
  return out.sort((x, y) => (x.name < y.name ? -1 : 1));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(IMG_DIR, { recursive: true });
  for (const f of readdirSync(IMG_DIR)) if (f.endsWith(".svg")) unlinkSync(join(IMG_DIR, f));
  const files = servedFiles();
  for (const f of files) writeFileSync(join(IMG_DIR, f.name), f.text);
  console.log(`wrote ${files.length} files in src/assets/img/ranks/ (brass ${BRASS})`);
}
