// Builds board.html from draw-board.mjs and shoots board-light.png, board-dark.png,
// board-zoom.png and board-16px.png with Playwright.  Run: node build-board.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { contrast, MATERIALS } from "../../tokens.mjs";
import { ITEMS, RANKS, FAMILIES, RACK, CSS, BRASS, BRASS_LO, insigniaSvg, ribbonSvg, ribbonRoles, matColor, rackSvg } from "./draw-board.mjs";
import { pointCheck } from "../../check.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { markSvg } = await import("../../../lib/og/picture.js");

const THEMES = {
  light: { page: "#FFFFFF", card: "#F4F4F3", ink: "#111111", paper: "#FFFFFF", muted: "#5C5C5C", line: "#DCDCDA" },
  dark: { page: "#111111", card: "#1B1B1B", ink: "#EDEDED", paper: "#111111", muted: "#9B9B9B", line: "#333333" },
};
const byId = (id) => ITEMS.find((r) => r.id === id);
const sv = (d, id, size, o = {}) => insigniaSvg(d, byId(id), size, { inline: true, ...o });
const pips = (id, filled) => { const r = byId(id); return r.bands ? { n: r.bands, filled } : null; };
const DIRS = { A: "Direction A, the keycap system", B: "Direction B, a refined military set" };

/* ---- 1 and 2: every rank and grade at 128, 48 and 16 ---- */
function sheet(d) {
  return `<div class="cells">${ITEMS.map((it) => `<div class="cell"><div class="big">${insigniaSvg(d, it, 128, { inline: true })}</div>
  <div class="chips"><span class="chip">${insigniaSvg(d, it, 48, { inline: true })}</span><span class="chip card">${insigniaSvg(d, it, 48, { inline: true })}</span><span class="chip s">${insigniaSvg(d, it, 16, { inline: true })}</span><span class="chip s card">${insigniaSvg(d, it, 16, { inline: true })}</span></div>
  <div class="nm"><b>${it.name}</b><span>${it.grade ? "Grade above Legend" : `Rank ${it.n}, level${it.bands === 1 ? "" : "s"} ${it.from}${it.bands ? " to " + (it.from + it.bands - 1) : " and up"}`}</span></div></div>`).join("")}</div>`;
}

/* ---- 3: pips ---- */
function pipsSection() {
  const picks = ["recruit", "marksman", "commander"];
  return picks.map((id) => {
    const r = byId(id), cols = [...Array(r.bands + 1).keys()];
    return `<div class="pipgroup"><h4>${r.name}, ${r.bands} pips</h4><div class="piprow">${["A", "B"].map((d) => cols.map((k) => `<figure>${sv(d, id, 48, { pips: pips(id, k) })}<figcaption>${d}, ${k} of ${r.bands}</figcaption></figure>`).join("")).join("")}</div></div>`;
  }).join("") + `<div class="pipgroup"><h4>Marksman at 128 px, both directions</h4><div class="piprow">${["A", "B"].map((d) => sv(d, "marksman", 128, { pips: pips("marksman", 1) })).join("")}</div></div>`;
}

