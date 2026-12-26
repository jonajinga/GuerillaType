/* The hand that draws the figures of Star by Star, as the plates of an old
   star atlas were cut: solid shapes, an edge, shading by fine lines on the
   side away from the light, and ink inside. Every picture is our own
   (constellations-pictures.js); no chart's was traced.

   A picture is a function given the hand `k`, in hundredths of the figure's
   own circle, y down:

     k.solid([shapes], how)   shapes joined into one body: it hides what is
                              behind it, has one edge, and is shaded. `how`:
                              { fill, shade: "hatch" | "fur" | "none", lean,
                                deep, edge }
     k.ink(lines, how)        lines that swell and taper, as a pen's do
     k.dot(x, y, r)           an eye, a stud

   Shapes: T("x,y,r x,y,r ...") a limb along a curve, as thick as r at each
   point; P("x,y x,y! ...") a closed curve, a corner at each !; E(x, y, rx,
   ry, degrees).

   The plate is cut once for each size and kept, and then laid down. */
const TAU = Math.PI * 2;
const nums = (t) => t.trim().split(/\s+/).map((v) => { const hard = v.endsWith("!"); return Object.assign(v.replace("!", "").split(",").map(Number), { hard }); });
function curve(P, close, step = 7) {
  const n = P.length, out = [], at = (i) => (close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const b = at(i), c = at(i + 1), a = b.hard ? b : at(i - 1), d = c.hard ? c : at(i + 2);
    for (let q = i ? 1 : 0; q <= step; q++) { const t = q / step, t2 = t * t, t3 = t2 * t; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  return out;
}
export const P = (t) => curve(nums(t), true);
export const E = (x, y, rx, ry = rx, deg = 0) => { const a = (deg / 360) * TAU, c = Math.cos(a), s = Math.sin(a); return Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * TAU, u = Math.cos(t) * rx, v = Math.sin(t) * ry; return [x + u * c - v * s, y + u * s + v * c]; }); };
export function T(t) {
  const L = curve(typeof t === "string" ? nums(t) : t, false), left = [], right = [];
  L.forEach(([x, y, r], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; left.push([x + nx * r, y + ny * r]); right.push([x - nx * r, y - ny * r]); });
  const cap = (p, q) => { const [x, y, r] = p, a = Math.atan2(y - q[1], x - q[0]); return Array.from({ length: 15 }, (_, i) => [x + Math.cos(a + TAU / 4 - (i / 14) * (TAU / 2)) * r, y + Math.sin(a + TAU / 4 - (i / 14) * (TAU / 2)) * r]); }, n = L.length;
  return [...left, ...cap(L[n - 1], L[n - 2]), ...right.reverse(), ...cap(L[0], L[1])];
}
const css = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export const NIGHT = { fill: [92, 128, 206], deep: [22, 34, 78], edge: [214, 226, 255], shade: [12, 20, 52], ink: [206, 220, 255], glow: [255, 214, 140] };
export const PAPER = { fill: [226, 200, 140], deep: [250, 240, 214], edge: [88, 60, 22], shade: [120, 84, 34], ink: [88, 60, 22], glow: [206, 120, 30] };

/* Cuts a plate: a canvas with the picture, `r` pixels to the figure's
   circle. `room` is how far it reaches [up, right, down, left], in circles.
   plateBits() cuts it a body at a time, and gives the plate as it stands after
   each, so that a game can cut one while a line is typed. */
