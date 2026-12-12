#!/usr/bin/env node
/* check-shop-art: the Shop's portraits (plans/shop-items.md, section 8;
   art/STANDARD.md, section 11). A portrait is the item alone, as a thing,
   in its own fixed colors, the same drawing on paper and on ink. This
   gate holds each one to the standard, and holds every card that has been
   moved to a portrait to it.

   Node, always:
     A. Fresh. art/shop/drawn.js and the site's drawing code
        (src/assets/js/shop-art) are what scripts/shop-art.mjs writes from
        art/shop. A stale file fails.
     B. Every item has its portrait. Each id the catalogs sell or award
        has one at 24 px and on the 48 grid, or is on the list of those
        still on their old drawing (scripts/lib/shop-art-todo.json). That
        list only gets shorter: an id with a portrait may not stay on it,
        an id the catalogs do not have may not be on it, and it may not
        hold more than its own ceiling, which only goes down.
     C. Budget and fixed colors. Under 6 KB on the 48 grid and 3 KB at
        24 px; no title, no text, no currentColor, no var(), no class.
     D. The line. The outline is #3A2E12, 2 units wide on the 48 grid and
        1.5 at 24 px, read from the drawing: every drawing is edged in it,
        no form is edged wider, a drawing of forms has one edged at that
        width, a drawing made of cords takes the cord's line, and no
        black line stands in for it.
     E. Both themes. From the body and the rim each drawing declares: it
        is told apart at 3:1 from the page and from a card, light and
        dark. A body under 3:1 on the dark card must declare a rim, and
        the colors declared are in the drawing.
     F. Clean paths. No point closer than 0.25 units to the next, no
        zero-length segment, every fill closed.
   With Chromium, no site needed:
     G. Fill and margin. At 96 px the painted box's long side is at least
        75 percent of the box, and it stays inside the 2-unit margin.
     H. Told apart. Within each shelf, every pair at 48 px differs in at
        least 8 percent of pixels.
     I. The small size reads. At 24 px, on each of the four grounds, at
        least 30 percent of the painted pixels are 3:1 against the ground.
   The build (SITE_DIR, default _site, served at BASE_URL), in whichever
   mode it was made:
     J. On the Shop and in Your items, the card of every item that has a
        portrait shows it, as the generated file has it, hidden from a
        screen reader with the item's name beside it, never focusable,
        with no id twice on a page; and the Trading Post asks for the
        same portrait.

   Usage: node scripts/check-shop-art.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-shop-art.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expected } from "./shop-art.mjs";
import { catalogIds, byRule } from "./lib/shop-art-ids.mjs";
import { countryFlag } from "../art/shop/picture.mjs";
import { flagCode, flagSrc, FLAG_DIR } from "../lib/og/flags.js";
import { contrast, GROUNDS } from "../art/tokens.mjs";
import { EDGE, LINE, svgOf } from "../art/shop/kit.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = process.env.SITE_DIR ? resolve(process.env.SITE_DIR) : join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let fails = 0;
const chk = (ok, label, detail = "") => { if (!ok) fails++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, process.env.SHOP_ART_ALL ? 9000 : 320) : ""}`); };
const few = (list) => (list.length ? `${list.length}: ${list.slice(0, process.env.SHOP_ART_ALL ? 999 : 4).join(" | ")}` : "");

/* ---------------------------------------------------------------- A */
console.log("## A. Fresh");
const stale = Object.entries(await expected()).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
chk(stale.length === 0, "the generated files are what scripts/shop-art.mjs writes from art/shop (run it again if not)", stale.join(", "));
const { SHOP_ART } = await import("../art/shop/drawn.js");
/* The rule's own drawing is held to the node checks as every portrait is, under a name of its own; it stands on no shelf, since what tells two country flags apart is the picture each lays on. */
const RULE = "flag-cc (the rule)";
const ruleArt = countryFlag(`${FLAG_DIR}xx.svg`);
const ALL_ART = { ...SHOP_ART, [RULE]: { kind: "rule", body: ruleArt.body, rim: ruleArt.rim || null, 24: ruleArt.s24, 48: ruleArt.s } };
const IDS = Object.keys(SHOP_ART);
const art = (id) => ({ s: SHOP_ART[id][48], s24: SHOP_ART[id][24] });