/* ---- 4: in context ---- */
function picture(d, id, face, band, name, size) {
  const r = byId(id), pw = Math.round(size * 0.42), round = r.n >= 10;
  const inner = sv(d, id, pw, {});
  return `<span class="pic" style="width:${size}px;height:${size}px">${markSvg({ cut: "head", face, band, size, ink: "var(--ink)", paper: "var(--card)", idSeed: name + size + d })}<span class="pt ${round ? "rd" : ""}" style="width:${pw + 4}px;left:${-Math.round(size * 0.06)}px;bottom:${-Math.round(size * 0.06)}px">${inner}</span></span>`;
}
function context(d) {
  const lines = [["scout", "BrassKestrel482", 38], ["recruit", "QuietOtter215", 11], ["legend", "AmberBison044", 207]].map(([id, cn, wpm]) => `<li>${sv(d, id, 16)}<span><span class="rk">${byId(id).name}</span> ${cn}</span><em>${wpm} wpm</em></li>`).join("");
  const pics = [["lookout", "grin", "teal", "MossHeron117"], ["marksman", "determined", "own", "IronFinch630"], ["legend-3", "proud", "red", "AmberBison044"]].map(([id, face, band, nm]) => `<div class="mem">${picture(d, id, face, band, nm, 96)}${picture(d, id, face, band, nm, 48)}<div class="cap"><b>${byId(id).name}</b> ${nm}</div></div>`).join("");
  const promo = `<div class="promo"><div class="pi">${sv(d, "marksman", 64, { pips: pips("marksman", 1) })}</div><div><div class="pk">Promoted to Marksman</div><div class="ps">Ten runs at 60 wpm or faster. Next rank: Squad Leader at 70 wpm.</div></div></div>`;
  const rows = [["scout", 30, 100, "Earned"], ["marksman", 60, 100, "Earned"], ["squad-leader", 70, 40, "You are here"], ["field-commander", 105, 0, "Next: 105 wpm"]].map(([id, wpm, pct]) => {
    const r = byId(id); return `<div class="rrow"><span class="ri">${sv(d, id, 48, { pips: pips(id, id === "squad-leader" ? 1 : r.bands ? r.bands : 0) })}</span><span class="rn"><b>${r.name}</b><span>from ${wpm} wpm</span></span><span class="bar"><i style="width:${pct}%"></i></span></div>`;
  }).join("");
  return `<div class="ctx"><h4>${DIRS[d]}</h4><h5>Beside a codename, 16 px</h5><ul class="lines">${lines}</ul><h5>The badge at the lower left of a round picture, 96 and 48 px</h5><div class="mems">${pics}</div><h5>On the results card after a run</h5>${promo}<h5>A row on the Ranks page</h5><div class="rrows">${rows}</div></div>`;
}

/* ---- 5: ribbons, rack, stripes ---- */
function honors(dark) {
  const nat = FAMILIES.map((f) => `<figure>${ribbonSvg(f, dark, 32)}<figcaption>${f.name}</figcaption></figure>`).join("");
  const x3 = FAMILIES.map((f) => `<figure>${ribbonSvg(f, dark, 96)}<figcaption>${f.name}, ${f.mat}</figcaption></figure>`).join("");
  const under = (d, size, w) => `<div class="stack">${sv(d, "marksman", size, { pips: pips("marksman", 1) })}<div style="margin-top:6px">${rackSvg(dark, w)}</div></div>`;
  const st = (d) => [1, 2, 4, 8].map((n) => `<figure>${sv(d, "marksman", 48, { stripes: n })}<figcaption>${d}, ${n} stripe${n > 1 ? "s" : ""}</figcaption></figure>`).join("");
  return `<h5>Eight ribbons at 12 by 32 px (the size they are worn)</h5><div class="rib n">${nat}</div>
  <h5>The same ribbons at 3 times size</h5><div class="rib x3">${x3}</div>
  <h5>A rack of six under a rank, in the order the person sets: Streaks, Speed, Library, Accuracy, Games, Lessons</h5>
  <div class="racks">${under("A", 48, 98)}${under("B", 48, 98)}${under("A", 128, 196)}${under("B", 128, 196)}</div>
  <h5>Service stripes, one for each six months of practice: 1, 2, 4 and 8 under Marksman</h5><div class="piprow">${st("A")}${st("B")}</div>
  <div class="piprow"><figure>${sv("A", "marksman", 128, { pips: pips("marksman", 1), stripes: 4 })}<figcaption>A at 128 px with 1 pip and 4 stripes</figcaption></figure><figure>${sv("B", "marksman", 128, { pips: pips("marksman", 1), stripes: 4 })}<figcaption>B at 128 px with 1 pip and 4 stripes</figcaption></figure></div>`;
}

