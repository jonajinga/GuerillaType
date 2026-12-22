/* How each hat and monocle sits on each head, measured from the drawings
   (the owner, November 28, 2026: the monocle on the left eye as you see
   it, the second eye; every hat "seated on the crown", never over the brow
   or the eyes, never floating; the party hat was "way too low").

   Each head is drawn alone and each item alone, at 10 px a unit, in the
   items' view, and Chromium reads the pixels:

     the head's top     per column, the first pixel of the head (inside
                        its disc, which cuts the fur as the picture does)
     the brow line      BROW above the tops of the eyes: no hat may reach
                        below it across the eyes' width (the eyes and the
                        brow ridge over them stay clear)
     the gap            across the middle of the hat's width, where the
                        head is under it, the hat's lowest pixel against
                        the head's top: a hat must touch the head (its
                        smallest gap at most GAP)
     standing hats      (the party hat) stand on the crown: their base on
                        the head's top within SINK below it and GAP above
     the monocle        its lens centered within TOL of the left eye (the
                        second eye, L2), and as wide as that eye or wider

   Run: node art/phase1/seat.mjs (prints every placement, then PASS or the
   failures). The board (board.mjs) and checks.mjs run it too. */

import { createRequire } from "node:module";
import { Ctx } from "../parts/geom.mjs";
import { theme } from "../tokens.mjs";
import { head, HEAD_IDS, anchors, VIEW_ITEMS, TOP } from "./heads.mjs";
import { FACE_ITEMS, HEADGEAR, HAT_SEAT } from "./items.mjs";

export const BROW = 1.2, GAP = 0.4, SINK = 2.2, TOL = 0.6;
const PX = 10, V = VIEW_ITEMS, SIZE = Math.round(V.s * PX);
const vb = `${V.x} ${V.y} ${V.s} ${V.s}`;
const NOP = { layer: "over", draw: () => "" };

/* Alpha of an SVG, as rows of 0/1 (alpha over half). */
async function mask(page, svg) {
  return page.evaluate(async ({ svg, SIZE }) => {
    const img = new Image();
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
    await img.decode();
    const c = document.createElement("canvas"); c.width = SIZE; c.height = SIZE;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, SIZE, SIZE);
    const d = g.getImageData(0, 0, SIZE, SIZE).data, out = [];
    for (let y = 0; y < SIZE; y++) { let row = ""; for (let x = 0; x < SIZE; x++) row += d[(y * SIZE + x) * 4 + 3] > 127 ? "1" : "0"; out.push(row); }
    return out;
  }, { svg, SIZE });
}
const ux = (px) => V.x + (px + 0.5) / PX, uy = (py) => V.y + (py + 0.5) / PX;

