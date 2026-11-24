// The vector sample (the owner's request of 24 November 2026): the
// gorilla refined, its expressions, the orangutan with cheek pads to the
// same standard, one quarters room and one camp ground with their
// motions, and both scenes on the Quarters and camp pages.
//
// node art/vector-best/board.mjs [letter]   (a to f; all by default)
//
// Writes art/vector-best/vector-best-<letter>.png at deviceScaleFactor 2,
// and the drawings as standalone SVG files in art/vector-best/svg/. The
// page mocks use the site's own stylesheets from a built site (GT_SITE,
// default the main checkout's _site); nothing here builds the site.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import http from "node:http";
import { TOKENS_CSS, svgStyle, MATERIALS, bandTones } from "./tokens.mjs";
import * as G from "./characters.mjs";
import * as S from "./scenes.mjs";
import { resetIds } from "./shade.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const require = createRequire(import.meta.url);
const SITE = process.env.GT_SITE || [join(ROOT, "_site"), resolve(ROOT, "../../../_site")].find((d) => existsSync(join(d, "assets/css/global.css")));
const only = process.argv[2] || "";

const css = (f) => readFileSync(join(SITE, "assets/css", f), "utf8").replaceAll("url(/assets/fonts/", "url(/src/assets/fonts/");
const STYLES = { "global.css": css("global.css"), "page-all.css": css("page-all.css"), "fonts.css": css("fonts.css") };
const PAGES = new Map();
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (u.startsWith("/css/")) { res.writeHead(200, { "content-type": "text/css" }); return res.end(STYLES[u.slice(5)] || ""); }
  if (u.startsWith("/page/")) { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(PAGES.get(u.slice(6)) || ""); }
  const f = join(ROOT, u);
  if (!f.startsWith(ROOT) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const type = { ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" }[extname(f)] || "application/octet-stream";
  res.writeHead(200, { "content-type": type }); res.end(readFileSync(f));
});

const icon = (name) => readFileSync(join(ROOT, "src/assets/img/icons", `${name}.svg`), "utf8").replace(/<\?xml[^>]*>/, "").trim();
const TODAY_ROOM = readFileSync(join(HERE, "today/today-room.svg"), "utf8");
const TODAY_CAMP = readFileSync(join(HERE, "today/today-camp.svg"), "utf8");

/* ---- the page mocks, on the site's own CSS -------------------------- */
const MOCK_CSS = `${TOKENS_CSS}
body{min-height:0;background:var(--bg-0);color:var(--fg-0);font-family:var(--font-sans)}
html,body{height:auto!important;min-height:0!important}
.mock{--ink-c:var(--fg-0);--paper-c:var(--bg-0);--vb-disc:var(--bg-2)}
.mock .site-main{min-height:0;padding-bottom:var(--space-7)}
.qt-page{width:100%;max-width:34rem;margin-inline:auto}
.qt-page .page-title{margin-bottom:var(--space-4)}
.qt-page .glist{margin-top:var(--space-6)}
@media (min-width:1024px){.qt-page{max-width:var(--col-book)}.qt-cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:var(--space-7);align-items:start}.qt-cols .glist{margin-top:0}}
.qt-scene{margin:0;border-radius:var(--radius);background:var(--bg-1);overflow:hidden}
.qt-scene svg{display:block;width:100%;height:auto}
.qt-scene figcaption{display:flex;justify-content:space-between;gap:var(--space-3);flex-wrap:wrap;padding:var(--space-3) var(--space-4);font-size:var(--fs-200);color:var(--fg-2)}
.qt-scene figcaption b{color:var(--fg-0);font-weight:var(--fw-semibold);font-size:var(--fs-300)}
.mock-header{display:flex;align-items:center;justify-content:space-between;padding:0 var(--frame-pad);min-height:60px;border-bottom:1px solid var(--rule-soft);font-weight:var(--fw-bold);font-size:var(--fs-400)}
.mock-header nav{display:flex;gap:var(--space-6);font-weight:var(--fw-medium);font-size:var(--fs-300);color:var(--fg-1)}
.mock-header .ic{display:flex;gap:var(--space-3)}.mock-header .ic svg{width:22px;height:22px}
.mock-phonehead{display:flex;align-items:center;justify-content:space-between;padding:0 var(--gutter);min-height:52px;border-bottom:1px solid var(--rule-soft);font-weight:var(--fw-bold)}
.mock-phonehead svg{width:22px;height:22px}
.mock-tabs{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--rule-soft);padding:6px 0 10px;font-size:var(--fs-100);color:var(--fg-2);text-align:center}
.mock-tabs span[aria-current]{color:var(--fg-0);font-weight:var(--fw-semibold)}`;

