// Four candidate drawings for the XP mark, each at 16, 24, 48 and 96 px, and the board that shows them.
// Run: node art/xp/draw.mjs [--png]   (writes xp-<name>-<size>.svg and board.html; --png also renders board.png with Playwright)
// Method as art/service/draw-logbook.mjs: SVG written by script, one drawing per size (48 and 96 share a 48 grid, 96 adds
// detail), colors of its own that read on light and dark pages, the coin's gorilla face pressed in tone on tone where it fits.
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { mix } from "../tokens.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +n.toFixed(2);
const DARK = "#3A2E12", OLIVE = "#68763F", BRASS = "#CFA032", KHAKI = "#C9B67A", STEEL = "#9AA4A6", RED = "#B23A2E", CREAM = "#EFE6C4";
const hi = (c) => mix(c, "#FFF8EC", 0.22), lo = (c) => mix(c, "#1A0E06", 0.24);
const S = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/* The coin's gorilla, recolored, as in the logbook. */
const coinSrc = readFileSync(join(OUT, "../depot/items/coin.svg"), "utf8");
const facePaths = [...coinSrc.match(/<g transform="translate\(-76.75 -7.25\) scale\(0.38\)">([\s\S]*?)<\/g><\/g>/)[1].matchAll(/<path fill="(#\w+)" d="([^"]+)"\/>/g)].map((m) => ({ dark: m[1] === "#6A5007", d: m[2] }));
const CX = 333.6, CY = 150.7, R = 86.8;
let uid = 0;
function face(x, y, size, o) {
  const id = `xf${++uid}`;
  const body = facePaths.map((p, i) => (o.only && !o.only.includes(i) ? "" : `<path fill="${p.dark ? o.dark : o.light}" d="${p.d}"/>`)).join("");
  return `<clipPath id="${id}"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath><svg x="${f(x)}" y="${f(y)}" width="${size}" height="${size}" viewBox="${f(CX - R)} ${f(CY - R)} ${f(2 * R)} ${f(2 * R)}"><circle cx="${CX}" cy="${CY}" r="${R}" fill="${o.disc}"/><g clip-path="url(#${id})">${body}</g></svg>`;
}
const FACE = [0, 4, 5, 6, 7, 8];
const star = (cx, cy, R, r, rot = -90) => Array.from({ length: 10 }, (_, i) => { const a = (rot + i * 36) * Math.PI / 180, q = i % 2 ? r : R; return `${f(cx + q * Math.cos(a))} ${f(cy + q * Math.sin(a))}`; }).map((p, i) => (i ? "L" : "M") + p).join("") + "Z";

/* 1. Dog tag on a short chain. */
function tag(s) {
  const tn = { disc: mix(STEEL, "#FFFFFF", 0.1), dark: mix(STEEL, "#000000", 0.5), light: mix(STEEL, "#FFFFFF", 0.55) };
  if (s === 16) return `<g transform="rotate(-14 8 9)"><path d="M8 6C8 4 9.4 3.4 11 3.6" fill="none" ${S(DARK, 2.2)}/><path d="M8 6C8 4 9.4 3.4 11 3.6" fill="none" ${S(KHAKI, .9)}/><circle cx="12.4" cy="4" r="1.4" fill="none" ${S(DARK, 2)}/><circle cx="12.4" cy="4" r="1.4" fill="none" ${S(BRASS, .8)}/>`
    + `<rect x="4" y="4.5" width="8" height="10.5" rx="3" fill="${STEEL}" stroke="${DARK}" stroke-width="1.1"/><circle cx="8" cy="7" r="1" fill="${DARK}"/><path d="M6 10.4H10M6 12.6H10" stroke="${DARK}" stroke-width="1.2"/></g>`;
  if (s === 24) return `<g transform="rotate(-14 12 13)"><path d="M12 9C12 5.6 14.6 4.6 17.4 5" fill="none" ${S(DARK, 3)}/><path d="M12 9C12 5.6 14.6 4.6 17.4 5" fill="none" ${S(KHAKI, 1.3)} stroke-dasharray="1.7 1"/><circle cx="19" cy="5.4" r="1.9" fill="none" ${S(DARK, 2.8)}/><circle cx="19" cy="5.4" r="1.9" fill="none" ${S(BRASS, 1.2)}/>`
    + `<rect x="6" y="7" width="12" height="15" rx="4.2" fill="${STEEL}" stroke="${DARK}" stroke-width="1.5"/><path d="M7.4 11.5V17.5" stroke="${hi(STEEL)}" stroke-width="1.2" stroke-linecap="round"/><circle cx="12" cy="10" r="1.3" fill="${DARK}"/>`
    + face(9.4, 13.2, 5.2, { ...tn, only: FACE }) + `</g>`;
  const d = s === 96;
  return `<g transform="rotate(-10 24 26)"><path d="M24 17C24 11 28 8.5 34 9" fill="none" ${S(DARK, 5)}/><path d="M24 17C24 11 28 8.5 34 9" fill="none" ${S(KHAKI, 2.4)} stroke-dasharray="3.2 1.8"/><circle cx="37" cy="9.4" r="3.2" fill="none" ${S(DARK, 5.2)}/><circle cx="37" cy="9.4" r="3.2" fill="none" ${S(BRASS, 2.4)}/>`
    + `<rect x="12.5" y="13" width="23" height="30" rx="8" fill="${STEEL}" stroke="${DARK}" stroke-width="2"/>`
    + `<rect x="15" y="15.5" width="18" height="25" rx="5.8" fill="none" stroke="${lo(STEEL)}" stroke-width="1.1"/>`
    + `<path d="M14.6 21V35" stroke="${hi(STEEL)}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<circle cx="24" cy="19" r="2.5" fill="${DARK}"/>${d ? `<circle cx="23.4" cy="18.4" r=".7" fill="${mix(DARK, "#FFFFFF", 0.4)}"/>` : ""}`
    + face(17.5, 23.5, 13, { ...tn, only: FACE }) + `<path d="M17.5 38.2H30.5" stroke="${lo(STEEL)}" stroke-width="1.1" stroke-linecap="round"/></g>`;
}

