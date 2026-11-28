#!/usr/bin/env node
/* Checks that the Supply Depot's face gear and hats sit where it belongs on every
   head it is worn on (release 180; the owner, 24 November 2026: "check
   for errors like this where the glasses aren't even on the eyes").

   For every item of the catalog (engine/depot-catalog.js, drawn in
   lib/og/depot-art.js) that is worn on the eyes, the ear, the mouth or
   the jaw, and for every character it fits, the item is placed as
   lib/og/outfit.js places it: its own drawing for that head (byWho), or
   moved by the head's anchor (ANCHORS). Chromium then measures its colored
   shapes (not the paper halo or the ink, which follow the theme) and
   compares them with the head, measured from the picture code
   (lib/og/picture.js markSvg, lib/og/characters.js):

     eyes      glasses, monocles, glowing eyes. The largest shape, and the
               next largest apart from it, are the lenses. With two, the left
               must be centered within TOL of the left eye and the right of
               the right eye; with one (a monocle), of the left eye as you
               see it, the second eye (the owner, November 28, 2026). A gorilla head has
               two eyes (the mark's, L2, November 28, 2026): its eye part
               and its second eye (eye-far). The orangutans' and the
               chimpanzee's eyes are their own (characters.js, eyes).
     ear       quill, earring: must reach the head's ear parts (within
               PAD). The orangutans show no ear: there, where the ear
               would be (art/phase1/heads.mjs, anchors).
     mouth     grass stem, toothpick, rose: must reach the mouth (the
               smile and lip parts, within PAD).
     mustache  centered across the mouth (its middle within the mouth's
               width) and above the mouth's middle, touching the mouth.
     beard     goatee and beards: touching the mouth, centered below its
               top and within its width.
     jaw       sideburns: must lie on the face, where the head's paper or
               skin is (brow, cheek, muzzle, mask or skin parts): at least
               JAW_SHARE of the item's box over the face's box.
     hat       every hat (art/phase1/items.mjs, the mark of November 28,
               2026): must touch the head (within PAD), have its middle
               across the head's width and above the eyes, and its top at
               least CROWN above the eyes (a visor sits on the brow).

   Needs no built site: node, with Chromium through Playwright.
   Run: npm run depot-fit   (--verbose lists every placement, --measure
   prints each head's eyes, ear, mouth and face boxes) */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const verbose = process.argv.includes("--verbose");
const measure = process.argv.includes("--measure");
const TOL = 6, PAD = 4, JAW_SHARE = 0.85, CROWN = 24;

const { DEPOT_ART, ANCHORS, SEED } = await import(join(ROOT, "lib/og/depot-art.js"));
const { ITEMS: CATALOG } = await import(join(ROOT, "src/assets/js/engine/depot-catalog.js"));
const { CHARACTER_ART } = await import(join(ROOT, "lib/og/characters.js"));
const { markSvg } = await import(join(ROOT, "lib/og/picture.js"));
const { drawingFor } = await import(join(ROOT, "lib/og/outfit.js"));
const { anchors: artAnchors } = await import(join(ROOT, "art/phase1/heads.mjs"));
/* Each site head's art head (art/phase1/heads.mjs), for where the ear
   would be on a head that shows none (the orangutans). */
const ART_HEAD = { gorilla: "gorilla", female: "gorilla-female", "female-tuft": "gorilla-female-tuft", orangutan: "orangutan-warm", "orangutan-pads": "orangutan-flanged-warm", chimpanzee: "chimpanzee" };

/* Where outfit-core.js anchors each kind of piece on the mark, read from it. */
const outfitSrc = readFileSync(join(ROOT, "lib/og/outfit-core.js"), "utf8");
const at0Text = /const AT0 = (\{[^}]+\})/.exec(outfitSrc);
if (!at0Text) throw new Error("lib/og/outfit-core.js: AT0 not found");
const AT0 = Function(`return ${at0Text[1]}`)();
if (!/byWho/.test(outfitSrc)) throw new Error("lib/og/outfit-core.js does not read byWho, the per-head drawings");

