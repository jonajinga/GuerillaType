#!/usr/bin/env node
/* check-nameplate-fit: the words on a Supply Depot nameplate stay on the
   plate (owner, November 29, 2026: "text should never get cut off"; the
   You page showed "Squad Leader CrimsonCypress" past a brass plate's edge).

   Every nameplate (lib/og/depot-items/nameplate-*.js) is drawn as
   lib/og/item-views.js nameplateSvg draws it for the You page head, 264
   px wide, with the longest rank and the longest generated handle, a
   short pair, and a middling one, in light and dark, in Chromium. Each
   line of words (a plate's single line, or its two) must sit inside the
   plate's face, in two states: as drawn, before the browser measures
   anything (the estimate must hold on the first paint), and after
   fitPlateText has measured it. A highlight copy and its ink must match.
   Every line is centered on the face (its middle within 1 unit of the
   face's middle), one line or two. The words as bars stay inside the
   face and are centered too.

   The words read. In both themes every line stands 4.5:1 or better from
   the worst point of the plate it lies on, its shade, seams and rules
   included: the plate is painted without its words, and every pixel under
   a line is measured against that line's color. No line is under 12 px.
   Every plate's edge or body stands 6:1 from the page and from the
   results card.

   Node only for the drawings; the browser half needs BASE_URL.
   Run: BASE_URL=http://127.0.0.1:8765 npm run nameplate-fit */

import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const { nameplateSvg } = await import(join(ROOT, "lib/og/item-views.js"));

