/* The standard's checks (art/STANDARD.md, section 8) for phase 6, run by
   art/check.mjs:

   Torso, every garment on all ten heads (the round picture, 192 px):
     fit       the eyes and the mouth exactly as they are; nothing of the
               garment outside the character's own body; and the garment
               shows (it is not cut away to nothing on any head)
   The ten whole figures (figures.mjs), alone and wearing every garment:
   the same measures, and the fit (each character's eyes and mouth as they
   are, to two pixels of antialiasing at 192 px). The body always holds the
   G board (the owner, November 28, 2026); the full keyboards are checked
   with their own views (art/keyboards/check.mjs).
   Torso on the whole figure (48, 96 and 256 px, both themes):
     size      under 16 KB (a character's budget), 24 KB from 192 px
     points    clean points on the 96 grid
     grays     no gray but an item's own named colors
     edge      3:1 against the page and a card
     G board   in every garment on all ten: the bar's cloth inside the
               case outline, only cloth along the neckline to the head, and
               along the back from the shoulder to the skull (the mark's
               new nape) no gap under it and no cloth above it
     legends   every keycap set's letters 3:1 against their keys */

import { readFileSync } from "node:fs";
import { theme, contrast, GROUNDS, COLORWAYS, CASES, CABLES, RESTS, fixedTones, mix } from "../tokens.mjs";
import { HEAD_IDS } from "../depot/items1/kit.mjs";
import { anchors } from "../phase1/heads.mjs";
import { GARMENTS, headWith, bodyOf, NECK } from "./torso.mjs";
import { KEYBOARD, TORSO, configOf } from "./items.mjs";
import { qwerty, fills, layoutFull, rectInside, snapKeys, rowBars, fitKeys, fitBars } from "../parts/qwerty.mjs";
import { figure, MATCH, G_OUT } from "./figures.mjs";
import { CASE } from "../parts/keyboard.mjs";
import { NAPE } from "../parts/head.mjs";
import { HEADS } from "../phase1/head-points.mjs";
import { CATALOG } from "../phase1/heads.mjs";
import { path as gpath } from "../parts/geom.mjs";

