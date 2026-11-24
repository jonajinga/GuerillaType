// The second board of the vector sample (the owner chose vector on 24
// November 2026 and asked for "your absolute best on this next
// refinement").
//
// node art/vector-best/board2.mjs [letter]   (2a to 2h; all by default)
//
// Run art/vector-best/motion.mjs first: sheet 2g shows its strips and
// report. Writes art/vector-best/vector-best-2<letter>.png at
// deviceScaleFactor 2 and the drawings as SVG in art/vector-best/svg2/.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import http from "node:http";
import { TOKENS_CSS, svgStyle, MATERIALS, SINGLES, EYES_A_DARK, bandTones, WARM } from "./tokens.mjs";
import * as G1 from "./characters.mjs";
import * as G from "./chars2.mjs";
import * as S from "./scenes2.mjs";
import * as S1 from "./scenes.mjs";
import { resetIds, ell, rect, shape } from "./shade.mjs";
import { lightBands } from "./form.mjs";
import { markSvg } from "../../lib/og/picture.js";
import * as T from "./threeq.mjs";
import * as MK from "./mark.mjs";
import * as R from "./rig.mjs";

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
  res.writeHead(200, { "content-type": { ".woff2": "font/woff2", ".png": "image/png", ".gif": "image/gif", ".svg": "image/svg+xml" }[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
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
.row{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start}
.panel{border-radius:18px;padding:22px;background:#fff;--ink-c:#111;--paper-c:#fff}
.panel.vb--dark{background:#111;color:#EDEDED;--ink-c:#EDEDED;--paper-c:#111}
.panel .muted{color:#5C5C5C}.panel.vb--dark .muted{color:#9B9B9B}
.panel+.panel{margin-top:16px}.row>.panel+.panel,.two>.panel+.panel{margin-top:0}
.sizes{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap}
figure{margin:0;text-align:center;font-size:12px}figcaption{margin-top:6px;opacity:.75;line-height:1.35}
.lbl{width:110px;flex:none;font-size:13px;font-weight:600;align-self:center;text-align:left}
.sr{display:flex;align-items:flex-end;gap:16px;padding:10px 0}.sr+.sr{border-top:1px solid rgba(128,128,128,.25)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
.two svg,.three svg{max-width:100%;height:auto}
.rules{columns:2;column-gap:40px;font-size:13.5px;line-height:1.5;color:#222;margin:0;padding-left:20px}
.rules li{break-inside:avoid;margin:0 0 8px}
.note{font-size:12.5px;color:#555;margin:8px 0 0;max-width:1150px;line-height:1.5}
.panel .note{color:inherit;opacity:.75}
.ramp{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 14px}.ramp div{font-size:11px;line-height:1.35}
.ramp i{display:flex;height:30px;border-radius:6px;overflow:hidden;margin-bottom:4px}.ramp i b{flex:1}
.strip img{display:block;width:100%;height:auto;border-radius:8px}
.mrow{display:grid;grid-template-columns:1fr 150px;gap:14px;align-items:start}
.mrow img.still{width:150px}
.chk{font-size:12px;line-height:1.5;margin:6px 0 0}
.dd{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dd .tag{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}
.do .tag{color:#2e6b3f}.dont .tag{color:#b3261e}.vb--dark .do .tag{color:#7FCB8A}.vb--dark .dont .tag{color:#F2766B}
.cell{display:flex;flex-direction:column;gap:6px}
.big svg{display:block}
`;
const sheet = (t, lede, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="board"><h1>${t}</h1><p class="lede">${lede}</p>${body}</div></body></html>`;
const panel = (dark, body, cls = "") => `<div class="panel vb${dark ? " vb--dark" : ""} ${cls}">${body}</div>`;
const fig = (svg, cap = "") => `<figure>${svg}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
const crop = (svg, vb, w) => svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`).replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${Math.round(w * vb.split(" ")[3] / vb.split(" ")[2])}"`);
const today = (o) => markSvg({ cut: o.cut || "whole", face: G.EXPRESSIONS[o.expr || "grin"].today, band: o.band || "own", size: o.size, disc: o.cut === "head", ink: "var(--vb-flat-ink)", paper: o.cut === "head" ? "var(--vb-disc)" : "var(--vb-flat-paper)", who: o.who });
const SIZES = [24, 32, 64, 128, 192, 256];

const RULES = [
  "<b>The original face.</b> The head outline, the chin and jaw, the brow with its frown and the nose are the mark's own, exactly as lib/og/picture.js draws them, in profile (the owner, 24 November 2026). Every refinement sits inside those shapes.",
  "<b>No outlines on a character.</b> Parts are told apart by tone. The one keyline is the theme's ink where two fixed colors meet (a colored bandana on warm hair), 5 units wide.",
  "<b>One light, upper left,</b> 37 degrees above the horizontal. Never a second light, except a lamp or a fire inside a scene, which only adds glow.",
  "<b>Shading follows the form.</b> A living thing's lo and hi bands widen where its surface turns from or toward the light and taper to points where it turns side-on. Made things (a keyboard, a frame, a shelf, a book) keep an even bevel, because that is what a made edge looks like.",
  "<b>Three tones per material</b> (hi, base, lo), all CSS custom properties with their own values in dark. A fixed color (a bandana, warm hair, fire, a book's cloth) makes its hi and lo by mixing toward warm white and deep brown, never black.",
  "<b>Gradients only where they earn it:</b> the rim light at the crown and shoulder (strong in dark, a whisper in light), the brow's shadow falling into the eye's hollow, a lamp's or a fire's glow, and window light. Nowhere else.",
  "<b>The eye:</b> a white almond tilted with the face (the original's tilt and place), an iris ring, a pupil, one glint at the iris's upper left and a tiny second glint at the lower right from 96 px, a lid of the face's own tone with its shadow on the eye, a lower lid that rises for a smile, and the hollow of the socket around it. The brow is drawn after the eye, so a lowered brow is the lid.",
  "<b>One eye, as the original.</b> The eye sits in the original socket under the original brow, a little clearer than the sliver, with a pupil and a glint. A far eye past the brow's front end is a sketch for large pictures only (sheet 3-original); the two-eyed head of sheet 2-eyes is set aside.",
  "<b>The default face</b> is the original's: its closed smile and lip, its frown. The open laugh is for a personal best.",
  "<b>The brow</b> is one ridge with its hair along the lower edge. An expression only moves it and turns it about its back end.",
  "<b>The mouth:</b> filled shapes, never strokes. A closed smile is a crescent with tapered ends; an open mouth is ink with the teeth a paper band and the tongue the ink's hi tone; the lower lip its own crescent.",
  "<b>Corners:</b> living forms are all curves. Made things: 3 units in the mark's 512 box (the keys, the keyboard), 1 to 2.5 units in a scene's 400 box (furniture, frames, books). Points only at the brow's hair, a tail's tip, a flame's tip and a pennant's end.",
  "<b>Sizes:</b> below 48 px the drawing is flat but is the same opened face (the eye a white almond, a pupil from 32 px). From 48 px: the lo bands, the socket, the iris and the glint. From 96 px: the hi bands, the rim light, the brow's shadow and the second glint.",
  "<b>Motion is built in:</b> a part that moves is an element with its own pivot or a path whose every frame has the same commands, so anime.js tweens one value or morphs one path. A loop ends on its first frame. Every motion has a still for less motion, and the still is a good drawing on its own.",
];

function ramps(dark) {
  const mode = dark ? "dark" : "light";
  const one = (name, t) => `<div><i>${t.map((c) => `<b style="background:${c}"></b>`).join("")}</i>${name}<br><span class="muted">${t.join(" ")}</span></div>`;
  return `<div class="ramp">${Object.entries(MATERIALS).map(([k, v]) => one(k, v[mode])).join("")}`
    + one("bandana teal (fixed)", bandTones("#1F8585")) + one("bandana red (fixed)", bandTones("#C8372D")) + one("warm hair (fixed)", bandTones(WARM))
    + one("eye: white, iris, pupil", ["eye-white", "eye-iris", "eye-pupil"].map((k) => SINGLES[k][dark ? 1 : 0])) + `</div>`;
}

/* A shape shaded per form, to show the light: a ball and a box. */
const BALL = "M18,72 C8,42 28,14 58,14 C84,15 96,32 88,48 C83,58 100,62 104,78 C108,98 84,110 58,106 C36,102 24,90 18,72 Z";
const demoBall = (perForm) => `<svg viewBox="0 0 120 120" width="170" height="170">${perForm
  ? `<path d="${BALL}" fill="var(--vb-stone)"/><clipPath id="db"><path d="${BALL}"/></clipPath><g clip-path="url(#db)"><path d="${lightBands(BALL, { W: 15, side: "lo", power: 1.1 })}" fill="var(--vb-stone-lo)"/><path d="${lightBands(BALL, { W: 7, side: "hi", power: 1.3 })}" fill="var(--vb-stone-hi)"/></g>`
  : shape(BALL, "stone", { lo: [9, 9], hi: [4.5, 4.5] })}</svg>`;

const SHEETS = {
  "2a"() {
    const ov = (open) => `<g stroke="${open ? "var(--vb-ink)" : "#C8372D"}" stroke-width="${open ? 1.4 : 1.2}" ${open ? "" : 'stroke-dasharray="3 2"'}>${G.faceLines({ open })}</g>`;
    const outline = `<svg viewBox="326 116 92 104" width="300" height="339"><rect x="326" y="116" width="92" height="104" fill="var(--vb-disc)"/><path d="${G.HEAD_OUTLINE}" fill="none" stroke="#9B9B9B" stroke-width="1"/>${ov(false)}${ov(true)}</svg>`;
    let body = `<h2>The face, opened: today's lines and the new ones</h2><div class="row">`
      + panel(false, `<div class="sizes">${fig(crop(today({ cut: "head", size: 300 }), "326 116 92 104", 300), "Today")}${fig(crop(G.gorilla({ cut: "head", size: 300, expr: "original" }), "326 116 92 104", 300), "Opened")}${fig(outline, "Both: today dashed red, opened in ink")}</div>`
        + `<p class="note">The head's outline does not move. Inside it, the brow rises 4 units and turns up 2.5 degrees at the front; the eye grows from a sliver 12 units long to an almond 19 by 11, tilted 10 degrees with the face. The muzzle, nose and mouth are today's.</p>`)
      + `</div>`;
    body += `<h2>Today and the second pass, at 24, 32, 64, 128, 192 and 256 px</h2>`;
    for (const dark of [false, true]) {
      const line = (lbl, fn, cut) => `<div class="sr"><span class="lbl">${lbl}</span><div class="sizes">${SIZES.map((s) => fig(fn({ cut, size: s }), s)).join("")}</div></div>`;
      body += panel(dark, line("Today, head", (o) => today(o), "head") + line("New, head", (o) => G.gorilla(o), "head") + line("Today, whole", (o) => today(o), "whole") + line("New, whole", (o) => G.gorilla(o), "whole"));
    }
    body += `<p class="note">24 and 32 px are now the opened face drawn flat, so the small mark and the large one are one character: the eye is a white almond at 24 px and gains its pupil at 32 px.</p>`;
    body += `<h2>How it is built, at 256 px</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">`
      + fig(G.gorilla({ cut: "whole", size: 250, tier: 0 }), "1. Flat: the small sizes")
      + fig(G.gorilla({ cut: "whole", size: 250, tier: 1 }), "2. Lo bands, casts, socket, iris")
      + fig(G.gorilla({ cut: "whole", size: 250, tier: 2 }), "3. Hi bands, rim, brow shadow, glints")
      + fig(G.gorilla({ cut: "whole", size: 250, band: "teal" }), "4. A colored bandana")
      + fig(G.gorilla({ cut: "whole", size: 250, band: "red", expr: "proud" }), "5. Another face") + `</div>`);
    return sheet("The gorilla, second pass", "The face opened so the eye can be larger and say more, shading drawn per form, and one character at every size. Ink and paper follow the theme; only the bandana keeps its color.", body);
  },
  "2b"() {
    let body = `<h2>Shading: the first pass beside the second</h2>`;
    for (const dark of [false, true]) {
      body += panel(dark, `<div class="sizes">`
        + fig(G1.gorilla({ cut: "head", size: 330 }), "First pass: every edge offset by the same amount")
        + fig(G.gorilla({ cut: "head", size: 330 }), "Second pass: bands that follow the form")
        + fig(G1.gorilla({ cut: "whole", size: 330 }), "First pass")
        + fig(G.gorilla({ cut: "whole", size: 330 }), "Second pass") + `</div>`);
    }
    body += `<p class="note">The lo band is deepest where the surface turns furthest from the light (under the jaw, down the back of the head, the far arm) and thins to a point as the surface turns side-on; the hi band is widest on the crown and the shoulder. Hand-drawn forms add what an outline cannot know: the crest of the crown, the hollow of the eye, the line between shoulder and arm. The keyboard keeps its even bevel: it is a made thing.</p>`;
    body += `<h2>The method, on a ball</h2><div class="row">${panel(false, `<div class="sizes">${fig(demoBall(false), "Offset: even bands")}${fig(demoBall(true), "Per form: bands that taper")}</div>`)}${panel(true, `<div class="sizes">${fig(demoBall(false), "Offset")}${fig(demoBall(true), "Per form")}</div>`)}</div>`;
    body += `<h2>The two soft gradients</h2><div class="row">`
      + panel(true, `<div class="sizes">${fig(crop(G.gorilla({ cut: "head", size: 300 }), "260 60 120 90", 360), "Rim light at the crown (dark)")}${fig(crop(G.gorilla({ cut: "head", size: 300 }), "360 128 50 36", 300), "The brow's shadow in the eye's hollow")}</div>`)
      + panel(false, `<div class="sizes">${fig(crop(G.gorilla({ cut: "head", size: 300 }), "260 60 120 90", 360), "Rim light (light): a whisper")}${fig(crop(G.gorilla({ cut: "head", size: 300 }), "360 128 50 36", 300), "The brow's shadow")}</div>`)
      + `</div>`;
    return sheet("Shading drawn per form", "The first pass shaded every shape with a copy of itself moved toward the light, so every band was the same width. The second follows the bone and muscle under the fur.", body);
  },
  "2c"() {
    const set = (a) => `<div class="${a ? "eyes-a" : ""}">` + `<div class="sizes">${fig(G.gorilla({ cut: "head", size: 192 }), "192 px")}${fig(G.gorilla({ cut: "head", size: 64 }), "64 px")}${fig(crop(G.gorilla({ cut: "head", size: 300 }), "366 136 46 32", 320), "The eye, close")}</div>`
      + `<div class="sizes" style="margin-top:14px">${G.CHARACTERS.map(([id]) => fig(G.character(id, { size: 112, band: id.startsWith("orangutan") ? "gold" : id === "chimpanzee" ? "blue" : "own" }))).join("")}</div></div>`;
    let body = `<h2>Option a: the eye keeps light whites and a dark pupil in both themes</h2>` + panel(true, set(true))
      + `<p class="note">Like a bandana, the eye would keep its own colors. It reads as an eye at once, but on the pale fur of the dark theme the white sits close to the fur, so the eye leans on its lid and socket to stand out; and it needs the owner's word, since the rule says ink and paper follow the theme.</p>`;
    body += `<h2>Option b, recommended: an eye built for dark, under the rule</h2>` + panel(true, set(false))
      + `<p class="note">The white is the theme's paper, as today, but the iris is a light ring around a dark pupil with a white glint, so it is never a negative: a dark eye in a pale face, lit from the upper left. It follows the rule as it stands, reads at 64 px, and keeps the eye the darkest and the brightest point of the face, which is where the eye looks. Recommended.</p>`;
    body += `<h2>For comparison: the first pass in dark (the negative)</h2>` + panel(true, `<div class="sizes">${fig(G1.gorilla({ cut: "head", size: 192 }), "First pass")}${fig(crop(G1.gorilla({ cut: "head", size: 300 }), "366 136 46 32", 320), "Its eye, close: a light pupil on a dark white")}</div>`);
    body += `<h2>And in light, where both options are the same</h2>` + panel(false, set(false));
    return sheet("Eyes in dark", "The first pass's eyes read as a negative in dark. Two ways out, drawn in full; option b is recommended.", body);
  },
  "2d"() {
    let body = `<h2>Five expressions at 192 px</h2>`;
    for (const dark of [false, true]) body += panel(dark, `<div class="sizes">${G.EXPRESSION_IDS.map((e) => fig(G.gorilla({ cut: "head", size: 192, expr: e }), G.EXPRESSIONS[e].name)).join("")}</div>`
      + `<div class="sizes" style="margin-top:14px">${G.EXPRESSION_IDS.map((e) => fig(G.gorilla({ cut: "head", size: 64, expr: e }), "64 px")).join("")}${G.EXPRESSION_IDS.map((e) => fig(G.gorilla({ cut: "whole", size: 120, expr: e }))).join("")}</div>`);
    body += `<h2>Proud at 64 px: a happy closed eye, not a thin arc</h2><div class="row">`
      + panel(false, `<div class="sizes">${fig(crop(G.gorilla({ cut: "head", size: 64, expr: "proud" }), "250 70 176 176", 64), "64 px, actual size")}${fig(crop(G.gorilla({ cut: "head", size: 64, expr: "proud", tier: 1 }), "250 70 176 176", 256), "The same, enlarged four times")}${fig(crop(G1.gorilla({ cut: "head", size: 64, expr: "proud", tier: 1 }), "250 70 176 176", 256), "First pass, enlarged")}</div>`)
      + panel(true, `<div class="sizes">${fig(crop(G.gorilla({ cut: "head", size: 64, expr: "proud" }), "250 70 176 176", 64), "64 px")}${fig(crop(G.gorilla({ cut: "head", size: 64, expr: "proud", tier: 1 }), "250 70 176 176", 256), "Enlarged")}</div>`)
      + `</div><p class="note">The closed eye is a crescent on its back, thick in the middle with both ends pointed and turned down, sized up as the picture gets smaller (3.1 units thick at the largest tier, 3.7 at 48 to 95 px, 4.2 below). The socket's shadow is left out for a closed eye, so it never reads as a dark blob.</p>`;
    return sheet("Expressions", "Grin, focused, surprised, proud and tired, built from the same parts: the eye's lids or shape, the brow moved and turned, and today's own mouths.", body);
  },
  "2e"() {
    const other = { gorilla: "proud", female: "surprised", "female-tuft": "focused", orangutan: "tired", "orangutan-pads": "surprised", chimpanzee: "proud" };
    const band = { gorilla: "own", female: "own", "female-tuft": "red", orangutan: "gold", "orangutan-pads": "gold", chimpanzee: "blue" };
    let body = "";
    for (const dark of [false, true]) {
      body += `<h2>Six characters, ${dark ? "dark" : "light"}: grin and one other, at 192 and 64 px</h2>`;
      body += panel(dark, `<div class="three">${G.CHARACTERS.map(([id, name]) => `<div class="cell"><h3>${name}</h3><div class="sizes">${fig(G.character(id, { size: 192, band: band[id] }), "Grin")}${fig(G.character(id, { size: 192, band: band[id], expr: other[id] }), G.EXPRESSIONS[other[id]].name)}</div><div class="sizes">${fig(G.character(id, { size: 64, band: band[id] }), "64")}${fig(G.character(id, { size: 64, band: band[id], expr: other[id] }), "64")}${fig(G.character(id, { size: 32, band: band[id] }), "32")}</div></div>`).join("")}</div>`);
    }
    body += `<h2>Today's six, for comparison</h2>` + panel(false, `<div class="sizes">${G.CHARACTERS.map(([id]) => fig(markSvg({ cut: "head", who: id === "gorilla" ? undefined : id, face: "grin", band: band[id], size: 150, ink: "var(--vb-flat-ink)", paper: "var(--vb-disc)" }))).join("")}</div>`);
    body += `<p class="note">One code draws all six: per-form shading on each outline, the same eye (two of them for a three-quarter face, on an ink ground or, for the chimpanzee, on its paper mask with an ink rim), the same brow motion and today's mouths. The orangutan with cheek pads gets its own warm skin tone on the pads, with its hi and lo; the plain orangutan has no pads.</p>`;
    return sheet("Every character to one standard", "The gorilla, the female gorilla, the female gorilla with a tuft, the orangutan, the orangutan with cheek pads and the chimpanzee, drawn by the same code to the gorilla's standard.", body);
  },
  "2f"() {
    let body = `<h2>The Lodge, step 4, dressed: light and dark</h2><div class="two">${panel(false, S.room({ w: 680 }))}${panel(true, S.room({ w: 680 }))}</div>`;
    body += `<h2>The camp ground: light and dark</h2><div class="two">${panel(false, S.camp({ w: 680 }))}${panel(true, S.camp({ w: 680 }))}</div>`;
    body += `<h2>Close: the tents, the flag and a pennant</h2><div class="two">`
      + panel(false, `<div class="sizes">${fig(S.campCrop("56 172 96 68", { w: 330 }), "Tent: lit gable, shaded side, ridge, flap tied back, ropes, stakes")}${fig(S.campCrop("190 22 96 60", { w: 330 }), "The flag: the wave travels along the fly; folds lit and shaded")}</div>`)
      + panel(true, `<div class="sizes">${fig(S.campCrop("56 172 96 68", { w: 330 }), "Dark")}${fig(S.campCrop("190 22 96 60", { w: 330 }), "Dark")}</div>`) + `</div>`;
    body += `<h2>The first pass, for comparison</h2><div class="two">${panel(false, S1.campCrop("56 172 96 68", { w: 330 }) + S1.campCrop("190 22 96 60", { w: 330 }))}${panel(false, S1.room({ w: 680 }))}</div>`;
    return sheet("The scenes, second pass", "The refined gorilla in the Lodge, tents to the room's standard, and cloth that flows. The orangutan with cheek pads hangs on the wall as your picture.", body);
  },
  "2g"() {
    const rep = JSON.parse(readFileSync(join(HERE, "motion/report.json"), "utf8"));
    const M = S.motions({ blink: "", tails: "" });
    let body = `<p class="note" style="margin-bottom:12px">Each strip is eight frames anime.js drew while the motion ran in Chromium, recorded on every animation frame and played back for the camera; the time under each frame is when it was drawn. The GIF beside each strip in art/vector-best/motion/ is the same recording at its own timing. The last image of each row is the still shown when the device asks for less motion (the page did not start the motion at all). Checked on every recording: each morph keeps one count of numbers from the first frame to the last; a loop ends where it began (seam); and no frame steps more than a few times further than the frames around it (worst jump, 1 is perfectly even).</p>`;
    for (const m of M) {
      body += `<h2>${m.name} (${m.time})</h2>`;
      for (const th of ["light", "dark"]) {
        const r = rep[`${m.id}-${th}`];
        body += panel(th === "dark", `<div class="mrow"><div class="strip"><img src="/art/vector-best/motion/${m.id}-${th}.png"></div><figure><img class="still" src="/art/vector-best/motion/${m.id}-still-${th}.png"><figcaption>Still: ${m.still}</figcaption></figure></div>`
          + `<p class="chk">${r.frames} frames in ${r.ms} ms; morph counts ${r.morphCounts ? "steady" : "CHANGED"}; worst jump ${r.worstJump}${r.loopSeam != null ? `; loop seam ${r.loopSeam}` : ""}; with less motion it ${r.reducedMotionStarts ? "STARTED" : "did not start"}.${r.notes.length ? " " + r.notes.join("; ") : ""}</p>`);
      }
    }
    const errs = [...rep["errors-light"], ...rep["errors-dark"]];
    body += `<p class="note">Console errors on the motion page: ${errs.length ? errs.join("; ") : "none"}.</p>`;
    return sheet("Motion, run for real", "anime.js 4.5.0 from the site's vendored copy, running each motion in Chromium: the blink, the bandana's tails, the lamp, the rain, the page, the fire, and the flag with the pennants.", body);
  },
  "2h"() {
    const eyeBig = (o) => crop(G.gorilla({ cut: "head", size: 300, ...o }), "370 138 38 28", 300);
    const mouthBig = (e) => crop(G.gorilla({ cut: "head", size: 300, expr: e }), "334 168 78 52", 210);
    const sp = (d, mat, perForm) => `<svg viewBox="0 0 120 80" width="180" height="120">${perForm ? `<path d="${d}" fill="var(--vb-${mat})"/><path d="${lightBands(d, { W: 10, side: "lo" })}" fill="var(--vb-${mat}-lo)"/><path d="${lightBands(d, { W: 5, side: "hi" })}" fill="var(--vb-${mat}-hi)"/>` : shape(d, mat, { lo: [4, 4], hi: [2, 2] })}</svg>`;
    let body = `<h2>The shape language</h2><ol class="rules">${RULES.map((r) => `<li>${r}</li>`).join("")}</ol>`;
    body += `<h2>Tone ramps: hi, base, lo</h2><div class="two">${panel(false, ramps(false))}${panel(true, ramps(true))}</div>`;
    body += `<h2>Light, corners, eye and mouth</h2><div class="two">`
      + panel(false, `<div class="sizes">${fig(`<svg viewBox="0 0 120 120" width="150" height="150"><path d="M14,14 L46,46" stroke="#C8372D" stroke-width="3" stroke-linecap="round"/><path d="M46,46 l-11,-2 l9,-9 z" fill="#C8372D"/>${`<path d="${ell(70, 70, 34, 34)}" fill="var(--vb-stone)"/><path d="${lightBands(ell(70, 70, 34, 34), { W: 12, side: "lo", power: 1 })}" fill="var(--vb-stone-lo)"/><path d="${lightBands(ell(70, 70, 34, 34), { W: 7, side: "hi", power: 1.3 })}" fill="var(--vb-stone-hi)"/>`}</svg>`, "Light: upper left, 37 degrees")}`
        + fig(`<svg viewBox="0 0 120 80" width="180" height="120">${shape(rect(8, 10, 30, 30, 3), "ink", { hi: [1.4, 1.4] })}${shape(rect(48, 10, 30, 40, 2), "woodDark", { lo: [2, 2], hi: [1.2, 1.2] })}${shape(rect(88, 6, 9, 44, 1), bandTones("#2F5272"), { lo: [1.6, 0], hi: [1, 0] })}<text x="8" y="70" font-size="8" fill="#777">key 3, frame 2, book 1</text></svg>`, "Corners on made things; an even bevel")
        + fig(sp("M10,60 C10,30 40,12 64,14 C92,16 112,36 110,58 C108,72 90,76 60,74 C34,72 10,72 10,60 Z", "ink", true), "Living forms: all curves, bands per form") + `</div>`)
      + panel(false, `<div class="sizes">${fig(eyeBig({ expr: "original" }), "The eye: white, iris, pupil, glints, lid, lid shadow, socket")}${fig(eyeBig({ expr: "original", blink: 0.6 }), "The lid closing (the blink)")}</div><div class="sizes" style="margin-top:10px">${["grin", "focused", "surprised", "proud", "tired"].map((e) => fig(mouthBig(e), e)).join("")}</div>`) + `</div>`;
    body += `<h2>Motion rules</h2><ol class="rules">`
      + ["One number or one path per moving part: a pivot turn, a slide, an opacity, or a morph whose every frame has the same commands.",
        "Loops end on their first frame (the last keyframe is the first), so there is no seam; one-shots (the lamp, the page) play once and stay on their last frame.",
        "Times: a blink 0.18 s every 1.6 to 4 s; tails 1.6 s; the lamp 0.7 s; rain 1.2 s; a page 0.9 s; fire 0.9 s; flag and pennants 1.6 s. Nothing flashes more than once a second.",
        "Ease: sine in and out for things that swing (tails, a page), linear for things that travel (rain, a wave, a flicker run through keyframes), out for things that arrive (the lamp).",
        "Light stays upper left while things move: the flag's folds are lit and shaded by the slope of the wave, frame by frame.",
        "Less motion: nothing starts. Every motion's still is a finished drawing (the lamp lit, the book open, the flag hanging in a light air).",
        "Motion pauses when the page is hidden or the drawing is out of view, and never runs on a page where you type.",
      ].map((r) => `<li>${r}</li>`).join("") + `</ol>`;
    const dd = (dark, doSvg, doCap, dontSvg, dontCap) => panel(dark, `<div class="dd"><div class="do"><div class="tag">Do</div>${fig(doSvg, doCap)}</div><div class="dont"><div class="tag">Don't</div>${fig(dontSvg, dontCap)}</div></div>`);
    const lightOnDark = `<div class="vb" style="background:#111;display:inline-block;border-radius:8px">${G.gorilla({ cut: "head", size: 150 })}</div>`;
    body += `<h2>Do and don't</h2><div class="three">`
      + dd(false, G.gorilla({ cut: "head", size: 150 }), "Bands that follow the form", G1.gorilla({ cut: "head", size: 150 }), "Even offsets on a living form")
      + dd(true, G.gorilla({ cut: "head", size: 150 }), "An eye built for dark", G1.gorilla({ cut: "head", size: 150 }), "A negative eye")
      + dd(false, G.gorilla({ cut: "head", size: 32 }) + " " + G.gorilla({ cut: "head", size: 24 }), "Flat at small sizes, same face", G.gorilla({ cut: "head", size: 32, tier: 2 }) + " " + G.gorilla({ cut: "head", size: 24, tier: 2 }), "Shading at 24 px: mud")
      + dd(false, S.campCrop("56 172 96 68", { w: 200 }), "No outlines: planes and tone", S1.campCrop("56 172 96 68", { w: 200 }).replace(/var\(--vb-/g, "var(--vb-"), "An ink outline on everything")
      + dd(true, G.gorilla({ cut: "head", size: 150 }), "Dark tones of its own", lightOnDark, "Light tones dropped on dark")
      + dd(false, G.character("orangutan-pads", { size: 150, band: "red" }), "A keyline where fixed colors meet", G.character("orangutan-pads", { size: 150, band: "red", noKeyline: true }), "Red on warm hair, no keyline: they melt")
      + `</div>`;
    return sheet("Style guide: the vector characters and scenes", "The basis for moving the catalog over: the shape language, the tones, the eye and the mouth, the light, the corners, the motion rules, and what to do and not do.", body);
  },
};

function writeSvgs() {
  const dir = join(HERE, "svg2");
  mkdirSync(dir, { recursive: true });
  const put = (name, svg) => writeFileSync(join(dir, name), svg.replace(/^<svg ([^>]*)>/, (m, a) => `<svg ${a}>${svgStyle()}`) + "\n");
  put("gorilla-whole.svg", G.gorilla({ cut: "whole", size: 256, label: "The gorilla" }));
  for (const s of [24, 32, 64]) put(`gorilla-head-${s}.svg`, G.gorilla({ cut: "head", size: s, label: "The gorilla" }));
  for (const e of G.EXPRESSION_IDS) put(`gorilla-head-${e}.svg`, G.gorilla({ cut: "head", size: 256, expr: e, label: `The gorilla, ${e}` }));
  for (const [id, name] of G.CHARACTERS) put(`${id}.svg`, G.character(id, { size: 256, band: id.startsWith("orangutan") ? "gold" : "own", label: name }));
  put("room.svg", S.room({}));
  put("camp.svg", S.camp({}));
  // two good eyes, the whole-body mark, the small marks, the stances
  for (const e of G.EXPRESSION_IDS) put(`two-eyes-gorilla-${e}.svg`, T.gorilla({ cut: "head", size: 256, expr: e, label: `The gorilla, ${e}` }));
  for (const [id, name] of G.CHARACTERS) put(`two-eyes-${id}.svg`, T.character(id, { size: 256, band: id.startsWith("orangutan") ? "gold" : "own", label: name }));
  put("mark-whole.svg", MK.mark({ size: 256, label: "GuerillaType" }));
  put("mark-whole-hands.svg", MK.mark({ size: 256, hands: "rest", label: "GuerillaType" }));
  put("mark-16.svg", MK.smallMark(16));
  put("mark-24.svg", MK.smallMark(24));
  for (const id of Object.keys(R.STANCES)) put(`stance-${id}.svg`, R.rig(id, { size: 256 }));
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
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const out = join(HERE, `vector-best-${letter}.png`);
    await page.screenshot({ path: out, fullPage: true });
    console.log("wrote", out);
  }
  await browser.close(); server.close();
}
main();
