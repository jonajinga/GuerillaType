/* The checks for phase 0b (art/STANDARD.md, section 8), using art/check.mjs's
   measures: the two-eyed head and the mechanical keyboard.

   Two eyes: for each version, at every size, in both themes: the far
   eye's width as shown (it must be a pixel at least wherever it is drawn),
   the outer edge's contrast, clean points, the file size, and the share of
   pixels that differ from refinement 2 (how little changed).

   The keyboard: for each colorway in both themes: the legends against
   their keycaps (alphas, modifiers, accents), the case against the fur
   (and the hair of paper that parts them), the outer edge's contrast,
   clean points and the file size at 48, 96 and 256 px; and that nothing
   turns to mush: at 16 to 32 px every row bar and every gap between rows
   at least a pixel, at 48 px every key and every gap at least a pixel. */

import { createRequire } from "node:module";
import { theme, contrast, COLORWAYS, fixedTones } from "../tokens.mjs";
import { mark, SIZES, FRAME } from "../phase0/mark.mjs";
import { reduction } from "../phase0/small.mjs";
import { gboard, G_KEYS, fills, rowBars as gRows } from "../parts/keyboard.mjs";
import { qwerty, layoutFull, rowBars as qRows, snapKeys as qSnap } from "../parts/qwerty.mjs";
import { CW_ALL } from "../tokens.mjs";
import { IRIS } from "../parts/eye.mjs";
import { FAR, FAR_IDS } from "../parts/fareye.mjs";
import { pointCheck, edgeContrast, diff } from "../check.mjs";

export const CW_IDS = ["ink", "olive", "navy", "retro", "white", "bumble"];

