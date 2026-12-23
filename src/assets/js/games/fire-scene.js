/* The wood of Keep the Fire (games/fire.js): one canvas with the dark
   wood, the ring of light, the fire, the keeper beside it and the
   creatures. It knows nothing of the rules; the game hands it the
   state each frame and tells it what happened.

   A creature is one dark shape with a light edge and two eyes: dim
   among the trees, plain in the light. Its word is not drawn here but
   laid over the canvas as text (games/fire.js), so it is sharp, and the
   theme and the reader's font apply.

   COLOR. The stage keeps a night of its own in both themes (CLAUDE.md;
   plans/games.md, section 9, rule 2): five stage colors, --fire-1 to
   --fire-5, beside the wood's own, all in the game's stylesheet. Over
   the last wave the ground pales toward dawn.

   THE KEEPER (rule 3). The mascot sits by the fire with its approved
   faces, leans toward the creature being typed, and is never over a
   word. With reduced motion it is not drawn, nothing flickers or
   sways, and the creatures still glide.

   COST. The trees are painted once for each size, sparks are one small
   pool, and the light is one gradient. The gate holds a frame to 4 ms at
   the 95th percentile. */

import { mascotSvg } from "../og/picture.js";
import { mulberry32 } from "../util/rng.js";

const TAU = Math.PI * 2;
const SPARKS = 160;
const mix = (a, b, k) => {
  const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(",")})`;
};
const FACE = { calm: "calm", worried: "surprised", dawn: "proud", tired: "tired" };

export function createWood(canvas, { reduced = false } = {}) {
  const ctx = canvas.getContext("2d");
  const css = getComputedStyle(canvas);
  const ink = (n, or) => css.getPropertyValue(n).trim() || or;
  const [orange, gold, pale, teal, red] = [1, 2, 3, 4, 5].map((i) => ink(`--fire-${i}`, "#ffffff"));
  const wood = ink("--fire-wood", "#0d1412"), dawn = ink("--fire-dawn", "#4a4453"), tree = ink("--fire-tree", "#050908"), glow = ink("--fire-glow", "#3a2a1a");
  let w = 0, h = 0, dpr = 1, k = 1, t = 0, cx = 0, cy = 0, rx = 0, ry = 0, trees = null, light = 0.45, burn = 0, shake = 0, flare = 0;
  const X = new Float32Array(SPARKS), Y = new Float32Array(SPARKS), VX = new Float32Array(SPARKS), VY = new Float32Array(SPARKS), LEFT = new Float32Array(SPARKS), HUE = new Uint8Array(SPARKS);
  let next = 0, throws = [], fading = [];

  /* The approved faces, as pictures, loaded once. */
  const faces = {};
  if (!reduced) for (const [mood, face] of Object.entries(FACE)) {
    const img = new Image();
    img.src = "data:image/svg+xml," + encodeURIComponent(mascotSvg(face, { size: 160, ink: "#0b0f0e", paper: pale }));
    faces[mood] = img;
  }
  let lean = 0, leanAt = 0, kept = 0;

  /* Where a creature stands: an angle, and how far out, on an ellipse
     that fills the stage. The fire's own room is left clear. */
  /* How far out a creature is drawn. It comes in as the rules say, and one
     thrown back goes out over some 200 ms, its word with it: it jumped in
     one frame, and the word being typed jumped too (plans/motion-2.md,
     M8). */
  const outTo = new WeakMap();
  const settle = (dt, creatures) => {
    if (reduced) return;
    for (const c of creatures) {
      const at = outTo.get(c);
      if (at === undefined || c.p <= at) { outTo.set(c, c.p); continue; }
      const next = at + (c.p - at) * (1 - Math.exp(-dt / 0.06));
      outTo.set(c, c.p - next < 0.003 ? c.p : next);
    }
  };
  const place = (c) => {
    const at = outTo.get(c), p = at === undefined ? c.p : Math.min(at, c.p);
    const r = 0.13 + 0.87 * Math.max(0, Math.min(1.05, p));
    return { x: cx + Math.cos(c.at) * rx * r, y: cy + Math.sin(c.at) * ry * r };
  };

  function resize(nw, nh) {
    if (!nw || !nh) return;
    w = nw; h = nh;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    k = Math.max(0.62, Math.min(1.35, Math.min(w / 900, h / 560) * 1.1));
    cx = w / 2; cy = h * 0.52;
    rx = w / 2 - 34 * k; ry = Math.min(h * 0.46, h / 2 - 22 * k);
    trees = document.createElement("canvas");
    trees.width = canvas.width; trees.height = canvas.height;
    const g = trees.getContext("2d"), rand = mulberry32(8123);
    g.scale(dpr, dpr);
    /* Pines around the edge, the farther back the smaller, and tufts of
       grass between. */
    const stand = [];
    for (let i = 0, n = Math.round((w + h) / 24); i < n; i++) {
      const a = rand() * TAU, r = 1.02 + rand() * 0.42;
      stand.push([cx + Math.cos(a) * (rx + 30) * r, cy + Math.sin(a) * (ry + 26) * r + 26 * k, (0.8 + rand() * 0.8) * k]);
    }
    stand.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s] of stand) {
      g.fillStyle = tree;
      g.beginPath();
      for (const [half, up, down] of [[16, 74, 42], [22, 54, 18], [28, 32, 0]]) { g.moveTo(x, y - up * s); g.lineTo(x + half * s, y - down * s); g.lineTo(x - half * s, y - down * s); g.closePath(); }
      g.rect(x - 3 * s, y - 2 * s, 6 * s, 12 * s);
      g.fill();
    }
    g.strokeStyle = tree; g.lineWidth = 1.4 * k; g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < 46; i++) {
      const a = rand() * TAU, r = 0.35 + rand() * 0.7, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      for (const d of [-4, 0, 4]) { g.moveTo(x, y); g.lineTo(x + d * k, y - (6 + rand() * 4) * k); }
    }
    g.stroke();
  }

  function spark(x, y, n, hue, force = 1) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      next = (next + 1) % SPARKS;
      const a = Math.random() * TAU, v = (30 + Math.random() * 130) * k * force;
      X[next] = x; Y[next] = y; VX[next] = Math.cos(a) * v; VY[next] = Math.sin(a) * v - 30 * k; LEFT[next] = 0.35 + Math.random() * 0.45; HUE[next] = hue;
    }
  }
  const fireAt = () => [cx, cy - 14 * k];
  /* A creature scattered: a spark flies out to it, and it breaks up. */
  function scatter(c, late = 0) {
    const { x, y } = place(c);
    throws.push({ x, y, t0: t + late, n: c.kind === "elder" ? 40 : c.kind === "boar" ? 20 : 12, hue: c.gnats || c.kind === "gnats" ? 3 : 1 });
    fading.push({ c: { ...c }, t0: t + late + 0.12 });
  }

  /* ---- the creatures, each about 40 units across, facing the fire ---- */
  const DRAW = {
    moth(g, beat) {
      const f = 0.55 + 0.45 * Math.abs(beat);
      for (const s of [-1, 1]) {
        g.moveTo(0, -2); g.bezierCurveTo(s * 8 * f, -20, s * 25 * f, -17, s * 21 * f, -3);
        g.bezierCurveTo(s * 25 * f, 9, s * 11 * f, 15, 0, 5); g.closePath();
      }
      g.moveTo(3.4, 0); g.ellipse(0, 0, 3.4, 10, 0, 0, TAU);
    },
    beetle(g, beat) {
      g.moveTo(21, 2); g.ellipse(0, 2, 21, 15, 0, 0, TAU);
      g.moveTo(8, -14); g.arc(0, -14, 8, 0, TAU);
      for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { const y = 2 + i * 9, d = beat * 2 * (i % 2 ? 1 : -1); g.moveTo(s * 18, y); g.lineTo(s * 28, y + i * 4 + d); g.lineTo(s * 30, y + i * 4 + 4 + d); g.lineTo(s * 18, y + 3); g.closePath(); }
    },
    boar(g, beat) {
      g.moveTo(-27, 7); g.bezierCurveTo(-30, -15, -9, -23, 7, -19); g.lineTo(11, -25); g.lineTo(16, -17);
      g.bezierCurveTo(26, -13, 31, -3, 33, 5); g.lineTo(25, 9); g.lineTo(21, 11);
      for (const [x, d] of [[17, beat], [9, -beat], [-13, beat], [-21, -beat]]) { g.lineTo(x + 3, 11); g.lineTo(x + 2 + d * 2, 22); g.lineTo(x - 3 + d * 2, 22); g.lineTo(x - 3, 11); }
      g.closePath();
    },
    elder(g, beat) {
      g.moveTo(-30, 44); g.bezierCurveTo(-36, 2, -20, -15, -8, -17); g.lineTo(-9, -33); g.lineTo(9, -33); g.lineTo(8, -17);
      g.bezierCurveTo(20, -15, 36, 2, 30, 44); g.closePath();
      g.moveTo(0, -20); g.lineTo(-9, -36); g.lineTo(0, -45); g.lineTo(9, -36); g.closePath();
      for (const s of [-1, 1]) for (const [a, b, c, d] of [[5, -42, 24, -67], [14, -54, 31, -52], [19, -61, 19, -79]]) { g.moveTo(s * a, b); g.lineTo(s * c + beat, d); g.lineTo(s * (c + 3) + beat, d + 3); g.lineTo(s * (a + 3), b + 4); g.closePath(); }
    },
  };
  const EYES = { moth: [2.2, -5, 1.3], beetle: [3.2, -16, 1.6], boar: [24, -6, 1.8], elder: [3.6, -36, 2.2] };
  function creature(c, alpha, target) {
    const { x, y } = place(c), lit = c.p <= light, size = (c.kind === "elder" ? 1.15 : 1) * k;
    const beat = reduced ? 0.5 : Math.sin(t * (c.kind === "moth" ? 15 : 7) + c.seed);
    if (c.gnats) {
      /* A bunch: one dark dot and two wings for each, around its letter
         (the letters are laid over, in fire.js). */
      ctx.globalAlpha = alpha * (lit ? 1 : 0.7);
      ctx.fillStyle = teal;
      ctx.beginPath();
      gnatPlaces(c).forEach(([gx, gy]) => { ctx.moveTo(gx + 2.4 * k, gy + 13 * k); ctx.arc(gx, gy + 13 * k, 2.4 * k, 0, TAU); });
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    const flip = c.kind === "boar" && x > cx ? -1 : 1;
    ctx.scale(size * flip, size);
    ctx.beginPath();
    DRAW[c.kind](ctx, beat);
    ctx.lineJoin = "round";
    /* Dim among the trees by its edge alone: the body is always solid. */
    ctx.globalAlpha = alpha * (lit ? 1 : 0.6);
    ctx.strokeStyle = target ? gold : pale; ctx.lineWidth = target ? 4.5 : 3; ctx.stroke();
    ctx.globalAlpha = alpha; ctx.fillStyle = tree; ctx.fill();
    const [ex, ey, er] = EYES[c.kind];
    ctx.globalAlpha = alpha; ctx.fillStyle = lit ? gold : pale;
    ctx.beginPath();
    if (c.kind === "boar") { ctx.arc(ex, ey, er, 0, TAU); ctx.moveTo(33, 3); ctx.lineTo(37, -6); ctx.lineTo(29, 2); }
    else for (const s of [-1, 1]) { ctx.moveTo(s * ex + er, ey); ctx.arc(s * ex, ey, er, 0, TAU); }
    ctx.fill();
    ctx.restore();
  }
  /* The gnats of a bunch hang around its middle, each with its letter. */
  function gnatPlaces(c) {
    const { x, y } = place(c), n = c.gnats.length;
    return c.gnats.map((_, i) => {
      const ring = i < 5 ? 0 : 1, m = ring ? n - 5 : Math.min(5, n), a = (i / Math.max(1, m)) * TAU + c.seed + (reduced ? 0 : Math.sin(t * 1.4 + i) * 0.16);
      const r = (n < 2 ? 0 : ring ? 52 : 28) * Math.max(0.85, k);
      return [Math.max(12, Math.min(w - 12, x + Math.cos(a) * r)), Math.max(14, Math.min(h - 20, y + Math.sin(a) * r * 0.8))];
    });
  }

  function fire(logs) {
    const [x, y] = [cx, cy], up = (0.5 + 0.11 * Math.max(0, burn)) * k, sway = reduced ? 0 : Math.sin(t * 3.1) * 3;
    ctx.lineCap = "round"; ctx.lineWidth = 8 * k;
    const LAID = [[-26, 9, 22, 2], [26, 9, -22, 2], [-30, 14, 30, 15], [-16, 20, 20, 19], [-34, 4, -12, 12], [34, 4, 12, 12], [-10, 24, 14, 24]];
    for (let i = 0; i < logs && i < LAID.length; i++) {
      const [a, b, c, d] = LAID[i];
      ctx.strokeStyle = tree; ctx.lineWidth = 11 * k;
      ctx.beginPath(); ctx.moveTo(x + a * k, y + b * k); ctx.lineTo(x + c * k, y + d * k); ctx.stroke();
      ctx.strokeStyle = mix(tree, orange, 0.36 + (i % 3) * 0.06); ctx.lineWidth = 7.5 * k; ctx.stroke();
    }
    if (burn <= 0.02) return;
    const tongue = (dx, height, wide, color, phase) => {
      const f = reduced ? 1 : 0.9 + 0.12 * Math.sin(t * 9 + phase), hh = height * up * f, ww = wide * up;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + dx * up - ww, y + 5 * k);
      ctx.bezierCurveTo(x + dx * up - ww * 1.25, y - hh * 0.4, x + dx * up - ww * 0.2 + sway, y - hh * 0.55, x + dx * up + sway * 1.6, y - hh);
      ctx.bezierCurveTo(x + dx * up + ww * 0.35 + sway, y - hh * 0.55, x + dx * up + ww * 1.25, y - hh * 0.4, x + dx * up + ww, y + 5 * k);
      ctx.closePath(); ctx.fill();
    };
    tongue(-12, 50, 14, orange, 1); tongue(13, 46, 13, orange, 3); tongue(0, 74, 18, orange, 0); tongue(1, 46, 11, gold, 2); tongue(0, 24, 6, pale, 4);
  }
  function keeper(target, mood) {
    const img = faces[mood] || faces.calm;
    if (reduced || !img || !img.complete || !img.naturalWidth || h < 230) return;
    kept++;
    const tall = 62 * k, wide = tall * (img.naturalWidth / img.naturalHeight), x = cx - 82 * k, y = cy + 32 * k;
    const to = target ? Math.max(-0.16, Math.min(0.16, (place(target).x - x) / w * 0.6)) : 0;
    lean += (to - lean) * (1 - Math.exp(-(t - leanAt) / 0.13));
    leanAt = t;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(lean);
    ctx.drawImage(img, -wide / 2, -tall, wide, tall);
    ctx.restore();
  }

  function draw(s, { lightAt, done, mood = "calm" }) {
    if (!trees) return;
    light = lightAt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    /* The sky pales over the last wave, and all the way at dawn. */
    const last = Math.max(0, Math.min(1, (done - (s.waves - 1) / s.waves) * s.waves)), pale1 = s.phase === "dawn" ? 1 : last * 0.55;
    ctx.fillStyle = mix(wood, dawn, pale1);
    ctx.fillRect(0, 0, w, h);
    const flick = reduced ? 1 : 1 + Math.sin(t * 7.3) * 0.008 + Math.sin(t * 3.1) * 0.012;
    const ring = (0.13 + 0.87 * lightAt) * flick;
    ctx.save();
    ctx.translate(cx + (reduced ? 0 : Math.sin(t * 60) * shake * 5), cy); ctx.scale(rx * ring, ry * ring);
    if (burn > 0.02) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, mix(glow, orange, 0.32)); g.addColorStop(0.55, glow); g.addColorStop(0.97, mix(glow, wood, 0.35)); g.addColorStop(1, mix(glow, wood, 0.45));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.drawImage(trees, 0, 0, w, h);
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(rx * ring, ry * ring);
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU);
    ctx.restore();
    ctx.setLineDash([5 * k, 9 * k]); ctx.lineWidth = 1.6; ctx.strokeStyle = gold; ctx.globalAlpha = 0.55; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    if (flare > 0) {
      const p = 1 - flare;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring * (reduced ? 1 : p), ry * ring * (reduced ? 1 : p), 0, 0, TAU);
      ctx.lineWidth = 7 * k; ctx.strokeStyle = gold; ctx.globalAlpha = flare; ctx.stroke(); ctx.globalAlpha = 1;
    }
    for (const c of s.creatures) creature(c, 1, c === s.target);
    for (let i = fading.length - 1; i >= 0; i--) {
      const f = fading[i], a = 1 - (t - f.t0) / 0.22;
      if (a <= 0) { fading.splice(i, 1); continue; }
      if (!f.c.gnats) creature(f.c, Math.min(1, a), false);
    }
    keeper(s.target, mood);
    fire(s.logs);
    /* A spark on its way out to a creature. */
    for (let i = throws.length - 1; i >= 0; i--) {
      const q = throws[i], p = (t - q.t0) / 0.13;
      if (p < 0) continue;
      const [fx, fy] = fireAt();
      if (p >= 1) { spark(q.x, q.y, q.n, q.hue); throws.splice(i, 1); continue; }
      ctx.strokeStyle = gold; ctx.lineWidth = 3 * k; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(fx + (q.x - fx) * Math.max(0, p - 0.3), fy + (q.y - fy) * Math.max(0, p - 0.3)); ctx.lineTo(fx + (q.x - fx) * p, fy + (q.y - fy) * p); ctx.stroke();
    }
    [orange, gold, red, teal].forEach((color, hue) => {
      ctx.strokeStyle = color; ctx.lineWidth = 2.4 * k; ctx.beginPath();
      for (let i = 0; i < SPARKS; i++) if (LEFT[i] > 0 && HUE[i] === hue) { ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] - VX[i] * 0.035, Y[i] - VY[i] * 0.035); }
      ctx.stroke();
    });
  }
  function step(dt, logs, creatures = []) {
    t += dt;
    settle(dt, creatures);
    burn += (logs - burn) * Math.min(1, dt * 4);
    shake = Math.max(0, shake - dt * 2.5); flare = Math.max(0, flare - dt * 1.9);
    for (let i = 0; i < SPARKS; i++) if (LEFT[i] > 0) { LEFT[i] -= dt; const d = Math.exp(-3 * dt); VX[i] *= d; VY[i] = VY[i] * d + 60 * k * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; }
  }
  return {
    resize, step, draw, place, gnatPlaces, scatter,
    pop(x, y) { spark(x, y, 5, 3, 0.6); },
    lost() { shake = 1; const [x, y] = fireAt(); spark(x, y, 26, 2, 1.5); },
    flare() { flare = 1; },
    get size() { return k; },
    get fire() { return { x: cx, y: cy - 18 * k, w: 92 * k, h: 110 * k }; },
    get keeper() { return kept; },
    get sparks() { let n = 0; for (let i = 0; i < SPARKS; i++) if (LEFT[i] > 0) n++; return n; },
  };
}
