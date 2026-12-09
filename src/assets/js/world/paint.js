/* The world's painter (plans/world.md, "Painting" and "Geometry in the build"). The build walks every drawing once
   (scripts/world-bake.mjs, with the kit's render() ported in scripts/lib/world-walk.mjs) and keeps a packed list of what to
   paint; this module turns a list back into paths and paints it onto a canvas, with no SVG and no image to decode.

   A packed picture is { a, b, o, d?, g? }: every number a tenth of a screen unit at S = 32, as an integer, relative to a: the
   screen point where the drawing's origin falls. b is its bounds. o is one flat list of operations:
     0 open a group | 1 open a group with the rim | 2 close it
     3 fill:    paint, stroke (-1 the line's color, -2 none, else a paint), glass (0 or 1), paths
     4 shade:   paint, paths
     5 line:    stroke, rank (0 inner, 1 fine), paths
     6 streak:  paint, paths (a shine or a glint, shown only at S = 40 or more, as the kit draws it)
     7 drawn:   fill (-2 none), stroke (-2 none), the stroke's width, opacity in hundredths, a count of dashes and each, paths:
                a path as an SVG drawing has it (the outsides' trees and bushes), its widths in drawing units
   paths: a count, then for each a head (n << 1 | closed, or -1 - k for the k-th of d, a path with arcs) and n points as steps
   from the last point. A paint or a stroke is an index into the file's table of tokens: var(--name) or url(#id), never a
   color, so one list serves every theme and every time of day. g holds the list's gradients: [id, token, x1, y1, x2, y2].

   decode(pic, tokens, opts) gives the list as paths at the page's zoom; paint(list, opts) lays it onto a canvas. The kit's
   outline filter (a group's shape grown by the ring, in the line's color, under the group) is painted as a stroke under
   each opaque path; its rim filter (dark metal's top-left edge, in --q-rim, which only a dark theme shows) as a layer.

   Written fresh for the site. */

export const BAKE_S = 32;
export const STREAK_S = 40;
const GLASS = 0.3; // the kit's GLASS_OPACITY

/* The list back as paths. opts: k, the page's zoom over BAKE_S; weights, the line weights (the catalog's); ns, a name for
   the list's gradients in the cache (two lists may use one id for two places). */
export function decode(p, tokens, { k = 1, weights, ns = "" } = {}) {
  const o = p.o, out = [], ax = p.a[0] / 10, ay = p.a[1] / 10;
  const m = p.d ? new DOMMatrix([1, 0, 0, 1, -ax, -ay]) : null;
  let i = 0, cx = 0, cy = 0;
  const subs = () => {
    const n = o[i++], list = [];
    for (let s = 0; s < n; s++) {
      const h = o[i++];
      if (h < 0) { list.push({ d: p.d[-h - 1], m }); continue; }
      const len = h >> 1, pts = new Array(len);
      for (let j = 0; j < len; j++) { cx += o[i++]; cy += o[i++]; pts[j] = [cx / 10, cy / 10]; }
      list.push({ pts, close: (h & 1) === 1 });
    }
    return list;
  };
  while (i < o.length) {
    const c = o[i++];
    if (c === 0 || c === 1) { out.push({ kind: "open", rim: c === 1 }); continue; }
    if (c === 2) { out.push({ kind: "close" }); continue; }
    if (c === 3) {
      const e = { kind: "f", fill: tokens[o[i++]] }, st = o[i++];
      e.stroke = st === -1 ? null : st === -2 ? "none" : tokens[st];
      if (o[i++]) e.op = GLASS;
      e.subs = subs(); out.push(e); continue;
    }
    if (c === 4 || c === 6) { const e = { kind: "s", fill: tokens[o[i++]], streak: c === 6 }; e.subs = subs(); out.push(e); continue; }
    if (c === 5) { const e = { kind: "l", stroke: tokens[o[i++]], fine: o[i++] === 1 }; e.subs = subs(); out.push(e); continue; }
    if (c === 7) {
      const f = o[i++], st = o[i++], e = { kind: "p", fill: f < 0 ? null : tokens[f], stroke: st < 0 ? null : tokens[st], sw: o[i++] / 10, op: o[i++] / 100 };
      const nd = o[i++]; e.dash = nd ? o.slice(i, i + nd).map((v) => v / 10) : null; i += nd;
      e.subs = subs(); out.push(e); continue;
    }
    throw new Error(`world paint: unknown operation ${c} at ${i - 1}`);
  }
  const grads = new Map((p.g || []).map(([id, t, x1, y1, x2, y2]) => [id, { color: tokens[t], x1: x1 / 10, y1: y1 / 10, x2: x2 / 10, y2: y2 / 10 }]));
  const [x0, y0, x1, y1] = p.b.map((v) => v / 10), pad = 3, r1 = (v) => Math.round(v * 10) / 10;
  const w = Math.ceil((x1 - x0) * k + 2 * pad), h = Math.ceil((y1 - y0) * k + 2 * pad);
  return { out, grads, w, h, vx: r1(x0 * k - pad), vy: r1(y0 * k - pad), k, weights, ns };
}

