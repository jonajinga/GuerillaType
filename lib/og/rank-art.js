/* The rank insignia and their patches (plans/guerrilla-theme.md,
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
   (components/social.css); a share card passes its own. Brass #A27A0C is
   the one fixed color. */

export const BRASS = "#A27A0C";

/* Each rank's drawing on a 24 box, in classes: ink, ink-line, brass. */
export const RANK_ART = Object.freeze([
  { n: 1, id: "recruit", name: "Recruit", body: "<path class=\"ink\" d=\"M12,7.85 L21,13.05 L21,16.15 L12,10.95 L3,16.15 L3,13.05 Z\"/>" },
  { n: 2, id: "lookout", name: "Lookout", body: "<path class=\"ink\" d=\"M12,5.05 L21,10.25 L21,13.35 L12,8.15 L3,13.35 L3,10.25 Z\"/><path class=\"ink\" d=\"M12,10.65 L21,15.85 L21,18.95 L12,13.75 L3,18.95 L3,15.85 Z\"/>" },
  { n: 3, id: "scout", name: "Scout", body: "<path class=\"ink\" d=\"M12,2.25 L21,7.45 L21,10.55 L12,5.35 L3,10.55 L3,7.45 Z\"/><path class=\"ink\" d=\"M12,7.85 L21,13.05 L21,16.15 L12,10.95 L3,16.15 L3,13.05 Z\"/><path class=\"ink\" d=\"M12,13.45 L21,18.65 L21,21.75 L12,16.55 L3,21.75 L3,18.65 Z\"/>" },
  { n: 4, id: "courier", name: "Courier", body: "<path class=\"ink\" d=\"M12,5.15 L21,10.35 L21,13.45 L12,8.25 L3,13.45 L3,10.35 Z\"/><rect class=\"brass\" x=\"3\" y=\"15.65\" width=\"18\" height=\"3.2\" rx=\"0.6\"/>" },
  { n: 5, id: "fighter", name: "Fighter", body: "<path class=\"ink\" d=\"M12,2.35 L21,7.55 L21,10.65 L12,5.45 L3,10.65 L3,7.55 Z\"/><path class=\"ink\" d=\"M12,7.95 L21,13.15 L21,16.25 L12,11.05 L3,16.25 L3,13.15 Z\"/><rect class=\"brass\" x=\"3\" y=\"18.45\" width=\"18\" height=\"3.2\" rx=\"0.6\"/>" },
  { n: 6, id: "marksman", name: "Marksman", body: "<path class=\"ink\" d=\"M12,-0.45 L21,4.75 L21,7.85 L12,2.65 L3,7.85 L3,4.75 Z\"/><path class=\"ink\" d=\"M12,5.15 L21,10.35 L21,13.45 L12,8.25 L3,13.45 L3,10.35 Z\"/><path class=\"ink\" d=\"M12,10.75 L21,15.95 L21,19.05 L12,13.85 L3,19.05 L3,15.95 Z\"/><rect class=\"brass\" x=\"3\" y=\"21.25\" width=\"18\" height=\"3.2\" rx=\"0.6\"/>" },
  { n: 7, id: "squad-leader", name: "Squad Leader", body: "<rect class=\"ink\" x=\"4.5\" y=\"4.5\" width=\"15\" height=\"15\" rx=\"3\"/><rect class=\"brass\" x=\"6.75\" y=\"6.41\" width=\"10.5\" height=\"9.79\" rx=\"1.5\"/>" },
  { n: 8, id: "platoon-leader", name: "Platoon Leader", body: "<rect class=\"ink\" x=\"1.05\" y=\"6.85\" width=\"10.3\" height=\"10.3\" rx=\"2.06\"/><rect class=\"brass\" x=\"2.59\" y=\"8.16\" width=\"7.21\" height=\"6.72\" rx=\"1.03\"/><rect class=\"ink\" x=\"12.65\" y=\"6.85\" width=\"10.3\" height=\"10.3\" rx=\"2.06\"/><rect class=\"brass\" x=\"14.2\" y=\"8.16\" width=\"7.21\" height=\"6.72\" rx=\"1.03\"/>" },
  { n: 9, id: "column-leader", name: "Column Leader", body: "<rect class=\"ink\" x=\"6.8\" y=\"0.95\" width=\"10.4\" height=\"10.4\" rx=\"2.08\"/><rect class=\"brass\" x=\"8.36\" y=\"2.28\" width=\"7.28\" height=\"6.79\" rx=\"1.04\"/><rect class=\"ink\" x=\"0.95\" y=\"12.65\" width=\"10.4\" height=\"10.4\" rx=\"2.08\"/><rect class=\"brass\" x=\"2.51\" y=\"13.98\" width=\"7.28\" height=\"6.79\" rx=\"1.04\"/><rect class=\"ink\" x=\"12.65\" y=\"12.65\" width=\"10.4\" height=\"10.4\" rx=\"2.08\"/><rect class=\"brass\" x=\"14.21\" y=\"13.98\" width=\"7.28\" height=\"6.79\" rx=\"1.04\"/>" },
  { n: 10, id: "field-commander", name: "Field Commander", body: "<path class=\"brass\" d=\"M12,3.2 L14.82,8.92 L21.13,9.83 L16.57,14.28 L17.64,20.57 L12,17.6 L6.36,20.57 L7.43,14.28 L2.87,9.83 L9.18,8.92 Z\"/>" },
  { n: 11, id: "commander", name: "Commander", body: "<path class=\"brass\" d=\"M6.1,6.8 L7.8,10.25 L11.62,10.81 L8.86,13.5 L9.51,17.29 L6.1,15.5 L2.69,17.29 L3.34,13.5 L0.58,10.81 L4.4,10.25 Z\"/><path class=\"brass\" d=\"M17.9,6.8 L19.6,10.25 L23.42,10.81 L20.66,13.5 L21.31,17.29 L17.9,15.5 L14.49,17.29 L15.14,13.5 L12.38,10.81 L16.2,10.25 Z\"/>" },
  { n: 12, id: "legend", name: "Legend", body: "<path class=\"ink-line\" d=\"M10.54,20.27 A8.4,8.4 0 0 1 4.45,8.32\"/><ellipse class=\"ink\" cx=\"7.34\" cy=\"19.46\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(-140 7.34 19.46)\"/><ellipse class=\"ink\" cx=\"4.09\" cy=\"15.86\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(-108 4.09 15.86)\"/><ellipse class=\"ink\" cx=\"3.25\" cy=\"11.08\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(-76 3.25 11.08)\"/><ellipse class=\"ink\" cx=\"4.88\" cy=\"6.83\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(-46 4.88 6.83)\"/><path class=\"ink-line\" d=\"M13.46,20.27 A8.4,8.4 0 0 0 19.55,8.32\"/><ellipse class=\"ink\" cx=\"16.66\" cy=\"19.46\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(320 16.66 19.46)\"/><ellipse class=\"ink\" cx=\"19.91\" cy=\"15.86\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(288 19.91 15.86)\"/><ellipse class=\"ink\" cx=\"20.75\" cy=\"11.08\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(256 20.75 11.08)\"/><ellipse class=\"ink\" cx=\"19.12\" cy=\"6.83\" rx=\"2.8\" ry=\"1.5\" transform=\"rotate(226 19.12 6.83)\"/><path class=\"brass\" d=\"M12,5.3 L14.06,9.47 L18.66,10.14 L15.33,13.38 L16.11,17.96 L12,15.8 L7.89,17.96 L8.67,13.38 L5.34,10.14 L9.94,9.47 Z\"/>" },
]);

