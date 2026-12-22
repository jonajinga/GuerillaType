// Service points: four candidate marks, each drawn for 16, 24, 48 and 96 px
// (not scaled), and the design board. Run: node art/service/draw.mjs
// Writes mark-<name>-<size>.svg and board.html beside this file.
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mix } from "../tokens.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +n.toFixed(2);
const DARK = "#3A2E12"; // the outline: a deep warm brown, like the coin's rim
const hi = (c) => mix(c, "#FFF8EC", 0.18);
const lo = (c) => mix(c, "#1A0E06", 0.22);
const KHAKI = "#C9B67A", OLIVE = "#68763F", BRASS = "#CFA032", WOOD = "#A47A48", CANVAS = "#A3A862", RUST = "#7A3B1E";

/* detail level by size: 16 flat, 24 one shadow tone, 48 base+shadow+highlight, 96 full */
const level = (s) => ({ 16: 0, 24: 1, 48: 2, 96: 3 })[s];
const lw = (s) => ({ 16: 1, 24: 1.5, 48: 2, 96: 2 })[s]; // outline in drawing units
const grid = (s) => (s === 96 ? 48 : s); // 96 uses the 48 grid with full detail

/* The stamped G: an open ring and a bar, as the coin's stamp is a drawing, not type. */
function G(cx, cy, r, w, color) {
  const a = Math.PI / 4;
  const x1 = cx + r * Math.cos(a), y1 = cy - r * Math.sin(a);
  return `<path d="M${f(x1)} ${f(y1)}A${r} ${r} 0 1 0 ${f(cx + r)} ${f(cy)}H${f(cx + r * 0.05)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="miter"/>`;
}
const hole = (x, y, r, s) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${DARK}"/>` + (level(s) >= 2 ? `<path d="M${f(x - r * 0.7)} ${f(y + r * 0.7)}A${r} ${r} 0 0 0 ${f(x + r * 0.7)} ${f(y + r * 0.7)}" fill="none" stroke="${hi(KHAKI)}" stroke-width=".7" opacity=".9"/>` : "");

/* ---- 1. punched service card ---- */
function card(s) {
  const L = level(s), w = lw(s);
  let b;
  if (s === 16) {
    // card 13 x 9.5, cut top-right corner, four punched holes, header band
    b = `<g transform="rotate(-7 8 8)"><path d="M1.5 3.5H11L13.5 6V12.5H1.5Z" fill="${KHAKI}" stroke="${DARK}" stroke-width="1" stroke-linejoin="round"/>`
      + `<rect x="2.5" y="4.6" width="6" height="1.6" fill="${RUST}"/>`
      + [4, 6.7, 9.4, 12.1].filter((x) => x < 12).map((x) => `<rect x="${x - 0.6}" y="8.6" width="1.7" height="1.9" rx=".4" fill="${DARK}"/>`).join("") + `</g>`;
  } else if (s === 24) {
    b = `<g transform="rotate(-7 12 12)"><path d="M2.5 5H17.5L21.5 9V19.5H2.5Z" fill="${KHAKI}" stroke="${DARK}" stroke-width="${w}" stroke-linejoin="round"/>`
      + `<path d="M3.3 17.3H20.7V18.8H3.3Z" fill="${lo(KHAKI)}"/>`
      + `<rect x="4.2" y="6.6" width="9" height="2" fill="${RUST}"/>`
      + [5.5, 9, 12.5, 16, 19.2].map((x) => `<rect x="${x - 1}" y="13" width="2" height="2.6" rx=".6" fill="${DARK}"/>`).join("")
      + `<g transform="translate(15 6.8)"><path d="M0 0" /></g></g>`;
  } else {
    // 48 and 96: the same card with its stamp; 96 adds the printed rules, grain and a lit edge
    const d = L === 3;
    b = `<g transform="rotate(-7 24 24)"><path d="M5 10H35L43 18V38.5H5Z" fill="${KHAKI}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M35 10V18H43Z" fill="${lo(KHAKI)}" stroke="${DARK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<path d="M6 35H42V37.5H6Z" fill="${lo(KHAKI)}"/><path d="M6 11.2H34" stroke="${hi(KHAKI)}" stroke-width="1.4" stroke-linecap="round"/>`
      + `<rect x="8.5" y="13.5" width="17" height="3" fill="${RUST}"/>`
      + (d ? `<path d="M8.5 20.2H25M8.5 22.8H22" stroke="${lo(KHAKI)}" stroke-width=".8" opacity=".7"/>` : "")
      + [9, 14.5, 20, 25.5, 31, 36.5, 41].slice(0, 6).map((x) => hole(x, 31, 1.9, s)).join("")
      + `<g transform="rotate(-6 31 24)">${G(31, 24, 4.2, 2.4, RUST)}</g></g>`;
  }
  return b;
}

