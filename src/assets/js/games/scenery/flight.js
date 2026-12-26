/* What the two sky games' stages share (games/skyline-stage.js; Star Shooter's
   comes next): a painter for the scenery kit over any canvas, the light that a
   burst throws on a place, the player's own gorilla as kept pictures, a word's
   plate, and the pieces that fly. Nothing here knows a rule of a game. */
import { css, rgb } from "./light.js";

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const ease = (t) => 1 - (1 - clamp(t)) ** 3;

/* A kept picture, as many points as it covers, laid with its corner at x, y.
   On whole points that costs a sixteenth of what it costs between two, so where
   the screen is fine enough to hide it, there is where it goes. */
export function lay(g, img, x, y, res) {
  if (res < 1.5) { g.drawImage(img, x, y, img.width / res, img.height / res); return; }
  const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, Math.round(x * res + m.e), Math.round(y * res + m.f)); g.setTransform(m);
}

/* The kit's painter (scenery/kit.js) over any canvas. mode: 0 no window lit,
   1 about half, 2 all of them. */
export function painter(c, L, rand, { bare = false, far = 0, half = 800, mode = 1 } = {}) {
  return {
    c, L, rand, half, W: half * 2, bare, far, mode, hour: L.hour, u: 1, wall: "#888888",
    f: (k) => { c.fillStyle = css(L.paint(k, far, bare)); },
    s: (k, t) => { c.strokeStyle = css(L.paint(k, far, bare)); c.lineWidth = t; },
    lamp: (draw) => { c.save(); if (bare || !L.lamps || !mode) c.globalAlpha = 0; draw(bare || !mode ? 0 : L.lamps * (1 - far * 0.35)); c.restore(); },
    glow: (x, y, r, a) => { if (bare || !L.lamps || !mode) return; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,190,96,${a * L.lamps * (1 - far * 0.4)})`); g.addColorStop(1, "rgba(255,170,80,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
    smoke: () => { rand(); rand(); },
    see: (x, m = 90) => Math.abs(x) < half + m,
  };
}

/* THE LIGHT THAT FALLS ON A PLACE. `bare` is the place in its own paint with
   no hour in it, kept small. What burns is poured into a smaller picture of
   the light, slowly, and the place is shown through that. It is taken up and
   given back over most of a second, so no wall ever blinks. */
export function createLight({ slow = 1.8 } = {}) {
  let w = 1, h = 1, bare = null, pool, pc, now, nc, tmp, tc, list = [], dark = true;
  /* How much light each part of the place may still hold, six across and seven
     down: never less than there is, so a part left out has none to show. */
  const COLS = 6, ROWS = 7, CUT = 0.44, NONE = 0.012, held = new Float32Array(COLS * ROWS);
  return {
    size(nw, nh, img) { w = nw; h = nh; bare = img; held.fill(0); const lw = Math.max(24, w / 10), lh = Math.max(24, h / 10); pool = canvas(lw, lh); pc = pool.getContext("2d"); now = canvas(lw, lh); nc = now.getContext("2d"); tmp = canvas(img.width, img.height); tc = tmp.getContext("2d"); pc.fillStyle = "#000"; pc.fillRect(0, 0, lw, lh); },
    burst(x, y, r, color, k = 0.8, lasts = 1.6) { list.push({ x, y, r, c: rgb(color), k, lasts, age: 0 }); if (list.length > 12) list.shift(); },
    clear() { list = []; },
    draw(g, dt, steady = []) {
      const lw = pool.width, lh = pool.height, low = (v) => v.y + v.r > h * 0.46; for (const v of list) v.age += dt; /* What burns too high to reach a wall is left out. */ list = list.filter((v) => v.age < v.lasts && low(v)); steady = steady.filter(low);
      if (!list.length && !steady.length && dark) return;
      nc.globalCompositeOperation = "source-over"; nc.fillStyle = "#000"; nc.fillRect(0, 0, lw, lh); nc.globalCompositeOperation = "lighter";
      for (const v of [...list, ...steady]) { const k = v.age === undefined ? v.k : v.k * Math.min(1, v.age / 0.08) * (1 - v.age / v.lasts) ** 1.5; if (k < 0.01) continue; const x = (v.x / w) * lw, y = (v.y / h) * lh, r = (v.r / w) * lw, q = nc.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, css(v.c, k)); q.addColorStop(0.4, css(v.c, k * 0.5)); q.addColorStop(1, css(v.c, 0)); nc.fillStyle = q; nc.fillRect(x - r, y - r, r * 2, r * 2); }
      pc.globalAlpha = dt > 0 ? 1 - Math.exp(-dt * slow * 2) : 1; pc.drawImage(now, 0, 0); pc.globalAlpha = 1;
      dark = !list.length && !steady.length && (this.rest = (this.rest || 0) + dt) > 2; if (list.length || steady.length) this.rest = 0;
      tc.globalCompositeOperation = "copy"; tc.drawImage(bare, 0, 0); tc.globalCompositeOperation = "multiply"; tc.drawImage(pool, 0, 0, tmp.width, tmp.height);
      /* Only the parts with something to light: the sky takes none, and neither
         does what no light has reached. This is much the dearest thing in a frame. */
      const cw = w / COLS, top = h * CUT, ch = (h - top) / ROWS, take = dt > 0 ? 1 - Math.exp(-dt * slow * 2) : 1, m = g.getTransform(), snug = !m.e && !m.f, line = (v, k) => (snug ? Math.round(v * k) / k : v);
      for (let i = 0; i < held.length; i++) {
        const x = (i % COLS) * cw, y = top + Math.floor(i / COLS) * ch; let most = 0;
        for (const v of [...list, ...steady]) { const k = v.age === undefined ? v.k : v.k * Math.min(1, v.age / 0.08) * (1 - v.age / v.lasts) ** 1.5, d = Math.hypot(v.x - clamp(v.x, x, x + cw), v.y - clamp(v.y, y, y + ch)) / v.r; if (d < 1) most += k * (d < 0.4 ? 1 - d * 1.25 : (1 - d) / 1.2); }
        held[i] += (most - held[i]) * take;
      }
      g.globalCompositeOperation = "lighter";
      const lay = () => g.drawImage(tmp, 0, 0, tmp.width, tmp.height, 0, 0, w, h);
      if (!snug) lay();
      else for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (held[r * COLS + c] < NONE) continue; let to = c; while (to + 1 < COLS && held[r * COLS + to + 1] >= NONE) to++;
        const x = line(c * cw, m.a), y = line(top + r * ch, m.d); g.save(); g.beginPath(); g.rect(x, y, line((to + 1) * cw, m.a) - x, line(top + (r + 1) * ch, m.d) - y); g.clip(); lay(); g.restore(); c = to;
      }
      g.globalCompositeOperation = "source-over";
    },
  };
}

/* The player's own gorilla, kept as pictures: one for each face. figureOf(o)
   gives a figure (og/figure.js) or null, and the game passes it in, so nothing
   here loads what is worn. `rim` and `cool` are the edges the light catches. */
/* `came` is told as each picture is ready, for a stage that stands still
   while the round counts down. */
export function createKeeper(figureOf, { view = "front", crop = "whole", came = null } = {}) {
  const kept = new Map(); let px = 0;
  function get(face, size) {
    if (!figureOf) return null;
    if (Math.abs(size - px) > 1) { kept.clear(); px = size; }
    let f = kept.get(face); if (f) return f.ready ? f : null;
    f = { ready: false }; kept.set(face, f);
    /* The whole figure from the front is the player's own body, in a frame that holds every build and what it wears (og/figure.js). It is mostly room, so it is kept taller, and the body stands as tall as the old figure sat. */
    const made = figureOf({ view, crop, face, pose: "sit", ...(view === "front" && crop === "whole" ? { frame: true } : {}) }); if (!made) return null; const framed = !!made.grow, im = new Image(), k = (size * (made.grow || 1)) / made.box[3];
    /* Room over the head and at the sides for a tall hat, antlers, or a flag. */
    /* A framed figure is cut to its own room in the frame (made.fit), so that the pictures kept, and made anew at each lean, are no larger than the body needs. */
    const [bx, by, bw, bh] = framed && made.fit ? made.fit : crop === "whole" ? [made.box[0] - 50, made.box[1] - 90, made.box[2] + 100, made.box[3] + 90] : made.box, svg = made.svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${bx} ${by} ${bw} ${bh}" width="${Math.ceil(bw * k)}" height="${Math.ceil(bh * k)}"`);
    im.onload = () => { const mk = (fill) => { const o = canvas(bw * k, bh * k), q = o.getContext("2d"); q.drawImage(im, 0, 0, o.width, o.height); if (fill) { q.globalCompositeOperation = "source-in"; q.fillStyle = fill; q.fillRect(0, 0, o.width, o.height); } return o; }; Object.assign(f, { ready: true, made: new Map(), pic: mk(), rim: mk("#ffd9a0"), cool: mk("#9fc0ff"), w: bw * k, h: bh * k, fx: (made.points.feet[0] - bx) * k, fy: (made.points.feet[1] - by) * k }); if (came) came(); };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    return null;
  }
  /* A face with its edges of light under it, as one picture with nothing round
     it: paint(q, f) lays them down, and `id` tells one way from another. */
  function whole(f, id, paint, pad = 3) {
    let o = f.made.get(id); if (o) return o; if (f.made.size > 90) f.made.clear(); const c = canvas(f.w + pad * 2, f.h + pad * 2), q = c.getContext("2d", { willReadFrequently: true }); q.translate(pad, pad); paint(q, f);
    const d = q.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = Math.max(1, x1 - x0 + 1), h = Math.max(1, y1 - y0 + 1); o = { pic: canvas(w, h), x: x0 - pad, y: y0 - pad, w, h }; o.pic.getContext("2d").drawImage(c, -x0, -y0); f.made.set(id, o); return o;
  }
  return { get, whole, warm(faces, size) { for (const f of faces) get(f, size); } };
}