/* 2. Brass sergeant's chevrons on an olive shield patch. */
function chevron(s) {
  const chev = (x0, x1, y, h, w, col) => `<path d="M${x0} ${y + h}L${(x0 + x1) / 2} ${y}L${x1} ${y + h}" fill="none" ${S(col, w)}/>`;
  if (s === 16) return `<path d="M2.5 1.5H13.5V9.5L8 14.8L2.5 9.5Z" fill="${OLIVE}" stroke="${DARK}" stroke-width="1.1" stroke-linejoin="round"/>` + chev(4.6, 11.4, 3.4, 3.2, 2.1, BRASS) + chev(4.6, 11.4, 7, 3.2, 2.1, BRASS);
  if (s === 24) return `<path d="M3 2H21V14.5L12 22.5L3 14.5Z" fill="${OLIVE}" stroke="${DARK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.4 3.4H7V14L4.4 11.7Z" fill="${lo(OLIVE)}"/>`
    + chev(6.2, 17.8, 5, 3.6, 2, BRASS) + chev(6.2, 17.8, 9, 3.6, 2, BRASS) + chev(6.2, 17.8, 13, 3.6, 2, BRASS);
  const d = s === 96;
  return `<path d="M6.5 4H41.5V29L24 44.5L6.5 29Z" fill="${OLIVE}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M8 5.5H14V27.5L8 22.4Z" fill="${lo(OLIVE)}"/><path d="M8 5.7H40" stroke="${hi(OLIVE)}" stroke-width="1.4" stroke-linecap="round"/>`
    + `<path d="M10.5 8.3H37.5V27L24 38.8L10.5 27Z" fill="none" stroke="${lo(OLIVE)}" stroke-width="1" stroke-dasharray="${d ? "1.6 1.2" : "none"}"/>`
    + [0, 1, 2].map((i) => chev(11.5, 36.5, 10.5 + i * 7, 7, 4.2, DARK) + chev(11.5, 36.5, 10 + i * 7, 7, 3.2, BRASS) + (d ? chev(12.5, 35.5, 9.2 + i * 7, 6.4, .9, hi(BRASS)) : "")).join("");
}

