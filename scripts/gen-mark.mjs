// Writes the mark the owner approved on November 28, 2026 (art/STANDARD.md;
// the design pages "The mark, phase 0", "Two eyes and the keyboard" and
// "The heads, phase 1") into the site, from the art's own construction:
//
//   lib/og/picture.js        the layers MARK_HEAD, MARK_BANDANA, MARK_FACE,
//                            MARK_KEYBOARD and MARK_KEYS, FACE_EYES (the eye
//                            in each of the ten faces, art/parts/
//                            expressions.mjs) and FAR_EYES (the second eye
//                            for each face)
//   src/assets/img/mark/mark.svg   the same drawing as a file
//
// The drawing: today's mark rebuilt as our own paths (art/parts/
// mark-points.mjs, within a quarter unit of the old outline), the eye
// opened with an iris and a catchlight, the grin evened, the second eye
// (L2) left of the first inside the face with the cheek's top lowered under
// it, the keys moved inside the case, and the G's bar cut into the case as
// a smooth crossbar. Everything is drawn on the art's 96 grid and written
// here in the mark's 512 units (x * 4.5 + 40.5, y * 4.5 + 40).
//
// Run: node scripts/gen-mark.mjs. scripts/check-pictures.mjs fails when
// lib/og/picture.js and mark.svg disagree.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { path as artPath } from "../art/parts/geom.mjs";
import { LAYERS } from "../art/parts/mark-points.mjs";
import { GRIN, BODY } from "../art/parts/head.mjs";
import { EYE, IRIS } from "../art/parts/eye.mjs";
import { FAR } from "../art/parts/fareye.mjs";
import { G_CASE_512 } from "../art/parts/keyboard.mjs";
import { expressionEye } from "../art/parts/expressions.mjs";
import { FACES } from "../lib/og/picture.js";

/* Today's ten keys (the mark of November 14, 2026), before the move. */
const OLD_KEYS = [[177, 214, 24, 24], [212, 214, 24, 24], [247, 214, 24, 24], [283, 214, 24, 24], [177, 249, 38, 24], [227, 249, 24, 24], [177, 284, 57, 24], [247, 284, 32, 24], [177, 319, 24, 24], [212, 318, 119, 25]];

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PICTURE = join(ROOT, "lib/og/picture.js");
const SVG = join(ROOT, "src/assets/img/mark/mark.svg");

const r2 = (n) => String(Math.round(n * 100) / 100);
/* A path on the 96 grid (M, L, C, Q, H, V, A, Z, absolute) in 512 units. */
export function to512(d, k = 4.5, ox = 40.5, oy = 40) {
  const tok = d.match(/[MLCQHVAZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  let i = 0, out = "", cmd = "";
  const num = () => parseFloat(tok[i++]);
  const X = () => r2(num() * k + ox), Y = () => r2(num() * k + oy), R = () => r2(num() * k);
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) { cmd = tok[i++]; out += (out ? " " : "") + cmd; if (cmd === "Z") continue; }
    else out += " ";
    if (cmd === "M" || cmd === "L") out += `${X()},${Y()}`;
    else if (cmd === "C") out += `${X()},${Y()} ${X()},${Y()} ${X()},${Y()}`;
    else if (cmd === "Q") out += `${X()},${Y()} ${X()},${Y()}`;
    else if (cmd === "H") out += X();
    else if (cmd === "V") out += Y();
    else if (cmd === "A") { const rx = R(), ry = R(), rot = num(), la = num(), sw = num(); out += `${rx},${ry} ${rot} ${la} ${sw} ${X()},${Y()}`; }
  }
  return out;
}
/* A point list turned the other way (a hole must wind against its
   outline, so the nonzero rule leaves it open). */
const reverse = (pts) => {
  const rev = pts.slice().reverse().map((p) => (p[2] === "t" ? [p[0], p[1], "t", p[3] > 0 ? p[3] - Math.PI : p[3] + Math.PI] : p));
  return [rev[rev.length - 1], ...rev.slice(0, -1)];
};
const P = (pts) => to512(artPath(pts));
const L = (id) => LAYERS[id].subs[0];
const circle = (cx, cy, r) => `M${r2(cx - r)},${r2(cy)} A${r2(r)},${r2(r)} 0 1 0 ${r2(cx + r)},${r2(cy)} A${r2(r)},${r2(r)} 0 1 0 ${r2(cx - r)},${r2(cy)} Z`;

/* ---- the layers ---- */
/* The body: the art's (parts/head.mjs, BODY), with the nape the owner
   asked for on November 28, 2026 (one mass from the skull into the back). */
