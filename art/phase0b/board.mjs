/* The phase 0b design page: two eyes and the keyboard, with a live
   customizer. One self-contained HTML file, art/phase0b/board.html, and a
   full-page picture of it, board.png. Run: node art/phase0b/board.mjs */

import { writeFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { theme, COLORWAYS } from "../tokens.mjs";
import { mark, today, SIZES } from "../phase0/mark.mjs";
import { mech, LAYOUTS } from "../parts/keyboard.mjs";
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

const NAME = { A: "A: just visible", B: "B: a little larger", C: "C: a slight turn" };
const KB = (o) => mech({ layout: "75", ...o });

async function build() {
  // ---- true pixels: the far eye at 16 and 24, with and without ----
  const zi = [];
  for (const th of ["light", "dark"]) for (const cut of ["head", "whole"]) for (const s of [16, 24]) {
    zi.push({ th, cut, s, label: `Refinement 2, ${s} px`, svg: mark(th, { cut, size: s }) });
    for (const far of FAR_IDS) zi.push({ th, cut, s, label: `${far} with, ${s} px`, svg: mark(th, { cut, size: s, far }) });
    zi.push({ th, cut, s, label: `B left out, ${s} px`, svg: mark(th, { cut, size: s, far: "B", farSmall: false }) });
  }
  // the keyboard's ladder in true pixels
  const ki = [];
  for (const th of ["light", "dark"]) for (const cw of ["ink", "olive"]) for (const s of [16, 24, 32, 48]) ki.push({ th, cw, s, svg: mark(th, { cut: "whole", size: s, far: "B", kb: KB({ colorway: cw, hands: s >= 48 }) }) });
  const zp = await rasterize(zi.map((z) => ({ svg: z.svg, bg: theme(z.th).ground })));
  const kp = await rasterize(ki.map((z) => ({ svg: z.svg, bg: theme(z.th).ground })));
  const zoom = (items, pngs, pick, label) => items.map((z, i) => (pick(z) ? `<figure class="cell"><img alt="" src="data:image/png;base64,${pngs[i]}" style="width:${z.s * 5}px;height:${z.s * 5}px"><figcaption>${esc(label(z))}</figcaption></figure>` : "")).join("");

  const checks = await runChecks0b();

  // ---- the customizer's modules, carried in the page ----
  const SRC = {
    geom: readFileSync(PARTS + "geom.mjs", "utf8"), points: readFileSync(PARTS + "mark-points.mjs", "utf8"),
    legends: readFileSync(PARTS + "legends.mjs", "utf8"), tokens: readFileSync(ART + "tokens.mjs", "utf8"),
    hand: readFileSync(PARTS + "hand.mjs", "utf8"), keyboard: readFileSync(PARTS + "keyboard.mjs", "utf8"),
  };
  const BASE = { light: mark("light", { cut: "whole", size: 360, far: "B", kb: () => "" }), dark: mark("dark", { cut: "whole", size: 360, far: "B", kb: () => "" }) };
  const json = (v) => JSON.stringify(v).replace(/<\//g, "<\\/");

  // ---- the anatomy, numbered: each marker on a corner, off the legends ----
  const K75 = (await import("../parts/keyboard.mjs")).layoutKeys("75");
  const key = (lg, n = 0) => K75.filter((k) => k.legend === lg)[n];
  const corner = (k, dx = 1, dy = 0) => [k.x + (dx ? k.w : 0) - 0.4 * (dx ? 1 : -1), k.y + (dy ? k.h : 0) + 0.4 * (dy ? -1 : 1)];
  const anat = [
    [24.9, 33.0, "The case: today's outline, its top right the G's curve"],
    [66.5, 50.9, "The notch: the fur showing through, the G's bar"],
    [27.0, 71.6, "The front lip: deeper as the stand angle rises"],
    [...corner(key("2"), 0, 0), "A keycap's top face, set up and to the left, its edge lit"],
    [...corner(key("3"), 1, 1), "The skirt: the keycap's side and front walls"],
    [...corner(key("caps"), 1, 0), "The stagger: Tab, Caps and Shift step each row"],
    [...corner(key(""), 1, 1), "The spacebar, wide, to the G's edge"],
    [...corner(key("ctrl"), 0, 1), "Modifiers, darker than the letters"],
    [...corner(key("esc"), 1, 0), "The accent keys: escape and enter"],
    [...corner(key("Q"), 1, 1), "Legends as shapes, from 192 px"],
  ];
  const anatSvg = (() => {
    const base = mark("light", { cut: "whole", size: 560, far: "B", kb: KB({ colorway: "retro", hands: false }) });
    const dots = anat.map(([x, y], i) => `<g><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.45" fill="#E0302A" stroke="#fff" stroke-width=".3"/><text x="${x.toFixed(2)}" y="${(y + 0.66).toFixed(2)}" font-size="1.8" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-weight="700">${i + 1}</text></g>`).join("");
    return crop(base.replace("</svg>", dots + "</svg>"), "21 29 54 47", 560, 487);
  })();

  const cwRow = (th, size) => CW_IDS.map((cw) => cell(mark(th, { cut: "whole", size, far: "B", kb: KB({ colorway: cw, artisan: cw === "navy" ? "gorilla" : cw === "retro" ? "banana" : null }) }), size >= 96 ? COLORWAYS[cw].name : `${size} px`)).join("");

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
@media (max-width:760px){.anat,.cz{grid-template-columns:1fr}}
</style>
</head>
<body>
<main>
<header>
<div>
<h1>Two eyes and the keyboard</h1>
<p class="lede">The approved mark, refinement 2, with a second eye in three versions, and the keyboard redrawn as a real mechanical keyboard that a person can make their own.</p>
</div>
<button class="theme" type="button" id="themeBtn">Dark page</button>
</header>

<h2>1. Two eyes</h2>
<p>The head turns very slightly toward us, so the far eye shows past the brow ridge and the bridge of the nose. The near eye stays where refinement 2 has it. The versions differ only in how much of the far eye shows. A fits the far eye into the ink that is already there. B brings the front of the face forward a unit at the eye and draws the brow's tip back half a unit, so the far eye can be a little larger. C turns two units and adds a small second brow ridge. Each is drawn in ink and paper, and in dark its shapes keep a light iris, as the near eye's do.</p>
<h3>Each version beside refinement 2, and overlaid on it</h3>
<p class="legend">In each pair the right one carries refinement 2's outlines in red: where red and black part, the version changed the drawing.</p>
${panel(false, row([cell(mark("light", { cut: "head", size: 220 }), "Refinement 2"), ...FAR_IDS.flatMap((v) => [cell(mark("light", { cut: "head", size: 220, far: v }), NAME[v]), cell(overlay(mark("light", { cut: "head", size: 220, far: v }), mark("light", { cut: "head", size: 220 }), 220), `${v} over refinement 2`)])]))}
<h3>The eyes up close</h3>
${panel(false, row([cell(crop(mark("light", { cut: "head", size: 400 }), "70 17 16 12", 240, 180), "Refinement 2"), ...FAR_IDS.map((v) => cell(crop(mark("light", { cut: "head", size: 400, far: v }), "70 17 16 12", 240, 180), NAME[v]))]))}
${panel(true, row([cell(crop(mark("dark", { cut: "head", size: 400 }), "70 17 16 12", 240, 180), "Refinement 2"), ...FAR_IDS.map((v) => cell(crop(mark("dark", { cut: "head", size: 400, far: v }), "70 17 16 12", 240, 180), NAME[v]))]))}
<h3>Every size, light and dark</h3>
${["light", "dark"].map((th) => panel(th === "dark", [null, ...FAR_IDS].map((v) => `<div class="row" style="margin:8px 0">${SIZES.slice().reverse().map((s) => cell(mark(th, { cut: "head", size: s, far: v }), `${v || "Ref. 2"}, ${s}`)).join("")}</div>`).join(""))).join("")}
<h3>On the whole mark</h3>
${["light", "dark"].map((th) => panel(th === "dark", row([null, ...FAR_IDS].flatMap((v) => [256, 96, 48].map((s) => cell(mark(th, { cut: "whole", size: s, far: v }), `${v || "Refinement 2"}, ${s} px`)))))).join("")}
<h3>At 16 and 24 px: with the far eye, or left out</h3>
<p class="legend">True pixels, enlarged five times. At these sizes the far eye is grown to a pixel; it can also be left out, as in the last of each row.</p>
${["light", "dark"].map((th) => panel(th === "dark", ["head", "whole"].map((cut) => `<div class="row" style="margin:8px 0">${zoom(zi, zp, (z) => z.th === th && z.cut === cut, (z) => z.label)}</div>`).join(""))).join("")}

<h2>2. The keyboard</h2>
<p>Still the mark's G: the case is today's outline and the notch, where the fur shows through, is the G's bar. Inside it is a real mechanical keyboard. The G is narrow, about four keys where the notch comes in, so each row shows the left of a real board: its leading key (Esc, Tab, Caps or Shift) takes up the slack, as a real row's stagger does, and every row ends flush at the G's edge. The logo keeps its own keyboard in the theme's ink and paper; a person's picture may wear a colored one, since a keyboard is an object, while the gorilla stays ink and paper.</p>
<h3>The logo's own keyboard, beside today's</h3>
${panel(false, row([cell(mark("light", { cut: "whole", size: 256 }), "Approved, refinement 2"), cell(mark("light", { cut: "whole", size: 256, far: "B", kb: mech({ layout: "60", hands: false }) }), "60 percent, ink and paper"), cell(mark("light", { cut: "whole", size: 256, far: "B", kb: mech({ layout: "75", hands: false }) }), "75 percent, ink and paper"), cell(mark("light", { cut: "whole", size: 256, far: "B", kb: mech({ layout: "60" }) }), "With the hands on the keys")]))}
${panel(true, row([cell(mark("dark", { cut: "whole", size: 256 }), "Approved, refinement 2"), cell(mark("dark", { cut: "whole", size: 256, far: "B", kb: mech({ layout: "60", hands: false }) }), "60 percent, ink and paper"), cell(mark("dark", { cut: "whole", size: 256, far: "B", kb: mech({ layout: "75", hands: false }) }), "75 percent, ink and paper"), cell(mark("dark", { cut: "whole", size: 256, far: "B", kb: mech({ layout: "60" }) }), "With the hands on the keys")]))}
<h3>The anatomy at 256 px</h3>
<div class="anat">${panel(false, anatSvg)}<div class="card"><ol>${anat.map((a) => `<li>${esc(a[2])}</li>`).join("")}</ol></div></div>
<h3>The reduction ladder</h3>
<p>Sculpted keycaps and legends from 192 px; every key with its front wall at 96; every key flat on whole pixels at 48; at 32 px and below, the case and the rows only, as many as fit with a pixel between.</p>
${["light", "dark"].map((th) => panel(th === "dark", row([256, 96, 48, 32, 24, 16].map((s) => cell(mark(th, { cut: "whole", size: s, far: "B", kb: KB({ colorway: "olive", hands: s >= 48 }) }), `${s} px`))))).join("")}
<p class="legend">True pixels, enlarged five times: the logo's ink and paper and the olive colorway.</p>
${["light", "dark"].map((th) => panel(th === "dark", row([zoom(ki, kp, (z) => z.th === th, (z) => `${COLORWAYS[z.cw].name}, ${z.s} px`)]))).join("")}
<h3>Six colorways on the whole mark, with the hands on the keys</h3>
${["light", "dark"].map((th) => panel(th === "dark", `<div class="row">${cwRow(th, 256)}</div><div class="row" style="margin-top:12px">${cwRow(th, 96)}</div><div class="row" style="margin-top:12px">${cwRow(th, 48)}</div>`)).join("")}
<h3>The artisan key and the stand angle</h3>
${panel(false, row([cell(crop(mark("light", { cut: "whole", size: 512, far: "B", kb: KB({ colorway: "navy", artisan: "gorilla", hands: false }) }), "24 31 18 12", 300, 200), "Artisan: a gorilla in resin"), cell(crop(mark("light", { cut: "whole", size: 512, far: "B", kb: KB({ colorway: "retro", artisan: "banana", hands: false }) }), "24 31 18 12", 300, 200), "Artisan: a banana"), cell(crop(mark("light", { cut: "whole", size: 512, far: "B", kb: KB({ colorway: "white", stand: 0, hands: false }) }), "24 54 48 21", 300, 131), "Stand angle 0"), cell(crop(mark("light", { cut: "whole", size: 512, far: "B", kb: KB({ colorway: "white", stand: 12, hands: false }) }), "24 54 48 21", 300, 131), "Stand angle 12")]))}

<h2>3. Try it</h2>
<p>Change anything and the keyboard is drawn again on the mark, at three sizes, by the same code that draws the board above.</p>
<div class="cz">
<form id="cz" autocomplete="off">
<fieldset><legend>Layout</legend><label style="gap:6px"><input type="radio" name="layout" value="60"> 60 percent</label><label style="gap:6px"><input type="radio" name="layout" value="75" checked> 75 percent</label></fieldset>
<label>Colorway<select name="preset">${CW_IDS.map((c) => `<option value="${c}"${c === "olive" ? " selected" : ""}>${esc(COLORWAYS[c].name)}</option>`).join("")}<option value="custom">Your own</option></select></label>
<label>Case<input type="color" name="case"></label>
<label>Letter keys<input type="color" name="alphas"></label>
<label>Modifier keys<input type="color" name="mods"></label>
<label>Accent keys<input type="color" name="accent"></label>
<label>Legends<input type="color" name="legend"></label>
<label>Show legends<input type="checkbox" name="legends" checked></label>
<label>Artisan key<select name="artisan"><option value="">None</option><option value="gorilla">A gorilla</option><option value="banana">A banana</option></select></label>
<label>Stand angle<input type="range" name="stand" min="0" max="12" step="1" value="4"></label>
<label>Hands on the keys<input type="checkbox" name="hands" checked></label>
<fieldset><legend>Theme</legend><label style="gap:6px"><input type="radio" name="th" value="light" checked> Light</label><label style="gap:6px"><input type="radio" name="th" value="dark"> Dark</label></fieldset>
</form>
<div><div class="stage" id="stage"></div><p class="legend" id="czNote"></p></div>
</div>

<h2>4. The checks</h2>
<p>Run by art/phase0b/checks.mjs with art/check.mjs's measures. ${checks.pass ? "Every check passes." : `Failures: ${checks.fails.length}.`}</p>
<h3>Two eyes: edge contrast, points, file size and change from refinement 2</h3>
<div class="tablewrap"><table><thead><tr><th>Version</th><th>Theme</th><th>Form</th><th>Size</th><th>Far eye</th><th>Edge contrast</th><th>Points</th><th>File</th><th>Change from refinement 2</th></tr></thead><tbody>${checks.eyes.map((e) => `<tr><td>${e.far}</td><td>${e.theme === "light" ? "Light" : "Dark"}</td><td>${e.cut === "head" ? "Head" : "Whole mark"}</td><td>${e.size} px</td><td>${e.drawn ? `${fmt(e.farPx)} px wide` : "Left out"}</td><td class="${okc(e.edge >= 3)}">${fmt(e.edge)} to 1</td><td class="${okc(e.pts.pass)}">${e.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(e.bytes <= 8192)}">${fmt(e.bytes / 1024)} KB</td><td>${(e.changed * 100).toFixed(1)} percent</td></tr>`).join("")}</tbody></table></div>
<h3>The keyboard: legends against their keys</h3>
<div class="tablewrap"><table><thead><tr><th>Colorway</th><th>Theme</th><th>Letter keys</th><th>Modifiers</th><th>Accents</th><th>Case against the fur</th><th>Paper hair against the fur</th></tr></thead><tbody>${CW_IDS.flatMap((cw) => ["light", "dark"].map((th) => { const l = (k) => checks.legends.find((x) => x.cw === cw && x.theme === th && x.kind === k).ratio; const c = checks.cases.find((x) => x.cw === cw && x.theme === th); return `<tr><td>${esc(COLORWAYS[cw].name)}</td><td>${th === "light" ? "Light" : "Dark"}</td>${["a", "m", "x"].map((k) => `<td class="${okc(l(k) >= 3)}">${fmt(l(k))} to 1</td>`).join("")}<td>${fmt(c.caseFur)} to 1</td><td class="${okc(Math.max(c.caseFur, c.keyline || 0) >= 3)}">${c.keyline ? fmt(c.keyline) + " to 1" : "Not needed"}</td></tr>`; })).join("")}</tbody></table></div>
<h3>The keyboard on the mark: edge contrast, points and file size</h3>
<div class="tablewrap"><table><thead><tr><th>Colorway</th><th>Theme</th><th>Layout</th><th>Size</th><th>Edge contrast</th><th>Points</th><th>File, budget 16 KB</th></tr></thead><tbody>${checks.kbMarks.map((m) => `<tr><td>${esc(COLORWAYS[m.cw].name)}</td><td>${m.theme === "light" ? "Light" : "Dark"}</td><td>${m.layout} percent</td><td>${m.size} px</td><td class="${okc(m.edge >= 3)}">${fmt(m.edge)} to 1</td><td class="${okc(m.pts.pass)}">${m.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(m.bytes <= 16384)}">${fmt(m.bytes / 1024)} KB</td></tr>`).join("")}</tbody></table></div>
<h3>Nothing turns to mush</h3>
<div class="tablewrap"><table><thead><tr><th>Layout</th><th>Size</th><th>Drawn as</th><th>Smallest bar or key</th><th>Smallest gap</th></tr></thead><tbody>${checks.mush.map((m) => `<tr><td>${m.layout} percent</td><td>${m.size} px</td><td>${m.what}</td><td class="${okc(m.minItem >= 0.99)}">${fmt(m.minItem)} px</td><td class="${okc(m.minGap >= 0.99)}">${fmt(m.minGap)} px</td></tr>`).join("")}</tbody></table></div>

<h2>5. Questions for you</h2>
<div class="q"><h3>1. Which far eye?</h3><p class="rec">I recommend B.</p><p>It reads as a second eye from 48 px up and in both themes, with the smallest change that shows a real eye: the face comes forward a unit and the brow's tip draws back. A is a sliver that only reads at 96 px and up. C changes the brow and the profile more, and starts to look like a different drawing.</p></div>
<div class="q"><h3>2. The far eye at 16 and 24 px</h3><p class="rec">I recommend leaving it out at 16 and 24 px.</p><p>Grown to a pixel it merges with the near eye into one shape, the cyclops you saw before. Left out, the small mark is the same one you approved.</p></div>
<div class="q"><h3>3. The logo's keyboard</h3><p class="rec">I recommend the 60 percent in ink and paper, with no hands, for the logo.</p><p>Its keys are as chunky as today's and read at every size, and the G stays exactly where it is. The hands belong to a person's mascot, where the keyboard is theirs.</p></div>
<div class="q"><h3>4. The keyboard on a person's picture</h3><p class="rec">I recommend the 75 percent with the hands on the keys, and the six colorways here as the first set, free like the bandanas.</p><p>The 75 shows more keys, the function row included, which is what makes it read as a real board.</p></div>
<div class="q"><h3>5. The artisan key and the stand angle</h3><p class="rec">I recommend the gorilla and the banana as the first two artisan keys, and a stand angle of 4 by default.</p><p>Both artisans read at 96 px and up; at smaller sizes the key is plain. 4 shows a little of the keycaps' front walls without making the board look tipped over.</p></div>
<div class="q"><h3>6. Anything to change?</h3><p>Tell me any key, color or curve that looks wrong to you and I will redraw it before anything goes live.</p></div>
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
const hd = url(rel(SRC.hand));
const kbu = url(rel(SRC.keyboard).replaceAll('"./hand.mjs"', JSON.stringify(hd)));
const [K, G, T] = await Promise.all([import(kbu), import(g), import(tk)]);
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
  const opts = { layout: f.layout.value, colorway, legends: f.legends.checked, artisan: f.artisan.value || null, stand: +f.stand.value, hands: f.hands.checked };
  const draw1 = (size) => {
    const ctx = new G.Ctx("cz" + size);
    const body = K.mech(opts)(ctx, t, size / 96);
    const kb = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="' + size + '" height="' + size + '">' + (ctx.defs.length ? "<defs>" + ctx.defs.join("") + "</defs>" : "") + body + "</svg>";
    const base = BASE[th].replace(/width="360" height="360"/, 'width="' + size + '" height="' + size + '"');
    return '<div class="stack">' + base + kb + "</div>";
  };
  stage.style.background = t.ground;
  stage.innerHTML = draw1(360) + draw1(96) + draw1(48);
  note.textContent = (preset === "custom" ? "Your own colors" : T.COLORWAYS[preset].name) + ", " + (f.layout.value) + " percent, stand angle " + f.stand.value + ".";
}
form.addEventListener("input", (e) => {
  if (e.target.name === "preset") fillFrom(e.target.value);
  else if (colorFields.includes(e.target.name)) form.elements.preset.value = "custom";
  draw();
});
fillFrom("olive");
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