export function plate(draw, how) { let v; for (v of plateBits(draw, how)) { /* all of it at once */ } return v; }
export function* plateBits(draw, { r, dpr = 1, look = NIGHT, stars = [], fine = true } = {}) {
  const box = roomOf(draw), pad = 0.05, z = r * dpr, W = Math.ceil((box[1] + box[3] + pad * 2) * z), H = Math.ceil((box[0] + box[2] + pad * 2) * z), ox = (box[3] + pad) * z, oy = (box[0] + pad) * z, U = z / 100, th = Math.max(0.9 * dpr, z * 0.0075);
  const make = () => { const c = document.createElement("canvas"); c.width = Math.max(1, W); c.height = Math.max(1, H); return c; };
  const out = make(), g = out.getContext("2d"), one = make(), o = one.getContext("2d"), two = make(), m = two.getContext("2d"), three = make(), c3 = three.getContext("2d"), four = make(), c4 = four.getContext("2d");
  /* Only the room a body takes is painted, [x, y, w, h] in pixels. */
  let B = [0, 0, W, H]; const over = (c, img) => c.drawImage(img, ...B, ...B);
  function roomFor(shapes) { let a = W, b = H, c = 0, d = 0; for (const s of shapes) for (const [x, y] of s) { a = Math.min(a, ox + x * U); b = Math.min(b, oy + y * U); c = Math.max(c, ox + x * U); d = Math.max(d, oy + y * U); } a = Math.max(0, Math.floor(a - th * 3 - 2)); b = Math.max(0, Math.floor(b - th * 3 - 2)); B = [a, b, Math.max(1, Math.min(W, Math.ceil(c + th * 3 + 2)) - a), Math.max(1, Math.min(H, Math.ceil(d + th * 3 + 2)) - b)]; for (const p of [o, m, c3, c4]) { p.restore(); p.save(); p.beginPath(); p.rect(...B); p.clip(); } }
  const path = (c, s, dx = 0, dy = 0) => { s.forEach(([x, y], i) => (i ? c.lineTo(ox + x * U + dx, oy + y * U + dy) : c.moveTo(ox + x * U + dx, oy + y * U + dy))); c.closePath(); };
  const wipe = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(...B); };
  /* The lines that shade. Hatching follows one lean across a whole body, a
     little uneven; fur is short strokes laid the way the hair lies. */
  function lines(c, kind, lean, gap, width, color) {
    const a = (lean / 360) * TAU, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(W, H) / 2, cx = W / 2, cy = H / 2; c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); let q = 0;
    /* None that would miss the body. */
    const spare = gap * 9 + 4, along = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => [B[0] + B[2] * i - cx, B[1] + B[3] * j - cy]), us = along.map(([x, y]) => x * ca + y * sa), vs = along.map(([x, y]) => y * ca - x * sa), u0 = Math.min(...us) - spare, u1 = Math.max(...us) + spare, v0 = Math.min(...vs) - spare, v1 = Math.max(...vs) + spare;
    for (let v = -R; v < R; v += gap) {
      const j = Math.sin(q * 12.9898) * 43758.5453, w0 = (j - Math.floor(j) - 0.5) * gap * 0.35; q++; if (v < v0 || v > v1) continue;
      if (kind === "fur") for (let u = -R + ((q * 0.618) % 1) * gap * 4.4; u < R; u += gap * 4.4) { if (u < u0 || u > u1) continue; const s = Math.sin((u + v * 1.7) * 0.05 / (z / 200)) * 0.22, l = gap * (2.6 + Math.abs(s) * 5), x = cx + u * ca - (v + w0) * sa, y = cy + u * sa + (v + w0) * ca, b = a + s; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(b) * l * 0.5, y + Math.sin(b) * l * 0.5, x + Math.cos(b + 0.35) * l, y + Math.sin(b + 0.35) * l); }
      else { c.moveTo(cx - R * ca - (v + w0) * sa, cy - R * sa + (v + w0) * ca); c.quadraticCurveTo(cx - (v + w0 + gap * 0.5) * sa, cy + (v + w0 + gap * 0.5) * ca, cx + R * ca - (v + w0) * sa, cy + R * sa + (v + w0) * ca); }
    }
    c.stroke();
  }
  const plate = { canvas: out, ox: ox / dpr, oy: oy / dpr, w: W / dpr, h: H / dpr, r }, own = {
    solid(shapes, { fill = 1, shade = "hatch", lean = 38, deep = 1, edge = 1, far = false } = {}) {
      roomFor(shapes); wipe(o); o.lineJoin = "round";
      o.strokeStyle = css(look.edge, far ? 0.55 : 0.95); o.lineWidth = th * 2 * edge; if (edge) { o.beginPath(); for (const s of shapes) path(o, s); o.stroke(); }
      /* Solid first, so nothing behind shows, and then as light as the look. */
      const whole = (c, dx = 0, dy = 0) => { for (const s of shapes) { c.beginPath(); path(c, s, dx, dy); c.fill(); } };
      o.globalCompositeOperation = "destination-out"; o.fillStyle = "#000"; whole(o); o.globalCompositeOperation = "source-over";
      const lit = o.createLinearGradient(0, 0, W * 0.5, H); lit.addColorStop(0, css(look.fill, 1)); lit.addColorStop(1, css(look.deep, 1));
      wipe(m); m.fillStyle = css(look.deep, 1); whole(m); m.globalCompositeOperation = "source-atop"; m.globalAlpha = (far ? 0.3 : 0.62) * fill; m.fillStyle = lit; m.fillRect(...B);
      /* Shade: what is left of the body when it is moved toward the light is
         taken away, twice, the second nearer the edge and closer cut. */
      if (shade !== "none" && fine) {
        const gap = Math.max(2.1 * dpr, z * 0.02), cut = (off, kind, l, gp, wd, al) => { const c = c3; wipe(c); lines(c, kind, l, gp, wd, css(look.shade, al)); c.globalCompositeOperation = "destination-in"; const q = c4; wipe(q); q.fillStyle = "#000"; whole(q); q.globalCompositeOperation = "destination-out"; q.filter = `blur(${(z * 0.012).toFixed(1)}px)`; whole(q, -off, -off * 0.8); q.filter = "none"; over(c, four); m.globalCompositeOperation = "source-atop"; m.globalAlpha = 1; over(m, three); };
        if (shade === "fur") { m.globalCompositeOperation = "source-atop"; m.globalAlpha = 1; lines(m, "fur", lean, gap * 1.25, Math.max(0.6 * dpr, th * 0.55), css(look.edge, far ? 0.16 : 0.3)); }
        cut(z * 0.085 * deep, shade === "fur" ? "fur" : "hatch", lean, gap * 0.8, Math.max(0.7 * dpr, th * 0.7), 0.62); cut(z * 0.04 * deep, "hatch", lean - 62, gap * 0.72, Math.max(0.7 * dpr, th * 0.65), 0.6);
      }
      over(o, two);
      /* The body hides what was there: cut its place out first. */
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; whole(g); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; over(g, one);
    },
    ink(list, { width = 1, alpha = 0.85, even = false } = {}) {
      g.fillStyle = css(look.ink, alpha);
      for (const t of Array.isArray(list) ? list : [list]) { const L = typeof t === "string" ? curve(nums(t), false, 8) : t, n = L.length - 1; T0(g, L.map(([x, y], i) => [ox + x * U, oy + y * U, th * 0.62 * width * (even ? 1 : 0.35 + 0.85 * Math.sin((0.08 + 0.84 * (i / n)) * Math.PI))])); }
    },
    dot(x, y, s, a = 1, dark = false) { g.fillStyle = css(dark ? look.shade : look.edge, a); g.beginPath(); g.arc(ox + x * U, oy + y * U, Math.max(0.7 * dpr, s * U), 0, TAU); g.fill(); },
  };
  /* What the picture asks for is written down first, and then done. */
  const asked = [], put = (name) => (...a) => asked.push([name, a]); draw({ solid: put("solid"), ink: put("ink"), dot: put("dot"), r, T, P, E });
  for (const [name, a] of asked) { own[name](...a); if (name === "solid") yield plate; }
  /* The stars light what is near them. */
  g.globalCompositeOperation = "source-atop"; for (const [x, y, mag] of stars) { const l = z * (0.34 - Math.min(4.5, mag) * 0.045), X = ox + x * z, Y = oy + y * z, q = g.createRadialGradient(X, Y, 0, X, Y, l); q.addColorStop(0, css(look.glow, 0.5)); q.addColorStop(0.4, css(look.glow, 0.17)); q.addColorStop(1, css(look.glow, 0)); g.fillStyle = q; g.fillRect(X - l, Y - l, l * 2, l * 2); }
  g.globalCompositeOperation = "source-over";
  yield plate;
}
function T0(c, L) { const a = T(L); c.beginPath(); a.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }

/* How far a picture reaches from its middle, worked out once. */
const rooms = new WeakMap(), edges = new WeakMap();
/* The points a picture is drawn through, out of 1: what a picture that leans
   is measured by, since its corners may be empty or hold a foot. */
export const pointsOf = (draw) => { roomOf(draw); return edges.get(draw); };
export function roomOf(draw) {
  let v = rooms.get(draw); if (v) return v;
  const all = []; v = [0, 0, 0, 0]; const see = (s) => { for (const [x, y] of s) { all.push([x / 100, y / 100]); v[0] = Math.max(v[0], -y / 100); v[1] = Math.max(v[1], x / 100); v[2] = Math.max(v[2], y / 100); v[3] = Math.max(v[3], -x / 100); } };
  draw({ solid: (s) => s.forEach(see), ink: (l) => (Array.isArray(l) ? l : [l]).forEach((s) => see(typeof s === "string" ? nums(s) : s)), dot: () => {}, r: 1, T, P, E }); rooms.set(draw, v); edges.set(draw, all); return v;
}

/* Lays a plate down at x, y. `k`, 0 to 1, is how far it has come out of the
   dark: it comes out of the stars, a ring of light from each, until the
   rings have met. */
let veil = null, shown = null;
export function lay(g, p, x, y, k, { stars = [], alpha = 0.92, scale = 1, turn = 0 } = {}) {
  if (!(k > 0)) return; let img = p.canvas;
  if (k < 1 && stars.length) {
    veil = veil || document.createElement("canvas"); const s = 0.25, w = Math.max(1, Math.round(p.canvas.width * s)), h = Math.max(1, Math.round(p.canvas.height * s)), z = (w / p.w); veil.width = w; veil.height = h; const c = veil.getContext("2d"), far = p.r * z * (0.12 + 1.7 * k);
    for (const [a, b] of stars) { const X = (p.ox + a * p.r) * z, Y = (p.oy + b * p.r) * z, q = c.createRadialGradient(X, Y, 0, X, Y, far); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(0.55, "rgba(0,0,0,.8)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(0, 0, w, h); }
    const t = (shown = shown || document.createElement("canvas")); if (t.width !== p.canvas.width || t.height !== p.canvas.height) { t.width = p.canvas.width; t.height = p.canvas.height; } const d = t.getContext("2d"); d.globalCompositeOperation = "copy"; d.drawImage(p.canvas, 0, 0); d.globalCompositeOperation = "destination-in"; d.drawImage(veil, 0, 0, t.width, t.height); img = t;
  }
  g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(scale, scale); g.globalAlpha = alpha * Math.min(1, k * 2.4); g.drawImage(img, -p.ox, -p.oy, p.w, p.h); g.restore();
}