const PATCH_D = "M3,13 C3,6 9,3 15,3 C21,3 27,6 27,13 V27.5 C27,29.5 25.5,31 23.5,31 H6.5 C4.5,31 3,29.5 3,27.5 Z";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const artOf = (n) => RANK_ART[Number(n) - 1] || null;

/* A drawing's classes as attributes, so many can share one page with no
   stylesheet of their own. */
function paint(body, ink, paper) {
  return body
    .replace(/class="ink-line"/g, `fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"`)
    .replace(/class="ink"/g, `fill="${ink}"`)
    .replace(/class="paper"/g, `fill="${paper}"`)
    .replace(/class="brass"/g, `fill="${BRASS}"`);
}

const INK = "var(--rank-ink, #111)";
const PAPER = "var(--rank-paper, #fff)";

/* The insignia as an SVG string, `size` px square (16 beside a codename,
   48 for your own rank). Hidden from a screen reader unless `label` is
   given: the rank's name is always written beside it. */
export function insigniaSvg(n, opts = {}) {
  const a = artOf(n);
  if (!a) return "";
  const size = Math.max(8, Math.round(Number(opts.size) || 16));
  const a11y = opts.label ? `role="img" aria-label="${esc(opts.label)}"` : `aria-hidden="true" focusable="false"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" ${a11y} data-rank="${a.id}">${paint(a.body, opts.ink || INK, opts.paper || PAPER)}</svg>`;
}

/* The patch's drawing on its 30 by 34 box: a paper halo that parts it
   from the picture, the arch-topped patch, the insignia on it. */
export function patchBody(n, opts = {}) {
  const a = artOf(n);
  if (!a) return "";
  const ink = opts.ink || INK, paper = opts.paper || PAPER;
  return `<path fill="none" stroke="${paper}" stroke-width="5.6" stroke-linejoin="round" d="${PATCH_D}"/>`
    + `<path fill="${paper}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round" d="${PATCH_D}"/>`
    + `<g transform="translate(5.4 9.2) scale(0.8)">${paint(a.body, ink, paper)}</g>`;
}

/* The patch as an SVG string, `width` px wide (34/30 as tall). */
export function patchSvg(n, opts = {}) {
  const body = patchBody(n, opts);
  if (!body) return "";
  const w = Math.max(8, Math.round(Number(opts.width) || 30));
  const h = Math.round((w * 34) / 30);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 34" width="${w}" height="${h}" aria-hidden="true" focusable="false" data-rank-patch="${artOf(n).id}">${body}</svg>`;
}

/* The patch's share of a picture's width, and the smallest picture that
   carries one (32 px; under it the patch would be a smudge). */
export const PATCH_SHARE = 0.42;
export const PATCH_MIN_PX = 32;
