/* The review board for phase 2 (first and second pass): art/depot/
   board-items-1/board.html, one self-contained page for the owner on a
   phone or a computer, and board.png, a full-page picture of it (taken
   with reduced motion, so the effects show their still frames).
   Run: node art/depot/items1/board.mjs */

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { FAMILIES, ALL, TIERS, kerchief } from "./index.mjs";
import { resolve, wear, cursorLine, lodFor, VB, HEAD_IDS, CATALOG, MOTION_CSS, motionRules, headSymbol } from "./kit.mjs";
import { bgSvg } from "./backgrounds.mjs";
import { runItemChecks, runFit, BUDGET } from "./check.mjs";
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
    const W = (L, px) => R(it.worn(L, th, "gorilla", px, `hg-${px}-${th}`));
    now = fig(W(2, 360), "360 px, the largest", "big")
      + `<div class="col">${fig(W(1, 112), "112, a card")}${fig(W(0, 48), "48, a list")}</div>`;
    if (it.s32) now += `<div class="col">${fig(W(-1, 32), "32")}${fig(W(-2, 16), "16")}</div>`;
    if (it.swatch) now += fig(R(size(it.swatch(2), 160)), "The cloth", "sw");
    if (["back", "neck", "flag", "face"].includes(it.family)) now += `<div class="heads">${HEAD_IDS.map((w) => `<figure>${R(it.worn(1, th, w, 96, `hd-${w}-${th}`))}<figcaption>${esc(SHORT[w])}</figcaption></figure>`).join("")}</div>`;
    if (it.today) today = fig(D.picture({ ...it.today, size: 112 }), "Today, 112") + fig(D.picture({ ...it.today, size: 48 }), "48");
  } else if (it.family === "background") {
    now = fig(R(bgSvg(it.piece(2), undefined, 720)).replace(/width="720" height="360"/, 'width="720" height="360" class="wide"'), "Largest: a profile's full width", "big")
      + `<div class="col">${fig(R(bgSvg(it.piece(1), it.crop, 112)), "112, a card")}${fig(R(bgSvg(it.piece(0), it.crop, 48)), "48")}</div>`;
    if (it.today) today = fig(D.backgroundSvg(it.today.background, { w: 240 }), "Today");
  } else if (it.family === "cursor") {
    now = fig(`<div class="tl">${R(cursorLine(it.cell(1), 30, undefined, undefined, it.behind))}</div><div class="tl small">${R(cursorLine(it.cell(1), 20, undefined, undefined, it.behind))}</div>`, "In the line, at 30 and 20 px", "big")
      + `<div class="col">${fig(R(size(it.cell(2), 48, 96)), "Close, 96 tall")}</div>`;
    if (it.today) today = fig(`<div class="todayline">${D.cursorSvg(it.today.cursor)}</div>`, "Today");
  } else if (it.family === "nameplate") {
    now = fig(R(size(it.plate(2), 528, 108)).replace("<svg", '<svg class="wide"'), "Largest, twice the size", "big") + `<div class="col">${fig(R(it.plate(1)), "As shown, 252 wide")}</div>`;
    if (it.today) today = fig(D.nameplateSvg(it.today.plate), "Today");
  } else if (it.family === "effect") {
    now = fig(R(it.card(2, 480)).replace("<svg", '<svg class="wide"'), "On the result card, large", "big") + `<div class="col">${fig(R(it.card(1, 240)), "240")}${fig(R(it.card(0, 120)), "120")}</div>`;
    if (it.today) today = fig(it.today.flare ? D.flareSvg({ color: it.today.flare, w: 240 }) : it.today.smoke ? D.smokeSvg({ color: it.today.smoke, w: 240 }) : D.HOLIDAY_EFFECTS[it.today.holiday].draw(), "Today");
  }
  return `<div class="th ${th}"><div class="lab">${th === "light" ? "Light" : "Dark"}</div><div class="row">${now}</div>${today ? `<div class="row today">${today}</div>` : ""}</div>`;
}

const SHORT = { gorilla: "Gorilla", "gorilla-female": "Female", "gorilla-female-tuft": "Female, tuft", orangutan: "Orangutan", "orangutan-warm": "Orangutan, warm", "orangutan-flanged": "Flanged", "orangutan-flanged-warm": "Flanged, warm", chimpanzee: "Chimpanzee", mandrill: "Mandrill", "mandrill-color": "Mandrill, colors" };

