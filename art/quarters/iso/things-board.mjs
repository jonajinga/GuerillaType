/* The board for the new and gap things: node art/quarters/iso/things-board.mjs
   writes things-board.html and things-board.png (Playwright, device scale factor 2, full page).
   Each thing in two views on both pages, off and on, at board size and at phone size (and the phone size blurred to gray,
   plans/wave-quarters.md answer 18), the Unique frames side by side, and a scale row with the gorilla. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { boardCss, idSpace, loadMark } from "../kit.mjs";
import { localVars } from "./desk-things.mjs";
import { GAP_THINGS } from "./things-gap.mjs";
import { NEW_THINGS, NEW_DATA } from "./things-new.mjs";
import { SWITCH_THINGS } from "./things-switch.mjs";
import { showThing } from "./things-lib.mjs";

await loadMark();
const here = path.dirname(fileURLToPath(import.meta.url));
let N = 0;
const draw = (spec, o, v, px) => { idSpace(`b${++N}_`); return showThing(spec, o, v, px); };
const tile = (r, label, dark, cls = "") => `<figure class="${dark ? "qd" : "ql"} ${cls}"><div class="art">${r.svg}</div><figcaption>${label}</figcaption></figure>`;
const states = (s) => (s.states ? [["off", { on: false }], ["on", { on: true }]] : [["", {}]]);

function thing(spec, d) {
  const name = d?.name || spec.name, desc = d?.desc ? `<p class="desc">${d.desc}</p>` : "";
  const rows = [];
  for (const [sn, o] of states(spec)) {
    const cells = [];
    for (const v of [0, 1]) for (const dark of [false, true]) cells.push(tile(draw(spec, { ...o, frame: 0 }, v, 192), `view ${v}, ${dark ? "dark" : "light"}${sn ? ", " + sn : ""}`, dark));
    for (const dark of [false, true]) cells.push(tile(draw(spec, { ...o }, 0, 48), `phone size${sn ? ", " + sn : ""}`, dark, "ph"));
    cells.push(tile(draw(spec, { ...o }, 0, 48), "phone size blurred", false, "ph blur"), tile(draw(spec, { ...o }, 0, 48), "blurred, dark", true, "ph blur"));
    rows.push(`<div class="row">${cells.join("")}</div>`);
  }
  if (spec.frames) {
    const fr = [];
    for (let i = 0; i < spec.frames; i++) for (const dark of [false, true]) fr.push(tile(draw(spec, { on: true, frame: i }, 0, 160), `frame ${i + 1}${spec.frameNames ? ": " + spec.frameNames[i] : ""}${dark ? " (dark)" : ""}`, dark));
    rows.push(`<div class="row frames">${fr.join("")}</div>`);
  }
  return `<div class="variant"><h3>${name} <span class="id">${spec.id}, ${spec.grade}${spec.switchable ? `, switch: ${spec.switchName}` : ""}</span></h3>${desc}${rows.join("")}</div>`;
}

/* the scale row: each thing at S = 64 with the gorilla standing beside it (1.4 squares tall), a dashed line at the gorilla's height */
async function scaleRow(dark) {
  const { gorillaSvg } = await import("./scene/inside.mjs"), { POSES } = await import("./scene/figures.mjs");
  const all = { ...GAP_THINGS, ...NEW_THINGS, ...SWITCH_THINGS };
  const ids = ["floor-stool", "floor-bench", "floor-wingback", "floor-wardrobe", "floor-fireplace", "floor-fig", "floor-rack", "yard-bike", "yard-swing", "pet-aquarium", "lib-ladder", "light-oil", "desk-record-player", "floor-drawers"];
  const cells = ids.map((id) => {
    const s = all[id];
    idSpace(`s${++N}_`);
    const on = !!s.states, r = showThing({ ...s, kind: s.kind === "wall" ? "floor" : s.kind }, { on, frame: 0 }, 0, 0);
    const k = 2, vb = r.svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number), w = vb[2] * k, h = vb[3] * k, base = Math.round(Math.max(h, 1.4 * 64 + 30) + 14);
    /* the thing's own floor point is the middle of its footprint's front corner; the kit's viewBox starts at the top left of the drawing */
    const gx = 60, tx = 130;
    const line = `<line x1="8" x2="${tx + w + 10}" y1="${base - 1.4 * 64}" y2="${base - 1.4 * 64}" stroke="var(--vb-line)" stroke-opacity=".35" stroke-dasharray="5 4"/>`;
    const g = `<g style="--ink-c:#1d1c1a;--paper-c:#f4f1ea;--band-c:#1F8585">${gorillaSvg(POSES.idle, "plain", gx, base - 6, 64 / 284, [POSES.idle.hip[0], 450], false, "gorilla", false)}</g>`;
    const body = r.svg.replace(/^<svg[^>]*>/, "<g>").replace(/<\/svg>$/, "</g>");
    const W = tx + w + 14;
    return `<figure class="${dark ? "qd" : "ql"}"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${base + 16}" viewBox="0 0 ${W} ${base + 16}"><line x1="8" x2="${W - 8}" y1="${base}" y2="${base}" stroke="var(--vb-line)" stroke-opacity=".4"/>${line}${g}<g transform="translate(${tx} ${base - h + 6}) scale(${k}) translate(${-vb[0]} ${-vb[1]})">${body}</g></svg><figcaption>${s.name || NEW_DATA[id]?.name || id}, S = 64, the gorilla 1.4 squares</figcaption></figure>`;
  });
  return cells.join("");
}

