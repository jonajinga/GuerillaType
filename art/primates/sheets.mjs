// Splits the preview into phone-sized sheets: 1200 CSS px wide, at most
// 2400 tall, deviceScaleFactor 2, one theme per sheet. node sheets.mjs
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { FACES } from "/home/user/GuerillaType/lib/og/picture.js";
import * as D from "./draw.mjs";
const OUT = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const FONT = "file:///home/user/GuerillaType/src/assets/fonts/iosevka-latin.woff2";
const T = {
  light: { label: "Light", paper: "#FFFFFF", ink: "#111111", muted: "#5C5C5C", panel: "#F4F4F3", line: "#E4E4E2" },
  dark: { label: "Dark", paper: "#111111", ink: "#EDEDED", muted: "#9B9B9B", panel: "#1C1C1C", line: "#2A2A2A" },
};
const WHO = ["gorilla", "gorilla-female", "gorilla-female-tuft", "orangutan", "orangutan-flanged", "orangutan-warm", "orangutan-flanged-warm", "chimpanzee", "mandrill", "mandrill-color"];
const LABEL = {
  gorilla: ["Gorilla", "the mark, as now"], "gorilla-female": ["Gorilla, female", ""], "gorilla-female-tuft": ["Gorilla, female", "with a tuft"],
  orangutan: ["Orangutan", "ink"], "orangutan-flanged": ["Orangutan, flanged", "ink"],
  "orangutan-warm": ["Orangutan", "warm hair: an exception"], "orangutan-flanged-warm": ["Orangutan, flanged", "warm hair: an exception"],
  chimpanzee: ["Chimpanzee", ""], mandrill: ["Mandrill", "ink"], "mandrill-color": ["Mandrill", "its colors: an exception"],
};
const GEAR = [
  { band: "#1F8585", hat: "boonie", frame: "rope", rank: "scout", note: "Teal bandana, boonie hat, rope frame, Scout patch" },
  { band: "#C9661C", hat: "cap", rank: "fighter", note: "Orange bandana, field cap, Fighter patch" },
  { band: "#2F6FD0", hat: "headphones", rank: "legend", note: "Blue bandana, headphones, Legend patch" },
];
let n = 0;
const pic = (o) => D.picture({ ...o, seed: "s" + ++n });
const cell = (w, big, smalls, o = {}) => `<div class="cell"><div class="art">${pic({ who: w, size: big, ...o })}<span class="small">${smalls.map((s) => pic({ who: w, size: s, ...o })).join("")}</span></div><div class="name">${LABEL[w][0]}</div><div class="sub">${LABEL[w][1] || "&nbsp;"}</div></div>`;

const page = (t, title, body) => `<!doctype html><html><head><meta charset="utf-8">${D.STYLE}<style>
  @font-face { font-family: Iosevka; src: url(${FONT}); }
  body { margin: 0; font-family: Iosevka, monospace; width: 1200px; }
  section { background: var(--paper); color: var(--ink); padding: 24px 28px 28px; min-height: 100vh; box-sizing: border-box; }
  h2 { margin: 0 0 4px; font-size: 22px; } p { margin: 0 0 14px; color: var(--muted); font-size: 13px; }
  h3 { margin: 20px 0 10px; font-size: 15px; } h3 span { color: var(--muted); font-weight: 400; margin-left: 10px; font-size: 12px; }
  .row { display: flex; gap: 14px; flex-wrap: wrap; }
  .cell { width: 178px; text-align: center; } .cell.wide { width: 262px; }
  .art { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 10px 4px 8px; }
  .small { display: flex; gap: 12px; justify-content: center; align-items: center; margin-top: 6px; }
  .name { font-size: 13px; margin-top: 6px; font-weight: 600; } .sub { font-size: 11px; color: var(--muted); }
  table { border-collapse: collapse; } th { font-size: 12px; font-weight: 600; padding: 4px 6px; text-align: left; } td { padding: 2px 4px; }
</style></head><body><section style="--paper:${t.paper};--ink:${t.ink};--muted:${t.muted};--panel:${t.panel};--line:${t.line}">
<h2>${title}</h2>${body}</section></body></html>`;

