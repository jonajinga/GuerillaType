/* All Hands: the airship, The Patchwork, drawn close. Units of its own: (0, 0) is the
   middle of the gondola's rail; y grows downward; a window is 62 wide.
   What does not change (the sewn hull, the basket) is painted once into
   offscreen pictures; a frame lays them down and draws what moves. The hull
   takes the hour's light from the place: a lit side and a shaded one. */
import { BANDANAS, markSvg } from "../og/picture.js";
import { css, mix } from "./scenery/light.js";
import { mulberry32 } from "../util/rng.js";

const TAU = Math.PI * 2;
/* The eight bandana colors, in the order of the seats. */
export const BANDS = BANDANAS.filter((b) => b.color).map((b) => b.color);
const A = 430, B = 124, CY = -158;
export const SHIP = { top: CY - B, left: -475, right: 438, rail: 0, keel: 118 };
const WIN = { y: 24, w: 62, h: 80, pitch: 68 };
export const windowBox = (i, n) => {
  const pitch = n <= 4 ? 100 : n <= 6 ? 84 : WIN.pitch;
  return { x: (i - (n - 1) / 2) * pitch - WIN.w / 2, y: WIN.y, w: WIN.w, h: WIN.h };
};

const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); };
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const stroke = (g, color, width, pts) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); };

/* The three dots that say a seat is typing: over its window, or at the
   window's foot where the stage is framed close (a phone with its keyboard
   up), so that they stay clear of the chips at the stage's top. */
const DOT = { gap: 14, r: 6.4, hop: 7 };
const dotsY = (close) => (close ? WIN.y + WIN.h - 9 : -18);
/* The room a window's dots take, hop and all, in the ship's units. */
export const dotsBox = (i, n, close, zoom = 1) => {
  const b = windowBox(i, n), gap = DOT.gap * zoom, r = DOT.r * zoom, hop = DOT.hop * zoom;
  return { x: b.x + b.w / 2 - gap - r, y: dotsY(close) - hop - r, w: (gap + r) * 2, h: hop + r * 2 };
};

/* The eight seats' shapes, in order. */
export function seatShape(g, i, x, y, r) {
  const ring = (n, turn, rad = r) => {
    for (let k = 0; k < n; k++) { const a = turn + (k / n) * TAU; g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
    g.closePath();
  };
  g.beginPath();
  switch (i % 8) {
    case 0: g.arc(x, y, r * 0.95, 0, TAU); break;
    case 1: g.rect(x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64); break;
    case 2: ring(3, -Math.PI / 2, r * 1.15); break;
    case 3: ring(4, -Math.PI / 2, r * 1.15); break;
    case 4: ring(5, -Math.PI / 2, r * 1.05); break;
    case 5: ring(6, 0, r * 1.02); break;
    case 6:
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k / 10) * TAU, rad = k % 2 ? r * 0.52 : r * 1.22; g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
      g.closePath(); break;
    default: {
      const a = r * 0.36, b = r * 1.05;
      [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]].forEach(([dx, dy], k) => g[k ? "lineTo" : "moveTo"](x + dx, y + dy));
      g.closePath();
    }
  }
}

/* ---------------- a person at a window ---------------- */
const picture = (svg) => { const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(svg); return img; };

/* The framing of a window, in the figure's own units: how wide a span
   round the head fills it, and how far under the head's middle its foot
   is. A figure is scaled by these from where the drawing says its head is,
   whatever box it comes in. */
const SPAN = 186, BELOW = 98;
/* Where the plain mark's head has its middle (lib/og/picture.js). */
const MARK_AT = [338, 158];

/* The figures at the windows, one a seat: [{ who, face, worn, show }], the
   first the person's own. Each is drawn once by the site's figure
   (og/figure.js), with what is worn, in the theme's ink and paper and the
   seat's bandana, and copied onto the stage each frame. Until a figure has
   come, or if it cannot, the plain gorilla of the mark stands in. */
export function createPeople(list, { ink = "#111", paper = "#fff", dark = false } = {}) {
  const figures = [], plain = [], sprites = new Map();
  let ready = 0;
  const bandOf = (i) => BANDANAS.filter((b) => b.color)[i % BANDS.length].id;
  /* A plain head in the mark's own units, framed round its middle. */
  const standIn = (i) => {
    if (plain[i]) return plain[i];
    const box = [MARK_AT[0] - SPAN / 2, MARK_AT[1] - SPAN + BELOW, SPAN, SPAN];
    const svg = markSvg({ cut: "head", face: "original", band: bandOf(i), size: SPAN, ink, paper, disc: false }).replace(/viewBox="[^"]*"/, `viewBox="${box.join(" ")}"`);
    return (plain[i] = { img: picture(svg), box, head: MARK_AT });
  };
  const loaded = (async () => {
    const [{ figureSvgWith }, lazy] = await Promise.all([import("../og/figure.js"), import("../og/outfit-lazy.js")]);
    await Promise.all(list.map(async (p, i) => {
      try {
        const worn = p.show === false ? [] : p.worn || [];
        if (worn.length) await lazy.loadDepotItems(worn);
        const { svg, box, points } = figureSvgWith(lazy.outfitSvgLoaded, { who: p.who, face: p.face, band: bandOf(i), worn, show: p.show, view: "front", crop: "bust", body: false, ink, paper, seed: `crew${i}` });
        const img = picture(svg);
        await img.decode();
        figures[i] = { img, box, head: points.head };
        ready++;
      } catch { /* the plain gorilla stands in */ }
    }));
  })().catch(() => {});
  return {
    loaded, dark,
    get ready() { return ready; },
    /* The seat's figure at `unit` device pixels to one of the drawing's,
       or null: { canvas, x, y, w, h }, placed from the head's middle in
       the drawing's units. */
    sprite(i, unit) {
      const own = !!figures[i], f = figures[i] || standIn(i);
      if (!f.img.complete || !f.img.naturalWidth) return null;
      const [bx, by, bw, bh] = f.box, wide = Math.max(8, Math.round(bw * unit)), high = Math.max(8, Math.round(bh * unit));
      const key = `${i}|${own}|${wide}`;
      let c = sprites.get(key);
      if (c) return c;
      if (sprites.size > 90) sprites.clear();
      const canvas = canvasOf(wide, high);
      canvas.getContext("2d").drawImage(f.img, 0, 0, wide, high);
      c = { canvas, x: bx - f.head[0], y: by - f.head[1], w: bw, h: bh };
      sprites.set(key, c);
      return c;
    },
  };
}
/* One of the drawing's units, in the canvas's units. */
const UNIT = WIN.w / SPAN;

