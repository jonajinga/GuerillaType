/* The phase 0b design page: two eyes and the keyboard, with a live
   customizer. One self-contained HTML file, art/phase0b/board.html, and a
   full-page picture of it, board.png. Run: node art/phase0b/board.mjs */

import { writeFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { theme, COLORWAYS } from "../tokens.mjs";
import { mark, today, SIZES } from "../phase0/mark.mjs";
import { todayG, fixedSmall, FIXED_KEYS, KEYS as TODAY_KEYS } from "../parts/keyboard.mjs";
import { snappedKeys } from "../phase0/small.mjs";
import { qwerty, widenBody, layoutFull } from "../parts/qwerty.mjs";
import { CW_ALL, CASES, CABLES, RESTS } from "../tokens.mjs";
import { coinSvg } from "../depot/draw.mjs";
import { Ctx } from "../parts/geom.mjs";
import { BODY } from "../parts/head.mjs";
import { path } from "../parts/geom.mjs";
import { FAR, FAR_IDS } from "../parts/fareye.mjs";
import { rasterize } from "../phase0/zoom.mjs";
import { runChecks0b, CW_IDS } from "./checks.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const PARTS = new URL("../parts/", import.meta.url).pathname;
const ART = new URL("../", import.meta.url).pathname;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const cell = (svg, label) => `<figure class="cell">${svg}<figcaption>${esc(label)}</figcaption></figure>`;
const panel = (dark, body) => `<div class="panel ${dark ? "panel--dark" : "panel--light"}">${body}</div>`;
const row = (cells) => `<div class="row">${cells.join("")}</div>`;
const crop = (svg, vb, w, h) => svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`).replace(/width="\d+" height="\d+"/, `width="${w}" height="${h}"`);

/* One drawing with another's outlines in red on top, same frame. */
const overlay = (under, over, size) => {
  const red = over.replace(/fill="#(?:111111|FFFFFF|EDEDED)"/g, 'fill="none" stroke="#E0302A" stroke-width=".22"').replace(/<svg /, '<svg style="position:absolute;left:0;top:0" ');
  return `<div style="position:relative;width:${size}px;height:${size}px">${under}${red}</div>`;
};

const P0 = await import("../../lib/og/picture.js");
const NAME = { L1: "L1: close", L2: "L2: an eye's width apart", L3: "L3: the left eye smaller" };
const KB = (o = {}) => todayG({ smallKeys: (sz) => (sz <= 32 ? fixedSmall(sz, snappedKeys(sz)) : null), ...o });
const QW = (o) => qwerty({ ...o });
/* The mark with an empty G: the base the customizer draws its keyboard on. */
const EMPTY = () => "";
const EMPTYW = Object.assign(() => "", { widen: widenBody });

async function build() {
  // ---- true pixels: the far eye at 16 and 24, with and without ----
  const zi = [];
  for (const th of ["light", "dark"]) for (const cut of ["head", "whole"]) for (const s of [16, 24]) {
    zi.push({ th, cut, s, label: `Refinement 2, ${s} px`, svg: mark(th, { cut, size: s }) });
    for (const far of FAR_IDS) zi.push({ th, cut, s, label: `${far} with, ${s} px`, svg: mark(th, { cut, size: s, far }) });
    zi.push({ th, cut, s, label: `L2 left out, ${s} px`, svg: mark(th, { cut, size: s, far: "L2", farSmall: false }) });
  }
  // the keyboard's ladder in true pixels
  const ki = [];
  for (const th of ["light", "dark"]) for (const cw of ["ink", "olive"]) for (const s of [16, 24, 32, 48]) ki.push({ th, cw, s, svg: mark(th, { cut: "whole", size: s, far: "L2", kb: KB({ colorway: cw }) }) });
  const bi = [];
  for (const th of ["light", "dark"]) for (const s2 of [16, 24, 32, 48]) for (const [label, bar] of [["Before", "today"], ["After", "smooth"]]) bi.push({ th, s: s2, label, svg: mark(th, { cut: "whole", size: s2, far: "L2", kb: KB({ bar }) }) });
  const bp = await rasterize(bi.map((z) => ({ svg: z.svg, bg: theme(z.th).ground })));
  const zp = await rasterize(zi.map((z) => ({ svg: z.svg, bg: theme(z.th).ground })));
  const kp = await rasterize(ki.map((z) => ({ svg: z.svg, bg: theme(z.th).ground })));
  const zoom = (items, pngs, pick, label) => items.map((z, i) => (pick(z) ? `<figure class="cell"><img alt="" src="data:image/png;base64,${pngs[i]}" style="width:${z.s * 5}px;height:${z.s * 5}px"><figcaption>${esc(label(z))}</figcaption></figure>` : "")).join("");

  const checks = await runChecks0b();

  // ---- the customizer's modules, carried in the page ----
  const SRC = {
    geom: readFileSync(PARTS + "geom.mjs", "utf8"), points: readFileSync(PARTS + "mark-points.mjs", "utf8"),
    legends: readFileSync(PARTS + "legends.mjs", "utf8"), tokens: readFileSync(ART + "tokens.mjs", "utf8"),
    hand: readFileSync(PARTS + "hand.mjs", "utf8"), keyboard: readFileSync(PARTS + "keyboard.mjs", "utf8"), qwerty: readFileSync(PARTS + "qwerty.mjs", "utf8"),
  };
  const BASE = { light: mark("light", { cut: "whole", size: 360, far: "L2", kb: EMPTY }), dark: mark("dark", { cut: "whole", size: 360, far: "L2", kb: EMPTY }), wlight: mark("light", { cut: "whole", size: 360, far: "L2", kb: EMPTYW }), wdark: mark("dark", { cut: "whole", size: 360, far: "L2", kb: EMPTYW }) };
  const json = (v) => JSON.stringify(v).replace(/<\//g, "<\\/");

  // ---- where each key moved: today's keys in red outline, the corrected
  // keys in ink, an arrow and the distance on each key that moved ----
  const moves = (() => {
    const t = theme("light");
    let body = mark("light", { cut: "whole", size: 640, far: "L2", kb: KB({}) });
    const px = (u) => (u * 4.5).toFixed(0);
    let marks = TODAY_KEYS.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".67" fill="none" stroke="#E0302A" stroke-width=".22" stroke-dasharray=".6 .4"/>`).join("");
    TODAY_KEYS.forEach(([x, y, w, h], i) => {
      const nx = FIXED_KEYS[i][0], d = x - nx;
      const cy = y + h + 0.9;
      marks += `<path d="M${(x + w).toFixed(2)},${cy} H${(nx + w + 0.5).toFixed(2)}" stroke="#E0302A" stroke-width=".25"/><path d="M${(nx + w + 0.5).toFixed(2)},${cy - 0.45} L${(nx + w).toFixed(2)},${cy} L${(nx + w + 0.5).toFixed(2)},${cy + 0.45}" fill="none" stroke="#E0302A" stroke-width=".25"/><text x="${(nx + w + 0.6).toFixed(2)}" y="${(cy + 1.55).toFixed(2)}" font-size="1.05" fill="#E0302A" font-family="Inter,system-ui,sans-serif" font-weight="600">${px(d)} px</text>`;
    });
    return crop(body.replace("</svg>", marks + "</svg>"), "20 30 46 42", 640, 584);
  })();
  // today's keys and case, as red lines over the new G board
  const todayLines = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="${size}" height="${size}" style="position:absolute;left:0;top:0"><g transform="matrix(.2222 0 0 .2222 -9 -8.889)" fill="none" stroke="#E0302A" stroke-width="1.6"><path d="${P0.MARK_KEYBOARD[0][2]}"/><path d="${P0.MARK_KEYBOARD[1][2]}"/>${P0.MARK_KEYS.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join("")}</g></svg>`;
  const gOverlay = (th) => `<div style="position:relative;width:256px;height:256px">${mark(th, { cut: "whole", size: 256, far: "L2", kb: KB({}) })}${todayLines(256)}</div>`;
  const P16 = 0;
  // ---- the full keyboard: an add-on alone (the board, at 96 px) and on the picture ----
  const alone = (th, o) => {
    const t = theme(th), c = new Ctx("al"), ppu = 96 / 86;
    const body = QW(o)(c, t, ppu);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 44 86 46" width="96" height="51" aria-hidden="true" style="background:${t.ground};border-radius:6px">${c.defs.length ? `<defs>${c.defs.join("")}</defs>` : ""}${body}</svg>`;
  };
  const ADDONS = [
    ...CW_ALL.map((cw) => ["Keycap set", COLORWAYS[cw].name, { colorway: cw }]),
    ...Object.entries(CASES).map(([k, c]) => ["Case", c.name, { colorway: "retro", case: k }]),
    ...Object.keys(CABLES).slice(0, 3).map((k) => ["Coiled cable, aviator connector", k[0].toUpperCase() + k.slice(1), { colorway: "white", cable: k }]),
    ...Object.entries(RESTS).map(([k, c]) => ["Wrist rest", c.name, { colorway: "white", rest: k }]),
    ...[["gorilla", "The mark's head"], ["banana", "A banana"], ["coin", "A GuerillaCoin"], ["leaf", "A jungle leaf"]].map(([k, n]) => ["Artisan key", n, { colorway: "navy", artisan: k }]),
    ["Legends", "On", { colorway: "olive", legends: true }], ["Legends", "Off", { colorway: "olive", legends: false }],
    ["Layout", "60 percent", { colorway: "carbon", layout: "60" }], ["Layout", "75 percent", { colorway: "carbon", layout: "75" }],
  ];
  const addonRow = (th) => ADDONS.map(([kind, name, o]) => `<figure class="cell addon"><div class="addon-pair">${alone(th, o)}${mark(th, { cut: "whole", size: 256, far: "L2", kb: QW(o) })}</div><figcaption>${esc(kind)}: ${esc(name)}</figcaption></figure>`).join("");
  const HERO = { case: "walnut", cable: "red", rest: "walnut", colorway: "retro", artisan: "banana" };
  const depotCard = (th) => `<div class="depot-card ${th === "dark" ? "panel--dark" : "panel--light"}"><div class="depot-pic">${mark(th, { cut: "whole", size: 200, far: "L2", kb: QW(HERO) })}</div><div class="depot-body"><div class="depot-grade">Unique</div><div class="depot-name">Full keyboard</div><div class="depot-desc">A full keyboard in your gorilla, every key in its place. Choose its keys, its case, a cable, a wrist rest and an artisan key.</div><div class="depot-price">${coinSvg(22)}<span>Price to come</span></div></div></div>`;

  const cwRow = (th, size) => CW_IDS.map((cw) => cell(mark(th, { cut: "whole", size, far: "L2", kb: KB({ colorway: cw, legends: cw !== "ink", artisan: cw === "navy" ? "gorilla" : cw === "retro" ? "banana" : null }) }), `${COLORWAYS[cw].name}, ${size} px`)).join("");

  const fmt = (n) => n.toFixed(1);
  const okc = (b) => (b ? "ok" : "bad");
  const L = theme("light"), D = theme("dark");

  const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Two eyes, keyboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap">