/* ---- 6: contrast ---- */
function contrastRows() {
  const rows = [];
  for (const [tn, t] of Object.entries(THEMES)) {
    const add = (what, fg, bg, where, min = 3, info = false) => rows.push({ tn, what, where, fg, bg, ratio: contrast(fg, bg), min, info });
    for (const g of ["page", "card"]) {
      add("Outline (ink) of every patch, shield and badge", t.ink, t[g], `on the ${g}`);
      add("Brass rims, bars, rockers, stars and ribbon edges", BRASS, t[g], `on the ${g}`);
    }
    add("Chevrons and laurel (ink) on the face (paper)", t.ink, t.paper, "inside");
    add("Pips and keycap frames (ink) on the face (paper)", t.ink, t.paper, "inside");
    add("Brass bar, rocker, bars and stars on the face (paper)", BRASS, t.paper, "inside");
    add("Brass key skirt against the shield (paper)", BRASS_LO, t.paper, "inside");
    add("Legend star (paper) on the brass key face", t.paper, BRASS, "inside");
    add("Brass key face against its skirt (shading of the form, not a meaning part)", BRASS, BRASS_LO, "inside", 1.3, true);
    for (const fam of FAMILIES) {
      const r = ribbonRoles(fam, tn === "dark");
      add(`Ribbon ${fam.name}: stripe against ${fam.mat}`, r.Acol, r.field, "inside");
    }
  }
  return rows;
}
function contrastTable(rows) {
  const fail = rows.filter((r) => r.ratio < r.min);
  const tr = (r) => `<tr class="${r.ratio < r.min ? "bad" : ""}"><td>${r.tn}</td><td>${r.what}</td><td>${r.where}</td><td><i class="sw" style="background:${r.fg}"></i><i class="sw" style="background:${r.bg}"></i></td><td class="n">${r.ratio.toFixed(2)}</td><td>${r.min}:1</td><td>${r.ratio >= r.min ? "pass" : "FAIL"}</td></tr>`;
  return { html: `<p class="sum">${rows.length - fail.length} of ${rows.length} pass; ${fail.length} fail. Ink and paper are #111111 on #FFFFFF in light and #EDEDED on #111111 in dark; grounds are the page and a card (#F4F4F3, #1B1B1B).</p><table><thead><tr><th>Theme</th><th>Pair</th><th>Where</th><th></th><th>Ratio</th><th>Needs</th><th>Result</th></tr></thead><tbody>${rows.map(tr).join("")}</tbody></table>`, fail };
}
function fileTable() {
  const rows = [];
  for (const d of ["A", "B"]) for (const it of ITEMS) for (const px of [16, 48, 128]) {
    const svg = insigniaSvg(d, it, px, { pips: px > 24 && it.bands ? { n: it.bands, filled: 1 } : null, stripes: px > 24 && it.n === 6 ? 4 : 0 });
    const pc = pointCheck(svg, 1 / 4);
    rows.push({ d, it: it.name, px, bytes: Buffer.byteLength(svg), pc });
  }
  const worst = Math.max(...rows.map((r) => r.bytes)), bad = rows.filter((r) => r.bytes > 6144 || !r.pc.pass);
  return { worst, bad, count: rows.length, minSp: Math.min(...rows.map((r) => r.pc.minSpacing ?? 99)) };
}