/* The whole of one seat: the cabin behind, the figure, their board of
   controls, the frame, and the seat's badge. box: the window, in the
   canvas's units. seat: { index, mood, typing, marks, reduced, people, px
   (device pixels in a unit), lean, duck, night, dark, t }. */
export function drawSeat(ctx, box, seat) {
  const { x, y, w, h } = box, i = seat.index, typing = seat.typing, mid = x + w / 2;
  const shape = (q) => { ctx.beginPath(); ctx.roundRect(x - q, y - q, w + q * 2, h + q * 2, [w * 0.42 + q, w * 0.42 + q, 9 + q, 9 + q]); };
  shape(6); ctx.fillStyle = "#2a1c22"; ctx.fill();
  shape(3.6); ctx.fillStyle = typing ? "#ffd45c" : seat.frame; ctx.fill();
  shape(0);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  /* In the dark theme the gorilla is light, so its cabin is dim. */
  g.addColorStop(0, seat.dark ? (typing ? "#5a4466" : "#3d3152") : seat.night ? (typing ? "#ffe6ad" : "#f6c277") : typing ? "#fff4cf" : "#f3dfb6");
  g.addColorStop(1, seat.dark ? "#1f1a30" : seat.night ? "#c0713f" : "#c79a6e");
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); shape(0); ctx.clip();
  /* ---- the person ---- */
  const board = y + h - 13;
  if (seat.marks) {
    const hop = typing && !seat.reduced ? Math.abs(Math.sin(seat.t * 9 + i)) * 4 : 0;
    seatShape(ctx, i, mid, y + h * 0.47 + seat.duck * 10 - hop, w * 0.3);
    ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.strokeStyle = "#2a1c22"; ctx.stroke();
    ctx.fillStyle = BANDS[i % BANDS.length]; ctx.fill();
  } else {
    const f = seat.people.sprite(i, UNIT * seat.px);
    if (f) {
      /* The head's middle, over the window's foot; what reaches past the
         round window is cut by it. */
      ctx.save();
      ctx.translate(mid + seat.lean * 34, board + 4 + seat.duck * h * 0.09);
      ctx.rotate(seat.lean);
      ctx.drawImage(f.canvas, f.x * UNIT, (f.y - BELOW) * UNIT, f.w * UNIT, f.h * UNIT);
      ctx.restore();
    }
  }
  /* ---- their board ---- */
  ctx.fillStyle = "#5b3a2a"; ctx.fillRect(x, board, w, 14);
  ctx.fillStyle = "#8a5a34"; ctx.fillRect(x, board, w, 3);
  [["#d9b04c", 0.22], ["#d8433b", 0.44], ["#8fd0c0", 0.66]].forEach(([c, f], k) => {
    ctx.fillStyle = c; circle(ctx, x + w * f, board + 8 - (typing && !seat.reduced && (Math.floor(seat.t * 8) + k) % 3 === 0 ? 1.6 : 0), 3);
  });
  stroke(ctx, "#d9b04c", 2.4, [[x + w * 0.82, board + 10], [x + w * (typing && !seat.reduced ? 0.82 + Math.sin(seat.t * 12) * 0.06 : 0.86), board]]);
  /* A little shine on the glass, in the corner. */
  stroke(ctx, "rgba(255,255,255,.55)", 2.6, [[x + w * 0.1, y + h * 0.36], [x + w * 0.24, y + h * 0.13]]);
  ctx.restore();
  if (seat.mood === "missed" || seat.mood === "proud") {
    const bx = x + w - 8, by = y + 20;
    ctx.fillStyle = "#2a1c22"; circle(ctx, bx, by, 10.5);
    ctx.lineCap = "round";
    if (seat.mood === "missed") { stroke(ctx, "#ffd45c", 3.4, [[bx, by - 5.5], [bx, by + 1]]); ctx.fillStyle = "#ffd45c"; circle(ctx, bx, by + 5.6, 1.9); }
    else stroke(ctx, "#8fe0a8", 3.4, [[bx - 5, by], [bx - 1, by + 4], [bx + 5.5, by - 4]]);
  }
  /* The badge on the frame: the seat's own shape. */
  ctx.fillStyle = "#2a1c22"; circle(ctx, mid, y - 1, 13.5);
  ctx.fillStyle = "#fff3d8"; circle(ctx, mid, y - 1, 11.2);
  seatShape(ctx, i, mid, y - 1, 7.2); ctx.fillStyle = BANDS[i % BANDS.length]; ctx.fill();
  ctx.strokeStyle = "#2a1c22"; ctx.lineWidth = 1.4; ctx.stroke();
}

