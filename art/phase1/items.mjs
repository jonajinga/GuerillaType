/* Phase 1: the face items and the headgear, drawn for all ten heads
   (decision C6: the quill and the earring too; C2: the owner's red and
   gold beret is a Unique item, and the olive, navy and sand berets are
   sold like any other).

   Every item is drawn fresh on the 96 grid from shapes (no strokes but
   the finest lines), in its material's three tones (art/tokens.mjs,
   fixedTones: the base, a shadow toward the lower right, a highlight toward
   the upper left), and parted from the fur by a halo of the theme's
   paper, as today's Depot items are. Eyewear sits on each head's two eyes
   (heads.mjs, anchors: the eyes, the ear, the mouth); headgear sits on the
   bandana's band, which every head shares, so a hat sits the same on all
   ten.

   Each item: { id, name, grade, layer: "face" (inside the picture's
   disc, over the head) or "over" (may break the disc, as hats do), draw }. */

import { path, ell, rect, f } from "../parts/geom.mjs";
import { fixedTones, mix } from "../tokens.mjs";

const T = fixedTones;
const ring = (cx, cy, rx, ry) => ell(cx, cy, rx, ry);

/* A form in three tones, toward the light at the top left: the base; a
   shadow crescent at the lower right (the outside of the shape moved up and
   left, kept inside the shape); a highlight crescent at the upper left. */
function shaded(ctx, d, tones, { lo = 0.55, hi = 0.35 } = {}) {
  const id = ctx.id();
  ctx.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  const out = `M-999,-999 H999 V999 H-999 Z ${d}`;
  return [[d, tones[1]], [out, tones[2], `G|${id}|${-lo}`], [out, tones[0], `G|${id}|${hi}`]];
}
/* shaded() draws, inside the shape: the outside of the shape moved up-left
   (so the lower right of the shape is covered: the shadow) and moved down-
   right (the upper left: the highlight). The halo ignores these. */
function render(ctx, t, shapes, ppu) {
  const plain = shapes.filter(([, , e = ""]) => !/clip-path|^G\||data-nohalo/.test(e));
  const toned = shapes;
  const w = Math.max(0.9, 1.6 / ppu), k = w + Math.max(0.7, 1.4 / ppu);
  // an ink keyline outside a paper halo: on the fur the keyline is lost in
  // the ink and the halo parts the item; where the item meets the page,
  // the keyline is its outline (the standard: an outline only where a form
  // meets the ground)
  const outline = (color, width) => {
    let g = `<g fill="${color}" stroke="${color}" stroke-width="${f(width)}" stroke-linejoin="round" stroke-linecap="round">`;
    for (const [d, fill, extra = ""] of plain) {
      if (fill === "none") { const m = extra.match(/stroke-width="([\d.]+)"/); g += `<path d="${d}" fill="none" stroke-width="${f((m ? +m[1] : 0.4) + width)}"/>`; }
      else g += `<path d="${d}"${/evenodd/.test(extra) ? ' fill-rule="evenodd"' : ""}/>`;
    }
    return g + "</g>";
  };
  // (a picture's face layer, inside its circle, never meets the page:
  // the site draws it with t.keyline false, the paper halo alone)
  let s = (t.keyline === false ? "" : outline(t.ink, k)) + outline(t.paper, w);
  for (const [d, fill, extra = ""] of toned) {
    const g = extra.match(/^G\|([^|]+)\|(.+)$/);
    s += g ? `<g clip-path="url(#${g[1]})"><path d="${d}" fill="${fill}" fill-rule="evenodd" transform="translate(${g[2]} ${g[2]})"/></g>` : `<path d="${d}" fill="${fill}" ${extra}/>`;
  }
  return s;
}