const lum = (c) => { const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
let fails = 0, passes = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra ? "  " + String(extra).slice(0, 600) : ""}`);
  if (ok) passes++; else fails++;
};

/* each plate's face in the drawing's own units (the plate's shape, from
   its drawing): the words must lie inside it, left, right, top, bottom */
const CENTER = { brass: 126, ribbon: 126, crate: 126, dogtag: 127, stencil: 126, tape: 127, typewriter: 126 };
const FACE = {
  brass: [2, 250, 2, 40], ribbon: [20, 232, 2, 36], crate: [2, 250, 2, 40], dogtag: [12, 242, 7, 35],
  stencil: [2, 250, 2, 40], tape: [4, 250, 2, 40], typewriter: [4, 248, 2, 40],
};
const plates = readdirSync(join(ROOT, "lib/og/depot-items")).map((f) => /^nameplate-(.+)\.js$/.exec(f)?.[1]).filter(Boolean).sort();
chk(plates.length >= 7 && plates.every((p) => FACE[p] && CENTER[p]), `every nameplate has a face to be held to (${plates.join(", ")})`, plates.filter((p) => !FACE[p]).join(", "));

/* the longest handle the account service can make (workers/api/src/auth/handle.ts) */
const handleSrc = (await import("node:fs")).readFileSync(join(ROOT, "workers/api/src/auth/handle.ts"), "utf8");
const words = (name) => [...new RegExp(`const ${name} = \\[([^\\]]*)\\]`).exec(handleSrc)[1].matchAll(/"([a-z]+)"/g)].map((m) => m[1]);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const longest = (a) => a.reduce((x, y) => (y.length > x.length ? y : x));
const LONG_HANDLE = cap(longest(words("ADJECTIVES"))) + cap(longest(words("NOUNS"))) + "000";
const rankSrc = (await import("node:fs")).readFileSync(join(ROOT, "src/assets/js/engine/rank.js"), "utf8");
const rankNames = [...rankSrc.matchAll(/name: "([^"]+)"/g)].map((m) => m[1]);
const LONG_RANK = longest(rankNames);
const PAIRS = [[LONG_RANK, LONG_HANDLE], ["Recruit", "KeenOtter1"], ["Platoon Leader", "BrightKestrel042"], ["Squad Leader", "CrimsonCypress417"], ["Legend", "QuietPine007"]];
console.log(`longest rank "${LONG_RANK}", longest handle "${LONG_HANDLE}"`);

const art = {};
for (const p of plates) art[p] = (await import(join(ROOT, `lib/og/depot-items/nameplate-${p}.js`))).default;

/* node half: the words as bars never pass the face either (a bar's width is drawn) */
for (const p of plates) {
  const [L, R] = FACE[p];
  for (const [rk, hd] of PAIRS) {
    const svg = nameplateSvg(art[p], { rank: rk, handle: hd, bars: true, seed: "t" });
    const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="[\d.-]+" width="([\d.]+)" height="[\d.]+" rx="[\d.]+" style="fill:/g)];
    const over = rects.filter((m) => +m[1] < L || +m[1] + +m[2] > R);
    chk(over.length === 0 && rects.length > 0, `${p}: bars for ${rk} ${hd} stay on the face`, over.map((m) => `${m[1]}+${m[2]}`).join(" "));
    /* each line of bars (the ink copy, the last of each y) centered */
    const rows = new Map();
    for (const m of svg.matchAll(/<rect x="([\d.]+)" y="([\d.-]+)" width="([\d.]+)"/g)) { const a = rows.get(m[2]) || [1e9, -1e9]; rows.set(m[2], [Math.min(a[0], +m[1]), Math.max(a[1], +m[1] + +m[3])]); }
    const off = [...rows.values()].filter(([l, r]) => Math.abs((l + r) / 2 - CENTER[p]) > 1);
    chk(off.length === 0, `${p}: bars for ${rk} ${hd} are centered`, JSON.stringify(off));
  }
}

/* the edge: the plate's line, or its body where the body itself stands 6:1 */
{
  const { color } = await import(join(ROOT, "art/depot/items1/kit.mjs")), { GROUNDS, contrast } = await import(join(ROOT, "art/tokens.mjs"));
  const BODY = { brass: "plateBrass", ribbon: "plateTeal", crate: "plateWood", dogtag: "plateIron", stencil: "plateOlive", tape: "plateTape", typewriter: "plateSlip" };
  for (const p of plates) for (const th of ["light", "dark"]) {
    const v = Math.min(...["page", "card"].map((g) => Math.max(contrast(color(BODY[p], "ln", th), GROUNDS[th][g]), contrast(color(BODY[p], "", th), GROUNDS[th][g]))));
    chk(v >= 6, `${p}: its edge stands 6:1 from the page and the card, ${th}`, v.toFixed(2));
  }
}

if (!B) {
  console.log("\n(browser half skipped: no BASE_URL)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: theme });
    await ctx.addInitScript((th) => { try { localStorage.setItem("tt:theme", th); } catch {} }, theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await page.goto(`${B}/privacy/`, { waitUntil: "load" });
    console.log(`\n## ${theme}`);
    for (const p of plates) {
      for (const [rk, hd] of PAIRS) {
        const svg = nameplateSvg(art[p], { width: 264, rank: rk, handle: hd, seed: "yp" });
        const res = await page.evaluate(async ({ svg, face, mid }) => {
          const host = document.createElement("div");
          host.style.cssText = "position:fixed;left:20px;top:20px;width:264px;font-size:16px;z-index:2147483647";
          host.innerHTML = svg;
          document.body.appendChild(host);
          await document.fonts.ready;
          const el = host.querySelector("svg"), r = el.getBoundingClientRect();
          const k = 264 / r.width;
          const lines = () => [...el.querySelectorAll("text")].flatMap((t) => {
            const parts = [...t.querySelectorAll("tspan[data-line]")];
            return (parts.length ? parts : [t]).map((n) => {
              const b = n.getBoundingClientRect();
              /* a line's box is its font's ascent and descent, taller than the
               letters: hold the letters (about 0.9 of the size, about its middle) */
              const fs = +t.getAttribute("font-size"), mid = ((b.top + b.bottom) / 2 - r.top) * k - 6;
              return { l: (b.left - r.left) * k - 6, r: (b.right - r.left) * k - 6, t: mid - 0.45 * fs, b: mid + 0.45 * fs, fs };
            });
          });
          const bad = (ls) => ls.filter((b) => Math.abs((b.l + b.r) / 2 - mid) > 1 || b.l < face[0] - 0.5 || b.r > face[1] + 0.5 || b.t < face[2] - 0.5 || b.b > face[3] + 0.5);
          const before = lines();
          const sizes = [...el.querySelectorAll("text")].map((t) => t.getAttribute("font-size"));
          const m = await import("/assets/js/og/item-views.js");
          m.fitPlateText(el);
          const after = lines();
          const sizesAfter = [...el.querySelectorAll("text")].map((t) => t.getAttribute("font-size"));
          return { before: bad(before), after: bad(after), n: before.length, sizes, sizesAfter, two: !!el.querySelector("[data-line]"), matched: new Set(sizesAfter).size === 1 };
        }, { svg, face: FACE[p], mid: CENTER[p] });
        const tag = `${p}: ${rk} ${hd}`;
        /* the words against what they lie on */
        const inks = await page.evaluate(() => {
          const el = document.body.lastChild.querySelector("svg"), out = [];
          for (const t of el.querySelectorAll("text")) for (const s of t.querySelectorAll("tspan")) {
            const b = s.getBoundingClientRect(), fs = +t.getAttribute("font-size") * el.getBoundingClientRect().width / 264, mid = (b.top + b.bottom) / 2;
            out.push({ c: getComputedStyle(s).fill, x: b.left, y: mid - 0.42 * fs, w: b.width, h: 0.84 * fs, fs, copy: [...el.querySelectorAll("text")].indexOf(t) });
          }
          for (const t of el.querySelectorAll("text")) t.style.visibility = "hidden";
          return out;
        });
        const top = inks.filter((k) => k.copy === Math.max(...inks.map((z) => z.copy)));
        const worst = [];
        for (const k of top) {
          const shot = await page.screenshot({ clip: { x: k.x, y: k.y, width: k.w, height: k.h } });
          const px = await page.evaluate(async (b64) => {
            const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
            const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
            const g = c.getContext("2d"); g.drawImage(img, 0, 0);
            const d = g.getImageData(0, 0, c.width, c.height).data, seen = new Set();
            for (let i = 0; i < d.length; i += 4) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
            return [...seen];
          }, shot.toString("base64"));
          const ink = k.c.match(/[\d.]+/g).slice(0, 3).map(Number);
          worst.push(Math.min(...px.map((v) => ratio(ink, [v >> 16, (v >> 8) & 255, v & 255]))));
        }
        chk(worst.length === 2 && worst.every((v) => v >= 4.5), `${tag}: the rank and the codename stand 4.5:1 from the plate at its worst point`, worst.map((v) => v.toFixed(2)).join(" "));
        chk(top.every((k) => k.fs >= 11.99), `${tag}: no word under 12 px`, top.map((k) => k.fs).join(" "));
        chk(res.before.length === 0, `${tag}: inside the face and centered as drawn (${res.two ? "two lines" : "one line"}, size ${res.sizes[0]})`, JSON.stringify(res.before));
        chk(res.after.length === 0, `${tag}: inside the face and centered after fitting (size ${res.sizesAfter[0]})`, JSON.stringify(res.after));
        chk(res.matched, `${tag}: the plate's copies match`, res.sizesAfter.join(" "));
        await page.evaluate(() => document.body.lastChild.remove());
      }
    }
    chk(errors.length === 0, `${theme}: no page errors`, errors.join(" | "));
    await ctx.close();
  }
  await browser.close();
}
console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