const r2 = (x) => Math.round(x * 100) / 100;
const moveTo = ([x0, y0], [dx, dy, k]) => `translate(${r2(x0 + dx)} ${r2(y0 + dy)}) scale(${k}) translate(${-x0} ${-y0})`;
const WHO = Object.keys(ANCHORS);

/* What each checked group must sit on. */
const RULE = { eyes: "eyes", ear: "ear", mouth: "mouth", mustache: "mustache", beard: "beard", sideburns: "jaw", hat: "hat" };
const items = CATALOG.filter((it) => DEPOT_ART[it.id] && RULE[it.group]).map((it) => ({ ...it, art: DEPOT_ART[it.id], rule: RULE[it.group] }));

const placed = (a, who, seed) => {
  const sub = (s) => (s || "").split(SEED).join(seed);
  const defs = a.defs ? `<defs>${sub(a.defs)}</defs>` : "";
  if (a.byWho && a.byWho[who]) return defs + sub(drawingFor(a, who));
  const A = ANCHORS[who];
  return defs + (a.at && A[a.at] ? `<g transform="${moveTo(AT0[a.at], A[a.at])}">${sub(a.draw)}</g>` : sub(a.draw));
};

const { chromium } = await import(join(ROOT, "scripts/lib/gate-browser.mjs"));
const browser = await chromium.launch();
const page = await browser.newPage();
const INK = "rgb(1, 2, 3)", PAPER = "rgb(254, 253, 252)";
await page.setContent(`<!doctype html><style>svg{--ink-c:${INK};--paper-c:${PAPER};--pic-ink:${INK};--pic-paper:${PAPER}}</style><body></body>`);

/* Boxes of shapes in an SVG fragment, in the mark's units: the named
   parts, or else every colored shape (and colored line, with strokes).
   ink: count shapes in the theme's ink too (beards and mustaches are
   ink; what tells them from the head is that only the item is drawn). */
async function boxes(fragment, { parts, strokes, ink } = {}) {
  return page.evaluate(({ fragment, INK, PAPER, parts, strokes, ink }) => {
    document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><g id="it">${fragment}</g></svg>`;
    const svg = document.querySelector("svg");
    const out = [];
    const sel = parts ? parts.map((p) => `[data-part="${p}"]`).join(",") : "path,circle,ellipse,rect,polygon";
    for (const el of svg.querySelectorAll(sel)) {
      if (el.closest("defs,clipPath,pattern,mask,linearGradient,radialGradient")) continue;
      if (!parts) {
        const cs = getComputedStyle(el);
        const colored = (c) => c && c !== "none" && c !== "rgb(0, 0, 0)" && c !== PAPER && (ink || c !== INK);
        const filled = colored(cs.fill) && Number(cs.fillOpacity) * Number(cs.opacity) >= 0.15;
        const stroked = strokes && colored(cs.stroke) && Number(cs.strokeOpacity) * Number(cs.opacity) >= 0.15;
        if (!filled && !stroked) continue;
      }
      const b = el.getBBox();
      if (b.width * b.height < 1 && !(strokes && b.width + b.height >= 1)) continue;
      const m = el.getCTM();
      const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      out.push({ x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
    }
    return out;
  }, { fragment, INK, PAPER, parts, strokes, ink });
}
/* For a piece of fur (sideburns): the share of its own filled area that
   lies on the head's ink or paper, as drawn, rather than on hair of
   another color (the orangutans' warm hair) or off the head. */
async function onInkShare(headSvg, fragment) {
  return page.evaluate(({ headSvg, fragment, INK, PAPER }) => {
    document.body.style.margin = "0";
    document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" style="display:block">${headSvg}<g id="it">${fragment}</g></svg>`;
    const svg = document.querySelector("svg"), it = svg.querySelector("#it");
    const shapes = [...it.querySelectorAll("path,circle,ellipse,rect,polygon")].filter((el) => !el.closest("defs,clipPath,pattern,mask") && getComputedStyle(el).fill === INK);
    let total = 0, good = 0, X0 = 512, Y0 = 512, X1 = 0, Y1 = 0;
    for (const el of shapes) {
      const b = el.getBBox(), m = el.getScreenCTM();
      for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
        const p = new DOMPoint(x, y).matrixTransform(m);
        X0 = Math.min(X0, p.x); Y0 = Math.min(Y0, p.y); X1 = Math.max(X1, p.x); Y1 = Math.max(Y1, p.y);
      }
    }
    for (let y = Math.max(0, Y0); y <= Math.min(511, Y1); y += 1.5) for (let x = Math.max(0, X0); x <= Math.min(511, X1); x += 1.5) {
      if (!shapes.some((el) => { const m = el.getScreenCTM().inverse(); const p = new DOMPoint(x, y).matrixTransform(m); return el.isPointInFill(p); })) continue;
      total++;
      it.style.display = "none";
      const under = document.elementsFromPoint(x, y).find((el) => el instanceof SVGGeometryElement);
      it.style.display = "";
      const fill = under ? getComputedStyle(under).fill : "none";
      if (fill === INK || fill === PAPER) good++;
    }
    return total ? good / total : 0;
  }, { headSvg, fragment, INK, PAPER });
}
const union = (list) => list.length ? list.reduce((a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) })) : null;
const touches = (a, b, pad = PAD) => a && b && a.x0 <= b.x1 + pad && b.x0 - pad <= a.x1 && a.y0 <= b.y1 + pad && b.y0 - pad <= a.y1;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const box = (b) => b ? `(${r2(b.x0)}, ${r2(b.y0)}) to (${r2(b.x1)}, ${r2(b.y1)})` : "none";