/* A word's plate, in the theme's own paper and ink, read by the game from its
   CSS: k = { paper, ink, soft, on, font }. What is typed goes quiet and is
   underlined; what is left stays plain. `on` is the edge of the word in hand.
   A dark edge of its own keeps it apart from a pale ground. */
export function plate(g, b, text, done, on, k, { fs, faint = false, shake = 0 }) {
  const x = b.x + shake, L = [...text];
  g.fillStyle = "rgba(4,6,14,.42)"; g.beginPath(); g.roundRect(x - 1.5, b.y - 1, b.w + 3, b.h + 4, 8); g.fill();
  g.fillStyle = k.paper; g.beginPath(); g.roundRect(x, b.y, b.w, b.h, 7); g.fill();
  g.lineWidth = on ? 2.4 : 1.2; g.strokeStyle = on ? k.on : k.soft; if (faint) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
  g.font = `600 ${fs}px ${k.font}`; g.textBaseline = "middle"; g.textAlign = "left";
  const a = L.slice(0, done).join(""), z = L.slice(done).join(""), ty = b.y + b.h / 2 + 1; let tx = x + (b.w - g.measureText(text).width) / 2;
  if (a) { g.fillStyle = k.soft; g.fillText(a, tx, ty); const dw = g.measureText(a).width; g.fillStyle = k.on; g.fillRect(tx, ty + fs * 0.52, dw, 2.4); tx += dw; }
  g.fillStyle = k.ink; g.fillText(z, tx, ty);
}