/* ---------------- eyewear: on both eyes ---------------- */
const MAT = {
  brass: T("#B08A25"), steel: T("#8C949B"), gold: T("#C9A23A"), tort: T("#6E4A2A"),
  lens: T("#2F3B36"), heart: T("#D23A5A"), feather: T("#EFE8D6"), nib: T("#3A2A1A"),
  olive: T("#5F6B3A"), canvas: T("#98A257"), khaki: T("#B8A57A"), coyote: T("#8A6A3E"),
  red: T("#C8372D"), white: T("#F3F0EA"), pumpkin: T("#E07A2E"), stem: T("#55602F"),
  straw: T("#D9B866"), ribbon: T("#3A3532"), antler: T("#8A5A34"), visor: T("#2F7A4B"),
  graphite: T("#3A3D42"), cushion: T("#55585E"), gogglelens: T("#3E6E86"),
  berRed: T("#B8282E"), berGold: T("#E2B227"), berOlive: T("#4F5A2E"), berNavy: T("#24365F"), berSand: T("#C9B48A"), helmet: T("#5C6338"), leaf: T("#4E8A3A"),
  party1: T("#3C7FE0"), party2: T("#F2B630"),
};
const lens = (e, k = 1) => { const rx = e.w * 0.68 * k, ry = e.w * 0.52 * k; return { cx: e.cx, cy: e.cy + 0.05, rx, ry }; };
/* the frame's line width: fine, never under a pixel as shown */
const lw = (ppu, base = 0.32) => Math.max(base, 1 / ppu);

function glasses(kind) {
  return (ctx, t, A, ppu) => {
    const L = lens(A.L, kind === "round" ? 1.02 : 1), R = lens(A.R, kind === "round" ? 1.02 : 1);
    const w = lw(ppu), sh = [];
    const frameMat = kind === "aviators" ? MAT.brass : kind === "halfmoon" ? MAT.gold : kind === "hearts" ? MAT.heart : MAT.steel;
    const lensD = (o) => {
      if (kind === "aviators") return path([[o.cx - o.rx, o.cy - o.ry * 0.7], [o.cx, o.cy - o.ry * 0.95], [o.cx + o.rx, o.cy - o.ry * 0.75], [o.cx + o.rx * 0.8, o.cy + o.ry * 0.55], [o.cx - o.rx * 0.1, o.cy + o.ry * 1.05], [o.cx - o.rx * 0.95, o.cy + o.ry * 0.2]]);
      if (kind === "halfmoon") return `M${f(o.cx - o.rx)},${f(o.cy + 0.1)} H${f(o.cx + o.rx)} A${f(o.rx)},${f(o.ry * 1.05)} 0 0 1 ${f(o.cx - o.rx)},${f(o.cy + 0.1)} Z`;
      if (kind === "hearts") { const x = o.cx, y = o.cy, r = o.rx * 1.05; return `M${f(x)},${f(y + r * 0.95)} C${f(x - r * 1.4)},${f(y)} ${f(x - r * 0.9)},${f(y - r * 1.05)} ${f(x)},${f(y - r * 0.4)} C${f(x + r * 0.9)},${f(y - r * 1.05)} ${f(x + r * 1.4)},${f(y)} ${f(x)},${f(y + r * 0.95)} Z`; }
      return ring(o.cx, o.cy, o.rx, o.ry * 1.15);
    };
    const dL = lensD(L), dR = lensD(R);
    // the arm back to the ear, the bridge over the nose
    const top = (o) => o.cy - o.ry * (kind === "halfmoon" ? -0.1 : 0.55);
    sh.push([`M${f(L.cx - L.rx)},${f(top(L))} L${f(A.ear.x + 1)},${f(A.ear.y - 0.6)}`, "none", `stroke="${frameMat[2]}" stroke-width="${f(w)}" stroke-linecap="round"`]);
    sh.push([`M${f(L.cx + L.rx * 0.9)},${f(top(L))} Q${f((L.cx + R.cx) / 2)},${f(Math.min(top(L), top(R)) - 0.5)} ${f(R.cx - R.rx * 0.9)},${f(top(R))}`, "none", `stroke="${frameMat[1]}" stroke-width="${f(w)}" stroke-linecap="round"`]);
    for (const d of [dL, dR]) {
      // each lens marked data-lens, so a fit check can find it on the eye
      if (kind === "aviators") sh.push([d, MAT.lens[1], "data-lens=\"\""], [d, "none", `stroke="${frameMat[1]}" stroke-width="${f(w)}"`]);
      else if (kind === "hearts") sh.push([d, MAT.heart[1], "data-lens=\"\""], [d, "none", `stroke="${MAT.heart[2]}" stroke-width="${f(w * 0.9)}"`]);
      else sh.push([d, "none", `stroke="${frameMat[1]}" stroke-width="${f(w * (kind === "halfmoon" ? 1 : 1.15))}" data-lens=""`]);
    }
    // a glint on each lens, toward the light (upper left)
    if (ppu >= 1.2) for (const o of [L, R]) sh.push([`M${f(o.cx - o.rx * 0.55)},${f(o.cy - (kind === "halfmoon" ? -o.ry * 0.35 : o.ry * 0.2))} q${f(o.rx * 0.2)},${f(-o.ry * 0.45)} ${f(o.rx * 0.6)},${f(-o.ry * 0.55)}`, "none", `stroke="${kind === "aviators" || kind === "hearts" ? "#FFFFFF" : "#BFD7E2"}" stroke-width="${f(w * 0.8)}" stroke-linecap="round" opacity=".9"`]);
    return render(ctx, t, sh, ppu);
  };
}
/* The monocle is worn on the left eye as you see it: the second eye (L2,
   the owner, November 28, 2026), its chain hanging from the lens's foot
   down the cheek. */