const body = [P(BODY[0]), P(reverse(BODY[1])), P(reverse(BODY[2]))].join(" ");
export const HEAD = [["body", "ink", body], ["ear", "paper", P(L("ear"))]];
export const BANDANA = [
  ["tail-upper", "band", P(L("tail-upper"))],
  ["tail-lower", "band", P(L("tail-lower"))],
  ["band", "band", P(L("band"))],
  ["band-line", "band-line", P(L("band-line"))],
];
/* The near eye (L2: a fifth of a unit to the right), its iris, pupil and
   catchlight. In light the pupil is the ink of the iris and the catchlight
   paper; in dark the pupil is the dark paper and the catchlight the light
   ink (the eye built for dark, E1). */
const SH = FAR.L2.nearShift;
const near = EYE.map(([x, y, ...r]) => [x + SH, y, ...r]);
const ix = (IRIS.cx + SH) * 4.5 + 40.5, iy = IRIS.cy * 4.5 + 40, ir = IRIS.r * 4.5;
export const EYE_PARTS = [
  ["eye", "paper", P(near)],
  ["iris", "ink", circle(ix, iy, ir)],
  ["pupil", "pupil", circle(ix + 0.22, iy + 0.13, ir * 0.48)],
  ["glint", "glint", circle(ix - 1.08, iy - 1.08, 1.17)],
];
export const FACE = [
  ["brow", "paper", P(L("brow"))],
  ["cheek", "paper", P(FAR.L2.cheek)],
  ["muzzle", "paper", P(L("muzzle"))],
  ...EYE_PARTS,
  ["nose", "ink", P(L("nose"))],
  ["nostril-left", "ink", P(L("nostril-left"))],
  ["nostril-right", "ink", P(L("nostril-right"))],
  ["crease", "ink", P(L("crease"))],
  ["smile", "ink", P(GRIN)],
  ["lip", "ink", P(L("lip"))],
];
/* The G: the case with its bar cut in (art/parts/keyboard.mjs), and the
   bar's own shape in ink, exactly the room the case leaves, so the fur
   shows through as before. The keys moved inside the case: 17 px left,
   the third row's right key 19 (the corrected G, approved). */
const HOLE = "M323.5,242 Q323.5,249 316.5,249 H269 A5,5 0 0 0 264,254 V284 A5,5 0 0 0 269,289 H349 A10,10 0 0 1 359,299 V250 H323.5 Z";
export const KEYBOARD = [["keyboard", "paper", G_CASE_512], ["keys", "ink", HOLE]];
export const KEYS = OLD_KEYS.map(([x, y, w, h], i) => [x - (i === 7 ? 19 : 17), y, w, h]);

/* ---- the eye in each face ----
   The original eye, cut by its lids, opened, or shut for each face
   (art/parts/expressions.mjs), on the 96 grid and then in 512 units. The
   pupil and the catchlight keep their place in the iris. */
const PUPIL = { dx: 0.22 / 4.5, dy: 0.13 / 4.5, r: IRIS.r * 0.48 };
const GLINT = { dx: -1.08 / 4.5, dy: -1.08 / 4.5, r: 1.17 / 4.5 };
const IRIS_NEAR = { cx: IRIS.cx + SH, cy: IRIS.cy, r: IRIS.r };
const eyeFor = (face, far) => expressionEye(face, { pts: near, iris: IRIS_NEAR, inner: far ? "right" : "left", far, pupil: PUPIL, glint: GLINT })
  .map(([id, cls, d]) => [id, cls, to512(d)]);
export const FACE_EYES = Object.fromEntries(FACES.map(({ id }) => [id, id === "original" ? EYE_PARTS : eyeFor(id, false)]));

/* ---- the second eye, for each face ----
   The second eye (L2) is the face's own eye, smaller (0.909) and moved left
   to sit an eye's width from it, on the same line, its lids mirrored so
   both inner corners are toward the nose. A wink keeps the second eye
   open. */
const k = 3.0 / 3.3, CY = 154.84, FX = 362.93;
const farOf = (d, cx) => {
  const tok = d.match(/[MLCQHVAZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  let i = 0, out = "", cmd = "";
  const num = () => parseFloat(tok[i++]);
  const X = () => r2(FX + (num() - cx) * k), Y = () => r2(CY + (num() - CY) * k), R = () => r2(num() * k);
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) { cmd = tok[i++]; out += (out ? " " : "") + cmd; if (cmd === "Z") continue; }
    else out += " ";
    if (cmd === "M" || cmd === "L") out += `${X()},${Y()}`;
    else if (cmd === "C") out += `${X()},${Y()} ${X()},${Y()} ${X()},${Y()}`;
    else if (cmd === "Q") out += `${X()},${Y()} ${X()},${Y()}`;
    else if (cmd === "H") out += X();
    else if (cmd === "V") out += Y();
    else if (cmd === "A") { const rx = R(), ry = R(), rot = num(), la = num(), sw = num(); out += `${rx},${ry} ${rot} ${la} ${sw} ${X()},${Y()}`; }
  }
  return out;
};
const farParts = (list) => list.map(([id, cls, d]) => [`${id}-far`, cls, farOf(d, 389.25 + SH * 4.5)]);
const ORIGINAL_FAR = farParts(EYE_PARTS);
export const FAR_EYES = Object.fromEntries(FACES.map(({ id }) => [id, id === "original" || id === "wink" ? ORIGINAL_FAR : farParts(eyeFor(id, true))]));