/* ---- 2. field logbook ---- */
function logbook(s) {
  const L = level(s), w = lw(s);
  if (s === 16) {
    return `<g transform="rotate(8 8 8)"><rect x="3.5" y="1.5" width="9" height="13" rx="1" fill="${OLIVE}" stroke="${DARK}" stroke-width="1"/>`
      + `<rect x="4.5" y="2.5" width="2" height="11" fill="${lo(OLIVE)}"/><path d="M8.7 14V11H12V14Z" fill="${BRASS}"/>`
      + `<path d="M5.5 1L4.8 8.5" stroke="${WOOD}" stroke-width="1.4" stroke-linecap="round"/></g>`;
  }
  if (s === 24) {
    return `<g transform="rotate(8 12 12)"><rect x="5" y="2.5" width="14" height="19" rx="1.5" fill="${OLIVE}" stroke="${DARK}" stroke-width="1.5"/>`
      + `<rect x="5.8" y="3.3" width="3.2" height="17.4" fill="${lo(OLIVE)}"/>`
      + `<path d="M13.5 21V16.2H18.6V21Z" fill="${BRASS}" stroke="${DARK}" stroke-width=".8" stroke-linejoin="round"/>`
      + `<rect x="11.5" y="6.5" width="5" height="3.2" fill="${KHAKI}"/>`
      + `<path d="M8.4 1.5L8 12" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/><path d="M8.4 1.5L8 12" stroke="${WOOD}" stroke-width="1.7" stroke-linecap="round"/></g>`;
  }
  const d = L === 3;
  return `<g transform="rotate(8 24 24)"><rect x="10" y="5" width="28" height="38" rx="2.5" fill="${OLIVE}" stroke="${DARK}" stroke-width="2"/>`
    + `<rect x="11" y="6" width="7" height="36" fill="${lo(OLIVE)}"/><path d="M11 7H37" stroke="${hi(OLIVE)}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="M18.2 6V42" stroke="${DARK}" stroke-width="1.2"/>`
    + `<path d="M36 42H11" stroke="${lo(OLIVE)}" stroke-width="2"/>`
    + `<rect x="22" y="13" width="11" height="8" rx="1" fill="${KHAKI}" stroke="${DARK}" stroke-width="1.2"/>` + `<path d="M24 16H31M24 18.5H29" stroke="${DARK}" stroke-width="1" ${d ? "" : "opacity=\".8\""}/>`
    + `<path d="M28 43V32.5H38V43Z" fill="${BRASS}" stroke="${DARK}" stroke-width="1.4" stroke-linejoin="round"/>` + `<path d="M29.4 34.2H36" stroke="${hi(BRASS)}" stroke-width="1.2" stroke-linecap="round"/>`
    + (d ? `<path d="M21 9V40" stroke="${hi(OLIVE)}" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".8"/><circle cx="14.5" cy="12" r=".9" fill="${DARK}"/><circle cx="14.5" cy="36" r=".9" fill="${DARK}"/>` : "")
    // the pencil: dark outline, wood, a graphite point at the top, tucked along the spine
    + `<path d="M16.5 2.5L15.6 28" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/><path d="M16.5 2.5L15.6 28" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/><path d="M15.6 6.5L15.2 28" stroke="${hi(WOOD)}" stroke-width=".9"/>`
    + `<path d="M15.2 1.2L17.9 1.1L16.5 5Z" fill="${DARK}"/></g>`;
}