const sheets = [];
for (const th of ["light", "dark"]) {
  const t = T[th], sfx = th === "dark" ? "-dark" : "";
  sheets.push([`sheet-01-heads${sfx}.png`, page(t, `Base characters beside the mark's gorilla, ${t.label.toLowerCase()} theme`,
    `<p>Original face, the mark's own bandana. Each at 160 px, then 32 px.</p><div class="row">${WHO.map((w) => cell(w, 160, [32])).join("")}</div>`)]);
  sheets.push([`sheet-02-gear${sfx}.png`, page(t, `Wearing Depot gear, ${t.label.toLowerCase()} theme`,
    `<p>Grin face. Each at 160 px, then 32 and 48 px as in a list.</p>` + GEAR.map((g) => `<h3>${g.note}</h3><div class="row">${WHO.map((w) => cell(w, 160, [32, 48], { face: "grin", ...g })).join("")}</div>`).join(""))]);
  sheets.push([`sheet-03-faces${sfx}.png`, page(t, `The ten faces on each head, ${t.label.toLowerCase()} theme`,
    `<p>72 px. The warm orangutans and the tuft take the same faces as their ink twins.</p><table><tr><th></th>${FACES.map((f) => `<th>${f.name}</th>`).join("")}</tr>`
    + WHO.filter((w) => !w.endsWith("-warm") && w !== "gorilla-female-tuft" && w !== "mandrill-color").map((w) => `<tr><th>${LABEL[w][0]}</th>${FACES.map((f) => `<td>${pic({ who: w, face: f.id, size: 82 })}</td>`).join("")}</tr>`).join("") + `</table>`)]);
  const O = ["orangutan", "orangutan-warm", "orangutan-flanged", "orangutan-flanged-warm"];
  sheets.push([`sheet-04-orangutan-color${sfx}.png`, page(t, `Orangutan: ink or warm hair, ${t.label.toLowerCase()} theme`,
    `<p>Ink follows the theme like every other picture. Warm hair is one fixed color (${D.WARM}), kept like a bandana's color: an exception to the color rule, for the owner to accept or refuse. Each at 240 px, then 32 and 48 px.</p>`
    + `<h3>Plain</h3><div class="row">${O.map((w) => cell(w, 240, [32, 48]).replace('class="cell"', 'class="cell wide"')).join("")}</div>`
    + `<h3>With gear<span>teal bandana, boonie hat, rope frame, Scout patch; grin</span></h3><div class="row">${O.map((w) => cell(w, 240, [32, 48], { face: "grin", ...GEAR[0] }).replace('class="cell"', 'class="cell wide"')).join("")}</div>`
    + `<h3>Beside the gorilla and the chimpanzee<span>32 px, as in a list</span></h3><div class="row" style="gap:18px;align-items:center">${["gorilla", ...O, "chimpanzee"].map((w) => pic({ who: w, size: 32 })).join("")}</div>`)]);
}

/* Sheet 05: the eyes, before (the mark's eye moved onto the head) and
   after (eyes drawn for each head), beside the gorilla. */
