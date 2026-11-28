/* The checks every drawing passes before the owner sees it
   (art/STANDARD.md, section 8), for the drawings of phase 0: the master
   mark (head and whole, every size, both themes), the round picture in
   its three treatments, and the parts.

     contrast    the outer edge against the ground it sits on, measured on
                 the rendered pixels (every opaque pixel that touches a
                 clear one), and the parts that carry meaning (the eye, the
                 face, the features) against their own surroundings, from
                 the tokens; 3:1 at least
     points      no point closer than 0.25 units to the one before it (on
                 the drawing's own 96 grid), no zero-length segment, every
                 filled subpath closed
     size        under the budget for its kind: the mark under 8 KB at
                 each size, a character under 16 KB, a part under 6 KB
     today       each mark size against today's at the same size: the share
                 of pixels that differ, shown so a change is never hidden

   Phase 2's items are checked too (art/depot/items1/check.mjs): tokens,
   no grays, points, size, edge contrast, and words over backgrounds.

   Run: node art/check.mjs (prints the table; exits 1 on a failure);
        node art/check.mjs items (the items only; also badges, slots, keyboards);
        node art/check.mjs --quarters for the quarters files (below).
   The board (art/phase0/board.mjs) calls runChecks() and prints it. */

import { createRequire } from "node:module";
import { theme, contrast, GROUNDS } from "./tokens.mjs";
import { mark, today, SIZES, FRAME } from "./phase0/mark.mjs";
import { picture } from "./phase0/picture.mjs";
import { handSvg } from "./parts/hand.mjs";
import { keycapSvg } from "./parts/keyboard.mjs";
import { eyeSheet, eyeTones } from "./parts/eye.mjs";
import { Ctx } from "./parts/geom.mjs";
import { runItemChecks, runFit } from "./depot/items1/check.mjs";
import { runBadgeChecks } from "./badges/check.mjs";
import { runSlotChecks } from "./slots/check.mjs";
import { runKeyboardChecks } from "./keyboards/check.mjs";

/* ---- points ---- */
export function pathPoints(d) {
  const tok = d.match(/[MLHVCAZSQTmlhvcazsqt]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  const subs = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, cmd = "", i = 0;
  const n = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase() && cmd !== "z", C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "M") { x = n() + ox; y = n() + oy; sx = x; sy = y; cur = { pts: [[x, y]], closed: false }; subs.push(cur); cmd = rel ? "l" : "L"; }
    else if (C === "L") { x = n() + ox; y = n() + oy; cur.pts.push([x, y]); }
    else if (C === "H") { x = n() + ox; cur.pts.push([x, y]); }
    else if (C === "V") { y = n() + oy; cur.pts.push([x, y]); }
    else if (C === "C") { n(); n(); n(); n(); x = n() + ox; y = n() + oy; cur.pts.push([x, y]); }
    else if (C === "Q" || C === "S") { n(); n(); x = n() + ox; y = n() + oy; cur.pts.push([x, y]); }
    else if (C === "A") { n(); n(); n(); n(); n(); x = n() + ox; y = n() + oy; cur.pts.push([x, y]); }
    else if (C === "Z") { cur.closed = true; x = sx; y = sy; }
    else i++;
  }
  return subs;
}
/* Every <path> in an SVG: spacing, zero-length segments, open fills. unit:
   how many viewBox units make one unit of the 96 grid. */