function monocle(metal) {
  return (ctx, t, A, ppu) => {
    const R = lens(A.L, 1.08), w = lw(ppu, 0.36), M = MAT[metal];
    const d = ring(R.cx, R.cy, R.rx, R.ry * 1.2);
    // the chain: fine links, no halo (a halo would make it a handle),
    // falling from the lens's foot and swinging a little back to the cheek
    const x0 = R.cx - R.rx * 0.15, y0 = R.cy + R.ry * 1.2;
    const chain = `M${f(x0)},${f(y0)} C${f(x0 + 0.5)},${f(y0 + 2.6)} ${f(x0 - 0.2)},${f(y0 + 5.4)} ${f(x0 - 2.2)},${f(y0 + 7.4)}`;
    const sh = [[chain, "none", `stroke="${M[1]}" stroke-width="${f(w * 0.7)}" stroke-linecap="round" stroke-dasharray="${f(w * 0.75)} ${f(w * 0.45)}" data-nohalo=""`], [d, "none", `stroke="${M[1]}" stroke-width="${f(w * 1.4)}" data-lens=""`]];
    if (ppu >= 1.2) sh.push([ring(R.cx, R.cy, R.rx + w * 0.55, R.ry * 1.2 + w * 0.55), "none", `stroke="${M[0]}" stroke-width="${f(w * 0.35)}" stroke-dasharray="${f(R.rx * 1.2)} ${f(R.rx * 9)}"`], [`M${f(R.cx - R.rx * 0.55)},${f(R.cy - R.ry * 0.2)} q${f(R.rx * 0.2)},${f(-R.ry * 0.5)} ${f(R.rx * 0.6)},${f(-R.ry * 0.6)}`, "none", `stroke="#BFD7E2" stroke-width="${f(w * 0.7)}" stroke-linecap="round"`]);
    return render(ctx, t, sh, ppu);
  };
}

/* ---------------- the quill and the earring ---------------- */
function quill(ctx, t, A, ppu) {
  const x = A.ear.x + 0.4, y = A.ear.y + 1.2;              // tucked behind the ear
  const tip = [x - 7.2, y - 13.5];
  const vane = path([[x + 0.3, y - 1.4], [x - 1.2, y - 5.5], [x - 3.6, y - 9.6], [tip[0], tip[1], 0], [x - 5.8, y - 9.8], [x - 3.4, y - 5.4], [x - 1.4, y - 1.4]]);
  const rachis = `M${f(x + 0.6)},${f(y + 0.6)} Q${f(x - 2.6)},${f(y - 6.4)} ${f(tip[0] + 0.3)},${f(tip[1] + 0.4)}`;
  const nib = path([[x + 0.1, y - 0.2], [x + 1.3, y + 1.6], [x + 0.6, y + 2.6, 0], [x - 0.4, y + 0.5]]);
  const sh = [[vane, MAT.feather[1]], [path([[x - 1.4, y - 1.4], [x - 3.4, y - 5.4], [x - 5.8, y - 9.8], [tip[0], tip[1], 0], [x - 4.6, y - 7.4]]), MAT.feather[2]], [rachis, "none", `stroke="${MAT.feather[2]}" stroke-width="${f(lw(ppu, 0.28))}" stroke-linecap="round"`], [nib, MAT.nib[1]]];
  if (ppu >= 1.6) for (let i = 1; i < 4; i++) sh.push([`M${f(x - 1 - i * 1.3)},${f(y - 2.4 - i * 2.6)} l${f(1.2)},${f(-0.5)}`, "none", `stroke="${MAT.feather[2]}" stroke-width=".18" stroke-linecap="round"`]);
  return render(ctx, t, sh, ppu);
}
function earring(ctx, t, A, ppu) {
  const x = A.ear.x + 0.5, y = A.ear.y + 2.9, w = lw(ppu, 0.3);   // hung from the lobe
  const k = 2.4, kx = x - k / 2, ky = y + 1.4;
  const sh = [[ring(x, y + 0.6, 0.85, 0.85), "none", `stroke="${MAT.brass[1]}" stroke-width="${f(w)}"`],
    [rect(kx, ky, k, k, 0.42), MAT.white[2]], [rect(kx + 0.2, ky + 0.12, k - 0.6, k - 0.7, 0.32), MAT.white[1]]];
  if (ppu >= 1.6) sh.push([`M${f(x + 0.32)},${f(ky + 0.55)} a.5,.5 0 1 0 .02,.62 h-.36`, "none", `stroke="#2A2A28" stroke-width=".18" stroke-linecap="round"`]);
  return render(ctx, t, sh, ppu);
}

