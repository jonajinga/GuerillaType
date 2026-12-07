/* The board for the things placed outside: node art/quarters/iso/outside-things-board.mjs -> outside-things-board.html and .png.

   1. Each of the fifteen alone, on what it stands on (a patch of roof, a wall with its doorway, a square of lawn), in the
      four views, by day on the light page and by night on the dark page; then all fifteen in winter.
   2. The Bungalow (step 3) and Field headquarters (step 5) with a thing at the Door, the Roof and the Yard, in six
      combinations that between them place all fifteen: the whole outside by day on the light page, and the front of the
      house close up by night on the dark page. Then the two outsides empty, and one combination in winter.
   Every drawing is its own SVG (an <img>), since each carries its own tokens for its theme and time. Uses the browser at
   /opt/pw-browsers/chromium when Playwright's own is missing. The headquarters' outside needs the avatar body (see
   NOTES.md for the resolve hook when that checkout is absent). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { OUTSIDE_THING_IDS, PLACE_OF, aloneScene, ready } from "./outside-things.mjs";
import { GAP_THINGS } from "./things-gap.mjs";
import { renderer, sorted } from "./scene/lib.mjs";
import { svgDoc } from "./scene/doc.mjs";
import { drawThing as hqDraw } from "./scene-hq/hq-lib.mjs";
import { P } from "./kit.mjs";
import * as BUNG from "./scene/outside.mjs";
import * as HQ from "./scene-hq/outside-hq.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
await ready();
const els = (s) => (s.match(/<[a-zA-Z]/g) || []).length;
const img = (svg, w) => `<img width="${w}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" alt="">`;
const fig = (cls, inner, cap) => `<figure class="${cls}">${inner}<figcaption>${cap}</figcaption></figure>`;
const sec = (t, body) => `<section><h2>${t}</h2>${body}</section>`;
const NAMES = { "door-plank": "Plank door", "door-arch": "Arched door", "door-beads": "Bead curtain", "door-bell": "Ship's bell", "roof-gorilla": "Gorilla weather vane" };
const nameOf = (id) => NAMES[id] || GAP_THINGS[id].name;

/* ---- 1. alone ---- */
function alone(id, { view = 0, season = "summer", mode = "light", time = "day", S = 56 } = {}) {
  const sc = aloneScene(id, { view, season, renderer, S }), R = sc.R;
  let body = `<defs>${R.filters()}</defs>`;
  for (const g of sc.ground) body += R.drawThing(g, { edge: "var(--vb-line)" }).svg;
  for (const n of sorted(sc.solids, view, sc.W, sc.D)) body += hqDraw(R, n, { edge: n === sc.thing ? undefined : "var(--vb-line)" }).svg;
  const pad = 8, vb = [R.B.x0 - pad, R.B.y0 - pad, R.B.x1 - R.B.x0 + 2 * pad, R.B.y1 - R.B.y0 + 2 * pad].map(Math.round);
  return { svg: svgDoc(body, vb, { mode, time, on: time === "day" ? [] : ["porch"] }), w: vb[2], els: els(body) };
}
const s1 = OUTSIDE_THING_IDS.map((id) => {
  const cells = [];
  for (const [mode, time] of [["light", "day"], ["dark", "night"]]) for (const v of [0, 1, 2, 3]) { const a = alone(id, { view: v, mode, time }); cells.push(fig(mode === "dark" ? "qd" : "ql", img(a.svg, Math.min(a.w, 260)), `view ${v}, ${time}, ${mode} page <span>${a.els} el</span>`)); }
  return sec(`${nameOf(id)} (${id}): the ${PLACE_OF[id]}`, `<div class="row">${cells.join("")}</div>`);
}).join("");
const s1w = sec("All fifteen in winter (the faces that look up carry snow), view 0, day, light page", `<div class="row">${OUTSIDE_THING_IDS.map((id) => { const a = alone(id, { season: "winter", S: 44 }); return fig("ql", img(a.svg, Math.min(a.w, 200)), id); }).join("")}</div>`);

