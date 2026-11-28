// The third part of the vector sample (24 November 2026): two good eyes,
// the realistic keyboard and its keycap sets, the whole body (hands,
// lean, garments), the purpose-drawn small marks, stances, motion of the
// whole body, the wordmark, the logo style sheet and seasonal logos.
//
// node art/vector-best/board3.mjs [name]   (eyes, keyboard, body, small,
// stances, body-motion, wordmark, logo, seasonal; all by default)
//
// Run art/vector-best/motion.mjs first (the motion sheets show its
// strips). Writes art/vector-best/vector-best-2-<name>.png at
// deviceScaleFactor 2.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import http from "node:http";
import { TOKENS_CSS } from "./tokens.mjs";
import * as G from "./chars2.mjs";
import * as T from "./threeq.mjs";
import * as K from "./keyboard.mjs";
import * as MK from "./mark.mjs";
import * as R from "./rig.mjs";
import { resetIds } from "./shade.mjs";
import { markSvg } from "../../lib/og/picture.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const require = createRequire(import.meta.url);
const only = process.argv[2] || "";
const PAGES = new Map();
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (u.startsWith("/page/")) { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(PAGES.get(u.slice(6)) || ""); }
  const f = join(ROOT, u);
  if (!f.startsWith(ROOT) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": { ".woff2": "font/woff2", ".png": "image/png", ".gif": "image/gif", ".jpg": "image/jpeg", ".svg": "image/svg+xml" }[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
});