/* 3. Canvas pouch with a star. */
function pouch(s) {
  const t = KHAKI;
  if (s === 16) return `<path d="M3 6.5H13L14 13.5Q14 14.8 12.6 14.8H3.4Q2 14.8 2 13.5Z" fill="${t}" stroke="${DARK}" stroke-width="1.1" stroke-linejoin="round"/>`
    + `<path d="M3 2H13V9L8 11.6L3 9Z" fill="${mix(t, OLIVE, 0.55)}" stroke="${DARK}" stroke-width="1.1" stroke-linejoin="round"/><path d="${star(8, 6.1, 2.5, 1.1)}" fill="${BRASS}" stroke="${DARK}" stroke-width=".6" stroke-linejoin="round"/>`;
  if (s === 24) return `<path d="M4.2 9.5H19.8L21.2 20.2Q21.4 22 19.6 22H4.4Q2.6 22 2.8 20.2Z" fill="${t}" stroke="${DARK}" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<path d="M4.4 20.5H19.6" stroke="${lo(t)}" stroke-width="1.2"/><path d="M4 3H20V13.8L12 17.5L4 13.8Z" fill="${mix(t, OLIVE, 0.3)}" stroke="${DARK}" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<path d="${star(12, 9.2, 3.9, 1.7)}" fill="${BRASS}" stroke="${DARK}" stroke-width=".9" stroke-linejoin="round"/>`;
  const d = s === 96, fl = mix(t, OLIVE, 0.3);
  return `<path d="M8 18H40L42.4 40Q42.7 43.4 39.4 43.4H8.6Q5.3 43.4 5.6 40Z" fill="${t}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M9 40.4H39" stroke="${lo(t)}" stroke-width="1.6"/><path d="M8.6 20.5H10.4L9.4 38Z" fill="${hi(t)}"/>`
    + (d ? `<path d="M10 24.5V39M38 24.5V39" stroke="${lo(t)}" stroke-width=".9" stroke-dasharray="1.8 1.4"/>` : "")
    + `<path d="M7 5.5H41V26L24 33.5L7 26Z" fill="${fl}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M8.4 7.2H39.6" stroke="${hi(fl)}" stroke-width="1.4" stroke-linecap="round"/><path d="M10 12V24.5L24 30.7L38 24.5V12" fill="none" stroke="${lo(fl)}" stroke-width="1" ${d ? 'stroke-dasharray="1.8 1.4"' : ""}/>`
    + `<path d="${star(24, 17.6, 7.4, 3.2)}" fill="${BRASS}" stroke="${DARK}" stroke-width="1.5" stroke-linejoin="round"/><path d="${star(23.2, 16.8, 3.4, 1.6)}" fill="${hi(BRASS)}"/>`;
}

/* 4. Brass compass. */
function compass(s) {
  const needle = (cx, cy, L, w, rot) => `<g transform="rotate(${rot} ${cx} ${cy})"><path d="M${cx} ${cy - L}L${cx + w} ${cy}L${cx - w} ${cy}Z" fill="${RED}"/><path d="M${cx} ${cy + L}L${cx + w} ${cy}L${cx - w} ${cy}Z" fill="${DARK}"/></g>`;
  if (s === 16) return `<circle cx="8" cy="9" r="6.4" fill="${BRASS}" stroke="${DARK}" stroke-width="1.1"/><circle cx="8" cy="9" r="4.2" fill="${CREAM}"/>${needle(8, 9, 3.6, 1.4, 38)}<rect x="6.8" y="0.8" width="2.4" height="2.4" rx=".8" fill="${BRASS}" stroke="${DARK}" stroke-width=".9"/>`;
  if (s === 24) return `<rect x="10" y="1" width="4" height="4" rx="1.2" fill="${BRASS}" stroke="${DARK}" stroke-width="1.2"/><circle cx="12" cy="13.2" r="9.6" fill="${BRASS}" stroke="${DARK}" stroke-width="1.5"/><circle cx="12" cy="13.2" r="6.6" fill="${CREAM}" stroke="${lo(BRASS)}" stroke-width=".9"/>`
    + `<path d="M12 7.4V8.8M12 17.6V19M6.2 13.2H7.6M16.4 13.2H17.8" stroke="${DARK}" stroke-width="1" stroke-linecap="round"/>${needle(12, 13.2, 5, 1.8, 38)}<circle cx="12" cy="13.2" r="1" fill="${BRASS}" stroke="${DARK}" stroke-width=".5"/>`;
  const d = s === 96;
  return `<rect x="20.5" y="1.5" width="7" height="7.5" rx="2.2" fill="${BRASS}" stroke="${DARK}" stroke-width="2"/><rect x="22.2" y="2.6" width="3.6" height="1.6" rx=".8" fill="${hi(BRASS)}"/>`
    + `<circle cx="24" cy="26.5" r="19.5" fill="${BRASS}" stroke="${DARK}" stroke-width="2"/><path d="M9.5 16A17.5 17.5 0 0 1 24 9" fill="none" stroke="${hi(BRASS)}" stroke-width="1.8" stroke-linecap="round"/>`
    + `<circle cx="24" cy="26.5" r="14" fill="${CREAM}" stroke="${lo(BRASS)}" stroke-width="1.4"/>`
    + [0, 90, 180, 270].map((r) => `<path d="M24 14.2V17.8" stroke="${DARK}" stroke-width="1.6" stroke-linecap="round" transform="rotate(${r} 24 26.5)"/>`).join("")
    + (d ? [45, 135, 225, 315].map((r) => `<path d="M24 14.6V16.4" stroke="${lo(BRASS)}" stroke-width="1" stroke-linecap="round" transform="rotate(${r} 24 26.5)"/>`).join("") : "")
    + needle(24, 26.5, 10.5, 3.6, 38) + `<circle cx="24" cy="26.5" r="2" fill="${BRASS}" stroke="${DARK}" stroke-width="1"/>`;
}