function title(heading, o = {}) {
  return `<header class="page-title"><a class="page-title__back" href="#">${icon("chevron-left")}<span>${o.back}</span></a>`
    + `<h1 class="page-title__heading">${heading}</h1><div class="page-title__actions"><a class="info-btn" href="#" aria-label="About ${heading}">${icon("info")}</a></div>`
    + (o.lede ? `<p class="page-title__lede">${o.lede}</p>` : "") + `</header>`;
}
const rows = (t, list) => `<div class="glist"><section class="glist__group">${t ? `<h2 class="glist__title">${t}</h2>` : ""}<ul class="glist__rows">`
  + list.map((r) => `<li><a class="glist__row" href="#"><span class="glist__label">${r.label}${r.sub ? `<span class="glist__sub">${r.sub}</span>` : ""}</span>${r.value ? `<span class="glist__value">${r.value}</span>` : ""}<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></a></li>`).join("")
  + `</ul></section></div>`;

function doc(body, theme, w) {
  const phone = w < 768;
  return `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=${w}">`
    + `<link rel="stylesheet" href="/css/fonts.css"><link rel="stylesheet" href="/css/global.css"><link rel="stylesheet" href="/css/page-all.css"><style>${MOCK_CSS}</style></head><body class="mock">`
    + (phone ? `<div class="mock-phonehead"><span>GuerillaType</span><span style="display:flex;gap:14px">${icon("search")}${icon("menu")}</span></div>`
      : `<div class="mock-header"><span>GuerillaType</span><nav><span>Practice</span><span>Learn</span><span>Library</span><span>Compete</span><span>You</span></nav><span class="ic">${icon("search")}${icon("settings")}${icon("circle-user")}</span></div>`)
    + `<main class="site-main">${body}</main>`
    + (phone ? `<div class="mock-tabs">${["Practice", "Learn", "Library", "Compete", "You"].map((t) => `<span${t === "You" ? " aria-current" : ""}>${t}</span>`).join("")}</div>` : "")
    + `</body></html>`;
}
let frameN = 0;
function frame(body, { theme = "light", kind = "phone", caption = "" } = {}) {
  const w = kind === "phone" ? 390 : 1440;
  const id = `f${++frameN}.html`;
  PAGES.set(id, doc(body, theme, w));
  const scale = kind === "phone" ? 1 : 0.5;
  return `<figure class="fr fr--${kind} fr--${theme}"><div class="fr__box" style="width:${w * scale}px"><iframe src="/page/${id}" data-scale="${scale}" style="width:${w}px;transform:scale(${scale});transform-origin:0 0" scrolling="no"></iframe></div><figcaption>${caption}</figcaption></figure>`;
}

