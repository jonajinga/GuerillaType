// Builds preview.html from draw.mjs and shoots preview.png with Playwright.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { RANKS, insigniaSvg, patchSvg, BRASS, STYLE } from "./draw.mjs";
import { markSvg } from "/home/user/GuerillaType/lib/og/picture.js";

const OUT = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const zoom = process.argv[2] === "zoom";

const THEMES = [
  { id: "light", label: "Light paper", paper: "#FFFFFF", ink: "#111111", muted: "#5C5C5C", panel: "#F4F4F3" },
  { id: "dark", label: "Dark paper", paper: "#111111", ink: "#EDEDED", muted: "#9B9B9B", panel: "#1B1B1B" },
];
const byId = (id) => RANKS.find((r) => r.id === id);

const LINES = [
  ["recruit", "QuietOtter215"],
  ["scout", "BrassKestrel482"],
  ["field-commander", "CopperLynx907"],
];
const PICS = [
  { rank: "lookout", face: "grin", band: "teal", name: "MossHeron117" },
  { rank: "marksman", face: "determined", band: "own", name: "IronFinch630" },
  { rank: "legend", face: "proud", band: "red", name: "AmberBison044" },
];

function picture(p, size) {
  const r = byId(p.rank);
  const pw = Math.round(size * 0.42);
  return `<span class="pic" style="width:${size}px;height:${size}px">${markSvg({ cut: "head", face: p.face, band: p.band, size, ink: "var(--ink)", paper: "var(--panel)", idSeed: p.name + size })}`
    + `<span class="patch" style="width:${pw}px;left:${-Math.round(size * 0.04)}px;bottom:${-Math.round(size * 0.04)}px">${patchSvg(r, { width: pw, inline: true })}</span></span>`;
}

function panel(t) {
  const big = RANKS.map((r) => `<figure><div class="b48">${insigniaSvg(r, { size: 48, inline: true })}</div><div class="b16">${insigniaSvg(r, { size: 16, inline: true })}</div><figcaption><b>${r.name}</b><span>${r.n}. Levels ${r.levels}</span></figcaption></figure>`).join("");
  const lines = LINES.map(([id, cn]) => { const r = byId(id); return `<li>${insigniaSvg(r, { size: 16, inline: true })}<span><span class="rk">${r.name}</span> ${cn}</span><em>${[71, 38, 118][LINES.findIndex((x) => x[0] === id)]} wpm</em></li>`; }).join("");
  const strip = RANKS.map((r) => insigniaSvg(r, { size: 16, inline: true })).join("");
  const pics = PICS.map((p) => `<div class="mem">${picture(p, 96)}${picture(p, 48)}<div class="cap"><b>${byId(p.rank).name}</b> ${p.name}</div></div>`).join("");
  return `<section class="theme" style="--paper:${t.paper};--ink:${t.ink};--muted:${t.muted};--panel:${t.panel}">
  <h2>${t.label}</h2>
  <div class="grid">${big}</div>
  <h3>All twelve at 16 px, low to high</h3>
  <div class="strip">${strip}</div>
  <h3>Beside a codename</h3>
  <ul class="lines">${lines}</ul>
  <h3>The patch on a member's picture, at 96 and 48 px</h3>
  <div class="mems">${pics}</div>
</section>`;
}

const zoomHtml = () => `<section class="theme" style="--paper:#fff;--ink:#111;--muted:#5c5c5c;--panel:#f4f4f3"><div class="strip">${RANKS.map((r) => insigniaSvg(r, { size: 16, inline: true })).join("")}</div></section>`;

const html = `<!doctype html><meta charset="utf-8"><title>Rank insignia</title>
<style>
  *{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:#fff;color:#111}
  header{padding:28px 32px 8px} header h1{margin:0 0 6px;font:600 22px Inter} header p{margin:0;color:#5c5c5c;font-size:13px;max-width:900px;line-height:1.5}
  .swatch{display:inline-block;width:12px;height:12px;background:${BRASS};vertical-align:-1px;margin-right:4px}
  .wrap{display:grid;grid-template-columns:1fr 1fr}
  .theme{background:var(--paper);color:var(--ink);padding:24px 32px 32px}
  h2{margin:0 0 16px;font:600 16px Inter} h3{margin:24px 0 10px;font:500 12px Inter;color:var(--muted);text-transform:none}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 10px}
  figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}
  .b48,.b16{display:flex;align-items:center;justify-content:center} .b48{height:48px} .b16{height:16px}
  figcaption{text-align:center;font-size:12px;line-height:1.3} figcaption span{display:block;color:var(--muted);font-size:11px}
  .strip{display:flex;gap:10px;align-items:center}
  .lines{list-style:none;margin:0;padding:0;border-top:1px solid color-mix(in srgb,var(--ink) 15%,transparent)}
  .lines li{display:flex;align-items:center;gap:6px;padding:8px 0;font-size:14px;border-bottom:1px solid color-mix(in srgb,var(--ink) 15%,transparent)}
  .lines li em{margin-left:auto;font-style:normal;color:var(--muted);font-variant-numeric:tabular-nums}
  .rk{color:var(--muted)}
  .mems{display:flex;gap:28px;flex-wrap:wrap}
  .mem{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;width:150px}
  .pic{position:relative;display:inline-block;border-radius:50%} .pic>svg{display:block}
  .patch{position:absolute;display:block;line-height:0} .patch svg{width:100%;height:auto;display:block}
  .cap{width:100%;font-size:12px} .cap b{font-weight:500;color:var(--muted)}
  .zoom .strip{gap:4px}
</style>
${STYLE.replace(/svg \{/, ":root svg {")}
${zoom ? `<div class="zoom">${zoomHtml()}</div>` : `<header><h1>Rank insignia, twelve ranks</h1><p>Ink and paper follow the theme. One fixed color, brass <span class="swatch"></span><b>${BRASS}</b>: 3.9:1 on white, 4.8:1 on the dark paper. Chevrons (Recruit to Scout), chevrons on a brass bar (Courier to Marksman), key caps (Squad Leader to Column Leader), brass stars (Field Commander, Commander) and the star in a laurel (Legend). Every insignia is the same 24 box, drawn at 48 and 16 px below.</p></header>
<div class="wrap">${THEMES.map(panel).join("")}</div>`}
`;
writeFileSync(join(OUT, zoom ? "zoom.html" : "preview.html"), html);

const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: zoom ? 260 : 1400, height: 400 }, deviceScaleFactor: zoom ? 8 : 2 });
await page.goto("file://" + join(OUT, zoom ? "zoom.html" : "preview.html"));
await page.screenshot({ path: join(OUT, zoom ? "zoom.png" : "preview.png"), fullPage: true });
await browser.close();
console.log("shot");
