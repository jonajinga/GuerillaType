/* A body for a person's own character: one skeleton, six builds, and a
   body true to each kind of ape (plans/gorilla-body.md; the owner,
   December 25, 2026). The boards it was drawn on are art/gorilla-body/.

   Plain ESM with no imports and nothing of the browser, like the rest of
   lib/og, so the site, the build, and the gates share it.

   A build is a row of numbers (BUILDS): lengths and widths of one skeleton.
   A kind is a second row laid over it (KINDS), so every build is open to
   every character and each keeps its own proportions. The head is not
   drawn here: it is the picture's own drawing, laid on by body-figure.js,
   so everything worn on a head fits every body.

   body(build, stance, o) returns { ops, head, slots, box, points, fur }:
     ops    the shapes in order: { d, fill, stroke, w, cap, clip, tone, min }
            with colors as roles that paint() turns into colors;
     head   where the head's drawing goes: { x, y, s, rot } (its middle);
     slots  where a thing worn on the back goes: shoulder, hip, strap;
     box    [x, y, w, h]; the feet stand on y = 0;
     points head, hands, feet, chest.
   The mark and the mascot are not drawn by this file and never change. */

export const HEAD = Object.freeze({ cx: 338, cy: 158, r: 88 });

/* The six builds. Names are trees and stone, never a word for a body.
   hipY: hip above the ground. torso: hip to the shoulder line.
   sw cw ww hw: half widths at shoulder, chest, waist, hip (front).
   cd bd hump: chest and belly depth and the rise of the back (side).
   trap: how high the shoulders climb to the neck. */
export const BUILDS = Object.freeze({
  oak:     { name: "Oak",     hipY: 150, torso: 196, sw: 116, cw: 106, ww: 88,  hw: 78,  trap: 36, up: 112, fore: 104, ur: 35, er: 31, wr: 28, hand: 25, thigh: 37, shin: 29, foot: 30, stance: 64, cd: 92, bd: 84, hump: 30, headUp: 50, hs: 0.86, stoop: 0, g: { hip: 112, headUp: 30, board: 1.12 } },
  cedar:   { name: "Cedar",   hipY: 192, torso: 236, sw: 110, cw: 98,  ww: 78,  hw: 70,  trap: 40, up: 138, fore: 126, ur: 31, er: 28, wr: 25, hand: 24, thigh: 33, shin: 26, foot: 29, stance: 54, cd: 82, bd: 72, hump: 30, headUp: 50, hs: 0.84, stoop: 0, g: { hip: 158, headUp: 52, fwd: -16, headX: -10, board: 1.08, elbow: -4 } },
  reed:    { name: "Reed",    hipY: 166, torso: 206, sw: 82,  cw: 72,  ww: 58,  hw: 56,  trap: 30, up: 114, fore: 108, ur: 24, er: 21, wr: 19, hand: 22, thigh: 26, shin: 21, foot: 27, stance: 50, cd: 70, bd: 60, hump: 18, headUp: 50, hs: 0.84, stoop: 0, g: { hip: 126, headUp: 20, fwd: 22, headX: 16, board: 1.04, elbow: 6, tilt: 6 } },
  boulder: { name: "Boulder", hipY: 138, torso: 190, sw: 104, cw: 114, ww: 128, hw: 112, trap: 26, up: 106, fore: 98,  ur: 38, er: 34, wr: 30, hand: 26, thigh: 46, shin: 33, foot: 32, stance: 80, cd: 98, bd: 132, hump: 28, armOut: 6, headUp: 50, hs: 0.86, stoop: 0, g: { hip: 98, headUp: 34, fwd: -4, board: 1.12, boardY: -10, elbow: 10 } },
  sapling: { name: "Sapling", hipY: 110,  torso: 128, sw: 78,  cw: 76,  ww: 80,  hw: 70,  trap: 12, up: 76,  fore: 72,  ur: 27, er: 24, wr: 22, hand: 24, thigh: 30, shin: 24, foot: 30, stance: 56, cd: 70, bd: 96, hump: 14, headUp: 50, hs: 1.0, stoop: 0, g: { hip: 78, headUp: 44, fwd: -6, headX: -8, board: 1.0, boardY: 4, elbow: -4 } },
  ridge:   { name: "Ridge",   hipY: 144, torso: 200, sw: 142, cw: 124, ww: 84,  hw: 70,  trap: 74, up: 116, fore: 106, ur: 47, er: 42, wr: 36, hand: 30, thigh: 36, shin: 28, foot: 30, stance: 60, cd: 104, bd: 86, hump: 46, headUp: 40, hs: 0.86, stoop: 6, g: { hip: 108, headUp: 10, fwd: 14, headX: 12, board: 1.16, elbow: 8, tilt: 3 } },
});
export const BUILD_IDS = Object.freeze(Object.keys(BUILDS));

export const f = (n) => String(Math.round(n * 10) / 10);
export const rad = (d) => (d * Math.PI) / 180;
export const pt = (p) => `${f(p[0])},${f(p[1])}`;
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* The ground is y = 0, and up is less. Nothing that hangs, hair or a lock
   of fur, is drawn below this line, a little above the soles, so that a
   body with short legs is never cut off at the foot of its frame. */
export const GROUND = -2;
/* The most a lower leg may be round at the ankle, which stands 22 above
   the sole: a thicker one would pass under the foot. */
const ANKLE = 27;
/* How far the frame reaches under the soles. It is the same for every
   body, so the feet stand on one line whatever the sliders say, and
   nothing is drawn so low: the gate looks at each drawing to see. */
export const UNDER = 14;
/* The extent of what is drawn: every path walked along its own curves, so
   that a frame can be fitted to the drawing and not to a guess of it. It
   reads the path commands this file writes (M L H V C Q A Z, either case)
   and a part's own translate, rotate, and scale. A part cut to the trunk
   lies inside the trunk and is left out. Returns [left, top, right, bottom]. */