/* ---------------- headgear: on the bandana's band ----------------
   Local frame: the band's top edge as the x axis (the crown's middle at
   0, the back at -14, the front at +15), y down; the dome's top at y -8. */
const crownT = (A) => `translate(${A.crown.x} ${A.crown.y}) rotate(${A.crown.tilt}) scale(${A.crown.k || 1})`;
/* A point of the head (the ear, the mouth) in the crown's frame. */
const toLocal = (A, x, y) => { const a = (-A.crown.tilt * Math.PI) / 180, dx = x - A.crown.x, dy = y - A.crown.y, k = A.crown.k || 1; return [(dx * Math.cos(a) - dy * Math.sin(a)) / k, (dx * Math.sin(a) + dy * Math.cos(a)) / k]; };
const hat = (build) => (ctx, t, A, ppu) => `<g transform="${crownT(A)}">${render(ctx, t, build(ctx, t, A, ppu), ppu)}</g>`;
/* A hat that stands on the crown (the party hat): at the head's own peak
   (A.top), at the head's angle. */
const topT = (A) => `translate(${A.top.x} ${A.top.y}) rotate(${A.crown.tilt}) scale(${A.crown.k || 1})`;
const standing = (build) => (ctx, t, A, ppu) => `<g transform="${topT(A)}">${render(ctx, t, build(ctx, t, A, ppu), ppu)}</g>`;
const dome = (x0, x1, top, y0 = 1.2) => path([[x0, y0, 0], [x0 + 0.6, y0 - 3.4], [x0 + (x1 - x0) * 0.25, top + 1.6], [(x0 + x1) / 2, top], [x1 - (x1 - x0) * 0.25, top + 1.4], [x1 - 0.4, y0 - 3.6], [x1, y0, 0]]);
const tone = (ctx, d, M, lo = 0.6, hi = 0.35) => shaded(ctx, d, M, { lo, hi });