/* a color with its alpha set to 0, for the end of an occlusion gradient */
function clearOf(c) {
  const m = /^rgba?\(([^)]+)\)$/.exec(c);
  if (m) { const v = m[1].split(",").map((s) => s.trim()); return `rgba(${v[0]},${v[1]},${v[2]},0)`; }
  const h = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (h) { let s = h[1]; if (s.length <= 4) s = [...s].map((q) => q + q).join(""); return `rgba(${parseInt(s.slice(0, 2), 16)},${parseInt(s.slice(2, 4), 16)},${parseInt(s.slice(4, 6), 16)},0)`; }
  return "rgba(0,0,0,0)";
}
const isClear = (c) => !c || c === "transparent" || /,\s*0(\.0*)?\)$/.test(c.replace(/\s/g, ""));
const opaque = (c) => typeof c === "string" && c !== "transparent" && !/^rgba\([^)]*,\s*(0?\.\d+|0)\s*\)$/.test(c);

/* The gradients and patterns a canvas has made, kept for the next picture: a gradient by its id, the zoom and the colors. */
const gradCache = new Map();
export const clearGradients = () => gradCache.clear();

const pool = [];
const layerAt = (n, w, h) => {
  let c = pool[n];
  if (!c || c.canvas.width < w || c.canvas.height < h) { const cv = new OffscreenCanvas(Math.max(w, c ? c.canvas.width : 0), Math.max(h, c ? c.canvas.height : 0)); c = pool[n] = { canvas: cv, x: cv.getContext("2d") }; }
  return c;
};

/* A light's glow or a lamp's pool: a radial gradient from the light's color, at its own alpha, in the middle of the shape to
   fully clear at its edge, stretched to the shape's box (an ellipse on the floor or the wall), as a glow is seen. false when the
   shape has no points to measure, and it is then painted flat. */
const GLOW_FILL = /^var\(--(?:q-lamp-pool|vb-glow)\)$/;
function glowFill(x, e, p, c) {
  if (!c || isClear(c)) return true;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const q of e.subs) { if (!q.pts) return false; for (const [px, py] of q.pts) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; } }
  const rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
  if (!(rx > 0 && ry > 0)) return false;
  const cx = x0 + rx, cy = y0 + ry, sy = ry / rx;
  const g = x.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, c); g.addColorStop(0.45, mixClear(c, 0.6)); g.addColorStop(1, clearOf(c));
  const back = new DOMMatrix([1, 0, 0, 1 / sy, -cx, -cy / sy]);
  const q = new Path2D(); q.addPath(p, back);
  x.save(); x.translate(cx, cy); x.scale(1, sy); x.fillStyle = g; x.fill(q); x.restore();
  return true;
}
/* a color at a share of its own alpha */
function mixClear(c, share) {
  const m = /^rgba?\(([^)]+)\)$/.exec(c.replace(/\s+/g, ""));
  if (!m) return c;
  const v = m[1].split(","), a = v.length > 3 ? Number(v[3]) : 1;
  return `rgba(${v[0]},${v[1]},${v[2]},${(a * share).toFixed(3)})`;
}

