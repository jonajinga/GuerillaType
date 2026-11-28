/* The phase 6 design page: art/slots/board.html, one self-contained page
   for the owner on a phone or a computer, and board.png: the Keyboard and
   Torso slots (E3), each item with its grade and price, worn, at the
   sizes the site shows, in both themes, fitted on the ten characters, with
   the checks, the decisions, the ten whole figures, the corners and the blends. Run: node art/slots/board.mjs */

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { KEYBOARD, TORSO, configOf, PRICE } from "./items.mjs";
import { headWith, wholeWith } from "./torso.mjs";
import { figure, MATCH, STRAPS } from "./figures.mjs";
import { qwerty as qwertyBefore } from "./qwerty-before.mjs";
import { qwerty } from "../parts/qwerty.mjs";
import { HEAD_IDS, CATALOG } from "../depot/items1/kit.mjs";
import { runSlotChecks } from "./check.mjs";
import { pointCheck, edgeContrast } from "../check.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const TH = ["light", "dark"];
const TIER = { standard: "Standard", rare: "Rare", unique: "Unique" };
const fig = (svg, cap) => `<figure>${svg}<figcaption>${cap}</figcaption></figure>`;

// Phase 6's eight, as the owner decided them (each recommendation taken)
const DECIDED = [
  ["Where the keyboard shows", "The keyboard in the whole figure only, never in the site's mark."],
  ["Where a garment shows", "In the round picture (the collar and the shoulder) and in the whole figure (the back, the shoulders and the arms, under the keyboard)."],
  ["The other nine characters' whole figures", "Drawn on this page, and every fit check runs on all ten."],
  ["Items and add-ons", "A keyboard first, 60 or 75 percent, then its add-ons."],
  ["Blank keycaps and the tilt stand", "Free settings of any keyboard, not things to buy."],
  ["Prices", "By grade, as listed on each card: Standard 50, Rare 150, Unique 400."],
  ["Size", "Phase 0b's budget for a figure with one item: 16 KB under 192 px, 24 KB from 192 px; a figure wearing both a keyboard and a garment, 20 and 32 KB (decided in this pass)."],
  ["The try-on", "Phase 0b's customizer is the keyboard's try-on in the Depot."],
];
const QUESTIONS = [
  ["Keys in a key bed under the G curve", "A rectangle of keys cannot keep an even margin under a large convex curve: either the corner keys cross the curve, as they did, or the margin grows. Each board now has a key bed, a rounded well with an even margin of a fifth of a key on all four sides; the keys sit in it, and the case's G curve is scaled to stay inside the body. The bezel on the right is wider under the curve (60 percent: 1.1 on three sides, 5.7 on the right; 75 percent: 8.4 on the right). The check measures every key against the case outline, its corner radius included, at 48, 96, 192 and 256 px.", "Keep the key bed. It reads as a real case, the margin is even where the eye looks, and nothing overflows at any size."],
  ["The match for each garment", "Each garment has a keycap set and a case that go with it, shown under each garment on this page. The G board stays ink and paper, which goes with all of them.", "Offer the match as the try-on's first suggestion when someone wears both, never as a rule: any set goes on any garment, and the check passes all 336 pairs."],
  ["The sling", "From 64 px up, a strap runs from the shoulder to the case's top left corner, in the garment's own strap color (leather, khaki, olive or gold), with a brass ring. At 48 px it drops, and the garment shows only its color and collar.", "Keep the sling on every garment. It is what makes the case sit in the body rather than on it."],
  ["Size when a keyboard and a garment are worn together", "Both at once come to up to 20 KB under 192 px and 29 KB at 256 px, over phase 0b's 16 and 24 KB.", "Allow 20 KB under 192 px and 32 KB from 192 px for a figure wearing both, as the check now does. Each alone stays in phase 0b's budget."],
  ["One body for all ten", "The nine new whole figures share the gorilla's body and its body language (phase 0's whole cut), with each character's own head from phase 1: the orangutan's warm hair and the mandrill's red, blue and gold kept, and the G board in the body as the mark has it. One body means one fit for every garment and keyboard.", "Keep one body for all ten now. If a character later needs its own body, every garment is fitted again by the same check."],
  ["The key bed at 48 px", "Under 3.5 px a key, the bed is not drawn: the keys simplify to rows, each a pixel inside the case.", "Keep it. At 48 px the rows read as a keyboard and the bed would only blur them."],
];

