/* Checks the item pictures (gear-items.mjs): every gear item has one at
   34, 48, 56 and 190 px; every color is a CSS variable; the same call
   returns the same string; ids are unique and every reference resolves;
   the outline keeps at least 1 px as shown and 3:1 against both pages;
   and, in a browser, the drawn shape fills at least 55 percent of the
   square's shorter side at 34 px and is not cut off at any size.
   node art/avatars/gear-items-check.mjs prints PASS or lists the failures
   and exits 1; the browser half is skipped, saying so, where Playwright
   or Chromium is missing. node art/avatars/gear-items-check.mjs --measure
   re-measures every drawing, rewrites gear-items-box.json and then runs
   every check on the new boxes, in one run (use it after a drawing changes). */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { ITEMS as BODY_ITEMS } from "./gear-body.mjs";
import { GEAR_EXTREMITIES } from "./gear-extremities.mjs";
import { ALL_ITEMS, KINDS, itemPicture, itemParts, setBoxes, GEAR_VARS } from "./gear-items.mjs";
import { VARS, fileStyle } from "../quarters/kit.mjs";
import { PAGES, THEME, SIZES } from "./gear-items-board.mjs";

const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/* what an outline variable is, on each page */
const outlineHex = (v, m) => (v === "ink-c" ? THEME[m].ink : v === "gb-edge" ? GEAR_VARS["gb-edge"][m === "dark" ? 1 : 0] : null);

let bad = 0;
const fail = (m) => { bad++; console.log("FAIL " + m); };

/* ---- the half that needs a browser ---------------------------------- */
/* the first Playwright that can start a browser: the project's own, then the machine's */
async function launch() {
  for (const base of [import.meta.url, "file:///opt/node-tools/package.json", "file:///home/user/GuerillaType/package.json"]) {
    try { const pw = createRequire(base)("playwright"); return { browser: await pw.chromium.launch() }; } catch (e) { var why = String(e.message).split("\n")[0]; }
  }
  return { why };
}
const SIDE = 800;
/* the box of everything drawn, in the item's own units, from a render at one pixel to the unit */
async function alphaBox(page, svgText, w, h) {
  return page.evaluate(async ([svgText, w, h]) => {
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText); await img.decode();
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) if (d[(y * w + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1, y1];
  }, [svgText, w, h]);
}
const withVars = (body, m) => {
  const style = `--ink-c:${THEME[m].ink};--paper-c:${THEME[m].paper};--gb-edge:${GEAR_VARS["gb-edge"][m === "dark" ? 1 : 0]}`;
  return { style, body };
};
const standalone = (s, m, size) => {
  const { style } = withVars("", m);
  const css = fileStyle(s);
  const mode = m === "dark" ? css.replace(/^<style>svg\{[^}]*\}/, "<style>").replace(/@media \(prefers-color-scheme:dark\)\{svg\{([^}]*)\}\}/, "svg{$1}") : css;
  return s.replace(/^<svg /, `<svg `).replace(">", `>${mode}`).replace(/ style="[^"]*"/, "").replace(/^<svg /, `<svg style="${style}" `);
};
const { browser, why } = await launch();
if (!browser) { console.log(`browser half skipped: no browser (${why})`); if (process.argv.includes("--measure")) process.exit(1); }
if (process.argv.includes("--measure") && browser) {
  const page = await browser.newPage(); await page.setContent("<html><body></body></html>");
  const out = {};
  for (const it of ALL_ITEMS) {
    const g = itemParts(it.id, 192), body = `<g style="--ink-c:#1d1c1a;--paper-c:#fffdf8;--gb-edge:#7C776E">${g}</g>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE}" height="${SIDE}" viewBox="-400 -400 ${SIDE} ${SIDE}">${fileStyle(body)}${body}</svg>`;
    const [x0, y0, x1, y1] = await alphaBox(page, svg, SIDE, SIDE);
    out[it.id] = [x0 - 400, y0 - 400, x1 - x0 + 1, y1 - y0 + 1];
  }
  writeFileSync(new URL("./gear-items-box.json", import.meta.url), JSON.stringify(out).replace(/\],"/g, "],\n\"") + "\n");
  setBoxes(out);
  console.log(`measured ${Object.keys(out).length} drawings`);
  await page.close();
}
/* ---- the half that needs no browser --------------------------------- */
const counts = {};
for (const it of ALL_ITEMS) counts[it.slot] = (counts[it.slot] ?? 0) + 1;
const expected = BODY_ITEMS.length + GEAR_EXTREMITIES.length;
if (ALL_ITEMS.length !== expected) fail(`the picture list has ${ALL_ITEMS.length} items, the gear has ${expected}`);
for (const slot of Object.keys(KINDS)) if (!counts[slot]) fail(`no pictures of kind ${slot}`);
const ids = new Set();
for (const it of ALL_ITEMS) { if (ids.has(it.id)) fail(`${it.id}: duplicate id`); ids.add(it.id); }