/* One plate on a small canvas of its own, over the stage: what a key changes,
   seen in the frame after it, while the large sheet waits for the next. */
export function createCap(box) {
  const cv = document.createElement("canvas"), g = cv.getContext("2d"), PAD = 10; let up = false;
  cv.setAttribute("aria-hidden", "true"); cv.dataset.sharp = "near"; cv.dataset.is = "plate"; cv.style.cssText = "position:absolute;inset:auto;left:0;top:0;visibility:hidden;pointer-events:none"; cv.width = cv.height = 1;
  return {
    show(o, look, fs, shake) {
      const k = Math.min(3, window.devicePixelRatio || 1), b = o.box, w = Math.ceil((b.w + PAD * 2) * k), h = Math.ceil((b.h + PAD * 2) * k); if (!cv.parentNode) box.append(cv);
      if (cv.width < w || cv.height < h) { cv.width = Math.max(w, cv.width); cv.height = Math.max(h, cv.height); cv.style.width = cv.width / k + "px"; cv.style.height = cv.height / k + "px"; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
      g.setTransform(k, 0, 0, k, (PAD - b.x) * k, (PAD - b.y) * k); plate(g, b, o.text, o.typed, true, look, { fs, faint: o.spent, shake }); cv.style.transform = `translate(${b.x - PAD}px,${b.y - PAD}px)`; if (!up) cv.style.visibility = "visible"; up = true;
    },
    hide() { if (up) cv.style.visibility = "hidden"; up = false; },
    remove() { cv.remove(); },
  };
}

/* A letter with its shade, kept as a picture: a word throws the same few. */
const glyphs = new Map();
function glyph(ch, fs, font, ink, k) {
  const id = `${ch}|${fs}|${font}|${ink}|${k}`; let c = glyphs.get(id); if (c) return c; if (glyphs.size > 160) glyphs.clear();
  const z = fs * 1.2; c = canvas(z * k, z * k); const q = c.getContext("2d"); q.scale(c.width / z, c.height / z); q.font = `700 ${fs}px ${font}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "rgba(6,8,16,.7)"; q.fillText(ch, z / 2 + 1, z / 2 + 1.5); q.fillStyle = ink; q.fillText(ch, z / 2, z / 2); glyphs.set(id, c); return c;
}

/* THE PIECES THAT FLY. Sparks, shards with a lit face, smoke, and letters,
   each moved by its own weight and the air. Kept to a number a slow phone can
   draw; past it the oldest go. */
export function createPieces({ gravity = 260, most = 420, floor = Infinity } = {}) {
  let sparks = [], shards = [], puffs = [], letters = [], end = floor;
  const life = (a, n) => { if (a.length > n) a.splice(0, a.length - n); };
  return {
    set floor(v) { end = v; }, get count() { return sparks.length + shards.length + puffs.length + letters.length; },
    spark(o) { sparks.push({ age: 0, life: 0.9, drag: 1.9, g: 1, w: 2, tail: 0.05, ...o }); life(sparks, most); },
    shard(o) { shards.push({ age: 0, life: 1.6, drag: 0.3, g: 1, rot: 0, vr: 0, ...o }); life(shards, 90); },
    puff(o) { puffs.push({ age: 0, life: 1.2, vx: 0, vy: 0, grow: 26, a: 0.3, ...o }); life(puffs, 110); },
    letter(o) { letters.push({ age: 0, life: 0.85, rot: 0, ...o }); life(letters, 40); },
    clear() { sparks = []; shards = []; puffs = []; letters = []; },
    step(dt) {
      for (const p of sparks) { p.age += dt; const q = Math.max(0, 1 - p.drag * dt); p.vx *= q; p.vy = p.vy * q + gravity * p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.swirl) { const a = p.swirl * dt, c = Math.cos(a), s = Math.sin(a), vx = p.vx * c - p.vy * s; p.vy = p.vx * s + p.vy * c; p.vx = vx; } if (p.y > end) { p.y = end; p.vy *= -0.3; p.vx *= 0.5; } }
      for (const p of shards) { p.age += dt; const q = Math.max(0, 1 - p.drag * dt); p.vx *= q; p.vy = p.vy * q + gravity * p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.trail && Math.random() < dt * 26) this.puff({ x: p.x, y: p.y, r: 2.4, grow: 9, life: 0.7, a: 0.26, c: p.trail }); if (p.y > end) { p.y = end; p.vy *= -0.24; p.vx *= 0.4; p.vr *= 0.3; } }
      for (const p of puffs) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.grow * dt * (1 - p.age / p.life); }
      for (const p of letters) { p.age += dt; p.vy += gravity * 1.3 * dt * p.g; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
      const on = (p) => p.age < p.life; sparks = sparks.filter(on); shards = shards.filter(on); puffs = puffs.filter(on); letters = letters.filter(on);
    },
    under(g) { for (const p of puffs) { const k = p.age / p.life; g.fillStyle = css(p.c, p.a * (1 - k) * Math.min(1, p.age * 12 + 0.3)); g.beginPath(); g.arc(p.x, p.y, Math.max(0.1, p.r), 0, TAU); g.fill(); } },
    over(g, { add = true, font = "monospace", fs = 18, ink = "#fff7e6" } = {}) {
      for (const p of shards) { const a = clamp((p.life - p.age) / (p.life * 0.4)); g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); p.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = p.c; g.fill(); if (p.edge) { g.strokeStyle = p.edge; g.lineWidth = p.edgeW || 1; g.stroke(); } g.restore(); }
      if (add) g.globalCompositeOperation = "lighter";
      /* Sparks of one color and one stage of fading are drawn as one line. */
      const sets = new Map(); for (const p of sparks) { const k = 1 - p.age / p.life, step = k > 0.6 ? 2 : k > 0.28 ? 1 : 0, id = p.c + step; let l = sets.get(id); if (!l) sets.set(id, (l = { c: p.c, step, w: p.w, list: [] })); l.list.push(p); }
      for (const l of sets.values()) { g.fillStyle = l.c; g.globalAlpha = [0.3, 0.7, 1][l.step]; const q = (l.w * [0.5, 0.75, 1][l.step]) / 2; g.beginPath(); for (const p of l.list) {
        /* Each is a thin shape with a point at either end, which costs less to fill than a line with round ends costs to draw. */
        const dx = p.vx * p.tail, dy = p.vy * p.tail, d = Math.hypot(dx, dy), ux = (d > 0.01 ? dx / d : 1) * q, uy = (d > 0.01 ? dy / d : 0) * q, ax = p.x + ux * 0.4, ay = p.y + uy * 0.4, bx = p.x - dx - ux * 0.4, by = p.y - dy - uy * 0.4;
        g.moveTo(p.x + ux * 1.1, p.y + uy * 1.1); g.lineTo(ax - uy, ay + ux); g.lineTo(bx - uy, by + ux); g.lineTo(p.x - dx - ux * 1.1, p.y - dy - uy * 1.1); g.lineTo(bx + uy, by - ux); g.lineTo(ax + uy, ay - ux);
      } g.fill(); }
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      if (letters.length) { const k = g.getTransform().a, z = fs * 1.2; for (const p of letters) { g.save(); g.globalAlpha = clamp((1 - p.age / p.life) * 1.5); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(glyph(p.ch, fs, font, ink, k), -z / 2, -z / 2, z, z); g.restore(); } }
    },
  };
}
/* A stone with faces: a ring of points, a smaller ring in it, and a middle.
   Each face has a way it leans, and is lit by where the sun is, so a stone
   that turns shows its light side to the sun all the way round. */
export function stone(rand, { n = 10, squash = 1, rough = 0.24, lobes = 1 } = {}) {
  const outer = [], inner = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = 1 - rough * rand(), bow = lobes > 1 ? 0.7 + 0.36 * Math.abs(Math.cos(a)) : 1; outer.push([Math.cos(a) * r * bow * (lobes > 1 ? 1.18 : 1), Math.sin(a) * r * bow * squash]); }
  const m = Math.max(4, Math.round(n / 2)); for (let i = 0; i < m; i++) { const a = ((i + 0.5) / m) * TAU; inner.push([outer[(i * 2) % n][0] * 0.42 + Math.cos(a) * 0.12, outer[(i * 2) % n][1] * 0.42 + Math.sin(a) * 0.12]); }
  const faces = [], add = (...p) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length, l = Math.hypot(cx, cy) || 1, out = Math.min(1, l * 1.15); faces.push({ p, nx: (cx / l) * out, ny: (cy / l) * out, nz: Math.sqrt(Math.max(0, 1 - out * out)), j: 0.9 + rand() * 0.2, cx, cy }); };
  for (let i = 0; i < n; i++) { const a = Math.floor(i / 2) % m, b = Math.floor((i + 1) / 2) % m; add(outer[i], outer[(i + 1) % n], inner[b], ...(a === b ? [] : [inner[a]])); }
  add(...inner);
  const pits = Array.from({ length: 3 }, () => { const a = rand() * TAU, d = 0.2 + rand() * 0.42; return [Math.cos(a) * d, Math.sin(a) * d * squash, 0.09 + rand() * 0.1]; });
  return { outer, inner, faces, pits };
}
export function drawStone(g, s, r, rot, color, { sun = [0.62, -0.62, 0.48], low = 0.24, high = 1.12, warm = [1, 1, 1], pits = true } = {}) {
  const c = rgb(color), co = Math.cos(rot), si = Math.sin(rot), lx = sun[0] * co + sun[1] * si, ly = -sun[0] * si + sun[1] * co;
  /* Each face is laid a hair over its neighbors, so that no seam shows. */
  const over = 1 + 1.3 / r; g.save(); g.rotate(rot); g.lineWidth = 0.8;
  for (const f of s.faces) { const k = (low + (high - low) * Math.max(0, f.nx * lx + f.ny * ly + f.nz * sun[2])) * f.j, q = `rgb(${Math.min(255, Math.round(c[0] * k * warm[0]))},${Math.min(255, Math.round(c[1] * k * warm[1]))},${Math.min(255, Math.round(c[2] * k * warm[2]))})`; g.fillStyle = q; g.beginPath(); for (const [x, y] of f.p) g.lineTo((f.cx + (x - f.cx) * over) * r, (f.cy + (y - f.cy) * over) * r); g.closePath(); g.fill(); }
  if (pits) for (const [x, y, q] of s.pits) { g.fillStyle = "rgba(8,8,14,.3)"; g.beginPath(); g.ellipse(x * r, y * r, q * r, q * r * 0.8, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(255,240,220,.2)"; g.beginPath(); g.arc(x * r, y * r, q * r, Math.atan2(-ly, -lx) - 1, Math.atan2(-ly, -lx) + 1); g.stroke(); }
  g.restore();
}
/* A crack that a key leaves: a broken line from the edge toward the middle. */
export const crack = (rand, from) => { const pts = []; let a = from, d = 0.98; for (let i = 0; i < 5; i++) { pts.push([Math.cos(a) * d, Math.sin(a) * d]); a += (rand() - 0.5) * 0.7; d -= 0.16 + rand() * 0.08; } return pts; };
export function drawCracks(g, cracks, r, rot, color, w = 1.4) { if (!cracks.length) return; g.save(); g.rotate(rot); g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); for (const c of cracks) c.forEach(([x, y], i) => (i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r))); g.stroke(); g.restore(); }