const sec = (t, list, data) => `<section><h2>${t}</h2>${Object.values(list).map((s) => thing(s, data?.[s.id])).join("")}</section>`;
const byGrade = (g) => Object.fromEntries(Object.entries(NEW_THINGS).filter(([, s]) => s.grade === g));
const html = `<!doctype html><meta charset="utf-8"><title>Isometric quarters, the missing and the new things</title><style>
${boardCss()}
.ql{${Object.entries(localVars("light")).map(([k, v]) => `--${k}:${v}`).join(";")};--sx-mark-ink:#1d1c1a;--sx-mark-paper:#f4f1ea;--sx-band:#1F8585}
.qd{${Object.entries(localVars("dark")).map(([k, v]) => `--${k}:${v}`).join(";")};--sx-mark-ink:#1d1c1a;--sx-mark-paper:#f4f1ea;--sx-band:#1F8585}
body{margin:0;padding:20px;font:13px/1.35 Inter,system-ui,sans-serif;background:#f4f2ee;color:#222;width:2160px}
h1{font-size:20px;margin:0 0 6px}h2{font-size:16px;margin:26px 0 2px;border-top:1px solid #bbb;padding-top:10px}h3{font-size:13px;margin:12px 0 2px}.id{font-weight:400;color:#777}
p{margin:2px 0 6px;max-width:1100px}.desc{font-style:italic}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:6px}
figure{margin:0;padding:6px;border-radius:6px;background:var(--q-paper);color:var(--q-ink)}
figcaption{font-size:10.5px;margin-top:3px;max-width:230px}
.art svg{display:block}.blur .art{filter:grayscale(1) blur(1.4px)}
</style><h1>Isometric quarters: the twenty things that had no drawing, the five switched, the twenty new</h1>
<p>Each thing: two views on the light and dark pages at 192 px, then phone size (48 px) and the same blurred to gray. Switchable things show off and on. Unique things show their frames side by side.</p>
<section><h2>Scale</h2><p>Each thing at the room scale beside the standing gorilla; the dashed line is the gorilla's height, 1.4 squares.</p><div class="row">${await scaleRow(false)}</div><div class="row">${await scaleRow(true)}</div></section>
${sec("The twenty gap things", GAP_THINGS)}${sec("The five switched things", SWITCH_THINGS)}
${["standard", "rare", "unique"].map((g) => sec(`New things, ${g}`, byGrade(g), NEW_DATA)).join("")}`;
fs.writeFileSync(path.join(here, "things-board.html"), html);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const pg = await b.newPage({ viewport: { width: 2200, height: 900 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "things-board.html"));
await pg.screenshot({ path: path.join(here, "things-board.png"), fullPage: true });
await b.close();
console.log("things board written");