export async function measureSeats(page) {
  const t = theme("light");
  const heads = {}, rows = [];
  for (const who of HEAD_IDS) {
    const A = anchors(who);
    const m = await mask(page, head(who, "light", { size: SIZE, items: [NOP], disc: false }));
    const top = [];
    for (let x = 0; x < SIZE; x++) { let y = 0; while (y < SIZE && m[y][x] !== "1") y++; top.push(y < SIZE ? y : null); }
    const eyeTop = Math.min(A.L.cy - A.L.w * 0.3, A.R.cy - A.R.w * 0.3);
    const eyeBottom = Math.max(A.L.cy + A.L.w * 0.3, A.R.cy + A.R.w * 0.3);
    const eyesX = [A.L.cx - A.L.w / 2 - 0.5, A.R.cx + A.R.w / 2 + 0.5];
    // the crown's peak: the highest columns of the head, their middle
    const minY = Math.min(...top.filter((y) => y != null));
    const peakCols = top.map((y, x) => (y != null && y <= minY + 3 ? x : null)).filter((x) => x != null);
    heads[who] = { A, top, browY: eyeTop - BROW, eyeTop, eyeBottom, eyesX, peak: { x: ux((peakCols[0] + peakCols[peakCols.length - 1]) / 2), y: uy(minY) } };
  }
  for (const who of HEAD_IDS) {
    const H = heads[who];
    for (const it of HEADGEAR) {
      const ctx = new Ctx("s");
      const m = await mask(page, ctx.svg(it.draw(ctx, t, H.A, PX), { vb, w: SIZE, h: SIZE }));
      const bottom = [];
      for (let x = 0; x < SIZE; x++) { let y = SIZE - 1; while (y >= 0 && m[y][x] !== "1") y--; bottom.push(y >= 0 ? y : null); }
      // over the brow or the eyes: any of the hat's pixels below the brow
      // line, across the eyes' width, above the eyes' bottom
      let cover = 0;
      for (let x = 0; x < SIZE; x++) {
        const X = ux(x); if (X < H.eyesX[0] || X > H.eyesX[1]) continue;
        for (let y = 0; y < SIZE; y++) { const Y = uy(y); if (Y > H.browY && Y < H.eyeBottom && m[y][x] === "1") cover = Math.max(cover, Y - H.browY); }
      }
      // the gap: the middle half of the columns where hat and head both are
      const cols = bottom.map((b, x) => (b != null && H.top[x] != null ? x : null)).filter((x) => x != null);
      const mid = cols.slice(Math.floor(cols.length / 4), Math.ceil((cols.length * 3) / 4));
      const gaps = mid.map((x) => (H.top[x] - bottom[x]) / PX);
      const gap = gaps.length ? Math.min(...gaps) : Infinity;
      const seat = HAT_SEAT[it.id] || "band";
      let sink = null;
      if (seat === "crown") {
        // the base: the hat's lowest pixels at the crown's peak
        const px = Math.round((H.peak.x - V.x) * PX - 0.5);
        const near = [px - 6, px, px + 6].filter((x) => bottom[x] != null && H.top[x] != null);
        sink = near.length ? Math.max(...near.map((x) => (bottom[x] - H.top[x]) / PX)) : Infinity;
      }
      const why = [];
      if (seat === "crown" && Math.hypot(H.peak.x - TOP[who][0], H.peak.y - TOP[who][1]) > 0.3) why.push(`the head's peak (${H.peak.x.toFixed(2)}, ${H.peak.y.toFixed(2)}) has moved from TOP in heads.mjs`);
      if (cover > 0) why.push(`reaches ${cover.toFixed(1)} below the brow line`);
      if (gap > GAP) why.push(`floats ${gap.toFixed(1)} above the crown`);
      if (seat === "crown" && sink > SINK) why.push(`sinks ${sink.toFixed(1)} into the crown`);
      rows.push({ who, id: it.id, kind: "hat", seat, cover, gap, sink, ok: why.length === 0, why: why.join("; ") });
    }
    for (const it of FACE_ITEMS.filter((i) => /monocle/.test(i.id))) {
      const ctx = new Ctx("s");
      const svg = ctx.svg(it.draw(ctx, t, H.A, PX).replace(/data-lens=""/g, 'data-lens="1"'), { vb, w: SIZE, h: SIZE });
      const lens = await page.evaluate(({ svg }) => {
        document.body.innerHTML = svg;
        const el = document.querySelector('[data-lens="1"]'), b = el.getBBox(), m = el.getCTM();
        const s = document.querySelector("svg").getScreenCTM().inverse().multiply(el.getScreenCTM());
        const p = (x, y) => new DOMPoint(x, y).matrixTransform(s);
        const a = p(b.x, b.y), c = p(b.x + b.width, b.y + b.height);
        return { cx: (a.x + c.x) / 2, cy: (a.y + c.y) / 2, w: Math.abs(c.x - a.x) };
      }, { svg });
      const L = H.A.L, off = Math.hypot(lens.cx - L.cx, lens.cy - L.cy);
      const why = [];
      if (off > TOL) why.push(`lens ${off.toFixed(2)} from the left eye`);
      if (lens.w < L.w) why.push(`lens ${lens.w.toFixed(2)} narrower than the eye ${L.w.toFixed(2)}`);
      rows.push({ who, id: it.id, kind: "monocle", off, lensW: lens.w, eyeW: L.w, ok: why.length === 0, why: why.join("; ") });
    }
  }
  return { heads, rows, pass: rows.every((r) => r.ok) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await b.newPage();
  const r = await measureSeats(page);
  await b.close();
  for (const [who, h] of Object.entries(r.heads)) console.log(who, "peak", h.peak.x.toFixed(2), h.peak.y.toFixed(2), "brow", h.browY.toFixed(2));
  for (const x of r.rows) if (!x.ok || process.argv.includes("--all")) console.log(x.ok ? "ok  " : "FAIL", x.who, x.id, x.kind === "hat" ? `cover ${x.cover.toFixed(2)} gap ${x.gap.toFixed(2)}${x.sink != null ? ` sink ${x.sink.toFixed(2)}` : ""}` : `off ${x.off.toFixed(2)} lens ${x.lensW.toFixed(2)} eye ${x.eyeW.toFixed(2)}`, x.why);
  console.log(r.pass ? "PASS" : `FAIL ${r.rows.filter((x) => !x.ok).length} of ${r.rows.length}`);
}
