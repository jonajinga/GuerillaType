/* The phase 0 design page: one self-contained HTML file for the owner,
   art/phase0/board.html, and a full-page picture of it, board.png.
   Run: node art/phase0/board.mjs */

import { writeFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { theme, contrast, SWATCHES, MATERIALS, tones, FIXED } from "../tokens.mjs";
import { Ctx, path, ell, rect, f } from "../parts/geom.mjs";
import { mark, today, overlay, markBody, FRAME, SIZES, REFINES } from "./mark.mjs";
import { picture, todayPicture } from "./picture.mjs";
import { eyeSheet } from "../parts/eye.mjs";
import { handSvg } from "../parts/hand.mjs";
import { keycapSvg } from "../parts/keyboard.mjs";
import { BODY, HEAD } from "../parts/head.mjs";
import { rasterize } from "./zoom.mjs";
import { runChecks } from "../check.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const ROOT = new URL("../../", import.meta.url).pathname;
const L = theme("light"), D = theme("dark");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ---- pieces ---- */
const cell = (svg, label, cls = "") => `<figure class="cell ${cls}">${svg}<figcaption>${esc(label)}</figcaption></figure>`;
const panel = (dark, body, cls = "") => `<div class="panel ${dark ? "panel--dark" : "panel--light"} ${cls}">${body}</div>`;
const row = (cells) => `<div class="row">${cells.join("")}</div>`;

/* Section 1: the standard in brief */
function sphere(mat, label) {
  const [hi, base, lo] = tones(mat);
  const c = new Ctx("sp");
  const d = ell(48, 48, 34, 34);
  const body = `<ellipse cx="50" cy="86" rx="26" ry="4" fill="rgba(0,0,0,.18)"/>` + c.form(d, [hi, base, lo], { tier: 2, lo: [9, 9], hi: [5, 5] });
  return cell(c.svg(body, { w: 120, h: 120 }), label);
}
function cloth() {
  const [hi, base, lo] = tones(MATERIALS.olive[0]);
  const c = new Ctx("cl");
  const d = "M10,22 C30,14 64,14 86,22 L88,74 C66,82 30,82 8,74 Z";
  const fold = "M40,20 C46,40 44,60 50,80 C52,60 54,40 48,20 Z";
  return cell(c.svg(c.form(d, [hi, base, lo], { tier: 2, lo: [5, 5], hi: [3, 3] }) + `<path d="${fold}" fill="${lo}"/>`, { w: 120, h: 120 }), "Cloth, three tones");
}
function lightDial() {
  const s = `<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><circle cx="70" cy="70" r="30" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14,14 L50,50" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M50,50 L40,47 M50,50 L47,40" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="14" r="8" fill="currentColor"/></svg>`;
  return cell(s, "One light, top left, 45 degrees");
}
function strokeLadder() {
  const items = [[96, 3], [48, 2], [24, 1.5]];
  const s = `<svg viewBox="0 0 240 120" width="240" height="120" aria-hidden="true">${items.map(([g, w], i) => `<g transform="translate(${10 + i * 80} 14)"><rect x="0" y="0" width="64" height="64" rx="6" fill="none" stroke="currentColor" stroke-width="${w * 64 / g}"/><rect x="14" y="14" width="36" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="${w * 0.6 * 64 / g}"/><text x="32" y="96" text-anchor="middle" font-size="12" fill="currentColor">${w} at ${g}</text></g>`).join("")}</svg>`;
  return cell(s, "Outline by grid; inner lines at 60 percent");
}
function swatches() {
  return `<div class="swatches">${SWATCHES.map(([n, c]) => `<div class="sw"><span style="background:${c}"></span>${esc(n)}</div>`).join("")}</div>`;
}

/* Section 2: the mark at every size */
function sizeRow(themeName, cut, which) {
  const cells = SIZES.map((s) => `<div class="sz" style="width:${Math.max(s, 40)}px">${which === "today" ? today(themeName, { cut, size: s }) : mark(themeName, { cut, refine: which, size: s })}<span>${s}</span></div>`).join("");
  return `<div class="sizes">${cells}</div>`;
}
function markGrid(themeName) {
  const dark = themeName === "dark";
  const rows = [["today", "Today"], ...REFINES.map((r) => [r.id, `Refinement ${r.name}`])];
  let h = "";
  for (const cut of ["head", "whole"]) {
    h += `<h4>${cut === "head" ? "The head" : "The whole mark"}</h4>`;
    for (const [w, name] of rows) h += `<div class="mrow"><div class="mname">${esc(name)}</div>${sizeRow(themeName, cut, w)}</div>`;
  }
  return panel(dark, h);
}

/* ---- the page ---- */
async function build() {
  // true pixels at 16, 24 and 32: today and the redraw, rasterized at 1x
  const zoomItems = [];
  for (const th of ["light", "dark"]) for (const cut of ["head", "whole"]) for (const s of [16, 24, 32]) {
    const bg = theme(th).ground;
    zoomItems.push({ th, cut, s, who: "Today", svg: today(th, { cut, size: s }), bg });
    zoomItems.push({ th, cut, s, who: "Redrawn", svg: mark(th, { cut, refine: 2, size: s }), bg });
  }
  const zoomPng = await rasterize(zoomItems);
  const zoomBlock = (th) => {
    let h = "";
    for (const cut of ["head", "whole"]) {
      h += `<div class="zrow">`;
      zoomItems.forEach((it, i) => { if (it.th === th && it.cut === cut) h += `<figure class="cell"><img alt="" src="data:image/png;base64,${zoomPng[i]}" style="width:${it.s * 6}px;height:${it.s * 6}px"><figcaption>${it.who}, ${it.s} px, true pixels</figcaption></figure>`; });
      h += `</div>`;
    }
    return panel(th === "dark", h);
  };

  // the busy pictures for the logo rules
  const bg1 = readFileSync(ROOT + "src/assets/img/backgrounds/irises-1-wide.jpg").toString("base64");
  const bg2 = readFileSync(ROOT + "src/assets/img/backgrounds/storm-at-sea-1-wide.jpg").toString("base64");

  const checks = await runChecks({ refine: 2 });

  const lockup = (t, h, cls = "") => `<span class="lockup ${cls}" style="color:${t.ink};gap:${Math.round(h * 0.22)}px">${mark(t.name, { cut: "head", refine: 2, size: h })}<span style="font-size:${Math.round(h * 0.58)}px">GuerillaType</span></span>`;

  // the seasonal example: a striped winter scarf in ink and paper
  const scarf = (t) => {
    const ctx = new Ctx("sc");
    const wrap = path([[48.2, 25.4], [55.6, 32.4], [63, 38.8], [70.4, 43.8], [77, 44.8], [78.6, 52, 0], [69.4, 51.8], [60.4, 46.6], [52.6, 40], [46, 32]]);
    const tail = path([[69.8, 48, 0], [76.6, 48.4, 0], [80, 67.6, 0], [72.8, 68.6, 0]]);
    const stripes = [[52, 30, 55.4, 35.6], [60, 37, 62.4, 43.6], [68, 42.2, 69.4, 48.6]].map(([a, b, c, d]) => `<path d="M${a},${b} L${c - 1.4},${b - 1.6} L${c + 1.2},${d - 1.6} L${a + 2.4},${d} Z" fill="${t.ink}"/>`).join("")
      + [53.4, 59.4].map((y) => `<path d="M70.6,${y} L78,${y - 0.9} L78.5,${y + 1.8} L71.1,${y + 2.7} Z" fill="${t.ink}"/>`).join("");
    const fringe = [73.6, 75.4, 77.2, 79].map((x) => `<path d="M${x},68.4 L${x + 0.3},71.2" stroke="${t.ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x},68.4 L${x + 0.3},71.2" stroke="${t.paper}" stroke-width="1" stroke-linecap="round"/>`).join("");
    const body = markBody(ctx, t, { cut: "whole", refine: 2, size: 160 })
      + `<g stroke="${t.ink}" stroke-width="1.6" stroke-linejoin="round"><path d="${wrap}" fill="${t.paper}"/><path d="${tail}" fill="${t.paper}"/></g>`
      + ctx.inside(wrap + " " + tail, stripes) + fringe;
    return ctx.svg(body, { vb: "0 0 96 96", w: 160, h: 160 });
  };

  // the never-do examples
  const nev = (svg, label) => `<figure class="cell never">${svg}<figcaption>${esc(label)}</figcaption></figure>`;
  const stretched = mark("light", { cut: "whole", refine: 2, size: 120 }).replace(/width="120" height="120"/, 'width="200" height="104" preserveAspectRatio="none"');
  const recolored = mark("light", { cut: "whole", refine: 2, size: 120 }).replace(/#111111/g, "#2F6FD0");
  const outlined = mark("light", { cut: "whole", refine: 2, size: 120 }).replace(/fill="#FFFFFF"/g, 'fill="none" stroke="#111111" stroke-width=".7"').replace(/fill="#111111"/g, 'fill="none" stroke="#111111" stroke-width=".7"');
  const character = `<span class="lockup" style="color:#111;gap:10px">${picture("light", { size: 56, refine: 2, band: "teal" })}<span style="font-size:30px">GuerillaType</span></span>`;

  // the dark face: the eye close up
  const eyeClose = (fn, th) => { const c = new Ctx("ec"); return fn === "today" ? today(th, { cut: "head", size: 256 }).replace(/viewBox="[^"]*"/, 'viewBox="350 128 78 52"').replace(/width="256" height="256"/, 'width="240" height="160"') : mark(th, { cut: "head", refine: 2, size: 600 }).replace(/viewBox="[^"]*"/, 'viewBox="68.8 19.7 17.33 11.56"').replace(/width="600" height="600"/, 'width="240" height="160"'); };

  const tok = (r) => `<tr><td>${esc(r.where)}</td><td>${esc(r.what)}</td><td class="num ${r.ratio >= 3 ? "ok" : "bad"}">${r.ratio.toFixed(1)} to 1</td></tr>`;
  const markRow = (m) => `<tr><td>${m.theme === "light" ? "Light" : "Dark"}</td><td>${m.cut === "head" ? "Head" : "Whole mark"}</td><td class="num">${m.size} px</td><td class="num ${m.edge >= 3 ? "ok" : "bad"}">${m.edge.toFixed(1)} to 1</td><td class="num ${m.pts.pass ? "ok" : "bad"}">${m.pts.pass ? "Clean" : "See notes"}</td><td class="num">${m.pts.minSpacing}</td><td class="num ${m.bytes <= m.budget ? "ok" : "bad"}">${(m.bytes / 1024).toFixed(1)} KB</td><td class="num">${(m.changed * 100).toFixed(1)} percent</td></tr>`;

  const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mark, phase 0</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap">
<style>
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#5C5C5C;--rule:#DEDEDB;--ok:#1F7A3A;--bad:#B3261E;--accent:#1E6AE8;color-scheme:light}
[data-theme="dark"]{--bg:#111111;--card:#1A1A1A;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E;--ok:#6FCF8A;--bad:#FF8A80;--accent:#7FB0FF;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:32px 16px 80px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
h1{font-size:32px;margin:0 0 6px;letter-spacing:-.01em}
h2{font-size:22px;margin:48px 0 6px;letter-spacing:-.01em}
h3{font-size:15px;margin:24px 0 8px}
h4{font-size:13px;margin:14px 0 6px;color:var(--muted);font-weight:600}
p{margin:6px 0 12px;max-width:78ch}
.lede{color:var(--muted)}
button.theme{font:inherit;background:var(--card);color:var(--text);border:1px solid var(--rule);border-radius:8px;padding:8px 14px;cursor:pointer}
.card{background:var(--card);border-radius:12px;padding:20px}
.panel{border-radius:12px;padding:18px;margin:10px 0;overflow-x:auto}
.panel--light{background:#FFFFFF;color:#111111}
.panel--dark{background:#111111;color:#EDEDED}
.row{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-end}
.cell{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}
.cell figcaption{font-size:12px;color:inherit;opacity:.75;white-space:nowrap}
.cell svg,.cell img{display:block}
.zrow{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;margin:8px 0 16px}
.zrow img{image-rendering:pixelated;border:1px solid rgba(128,128,128,.35)}
.mrow{display:flex;align-items:flex-end;gap:16px;padding:6px 0;border-top:1px solid rgba(128,128,128,.18)}
.mname{width:200px;flex:none;font-size:13px;white-space:nowrap;padding-bottom:18px}
.sizes{display:flex;align-items:flex-end;gap:14px}
.sz{display:flex;flex-direction:column;align-items:center;gap:4px;flex:none}
.sz span{font-size:11px;opacity:.6}
.sz svg{display:block}
.swatches{display:flex;flex-wrap:wrap;gap:10px}
.sw{display:flex;align-items:center;gap:8px;font-size:13px;background:var(--card);padding:6px 10px 6px 6px;border-radius:8px}
.sw span{width:26px;height:26px;border-radius:6px;border:1px solid rgba(128,128,128,.4)}
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.grid2>.panel{display:flex;align-items:center;justify-content:center;min-height:220px;margin:0}
@media (max-width:760px){.grid2{grid-template-columns:1fr}}
.lockup{display:inline-flex;align-items:center;font-weight:700;letter-spacing:-.02em;line-height:1;font-family:Inter,system-ui,sans-serif}
.space{position:relative;display:inline-block;padding:28px;outline:1px dashed #E0302A;outline-offset:-1px}
.space .inner{outline:1px solid rgba(224,48,42,.5)}
.photo{border-radius:12px;min-height:220px;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;padding:24px}
.chip{border-radius:10px;padding:18px 22px}
.never{position:relative}
.never::after{content:"";position:absolute;left:0;right:0;top:40%;border-top:3px solid #E0302A;transform:rotate(-14deg)}
table{border-collapse:collapse;width:100%;font-size:13px;background:var(--card);border-radius:12px;overflow:hidden}
th,td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--rule);white-space:nowrap}
th{font-weight:600;color:var(--muted)}
td.num{font-variant-numeric:tabular-nums}
td.ok{color:var(--ok)} td.bad{color:var(--bad);font-weight:600}
.tablewrap{overflow-x:auto;border-radius:12px}
.q{background:var(--card);border-radius:12px;padding:16px 20px;margin:12px 0}
.q h3{margin:0 0 6px}
.q p{margin:4px 0}
.rec{font-weight:600}
.legend{font-size:13px;color:var(--muted)}
.ov{display:flex;flex-wrap:wrap;gap:16px}
@media (max-width:640px){.mname{width:120px;white-space:normal}h1{font-size:26px}}
</style>
</head>
<body>
<main>
<header>
<div>
<h1>The mark, phase 0</h1>
<p class="lede">Today's mark redrawn in clean paths of our own, for your approval. Nothing here is live yet.</p>
</div>
<button class="theme" type="button" id="themeBtn">Dark page</button>
</header>

<h2>1. The standard in brief</h2>
<div class="card">
<p>Every drawing follows art/STANDARD.md. The mark and every face are two values only: the theme's ink and paper, with no grays and no shading. Items, badges and scenes use the three tones below. One light from the top left. Shapes, not strokes; outlines only where two forms meet. Each size has its own drawing where the ladder says it changes.</p>
<h3>The palette</h3>
${swatches()}
<h3>Light, tones and weights</h3>
${row([lightDial(), sphere(MATERIALS.canvas[0], "A form in three tones"), cloth(), strokeLadder()])}
</div>

<h2>2. The mark</h2>
<p>Today's mark, then the redraw in three refinements, each a small step from today. Refinement 1 is today's drawing in our paths and nothing else. Refinement 2 opens the eye a little and evens the grin's line. Refinement 3 adds a knot where the tails meet. Below 48 px every form is the same drawing reduced: the nostrils and lip go first, then the crease; the face, the eye and the grin are drawn thicker so they live at the size, and the keys move to whole pixels.</p>
<h3>Today and the redraw, overlaid at 256 px</h3>
<p class="legend">Left, today. Middle, the redraw. Right, the redraw with today's outline in red on top: the two lie within a quarter unit of each other everywhere (about 1 px at 512).</p>
${panel(false, `<div class="ov">${cell(today("light", { cut: "whole", size: 256 }), "Today")}${cell(mark("light", { cut: "whole", refine: 1, size: 256 }), "Redrawn, refinement 1")}${cell(overlay("light", { cut: "whole", refine: 1, size: 256 }), "Both, today in red")}</div><div class="ov">${cell(today("light", { cut: "head", size: 256 }), "Today")}${cell(mark("light", { cut: "head", refine: 2, size: 256 }), "Redrawn, refinement 2")}${cell(overlay("light", { cut: "head", refine: 2, size: 256 }), "Both, today in red")}</div>`)}
<h3>Every size, light</h3>
${markGrid("light")}
<h3>Every size, dark</h3>
${markGrid("dark")}
<h3>The small sizes in true pixels</h3>
<p class="legend">Drawn at 1x as a browser tab shows them, then enlarged six times. Today on the left of each pair, the redraw on the right.</p>
${zoomBlock("light")}
${zoomBlock("dark")}

<h2>3. The dark face</h2>
<p>The dark theme stays the site's rule: ink and paper swap. Built for dark means the eye's shapes, not a color. Swapped, today's sliver of an eye turns into a dark slit and the face looks blind. The redrawn eye keeps a ring of light ink inside the dark almond, with a dark pupil and a light catchlight, so the eye still looks out. Two values in both themes.</p>
${panel(true, row([cell(eyeClose("today", "dark"), "Today, swapped: a dark slit"), cell(eyeClose("ours", "dark"), "Redrawn, swapped: the eye built for dark"), cell(eyeClose("ours", "light"), "Redrawn, light")]))}
<h3>The mark and the round picture</h3>
<div class="grid2">
${panel(false, row([cell(await todayPicture("light", 128), "Today's picture"), cell(picture("light", { size: 128 }), "Redrawn picture"), cell(picture("light", { size: 64 }), "64 px"), cell(picture("light", { size: 32 }), "32 px")]))}
${panel(true, row([cell(await todayPicture("dark", 128), "Today's picture"), cell(picture("dark", { size: 128 }), "Redrawn picture"), cell(picture("dark", { size: 64 }), "64 px"), cell(picture("dark", { size: 32 }), "32 px")]))}
</div>
<h3>Measured contrast</h3>
<div class="tablewrap"><table><thead><tr><th>Theme</th><th>Pair</th><th>Contrast</th></tr></thead><tbody>${checks.tokens.map(tok).join("")}</tbody></table></div>

<h2>4. The parts</h2>
<p>Drawn once in art/parts and used by every piece. Each at three sizes, light and dark. The hand parts its fingers with gaps a full pixel wide when small, so it never turns into a blob. The keycap shows its top face set up and to the left, and its legend as a shape.</p>
${panel(false, row([96, 160, 256].map((s) => cell(eyeSheet(Ctx, L, s), `Eye, ${s} px`)).concat([24, 48, 120].map((s) => cell(handSvg(L, s), `Hand, ${s} px`))).concat([24, 48, 120].map((s) => cell(keycapSvg(L, s), `Keycap, ${s} px`)))))}
${panel(true, row([96, 160, 256].map((s) => cell(eyeSheet(Ctx, D, s), `Eye, ${s} px`)).concat([24, 48, 120].map((s) => cell(handSvg(D, s), `Hand, ${s} px`))).concat([24, 48, 120].map((s) => cell(keycapSvg(D, s), `Keycap, ${s} px`)))))}

<h2>5. Logo rules</h2>
<h3>Clear space</h3>
<p>Keep clear on every side a space of half the head's height. Nothing else enters it: no text, no edge, no other picture.</p>
${panel(false, `<div class="space"><div class="inner">${lockup(L, 64)}</div></div>`)}
<h3>Smallest sizes, by form</h3>
${panel(false, row([cell(mark("light", { cut: "head", refine: 2, size: 16 }), "Small mark, from 16 px"), cell(mark("light", { cut: "head", refine: 2, size: 32 }), "Head, from 32 px"), cell(mark("light", { cut: "whole", refine: 2, size: 48 }), "Whole mark, from 48 px"), cell(lockup(L, 24), "Lockup, from 24 px high")]))}
<p class="legend">The small mark is the head reduced for 16 to 31 px. The browser tab keeps today's choice, the whole mark reduced, until you decide (question 3). The name is set in Inter Bold; its cap height is 0.42 of the head's height.</p>
<h3>On light, on dark and on a busy picture</h3>
<div class="grid2">
${panel(false, lockup(L, 56))}
${panel(true, lockup(D, 56))}
<div class="photo" style="background-image:url(data:image/jpeg;base64,${bg1})"><div class="chip" style="background:rgba(255,255,255,.92)">${lockup(L, 48)}</div></div>
<div class="photo" style="background-image:url(data:image/jpeg;base64,${bg2})"><div class="chip" style="background:rgba(17,17,17,.92)">${lockup(D, 48)}</div></div>
</div>
<p class="legend">On a picture the lockup sits on a chip of the theme's paper at 92 percent, with the clear space inside the chip. The pictures are the site's own public domain backgrounds.</p>
<h3>Never</h3>
${panel(false, row([nev(stretched, "Never stretch it"), nev(recolored, "Never recolor it"), nev(outlined, "Never draw it as an outline"), nev(character, "Never put a person's character in its place")]))}
<h3>Seasonal logos</h3>
<p>A seasonal logo shows only on its own dates and goes back to the mark the day after. It keeps the mark whole: the same drawing, the same two values, with one thing added. The example: a striped winter scarf, December 1 to January 6.</p>
${panel(false, row([cell(scarf(L), "Winter scarf, light"), cell(mark("light", { cut: "whole", refine: 2, size: 160 }), "The mark, the rest of the year")]))}
${panel(true, row([cell(scarf(D), "Winter scarf, dark")]))}

<h2>6. The checks</h2>
<p>Run by art/check.mjs on refinement 2 at every size in both themes. Edge contrast is measured on the rendered pixels against the page and a card, the lowest one percent shown. Points: no point within 0.25 units of the next, no zero length segment, every fill closed. Change: the share of pixels that differ from today's mark at the same size; the head differs more because the redrawn head has its own outline under the jaw, where today's is cut from the whole drawing.</p>
<p class="${checks.pass ? "" : "rec"}">${checks.pass ? "Every check passes." : `Failures: ${checks.fails.length}.`}</p>
<div class="tablewrap"><table><thead><tr><th>Theme</th><th>Form</th><th>Size</th><th>Edge contrast</th><th>Points</th><th>Closest points</th><th>File</th><th>Change from today</th></tr></thead><tbody>${checks.marks.map(markRow).join("")}</tbody></table></div>
<h3>Pictures and parts</h3>
<div class="tablewrap"><table><thead><tr><th>Piece</th><th>Theme</th><th>Points</th><th>File</th><th>Budget</th></tr></thead><tbody>${[...checks.pictures.map((p) => [`Round picture, ${p.size} px`, p]), ...checks.parts.map((p) => [p.name, p])].map(([n, p]) => `<tr><td>${esc(n)}</td><td>${p.theme === "light" ? "Light" : "Dark"}</td><td class="num ${p.pts.pass ? "ok" : "bad"}">${p.pts.pass ? "Clean" : "See notes"}</td><td class="num ${p.bytes <= p.budget ? "ok" : "bad"}">${(p.bytes / 1024).toFixed(1)} KB</td><td class="num">${p.budget / 1024} KB</td></tr>`).join("")}</tbody></table></div>

<h2>7. Questions for you</h2>
<div class="q"><h3>1. Which refinement becomes the mark?</h3><p class="rec">I recommend refinement 2.</p><p>It is today's mark with the one weakness fixed: the eye reads as an eye at every size and in both themes. The knot in refinement 3 is a real change to the drawing; I would keep it for a later season if you like it.</p></div>
<div class="q"><h3>2. The eye in dark</h3><p class="rec">I recommend the eye built for dark as shown: a light ring inside the dark almond.</p><p>It keeps the site's rule and the two values, and the face no longer looks blind when ink and paper swap.</p></div>
<div class="q"><h3>3. The browser tab at 16 px</h3><p class="rec">I recommend keeping the whole mark, reduced, as today.</p><p>Its keyboard G is what people know in a tab, and it stays clear at 16 px with the keys on whole pixels. The head is the better choice for a person's picture and the lockup.</p></div>
<div class="q"><h3>4. The head alone</h3><p class="rec">I recommend the closed outline under the jaw shown here for the lockup and the app icon.</p><p>Today's head is cut from the whole drawing, so a piece of shoulder shows; the closed head reads as one shape and keeps the same face.</p></div>
<div class="q"><h3>5. Seasonal logos</h3><p class="rec">I recommend the rule as written, with the scarf as the first one.</p><p>One addition at a time, in ink and paper, only on its dates, so the mark is never in doubt.</p></div>
<div class="q"><h3>6. Anything to change?</h3><p>Tell me any curve, size or part that looks wrong to you and I will redraw it before anything goes live.</p></div>
</main>
<script>
(function(){var b=document.getElementById("themeBtn"),r=document.documentElement;function set(t){r.setAttribute("data-theme",t);b.textContent=t==="dark"?"Light page":"Dark page";try{localStorage.setItem("p0-theme",t)}catch(e){}}try{var s=localStorage.getItem("p0-theme");if(s)set(s)}catch(e){}b.addEventListener("click",function(){set(r.getAttribute("data-theme")==="dark"?"light":"dark")})})();
</script>
</body>
</html>`;
  writeFileSync(HERE + "board.html", html);
  console.log("board.html", (Buffer.byteLength(html) / 1024 / 1024).toFixed(2), "MB; checks", checks.pass ? "pass" : `fail ${checks.fails.length}`);

  // the full-page picture
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + HERE + "board.html");
  await p.waitForTimeout(800);
  await p.screenshot({ path: HERE + "board.png", fullPage: true });
  await b.close();
}
build();