/* ---- the page ---- */
const PAGE_CSS = `*{box-sizing:border-box} body{margin:0;font:14px/1.45 Inter,system-ui,sans-serif;background:var(--page);color:var(--ink);--card-c:var(--card)}
header{padding:28px 32px 6px} h1{margin:0 0 6px;font:600 24px Inter,system-ui,sans-serif} header p{margin:0;color:var(--muted);max-width:900px}
section{padding:22px 32px 10px;border-top:1px solid var(--line);margin-top:18px} h2{margin:0 0 4px;font:600 18px Inter,system-ui,sans-serif} .cap2{margin:0 0 16px;color:var(--muted)}
h4{margin:14px 0 8px;font:600 14px Inter,system-ui,sans-serif} h5{margin:18px 0 8px;font:500 12px Inter,system-ui,sans-serif;color:var(--muted)}
svg{flex:none;display:block} figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px} figcaption{font-size:11px;color:var(--muted);text-align:center}
.cells{display:grid;grid-template-columns:repeat(6,196px);gap:22px 14px} .cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.big{display:flex;justify-content:center;width:100%;padding:12px 0} .chips{display:flex;gap:6px;align-items:center}
.chip{display:flex;align-items:center;justify-content:center;width:44px;height:52px;border-radius:6px;border:1px solid var(--line)} .chip.s{width:30px;height:30px} .chip.card{background:var(--card)}
.nm{text-align:center;font-size:12px;line-height:1.3} .nm b{display:block;font-weight:600} .nm span{color:var(--muted);font-size:11px}
.pipgroup{margin-bottom:10px} .piprow{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;margin:6px 0}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:40px} .lines{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.lines li{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid var(--line)} .lines li em{margin-left:auto;font-style:normal;color:var(--muted);font-variant-numeric:tabular-nums} .rk{color:var(--muted)}
.mems{display:flex;gap:26px;flex-wrap:wrap} .mem{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;width:150px} .pic{position:relative;display:inline-block;border-radius:50%;background:var(--card)} .pic>svg{display:block}
.pt{position:absolute;display:flex;justify-content:center;align-items:center;background:var(--paper);border-radius:6px;padding:2px;line-height:0} .pt.rd{border-radius:50%} .cap{width:100%;font-size:12px}
.promo{display:flex;gap:16px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px;max-width:430px} .pk{font:600 16px Inter,system-ui,sans-serif} .ps{color:var(--muted);font-size:13px;margin-top:2px}
.rrows{max-width:470px} .rrow{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)} .ri{width:56px;display:flex;justify-content:center} .rn{display:flex;flex-direction:column;width:140px;font-size:13px} .rn span{color:var(--muted);font-size:12px}
.bar{flex:1;height:8px;border-radius:4px;border:1px solid var(--ink);overflow:hidden} .bar i{display:block;height:100%;background:var(--ink)}
.rib{display:flex;flex-wrap:wrap;gap:14px 18px} .racks{display:flex;gap:44px;align-items:flex-start;flex-wrap:wrap} .stack{display:flex;flex-direction:column;align-items:center}
table{border-collapse:collapse;font-size:12px;width:100%} th,td{text-align:left;padding:4px 8px;border-bottom:1px solid var(--line)} td.n{font-variant-numeric:tabular-nums} tr.bad td{color:#B3261E;font-weight:600} .sw{display:inline-block;width:12px;height:12px;border:1px solid var(--line);margin-right:3px;vertical-align:-2px} .sum{margin:0 0 10px;color:var(--muted)}`;

function build(theme) {
  const t = THEMES[theme], rows = contrastRows(), ct = contrastTable(rows), ft = fileTable();
  const body = `<header><h1>Rank insignia, ribbons and service stripes</h1><p>Phase 1 of the ranks plan. Two directions, drawn for 128, 48 and 16 px. Ink and paper follow the theme; rank brass ${BRASS} is the one fixed color. Shown here in the ${theme} theme.</p></header>
<section><h2>1. ${DIRS.A}</h2><p class="cap2">Every rank and the five Legend grades, with the 128 px drawing above the 48 and 16 px drawings on the page and on a card. At 16 px the Legend grades are drawn like plain Legend, as pips are dropped.</p>${sheet("A")}</section>
<section><h2>2. ${DIRS.B}</h2><p class="cap2">The same ranks with classic forms made better: chevrons, rockers, bars and stars. At 16 px the Legend grades are drawn like plain Legend.</p>${sheet("B")}</section>
<section><h2>3. Pips</h2><p class="cap2">One slot for each level in the band, filled up to the current level. Pips show from 48 px up and are dropped at 16 px.</p>${pipsSection()}</section>
<section><h2>4. In context</h2><p class="cap2">The 16 px badge beside a codename, on a round picture, on the results card and on a Ranks page row.</p><div class="cols">${context("A")}${context("B")}</div></section>
<section><h2>5. Ribbons and service stripes</h2><p class="cap2">One ribbon design for each achievement family, told apart by stripe pattern and material, and a stripe for each six months.</p>${honors(theme === "dark")}</section>
<section><h2>6. Contrast and files</h2><p class="cap2">Every pair must reach 3:1 on both grounds in both themes, measured from the tokens.</p>${ct.html}
<p class="sum" style="margin-top:14px">Files: ${ft.count} insignia drawings (2 directions, 17 ranks and grades, 3 sizes), largest ${ft.worst} bytes (budget 6144); ${ft.bad.length} over budget or with point faults; closest point spacing ${ft.minSp} units on the 96 grid.</p></section>`;
  return { html: `<!doctype html><meta charset="utf-8"><title>Rank insignia board</title><style>${CSS}\n:root{--page:${t.page};--card:${t.card};--ink:${t.ink};--paper:${t.paper};--muted:${t.muted};--line:${t.line}}\n${PAGE_CSS}\n.pic>svg{--ink:${t.ink}}</style>${body}`, fails: ct.fail, ft };
}