/* ---- the sheets ------------------------------------------------------ */
const BOARD_CSS = `${TOKENS_CSS}
@font-face{font-family:"Inter B";src:url(/src/assets/fonts/site/inter-latin-400-normal.woff2)}
@font-face{font-family:"Inter B";font-weight:600;src:url(/src/assets/fonts/site/inter-latin-600-normal.woff2)}
@font-face{font-family:"Inter B";font-weight:700;src:url(/src/assets/fonts/site/inter-latin-700-normal.woff2)}
*{box-sizing:border-box} body{margin:0;background:#E9E9E6;color:#111;font-family:"Inter B",sans-serif}
.board{width:1600px;padding:48px}.board.wide{width:1760px}
h1{font-size:34px;margin:0 0 8px;letter-spacing:-.02em}.lede{max-width:1150px;font-size:15px;line-height:1.55;color:#3a3a3a;margin:0 0 8px}
h2{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#444;margin:36px 0 14px}
.row{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
.panel{border-radius:18px;padding:22px;background:#fff;--ink-c:#111;--paper-c:#fff}
.panel.vb--dark{background:#111;color:#EDEDED;--ink-c:#EDEDED;--paper-c:#111}
.panel .muted{color:#5C5C5C}.panel.vb--dark .muted{color:#9B9B9B}
.panel+.panel{margin-top:16px}
.sizes{display:flex;gap:18px;align-items:flex-end}
.sizes figure,.strip figure,.cell{margin:0;text-align:center;font-size:12px}
.sizes figcaption,.strip figcaption,.cell figcaption{margin-top:6px;color:inherit;opacity:.7}
.lbl{width:86px;flex:none;font-size:13px;font-weight:600;align-self:center;text-align:left}
.grp{display:flex;gap:40px;align-items:flex-end}
.sizes-row{display:flex;align-items:flex-end;gap:16px;padding:10px 0}
.sizes-row+.sizes-row{border-top:1px solid rgba(128,128,128,.25)}
.rules{columns:2;column-gap:40px;font-size:13.5px;line-height:1.5;color:#222;margin:0;padding-left:20px;max-width:1500px}
.rules li{break-inside:avoid;margin:0 0 8px}
.sw{display:flex;gap:10px;flex-wrap:wrap}.sw div{display:flex;flex-direction:column;gap:3px;font-size:11px}
.sw i{display:flex;width:84px;height:30px;border-radius:6px;overflow:hidden}.sw i b{flex:1}
.strip{display:flex;gap:14px;align-items:flex-start}.strip svg{display:block;border-radius:8px}
.strip .still{padding-left:14px;border-left:2px dashed rgba(128,128,128,.5)}
.st-name{font-size:14px;font-weight:600;margin:0 0 4px}.st-note{font-size:12.5px;line-height:1.45;margin:0 0 10px;max-width:900px}
.scene2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.scene2 .panel{margin-top:0}.scene2 svg{width:100%;height:auto;display:block;border-radius:10px}
.note{font-size:12.5px;color:#555;margin:8px 0 0;max-width:1100px;line-height:1.5}
.fr{margin:0}.fr__box{border-radius:22px;overflow:hidden;box-shadow:0 1px 3px #0002,0 8px 24px #0001;background:#fff}
.fr--dark .fr__box{background:#111}.fr iframe{border:0;display:block;height:600px}
.fr figcaption{max-width:390px;margin-top:8px;font-size:12px;line-height:1.45;color:#555}.fr--computer figcaption{max-width:720px}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.vs h3{font-size:14px;margin:0 0 8px}
`;
const sheet = (t, lede, body, cls = "") => `<!doctype html><html><head><meta charset="utf-8"><style>${BOARD_CSS}</style></head><body><div class="board ${cls}"><h1>${t}</h1><p class="lede">${lede}</p>${body}</div></body></html>`;
const panel = (dark, body) => `<div class="panel vb${dark ? " vb--dark" : ""}">${body}</div>`;
const fig = (svg, cap, cls = "") => `<figure class="${cls}">${svg}<figcaption>${cap}</figcaption></figure>`;
const SIZES = [24, 32, 64, 128, 192, 256];