const EYE_FACES = ["original", "determined", "surprised", "wink", "calm", "grin", "sleepy", "skeptical", "proud", "tired"];
const zoom = (o) => pic(o).replace(/viewBox="[^"]*"/, 'viewBox="342 118 80 80"');
for (const th of ["light", "dark"]) {
  const t = T[th], sfx = th === "dark" ? "-dark" : "";
  const heads = ["orangutan", "chimpanzee", "mandrill"];
  const ba = (w) => `<h3>${LABEL[w][0]}<span>before, then after; 200 px, then 48 and 32 px; the gorilla beside them</span></h3><div class="row">`
    + `<div class="cell wide"><div class="art">${pic({ who: w, size: 200, markEyes: true })}<span class="small">${pic({ who: w, size: 48, markEyes: true })}${pic({ who: w, size: 32, markEyes: true })}</span></div><div class="sub">before</div></div>`
    + `<div class="cell wide"><div class="art">${pic({ who: w, size: 200 })}<span class="small">${pic({ who: w, size: 48 })}${pic({ who: w, size: 32 })}</span></div><div class="name">after</div></div>`
    + `<div class="cell wide"><div class="art">${pic({ who: "gorilla", size: 200 })}<span class="small">${pic({ who: "gorilla", size: 48 })}${pic({ who: "gorilla", size: 32 })}</span></div><div class="sub">the mark's gorilla</div></div>`
    + `<div class="cell"><div class="art" style="display:grid;grid-template-columns:1fr 1fr;gap:4px">${["orangutan-warm", "orangutan-flanged-warm"].includes(w) ? "" : ""}${pic({ who: w, size: 76, face: "wink" })}${pic({ who: w, size: 76, face: "surprised" })}${pic({ who: w, size: 76, face: "sleepy" })}${pic({ who: w, size: 76, face: "skeptical" })}</div><div class="sub">wink, surprised, sleepy, skeptical</div></div></div>`
    + `<div class="row" style="gap:6px;margin-top:10px">${EYE_FACES.map((fc) => `<div style="text-align:center">${zoom({ who: w, face: fc, size: 104 })}<div class="sub">${fc}</div></div>`).join("")}</div>`;
  sheets.push([`sheet-05-eyes${sfx}.png`, page(t, `New eyes for the orangutan, chimpanzee and mandrill, ${t.label.toLowerCase()} theme`,
    `<p>Each head now has its own eyes, drawn for each of the ten faces. The close-ups below each head show the eye for every face.</p>` + heads.map(ba).join(""))]);
}

/* Sheet 06: the mandrill, redrawn, in ink and in its own colors. */
for (const th of ["light", "dark"]) {
  const t = T[th], sfx = th === "dark" ? "-dark" : "";
  const M = ["mandrill", "mandrill-color"];
  const wide = (w, o = {}) => cell(w, 240, [48, 32], o).replace('class="cell"', 'class="cell wide"');
  sheets.push([`sheet-06-mandrill${sfx}.png`, page(t, `The mandrill, redrawn, ${t.label.toLowerCase()} theme`,
    `<p>A long muzzle running forward and a little down to a broad nose, two thin grooves along its length, a narrow ridge down its top, a pale pointed beard, a small crest behind the bandana, and both eyes under a heavy brow. The colored version keeps its red ridge and nose, blue sides and gold beard as fixed accents: an exception, like the warm orangutan. Each at 240 px, then 48 and 32 px.</p>`
    + `<div class="row">${M.map((w) => wide(w)).join("")}${wide("gorilla")}${wide("chimpanzee")}</div>`
    + `<h3>Beside the others<span>32 px, as in a list</span></h3><div class="row" style="gap:16px;align-items:center">${["gorilla", "gorilla-female", "orangutan", "orangutan-flanged-warm", "chimpanzee", ...M].map((w) => pic({ who: w, size: 32 })).join("")}</div>`
    + `<h3>The ten faces<span>82 px</span></h3><table><tr><th></th>${FACES.map((f) => `<th>${f.name}</th>`).join("")}</tr>`
    + M.map((w) => `<tr><th>${LABEL[w][1] === "ink" ? "Ink" : "Colors"}</th>${FACES.map((f) => `<td>${pic({ who: w, face: f.id, size: 82 })}</td>`).join("")}</tr>`).join("") + `</table>`
    + `<h3>Wearing gear<span>grin; 240 px, then 48 and 32 px</span></h3><div class="row">${M.map((w) => wide(w, { face: "grin", ...GEAR[0] })).join("")}${M.map((w) => wide(w, { face: "grin", ...GEAR[2] })).join("")}</div>`)]);
}

const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
const sizeOf = (f) => { const buf = require("node:fs").readFileSync(f); return [buf.readUInt32BE(16), buf.readUInt32BE(20)]; };
const order = sheets.sort((a, b) => a[0].localeCompare(b[0]));
for (const [name, html] of order) {
  const tmp = join(OUT, "_sheet.html");
  require("node:fs").writeFileSync(tmp, html);
  await p.goto("file://" + tmp);
  await p.waitForTimeout(200);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  if (h > 2400) throw new Error(`${name} is ${h} CSS px tall`);
  await p.screenshot({ path: join(OUT, name), fullPage: true });
  console.log(name, sizeOf(join(OUT, name)).join("x"));
}
require("node:fs").unlinkSync(join(OUT, "_sheet.html"));
await b.close();
