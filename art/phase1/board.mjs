/* The phase 1 design page: the mark with two eyes, the ten heads, and
   every face item and hat on every head. One self-contained HTML file,
   art/phase1/board.html, and its full-page picture, board.png.
   Run: node art/phase1/board.mjs */

import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { theme, contrast } from "../tokens.mjs";
import { mark, SIZES } from "../phase0/mark.mjs";
import { head, HEAD_IDS, CATALOG } from "./heads.mjs";
import { FACE_ITEMS, HEADGEAR, GRADES } from "./items.mjs";
import { picture as todayHead, STYLE as TODAY_STYLE } from "../primates/draw.mjs";
import { runChecks1 } from "./checks.mjs";
import { coinSvg } from "../depot/draw.mjs";
import { head as headBefore } from "./before-r1/heads.mjs";
import { BODY_TODAY } from "../parts/head.mjs";
import { FACE_ITEMS as FACE_BEFORE, HEADGEAR as HATS_BEFORE } from "./before-r1/items.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const cell = (svg, label) => `<figure class="cell">${svg}<figcaption>${esc(label)}</figcaption></figure>`;
const panel = (dark, body) => `<div class="panel ${dark ? "panel--dark" : "panel--light"}">${body}</div>`;
const row = (cells) => `<div class="row">${cells.join("")}</div>`;
const fmt = (n) => n.toFixed(1);
const okc = (b) => (b ? "ok" : "bad");