const RULES = [
  "<b>Silhouette first.</b> The outline is today's mark, point for point, so it is the same mark at 24 px. New work only adds tone inside it.",
  "<b>No outlines on a character.</b> Parts are told apart by tone. The one keyline is the theme's ink where two fixed colors meet: a colored bandana on the orangutan's warm hair, 5 units wide.",
  "<b>Corners.</b> Living masses are all curves. Made things (the keyboard, a key, a frame, a book) have a 3-unit radius in the mark's 512 box; scene furniture 1 to 2.5 units in the 400 box. Pupils and glints are circles. Only the brow's hair and a tail's tip come to a point.",
  "<b>One light, upper left.</b> Each shape has a base tone, a lo plane along its lower right (about 2 percent of the head's width) and a thinner hi plane along its upper left. Overhangs cast down and right in the lower part's lo tone: the bandana on the head, the jaw on the neck, the keyboard on the body.",
  "<b>Tones are tokens.</b> Every tone is a CSS custom property (--vb-ink-hi, --vb-ink, --vb-ink-lo, and so on). Dark has its own values, not light's turned over, so the light still comes from the upper left: in dark the fur is pale and its lo plane a gray, its hi plane white.",
  "<b>Fixed colors.</b> A bandana, the orangutan's hair, fire and a book's cloth keep their color in both themes; their hi and lo are mixed from the one color toward warm white and deep brown, never black, so the shade keeps the hue.",
  "<b>The eye.</b> A paper almond tilted with the face, an ink pupil toward the front, one paper glint at the pupil's upper left, and lids that are shapes of the face's own tone closing over it. The brow is drawn after the eye, so a lowered brow is the lid.",
  "<b>The brow.</b> One paper ridge with its hair along the lower edge. An expression only moves it and turns it about its back end.",
  "<b>The mouth.</b> Filled shapes, never strokes. A closed smile is a crescent with tapered ends; an open mouth is ink with the teeth a paper band and the tongue the ink's own hi tone; the lower lip is its own small crescent.",
  "<b>Sizes.</b> Below 48 px the drawing is flat, and is today's mark exactly. From 48 px it adds the new eye and the lo planes; from 96 px the hi planes and the glint.",
  "<b>Strokes only for lines in the world:</b> a string, a guy rope, rain. Round caps.",
  "<b>Motion is built in.</b> What moves is a group with its own pivot (the tails about the knot, the lid over the eye, the brow about its back end), and every frame of a shape has the same points, so anime.js tweens one number or morphs one path and never redraws a part.",
];

function swatches(dark) {
  const mode = dark ? "dark" : "light";
  const one = (name, t) => `<div><i>${t.map((c) => `<b style="background:${c}"></b>`).join("")}</i><span class="muted">${name}</span></div>`;
  return `<div class="sw">${["ink", "paper", "wood", "wall", "brass", "canvas", "grass", "leaf"].map((m) => one(m, MATERIALS[m][mode])).join("")}${one("teal (fixed)", bandTones("#1F8585"))}${one("gold (fixed)", bandTones("#B08A12"))}${one("warm hair (fixed)", bandTones("#B0521F"))}</div>`;
}

