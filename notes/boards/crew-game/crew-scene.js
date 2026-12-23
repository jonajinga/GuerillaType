/* The stage of the crew game, drawn on one canvas: a side view in one of
   three settings (the airship, the raft, the truck). It knows nothing of
   the rules; the page hands it a view each frame and tells it what
   happened (on). No words are drawn here.

   COLOR. A stage keeps a ground of its own in both themes and five stage
   colors, --crew-ground and --crew-1 to --crew-5 on the canvas's parent
   (scene.css). The ground also serves as the ink of every outline.

   THE CREW is drawn as gorillas (the site's own faces, crew-faces.js) or
   as marks (one shape for each seat). With reduced motion nothing drifts,
   bobs, puffs or leans, and the marks are drawn.

   Every size comes from layout(): a wide strip, a box, or a phone strip
   under 150 px tall, where detail simplifies. */

import { FACES, BANDS } from "./crew-faces.js";

const TAU = Math.PI * 2;
const FALLBACK = {
  airship: ["#222a52", "#f4e7c5", "#f3924e", "#62b78c", "#dcae64", "#8b8cc6"],
  raft: ["#14333d", "#f4e7c5", "#f3924e", "#72b870", "#d6a466", "#4fa3c4"],
  truck: ["#2f2244", "#f4e7c5", "#f08048", "#69b489", "#d9ab68", "#9a86bf"],
};
const MOOD = { rest: "calm", typing: "determined", missed: "surprised", proud: "proud", tired: "tired" };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
/* A steady scatter: the same number for the same seed. */
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* The eight seats' shapes, in order. */
export function seatShape(g, i, x, y, r) {
  const poly = (n, turn, rad = r) => {
    for (let k = 0; k < n; k++) {
      const a = turn + (k / n) * TAU;
      g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    g.closePath();
  };
  g.beginPath();
  switch (i % 8) {
    case 0: g.arc(x, y, r * 0.95, 0, TAU); break;
    case 1: g.rect(x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64); break;
    case 2: poly(3, -Math.PI / 2, r * 1.15); break;
    case 3: poly(4, -Math.PI / 2, r * 1.15); break;
    case 4: poly(5, -Math.PI / 2, r * 1.05); break;
    case 5: poly(6, 0, r * 1.02); break;
    case 6:
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k / 10) * TAU, rad = k % 2 ? r * 0.52 : r * 1.22;
        g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      g.closePath(); break;
    default: {
      const a = r * 0.36, b = r * 1.05;
      [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]
        .forEach(([dx, dy], k) => g[k ? "lineTo" : "moveTo"](x + dx, y + dy));
      g.closePath();
    }
  }
}