/* ---- 3. canteen ---- */
function canteen(s) {
  if (s === 16) {
    return `<path d="M4.5 5.2C2.5 8 3 13 8 14.5C13 13 13.5 8 11.5 5.2" fill="${OLIVE}" stroke="${DARK}" stroke-width="1"/>`
      + `<path d="M3.6 6.5Q8 2.5 12.4 6.5" fill="none" stroke="${CANVAS}" stroke-width="1.6"/>`
      + `<rect x="6.2" y="1" width="3.6" height="3.2" fill="${BRASS}" stroke="${DARK}" stroke-width=".8"/>`;
  }
  if (s === 24) {
    return `<path d="M6.5 8C3 12 3.8 20.5 12 22C20.2 20.5 21 12 17.5 8Z" fill="${OLIVE}" stroke="${DARK}" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<path d="M12 22C20.2 20.5 21 12 17.5 8H16C18 13 17.2 19 12 21Z" fill="${lo(OLIVE)}"/>`
      + `<path d="M5.4 10Q12 .6 18.6 10" fill="none" stroke="${DARK}" stroke-width="3.6" stroke-linecap="round"/><path d="M5.4 10Q12 .6 18.6 10" fill="none" stroke="${CANVAS}" stroke-width="2"/>`
      + `<rect x="9.3" y="2.2" width="5.4" height="5" rx="1" fill="${BRASS}" stroke="${DARK}" stroke-width="1.2"/><path d="M10.4 3.6H13.6" stroke="${hi(BRASS)}" stroke-width="1" stroke-linecap="round"/>`
      + `<ellipse cx="12" cy="15" rx="4.2" ry="3.6" fill="none" stroke="${lo(OLIVE)}" stroke-width="1"/>`;
  }
  const d = level(s) === 3;
  return `<path d="M12 17C4 25 6 41 24 44C42 41 44 25 36 17Z" fill="${OLIVE}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M24 44C42 41 44 25 36 17H32C37 27 36 39 24 42Z" fill="${lo(OLIVE)}"/>`
    + `<path d="M10 20C16 9 32 9 38 20" fill="none" stroke="${hi(OLIVE)}" stroke-width="1.2" opacity=".0"/>`
    + `<ellipse cx="24" cy="31" rx="9.4" ry="8" fill="${mix(OLIVE, "#FFF8EC", 0.1)}" stroke="${DARK}" stroke-width="1.2"/>` + `<ellipse cx="24" cy="31" rx="9.4" ry="8" fill="none" stroke="${lo(OLIVE)}" stroke-width="2" stroke-dasharray="${d ? "2 1.6" : "0"}" opacity=".0"/>`
    + `<path d="M10 22Q24 -2 38 22" fill="none" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/><path d="M10 22Q24 -2 38 22" fill="none" stroke="${CANVAS}" stroke-width="3.6"/><path d="M12 19Q24 1.5 36 19" fill="none" stroke="${hi(CANVAS)}" stroke-width=".9"/>`
    + (d ? `<path d="M10.5 22Q24 -1 37.5 22" fill="none" stroke="${DARK}" stroke-width=".7" stroke-dasharray="1.4 1.2"/>` : "")
    + `<rect x="19" y="4" width="10" height="9" rx="1.6" fill="${BRASS}" stroke="${DARK}" stroke-width="2"/><path d="M21 6.6H27" stroke="${hi(BRASS)}" stroke-width="1.6" stroke-linecap="round"/><path d="M20.4 11.4H27.6" stroke="${lo(BRASS)}" stroke-width="1.4"/>`
    + `<path d="M19 8.5H15.5" stroke="${DARK}" stroke-width="1.4" stroke-linecap="round"/>`;
}