const SHEETS = {
  a() {
    let body = `<h2>The shape language</h2><ol class="rules">${RULES.map((r) => `<li>${r}</li>`).join("")}</ol>`;
    body += `<h2>Tones: hi, base and lo, in light and in dark</h2><div class="row">${panel(false, swatches(false))}${panel(true, swatches(true))}</div>`;
    body += `<h2>Today and refined, at 24, 32, 64, 128, 192 and 256 px</h2>`;
    for (const dark of [false, true]) {
      const line = (lbl, fn, cut) => `<div class="sizes-row"><span class="lbl">${lbl}</span><div class="sizes">${SIZES.map((s) => fig(fn({ cut, size: s }), s)).join("")}</div></div>`;
      body += panel(dark, `<div><div>${line("Today, whole", (o) => G.todayGorilla({ ...o, expr: "grin" }), "whole") + line("Refined, whole", (o) => G.gorilla({ ...o, expr: "grin" }), "whole")}</div>`
        + `<div>${line("Today, head", (o) => G.todayGorilla({ ...o, expr: "grin" }), "head") + line("Refined, head", (o) => G.gorilla({ ...o, expr: "grin" }), "head")}</div></div>`);
    }
    body += `<p class="note">At 24 and 32 px the refined drawing is today's mark exactly: shading and the new eye switch on at 48 px, where they can be seen. Both cuts are shown: the whole mark (the mascot) and the head in a picture's disc. The grin is the default face of this set.</p>`;
    body += `<h2>How it is built, at 256 px</h2>`;
    for (const dark of [false, true]) {
      body += panel(dark, `<div class="sizes">`
        + fig(G.gorilla({ cut: "whole", size: 256, tier: 0 }), "1. The silhouette, flat: today")
        + fig(G.gorilla({ cut: "whole", size: 256, tier: 1 }), "2. The lo planes, cast shadows and the new eye")
        + fig(G.gorilla({ cut: "whole", size: 256, tier: 2 }), "3. The hi planes and the glint")
        + fig(G.gorilla({ cut: "whole", size: 256, band: "teal" }), "4. A colored bandana: fold, knot and hem")
        + fig(G.gorilla({ cut: "whole", size: 256, band: "red", expr: "proud" }), "5. Another face, another color") + `</div>`);
    }
    return sheet("The gorilla, refined", "The same gorilla, drawn to a fixed shape language: one light from the upper left, a lo and a hi tone on every shape, tones that are CSS custom properties with their own values in dark, and parts built to move. Ink and paper follow the theme; only the bandana keeps its color.", body);
  },
  b() {
    let body = `<h2>Five expressions, built from the same parts</h2><p class="note" style="margin:0 0 12px">Each changes only three things: the eye (its lids, or a shape for wide and shut), the brow (moved and turned about its back end), and the mouth (today's own mouth shapes). Nothing else is redrawn, so the face is always the same gorilla, and one expression can tween into the next.</p>`;
    for (const dark of [false, true]) {
      body += panel(dark, `<div class="sizes">${G.EXPRESSION_IDS.map((e) => fig(G.gorilla({ cut: "head", size: 200, expr: e }), G.EXPRESSIONS[e].name)).join("")}</div>`
        + `<div class="sizes" style="margin-top:14px">${G.EXPRESSION_IDS.map((e) => fig(G.gorilla({ cut: "whole", size: 140, expr: e }), "")).join("")}<span class="muted" style="font-size:12px;align-self:center;max-width:180px">The whole mark takes the same five.</span></div>`);
    }
    body += panel(false, `<div class="sizes-row"><span class="lbl">Today</span><div class="sizes">${G.EXPRESSION_IDS.map((e) => fig(G.todayGorilla({ cut: "head", size: 120, expr: e }), G.EXPRESSIONS[e].today)).join("")}</div><span class="muted" style="font-size:12px;max-width:360px;align-self:center">Today's faces change only the eye sliver and the mouth; the brow never moves, so surprise, fatigue and focus read alike at a glance.</span></div>`);
    body += `<h2>Parts that move</h2>`;
    const blink = [0, 0.55, 1, 0.3], tails = [0, -7, -11, -4];
    for (const dark of [false, true]) {
      body += panel(dark, `<p class="st-name">A blink (0.18 seconds), the lid's one number</p><div class="strip">${blink.map((b, i) => fig(G.gorilla({ cut: "head", size: 150, blink: b }), `Frame ${i + 1}`)).join("")}</div>`
        + `<p class="st-name" style="margin-top:14px">The tails in a breeze (1.6 seconds, a loop), turned about the knot</p><div class="strip">${tails.map((t, i) => fig(G.gorilla({ cut: "head", size: 150, band: "teal", tail: t }), `Frame ${i + 1}`)).join("")}</div>`);
    }
    body += `<h2>The orangutan with cheek pads, to the same standard</h2>`;
    for (const dark of [false, true]) {
      const sz = [32, 64, 128, 192];
      body += panel(dark, `<div class="sizes-row"><span class="lbl">Today</span><div class="sizes">${sz.map((s) => fig(G.todayOrangutan({ size: s, band: "gold" }), s)).join("")}</div><span class="lbl" style="margin-left:30px">Refined</span><div class="sizes">${sz.map((s) => fig(G.orangutan({ size: s, band: "gold" }), s)).join("")}</div></div>`
        + `<div class="sizes-row"><span class="lbl">Expressions</span><div class="sizes">${G.EXPRESSION_IDS.map((e) => fig(G.orangutan({ size: 150, expr: e, band: "gold" }), G.EXPRESSIONS[e].name)).join("")}</div></div>`);
    }
    body += `<p class="note">Same rules as the gorilla: the hair is the one fixed color (warm, with its own hi and lo and strands as tapered shapes, not strokes), the skin is ink, the pads and muzzle paper; the eyes are the gorilla's eye, two of them for a three-quarter face; the brow moves the same way; the bandana is the mark's, with the ink keyline where its color meets the hair.</p>`;
    return sheet("Expressions, motion, and a second character", "The gorilla's five expressions and two of its motions, and the orangutan with cheek pads brought to the gorilla's standard, in light and dark.", body);
  },
  c() {
    let body = `<h2>The Lodge, step 4, dressed: light and dark</h2><div class="scene2">${panel(false, S.room({ w: 700 }))}${panel(true, S.room({ w: 700 }))}</div>`
      + `<p class="note">A trophy shelf (six, for step 4), a library shelf (22 books), the open book on the desk with its lamp, the window and its view, a rug in your bandana's color, your own picture framed on the wall (here the orangutan, gold), and the gorilla standing in the room. The light comes through the window, upper left: a beam and a patch on the floor, the hi planes on every left and top edge. In dark the walls, floor and wood drop a step and the lamp carries the room; the view keeps its colors.</p>`
      + `<h2>Today's drawing, for comparison (the approved quarters board)</h2><div class="scene2">${panel(false, TODAY_ROOM)}${panel(true, TODAY_ROOM)}</div>`;
    body += `<h2>Motion: four frames and the still used with less motion</h2>`;
    const strips = [
      ["The lamp lights (0.7 seconds, once, on a day you typed)", "172 80 100 66", [0, 0.35, 0.7, 1].map((v) => ({ lamp: v })), { lamp: 1 }, "One number, the glow, from 0 to 1: the bulb warms, the glow and the pool on the desk grow. The still is the lamp lit."],
      ["Rain on the window (1.2 seconds, a loop)", "24 36 96 98", [0, 0.25, 0.5, 0.75].map((v) => ({ rain: v })), { rain: "still" }, "The streaks fall by one number; two drops run down the glass. The still keeps the drops on the glass and no streaks."],
      ["A page turns (0.9 seconds, once, after you typed in the book)", "218 112 78 40", [0.15, 0.4, 0.65, 0.9].map((v) => ({ page: v })), { page: 0 }, "The page is one path whose points follow the turn, so it morphs; its shadow on the open page follows it. The still is the book open."],
    ];
    for (const [name, vb, frames, still, note] of strips) {
      body += `<p class="st-name" style="margin-top:20px">${name}</p><p class="st-note">${note}</p>`;
      for (const dark of [false, true]) body += panel(dark, `<div class="strip">${frames.map((f, i) => fig(S.roomCrop(vb, { ...f, w: 230 }), `Frame ${i + 1}`)).join("")}${fig(S.roomCrop(vb, { ...still, w: 230 }), "Still, with less motion", "still")}</div>`);
    }
    return sheet("The quarters room", "The same room as the pixel pass: step 4, the Lodge, dressed. Every shape follows the shape language of sheet A, and every part that moves is built to move.", body);
  },
  d() {
    let body = `<h2>The camp ground: light and dark</h2><div class="scene2">${panel(false, S.camp({ w: 700 }))}${panel(true, S.camp({ w: 700 }))}</div>`
      + `<p class="note">The camp's flag is its bandana in the camp's color (teal), with the bandana's paper fold line and its two tails; four tents, each flying its member's bandana color (red, gold, blue and pink); the fire in its ring of stones; the lantern string and the mess table, two of the camp's upgrades; and the camp's emblem (the compass) on the gate. In light the sun is upper left; in dark the same spot holds the moon, stars come out and the fire and lanterns light the ground.</p>`
      + `<h2>Today's drawing, for comparison (the approved quarters board)</h2><div class="scene2">${panel(false, TODAY_CAMP)}${panel(true, TODAY_CAMP)}</div>`;
    body += `<h2>Motion: four frames and the still used with less motion</h2>`;
    const strips = [
      ["The fire flickers (0.9 seconds, a loop)", "156 156 88 76", [0, 0.25, 0.5, 0.75].map((v) => ({ fire: v })), { fire: 0, still: true }, "Three flames, each a closed path of the same eight points, sway and rise out of step; the glow on the ground breathes; sparks rise and fade. The still is the fire at rest, with its glow."],
      ["The flag waves (1.6 seconds, a loop), and the pennants with it", "190 18 100 78", [0, 0.25, 0.5, 0.75].map((v) => ({ flag: v })), { flag: 0.1, still: true }, "The cloth is ten points along each edge moved by one phase; each fold is lit or shaded by which way it faces, so the light stays upper left as it moves. The still is the flag hanging in a light air."],
    ];
    for (const [name, vb, frames, still, note] of strips) {
      body += `<p class="st-name" style="margin-top:20px">${name}</p><p class="st-note">${note}</p>`;
      for (const dark of [false, true]) body += panel(dark, `<div class="strip">${frames.map((f, i) => fig(S.campCrop(vb, { ...f, w: 230 }), `Frame ${i + 1}`)).join("")}${fig(S.campCrop(vb, { ...still, w: 230 }), "Still, with less motion", "still")}</div>`);
    }
    return sheet("The camp ground", "The same camp ground as the pixel pass, drawn to the vector shape language, with its two loops.", body);
  },
  e: () => pages("quarters"),
  f: () => pages("camp"),
};