export function pointCheck(svg, unit = 1) {
  const min = 0.25 * unit;
  let paths = 0, close = 0, zero = 0, open = 0, worst = Infinity;
  // a path takes fill="none" from a group around it, too
  const noneRanges = [];
  for (const g of svg.matchAll(/<g\b[^>]*fill="none"[^>]*>/g)) {
    let depth = 1, i = g.index + g[0].length;
    const re = /<\/?g\b[^>]*>/g; re.lastIndex = i;
    let t; while (depth && (t = re.exec(svg))) depth += t[0].startsWith("</") ? -1 : t[0].endsWith("/>") ? 0 : 1;
    noneRanges.push([g.index, t ? t.index : svg.length]);
  }
  for (const m of svg.matchAll(/<path\b([^>]*)>/g)) {
    const attrs = m[1], d = (attrs.match(/\sd="([^"]*)"/) || [])[1];
    if (!d) continue;
    paths++;
    const filled = !/fill="none"/.test(attrs) && !noneRanges.some(([a, b]) => m.index > a && m.index < b);
    for (const s of pathPoints(d)) {
      for (let k = 1; k < s.pts.length; k++) {
        const g = Math.hypot(s.pts[k][0] - s.pts[k - 1][0], s.pts[k][1] - s.pts[k - 1][1]);
        if (g < 1e-6) zero++;
        else { worst = Math.min(worst, g / unit); if (g < min) close++; }
      }
      if (filled && !s.closed && s.pts.length > 2) open++;
    }
  }
  return { paths, close, zero, open, minSpacing: worst === Infinity ? null : Math.round(worst * 100) / 100, pass: close === 0 && zero === 0 && open === 0 };
}

/* ---- contrast on the rendered pixels ---- */
const lumRGB = (r, g, b) => { const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const hexLum = (h) => lumRGB(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
export async function edgeContrast(page, svg, ground, scale = 4, clear = 20) {
  await page.setContent(`<body style="margin:0;background:transparent"><div id="x" style="display:inline-block;line-height:0;transform-origin:0 0;zoom:${scale}">${svg}</div></body>`);
  const shot = await page.locator("#x").screenshot({ omitBackground: true });
  return page.evaluate(async ([b64, ground, clear]) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const { data, width: W, height: H } = g.getImageData(0, 0, c.width, c.height);
    const a = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : data[(y * W + x) * 4 + 3]);
    const L = (r, gg, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
    const gl = L(parseInt(ground.slice(1, 3), 16), parseInt(ground.slice(3, 5), 16), parseInt(ground.slice(5, 7), 16));
    const vals = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (a(x, y) < 250) continue;
      if (a(x - 1, y) > clear && a(x + 1, y) > clear && a(x, y - 1) > clear && a(x, y + 1) > clear) continue;
      const o = (y * W + x) * 4, l = L(data[o], data[o + 1], data[o + 2]);
      vals.push((Math.max(l, gl) + 0.05) / (Math.min(l, gl) + 0.05));
    }
    vals.sort((p, q) => p - q);
    return { n: vals.length, min: vals[0], p01: vals[Math.floor(vals.length * 0.01)], p02: vals[Math.floor(vals.length * 0.02)] };
  }, [shot.toString("base64"), ground, clear]);
}

/* ---- today against ours, pixel by pixel ---- */
export async function diff(page, a, b, size, bg) {
  const shotOf = async (svg) => { await page.setContent(`<body style="margin:0;background:${bg}"><div id="x" style="display:inline-block;line-height:0">${svg}</div></body>`); return (await page.locator("#x").screenshot()).toString("base64"); };
  const A = await shotOf(a), B = await shotOf(b);
  return page.evaluate(async ([A, B]) => {
    const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const p = await load(A), q = await load(B); let d = 0;
    for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 3 * 64) d++;
    return d / (p.length / 4);
  }, [A, B]);
}

