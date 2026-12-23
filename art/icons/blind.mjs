/* The blind test: a style's 24 drawings at 24 px, twice as large as life for the reader,
   numbered, unnamed and out of order; then the 16 px drawings the same way.
   node art/icons/blind.mjs <outdir>  Writes two sheets a style (and two of today's icons) and the key. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const J = JSON.parse(readFileSync(new URL("./icons.json", import.meta.url)));
export const TODAY = { practice: "keyboard", compete: "trophy", library: "library", learn: "graduation-cap", you: "circle-user", missions: "target", today: "target", leaderboards: "list-ordered", wordlists: "list-ordered", lessons: "list-ordered", bests: "trophy", shop: "store", trades: "arrow-left-right", duels: "swords", races: "radio", texts: "file-plus", stats: "chart-column", settings: "settings", check: "check", close: "x", chevron: "chevron-right", search: "search", play: "play", info: "info" };
export const lucide = (id) => readFileSync(new URL(`../../src/assets/img/icons/${TODAY[id]}.svg`, import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ");
if (process.argv[1].endsWith("blind.mjs")) {
  const out = process.argv[2], ids = Object.keys(J.stamp), key = {};
  const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
  const names = { stamp: "P", keycap: "Q", lamp: "R", lucide: "S" };
  let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const size of [24, 16]) for (const st of Object.keys(names)) {
    const o = ids.map((v) => [rnd(), v]).sort((a, c) => a[0] - c[0]).map((v) => v[1]);
    key[names[st] + size] = { style: st, order: o };
    const pic = (id) => (st === "lucide" ? lucide(id).replace(/ width="24"/, ` width="${size}"`).replace(/ height="24"/, ` height="${size}"`) : `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><path fill="currentColor" fill-rule="evenodd" d="${J[st][id][size]}"/></svg>`);
    const p = await b.newPage({ viewport: { width: 480, height: 300 }, deviceScaleFactor: 3 });
    await p.setContent(`<style>body{margin:0;padding:12px;font:11px sans-serif;color:#111;display:grid;grid-template-columns:repeat(6,1fr);gap:14px 8px}div{display:flex;gap:10px;align-items:center;height:52px}span{width:16px;color:#777}</style>${o.map((id, i) => `<div><span>${i + 1}</span>${pic(id)}</div>`).join("")}`);
    await p.screenshot({ path: `${out}/blind-${names[st]}${size}.png` }); await p.close();
  }
  await b.close(); writeFileSync(`${out}/key.json`, JSON.stringify(key));
}