const CANDS = [
  { id: "tag", fn: tag, name: "Dog tag on a short chain with a brass ring: the coin's gorilla pressed in tone on tone", title: "Experience" },
  { id: "chevron", fn: chevron, name: "Sergeant's chevrons: three brass stripes on an olive shield patch", title: "Experience" },
  { id: "pouch", fn: pouch, name: "Canvas pouch with a brass star on the flap", title: "Experience" },
  { id: "compass", fn: compass, name: "Brass compass with a red needle: the way to the next level", title: "Experience" },
];
const grid = (s) => (s === 96 ? 48 : s);
const svg = (c, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid(s)} ${grid(s)}" width="${s}" height="${s}" aria-hidden="true"><title>${c.title}</title>${c.fn(s)}</svg>`;
const sizes = [16, 24, 48, 96];
for (const c of CANDS) for (const s of sizes) writeFileSync(join(OUT, `xp-${c.id}-${s}.svg`), svg(c, s) + "\n");

let coinN = 0;
const coin = (px) => coinSrc.replace(/coin-85/g, `coin-${++coinN}`).replace(/width="64" height="64"/, `width="${px}" height="${px}"`);
const book = (px) => readFileSync(join(OUT, `../service/logbook-face-${px}.svg`), "utf8");
const row = (fn, theme) => `<div class="cell ${theme}">${sizes.map((s) => `<figure>${fn(s)}<figcaption>${s}</figcaption></figure>`).join("")}</div>`;
const earned = (c, px, theme) => `<div class="earned ${theme}"><span class="g">${coin(px)}<b>34</b></span><span class="g">${svg(c, px)}<b>48</b></span><span class="g">${book(px)}<b>12</b></span><i>${px}</i></div>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>XP mark: four candidates</title><style>
body{margin:0;background:#fff;color:#111;font:16px/1.45 system-ui,sans-serif}main{max-width:1320px;margin:0 auto;padding:28px 36px 48px;box-sizing:border-box}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:26px 0 8px;border-top:2px solid #ddd;padding-top:14px}p{margin:4px 0;color:#555;max-width:900px}
.light{background:#fff;color:#111;--line:#e2e2e0}.dark{background:#111;color:#f2f2f0;--line:#333}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px}
.cell{display:flex;align-items:flex-end;gap:28px;padding:16px 22px;border:1px solid var(--line);border-radius:8px}
figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}figcaption{font-size:12px;opacity:.7}
.rows{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.earned{display:flex;align-items:center;gap:22px;padding:12px 18px;border:1px solid var(--line);border-radius:8px;font-variant-numeric:tabular-nums}
.earned .g{display:inline-flex;align-items:center;gap:6px}.earned svg{display:block}.earned b{font-weight:600}.earned i{margin-left:auto;font-size:12px;opacity:.6;font-style:normal}
</style></head><body><main><h1>XP mark: four candidates</h1>
<p>Experience points: earned by every counted run, they fill a level for each keyboard layout. Each drawing at 16, 24, 48 and 96 px on both papers, then in the earned row: coin, XP, logbook.</p>
${CANDS.map((c) => `<h2>${c.id === "tag" ? "1" : c.id === "chevron" ? "2" : c.id === "pouch" ? "3" : "4"}. ${c.name}</h2><div class="grid">${row((s) => svg(c, s), "light")}${row((s) => svg(c, s), "dark")}</div><div class="rows">${[16, 24].map((px) => earned(c, px, "light")).join("")}${[16, 24].map((px) => earned(c, px, "dark")).join("")}</div>`).join("")}
</main></body></html>`;
writeFileSync(join(OUT, "board.html"), html);

if (process.argv.includes("--png")) {
  const { chromium } = createRequire("/home/user/GuerillaType/package.json")("playwright");
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await b.newPage({ viewport: { width: 1320, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + join(OUT, "board.html"));
  await p.screenshot({ path: join(OUT, "board.png"), fullPage: true });
  await b.close();
}
