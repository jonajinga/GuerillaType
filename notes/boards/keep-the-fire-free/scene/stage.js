/* The clearing at play, on the scenery engine: the fire, its keeper, and
   creatures that come out of the wood with a word each.

   The fire is the one lasting glow the engine is given, so it is what lights
   the bark, the tent, the grass, the keeper and every creature. A key makes
   the flames leap, which is a second, short glow; a thrown ember carries a
   small glow with it; a creature struck gives one more where it stood.

   This is a sketch for a private board. It plays itself until a key is
   pressed, and then the reader types. */
import { createScenery } from "scenery/engine.js";
import { css, rgb } from "scenery/light.js";
import { shade } from "scenery/kit.js";
import { clearing, at, FIRE, EDGE, CAMP, HZ } from "./clearing.js";
import { drawFigure, figure, KINDS } from "./creatures.js";

const TAU = Math.PI * 2, WARM = [255, 168, 88], WORDS = { fox: ["amber", "quick", "russet", "sly"], wolf: ["winter", "hollow", "silver", "prowl"], boar: ["thunder", "bramble", "stubborn"], hedgehog: ["nettle", "curl", "bristle"], toad: ["pond", "mud", "croak"], moth: ["dust", "lamp", "moon"] };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };

export function startClearing(box, { reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, mascot = null, play = true } = {}) {
  const sky = document.createElement("canvas"), land = document.createElement("canvas"); for (const c of [sky, land]) { c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; box.append(c); }
  const g = land.getContext("2d"); let w = 0, h = 0, S = 1, sc = null, res = 1;
  const fire = { at: -5, lasts: 1e9, x: 0, y: 0, r: 0, k: 1, rgb: WARM }, glows = [fire];
  let t = 0, leap = 0, burn = 1, beasts = [], embers = [], sparks = [], bits = [], next = 1.2, typeAt = 2, hands = 0, thrown = -9, score = 0, target = null, costs = [];

  /* ---- light on what is drawn each frame ---- */
  const litAt = (e, x, y) => { let k = 0; for (const v of e.lights) k += v.k * Math.max(0, 1 - Math.hypot(v.x - (e.w / 2 + x * S), (v.y - (e.h + y * S)) * 0.7) / v.r); return Math.min(1.2, k); };
  /* The engine's own rule for a thing drawn each frame (its paint in the hour,
     and its paint times the light that falls there), with the light held
     under what would wash a pale coat out. */
  const tones = (e, x, y) => {
    let r = 0, gg = 0, b = 0; const px = e.w / 2 + x * S, py = e.h + y * S; for (const v of e.lights) { const q = v.k * Math.max(0, 1 - Math.hypot(v.x - px, (v.y - py) * 0.7) / v.r); r += (v.c[0] / 255) * q; gg += (v.c[1] / 255) * q; b += (v.c[2] / 255) * q; }
    const lit = Math.min(1.2, Math.max(r, gg, b)), mk = (gain, sh) => (c) => { const own = rgb(shade(c, sh)), night = e.L.paint(own, 0); return css([night[0] + own[0] * r * gain, night[1] + own[1] * gg * gain, night[2] + own[2] * b * gain]); };
    return { lit, k: mk(0.62, 1), hi: mk(0.9, 1.12), lo: mk(0.16, 0.8), moon: `rgba(170,196,255,${0.34 * (1 - Math.min(1, lit) * 0.6)})` };
  };
  /* A shadow thrown away from the fire, along the ground. */
  function shadow(g, e, X, D, wide, tall, k) {
    const dx = X - FIRE.X, dd = D - FIRE.D, n = Math.hypot(dx, dd) || 1, len = Math.min(420, tall * (1.1 + 160 / Math.max(60, n))), ux = dx / n, ud = dd / n, px = -ud, pd = ux, a = at(X + px * wide, D + pd * wide), b = at(X - px * wide, D - pd * wide), c2 = at(X - px * wide * 1.5 + ux * len, Math.max(340, D - pd * wide * 1.5 + ud * len)), d2 = at(X + px * wide * 1.5 + ux * len, Math.max(340, D + pd * wide * 1.5 + ud * len));
    const gr = g.createLinearGradient((a.x + b.x) / 2, (a.y + b.y) / 2, (c2.x + d2.x) / 2, (c2.y + d2.y) / 2); gr.addColorStop(0, `rgba(3,5,14,${0.62 * k})`); gr.addColorStop(1, "rgba(3,5,14,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c2.x, c2.y); g.lineTo(d2.x, d2.y); g.closePath(); g.fill();
  }

  /* ---- the fire ---- */
  function tongue(g, x, y, wd, ht, lean, k) { g.fillStyle = k; g.beginPath(); g.moveTo(x - wd, y); g.bezierCurveTo(x - wd * 1.2, y - ht * 0.42, x - wd * 0.2 + lean * 0.4, y - ht * 0.62, x + lean, y - ht); g.bezierCurveTo(x + wd * 0.5 + lean * 0.3, y - ht * 0.6, x + wd * 1.25, y - ht * 0.36, x + wd, y); g.closePath(); g.fill(); }
  function drawFire(g, e, f, back) {
    const s = f.s, x = f.x, y = f.y, tt = reduced ? 1.3 : t, k = e.k(x, y), high = (1 + leap * 0.5) * burn;
    if (back) {
      /* the far stones of the ring, the bed of ash, the logs */
      stones(g, e, f, true); g.fillStyle = k("#2c2622"); ell(g, x, y, 64 * s, 15 * s);
      g.globalCompositeOperation = "lighter"; const gl = g.createRadialGradient(x, y, 0, x, y, 250 * s); gl.addColorStop(0, `rgba(255,150,60,${0.34 * burn})`); gl.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gl; g.save(); g.translate(x, y); g.scale(1, 0.26); g.translate(-x, -y); g.fillRect(x - 250 * s, y - 250 * s, 500 * s, 500 * s); g.restore(); g.globalCompositeOperation = "source-over";
      for (const [a, l, yy] of [[-0.42, 112, -6], [0.36, 118, -9], [0.04, 96, -22]]) { g.save(); g.translate(x, y + yy * s); g.rotate(a); g.fillStyle = "#33241c"; g.beginPath(); g.roundRect((-l / 2) * s, -9 * s, l * s, 18 * s, 7 * s); g.fill(); g.fillStyle = "#6e4a30"; g.beginPath(); g.roundRect((-l / 2 + 4) * s, -9 * s, (l - 8) * s, 6 * s, 3 * s); g.fill(); g.fillStyle = "#c79a62"; ell(g, (l / 2 - 3) * s, 0, 5 * s, 9 * s); g.strokeStyle = "#8a6238"; g.lineWidth = s; g.beginPath(); g.ellipse((l / 2 - 3) * s, 0, 2.4 * s, 4.6 * s, 0, 0, TAU); g.stroke(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { const q = 0.55 + 0.45 * Math.sin(tt * (2.3 + i) + i * 2 + a * 9); g.fillStyle = `rgba(255,${110 + 70 * q},40,${0.75 * q * burn})`; g.fillRect((-l / 2 + 14 + i * (l - 30) / 5) * s, (2 + (i % 2) * 2) * s, (9 + (i % 3) * 5) * s, 2.6 * s); } g.globalCompositeOperation = "source-over"; g.restore(); }
      return;
    }
    /* the flames: five tongues, each in four colors from red to nearly white */
    const T5 = [[-34, 0.62, 1.7, 0], [30, 0.7, 2.1, 1.4], [-14, 0.9, 1.3, 2.6], [15, 0.96, 1.9, 4.1], [0, 1.18, 1.5, 5.3]];
    for (const [col, wk, hk, al] of [["#c9321c", 1, 1, 0.92], ["#f26a1b", 0.8, 0.88, 0.96], ["#ffa826", 0.58, 0.72, 1], ["#ffe08a", 0.34, 0.5, 1], ["#fff6d6", 0.16, 0.26, 1]]) { g.globalAlpha = al; for (const [dx, tall, sp, phz] of T5) { const fl = Math.sin(tt * sp * 3.1 + phz) * 0.5 + Math.sin(tt * sp * 7.3 + phz * 2) * 0.24, ht = (176 * tall * hk * high * (0.88 + 0.12 * Math.sin(tt * sp * 5 + phz))) * s; tongue(g, x + dx * 1.25 * s * (1 - (1 - wk) * 0.3), y - 8 * s, 29 * wk * s * (1 + 0.1 * tall), ht, fl * 20 * s * hk, col); } } g.globalAlpha = 1;
    /* licks that leave the fire and go out */
    if (!reduced) for (let i = 0; i < 4; i++) { const p = (tt * (0.9 + i * 0.13) + i * 0.37) % 1, lx = x + (Math.sin(i * 4 + tt) * 16 + (i - 1.5) * 12) * s, ly = y - (150 + p * 70) * s * high; g.globalAlpha = (1 - p) * 0.7; tongue(g, lx, ly, 5 * s * (1 - p * 0.5), 18 * s * (1 - p * 0.4), Math.sin(tt * 6 + i) * 8 * s, p < 0.4 ? "#ffa826" : "#f26a1b"); } g.globalAlpha = 1;
    /* its bloom over everything near */
    g.globalCompositeOperation = "lighter"; for (const [R, a] of [[300, 0.2], [130, 0.3], [56, 0.34]]) { const gr = g.createRadialGradient(x, y - 70 * s, 0, x, y - 70 * s, R * s * (1 + leap * 0.2)); gr.addColorStop(0, `rgba(255,170,80,${a * burn * (0.9 + 0.1 * Math.sin(tt * 9))})`); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(x - R * s * 1.3, y - 70 * s - R * s * 1.3, R * s * 2.6, R * s * 2.6); } g.globalCompositeOperation = "source-over";
    stones(g, e, f, false);
  }
  const STONES = Array.from({ length: 13 }, (_, i) => ({ a: (i / 13) * TAU + 0.2, r: 15 + ((i * 7) % 5) * 2.4, j: ((i * 5) % 4) * 0.08 }));
  function stones(g, e, f, back) { for (const st of STONES) { const far = Math.sin(st.a) > 0; if (far !== back) continue; const q = at(FIRE.X + Math.cos(st.a) * 86, FIRE.D + Math.sin(st.a) * 70), k = e.k(q.x, q.y), r = st.r * q.s, inner = Math.cos(st.a) > 0 ? -1 : 1; g.fillStyle = k("#7b7f8a"); g.beginPath(); g.moveTo(q.x - r, q.y + 2); g.lineTo(q.x - r * 0.8, q.y - r * (0.5 + st.j)); g.lineTo(q.x - r * 0.1, q.y - r * (0.85 + st.j)); g.lineTo(q.x + r * 0.8, q.y - r * 0.5); g.lineTo(q.x + r, q.y + 2); g.closePath(); g.fill(); g.fillStyle = back ? `rgba(255,170,90,${0.5 * burn})` : "rgba(4,6,14,.6)"; g.beginPath(); if (back) { g.moveTo(q.x - r * 0.8, q.y + 2); g.lineTo(q.x - r * 0.6, q.y - r * 0.2); g.lineTo(q.x + r * 0.6, q.y - r * 0.2); g.lineTo(q.x + r * 0.8, q.y + 2); } else { g.moveTo(q.x - r, q.y + 2); g.lineTo(q.x - r * 0.8, q.y - r * (0.5 + st.j)); g.lineTo(q.x - r * 0.1, q.y - r * (0.85 + st.j)); g.lineTo(q.x + r * 0.8, q.y - r * 0.5); g.lineTo(q.x + r, q.y + 2); } g.closePath(); g.fill(); if (!back) { g.fillStyle = `rgba(255,176,96,${0.8 * burn})`; g.beginPath(); g.moveTo(q.x - r * 0.8, q.y - r * (0.5 + st.j)); g.lineTo(q.x - r * 0.1, q.y - r * (0.85 + st.j)); g.lineTo(q.x + r * 0.8, q.y - r * 0.5); g.lineTo(q.x + r * 0.5, q.y - r * 0.42); g.lineTo(q.x - r * 0.1, q.y - r * (0.7 + st.j)); g.lineTo(q.x - r * 0.6, q.y - r * 0.4); g.closePath(); g.fill(); g.fillStyle = `rgba(170,196,255,.2)`; void inner; } } }

  /* ---- the keeper: the reader's own picture, lit by the fire ---- */
  const KEEP = { X: -165, D: 530, tall: 300 }; let pic = null, rim = null, dark = null;
  if (mascot) { const im = new Image(); im.onload = () => { pic = im; inked(); frame(0); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(mascot); }
  function inked() { const mk = (fill) => { const c = document.createElement("canvas"); c.width = 334; c.height = 400; const q = c.getContext("2d"); q.drawImage(pic, 0, 0, 334, 400); q.globalCompositeOperation = "source-in"; q.fillStyle = fill; q.fillRect(0, 0, 334, 400); return c; }; rim = mk("#ffb060"); dark = mk("#03050e"); }
  function drawKeeper(g, e) {
    const q = at(KEEP.X, KEEP.D), hgt = KEEP.tall * q.s, wd = hgt * 0.835, lit = litAt(e, q.x, q.y - hgt * 0.5), lean = reduced ? 0 : Math.max(0, 1 - (t - thrown) / 0.5) * 0.12, breathe = reduced ? 0 : Math.sin(t * 1.6) * 0.008;
    shadow(g, e, KEEP.X, KEEP.D, 60, KEEP.tall, Math.min(1, lit));
    if (!pic) return; g.save(); g.translate(q.x, q.y); g.rotate(lean); g.scale(1, 1 + breathe);
    /* a rim of firelight on the side the fire is on, the moon on the other */
    g.globalAlpha = Math.min(1, 0.5 + lit * 0.6); g.drawImage(rim, -wd / 2 + 3.4 * q.s * (1 + leap), -hgt - 0.6, wd, hgt); g.globalAlpha = 0.3; g.drawImage(rim, -wd / 2, -hgt + 2.4 * q.s, wd, hgt); g.globalAlpha = 1;
    g.drawImage(pic, -wd / 2, -hgt, wd, hgt);
    g.globalAlpha = Math.max(0, 0.42 - lit * 0.4); g.drawImage(dark, -wd / 2, -hgt, wd, hgt); g.globalAlpha = 1;
    /* the fire on the near half of the face and chest */
    const gr = g.createLinearGradient(wd * 0.5, 0, -wd * 0.2, 0); gr.addColorStop(0, `rgba(255,150,70,${0.34 * Math.min(1, lit) * (1 + leap * 0.5)})`); gr.addColorStop(1, "rgba(255,150,70,0)"); tint.width = Math.ceil(wd) + 2; tint.height = Math.ceil(hgt) + 2; const tc = tint.getContext("2d"); tc.drawImage(pic, 0, 0, wd, hgt); tc.globalCompositeOperation = "source-in"; tc.translate(wd / 2, 0); tc.fillStyle = gr; tc.fillRect(-wd / 2, 0, wd, hgt); g.globalCompositeOperation = "lighter"; g.drawImage(tint, -wd / 2, -hgt); g.globalCompositeOperation = "source-over";
    g.restore();
  }
  const tint = document.createElement("canvas");
  const hand = () => { const q = at(KEEP.X + 80, KEEP.D); return { X: KEEP.X + 80, D: KEEP.D, H: 180, x: q.x, y: q.y - 180 * q.s }; };

  /* ---- the creatures ---- */
  function spawn(kind, X = null, D = 1380) {
    const o = figure(kind), list = WORDS[kind], side = X ?? -40 + Math.random() * 640, a = Math.atan2(D - FIRE.D, side - FIRE.X), stop = 150 + o.len * 0.5;
    beasts.push({ kind, o, X: side, D, tx: FIRE.X + Math.cos(a) * stop, td: FIRE.D + Math.sin(a) * stop * 0.8, ph: Math.random() * 6, word: list[Math.floor(Math.random() * list.length)], done: 0, state: "come", struck: 0, fear: 0, born: t, H: o.flies || 0, sway: Math.random() * 6 });
  }
  function stepBeast(b, dt) {
    const o = b.o; b.struck = Math.max(0, b.struck - dt * 1.6);
    if (b.state === "come") { const dx = b.tx - b.X, dd = b.td - b.D, n = Math.hypot(dx, dd); if (n < 6) { b.state = "wait"; return; } const sp = o.pace * (o.hops ? 0.5 + 0.9 * Math.max(0, Math.sin(b.ph)) : 1) * (b.struck > 0.3 ? 0 : 1), mv = Math.min(n, sp * dt); b.X += (dx / n) * mv; b.D += (dd / n) * mv; b.ph += o.hops ? dt * 5.4 : o.flies ? dt * 9 : (mv * Math.PI) / o.stride; b.dir = dx >= 0 ? 1 : -1; if (o.flies) { b.X += Math.sin(t * 2.3 + b.sway) * 40 * dt; b.H = o.flies * (0.7 + 0.3 * Math.sin(t * 1.7 + b.sway)); } }
    else if (b.state === "wait") { b.ph += o.flies ? dt * 9 : o.hops ? 0 : dt * 0.6; }
    else if (b.state === "flee") { b.fear = Math.min(1, b.fear + dt * 4); const dx = b.X - FIRE.X + (b.X < FIRE.X ? -260 : 260), dd = 1500 - b.D, n = Math.hypot(dx, dd) || 1, mv = o.pace * 2.6 * dt; b.X += (dx / n) * mv; b.D += (dd / n) * mv; b.ph += o.hops ? dt * 9 : o.flies ? dt * 14 : (mv * Math.PI) / (o.stride * 1.5); b.dir = dx >= 0 ? 1 : -1; if (b.D > 1470) b.gone = true; }
  }
  function drawBeast(g, e, b) {
    const q = at(b.X, b.D), o = b.o, y = q.y - b.H * q.s, T = tones(e, q.x, y - o.high * q.s * 0.5), lit = Math.min(1, T.lit), seen = Math.max(0, Math.min(1, (1480 - b.D) / 110)), fx = at(FIRE.X, FIRE.D).x;
    g.globalAlpha = seen; if (b.H) { g.fillStyle = `rgba(3,5,14,${0.34 * lit})`; ell(g, q.x, q.y, o.len * 0.3 * q.s, o.len * 0.07 * q.s); } else { shadow(g, e, b.X, b.D, o.len * 0.3, o.high + o.leg, lit); g.fillStyle = "rgba(3,5,14,.4)"; ell(g, q.x, q.y, o.len * 0.44 * q.s, o.len * 0.07 * q.s); }
    const jolt = b.struck > 0.3 && !reduced ? Math.sin(t * 60) * 3 * q.s * b.struck : 0;
    drawFigure(g, b.kind, T, q.x + jolt, y, q.s, b.dir || 1, reduced ? 1 : b.ph, { ahead: Math.sign(fx - q.x) || 1, shine: Math.max(0, 0.9 - lit * 2.4), struck: b.struck, fear: b.fear, t });
    g.globalAlpha = 1;
  }
  /* A word on its plate: brighter as the creature comes into the light. */
  function plate(g, e, b) {
    if (b.state === "flee") return; const q = at(b.X, b.D), o = b.o, lit = Math.min(1, litAt(e, q.x, q.y)), near = Math.max(0, Math.min(1, (1500 - b.D) / 700)), fs = Math.max(13 / S, 15 + 15 * q.s), top = q.y - (b.H + o.high + o.leg + 34) * q.s - fs * 1.2;
    g.font = `600 ${fs}px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`; g.textBaseline = "middle"; const wd = g.measureText(b.word).width, x0 = Math.max(-e.half + 8, Math.min(e.half - wd - 22, q.x - wd / 2 - 9));
    g.globalAlpha = 0.5 + 0.5 * Math.max(near, lit); g.fillStyle = "rgba(8,10,20,.84)"; g.beginPath(); g.roundRect(x0, top, wd + 18, fs * 1.56, fs * 0.36); g.fill(); g.strokeStyle = b === target ? "rgba(255,190,110,.9)" : "rgba(160,176,214,.36)"; g.lineWidth = b === target ? 1.8 : 1; g.stroke();
    const a = b.word.slice(0, b.done), rest = b.word.slice(b.done); g.fillStyle = "#ffb44a"; g.fillText(a, x0 + 9, top + fs * 0.8); g.fillStyle = "#f2eee2"; g.fillText(rest, x0 + 9 + g.measureText(a).width, top + fs * 0.8); g.globalAlpha = 1;
  }

  /* ---- embers thrown, sparks, and what flies off a creature struck ---- */
  function fling(b) { const from = hand(); thrown = t; embers.push({ b, from, t0: t, lasts: 0.42, glow: null }); const gl = { at: t - 0.07, x: 0, y: 0, r: 0, k: 0.3, rgb: [255, 200, 120] }; embers[embers.length - 1].glow = gl; glows.push(gl); }
  function land2(em, e) { const b = em.b, q = at(b.X, b.D); b.state = "flee"; b.struck = 1; score++; glows.push({ at: t, x: e.w / 2 + q.x * S, y: e.h + (q.y - b.o.high * q.s) * S, r: 0, k: 0.75, rgb: [255, 196, 120] }); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 220; sparks.push({ X: b.X, D: b.D, H: b.H + b.o.high, vx: Math.cos(a) * v, vd: Math.sin(a) * v * 0.6, vh: 120 + Math.random() * 260, t0: t, lasts: 0.5 + Math.random() * 0.6, hot: true }); } for (let i = 0; i < 9; i++) { const a = Math.random() * TAU; bits.push({ X: b.X, D: b.D, H: b.H + b.o.high * 0.7, vx: Math.cos(a) * 90, vd: Math.sin(a) * 50, vh: 150 + Math.random() * 120, t0: t, lasts: 0.9, col: i % 2 ? b.o.col.base : b.o.col.belly || b.o.col.leg, rot: Math.random() * 6 }); } }
  function drawEmbers(g, e) {
    g.globalCompositeOperation = "lighter";
    for (const em of embers) { const p = Math.min(1, (t - em.t0) / em.lasts), b = em.b, X = em.from.X + (b.X - em.from.X) * p, D = em.from.D + (b.D - em.from.D) * p, H = em.from.H + (b.H + b.o.high * 0.6 - em.from.H) * p + Math.sin(p * Math.PI) * 150, q = at(X, D), x = q.x, y = q.y - H * q.s; em.glow.at = t - 0.07; em.glow.x = e.w / 2 + x * S; em.glow.y = e.h + y * S;
      for (let i = 0; i < 9; i++) { const pp = Math.max(0, p - i * 0.022), X2 = em.from.X + (b.X - em.from.X) * pp, D2 = em.from.D + (b.D - em.from.D) * pp, H2 = em.from.H + (b.H + b.o.high * 0.6 - em.from.H) * pp + Math.sin(pp * Math.PI) * 150, q2 = at(X2, D2); g.fillStyle = `rgba(255,${200 - i * 12},${110 - i * 10},${0.9 - i * 0.1})`; ell(g, q2.x, q2.y - H2 * q2.s, (9 - i * 0.8) * q.s, (9 - i * 0.8) * q.s); }
      const gr = g.createRadialGradient(x, y, 0, x, y, 54 * q.s); gr.addColorStop(0, "rgba(255,220,150,.9)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(x - 54 * q.s, y - 54 * q.s, 108 * q.s, 108 * q.s); if (p >= 1) { em.done = true; em.glow.at = -99; land2(em, e); } }
    for (const s of sparks) { const a = t - s.t0, p = a / s.lasts; if (p >= 1) { s.done = true; continue; } const H = Math.max(0, s.H + s.vh * a - (s.hot ? 380 : -20) * a * a), q = at(s.X + s.vx * a, s.D + s.vd * a), x = q.x, y = q.y - H * q.s; g.fillStyle = `rgba(255,${190 - p * 90},${90 - p * 60},${1 - p})`; ell(g, x, y, (s.hot ? 3.4 : 2.2) * q.s * (1 - p * 0.5), (s.hot ? 3.4 : 2.2) * q.s * (1 - p * 0.5)); }
    g.globalCompositeOperation = "source-over";
    for (const s of bits) { const a = t - s.t0, p = a / s.lasts; if (p >= 1) { s.done = true; continue; } const H = Math.max(0, s.H + s.vh * a - 420 * a * a), q = at(s.X + s.vx * a, s.D + s.vd * a); g.save(); g.translate(q.x, q.y - H * q.s); g.rotate(s.rot + a * 7); g.globalAlpha = 1 - p * p; g.fillStyle = e.k(q.x, q.y)(s.col); g.fillRect(-5 * q.s, -2 * q.s, 10 * q.s, 4 * q.s); g.restore(); }
    embers = embers.filter((v) => !v.done); sparks = sparks.filter((v) => !v.done); bits = bits.filter((v) => !v.done); for (let i = glows.length - 1; i > 0; i--) if (t - glows[i].at > 2) glows.splice(i, 1);
  }
  /* smoke, lit from below, and sparks that rise off the logs */
  function smoke(g, e, f) { const tt = reduced ? 2 : t; for (let i = 0; i < 9; i++) { const p = (tt * 0.11 + i / 9) % 1, x = f.x + (Math.sin(p * 5 + i * 2) * 26 + p * 60) * f.s, y = f.y - (150 + p * 520) * f.s, r = (16 + p * 70) * f.s, a = Math.sin(p * Math.PI) * 0.13; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${150 + (1 - p) * 90},${150 + (1 - p) * 30},${170 - (1 - p) * 40},${a * 1.5})`); gr.addColorStop(1, `rgba(150,150,170,0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } if (reduced) return; g.globalCompositeOperation = "lighter"; for (let i = 0; i < 14; i++) { const p = (tt * (0.22 + (i % 5) * 0.05) + i * 0.173) % 1, x = f.x + (Math.sin(p * 7 + i * 3.1) * (18 + p * 50) + (i - 7) * 3) * f.s, y = f.y - (60 + p * 400 * (1 + leap * 0.5)) * f.s; g.fillStyle = `rgba(255,${200 - p * 100},${100 - p * 70},${(1 - p) * 0.9})`; ell(g, x, y, 2.1 * f.s, 2.1 * f.s); } g.globalCompositeOperation = "source-over"; }

  /* What lives on the ground, far things first. */
  const mine = [];
  function camp(g, e) {
    const m0 = performance.now();
    const f = at(FIRE.X, FIRE.D), items = [{ D: FIRE.D + 8, f: () => drawFire(g, e, f, true) }, { D: FIRE.D - 8, f: () => { drawFire(g, e, f, false); smoke(g, e, f); } }, { D: KEEP.D, f: () => drawKeeper(g, e) }, ...beasts.map((b) => ({ D: b.D, f: () => drawBeast(g, e, b) }))];
    /* what the camp's own things throw */
    const fl = litAt(e, f.x, f.y - 20); for (const [X, D, wd, tall] of [[CAMP.tent[0], CAMP.tent[1], 120, 200], [CAMP.stump[0], CAMP.stump[1], 36, 70], [CAMP.pile[0], CAMP.pile[1], 70, 110], [CAMP.seat[0], CAMP.seat[1] + 10, 100, 44], [CAMP.kettle[0], CAMP.kettle[1] + 6, 16, 40]]) shadow(g, e, X, D, wd, tall, Math.min(1, fl) * 0.8);
    items.sort((a, b) => b.D - a.D).forEach((v) => v.f()); drawEmbers(g, e); for (const b of [...beasts].sort((a, c) => c.D - a.D)) plate(g, e, b);
    mine.push(performance.now() - m0); if (mine.length > 240) mine.shift();
  }

  /* ---- the play ---- */
  function key(ch) {
    if (!target || target.state === "flee" || target.done >= target.word.length) target = beasts.filter((b) => b.state !== "flee" && b.done < b.word.length && b.word[b.done] === ch).sort((a, c) => a.D - c.D)[0] || null;
    if (!target || target.word[target.done] !== ch) return false;
    target.done++; leap = 1; glows.push({ at: t, x: fire.x, y: fire.y - 60 * S, r: 0, k: 0.3, rgb: [255, 214, 150] }); if (target.done >= target.word.length) { fling(target); target = null; } return true;
  }
  function step(dt) {
    t += dt; leap = Math.max(0, leap - dt * 3.2); for (const b of beasts) stepBeast(b, dt); beasts = beasts.filter((b) => !b.gone);
    if (!play) return;
    if (t > next && beasts.filter((b) => b.state !== "flee").length < 5) { spawn(KINDS[Math.floor(Math.random() * KINDS.length)]); next = t + 2.6 + Math.random() * 2.4; }
    if (t > hands && t > typeAt) { const b = target && target.state !== "flee" && target.done < target.word.length ? target : beasts.filter((v) => v.state !== "flee" && v.done < v.word.length && v.D < 1250).sort((a, c) => a.D - c.D)[0]; if (b) { target = b; key(b.word[b.done]); } typeAt = t + 0.16 + Math.random() * 0.12; }
  }
  function frame(dt) {
    if (!sc) return; const t0 = performance.now(); fire.k = burn * (0.92 + leap * 0.3);
    sc.draw(g, t, dt, { glows, u: h * 0.9, under: [sky] });
    costs.push(performance.now() - t0); if (costs.length > 240) costs.shift();
  }
  function size() {
    const bw = box.clientWidth, bh = box.clientHeight; if (!bw || !bh) return; w = bw; h = bh; res = Math.min(window.devicePixelRatio || 1, 2); for (const c of [sky, land]) { c.width = Math.round(w * res); c.height = Math.round(h * res); }
    sc = createScenery(clearing(camp), { w, h, dpr: res, hour: "night", season: "summer", reduced }); S = sc.S; const sg = sky.getContext("2d"); sg.setTransform(res, 0, 0, res, 0, 0); sc.sky(sg);
    const f = at(FIRE.X, FIRE.D); fire.x = w / 2 + f.x * S; fire.y = h + (f.y - 40 * f.s) * S;
    if (reduced || !play) still();
  }
  /* With motion off, or for a still: one picture, with the creatures placed. */
  function still() { t = 3; beasts = []; embers = []; sparks = []; bits = []; glows.length = 1; leap = 0; for (const [kind, X, D, done] of [["wolf", 420, 760, 2], ["fox", -800, 840, 0], ["boar", 360, 1210, 0], ["hedgehog", 560, 600, 3], ["toad", -700, 560, 1], ["moth", 900, 1100, 0]]) { spawn(kind, X, D); const b = beasts[beasts.length - 1]; b.done = done; b.dir = b.tx >= b.X ? 1 : -1; b.ph = 1; } target = beasts[0]; frame(0); frame(0); }
  let busy = false, seen = true, last = 0; new IntersectionObserver((v) => { seen = v[0].isIntersecting; go(); }).observe(box); new ResizeObserver(size).observe(box);
  function go() { if (busy || reduced || !play || !seen) return; busy = true; last = performance.now(); const f = (n) => { if (!seen || document.hidden) { busy = false; return; } const dt = Math.min(0.05, (n - last) / 1000) * (window.__ttGameRate || 1); last = n; step(dt); frame(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  document.addEventListener("visibilitychange", go);
  box.tabIndex = 0; box.addEventListener("keydown", (ev) => { if (ev.key.length !== 1 || ev.ctrlKey || ev.metaKey || ev.altKey) return; if (/[a-z]/i.test(ev.key)) { ev.preventDefault(); hands = t + 5; key(ev.key.toLowerCase()); } });
  size(); go();
  return { get state() { return { t, beasts: beasts.map((b) => ({ kind: b.kind, word: b.word, done: b.done, state: b.state, D: Math.round(b.D) })), score, w, h, S }; }, key, costs, mine, still, spawn, set burn(v) { burn = v; }, step: (dt) => { step(dt); frame(dt); } };
}
void rgb; void EDGE; void HZ;