const HATS = {
  boonie: { name: "Boonie hat", grade: "standard", build: (ctx) => {
    const brim = path([[-20.5, 2.6], [-14, 0.4], [0, -0.3], [14, 0.2], [21, 2.4], [16, 4.2], [0, 3.6], [-15, 4.2]]);
    const crown = dome(-12.5, 13, -10.2, 1.6);
    return [...tone(ctx, brim, MAT.canvas), ...tone(ctx, crown, MAT.canvas), [rect(-12.6, -1.6, 25.6, 2.2, 1.1), MAT.olive[1]]];
  } },
  cap: { name: "Field cap", grade: "standard", build: (ctx) => {
    const crown = path([[-12.4, 1.6, 0], [-12, -3.2], [-7.6, -8.6], [0, -10.2], [8, -8.6], [12.6, -3.4], [13.4, 1.4, 0]]);
    const bill = path([[10.6, 0.2], [17.6, 0.8], [22.4, 2.6], [17.8, 3.6], [11.6, 2.8, 0]]);
    return [...tone(ctx, bill, MAT.olive), ...tone(ctx, crown, MAT.olive), [`M0,-10 V1.2`, "none", `stroke="${MAT.olive[2]}" stroke-width=".3"`], [ell(0.2, -9.8, 0.9, 0.5), MAT.olive[2]]];
  } },
  jungle: { name: "Jungle hat", grade: "standard", build: (ctx) => {
    const brim = path([[-19.5, 1.8], [-13, 0.2], [0, -0.2], [13, 0.4], [18.6, -1.6], [20.4, -5.4, 0], [16.6, 2.6], [0, 3.4], [-14, 3.8]]);
    const crown = dome(-12.2, 12.8, -9.4, 1.4);
    return [...tone(ctx, crown, MAT.khaki), ...tone(ctx, brim, MAT.khaki), [rect(-12.2, -2.2, 25, 2, 1), MAT.coyote[1]], [ell(-6, -5.2, 0.55, 0.55), MAT.coyote[2]], [ell(6, -5.2, 0.55, 0.55), MAT.coyote[2]]];
  } },
  helmet: { name: "Helmet with leaves", grade: "rare", build: (ctx) => {
    const shell = path([[-14.2, 3.2, 0], [-13.6, -3.2], [-8.6, -9.4], [0, -11.4], [8.8, -9.6], [14, -3.4], [15.2, 3, 0]]);
    const rim = rect(-15, 1.8, 31, 2.6, 1.3);
    const sh = [...tone(ctx, shell, MAT.helmet), [rim, MAT.helmet[2]]];
    for (const [x, y, a] of [[-8, -7.6, -40], [-1, -10.2, -10], [6.5, -8.4, 25], [11.4, -4.6, 55], [-12, -3, -70]]) {
      const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      const leaf = path([[x, y, 0], [x + 1.6 * s - 1.2 * c, y - 1.6 * c - 1.2 * s], [x + 3.6 * s, y - 3.6 * c, 0], [x + 1.6 * s + 1.2 * c, y - 1.6 * c + 1.2 * s]]);
      sh.push([leaf, MAT.leaf[1]], [`M${f(x)},${f(y)} L${f(x + 3.2 * s)},${f(y - 3.2 * c)}`, "none", `stroke="${MAT.leaf[2]}" stroke-width=".22"`]);
    }
    for (let i = -3; i <= 3; i++) sh.push([`M${f(i * 3.4 - 1.6)},${f(-8.6 + Math.abs(i) * 0.9)} L${f(i * 3.4 + 1.8)},${f(1.6)}`, "none", `stroke="${MAT.helmet[2]}" stroke-width=".22" opacity=".8"`]);
    return sh;
  } },
  goggles: { name: "Goggles, pushed up", grade: "rare", build: (ctx) => {
    const strap = path([[-14.8, 1.2], [0, -1.6], [15.4, 0.4], [15.2, 2.4], [0, 0.6], [-14.6, 3.2]]);
    const sh = [[strap, MAT.graphite[1]]];
    for (const cx of [3.6, 10.6]) sh.push(...tone(ctx, ell(cx, -1.2, 3.1, 2.6), MAT.steel), [ell(cx, -1.2, 2.3, 1.9), MAT.gogglelens[1]], [`M${f(cx - 1.4)},${f(-1.6)} q.5,-1 1.4,-1.1`, "none", `stroke="#E4EEF2" stroke-width=".3" stroke-linecap="round"`]);
    return sh;
  } },
  headphones: { name: "Studio headphones", grade: "rare", ear: true, build: (ctx, t, A) => {
    const [ex, ey] = toLocal(A, A.ear.x, A.ear.y);
    // the band rises from the cup over the crown and down past its top
    const band = `M${f(ex)},${f(ey - 3.4)} C${f(ex - 0.6)},${f(-9)} ${f(4)},${f(-13.2)} ${f(12.6)},${f(-7.6)}`;
    return [[band, "none", `stroke="${MAT.graphite[1]}" stroke-width="1.4" stroke-linecap="round"`], ...tone(ctx, ell(ex, ey, 3.2, 4), MAT.graphite), [ell(ex + 0.2, ey + 0.1, 2.1, 2.9), MAT.cushion[1]]];
  } },
  headset: { name: "Field headset", grade: "rare", ear: true, build: (ctx, t, A) => {
    const [ex, ey] = toLocal(A, A.ear.x, A.ear.y), [mx, my] = toLocal(A, A.mouth.x, A.mouth.y);
    const band = `M${f(ex)},${f(ey - 2.8)} C${f(ex - 0.6)},${f(-9)} ${f(4)},${f(-13)} ${f(12.4)},${f(-7.4)}`;
    const boom = `M${f(ex + 2)},${f(ey + 1)} Q${f(mx - 6)},${f(my + 4)} ${f(mx - 2.4)},${f(my + 1)}`;
    return [[band, "none", `stroke="${MAT.olive[2]}" stroke-width="1.1" stroke-linecap="round"`], [boom, "none", `stroke="${MAT.graphite[1]}" stroke-width=".7" stroke-linecap="round"`], [ell(mx - 2.2, my + 1, 1, 0.8), MAT.graphite[1]], ...tone(ctx, ell(ex, ey, 2.8, 3.4), MAT.olive)];
  } },
  eyeshade: { name: "Green eyeshade", grade: "standard", build: () => {
    const visor = path([[2, 1.2, 0], [9, -0.2], [16, 0.6], [21, 3.4], [15.6, 4.6], [8, 3.2], [2.4, 3.2, 0]]);
    return [[rect(-14.4, -0.8, 18, 1.6, 0.8), MAT.visor[2]], [visor, MAT.visor[1]], [`M3.4,2 Q10,0.8 19,3.6`, "none", `stroke="${MAT.visor[0]}" stroke-width=".35" stroke-linecap="round"`]];
  } },
  straw: { name: "Straw hat", grade: "standard", build: (ctx) => {
    const brim = path([[-23, 3], [-15, 0.2], [0, -0.6], [15, 0], [24, 2.8], [16, 4.6], [0, 4], [-16, 4.8]]);
    const crown = path([[-11, 1.2, 0], [-10.6, -6.4], [-7, -9.4], [0, -10], [7.4, -9.4], [11.4, -6.4], [11.8, 1, 0]]);
    const sh = [...tone(ctx, brim, MAT.straw), ...tone(ctx, crown, MAT.straw), [rect(-11, -2.8, 22.8, 2.6, 0.6), MAT.ribbon[1]]];
    for (let i = 0; i < 6; i++) sh.push([`M${f(-19 + i * 7.6)},${f(1.4 + (i % 2) * 0.6)} l2.4,1.2`, "none", `stroke="${MAT.straw[2]}" stroke-width=".22" stroke-linecap="round"`]);
    return sh;
  } },
  antlers: { name: "Antler headband", grade: "standard", season: "christmas", build: () => {
    const band = path([[-13.8, 1.6], [0, -1.6], [14.6, 0.6], [14.4, 2.2], [0, -0.2], [-13.6, 3]]);
    const antler = (x, s) => path([[x, -1, 0], [x - 0.6 * s, -5], [x - 2.6 * s, -7.6], [x - 3.4 * s, -10.6, 0], [x - 1.6 * s, -8.2], [x - 1.4 * s, -9.6], [x - 0.2 * s, -12.4, 0], [x + 0.4 * s, -9.2], [x + 1.6 * s, -10.8, 0], [x + 1.2 * s, -7.4], [x + 0.6 * s, -4.6], [x + 0.8 * s, -1, 0]]);
    return [[band, MAT.ribbon[1]], [antler(-3, 1), MAT.antler[1]], [antler(7, -1), MAT.antler[1]]];
  } },
  pumpkin: { name: "Jack-o'-lantern", grade: "rare", season: "halloween", build: (ctx) => {
    const body = path([[-11.6, 1.4], [-12.2, -4.8], [-6.4, -10.4], [0, -11], [6.6, -10.4], [12.6, -4.8], [12, 1.4], [0, 2.4]]);
    const sh = [...tone(ctx, body, MAT.pumpkin, 0.9)];
    sh.push([`M-4.4,-10 Q-6,-4 -4.4,2 M4.6,-10 Q6.2,-4 4.6,2`, "none", `stroke="${MAT.pumpkin[2]}" stroke-width=".4"`], [path([[-0.6, -10.6], [0.2, -13.4], [1.8, -13.8, 0], [1.2, -10.4, 0]]), MAT.stem[1]]);
    sh.push([path([[2.6, -5.4, 0], [5.2, -7.4, 0], [6, -4.6, 0]]), "#3A1F0C"], [path([[9, -5, 0], [11.2, -6.8, 0], [11.4, -4, 0]]), "#3A1F0C"], [`M2.6,-2 L4.6,-0.8 L6.6,-2 L8.6,-0.8 L10.6,-2 L10.8,-0.2 C8,1.2 5,1.2 2.6,-0.2 Z`, "#3A1F0C"]);
    return sh;
  } },
  beanie: { name: "Knit beanie", grade: "standard", season: "christmas", build: (ctx) => {
    const cap = dome(-12.8, 13.4, -11.4, 0);
    const sh = [...tone(ctx, cap, MAT.red), [rect(-13.6, -1.8, 27.8, 4.2, 2.1), MAT.white[1]], ...tone(ctx, ell(0.4, -12.2, 2.4, 2.2), MAT.white)];
    for (let i = -5; i <= 5; i++) sh.push([`M${f(i * 2.4)},${f(-1.6)} v3.8`, "none", `stroke="${MAT.white[2]}" stroke-width=".25"`]);
    return sh;
  } },
  party: { name: "Party hat", grade: "standard", season: "newyear", seat: "crown", build: (ctx) => {
    // stands on the crown's peak (A.top), its base nestled 1 unit into the fur
    const cone = path([[-4.6, 1, 0], [0.4, -8, 0], [5, 1, 0]]);
    const id = ctx.id();
    ctx.defs.push(`<clipPath id="${id}"><path d="${cone}"/></clipPath>`);
    const sh = [[cone, MAT.party1[1]]];
    for (let i = 0; i < 4; i++) sh.push([`M-8,${f(0 - i * 2.6)} L9,${f(-2.6 - i * 2.6)} L9,${f(-1.5 - i * 2.6)} L-8,${f(1.1 - i * 2.6)} Z`, MAT.party2[1], `clip-path="url(#${id})"`]);
    sh.push(...tone(ctx, ell(0.4, -8.3, 1.1, 1.1), MAT.red));
    return sh;
  } },
};
/* The berets: a soft disc of felt tilted over the front, its band and,
   on the owner's red beret, the gold star; the others a brass badge. */