/* ---- writing ---- */
const j = JSON.stringify;
const rows = (list) => list.map(([id, cls, d]) => `  [${j(id)}, ${j(cls)}, ${j(d)}],`).join("\n");
export function layersSource() {
  return `export const MARK_HEAD = [\n${rows(HEAD)}\n];
export const MARK_BANDANA = [\n${rows(BANDANA)}\n];
export const MARK_FACE = [\n${rows(FACE)}\n];
export const MARK_KEYBOARD = [\n${rows(KEYBOARD)}\n];
/* The keyboard's keys, [x, y, width, height]; each has 3 px corners. */
export const MARK_KEYS = [\n  ${KEYS.map((k4) => j(k4)).join(", ")},\n];
/* The eye in each face (scripts/gen-mark.mjs, art/parts/expressions.mjs):
   the original eye cut by its lids, opened, or shut. */
export const FACE_EYES = Object.freeze({\n${Object.entries(FACE_EYES).map(([f, list]) => `  ${j(f)}: [\n${list.map(([id, cls, d]) => `    [${j(id)}, ${j(cls)}, ${j(d)}],`).join("\n")}\n  ],`).join("\n")}\n});
/* The second eye for each face (scripts/gen-mark.mjs): drawn where the
   picture is large enough for two eyes to read (markSvg, TWO_EYES_PX). */
export const FAR_EYES = Object.freeze({\n${Object.entries(FAR_EYES).map(([f, list]) => `  ${j(f)}: [\n${list.map(([id, cls, d]) => `    [${j(id)}, ${j(cls)}, ${j(d)}],`).join("\n")}\n  ],`).join("\n")}\n});
`;
}
export function svgSource() {
  const p = ([id, cls, d], named = true) => `    <path${named ? ` id="${id}"` : ""} class="${cls}"${id === "body" ? ' fill-rule="evenodd"' : ""} d="${d}" />`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <title>GuerillaType mark</title>
  <!-- The mark as the owner approved it on November 28, 2026, written by
       scripts/gen-mark.mjs from the art (art/parts): drawn fresh on a 96 grid,
       here in 512 units. Two eyes under the brow, the second left of the first;
       the keys inside the case; the G's bar cut into the case. Colors: --ink,
       --paper and --bandana; the pupil and the catchlight are the darker and the
       lighter of ink and paper (--pupil and --glint), so the eye reads in both
       themes. Leave --bandana unset for the mark's own bandana (an ink band). -->
  <style>
    svg { --ink-c: var(--ink, #111); --paper-c: var(--paper, #fff); }
    .ink { fill: var(--ink-c); }
    .paper { fill: var(--paper-c); }
    .pupil { fill: var(--pupil, var(--ink-c)); }
    .glint { fill: var(--glint, var(--paper-c)); }
    .band { fill: var(--bandana, var(--ink-c)); }
    .band-line { fill: var(--paper-c); }
  </style>

  <g id="head">
${HEAD.map((x) => p(x, false)).join("\n")}
  </g>

  <g id="bandana">
${BANDANA.map((x) => p(x)).join("\n")}
  </g>

  <g id="face">
${FACE.map((x) => p(x)).join("\n")}
${FAR_EYES.original.map((x) => p(x)).join("\n")}
  </g>

  <g id="keyboard">
${KEYBOARD.map((x) => p(x, false)).join("\n")}
    <g class="ink">
${KEYS.map(([x, y, w, h]) => `      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" />`).join("\n")}
    </g>
  </g>
</svg>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = readFileSync(PICTURE, "utf8");
  const a = src.indexOf("export const MARK_HEAD = [");
  const kEnd = src.indexOf("];", src.indexOf("export const MARK_KEYS = [")) + 3;
  const farEnd = src.indexOf("export const FAR_EYES");
  const b = farEnd > 0 ? src.indexOf("});", farEnd) + 4 : kEnd;
  writeFileSync(PICTURE, src.slice(0, a) + layersSource() + src.slice(b));
  writeFileSync(SVG, svgSource());
  console.log("wrote the mark's layers into lib/og/picture.js and src/assets/img/mark/mark.svg");
}