function pages(which) {
  const isQ = which === "quarters";
  const scene = (today) => isQ ? (today ? TODAY_ROOM : S.room({})) : (today ? TODAY_CAMP : S.camp({}));
  const cap = isQ ? `<figcaption><b>Lodge</b><span>Field quarters, step 4 of 5</span></figcaption>` : `<figcaption><b>Camp ground</b><span>4 members</span></figcaption>`;
  const list = isQ
    ? rows("", [{ label: "Trophy shelf", value: "6" }, { label: "Library shelf", value: "22 books" }, { label: "Desk", sub: "The book you are reading" }, { label: "Kind", value: "Field quarters" }])
    : rows("", [{ label: "Members", value: "4" }, { label: "This week", value: "3 of 4 typed" }, { label: "Camp's color", value: "Teal" }, { label: "Emblem", value: "Compass" }]);
  const head = isQ ? title("Quarters", { back: "You" }) : title("Riverbend", { back: "Compete", lede: "Four friends who type before breakfast." });
  const page = (today, wide) => `<div class="qt-page">${head}${wide ? `<div class="qt-cols"><figure class="qt-scene">${scene(today)}${cap}</figure>${list}</div>` : `<figure class="qt-scene">${scene(today)}${cap}</figure>${list}`}</div>`;
  const nm = isQ ? "Quarters" : "camp";
  let body = `<h2>On a phone, 390 px</h2><div class="row">`
    + frame(page(false, false), { theme: "light", caption: "Refined, light." }) + frame(page(false, false), { theme: "dark", caption: "Refined, dark." })
    + frame(page(true, false), { theme: "light", caption: "Today's drawing, light." }) + frame(page(true, false), { theme: "dark", caption: "Today's drawing, dark." }) + `</div>`;
  body += `<h2>On a computer, 1440 px (shown at half size)</h2><div class="row">`
    + frame(page(false, true), { theme: "light", kind: "computer", caption: "Refined, light." }) + frame(page(false, true), { theme: "dark", kind: "computer", caption: "Refined, dark." })
    + frame(page(true, true), { theme: "light", kind: "computer", caption: "Today's drawing, light." }) + frame(page(true, true), { theme: "dark", kind: "computer", caption: "Today's drawing, dark." }) + `</div>`;
  body += `<p class="note">The page is the site's own CSS (global.css and page-all.css from a build); the drawing sits in the scene panel the quarters board proposed. Every name and count is an example.</p>`;
  return sheet(isQ ? "The room on the Quarters page" : "The camp ground on the camp page", `The ${nm} page with the refined drawing beside today's, on a phone and a computer, light and dark.`, body, "wide");
}