const CSS = `${TOKENS_CSS}
@font-face{font-family:"Inter B";src:url(/src/assets/fonts/site/inter-latin-400-normal.woff2)}
@font-face{font-family:"Inter B";font-weight:600;src:url(/src/assets/fonts/site/inter-latin-600-normal.woff2)}
@font-face{font-family:"Inter B";font-weight:700;src:url(/src/assets/fonts/site/inter-latin-700-normal.woff2)}
*{box-sizing:border-box} body{margin:0;background:#E9E9E6;color:#111;font-family:"Inter B",sans-serif}
.board{width:1600px;padding:48px}
h1{font-size:34px;margin:0 0 8px;letter-spacing:-.02em}.lede{max-width:1150px;font-size:15px;line-height:1.55;color:#3a3a3a;margin:0 0 8px}
h2{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#444;margin:36px 0 14px}
h3{font-size:14px;margin:0 0 8px}
.row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
.panel{border-radius:18px;padding:20px;background:#fff}
.panel.vb--dark{background:#111;color:#EDEDED}
.panel .muted{color:#5C5C5C}.panel.vb--dark .muted{color:#9B9B9B}
.panel+.panel{margin-top:16px}.row>.panel+.panel,.two>.panel+.panel{margin-top:0}
.sizes{display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap}
figure{margin:0;text-align:center;font-size:12px}figcaption{margin-top:6px;opacity:.75;line-height:1.35}
.lbl{width:120px;flex:none;font-size:13px;font-weight:600;align-self:center;text-align:left}
.sr{display:flex;align-items:flex-end;gap:16px;padding:10px 0}.sr+.sr{border-top:1px solid rgba(128,128,128,.25)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.note{font-size:12.5px;color:#555;margin:8px 0 0;max-width:1180px;line-height:1.5}
.panel .note{color:inherit;opacity:.8}
.rec{background:#FFF8E1;border-radius:12px;padding:14px 18px;font-size:14px;line-height:1.55;max-width:1300px}
.strip img{display:block;width:100%;height:auto;border-radius:8px}
.mrow{display:grid;grid-template-columns:1fr 150px;gap:14px;align-items:start}.mrow img.still{width:150px}
.chk{font-size:12px;line-height:1.5;margin:6px 0 0}
.tabbar{display:flex;align-items:flex-end;gap:2px;padding:8px 10px 0;border-radius:10px 10px 0 0;background:#DEE1E6;width:560px}
.tab{display:flex;align-items:center;gap:8px;height:34px;padding:0 14px;border-radius:9px 9px 0 0;font:13px system-ui,sans-serif;color:#3c4043;min-width:200px}
.tab.on{background:#fff}.tab svg{flex:none}
.urlbar{width:560px;background:#fff;padding:8px 12px;border-radius:0 0 10px 10px;font:12px system-ui;color:#5f6368;border-top:1px solid #e3e3e3}
.dk .tabbar{background:#202124}.dk .tab{color:#bdc1c6}.dk .tab.on{background:#35363a}.dk .urlbar{background:#35363a;color:#9aa0a6;border-color:#35363a}
.icon{display:inline-flex;align-items:center;justify-content:center;border-radius:22%;overflow:hidden}
.header{display:flex;align-items:center;justify-content:space-between;padding:0 24px;height:60px;border-bottom:1px solid rgba(128,128,128,.25);font-size:14px}
.header nav{display:flex;gap:22px;opacity:.75}
.photo{position:relative;height:300px;border-radius:14px;overflow:hidden;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center}
.chip{background:rgba(255,255,255,.92);border-radius:14px;padding:12px 18px}
.dk-chip{background:rgba(17,17,17,.88);border-radius:14px;padding:12px 18px;color:#EDEDED}
`;
const sheet = (t, lede, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="board"><h1>${t}</h1><p class="lede">${lede}</p>${body}</div></body></html>`;
const panel = (dark, body, cls = "") => `<div class="panel vb${dark ? " vb--dark" : ""} ${cls}">${body}</div>`;
const fig = (svg, cap = "") => `<figure>${svg}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
const SIZES = [24, 32, 64, 128, 192, 256];
const today = (o) => markSvg({ cut: o.cut || "head", face: "grin", band: "own", size: o.size, disc: (o.cut || "head") === "head", ink: "var(--vb-flat-ink)", paper: (o.cut || "head") === "head" ? "var(--vb-disc)" : "var(--vb-flat-paper)" });
const BAND = { gorilla: "own", female: "own", "female-tuft": "red", orangutan: "gold", "orangutan-pads": "gold", chimpanzee: "blue" };
const strips = (ids, names) => {
  const rep = JSON.parse(readFileSync(join(HERE, "motion/report.json"), "utf8"));
  return ids.map((id) => `<h2>${names[id]}</h2>` + ["light", "dark"].map((th) => {
    const r = rep[`${id}-${th}`];
    if (!r) return panel(th === "dark", `<p class="chk">Not recorded.</p>`);
    return panel(th === "dark", `<div class="mrow"><div class="strip"><img src="/art/vector-best/motion/${id}-${th}.png"></div><figure><img class="still" src="/art/vector-best/motion/${id}-still-${th}.png"><figcaption>Still, with less motion</figcaption></figure></div>`
      + `<p class="chk">${r.frames} frames drawn by anime.js in ${r.ms} ms; morph counts ${r.morphCounts ? "steady" : "CHANGED"}; worst jump ${r.worstJump}${r.loopSeam != null ? `; loop seam ${r.loopSeam}` : ""}; with less motion it ${r.reducedMotionStarts ? "STARTED" : "did not start"}.</p>`);
  }).join("")).join("");
};

const SHEETS = {
  "3-original"() {
    const today = (sz, cut) => markSvg({ cut, face: "original", band: "own", size: sz, disc: cut === "head", ink: "var(--vb-flat-ink)", paper: cut === "head" ? "var(--vb-disc)" : "var(--vb-flat-paper)" });
    const S4 = [256, 128, 64, 24];
    let body = `<p class="note" style="margin-bottom:12px">The owner, on the second pass: "No, I still like the original face's head, chin, frown and nose. Not a fan of the new default's shape for those elements." So the head outline, the chin and jaw, the brow with its frown and the nose are the mark's own, exactly as lib/og/picture.js draws them, in the original profile. What is kept sits inside those shapes: the shading that follows the form (lo and hi tones, light from the upper left, the dark theme's own tones); an eye that fits the original socket under the original brow, a little clearer than the sliver, with a pupil and a glint; the original closed smile and lip, refined only in finish; and the realistic keyboard and keycap sets on the whole body.</p>`;
    for (const dark of [false, true]) {
      const line = (lbl, fn) => `<div class="sr"><span class="lbl">${lbl}</span><div class="sizes">${S4.map((s) => fig(fn(s, "head"), s)).join("")}<span style="width:20px"></span>${S4.map((s) => fig(fn(s, "whole"), s)).join("")}</div></div>`;
      body += `<h2>${dark ? "Dark" : "Light"}: head and whole body at 256, 128, 64 and 24 px</h2>` + panel(dark,
        line("Today", (s, cut) => today(s, cut))
        + line("The original, refined", (s, cut) => cut === "head" ? G.gorilla({ cut: "head", size: s }) : MK.mark({ size: s }))
        + line("Sketch: a far eye past the brow", (s, cut) => cut === "head" ? G.gorilla({ cut: "head", size: s, farEye: true }) : MK.mark({ size: s, farEye: true }))
        + line("Second pass (set aside)", (s, cut) => cut === "head" ? T.gorilla({ cut: "head", size: s, expr: "determined" }) : MK.mark({ size: s, view: "two", expr: "determined" })));
    }
    const close = (svg) => svg.replace(/viewBox="[^"]*"/, 'viewBox="360 132 52 36"').replace(/width="[^"]*" height="[^"]*"/, 'width="300" height="208"');
    body += `<h2>The eye, close</h2><div class="two">` + [false, true].map((dark) => panel(dark, `<div class="sizes">${fig(close(today(300, "head")), "Today: the sliver")}${fig(close(G.gorilla({ cut: "head", size: 300 })), "Refined: the same place, a clearer shape, a pupil and a glint")}${fig(close(G.gorilla({ cut: "head", size: 300, farEye: true })), "Sketch: the far eye past the brow")}</div>`)).join("") + `</div>`;
    body += `<p class="note">The far eye can show without moving any outline, but only as a sliver in the ink between the brow's front end and the edge of the face. It reads at 128 px and up as a second eye looking past the nose; at 64 px it is a fleck, and at 24 px it is gone (the small sizes leave it out). It is offered as a sketch only: I would keep the mark one-eyed, as the original is, and let the far eye stay a choice for large pictures if the owner likes it.</p>`;
    body += `<h2>The expressions on the original face</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${G.EXPRESSION_IDS.map((e) => fig(G.gorilla({ cut: "head", size: 150, expr: e }), G.EXPRESSIONS[e].name)).join("")}</div>`);
    return sheet("The original face, refined", "The mark's own head, chin, brow and nose, with only the refinements that fit inside them, beside today's mark and the second pass.", body);
  },
  default() {
    const today = (sz, cut) => markSvg({ cut, face: "original", band: "own", size: sz, disc: cut === "head", ink: "var(--vb-flat-ink)", paper: cut === "head" ? "var(--vb-disc)" : "var(--vb-flat-paper)" });
    let body = `<p class="note" style="margin-bottom:12px">The owner, on the two-eyed whole-body gorilla with its open laugh: "I want the expression to be more serious like the original, good start though." The default is now the original's closed smile (with its hook at the back of the mouth and a thin band of teeth), a firmer, lower brow, and eyes looking ahead with focus: determined and capable, a fighter at the keyboard. The open laugh stays in the set, for a personal best. Every sheet of this set now uses the new default.</p>`;
    for (const dark of [false, true]) {
      const line = (lbl, fn) => `<div class="sr"><span class="lbl">${lbl}</span><div class="sizes">${[256, 128, 64].map((s) => fig(fn(s, "whole"))).join("")}<span style="width:24px"></span>${[256, 128, 64].map((s) => fig(fn(s, "head"))).join("")}</div></div>`;
      body += panel(dark, line("The original mark", (s, cut) => today(s, cut))
        + line("The laugh (last version)", (s, cut) => cut === "whole" ? MK.mark({ size: s, expr: "grin" }) : T.gorilla({ cut: "head", size: s, expr: "grin" }))
        + line("The new default", (s, cut) => cut === "whole" ? MK.mark({ size: s }) : T.gorilla({ cut: "head", size: s })));
    }
    return sheet("The default face", "Two eyes and the real keyboard, with the original's serious, confident face.", body);
  },
  eyes() {
    let body = `<div class="rec"><b>Recommended: the two-eyed view</b>, for every picture, the mascot and the whole-body mark. Both eyes carry the expressions (a blink closes both, surprise widens both), glasses and goggles finally sit on two real eyes, and the face reads as friendly at a glance where the profile reads as a side glance. It is still the same gorilla: the dome and crest, the brow ridge, the pale muzzle and grin, the ear, and the bandana in its place with the knot and tails at the back. The cost: it is a new head drawing, so the mark is no longer today's profile, and every item anchored to the eye (glasses, goggles, eye patches) is redrawn for two eyes. If the profile must stay the brand's logo, the one-eyed refinement is the better logo and the two-eyed head the better character; one character everywhere is simpler, so I recommend two eyes everywhere.</div>`;
    body += `<h2>Today, the one-eyed refinement, and two eyes: at 24, 32, 64, 128, 192 and 256 px</h2>`;
    for (const dark of [false, true]) {
      const line = (lbl, fn) => `<div class="sr"><span class="lbl">${lbl}</span><div class="sizes">${SIZES.map((s) => fig(fn(s), s)).join("")}</div></div>`;
      body += panel(dark, line("Today", (s) => today({ size: s })) + line("One eye, refined", (s) => G.gorilla({ cut: "head", size: s })) + line("Two eyes", (s) => T.gorilla({ cut: "head", size: s })));
    }
    body += `<h2>The whole-body mark, three ways</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${[256, 128, 64, 32].map((s) => fig(markSvg({ cut: "whole", face: "grin", band: "own", size: s, disc: false, ink: "var(--vb-flat-ink)", paper: "var(--vb-flat-paper)" }), s === 256 ? "Today" : "")).join("")}<span style="width:20px"></span>${[256, 128, 64, 32].map((s) => fig(G.gorilla({ cut: "whole", size: s }), s === 256 ? "One eye" : "")).join("")}<span style="width:20px"></span>${[256, 128, 64, 32].map((s) => fig(T.gorilla({ cut: "whole", size: s }), s === 256 ? "Two eyes" : "")).join("")}</div>`);
    body += `<h2>Five expressions, both eyes acting</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${G.EXPRESSION_IDS.map((e) => fig(T.gorilla({ cut: "head", size: 192, expr: e }), G.EXPRESSIONS[e].name)).join("")}</div><div class="sizes" style="margin-top:12px">${G.EXPRESSION_IDS.map((e) => fig(T.gorilla({ cut: "head", size: 64, expr: e }), "64 px")).join("")}</div>`);
    body += strips(["blink2"], { blink2: "A blink closes both eyes (run by anime.js)" });
    body += `<h2>All six characters with two eyes, at 192 and 64 px</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="three">${G.CHARACTERS.map(([id, name]) => `<div><h3>${name}</h3><div class="sizes">${fig(T.character(id, { size: 192, band: BAND[id] }), "Grin")}${fig(T.character(id, { size: 192, band: BAND[id], expr: "surprised" }), "Surprised")}${fig(T.character(id, { size: 64, band: BAND[id] }), "64")}</div></div>`).join("")}</div>`);
    body += `<h2>Items on two eyes</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${T.ITEMS.map(([id, name]) => fig(T.character("gorilla", { size: 192, items: [id] }), name)).join("")}${fig(T.character("gorilla", { size: 192, items: ["cap", "aviators", "tags"] }), "Cap, aviators and tags")}${fig(T.character("chimpanzee", { size: 192, band: "blue", items: ["round"] }), "Round glasses on the chimpanzee")}${fig(T.character("orangutan-pads", { size: 192, band: "gold", items: ["aviators"] }), "Aviators on the orangutan")}</div>`);
    body += `<p class="note">Each lens is centered on its own eye; the far lens is narrower by the same squeeze as the far eye, and the arm runs back to the ear. In the catalog (lib/og/outfit.js) an eye item is placed today by one anchor on the profile's single eye; with two eyes each picture gets two anchors (the near eye, and the far eye with its squeeze), and every eye item (glasses, goggles, eye patches, monocles) is redrawn once for the pair. Headgear moves up a little to the new dome; neck items keep their place.</p>`;
    return sheet("Two good eyes", "The owner: \"Can't we make the characters have two good eyes?\" The head turned three-quarters toward us: the near eye large, the far eye a little smaller and foreshortened, one brow ridge over both, the nose and grin turned to match, the bandana in its place.", body);
  },
  keyboard() {
    let body = `<h2>The keyboard, redrawn: the logo's own colors, from 256 px down to 24</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${[256, 192, 128, 64, 48, 32, 24].map((s) => fig(MK.mark({ size: s }), s)).join("")}${fig(markSvg({ cut: "whole", face: "grin", band: "own", size: 128, disc: false, ink: "var(--vb-flat-ink)", paper: "var(--vb-flat-paper)" }), "Today, 128")}</div>`);
    body += `<p class="note">Six staggered rows (Esc and function keys; numbers ending in Backspace; Tab; Caps and the home row with the bump; Shift and Enter; the space bar), keycaps with a lit top face and a shaded side, a case with a lip and depth, and the plate between. The G stays: the case is the mark's outline and its bar is the body showing through. Below 48 px the keys become five bars, so the G and the keyboard still read at 24 and 32 px.</p>`;
    body += `<h2>Eight keycap sets, on the mark at 256, 128 and 64 px</h2>`;
    const sets = K.SETS.filter((s) => s.id !== "logo");
    for (let i = 0; i < sets.length; i += 2) {
      body += `<div class="two">` + [false, true].map((dark) => panel(dark, sets.slice(i, i + 2).map((st) => `<div class="sr"><span class="lbl">${st.name}</span><div class="sizes">${[256, 128, 64].map((s) => fig(MK.mark({ size: s, set: st.id }))).join("")}</div></div>`).join(""))).join("") + `</div>`;
    }
    body += `<h2>Other keyboards, and the details</h2>`;
    const shapes = [["full", "Full size"], ["compact", "Compact"], ["split", "Split"], ["typewriter", "An old typewriter"], ["laptop", "A laptop"], ["calculator", "A calculator"]];
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${shapes.map(([id, name]) => fig(`<svg viewBox="0 0 200 130" width="210" height="137">${K.SHAPES[id]("teal")}</svg>`, name)).join("")}</div>`
      + `<div class="sizes" style="margin-top:14px">${fig(MK.mark({ size: 230, set: "redwhite", extras: K.cable("#C8372D"), vb: "88 52 336 404" }), "A coiled cable, in a color")}${fig(MK.mark({ size: 230, set: "classic", extras: K.wristRest() }), "A wrist rest")}${fig(MK.mark({ size: 230, set: "gold", artisan: true }), "An artisan Esc: a tiny gorilla")}${fig(`<svg viewBox="158 194 30 24" width="200" height="160">${MK.markBody({ set: "gold", artisan: true })}</svg>`, "The artisan key, close")}</div>`);
    body += `<h2>How it becomes Depot items, and what stays fixed</h2><div class="panel"><ul class="note" style="margin:0;padding-left:18px">
      <li><b>Keycap sets</b> (keys, mods and accents together) as one Depot group, graded like gear: Classic, Olive and sand, and Red and white Standard (50); Teal, Navy and orange, and Pastel Rare (150); Black and gold and Camouflage Unique (400); a seasonal set (pumpkin orange and black) on its season's dates.</li>
      <li><b>Plate colors</b> as a second, smaller group: the color under the keys, Standard, every set's plate offered alone so a person can mix.</li>
      <li><b>Details</b> as single things: the coiled cable in each bandana color (Standard), the wrist rest (Standard), the artisan Esc (Revolutionary, earned with the 100 wpm achievement, never sold).</li>
      <li><b>Other keyboards</b> (compact, split, typewriter, laptop, calculator) as Rare or Unique swaps for the keyboard the gorilla carries; the G is kept only by the default keyboard, so the others are for a person's picture, never the logo.</li>
      <li><b>Tokens:</b> each set is fixed colors with their own hi and lo (made like a bandana's, mixed toward warm white and deep brown), so a set looks the same in light and dark, as a bandana does; the case and the body follow the theme.</li>
      <li><b>Fixed in the logo:</b> where the site uses the mark as its logo (the header, the icon, the share cards), the keyboard is always the mark's own: the theme's ink keys on the theme's paper, the default layout, no cable, no rest, no artisan key, the mark's own bandana. A person's choices only ever dress their own picture and mascot.</li></ul></div>`;
    return sheet("The keyboard", "The owner: \"we can probably make the keyboard that is on the whole gorilla logo much better as well. like more realistic and plan to make it custom colors on the keys and inside the body too.\"", body);
  },
  body() {
    let body = `<h2>The original face on the whole body; hands on the keys; a lean into the keyboard</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${fig(MK.mark({ size: 300 }), "The original face, refined, and the real keyboard")}${fig(MK.mark({ size: 300, hands: "rest" }), "Hands resting on the home row")}${fig(MK.mark({ size: 300, hands: "stroke" }), "Mid-keystroke: one finger up, one key down")}${fig(MK.mark({ size: 300, hands: "rest", lean: 3 }), "Leaning in, 3 degrees")}</div>`);
    body += `<p class="note">The lean turns the whole drawing 3 degrees about the feet, so the shoulders come forward over the keyboard. The hands, redrawn: a gorilla's hand seen from the back, four thick fingers side by side with a knuckle at the root and a crease across the middle, the broad back of the hand over the roots, the thumb along the side and the wrist back to the arm. The left hand rests on Caps, A and S, the right on the bottom row, both thumbs toward the space bar; in the keystroke the right index lifts while the left index presses S down onto its side.</p>`;
    body += `<h2>Garments on the torso</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${Object.entries(MK.GARMENTS).map(([id, g]) => fig(MK.mark({ size: 280, hands: "rest", garment: id, set: id === "jacket" ? "olive" : id === "vest" ? "classic" : "navy" }), g.name)).join("")}${fig(MK.mark({ size: 280, garment: "jacket", lean: 3, hands: "rest", set: "camo" }), "With the camouflage set")}</div>`);
    body += `<div class="panel" style="margin-top:16px"><ul class="note" style="margin:0;padding-left:18px">
      <li><b>Depot slots on the whole body.</b> Headgear (over the bandana), eyewear (one anchor on the original eye), neck (dog tags, scarves) and the bandana work as they do on the head. Two slots are new and need the body: Torso (jackets, vests, field shirts) and Keyboard (keycap sets, plates, cable, rest, artisan keys).</li>
      <li>Frames, backgrounds and nameplates stay picture-level, as today. Badges and patches can sit on a garment's pocket.</li>
      <li>The logo never wears a garment: it is the mark's own, as above.</li></ul></div>`;
    return sheet("The whole body", "The original face on the whole-body mark with the real keyboard, hands on the keys, a clearer pose, and garments.", body);
  },
  small() {
    const zoom = (px, k, o = {}) => MK.smallOriginal(px, { ...o, size: px * k });
    let body = `<h2>Purpose-drawn at 16 and 24 px, not shrunk</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${fig(zoom(16, 1), "16")}${fig(zoom(16, 2), "16 at 2x")}${fig(zoom(16, 8), "16 at 8x: every edge on a pixel")}${fig(zoom(24, 1), "24")}${fig(zoom(24, 2), "24 at 2x")}${fig(zoom(24, 8), "24 at 8x")}</div>`
      + `<div class="sizes" style="margin-top:12px">${fig(MK.smallMark(16), "The two-eyed small mark of the second pass, 16 (set aside)")}${fig(MK.smallMark(24), "...and 24")}${fig(zoom(16, 1), "The original face, 16")}${fig(zoom(24, 1), "The original face, 24")}</div>`);
    body += `<p class="note">With the owner's return to the original face, the small sizes are the original head drawn flat and cut close (no shading below 48 px), with the clearer eye; the second pass's purpose-drawn two-eyed small mark is shown for the record and set aside. A pixel-snapped redraw of the original profile at 16 px is the next step; this is today's drawing at that size.</p>`;
    body += `<h2>In a browser tab</h2><div class="row">` + [false, true].map((dark) => `<div class="${dark ? "dk" : ""}"><div class="tabbar"><div class="tab on"><span class="vb${dark ? " vb--dark" : ""}" style="display:inline-flex">${MK.smallOriginal(16)}</span><span>GuerillaType: free typing practice</span></div><div class="tab"><span style="width:16px;height:16px;border-radius:50%;background:#9aa0a6;display:inline-block"></span><span>New tab</span></div></div><div class="urlbar">guerillatype.com</div></div>`).join("") + `</div>`;
    body += `<h2>As an app icon</h2>`;
    const icons = (bg, ink, paper) => [180, 120, 60, 40].map((s) => `<span class="icon" style="width:${s}px;height:${s}px;background:${bg}">${s >= 60 ? MK.headMark(Math.round(s * 0.8)) : MK.smallOriginal(24, { size: Math.round(s * 0.8) })}</span>`).join("");
    body += `<div class="two">${panel(false, `<div class="sizes vb">${icons("#F1EFE9", "#111", "#fff")}</div><p class="note">Light: the head on warm paper, a rounded square (22 percent corners). Below 60 px the purpose-drawn small mark takes over.</p>`)}${panel(true, `<div class="sizes vb vb--dark">${icons("#1B1B1B", "#EDEDED", "#111")}</div><p class="note">Dark: the dark theme's tones, the same rounded square.</p>`)}</div>`;
    return sheet("The small mark", "A mark drawn for 16 and 24 px (the browser tab, the app icon, the header), not a shrunk large one.", body);
  },
  stances() {
    let body = "";
    for (const dark of [false, true]) {
      body += `<h2>Stances, ${dark ? "dark" : "light"}</h2>` + panel(dark, `<div class="sizes">${["typing", "cheering", "waving", "trophy", "reading", "desk"].map((id) => fig(R.rig(id, { size: 230 }), R.STANCES[id].name)).join("")}</div>`);
    }
    body += `<p class="note">One rig draws every stance: a torso, two short legs, the original face's head on a neck pivot, and arms that turn at the shoulder and the elbow (the near arm in front of the body, the far arm behind). A stance is six angles, a nod and a lean; a held thing (the trophy, the book) is drawn in the hand's own frame and turns with it. At the desk the gorilla types on the quarters desk's keyboard, so it can sit in the room.</p>`;
    return sheet("Stances", "Typing, cheering, waving, holding a trophy, reading a book and sitting at the desk, from one rig in the shape language.", body);
  },
  "body-motion"() {
    const names = { tap: "Fingers tapping on the home row (0.6 seconds, a loop, while you type)", fists: "Fists up for a personal best (1.2 seconds, once)", shrug: "A shrug (1.0 second, once)", nod: "A nod (0.9 seconds, once)", "idle-bandana": "Idle: adjusting the bandana (2.4 seconds, now and then)", "idle-stretch": "Idle: a stretch (2.2 seconds, now and then)" };
    const body = `<p class="note" style="margin-bottom:12px">Each strip is eight frames anime.js 4.5.0 (the site's vendored copy) drew while the motion ran in Chromium, recorded on every animation frame and played back for the camera; the GIFs in art/vector-best/motion/ are the same recordings at their own timing. The rig's joints turn with anime.js's rotate about each joint's pivot; the fingers slide. The still is what shows when the device asks for less motion (the motion never starts).</p>`
      + strips(Object.keys(names), names);
    return sheet("The whole body in motion", "Fingers tapping, fists up for a personal best, a shrug, a nod, and two idle moments, run for real with the site's anime.js.", body);
  },
  wordmark() {
    let body = `<h2>The lockup: the gorilla beside the name, in fixed proportions</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes" style="gap:40px;align-items:center">${MK.lockup({ size: 96 })}${MK.lockup({ size: 48 })}${MK.lockup({ size: 28 })}</div>`
      + `<div class="sizes" style="gap:40px;align-items:center;margin-top:18px">${MK.lockup({ size: 140, head: false })}${MK.lockup({ size: 64, head: false })}</div>`);
    body += `<p class="note">Fixed proportions: the name's size is 0.58 of the mark's height (its cap height about 0.42), the gap 0.22 of the height, the name set in the site's sans at bold with -0.02 em tracking and centered on the head. The head lockup is for the header and the app; the whole-body lockup for sharing, the about page and print. In production the name would be outlined so it never depends on a font.</p>`;
    body += `<h2>In the header, the app and a share card</h2>`;
    body += `<div class="two">${[false, true].map((dark) => panel(dark, `<div class="header" style="margin:-20px -20px 16px">${MK.lockup({ size: 30 })}<nav><span>Practice</span><span>Learn</span><span>Library</span><span>Compete</span><span>You</span></nav></div>`
      + `<div class="row" style="gap:16px;align-items:center"><div style="width:180px;height:300px;border-radius:22px;background:${dark ? "#1B1B1B" : "#F1EFE9"};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">${MK.headMark(90)}<span style="font-weight:700;font-size:20px;letter-spacing:-.02em">GuerillaType</span></div>`
      + `<div style="width:380px;height:200px;border-radius:14px;background:${dark ? "#1B1B1B" : "#F1EFE9"};display:flex;align-items:center;justify-content:center">${MK.lockup({ size: 72, head: false })}</div></div>`)).join("")}</div>`;
    return sheet("The wordmark", "The gorilla beside the name \"GuerillaType\", for the header, the app and sharing, in light and dark.", body);
  },
  logo() {
    const clear = `<svg viewBox="0 0 520 260" width="520" height="260"><rect x="0" y="0" width="520" height="260" fill="none"/><rect x="40" y="40" width="440" height="180" fill="none" stroke="#C8372D" stroke-dasharray="5 4"/><rect x="80" y="80" width="360" height="100" fill="none" stroke="#9B9B9B"/>`
      + `<text x="56" y="34" font-size="12" fill="#C8372D">clear space: x on every side</text><text x="86" y="198" font-size="11" fill="#777">x = half the head's height</text></svg>`;
    let body = `<h2>Clear space and minimum sizes</h2><div class="two">${panel(false, `<div style="padding:30px"><div style="display:inline-block;padding:32px;outline:1.5px dashed #C8372D;position:relative"><span style="position:absolute;top:-22px;left:0;font-size:12px;color:#C8372D">clear space x on every side; x = half the head's height</span><div style="outline:1px solid #9B9B9B">${MK.lockup({ size: 64 })}</div></div></div>`)}`
      + panel(false, `<div class="sizes">${fig(MK.smallOriginal(16), "16 px: the head, flat")}${fig(MK.smallOriginal(24), "24 px: the head, flat")}${fig(MK.headMark(32), "32 px: the head")}${fig(MK.mark({ size: 48 }), "48 px: the whole mark, simplest")}${fig(MK.mark({ size: 96 }), "96 px: the whole mark, full detail")}</div><p class="note">The clear space around the lockup is half the head's height on every side. Minimums: the small mark from 16 px; the head from 32 px; the whole mark from 48 px; the lockup's name never below 12 px.</p>`) + `</div>`;
    body += `<h2>The fixed-color logo and the customizable character</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${fig(MK.mark({ size: 220 }), "The logo: fixed. The theme's ink and paper, the mark's own bandana, the default keyboard")}${fig(MK.mark({ size: 220, band: "teal", set: "teal", hands: "rest" }), "A person's mascot: their bandana and keycaps")}${fig(MK.mark({ size: 220, band: "red", set: "camo", garment: "jacket", hands: "rest" }), "Dressed: a jacket and a keycap set")}${fig(G.character("orangutan-pads", { size: 160, band: "gold" }), "A picture: any character")}</div>`);
    body += `<h2>Light and dark versions, and on a busy picture</h2>`;
    const photo = (img, dark) => `<div class="photo" style="background-image:url(/src/assets/img/backgrounds/${img})"><div class="${dark ? "dk-chip vb vb--dark" : "chip vb"}">${MK.lockup({ size: 56 })}</div></div>`;
    body += `<div class="two">${photo("lake-louise-1-wide.jpg", false)}${photo("mount-desert-fog-1-wide.jpg", true)}</div>`;
    body += `<div class="two" style="margin-top:16px"><div class="photo" style="background-image:url(/src/assets/img/backgrounds/river-of-light-1-wide.jpg)"><div class="vb vb--dark">${MK.lockup({ size: 56, color: "#EDEDED" })}</div></div>${panel(false, `<ul class="note" style="margin:0;padding-left:18px"><li>On a photograph the logo sits on a chip of the theme's paper (light) or ink (dark) at 92 percent, with the clear space inside the chip.</li><li>Only on a dark, quiet photograph may it stand without the chip, in its dark version.</li><li>Never recolor the logo, never stretch it, never put the customizable character where the logo belongs.</li></ul><p class="note">These stand-ins are the site's own public-domain painted backgrounds (src/assets/img/backgrounds); a real photograph behaves the same, and the rule is the same.</p>`)}</div>`;
    return sheet("The logo", "A short style sheet for the logo: clear space, minimum sizes, the fixed logo beside the customizable character, light and dark, and on a photograph.", body);
  },
  seasonal() {
    let body = "";
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${fig(MK.mark({ size: 260, hat: "santa", vb: "88 20 336 436" }), "Christmas: a Santa hat over the bandana")}${fig(MK.mark({ size: 260, hat: "pumpkin", band: "orange", vb: "80 52 344 410" }), "Halloween: an orange bandana and a carved pumpkin")}<span style="width:24px"></span>${MK.lockup({ size: 64, head: false }).replace(/<svg [^>]*>[\s\S]*?<\/svg>/, MK.mark({ size: 64, hat: "santa", vb: "88 20 336 436" }))}</div>`);
    body += `<p class="note">A seasonal logo adds one thing and changes nothing else: the keyboard, the face and the proportions stay. It runs only on the season's dates (the Depot's SEASON_WHEN), and the small mark and the icon stay plain.</p>`;
    return sheet("Seasonal logos", "Two examples: a Santa hat at Christmas and a pumpkin at Halloween.", body);
  },
};

async function main() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { chromium } = require("playwright");
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const [name, build] of Object.entries(SHEETS)) {
    if (only && name !== only) continue;
    PAGES.clear(); resetIds();
    PAGES.set("sheet.html", build());
    await page.goto(`${base}/page/sheet.html`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const out = join(HERE, `vector-best-${name.startsWith("3-") ? name : "2-" + name}.png`);
    await page.screenshot({ path: out, fullPage: true });
    console.log("wrote", out);
  }
  await browser.close(); server.close();
}
main();