export function extent(ops) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of ops) {
    if (!p.d || p.clip || p.slot) continue;
    /* translate(x y) rotate(deg) scale(k), as gboard writes it. */
    let tx = 0, ty = 0, co = 1, si = 0, k = 1;
    if (p.t) { const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)\s*rotate\(([-\d.]+)\)\s*scale\(([-\d.]+)\)/.exec(p.t); if (m) { tx = +m[1]; ty = +m[2]; co = Math.cos(rad(+m[3])); si = Math.sin(rad(+m[3])); k = +m[4]; } }
    const pad = p.stroke ? ((p.w || 1) * k) / 2 + 0.5 : 0;
    const see = (x, y) => { const X = tx + (x * co - y * si) * k, Y = ty + (x * si + y * co) * k; if (X - pad < x0) x0 = X - pad; if (X + pad > x1) x1 = X + pad; if (Y - pad < y0) y0 = Y - pad; if (Y + pad > y1) y1 = Y + pad; };
    const re = /([MLHVCQAZmlhvcqaz])([^MLHVCQAZmlhvcqaz]*)/g; let cx = 0, cy = 0, sx = 0, sy = 0;
    for (let m; (m = re.exec(p.d)); ) {
      const c = m[1], rel = c !== c.toUpperCase(), C = c.toUpperCase(), n = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
      const per = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 }[C];
      if (C === "Z") { cx = sx; cy = sy; continue; }
      for (let i = 0; i + per <= n.length; i += per) {
        const a = n.slice(i, i + per), ox = rel ? cx : 0, oy = rel ? cy : 0;
        if (C === "M") { cx = a[0] + ox; cy = a[1] + oy; if (i === 0) { sx = cx; sy = cy; } see(cx, cy); }
        else if (C === "L") { cx = a[0] + ox; cy = a[1] + oy; see(cx, cy); }
        else if (C === "H") { cx = a[0] + ox; see(cx, cy); }
        else if (C === "V") { cy = a[0] + oy; see(cx, cy); }
        else if (C === "C" || C === "Q") {
          const q = C === "C" ? [[cx, cy], [a[0] + ox, a[1] + oy], [a[2] + ox, a[3] + oy], [a[4] + ox, a[5] + oy]] : [[cx, cy], [a[0] + ox, a[1] + oy], [a[0] + ox, a[1] + oy], [a[2] + ox, a[3] + oy]];
          const quad = C === "Q";
          for (let t = 1; t <= 10; t++) { const u = t / 10, v = 1 - u; if (quad) see(v * v * q[0][0] + 2 * v * u * q[1][0] + u * u * q[3][0], v * v * q[0][1] + 2 * v * u * q[1][1] + u * u * q[3][1]); else see(v * v * v * q[0][0] + 3 * v * v * u * q[1][0] + 3 * v * u * u * q[2][0] + u * u * u * q[3][0], v * v * v * q[0][1] + 3 * v * v * u * q[1][1] + 3 * v * u * u * q[2][1] + u * u * u * q[3][1]); }
          cx = q[3][0]; cy = q[3][1];
        } else if (C === "A") {
          /* A circle's arc (rx = ry, no turn), from its ends to its centre. */
          const r0 = Math.abs(a[0]), large = a[3], sweep = a[4], ex = a[5] + ox, ey = a[6] + oy, hx = (cx - ex) / 2, hy = (cy - ey) / 2, h2 = hx * hx + hy * hy, r = Math.max(r0, Math.sqrt(h2));
          if (h2 > 0 && r > 0) { const q = Math.sqrt(Math.max(0, r * r - h2) / h2) * (large === sweep ? -1 : 1), mx = (cx + ex) / 2 + q * hy, my = (cy + ey) / 2 - q * hx;
            let t0 = Math.atan2(cy - my, cx - mx), t1 = Math.atan2(ey - my, ex - mx); if (sweep && t1 < t0) t1 += Math.PI * 2; if (!sweep && t1 > t0) t1 -= Math.PI * 2;
            for (let t = 1; t <= 16; t++) { const u = t0 + ((t1 - t0) * t) / 16; see(mx + r * Math.cos(u), my + r * Math.sin(u)); } }
          cx = ex; cy = ey; see(cx, cy);
        }
      }
    }
  }
  return [x0, y0, x1, y1];
}
/* A limb's piece: the hull of two circles. */
export function capsule(a, ra, b, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb) + 0.01) { const [c, r] = ra >= rb ? [a, ra] : [b, rb]; /* One circle holds the other: the circle alone, turned the way the hull below turns. Turned the other way, it cut a hole where it lay over the next piece of the same limb. */ return `M${f(c[0] - r)},${f(c[1])}a${f(r)},${f(r)} 0 1,1 ${f(r * 2)},0a${f(r)},${f(r)} 0 1,1 ${f(-r * 2)},0Z`; }
  const th = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d), on = (c, r, t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  const a1 = on(a, ra, th + ph), a2 = on(a, ra, th - ph), b2 = on(b, rb, th - ph), b1 = on(b, rb, th + ph);
  return `M${pt(a1)}A${f(ra)},${f(ra)} 0 ${ph < Math.PI / 2 ? 1 : 0},1 ${pt(a2)}L${pt(b2)}A${f(rb)},${f(rb)} 0 ${ph > Math.PI / 2 ? 1 : 0},1 ${pt(b1)}Z`;
}
/* A smooth closed shape through points. */
export function blob(p, k = 1) {
  const n = p.length; let d = `M${pt(p[0])}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i + n - 1) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]; d += `C${pt([p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k])} ${pt([p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k])} ${pt(p2)}`; }
  return d + "Z";
}
/* An open smooth line through points. */
export function curve(p) {
  let d = `M${pt(p[0])}`;
  for (let i = 0; i < p.length - 1; i++) { const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)]; d += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`; }
  return d;
}
/* The line along one side of a limb's piece, from s to e of its length. */
export function sideLine(a, ra, b, rb, side, s = 0.2, e = 0.9, inset = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * side, ny = (dx / d) * side;
  const at = (t) => { const c = mix(a, b, t), r = ra + (rb - ra) * t - inset; return [c[0] + nx * r, c[1] + ny * r]; };
  return curve([at(s), at((s + e) / 2), at(e)]);
}

export const rot = (p, c, deg) => { const r = rad(deg), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };

/* Colors, for coats and their second tones. */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
export const blend = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
export const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* The body's shapes as SVG markup. o.colors gives each role a color: fur,
   paper, far (the far arm and leg), nl and ns (a lock of light or of shade
   on the near side, either may be left out), shade, silver, second. size is
   the height shown, in pixels: a shape marked min is left out below it. */