/* Paint a decoded list. opts:
     color(paint)   a CSS color for var(--name) (the page's resolved tokens); null when it has none
     dpr            device pixels in a CSS pixel
     into           { canvas, x, dx, dy }: paint onto that canvas (a shared sheet) with the list's corner at dx, dy (device
                    pixels); without it a canvas of the list's own size is made
     ring           the outline ring's width as a multiple of the kit's (2, which matched the SVG filter pixel for pixel)
     streaks        show the streaks (the page's zoom is STREAK_S or more)
     patterns       Map of id to CanvasPattern (the shell's wallpaper and flooring)
     boxes          Map of id to [top color, bottom color]: a gradient over each path's own height (the panes' sky)
   Returns the canvas painted on. */
export function paint(b, { color, dpr = 1, into = null, ring = 2, streaks = false, patterns = null, boxes = null } = {}) {
  const pw = Math.max(1, Math.ceil(b.w * dpr)), ph = Math.max(1, Math.ceil(b.h * dpr));
  const odx = into ? into.dx : 0, ody = into ? into.dy : 0;
  const target = into ? into.canvas : new OffscreenCanvas(pw, ph), tx = into ? into.x : target.getContext("2d");
  const k = b.k || 1, W = b.weights;
  const line = color("var(--vb-line)") || "#2B2219", rimColor = color("var(--q-rim)");
  const rimShows = !isClear(rimColor);
  /* the points are in units k times smaller than CSS pixels; the line weights stay in CSS pixels, as render()'s do */
  const setT = (x, dx, dy) => { x.setTransform(dpr * k, 0, 0, dpr * k, -b.vx * dpr + dx, -b.vy * dpr + dy); x.lineJoin = "round"; };
  setT(tx, odx, ody);
  const urlOf = (s) => { const m = /^url\(#([^)]+)\)$/.exec(s || ""); return m ? m[1] : null; };
  const paintOf = (s, x, e = null) => {
    const id = urlOf(s);
    if (!id) return color(s) || "transparent";
    if (patterns && patterns.has(id)) return patterns.get(id);
    if (boxes && boxes.has(id) && e) { // a gradient over the path's own height, top to bottom (objectBoundingBox)
      let y0 = Infinity, y1 = -Infinity;
      for (const q of e.subs) for (const pt of q.pts || []) { if (pt[1] < y0) y0 = pt[1]; if (pt[1] > y1) y1 = pt[1]; }
      const [c0, c1] = boxes.get(id), g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g;
    }
    const g = b.grads.get(id);
    if (!g) return "transparent";
    const c = color(g.color) || "transparent", key = `${b.ns}${id}|${k}|${c}`;
    let cg = gradCache.get(key);
    if (!cg) { cg = x.createLinearGradient(g.x1, g.y1, g.x2, g.y2); cg.addColorStop(0, c); cg.addColorStop(1, clearOf(c)); gradCache.set(key, cg); }
    return cg;
  };
  const solidUrl = (s) => { const id = urlOf(s); return !!id && (!!(patterns && patterns.has(id)) || !!(boxes && boxes.has(id))); };
  const pathCache = new Map();
  const pathOf = (e) => {
    let p = pathCache.get(e);
    if (p) return p;
    p = new Path2D();
    for (const s of e.subs) {
      if (s.d) { p.addPath(new Path2D(s.d), s.m); continue; }
      const q = s.pts; p.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < q.length; i++) p.lineTo(q[i][0], q[i][1]);
      if (s.close) p.closePath();
    }
    pathCache.set(e, p);
    return p;
  };
  /* The outline: for each group, its opaque paths are first drawn in the line's color, widened by the ring once for this
     group and once more for each group it sits in, under the group's own drawing. Translucent paints (the casts, the
     glass) are left out, as the filter's cut leaves them out. */
  const shown = (e) => !(e.kind === "s" && e.streak && !streaks) && !(e.kind === "l" && e.fine && !W.fine);
  const depth = []; let dd = 0;
  for (const e of b.out) { if (e.kind === "open") dd++; depth.push(dd); if (e.kind === "close") dd--; }
  const pre = new Map();
  for (let i = 0; i < b.out.length; i++) {
    if (b.out[i].kind !== "open") continue;
    const g = depth[i], list = [];
    for (let j = i + 1; j < b.out.length && depth[j] >= g; j++) {
      const f = b.out[j];
      if (f.kind === "close" && depth[j] === g) break;
      if (f.kind === "open" || f.kind === "close" || f.kind === "p" || !shown(f) || f.streak) continue;
      const grow = 2 * ring * W.ring * (depth[j] - g + 1);
      if (f.kind === "l") { list.push([f, false, (f.fine ? W.fine : W.inner) + grow]); continue; }
      const st = f.kind === "f" ? (f.stroke === null ? "line" : f.stroke) : "none";
      const fillOpaque = !f.op && (opaque(color(f.fill)) || solidUrl(f.fill)), strokeW = st !== "none" && (st === "line" || opaque(color(st))) ? W.inner : 0;
      if (fillOpaque) list.push([f, true, strokeW + grow]); else if (strokeW) list.push([f, false, strokeW + grow]);
    }
    pre.set(b.out[i], list);
  }
  /* a group with the rim is painted on a layer of its own, so its edge can be found */
  const stack = [{ x: tx, layer: null }];
  for (const e of b.out) {
    const x = stack[stack.length - 1].x;
    if (e.kind === "open") {
      const list = pre.get(e);
      if (list.length) {
        x.fillStyle = line; x.strokeStyle = line;
        for (const [f, fill, wd] of list) { const p = pathOf(f); if (fill) x.fill(p); x.lineWidth = wd / k; x.stroke(p); }
      }
      if (e.rim && rimShows) {
        const lay = layerAt(stack.length * 2, pw, ph);
        lay.x.setTransform(1, 0, 0, 1, 0, 0); lay.x.clearRect(0, 0, pw, ph); setT(lay.x, 0, 0);
        stack.push({ x: lay.x, layer: lay, open: e });
      } else stack.push({ x, layer: null, open: e });
      continue;
    }
    if (e.kind === "close") {
      const top = stack.pop();
      if (top.layer) {
        /* the rim: the shape's top-left edge, inside it, in the rim's color, over the shape */
        const lay = top.layer, r = layerAt(stack.length * 2 + 1, pw, ph), rx = r.x, d = W.rim * dpr;
        rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, pw, ph);
        rx.globalCompositeOperation = "source-over"; rx.drawImage(lay.canvas, 0, 0, pw, ph, 0, 0, pw, ph);
        rx.globalCompositeOperation = "destination-out"; rx.drawImage(lay.canvas, 0, 0, pw, ph, d, d, pw, ph);
        rx.globalCompositeOperation = "source-in"; rx.fillStyle = rimColor; rx.fillRect(0, 0, pw, ph);
        rx.globalCompositeOperation = "source-over";
        lay.x.setTransform(1, 0, 0, 1, 0, 0); lay.x.drawImage(r.canvas, 0, 0, pw, ph, 0, 0, pw, ph);
        const px = stack[stack.length - 1].x;
        const on = px === tx; // the layer goes back where the list's corner is: on the sheet at dx, dy, on another layer at 0, 0
        px.save(); px.setTransform(1, 0, 0, 1, 0, 0); px.drawImage(lay.canvas, 0, 0, pw, ph, on ? odx : 0, on ? ody : 0, pw, ph); px.restore();
      }
      continue;
    }
    if (!shown(e)) continue;
    const p = pathOf(e);
    if (e.kind === "f") {
      if (GLOW_FILL.test(e.fill) && glowFill(x, e, p, color(e.fill))) { /* painted as a glow */ }
      else { x.fillStyle = paintOf(e.fill, x, e); if (e.op) x.globalAlpha = e.op; x.fill(p); x.globalAlpha = 1; }
      const st = e.stroke === null ? line : e.stroke;
      if (st !== "none") { x.strokeStyle = e.stroke === null ? line : paintOf(st, x); x.lineWidth = W.inner / k; x.stroke(p); }
    } else if (e.kind === "s") { x.fillStyle = paintOf(e.fill, x, e); x.fill(p); }
    else if (e.kind === "p") {
      if (e.op < 1) x.globalAlpha = e.op;
      if (e.fill) { x.fillStyle = paintOf(e.fill, x); x.fill(p); }
      if (e.stroke) { x.strokeStyle = paintOf(e.stroke, x); x.lineWidth = e.sw; x.lineCap = "round"; if (e.dash) x.setLineDash(e.dash); x.stroke(p); if (e.dash) x.setLineDash([]); x.lineCap = "butt"; }
      x.globalAlpha = 1;
    }
    else { x.strokeStyle = paintOf(e.stroke, x); x.lineWidth = (e.fine ? W.fine : W.inner) / k; x.stroke(p); }
  }
  return target;
}