const VB = [46.5, 6.4, 39.2];
/* the keyboard's own colors, which may be near gray (a keycap set, a metal) */
const KB_BASE = [...JSON.stringify([COLORWAYS, CASES, CABLES, RESTS]).matchAll(/#[0-9A-Fa-f]{6}/g), ...readFileSync(new URL("../parts/qwerty.mjs", import.meta.url), "utf8").matchAll(/#[0-9A-Fa-f]{6}/g)].map((m) => m[0].toUpperCase());
// and the tones qwerty.mjs makes from them (fixedTones, the metal's lit edge)
const KB_COLORS = new Set([...KB_BASE, ...KB_BASE.flatMap((c) => [...fixedTones(c), mix(c, "#FFFFFF", 0.55)].map((x) => x.toUpperCase()))]);
const neutral = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(...v), mn = Math.min(...v), l = (mx + mn) / 2; if (mx === mn) return true; return (mx - mn) / (1 - Math.abs(2 * l - 1)) < 0.1; };
const grays = (svg, th, allowKb) => { const t = theme(th); return [...new Set([...svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase()))].filter((c) => neutral(c) && c !== t.ink.toUpperCase() && c !== t.paper.toUpperCase() && !(allowKb && KB_COLORS.has(c))); };

export async function runSlotChecks(page, { pointCheck, edgeContrast }) {
  const out = { fit: [], pictures: [], legends: [] };
  const shot = async (svg, bg = "#fff") => { await page.setContent(`<body style="margin:0;background:${bg}"><div id="x" style="display:inline-block;line-height:0">${svg}</div></body>`); return (await page.locator("#x").screenshot()).toString("base64"); };
  const px = 192, k = px / VB[2], X = (x) => (x - VB[0]) * k, Y = (y) => (y - VB[1]) * k;
  for (const who of HEAD_IDS) {
    const A = anchors(who);
    const boxes = [[A.R.cx - A.R.w / 2 - 0.6, A.R.cy - 1.6, A.R.cx + A.R.w / 2 + 0.6, A.R.cy + 1.6], [A.L.cx - A.L.w / 2 - 0.6, A.L.cy - 1.6, A.L.cx + A.L.w / 2 + 0.6, A.L.cy + 1.6], [A.mouth.x - 6, A.mouth.y - 3, A.mouth.x + 4, A.mouth.y + 3]].map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)]);
    const base = await shot(headWith(who, "light", px, null));
    const mask = await shot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.join(" ")} ${VB[2]}" width="${px}" height="${px}"><path d="${bodyOf(who)}" fill="#000" stroke="#000" stroke-width=".6"/></svg>`);
    for (const key of Object.keys(GARMENTS)) {
      const r = await page.evaluate(async ([a, b, m, boxes]) => {
        const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
        const A = await load(a), B = await load(b), M = await load(m), W = A.width;
        let changed = 0, outside = 0;
        const box = boxes.map(() => 0);
        for (let y = 0; y < A.height; y++) for (let x = 0; x < W; x++) {
          const o = (y * W + x) * 4, d = Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]);
          if (d <= 24) continue;
          changed++;
          if (M.data[o] > 250) outside++;
          boxes.forEach(([x0, y0, x1, y1], i) => { if (x >= x0 && x <= x1 && y >= y0 && y <= y1) box[i]++; });
        }
        return { changed, outside, box };
      }, [base, await shot(headWith(who, "light", px, key)), mask, boxes]);
      const pass = r.box.every((n) => n === 0) && r.outside === 0 && r.changed >= 40;
      out.fit.push({ who, key, ...r, pass });
    }
  }
  // the whole figure: every garment, every keyboard item
  // (the body always holds the G board: the full keyboard shows elsewhere, art/keyboards)
  const whole = TORSO.map((it) => ({ id: it.id, make: (th, size) => figure("gorilla", th, size, { garment: it.key }) }));
  for (const w of whole) for (const th of ["light", "dark"]) {
    const row = { id: w.id, th, fails: [], bytes: 0, edge: null };
    for (const size of [48, 96, 256]) {
      const svg = w.make(th, size);
      row.bytes = Math.max(row.bytes, svg.length);
      // a character's 16 KB; a whole figure wearing a garment 24 KB from 192 px
      const budget = size >= 192 ? 24576 : 16384;
      if (svg.length > budget) row.fails.push(`size ${size}px ${svg.length}`);
      const pts = pointCheck(svg, 1);
      if (!pts.pass) row.fails.push(`points ${size}px close ${pts.close} zero ${pts.zero} open ${pts.open}`);
      const g = grays(svg, th, w.kb);
      if (g.length) row.fails.push(`grays ${g.join(" ")}`);
    }
    const big = w.make(th, 256).replace(/viewBox="0 0 96 96"/, 'viewBox="-4 -4 104 104"');
    const a = await edgeContrast(page, big, GROUNDS[th].page, 1, 128), b = await edgeContrast(page, big, GROUNDS[th].card, 1, 128);
    row.edge = Math.min(a.p02, b.p02);
    if (!(row.edge >= 3)) row.fails.push(`edge ${row.edge.toFixed(2)}`);
    row.pass = row.fails.length === 0;
    out.pictures.push(row);
  }
  // the ten whole figures (figures.mjs): each alone at 48, 96 and 256 px,
  // and every keyboard item and garment on each of them at 256 px
  out.figures = []; out.figFit = [];
  for (const who of HEAD_IDS) for (const th of ["light", "dark"]) {
    const row = { who, th, fails: [], bytes: 0 };
    for (const size of [48, 96, 256]) { const svg = figure(who, th, size); row.bytes = Math.max(row.bytes, svg.length); if (svg.length > 16384) row.fails.push(`size ${size} ${svg.length}`); const pts = pointCheck(svg, 1); if (!pts.pass) row.fails.push(`points ${size}`); const g = grays(svg, th, false); if (g.length) row.fails.push(`grays ${g.join(" ")}`); }
    for (const it of TORSO.map((g) => ({ id: g.id, o: { garment: g.key } }))) {
      const svg = figure(who, th, 256, it.o);
      if (svg.length > 24576) row.fails.push(`${it.id} size ${svg.length}`);
      const pts = pointCheck(svg, 1); if (!pts.pass) row.fails.push(`${it.id} points`);
      const g = grays(svg, th, it.kb); if (g.length) row.fails.push(`${it.id} grays ${g.join(" ")}`);
    }
    for (const [name, o] of [["G board", {}], ["field jacket", { garment: "jacket" }], ["parade jacket", { garment: "parade" }]]) {
      const big = figure(who, th, 256, o).replace(/viewBox="0 0 96 96"/, 'viewBox="-4 -4 104 104"');
      const a = await edgeContrast(page, big, GROUNDS[th].page, 1, 128), b = await edgeContrast(page, big, GROUNDS[th].card, 1, 128);
      const e = Math.min(a.p02, b.p02); row[`edge ${name}`] = e;
      if (!(e >= 3)) row.fails.push(`edge ${name} ${e.toFixed(2)}`);
    }
    row.pass = row.fails.length === 0;
    out.figures.push(row);
  }
  // the fit on the whole figure: a keyboard or a garment leaves each character's eyes and mouth as they are
  { const fx = 192 / 96;
    for (const who of HEAD_IDS) {
      const A = anchors(who);
      const boxes = [[A.R.cx - A.R.w / 2 - 0.6, A.R.cy - 1.6, A.R.cx + A.R.w / 2 + 0.6, A.R.cy + 1.6], [A.L.cx - A.L.w / 2 - 0.6, A.L.cy - 1.6, A.L.cx + A.L.w / 2 + 0.6, A.L.cy + 1.6], [A.mouth.x - 6, A.mouth.y - 3, A.mouth.x + 4, A.mouth.y + 3]].map((b) => b.map((v) => v * fx));
      const base = await shot(figure(who, "light", 192));
      for (const it of TORSO.map((g) => ({ id: g.id, o: { garment: g.key } }))) {
        const box = await page.evaluate(async ([a, b, boxes]) => {
          const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
          const A = await load(a), B = await load(b), W = A.width;
          return boxes.map(([x0, y0, x1, y1]) => { let n = 0; for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) { const o = (y * W + x) * 4; if (Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]) > 24) n++; } return n; });
        }, [base, await shot(figure(who, "light", 192, it.o)), boxes]);
        // two pixels at most: the antialiasing of a curve drawn again in another order, never a covered eye
        out.figFit.push({ who, id: it.id, box, pass: box.every((n) => n <= 2) });
      }
    }
  }
  // the G board in a garment (the owner, November 28, 2026: "For the G keyboard can't we blend that?"),
  // every garment on all ten figures, both themes, 48 to 256 px:
  //   bar   the G's bar is a cut into the case: its cloth (drawn in a marker color here) never
  //         shows outside the case outline, and the cut case lies inside the bare case
  //   neck  along the neckline, from the nape to under the chin, the collar meets the head: every
  //         point on it and just below it inside the body is cloth, never the body's paper or fur,
  //         unless the head's own face is drawn there
  out.gblend = await gBoardChecks(page);
  // the legends of every keycap set, in both themes
  for (const cw of Object.keys(COLORWAYS)) for (const th of ["light", "dark"]) {
    const F = fills(cw, theme(th));
    for (const kind of ["a", "m", "x"]) { const r = contrast(F.legend[kind], F[kind][1]); out.legends.push({ cw, th, kind, ratio: r, pass: r >= 3 }); }
  }
  out.fails = [...out.fit.filter((x) => !x.pass), ...out.pictures.filter((x) => !x.pass), ...out.legends.filter((x) => !x.pass), ...out.figures.filter((x) => !x.pass), ...out.figFit.filter((x) => !x.pass), ...out.gblend.filter((x) => !x.pass)];
  out.pass = out.fails.length === 0;
  return out;
}