const beret = (M, badge) => (ctx) => {
  const felt = path([[-12.6, 1.6], [-12.4, -2.8], [-7, -7.4], [2, -8.8], [12, -7.2], [19.6, -2.6], [21, 0.6], [17.6, 2.6], [8, 1.4]]);
  const sh = [...tone(ctx, felt, M, 0.8), [rect(-12.8, -0.4, 22, 2.2, 1.1), M[2]], [ell(1.4, -8.8, 0.8, 0.5), M[2]]];
  if (badge === "star") { const cx = -5.2, cy = -3.6, R = 2.1, pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.45 : R, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), 0]); } sh.push([path(pts), MAT.berGold[1]]); }
  else sh.push(...tone(ctx, ell(-5.2, -3.6, 1.5, 1.5), MAT.brass), [ell(-5.2, -3.6, 0.7, 0.7), MAT.brass[2]]);
  return sh;
};
Object.assign(HATS, {
  "beret-owner": { name: "The owner's beret", grade: "unique", build: beret(MAT.berRed, "star") },
  "beret-olive": { name: "Olive beret", grade: "rare", build: beret(MAT.berOlive) },
  "beret-navy": { name: "Navy beret", grade: "rare", build: beret(MAT.berNavy) },
  "beret-sand": { name: "Sand beret", grade: "rare", build: beret(MAT.berSand) },
});