/* The shell's wallpaper and flooring as canvas patterns. Each tile (a few paths, each with a paint and an opacity) is
   painted once onto a small canvas at about the size it shows at, and made a pattern with its matrix.
   pats: { id: [tile, width, height, matrix, overlay] } and tiles: { tile: [[path, paint, opacity]...] }, as the shell file has them. */
export function patternsOf({ patterns: pats, tiles }, { color, k = 1, dpr = 1 }) {
  const out = new Map(), made = new Map(), c = new OffscreenCanvas(1, 1).getContext("2d");
  for (const [id, [code, tw, th, m, over]] of Object.entries(pats)) {
    const key = `${code}|${tw}|${th}|${over ? over.join() : ""}`;
    let tc = made.get(key);
    if (!tc) {
      /* device pixels in one unit of the tile, a multiple of 5 so a tile 1.8 or 3 units wide is a whole number of pixels */
      const R = 5 * Math.ceil((Math.hypot(m[0], m[1]) * k * dpr) / 5);
      tc = new OffscreenCanvas(Math.max(1, Math.round(tw * R)), Math.max(1, Math.round(th * R)));
      const x = tc.getContext("2d");
      x.setTransform(tc.width / tw, 0, 0, tc.height / th, 0, 0);
      /* each path as the tile drew it: a fill, a stroke, or both, with their own opacity, caps and dashes */
      for (const q of tiles[code] || []) {
        const path = new Path2D(q.d);
        if (q.f) { x.globalAlpha = q.fo ?? 1; x.fillStyle = color(q.f) || "transparent"; x.fill(path); }
        if (q.s) {
          x.globalAlpha = q.so ?? 1; x.strokeStyle = color(q.s) || "transparent"; x.lineWidth = q.sw ?? 1;
          x.lineCap = q.cap || "butt"; x.setLineDash(q.dash || []); x.stroke(path); x.setLineDash([]);
        }
      }
      if (over) { x.globalAlpha = over[1]; x.fillStyle = color(over[0]) || "transparent"; x.fillRect(0, 0, tw, th); }
      made.set(key, tc);
    }
    const pat = c.createPattern(tc, "repeat");
    pat.setTransform(new DOMMatrix(m).scale(tw / tc.width, th / tc.height));
    out.set(id, pat);
  }
  return out;
}