/* ---- the run ---- */
export async function runChecks({ refine = 3, only = "" } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const out = { marks: [], pictures: [], parts: [], tokens: [], items: [], fit: [], badges: null };
  // phase 2's items (art/depot/items1/check.mjs)
  if (only === "keyboards") { out.keyboards = await runKeyboardChecks(page, { edgeContrast }); await browser.close(); out.fails = out.keyboards.fails; out.pass = out.keyboards.pass; return out; }
  if (only !== "badges" && only !== "slots") { out.items = await runItemChecks(page, { pointCheck, edgeContrast }); out.fit = await runFit(page); }
  // phase 4's badges and bosses (art/badges/check.mjs)
  if (only !== "items" && only !== "slots") out.badges = await runBadgeChecks(page, { pointCheck, edgeContrast });
  // phase 6's slots (art/slots/check.mjs)
  if (!only || only === "slots") out.slots = await runSlotChecks(page, { pointCheck, edgeContrast });
  if (!only) out.keyboards = await runKeyboardChecks(page, { edgeContrast });
  if (only === "slots") { await browser.close(); out.fails = out.slots.fails; out.pass = out.slots.pass; return out; }
  if (only === "badges") { await browser.close(); out.fails = out.badges.fails; out.pass = out.badges.pass; return out; }
  if (only === "items") { await browser.close(); out.fails = [...out.items, ...out.fit].filter((m) => !m.pass); out.pass = out.fails.length === 0; return out; }
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const cut of ["head", "whole"]) for (const size of SIZES) {
      const svg = mark(th, { cut, refine, size });
      const unit = size <= 24 ? size / 96 * (cut === "head" ? 96 / 45 : 1) : FRAME[cut][2] / 96;
      const pts = pointCheck(svg, unit);
      const bytes = Buffer.byteLength(svg);
      const g1 = await edgeContrast(page, svg, t.ground), g2 = await edgeContrast(page, svg, t.card);
      const changed = await diff(page, today(th, { cut, size }), svg, size, t.ground);
      out.marks.push({ theme: th, cut, size, bytes, budget: 8192, pts, edge: Math.min(g1.p01, g2.p01), edgeMin: Math.min(g1.min, g2.min), changed });
    }
  }
  for (const th of ["light", "dark"]) for (const size of [32, 64, 128, 192]) {
    const svg = picture(th, { size, refine });
    out.pictures.push({ theme: th, size, bytes: Buffer.byteLength(svg), budget: 16384, pts: pointCheck(svg, (2 * 19.56) / 96) });
  }
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const [name, svg] of [["Hand", handSvg(t, 96)], ["Keycap", keycapSvg(t, 96)], ["Eye", eyeSheet(Ctx, t, 96)]]) out.parts.push({ theme: th, name, bytes: Buffer.byteLength(svg), budget: 6144, pts: pointCheck(svg, name === "Eye" ? 6.5 / 96 : 24 / 96) });
  }
  // the parts that carry meaning, from the tokens
  const pair = (what, a, b, where) => out.tokens.push({ what, where, ratio: contrast(a, b) });
  for (const th of ["light", "dark"]) {
    const t = theme(th), E = eyeTones(t), w = th === "light" ? "Light" : "Dark";
    pair("Fur against the page", t.ink, t.ground, w);
    pair("Fur against a card", t.ink, t.card, w);
    pair("Face against the fur", t.paper, t.ink, w);
    pair("Eye against the face around it", E.white, t.ink, w);
    pair("Iris against the eye", E.iris, E.white, w);
    pair("Catchlight against the iris", E.glint, th === "light" ? E.iris : E.pupil, w);
    pair("Picture against its disc", t.ink, t.paper, w);
  }
  await browser.close();
  const fails = [
    ...out.marks.filter((m) => !m.pts.pass || m.bytes > m.budget || m.edge < 3),
    ...out.pictures.filter((m) => !m.pts.pass || m.bytes > m.budget),
    ...out.parts.filter((m) => !m.pts.pass || m.bytes > m.budget),
    ...out.tokens.filter((m) => m.ratio < 3),
    ...out.items.filter((m) => !m.pass),
    ...out.fit.filter((m) => !m.pass),
    ...(out.badges ? out.badges.fails : []),
    ...(out.slots ? out.slots.fails : []),
    ...(out.keyboards ? out.keyboards.fails : []),
  ];
  out.pass = fails.length === 0;
  out.fails = fails;
  return out;
}

/* ---- quarters (phase 5, board 2) ------------------------------------
   Every file art/quarters/build.mjs writes:
     size      an item under 6 KB (the standard's), an outside scene under
               32 KB and a room under 96 KB (new: a scene places many items)
     points    as above, on the drawing's own grid (an item's 48 square is
               half the 96 grid, so a quarter unit is 0.125 of its units)
     ink       every ink part (data-part="ink": the mark, the pets, a key
               cap) is the theme's exact ink and paper, and nothing in the
               file fades the theme's ink or paper: no grays
     edge      an item's outer edge against the page and a card, in light
               and dark, pixel by pixel on the rendered drawing (at 192 px,
               and a 16 px version at its own 16 px): every pixel of the
               silhouette's rim, as it shows over the ground; 99 percent
               at 3:1 or more, so no stretch of weak edge hides under a
               good median
   and the quarters tokens that carry meaning, from their values. */