export function paint(ops, o = {}) {
  const C = o.colors || {}, size = o.size || 400, id = o.id || "b", fur = C.fur || "#111";
  const role = { fur, key: fur, edge: fur, paper: C.paper || "#fff", board: C.paper || "#fff", far: C.far || fur, shade: C.shade || null, lit: null, nlit: C.nl || null, nshade: C.ns || null, silver: C.silver || "#a9aeb4", second: C.second || fur };
  const col = (r) => (r in role ? role[r] : r);
  const trunk = ops.find((p) => p.part === "trunk");
  let s = trunk ? `<clipPath id="${id}-t"><path d="${trunk.d}"/></clipPath>` : "";
  for (let p of ops) {
    if (p.slot) { s += (o.slots && o.slots[p.slot]) || ""; continue; }
    if (p.min && size < p.min) continue;
    if (p.tone === "far") p = { ...p, fill: "far" };
    const fill = p.fill ? col(p.fill) : "none", stroke = p.stroke ? col(p.stroke) : "";
    if ((p.fill && !fill) || (p.stroke && !stroke)) continue;
    const a = [`d="${p.d}"`, `fill="${fill}"`];
    if (p.part) a.unshift(`data-part="${p.part}"`);
    if (stroke) a.push(`stroke="${stroke}" stroke-width="${Math.max(p.w, (p.stroke === "paper" ? 1.1 : 0.9) * (o.unit || 1))}" stroke-linecap="${p.cap || "round"}" stroke-linejoin="round"`);
    if (p.t) a.push(`transform="${p.t}"`);
    const el = `<path ${a.join(" ")}/>`;
    s += p.clip ? `<g clip-path="url(#${id}-t)">${el}</g>` : el;
  }
  return s;
}

/* ------------------------------------------------------------------------
   The body at three quarters. The trunk is turned a little the way the head looks, the
   weight is on the near leg, the legs are short and bent, the arms long,
   and the head sits low between the shoulders. Form is given the way the
   mark gives it: paper lines where one form passes over another, and fur
   that breaks the edge. A person's own character may also carry a second
   tone of its coat (the owner, December 25, 2026): the far arm and leg,
   and a lock or two on the near side at large sizes.
   ------------------------------------------------------------------------ */
export function tufts(ops, a, ra, b, rb, side, list, len = 18, fill = "fur", extra = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy * side, ny = ux * side; let s = "";
  for (const t of list) { const c = mix(a, b, t), r = ra + (rb - ra) * t - 4, p = [c[0] + nx * r, c[1] + ny * r], b1 = [p[0] - ux * 9, p[1] - uy * 9], b2 = [p[0] + ux * 10, p[1] + uy * 10], tip = [p[0] + nx * (len * 0.5 + 4) + ux * len, Math.min(p[1] + ny * (len * 0.5 + 4) + uy * len, Math.max(GROUND, p[1]))];
    s += `M${pt(b1)}Q${pt([p[0] + nx * (len * 0.5 + 4), p[1] + ny * (len * 0.5 + 4)])} ${pt(tip)}Q${pt([p[0] + ux * 12 + nx * 2, p[1] + uy * 12 + ny * 2])} ${pt(b2)}Z`; }
  ops.push({ d: s, fill, part: "tuft", min: 40, ...extra });
}
/* The G board, larger, seen a little from above: case, keys, and the bar. */
export function gboard(ops, c, deg, k) {
  const t = `translate(${f(c[0])} ${f(c[1])}) rotate(${f(deg)}) scale(${f(k)})`;
  ops.push({ d: "M-68,-33H68A11,11 0 0,1 79,-22V22A11,11 0 0,1 68,33H-68A11,11 0 0,1 -79,22V-22A11,11 0 0,1 -68,-33Z", fill: "board", stroke: "edge", w: 3.4, t, part: "board" });
  let keys = "";
  for (let i = 0; i < 6; i++) keys += `M${-67 + i * 22.6},-23h17a2,2 0 0,1 2,2v12a2,2 0 0,1 -2,2h-17a2,2 0 0,1 -2,-2v-12a2,2 0 0,1 2,-2Z`;
  keys += "M-67,3h21a2,2 0 0,1 2,2v14a2,2 0 0,1 -2,2h-21a2,2 0 0,1 -2,-2v-14a2,2 0 0,1 2,-2ZM-37,3h74a2,2 0 0,1 2,2v14a2,2 0 0,1 -2,2h-74a2,2 0 0,1 -2,-2v-14a2,2 0 0,1 2,-2ZM48,3h19a2,2 0 0,1 2,2v14a2,2 0 0,1 -2,2h-19a2,2 0 0,1 -2,-2v-14a2,2 0 0,1 2,-2Z";
  ops.push({ d: keys, fill: "key", t, part: "keys", min: 40 });
}
/* A hand on an end of the board: the palm past the edge, the thumb on the face. */
export function grip(ops, c, r, s, deg, long = 1, fill = "fur") {
  const q = (x, y) => rot([c[0] + x * s, c[1] + y], c, deg * s), L = long;
  ops.push({ d: blob([q(-r * 1.05, -r * 0.5), q(-r * 0.2, -r * 0.92), q(r * 0.7, -r * 0.55), q(r * 0.8, r * 0.5 * L), q(r * 0.1, r * 1.0 * L), q(-r * 0.9, r * 0.7 * L)]), fill, part: "hand" });
  ops.push({ d: capsule(q(r * 0.2, -r * 0.45), r * 0.36, q(r * (1.2 + 0.3 * L), -r * 0.2), r * 0.3), fill, part: "thumb" });
  ops.push({ d: [0.1, 0.42, 0.74].map((u) => `M${pt(q(-r * 0.75 + u * r * 1.5, r * 0.2))}L${pt(q(-r * 0.7 + u * r * 1.45, r * 0.88 * L))}`).join(""), stroke: "paper", w: 2.8, min: 56 });
}
/* A foot: the sole, and the great toe set apart, as an ape's is. */
export function apeFoot(ops, c, rx0, dir, long = 1, min = 56, fill = "fur") {
  const rx = rx0 * (0.9 + 0.1 * long), x = c[0];
  ops.push({ d: blob([[x - rx * dir * 0.62, -3], [x - rx * dir * 0.7, -15], [x - rx * dir * 0.2, -25], [x + rx * dir * 0.7, -20], [x + rx * dir * 1.2, -9], [x + rx * dir * 0.9, 0], [x - rx * dir * 0.3, 0]]), fill, part: "foot" });
  /* The great toe stands off behind and to the side, like a thumb. */
  ops.push({ d: capsule([x - rx * dir * 0.3, -13], 10, [x - rx * dir * (1.2 + 0.25 * long), -4 - 3 * long], 6.5), fill, part: "toe" });
  ops.push({ d: [0.4, 0.66, 0.92].map((u) => `M${f(x + rx * dir * u)},${f(-17 + u * 6)}L${f(x + rx * dir * (u + 0.1))},-4`).join(""), stroke: "paper", w: 2.4, min });
}