export function createSky(canvas, { setting = "airship", crew = "gorillas", reduced = false } = {}) {
  const main = canvas.getContext("2d");
  let ctx = main;
  let W = 0, H = 0, dpr = 1, L = null, t = 0;
  let G, C1, C2, C3, C4, C5;
  const images = new Map(), sprites = new Map(), layers = new Map();

  /* What does not change from frame to frame is drawn once, off screen,
     and copied: the treetops and the envelope are most of a frame's work.
     paint() draws with the same helpers, with (0, 0) at (ox, oy). */
  function layer(key, w, h, ox, oy, paint) {
    let c = layers.get(key);
    if (!c) {
      if (layers.size > 40) layers.clear();
      c = document.createElement("canvas");
      c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
      ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      paint();
      ctx = main;
      layers.set(key, c);
    }
    return c;
  }

  /* What moves on its own. */
  let shown = null, vel = 0, lurch = 0, gust = 0, fog = 0, camp = 0, flag = 0, scroll = 0, puffTime = 0;
  let missed = 0, handsOn = false, fogOn = false, madeLeg = false, ended = null;
  let puffs = [], scraps = [], tiles = [], last = null;

  /* ---------------- colors, size ---------------- */
  function colors() {
    layers.clear();
    const host = canvas.parentElement || canvas;
    if (host.dataset) host.dataset.setting = setting;
    const css = getComputedStyle(host), or = FALLBACK[setting] || FALLBACK.airship;
    [G, C1, C2, C3, C4, C5] = ["--crew-ground", "--crew-1", "--crew-2", "--crew-3", "--crew-4", "--crew-5"]
      .map((n, i) => css.getPropertyValue(n).trim() || or[i]);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = w; H = h;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    sprites.clear();
    layers.clear();
    L = null;
  }
  function layout(n) {
    if (L && L.n === n) return L;
    const strip = H < 150;
    const pitch = strip ? clamp(Math.min(H * 0.21, W * 0.52 / 8), 14, 22) : clamp(Math.min(H * 0.128, W * 0.6 / 9), 24, 48);
    const seats = Math.max(n, 4);
    const lw = strip ? 1.2 : clamp(pitch / 16, 1.5, 3);
    const gonW = seats * pitch + pitch * 0.9, gonH = pitch * (strip ? 1.24 : 1.38);
    const envW = Math.min(W * 0.76, Math.max(gonW * 1.22, pitch * 8.4)), envH = strip ? H * 0.29 : Math.min(H * 0.355, envW * 0.4);
    const gap = strip ? 2.5 : H * 0.038, sack = strip ? H * 0.07 : H * 0.085;
    const treeH = H * (strip ? 0.21 : 0.17);
    const top = strip ? 2 : H * 0.045;
    const body = envH + gap + gonH;
    L = { n, strip, pitch, lw, gonW, gonH, envW, envH, gap, sack, treeH, top, body, low: H - treeH * 0.62 - body, cx: W * (strip ? 0.45 : 0.47) };
    return L;
  }

  /* ---------------- little helpers ---------------- */
  function shape(fill, line = 0, stroke = G) {
    if (line) { ctx.lineWidth = line * 2; ctx.strokeStyle = stroke; ctx.stroke(); }
    ctx.fillStyle = fill; ctx.fill();
  }
  function line(color, width, pts) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y));
    ctx.stroke();
  }
  function box(x, y, w, h, r, fill, lw = 0) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); shape(fill, lw);
  }
  function dot(x, y, r, fill, lw = 0) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); shape(fill, lw);
  }

  /* ---------------- sky, ridges, clouds, trees ---------------- */
  function stars() {
    if (L.strip) return;
    ctx.fillStyle = C1;
    ctx.beginPath();
    for (let i = 0; i < Math.round(W / 70); i++) {
      const x = hash(i) * W, y = hash(i + 40) * H * 0.45, r = 0.7 + hash(i + 80) * 0.9;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
  }
  /* A range of peaks that repeats, moving at its own speed. */
  function ridge(base, amp, step, speed, color, seed, snow) {
    const n = Math.ceil(W / step) + 4, off = (scroll * speed) % (step * 12);
    const at = (k) => {
      const i = ((k % 12) + 12) % 12;
      return [k * step - off, base - amp * (k & 1 ? 0.55 + hash(seed + i) * 0.45 : hash(seed + i) * 0.25)];
    };
    const first = Math.floor(off / step) - 1;
    ctx.beginPath();
    ctx.moveTo(at(first)[0], H + 4);
    for (let k = first; k < first + n; k++) ctx.lineTo(...at(k));
    ctx.lineTo(at(first + n - 1)[0], H + 4);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    if (!snow) return;
    for (let k = first; k < first + n; k++) {
      if (!(k & 1)) continue;
      const [x, y] = at(k), [ax, ay] = at(k - 1), [bx, by] = at(k + 1), f = 0.24;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(lerp(x, bx, f), lerp(y, by, f));
      ctx.lineTo(x + (bx - x) * f * 0.35, y + (by - y) * f * 0.6);
      ctx.lineTo(x - (x - ax) * f * 0.2, y + (by - y) * f * 1.05);
      ctx.lineTo(lerp(x, ax, f), lerp(y, ay, f));
      ctx.closePath(); ctx.fillStyle = C1; ctx.fill();
    }
  }
  function cloud(x, y, s, color) {
    ctx.beginPath();
    ctx.moveTo(x - 34 * s, y);
    ctx.arc(x - 22 * s, y - 5 * s, 9 * s, Math.PI * 0.8, Math.PI * 1.7);
    ctx.arc(x - 3 * s, y - 10 * s, 15 * s, Math.PI * 1.08, Math.PI * 1.85);
    ctx.arc(x + 19 * s, y - 5 * s, 11 * s, Math.PI * 1.3, Math.PI * 0.2);
    ctx.quadraticCurveTo(x + 36 * s, y, x + 26 * s, y + 1.5 * s);
    ctx.lineTo(x - 30 * s, y + 1.5 * s);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  }
  function clouds(color, spots) {
    const s = L.strip ? 0.45 : H / 330;
    const list = L.strip ? spots.slice(0, 2) : spots;
    for (const [fx, fy, k, v] of list) {
      const span = W + 120 * s * 2;
      const x = ((((fx * span - scroll * v) % span) + span) % span) - 60 * s;
      cloud(x, fy * H, s * k, color);
    }
  }
  function pine(x, y, hgt, wide) {
    ctx.moveTo(x, y - hgt);
    ctx.lineTo(x + wide * 0.34, y - hgt * 0.62); ctx.lineTo(x + wide * 0.17, y - hgt * 0.64);
    ctx.lineTo(x + wide * 0.45, y - hgt * 0.3); ctx.lineTo(x + wide * 0.26, y - hgt * 0.33);
    ctx.lineTo(x + wide * 0.58, y);
    ctx.lineTo(x - wide * 0.58, y);
    ctx.lineTo(x - wide * 0.26, y - hgt * 0.33); ctx.lineTo(x - wide * 0.45, y - hgt * 0.3);
    ctx.lineTo(x - wide * 0.17, y - hgt * 0.64); ctx.lineTo(x - wide * 0.34, y - hgt * 0.62);
    ctx.closePath();
  }
  /* The treetops: the danger. Each tree is edged in the ground's color so
     they stand one before another. rise: how far they reach up. */
  function trees(base, reach, speed, color, seed) {
    /* By twos of a pixel, so a sinking ship redraws them only now and then. */
    const tall = Math.max(2, Math.round(reach / 2) * 2);
    /* Twice the run of heights, so that the two rows repeat too. */
    const step = tall * 0.4, loop = 23, run = loop * 2, period = step * run;
    const off = (scroll * speed) % period;
    const high = tall + 12, floor = tall + 4;
    const tile = layer(`trees|${tall}|${color}|${seed}|${L.lw}`, period, high, 0, floor, () => {
      for (let row = 0; row < 2; row++) {
        for (let k = -3; k < run + 3; k++) {
          if ((k & 1) !== row) continue;
          const i = ((k % loop) + loop) % loop;
          const x = k * step + (hash(seed + i) - 0.5) * step * 0.5;
          const h = tall * (0.62 + hash(seed + i + 30) * 0.38) * (row ? 0.86 : 1);
          ctx.beginPath();
          pine(x, 3, h, tall * 0.62);
          shape(color, L.lw);
        }
      }
    });
    for (let x = -off; x < W; x += period) ctx.drawImage(tile, x, base - floor, tile.width / dpr, tile.height / dpr);
    ctx.fillStyle = color; ctx.fillRect(0, base - tall * 0.14, W, tall * 0.14 + 8);
  }

  /* ---------------- the camp at the end of a leg ---------------- */
  function campSize() {
    const w = L.strip ? 80 : Math.min(W * 0.24, H * 0.6);
    return { w, u: w / 100 };
  }
  /* x: the camp's left edge; y: the ground it stands on. */
  function campOn(x, y) {
    const { u } = campSize();
    ctx.lineJoin = "round";
    const tent = (tx, tw, th, color) => {
      ctx.beginPath(); ctx.moveTo(tx - tw / 2, y); ctx.lineTo(tx, y - th); ctx.lineTo(tx + tw / 2, y); ctx.closePath(); shape(color, L.lw);
      ctx.beginPath(); ctx.moveTo(tx - tw * 0.14, y); ctx.lineTo(tx, y - th * 0.56); ctx.lineTo(tx + tw * 0.14, y); ctx.closePath(); shape(G);
      line(C4, L.lw, [[tx - 2 * u, y - th - 2.5 * u], [tx, y - th]]);
      line(C4, L.lw, [[tx + 2 * u, y - th - 2.5 * u], [tx, y - th]]);
    };
    tent(x + 24 * u, 30 * u, 22 * u, C2);
    tent(x + 50 * u, 24 * u, 17 * u, C1);
    /* The mail post: a box on a stake with a letter on it. */
    line(C4, Math.max(2, 3 * u), [[x + 71 * u, y], [x + 71 * u, y - 12 * u]]);
    box(x + 64 * u, y - 22 * u, 14 * u, 11 * u, 2 * u, C4, L.lw);
    box(x + 67 * u, y - 19.5 * u, 8 * u, 5.5 * u, 0.5 * u, C1);
    line(G, Math.max(0.8, u * 0.8), [[x + 67 * u, y - 19.5 * u], [x + 71 * u, y - 16.5 * u], [x + 75 * u, y - 19.5 * u]]);
    /* The flag: low until the leg is made, then run up. */
    const px = x + 86 * u, top = y - 44 * u;
    line(G, Math.max(3.5, 4 * u), [[px, y], [px, top]]);
    line(C1, Math.max(1.5, 2 * u), [[px, y], [px, top]]);
    dot(px, top, 2.2 * u, C1, L.lw * 0.6);
    const fy = lerp(y - 19 * u, top + 2 * u, ease(flag));
    const wave = reduced ? 0 : Math.sin(t * 4) * 2 * u;
    ctx.beginPath();
    ctx.moveTo(px - u, fy);
    ctx.quadraticCurveTo(px - 10 * u, fy - 2 * u + wave, px - 21 * u, fy + 6 * u + wave * 0.5);
    ctx.quadraticCurveTo(px - 10 * u, fy + 7 * u + wave, px - u, fy + 13 * u);
    ctx.closePath(); shape(C2, L.lw);
  }
  const campAt = () => W + 6 - ease(camp) * (campSize().w * 1.08 + 10);
  function peakCamp() {
    if (camp <= 0.001) return;
    const { w, u } = campSize(), x = campAt(), y = H * (L.strip ? 0.6 : 0.58);
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x - 30 * u, H + 5);
    ctx.lineTo(x - 6 * u, y + 20 * u); ctx.lineTo(x + 2 * u, y + 17 * u);
    ctx.lineTo(x + 9 * u, y); ctx.lineTo(x + w - 3 * u, y);
    ctx.lineTo(x + w + 8 * u, y + 22 * u); ctx.lineTo(x + w + 30 * u, H + 5);
    ctx.closePath(); shape(C5, L.lw * 1.3);
    /* A lip of snow under the camp. */
    ctx.beginPath();
    ctx.moveTo(x + 9 * u, y); ctx.lineTo(x + w - 3 * u, y); ctx.lineTo(x + w + u, y + 8 * u);
    ctx.lineTo(x + 82 * u, y + 5 * u); ctx.lineTo(x + 70 * u, y + 11 * u); ctx.lineTo(x + 55 * u, y + 5 * u);
    ctx.lineTo(x + 38 * u, y + 10 * u); ctx.lineTo(x + 22 * u, y + 5 * u); ctx.lineTo(x + 5 * u, y + 11 * u);
    ctx.closePath(); shape(C1);
    campOn(x, y);
  }

  /* ---------------- the crew ---------------- */
  function sprite(face, seat, px) {
    const key = `${face}|${seat}|${px}`;
    let c = sprites.get(key);
    if (c) return c;
    const id = `${face}|${seat}`;
    let img = images.get(id);
    if (!img) {
      img = new Image();
      img.src = "data:image/svg+xml," + encodeURIComponent(FACES[face].replaceAll("BAND", BANDS[seat % BANDS.length]));
      images.set(id, img);
    }
    if (!img.complete || !img.naturalWidth) return null;
    c = document.createElement("canvas");
    c.width = c.height = px;
    c.getContext("2d").drawImage(img, 0, 0, px, px);
    sprites.set(key, c);
    return c;
  }
  /* One window for a seat: (x, y) is its top middle. */
  function seatWindow(i, s, x, y, over) {
    const typing = !over && (s.typing || s.mood === "typing");
    /* The typing window stands a little proud of the others. */
    const p = L.pitch, big = typing ? 1.06 : 1, w = p * 0.88 * big, h = p * 0.96 * big, left = x - w / 2;
    y -= (h - p * 0.96) / 2;
    const marks = crew === "marks" || reduced;
    const r = [w * 0.42, w * 0.42, w * 0.16, w * 0.16];
    ctx.lineJoin = "round";
    if (typing) {
      ctx.beginPath(); ctx.roundRect(left - L.lw * 1.5, y - L.lw * 1.5, w + L.lw * 3, h + L.lw * 3, r);
      ctx.strokeStyle = G; ctx.lineWidth = L.lw * 3.4; ctx.stroke();
      ctx.strokeStyle = C1; ctx.lineWidth = L.lw * 1.5; ctx.stroke();
    }
    box(left, y, w, h, r, C1, L.lw);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(left, y, w, h, r); ctx.clip();
    const duck = reduced ? 0 : ease(gust) * h * 0.19;
    if (marks) {
      const hop = typing && !reduced ? Math.abs(Math.sin(t * 9 + i)) * h * 0.07 : 0;
      const rad = w * 0.3 * (typing ? 1.1 : 1);
      seatShape(ctx, i, x, y + h * 0.53 + duck * 0.7 - hop, rad);
      shape(BANDS[i % BANDS.length], L.lw * 0.8);
      /* The mood, said without a face: a bang, a tick, or a flat line. */
      if (s.mood === "missed" || s.mood === "proud" || s.mood === "tired") {
        const bx = x + w * 0.27, by = y + h * 0.8, q = w * 0.19;
        dot(bx, by, q, G);
        ctx.strokeStyle = C1; ctx.lineWidth = Math.max(1, q * 0.34);
        ctx.beginPath();
        if (s.mood === "missed") { ctx.moveTo(bx, by - q * 0.6); ctx.lineTo(bx, by + q * 0.12); ctx.moveTo(bx, by + q * 0.56); ctx.lineTo(bx, by + q * 0.6); }
        else if (s.mood === "proud") { ctx.moveTo(bx - q * 0.52, by); ctx.lineTo(bx - q * 0.12, by + q * 0.42); ctx.lineTo(bx + q * 0.55, by - q * 0.4); }
        else { ctx.moveTo(bx - q * 0.55, by); ctx.lineTo(bx + q * 0.55, by); }
        ctx.stroke();
      }
    } else {
      const face = MOOD[over === "made" ? "proud" : over === "lost" ? "tired" : typing && s.mood === "rest" ? "typing" : s.mood] || "calm";
      const size = w * 1.06, img = sprite(face, i, Math.max(16, Math.round(size * dpr)));
      const lean = typing && !reduced ? 0.15 + Math.sin(t * 11 + i * 2) * 0.035 : 0;
      if (img) {
        ctx.translate(x, y + h + duck);
        ctx.rotate(lean);
        ctx.drawImage(img, -size * 0.5, -size + L.lw * 0.3, size, size);
      }
    }
    ctx.restore();
  }
  /* Every window of a row, centered on x. */
  function row(seats, x, y, over) {
    const n = seats.length, p = L.pitch;
    /* A typing seat's window is drawn last, so its frame lies over its neighbors. */
    const order = seats.map((_, i) => i).sort((a, b) => Number(!!seats[a].typing) - Number(!!seats[b].typing));
    for (const i of order) seatWindow(i, seats[i], x + (i - (n - 1) / 2) * p, y, over);
  }
  /* In gorillas each seat's shape is pinned over its window, so a seat is
     never told by color alone, and the trees and the water never hide it. */
  function badges(seats, x, y) {
    if (crew === "marks" || reduced) return;
    const n = seats.length, p = L.pitch, r = p * (L.strip ? 0.16 : 0.125);
    for (let i = 0; i < n; i++) {
      const wx = x + (i - (n - 1) / 2) * p, by = y - p * (L.strip ? 0.08 : 0.15);
      dot(wx, by, r * 1.55, C1, L.strip ? 0.8 : L.lw * 0.8);
      seatShape(ctx, i, wx, by, r);
      shape(BANDS[i % BANDS.length], L.strip ? 0.3 : L.lw * 0.4);
    }
  }
  /* Three dots over a window while its seat types. */
  function talking(seats, x, y, over) {
    if (L.strip || over) return;
    const n = seats.length, p = L.pitch;
    seats.forEach((s, i) => {
      if (!(s.typing || s.mood === "typing")) return;
      const wx = x + (i - (n - 1) / 2) * p;
      for (let k = 0; k < 3; k++) {
        const hop = reduced ? 0 : Math.max(0, Math.sin(t * 8 - k * 0.9)) * p * 0.08;
        dot(wx + (k - 1) * p * 0.2, y - hop, p * 0.065, C1, L.lw * 0.7);
      }
    });
  }

  /* ---------------- the airship ---------------- */
  function envelope(a, b) {
    ctx.beginPath();
    ctx.moveTo(-a, 0);
    ctx.bezierCurveTo(-a * 0.8, -b * 1.2, a * 0.92, -b * 1.62, a, -b * 0.02);
    ctx.bezierCurveTo(a * 0.94, b * 1.5, -a * 0.74, b * 1.22, -a, 0);
    ctx.closePath();
  }
  const HOLES = [[-0.21, -0.36], [0.12, 0.14], [0.4, -0.4], [-0.49, 0.08]];
  function patch(i, a, b, state) {
    const [fx, fy] = HOLES[i], w = Math.max(9, a * 0.15), h = Math.max(7, b * 0.42);
    const x = a * fx, y = b * fy, color = [C4, C2, C3, C4][i];
    const quad = (ox, oy, k = 1) => {
      ctx.beginPath();
      ctx.moveTo(ox - w / 2 * k, oy - h / 2 * k + h * 0.04); ctx.lineTo(ox + w / 2 * k, oy - h / 2 * k - h * 0.06);
      ctx.lineTo(ox + w / 2 * k * 0.92, oy + h / 2 * k); ctx.lineTo(ox - w / 2 * k * 0.96, oy + h / 2 * k - h * 0.08);
      ctx.closePath();
    };
    ctx.lineJoin = "round";
    if (state === "sound") {
      quad(x, y); shape(color, L.lw * 0.8);
      if (L.strip) return;
      ctx.strokeStyle = G; ctx.lineWidth = L.lw * 0.6; ctx.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = x + sx * w * 0.32, cy = y + sy * h * 0.3, q = Math.min(w, h) * 0.09;
        ctx.moveTo(cx - q, cy - q); ctx.lineTo(cx + q, cy + q); ctx.moveTo(cx + q, cy - q); ctx.lineTo(cx - q, cy + q);
      }
      ctx.stroke();
      return;
    }
    /* The hole: the dark inside and the hoops of the frame across it. */
    ctx.beginPath();
    ctx.moveTo(x - w * 0.52, y - h * 0.46); ctx.lineTo(x - w * 0.1, y - h * 0.36); ctx.lineTo(x + w * 0.5, y - h * 0.55);
    ctx.lineTo(x + w * 0.4, y); ctx.lineTo(x + w * 0.54, y + h * 0.5); ctx.lineTo(x, y + h * 0.36); ctx.lineTo(x - w * 0.5, y + h * 0.48);
    ctx.lineTo(x - w * 0.36, y + h * 0.04);
    ctx.closePath();
    shape(G, L.lw * 0.8, C1);
    line(C4, L.lw, [[x - w * 0.34, y - h * 0.34], [x + w * 0.32, y + h * 0.34]]);
    line(C4, L.lw, [[x + w * 0.32, y - h * 0.38], [x - w * 0.32, y + h * 0.34]]);
    if (state === "loose") {
      const swing = reduced ? 0.6 : 0.62 + Math.sin(t * 7 + i * 2) * 0.3;
      ctx.save();
      ctx.translate(x - w * 0.48, y - h * 0.46);
      ctx.rotate(swing);
      quad(w * 0.5, h * 0.48); shape(color, L.lw);
      ctx.restore();
    }
  }
  function balloon(a, b, damage) {
    const w = a * 2.5, h = b * 3.2;
    const cloth = layer(`balloon|${a}|${b}|${L.lw}|${L.strip}`, w, h, w / 2, h / 2, () => envelopeCloth(a, b));
    ctx.drawImage(cloth, -w / 2, -h / 2, cloth.width / dpr, cloth.height / dpr);
    for (let i = 0; i < HOLES.length; i++) patch(i, a, b, i < damage - 1 ? "gone" : i === damage - 1 ? "loose" : "sound");
  }
  function envelopeCloth(a, b) {
    ctx.lineJoin = "round";
    /* Tail fins, behind. */
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-a * 0.62, s * b * 0.45);
      ctx.lineTo(-a * 0.98, s * b * 1.08);
      ctx.quadraticCurveTo(-a * 1.1, s * b * 1.14, -a * 1.11, s * b * 0.92);
      ctx.lineTo(-a * 1.02, s * b * 0.04);
      ctx.lineTo(-a * 0.85, 0);
      ctx.closePath(); shape(s < 0 ? C2 : C4, L.lw);
      if (!L.strip) line(G, L.lw * 0.7, [[-a * 0.82, s * b * 0.34], [-a * 1.05, s * b * 0.82]]);
    }
    envelope(a, b); shape(C1, L.lw);
    ctx.save();
    envelope(a, b); ctx.clip();
    /* The panels, curved as the cloth is. */
    const seam = (x, down) => ctx.quadraticCurveTo(x * 1.34, 0, x, down ? b * 1.4 : -b * 1.4);
    const panel = (x0, x1, color) => {
      ctx.beginPath();
      ctx.moveTo(x0, -b * 1.4); seam(x0, true); ctx.lineTo(x1, b * 1.4); seam(x1, false);
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    };
    panel(-a * 1.3, -a * 0.6, C2);
    panel(-a * 0.36, -a * 0.04, C3);
    panel(a * 0.26, a * 0.54, C2);
    if (!L.strip) {
      /* A hammock's netting and a tent's stripes. */
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-a * 0.04, -b * 1.4); seam(-a * 0.04, true); ctx.lineTo(a * 0.26, b * 1.4); seam(a * 0.26, false); ctx.clip();
      ctx.strokeStyle = C4; ctx.lineWidth = L.lw * 0.8; ctx.beginPath();
      for (let k = -8; k <= 8; k++) {
        const x = a * 0.1 + k * b * 0.24;
        ctx.moveTo(x - b * 1.1, -b * 1.1); ctx.lineTo(x + b * 1.1, b * 1.1);
        ctx.moveTo(x + b * 1.1, -b * 1.1); ctx.lineTo(x - b * 1.1, b * 1.1);
      }
      ctx.stroke(); ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.moveTo(a * 0.54, -b * 1.4); seam(a * 0.54, true); ctx.lineTo(a * 1.4, b * 1.4); ctx.lineTo(a * 1.4, -b * 1.4); ctx.clip();
      ctx.fillStyle = C4;
      ctx.fillRect(a * 0.4, -b * 0.44, a, b * 0.2);
      ctx.fillRect(a * 0.4, b * 0.02, a, b * 0.2);
      ctx.restore();
    }
    /* Seams, then stitches along them. */
    for (const x of [-0.6, -0.36, -0.04, 0.26, 0.54]) {
      ctx.beginPath(); ctx.moveTo(a * x, -b * 1.4); seam(a * x, true);
      ctx.strokeStyle = G; ctx.lineWidth = L.lw * 0.7; ctx.stroke();
      if (L.strip) continue;
      /* Cross stitches, along the curve. */
      ctx.beginPath();
      const n = Math.max(6, Math.round(b / (L.lw * 3)));
      for (let k = 1; k < n; k++) {
        const f = k / n, sx = a * x * (1 + 0.68 * f * (1 - f)), sy = b * 1.4 * (2 * f - 1);
        ctx.moveTo(sx - L.lw * 1.7, sy - L.lw * 0.5); ctx.lineTo(sx + L.lw * 1.7, sy + L.lw * 0.5);
      }
      ctx.stroke();
    }
    /* The belly strap the ropes are tied to. */
    ctx.beginPath(); ctx.moveTo(-a, b * 0.26); ctx.quadraticCurveTo(0, b * 0.9, a, b * 0.24);
    ctx.strokeStyle = G; ctx.lineWidth = b * 0.17 + L.lw * 1.4; ctx.stroke();
    ctx.strokeStyle = C4; ctx.lineWidth = b * 0.17; ctx.stroke();
    ctx.restore();
  }
  /* The ship, with (0, 0) at the middle of the envelope. */
  function airship(view, damage, over) {
    const a = L.envW / 2, b = L.envH / 2, gw = L.gonW / 2, p = L.pitch, lw = L.lw;
    const gy = b + L.gap, gb = gy + L.gonH;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    /* Ropes from the belly to the basket. */
    for (const [f, g] of [[-0.58, -0.94], [-0.36, -0.42], [0.36, 0.42], [0.58, 0.94]]) {
      if (L.strip && Math.abs(g) < 0.5) continue;
      line(C1, lw * 0.9, [[a * f, b * 0.62], [gw * g, gy + 2]]);
    }
    /* The mail sack, the lowest thing aboard. */
    const sway = reduced ? 0 : Math.sin(t * 1.7) * 0.11;
    ctx.save();
    ctx.translate(-gw * 0.22, gb - 2); ctx.rotate(sway);
    const s = L.sack;
    line(C1, lw, [[0, 0], [0, s * 0.45]]);
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, s * 0.42);
    ctx.bezierCurveTo(-s * 0.85, s * 0.7, -s * 0.72, s * 1.42, -s * 0.3, s * 1.42);
    ctx.lineTo(s * 0.3, s * 1.42);
    ctx.bezierCurveTo(s * 0.72, s * 1.42, s * 0.85, s * 0.7, s * 0.16, s * 0.42);
    ctx.closePath(); shape(C1, lw);
    line(C2, lw * 1.6, [[-s * 0.2, s * 0.52], [s * 0.2, s * 0.52]]);
    if (!L.strip) {
      box(-s * 0.3, s * 0.8, s * 0.6, s * 0.38, 1, C2);
      line(C1, lw * 0.7, [[-s * 0.28, s * 0.83], [0, s * 1.02], [s * 0.28, s * 0.83]]);
    }
    ctx.restore();
    /* The rope ladder. */
    if (!L.strip) {
      const x = gw * 0.5, len = L.sack * 1.7, q = p * 0.19, sw = reduced ? 0 : Math.sin(t * 1.5 + 1) * p * 0.14;
      for (const d of [-q, q]) { ctx.beginPath(); ctx.moveTo(x + d, gb - 3); ctx.quadraticCurveTo(x + d, gb + len * 0.5, x + d + sw, gb + len); ctx.strokeStyle = C1; ctx.lineWidth = lw * 0.9; ctx.stroke(); }
      for (let k = 1; k <= 4; k++) { const f = k / 4.3, ox = sw * f * f; line(C4, lw * 1.2, [[x - q + ox, gb + len * f], [x + q + ox, gb + len * f]]); }
    }
    /* Propeller and stovepipe at the stern. */
    const hx = -gw - p * 0.62, hy = gy + L.gonH * 0.58;
    line(C4, lw * 1.8, [[-gw + 4, hy], [hx, hy]]);
    const spin = reduced ? 0.4 : t * (over === "lost" ? 3 : 11);
    for (const k of [0, Math.PI]) {
      const c = Math.cos(spin + k), len = p * 0.66 * (c < 0 ? -1 : 1) * Math.max(0.3, Math.abs(c));
      ctx.beginPath(); ctx.ellipse(hx - p * 0.06, hy + len / 2 * 1.04, p * 0.14, Math.abs(len) / 2, 0, 0, TAU); shape(C2, lw * 0.8);
    }
    dot(hx - p * 0.05, hy, p * 0.12, C1, lw * 0.8);
    const px = -gw - p * 0.16, pt = gy - p * (L.strip ? 0.16 : 0.34);
    box(px - p * 0.13, pt, p * 0.26, gy - pt + p * 0.5, 1, C5, lw * 0.8);
    box(px - p * 0.13, gy + p * 0.26, -gw - px + p * 0.4, p * 0.24, 2, C5, lw * 0.8);
    box(px - p * 0.2, pt - p * 0.12, p * 0.4, p * 0.18, 2, C2, lw * 0.8);
    balloon(a, b, damage);
    talking(view.seats, 0, gy - p * 0.2, over);
    /* The basket. */
    const lip = p * 0.12, inset = p * 0.34;
    ctx.beginPath();
    ctx.moveTo(-gw, gy + lip);
    ctx.lineTo(gw, gy + lip);
    ctx.quadraticCurveTo(gw - inset * 0.25, gb, gw - inset * 1.8, gb);
    ctx.lineTo(-gw + inset * 1.2, gb);
    ctx.quadraticCurveTo(-gw + inset * 0.1, gb, -gw, gy + lip);
    ctx.closePath(); shape(C4, lw);
    if (!L.strip) {
      /* The weave. */
      ctx.save(); ctx.clip();
      ctx.strokeStyle = G; ctx.lineWidth = lw * 0.6;
      ctx.setLineDash([p * 0.18, p * 0.14]);
      ctx.beginPath(); ctx.moveTo(-gw, gb - lip * 0.7); ctx.lineTo(gw, gb - lip * 0.7); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    const wy = gy + lip + p * (L.strip ? 0.08 : 0.12);
    row(view.seats, 0, wy, over);
    box(-gw - lip, gy - lip * 0.5, L.gonW + lip * 2, lip * 1.7, lip, C1, lw * 0.9);
    badges(view.seats, 0, wy);
    return { gy, gb, stack: [px, pt - p * 0.2] };
  }

  /* ---------------- the raft ---------------- */
  function raft(view, damage, over) {
    const p = L.pitch, lw = L.lw, strip = L.strip;
    const base = H * (strip ? 0.6 : 0.63);
    stars();
    ridge(H * 0.74, H * 0.26, H * (strip ? 0.8 : 0.42), 3, C3, 3, false);
    clouds(C5, [[0.12, 0.2, 0.9, 7], [0.62, 0.13, 0.7, 4], [0.86, 0.32, 0.8, 9]]);
    trees(H * 0.72, L.treeH * 0.8, 12, C3, 9);
    const gw = L.gonW / 2, rh = p * (strip ? 1.45 : 1.55), deck = base + p * (strip ? 0.45 : 0.3);
    const cx = L.cx + (strip ? 0 : p * 0.2);
    /* The river, behind. */
    ctx.fillStyle = C5; ctx.fillRect(0, H * 0.72, W, H * 0.28 + 4);
    if (camp > 0.001) {
      const x = campAt(), { u } = campSize();
      ctx.beginPath(); ctx.moveTo(x - 10 * u, H * 0.76); ctx.quadraticCurveTo(x, H * 0.66, x + 14 * u, H * 0.66); ctx.lineTo(W + 140, H * 0.66); ctx.lineTo(W + 140, H * 0.76); ctx.closePath(); shape(C4, lw);
      campOn(x, H * 0.665);
    }
    const low = 1 - clamp(shown / 100, 0, 1);
    const bob = reduced ? 0 : Math.sin(t * 2.1) * p * 0.05;
    ctx.save();
    ctx.translate(cx, bob);
    ctx.rotate((reduced ? 0 : Math.sin(t * 1.3) * 0.006) + lurch * 0.035 * Math.sin(t * 9));
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const top = deck - rh;
    /* The washing line, at the bow. */
    const mast = gw + p * 1.9;
    line(C4, lw * 2, [[mast, deck], [mast, top - p * 0.5]]);
    ctx.beginPath(); ctx.moveTo(gw * 0.9, top - p * 0.32); ctx.quadraticCurveTo(gw + p, top, mast, top - p * 0.45);
    ctx.strokeStyle = C1; ctx.lineWidth = lw * 0.8; ctx.stroke();
    [C2, C1, C3].forEach((color, k) => {
      if (damage > 2 && k === 1) return;
      const f = (k + 0.6) / 3.4, x = lerp(gw * 0.9, mast, f), y = top - p * 0.32 + Math.sin(f * Math.PI) * p * 0.2;
      const fl = reduced ? 0 : Math.sin(t * 3 + k * 2) * p * 0.07;
      ctx.beginPath(); ctx.moveTo(x - p * 0.16, y - 1); ctx.lineTo(x + p * 0.16, y + 1);
      ctx.lineTo(x + p * 0.19 + fl, y + p * (0.5 + 0.1 * (k & 1))); ctx.lineTo(x - p * 0.13 + fl, y + p * (0.48 + 0.1 * (k & 1))); ctx.closePath(); shape(color, lw * 0.8);
    });
    /* The tiller and its blade, at the stern. */
    line(G, lw * 4, [[-gw + p * 0.1, deck - p * 0.9], [-gw - p * 2.1, deck + p * 0.9]]);
    line(C4, lw * 2.2, [[-gw + p * 0.1, deck - p * 0.9], [-gw - p * 2.1, deck + p * 0.9]]);
    ctx.beginPath(); ctx.ellipse(-gw - p * 2.05, deck + p * 0.85, p * 0.55, p * 0.2, -0.75, 0, TAU); shape(C4, lw);
    /* The tent: a long awning with an opening for each seat. */
    ctx.beginPath();
    ctx.moveTo(-gw - p * 0.45, deck); ctx.lineTo(-gw + p * 0.2, top); ctx.lineTo(gw - p * 0.2, top); ctx.lineTo(gw + p * 0.45, deck); ctx.closePath();
    shape(C4, lw);
    row(view.seats, 0, top + p * 0.24, over);
    /* Its ridge of striped cloth. */
    ctx.beginPath();
    ctx.moveTo(-gw - p * 0.1, top + p * 0.04); ctx.quadraticCurveTo(0, top - p * 0.85, gw + p * 0.1, top + p * 0.04); ctx.closePath(); shape(C2, lw);
    ctx.save(); ctx.clip();
    ctx.fillStyle = C1;
    for (let k = -6; k <= 6; k += 2) ctx.fillRect(k * p * 0.55 - p * 0.27, top - p, p * 0.55, p * 1.2);
    ctx.restore();
    if (damage > 0) {
      const x = gw * 0.45, y = top - p * 0.16;
      ctx.beginPath(); ctx.moveTo(x - p * 0.3, y - p * 0.1); ctx.lineTo(x + p * 0.25, y - p * 0.18); ctx.lineTo(x + p * 0.15, y + p * 0.14); ctx.lineTo(x - p * 0.2, y + p * 0.1); ctx.closePath(); shape(G, lw * 0.8);
    }
    badges(view.seats, 0, top + p * 0.24);
    talking(view.seats, 0, top - p * 0.55, over);
    /* The logs, seen from the side: two courses with cut ends. */
    const from = -gw - p * 1.1, to = gw + p * 2.3;
    for (const [y, dx] of [[deck + p * 0.62, p * 0.3], [deck, 0]]) {
      box(from + dx, y, to - from - dx * 2, p * 0.62, p * 0.3, C4, lw);
      for (const x of [from + dx + p * 0.31, to - dx - p * 0.31]) { dot(x, y + p * 0.31, p * 0.21, C1, lw * 0.6); dot(x, y + p * 0.31, p * 0.08, C4); }
    }
    for (const f of [-0.55, 0.05, 0.65]) box(f * gw - p * 0.1, deck - lw, p * 0.2, p * 1.24 + lw, 2, C2, lw * 0.6);
    ctx.restore();
    /* The water in front climbs over the deck as the height falls. */
    const water = lerp(top + p * 1.2, deck + p * (strip ? 0.8 : 1.12), clamp(shown / 100, 0, 1));
    const amp = Math.round(p * (0.06 + low * 0.04) * 2) / 2, long = p * 0.9, length = long * Math.PI * 2;
    const high = Math.ceil(H - deck + p * 2), span = W + length + 16;
    const tile = layer(`water|${amp}|${L.lw}|${span}`, span, high, 0, amp + lw * 2, () => {
      ctx.beginPath(); ctx.moveTo(-8, high);
      for (let x = -8; x <= span + 8; x += 8) ctx.lineTo(x, Math.sin(x / long) * amp);
      ctx.lineTo(span + 8, high); ctx.closePath(); shape(C5, lw * 1.2);
    });
    const slide = reduced ? 0 : (t * 2.4 * long) % length;
    ctx.drawImage(tile, -slide, water - amp - lw * 2, tile.width / dpr, tile.height / dpr);
    ctx.strokeStyle = C1; ctx.lineWidth = lw; ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < (strip ? 8 : 20); i++) {
      const span = W + 60, x = ((((hash(i) * span - scroll * (18 + hash(i + 5) * 14)) % span) + span) % span) - 30;
      const y = water + p * 0.3 + hash(i + 11) * Math.max(4, H - water - p * 0.4);
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + p * 0.25, y - p * 0.14, x + p * 0.55, y);
    }
    ctx.stroke();
    return { gy: top, stack: [cx - gw, top], x: cx, windows: top + p * 0.6 };
  }

  /* ---------------- the truck ---------------- */
  function wheel(x, y, r, turn) {
    dot(x, y, r, G, L.lw);
    ctx.strokeStyle = C1; ctx.lineWidth = Math.max(1.2, r * 0.16);
    ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TAU); ctx.stroke();
    dot(x, y, r * 0.42, C4);
    for (let k = 0; k < 3; k++) { const a = turn + (k / 3) * TAU; dot(x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24, r * 0.08, G); }
  }
  function truck(view, damage, over) {
    const p = L.pitch, lw = L.lw, strip = L.strip;
    const road = H * (strip ? 0.9 : 0.86);
    stars();
    ridge(H * 0.8, H * 0.5, H * (strip ? 1.2 : 0.55), 4, C5, 21, true);
    clouds(C1, [[0.1, 0.16, 0.6, 6], [0.58, 0.1, 0.5, 4], [0.84, 0.28, 0.55, 8]]);
    trees(road - p * 0.3, L.treeH * 0.9, 22, C3, 41);
    /* The road on its stone shelf. */
    const bank = Math.min(H - road, p * (strip ? 0.55 : 0.75));
    ctx.fillStyle = G; ctx.fillRect(0, road, W, H - road + 4);
    ctx.fillStyle = C4; ctx.fillRect(0, road, W, bank);
    line(G, lw * 2, [[0, road], [W, road]]);
    ctx.strokeStyle = G; ctx.lineWidth = lw * 1.6; ctx.lineCap = "round";
    ctx.setLineDash([p * 0.6, p * 0.8]); ctx.lineDashOffset = scroll * 60;
    ctx.beginPath(); ctx.moveTo(0, road + bank * 0.55); ctx.lineTo(W, road + bank * 0.55); ctx.stroke();
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    if (camp > 0.001) campOn(campAt(), road);
    const gw = L.gonW / 2, rh = p * 1.48, r = p * 0.5;
    const cx = L.cx - p * 0.3;
    const rattle = reduced || over ? 0 : Math.sin(t * 23) * 0.7 + Math.sin(t * 13.7) * 0.6;
    const bed = road - r * 2.12;
    ctx.save();
    ctx.translate(cx, rattle * p * 0.035);
    ctx.rotate(lurch * 0.03 * Math.sin(t * 9) + damage * 0.004);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const top = bed - rh;
    /* The canvas back. */
    ctx.beginPath();
    ctx.moveTo(-gw, bed); ctx.lineTo(-gw, top + p * 0.3);
    ctx.quadraticCurveTo(-gw, top - p * 0.2, -gw + p * 0.5, top - p * 0.22);
    ctx.quadraticCurveTo(0, top - p * 0.55, gw - p * 0.5, top - p * 0.22);
    ctx.quadraticCurveTo(gw, top - p * 0.2, gw, top + p * 0.3);
    ctx.lineTo(gw, bed); ctx.closePath(); shape(C4, lw);
    for (let k = 1; k < 4; k++) { const x = -gw + (k / 4) * gw * 2; line(G, lw * 0.6, [[x, top - p * 0.34], [x, top + p * 0.06]]); }
    row(view.seats, 0, top + p * 0.26, over);
    badges(view.seats, 0, top + p * 0.26);
    talking(view.seats, 0, top - p * 0.75, over);
    if (damage > 1) {
      const fl = reduced ? 0 : Math.sin(t * 8) * 0.25;
      ctx.save(); ctx.translate(-gw + p * 0.55, top - p * 0.24); ctx.rotate(0.42 + fl);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-p * 1.2, -p * 0.1); ctx.lineTo(-p * 0.9, p * 0.28); ctx.closePath(); shape(C1, lw);
      ctx.restore();
    }
    /* The cab. */
    const cab = gw + p * 0.12;
    ctx.beginPath();
    ctx.moveTo(cab, bed + p * 0.3); ctx.lineTo(cab, top - p * 0.02);
    ctx.quadraticCurveTo(cab, top - p * 0.18, cab + p * 0.25, top - p * 0.18);
    ctx.lineTo(cab + p * 1.25, top - p * 0.18);
    ctx.lineTo(cab + p * 1.75, top + p * 0.6); ctx.lineTo(cab + p * 2.65, top + p * 0.75);
    ctx.quadraticCurveTo(cab + p * 2.95, top + p * 0.85, cab + p * 2.95, bed + p * 0.3);
    ctx.closePath(); shape(C2, lw);
    ctx.beginPath();
    ctx.moveTo(cab + p * 0.28, top + p * 0.04); ctx.lineTo(cab + p * 1.14, top + p * 0.04); ctx.lineTo(cab + p * 1.52, top + p * 0.62); ctx.lineTo(cab + p * 0.28, top + p * 0.62); ctx.closePath(); shape(C1, lw);
    dot(cab + p * 2.72, top + p * 1.05, p * 0.14, C1, lw);
    /* The bed's boards. */
    box(-gw - p * 0.2, bed - lw, gw * 2 + p * 0.3, p * 0.42, 3, C2, lw);
    /* The bumper, drooping when the truck is hurt. */
    ctx.save(); ctx.translate(cab + p * 2.6, bed + p * 0.34); ctx.rotate(damage > 2 ? 0.42 + (reduced ? 0 : rattle * 0.05) : 0);
    box(0, -p * 0.12, p * 0.62, p * 0.24, 3, C1, lw); ctx.restore();
    /* The mail sack slips, then drags. */
    const drag = damage > 3;
    const sx = -gw - p * (drag ? 1.5 : 0.62), sy = drag ? road - p * 0.34 : bed - p * 0.35;
    line(C1, lw, [[-gw, bed - p * 0.7], [sx, sy - p * 0.34]]);
    ctx.beginPath(); ctx.ellipse(sx, sy, p * 0.32, p * 0.4, drag ? -0.9 : 0.1, 0, TAU); shape(C1, lw);
    box(sx - p * 0.16, sy - p * 0.08, p * 0.32, p * 0.22, 1, C2);
    /* A spare wheel dangles. */
    if (damage > 0) {
      const swing = reduced ? 0.2 : Math.sin(t * 5) * 0.22;
      const ax = gw * 0.12, ay = bed + p * 0.34;
      const wx = ax + Math.sin(swing) * p * 0.5, wy = ay + Math.cos(swing) * p * 0.34;
      line(C1, lw, [[ax, ay], [wx, wy]]);
      wheel(wx, Math.min(wy, road - ay + wy - p * 0.5), r * 0.6, 0);
    }
    for (const x of [-gw + p * 0.8, -gw + p * 2.1, cab + p * 1.85]) {
      line(G, lw * 3, [[x, bed + p * 0.3], [x, road - r]]);
      wheel(x, road - r - rattle * p * 0.035, r, reduced ? 0 : t * 7);
    }
    ctx.restore();
    return { gy: top, stack: [cx - gw - p * 0.4, bed], x: cx, windows: top + p * 0.6 };
  }

  /* ---------------- what flies ---------------- */
  function weather() {
    if (gust > 0.02 && !reduced) {
      ctx.lineCap = "round"; ctx.strokeStyle = C1;
      const n = L.strip ? 8 : 16;
      for (let i = 0; i < n; i++) {
        const span = W * 1.6, len = (24 + hash(i + 3) * 60) * (L.strip ? 0.6 : 1) * ease(gust);
        const x = ((((hash(i) * span - t * (520 + hash(i + 9) * 380)) % span) + span) % span) - W * 0.3;
        const y = H * (0.06 + 0.82 * ((i + hash(i + 17) * 0.7) / n));
        ctx.lineWidth = (i % 3 ? 1.4 : 2.6) * (L.strip ? 0.7 : 1);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y);
        if (i % 4 === 0) ctx.arc(x + len, y - len * 0.09, len * 0.09, Math.PI / 2, -Math.PI * 0.8, true);
        ctx.stroke();
      }
    }
    if (fog > 0.01) {
      /* Flat bands with rolling edges, sliding across. */
      const bands = L.strip ? [[0.2, 0.14, 1], [0.66, 0.16, -1]] : [[0.13, 0.11, 1], [0.44, 0.08, -1], [0.79, 0.13, 1]];
      ctx.fillStyle = C5;
      bands.forEach(([fy, fh, dir], i) => {
        ctx.globalAlpha = 0.62 * fog * (i === 1 ? 0.8 : 1);
        const y = H * fy, h = H * fh, step = H * 0.3, off = reduced ? i * 17 : t * 16 * dir + i * 57;
        const first = -step * 2 + (((off % step) + step) % step);
        ctx.beginPath(); ctx.moveTo(first, y);
        for (let x = first; x < W + step; x += step) ctx.quadraticCurveTo(x + step / 2, y - h * 0.5, x + step, y);
        const end = first + Math.ceil((W + step - first) / step) * step;
        ctx.lineTo(end, y + h * 0.6);
        for (let x = end; x > first; x -= step) ctx.quadraticCurveTo(x - step / 2, y + h * 1.15, x - step, y + h * 0.6);
        ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
  }
  /* A control tile blown from one window to another. */
  function blown(n, x, wy) {
    const p = L.pitch, at = (i) => x + (clamp(i | 0, 0, n - 1) - (n - 1) / 2) * p;
    for (const q of tiles) {
      const k = ease(clamp(q.age / 0.9, 0, 1));
      const tx = lerp(at(q.from), at(q.to), k), ty = wy - Math.sin(k * Math.PI) * Math.max(p * 1.5, H * 0.16);
      const s = Math.max(12, p * 0.72);
      ctx.save(); ctx.translate(tx, Math.max(s, ty)); ctx.rotate(Math.sin(k * Math.PI * 3) * 0.35);
      box(-s / 2, -s / 2, s, s, s * 0.18, C1, L.lw);
      dot(0, 0, s * 0.28, C2, L.lw * 0.7);
      line(G, Math.max(1.2, s * 0.1), [[0, 0], [s * 0.18, -s * 0.18]]);
      ctx.restore();
      if (k < 0.98) {
        const back = Math.sign(at(q.from) - at(q.to)) || -1;
        for (const d of [-0.28, 0.1]) line(C1, L.lw, [[tx + back * s * 0.85, Math.max(s, ty) + d * s], [tx + back * s * 1.6, Math.max(s, ty) + d * s]]);
      }
    }
  }

  /* ---------------- events and time ---------------- */
  function on(name, detail) {
    if (name === "worked") {
      puffTime = 0.6;
      if (!reduced) vel += 6;
    } else if (name === "missed") {
      missed++;
      if (reduced) return;
      lurch = 1; vel -= 14;
      if (L && last) {
        const color = [C4, C2, C3, C4][(missed - 1) % 4];
        for (let i = 0; i < 2; i++) scraps.push({ x: last.x - L.envW * (0.12 + i * 0.1), y: last.y - L.envH * 0.1 * i, vx: -60 - i * 50, vy: -30 + i * 25, a: i, age: 0, color });
      }
    } else if (name === "hands-start") handsOn = true;
    else if (name === "hands-end") handsOn = false;
    else if (name === "fog-start") fogOn = true;
    else if (name === "fog-end") fogOn = false;
    else if (name === "swap") tiles.push({ from: detail?.from ?? 0, to: detail?.to ?? 1, age: 0 });
    else if (name === "leg-made") madeLeg = true;
    else if (name === "leg-start") { madeLeg = false; ended = null; missed = 0; flag = 0; scraps = []; }
    else if (name === "lost" || name === "made") ended = name;
  }

  /* The damage: by the band of height, and by the orders that ran out. */
  const damageOf = (h) => clamp((h < 75) + (h < 55) + (h < 35) + (h < 18) > missed ? (h < 75) + (h < 55) + (h < 35) + (h < 18) : missed, 0, 4);

  function step(dt, view, over) {
    t += dt;
    const target = over === "lost" ? 0 : clamp(view.height ?? 100, 0, 100);
    if (shown === null || reduced) { shown = target; vel = 0; }
    else if (over === "lost") { shown += (target - shown) * Math.min(1, dt * 0.7); vel = 0; }
    else {
      /* A soft spring, in small steps. */
      for (let left = dt; left > 0; left -= 0.016) {
        const d = Math.min(0.016, left);
        vel += ((target - shown) * 26 - vel * 7) * d;
        shown += vel * d;
      }
    }
    const toward = (v, to, rate) => (reduced ? to : v + (to - v) * (1 - Math.exp(-dt * rate)));
    gust = toward(gust, view.hands || handsOn ? 1 : 0, 7);
    fog = toward(fog, view.fog || fogOn ? 1 : 0, 2.5);
    const near = over === "made" || madeLeg ? 1 : clamp(((view.progress ?? 0) - 0.55) / 0.4, 0, 1);
    camp = toward(camp, reduced ? Math.round(near) : near, 2.6);
    flag = toward(flag, over === "made" || madeLeg ? 1 : 0, 2.2);
    if (reduced) { lurch = 0; puffs = []; scraps = []; tiles = []; puffTime = 0; return; }
    scroll += dt * (over ? 0.25 : 1) * (W < 500 ? 0.6 : 1);
    lurch = Math.max(0, lurch - dt * 1.1);
    for (const q of tiles) q.age += dt;
    tiles = tiles.filter((q) => q.age < 1.1);
    for (const q of scraps) { q.age += dt; q.vy += 90 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 7; }
    scraps = scraps.filter((q) => q.age < 1.6);
    for (const q of puffs) { q.age += dt; q.x -= (26 + q.age * 14) * dt; q.y -= 16 * dt; }
    puffs = puffs.filter((q) => q.age < 1.7);
  }

  function draw(view, dt = 0) {
    if (!W) resize();
    if (!W || !view) return;
    const seats = view.seats && view.seats.length ? view.seats.slice(0, 8) : [{ mood: "rest" }];
    const v = { ...view, seats };
    const over = view.over || ended;
    layout(seats.length);
    step(Math.min(0.1, Math.max(0, dt)), v, over);
    const damage = damageOf(clamp(view.height ?? 100, 0, 100));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.fillStyle = G; ctx.fillRect(0, 0, W, H);

    let swapX = L.cx, swapY = H * 0.5;
    if (setting === "raft") { const at = raft(v, damage, over); swapX = at.x; swapY = at.windows; }
    else if (setting === "truck") { const at = truck(v, damage, over); swapX = at.x; swapY = at.windows; }
    else {
      stars();
      ridge(H * 0.96, H * (L.strip ? 0.22 : 0.27), H * (L.strip ? 0.8 : 0.36), 4, C5, 5, !L.strip);
      clouds(C5, [[0.06, 0.24, 1, 9], [0.8, 0.17, 0.75, 5], [0.93, 0.44, 0.55, 14], [0.3, 0.09, 0.45, 3], [0.62, 0.5, 0.4, 11]]);
      peakCamp();
      const rest = lerp(L.low, L.top, clamp(shown, -4, 104) / 100);
      const bob = reduced || over === "lost" ? 0 : Math.sin(t * 1.5) * Math.min(3.5, H * 0.011);
      /* Made: the ship comes in beside the camp. */
      const come = over === "made" ? Math.max(0, campAt() - (L.cx + L.envW / 2) - 12) * ease(clamp(flag, 0, 1)) * 0.7 : 0;
      const x = L.cx + come, y = rest + L.envH / 2 + bob;
      last = { x, y };
      /* Smoke from the stovepipe while an order is worked. */
      const sx = x - L.gonW / 2 - L.pitch * 0.16, sy = y + L.envH / 2 + L.gap - L.pitch * 0.55;
      if (puffTime > 0) {
        puffTime -= dt;
        if (!puffs.length || puffs[puffs.length - 1].age > 0.16) puffs.push({ x: sx, y: sy, age: 0 });
      }
      for (const q of puffs) {
        const r = L.pitch * 0.2 * (1 + q.age * 1.1) * clamp((1.7 - q.age) / 0.6, 0, 1);
        dot(q.x, q.y, r, C1);
      }
      ctx.save();
      ctx.translate(x, y);
      const tilt = reduced ? 0 : -lurch * 0.07 * Math.cos(lurch * 9) + (over === "lost" ? 0.035 : 0) - clamp(vel * 0.0012, -0.03, 0.03);
      if (Math.abs(tilt) > 0.004) ctx.rotate(tilt);
      const at = airship(v, damage, over);
      ctx.restore();
      swapY = y + at.gy + L.pitch * 0.6; swapX = x;
      /* The treetops come in front, and reach up as the ship sinks. */
      const danger = clamp((40 - shown) / 40, 0, 1);
      trees(H, L.treeH * (1 + danger * 0.22), 34, C3, 1);
    }
    for (const q of scraps) {
      const s = L.pitch * 0.4;
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(1, 0.4 + Math.abs(Math.sin(q.a * 1.7)) * 0.6);
      box(-s / 2, -s / 2, s, s * 0.8, 1, q.color, L.lw); ctx.restore();
    }
    weather();
    blown(seats.length, swapX, swapY);
  }

  function setOptions(opts = {}) {
    if (opts.setting && opts.setting !== setting) { setting = opts.setting; scraps = []; puffs = []; L = null; }
    if (opts.crew) crew = opts.crew;
    if (opts.reduced !== undefined) reduced = !!opts.reduced;
    colors();
  }

  colors();
  resize();
  return { resize, draw, on, setOptions };
}