/* ---- 2. the outsides ---- */
const KINDS = { bungalow: ["The Bungalow", BUNG], hq: ["Field headquarters", HQ] };
let PRE = 0;
function outside(kind, things, { mode = "light", time = "day", season = "summer", S = 40, crop = false, width = 820 } = {}) {
  const M = KINDS[kind][1], p = M.paintOutside(M.buildOutside({ S, season, pre: "o" + ++PRE, things }));
  let body = p.body;
  if (p.doorFrames) body = body.replace(/<g class="dfs"([^>]*)><\/g>/, (x, a) => `<g class="dfs"${a}>${p.doorFrames[0]}</g>`);
  let vb = p.vb;
  if (crop) { const pj = (x, y, z) => P(x, y, z, 0, S, { W: 5, D: 4, ox: 0, oy: 0 }), a = pj(1.2, 4.6, 7.6), b = pj(9.9, -1.4, 0), c = pj(9.6, 5.4, 0); vb = [a[0], a[1], b[0] - a[0], c[1] - a[1]].map(Math.round); }
  const svg = svgDoc(body, vb, { mode, time, on: time === "day" ? [] : ["porch"], cls: "dr-0", width, extra: kind === "hq" ? HQ.YARD_CSS : "" });
  return { svg, els: els(svgDoc(p.body, p.vb, { mode, time: "night", on: ["porch"] })), w: width };
}
const COMBOS = [
  ["door-plank", "roof-vane", "yard-firering"],
  ["door-arch", "roof-solar", "yard-bike"],
  ["door-beads", "roof-dish", "yard-barrel"],
  ["door-bell", "roof-gorilla", "yard-mailbox"],
  ["door-plank", "roof-birdhouse", "yard-swing"],
  ["door-arch", "roof-gorilla", "yard-sign"],
];
const comboRow = (kind, c) => {
  const day = outside(kind, c, { width: 760 }), night = outside(kind, c, { mode: "dark", time: "night", S: 90, crop: true, width: 620 });
  return fig("ql", img(day.svg, 760), `${KINDS[kind][0]}, day, light page: ${c.map(nameOf).join(", ")} <span>${day.els} elements at night</span>`) + fig("qd", img(night.svg, 620), "the front close up, night, dark page (the porch lights on)");
};
const s2 = COMBOS.map((c, i) => sec(`Combination ${i + 1}: ${c.map(nameOf).join(", ")}`, `<div class="row">${comboRow("bungalow", c)}${comboRow("hq", c)}</div>`)).join("");
const s3 = sec("Nothing placed (as the outsides draw today), and combination 4 in winter", `<div class="row">${["bungalow", "hq"].map((k) => { const o = outside(k, [], { width: 620 }); return fig("ql", img(o.svg, 620), `${KINDS[k][0]}, empty <span>${o.els} elements at night</span>`); }).join("")}${["bungalow", "hq"].map((k) => { const o = outside(k, COMBOS[3], { season: "winter", width: 620, mode: "dark", time: "dusk" }); return fig("qd", img(o.svg, 620), `${KINDS[k][0]}, winter, dusk, dark page`); }).join("")}</div>`);

const html = `<!doctype html><meta charset="utf-8"><title>Things outside: Door, Roof and Yard</title><style>
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#d9d6cf;color:#222;width:2860px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:14px;margin:18px 0 6px}p{max-width:1400px}
.row{display:flex;gap:6px;align-items:flex-end;margin-bottom:6px;flex-wrap:wrap}
figure{margin:0;padding:6px;border-radius:6px}.ql{background:#f4f1ea;color:#1d1c1a}.qd{background:#1d1c1a;color:#efe6d6}
figcaption{font-size:11px;margin-top:4px;max-width:760px}figcaption span{opacity:.6}img{display:block}
</style><h1>Things outside Field quarters: the Door, the Roof and the Yard, on the isometric Bungalow and headquarters</h1>
<p>Fifteen things, each with its own place on the outside: a door in the doorway (at headquarters it takes the plain leaf's place in the door's frames, so it opens as before), the bell beside it, a vane or a birdhouse on the ridge, the panel and the dish on the south slope, a yard thing on the lawn north of the path (the barrel at the house's corner under the eave, the mailbox by the gate). The gorilla vane's plate is the master mark's head cut from iron.</p>
${s1}${s1w}${s2}${s3}`;
fs.writeFileSync(path.join(here, "outside-things-board.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
let b;
try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
const pg = await b.newPage({ viewport: { width: 2900, height: 900 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "outside-things-board.html"));
await pg.waitForLoadState("load");
await pg.screenshot({ path: path.join(here, "outside-things-board.png"), fullPage: true });
await b.close();
console.log("board written");