/* Each head's eyes, ear, mouth and face, from the picture code. */
const heads = {};
for (const who of WHO) {
  const svg = markSvg({ who, size: 512, cut: "head" }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const art = CHARACTER_ART[who];
  let near, far;
  if (art && art.eyes) {
    [near, far] = art.eyes.map((e) => [e.cx, e.cy]);
  } else {
    /* A gorilla's two eyes (the mark's, L2): its eye, and the second eye
       left of it (eye-far). */
    const [eye] = await boxes(svg, { parts: ["eye"] });
    const [second] = await boxes(svg, { parts: ["eye-far"] });
    if (!eye || !second) throw new Error(`${who}: no eyes to measure`);
    far = [(eye.x0 + eye.x1) / 2, (eye.y0 + eye.y1) / 2];
    near = [(second.x0 + second.x1) / 2, (second.y0 + second.y1) / 2];
  }
  let ear = union(await boxes(svg, { parts: ["ear", "ear-inner"] }));
  if (!ear) {
    /* No ear shows (the orangutans): where it would be, from the art's head. */
    const e = artAnchors(ART_HEAD[who]).ear, x = e.x * 4.5 + 40.5, y = e.y * 4.5 + 40;
    ear = { x0: x - 6, y0: y - 8, x1: x + 6, y1: y + 8 };
  }
  const mouth = union(await boxes(svg, { parts: ["smile", "lip"] }));
  const face = union(await boxes(svg, { parts: ["brow", "cheek", "muzzle", "mask", "skin"] }));
  if (!mouth || !face) throw new Error(`${who}: no mouth or face parts to measure`);
  /* The head's own outline: every shape of the head picture, in ink. */
  const whole = union(await boxes(svg, { ink: true }));
  heads[who] = { near, far, ear, mouth, face, whole, svg };
  if (measure) console.log(`${who}: near eye (${near.map(r2).join(", ")}), far eye (${far.map(r2).join(", ")}), ear ${box(ear)}, mouth ${box(mouth)}, face ${box(face)}`);
}

function judge(rule, shapes, h) {
  if (rule === "eyes") {
    /* The lenses: the largest shape, and the next largest that is at least
       a sixth its size and centered apart from it. Lenses may overlap on a
       small face, so shapes are taken one by one, not merged. */
    const all = (shapes.map((b) => ({ ...b, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, area: (b.x1 - b.x0) * (b.y1 - b.y0) }))).sort((a, b) => b.area - a.area);
    const second = all.slice(1).find((b) => b.area >= all[0].area / 6 && dist([b.cx, b.cy], [all[0].cx, all[0].cy]) > 4);
    const g = (all.length ? [all[0], ...(second ? [second] : [])] : []).sort((a, b) => a.cx - b.cx);
    if (!g.length) return "nothing drawn";
    if (g.length === 2) {
      const dn = dist([g[0].cx, g[0].cy], h.near), df = dist([g[1].cx, g[1].cy], h.far);
      return dn > TOL || df > TOL ? `near lens at (${r2(g[0].cx)}, ${r2(g[0].cy)}), ${r2(dn)} from the near eye (${h.near.map(r2).join(", ")}); far lens at (${r2(g[1].cx)}, ${r2(g[1].cy)}), ${r2(df)} from the far eye (${h.far.map(r2).join(", ")})` : "";
    }
    /* One lens, a monocle: on the left eye as you see it, the second
       eye (the owner, November 28, 2026). */
    const d = dist([g[0].cx, g[0].cy], h.near);
    return d > TOL ? `centered at (${r2(g[0].cx)}, ${r2(g[0].cy)}), ${r2(d)} from the left eye (${h.near.map(r2).join(", ")})` : "";
  }
  const u = union(shapes);
  if (!u) return "nothing drawn";
  const cx = (u.x0 + u.x1) / 2, cy = (u.y0 + u.y1) / 2, M = h.mouth;
  if (rule === "ear") return !h.ear ? "this head has no ear to wear it on; leave it out of fits" : touches(u, h.ear) ? "" : `drawn at ${box(u)}, off the ear ${box(h.ear)}`;
  if (rule === "mouth") return touches(u, M) ? "" : `drawn at ${box(u)}, off the mouth ${box(M)}`;
  if (rule === "mustache") return touches(u, M) && cx >= M.x0 && cx <= M.x1 && cy <= (M.y0 + M.y1) / 2 ? "" : `drawn at ${box(u)}, not over the mouth ${box(M)}`;
  if (rule === "beard") return touches(u, M) && cx >= M.x0 - PAD && cx <= M.x1 + PAD && cy >= M.y0 ? "" : `drawn at ${box(u)}, not on the chin under the mouth ${box(M)}`;
  if (rule === "hat") {
    const W = h.whole, eyeY = Math.min(h.near[1], h.far[1]);
    return touches(u, W) && u.y0 <= eyeY - CROWN && cx >= W.x0 && cx <= W.x1 && cy < eyeY ? "" : `drawn at ${box(u)}, not on the head ${box(W)} above the eyes (y ${r2(eyeY)})`;
  }
  if (rule === "jaw") {
    const share = h.inkShare;
    return share >= JAW_SHARE ? "" : `drawn at ${box(u)}; only ${Math.round(share * 100)}% of it lies on the head's own ink or paper, the rest on hair of another color or off the head`;
  }
  return `no rule "${rule}"`;
}

const fails = [];
let checked = 0;
for (const it of items) {
  for (const who of WHO) {
    if (it.fits && !it.fits.includes(who)) continue;
    checked++;
    /* Glasses drawn with marked lenses (art/phase1/items.mjs, data-lens)
       are measured by their lenses, whatever their color. */
    const frag = placed(it.art, who, "c");
    const shapes = it.rule === "eyes" && /data-lens/.test(frag)
      ? await boxes(frag.replace(/data-lens=""/g, 'data-part="lens"'), { parts: ["lens"] })
      : await boxes(frag, { strokes: it.rule !== "eyes", ink: ["mustache", "beard", "jaw", "hat"].includes(it.rule) });
    const h = it.rule === "jaw" ? { ...heads[who], inkShare: await onInkShare(heads[who].svg, placed(it.art, who, "c")) } : heads[who];
    const msg = judge(it.rule, shapes, h);
    const tag = `${it.id} on ${who}`;
    if (msg) fails.push(`${tag}: ${msg}`); else if (verbose) console.log(`ok  ${tag}`);
  }
}
await browser.close();

if (fails.length) {
  console.log(`depot-fit: ${fails.length} of ${checked} placements are off the eyes, ear, mouth, face or head:\n  ` + fails.join("\n  "));
  console.log("Draw the item for that head (byWho in scripts/depot-art.mjs), or leave the head out of its fits.");
  process.exit(1);
}
console.log(`depot-fit: ${checked} placements of ${items.length} items on the eyes, ear, mouth, jaw and head, every one where it belongs.`);