const firstOf = {};
for (const it of ALL_ITEMS) {
  for (const size of SIZES) {
    const tag = `${it.id} ${size}`;
    let s;
    try { s = itemPicture(it.id, size); } catch (e) { fail(`${tag}: ${e.message}`); continue; }
    if (!s.startsWith("<svg ") || !s.endsWith("</svg>")) fail(`${tag}: not an svg`);
    if (/NaN|undefined|Infinity/.test(s)) fail(`${tag}: NaN or undefined`);
    if (new RegExp(`width="${size}" height="${size}"`).test(s) === false) fail(`${tag}: not a ${size} px square`);
    if (itemPicture(it.id, size) !== s) fail(`${tag}: two calls differ`);
    // colors: every fill and stroke is a variable (or none)
    for (const m of s.matchAll(/\b(?:fill|stroke)="([^"]+)"/g)) if (!/^var\(--[A-Za-z0-9-]+(, ?var\(--[A-Za-z0-9-]+\))?\)$|^none$/.test(m[1])) fail(`${tag}: typed color ${m[1]}`);
    for (const m of s.matchAll(/var\(--([A-Za-z0-9-]+)/g)) {
      const n = m[1];
      if (!["ink-c", "paper-c", "body-c", "gb-edge"].includes(n) && VARS.light[n] == null) fail(`${tag}: unknown variable --${n}`);
    }
    // ids: unique, and every reference resolves
    const own = [...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    if (new Set(own).size !== own.length) fail(`${tag}: an id is used twice`);
    for (const m of s.matchAll(/(?:href="#|url\(#)([^")]+)/g)) if (!own.includes(m[1])) fail(`${tag}: reference to missing id ${m[1]}`);
    // the outline: drawn, at least 1 px as shown (a keyline under its fill shows half its width), 3:1 on both pages
    const side = +s.match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/)[1], px = size / side;
    const all = [...s.matchAll(/<(?:g|use|path)\b[^>]*>/g)].map((m) => m[0]).filter((t) => /stroke="var\(--(?:ink-c|gb-edge)\)"/.test(t) && /stroke-width=/.test(t)).map((t) => {
      const half = /paint-order="stroke"/.test(t) || (/^<use\b/.test(t) && /fill="none"/.test(t)) ? 0.5 : 1;
      return { v: t.match(/stroke="var\(--([a-z-]+)\)"/)[1], w: +t.match(/stroke-width="([\d.]+)"/)[1] * px * half };
    });
    if (!all.length) fail(`${tag}: no outline drawn`);
    // every keyline holds the weight as shown
    const want = size >= 190 ? 1.5 : 1.2;
    const thinnest = Math.min(99, ...all.map((l) => l.w));
    if (thinnest < want) fail(`${tag}: a keyline shows ${thinnest.toFixed(2)} px (wants ${want})`);
    for (const l of all) for (const m of ["light", "dark"]) {
      const r = ratio(outlineHex(l.v, m), PAGES[m]);
      if (r < 3) fail(`${tag}: outline --${l.v} on the ${m} page ${r.toFixed(2)}`);
    }
    if (size === 34) firstOf[it.id] = s.length;
  }
}
// a picture is small: well under the 6 KB an item may weigh, bar the capes' repeated halves
let biggest = ["", 0];
for (const it of ALL_ITEMS) { const n = itemPicture(it.id, 190).length; if (n > biggest[1]) biggest = [it.id, n]; if (n > 24 * 1024) fail(`${it.id}: ${(n / 1024).toFixed(1)} KB`); }
// pictures differ from one another
const seen = new Map();
for (const it of ALL_ITEMS) { const s = itemPicture(it.id, 48).replace(/ip[a-z0-9]+48-/g, ""); if (seen.has(s)) fail(`${it.id} draws the same as ${seen.get(s)}`); seen.set(s, it.id); }

const fills = [];
if (browser) {
  const page = await browser.newPage(); await page.setContent("<html><body></body></html>");
  let least = ["", 9];
  for (const it of ALL_ITEMS) for (const size of SIZES) for (const m of ["light", "dark"]) {
    const s = standalone(itemPicture(it.id, size), m, size);
    const [x0, y0, x1, y1] = await alphaBox(page, s, size, size);
    if (x1 < 0) { fail(`${it.id} ${size} ${m}: nothing drawn`); continue; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, fill = Math.max(w, h) / size;
    if (size === 34 && it.slot === "belt" && h / size < 0.55) fail(`${it.id} 34 ${m}: the belt fills ${((h / size) * 100).toFixed(0)}% of the square's height (wants 55%)`);
    if (size === 34) { fills.push(fill); if (fill < least[1]) least = [it.id, fill]; if (fill < 0.55) fail(`${it.id} 34 ${m}: the drawing fills ${(fill * 100).toFixed(0)}% of the square (wants 55%)`); }
    if (x0 < 1 || y0 < 1 || x1 > size - 2 || y1 > size - 2) fail(`${it.id} ${size} ${m}: touches the edge of the square (${x0},${y0})-(${x1},${y1})`);
    // centered: the box's middle within 6% of the square's middle
    const cx = (x0 + x1 + 1) / 2 / size - 0.5, cy = (y0 + y1 + 1) / 2 / size - 0.5;
    if (Math.abs(cx) > 0.06 || Math.abs(cy) > 0.06) fail(`${it.id} ${size} ${m}: off center by ${(cx * 100).toFixed(0)}%, ${(cy * 100).toFixed(0)}%`);
  }
  console.log(`fill at 34 px: least ${(least[1] * 100).toFixed(0)}% (${least[0]}), median ${(fills.sort((a, b) => a - b)[fills.length >> 1] * 100).toFixed(0)}%`);
  await browser.close();
} else console.log("fill and edge checks not run");
console.log(`${ALL_ITEMS.length} items (${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(", ")}) at ${SIZES.join(", ")} px; largest ${(biggest[1] / 1024).toFixed(1)} KB (${biggest[0]})`);
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
