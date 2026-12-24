/* check-figure: the shared figure (lib/og/figure.js) draws every person in
   what they wear, in every view, with nothing missing and nothing outside
   its box.

   A figure is a person's picture and what they wear, standing, from a side,
   the front or behind, sitting or throwing, turned right or left, whole or
   as a head and shoulders. Two games draw their people through it (Keep the
   Fire's keeper; the crew game's windows). An item of the Supply Depot is
   drawn for the head once, and the figure places it by view, so this gate
   draws every item in every view and looks.

     1. The call: every view, pose, turn and crop gives a drawing, a box and
        the three named points, and the points lie inside the box.
     2. Every item that a picture can wear is in the drawing in every view,
        except what hangs on the chest, which is hidden from behind.
     3. Nothing worn is mirrored that bears a flag: a figure turned left
        keeps a flag's own hand.
     4. In a browser: no worn piece reaches outside the figure's box, in any
        view, whole or as a head and shoulders.
     5. A figure asked for smaller than plainBelow wears nothing.

   Usage: npm run figure   (no served build is needed) */
import { readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (f) => pathToFileURL(join(ROOT, f)).href;
const { figureSvgWith, FIGURE_VIEWS, FIGURE_POSES, SLOTS } = await import(at("lib/og/figure.js"));
const { outfitSvg } = await import(at("lib/og/outfit.js"));
const { DEPOT_ART } = await import(at("lib/og/depot-art.js"));
const { CHARACTERS } = await import(at("lib/og/picture.js"));

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${String(detail).slice(0, 400)}` : ""}`); };
const ink = "#0b0f0e", paper = "#f1ead8", TURNS = ["right", "left"], CROPS = ["whole", "bust"];
const fig = (o) => figureSvgWith(outfitSvg, { who: "gorilla", ink, paper, ...o });
const slotOf = (id) => SLOTS[id.split("-")[0]] || null;

console.log("\n## 1. The call");
{
  const bad = []; let n = 0;
  for (const who of CHARACTERS.map((c) => c.id)) for (const view of FIGURE_VIEWS) for (const pose of FIGURE_POSES) for (const turn of TURNS) for (const crop of CROPS) {
    n++; let f; try { f = fig({ who, view, pose, turn, crop }); } catch (e) { bad.push(`${who} ${view} ${pose} ${turn} ${crop}: ${e.message}`); continue; }
    const [x, y, w, h] = f.box, inside = (p) => p[0] >= x - 1 && p[0] <= x + w + 1 && p[1] >= y - 1 && p[1] <= y + h + 1;
    if (!/^<svg[^>]* viewBox="/.test(f.svg) || !(w > 0 && h > 0)) bad.push(`${who} ${view} ${turn} ${crop}: no drawing or no box`);
    else if (crop === "whole" && !(inside(f.points.head) && inside(f.points.hand) && inside(f.points.feet))) bad.push(`${who} ${view} ${pose} ${turn}: a point lies outside the box`);
    else if (crop === "bust" && !inside(f.points.head)) bad.push(`${who} ${view} ${turn} bust: the head's middle lies outside the box`);
  }
  chk(!bad.length && n === CHARACTERS.length * FIGURE_VIEWS.length * FIGURE_POSES.length * 4, `every character, view, pose, turn and crop gives a drawing, a box and its points (${n})`, bad.slice(0, 4).join("; "));
}

/* What a picture can wear: the items whose files draw on the head. */
const ITEMS = readdirSync(join(ROOT, "lib/og/depot-items")).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3)).filter((id) => DEPOT_ART[id] && ["gear", "look", "frame"].includes(DEPOT_ART[id].kind) && (!DEPOT_ART[id].fits || DEPOT_ART[id].fits.includes("gorilla")));
const marked = (svg, id) => svg.includes(`data-gear="${id}"`) || svg.includes(`data-look="${id}"`);

console.log("\n## 2. Every item, in every view");
{
  const missing = [], shown = [];
  for (const id of ITEMS) for (const view of FIGURE_VIEWS) for (const turn of TURNS) {
    const f = fig({ view, turn, worn: [id] }), hidden = view === "back" && slotOf(id) && slotOf(id).on === "chest";
    if (hidden ? marked(f.svg, id) : !marked(f.svg, id)) (hidden ? shown : missing).push(`${id} ${view} ${turn}`);
  }
  chk(ITEMS.length >= 60 && !missing.length, `${ITEMS.length} items are each in the drawing from a side, the front and behind, turned either way`, missing.slice(0, 6).join("; "));
  chk(!shown.length, "what hangs on the chest is hidden from behind, and only that", shown.slice(0, 6).join("; "));
}