/* ---------------------------------------------------------------- B */
console.log("\n## B. Every item has its portrait");
{
  const todo = JSON.parse(readFileSync(join(ROOT, "scripts/lib/shop-art-todo.json"), "utf8"));
  const waiting = new Set(todo.ids), all = catalogIds(), known = new Set(all);
  const none = all.filter((id) => !SHOP_ART[id] && !waiting.has(id) && !byRule(id));
  chk(none.length === 0, "each id the catalogs sell or award has a portrait, or is on the list of those still to draw", few(none));
  const both = todo.ids.filter((id) => SHOP_ART[id]);
  chk(both.length === 0, "no id with a portrait is still on the list", few(both));
  const gone = todo.ids.filter((id) => !known.has(id));
  chk(gone.length === 0, "the list holds only ids the catalogs have", few(gone));
  chk(todo.ids.length <= todo.ceiling && new Set(todo.ids).size === todo.ids.length, `the list is no longer than its ceiling (${todo.ids.length} of ${todo.ceiling}), which only goes down`);
  /* A country's flag is drawn by rule: the one pole and cloth, with the flag's own picture, a file the site serves, laid on the cloth. */
  const pets = all.filter((id) => /^q:animal-/.test(id));
  chk(pets.length > 0 && pets.every((id) => !SHOP_ART[id]), `the ${pets.length} pets are characters: each stays the theme's ink and paper, drawn by the pets' own code, and has no portrait in fixed colors`);
  const ruled = all.filter((id) => byRule(id) && !/^q:/.test(id)), noFile = ruled.filter((id) => !existsSync(join(ROOT, "src", flagSrc(flagCode(id)).replace(/^\//, ""))));
  chk(ruled.length > 200 && noFile.length === 0, `each of the ${ruled.length} country flags, drawn by rule, has its picture to lay on the cloth`, few(noFile));
  const lost = IDS.filter((id) => !known.has(id));
  chk(lost.length === 0, "every portrait is of something the catalogs have", few(lost));
  const half = IDS.filter((id) => !(typeof SHOP_ART[id][24] === "string" && SHOP_ART[id][24].length > 60 && typeof SHOP_ART[id][48] === "string" && SHOP_ART[id][48].length > 100 && SHOP_ART[id].kind));
  chk(half.length === 0 && IDS.length > 0, `each of the ${IDS.length} portraits has its 24 px drawing, its 48 grid drawing and its shelf`, few(half));
}

const NODE_IDS = [...IDS, RULE];
/* ---------------------------------------------------------------- C */
console.log("\n## C. Budget and fixed colors");
{
  const size = (id, s) => Buffer.byteLength(svgOf({ s: ALL_ART[id][48], s24: ALL_ART[id][24] }, s, "s"));
  /* A portrait drawn for the Shop is under 6 KB and 3 KB. A re-inked one is the room's own drawing with the family's line under it, and is held to the room's weight: a thing under 10 KB and 4 KB, a house, the largest drawing the site has, under 26 KB and 8 KB. */
  const BUDGET = { drawn: [6, 3], room: [10, 4], house: [26, 8] };
  for (const [make, [kb48, kb24]] of Object.entries(BUDGET)) {
    const ids = NODE_IDS.filter((id) => (ALL_ART[id].make || "drawn") === make);
    if (!ids.length) continue;
    const big = ids.filter((id) => size(id, 48) >= kb48 * 1024).map((id) => `${id} ${size(id, 48)}`), big24 = ids.filter((id) => size(id, 24) >= kb24 * 1024).map((id) => `${id} ${size(id, 24)}`);
    const name = make === "drawn" ? "drawn for the Shop" : make === "room" ? "re-inked from the room's" : "of a house";
    chk(big.length === 0, `each of the ${ids.length} drawings ${name} is under ${kb48} KB on the 48 grid (the largest is ${Math.max(...ids.map((id) => size(id, 48)))} bytes)`, few(big));
    chk(big24.length === 0, `each of them is under ${kb24} KB at 24 px (the largest is ${Math.max(...ids.map((id) => size(id, 24)))} bytes)`, few(big24));
  }
  const loose = NODE_IDS.filter((id) => /<title|<text|currentColor|var\(|class=|style=/.test(ALL_ART[id][48] + ALL_ART[id][24]));
  chk(loose.length === 0, "no drawing has a title, text, or a color a theme could change", few(loose));
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. The line");
{
  /* Each element's fill, stroke and stroke width, as written. */
  /* An outline is written with round joins (the kit's ol()); a cord is a line of its color over a wider dark line, with no join named first. */
  /* A cord's dark line is wider than the color laid over it by about a unit a side. A drawing made of cords (a ring, a cable) takes the cord's line, and its small parts may be edged as finely. */
  /* Each drawn element with its line, the width read as it is shown: one set smaller or larger inside a group is multiplied by the group's scale. */
  const marks = (s) => {
    const out = [], scales = [];
    for (const m of s.matchAll(/<g\b[^>]*>|<\/g>|<(?:path|rect|circle|ellipse|use)\b[^>]*>/g)) {
      const tag = m[0];
      if (tag === "</g>") { scales.pop(); continue; }
      /* A re-inked drawing's outline is every form it draws, laid under it and stroked in the line: half of that stroke shows all round. */
      const under = /^<(?:g|use)\b/.test(tag) && / stroke="#3A2E12"/.test(tag) && / fill="#3A2E12"/.test(tag);
      if (under) out.push({ outline: true, cord: false, stroke: "#3A2E12", w: Math.round(Number((/ stroke-width="([^"]*)"/.exec(tag) || [])[1]) * scales.reduce((a, b) => a * b, 1) * 10) / 20 });
      if (tag.startsWith("<g")) { scales.push(Number((/scale\(([\d.]+)/.exec(tag) || [0, 1])[1])); continue; }
      if (tag.startsWith("<use")) continue;
      const k = scales.reduce((a, b) => a * b, 1), bare = tag.replace(/ stroke-linecap="round" stroke-linejoin="round"/, "");
      out.push({ cord: / fill="none" stroke="#3A2E12"/.test(tag) && !/ stroke-linejoin="round" stroke-linecap/.test(bare), outline: / stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/.test(tag), stroke: (/ stroke="([^"]*)"/.exec(tag) || [])[1], w: Math.round(Number((/ stroke-width="([^"]*)"/.exec(tag) || [])[1]) * k * 20) / 20 });
    }
    return out;
  };
  const bad = [];
  for (const id of NODE_IDS) for (const size of [48, 24]) {
    const ms = marks(ALL_ART[id][size]), edged = ms.filter((m) => m.stroke === EDGE);
    if (!edged.length) { bad.push(`${id} ${size}: no line in ${EDGE}`); continue; }
    const forms = edged.filter((m) => m.outline);
    const widest = Math.max(0, ...forms.map((m) => m.w));
    const corded = edged.some((m) => m.cord && m.w >= LINE[size] + 1);
    /* a width set through a scale is written to two places, so it is read to within a twentieth of a unit */
    if (forms.length && (widest > LINE[size] + 0.06 || (widest < LINE[size] - 0.06 && !corded))) bad.push(`${id} ${size}: a form's outline is ${widest}, not ${LINE[size]}`);
    if (ms.some((m) => m.outline && /^#(000000|111111|000|111)$/i.test(m.stroke || ""))) bad.push(`${id} ${size}: a black outline`);
  }
  chk(bad.length === 0, `every drawing is edged in ${EDGE}, ${LINE[48]} units wide on the 48 grid and ${LINE[24]} at 24 px, and none outlined in black`, few(bad));
}

/* ---------------------------------------------------------------- E */
console.log("\n## E. Both themes");
{
  for (const theme of ["light", "dark"]) for (const name of ["page", "card"]) {
    const ground = GROUNDS[theme][name];
    const lost = IDS.filter((id) => Math.max(contrast(SHOP_ART[id].body, ground), contrast(EDGE, ground), SHOP_ART[id].rim ? contrast(SHOP_ART[id].rim, ground) : 0) < 3);
    chk(lost.length === 0, `${theme}, on the ${name}: the body, the outline or the rim of each is 3:1 or better`, few(lost));
  }
  const noRim = IDS.filter((id) => contrast(SHOP_ART[id].body, GROUNDS.dark.card) < 3 && !SHOP_ART[id].rim);
  chk(noRim.length === 0, "a body under 3:1 on the dark card declares a rim light", few(noRim));
  const absent = IDS.filter((id) => !SHOP_ART[id][48].includes(SHOP_ART[id].body) || (SHOP_ART[id].rim && !SHOP_ART[id][48].includes(SHOP_ART[id].rim)));
  chk(absent.length === 0, "the body and the rim each declares are colors in its drawing", few(absent));
}

/* ---------------------------------------------------------------- F */
console.log("\n## F. Clean paths");
{
  /* The end point of every segment of a path, by subpath. */
  function subpaths(d) {
    const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], subs = [];
    const N = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
    let i = 0, x = 0, y = 0, sx = 0, sy = 0, cur = null, cmd = "";
    while (i < toks.length) {
      if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
      const up = cmd.toUpperCase(), rel = cmd !== up, n = N[up];
      if (n === undefined) return null;
      if (up === "Z") { if (cur) cur.closed = true; x = sx; y = sy; cur = null; continue; }
      const a = toks.slice(i, i + n).map(Number);
      if (a.length < n || a.some(Number.isNaN)) return null;
      i += n;
      if (up === "H") x = rel ? x + a[0] : a[0];
      else if (up === "V") y = rel ? y + a[0] : a[0];
      else { x = rel ? x + a[n - 2] : a[n - 2]; y = rel ? y + a[n - 1] : a[n - 1]; }
      if (up === "M") { cur = { pts: [[x, y]], closed: false }; subs.push(cur); sx = x; sy = y; cmd = rel ? "l" : "L"; }
      else { if (!cur) { cur = { pts: [[sx, sy]], closed: false }; subs.push(cur); } cur.pts.push([x, y]); }
    }
    return subs;
  }
  const close = [], open = [], unread = [];
  /* A re-inked drawing keeps the room's own paths, which the quarters' gates hold; the rule here is for the drawings made for the Shop. */
  for (const id of NODE_IDS.filter((x) => !ALL_ART[x].make)) for (const size of [48, 24]) {
    /* A drawing set smaller inside a group is measured as it is shown. */
    const s = ALL_ART[id][size], scales = [];
    for (const m of s.matchAll(/<g\b[^>]*>|<\/g>|<path\b[^>]*>/g)) {
      const tag = m[0];
      if (tag === "</g>") { scales.pop(); continue; }
      if (tag.startsWith("<g")) { scales.push(Number((/scale\(([\d.]+)\)/.exec(tag) || [0, 1])[1])); continue; }
      const k = scales.reduce((a, b) => a * b, 1), d = (/ d="([^"]*)"/.exec(tag) || [])[1] || "", filled = !/ fill="none"/.test(tag);
      const subs = subpaths(d);
      if (!subs) { unread.push(`${id} ${size}`); continue; }
      for (const sub of subs) {
        for (let j = 1; j < sub.pts.length; j++) if (Math.hypot(sub.pts[j][0] - sub.pts[j - 1][0], sub.pts[j][1] - sub.pts[j - 1][1]) * k < 0.25) close.push(`${id} ${size}: ${sub.pts[j].map((v) => +v.toFixed(2)).join(",")}`);
        if (filled && !sub.closed && sub.pts.length > 1) open.push(`${id} ${size}`);
      }
    }
  }
  chk(unread.length === 0, "every path is read", few(unread));
  chk(close.length === 0, "no point is closer than 0.25 units to the next, and no segment has no length", few(close));
  chk(open.length === 0, "every fill is closed", few([...new Set(open)]));
}

/* ---------------------------------------------------------------- G-I */
let chromium = null;
try { ({ chromium } = await import("./lib/gate-browser.mjs")); } catch { chromium = null; }
let browser = null;
if (chromium) { try { browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}); } catch { try { browser = await chromium.launch(); } catch { browser = null; } } }
if (!browser) { fails++; console.log("\n  FAIL  Chromium did not start, so the drawings were not measured (set GT_CHROMIUM_PATH)"); }
else {
  console.log("\n## G to I. Measured in Chromium");
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.setContent("<!doctype html><title>shop-art</title>");
  const grounds = [GROUNDS.light.page, GROUNDS.light.card, GROUNDS.dark.page, GROUNDS.dark.card];
  const items = IDS.map((id) => ({ id, kind: SHOP_ART[id].kind, s96: svgOf(art(id), 96, "g"), s48: svgOf(art(id), 48, "h"), s24: svgOf(art(id), 24, "i") }));
  /* A drawing must be well-formed XML, which a page is more forgiving about than a picture file is. */
  const broken = await page.evaluate((items) => items.filter((it) => [it.s96, it.s24].some((s) => new DOMParser().parseFromString(s, "image/svg+xml").querySelector("parsererror"))).map((it) => it.id), items);
  chk(broken.length === 0, "every drawing is well-formed", few(broken));
  if (broken.length) { await browser.close(); console.log(`\n${fails} failed`); process.exit(1); }
  const out = await page.evaluate(async ({ items, grounds }) => {
    const pixels = async (svg, size) => {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      try { await img.decode(); } catch { throw new Error(`a drawing is not well formed: ${svg.slice(0, 120)}`); }
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, size, size);
      return g.getImageData(0, 0, size, size).data;
    };
    const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const res = { box: [], small: [], pairs: [] }, at48 = {};
    for (const it of items) {
      const d = await pixels(it.s96, 96);
      let x0 = 96, y0 = 96, x1 = -1, y1 = -1;
      for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) if (d[(y * 96 + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      res.box.push({ id: it.id, x0, y0, x1, y1 });
      at48[it.id] = await pixels(it.s48, 48);
      const s = await pixels(it.s24, 24), shares = [];
      for (const gh of grounds) {
        const [gr, gg, gb] = hex(gh), gl = lum(gr, gg, gb);
        let painted = 0, clear = 0;
        for (let i = 0; i < s.length; i += 4) {
          const a = s[i + 3] / 255;
          if (a < 0.5) continue;
          painted++;
          const l = lum(s[i] * a + gr * (1 - a), s[i + 1] * a + gg * (1 - a), s[i + 2] * a + gb * (1 - a));
          if ((Math.max(l, gl) + 0.05) / (Math.min(l, gl) + 0.05) >= 3) clear++;
        }
        shares.push(painted ? clear / painted : 0);
      }
      res.small.push({ id: it.id, shares });
    }
    /* Two drawings differ at a pixel when, laid on a middle gray, a channel is more than 32 apart. */
    const over = (d, i, k) => { const a = d[i + 3] / 255; return d[i + k] * a + 128 * (1 - a); };
    const kinds = {};
    for (const it of items) (kinds[it.kind] ||= []).push(it.id);
    for (const ids of Object.values(kinds)) for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
      const A = at48[ids[a]], Bd = at48[ids[b]];
      let n = 0;
      for (let i = 0; i < A.length; i += 4) if (Math.abs(over(A, i, 0) - over(Bd, i, 0)) > 32 || Math.abs(over(A, i, 1) - over(Bd, i, 1)) > 32 || Math.abs(over(A, i, 2) - over(Bd, i, 2)) > 32) n++;
      res.pairs.push({ a: ids[a], b: ids[b], share: n / (48 * 48) });
    }
    return res;
  }, { items, grounds });
  await page.close();

  const small = out.box.filter((b) => Math.max(b.x1 - b.x0, b.y1 - b.y0) + 1 < 72).map((b) => `${b.id} ${Math.max(b.x1 - b.x0, b.y1 - b.y0) + 1} px`);
  chk(small.length === 0, "G. at 96 px each portrait's long side is at least 72 px, 75 percent of its box", few(small));
  const outside = out.box.filter((b) => b.x0 < 3 || b.y0 < 3 || b.x1 > 92 || b.y1 > 92).map((b) => `${b.id} ${b.x0},${b.y0} to ${b.x1},${b.y1}`);
  chk(outside.length === 0, "G. each stays inside the 2-unit margin (to within a pixel of antialiasing)", few(outside));
  const alike = out.pairs.filter((q) => q.share < 0.08).map((q) => `${q.a} and ${q.b} ${(q.share * 100).toFixed(1)}%`);
  const least = out.pairs.reduce((m, q) => (q.share < m.share ? q : m), { share: 1 });
  chk(alike.length === 0, `H. within each shelf, every pair at 48 px differs in at least 8 percent of pixels (${out.pairs.length} pairs; the closest, ${least.a} and ${least.b}, differ in ${(least.share * 100).toFixed(1)} percent)`, few(alike));
  const names = ["the light page", "the light card", "the dark page", "the dark card"];
  /* A thin thing of the quarters (a string of pennants, a sign on a post), re-inked and made flat, is mostly its outline at 24 px, and on a dark ground its color is under the 30 percent. Those are listed (scripts/lib/shop-art-small-todo.json) until release F, which puts the 24 px drawings into the lists and draws these by hand. That list only gets shorter. */
  const smallTodo = JSON.parse(readFileSync(join(ROOT, "scripts/lib/shop-art-small-todo.json"), "utf8")), later = new Set(smallTodo.ids);
  const lowOf = (sm) => sm.shares.map((v, i) => (v < 0.3 ? `${sm.id} on ${names[i]} ${(v * 100).toFixed(0)}%` : null)).filter(Boolean);
  const faint = out.small.filter((sm) => !later.has(sm.id)).flatMap(lowOf);
  chk(faint.length === 0, `I. at 24 px, on each of the four grounds, at least 30 percent of the painted pixels are 3:1 against the ground (${smallTodo.ids.length} thin things of the quarters wait on the list)`, few(faint));
  const cured = smallTodo.ids.filter((id) => { const sm = out.small.find((x) => x.id === id); return !sm || lowOf(sm).length === 0; });
  chk(cured.length === 0 && smallTodo.ids.length <= smallTodo.ceiling && smallTodo.ids.every((id) => SHOP_ART[id] && SHOP_ART[id].make), "I. the list of small drawings that wait holds only re-inked drawings that still fall short, and is no longer than its ceiling", few(cured));
  if (process.env.SHOP_ART_SMALL) console.log("SMALL " + JSON.stringify([...new Set(out.small.filter((sm) => lowOf(sm).length).map((sm) => sm.id))]));

  /* -------------------------------------------------------------- J */
  const shopFile = ["you/shop/index.html", "you/depot/index.html"].find((f) => existsSync(join(SITE, f)));
  const cacheFile = ["you/items/index.html", "you/cache/index.html"].find((f) => existsSync(join(SITE, f)));
  const tp = readFileSync(join(ROOT, "src/assets/js/panels/trading-post.js"), "utf8");
  console.log("\n## J. The build");
  chk(/data-kb-view="portrait"/.test(tp) && !/data-kb-view="card"/.test(tp) && /hasPortrait\(id\) \? portraitMark\(id, size\)/.test(tp), "the Trading Post's listings ask for the portrait of a keyboard and of anything else that has one");
  if (!B || !shopFile) console.log(`  (${!shopFile ? "no built site" : "no BASE_URL"}: the pages are not opened)`);
  else {
    const errors = [];
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const own = ["keyboard-form-60", "keyboard-cable-red", "keyboard-caps-navy", "keyboard-voice-typewriter", "head-beret-navy", "face-aviators", "neck-compass", "back-canteen", "q:desk-mug", "q:floor-rug-red", "q:wall-bamboo"];
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async (own) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => { x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(Date.now() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {} }; return x; });
    }, own);
    /* A card is a place a page marks for an item's drawing: a keyboard's, a shelf's, a row's or the stock list's. */
    const MARK = "[data-kb], [data-art], [data-shop-art], [data-qart], [data-qkey]";
    /* A card inside a part of the page that is not shown (what waits under See all, a shelf of another season) is drawn when it is shown, so it is not read here. */
    const cards = () => p.evaluate((MARK) => [...document.querySelectorAll(MARK)].filter((el) => !el.closest("[hidden]")).map((el) => {
      const svg = el.querySelector("svg"), row = el.closest("li, button, a");
      return { id: el.dataset.kb || el.dataset.art || el.dataset.shopArt || el.dataset.qkey || (el.dataset.qart ? `q:${el.dataset.qart}` : ""), old: el.dataset.kb ? el.dataset.kbView !== "portrait" : false, portrait: !!svg && svg.classList.contains("shop-art"), inner: svg ? svg.innerHTML : "", box: svg ? svg.getAttribute("viewBox") : "", hidden: !!svg && (svg.getAttribute("aria-hidden") === "true" || el.getAttribute("aria-hidden") === "true"), focus: svg ? svg.getAttribute("focusable") : "", tab: !!svg && svg.hasAttribute("tabindex"), name: row ? row.textContent.trim().slice(0, 80) : "" };
    }), MARK);
    const settle = () => p.waitForFunction((MARK) => { const m = [...document.querySelectorAll(MARK)].filter((el) => !el.closest("[hidden]")); return m.length > 0 && m.every((el) => el.querySelector("svg")); }, MARK, { timeout: 15000 }).catch(() => {});
    const twice = () => p.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map((e) => e.id); return ids.filter((id, i) => ids.indexOf(id) !== i).slice(0, 4); });
    /* The browser writes a drawing back with its own spelling of a tag, so both sides are read the same way. */
    /* A drawing that wears the mark (the gorilla on a roof) holds the mark as a picture inside it. The site draws that picture with its own code for the mark, the generator with the art's, so the picture itself is not compared; its place, its size and everything round it are. */
    const norm = (s) => s.replace(/<svg\b([^>]*)>[\s\S]*?<\/svg>/g, (m, at) => `<svg${["x", "y", "width", "height"].map((k) => (new RegExp(` ${k}="[^"]*"`).exec(at) || [""])[0]).join("")}></svg>`).replace(/\s*\/>/g, ">").replace(/<\/(path|rect|circle|ellipse|use|stop|image)>/g, "").replace(/\b(?:p|sp)\d+-/g, "§").replace(/\s+/g, " ").trim();
    const flagRule = (id) => /^flag-cc-/.test(id);
    const drawnOf = (id) => (flagRule(id) ? ((r) => ({ 24: r.s24, 48: r.s }))(countryFlag(flagSrc(flagCode(id)))) : SHOP_ART[id]);
    const same = (c) => norm(c.inner) === norm(drawnOf(c.id)[c.box === "0 0 24 24" ? 24 : 48]);
    /* Every card of an item that has a portrait must show it; `want` is how many such cards the page should hold. */
    const hold = (where, all, want) => {
      const list = all.filter((c) => SHOP_ART[c.id] || flagRule(c.id));
      chk(list.length >= want, `${where}: ${list.length} cards of things with a portrait`, `wanted at least ${want}`);
      const old = list.filter((c) => !c.portrait || c.old).map((c) => c.id);
      chk(old.length === 0, `${where}: none is left on its old drawing`, few(old));
      const off = list.filter((c) => c.portrait && !same(c)).map((c) => c.id);
      chk(off.length === 0, `${where}: each card's drawing is its portrait from the generated file`, few(off));
      const loud = list.filter((c) => c.portrait && (!c.hidden || c.focus !== "false" || c.tab || !c.name)).map((c) => c.id);
      chk(loud.length === 0, `${where}: each is hidden from a screen reader with the item's name beside it, and never focusable`, few(loud));
    };
    const kinds = (test) => IDS.filter((id) => test(SHOP_ART[id].kind)).length;

    /* The shelves hold what is for sale today and not yet owned (release 432); what is earned waits under See all, and a seasonal thing waits for its season. */
    const { ITEMS, forSale, FEATS } = await import("../src/assets/js/engine/depot.js");
    const onSale = (test) => ITEMS.filter((it) => SHOP_ART[it.id] && test(SHOP_ART[it.id].kind) && !own.includes(it.id) && !FEATS[it.id] && forSale(it, new Date())).length;
    await p.goto(`${B}/${shopFile.replace("index.html", "")}`, { waitUntil: "load" });
    await p.waitForSelector(".depot-sec", { timeout: 15000 }).catch(() => {});
    const NAME = { you: "You", keyboards: "Keyboards", quarters: "Quarters" };
    for (const [part, test] of [["you", (k) => !k.startsWith("keyboard-") && !k.startsWith("q-")], ["keyboards", (k) => k.startsWith("keyboard-")], ["quarters", (k) => k.startsWith("q-")]]) {
      const tab = await p.$(`[data-part="${part}"]`);
      if (tab) await tab.click();
      await p.evaluate(() => { for (const d of document.querySelectorAll("details.depot-sec")) if (!d.closest("[hidden]")) d.open = true; });
      await settle();
      const shown = (await cards()).filter((c) => SHOP_ART[c.id] && test(SHOP_ART[c.id].kind));
      /* The quarters' shelves follow the person's own quarters (a style is for the step they have reached), so what is shown is held, and at least one card is asked for. */
      if (kinds(test)) hold(`the Shop, ${NAME[part]}`, shown, part === "quarters" ? 1 : onSale(test));
      chk((await twice()).length === 0, `the Shop, ${NAME[part]}: no id is used twice on the page`, (await twice()).join(", "));
    }

    if (cacheFile) {
      await p.goto(`${B}/${cacheFile.replace("index.html", "")}`, { waitUntil: "load" });
      await settle();
      /* Your items shows one part at a time, as the Shop does: each is opened and its rows read. */
      const rows = new Map();
      for (const part of ["you", "keyboards", "quarters"]) {
        const tab = await p.$(`[data-part="${part}"]`);
        if (tab) { await tab.click(); await settle(); }
        for (const c of await cards()) rows.set(c.id, c);
        chk((await twice()).length === 0, `Your items, ${NAME[part]}: no id is used twice on the page`, (await twice()).join(", "));
      }
      hold("Your items", [...rows.values()], own.filter((id) => SHOP_ART[id]).length);
    } else chk(false, "Your items is built");
    chk(errors.length === 0, "no page raised an error", errors.slice(0, 2).join(" | "));
    await ctx.close();
  }
  await browser.close();
}

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