<style>
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#5C5C5C;--rule:#DEDEDB;--ok:#1F7A3A;--bad:#B3261E;color-scheme:light}
[data-theme="dark"]{--bg:#111111;--card:#1A1A1A;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E;--ok:#6FCF8A;--bad:#FF8A80;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:32px 16px 80px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
h1{font-size:32px;margin:0 0 6px;letter-spacing:-.01em}
h2{font-size:22px;margin:48px 0 6px;letter-spacing:-.01em}
h3{font-size:15px;margin:24px 0 8px}
p{margin:6px 0 12px;max-width:78ch}
.lede,.legend{color:var(--muted)}
.legend{font-size:13px}
button.theme{font:inherit;background:var(--card);color:var(--text);border:1px solid var(--rule);border-radius:8px;padding:8px 14px;cursor:pointer}
.card{background:var(--card);border-radius:12px;padding:20px}
.panel{border-radius:12px;padding:18px;margin:10px 0;overflow-x:auto}
.panel--light{background:#FFFFFF;color:#111111}
.panel--dark{background:#111111;color:#EDEDED}
.row{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-end}
.cell{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}
.cell figcaption{font-size:12px;opacity:.75;white-space:nowrap}
.cell svg,.cell img{display:block}
.cell img{image-rendering:pixelated;border:1px solid rgba(128,128,128,.35)}
.anat{display:grid;grid-template-columns:minmax(0,560px) 1fr;gap:20px;align-items:start}
.anat ol{margin:0;padding-left:22px;font-size:14px}
.anat li{margin:4px 0}
table{border-collapse:collapse;width:100%;font-size:13px;background:var(--card)}
th,td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--rule);white-space:nowrap}
th{font-weight:600;color:var(--muted)}
td.ok{color:var(--ok)} td.bad{color:var(--bad);font-weight:600}
.tablewrap{overflow-x:auto;border-radius:12px;margin:8px 0}
.q{background:var(--card);border-radius:12px;padding:16px 20px;margin:12px 0}
.q h3{margin:0 0 6px}.q p{margin:4px 0}.rec{font-weight:600}
.cz{display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:start}
.cz form{background:var(--card);border-radius:12px;padding:16px;display:grid;gap:10px}
.cz label{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px}
.cz select,.cz input[type=range]{font:inherit;max-width:160px}
.cz input[type=color]{width:56px;height:30px;border:1px solid var(--rule);border-radius:6px;background:none;padding:2px}
.cz fieldset{border:0;padding:0;margin:0;display:flex;gap:12px;font-size:14px;flex-wrap:wrap}
.cz legend{font-weight:600;margin-bottom:4px}
.stage{display:flex;gap:20px;align-items:flex-end;flex-wrap:wrap;border-radius:12px;padding:18px}
.stack{position:relative}
.stack svg{display:block}
.stack svg+svg{position:absolute;left:0;top:0}
.depot-card{border-radius:12px;padding:16px;display:flex;gap:16px;align-items:center}
.depot-pic{flex:none}.depot-body{display:grid;gap:6px}
.depot-grade{font-size:12px;font-weight:600;color:#A27A0C}
.depot-name{font-size:20px;font-weight:700}
.depot-desc{font-size:14px;opacity:.8;max-width:34ch}
.depot-price{display:flex;align-items:center;gap:8px;font-weight:600}
.addon-pair{display:flex;align-items:flex-end;gap:8px}
.addon figcaption{white-space:normal;max-width:360px;text-align:center}
@media (max-width:760px){.anat,.cz{grid-template-columns:1fr}.depot-card{flex-direction:column}}
</style>
</head>
<body>
<main>
<header>
<div>
<h1>Two eyes and the keyboard</h1>
<p class="lede">The approved mark, refinement 2, with a second eye inside the face in three versions, today's G keyboard with its keys inside the case, and a full keyboard for a person's picture, made their own with add-ons.</p>
</div>
<button class="theme" type="button" id="themeBtn">Dark page</button>
</header>

<h2>1. Two eyes</h2>
<p>A gorilla looking at us at a slight angle: both eyes under the one brow, on one line, about an eye's width apart, the nose below and between them, the far eye a little smaller. So the second eye goes to the left of today's eye as you see the mark, toward the ear, inside the face: in the ink band between the brow and the muzzle, where today's eye sits. The cheek's paper top comes down a little to give it room; nothing else moves. The versions differ only in spacing and size. L1 sets the eyes close. L2 sets them an eye's width apart, with today's eye a fifth of a unit to the right. L3 is L2 with the left eye smaller. In dark both eyes keep a light iris in the dark almond.</p>
<h3>Each version beside refinement 2, and overlaid on it</h3>
<p class="legend">In each pair the right one carries refinement 2's outlines in red: where red and black part, the version changed the drawing.</p>
${panel(false, row([cell(mark("light", { cut: "head", size: 220 }), "Refinement 2"), ...FAR_IDS.flatMap((v) => [cell(mark("light", { cut: "head", size: 220, far: v }), NAME[v]), cell(overlay(mark("light", { cut: "head", size: 220, far: v }), mark("light", { cut: "head", size: 220 }), 220), `${v} over refinement 2`)])]))}
<h3>The eyes up close</h3>
${panel(false, row([cell(crop(mark("light", { cut: "head", size: 400 }), "68 17 18 13.5", 240, 180), "Refinement 2"), ...FAR_IDS.map((v) => cell(crop(mark("light", { cut: "head", size: 400, far: v }), "68 17 18 13.5", 240, 180), NAME[v]))]))}
${panel(true, row([cell(crop(mark("dark", { cut: "head", size: 400 }), "68 17 18 13.5", 240, 180), "Refinement 2"), ...FAR_IDS.map((v) => cell(crop(mark("dark", { cut: "head", size: 400, far: v }), "68 17 18 13.5", 240, 180), NAME[v]))]))}
<h3>Every size, light and dark</h3>
${["light", "dark"].map((th) => panel(th === "dark", [null, ...FAR_IDS].map((v) => `<div class="row" style="margin:8px 0">${SIZES.slice().reverse().map((sz) => cell(mark(th, { cut: "head", size: sz, far: v }), `${v || "Ref. 2"}, ${sz}`)).join("")}</div>`).join(""))).join("")}
<h3>On the whole mark</h3>
${["light", "dark"].map((th) => panel(th === "dark", row([null, ...FAR_IDS].flatMap((v) => [256, 96, 48].map((sz) => cell(mark(th, { cut: "whole", size: sz, far: v }), `${v || "Refinement 2"}, ${sz} px`)))))).join("")}
<h3>At 16 and 24 px: with the far eye, or left out</h3>
<p class="legend">True pixels, enlarged five times. Grown to a pixel the far eye can stay; the last of each row leaves it out.</p>
${["light", "dark"].map((th) => panel(th === "dark", ["head", "whole"].map((cut) => `<div class="row" style="margin:8px 0">${zoom(zi, zp, (z) => z.th === th && z.cut === cut, (z) => z.label)}</div>`).join(""))).join("")}

<h2>2. The keyboard: today's G, its keys inside the case</h2>
<p>The logo keeps today's G board exactly as drawn today, with one change: the keys move left so every key sits fully inside the keyboard. Measured on today's 512 px drawing, the top right key cleared the G's curve by only 2.5 px, and the third row's right key ran 5 px into the G's bar. All ten keys move left 17 px together. That makes every margin even: 11 px from the case's left edge, from the top right key to the curve and to the bar, the same as the gap between keys. The third row's right key moves 2 px more, so its gap to its neighbor is 11 px too and it clears the bar. Nothing else changes. At 24 and 32 px the small sizes' keys move one pixel left. At 16 px a pixel would push the left keys over the case's edge, so they stay and the one top key that crossed the curve is left out.</p>
<h3>The G's bar, smoothed</h3>
<p>Today the case is one shape and the bar a black box laid over it. That leaves a squared joint where the G's curve comes down onto the bar, with a sliver of case beside it, and a square corner where the case's right edge meets the bar's underside. Now the case is one shape with the bar cut into it, as a letter G's crossbar. The curve rounds into the bar's top, the bar's inner end has round corners like a key's, and its underside runs into the case's right edge round a soft corner. The bar keeps its place and size, and the fur shows through it as before.</p>
<div class="grid2">${panel(false, row([cell(crop(mark("light", { cut: "whole", size: 1400, far: "L2", kb: KB({ bar: "today" }) }), "44 30 30 30", 300, 300), "Before"), cell(crop(mark("light", { cut: "whole", size: 1400, far: "L2", kb: KB({}) }), "44 30 30 30", 300, 300), "After")]))}${panel(false, row([cell(crop(mark("light", { cut: "whole", size: 1400, far: "L2", kb: KB({ colorway: "retro", bar: "today" }) }), "44 30 30 30", 300, 300), "Retro beige, before"), cell(crop(mark("light", { cut: "whole", size: 1400, far: "L2", kb: KB({ colorway: "retro" }) }), "44 30 30 30", 300, 300), "Retro beige, after")]))}</div>
<h3>Before and after at 256 px, in every colorway</h3>
${["light", "dark"].map((th) => panel(th === "dark", `<div class="row">${CW_IDS.map((cw) => `<div class="row" style="gap:6px">${cell(mark(th, { cut: "whole", size: 256, far: "L2", kb: KB({ colorway: cw, bar: "today" }) }), `${COLORWAYS[cw].name}, before`)}${cell(mark(th, { cut: "whole", size: 256, far: "L2", kb: KB({ colorway: cw }) }), `${COLORWAYS[cw].name}, after`)}</div>`).join("")}</div>`)).join("")}
<h3>The bar at small sizes, true pixels</h3>
${["light", "dark"].map((th) => panel(th === "dark", row([zoom(bi, bp, (z) => z.th === th, (z) => `${z.label}, ${z.s} px`)]))).join("")}
<h3>Today's G beside the corrected one</h3>
${["light", "dark"].map((th) => panel(th === "dark", row([cell(mark(th, { cut: "whole", size: 256, far: "L2" }), "Today's G"), cell(mark(th, { cut: "whole", size: 256, far: "L2", kb: KB({}) }), "Corrected"), cell(gOverlay(th), "Corrected, today's keys in red")]))).join("")}
<h3>Where each key moved, at 256 px</h3>
<p class="legend">Today's keys as red dashed outlines, the corrected keys in ink; each arrow shows a key's move and its length on the 512 px drawing.</p>
${panel(false, moves)}
<h3>Every size</h3>
${["light", "dark"].map((th) => panel(th === "dark", `<div class="row">${SIZES.slice().reverse().map((sz) => cell(mark(th, { cut: "whole", size: sz, far: "L2" }), `Today, ${sz}`)).join("")}</div><div class="row" style="margin-top:12px">${SIZES.slice().reverse().map((sz) => cell(mark(th, { cut: "whole", size: sz, far: "L2", kb: KB({}) }), `Corrected, ${sz}`)).join("")}</div>`)).join("")}
<p class="legend">True pixels, enlarged five times: the corrected G in ink and paper and in the olive colorway.</p>
${["light", "dark"].map((th) => panel(th === "dark", row([zoom(ki, kp, (z) => z.th === th, (z) => `${COLORWAYS[z.cw].name}, ${z.s} px`)]))).join("")}
<h3>Six colorways on the corrected G, for a person's picture</h3>
${["light", "dark"].map((th) => panel(th === "dark", `<div class="row">${cwRow(th, 256)}</div><div class="row" style="margin-top:12px">${cwRow(th, 96)}</div><div class="row" style="margin-top:12px">${cwRow(th, 48)}</div>`)).join("")}

<h2>3. The full keyboard, for your picture</h2>
<p>The full QWERTY becomes a Supply Depot item: bought with GuerillaCoin and made your own with add-ons. It needs a little more room than the G, so a gorilla wearing it is widened a little, its back one smooth curve into the head, and the keyboard fills the body from the chin to the legs. Every key of a real 60 percent (61 keys) or 75 percent (82 keys) board is in its place. The gorilla stays ink and paper; the keyboard and its add-ons keep their materials' colors. At 48 px the cable drops out, and at 32 px and below the wrist rest drops out too and the keys become rows.</p>
<h3>The item, as the Depot would show it</h3>
<div class="grid2">${depotCard("light")}${depotCard("dark")}</div>
<h3>The picture wearing it</h3>
${["light", "dark"].map((th) => panel(th === "dark", row([cell(mark(th, { cut: "whole", size: 256, far: "L2", kb: QW(HERO) }), "Walnut, retro keys, red cable, walnut rest"), cell(mark(th, { cut: "whole", size: 256, far: "L2", kb: QW({ case: "silver", cable: "teal", rest: "leather", colorway: "carbon", artisan: "leaf", layout: "75" }) }), "Silver, carbon keys, teal cable, leather rest"), cell(mark(th, { cut: "whole", size: 96, far: "L2", kb: QW(HERO) }), "96 px"), cell(mark(th, { cut: "whole", size: 48, far: "L2", kb: QW(HERO) }), "48 px"), cell(mark(th, { cut: "whole", size: 32, far: "L2", kb: QW(HERO) }), "32 px")]))).join("")}
<h3>The wooden case's dovetails, up close</h3>
${panel(false, row([cell(crop(mark("light", { cut: "whole", size: 1200, far: "L2", kb: QW({ case: "walnut", colorway: "retro" }) }), "10 62 16 16", 240, 240), "Lower left corner"), cell(crop(mark("light", { cut: "whole", size: 1200, far: "L2", kb: QW({ case: "walnut", colorway: "retro" }) }), "10 46 16 16", 240, 240), "Upper left corner"), cell(crop(mark("light", { cut: "whole", size: 1200, far: "L2", kb: QW({ case: "walnut", colorway: "retro", cable: "red" }) }), "0 50 16 36", 107, 240), "The cable and its aviator connector")]))}
<h3>The add-ons, each alone at 96 px and on the picture at 256 px</h3>
${panel(false, `<div class="row">${addonRow("light")}</div>`)}
${panel(true, `<div class="row">${addonRow("dark")}</div>`)}

<h2>4. Try it</h2>
<p>Choose the G board or the full keyboard, then change anything: the keyboard is drawn again in the mark, at three sizes, by the same code that draws the board above. The case material, cable, wrist rest and layout are for the full keyboard.</p>
<div class="cz">
<form id="cz" autocomplete="off">
<fieldset><legend>Keyboard</legend><label style="gap:6px"><input type="radio" name="kind" value="g" checked> The G board</label><label style="gap:6px"><input type="radio" name="kind" value="full"> The full keyboard</label></fieldset>
<fieldset><legend>Layout</legend><label style="gap:6px"><input type="radio" name="layout" value="60" checked> 60 percent</label><label style="gap:6px"><input type="radio" name="layout" value="75"> 75 percent</label></fieldset>
<label>Keycap set<select name="preset">${CW_ALL.map((c) => `<option value="${c}"${c === "retro" ? " selected" : ""}>${esc(COLORWAYS[c].name)}</option>`).join("")}<option value="custom">Your own</option></select></label>
<label>Case<input type="color" name="case"></label>
<label>Letter keys<input type="color" name="alphas"></label>
<label>Modifier keys<input type="color" name="mods"></label>
<label>Accent keys<input type="color" name="accent"></label>
<label>Legends<input type="color" name="legend"></label>
<label>Show legends<input type="checkbox" name="legends" checked></label>
<label>Artisan key<select name="artisan"><option value="">None</option><option value="gorilla">The mark's head</option><option value="banana">A banana</option><option value="coin">A GuerillaCoin</option><option value="leaf">A jungle leaf</option></select></label>
<label>Case material<select name="material"><option value="">The keycap set's</option>${Object.entries(CASES).map(([k, c]) => `<option value="${k}">${esc(c.name)}</option>`).join("")}</select></label>
<label>Coiled cable<select name="cable"><option value="">None</option>${Object.keys(CABLES).map((k) => `<option value="${k}">${k[0].toUpperCase() + k.slice(1)}</option>`).join("")}</select></label>
<label>Wrist rest<select name="rest"><option value="">None</option>${Object.entries(RESTS).map(([k, c]) => `<option value="${k}">${esc(c.name)}</option>`).join("")}</select></label>
<label>Stand angle<input type="range" name="stand" min="0" max="12" step="1" value="4"></label>
<fieldset><legend>Theme</legend><label style="gap:6px"><input type="radio" name="th" value="light" checked> Light</label><label style="gap:6px"><input type="radio" name="th" value="dark"> Dark</label></fieldset>
</form>
<div><div class="stage" id="stage"></div><p class="legend" id="czNote"></p></div>
</div>

<h2>5. The checks</h2>
<p>Run by art/phase0b/checks.mjs with art/check.mjs's measures. ${checks.pass ? "Every check passes." : `Failures: ${checks.fails.length}.`}</p>
<h3>Both eyes under the brow, on one line, the nose below and between them</h3>
<div class="tablewrap"><table><thead><tr><th>Version</th><th>Today's eye's line</th><th>Second eye's line</th><th>Space between</th><th>A pair, the nose between</th></tr></thead><tbody>${checks.line.map((l) => `<tr><td>${l.far}</td><td>${fmt(l.near)}</td><td>${fmt(l.farY)}</td><td>${fmt(l.gap)} units</td><td class="${okc(l.ok)}">${l.ok ? "Yes" : "No"}</td></tr>`).join("")}</tbody></table></div>
<h3>Two eyes: edge contrast, points, file size and change from refinement 2</h3>
<div class="tablewrap"><table><thead><tr><th>Version</th><th>Theme</th><th>Form</th><th>Size</th><th>Far eye</th><th>Edge contrast</th><th>Points</th><th>File</th><th>Change from refinement 2</th></tr></thead><tbody>${checks.eyes.map((e) => `<tr><td>${e.far}</td><td>${e.theme === "light" ? "Light" : "Dark"}</td><td>${e.cut === "head" ? "Head" : "Whole mark"}</td><td>${e.size} px</td><td>${e.drawn ? `${fmt(e.farPx)} px wide` : "Left out"}</td><td class="${okc(e.edge >= 3)}">${fmt(e.edge)} to 1</td><td class="${okc(e.pts.pass)}">${e.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(e.bytes <= 8192)}">${fmt(e.bytes / 1024)} KB</td><td>${(e.changed * 100).toFixed(1)} percent</td></tr>`).join("")}</tbody></table></div>
<h3>Every key of the corrected G inside the case, the bar smoothed, at every size</h3>
<p class="legend">Clearance is measured from each key to the smoothed G's outline, its bar included. The bar is ${checks.barPx.map((b) => `${fmt(b.px)} px tall at ${b.size} px`).join(", ")}: at least a pixel at every size.</p>
<div class="tablewrap"><table><thead><tr><th>Size</th><th>Keys</th><th>Least clearance, today</th><th>Least clearance, corrected</th><th>Inside</th></tr></thead><tbody>${checks.gFit.map((g) => `<tr><td>${g.size}</td><td>${g.n}</td><td class="${okc(g.today >= 0)}">${fmt(g.today)} px</td><td class="${okc(g.fixed >= 0)}">${fmt(g.fixed)} px</td><td class="${okc(g.fixed >= 0)}">${g.fixed >= 0 ? "Yes" : "No"}</td></tr>`).join("")}</tbody></table></div>
<h3>Legends against their keys</h3>
<div class="tablewrap"><table><thead><tr><th>Keycap set</th><th>Theme</th><th>Letter keys</th><th>Modifiers</th><th>Accents</th></tr></thead><tbody>${CW_ALL.flatMap((cw) => ["light", "dark"].map((th) => { const l = (k) => checks.legends.find((x) => x.cw === cw && x.theme === th && x.kind === k).ratio; return `<tr><td>${esc(COLORWAYS[cw].name)}</td><td>${th === "light" ? "Light" : "Dark"}</td>${["a", "m", "x"].map((k) => `<td class="${okc(l(k) >= 3)}">${fmt(l(k))} to 1</td>`).join("")}</tr>`; })).join("")}</tbody></table></div>
<h3>The corrected G in the mark: edge contrast, points and file size</h3>
<div class="tablewrap"><table><thead><tr><th>Keycap set</th><th>Theme</th><th>Size</th><th>Edge contrast</th><th>Points</th><th>File</th><th>Budget</th></tr></thead><tbody>${checks.kbMarks.map((m) => `<tr><td>${esc(COLORWAYS[m.cw].name)}</td><td>${m.theme === "light" ? "Light" : "Dark"}</td><td>${m.size} px</td><td class="${okc(m.edge >= 3)}">${fmt(m.edge)} to 1</td><td class="${okc(m.pts.pass)}">${m.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(m.bytes <= m.budget)}">${fmt(m.bytes / 1024)} KB</td><td>${m.budget / 1024} KB</td></tr>`).join("")}</tbody></table></div>
<h3>The corrected G: nothing turns to mush</h3>
<div class="tablewrap"><table><thead><tr><th>Size</th><th>Drawn as</th><th>Smallest key or row</th><th>Smallest gap</th></tr></thead><tbody>${checks.mush.map((m) => `<tr><td>${m.size} px</td><td>${m.what}</td><td class="${okc(m.minItem >= 0.99)}">${fmt(m.minItem)} px</td><td class="${okc(m.minGap >= 0.99)}">${fmt(m.minGap)} px</td></tr>`).join("")}</tbody></table></div>
<h3>The full keyboard with its add-ons: edge contrast, points and file size</h3>
<div class="tablewrap"><table><thead><tr><th>Add-ons</th><th>Theme</th><th>Size</th><th>Edge contrast</th><th>Points</th><th>File</th><th>Budget</th></tr></thead><tbody>${checks.depot.map((m) => `<tr><td>${esc(m.name)}</td><td>${m.theme === "light" ? "Light" : "Dark"}</td><td>${m.size} px</td><td class="${okc(m.edge >= 3)}">${fmt(m.edge)} to 1</td><td class="${okc(m.pts.pass)}">${m.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(m.bytes <= m.budget)}">${fmt(m.bytes / 1024)} KB</td><td>${m.budget / 1024} KB</td></tr>`).join("")}</tbody></table></div>
<h3>The full keyboard: nothing turns to mush</h3>
<div class="tablewrap"><table><thead><tr><th>Layout</th><th>Size</th><th>Drawn as</th><th>Smallest key or row</th><th>Smallest gap</th></tr></thead><tbody>${checks.depotMush.map((m) => `<tr><td>${m.layout} percent</td><td>${m.size} px</td><td>${esc(m.what)}</td><td class="${okc(m.minItem >= 0.99)}">${fmt(m.minItem)} px</td><td class="${okc(m.minGap >= 0.99)}">${fmt(m.minGap)} px</td></tr>`).join("")}</tbody></table></div>

<h2>6. Questions for you</h2>
<div class="q"><h3>1. Which second eye?</h3><p class="rec">I recommend L2.</p><p>The eyes sit an eye's width apart under the one brow, with the nose between them, and the face reads as a gorilla looking at us. L1 sets them so close they start to read as one shape at 48 px. L3's smaller left eye turns the face a little more, which you may like, but at 96 px and below it reads as a squint.</p></div>
<div class="q"><h3>2. The second eye at 16 and 24 px</h3><p class="rec">I recommend leaving it out at 16 and 24 px.</p><p>At those sizes both eyes merge into the brow's shadow; one eye keeps the face clear, as you approved it.</p></div>
<div class="q"><h3>3. The logo's keyboard</h3><p class="rec">I recommend the corrected G as shown.</p><p>It is today's G, every key moved left the least that puts it inside the case with an even 11 px margin; nothing else changes.</p></div>
<div class="q"><h3>4. The G board on a person's picture</h3><p class="rec">I recommend the six keycap sets here, free like the bandanas, with legends and an artisan key.</p><p>The colors sit on the same G, so every picture still carries the mark's keyboard.</p></div>
<div class="q"><h3>5. The full keyboard in the Depot</h3><p class="rec">I recommend it as a Unique item, with the add-ons sold or earned separately: keycap sets, case materials, a coiled cable, a wrist rest and artisan keys.</p><p>You set the price. A full keyboard with every add-on at 256 px is about 24 KB; I recommend a 24 KB budget for it at 192 px and up.</p></div>
<div class="q"><h3>6. The artisan keys and the stand angle</h3><p class="rec">I recommend the mark's head, the banana, the GuerillaCoin and the jungle leaf as the first artisan keys, and a stand angle of 4.</p><p>Each reads from 192 px; 4 shows the keycaps' front walls without tipping the board.</p></div>
<div class="q"><h3>7. Anything to change?</h3><p>Tell me any key, color or curve that looks wrong to you and I will redraw it before anything goes live.</p></div>
</main>
<script>
(function(){var b=document.getElementById("themeBtn"),r=document.documentElement;function set(t){r.setAttribute("data-theme",t);b.textContent=t==="dark"?"Light page":"Dark page";try{localStorage.setItem("p0b-theme",t)}catch(e){}}try{var s=localStorage.getItem("p0b-theme");if(s)set(s)}catch(e){}b.addEventListener("click",function(){set(r.getAttribute("data-theme")==="dark"?"light":"dark")})})();
</script>
<script type="module">
const SRC = ${json(SRC)};
const BASE = ${json(BASE)};
const url = (code) => URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
const g = url(SRC.geom), mp = url(SRC.points), tk = url(SRC.tokens), lg = url(SRC.legends);
const rel = (code) => code.replaceAll('"./geom.mjs"', JSON.stringify(g)).replaceAll('"./mark-points.mjs"', JSON.stringify(mp)).replaceAll('"./legends.mjs"', JSON.stringify(lg)).replaceAll('"../tokens.mjs"', JSON.stringify(tk));
const hd = url(rel(SRC.hand)), qw = url(rel(SRC.qwerty));
const kbu = url(rel(SRC.keyboard).replaceAll('"./hand.mjs"', JSON.stringify(hd)).replaceAll('"./qwerty.mjs"', JSON.stringify(qw)));
const [K, Q, G, T] = await Promise.all([import(kbu), import(qw), import(g), import(tk)]);
const form = document.getElementById("cz"), stage = document.getElementById("stage"), note = document.getElementById("czNote");
const colorFields = ["case", "alphas", "mods", "accent", "legend"];
function fillFrom(preset) {
  const c = T.COLORWAYS[preset] && T.COLORWAYS[preset].colors;
  const ink = { case: "#FFFFFF", alphas: "#111111", mods: "#111111", accent: "#111111", legend: "#FFFFFF" };
  for (const k of colorFields) form.elements[k].value = (c ? c[k] : ink[k]).toLowerCase();
}
function draw() {
  const f = form.elements, th = f.th.value, t = T.theme(th);
  const preset = f.preset.value;
  const colorway = preset === "custom" ? Object.fromEntries(colorFields.map((k) => [k, f[k].value.toUpperCase()])) : preset;
  const full = f.kind.value === "full";
  for (const n of ["material", "cable", "rest"]) f[n].disabled = !full;
  for (const el of f.layout) el.disabled = !full;
  const opts = full
    ? { layout: f.layout.value, colorway, legends: f.legends.checked, artisan: f.artisan.value || null, stand: +f.stand.value, case: f.material.value || null, cable: f.cable.value || null, rest: f.rest.value || null }
    : { colorway, legends: f.legends.checked, artisan: f.artisan.value || null, stand: +f.stand.value };
  const draw1 = (size) => {
    const ctx = new G.Ctx("cz" + size);
    const body = (full ? Q.qwerty(opts) : K.todayG(opts))(ctx, t, size / 96);
    const kb = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="' + size + '" height="' + size + '">' + (ctx.defs.length ? "<defs>" + ctx.defs.join("") + "</defs>" : "") + body + "</svg>";
    const base = BASE[(full ? "w" : "") + th].replace(/width="360" height="360"/, 'width="' + size + '" height="' + size + '"');
    return '<div class="stack">' + base + kb + "</div>";
  };
  stage.style.background = t.ground;
  stage.innerHTML = draw1(360) + draw1(96) + draw1(48);
  note.textContent = (full ? "The full keyboard, " + f.layout.value + " percent, " : "The G board, ") + (preset === "custom" ? "your own colors" : T.COLORWAYS[preset].name) + ", stand angle " + f.stand.value + ".";
}
form.addEventListener("input", (e) => {
  if (e.target.name === "preset") fillFrom(e.target.value);
  else if (colorFields.includes(e.target.name)) form.elements.preset.value = "custom";
  draw();
});
fillFrom("retro");
draw();
</script>
</body>
</html>`;
  writeFileSync(HERE + "board.html", html);
  console.log("board.html", (Buffer.byteLength(html) / 1024 / 1024).toFixed(2), "MB; checks", checks.pass ? "pass" : `fail ${checks.fails.length}`);
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto("file://" + HERE + "board.html");
  await p.waitForTimeout(1500);
  console.log("customizer drew:", await p.locator("#stage svg").count(), "svgs; errors:", errors.length ? errors : "none");
  await p.screenshot({ path: HERE + "board.png", fullPage: true });
  await b.close();
}
build();