/* The kinds of ape. A kind is a row of multipliers laid over a build's row,
   so every build is open to every kind and each keeps its own proportions:
   an orangutan's arms are long on every build, a chimpanzee's shoulders
   narrow on every build. hair: how far the coat hangs from arm and back.
   fur: a coat that keeps its color in both themes, with its second tones. */
export const KINDS = Object.freeze({
  gorilla: { saddle: true },
  female: { sw: 0.84, cw: 0.9, ww: 0.98, hw: 1.04, trap: 0.5, torso: 0.93, up: 0.93, fore: 0.93, ur: 0.82, er: 0.82, wr: 0.86, hand: 0.92, thigh: 0.92, shin: 0.9, foot: 0.94, stance: 0.96, g: { hip: 0.93, headUp: 12, headX: -2 }, tuft: 0.8 },
  "female-tuft": { sw: 0.84, cw: 0.9, ww: 0.98, hw: 1.04, trap: 0.5, torso: 0.93, up: 0.93, fore: 0.93, ur: 0.82, er: 0.82, wr: 0.86, hand: 0.92, thigh: 0.92, shin: 0.9, foot: 0.94, stance: 0.96, g: { hip: 0.93, headUp: 12, headX: -2 }, tuft: 0.8 },
  chimpanzee: { sw: 0.8, cw: 0.82, ww: 0.84, hw: 0.84, trap: 0.5, torso: 0.94, up: 1.04, fore: 1.12, ur: 0.74, er: 0.72, wr: 0.74, hand: 1.0, thigh: 0.74, shin: 0.76, bd: 0.92, g: { hip: 1.1, headUp: 14, elbow: -6, fwd: 4 }, tuft: 0.6, long: 1.25 },
  orangutan: { sw: 0.84, cw: 0.9, ww: 1.1, hw: 0.8, trap: 0.34, torso: 0.98, up: 1.3, fore: 1.34, ur: 0.8, er: 0.76, wr: 0.74, hand: 1.0, thigh: 0.8, shin: 0.8, stance: 0.92, bd: 1.22, g: { hip: 0.7, headUp: -8, headX: 6, elbow: 14, boardY: -14 }, hair: 54, long: 1.5, bow: 16, hang: true, fur: { base: "#B0521F", far: "#96441A", shade: "#8C3F17", lit: "#C2632E", nl: "#BC5C27", ns: "#A1491B" } },
  "orangutan-pads": { sw: 0.94, cw: 1.02, ww: 1.2, hw: 0.86, trap: 0.4, torso: 1.0, up: 1.3, fore: 1.34, ur: 0.9, er: 0.84, wr: 0.8, hand: 1.06, thigh: 0.86, shin: 0.84, stance: 0.96, bd: 1.34, g: { hip: 0.7, headUp: -10, headX: 6, elbow: 16, boardY: -14 }, hair: 70, long: 1.5, bow: 18, hang: true, pouch: true, fur: { base: "#B0521F", far: "#96441A", shade: "#8C3F17", lit: "#C2632E", nl: "#BC5C27", ns: "#A1491B" } },
});
export function ofKind(B, K) {
  const o = { ...B, g: { ...(B.g || {}) } };
  for (const [k, v] of Object.entries(K)) if (typeof v === "number" && typeof o[k] === "number") o[k] *= v;
  const g = K.g || {}; if (g.hip) o.g.hip = (o.g.hip || o.hipY * 0.74) * g.hip;
  for (const k of ["headUp", "headX", "elbow", "boardY", "fwd"]) if (g[k]) o.g[k] = (o.g[k] || (k === "headUp" ? 30 : 0)) + g[k];
  o.bd = Math.max(o.bd, B.bd); return o;
}
/* Finer shaping under a build: five numbers from -1 to 1. Each moves a few
   of the build's numbers by a bounded share, so no setting can break a
   drawing. They change the look only: a game's box never follows them. */
export const SLIDERS = Object.freeze({
  height:    { torso: 0.2, hipY: 0.28, up: 0.14, fore: 0.14, hip: 0.28 },
  shoulders: { sw: 0.26, cw: 0.14, trap: 0.42, ur: 0.2 },
  belly:     { ww: 0.42, hw: 0.2, bd: 0.7 },
  arms:      { up: 0.26, fore: 0.26, ur: 0.38, er: 0.4, wr: 0.34, hand: 0.2 },
  legs:      { hip: 0.38, hipY: 0.38, thigh: 0.22, shin: 0.22 },
});
export function shaped(B, sh) {
  if (!sh) return B; const o = { ...B, g: { ...(B.g || {}) } };
  for (const [name, row] of Object.entries(SLIDERS)) { const v = Math.max(-1, Math.min(1, Number(sh[name]) || 0)); if (!v) continue;
    for (const [k, share] of Object.entries(row)) { if (k === "hip") o.g.hip = (o.g.hip || o.hipY * 0.74) * (1 + v * share); else o[k] *= 1 + v * share; } }
  return o;
}
/* Long hair that hangs from the under side of an arm or the back, in locks
   of different lengths. */
export function drape(ops, a, b, r0, r1, n, len, tone) {
  let s = "";
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, c = mix(a, b, t), r = r0 + (r1 - r0) * t, x = c[0] + ((i * 5) % 3 - 1) * 3, y = c[1] + r * 0.45, w = 8 + ((i * 3) % 4) * 2.4, L = Math.max(2, Math.min(len * [1, 0.55, 1.25, 0.75, 0.95, 0.5, 1.15][i % 7], GROUND - (y + r * 0.4))), sway = (((i * 3) % 5) - 2) * 3.4;
    s += `M${f(x - w)},${f(y)}C${f(x - w * 0.9 + sway * 0.3)},${f(y + L * 0.5)} ${f(x - w * 0.2 + sway)},${f(y + L * 0.86)} ${f(x + sway * 1.5)},${f(y + r * 0.4 + L)}C${f(x + w * 0.5 + sway)},${f(y + L * 0.8)} ${f(x + w + sway * 0.3)},${f(y + L * 0.45)} ${f(x + w)},${f(y)}Z`; }
  ops.push({ d: s, fill: "fur", tone, part: "hair", min: 40 });
}

