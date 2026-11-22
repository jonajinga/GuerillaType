// Builds preview.html and shoots preview.png: every character beside the
// mark's gorilla at 160 and 32 px in light and dark, then wearing gear,
// then the ten faces on each. node preview.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { FACES } from "/home/user/GuerillaType/lib/og/picture.js";
import * as D from "./draw.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const FONT = "file:///home/user/GuerillaType/src/assets/fonts/iosevka-latin.woff2";
const THEMES = [
  { id: "light", label: "Light", paper: "#FFFFFF", ink: "#111111", muted: "#5C5C5C", panel: "#F4F4F3", line: "#E4E4E2" },
  { id: "dark", label: "Dark", paper: "#111111", ink: "#EDEDED", muted: "#9B9B9B", panel: "#1C1C1C", line: "#2A2A2A" },
];
const WHO = ["gorilla", "gorilla-female", "gorilla-female-tuft", "orangutan", "orangutan-flanged", "orangutan-warm", "orangutan-flanged-warm", "chimpanzee", "mandrill"];
const LABEL = {
  gorilla: ["Gorilla", "the mark, as now"],
  "gorilla-female": ["Gorilla, female", ""],
  "gorilla-female-tuft": ["Gorilla, female", "with a tuft"],
  orangutan: ["Orangutan", "ink"],
  "orangutan-flanged": ["Orangutan, flanged", "ink"],
  "orangutan-warm": ["Orangutan", "warm hair: an exception"],
  "orangutan-flanged-warm": ["Orangutan, flanged", "warm hair: an exception"],
  chimpanzee: ["Chimpanzee", ""],
  mandrill: ["Mandrill", ""],
};
const GEAR = [
  { band: "#1F8585", bandName: "Teal", hat: "boonie", frame: "rope", rank: "scout", note: "Teal bandana, boonie hat, rope frame, Scout patch" },
  { band: "#C9661C", bandName: "Orange", hat: "cap", rank: "fighter", note: "Orange bandana, field cap, Fighter patch" },
  { band: "#2F6FD0", bandName: "Blue", hat: "headphones", rank: "legend", note: "Blue bandana, headphones, Legend patch" },
];

const cell = (w, inner) => `<div class="cell"><div class="art">${inner}</div><div class="name">${LABEL[w][0]}</div><div class="sub">${LABEL[w][1] || "&nbsp;"}</div></div>`;

function panel(t) {
  const sizes = WHO.map((w) => cell(w, `${D.picture({ who: w, size: 160, seed: t.id + w })}<span class="small">${D.picture({ who: w, size: 32, seed: t.id + w + "s" })}${D.picture({ who: w, size: 48, seed: t.id + w + "m" })}</span>`)).join("");
  const gear = GEAR.map((g, gi) => `<h3>${g.note}<span>160 px, then 48 and 32 px as in a list</span></h3><div class="row">`
    + WHO.map((w) => cell(w, `${D.picture({ who: w, face: "grin", size: 160, seed: `${t.id}g${gi}${w}`, ...g })}<span class="small">${D.picture({ who: w, face: "grin", size: 32, seed: `${t.id}g${gi}${w}s`, ...g })}${D.picture({ who: w, face: "grin", size: 48, seed: `${t.id}g${gi}${w}m`, ...g })}</span>`)).join("") + `</div>`).join("");
  return `<section class="${t.id}" style="--paper:${t.paper};--ink:${t.ink};--muted:${t.muted};--panel:${t.panel};--line:${t.line}">
    <h2>${t.label} theme</h2>
    <h3>The characters, original face, mark's own bandana<span>160 px, then 32 and 48 px</span></h3>
    <div class="row">${sizes}</div>
    ${gear}
  </section>`;
}

const facesGrid = () => `<section class="light faces" style="--paper:#FFFFFF;--ink:#111111;--muted:#5C5C5C;--panel:#F4F4F3;--line:#E4E4E2">
  <h2>The ten faces on each head<span>72 px, light theme</span></h2>
  <table><tr><th></th>${FACES.map((f) => `<th>${f.name}</th>`).join("")}</tr>
  ${WHO.filter((w) => !w.endsWith("-warm") && w !== "gorilla-female-tuft").map((w) => `<tr><th>${LABEL[w][0]}</th>${FACES.map((f) => `<td>${D.picture({ who: w, face: f.id, size: 72, seed: "f" + w + f.id })}</td>`).join("")}</tr>`).join("")}
  </table></section>`;

const files = () => `<section class="light" style="--paper:#FFFFFF;--ink:#111111;--muted:#5C5C5C;--panel:#F4F4F3;--line:#E4E4E2">
  <h2>The SVG files as written<span>opened as images, at 96 px</span></h2>
  <div class="row">${WHO.filter((w) => w !== "gorilla").map((w) => `<div class="cell"><img src="${w}.svg" width="96" height="96"><div class="sub">${w}.svg</div></div>`).join("")}</div></section>`;

const html = `<!doctype html><html><head><meta charset="utf-8">${D.STYLE}<style>
  @font-face { font-family: Iosevka; src: url(${FONT}); }
  body { margin: 0; font-family: Iosevka, monospace; }
  section { background: var(--paper); color: var(--ink); padding: 28px 32px 32px; }
  h1 { margin: 0; padding: 28px 32px 6px; font-size: 26px; }
  p.lede { margin: 0; padding: 0 32px 20px; color: #5C5C5C; font-size: 14px; max-width: 1200px; }
  h2 { margin: 0 0 16px; font-size: 20px; }
  h3 { margin: 22px 0 10px; font-size: 14px; font-weight: 600; }
  h2 span, h3 span { color: var(--muted); font-weight: 400; margin-left: 12px; font-size: 12px; }
  .row { display: flex; gap: 14px; flex-wrap: nowrap; }
  .cell { width: 172px; text-align: center; }
  .art { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 10px 4px 8px; }
  .small { display: flex; gap: 12px; justify-content: center; align-items: center; margin-top: 6px; }
  .name { font-size: 12.5px; margin-top: 6px; font-weight: 600; }
  .sub { font-size: 11px; color: var(--muted); }
  table { border-collapse: collapse; } th { font-size: 12px; font-weight: 600; padding: 4px 8px; text-align: left; } td { padding: 2px 6px; }
</style></head><body>
<h1>Base characters for member pictures</h1>
<p class="lede">Drawn fresh in the mark's manner beside the current gorilla. Ink and paper follow the theme; the bandana is the mark's own on every head, so every Depot bandana and hat fits. The warm orangutans use one fixed hair color, shown for the owner to accept or refuse as an exception to the color rule.</p>
${THEMES.map(panel).join("")}${facesGrid()}${files()}</body></html>`;

writeFileSync(join(OUT, "preview.html"), html);
const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1700, height: 1000 }, deviceScaleFactor: 2 });
await p.goto("file://" + join(OUT, "preview.html"));
await p.waitForTimeout(300);
await p.screenshot({ path: join(OUT, "preview.png"), fullPage: true });
await b.close();
console.log("preview.png");