/* ---- the standalone SVG files --------------------------------------- */
function writeSvgs() {
  const dir = join(HERE, "svg");
  mkdirSync(join(dir, "frames"), { recursive: true });
  const put = (name, svg) => writeFileSync(join(dir, name), svg.replace(/^<svg ([^>]*)>/, (m, a) => `<svg ${a}>${svgStyle()}`) + "\n");
  put("gorilla-whole.svg", G.gorilla({ cut: "whole", size: 256, label: "The gorilla" }));
  put("gorilla-head.svg", G.gorilla({ cut: "head", size: 256, label: "The gorilla" }));
  for (const e of G.EXPRESSION_IDS) put(`gorilla-head-${e}.svg`, G.gorilla({ cut: "head", size: 256, expr: e, label: `The gorilla, ${e}` }));
  put("gorilla-head-teal.svg", G.gorilla({ cut: "head", size: 256, band: "teal", label: "The gorilla, teal bandana" }));
  for (const e of G.EXPRESSION_IDS) put(`orangutan-pads-${e}.svg`, G.orangutan({ size: 256, expr: e, band: "gold", label: `The orangutan with cheek pads, ${e}` }));
  put("room.svg", S.room({}));
  put("camp.svg", S.camp({}));
  [0, 0.35, 0.7, 1].forEach((v, i) => put(`frames/room-lamp-${i + 1}.svg`, S.room({ lamp: v })));
  [0, 0.25, 0.5, 0.75].forEach((v, i) => put(`frames/room-rain-${i + 1}.svg`, S.room({ rain: v })));
  [0.15, 0.4, 0.65, 0.9].forEach((v, i) => put(`frames/room-page-${i + 1}.svg`, S.room({ page: v })));
  [0, 0.25, 0.5, 0.75].forEach((v, i) => put(`frames/camp-${i + 1}.svg`, S.camp({ fire: v, flag: v })));
  put("frames/room-still.svg", S.room({ rain: "still" }));
  put("frames/camp-still.svg", S.camp({ still: true, flag: 0.1 }));
}

async function main() {
  writeSvgs();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const [letter, build] of Object.entries(SHEETS)) {
    if (only && letter !== only) continue;
    PAGES.clear(); resetIds();
    PAGES.set("sheet.html", build());
    await page.goto(`${base}/page/sheet.html`, { waitUntil: "load" });
    for (const fr of page.frames()) if (fr !== page.mainFrame()) await fr.waitForLoadState("load");
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const f of document.querySelectorAll("iframe")) {
        await f.contentDocument.fonts.ready;
        const b = f.contentDocument.body; const h = Math.ceil(b.getBoundingClientRect().height);
        f.style.height = h + "px"; f.parentElement.style.height = Math.ceil(h * Number(f.dataset.scale)) + "px";
      }
    });
    await page.waitForTimeout(250);
    const out = join(HERE, `vector-best-${letter}.png`);
    await page.screenshot({ path: out, fullPage: true });
    console.log("wrote", out);
  }
  await browser.close(); server.close();
}
main();