console.log("\n## 3. A flag keeps its hand");
{
  const flags = [...ITEMS.filter((id) => id.startsWith("flag-")), "flag-cc-fr", "flag-cc-jp"], bad = [];
  for (const id of flags) for (const view of FIGURE_VIEWS) { const l = fig({ view, turn: "left", worn: [id] }).svg, r = fig({ view, turn: "right", worn: [id] }).svg; if (!/data-unmirrored/.test(l) || /data-unmirrored/.test(r)) bad.push(`${id} ${view}`); }
  chk(flags.length >= 3 && !bad.length, `${flags.length} flags, a country's among them, are not mirrored when the figure turns left`, bad.slice(0, 6).join("; "));
}

console.log("\n## 4. Nothing outside its box");
{
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 900, height: 700 } }), out = [];
  const jobs = []; for (const id of ITEMS) for (const view of FIGURE_VIEWS) for (const turn of TURNS) for (const crop of CROPS) { if (view === "back" && slotOf(id) && slotOf(id).on === "chest") continue; jobs.push({ id, view, turn, crop }); }
  for (let i = 0; i < jobs.length; i += 120) {
    const part = jobs.slice(i, i + 120);
    await page.setContent(`<body style="margin:0">${part.map((j) => `<div data-job="${j.id} ${j.view} ${j.turn} ${j.crop}" style="display:inline-block;width:160px;overflow:visible">${fig({ ...j, worn: [j.id], size: 160 }).svg}</div>`).join("")}</body>`);
    out.push(...await page.evaluate(() => [...document.querySelectorAll("[data-job]")].flatMap((d) => { const svg = d.querySelector("svg"), box = svg.getBoundingClientRect(), id = d.dataset.job.split(" ")[0], crop = d.dataset.job.endsWith("bust"); /* A piece's room is what it paints: its shapes, leaving out what only cuts or fills another (a mask, a clip, a pattern) and what is itself cut by one. */
      const room = (g) => { let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity; for (const e of g.querySelectorAll("path, rect, circle, ellipse, polygon, polyline, line, use")) { if (e.closest("defs, mask, clipPath, pattern, symbol")) continue; let cut = false; for (let q = e; q && q !== g.parentNode; q = q.parentNode) if (q.getAttribute && (q.getAttribute("clip-path") || q.getAttribute("mask"))) cut = true; if (cut) continue; const k = e.getBoundingClientRect(); if (k.width < 0.01 && k.height < 0.01) continue; l = Math.min(l, k.left); t = Math.min(t, k.top); r = Math.max(r, k.right); b = Math.max(b, k.bottom); } return l === Infinity ? g.getBoundingClientRect() : { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }; };
      return [...svg.querySelectorAll(`[data-gear="${id}"], [data-look="${id}"]`)].map((g) => { const r = room(g), over = Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom); return { job: d.dataset.job, over: Math.round(over), crop, empty: r.width < 1 || r.height < 1 }; }); })));
  }
  await browser.close();
  /* Whole or as a head and shoulders, the box holds all of what is worn. */
  const whole = out.filter((o) => o.over > 2), empty = out.filter((o) => o.empty);
  chk(out.length >= ITEMS.length * 8 && !whole.length, `whole or as a head and shoulders, no worn piece reaches outside the figure's box (${out.length} drawings looked at)`, whole.slice(0, 6).map((o) => `${o.job} by ${o.over}`).join("; "));
  chk(!empty.length, "and each piece has a size where it is drawn", empty.slice(0, 6).map((o) => o.job).join("; "));
}

console.log("\n## 5. The head alone");
{
  const bad = []; for (const view of FIGURE_VIEWS) for (const crop of CROPS) { const f = fig({ view, crop, body: false, worn: ["head-boonie", "back-rucksack"] }).svg; if (/data-part="(body|keyboard|shoulder)"/.test(f.replace(/<clipPath[\s\S]*?<\/clipPath>/g, "").replace(/<g clip-path[\s\S]*$/, "")) || !marked(f, "head-boonie") || !marked(f, "back-rucksack")) bad.push(`${view} ${crop}`); }
  chk(!bad.length, "with body: false there is the head and what is worn, and no torso, limb or board", bad.join("; "));
}

console.log("\n## 6. Small, it wears nothing");
{
  const small = fig({ view: "front", crop: "bust", size: 20, plainBelow: 32, worn: ["head-boonie"] }).svg, large = fig({ view: "front", crop: "bust", size: 44, plainBelow: 32, worn: ["head-boonie"] }).svg, off = fig({ view: "front", show: false, worn: ["head-boonie"] }).svg;
  chk(!marked(small, "head-boonie") && marked(large, "head-boonie") && !marked(off, "head-boonie"), "under plainBelow, or with show off, nothing worn is drawn; over it, it is");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