async function build() {
  const checks = await runChecks1();
  const today = (who, th, size) => `<div class="today" style="--ink:${th === "light" ? "#111111" : "#EDEDED"};--paper:${th === "light" ? "#FFFFFF" : "#111111"}">${todayHead({ who, size })}</div>`;
  const price = (g) => `${coinSvg(14)} ${GRADES[g][1]}`;
  const itemGrid = (items, th) => items.map((it) => `<h4>${esc(it.name)} <span class="grade">${GRADES[it.grade][0]}, ${price(it.grade)}${it.season ? ", seasonal" : ""}</span></h4>${panel(th === "dark", row(HEAD_IDS.map((who) => cell(head(who, th, { size: 88, items: [it] }), CATALOG[who].name.replace("Gorilla, female, with a tuft", "Female, tuft").replace("Gorilla, female", "Female gorilla").replace("Orangutan, flanged, warm hair", "Flanged, warm").replace("Orangutan, flanged", "Flanged").replace("Orangutan, warm hair", "Orangutan, warm").replace("Mandrill, in its colors", "Mandrill, colors")))))}`).join("");

  const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Heads, phase 1</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap">
${TODAY_STYLE}
<style>
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#5C5C5C;--rule:#DEDEDB;--ok:#1F7A3A;--bad:#B3261E;color-scheme:light}
[data-theme="dark"]{--bg:#111111;--card:#1A1A1A;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E;--ok:#6FCF8A;--bad:#FF8A80;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:32px 16px 80px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
h1{font-size:32px;margin:0 0 6px;letter-spacing:-.01em}
h2{font-size:22px;margin:48px 0 6px}
h3{font-size:15px;margin:24px 0 8px}
h4{font-size:14px;margin:18px 0 4px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.grade{font-weight:400;color:var(--muted);display:inline-flex;align-items:center;gap:4px}
p{margin:6px 0 12px;max-width:78ch}
.lede,.legend{color:var(--muted)}.legend{font-size:13px}
button.theme{font:inherit;background:var(--card);color:var(--text);border:1px solid var(--rule);border-radius:8px;padding:8px 14px;cursor:pointer}
.panel{border-radius:12px;padding:14px;margin:8px 0;overflow-x:auto}
.panel--light{background:#FFFFFF;color:#111111}.panel--dark{background:#111111;color:#EDEDED}
.row{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end}
.cell{margin:0;display:flex;flex-direction:column;align-items:center;gap:4px}
.cell figcaption{font-size:11px;opacity:.75;white-space:nowrap}
.cell svg{display:block}
.today svg{display:block}
.pair{display:flex;gap:6px;align-items:flex-end}
table{border-collapse:collapse;width:100%;font-size:13px;background:var(--card)}
th,td{text-align:left;padding:6px 10px;border-bottom:1px solid var(--rule);white-space:nowrap}
th{font-weight:600;color:var(--muted)}td.ok{color:var(--ok)}td.bad{color:var(--bad);font-weight:600}
.tablewrap{overflow-x:auto;border-radius:12px;margin:8px 0}
.dec{background:var(--card);border-radius:12px;padding:14px 18px;margin:10px 0}
.dec h3{margin:0 0 4px}.dec p{margin:2px 0}
</style>
</head>
<body>
<main>
<header><div><h1>The heads, phase 1</h1><p class="lede">The mark with its two eyes, the ten heads redrawn to the standard, and every face item and hat on every head.</p></div><button class="theme" type="button" id="themeBtn">Dark page</button></header>

<h2>1. Decisions</h2>
<p>You approved every open recommendation on November 28, 2026, and asked me to decide the rest by the standard. Each decision, with its reason:</p>
<div class="dec"><h3>The mark has two eyes (L2)</h3><p>The second eye sits left of today's eye, inside the face, on the same line under the brow. Approved.</p></div>
<div class="dec"><h3>Where two eyes cannot both read, the mark keeps one</h3><p>The second eye is drawn where its own width is 2 px or more: the head from 32 px, the whole mark from 96 px. Below that, at the head's 16 and 24 px and the whole mark's 16 to 48 px, it keeps one eye. The standard's ladder keeps only what reads at the smallest sizes, and two eyes a pixel wide merge into one shape.</p></div>
<div class="dec"><h3>The smoothed G bar and the corrected G board</h3><p>Approved, and in the mark from here on.</p></div>
<div class="dec"><h3>Every head speaks the same two-eye language</h3><p>Both eyes under one brow, on one line, about an eye's width apart, the left a little smaller, the nose below and between them. The gorillas take the mark's eyes. The orangutans, the chimpanzee and the mandrills already had two eyes; theirs are redrawn the same way.</p></div>
<div class="dec"><h3>The colored mandrill keeps its red, blue and gold</h3><p>That head exists for its colors, as the warm orangutans exist for their hair. Every other head and face is the theme's ink and paper only.</p></div>
<div class="dec"><h3>Prices follow the grade</h3><p>Standard ${price("standard")}, Rare ${price("rare")}, Unique ${price("unique")}, in GuerillaCoin, as the Depot sets them today. Your red and gold beret is Unique at 400 (C2). The olive, navy and sand berets are Rare and sold like any other item.</p></div>
<div class="dec"><h3>The quill and the earring fit every head (C6)</h3><p>On a head with no ear to see, the orangutans and the mandrills, the quill tucks in where the ear would be and the earring hangs there.</p></div>
<div class="dec"><h3>Items keep their materials' colors, with an ink keyline</h3><p>A hat or a quill that breaks the picture's circle meets the page. So every item has an ink keyline outside its paper halo: lost in the fur, it outlines the item on the page. This is the standard's one outline, where a form meets the ground.</p></div>

<h2>The neck, fixed</h2>
<p>Your note of November 28, 2026: "In certain pictures it looks like a chunk of the neck is missing." The back ran flat from the shoulder and turned up into the skull in a hard corner, so the page showed in a wedge between the back of the head and the case. The back now rises in one line from the top of the shoulder to the back of the skull: one mass from the skull down the nape into the back. The case, the keys, the G's bar, the bandana and the head are where they were. A second cause is gone too: the outline was written with rounded steps that added up, so its end missed its start and the closing line cut a sliver into the back. Each step is now taken from where the written outline is.</p>
<p>The check (art/phase1/nape.mjs) reads each picture's pixels: no page under the line from the shoulder to the skull above the case, and no step in the back's top. Before on the left of each pair, after on the right.</p>
${["light", "dark"].map((th) => panel(th === "dark", `<div class="row">${[256, 96, 48, 32, 24, 16].map((sz) => `<div class="pair">${cell(mark(th, { cut: "whole", size: sz, body: BODY_TODAY }), `Before, ${sz}`)}${cell(mark(th, { cut: "whole", size: sz }), `After, ${sz}`)}</div>`).join("")}</div><div class="row" style="margin-top:10px">${[256, 96, 48, 32, 24, 16].map((sz) => cell(mark(th, { cut: "head", size: sz }), `Head, ${sz}`)).join("")}</div>`)).join("")}
<h3>The check, each size in both themes</h3>
<div class="tablewrap"><table><thead><tr><th>Theme</th><th>Size</th><th>Page pixels between head and case</th><th>Largest step in the back</th><th>Passes</th></tr></thead><tbody>${checks.nape.rows.map((x) => `<tr><td>${x.theme === "light" ? "Light" : "Dark"}</td><td>${x.size} px</td><td>${x.wedge}</td><td>${x.drop.toFixed(2)} units</td><td class="${okc(x.ok)}">${x.ok ? "Yes" : "No"}</td></tr>`).join("")}</tbody></table></div>

<h2>Fixed after your review</h2>
<p>Your notes of November 28, 2026: the monocle goes on the left eye as you see it, the second eye; and every hat must sit properly on its head, the party hat being "way too low". Before on the left of each pair, after on the right, on all ten heads.</p>
<div class="dec"><h3>The monocles, brass and silver</h3><p>Now on the left eye, sized to that eye (about one and a half times its width) and centered on it. The chain falls from the lens's foot and swings a little back toward the cheek, in fine links with no white halo, so it reads as a chain and not as a handle.</p></div>
<div class="dec"><h3>The party hat</h3><p>It stood on the bandana and covered the whole crown. It now stands on each head's own peak, smaller, at the head's angle, its base set a unit into the fur.</p></div>
<div class="dec"><h3>The other hats</h3><p>I measured every hat on every head, and none needed to move: each touches the head, sits on the bandana line, and stays clear of the brow and the eyes. The check now runs on every build of this board (art/phase1/seat.mjs): it fails a hat that reaches below the brow line across the eyes, one that floats above the crown, and a standing hat that sinks into the crown or leaves it; and a monocle that is off the left eye or narrower than it.</p></div>
${[[FACE_BEFORE, FACE_ITEMS, /monocle/], [HATS_BEFORE, HEADGEAR, /^party$/]].map(([B, A, re]) => A.filter((it) => re.test(it.id)).map((it) => { const b = B.find((x) => x.id === it.id); return `<h4>${esc(it.name)}</h4>${panel(false, row(HEAD_IDS.map((who) => `<div class="pair">${cell(headBefore(who, "light", { size: 88, items: [b] }), "Before")}${cell(head(who, "light", { size: 88, items: [it] }), "After")}</div>`)))}${panel(true, row(HEAD_IDS.slice(0, 4).map((who) => `<div class="pair">${cell(headBefore(who, "dark", { size: 88, items: [b] }), "Before")}${cell(head(who, "dark", { size: 88, items: [it] }), "After")}</div>`)))}`; }).join("")).join("")}

<h2>2. The mark, with two eyes</h2>
${["light", "dark"].map((th) => panel(th === "dark", `<div class="row">${SIZES.slice().reverse().map((s) => cell(mark(th, { cut: "head", size: s }), `Head, ${s}`)).join("")}</div><div class="row" style="margin-top:10px">${SIZES.slice().reverse().map((s) => cell(mark(th, { cut: "whole", size: s }), `Whole, ${s}`)).join("")}</div>`)).join("")}

<h2>3. The ten heads</h2>
<p>Each is today's head, rebuilt as clean paths of our own (within a fifth of a unit of today's outline), flat in ink and paper, with the mark's bandana, the mark's evened grin and the two eyes. Today's beside the new at 192 px; the new at the Depot's sizes.</p>
${["light", "dark"].map((th) => panel(th === "dark", HEAD_IDS.map((who) => `<div class="row" style="margin:6px 0">${cell(today(who, th, 160), `Today: ${CATALOG[who].name}`)}${cell(head(who, th, { size: 160 }), "New")}${[96, 48, 32].map((s) => cell(head(who, th, { size: s }), `${s} px`)).join("")}</div>`).join(""))).join("")}

<h2>4. Face items on every head</h2>
<p>Eyewear sits on both eyes of each head; the monocle on the left eye as you see it, the second eye; the quill and the earring at the ear.</p>
${itemGrid(FACE_ITEMS, "light")}
<h3>In dark</h3>
${itemGrid(FACE_ITEMS.slice(0, 2), "dark")}

<h2>5. Headgear on every head</h2>
<p>Every hat but one sits on the bandana's band, which every head shares, at the head's angle. The party hat stands on each head's own crown. Seasonal hats show only on their dates.</p>
${itemGrid(HEADGEAR, "light")}
<h3>In dark</h3>
${itemGrid(HEADGEAR.filter((h) => /beret-owner|boonie|straw/.test(h.id)), "dark")}

<h2>6. The checks</h2>
<p>Run by art/phase1/checks.mjs with art/check.mjs's measures. ${checks.pass ? "Every check passes." : `Failures: ${checks.fails.length}.`} The edge is measured on the drawing without its paper disc, which is the page's own ground.</p>
<h3>The heads</h3>
<div class="tablewrap"><table><thead><tr><th>Head</th><th>Theme</th><th>Size</th><th>Edge contrast</th><th>Points</th><th>File, budget 16 KB</th></tr></thead><tbody>${checks.heads.map((h) => `<tr><td>${esc(CATALOG[h.who].name)}</td><td>${h.theme === "light" ? "Light" : "Dark"}</td><td>${h.size} px</td><td class="${okc(h.edge >= 3)}">${fmt(h.edge)} to 1</td><td class="${okc(h.pts.pass)}">${h.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(h.bytes <= 16384)}">${fmt(h.bytes / 1024)} KB</td></tr>`).join("")}</tbody></table></div>
<h3>Every item, on the gorilla and the warm orangutan at 96 px</h3>
<div class="tablewrap"><table><thead><tr><th>Item</th><th>Head</th><th>Theme</th><th>Edge contrast</th><th>Points</th><th>File, budget 16 KB</th></tr></thead><tbody>${checks.items.map((h) => `<tr><td>${esc(h.name)}</td><td>${esc(CATALOG[h.who].name)}</td><td>${h.theme === "light" ? "Light" : "Dark"}</td><td class="${okc(h.edge >= 3)}">${fmt(h.edge)} to 1</td><td class="${okc(h.pts.pass)}">${h.pts.pass ? "Clean" : "See notes"}</td><td class="${okc(h.bytes <= 16384)}">${fmt(h.bytes / 1024)} KB</td></tr>`).join("")}</tbody></table></div>
<h3>The fit: both eyes on one line, with room for a bridge</h3>
<div class="tablewrap"><table><thead><tr><th>Head</th><th>Eyes off level</th><th>Space between the eyes</th><th>Fits</th></tr></thead><tbody>${checks.fit.map((x) => `<tr><td>${esc(CATALOG[x.who].name)}</td><td>${x.eyesLevel.toFixed(2)} units</td><td>${fmt(x.gap)} units</td><td class="${okc(x.ok)}">${x.ok ? "Yes" : "No"}</td></tr>`).join("")}</tbody></table></div>
<h3>The seats: every hat and the monocle on every head</h3>
<div class="tablewrap"><table><thead><tr><th>Item</th><th>Head</th><th>Seat</th><th>Below the brow line</th><th>Gap over the crown</th><th>Fits</th></tr></thead><tbody>${checks.seats.rows.map((x) => `<tr><td>${esc(x.id)}</td><td>${esc(CATALOG[x.who].name)}</td><td>${x.kind === "monocle" ? "Left eye" : x.seat === "crown" ? "On the crown" : "On the band"}</td><td>${x.kind === "monocle" ? `${x.off.toFixed(2)} units off the eye` : `${x.cover.toFixed(1)} units`}</td><td>${x.kind === "monocle" ? `lens ${x.lensW.toFixed(1)}, eye ${x.eyeW.toFixed(1)}` : x.gap <= 0 ? "None, it overlaps" : `${x.gap.toFixed(1)} units`}</td><td class="${okc(x.ok)}">${x.ok ? "Yes" : esc(x.why)}</td></tr>`).join("")}</tbody></table></div>
<h3>Colors that keep their color</h3>
<div class="tablewrap"><table><thead><tr><th>Pair</th><th>Theme</th><th>Contrast</th></tr></thead><tbody>${checks.colors.map((c) => `<tr><td>${esc(c.what)}</td><td>${c.theme === "light" ? "Light" : "Dark"}</td><td>${fmt(c.ratio)} to 1</td></tr>`).join("")}</tbody></table></div>
</main>
<script>
(function(){var b=document.getElementById("themeBtn"),r=document.documentElement;function set(t){r.setAttribute("data-theme",t);b.textContent=t==="dark"?"Light page":"Dark page";try{localStorage.setItem("p1-theme",t)}catch(e){}}try{var s=localStorage.getItem("p1-theme");if(s)set(s)}catch(e){}b.addEventListener("click",function(){set(r.getAttribute("data-theme")==="dark"?"light":"dark")})})();
</script>
</body>
</html>`;
  writeFileSync(HERE + "board.html", html);
  console.log("board.html", (Buffer.byteLength(html) / 1024 / 1024).toFixed(2), "MB; checks", checks.pass ? "pass" : `fail ${checks.fails.length}`);
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + HERE + "board.html");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: HERE + "board.png", fullPage: true });
  await b.close();
}
build();
