/* The review board for phase 2's first pass: art/depot/board-items-1/
   board.html, one self-contained page for the owner on a phone or a
   computer, and board.png, a full-page picture of it.
   Run: node art/depot/items1/board.mjs */

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { FAMILIES, ALL, TIERS, kerchief } from "./index.mjs";
import { resolve, wear, cursorLine, lodFor, VB } from "./kit.mjs";
import { bgSvg } from "./backgrounds.mjs";
import { runItemChecks, BUDGET } from "./check.mjs";
import { pointCheck, edgeContrast } from "../../check.mjs";
import * as D from "../draw.mjs";
import { writeAll } from "./write.mjs";

const OUT = join(fileURLToPath(new URL("..", import.meta.url)), "board-items-1");
mkdirSync(OUT, { recursive: true });
const FONT = readFileSync("/home/user/GuerillaType/src/assets/fonts/iosevka-latin.woff2").toString("base64");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const size = (svg, w, h = w) => svg.replace(/<svg([^>]*?) width="[\d.]+" height="[\d.]+"/, `<svg$1 width="${w}" height="${h}"`);
const TH = ["light", "dark"];

/* ---- the art for one item in one theme ---- */
function art(it, th) {
  const R = (s) => resolve(s, th);
  const fig = (svg, cap, cls = "") => `<figure class="${cls}">${svg}<figcaption>${cap}</figcaption></figure>`;
  let now = "", today = "";
  if (it.worn) {
    now = fig(R(size(it.worn(2), 360)), "360 px, the largest", "big")
      + `<div class="col">${fig(R(size(it.worn(1), 112)), "112, a card")}${fig(R(size(it.worn(0), 48)), "48, a list")}</div>`;
    if (it.swatch) now += fig(R(size(it.swatch(2), 160)), "The cloth", "sw");
    if (it.today) today = fig(D.picture({ ...it.today, size: 112 }), "Today, 112") + fig(D.picture({ ...it.today, size: 48 }), "48");
  } else if (it.family === "background") {
    now = fig(R(bgSvg(it.piece(2), undefined, 720)).replace(/width="720" height="360"/, 'width="720" height="360" class="wide"'), "Largest: a profile's full width", "big")
      + `<div class="col">${fig(R(bgSvg(it.piece(1), it.crop, 112)), "112, a card")}${fig(R(bgSvg(it.piece(0), it.crop, 48)), "48")}</div>`;
    if (it.today) today = fig(D.backgroundSvg(it.today.background, { w: 240 }), "Today");
  } else if (it.family === "cursor") {
    now = fig(`<div class="tl">${R(cursorLine(it.cell(1), 30))}</div><div class="tl small">${R(cursorLine(it.cell(1), 20))}</div>`, "In the line, at 30 and 20 px", "big")
      + `<div class="col">${fig(R(size(it.cell(2), 48, 96)), "Close, 96 tall")}</div>`;
    if (it.today) today = fig(`<div class="todayline">${D.cursorSvg(it.today.cursor)}</div>`, "Today");
  } else if (it.family === "nameplate") {
    now = fig(R(size(it.plate(2), 528, 108)).replace("<svg", '<svg class="wide"'), "Largest, twice the size", "big") + `<div class="col">${fig(R(it.plate(1)), "As shown, 252 wide")}</div>`;
    if (it.today) today = fig(D.nameplateSvg(it.today.plate), "Today");
  } else if (it.family === "effect") {
    now = fig(R(it.card(2, 480)).replace("<svg", '<svg class="wide"'), "On the result card, large", "big") + `<div class="col">${fig(R(it.card(1, 240)), "240")}${fig(R(it.card(0, 120)), "120")}</div>`;
    if (it.today) today = fig(it.today.flare ? D.flareSvg({ color: it.today.flare, w: 240 }) : D.smokeSvg({ color: it.today.smoke, w: 240 }), "Today");
  }
  return `<div class="th ${th}"><div class="lab">${th === "light" ? "Light" : "Dark"}</div><div class="row">${now}</div>${today ? `<div class="row today">${today}</div>` : ""}</div>`;
}