/* ---------------- the ship ---------------- */
function hull(g) {
  g.beginPath();
  g.moveTo(-A, CY);
  g.bezierCurveTo(-A * 0.82, CY - B * 1.12, A * 0.86, CY - B * 1.6, A, CY - 3);
  g.bezierCurveTo(A * 0.9, CY + B * 1.5, -A * 0.76, CY + B * 1.14, -A, CY);
  g.closePath();
}
/* Where patches are sewn, and in what. The order is the order they give. */
const PATCHES = [[-118, -205, 74, 52, "#d9a441"], [176, -128, 70, 50, "#6f9e77"], [-262, -142, 66, 48, "#cf6a44"], [58, -218, 62, 44, "#5f86a6"], [286, -190, 58, 42, "#d9a441"]];
/* Where an order that runs out tears the cloth. */
export const TEARS = [[104, -116], [-190, -188], [262, -122], [-30, -228]];
const EDGE = [[-1, -0.9], [-0.35, -0.62], [0.1, -1], [0.55, -0.6], [1, -0.85], [0.7, -0.1], [1.05, 0.5], [0.55, 0.62], [0.3, 1.05], [-0.15, 0.55], [-0.7, 0.95], [-0.72, 0.2], [-1.1, -0.15]];

/* ready: the hull and the basket, painted ahead (prepaint). */
export function createShip(L, from, key, ready = null) {
  /* The hour's light on the cloth, kept a little brighter than the land. */
  const on = mix(L.on, [1, 1, 1], 0.3);
  const lit = (c, a = 1) => css(mix(mix(c, [0, 0, 0], 0).map((v, i) => v * on[i]), L.haze, 0.03), a);
  const lamps = L.lamps;
  let layer = null, layerKey = "", basket = null, scale = 0, whole = null, wholeKey = "", faces = [];
  const BOX = { x: -490, y: -330, w: 990, h: 530 };
  const glow = canvasOf(256, 256), gg = glow.getContext("2d"), q = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
  q.addColorStop(0, "rgba(255,188,92,.55)"); q.addColorStop(0.5, "rgba(255,160,70,.18)"); q.addColorStop(1, "rgba(255,150,60,0)");
  gg.fillStyle = q; gg.fillRect(0, 0, 256, 256);

  function rib(g, x, y, w, h) {
    stroke(g, lit("#b08050"), 4.5, [[x - w / 2, y + h * 0.1], [x + w / 2, y - h * 0.16]]);
    for (const dx of [-0.24, 0.16]) { g.strokeStyle = lit("#c99a64"); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x + w * dx, y - h / 2); g.quadraticCurveTo(x + w * (dx + 0.14), y, x + w * dx, y + h / 2); g.stroke(); }
  }
  function hole(g, x, y, w, h) {
    poly(g, EDGE.map(([a, b]) => [x + (a * w) / 2, y + (b * h) / 2]));
    g.fillStyle = lit("#2a1c30"); g.fill();
    g.save(); g.clip(); rib(g, x, y, w, h); g.restore();
    poly(g, EDGE.map(([a, b]) => [x + (a * w) / 2, y + (b * h) / 2]));
    g.strokeStyle = lit("#fff0cc"); g.lineWidth = 3; g.stroke();
  }
  function patchShape(g, x, y, w, h) { poly(g, [[x - w / 2, y - h * 0.46], [x + w / 2, y - h * 0.54], [x + w * 0.47, y + h / 2], [x - w * 0.49, y + h * 0.43]]); }
  function patchCloth(g, x, y, w, h, c) {
    patchShape(g, x, y, w, h); g.fillStyle = lit(c); g.fill();
    g.strokeStyle = lit("#3a2430"); g.lineWidth = 2.6; g.stroke();
    g.save(); g.setLineDash([5, 5]); patchShape(g, x, y, w - 11, h - 11); g.strokeStyle = lit("#fff0cc"); g.lineWidth = 2; g.stroke(); g.restore();
  }

  /* The sound hull, painted once; holes and patches go on over it. */
  function paintHull() {
    if (ready && ready.scale === scale) return ready.hull;
    const k = `${scale}`;
    if (layer && k === layerKey) return layer;
    layerKey = k;
    layer = layer || canvasOf(1, 1);
    layer.width = Math.ceil(940 * scale); layer.height = Math.ceil(296 * scale);
    const g = layer.getContext("2d");
    g.setTransform(scale, 0, 0, scale, 490 * scale, -(CY - 148) * scale);
    g.lineJoin = "round"; g.lineCap = "round";
    /* Tail fins, behind the hull. */
    for (const s of [-1, 1]) {
      const pts = () => { g.beginPath(); g.moveTo(-A * 0.66, CY + s * B * 0.5); g.lineTo(-A * 0.98, CY + s * B * 1.04); g.quadraticCurveTo(-A * 1.09, CY + s * B * 1.14, -A * 1.1, CY + s * B * 0.84); g.lineTo(-A * 1.03, CY + s * 8); g.lineTo(-A * 0.86, CY); g.closePath(); };
      pts(); g.fillStyle = lit(s < 0 ? "#cf6a44" : "#8a5a7c"); g.fill();
      g.save(); g.clip(); g.fillStyle = lit("#f1e2bd"); g.save(); g.translate(-A * 0.98, CY + s * B * 0.66); g.rotate(s * 0.5); g.fillRect(-90, -9, 180, 18); g.restore();
      g.fillStyle = s < 0 ? "rgba(255,236,200,.14)" : "rgba(20,14,44,.3)"; g.fillRect(-500, CY - 160, 260, 320); g.restore();
      pts(); g.strokeStyle = lit("#3a2430"); g.lineWidth = 3; g.stroke();
      stroke(g, lit("#3a2430"), 2.4, [[-A * 0.75, CY + s * B * 0.34], [-A * 1.04, CY + s * B * 0.9]]);
    }
    hull(g); g.fillStyle = lit("#f1e2bd"); g.fill();
    g.save(); hull(g); g.clip();
    /* The panels, curved as the cloth is: tents, hammocks, a sail. */
    const bow = (x, down) => g.quadraticCurveTo(x * 1.28, CY, x, CY + (down ? B : -B) * 1.25);
    const gore = (x0, x1) => { g.beginPath(); g.moveTo(x0, CY - B * 1.25); bow(x0, true); g.lineTo(x1, CY + B * 1.25); bow(x1, false); g.closePath(); };
    const X = [-470, -318, -224, -132, -40, 62, 146, 232, 322, 470];
    const CLOTH = ["#cf6a44", "#f1e2bd", "#6f9e77", "#e6d3a6", "#cf6a44", "#f1e2bd", "#7fabc4", "#d9a441", "#f1e2bd"];
    CLOTH.forEach((c, i) => { gore(X[i], X[i + 1]); g.fillStyle = lit(c); g.fill(); });
    /* A hammock's netting, a tent's stripes. */
    g.save(); gore(X[3], X[4]); g.clip();
    for (let k = -12; k <= 12; k++) { stroke(g, lit("#b58a52"), 2.2, [[-86 + k * 22 - 150, CY - 150], [-86 + k * 22 + 150, CY + 150]]); stroke(g, lit("#b58a52"), 2.2, [[-86 + k * 22 + 150, CY - 150], [-86 + k * 22 - 150, CY + 150]]); }
    g.restore();
    g.save(); gore(X[5], X[6]); g.clip(); g.fillStyle = lit("#cf6a44"); for (let y = CY - 130; y < CY + 130; y += 40) g.fillRect(20, y, 180, 13); g.restore();
    g.save(); gore(X[1], X[2]); g.clip(); g.fillStyle = lit("#8a5a7c"); for (let y = CY - 130; y < CY + 130; y += 26) for (let x = -360; x < -180; x += 26) circle(g, x + ((y / 26) & 1) * 13, y, 3.6); g.restore();
    /* A light and shade to each panel, so the hull is round in its gores. */
    for (let i = 0; i < CLOTH.length; i++) {
      const a = X[i], b = X[i + 1], q = g.createLinearGradient(a, 0, b, 0), bright = from > 0 ? 1 : 0;
      q.addColorStop(bright, "rgba(255,244,214,.16)"); q.addColorStop(1 - bright, "rgba(40,20,50,.16)");
      gore(a, b); g.fillStyle = q; g.fill();
    }
    /* Seams and their cross stitches. */
    for (let i = 1; i < X.length - 1; i++) {
      const x = X[i];
      g.strokeStyle = lit("#3a2430"); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, CY - B * 1.25); bow(x, true); g.stroke();
      g.lineWidth = 2; g.beginPath();
      for (let k = 1; k < 15; k++) { const f = k / 15, sx = x * (1 + 0.56 * f * (1 - f)), sy = CY + B * 1.25 * (2 * f - 1); g.moveTo(sx - 5.5, sy - 2); g.lineTo(sx + 5.5, sy + 2); }
      g.stroke();
    }
    /* The netting over the top, that holds it all together. */
    g.strokeStyle = lit("#6b4a32", 0.55); g.lineWidth = 2;
    g.beginPath(); for (let x = -430; x < 440; x += 74) { g.moveTo(x, CY - 12); g.quadraticCurveTo(x + 37, CY + 8, x + 74, CY - 12); g.moveTo(x, CY - 12); g.quadraticCurveTo(x * 0.9, CY - B * 0.7, x * 0.72, CY - B * 1.3); } g.stroke();
    /* The light of the hour: from one side and above; the belly in shade. */
    let w = g.createLinearGradient(from * A * 0.55, CY - B, -from * A * 0.2, CY + B);
    w.addColorStop(0, `rgba(${key},.42)`); w.addColorStop(0.36, `rgba(${key},.07)`); w.addColorStop(0.62, "rgba(30,18,58,.07)"); w.addColorStop(1, "rgba(30,16,60,.4)");
    g.fillStyle = w; g.fillRect(-480, CY - 160, 960, 320);
    w = g.createRadialGradient(from * 180, CY - 70, 10, from * 180, CY - 70, 210);
    w.addColorStop(0, `rgba(255,250,226,${lamps > 0.6 ? 0.1 : 0.24})`); w.addColorStop(1, "rgba(255,250,226,0)");
    g.fillStyle = w; g.fillRect(-480, CY - 160, 960, 320);
    /* A rim of light on the edge toward it, and the ground's light below. */
    g.save(); g.translate(-from * 3, 5); hull(g); g.strokeStyle = `rgba(${key},.8)`; g.lineWidth = 5; g.stroke(); g.restore();
    g.save(); g.translate(0, -6); hull(g); g.strokeStyle = `rgba(${lamps > 0.6 ? "255,176,96" : "190,210,255"},.34)`; g.lineWidth = 6; g.stroke(); g.restore();
    /* The belt the ropes are tied to, with brass eyes. */
    g.beginPath(); g.moveTo(-A, CY + 26); g.quadraticCurveTo(0, CY + 132, A, CY + 22);
    g.strokeStyle = lit("#3a2430"); g.lineWidth = 19; g.stroke(); g.strokeStyle = lit("#8a5a34"); g.lineWidth = 14; g.stroke();
    g.strokeStyle = `rgba(${key},.4)`; g.lineWidth = 2; g.stroke();
    for (const x of [-290, -220, -140, -60, 30, 120, 210, 290]) { const t = (x + A) / (2 * A), y = CY + 26 * (1 - t) * (1 - t) + 2 * t * (1 - t) * 132 + 22 * t * t; g.fillStyle = lit("#d9b04c"); circle(g, x, y, 4); }
    /* The lanterns' warmth on the belly. */
    if (lamps > 0.2) { const q2 = g.createRadialGradient(0, CY + 190, 30, 0, CY + 190, 420); q2.addColorStop(0, `rgba(255,170,84,${0.34 * lamps})`); q2.addColorStop(1, "rgba(255,170,84,0)"); g.fillStyle = q2; g.fillRect(-480, CY - 160, 960, 320); }
    g.restore();
    hull(g); g.strokeStyle = lit("#3a2430"); g.lineWidth = 3.4; g.stroke();
    /* A leather cap at the nose. */
    g.save(); hull(g); g.clip(); g.fillStyle = lit("#8a5a34"); g.beginPath(); g.ellipse(A, CY - 2, 30, 58, 0, 0, TAU); g.fill(); g.restore();
    g.fillStyle = lit("#d9b04c"); circle(g, A + 1, CY - 3, 7);
    return layer;
  }

  /* The basket, painted once. */
  function paintBasket() {
    const c = canvasOf(720 * scale, 150 * scale), g = c.getContext("2d");
    g.setTransform(scale, 0, 0, scale, 360 * scale, 12 * scale);
    g.lineJoin = "round"; g.lineCap = "round";
    const body = () => { g.beginPath(); g.moveTo(-300, 4); g.lineTo(304, 4); g.quadraticCurveTo(330, 2, 342, -6); g.quadraticCurveTo(328, 100, 262, 118); g.lineTo(-248, 118); g.quadraticCurveTo(-296, 104, -300, 4); g.closePath(); };
    body(); g.fillStyle = lit("#a96f3e"); g.fill();
    g.save(); body(); g.clip();
    const rand = mulberry32(61);
    for (let row = 0; row < 9; row++) {
      const y = 8 + row * 14;
      g.fillStyle = lit(row % 2 ? "#9a6236" : "#b47a45"); g.fillRect(-310, y, 660, 13);
      stroke(g, lit("#5b3a2a"), 1.6, [[-310, y + 13], [350, y + 13]]);
      for (let x = -300 + rand() * 60; x < 340; x += 70 + rand() * 60) { stroke(g, lit("#5b3a2a"), 1.4, [[x, y], [x, y + 13]]); g.fillStyle = lit("#d9b04c"); circle(g, x + 5, y + 6.5, 1.6); circle(g, x - 5, y + 6.5, 1.6); }
    }
    const w = g.createLinearGradient(0, 0, 0, 112);
    w.addColorStop(0, `rgba(${key},.28)`); w.addColorStop(0.3, `rgba(${key},0)`); w.addColorStop(1, "rgba(20,10,44,.55)");
    g.fillStyle = w; g.fillRect(-320, -10, 680, 130);
    const side = g.createLinearGradient(from * 320, 0, -from * 320, 0);
    side.addColorStop(0, `rgba(${key},.22)`); side.addColorStop(0.5, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(20,10,44,.34)");
    g.fillStyle = side; g.fillRect(-320, -10, 680, 130);
    g.restore();
    body(); g.strokeStyle = lit("#3a2430"); g.lineWidth = 3.4; g.stroke();
    stroke(g, lit("#5b3a2a"), 9, [[-250, 117], [262, 117]]);
    return c;
  }
  function rail(ctx) {
    ctx.fillStyle = lit("#3a2430"); ctx.beginPath(); ctx.roundRect(-312, -8, 630, 17, 8); ctx.fill();
    ctx.fillStyle = lit("#d3a56a"); ctx.beginPath(); ctx.roundRect(-309, -5.5, 624, 11, 5.5); ctx.fill();
    stroke(ctx, `rgba(${key},.55)`, 2.4, [[-302, -3], [308, -3]]);
  }
  function lantern(ctx, x, y) {
    stroke(ctx, lit("#3a2430"), 3, [[x, y - 14], [x, y]]);
    ctx.fillStyle = lamps > 0.2 ? "#ffe3a0" : lit("#d8cfae"); ctx.beginPath(); ctx.roundRect(x - 9, y, 18, 23, 7); ctx.fill();
    ctx.fillStyle = lit("#3a2430"); ctx.fillRect(x - 11, y - 3, 22, 5); ctx.fillRect(x - 8, y + 21, 16, 5); ctx.fillRect(x - 1, y + 2, 2, 20);
  }
  function ribbon(ctx, x, y, len, color, phase, t, still) {
    const pts = [], n = 10, wave = (i) => (still ? Math.sin(i * 0.9 + phase) * 5 : Math.sin(i * 0.9 - t * 5 + phase) * (2 + i * 1.1));
    for (let i = 0; i <= n; i++) pts.push([x - (len * i) / n, y + wave(i) - 7 * (1 - i / n)]);
    for (let i = n; i >= 0; i--) pts.push([x - (len * i) / n, y + wave(i) + 7 * (1 - i / n)]);
    poly(ctx, pts); ctx.fillStyle = lit(color); ctx.fill(); ctx.strokeStyle = lit("#3a2430"); ctx.lineWidth = 1.6; ctx.stroke();
  }

  /* Where the hull's cloth is at a height, as it fills or slackens. */
  const stretch = (fill) => (y) => CY + 40 + (y - CY - 40) * fill;
  const beltAt = (a) => { const tt = (a + A) / (2 * A); return CY + 26 * (1 - tt) * (1 - tt) + 2 * tt * (1 - tt) * 132 + 22 * tt * tt; };
  /* How the next patch to go stands: sound, sagging, or flapping. */
  const next = (damage, gone) => (gone >= PATCHES.length ? 0 : damage < 0.35 + gone ? 0 : damage > 0.95 + gone ? 2 : 1);

  /* All of the ship that does not move against itself, in one picture: the
     pipe, the ropes, the hull, the basket, the lamps. */
  function paintWhole(gone, torn, fill, state, damage) {
    const k = `${gone}|${torn}|${fill}|${state}|${scale}`;
    if (whole && k === wholeKey) return;
    wholeKey = k; faces = []; version++;
    whole = whole || canvasOf(1, 1);
    whole.width = Math.ceil(BOX.w * scale); whole.height = Math.ceil(BOX.h * scale);
    const g = whole.getContext("2d"), hy = stretch(fill);
    g.setTransform(scale, 0, 0, scale, -BOX.x * scale, -BOX.y * scale);
    g.lineCap = "round"; g.lineJoin = "round";
    for (const [a, b, i] of [[-290, -292, 0], [-220, -180, 1], [-140, -164, 2], [120, 150, 3], [210, 190, 4], [290, 296, 5]]) {
      const y = hy(beltAt(a)), slack = damage > 3 && i === 1 ? 26 : 0;
      g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2 + slack, y / 2 + slack, b, 0);
      g.strokeStyle = lit("#3a2430"); g.lineWidth = 6.4; g.stroke(); g.strokeStyle = lit("#e4d2a8"); g.lineWidth = 3; g.stroke();
    }
    g.fillStyle = lit("#3f4a66"); g.fillRect(-294, -52, 18, 58);
    g.fillStyle = lit("#7582a6"); g.fillRect(-294 + (from > 0 ? 12 : 0), -52, 6, 58);
    g.fillStyle = lit("#2a2f44"); g.fillRect(-298, -60, 26, 10); g.fillStyle = lit("#d9b04c"); g.fillRect(-295, -30, 20, 5);
    g.drawImage(paintHull(), -490, hy(CY - 148), 940, 296 * fill);
    PATCHES.forEach(([x, y, w, h, c], i) => { if (i < gone) hole(g, x, hy(y), w, h); else if (i > gone) patchCloth(g, x, hy(y), w, h, c); });
    for (let i = 0; i < torn; i++) hole(g, TEARS[i][0], hy(TEARS[i][1]), 76, 58);
    PATCHES.forEach(([x, y, w, h, c], i) => { if (i !== gone) return; if (state === 0) patchCloth(g, x, hy(y), w, h, c); else hole(g, x, hy(y), w, h); });
    g.drawImage(basket, -360, -12, 720, 150);
    rail(g);
    if (lamps > 0.2) {
      g.globalAlpha = lamps * 0.6;
      g.drawImage(glow, 326 - 170, 20 - 170, 340, 340); g.drawImage(glow, -306 - 110, 86 - 110, 220, 220);
      g.globalAlpha = 1;
    }
    for (const [x, c] of [[-294, "#c9ad7c"], [298, "#b99a6a"]]) {
      stroke(g, lit("#e4d2a8"), 3, [[x, 6], [x, 44]]);
      g.fillStyle = lit(c); g.beginPath(); g.ellipse(x, 60, 14, 19, 0, 0, TAU); g.fill(); g.strokeStyle = lit("#3a2430"); g.lineWidth = 2.4; g.stroke();
    }
    lantern(g, 326, 8); lantern(g, -306, 74);
  }
  /* A window is painted again only when what its seat shows changes. */
  function paintFaces(st, duck, from_ = 0, to_ = 8) {
    const n = st.seats.length, g = whole.getContext("2d");
    st.seats.forEach((s, i) => {
      const typing = !st.over && (s.typing || s.mood === "typing"), mood = st.over === "made" ? "proud" : st.over === "lost" ? "tired" : s.mood || "rest";
      const k = `${typing}|${mood}|${st.marks}|${duck}|${n}|${st.people.ready}`;
      if (faces[i] === k || i < from_ || i >= to_) return;
      g.setTransform(scale, 0, 0, scale, -BOX.x * scale, -BOX.y * scale);
      g.lineCap = "round"; g.lineJoin = "round";
      /* Not kept while its head is still loading. */
      faces[i] = st.marks || st.people.sprite(i, UNIT * st.px) ? k : "";
      version++;
      drawSeat(g, windowBox(i, n), { index: i, typing, mood, marks: st.marks, people: st.people, dark: st.people.dark, reduced: true, t: 0, px: st.px, night: lamps > 0.2, frame: lit("#c58a50"), duck, lean: st.reduced ? 0 : (typing ? 0.1 : 0) + duck * 0.16 });
    });
  }

  /* The state the whole-ship picture is painted for. */
  function still(st) {
    if (st.scale !== scale) { scale = st.scale; layerKey = ""; wholeKey = ""; basket = null; }
    basket = basket || (ready && ready.scale === scale ? ready.basket : paintBasket());
    const { damage, taut } = st, gone = Math.max(0, Math.min(PATCHES.length, Math.floor(damage - 0.999)));
    /* The hull breathes: slack when the ship is low, taut in a good run. */
    const sag = Math.max(0, damage - 1.5) * 0.014 * (1 - taut), fill = Math.round((1 + taut * 0.045 - sag) * 100) / 100;
    return { gone, fill, state: next(damage, gone) };
  }

  /* Lay the picture down pixel for pixel: software painting pays dearly for
     a picture set between pixels, and more for one turned. A tilted ship is
     turned into a picture of its own, in steps too small to see, made anew
     when the tilt or the ship changes. It is always laid that way: drawn
     turned on the stage for one frame and laid from that picture the next,
     every edge of the ship moved a fraction of a pixel each time a window
     was repainted, and flashed (check-crew-flash). */
  let version = 0, tilted = null, tiltKey = "";
  function lay(ctx) {
    const m = ctx.getTransform(), size = Math.hypot(m.a, m.b), turn = Math.round(Math.atan2(m.b, m.a) / 0.006) * 0.006;
    const flat = turn === 0 && Math.abs(size - scale) < 1e-4, k = `${turn}|${version}|${scale}`;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (flat) ctx.drawImage(whole, Math.round(m.e + BOX.x * m.a), Math.round(m.f + BOX.y * m.d));
    else {
      /* Turned about the point the ship sways on, (0, -60). */
      const half = Math.ceil(Math.hypot(Math.max(-BOX.x, BOX.x + BOX.w), Math.max(-60 - BOX.y, BOX.y + BOX.h + 60)) * scale);
      const wide = Math.ceil(whole.width + Math.abs(Math.sin(turn)) * whole.height) + 4, high = Math.ceil(whole.height + Math.abs(Math.sin(turn)) * whole.width) + 4;
      const ox = Math.min(half, Math.ceil(wide / 2)), oy = Math.ceil(high / 2);
      if (k !== tiltKey) {
        tiltKey = k;
        tilted = tilted || canvasOf(1, 1);
        if (tilted.width !== wide || tilted.height !== high) { tilted.width = wide; tilted.height = high; }
        const g = tilted.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, wide, high);
        g.translate(ox, oy); g.rotate(turn);
        /* The middle of the ship's box sits in the middle of this picture. */
        g.drawImage(whole, -whole.width / 2, -whole.height / 2);
      }
      const cx = (BOX.x + BOX.w / 2) * scale, cy = (BOX.y + BOX.h / 2 + 60) * scale;
      const px = m.e - 60 * m.c + cx * Math.cos(turn) - cy * Math.sin(turn), py = m.f - 60 * m.d + cx * Math.sin(turn) + cy * Math.cos(turn);
      ctx.drawImage(tilted, Math.round(px - ox), Math.round(py - oy));
    }
    ctx.restore();
  }

  return {
    lit,
    /* The sound hull and the basket alone, for painting ahead. */
    prepaint(at) { scale = at; return { hull: paintHull(), basket: paintBasket(), scale: at }; },
    /* Paint the still picture ahead of the first frame, a part at a time:
       0 the ship, 1 and 2 the windows. */
    warm(st, part) {
      const { gone, fill, state } = still(st);
      paintWhole(gone, st.torn, fill, state, st.damage);
      if (part) paintFaces(st, 0, (part - 1) * 4, part * 4);
      return whole;
    },
    /* The ship as it stands: st carries its state. Drawn in ship units. */
    draw(ctx, st) {
      const { t, reduced, damage, torn } = st;
      const { gone, fill, state } = still(st), hy = stretch(fill);
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      /* What hangs below and behind goes first. */
      const hang = st.hang, sway = reduced ? 0 : Math.sin(t * 1.6) * 0.07 + st.bang * Math.sin(t * 11) * 0.2;
      ctx.save(); ctx.translate(-118, 112); ctx.rotate(sway);
      const len = Math.max(4, hang - 112 - 48);
      stroke(ctx, lit("#e4d2a8"), 3.4, [[0, 0], [0, len]]);
      ctx.translate(0, len);
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.bezierCurveTo(-42, 12, -38, 48, -18, 48); ctx.lineTo(18, 48); ctx.bezierCurveTo(38, 48, 42, 12, 10, 0); ctx.closePath();
      ctx.fillStyle = lit("#d9c49a"); ctx.fill(); ctx.strokeStyle = lit("#3a2430"); ctx.lineWidth = 3; ctx.stroke();
      stroke(ctx, lit("#b8382f"), 6, [[-11, 5], [11, 5]]);
      ctx.fillStyle = lit("#fff6e0"); ctx.fillRect(-17, 19, 34, 21); stroke(ctx, lit("#8a3b34"), 2.4, [[-17, 19], [0, 31], [17, 19]]);
      ctx.restore();
      const lsw = reduced ? 0 : Math.sin(t * 1.4 + 1) * 8, top = 104, end = hang - 2;
      for (const d of [-17, 17]) { ctx.strokeStyle = lit("#e4d2a8"); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(214 + d, top); ctx.quadraticCurveTo(214 + d, (top + end) / 2, 214 + d + lsw, end); ctx.stroke(); }
      for (let k = 1; k <= 4; k++) { const f = k / 4.3, ox = lsw * f * f, y = top + (end - top) * f + 4; stroke(ctx, lit("#8a5a34"), 5, [[197 + ox, y], [231 + ox, y]]); }
      /* The propeller, a blur with two blades in it. */
      stroke(ctx, lit("#3a2430"), 13, [[-290, 56], [-346, 56]]); stroke(ctx, lit("#8a5a34"), 7, [[-290, 56], [-346, 56]]);
      ctx.fillStyle = lit("#f1e2bd", reduced ? 0 : 0.2); ctx.beginPath(); ctx.ellipse(-354, 56, 11, 56, 0, 0, TAU); ctx.fill();
      /* Slowly: two blades going fast flash behind the stern. */
      const spin = reduced ? 0.45 : t * 5;
      for (const k of [0, Math.PI]) for (const [lag, al] of reduced ? [[0, 1]] : [[0, 0.9], [0.45, 0.35], [0.9, 0.15]]) {
        const c = Math.cos(spin - lag + k), l = 54 * (c < 0 ? -1 : 1) * Math.max(0.22, Math.abs(c));
        ctx.fillStyle = lit("#cf6a44", al); ctx.beginPath(); ctx.ellipse(-356, 56 + l / 2, 8, Math.abs(l) / 2, 0, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = lit("#d9b04c"); circle(ctx, -354, 56, 9);
      /* The ship itself. */
      paintWhole(gone, torn, fill, state, damage);
      paintFaces(st, Math.round(st.duck * 2) / 2);
      lay(ctx);
      /* What moves on it: the flap, loose canvas, a good run's flags. */
      if (state) {
        const [x, y, w, h, c] = PATCHES[gone], yy = hy(y);
        const swing = reduced ? (state > 1 ? 0.7 : 0.3) : state > 1 ? 0.62 + Math.sin(t * 5 + gone * 2) * 0.36 : 0.26 + Math.sin(t * 2.2) * 0.05;
        ctx.save(); ctx.translate(x - w * 0.48, yy - h * 0.46); ctx.rotate(swing); patchCloth(ctx, w * 0.5, h * 0.48, w, h, c); ctx.restore();
      }
      for (let i = 0; i < torn; i++) {
        const [x, y] = TEARS[i], yy = hy(y), sw = reduced ? 0.2 : Math.sin(t * 4 + i * 3) * 0.3 + st.bang * Math.sin(t * 9) * 0.4;
        ctx.save(); ctx.translate(x - 30, yy - 22); ctx.rotate(0.5 + sw);
        poly(ctx, [[0, 0], [46, 4], [34, 24], [40, 40], [14, 30], [2, 44]]); ctx.fillStyle = lit("#e6d3a6"); ctx.fill(); ctx.strokeStyle = lit("#3a2430"); ctx.lineWidth = 2.4; ctx.stroke();
        ctx.restore();
      }
      if (st.streak > 0.05) {
        const len2 = 90 + st.streak * 150, many = Math.round(21 * Math.min(1, st.streak * 1.3));
        for (let i = 0; i < many; i++) {
          const x = -A + 2 * A * ((i + 2) / 25), y = hy(beltAt(x)) + 7, sw = reduced ? -6 : -9 - Math.sin(t * 5 - i * 0.8) * 6;
          poly(ctx, [[x - 14, y], [x + 14, y], [x + sw, y + 30]]);
          ctx.fillStyle = lit(["#e8503c", "#ffd45c", "#8fd0c0", "#fff3d8", "#6f9ed0"][i % 5]); ctx.fill(); ctx.strokeStyle = lit("#3a2430"); ctx.lineWidth = 2; ctx.stroke();
        }
        ribbon(ctx, -296, -24, len2 * 0.7, "#ffd45c", 2, t, reduced);
        ribbon(ctx, 292, -24, len2 * 0.62, "#8fd0c0", 4, t, reduced);
        ribbon(ctx, A - 4, CY - 3, len2 * 0.8, "#e8503c", 1, t, reduced);
      }
      /* A short tail under a window whose call is on the line; the slip has
         the same seat mark. Nothing is strung across the ship. */
      if (!st.over) st.seats.forEach((s, i) => {
        if (!s.calling) return;
        const b = windowBox(i, st.seats.length), mid = b.x + b.w / 2, top = b.y + b.h + 4;
        poly(ctx, [[mid - 12, top], [mid + 12, top], [mid + 3, top + 20]]);
        ctx.fillStyle = "#fff6e4"; ctx.fill(); ctx.strokeStyle = "#2a1c22"; ctx.lineWidth = 3; ctx.stroke();
      });
      /* Three dots over a window while its seat types. */
      if (!st.over) st.seats.forEach((s, i) => {
        if (!(s.typing || s.mood === "typing")) return;
        const b = windowBox(i, st.seats.length), mid = b.x + b.w / 2, y = dotsY(st.close);
        const z = st.zoom || 1;
        for (let k = 0; k < 3; k++) {
          const hop = reduced ? 0 : Math.max(0, Math.sin(t * 8 - k * 0.9)) * DOT.hop * z, x = mid + (k - 1) * DOT.gap * z;
          ctx.fillStyle = "#2a1c22"; circle(ctx, x, y - hop, DOT.r * z); ctx.fillStyle = "#fff3d8"; circle(ctx, x, y - hop, (DOT.r - 2.2) * z);
        }
      });
    },
  };
}
