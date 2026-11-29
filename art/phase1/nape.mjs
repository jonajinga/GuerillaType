/* The nape check (the owner, November 28, 2026: "in certain pictures it
   looks like a chunk of the neck is missing"). The mark's back must run
   in one mass from the back of the skull down the nape into the back,
   with no page showing between the head and the case and no step in the
   back's outline.

   Each picture of the whole mark is drawn with no ground, so the page is
   wherever it is transparent, and Chromium reads its alpha:

     the wedge   the region under the chord from the top of the shoulder
                 to the back of the skull (NAPE in parts/head.mjs) and
                 above the case's top: a
                 closed region that must be all fur. A page pixel there
                 (alpha under half) fails it.
     the step    along the back, from the shoulder to the skull, the top
                 of the fur in each column: it may only rise toward the
                 head, by at most STEP units from one column to the next.

   Run: node art/phase1/nape.mjs (each size in both themes). checks.mjs
   runs it too. */

import { createRequire } from "node:module";
import { mark, SIZES, FRAME } from "../phase0/mark.mjs";
import { NAPE } from "../parts/head.mjs";

export const STEP = 1.2, SLACK = 0.6;
const CASE_TOP = 32.22;

async function alphaOf(page, svg, size) {
  return page.evaluate(async ({ svg, size }) => {
    const img = new Image();
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
    await img.decode();
    const c = document.createElement("canvas"); c.width = size; c.height = size;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, size, size);
    const d = g.getImageData(0, 0, size, size).data, a = [];
    for (let i = 3; i < d.length; i += 4) a.push(d[i]);
    return a;
  }, { svg, size });
}

/* One picture: page pixels in the wedge, and the largest drop in the
   back's top toward the head. */
export async function napeOf(page, themeName, size) {
  const S = Math.max(size, 192);                  // drawn for `size`, read at least 2 px a unit
  const svg = mark(themeName, { cut: "whole", size }).replace(/width="[\d.]+" height="[\d.]+"/, `width="${S}" height="${S}"`);
  const a = await alphaOf(page, svg, S);
  const [x0, y0, side] = FRAME.whole, ppu = S / side;
  const px = (u) => (u - x0) * ppu, unit = (p) => p / ppu + x0;
  const [sx, sy] = NAPE.from, [hx, hy] = NAPE.to;
  const chord = (x) => sy + ((x - sx) * (hy - sy)) / (hx - sx);
  let wedge = 0, worst = 0;
  const tops = [];
  for (let X = Math.ceil(px(sx + 1)); X <= Math.floor(px(hx - 1)); X++) {
    const x = unit(X + 0.5);
    for (let Y = Math.ceil(px(chord(x) + SLACK)); Y < Math.floor(px(CASE_TOP - SLACK)); Y++) if (a[Y * S + X] < 128) wedge++;
    let Y = 0; while (Y < S && a[Y * S + X] < 128) Y++;
    tops.push(unit(Y));
  }
  for (let i = 1; i < tops.length; i++) worst = Math.max(worst, tops[i] - tops[i - 1]);   // a drop (y grows) toward the head
  return { theme: themeName, size, wedge, drop: worst, ok: wedge === 0 && worst <= STEP / Math.min(1, size / 96) };
}

export async function checkNape(page) {
  const rows = [];
  for (const th of ["light", "dark"]) for (const size of SIZES) rows.push(await napeOf(page, th, size));
  return { rows, pass: rows.every((r) => r.ok) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const r = await checkNape(await b.newPage());
  await b.close();
  for (const x of r.rows) console.log(x.ok ? "ok  " : "FAIL", x.theme, x.size, "wedge", x.wedge, "drop", x.drop.toFixed(2));
  console.log(r.pass ? "PASS" : "FAIL");
}
