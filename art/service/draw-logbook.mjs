// The field logbook with the gorilla face on its cover, tone on tone as on the coin.
// Run: node art/service/draw-logbook.mjs (writes logbook-face-<size>.svg and board-logbook.html).
// The face is the coin's own drawing (art/depot/items/coin.svg), cropped to the coin's circle and recolored.
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mix } from "../tokens.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +n.toFixed(2);
const DARK = "#3A2E12", KHAKI = "#C9B67A", OLIVE = "#68763F", BRASS = "#CFA032", WOOD = "#A47A48";
const hi = (c) => mix(c, "#FFF8EC", 0.18), lo = (c) => mix(c, "#1A0E06", 0.22);

const coinSrc = readFileSync(join(OUT, "../depot/items/coin.svg"), "utf8");
const paths = [...coinSrc.match(/<g transform="translate\(-76.75 -7.25\) scale\(0.38\)">([\s\S]*?)<\/g><\/g>/)[1].matchAll(/<path fill="(#\w+)" d="([^"]+)"\/>/g)].map((m) => ({ dark: m[1] === "#6A5007", d: m[2] }));
const CX = 333.6, CY = 150.7, R = 86.8; // the coin's circle, in the head's own coordinates
let uid = 0;

/* The face as a debossed disc: x,y,size in the cover's units. */
function face(x, y, size, o) {
  const id = `fc${++uid}`;
  const body = paths.map((p, i) => (o.only && !o.only.includes(i) ? "" : `<path fill="${p.dark ? o.dark : o.light}" d="${p.d}"/>`)).join("");
  return `<clipPath id="${id}"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>`
    + `<svg x="${f(x)}" y="${f(y)}" width="${size}" height="${size}" viewBox="${f(CX - R)} ${f(CY - R)} ${f(2 * R)} ${f(2 * R)}"><circle cx="${CX}" cy="${CY}" r="${R}" fill="${o.disc}"/><g clip-path="url(#${id})">${body}</g></svg>`
    + (o.rim ? `<circle cx="${f(x + size / 2)}" cy="${f(y + size / 2)}" r="${f(size / 2)}" fill="none" stroke="${o.rim}" stroke-width="${o.rw}"/>` : "");
}
const tones = (legacy) => legacy
  ? { disc: mix(OLIVE, "#FFF8EC", 0.1), dark: mix(OLIVE, "#000000", 0.3), light: mix(OLIVE, "#FFF8EC", 0.3) }
  : { disc: mix(OLIVE, "#FFF8EC", 0.06), dark: mix(OLIVE, "#000000", 0.58), light: mix(OLIVE, "#F4F6E4", 0.66) };

function logbook(s, legacy = false) {
  const t = tones(legacy);
  if (s === 16) {
    // the muzzle's light shape alone, in the cover
    const m = `<svg x="${legacy ? 6.6 : 7.1}" y="${legacy ? 4.3 : 5}" width="${legacy ? 5 : 3.8}" height="${legacy ? 5.6 : 4.2}" viewBox="330 150 85 90"><path fill="${t.light}" d="${paths[8].d}"/></svg>`;
    return `<g transform="rotate(8 8 8)"><rect x="3.5" y="1.5" width="9" height="13" rx="1" fill="${OLIVE}" stroke="${DARK}" stroke-width="1"/>`
      + `<rect x="4.5" y="2.5" width="2" height="11" fill="${lo(OLIVE)}"/><path d="M8.7 14V11H12V14Z" fill="${BRASS}"/>${m}`
      + `<path d="M5.5 1L5.1 6" stroke="${WOOD}" stroke-width="1.4" stroke-linecap="round"/></g>`;
  }
  if (s === 24) {
    return `<g transform="rotate(8 12 12)"><rect x="5" y="2.5" width="14" height="19" rx="1.5" fill="${OLIVE}" stroke="${DARK}" stroke-width="1.5"/>`
      + `<rect x="5.8" y="3.3" width="3.2" height="17.4" fill="${lo(OLIVE)}"/>`
      + `<path d="M13.5 21V16.2H18.6V21Z" fill="${BRASS}" stroke="${DARK}" stroke-width=".8" stroke-linejoin="round"/>`
      + (legacy ? face(9.4, 6.6, 9, { ...t, only: [0, 4, 5, 6, 7, 8] }) : face(10.4, 6.2, 7, { ...t, only: [0, 4, 5, 6, 7, 8] }))
      + `<path d="M8 1.5L7.8 8" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/><path d="M8 1.5L7.8 8" stroke="${WOOD}" stroke-width="1.7" stroke-linecap="round"/></g>`;
  }
  const d = s === 96;
  return `<g transform="rotate(8 24 24)"><rect x="10" y="5" width="28" height="38" rx="2.5" fill="${OLIVE}" stroke="${DARK}" stroke-width="2"/>`
    + `<rect x="11" y="6" width="7" height="36" fill="${lo(OLIVE)}"/><path d="M11 7H37" stroke="${hi(OLIVE)}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="M18.2 6V42" stroke="${DARK}" stroke-width="1.2"/><path d="M36 42H11" stroke="${lo(OLIVE)}" stroke-width="2"/>`
    + ``
    + (legacy ? face(18.4, 11.6, 18, { ...t, rim: lo(OLIVE), rw: 1 }) : face(20.1, 11.5, 15, { ...t, rim: mix(OLIVE, "#000000", 0.45), rw: 0.9 }))
    + `<path d="M28 43V32.5H38V43Z" fill="${BRASS}" stroke="${DARK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M29.4 34.2H36" stroke="${hi(BRASS)}" stroke-width="1.2" stroke-linecap="round"/>`
    + (d ? `<circle cx="14.5" cy="12" r=".9" fill="${DARK}"/><circle cx="14.5" cy="36" r=".9" fill="${DARK}"/>` : "")
    + `<path d="M14.8 2.5L14.4 24" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/><path d="M14.8 2.5L14.4 24" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/><path d="M14.2 6.5L14 24" stroke="${hi(WOOD)}" stroke-width=".9"/>`
    + `<path d="M13.6 1.2L16.3 1.1L14.9 5Z" fill="${DARK}"/></g>`;
}
const grid = (s) => (s === 96 ? 48 : s);
const svg = (s, legacy) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid(s)} ${grid(s)}" width="${s}" height="${s}" aria-hidden="true"><title>Service points</title>${logbook(s, legacy)}</svg>`;
for (const s of [16, 24, 48, 96]) writeFileSync(join(OUT, `logbook-face-${s}.svg`), svg(s) + "\n");