export function body(build = "oak", stance = "ready", o = {}) {
  const K0 = KINDS[o.kind] || KINDS.gorilla, own = o.own || {}, K = K0.hair ? { ...K0, hair: K0.hair * ({ short: 0.55, long: 1, longest: 1.45 }[own.hair] || 1) } : K0;
  const B = shaped(ofKind(typeof build === "string" ? BUILDS[build] || BUILDS.oak : build, K), o.shape), G = B.g || {}, ops = [], wear = o.wear || [], tk = (K.tuft ?? 1) * ({ short: 0.35, shaggy: 1.7 }[own.shag] || 1);
  /* A band of the coat's second tone along one side of a limb: toward the light on a dark coat, away from it on a light one. */
  const band = (a, ra, b, rb, side, s0, e0, tone, extra = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * side, ny = (dx / d) * side, at = (t, k) => { const c = mix(a, b, t), r = (ra + (rb - ra) * t) * k; return [c[0] + nx * r, c[1] + ny * r]; };
    /* A lock of the coat's second tone: it follows the limb's edge, tapers to a point at each end, and is broken along its inner edge as fur is. */
    let p = `M${pt(at(s0, 0.86))}Q${pt(at((s0 + e0) / 2, 0.98))} ${pt(at(e0, 0.86))}`; const n = 6;
    for (let i = 1; i < n; i++) { const t = e0 + ((s0 - e0) * i) / n, deep = 0.86 - 0.5 * Math.sin((Math.PI * i) / n); p += `L${pt(at(t + (e0 - s0) * 0.06, deep + 0.16))}L${pt(at(t, deep))}`; }
    ops.push({ d: p + "Z", fill: tone, min: 96, part: "plane", ...extra }); };
  const hipY = G.hip || B.hipY * 0.74, tor = B.torso, hc = [-10, -hipY], sc = [hc[0] + 16 + (G.fwd || 0), hc[1] - tor], sw = B.sw, sf = sw * 0.8;
  const yc = sc[1] + tor * 0.34, yw = sc[1] + tor * 0.72, belly = Math.max(-26, Math.min(90, (B.bd - 84) * 0.5));
  /* Joints. n is the near side (the viewer's left), f the far. */
  const Sn = [sc[0] - sw + 8, sc[1] + 14], Sf = [sc[0] + sf - 6, sc[1] + 8];
  const bk = G.board || 1.22, bc = [hc[0] + 30 + belly * 0.5, hc[1] - tor * 0.3 + (G.boardY || 0)], bdeg = -7;
  const end = (s) => rot([bc[0] + s * 80 * bk, bc[1] + 4], bc, bdeg);
  /* An orangutan lets its near arm hang to the ground and holds the board in the far one. */
  const ST = POSES3[stance] || STANCE3[stance] || STANCE3.ready, held = ST.board || "hands";
  const hang = !!K.hang && stance in { ready: 1, undefined: 1 }; let Wf = end(1), Wn = hang ? [Sn[0] - B.ur * 0.9 - 18, -B.hand * 0.8] : end(-1);
  let En = hang ? [Sn[0] - B.ur * 0.9 - 30, Math.min(Sn[1] + B.up * 0.94, -B.fore * 0.72)] : [Sn[0] - 16 - (G.elbow || 0), Sn[1] + B.up * 0.8], Ef = [Sf[0] + 22 + (G.elbow || 0) * 0.6, Sf[1] + B.up * 0.74];
  /* A stance moves the arms and the board; the legs and the trunk stay the build's own. */
  let bC = bc, bD = bdeg, bK = bk;
  if (held === "side") { /* the board stood on end at the far hip, the far hand on its top; the near fist on the hip or hanging */
    bD = -82; bK = bk * 0.94; bC = [hc[0] + B.hw + belly * 0.4 + 44, hc[1] - 6]; Ef = [Sf[0] + 30, Sf[1] + B.up * 0.66]; { const low = bC[1] + 82 * bK - GROUND; if (low > 0) bC = [bC[0], bC[1] - low]; } Wf = [bC[0] + 2, bC[1] - 78 * bK];
    if (ST.near === "hip") { En = [Sn[0] - 44, Sn[1] + B.up * 0.62]; Wn = [hc[0] - B.hw * 0.86, hc[1] - 18]; }
    else if (ST.near === "up") { /* the near arm thrown up and out, the hand open above the head */ En = [Sn[0] - B.up * 0.5, Sn[1] - B.up * 0.5]; Wn = [En[0] - B.fore * 0.12, En[1] - B.fore * 0.9]; }
    else { En = [Sn[0] - 20, Sn[1] + B.up * 0.86]; Wn = [En[0] + 14, Math.min(En[1] + B.fore * 0.82, -B.hand * 1.2)]; } }
  if (held === "back") { En = [Sn[0] + 2, yc + 62]; Ef = [Sf[0] + 8, yc + 52]; Wn = [sc[0] + B.cw * 0.46, yc + 34]; Wf = [sc[0] - B.cw * 0.3, yc + 58]; }
  if (held === "high") { bC = [bc[0] + 6, bc[1] - tor * 0.12]; bD = -12; Wn = rot([bC[0] - 80 * bk, bC[1] + 4], bC, bD); Wf = rot([bC[0] + 80 * bk, bC[1] + 4], bC, bD); En = [En[0] - 14, En[1] - 10]; Ef = [Ef[0] + 10, Ef[1] - 8]; }
  const Hn = [hc[0] - B.hw * 0.52, hc[1] + 4], Hf = [hc[0] + B.hw * 0.46, hc[1] + 6];
  const Fn = [-B.stance - 4, -22], Ff = [B.stance + 12, -22];
  const Kn = [(Hn[0] + Fn[0]) / 2 - 20 - (K.bow || 0), (Hn[1] + Fn[1]) / 2 + 6], Kf = [(Hf[0] + Ff[0]) / 2 + 22 + (K.bow || 0), (Hf[1] + Ff[1]) / 2 + 4];
  const headC = [sc[0] + 26 + (G.headX || 0) + (ST.headX || 0), sc[1] - (G.headUp ?? 30) - (ST.headUp || 0)], hs = B.hs || 1;
  const cloth = (hook, J) => { for (const w of wear) { const id = typeof w === "string" ? w : w.id, def = WEAR3[id]; if (def && def[hook]) def[hook](ops, J, { c0: "#5f6f3a", c1: "#d1a93c", ...(def.colors || {}), ...(typeof w === "object" ? w : {}) }); } };
  if (held === "back") gboard(ops, [Sn[0] + 14, sc[1] - B.trap * 0.2 + 6], 60, bk * 0.92);
  /* The far arm's upper part lies behind the trunk. */
  ops.push({ d: capsule(Sf, B.ur * 0.92, Ef, B.er * 0.92), fill: "fur", tone: "far", part: "arm-far" });
  tufts(ops, Sf, B.ur * 0.92, Ef, B.er * 0.92, -1, [0.45, 0.75], 14 * tk);
  if (K.hair) drape(ops, Sf, Ef, B.ur, B.er, 5, K.hair * 0.9, "far");
  cloth("far", { B, Sf, Ef, Wf });
  /* The legs, short and bent, the knees turned out. */
  ops.push({ d: capsule(Hf, B.thigh, Kf, B.thigh * 0.84) + capsule(Kf, B.thigh * 0.84, Ff, Math.min(B.shin * 0.86, ANKLE)), fill: "fur", tone: "far", part: "leg-far" });
  apeFoot(ops, [Ff[0] + 4, 0], B.foot + 6, 1, K.long);
  ops.push({ d: capsule(Hn, B.thigh * 1.06, Kn, B.thigh * 0.9) + capsule(Kn, B.thigh * 0.9, Fn, Math.min(B.shin * 0.9, ANKLE)), fill: "fur", part: "leg-near" });
  tufts(ops, Hn, B.thigh * 1.06, Kn, B.thigh * 0.9, 1, [0.5], 12);
  band(Hn, B.thigh * 1.06, Kn, B.thigh * 0.9, -1, 0.3, 0.95, "nshade"); band(Hn, B.thigh * 1.06, Kn, B.thigh * 0.9, 1, 0.2, 0.8, "nlit");
  apeFoot(ops, [Fn[0] - 2, 0], B.foot + 4, -1, K.long);
  /* The trunk: the back's rise behind the head, the near shoulder forward
     and large, the far one turned away, the belly toward the far side. */
  const trunk = [
    [sc[0] - sw * 0.34, sc[1] - B.trap - 6], [sc[0] - sw * 0.74, sc[1] - B.trap * 0.5], [Sn[0] - B.ur * 0.72, Sn[1] + 4], [Sn[0] - B.ur * 0.5, Sn[1] + 44],
    [sc[0] - B.cw + 4, yc + 14], [hc[0] - B.ww + 2, yw], [hc[0] - B.hw - 6, hc[1] - 6], [hc[0] - B.hw * 0.6, hc[1] + B.thigh * 0.62], [hc[0] + 2, hc[1] + B.thigh * 0.46],
    [hc[0] + B.hw * 0.62, hc[1] + B.thigh * 0.56], [hc[0] + B.hw * 0.96 + belly * 0.4, hc[1] - 8], [hc[0] + B.ww * 0.94 + belly, yw + 4], [sc[0] + B.cw * 0.9 + belly * 0.3, yc + 8],
    [Sf[0] + B.ur * 0.5, Sf[1] + 30], [Sf[0] + B.ur * 0.4, Sf[1] - 6], [sc[0] + sf * 0.5, sc[1] - B.trap * 0.36], [sc[0] + sw * 0.1, sc[1] - B.trap],
  ];
  if (K.hair) { drape(ops, [sc[0] - sw * 0.7, sc[1] + 20], [sc[0] - B.cw + 6, yc + 40], 4, 4, 4, K.hair * 0.8); drape(ops, [sc[0] - B.cw + 10, yc + 30], [hc[0] - B.hw + 6, hc[1] + 6], 6, 6, 6, K.hair * 0.9); drape(ops, [hc[0] - B.hw * 0.4, hc[1] + B.thigh * 0.3], [hc[0] + B.hw * 0.8, hc[1] + B.thigh * 0.2], 4, 4, 5, K.hair * 0.5); }
  ops.push({ d: blob(trunk, 0.92), fill: "fur", part: "trunk" });
  if (K.pouch) ops.push({ d: curve([[headC[0] - 44, headC[1] + 74 * hs], [headC[0] - 4, headC[1] + 104 * hs], [headC[0] + 46, headC[1] + 78 * hs]]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "pouch" });
  /* Fur breaks the edge at the shoulder and the flank. */
  tufts(ops, [sc[0] - sw * 0.2, sc[1] - B.trap], 10, [Sn[0] - 4, Sn[1] - 6], B.ur * 0.8, 1, [0.66, 0.92], 13 * tk);
  tufts(ops, [sc[0] - B.cw + 6, yc + 20], 8, [hc[0] - B.hw - 2, hc[1] - 10], 8, 1, [0.25, 0.6], 12);
  /* Planes of the coat. */
  ops.push({ d: curve([[sc[0] - sw * 0.2, sc[1] - B.trap + 9], [sc[0] - sw * 0.66, sc[1] - B.trap * 0.5 + 9], [Sn[0] - B.ur * 0.5, Sn[1] + 10]]), stroke: "nlit", w: 9, clip: "trunk", min: 96, part: "plane" });
  ops.push({ d: blob([[sc[0] + B.cw * 0.92 + belly * 0.3, yc + 4], [hc[0] + B.ww * 0.96 + belly, yw + 2], [hc[0] + B.hw + belly * 0.4, hc[1] - 4], [hc[0] + 6, hc[1] + B.thigh * 0.5], [hc[0] - B.ww * 0.34, hc[1] - 4], [hc[0] + B.ww * 0.36 + belly * 0.5, yw + 14], [sc[0] + B.cw * 0.5 + belly * 0.3, yc + 40]], 0.9), fill: "shade", clip: "trunk", part: "plane", min: 64 });
  /* A silver back, for a grown male gorilla: seen from the front it shows along the back's edge, the flank, and the hip. */
  const silver = own.saddle && K0.saddle ? (own.saddle === "broad" ? 1 : 0.6) : 0;
  if (silver) { const w = 34 + 30 * silver, low = silver === 1 ? [hc[0] - B.hw + w * 0.7, hc[1] + 16] : [hc[0] - B.ww + w * 0.6, yw + 6];
    const inner = [[sc[0] + sw * 0.02, sc[1] - B.trap * 0.5], [Sn[0] + B.ur * 0.9, Sn[1] + 6], [sc[0] - B.cw + w, yc + 16], [hc[0] - B.ww + w * 0.9, yw - 4], low];
    ops.push({ d: blob([[sc[0] - sw * 0.1, sc[1] - B.trap - 40], ...inner, [low[0] - 120, low[1] + 10], [sc[0] - B.cw - 120, yc], [sc[0] - sw - 80, sc[1] - B.trap - 40]], 0.8), fill: "silver", clip: "trunk", min: 28, part: "saddle" });
    for (let i = 0; i < inner.length - 1; i++) tufts(ops, inner[i], 4, inner[i + 1], 4, -1, [0.3, 0.7], 16, "silver", { clip: "trunk" }); }
  /* The chest: one line under each side of it, as the mark draws a brow. */
  if (held !== "back") ops.push({ d: curve([[sc[0] + sf * 0.56, yc + 2], [sc[0] + sf * 0.34, yc + 8], [sc[0] + 16, yc + 5]]) + curve([[sc[0] - 8, yc + 6], [sc[0] - sw * 0.32, yc + 12], [Sn[0] + B.ur * 1.0, yc + 2]]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "chest" });
  if (own.second) { const cL = [[sc[0] - sw * 0.2, sc[1] + 8], [sc[0] - B.cw * 0.5, yc + 6], [hc[0] - B.ww * 0.3, yw + 6], [hc[0] + 10 + belly * 0.4, hc[1] - 12]], cR = [[hc[0] + 10 + belly * 0.4, hc[1] - 12], [hc[0] + B.ww * 0.56 + belly * 0.7, yw + 4], [sc[0] + B.cw * 0.6 + belly * 0.3, yc + 6], [sc[0] + sf * 0.36, sc[1] + 6]];
    ops.push({ d: blob([...cL, ...cR.slice(1)], 0.9), fill: "second", clip: "trunk", part: "second" });
    for (let i = 0; i < 3; i++) { tufts(ops, cL[i], 3, cL[i + 1], 3, 1, [0.3, 0.72], 15, "second", { clip: "trunk" }); tufts(ops, cR[i + 1], 3, cR[i], 3, 1, [0.3, 0.72], 15, "second", { clip: "trunk" }); } }
  if (own.second && held !== "back") ops.push({ d: curve([[sc[0] + sf * 0.56, yc + 2], [sc[0] + sf * 0.34, yc + 8], [sc[0] + 16, yc + 5]]) + curve([[sc[0] - 8, yc + 6], [sc[0] - sw * 0.32, yc + 12], [Sn[0] + B.ur * 1.0, yc + 2]]), stroke: "paper", w: 4, clip: "trunk", min: 44 });
  ops.push({ slot: "trunk" });
  if (held === "back") ops.push({ d: curve([[Sn[0] + 10, sc[1] - B.trap * 0.2], [sc[0] + 6, yc + 10], [hc[0] + B.ww * 0.8 + belly, yw + 10]]), stroke: "#7a5a2e", w: 10, clip: "trunk", cap: "butt", part: "strap" });
  cloth("trunk", { B, sc, hc, yc, yw, Sn, Sf, sw, sf, belly, trunk, tor });
  /* The far forearm comes round to the board's far end. */
  ops.push({ d: capsule(Ef, B.er * 0.92, Wf, B.wr * 0.95), fill: "fur", tone: "far", part: "forearm-far" });
  tufts(ops, Ef, B.er * 0.92, Wf, B.wr * 0.95, -1, [0.25, 0.55], 15 * tk);
  if (K.hair) drape(ops, Ef, mix(Ef, Wf, 0.86), B.er, B.wr, 6, K.hair * 1.0, "far");
  ops.push({ d: sideLine(Ef, B.er * 0.92, Wf, B.wr * 0.95, 1, 0.15, 0.8, 1), stroke: "paper", w: 3.6, clip: "trunk", min: 44 });
  if (own.second) { ops.push({ d: capsule(mix(Ef, Wf, 0.34), 3, Wf, B.wr * 0.95), fill: "second", part: "second" }); tufts(ops, Wf, B.wr * 0.8, mix(Ef, Wf, 0.3), 6, 1, [0.2, 0.5], 13, "second"); }
  cloth("farfore", { B, Sf, Ef, Wf });
  if (held !== "back") gboard(ops, bC, bD, bK);
  /* The near arm, over all. */
  ops.push({ d: capsule(Sn, B.ur * 1.08, En, B.er * 1.04) + capsule(En, B.er * 1.04, Wn, B.wr * 1.04), fill: "fur", part: "arm-near" });
  tufts(ops, Sn, B.ur * 1.08, En, B.er, 1, [0.35, 0.62, 0.86], 15 * tk);
  tufts(ops, En, B.er * 1.04, Wn, B.wr * 1.04, 1, [0.12, 0.38, 0.62], 19 * tk);
  if (K.hair) { drape(ops, mix(Sn, En, 0.1), En, B.ur, B.er, hang ? 5 : 5, K.hair * (hang ? 0.8 : 1)); if (hang) { tufts(ops, En, B.er * 1.04, Wn, B.wr * 1.04, 1, [0.05, 0.22, 0.4, 0.58, 0.74], K.hair * 0.62); tufts(ops, En, B.er * 1.04, Wn, B.wr * 1.04, -1, [0.12, 0.34, 0.56], K.hair * 0.5); drape(ops, [En[0] - B.er, En[1] - 10], [En[0] + B.er, En[1] - 4], 4, 4, 3, K.hair * 0.9); } else drape(ops, En, mix(En, Wn, 0.78), B.er, B.wr, 5, K.hair * 0.9); }
  if (silver) band(Sn, B.ur * 1.08, En, B.er * 1.04, 1, 0.0, 0.5 + 0.3 * silver, "silver", { min: 28 });
  band(Sn, B.ur * 1.08, En, B.er * 1.04, 1, 0.02, 0.5, "nlit"); band(Sn, B.ur * 1.08, En, B.er * 1.04, -1, 0.35, 0.95, "nshade"); band(En, B.er * 1.04, Wn, B.wr * 1.04, hang ? -1 : 1, 0.15, 0.8, hang ? "nshade" : "nlit");
  ops.push({ d: sideLine(Sn, B.ur * 1.08, En, B.er * 1.04, -1, 0.3, held === "back" ? 0.72 : 1.0, 1.5), stroke: "paper", w: 4, clip: "trunk", min: 28, part: "armline" });
  if (own.second) { ops.push({ d: capsule(mix(En, Wn, 0.3), 3, Wn, B.wr * 1.04), fill: "second", part: "second" }); tufts(ops, Wn, B.wr * 0.9, mix(En, Wn, 0.26), 6, -1, [0.2, 0.5], 14, "second"); tufts(ops, Wn, B.wr * 0.9, mix(En, Wn, 0.26), 6, 1, [0.25, 0.55], 14, "second"); }
  if (held === "back") ops.push({ d: sideLine(En, B.er * 1.04, Wn, B.wr * 1.04, 1, 0.34, 0.96, 1) + sideLine(En, B.er * 1.04, Wn, B.wr * 1.04, -1, 0.2, 0.96, 1), stroke: "paper", w: 4, clip: "trunk", min: 28 });
  cloth("arm", { B, Sn, En, Wn });
  const gl = (wear.map((w) => (typeof w === "string" ? { id: w } : w)).find((w) => w.id === "gloves") || null), glove = gl ? gl.c0 || WEAR3.gloves.colors.c0 : "fur";
  if (hang) { ops.push({ d: blob([[Wn[0] - B.hand * 0.9, Wn[1] - B.hand * 0.6], [Wn[0] + B.hand * 0.7, Wn[1] - B.hand * 0.8], [Wn[0] + B.hand * 1.5, Wn[1] + B.hand * 0.2], [Wn[0] + B.hand * 1.2, -1], [Wn[0] - B.hand * 0.7, -1]]), stroke: "paper", w: 7, min: 40, part: "hand-edge" }); ops.push({ d: blob([[Wn[0] - B.hand * 0.9, Wn[1] - B.hand * 0.6], [Wn[0] + B.hand * 0.7, Wn[1] - B.hand * 0.8], [Wn[0] + B.hand * 1.5, Wn[1] + B.hand * 0.2], [Wn[0] + B.hand * 1.2, -1], [Wn[0] - B.hand * 0.7, -1]]), fill: "fur", part: "hand" }); ops.push({ d: [0.2, 0.6, 1.0].map((u) => `M${f(Wn[0] + B.hand * u)},${f(Wn[1] - B.hand * 0.1)}L${f(Wn[0] + B.hand * (u + 0.15))},-3`).join(""), stroke: "paper", w: 2.6, min: 56 }); }
  else if (held === "hands" || held === "high") grip(ops, [Wn[0] - 2, Wn[1] + 2], B.hand * 1.12, 1, bD + 6, K.long, glove);
  else fistAt(ops, Wn, B.hand * 1.1, held === "back" ? 80 : ST.near === "hip" ? -60 : 10, glove);
  if (held === "hands" || held === "high") grip(ops, [Wf[0] + 2, Wf[1] + 2], B.hand * 1.02, -1, -bD + 4, K.long, glove);
  else if (held === "side") grip(ops, [Wf[0], Wf[1] - 2], B.hand * 1.02, -1, 84, K.long, glove);
  /* folded: the far hand lies under the near arm */
  cloth("over", { B, Sn, En, Wn, Sf, Ef, Wf, Kn, Fn, Kf, Ff, K });
  const shoulder = [Sn[0] + 6, sc[1] - (16 + B.trap * 0.5)];
  /* The box holds the head's whole square, and the tallest thing that can stand at the shoulder. */
  const top = Math.min(headC[1] - 140 * hs, shoulder[1] - 172 * hs) - 4, left = Math.min(En[0] - B.er - 26, Fn[0] - B.foot - 22, headC[0] - 150 * hs, shoulder[0] - 52 * hs, Wn[0] - B.hand * 2), right = Math.max(Ef[0] + B.er + 22, Wf[0] + B.hand * 2.4, held === "side" ? bC[0] + 44 : 0, Ff[0] + B.foot + 26, headC[0] + 150 * hs), bottom = 10;
  /* The frame is fitted to what is drawn: where a hand, a board, or a lock
     of fur reaches past the box the joints give, the box is widened to
     hold it with room to spare. Its foot never moves. */
  const [ex0, ey0, ex1] = extent(ops), L = Math.min(left, ex0 - 6), T = Math.min(top, ey0 - 6), R = Math.max(right, ex1 + 6), fit = [L, T, R - L, -T + UNDER];
  return {
    ops, head: { x: headC[0], y: headC[1], s: hs, rot: (G.tilt || 0) + (ST.tilt || 0) },
    slots: { head: headC, shoulder, hip: [hc[0] - B.ww * (hang ? 0.12 : 0.5), yw + (hang ? 10 : 2)], strap: [sc[0] - B.cw * 0.34, sc[1] + 62] },
    box: fit, points: { head: headC, hands: [Wn, Wf], feet: [0, 0], chest: [sc[0] - B.cw * 0.42, yc - 22] }, fur: K.fur || null,
  };
}
function fistAt(ops, c, r, deg, fill = "fur") {
  ops.push({ d: capsule(c, r, c, r), fill, part: "hand" });
  ops.push({ d: [-0.42, 0, 0.42].map((u) => `M${pt(rot([c[0] + u * r, c[1] + r * 0.15], c, deg))}L${pt(rot([c[0] + u * r * 1.1, c[1] + r * 0.86], c, deg))}`).join(""), stroke: "paper", w: 2.6, min: 56 });
}
/* The stances. board: "hands" (held at the belly), "high" (raised to type),
   "side" (stood on end at the hip). A fifth, arms folded with the board
   slung on the back ("back"), was drawn and left out: it did not read. */
/* What a game asks of a body and a person does not choose: "throw", one
   arm up to throw or to cheer, the board stood at the far hip. */
export const POSES3 = Object.freeze({
  throw: { board: "side", near: "up", headUp: 8, tilt: -5 },
});
export const STANCE3 = Object.freeze({
  ready:   { board: "hands" },
  typing:  { board: "high", tilt: 7, headX: 4, headUp: -8 },
  proud:   { board: "side", near: "hip", headUp: 10, tilt: -4 },
  relaxed: { board: "side", near: "hang", tilt: 3 },
});/* Clothing comes in a later release; a garment will be a list of parts of
   this skeleton, cut by the trunk's own outline. */
export const WEAR3 = {};

/* Coats. Each is a fur for the light theme and a fur for the dark, the same
   hue at two depths, so that it stands 3 to 1 or better from the page and
   from a card in its own theme. The face stays the theme's paper. */
/* A coat's id is kept in a person's record and never changes. Its name is
   what the page says, in a word the site already has where one fits. */
export const COATS = Object.freeze({
  umber:    { name: "Cocoa",    light: "#3b2a20", dark: "#b99c88" },
  chestnut: { name: "Walnut", light: "#6b3a1e", dark: "#cf9466" },
  russet:   { name: "Copper",   light: "#8c3f17", dark: "#d9824a" },
  sand:     { name: "Sand",     light: "#7a6238", dark: "#dcc79c" },
  ash:      { name: "Ash",      light: "#4b4d50", dark: "#c6c9cc" },
  slate:    { name: "Slate",    light: "#39485a", dark: "#a9b9cc" },
  moss:     { name: "Moss",     light: "#3f4d2b", dark: "#b0c08e" },
  plum:     { name: "Plum",     light: "#4d3152", dark: "#c9a6cf" },
});
export const GROUNDS = Object.freeze({ light: ["#ffffff", "#ebebe9"], dark: ["#111111", "#242424"] });
export const coatTones = (c) => ({ base: c, far: blend(c, "#000000", 0.16), shade: blend(c, "#000000", 0.22), lit: c, nl: blend(c, "#ffffff", 0.08), ns: blend(c, "#000000", 0.08) });