/* ---- 4. banana crate stamp ---- */
function crate(s) {
  if (s === 16) {
    return `<rect x="1.5" y="2.5" width="13" height="11" fill="${WOOD}" stroke="${DARK}" stroke-width="1"/>`
      + `<path d="M1.5 6.2H14.5M1.5 9.8H14.5" stroke="${DARK}" stroke-width=".9"/>`
      + `<path d="M5 9.5A2.4 2.4 0 1 1 7 5.9H8.6" fill="none" stroke="${DARK}" stroke-width="1.6" transform="translate(1.2 1)"/>`
      + `<path d="M2.5 2.5V13.5M13.5 2.5V13.5" stroke="${DARK}" stroke-width=".8" opacity="0"/>`;
  }
  if (s === 24) {
    return `<rect x="2.5" y="4" width="19" height="16" fill="${WOOD}" stroke="${DARK}" stroke-width="1.5"/>`
      + `<path d="M2.5 9.4H21.5M2.5 14.6H21.5" stroke="${DARK}" stroke-width="1.1"/><path d="M3.3 5H20.7" stroke="${hi(WOOD)}" stroke-width="1"/>`
      + `<rect x="3.6" y="5.2" width="3" height="13.8" fill="${lo(WOOD)}" opacity=".0"/>`
      + `<path d="M3.5 4.8V19.2M20.5 4.8V19.2" stroke="${lo(WOOD)}" stroke-width="1.6"/>`
      + `<g transform="translate(0 .2)">${G(12.6, 12, 3.6, 1.9, DARK)}</g>`;
  }
  const d = level(s) === 3;
  return `<rect x="4" y="7" width="40" height="34" fill="${WOOD}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M4 18.5H44M4 29.5H44" stroke="${DARK}" stroke-width="1.5"/>`
    + `<path d="M5 8.4H43M5 19.9H43M5 30.9H43" stroke="${hi(WOOD)}" stroke-width="1.1"/>`
    + `<path d="M5 17.5H43M5 28.5H43M5 40H43" stroke="${lo(WOOD)}" stroke-width="1.3"/>`
    + `<rect x="5" y="8" width="6" height="32" fill="${lo(WOOD)}" opacity=".85"/><rect x="37" y="8" width="6" height="32" fill="${lo(WOOD)}" opacity=".85"/>`
    + `<path d="M11 8V40M37 8V40" stroke="${DARK}" stroke-width="1.2"/>`
    + [[8, 12], [8, 36], [40, 12], [40, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${DARK}"/>`).join("")
    + (d ? `<path d="M14 22H20M27 33.5H34M16 12H23M28 24H33" stroke="${lo(WOOD)}" stroke-width=".8" stroke-linecap="round"/>` : "")
    + `<g transform="rotate(-3 24 24)">${G(24, 24, 6.6, 3.4, DARK)}<rect x="15.5" y="31.4" width="17" height="1.4" fill="${DARK}" opacity="${d ? 1 : 0}"/></g>`;
}

export const MARKS = [
  { id: "card", name: "Punched service card", pick: true, draw: card, note: "A khaki card with a cut corner, a row of punched holes and a stamped G. A time card and a punch card in one." },
  { id: "logbook", name: "Field logbook", draw: logbook, note: "An olive notebook with a brass corner and a pencil tucked in its spine." },
  { id: "canteen", name: "Canteen", draw: canteen, note: "Olive flask, brass cap, canvas strap." },
  { id: "crate", name: "Banana crate stamp", draw: crate, note: "The end of a wooden crate, stamped with the G." },
];

export function svg(m, s) {
  const g = grid(s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g} ${g}" width="${s}" height="${s}" aria-hidden="true"><title>Service points</title>${m.draw(s)}</svg>`;
}
for (const m of MARKS) for (const s of [16, 24, 48, 96]) writeFileSync(join(OUT, `mark-${m.id}-${s}.svg`), svg(m, s) + "\n");

/* ---- the board ---- */
let coinN = 0;
const coinSvg = (px) => readFileSync(join(OUT, "../depot/items/coin.svg"), "utf8").replace(/coin-85/g, `coin-${++coinN}`).replace(/width="64" height="64"/, `width="${px}" height="${px}"`);
const mark = (m, px) => svg(m, px);
const row = (m, theme) => `<div class="cell ${theme}">${[16, 24, 48, 96].map((s) => `<figure>${mark(m, s)}<figcaption>${s}</figcaption></figure>`).join("")}</div>`;
const menu = (m, theme) => `<div class="menu ${theme}"><div class="mhead">Picture menu</div><div class="mright"><div class="r1"><span class="c">${coinSvg(20)}</span><span class="n">1,679</span></div><div class="r2"><span class="c">${mark(m, 24)}</span><span class="n">2,142</span></div></div></div>`;
const line = (m, theme) => `<div class="result ${theme}">${mark(m, 24)}<span>+120 service points, 1,840 this week</span></div>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Service points: design board</title><style>
:root{--ink:#111;--paper:#fff;--card:#f4f4f3;--mute:#555}
body{margin:0;background:#fff;color:#111;font:16px/1.45 system-ui,sans-serif}
main{max-width:1280px;margin:0 auto;padding:32px 40px 56px;box-sizing:border-box}
h1{font-size:28px;margin:0 0 6px}h2{font-size:21px;margin:0}p{margin:4px 0}
.lead{color:var(--mute);max-width:860px}
section{border-top:2px solid #ddd;margin-top:36px;padding-top:20px}
.tag{display:inline-block;font-size:13px;font-weight:700;background:#111;color:#fff;border-radius:4px;padding:1px 8px;margin-left:8px;vertical-align:middle}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:14px}
.light{background:#fff;color:#111;--line:#e2e2e0}.dark{background:#111;color:#f2f2f0;--line:#333}
.cell{display:flex;align-items:flex-end;gap:26px;padding:18px 22px;border:1px solid var(--line);border-radius:8px}
figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}figcaption{font-size:12px;opacity:.7}
.lab{font-size:13px;color:var(--mute);margin:14px 0 4px;font-weight:600}
.menu{width:390px;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:12px 16px;min-height:96px;position:relative}
.mhead{font-size:13px;opacity:.7}
.mright{margin-left:auto;width:140px;margin-top:6px;display:flex;flex-direction:column;gap:6px}
.mright>div{display:flex;align-items:center;justify-content:flex-end;gap:8px;font-weight:700;font-variant-numeric:tabular-nums;height:26px}
.mright svg{display:block}
.result{display:flex;align-items:center;gap:10px;padding:14px 18px;border:1px solid var(--line);border-radius:8px;font-size:15px}
.menus{display:flex;gap:16px;flex-wrap:wrap}
</style></head><body><main>
<h1>Service points: the mark</h1>
<p class="lead">Four candidates for the picture that stands for service points, drawn as pictures like the GuerillaCoin (brass rim, one light from the top left, a warm brown outline). Each has its own drawing at 16, 24 and 48 px; 96 px is the 48 drawing with full detail. Pick one.</p>
${MARKS.map((m, i) => `<section><h2>${i + 1}. ${m.name}${m.pick ? '<span class="tag">recommended</span>' : ""}</h2><p>${m.note}</p>
<div class="lab">At 16, 24, 48 and 96 px, light and dark</div><div class="grid">${row(m, "light")}${row(m, "dark")}</div>
<div class="lab">Picture menu, right column, 390 px wide</div><div class="menus">${menu(m, "light")}${menu(m, "dark")}</div>
<div class="lab">Results card line</div><div class="grid">${line(m, "light")}${line(m, "dark")}</div></section>`).join("")}
</main></body></html>`;
writeFileSync(join(OUT, "board.html"), html);
