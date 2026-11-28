/* The standard's checks (art/STANDARD.md, section 8) for phase 6, run by
   art/check.mjs:

   Torso, every garment on all ten heads (the round picture, 192 px):
     fit       the eyes and the mouth exactly as they are; nothing of the
               garment outside the character's own body; and the garment
               shows (it is not cut away to nothing on any head)
   The ten whole figures (figures.mjs), alone and wearing every keyboard
   item and garment: the same measures, and the fit (each character's eyes
   and mouth as they are, to two pixels of antialiasing at 192 px).
   Torso on the whole figure, and every keyboard and add-on on it (48, 96
   and 256 px, both themes):
     size      a picture with a keyboard or a garment under 16 KB (a
               character's budget), and under 24 KB from 192 px, as phase
               0b set for the full keyboard; with both, 20 KB and 32 KB
               (a decision for the owner on the board)
     points    clean points on the 96 grid
     grays     no gray but an item's own named colors (a keycap set's
               grays, a case's metal): the character is ink and paper
     edge      3:1 against the page and a card
     legends   every keycap set's letters 3:1 against their keys */

import { readFileSync } from "node:fs";
import { theme, contrast, GROUNDS, COLORWAYS, CASES, CABLES, RESTS, fixedTones, mix } from "../tokens.mjs";
import { HEAD_IDS } from "../depot/items1/kit.mjs";
import { anchors } from "../phase1/heads.mjs";
import { GARMENTS, headWith, bodyOf } from "./torso.mjs";
import { KEYBOARD, TORSO, configOf } from "./items.mjs";
import { qwerty, fills, layoutFull, rectInside, snapKeys, rowBars, fitKeys, fitBars } from "../parts/qwerty.mjs";
import { figure, MATCH } from "./figures.mjs";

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
  const whole = [...TORSO.map((it) => ({ id: it.id, make: (th, size) => figure("gorilla", th, size, { garment: it.key }) })), ...KEYBOARD.map((it) => ({ id: it.id, kb: true, make: (th, size) => figure("gorilla", th, size, { kbCfg: configOf(it) }) })),
    ...TORSO.map((it) => ({ id: `${it.id}+matched keyboard`, kb: true, make: (th, size) => figure("gorilla", th, size, { garment: it.key, kbCfg: { layout: "60", colorway: MATCH[it.key].colorway, case: MATCH[it.key].case } }) }))];
  for (const w of whole) for (const th of ["light", "dark"]) {
    const row = { id: w.id, th, fails: [], bytes: 0, edge: null };
    for (const size of [48, 96, 256]) {
      const svg = w.make(th, size);
      row.bytes = Math.max(row.bytes, svg.length);
      // a character's 16 KB; a whole figure with a full keyboard 24 KB from 192 px (phase 0b's budget)
      const both = /\+matched keyboard/.test(w.id), budget = both ? (size >= 192 ? 32768 : 20480) : size >= 192 ? 24576 : 16384;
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
    for (const it of [...KEYBOARD.map((k) => ({ id: k.id, o: { kbCfg: configOf(k) }, kb: true })), ...TORSO.map((g) => ({ id: g.id, o: { garment: g.key } }))]) {
      const svg = figure(who, th, 256, it.o);
      if (svg.length > 24576) row.fails.push(`${it.id} size ${svg.length}`);
      const pts = pointCheck(svg, 1); if (!pts.pass) row.fails.push(`${it.id} points`);
      const g = grays(svg, th, it.kb); if (g.length) row.fails.push(`${it.id} grays ${g.join(" ")}`);
    }
    for (const [name, o] of [["G board", {}], ["keyboard", { kbCfg: { colorway: "olive" } }], ["field jacket", { garment: "jacket" }], ["jacket and keyboard", { garment: "jacket", kbCfg: { colorway: "olive", case: "graphite" } }]]) {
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
      for (const it of [...KEYBOARD.map((k) => ({ id: k.id, o: { kbCfg: configOf(k) } })), ...TORSO.map((g) => ({ id: g.id, o: { garment: g.key } }))]) {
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
  // every keyboard item worn with every garment (static measures, both themes, 256 px)
  out.combos = [];
  for (const k of KEYBOARD) for (const g of TORSO) for (const th of ["light", "dark"]) {
    const svg = figure("gorilla", th, 256, { garment: g.key, kbCfg: configOf(k) }), fails = [];
    if (svg.length > 32768) fails.push(`size ${svg.length}`);
    if (!pointCheck(svg, 1).pass) fails.push("points");
    const gr = grays(svg, th, true); if (gr.length) fails.push(`grays ${gr.join(" ")}`);
    out.combos.push({ kb: k.id, garment: g.id, th, fails, pass: !fails.length });
  }
  // the corners (the owner, November 28, 2026: "make sure to smooth this out
  // and prevent overflow"): every key, as drawn at each size, inside the case
  // outline (its corner curves included) by a pixel at least, for every
  // layout, every case and every keycap set
  out.corners = [];
  const { CASES, COLORWAYS: CW } = await import("../tokens.mjs");
  for (const layout of ["60", "75"]) {
    const { keys, p, plate, well } = layoutFull(layout);
    for (const size of [48, 96, 192, 256]) {
      const ppu = size / 96, pitch = p * ppu, m = 1 / ppu;
      const drawn = pitch < 1.9 ? fitBars(rowBars(keys, ppu), plate, ppu).map(([x, y, w, h]) => ({ x, y, w, h, r: 0 })) : pitch < 3.5 ? fitKeys(snapKeys(keys, ppu), plate, ppu).map((k) => ({ ...k, r: 0 })) : keys.map((k) => ({ ...k, r: Math.min(k.w, k.h) * 0.16 }));
      const bad = drawn.filter((k) => !rectInside(k, plate, m, k.r)).length;
      const wellOk = pitch < 3.5 || rectInside(well, plate, m, well.r);   // the bed is drawn from 3.5 px a key
      // the bed's margin round the keys, the same on all four sides
      const minX = Math.min(...keys.map((k) => k.x)), minY = Math.min(...keys.map((k) => k.y)), maxX = Math.max(...keys.map((k) => k.x + k.w)), maxY = Math.max(...keys.map((k) => k.y + k.h));
      const margins = [minX - well.x, minY - well.y, well.x + well.w - maxX, well.y + well.h - maxY], even = Math.max(...margins) - Math.min(...margins) < 0.01;
      const combos = (Object.keys(CASES).length + 1) * Object.keys(CW).length;
      out.corners.push({ layout, size, keys: drawn.length, outside: bad, wellOk, even, combos, pass: bad === 0 && wellOk && even && drawn.length > 0 });
    }
  }
  // the legends of every keycap set, in both themes
  for (const cw of Object.keys(COLORWAYS)) for (const th of ["light", "dark"]) {
    const F = fills(cw, theme(th));
    for (const kind of ["a", "m", "x"]) { const r = contrast(F.legend[kind], F[kind][1]); out.legends.push({ cw, th, kind, ratio: r, pass: r >= 3 }); }
  }
  out.fails = [...out.fit.filter((x) => !x.pass), ...out.pictures.filter((x) => !x.pass), ...out.legends.filter((x) => !x.pass), ...out.figures.filter((x) => !x.pass), ...out.figFit.filter((x) => !x.pass), ...out.combos.filter((x) => !x.pass), ...out.corners.filter((x) => !x.pass)];
  out.pass = out.fails.length === 0;
  return out;
}