let coinN = 0;
const coin = (px) => coinSrc.replace(/coin-85/g, `coin-${++coinN}`).replace(/width="64" height="64"/, `width="${px}" height="${px}"`);
const sizes = [16, 24, 48, 96];
const row = (fn, theme) => `<div class="cell ${theme}">${sizes.map((s) => `<figure>${fn(s)}<figcaption>${s}</figcaption></figure>`).join("")}</div>`;
const menu = (theme) => `<div class="menu ${theme}"><div class="mhead">Picture menu</div><div class="mright"><div><span>${coin(20)}</span><b>1,679</b></div><div><span>${svg(24)}</span><b>2,142</b></div></div></div>`;
const cmp = (theme) => `<div class="cell ${theme}">${[[24, true, "before"], [24, false, "after"], [48, true, "before"], [48, false, "after"]].map(([s, l, w]) => `<figure>${svg(s, l)}<figcaption>${s}, ${w}</figcaption></figure>`).join("")}</div>`;
const line = (theme) => `<div class="result ${theme}">${svg(24)}<span>+120 service points, 1,840 this week</span></div>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Service points: logbook with the face</title><style>
body{margin:0;background:#fff;color:#111;font:16px/1.45 system-ui,sans-serif}main{max-width:1280px;margin:0 auto;padding:32px 40px 56px;box-sizing:border-box}
h1{font-size:28px;margin:0 0 6px}h2{font-size:20px;margin:30px 0 4px;border-top:2px solid #ddd;padding-top:18px}p{margin:4px 0;color:#555;max-width:860px}
.light{background:#fff;color:#111;--line:#e2e2e0}.dark{background:#111;color:#f2f2f0;--line:#333}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:10px}
.cell{display:flex;align-items:flex-end;gap:26px;padding:18px 22px;border:1px solid var(--line);border-radius:8px}
figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}figcaption{font-size:12px;opacity:.7}
.lab{font-size:13px;color:#555;margin:14px 0 4px;font-weight:600}
.menu{width:390px;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:12px 16px;min-height:96px}.mhead{font-size:13px;opacity:.7}
.mright{margin-left:auto;width:140px;margin-top:6px;display:flex;flex-direction:column;gap:6px}.mright>div{display:flex;align-items:center;justify-content:flex-end;gap:8px;height:26px;font-variant-numeric:tabular-nums}.mright svg{display:block}
.menus{display:flex;gap:16px;flex-wrap:wrap}.result{display:flex;align-items:center;gap:10px;padding:14px 18px;border:1px solid var(--line);border-radius:8px;font-size:15px}
</style></head><body><main><h1>Service points: the field logbook with the face</h1>
<p>The owner's pick, with the coin's gorilla on the cover: the coin's own drawing, cropped to the coin's circle and pressed into the olive: a deep olive and a pale sage only, with the whole face inside the cover. The label plate is gone; the brass corner and the pencil stay.</p>
<h2>Logbook and coin, 16, 24, 48 and 96 px</h2>
<div class="lab">Logbook</div><div class="grid">${row((s) => svg(s), "light")}${row((s) => svg(s), "dark")}</div>
<div class="lab">GuerillaCoin, for the pair</div><div class="grid">${row(coin, "light")}${row(coin, "dark")}</div>
<h2>Picture menu, right column, 390 px wide</h2><div class="menus">${menu("light")}${menu("dark")}</div>
<h2>Results card line</h2><div class="grid">${line("light")}${line("dark")}</div>
<h2>Before and after: the face at 24 and 48 px</h2><div class="grid">${cmp("light")}${cmp("dark")}</div>
</main></body></html>`;
writeFileSync(join(OUT, "board-logbook.html"), html);