/* The G board in a garment (see runSlotChecks); exported so it can run alone. */
export async function gBoardChecks(page, { who: WHO = HEAD_IDS, sizes = [48, 96, 192, 256] } = {}) {
  const out = { gblend: [] };
  const shot = async (svg, bg = "#fff") => { await page.setContent(`<body style="margin:0;background:${bg}"><div id="x" style="display:inline-block;line-height:0">${svg}</div></body>`); return (await page.locator("#x").screenshot()).toString("base64"); };
  { const shotT = async (svg) => { await page.setContent(`<body style="margin:0;background:transparent"><div id="x" style="display:inline-block;line-height:0">${svg}</div></body>`); return (await page.locator("#x").screenshot({ omitBackground: true })).toString("base64"); };
    const mask = (d, size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="${size}" height="${size}"><path d="${d}" fill="#000"/></svg>`;
    const caseD = gpath(CASE);
    for (const size of sizes) {
      const caseShot = await shotT(mask(caseD, size)), outShot = await shotT(mask(gpath(G_OUT), size));
      const outside = await page.evaluate(async ([a, b]) => { const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; const A = await load(a), B = await load(b); let n = 0; for (let k = 3; k < A.length; k += 4) if (B[k] > 128 && A[k] < 64) n++; return n; }, [caseShot, outShot]);
      for (const who of WHO) for (const g of TORSO) for (const th of ["light", "dark"]) {
        const fails = [];
        if (outside) fails.push(`cut case ${outside} px outside`);
        const svg = figure(who, th, size, { garment: g.key });
        const marked = svg.replace(/<path[^>]*data-cut="1"[^>]*\/>/, (m) => m.replace(/ (fill|class|style)="[^"]*"/g, "").replace("/>", ' fill="#FF00FF"/>'));
        if (marked === svg) fails.push("no cut drawn");
        const H = HEADS[CATALOG[who].src], face = H.face.filter((p) => p.cls === "paper").flatMap((p) => p.subs.map((q) => gpath(q))).join(" ");
        const fur = (svg.match(/<path id="fur[^"]*" d="([^"]+)"/) || [])[1] || "";
        const r = await page.evaluate(async ([fig, caseM, size, NECK, face, fur, ink, paper, caseD, NAPE]) => {
          const load = async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
          const F = await load(fig), M = await load(caseM), W = F.width, ppu = size / 96;
          let bar = 0;
          for (let k = 0; k < F.data.length; k += 4) { const [r, g, b] = [F.data[k], F.data[k + 1], F.data[k + 2]]; if (r > 200 && g < 90 && b > 200 && M.data[k + 3] < 64) bar++; }
          const ns = "http://www.w3.org/2000/svg", sv = document.createElementNS(ns, "svg"); document.body.appendChild(sv);
          const mk = (d, rule = "nonzero") => { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); p.setAttribute("fill-rule", rule); sv.appendChild(p); return p; };
          const neck = mk(NECK), faceP = mk(face || "M0,0"), furP = mk(fur, "evenodd"), caseP = mk(caseD), L = neck.getTotalLength();
          // the edges set aside: the body's ink edge and the face's ink rim (1.6 units), the case's edge (a pixel)
          const px = 96 / size; furP.setAttribute("stroke-width", 3.2 + 2 * px); faceP.setAttribute("stroke-width", 3.2 + 2 * px); caseP.setAttribute("stroke-width", 2 * Math.max(0.6, px));
          const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
          const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 40;
          const bad = [];
          for (let l = 0; l <= L; l += 0.25) {
            const q = neck.getPointAtLength(l);
            if (q.y < 36 || q.x > 72) continue;              // from the nape (where the head meets the back) to under the chin
            for (const dy of [0.35, 0.8]) {
              const pt = sv.createSVGPoint(); pt.x = q.x; pt.y = q.y + dy;
              // set aside: outside the body or on its ink edge, on the face or its ink rim, on the case or its edge (the case lies on the collar)
              if (!furP.isPointInFill(pt) || furP.isPointInStroke(pt) || faceP.isPointInFill(pt) || faceP.isPointInStroke(pt) || caseP.isPointInFill(pt) || caseP.isPointInStroke(pt)) continue;
              const x = Math.round(pt.x * ppu - 0.5), y = Math.round(pt.y * ppu - 0.5), o = (y * W + x) * 4, c = [F.data[o], F.data[o + 1], F.data[o + 2]];
              if (near(c, hex(paper)) || near(c, hex(ink))) bad.push([+pt.x.toFixed(1), +pt.y.toFixed(1)]);
            }
          }
          // the back, from the shoulder to the skull (art/parts/head.mjs NAPE): just under it the
          // body is never the page or paper (no gap between collar and head), and just above it,
          // where the head is not, only the page (no cloth above the back)
          const nape = [];
          const [a0, a1] = NAPE;
          for (let x = a0[0] + 1; x <= a1[0] - 1; x += 0.5) {
            const y = a0[1] + ((x - a0[0]) * (a1[1] - a0[1])) / (a1[0] - a0[0]);
            const px = (X, Y) => { const xx = Math.round(X * ppu - 0.5), yy = Math.round(Y * ppu - 0.5), o = (yy * W + xx) * 4; return [F.data[o], F.data[o + 1], F.data[o + 2]]; };
            const below = sv.createSVGPoint(); below.x = x; below.y = y + 1.2 + 96 / size;
            if (furP.isPointInFill(below) && !furP.isPointInStroke(below) && !caseP.isPointInFill(below) && !faceP.isPointInFill(below)) { const c = px(below.x, below.y); if (near(c, [255, 255, 255]) || near(c, hex(paper))) nape.push(["gap", +x.toFixed(1)]); }
            const above = sv.createSVGPoint(); above.x = x; above.y = y - 0.9 - 96 / size;
            if (x < 40 && !furP.isPointInFill(above) && !furP.isPointInStroke(above)) { const c = px(above.x, above.y); if (!near(c, [255, 255, 255])) nape.push(["above", +x.toFixed(1)]); }
          }
          sv.remove();
          return { bar, neck: bad, nape };
        }, [await shot(marked), caseShot, size, NECK, face, fur, theme(th).ink, theme(th).paper, caseD, [NAPE.from, NAPE.to]]);
        if (r.bar) fails.push(`bar ${r.bar} px outside the case`);
        if (r.nape.length) fails.push(`nape ${r.nape.length} at ${JSON.stringify(r.nape.slice(0, 3))}`);
        // at 48 px a pixel is two units: the face's own edge may fall on a sampled pixel
        if (r.neck.length) fails.push(`neck ${r.neck.length} at ${JSON.stringify(r.neck.slice(0, 3))}`);
        out.gblend.push({ who, garment: g.id, th, size, fails, pass: !fails.length });
      }
    }
  }
  return out.gblend;
}