/* ---- the first pass's questions: answered (the owner approved every recommendation, November 28, 2026) ---- */
const DECIDED = [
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
const DECIDED_AS = ["Frames may be up to 12 KB.", "Size is counted without the color style block.", "Patterned bandanas have the paper keyline.", "Metal is blued steel.", "The Night bandana is redrawn in night blues.", "Handles are set in the site's own fonts.", "Key caps stand upright on the key cap frame.", "The Aurora's direction is approved; its two more variants are below.", "Backgrounds stay quiet in the dark theme."];

/* ---- the second pass's questions, each with a recommendation ---- */
const QUESTIONS = [
  ["Which Aurora", "Three variants: A, three curtains of light; B, the same over a panel of night sky; C, one ribbon of light sweeping across.", "B. The night panel makes the light glow on the light theme as it does on the dark, and it is the only one that reads as a sky at 120 px."],
  ["Which laurel", "A, two branches open at the top with a red tie at the foot; B, a closed wreath with a ribbon wound round it.", "A, the classic wreath, for the Unique frame. B can come back later as a seasonal or a rank frame."],
  ["Which Signal flare frame", "A, the flare's burning trail runs the ring to its head; B, a ring of the flare's smoke with the burst at the top.", "A. Its trail still reads as a streak at 48 px; B's ring of smoke reads as beads when small."],
  ["How long an effect plays", "Each effect now loops, 2 to 5 seconds a cycle, every loop passing through the still frame.", "Play one cycle when a new best is set, then rest on the still frame. It celebrates without moving under the next test."],
  ["Frames at 16 px", "At 16 px a frame's ring would be a single pixel and melt into the page, so the 16 and 32 px frames widen it to two pixels, its outer pixel its own edge tone.", "Approve. Only the header and small lists show a picture that small."],
  ["The rose and the glowing eyes", "They sit on the face, so they are drawn on each head's own mouth and eyes, as phase 1 did for glasses.", "Approve them with phase 1's face pieces."],
];

const COULD_NOT = [
  "Cursors at 16 px: the typing text is never that small, so no smaller cursor is drawn.",
  "Hats and the face pieces other than the rose and the glowing eyes are phase 1's (art/phase1), not redrawn here.",
  "Motion for frames: only the effects move. A frame stays still, as the standard asks for anything worn.",
];

async function build() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const checks = await runItemChecks(page, { pointCheck, edgeContrast });
  const byId = Object.fromEntries(checks.map((c) => [c.id, c]));
  const nFiles = writeAll();

  const fit = await runFit(page);
  const fitOk = fit.filter((x) => x.pass).length;
  const famNotes = {
    frame: "A ring round the picture, with its 32 and 16 px versions for the header and small lists.",
    bandana: "The cloth on the band every head shares, which keeps its shape; with 32 and 16 px versions.",
    back: "Behind the picture, so only what passes the circle shows, on all ten heads. The canteen replaces the machete sheath (your answer C3).",
    neck: "Over the frame, at the throat, on all ten heads.",
    flag: "On the camp flag's pole, on all ten heads.",
    face: "Seasonal pieces on the face, drawn on each head's own eyes and mouth.",
    background: "Wide and quiet behind a profile.",
    cursor: "Where you are in the line. Each fits the gap between two letters; the Tracer sits behind the letters, so its trail passes under them.",
    nameplate: "What a handle sits on.",
    effect: "What plays over a new personal best. They move on this page; with reduced motion, and in the picture of this page, only the still frame shows.",
  };
  const count = (fam) => { const l = FAMILIES.find(([k]) => k === fam)[2]; return [l.filter((i) => !i.redrawn).length, l.filter((i) => i.redrawn).length]; };
  const total = ALL.filter((i) => !i.redrawn).length, redrawn = ALL.filter((i) => i.redrawn).length, passed = checks.filter((c) => c.pass).length;

  const card = (it) => {
    const c = byId[it.id];
    const kb = (n) => (n / 1024).toFixed(1);
    const edge = c.edge ? `edge ${c.edge.light.toFixed(1)}:1 light, ${c.edge.dark.toFixed(1)}:1 dark` : `words on it at least ${c.words.light.toFixed(1)}:1 light, ${c.words.dark.toFixed(1)}:1 dark`;
    const season = it.season ? `<span class="tag">In season: ${D.SEASONS[it.season].name}</span>` : "";
    const variant = /-(b|c)$/.test(it.id);
    return `<article class="item" id="${it.id}"><header><h3>${esc(it.name)}</h3><span class="tier t-${it.tier}">${TIERS[it.tier]}</span><span class="tag ${it.redrawn ? "re" : "new"}">${it.redrawn ? "Redrawn, today's beside it" : variant ? "Variant, for your choice" : "New"}</span>${season}</header>`
      + (it.note ? `<p class="note">${esc(it.note)}</p>` : "")
      + `<div class="themes">${TH.map((th) => art(it, th)).join("")}</div>`
      + `<p class="checks ${c.pass ? "ok" : "bad"}">${c.pass ? "Checks pass" : "Checks fail: " + esc(c.fails.join("; "))}: ${kb(c.body)} KB of ${kb(c.budget)} KB, ${edge}. File: items/${it.redrawn ? "redrawn/" : ""}${it.file}.svg</p></article>`;
  };

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Depot items, phase 2</title>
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
.heads{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;width:100%} .heads figure{width:96px} .heads figcaption{font-size:11px}
.done{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:10px 16px} .done li{margin:4px 0}
${MOTION_CSS}
</style></head><body>${D.STYLE}${HEAD_IDS.flatMap((w) => TH.map((th) => headSymbol(`hd-${w}-${th}`, w, th))).join("")}${[360, 112, 48, 32, 16].flatMap((px) => TH.map((th) => headSymbol(`hg-${px}-${th}`, "gorilla", th, px))).join("")}<main>
<h1>Supply Depot items, phase 2</h1>
<p class="lead">Every item of the 72 that does not touch a face, drawn to the art standard: frames, bandanas, back and neck gear, flags, backgrounds, cursors, nameplates and personal best effects. The second pass puts them on phase 1's ten two-eyed heads, adds the 32 and 16 px frames and bandanas, redraws today's seasonal frames, effects and gear, the shemagh, the pack straps and the antennas, sets the effects moving, and brings the variants you asked for. Where one of today's items fell short, it is redrawn and shown beside today's. Each is drawn in the light and the dark theme, at the largest size the site shows it and at its shelf size.</p>
<ul class="stats"><li><b>${total}</b> new or variants</li><li><b>${redrawn}</b> of today's redrawn</li><li><b>${passed}</b> of ${checks.length} pass every check</li><li><b>${fitOk}</b> of ${fit.length} fit checks pass (ten heads)</li><li><b>${nFiles}</b> files written</li></ul>
<nav>${FAMILIES.map(([k, name]) => { const [n, r] = count(k); return `<a href="#f-${k}">${name} (${n} new${r ? `, ${r} redrawn` : ""})</a>`; }).join("")}<a href="#decided">Decided</a><a href="#questions">Second pass, decided</a></nav>

<h2 id="decided">Decided</h2>
<p>Your answers to the first pass, November 28, 2026: every recommendation approved.</p>
<ol class="done">${DECIDED.map(([t], i) => `<li><b>${t}.</b> ${DECIDED_AS[i]}</li>`).join("")}</ol>
<h2 id="questions">The second pass, decided</h2>
<p>Your answers to the second pass, November 28, 2026: every recommendation approved.</p>
${QUESTIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}</h3><p>${why}</p><p class="rec">Decided: ${rec}</p></div>`).join("")}
<h2>Not done in this pass</h2>
<ul class="cn">${COULD_NOT.map((l) => `<li>${l}</li>`).join("")}</ul>
<p class="legend">How to read a card: the light theme on the left, the dark on the right (one above the other on a phone). Tiers: Standard 50 coins, Rare 150, Unique 400; Revolutionary is earned, never sold. Checks under each card: no gray anywhere, every color a token, clean points, the size budget, and the edge at least 3:1 against both grounds (for a background, the words over it at least 4.5:1). Worn back, neck and flag pieces are also checked on all ten heads: they leave every head's eyes and mouth exactly as they are, and stay inside the picture.</p>
${FAMILIES.map(([k, name, list]) => `<h2 id="f-${k}">${name}</h2><p>${famNotes[k]}</p>${list.map(card).join("")}`).join("")}
</main><style>${motionRules(FAMILIES.map(([, , l]) => l.filter((i) => i.family === "effect").map((i) => i.card(2)).join("")).join(""))}</style></body></html>`;
  writeFileSync(join(OUT, "board.html"), html);
  const big = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  await big.goto("file://" + join(OUT, "board.html"));
  await big.waitForTimeout(500);
  await big.screenshot({ path: join(OUT, "board.png"), fullPage: true });
  // recompressed, to keep the picture under 15 MB
  const { execFileSync } = await import("node:child_process");
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.MAX_IMAGE_PIXELS=None;p=sys.argv[1];Image.open(p).save(p,optimize=True)", join(OUT, "board.png")]);
  await browser.close();
  console.log(`board: ${(html.length / 1048576).toFixed(1)} MB html, ${checks.filter((c) => !c.pass).length} failing items`);
}
await build();