async function build() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage();
  const C = await runSlotChecks(page, { pointCheck, edgeContrast });
  const pic = (id, th) => C.pictures.find((p) => p.id === id && p.th === th);
  const card = (it, body, extra = "") => `<article class="item" id="${it.id}"><header><h3>${esc(it.name)}</h3><span class="tier t-${it.tier}">${TIER[it.tier]}</span><span class="tag">${it.price} coins</span><span class="tag">${esc(it.kind)}</span></header>${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}<div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="row">${body(th)}</div></div>`).join("")}</div>${extra}<p class="checks">Checks ${pic(it.id, "light").pass && pic(it.id, "dark").pass ? "pass" : "FAIL"}: up to ${(Math.max(pic(it.id, "light").bytes, pic(it.id, "dark").bytes) / 1024).toFixed(1)} KB, edge ${pic(it.id, "light").edge.toFixed(1)}:1 light and ${pic(it.id, "dark").edge.toFixed(1)}:1 dark.</p></article>`;
  const kbBody = (it) => (th) => { const kb = () => qwerty(configOf(it)); return fig(figure("gorilla", th, 256, { kb: kb() }), "256, a profile") + fig(figure("gorilla", th, 96, { kb: kb() }), "96") + fig(figure("gorilla", th, 48, { kb: kb() }), "48") + `<span class="sep"></span>` + fig(wholeWith(th, 96, null, qwertyBefore(configOf(it))), "before, 96") + fig(wholeWith(th, 48, null, qwertyBefore(configOf(it))), "before, 48"); };
  const mk = (it) => ({ layout: "60", colorway: MATCH[it.key].colorway, case: MATCH[it.key].case });
  const torsoBody = (it) => (th) => fig(figure("gorilla", th, 256, { garment: it.key }), "256, with the G board") + fig(figure("gorilla", th, 256, { garment: it.key, kbCfg: mk(it) }), "with its matched keyboard") + fig(figure("gorilla", th, 96, { garment: it.key }), "96") + fig(figure("gorilla", th, 96, { garment: it.key, kbCfg: mk(it) }), "96, keyboard") + fig(figure("gorilla", th, 48, { garment: it.key }), "48") + fig(figure("gorilla", th, 48, { garment: it.key, kbCfg: mk(it) }), "48, keyboard") + `<span class="sep"></span>` + fig(figure("gorilla", th, 96, { garment: it.key, blend: false }), "before, 96") + fig(figure("gorilla", th, 96, { garment: it.key, kbCfg: mk(it), blend: false }), "before, keyboard") + fig(figure("gorilla", th, 48, { garment: it.key, kbCfg: mk(it), blend: false }), "before, 48");
  const short = (w) => esc(CATALOG[w].name.replace("Gorilla, female, with a tuft", "Female, tuft").replace("Gorilla, female", "Female").replace(", warm hair", ", warm").replace("Mandrill, in its colors", "Mandrill, colors"));
  const ten = (o, size = 96) => `<div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="heads">${HEAD_IDS.map((w) => fig(figure(w, th, size, o()), short(w))).join("")}</div></div>`).join("")}</div>`;
  const crop = (svg, vb, w, h) => svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`).replace(/ width="\d+"/, ` width="${w}"`).replace(/ height="\d+"/, ` height="${h}"`);
  const CW = { colorway: "retro", case: "walnut" };
  const cornerRow = (layout) => (th) => { const a = figure("gorilla", th, 768, { kbCfg: { layout, ...CW } }), b = wholeWith(th, 768, null, qwertyBefore({ layout, ...CW })); return fig(crop(b, "8 44 30 34", 180, 204), "before, left") + fig(crop(b, "58 44 30 34", 180, 204), "before, right") + fig(crop(a, "8 44 30 34", 180, 204), "after, left") + fig(crop(a, "58 44 30 34", 180, 204), "after, right") + `<span class="sep"></span>` + fig(wholeWith(th, 96, null, qwertyBefore({ layout, ...CW })), "before, 96") + fig(figure("gorilla", th, 96, { kbCfg: { layout, ...CW } }), "after, 96") + fig(wholeWith(th, 48, null, qwertyBefore({ layout, ...CW })), "before, 48") + fig(figure("gorilla", th, 48, { kbCfg: { layout, ...CW } }), "after, 48"); };
  const panel = (title, body, extra = "") => `<article class="item"><header><h3>${title}</h3></header><div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="row">${body(th)}</div></div>`).join("")}</div>${extra}</article>`;
  const heads = (it) => `<p class="note">In the round picture on all ten, at 96 px:</p><div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="heads">${HEAD_IDS.map((w) => fig(headWith(w, th, 96, it.key), short(w))).join("")}</div></div>`).join("")}</div><p class="note">The whole figure on all ten, with its matched keyboard, at 96 px:</p>${ten(() => ({ garment: it.key, kbCfg: mk(it) }))}`;
  const fitOf = (key) => C.fit.filter((x) => x.key === key);

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Keyboard and Torso</title>
<style>
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#555555;--rule:#E2E2E0}
@media (prefers-color-scheme:dark){:root{--bg:#161616;--card:#1E1E1E;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:28px;margin:0 0 8px} h2{font-size:22px;margin:44px 0 4px} h2+p{margin:0 0 14px;color:var(--muted)} h3{font-size:16px;margin:0}
.lead{max-width:760px;color:var(--muted)}
.stats{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:12px 0} .stats li{background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:8px 12px;font-size:14px}
.q{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:12px 16px;margin:10px 0} .q p{margin:4px 0} .q .rec{font-weight:600}
.item{background:var(--card);border:1px solid var(--rule);border-radius:14px;padding:12px;margin:12px 0}
.item header{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:8px}
.tier,.tag{font-size:12px;border-radius:999px;padding:2px 9px;border:1px solid var(--rule)}
.t-standard{background:#E9E9E6;color:#222} .t-rare{background:#1F8585;color:#fff;border-color:#1F8585} .t-unique{background:#A27A0C;color:#fff;border-color:#A27A0C}
.note{margin:0 0 8px;color:var(--muted)}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px} @media (max-width:860px){.themes{grid-template-columns:1fr}}
.th{border-radius:10px;padding:10px;min-width:0;overflow:hidden} .th.light{background:#F4F4F3;color:#111} .th.dark{background:#1A1A1A;color:#EDEDED}
.row,.heads{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}
figure{margin:0;display:flex;flex-direction:column;gap:4px} figcaption{font-size:12px;opacity:.7} figure svg{max-width:100%;height:auto}
.heads figure{width:96px} .heads figcaption{font-size:11px}
.checks{font-size:12.5px;color:var(--muted);margin:8px 0 0}
.sep{width:1px;align-self:stretch;background:currentColor;opacity:.25;margin:0 4px}
.done{font-size:12px;border-radius:999px;padding:2px 9px;background:#1F8585;color:#fff;margin-left:6px}
table{border-collapse:collapse;font-size:13.5px;margin:8px 0} td,th{border-bottom:1px solid var(--rule);padding:4px 10px;text-align:left}
</style></head><body><main>
<h1>Keyboard and Torso, phase 6, second pass</h1>
<p class="lead">The two new body slots (E3). The Keyboard slot is the full QWERTY of phase 0b, bought with GuerillaCoin and made your own with add-ons: keycap sets, cases, artisan keys, cables and wrist rests. It takes the G board's place in a person's whole figure, never in the site's mark. The Torso slot is six garments worn on the body, fitted to each of the ten characters. Every item has its grade and price.</p>
<ul class="stats"><li><b>${KEYBOARD.length}</b> keyboard items (2 keyboards, ${KEYBOARD.length - 2} add-ons)</li><li><b>${TORSO.length}</b> garments</li><li>Fit: <b>${C.fit.filter((x) => x.pass).length}</b> of ${C.fit.length} (every garment on ten heads)</li><li>Pictures: <b>${C.pictures.filter((x) => x.pass).length}</b> of ${C.pictures.length} pass</li><li>Legends: <b>${C.legends.filter((x) => x.pass).length}</b> of ${C.legends.length} at 3:1</li><li>Whole figures: <b>${C.figures.filter((x) => x.pass).length}</b> of ${C.figures.length}</li><li>Keyboard and garment pairs: <b>${C.combos.filter((x) => x.pass).length}</b> of ${C.combos.length}</li><li>Corners: <b>${C.corners.filter((x) => x.pass).length}</b> of ${C.corners.length}</li></ul>
<h2>Decided in this pass</h2><p>The six questions of the second pass, each decided as recommended.</p>
${QUESTIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}<span class="done">Decided</span></h3><p>${why}</p><p class="rec">Decided: ${rec}</p></div>`).join("")}
<h2>Decided in phase 6</h2><p>Phase 6's eight questions, each decided as recommended.</p>
${DECIDED.map(([t, d], i) => `<div class="q"><h3>${i + 1}. ${t}<span class="done">Decided</span></h3><p>${d}</p></div>`).join("")}
<h2>The ten whole figures</h2><p>The nine new figures on the gorilla's body, each with its phase 1 head and the G board in the body, at 256, 96 and 48 px. Checks: ${C.figures.filter((x) => x.pass).length} of ${C.figures.length} pass (size, points, grays, and the edge with the G board, a keyboard, the jacket, and both); the eyes and the mouth untouched by every item on all ten: ${C.figFit.filter((x) => x.pass).length} of ${C.figFit.length}.</p>
${panel("At 256 px", (th) => HEAD_IDS.map((w) => fig(figure(w, th, 256), short(w))).join(""))}
${panel("At 96 and 48 px", (th) => HEAD_IDS.map((w) => fig(figure(w, th, 96), short(w)) + fig(figure(w, th, 48), "48")).join(""))}
<h2>Corners</h2><p>Every key now sits inside the case with an even margin, the corner keys clear of the corner radius, and the case corner is one curve. Close crops of a colored set (retro keys, walnut case), before and after, then the whole board at 96 and 48 px.</p>
${panel("60 percent", cornerRow("60"))}
${panel("75 percent", cornerRow("75"))}
<table><tr><th>Board</th><th>Size</th><th>Keys drawn</th><th>Outside the case</th><th>Even margin</th><th>Result</th></tr>${C.corners.map((r) => `<tr><td>${r.layout} percent</td><td>${r.size} px</td><td>${r.keys}</td><td>${r.outside}</td><td>${r.even ? "yes" : "no"}</td><td>${r.pass ? "pass" : "FAIL"}</td></tr>`).join("")}</table>
<h2>Blends</h2><p>The garment wraps the board: its front edge runs from the collar to the case and tucks behind it, the case casts a soft shadow on the cloth and presses folds into it, a sling runs from the shoulder to the case, and the G's bar shows the cloth through it. At 48 px the garment keeps only its color and collar. Each garment below shows the G board and its matched keyboard after, then before. Keyboard and garment pairs checked: ${C.combos.filter((x) => x.pass).length} of ${C.combos.length}.</p>
<table><tr><th>Garment</th><th>Keycaps</th><th>Case</th><th>Sling</th><th>Why</th></tr>${TORSO.map((it) => `<tr><td>${esc(it.name)}</td><td>${MATCH[it.key].colorway}</td><td>${MATCH[it.key].case || "the keyboard's own"}</td><td>${STRAPS[it.key]}</td><td>${esc(MATCH[it.key].why)}</td></tr>`).join("")}</table>
<h2>Keyboard</h2><p>On the gorilla's whole figure, at 256, 96 and 48 px, then before this pass at 96 and 48. An add-on is shown on the 60 percent board.</p>
${KEYBOARD.map((it, i) => card(it, kbBody(it), i < 2 ? `<p class="note">On all ten, at 96 px:</p>${ten(() => ({ kb: qwerty(configOf(it)) }))}` : "")).join("")}
<h2>Torso</h2><p>Each garment on the whole figure with the G board and with its matched keyboard, at 256, 96 and 48 px, then before the blend. Below, on all ten characters, in the round picture and in the whole figure.</p>
${TORSO.map((it) => card(it, torsoBody(it), heads(it) + `<p class="checks">Fit on ten heads: ${fitOf(it.key).filter((x) => x.pass).length} of ${fitOf(it.key).length}; the eyes and the mouth untouched, nothing outside the body, and the garment showing on every head (at least ${Math.min(...fitOf(it.key).map((x) => x.changed))} pixels at 192 px).</p>`)).join("")}
</main></body></html>`;
  writeFileSync(join(HERE, "board.html"), html);
  const big = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await big.goto("file://" + join(HERE, "board.html"));
  await big.waitForTimeout(400);
  await big.screenshot({ path: join(HERE, "board.png"), fullPage: true });
  // (recompressed, to keep the PNG small)
  const { execFileSync } = await import("node:child_process");
  execFileSync("python3", ["-c", "import sys;from PIL import Image;p=sys.argv[1];im=Image.open(p);im.save(p,optimize=True)", join(HERE, "board.png")]);
  await browser.close();
  console.log(`board: ${(html.length / 1048576).toFixed(1)} MB; checks ${C.pass ? "pass" : "fail " + C.fails.length}`);
}
await build();