const QBUDGET = { item: 6144, scene: 32768, room: 98304 };
export function inkCheck(svg) {
  let parts = 0, bad = 0;
  const ok = /^(var\(--q-ink\)|var\(--q-paper\)|none|#111111|#FFFFFF|#EDEDED)$/i;
  for (const m of svg.matchAll(/<g data-part="ink"[^>]*>/g)) {
    parts++;
    let depth = 1, i = m.index + m[0].length; const re = /<(\/?)(g|svg)\b[^>]*?(\/?)>/g; re.lastIndex = i; let t;
    while (depth && (t = re.exec(svg))) depth += t[1] ? -1 : t[3] ? 0 : 1;
    const inner = svg.slice(i, t ? t.index : svg.length);
    for (const c of inner.matchAll(/\b(fill|stroke)="([^"]*)"/g)) if (!ok.test(c[2])) bad++;
    if (/opacity/.test(inner)) bad++;
  }
  // nowhere may the theme's ink or paper be faded
  for (const e of svg.matchAll(/<[^>]*var\(--q-(?:ink|paper)\)[^>]*>/g)) if (/opacity/.test(e[0])) bad++;
  return { parts, bad, pass: bad === 0 };
}
async function edgeStats(page, svg, ground, dark) {
  await page.emulateMedia({ colorScheme: dark ? "dark" : "light", reducedMotion: "reduce" });
  // a glow is light and a shadow is cast: neither is the thing, so both
  // are set aside for the measure
  await page.setContent(`<style>.glow,[data-shadow]{display:none}</style><body style="margin:0;background:transparent"><div id="x" style="display:inline-block;line-height:0">${svg.replace(/width="96" height="96"/, 'width="192" height="192"')}</div></body>`);
  const shot = await page.locator("#x").screenshot({ omitBackground: true });
  // every pixel of the silhouette's rim (at least half covered, with a
  // neighbor less than half covered), as it shows over the ground: its
  // color laid over the ground by its own coverage
  return page.evaluate(async ([b64, ground]) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const { data, width: W, height: H } = g.getImageData(0, 0, c.width, c.height);
    const a = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : data[(y * W + x) * 4 + 3]);
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const G = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16));
    const L = (r, gg, b) => 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b), gl = L(...G);
    const vals = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (a(x, y) < 128) continue;
      if (a(x - 1, y) >= 128 && a(x + 1, y) >= 128 && a(x, y - 1) >= 128 && a(x, y + 1) >= 128) continue;
      const o = (y * W + x) * 4, al = data[o + 3] / 255, m = (k) => data[o + k] * al + G[k] * (1 - al);
      const l = L(m(0), m(1), m(2));
      vals.push((Math.max(l, gl) + 0.05) / (Math.min(l, gl) + 0.05));
    }
    vals.sort((p, q) => p - q);
    return { n: vals.length, p50: vals.length ? vals[Math.floor(vals.length / 2)] : 21, p01: vals.length ? vals[Math.floor(vals.length / 100)] : 21, weak: vals.filter((v) => v < 3).length / Math.max(1, vals.length) };
  }, [shot.toString("base64"), ground]);
}
export async function runQuarterChecks(dir, files) {
  const { readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const out = { files: [], tokens: [] };
  for (const f of files) {
    const svg = readFileSync(join(dir, f.rel), "utf8");
    const budget = QBUDGET[f.kind];
    // every quarters drawing is built on the 48 item square (a room and a
    // scene place items at their own scale), so a quarter unit of the 96
    // grid is 0.125; today's mark, nested, is checked by the mark's checks
    const pts = pointCheck(svg.replace(/<svg x="[^"]*"[^>]*>[\s\S]*?<\/svg>/g, ""), 0.5);
    const ink = inkCheck(svg);
    let edge = null, weak = null;
    // a celebration is light over a scene, not a thing on the page
    if (f.kind === "item" && !f.rel.includes("/celebrations/")) {
      const r = [];
      for (const dark of [false, true]) for (const g of Object.values(GROUNDS[dark ? "dark" : "light"])) r.push(await edgeStats(page, svg, g, dark));
      edge = Math.min(...r.map((x) => x.p01));
      weak = Math.max(...r.map((x) => x.weak));
    }
    const why = [];
    // a thing that carries the mark (the gorilla vane) is held to its own
    // budget without the mark, which the mark's checks hold to its own
    const markBytes = Buffer.byteLength((svg.match(/<mask data-mark[\s\S]*?<\/mask>/) || [""])[0]);
    if (f.bytes - markBytes > budget) why.push("size");
    if (!pts.pass) why.push(`points (close ${pts.close}, zero ${pts.zero}, open ${pts.open})`);
    if (!ink.pass) why.push("ink");
    if (edge != null && edge < 3) why.push("edge");
    out.files.push({ ...f, budget, pts, ink: ink.parts ? ink : ink.pass ? null : ink, edge, weak, why, pass: why.length === 0 });
  }
  await browser.close();
  const { VARS } = await import("./quarters/kit.mjs");
  for (const th of ["light", "dark"]) {
    const v = VARS[th], w = th === "light" ? "Light" : "Dark";
    out.tokens.push({ what: "Ink against paper", where: w, ratio: contrast(v["q-ink"], v["q-paper"]) });
    out.tokens.push({ what: "Lit window against the night wall", where: w, ratio: contrast(th === "dark" ? "#F2C25A" : "#CFE6EE", th === "dark" ? v["vb-wood"] : v["vb-woodDark"]) });
    out.tokens.push({ what: "Brass against dark wood", where: w, ratio: contrast(v["vb-brass"], v["vb-woodDark"]) });
    out.tokens.push({ what: "Paper of a page against its cloth", where: w, ratio: contrast(v["vb-page"], "#7A3029") });
  }
  out.pass = out.files.every((f) => f.pass) && out.tokens.every((t) => t.ratio >= 3);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}` && process.argv.includes("--quarters")) {
  const { readdirSync, statSync } = await import("node:fs");
  const { join, relative } = await import("node:path");
  const dir = new URL("./quarters/", import.meta.url).pathname, files = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n.endsWith(".svg")) files.push(p); } };
  for (const sub of ["items", "scenes", "styles", "rooms"]) walk(join(dir, sub));
  const list = files.map((p) => { const rel = relative(dir, p); return { rel, kind: rel.startsWith("items") ? "item" : rel.startsWith("rooms") ? "room" : "scene", bytes: statSync(p).size }; });
  const r = await runQuarterChecks(dir, list);
  for (const f of r.files) if (!f.pass) console.log("FAIL " + f.rel + "  " + f.why.join(", ") + `  (${f.bytes} B, edge ${f.edge?.toFixed(2)})`);
  for (const t of r.tokens) console.log("TOKEN   " + t.where.padEnd(8) + t.what.padEnd(40) + t.ratio.toFixed(2));
  console.log(r.pass ? `PASS (${r.files.length} quarters files)` : `FAIL: ${r.files.filter((f) => !f.pass).length} of ${r.files.length}`);
  process.exit(r.pass ? 0 : 1);
} else if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runChecks({ only: process.argv[2] || "" });
  const pad = (s, n) => String(s).padEnd(n);
  if (r.keyboards) { const Kb = r.keyboards; console.log(`KEYBOARDS corners ${Kb.corners.filter((x) => x.pass).length} of ${Kb.corners.length}; legends ${Kb.legends.filter((x) => x.pass).length} of ${Kb.legends.length}; fingers ${Kb.fingers.filter((x) => x.pass).length} of ${Kb.fingers.length}; budgets ${Kb.budgets.filter((x) => x.pass).length} of ${Kb.budgets.length}; edge ${Kb.edges.filter((x) => x.pass).length} of ${Kb.edges.length}; partners ${Kb.partners.filter((x) => x.pass).length} of ${Kb.partners.length}; glyphs ${Kb.glyphs.filter((x) => x.pass).length} of ${Kb.glyphs.length}; hands ${Kb.hands.filter((x) => x.pass).length} of ${Kb.hands.length}; desk ${Kb.desk.filter((x) => x.pass).length} of ${Kb.desk.length}`); for (const x of Kb.fails.slice(0, 20)) console.log("KEYBOARD " + JSON.stringify(x)); }
  if (r.slots) { const Z = r.slots; console.log(`SLOTS   fit ${Z.fit.filter((x) => x.pass).length} of ${Z.fit.length} (six garments on ten heads); pictures ${Z.pictures.filter((x) => x.pass).length} of ${Z.pictures.length}, largest ${Math.max(...Z.pictures.map((x) => x.bytes))} bytes, lowest edge ${Math.min(...Z.pictures.map((x) => x.edge)).toFixed(2)}; legends ${Z.legends.filter((x) => x.pass).length} of ${Z.legends.length}; whole figures ${Z.figures.filter((x) => x.pass).length} of ${Z.figures.length}; fit on the whole figure ${Z.figFit.filter((x) => x.pass).length} of ${Z.figFit.length}; the G board in a garment ${Z.gblend.filter((x) => x.pass).length} of ${Z.gblend.length}`); for (const x of Z.fails.slice(0, 30)) console.log("SLOT    " + JSON.stringify(x)); }
  if (r.badges) { const B = r.badges; console.log(`BADGES  ${B.ids.length ? "missing " + JSON.stringify(B.ids.slice(0, 5)) : "every id at every size"}; static fails ${B.badges.length}; largest ${B.worstBadge} bytes; edge ${B.edges.filter((e) => e.pass).length} of ${B.edges.length}, lowest ${Math.min(...B.edges.map((e) => e.edge)).toFixed(2)}`); for (const e of B.edges.filter((e) => !e.pass)) console.log("BADGE   " + JSON.stringify(e)); for (const e of B.badges.slice(0, 10)) console.log("BADGE   " + JSON.stringify(e)); for (const b of B.bosses) console.log("BOSS    " + `${b.id} ${b.state}`.padEnd(26) + `${b.body} bytes, edge ${b.edge.light.toFixed(1)} ${b.edge.dark.toFixed(1)} ` + (b.fails.length ? b.fails.join("; ") : "ok")); }
  if (r.fit && r.fit.length) console.log(`FIT     ${r.fit.filter((m) => m.pass).length} of ${r.fit.length} fit (back, neck and flag pieces on all ten heads, and inside the picture)`);
  for (const m of r.fit.filter((m) => !m.pass)) console.log("FIT     " + JSON.stringify(m));
  for (const m of r.items || []) console.log("ITEM    " + pad(m.file, 28) + pad(`${m.body}/${m.budget}`, 12) + pad(m.edge ? `edge ${m.edge.light.toFixed(1)} ${m.edge.dark.toFixed(1)}` : `words ${m.words.light.toFixed(1)} ${m.words.dark.toFixed(1)}`, 18) + (m.pass ? "ok" : m.fails.join("; ")));
  console.log("MARKS  theme      cut    size  bytes  edge   points  spacing  changed");
  for (const m of r.marks) console.log("       " + pad(m.theme, 10) + pad(m.cut, 7) + pad(m.size, 6) + pad(m.bytes, 7) + pad(m.edge.toFixed(1), 7) + pad(m.pts.pass ? "ok" : `close ${m.pts.close} zero ${m.pts.zero} open ${m.pts.open}`, 8) + pad(m.pts.minSpacing, 9) + (m.changed * 100).toFixed(1) + "%");
  for (const m of r.pictures) console.log("PICTURE " + pad(m.theme, 11) + pad(m.size, 5) + pad(m.bytes, 7) + (m.pts.pass ? "ok" : JSON.stringify(m.pts)));
  for (const m of r.parts) console.log("PART    " + pad(m.theme, 11) + pad(m.name, 8) + pad(m.bytes, 7) + (m.pts.pass ? "ok" : JSON.stringify(m.pts)));
  for (const m of r.tokens) console.log("TOKEN   " + pad(m.where, 40) + pad(m.what, 36) + m.ratio.toFixed(2));
  console.log(r.pass ? "PASS" : `FAIL: ${r.fails.length}`);
  process.exit(r.pass ? 0 : 1);
}