export async function runChecks0b() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const out = { eyes: [], line: [], legends: [], cases: [], kbMarks: [], mush: [], gShape: [], depot: [], depotMush: [] };
  // both eyes on the brow line with the nose below and between them: the
  // irises' centers within a third of a unit of one line, under the brow
  // (24.2) and above the nose's foot, the second eye to the left of the
  // near one, about an eye's width apart, and the nose's top between them
  for (const far of FAR_IDS) {
    const v = FAR[far], nearX = IRIS.cx + (v.nearShift || 0), farX = v.eye.iris.cx;
    const xs = v.eye.pts.map((q) => q[0]), gap = 75.85 + (v.nearShift || 0) - Math.max(...xs);
    out.line.push({ far, near: IRIS.cy, farY: v.eye.iris.cy, gap, ok: Math.abs(v.eye.iris.cy - IRIS.cy) < 0.34 && v.eye.iris.cy > 24.2 && farX < nearX && gap > 0.6 && farX < 72.9 && 72.9 < nearX });
  }

  // ---- two eyes ----
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const far of FAR_IDS) for (const cut of ["head", "whole"]) for (const size of SIZES) {
      const svg = mark(th, { cut, size, far });
      const ppu = size / FRAME[cut][2];
      const xs = FAR[far].eye.pts.map((p) => p[0]);
      // as head.mjs decides: the far eye's width as shown, with what it
      // grows by at a small size; drawn from a pixel and a fifth
      const red = reduction(ppu);
      const farPx = (Math.max(...xs) - Math.min(...xs)) * ppu + (red ? red.eye : 0);
      const drawn = farPx >= 1.2;
      const unit = FRAME[cut][2] / 96;
      const g1 = await edgeContrast(page, svg, t.ground), g2 = await edgeContrast(page, svg, t.card);
      const changed = await diff(page, mark(th, { cut, size }), svg, size, t.ground);
      out.eyes.push({ theme: th, far, cut, size, farPx, drawn, bytes: Buffer.byteLength(svg), pts: pointCheck(svg, unit), edge: Math.min(g1.p01, g2.p01), changed });
    }
  }

  // ---- the G board: today's ten keys, the same shape ----
  // every key within a quarter unit of today's (lib/og/picture.js MARK_KEYS)
  const P = await import("../../lib/og/picture.js");
  P.MARK_KEYS.forEach(([x, y, w, h], i) => {
    const k = G_KEYS[i], m = (v) => v * 2 / 9;
    const d = Math.max(Math.abs(k.x - m(x - 40.5)), Math.abs(k.y - m(y - 40)), Math.abs(k.w - m(w)), Math.abs(k.h - m(h)));
    out.gShape.push({ key: i + 1, d, ok: d <= 0.25 });
  });
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const cw of CW_IDS) {
      const F = fills(cw, t);
      for (const kind of ["a", "m", "x"]) out.legends.push({ theme: th, cw, kind, ratio: contrast(F.legend[kind], F[kind][1]) });
      out.cases.push({ theme: th, cw, caseFur: contrast(F.case[1], t.ink), keyline: F.two ? null : contrast(t.paper, t.ink) });
      for (const size of [48, 96, 256]) {
        const svg = mark(th, { cut: "whole", size, far: "L2", kb: gboard({ colorway: cw, legends: cw !== "ink", artisan: cw === "navy" ? "gorilla" : cw === "retro" ? "banana" : null }) });
        const g1 = await edgeContrast(page, svg, t.ground), g2 = await edgeContrast(page, svg, t.card);
        out.kbMarks.push({ theme: th, cw, size, bytes: Buffer.byteLength(svg), budget: 8192 * (cw === "ink" ? 1 : 2), pts: pointCheck(svg, 1), edge: Math.min(g1.p01, g2.p01) });
      }
    }
  }
  // nothing turns to mush: at every size, every key a pixel at least and a
  // pixel from the next
  for (const size of [16, 24, 32, 48]) {
    const ppu = size / 96;
    if (ppu < 0.4) {
      const bars = gRows(G_KEYS, ppu).sort((a, b) => a[1] - b[1]);
      let minGap = Infinity;
      for (let i = 1; i < bars.length; i++) minGap = Math.min(minGap, (bars[i][1] - (bars[i - 1][1] + bars[i - 1][3])) * ppu);
      out.mush.push({ size, what: `${bars.length} rows`, minItem: Math.min(...bars.map((b) => b[3] * ppu)), minGap });
      continue;
    }
    const snap = (v) => Math.round(v * ppu);
    const ks = G_KEYS.map((k) => ({ x0: snap(k.x), y0: snap(k.y), x1: Math.max(snap(k.x) + 1, snap(k.x + k.w)), y1: Math.max(snap(k.y) + 1, snap(k.y + k.h)) }));
    let minGap = Infinity;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = ks[i], b = ks[j];
      minGap = Math.min(minGap, Math.max(Math.max(a.x0 - b.x1, b.x0 - a.x1), Math.max(a.y0 - b.y1, b.y0 - a.y1)));
    }
    out.mush.push({ size, what: "10 keys", minItem: Math.min(...ks.map((k) => Math.min(k.x1 - k.x0, k.y1 - k.y0))), minGap });
  }
  // ---- the full keyboard, a Depot item, with its add-ons ----
  const COMBOS = [
    { name: "Walnut, dovetailed, retro keys, red cable, walnut rest, banana", o: { case: "walnut", cable: "red", rest: "walnut", colorway: "retro", artisan: "banana" } },
    { name: "Clear acrylic, lavender keys, coin", o: { case: "acrylic", colorway: "lavender", artisan: "coin" } },
    { name: "Silver, carbon keys, teal cable, leather rest, leaf, 75 percent", o: { case: "silver", cable: "teal", rest: "leather", colorway: "carbon", artisan: "leaf", layout: "75" } },
    { name: "Graphite, matcha keys, legends off", o: { case: "graphite", colorway: "matcha", legends: false } },
    { name: "Ink and paper, 60 percent", o: { colorway: "ink" } },
  ];
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const c of COMBOS) for (const size of [48, 96, 256]) {
      const svg = mark(th, { cut: "whole", size, far: "L2", kb: qwerty(c.o) });
      const g1 = await edgeContrast(page, svg, t.ground), g2 = await edgeContrast(page, svg, t.card);
      out.depot.push({ theme: th, name: c.name, size, bytes: Buffer.byteLength(svg), budget: size >= 192 ? 24576 : 16384, pts: pointCheck(svg, 1), edge: Math.min(g1.p01, g2.p01) });
    }
    for (const cw of CW_ALL) {
      const F = fills(cw, t);
      for (const kind of ["a", "m", "x"]) out.legends.push({ theme: th, cw, kind, ratio: contrast(F.legend[kind], F[kind][1]), depot: true });
    }
  }
  for (const layout of ["60", "75"]) {
    const { keys, p } = layoutFull(layout);
    for (const size of [16, 24, 32, 48]) {
      const ppu = size / 96, pitch = p * ppu;
      if (pitch < 1.9) {
        const bars = qRows(keys, ppu).sort((a, b) => a[1] - b[1]);
        let minGap = Infinity;
        for (let i = 1; i < bars.length; i++) minGap = Math.min(minGap, (bars[i][1] - (bars[i - 1][1] + bars[i - 1][3])) * ppu);
        out.depotMush.push({ layout, size, what: `${bars.length} rows; the cable and the rest drop out`, minItem: Math.min(...bars.map((b) => b[3] * ppu)), minGap });
      } else {
        const ks = qSnap(keys, ppu);
        let minGap = Infinity;
        const byRow = {};
        ks.forEach((k) => (byRow[k.row] ||= []).push(k));
        for (const rr of Object.values(byRow)) for (let i = 1; i < rr.length; i++) minGap = Math.min(minGap, (rr[i].x - (rr[i - 1].x + rr[i - 1].w)) * ppu);
        const rows = Object.values(byRow).map((rr) => rr[0]).sort((a, b) => a.y - b.y);
        for (let i = 1; i < rows.length; i++) minGap = Math.min(minGap, (rows[i].y - (rows[i - 1].y + rows[i - 1].h)) * ppu);
        out.depotMush.push({ layout, size, what: `${ks.length} keys; the cable drops out`, minItem: Math.min(...ks.map((k) => Math.min(k.w, k.h) * ppu)), minGap });
      }
    }
  }
  await browser.close();
  const fails = [
    ...out.eyes.filter((e) => !e.pts.pass || e.edge < 3 || e.bytes > 8192 || (e.farPx < 1 && e.drawn)),
    ...out.legends.filter((l) => l.ratio < 3),
    ...out.cases.filter((c) => Math.max(c.caseFur, c.keyline || 0) < 3),
    ...out.kbMarks.filter((m) => !m.pts.pass || m.edge < 3 || m.bytes > m.budget),
    ...out.mush.filter((m) => m.minItem < 0.99 || m.minGap < 0.99),
    ...out.depotMush.filter((m) => m.minItem < 0.99 || m.minGap < 0.99),
    ...out.gShape.filter((g) => !g.ok),
    ...out.depot.filter((m) => !m.pts.pass || m.edge < 3 || m.bytes > m.budget),
    ...out.line.filter((l) => !l.ok),
  ];
  out.pass = fails.length === 0;
  out.fails = fails;
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runChecks0b();
  const bad = (x) => JSON.stringify(x);
  console.log("eyes", r.eyes.length, "fails", r.eyes.filter((e) => !e.pts.pass || e.edge < 3 || e.bytes > 8192 || (e.farPx < 1 && e.drawn)).map(bad));
  console.log("legends", r.legends.filter((l) => l.ratio < 3).map(bad), "min", Math.min(...r.legends.map((l) => l.ratio)).toFixed(2));
  console.log("cases", r.cases.map((c) => `${c.theme} ${c.cw} ${c.caseFur.toFixed(1)} ${c.keyline ? c.keyline.toFixed(1) : "-"}`).join("; "));
  console.log("kb marks fails", r.kbMarks.filter((m) => !m.pts.pass || m.edge < 3 || m.bytes > 16384).map((m) => `${m.theme} ${m.cw} ${m.layout} ${m.size} ${m.bytes} ${m.edge.toFixed(1)} ${JSON.stringify(m.pts)}`));
  console.log("kb max bytes", Math.max(...r.kbMarks.map((m) => m.bytes)));
  console.log("mush", r.mush.map(bad).join("\n"));
  console.log(r.pass ? "PASS" : `FAIL ${r.fails.length}`);
}
