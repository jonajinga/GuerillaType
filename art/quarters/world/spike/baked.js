/* The baked paint lists (plans/world.md: the geometry moves into the build). bake.mjs runs each thing's draw() and the kit's
   shading walk (canvas-kit.js build()) once, at S = 32, and keeps what painting needs: the paths, their paints as tokens
   (a var() or a gradient's id, never a resolved color, so a theme still applies), and the outline groups. The page decodes
   a list and hands it to canvas-kit's paint() with k, the page's zoom over 32.

   A picture: { b: bounds, o: ops, d: arc paths, g: gradients }, every number a tenth of a screen unit at S = 32 as an
   integer, relative to the picture's anchor (where the thing's origin falls). Ops are one flat array:
     0 open | 1 open with the rim | 2 close
     3 fill:   paint, stroke (-1 the line, -2 none, else a token), glass (0 or 1), subpaths
     4 shade:  paint, subpaths
     5 line:   stroke, rank (0 inner, 1 fine), subpaths
   subpaths: a count, then for each a header (n << 1 | closed, or -1 - i for the i-th arc path) and n points as steps from
   the last point. Tokens index the file's table. */

const GLASS = 0.3; // the kit's GLASS_OPACITY
const R10 = (v) => Math.round(v * 10);

export function encode(b, anchor, tok) {
  const ax = Math.round(anchor[0] * 10) / 10, ay = Math.round(anchor[1] * 10) / 10;
  const o = [], d = [];
  let cx = 0, cy = 0;
  const subs = (list) => {
    o.push(list.length);
    for (const s of list) {
      if (s.d) { d.push(s.d); o.push(-d.length); continue; }
      o.push((s.pts.length << 1) | (s.close ? 1 : 0));
      for (const [x, y] of s.pts) { const X = R10(x - ax), Y = R10(y - ay); o.push(X - cx, Y - cy); cx = X; cy = Y; }
    }
  };
  for (const e of b.out) {
    if (e.kind === "open") { o.push(e.rim ? 1 : 0); continue; }
    if (e.kind === "close") { o.push(2); continue; }
    if (e.kind === "f") { o.push(3, tok(e.fill), e.stroke === undefined ? -1 : e.stroke === "none" ? -2 : tok(e.stroke), e.op ? 1 : 0); subs(e.subs); continue; }
    if (e.kind === "s") { o.push(4, tok(e.fill)); subs(e.subs); continue; }
    if (e.kind === "l") { o.push(5, tok(e.stroke), e.rank === "fine" ? 1 : 0); subs(e.subs); continue; }
    throw new Error(`unknown op ${e.kind}`);
  }
  const [x0, y0, x1, y1] = b.bounds;
  const g = [...b.grads].map(([id, q]) => [id, tok(`var(--${q.color})`), R10(q.x1 - ax), R10(q.y1 - ay), R10(q.x2 - ax), R10(q.y2 - ay)]);
  const out = { a: [R10(ax), R10(ay)], b: [R10(x0 - ax), R10(y0 - ay), R10(x1 - ax), R10(y1 - ay)], o };
  if (d.length) out.d = d;
  if (g.length) out.g = g;
  return out;
}

/* a picture back as canvas-kit's build() gives it, for paint() at zoom k (page S over 32) */
export function decode(p, tokens, k, weights, gns = "") {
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
    if (c === 0 || c === 1) { out.push(c ? { kind: "open", rim: true } : { kind: "open" }); continue; }
    if (c === 2) { out.push({ kind: "close" }); continue; }
    if (c === 3) { const f = tokens[o[i++]], st = o[i++], op = o[i++]; const e = { kind: "f", fill: f }; if (st === -2) e.stroke = "none"; else if (st >= 0) e.stroke = tokens[st]; if (op) e.op = GLASS; e.subs = subs(); out.push(e); continue; }
    if (c === 4) { const e = { kind: "s", fill: tokens[o[i++]] }; e.subs = subs(); out.push(e); continue; }
    if (c === 5) { const e = { kind: "l", stroke: tokens[o[i++]], rank: o[i++] ? "fine" : "inner" }; e.subs = subs(); out.push(e); continue; }
    throw new Error(`bad op ${c} at ${i - 1}`);
  }
  const grads = new Map((p.g || []).map(([id, t, x1, y1, x2, y2]) => [id, { color: tokens[t].slice(6, -1), x1: x1 / 10, y1: y1 / 10, x2: x2 / 10, y2: y2 / 10 }]));
  const [x0, y0, x1, y1] = p.b.map((v) => v / 10), pad = 3, r1 = (v) => Math.round(v * 10) / 10;
  const w = Math.ceil((x1 - x0) * k + 2 * pad), h = Math.ceil((y1 - y0) * k + 2 * pad);
  return { out, grads, w, h, vx: r1(x0 * k - pad), vy: r1(y0 * k - pad), k, weights, gns };
}