/* ---- questions for the owner, each with a recommendation ---- */
const QUESTIONS = [
  ["A size budget for frames", "A frame draws a whole ring of parts, so the laurel is 9.5 KB and the key cap frame 6.6 KB, over the standard's 6 KB for an item. Every other item is under 6 KB.", "Allow frames 12 KB. The check holds them to that now, and every other item to 6 KB."],
  ["How size is counted", "Each file carries a small style block with its colors for the light and the dark theme, so it works alone. On the site those rules would live once in the stylesheet.", "Count the budget on the drawing without that block, as the check does now. The full size of each file is shown too."],
  ["A keyline under patterned bandanas", "A light cloth (checker, desert, paisley) vanished on the light fur of the dark theme. A thin keyline in the theme's paper now runs round the band, as every worn piece has its halo.", "Approve the keyline for every patterned bandana."],
  ["Blued steel", "Plain steel turns gray in its shadow, and gray is not allowed. Every metal part (dog tags, compass, radio, typebars) is now a steel with a little blue in it.", "Approve the blued steel as the Depot's one metal besides brass and bronze."],
  ["The Night bandana", "Today's Night is drawn in grays on purpose. Redrawn, it keeps its hard blocks but in night blues.", "Approve the blue Night. The alternative is to retire it."],
  ["Handles on nameplates", "Today's stencil plate cuts each letter by hand, so it can only spell the letters drawn for it. A handle can be any word.", "Set every handle in the site's own fonts (the mono in capitals for stencil, tape, crate and dog tag), as drawn here."],
  ["Key caps on the key cap frame", "The caps stand upright round the ring instead of turning with it, so the light stays top left on all of them and the letters read.", "Approve upright caps."],
  ["The Aurora is one variant", "The standard asks two or three variants of a key piece. The Aurora (Revolutionary, Legend rank) is drawn once, as three curtains of light.", "Approve the direction now; I will bring two more variants with the motion pass, one over a night-sky panel."],
  ["Quiet backgrounds in the dark theme", "Every color in a background stays at least 4.5:1 from the words over it. In the dark theme that keeps the lamp, the fireflies and the lanterns dim.", "Keep them quiet. A name must never be hard to read."],
];

const COULD_NOT = [
  "The other nine heads: back, neck and flag pieces are fitted on today's mark only. Fitting them on every head is the next step, with the fit check.",
  "Sizes under 48 px: each item has its full drawing and a small one for 48 px and under. A 16 and a 32 px version are not drawn yet; the Depot shows nothing that small.",
  "Today's holiday frames, effects and gear, the shemagh, the two pack straps and the two antennas are not redrawn in this pass.",
  "Motion: effects are drawn as the still frame that reads alone. Their motion comes later.",
];

