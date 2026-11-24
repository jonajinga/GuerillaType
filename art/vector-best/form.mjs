/* Shading drawn per form (the second pass, art/vector-best).

   The first pass shaded a shape with a copy of itself moved toward the
   light: a band of even width along every edge that faced away. Here the
   width of a band follows the form. The outline is walked point by
   point; where the surface turns toward the light (hi) or away from it
   (lo) the band widens, and where it turns side-on the band tapers to
   nothing. So a crown gets a long highlight that thins out over the
   brow, a jaw a shadow that is deepest under the chin, and every band
   ends in a point, never square. Made things (a keyboard, a frame, a
   shelf) keep the even bevel of shade.mjs: that is what a made edge
   looks like.

   lightBands(d, o) returns the path of the band, to be filled with a
   tone and kept inside the shape. */

import { r2 } from "./shade.mjs";

/* The light: from the upper left, a little more from above. */
export const LIGHT = (() => { const x = -0.6, y = -0.8, n = Math.hypot(x, y); return [x / n, y / n]; })();

const NUM = /[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g;

/* A path's subpaths as dense point lists (about one unit apart). */
export function samplePath(d, step = 1) {
  const tok = d.match(NUM) || [];
  const subs = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, cmd = "", i = 0, lc = null;
  const num = () => parseFloat(tok[i++]);
  const push = (px, py) => cur.push([px, py]);
  const line = (x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x, y1 - y) / step)); for (let k = 1; k <= n; k++) push(x + (x1 - x) * k / n, y + (y1 - y) * k / n); x = x1; y = y1; };
  const cubic = (x1, y1, x2, y2, x3, y3) => {
    const len = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
    const n = Math.max(2, Math.ceil(len / step));
    for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); }
    lc = [x2, y2]; x = x3; y = y3;
  };
  const quad = (x1, y1, x2, y2) => cubic(x + 2 / 3 * (x1 - x), y + 2 / 3 * (y1 - y), x2 + 2 / 3 * (x1 - x2), y2 + 2 / 3 * (y1 - y2), x2, y2);
  const arc = (rx, ry, rot, large, sweep, x2, y2) => {
    // endpoint to center (SVG spec F.6.5), rotation assumed small or zero
    const phi = rot * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi);
    const dx = (x - x2) / 2, dy = (y - y2) / 2, x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy;
    let lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    const sign = large === sweep ? -1 : 1;
    const co = sign * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p) / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
    const cxp = co * rx * y1p / ry, cyp = -co * ry * x1p / rx;
    const cx = cp * cxp - sp * cyp + (x + x2) / 2, cy = sp * cxp + cp * cyp + (y + y2) / 2;
    const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
    const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
    const n = Math.max(4, Math.ceil(Math.abs(dt) * Math.max(rx, ry) / step));
    for (let k = 1; k <= n; k++) { const t = t1 + dt * k / n; push(cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp); }
    x = x2; y = y2;
  };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "M") { const a = num() + ox, b = num() + oy; cur = [[a, b]]; subs.push(cur); x = sx = a; y = sy = b; cmd = rel ? "l" : "L"; }
    else if (C === "L") line(num() + ox, num() + oy);
    else if (C === "H") line(num() + ox, y);
    else if (C === "V") line(x, num() + (rel ? y : 0));
    else if (C === "C") { const a = [num() + ox, num() + oy, num() + ox, num() + oy, num() + ox, num() + oy]; cubic(...a); }
    else if (C === "S") { const r = lc ? [2 * x - lc[0], 2 * y - lc[1]] : [x, y]; const a = [num() + ox, num() + oy, num() + ox, num() + oy]; cubic(r[0], r[1], ...a); }
    else if (C === "Q") { const a = [num() + ox, num() + oy, num() + ox, num() + oy]; quad(...a); }
    else if (C === "A") { const a = [num(), num(), num(), num(), num(), num() + ox, num() + oy]; arc(...a); }
    else if (C === "Z") { if (Math.hypot(x - sx, y - sy) > 0.01) line(sx, sy); x = sx; y = sy; }
    else i++;
    if (C !== "C" && C !== "S") lc = null;
  }
  return subs.filter((s) => s.length > 3);
}

const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return a / 2; };

/* The band along the outline that faces (hi) or turns from (lo) the
   light. o: W (its widest), side "hi" or "lo", power (how fast it
   tapers as the surface turns; higher is a tighter band), from (the
   facing below which there is none, -1 to 1), only (a box [x0, y0, x1,
   y1] the band keeps to, for one form of a shape), light. */
const cache = new Map();
export function lightBands(d, o = {}) {
  const key = d + JSON.stringify(o);
  if (cache.has(key)) return cache.get(key);
  const W = o.W ?? 6, side = o.side || "hi", power = o.power ?? 1.3, from = o.from ?? 0.15;
  const L = o.light || LIGHT, dir = side === "hi" ? L : [-L[0], -L[1]];
  let out = "";
  for (const raw of samplePath(d, 1)) {
    // thin the points to about two units apart
    const p = raw.filter((_, k) => k % 2 === 0);
    if (p.length < 4) continue;
    const s = area(p) > 0 ? 1 : -1, n = p.length;
    const nor = p.map((_, k) => {
      const a = p[(k - 2 + n) % n], b = p[(k + 2) % n];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      return [s * ty, -s * tx];
    });
    let w = nor.map(([nx, ny], k) => {
      const f = nx * dir[0] + ny * dir[1];
      const inBox = !o.only || (p[k][0] >= o.only[0] && p[k][1] >= o.only[1] && p[k][0] <= o.only[2] && p[k][1] <= o.only[3]);
      return inBox ? W * Math.pow(Math.max(0, (f - from) / (1 - from)), power) : 0;
    });
    // smooth the width along the outline, so a corner does not notch it
    for (let pass = 0; pass < 3; pass++) w = w.map((_, k) => (w[(k - 2 + n) % n] + 2 * w[(k - 1 + n) % n] + 3 * w[k] + 2 * w[(k + 1) % n] + w[(k + 2) % n]) / 9);
    // each run where the band has width is one closed shape
    const on = w.map((v) => v > 0.12);
    if (on.every(Boolean)) on[w.indexOf(Math.min(...w))] = false;
    let start = on.findIndex((v) => !v);
    if (start < 0) continue;
    for (let k = 1; k <= n; k++) {
      const a = (start + k) % n;
      if (on[a] && !on[(a - 1 + n) % n]) {
        const run = []; let b = a; while (on[b]) { run.push(b); b = (b + 1) % n; if (b === a) break; }
        if (run.length < 3) continue;
        const outer = run.map((j) => p[j]), inner = run.map((j) => [p[j][0] - nor[j][0] * w[j], p[j][1] - nor[j][1] * w[j]]).reverse();
        out += "M" + outer.concat(inner).map(([x, y]) => `${r2(x)},${r2(y)}`).join(" L") + " Z ";
      }
    }
  }
  out = out.trim();
  cache.set(key, out);
  return out;
}
