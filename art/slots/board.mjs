/* The phase 6 design page: art/slots/board.html, one self-contained page
   for the owner on a phone or a computer, and board.png: the Keyboard and
   Torso slots (E3), each item with its grade and price, worn, at the
   sizes the site shows, in both themes, fitted on the ten characters, with
   the checks and the decisions. Run: node art/slots/board.mjs */

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { KEYBOARD, TORSO, configOf, PRICE } from "./items.mjs";
import { headWith, wholeWith } from "./torso.mjs";
import { qwerty } from "../parts/qwerty.mjs";
import { HEAD_IDS, CATALOG } from "../depot/items1/kit.mjs";
import { runSlotChecks } from "./check.mjs";
import { pointCheck, edgeContrast } from "../check.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const TH = ["light", "dark"];
const TIER = { standard: "Standard", rare: "Rare", unique: "Unique" };
const fig = (svg, cap) => `<figure>${svg}<figcaption>${cap}</figcaption></figure>`;

const DECISIONS = [
  ["Where the keyboard shows", "The full keyboard replaces the G board in a person's whole figure (a profile's large picture, a share card). A round picture shows the head and shoulders, where there is no keyboard, and the site's own mark always keeps its G.", "The keyboard in the whole figure only, never in the site's mark."],
  ["Where a garment shows", "In a round picture only the collar and the shoulder show, below the circle's edge; in the whole figure the garment covers the back, the shoulders and the arms, under the keyboard.", "Both, as drawn."],
  ["The other nine characters' whole figures", "Phase 1 drew the ten heads; only the gorilla has a whole figure. Every garment is fitted and checked on all ten in the round picture; the keyboard and the whole-figure garments are fitted on the gorilla.", "Draw the nine whole figures next, in the heads' language, and run this page's fit check on them before the slots go live."],
  ["Items and add-ons", "Two keyboards are sold, 60 and 75 percent, each ink and paper as the logo is. Everything else is an add-on that needs one: keycap sets, cases, artisan keys, cables, wrist rests.", "This split: a keyboard first, then its add-ons."],
  ["Blank keycaps and the tilt stand", "Both are drawn and priced as Standard add-ons, but they change no material: they are preferences.", "Make them free settings of any keyboard, not things to buy."],
  ["Prices", "By grade: Standard 50, Rare 150, Unique 400. The 75 percent board, the colored and metal cases, the darker keycap sets, the wrist rests and three artisan keys are Rare; the walnut case, the gorilla artisan key and the parade jacket are Unique.", "As listed on each card."],
  ["Size", "A whole figure with a full keyboard is up to 20 KB at 256 px; phase 0b set 24 KB for it from 192 px (16 KB below).", "Keep phase 0b's budget."],
  ["The try-on", "Phase 0b's customizer (art/phase0b) draws the keyboard with this same code from a form.", "Make it the keyboard's try-on in the Depot."],
];

async function build() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage();
  const C = await runSlotChecks(page, { pointCheck, edgeContrast });
  const pic = (id, th) => C.pictures.find((p) => p.id === id && p.th === th);
  const card = (it, body, extra = "") => `<article class="item" id="${it.id}"><header><h3>${esc(it.name)}</h3><span class="tier t-${it.tier}">${TIER[it.tier]}</span><span class="tag">${it.price} coins</span><span class="tag">${esc(it.kind)}</span></header>${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}<div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="row">${body(th)}</div></div>`).join("")}</div>${extra}<p class="checks">Checks ${pic(it.id, "light").pass && pic(it.id, "dark").pass ? "pass" : "FAIL"}: up to ${(Math.max(pic(it.id, "light").bytes, pic(it.id, "dark").bytes) / 1024).toFixed(1)} KB, edge ${pic(it.id, "light").edge.toFixed(1)}:1 light and ${pic(it.id, "dark").edge.toFixed(1)}:1 dark.</p></article>`;
  const kbBody = (it) => (th) => { const kb = () => qwerty(configOf(it)); return fig(wholeWith(th, 256, null, kb()), "256, a profile") + fig(wholeWith(th, 96, null, kb()), "96") + fig(wholeWith(th, 48, null, kb()), "48"); };
  const torsoBody = (it) => (th) => fig(wholeWith(th, 256, it.key), "256, the whole figure") + fig(wholeWith(th, 256, it.key, qwerty({})), "with a keyboard") + fig(wholeWith(th, 96, it.key), "96") + fig(wholeWith(th, 48, it.key), "48");
  const heads = (it) => `<div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="heads">${HEAD_IDS.map((w) => fig(headWith(w, th, 96, it.key), esc(CATALOG[w].name.replace("Gorilla, female, with a tuft", "Female, tuft").replace("Gorilla, female", "Female").replace(", warm hair", ", warm").replace("Mandrill, in its colors", "Mandrill, colors")))).join("")}</div></div>`).join("")}</div>`;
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
</style></head><body><main>
<h1>Keyboard and Torso, phase 6</h1>
<p class="lead">The two new body slots (E3). The Keyboard slot is the full QWERTY of phase 0b, bought with GuerillaCoin and made your own with add-ons: keycap sets, cases, artisan keys, cables and wrist rests. It takes the G board's place in a person's whole figure, never in the site's mark. The Torso slot is six garments worn on the body, fitted to each of the ten characters. Every item has its grade and price.</p>
<ul class="stats"><li><b>${KEYBOARD.length}</b> keyboard items (2 keyboards, ${KEYBOARD.length - 2} add-ons)</li><li><b>${TORSO.length}</b> garments</li><li>Fit: <b>${C.fit.filter((x) => x.pass).length}</b> of ${C.fit.length} (every garment on ten heads)</li><li>Pictures: <b>${C.pictures.filter((x) => x.pass).length}</b> of ${C.pictures.length} pass</li><li>Legends: <b>${C.legends.filter((x) => x.pass).length}</b> of ${C.legends.length} at 3:1</li></ul>
<h2>Decisions</h2><p>Each with what I recommend.</p>
${DECISIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}</h3><p>${why}</p><p class="rec">I recommend: ${rec}</p></div>`).join("")}
<h2>Keyboard</h2><p>On the gorilla's whole figure, at 256, 96 and 48 px. An add-on is shown on the 60 percent board.</p>
${KEYBOARD.map((it) => card(it, kbBody(it))).join("")}
<h2>Torso</h2><p>Each garment on the whole figure, alone and under a keyboard, then on all ten characters in the round picture at 96 px, where the collar and the shoulder show.</p>
${TORSO.map((it) => card(it, torsoBody(it), heads(it) + `<p class="checks">Fit on ten heads: ${fitOf(it.key).filter((x) => x.pass).length} of ${fitOf(it.key).length}; the eyes and the mouth untouched, nothing outside the body, and the garment showing on every head (at least ${Math.min(...fitOf(it.key).map((x) => x.changed))} pixels at 192 px).</p>`)).join("")}
</main></body></html>`;
  writeFileSync(join(HERE, "board.html"), html);
  const big = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await big.goto("file://" + join(HERE, "board.html"));
  await big.waitForTimeout(400);
  await big.screenshot({ path: join(HERE, "board.png"), fullPage: true });
  await browser.close();
  console.log(`board: ${(html.length / 1048576).toFixed(1)} MB; checks ${C.pass ? "pass" : "fail " + C.fails.length}`);
}
await build();
