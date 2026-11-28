/* The phase 6 design page (the Torso slot and the G board in the body): art/slots/board.html, one self-contained page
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
import { figure as figureBefore } from "./figures-before.mjs";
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
  ["Where the keyboard shows", "Changed by the owner on November 28, 2026: the body always holds the G board, in every picture and on every figure. A person's full keyboard shows on the desk in Quarters, as the skin of the live keyboard and the Stats key map, in a profile showcase and slung on the back (art/keyboards/board.html)."],
  ["Where a garment shows", "In the round picture (the collar and the shoulder) and in the whole figure (the back, the shoulders and the arms, under the keyboard)."],
  ["The other nine characters' whole figures", "Drawn on this page, and every fit check runs on all ten."],
  ["Items and add-ons", "A keyboard first, 60 or 75 percent, then its add-ons."],
  ["Blank keycaps and the tilt stand", "Free settings of any keyboard, not things to buy."],
  ["Prices", "By grade, as listed on each card: Standard 50, Rare 150, Unique 400."],
  ["Size", "A whole figure with a garment: 16 KB under 192 px, 24 KB from 192 px. (The 20 and 32 KB for a figure wearing both a keyboard and a garment no longer arises: the keyboard is not in the body.)"],
  ["The try-on", "Phase 0b's customizer is the keyboard's try-on in the Depot, now on the keyboard's own views (art/keyboards)."],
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
  const torsoBody = (it) => (th) => fig(figure("gorilla", th, 256, { garment: it.key }), "256, with the G board") + fig(figure("gorilla", th, 96, { garment: it.key }), "96") + fig(figure("gorilla", th, 48, { garment: it.key }), "48") + `<span class="sep"></span>` + fig(figure("gorilla", th, 96, { garment: it.key, blend: false }), "before the blend, 96") + fig(figure("gorilla", th, 48, { garment: it.key, blend: false }), "before, 48");
  const short = (w) => esc(CATALOG[w].name.replace("Gorilla, female, with a tuft", "Female, tuft").replace("Gorilla, female", "Female").replace(", warm hair", ", warm").replace("Mandrill, in its colors", "Mandrill, colors"));
  const ten = (o, size = 96) => `<div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="heads">${HEAD_IDS.map((w) => fig(figure(w, th, size, o()), short(w))).join("")}</div></div>`).join("")}</div>`;
  const crop = (svg, vb, w, h) => svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`).replace(/ width="\d+"/, ` width="${w}"`).replace(/ height="\d+"/, ` height="${h}"`);
  const gRow = (it) => (th) => fig(figureBefore("gorilla", th, 256, { garment: it.key }), "before, 256") + fig(figure("gorilla", th, 256, { garment: it.key }), "after, 256") + fig(crop(figureBefore("gorilla", th, 768, { garment: it.key }), "48 32 30 26", 180, 156), "before, the bar and the neck") + fig(crop(figure("gorilla", th, 768, { garment: it.key }), "48 32 30 26", 180, 156), "after") + fig(figure("gorilla", th, 96, { garment: it.key }), "after, 96") + fig(figure("gorilla", th, 48, { garment: it.key }), "after, 48");
  const GB = C.gblend;
  const panel = (title, body, extra = "") => `<article class="item"><header><h3>${title}</h3></header><div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="row">${body(th)}</div></div>`).join("")}</div>${extra}</article>`;
  const heads = (it) => `<p class="note">In the round picture on all ten, at 96 px:</p><div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="heads">${HEAD_IDS.map((w) => fig(headWith(w, th, 96, it.key), short(w))).join("")}</div></div>`).join("")}</div>`;
  const fitOf = (key) => C.fit.filter((x) => x.key === key);

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Torso and the G board</title>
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
<h1>Torso and the G board, phase 6, third pass</h1>
<p class="lead">The Torso slot (E3): six garments worn on the body, fitted to each of the ten characters, with the G board blended into each. The Keyboard slot's items (the full keyboards and their add-ons) now show outside the body, on art/keyboards/board.html. Every item has its grade and price.</p>
<ul class="stats"><li><b>${TORSO.length}</b> garments</li><li>Fit: <b>${C.fit.filter((x) => x.pass).length}</b> of ${C.fit.length} (every garment on ten heads)</li><li>Pictures: <b>${C.pictures.filter((x) => x.pass).length}</b> of ${C.pictures.length} pass</li><li>Legends: <b>${C.legends.filter((x) => x.pass).length}</b> of ${C.legends.length} at 3:1</li><li>Whole figures: <b>${C.figures.filter((x) => x.pass).length}</b> of ${C.figures.length}</li><li>The G board in a garment: <b>${C.gblend.filter((x) => x.pass).length}</b> of ${C.gblend.length}</li></ul>
<h2>The owner's change</h2><div class="q"><h3>The body holds the G board<span class="done">Decided</span></h3><p>"Only the G board looks good inside the gorilla, I no longer want the full keyboard inside the gorilla. We need another way to smartly and in a fun way display the user's full keyboard." The full keyboard is gone from the body on every figure; its pictures, the key bed in the body and the keyboard-and-garment pairs leave this page. The ways a person's keyboard shows are on art/keyboards/board.html. The blend stays, for the G board in each garment.</p></div>
<h2>Decided in the second pass</h2><p>The six questions of the second pass, each decided as recommended. Questions 1, 2 and 4 were about the full keyboard in the body, which the owner has since taken out.</p>
${QUESTIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}<span class="done">Decided</span></h3><p>${why}</p><p class="rec">Decided: ${rec}</p></div>`).join("")}
<h2>Decided in phase 6</h2><p>Phase 6's eight questions, each decided as recommended.</p>
${DECIDED.map(([t, d], i) => `<div class="q"><h3>${i + 1}. ${t}<span class="done">Decided</span></h3><p>${d}</p></div>`).join("")}
<h2>The ten whole figures</h2><p>The nine new figures on the gorilla's body, each with its phase 1 head and the G board in the body, at 256, 96 and 48 px. Checks: ${C.figures.filter((x) => x.pass).length} of ${C.figures.length} pass (size, points, grays, and the edge with the G board and two garments); the eyes and the mouth untouched by every item on all ten: ${C.figFit.filter((x) => x.pass).length} of ${C.figFit.length}.</p>
${panel("At 256 px", (th) => HEAD_IDS.map((w) => fig(figure(w, th, 256), short(w))).join(""))}
${panel("At 96 and 48 px", (th) => HEAD_IDS.map((w) => fig(figure(w, th, 96), short(w)) + fig(figure(w, th, 48), "48")).join(""))}
<h2>The G board in a garment</h2><p>The owner: "For the G keyboard can't we blend that?" Before, the G's bar was a block of cloth laid over the case and past its right edge, and the collar stopped short of the head, so the neck looked cut away. Now the case is drawn with the bar cut out of it: the cloth shows through the cut in its shadow tone, the case's shadow and the tuck hold it, and the cut ends on the case's right edge, which runs on from the bar's lower corner as one line, as in the bare mark. The collar rises to tuck under the jaw, with no keyline at the neck. The mark's own neck is now one line from the shoulder to the skull (art/standard, merged), and every collar and neckline was checked against it: no gap under the back, no cloth above it. Checked on every garment on all ten figures, both themes, at 48, 96, 192 and 256 px: the bar's cloth never outside the case, and nothing but cloth along the neckline up to the head: ${GB.filter((x) => x.pass).length} of ${GB.length} pass.</p>
${TORSO.map((it) => panel(esc(it.name), gRow(it))).join("")}
<p class="note">Every garment with the G board, on all ten, at 96 px:</p>
${TORSO.map((it) => `<p class="note">${esc(it.name)}</p>${ten(() => ({ garment: it.key }))}`).join("")}
<h2>Blends</h2><p>The garment wraps the board: its front edge runs from the collar to the case and tucks behind it, the case casts a soft shadow on the cloth and presses folds into it, a sling runs from the shoulder to the case, and the G's bar shows the cloth through it. At 48 px the garment keeps only its color and collar. The sling's strap is the garment's own: ${TORSO.map((it) => `${esc(it.name.toLowerCase())}, ${STRAPS[it.key]}`).join("; ")}.</p>
<h2>Torso</h2><p>Each garment on the whole figure with the G board, at 256, 96 and 48 px, then before the blend. Below, on all ten characters, in the round picture and in the whole figure.</p>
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