export const FACE_ITEMS = [
  { id: "aviators", name: "Aviators", grade: "standard", layer: "face", draw: glasses("aviators") },
  { id: "round", name: "Round field glasses", grade: "standard", layer: "face", draw: glasses("round") },
  { id: "halfmoon", name: "Half-moon reading glasses", grade: "standard", layer: "face", draw: glasses("halfmoon") },
  { id: "hearts", name: "Heart glasses", grade: "standard", season: "valentine", layer: "face", draw: glasses("hearts") },
  { id: "monocle-brass", name: "Monocle, brass", grade: "rare", layer: "face", draw: monocle("brass") },
  { id: "monocle-silver", name: "Monocle, silver", grade: "rare", layer: "face", draw: monocle("steel") },
  { id: "quill", name: "Quill behind the ear", grade: "standard", layer: "over", draw: quill },
  { id: "earring", name: "Key cap earring", grade: "standard", layer: "face", draw: earring },
];
export const HEADGEAR = Object.entries(HATS).map(([id, h]) => ({ id, name: h.name, grade: h.grade, season: h.season, layer: "over", draw: (h.seat === "crown" ? standing : hat)(h.build) }));
/* Each hat's seat, for art/phase1/seat.mjs: "crown" stands on the peak;
   the rest sit on the bandana's band. */
export const HAT_SEAT = Object.fromEntries(Object.entries(HATS).map(([id, h]) => [id, h.seat || "band"]));
export const GRADES = { standard: ["Standard", 50], rare: ["Rare", 150], unique: ["Unique", 400] };