const zoomHtml = () => {
  const t = THEMES.light;
  return `<!doctype html><meta charset="utf-8"><style>${CSS}\n:root{--page:#fff;--card:#F4F4F3;--ink:#111;--paper:#fff;--muted:#5C5C5C;--line:#DCDCDA}${PAGE_CSS}\nbody{padding:24px 28px}.cells{grid-template-columns:repeat(6,170px)}.big{padding:6px 0}</style>
<h2>Direction A at 128 px</h2><p class="cap2">The keycap system, every rank and Legend grade, drawn for 128 px.</p><div class="cells">${ITEMS.map((it) => `<div class="cell"><div class="big">${insigniaSvg("A", it, 128, { inline: true })}</div><div class="nm"><b>${it.name}</b></div></div>`).join("")}</div>`;
};

const html = build("light"), htmlDark = build("dark");
writeFileSync(join(OUT, "board.html"), html.html);
writeFileSync(join(OUT, "board-dark.html"), htmlDark.html);
writeFileSync(join(OUT, "board-zoom.html"), zoomHtml());
const sixteen = (theme) => { const t = THEMES[theme]; return `<!doctype html><meta charset="utf-8"><style>${CSS}\nbody{margin:0;background:${t.page};--ink:${t.ink};--paper:${t.paper}} .r{display:flex;gap:4px;padding:4px 4px 0} svg{flex:none}</style>${["A", "B"].map((d) => `<div class="r">${ITEMS.map((it) => insigniaSvg(d, it, 16, { inline: true })).join("")}</div>`).join("")}`; };

const { chromium } = require("playwright");
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }); }
const shoot = async (file, png, width, dsf) => { const page = await browser.newPage({ viewport: { width, height: 600 }, deviceScaleFactor: dsf }); await page.goto("file://" + join(OUT, file)); await page.screenshot({ path: join(OUT, png), fullPage: true }); await page.close(); };
await shoot("board.html", "board-light.png", 1400, 2);
await shoot("board-dark.html", "board-dark.png", 1400, 2);
await shoot("board-zoom.html", "board-zoom.png", 1180, 3);
// the true 16 px rendering, enlarged without smoothing, for the pixel check
for (const theme of ["light", "dark"]) {
  writeFileSync(join(OUT, `board-16px-${theme}.html`), sixteen(theme));
  const p = await browser.newPage({ viewport: { width: 17 * 20 + 8, height: 48 }, deviceScaleFactor: 1 });
  await p.goto("file://" + join(OUT, `board-16px-${theme}.html`));
  const raw = (await p.screenshot()).toString("base64"); await p.close();
  const p2 = await browser.newPage({ viewport: { width: (17 * 20 + 8) * 4, height: 48 * 4 } });
  await p2.setContent(`<body style="margin:0"><img src="data:image/png;base64,${raw}" style="width:${(17 * 20 + 8) * 4}px;image-rendering:pixelated">`);
  await p2.screenshot({ path: join(OUT, `board-16px-${theme}.png`) }); await p2.close();
}
await browser.close();
const fails = html.fails.length;
console.log(`board built; contrast fails ${fails}; files over budget ${html.ft.bad.length}; worst ${html.ft.worst} bytes`);
for (const r of [...html.fails, ...htmlDark.fails].filter((r, i, a) => a.findIndex((x) => x.tn === r.tn && x.what === r.what && x.where === r.where) === i)) console.log("FAIL", r.tn, r.what, r.where, r.ratio.toFixed(2));