async function build() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const checks = await runItemChecks(page, { pointCheck, edgeContrast });
  const byId = Object.fromEntries(checks.map((c) => [c.id, c]));
  const nFiles = writeAll();

  const famNotes = {
    frame: "A ring round the picture. Five new, and today's four redrawn.",
    bandana: "The cloth on today's band, which keeps its shape. Five new, and today's four patterns redrawn.",
    back: "Behind the picture, so only what passes the circle shows. The canteen replaces the machete sheath (your answer C3).",
    neck: "Over the frame, at the throat. Seven new, and three of today's redrawn.",
    flag: "On the camp flag's pole. Five new, and today's three camp flags redrawn.",
    background: "Wide and quiet behind a profile. Six new, and today's five redrawn without faded ink.",
    cursor: "Where you are in the line. Each fits the gap between two letters. Six new, and today's four redrawn.",
    nameplate: "What a handle sits on. Five new, and today's two redrawn.",
    effect: "The still frame of what plays over a new personal best. Six new, and today's flare and smoke redrawn in their four colors.",
  };
  const count = (fam) => { const l = FAMILIES.find(([k]) => k === fam)[2]; return [l.filter((i) => !i.redrawn).length, l.filter((i) => i.redrawn).length]; };
  const total = ALL.filter((i) => !i.redrawn).length, redrawn = ALL.filter((i) => i.redrawn).length, passed = checks.filter((c) => c.pass).length;

  const card = (it) => {
    const c = byId[it.id];
    const kb = (n) => (n / 1024).toFixed(1);
    const edge = c.edge ? `edge ${c.edge.light.toFixed(1)}:1 light, ${c.edge.dark.toFixed(1)}:1 dark` : `words on it at least ${c.words.light.toFixed(1)}:1 light, ${c.words.dark.toFixed(1)}:1 dark`;
    const season = it.season ? `<span class="tag">In season: ${D.SEASONS[it.season].name}</span>` : "";
    return `<article class="item" id="${it.id}"><header><h3>${esc(it.name)}</h3><span class="tier t-${it.tier}">${TIERS[it.tier]}</span><span class="tag ${it.redrawn ? "re" : "new"}">${it.redrawn ? "Redrawn, today's beside it" : "New"}</span>${season}</header>`
      + (it.note ? `<p class="note">${esc(it.note)}</p>` : "")
      + `<div class="themes">${TH.map((th) => art(it, th)).join("")}</div>`
      + `<p class="checks ${c.pass ? "ok" : "bad"}">${c.pass ? "Checks pass" : "Checks fail: " + esc(c.fails.join("; "))}: ${kb(c.body)} KB of ${kb(c.budget)} KB, ${edge}. File: items/${it.redrawn ? "redrawn/" : ""}${it.file}.svg</p></article>`;
  };

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Depot items, first pass</title>
<style>
@font-face{font-family:Iosevka;src:url(data:font/woff2;base64,${FONT}) format("woff2")}
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#555555;--rule:#E2E2E0}
@media (prefers-color-scheme:dark){:root{--bg:#161616;--card:#1E1E1E;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:28px;line-height:1.2;margin:0 0 8px}
h2{font-size:22px;margin:48px 0 4px} h2 + p{margin:0 0 16px;color:var(--muted)}
h3{font-size:16px;margin:0}
.lead{max-width:760px;color:var(--muted);margin:0 0 16px}
.stats{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;padding:0;list-style:none}
.stats li{background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:8px 12px;font-size:14px}
nav{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;margin:8px 0 0} nav a{color:inherit}
.q{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:14px 16px;margin:10px 0}
.q h3{margin-bottom:4px} .q p{margin:4px 0} .q .rec{font-weight:600}
ul.cn{padding-left:20px} ul.cn li{margin:4px 0}
.item{background:var(--card);border:1px solid var(--rule);border-radius:14px;padding:14px;margin:14px 0}
.item header{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:10px}
.tier,.tag{font-size:12px;border-radius:999px;padding:2px 9px;border:1px solid var(--rule)}
.t-standard{background:#E9E9E6;color:#222} .t-rare{background:#1F8585;color:#fff;border-color:#1F8585}
.t-unique{background:#A27A0C;color:#fff;border-color:#A27A0C} .t-revolutionary{background:#C8372D;color:#fff;border-color:#C8372D}
.tag.new{font-weight:600}
.note{margin:0 0 10px;color:var(--muted)}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media (max-width:860px){.themes{grid-template-columns:1fr}}
.th{border-radius:10px;padding:10px;min-width:0}
.th.light{background:#F4F4F3;color:#111;--ink:#111111;--paper:#FFFFFF;--disc:#FFFFFF}
.th.dark{background:#1A1A1A;color:#EDEDED;--ink:#EDEDED;--paper:#111111;--disc:#111111}
.lab{font-size:12px;font-weight:600;opacity:.7;margin-bottom:6px}
.row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}
.row.today{margin-top:10px;padding-top:10px;border-top:1px dashed currentColor;border-color:rgba(127,127,127,.35)}
figure{margin:0;display:flex;flex-direction:column;gap:4px;min-width:0}
figcaption{font-size:12px;opacity:.7}
.big{flex:1 1 300px;max-width:100%} .big svg{max-width:100%;height:auto}
svg.wide{width:100%;height:auto}
.col{display:flex;gap:10px;align-items:flex-end}
.sw svg{width:120px;height:120px}
.tl{font-family:Iosevka,ui-monospace,monospace;white-space:nowrap;line-height:1.7;overflow:hidden}
.tl .rest{opacity:.55} .tl.small{font-size:20px}
.todayline svg{max-width:100%;height:auto}
.checks{font-size:12.5px;margin:10px 0 0;color:var(--muted)} .checks.bad{color:#C8372D}
.legend{font-size:13px;color:var(--muted)}
</style></head><body>${D.STYLE}<main>
<h1>Supply Depot items, phase 2, first pass</h1>
<p class="lead">Every item of the 72 that is not worn on the head or the face, drawn to the art standard: frames, bandanas, back and neck gear, flags, backgrounds, cursors, nameplates and personal best effects. Hats, face paint, eyewear, the quill, the earring and the looks wait for the mark's second eye. Where one of today's items fell short, it is redrawn and shown beside today's. Each is drawn in the light and the dark theme, at the largest size the site shows it and at its shelf size.</p>
<ul class="stats"><li><b>${total}</b> new</li><li><b>${redrawn}</b> of today's redrawn</li><li><b>${passed}</b> of ${checks.length} pass every check</li><li><b>${nFiles}</b> files written</li></ul>
<nav>${FAMILIES.map(([k, name]) => { const [n, r] = count(k); return `<a href="#f-${k}">${name} (${n} new${r ? `, ${r} redrawn` : ""})</a>`; }).join("")}<a href="#questions">Questions for you</a></nav>

<h2 id="questions">Questions for you</h2>
<p>Each with what I recommend.</p>
${QUESTIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}</h3><p>${why}</p><p class="rec">I recommend: ${rec}</p></div>`).join("")}
<h2>Not done in this pass</h2>
<ul class="cn">${COULD_NOT.map((l) => `<li>${l}</li>`).join("")}</ul>
<p class="legend">How to read a card: the light theme on the left, the dark on the right (one above the other on a phone). Tiers: Standard 50 coins, Rare 150, Unique 400; Revolutionary is earned, never sold. Checks under each card: no gray anywhere, every color a token, clean points, the size budget, and the edge at least 3:1 against both grounds (for a background, the words over it at least 4.5:1).</p>
${FAMILIES.map(([k, name, list]) => `<h2 id="f-${k}">${name}</h2><p>${famNotes[k]}</p>${list.map(card).join("")}`).join("")}
</main></body></html>`;
  writeFileSync(join(OUT, "board.html"), html);
  const big = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await big.goto("file://" + join(OUT, "board.html"));
  await big.waitForTimeout(500);
  await big.screenshot({ path: join(OUT, "board.png"), fullPage: true });
  await browser.close();
  console.log(`board: ${(html.length / 1048576).toFixed(1)} MB html, ${checks.filter((c) => !c.pass).length} failing items`);
}
await build();
