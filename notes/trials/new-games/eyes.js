/* Eyes Ahead: a new way to play Typing Race (plans/new-games.md, board 9).
   The night road. The words you have yet to reach are lit, and the word in
   your hand goes dark as you learn to read ahead of it. A trial, not site
   code. */
import { shell, stage, keys, board, sound, hook, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, stars, still, dark } from "./kit.js";

const TEXTS = [
  "the road runs out of town past the mill and the last lamp and then there is only the dark and the white line and what the lights can find a gate a hare a sign for a place you have never been and the hills come up slowly on the left like something waking the engine is warm the night is long and nobody is waiting so you let the miles go by one after another until the sky ahead begins to turn",
  "after the bridge the road bends down to the river and follows it for an hour the water shows now and then between the trees flat and pale under the moon a heron stands in the shallows and does not look up you pass a barn with one window lit and a dog that runs beside you to the end of its fence and then the fields open and the wind comes across them smelling of cut hay and rain",
  "the pass is closed in winter but tonight it is clear and the stars sit close on the ridge you climb in low gear past the snow poles and the stone hut where the road men sleep and at the top you stop and turn off the lights below you the valley holds a few small fires and the long thread of the river and far away one train goes by with all its windows bright",
];
const ui = shell({
  title: "Eyes Ahead",
  rule: "Only the road ahead is lit. Read the words before you reach them: after five clean words, the word in your hand goes dark.",
  paces: [15, 25, 40, 60, 80, 100, 120, 150], pace: 60,
  more: `<p class="small">A pacer, run by the page, drives a little under your pace.</p>`,
});
const WINDOW = 4, RISE = 5, MAXGAP = 3;
let S = null, round = 0;
function fresh() {
  const words = TEXTS[round++ % TEXTS.length].split(" ").slice(0, 56);
  S = { words, wi: 0, ci: 0, bad: false, lit: new Set(), gap: 0, top: 0, clean: 0, slips: [], slipWord: false, unseen: 0, t0: 0, t1: 0, keys: 0, wrong: 0, pace: ui.pace(), dist: 0, speed: 0, pulse: 0, shake: 0, upAt: -9, stop: null, pacer: 0 };
  hook.state = "play"; hook.info = S; draw();
}
const target = () => (S.ci < S.words[S.wi].length ? S.words[S.wi][S.ci] : " ");
hook.next = () => (S && hook.state === "play" ? S.words[S.wi].slice(S.ci) + (S.wi < S.words.length - 1 ? " " : "") : "");

function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter") ui.go(); return; }
  if (k === "Backspace" || k === "Enter") { S.bad = false; draw(); return; }
  if (!S.t0) { S.t0 = performance.now(); S.stop = sound.ground(55, 1.5, 0.03); }
  const want = target();
  if (k === want || k.toLowerCase() === want) return right(want);
  S.keys++; S.wrong++; S.bad = true; S.shake = 1;
  /* A slip lights the word again; two in five words bring the light nearer. */
  if (!S.slipWord) { S.slipWord = true; S.lit.add(S.wi); S.clean = 0; S.slips.push(S.wi); if (S.slips.filter((w) => w > S.wi - 5).length >= 2 && S.gap > 0) { S.gap--; S.slips = []; ui.say("The light comes nearer."); } }
  sound.tone(92, { dur: 0.16, type: "triangle", gain: 0.1, glide: 0.7 }); draw();
}
function right(k) {
  S.keys++; S.bad = false;
  if (k === " ") { next(); return; }
  S.ci++; S.pulse = 1; sound.tone(sound.step(S.ci + (S.wi % 3), 196), { dur: 0.09, gain: 0.05, type: "sine" });
  if (S.wi === S.words.length - 1 && S.ci === S.words[S.wi].length) { next(true); return; }
  draw();
}
function next(end = false) {
  const hidden = S.wi >= 0 && S.gap > 0 && !S.lit.has(S.wi);
  if (hidden && !S.slipWord) S.unseen++;
  if (!S.slipWord) { S.clean++; if (S.clean >= RISE && S.gap < MAXGAP) { S.gap++; S.top = Math.max(S.top, S.gap); S.clean = 0; S.upAt = performance.now(); sound.tone(sound.step(5, 196), { dur: 0.25, gain: 0.07 }); sound.tone(sound.step(7, 196), { dur: 0.35, gain: 0.07, at: 0.12 }); ui.say("The light reaches farther."); } }
  sound.noise({ dur: 0.07, f: 2600, q: 3, gain: 0.025 });
  S.slipWord = false; S.wi++; S.ci = 0;
  if (end || S.wi >= S.words.length) return finish();
  draw();
}
function finish() {
  S.t1 = performance.now(); hook.state = "end"; if (S.stop) S.stop();
  const min = (S.t1 - S.t0) / 60000, chars = S.words.join(" ").length, wpm = Math.round(chars / 5 / min), acc = Math.round((100 * (S.keys - S.wrong)) / S.keys);
  const pacerSecs = (chars / 5 / (S.pace * 0.9)) * 60, mine = (S.t1 - S.t0) / 1000, d = Math.abs(pacerSecs - mine).toFixed(1);
  [0, 2, 4, 7].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 0.9, gain: 0.06, at: i * 0.09 }));
  ui.line.innerHTML = "";
  ui.finish(`<p class="big">${S.unseen} words typed in the dark</p>
    <p>${wpm} wpm, ${acc}% right. The light reached ${S.top} ${S.top === 1 ? "word" : "words"} ahead.</p>
    <p class="small">${mine < pacerSecs ? `You came in ${d} seconds before the pacer.` : `The pacer came in ${d} seconds before you.`} The pacer is run by the page.</p>`);
}

/* The line: what is behind is done, what is in the dark is a bar of its
   length, and four words are lit. */
function draw() {
  const out = [], from = Math.max(0, S.wi - 3), to = Math.min(S.words.length, S.wi + S.gap + WINDOW + 2);
  const litFrom = S.wi + S.gap, litTo = litFrom + WINDOW;
  for (let i = from; i < to; i++) {
    const w = S.words[i];
    if (i < S.wi) { out.push(`<span class="done">${w}</span>`); continue; }
    const seen = (i >= litFrom && i < litTo) || S.lit.has(i);
    if (i === S.wi) {
      const a = w.slice(0, S.ci), b = w.slice(S.ci, S.ci + 1), c = w.slice(S.ci + 1);
      const rest = seen ? `<span class="cur${S.bad ? " bad" : ""}">${b || "&nbsp;"}</span>${c}` : `<span class="cur hid${S.bad ? " bad" : ""}">${b || "&nbsp;"}</span><span class="hid">${c}</span>`;
      out.push(`<span><span class="done">${a}</span>${rest}</span>`);
    } else out.push(seen ? `<span>${w}</span>` : `<span class="hid">${w}</span>`);
  }
  ui.line.innerHTML = out.join(" ") + `<span class="note">${S.gap === 0 ? "The word in hand is lit." : S.gap === 1 ? "The word in hand is dark." : `The light begins ${S.gap} words ahead.`}</span>`;
  ui.hud.textContent = `${S.wi} of ${S.words.length}`;
}

/* ---------- The night road, seen from behind the car.
   What is far stands still, and is painted once: the sky, the ranges, the
   valley with its town and river. What is near comes by: every thing at the
   roadside is painted once in the dark and once in the light of the lamps,
   and the second is laid over the first as far as the beam falls on it. */
const DUSK = {
  sky: [[0, "#131b45"], [0.3, "#30386f"], [0.52, "#69548a"], [0.7, "#b56a7f"], [0.84, "#ea9166"], [0.94, "#ffbd78"], [1, "#ffd99a"]],
  cloud: "#5a4a80", cloudLit: "#ff9f7c", far: "#8f6d96", farLit: "#d98f8c", mid: "#5d4c80", midLit: "#8f6288", hill: "#3d3a66", near: "#2a2b4c", mist: "#f3a682",
  ground: [[0, "#5b4c6b"], [0.12, "#3f3f58"], [0.5, "#2b3042"], [1, "#191d2b"]], field: "#6d5a62", hedge: "#262a42", river: "#ffc48c", riverLo: "#b9738a",
  wall: "#54466c", roof: "#352f55", road: [[0, "#8a6a78"], [0.14, "#4d4860"], [0.5, "#333447"], [1, "#24253a"]], line: "#cfc3c4", verge: "#4a4854", wire: "#1d1e36",
  leafLo: "#1b2236", leaf: "#263046", leafHi: "#3a4356", bark: "#211f30", wood: "#3a354a", stone: "#4a465e", stoneLo: "#322f48", cream: "#8d8596", red: "#4c2f42",
};
const NIGHT = {
  sky: [[0, "#050817"], [0.4, "#0b1330"], [0.75, "#172350"], [1, "#2c3c6c"]],
  cloud: "#16204a", cloudLit: "#3d4d84", far: "#25315f", farLit: "#3b4a80", mid: "#1a2449", midLit: "#26335f", hill: "#121a38", near: "#0c1229", mist: "#45578c",
  ground: [[0, "#1c2748"], [0.12, "#121a33"], [0.5, "#0b1122"], [1, "#060913"]], field: "#22305a", hedge: "#090e20", river: "#8296cc", riverLo: "#2f4176",
  wall: "#1a2346", roof: "#0e1530", road: [[0, "#2f3b62"], [0.14, "#1e263f"], [0.5, "#161b2d"], [1, "#0f1220"]], line: "#8f97b0", verge: "#18203a", wire: "#050814",
  leafLo: "#060b18", leaf: "#0c1326", leafHi: "#172038", bark: "#070a14", wood: "#151a2c", stone: "#1d2440", stoneLo: "#11172c", cream: "#565e7c", red: "#1d1628",
};
/* The same things in the light of the lamps. */
const LAMPS = { leafLo: "#2c3a24", leaf: "#4f6632", leafHi: "#93a050", bark: "#6a4c34", wood: "#b08d62", stone: "#a8977a", stoneLo: "#5d5040", cream: "#fdf3d8", red: "#a8452f" };
const LAMP = "#ffe7ad", FARP = 1.35, LOOP = 8.1;

const kept = {};
/* A picture painted once, and again when its key changes. */
function once(name, key, W, H, fn) {
  const k = Math.min(2, devicePixelRatio || 1), full = `${key}|${W}|${H}|${k}`; let o = kept[name];
  if (!o || o.key !== full) { const el = document.createElement("canvas"); el.width = Math.ceil(W * k); el.height = Math.ceil(H * k); const g = el.getContext("2d"); g.scale(k, k); fn(g); o = kept[name] = { key: full, el }; }
  return o.el;
}
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const disc = (c, k, x, y, rx, ry = rx) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
const box = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
const smooth = (seed) => { const r = rng(seed), v = Array.from({ length: 256 }, r); return (x) => { const i = Math.floor(x), f = ease(x - i); return lerp(v[i & 255], v[(i + 1) & 255], f); }; };

/* A range of mountains: a crest, the faces that look toward the last light
   (lx), and mist at its foot. */
function range(c, x1, base, amp, seed, wide, k, lit, mist, lx) {
  const n = smooth(seed), pts = [];
  for (let x = 0; x <= x1 + 4; x += 4) { let y = 0, a = 1, f = 1 / wide; for (let o = 0; o < 4; o++) { y += a * (o < 2 ? 1 - Math.abs(n(x * f + o * 40) * 2 - 1) : n(x * f + o * 40)); a *= 0.42; f *= 2.3; } pts.push([x, base - amp * (y / 1.6)]); }
  const g = c.createLinearGradient(0, base - amp, 0, base); g.addColorStop(0, k); g.addColorStop(0.55, mix(k, mist, 0.12)); g.addColorStop(1, mix(k, mist, 0.6));
  c.fillStyle = g; c.beginPath(); c.moveTo(0, base); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(x1 + 4, base); c.fill();
  if (!lit) return;
  const g2 = c.createLinearGradient(0, base - amp, 0, base - amp * 0.12); g2.addColorStop(0, lit); g2.addColorStop(1, alpha(lit, 0)); const r = rng(seed + 3);
  for (let i = 3; i < pts.length - 3; i++) {
    const [px, py] = pts[i]; if (!(py < pts[i - 1][1] && py <= pts[i + 1][1] && py < pts[i - 3][1] && py < pts[i + 3][1])) continue;
    const d = px < lx ? 1 : -1, face = [[px, py]]; let j = i; while (pts[j + d] && pts[j + d][1] >= pts[j][1] - 0.6) { j += d; face.push(pts[j]); }
    const [ex, ey] = pts[j], foot = Math.min(base, ey + amp * 0.3); face.push([lerp(px, ex, 0.75), foot]);
    for (const u of [0.72, 0.5, 0.3, 0.14]) face.push([px + (ex - px) * (0.05 + r() * 0.34) * (u + 0.2), lerp(py, foot, u)]);
    c.fillStyle = g2; c.beginPath(); face.forEach(([x, y], q) => (q ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  }
}
/* A bar of cloud, lit from under. */
function cloud(c, x, y, l, t, k, lit, seed) {
  const r = rng(seed); for (let i = 0; i < 7; i++) { const u = r() - 0.5, ll = l * (0.35 + r() * 0.4) * (1 - Math.abs(u)), yy = y + (r() - 0.5) * t * 1.7, xx = x + u * l; for (const [kk, dy, a] of [[lit, t * 0.2, 0.42], [k, 0, 0.5]]) { c.fillStyle = alpha(kk, a); c.beginPath(); c.moveTo(xx - ll, yy + dy); c.bezierCurveTo(xx - ll * 0.4, yy + dy - t * 0.7, xx + ll * 0.3, yy + dy - t * 0.8, xx + ll, yy + dy); c.bezierCurveTo(xx + ll * 0.3, yy + dy + t * 0.28, xx - ll * 0.4, yy + dy + t * 0.3, xx - ll, yy + dy); c.fill(); } }
}
function farOff(c, W, h, m, D, P) {
  const w = W - m * 2, hy = h * 0.44, X = (u) => m + u * w, r = rng(21), sunX = X(0.5);
  sky(c, W, h, P.sky, 0, hy + 2);
  if (D) {
    /* The band of the galaxy: soft light, a dark rift, and a dust of stars. */
    c.save(); c.translate(X(0.66), hy * 0.4); c.rotate(-0.62); const L = Math.hypot(w, hy) * 0.62;
    for (let i = 0; i < 26; i++) { const u = (r() - 0.5) * 2, q = hy * (0.12 + r() * 0.16); c.save(); c.translate(u * L, (r() - 0.5) * hy * 0.16); c.scale(2.4, 1); glow(c, 0, 0, q, r() < 0.35 ? "#c9a5d8" : "#9db4f0", 0.15 * (1 - Math.abs(u) * 0.4)); c.restore(); }
    for (let i = 0; i < 12; i++) { c.save(); c.translate((r() - 0.5) * 1.7 * L, (r() - 0.5) * hy * 0.05); c.scale(3.2, 1); glow(c, 0, 0, hy * (0.03 + r() * 0.05), "#0a1130", 0.5); c.restore(); }
    for (let i = 0; i < 800; i++) { const u = (r() - 0.5) * 2, v = (r() + r() + r() - 1.5) * hy * 0.24; c.fillStyle = `rgba(226,232,255,${0.15 + r() * 0.5})`; const s = 0.5 + r() * 0.8; c.fillRect(u * L, v, s, s); }
    c.restore();
  } else { c.save(); c.translate(sunX, hy); c.scale(1.9, 1); glow(c, 0, 0, hy * 0.8, "#ffd28c", 0.6); c.restore(); }
  stars(c, W, hy * (D ? 0.85 : 0.45), 11, D ? 170 : 46, D ? 0.95 : 0.65);
  /* A young moon, its lit side toward the sun that has gone down. */
  const mx = X(0.2), my = h * 0.12, mr = Math.max(11, h * 0.036); glow(c, mx, my, mr * 5, "#dfe4ff", D ? 0.28 : 0.2);
  c.save(); c.translate(mx, my); c.rotate(0.55); disc(c, alpha("#aeb6dc", 0.13), 0, 0, mr); c.fillStyle = "#fbf4de"; c.beginPath(); c.arc(0, 0, mr, -Math.PI / 2, Math.PI / 2); c.ellipse(0, 0, mr * 0.58, mr, 0, Math.PI / 2, -Math.PI / 2, true); c.fill(); c.restore();
  for (const [u, v, l, t, s] of [[0.12, 0.5, 0.3, 0.05, 1], [0.8, 0.36, 0.34, 0.055, 2], [0.42, 0.6, 0.26, 0.035, 3], [0.94, 0.62, 0.26, 0.04, 4], [0.62, 0.24, 0.2, 0.03, 6], [0.02, 0.3, 0.2, 0.03, 8]]) cloud(c, X(u), hy * v, Math.max(w, h) * l * 0.62, hy * t * 1.5, P.cloud, P.cloudLit, s * 7);
  /* Three ranges, each nearer one darker, and the hills that hold the valley. */
  const u = Math.max(w, h * 1.1);
  range(c, W, hy + 3, h * 0.215, 5, u * 0.2, P.far, P.farLit, P.mist, sunX);
  sky(c, W, h, [[0, alpha(P.mist, 0)], [1, alpha(P.mist, D ? 0.3 : 0.42)]], hy - h * 0.09, hy + 2);
  range(c, W, hy + 3, h * 0.135, 28, u * 0.15, P.mid, P.midLit, P.mist, sunX);
  sky(c, W, h, [[0, alpha(P.mist, 0)], [1, alpha(P.mist, D ? 0.26 : 0.36)]], hy - h * 0.05, hy + 2);
  const nh = smooth(64); c.fillStyle = P.hill; c.beginPath(); c.moveTo(0, hy + 4); for (let x = 0; x <= W + 5; x += 5) { const d = clamp(Math.abs(x - sunX) / (w * 0.5) - 0.06); c.lineTo(x, hy + 2 - h * (0.008 + d * 0.07 * (0.55 + nh(x / u * 7) * 0.8))); } c.lineTo(W, hy + 4); c.fill();
  /* Woods along the hills' feet. */
  c.fillStyle = P.near; for (let x = 0; x < W; x += h * 0.007) { const d = clamp(Math.abs(x - sunX) / (w * 0.45)), k = nh(x / u * 16 + 9), s = h * (0.006 + 0.03 * d * k); c.beginPath(); if (r() < 0.6) { c.moveTo(x - s * 0.34, hy + 4); c.lineTo(x, hy - s); c.lineTo(x + s * 0.34, hy + 4); } else c.ellipse(x, hy + 2 - s * 0.35, s * 0.42, s * 0.5, 0, 0, TAU); c.fill(); }
  /* The ground, its fields, and their hedges. */
  sky(c, W, h, P.ground, hy + 1, h);
  const G = (v) => hy + v * h; for (let i = 0; i < 22; i++) { const v = 0.006 + r() * r() * 0.12, x = r() * W, l = w * (0.06 + v * 1.6), t = h * (0.003 + v * 0.13); poly(c, alpha(r() < 0.6 ? P.field : P.hedge, 0.4), [[x, G(v)], [x + l, G(v)], [x + l * 1.25, G(v) + t], [x - l * 0.2, G(v) + t]]); }
  for (let i = 0; i < 15; i++) { const v = 0.008 + r() * 0.085, x = r() * W, l = w * (0.03 + v); c.fillStyle = alpha(P.hedge, 0.85); for (let q = 0; q < 9; q++) { c.beginPath(); c.ellipse(x + q * l * 0.11, G(v), l * 0.075, h * (0.0025 + v * 0.07) * (0.7 + r() * 0.7), 0, 0, TAU); c.fill(); } }
  /* The river, which holds the sky's light longer than the land does. */
  const riv = [[0.6, 0.012, 0.0015], [0.7, 0.017, 0.0028], [0.86, 0.022, 0.0042], [0.93, 0.031, 0.006], [0.82, 0.041, 0.008], [0.72, 0.052, 0.0105], [0.8, 0.067, 0.014], [0.95, 0.08, 0.017], [1.3, 0.092, 0.021]], at = (q) => { const i = Math.min(riv.length - 2, Math.floor(q)), f = q - i, p = [riv[Math.max(0, i - 1)], riv[i], riv[i + 1], riv[Math.min(riv.length - 1, i + 2)]]; return [0, 1, 2].map((d) => 0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * f + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * f * f + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * f * f * f)); };
  const bank = (e, dy) => { c.beginPath(); for (let q = 0; q <= 8; q += 0.1) { const [x, v, t] = at(q); c.lineTo(X(x), G(v - t * e) + dy); } for (let q = 8; q >= 0; q -= 0.1) { const [x, v, t] = at(q); c.lineTo(X(x), G(v + t * e) + dy); } c.closePath(); };
  c.fillStyle = alpha(P.hedge, 0.8); bank(1.35, -1); c.fill(); const rg = c.createLinearGradient(0, G(0.01), 0, G(0.1)); rg.addColorStop(0, P.river); rg.addColorStop(1, P.riverLo); c.fillStyle = rg; bank(1, 0); c.fill();
  /* The town at the bend, with its church and its lit windows. */
  const tx = X(0.79), ty = G(0.016), hs = h * 0.021; glow(c, tx, ty - hs, h * 0.2, "#ffc070", D ? 0.34 : 0.26);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 11 - row; i++) { const s = hs * (0.8 + r() * 0.45), x = tx + (i - 5 + row * 0.5 + r() * 0.4) * hs * 1.08, y = ty - (2 - row) * hs * 0.45; box(c, mix(P.wall, P.hill, 0.35 - row * 0.15), x, y - s * 0.62, s, s * 0.66); poly(c, mix(P.roof, P.hill, 0.3 - row * 0.12), [[x - 1, y - s * 0.6], [x + s * 0.22, y - s * 1.08], [x + s * 0.8, y - s * 1.08], [x + s + 1, y - s * 0.6]]); for (let q = 0; q < 3; q++) if (r() < 0.62) box(c, r() < 0.8 ? "#ffd58a" : "#ffb765", x + s * (0.14 + q * 0.28), y - s * (r() < 0.5 ? 0.48 : 0.3), Math.max(1.2, s * 0.13), Math.max(1.4, s * 0.17)); }
  const cx = tx - hs * 1.1, cy = ty - hs * 0.7; box(c, P.wall, cx, cy - hs * 1.9, hs * 0.72, hs * 2); poly(c, P.roof, [[cx - 1, cy - hs * 1.88], [cx + hs * 0.36, cy - hs * 3.9], [cx + hs * 0.72 + 1, cy - hs * 1.88]]); box(c, "#ffdf9c", cx + hs * 0.24, cy - hs * 1.6, hs * 0.24, hs * 0.42);
  for (let i = 0; i < 13; i++) { const x = tx + (r() - 0.45) * hs * 10; box(c, alpha("#ffd58a", 0.5), x, G(0.021 + r() * 0.005), 1.4, h * (0.004 + r() * 0.006)); }
  for (const [a, v] of [[0.1, 0.03], [0.34, 0.014], [0.95, 0.055]]) { glow(c, X(a), G(v) - 3, h * 0.03, "#ffc070", 0.4); box(c, P.roof, X(a) - h * 0.012, G(v) - h * 0.013, h * 0.024, h * 0.015); poly(c, P.roof, [[X(a) - h * 0.015, G(v) - h * 0.012], [X(a), G(v) - h * 0.024], [X(a) + h * 0.015, G(v) - h * 0.012]]); box(c, "#ffdf9c", X(a) - 1.4, G(v) - h * 0.009, 2.8, 3); }
  sky(c, W, h, [[0, alpha(P.mist, 0)], [0.4, alpha(P.mist, D ? 0.16 : 0.24)], [1, alpha(P.mist, 0)]], hy - h * 0.03, hy + h * 0.06);
}

/* ---------- Things at the roadside. Each stands on (0, 0), one unit high,
   with the road to its right. K is its colors: the hour's, or the lamps'. */
const clump = (c, k, x, y, r, seed) => { const q = rng(seed); c.fillStyle = k; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + q(), d = r * 0.66, s = r * (0.36 + q() * 0.14), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.86; c.moveTo(px + s, py); c.arc(px, py, s, 0, TAU); } c.moveTo(x + r * 0.7, y); c.arc(x, y, r * 0.7, 0, TAU); c.fill(); };
const crown = (c, K, list, seed) => { list.forEach(([x, y, r], i) => clump(c, K.leafLo, x, y + r * 0.12, r * 1.06, seed + i)); list.forEach(([x, y, r], i) => clump(c, K.leaf, x + r * 0.08, y - r * 0.06, r * 0.86, seed + 20 + i)); list.forEach(([x, y, r], i) => clump(c, mix(K.leaf, K.leafHi, 0.6), x + r * 0.24, y - r * 0.12, r * 0.54, seed + 40 + i)); list.forEach(([x, y, r], i) => clump(c, K.leafHi, x + r * 0.42, y - r * 0.12, r * 0.27, seed + 60 + i)); };
const trunk = (c, K, w0, top, lean = 0) => { c.fillStyle = K.bark; c.beginPath(); c.moveTo(-w0 * 1.5, 0); c.quadraticCurveTo(-w0 * 0.7, -top * 0.2, -w0 * 0.5 + lean, -top); c.lineTo(w0 * 0.5 + lean, -top); c.quadraticCurveTo(w0 * 0.7, -top * 0.2, w0 * 1.5, 0); c.fill(); c.fillStyle = mix(K.bark, K.leafHi, 0.3); c.beginPath(); c.moveTo(w0 * 0.5, 0); c.quadraticCurveTo(w0 * 0.3, -top * 0.2, w0 * 0.2 + lean, -top); c.lineTo(w0 * 0.5 + lean, -top); c.quadraticCurveTo(w0 * 0.7, -top * 0.2, w0 * 1.5, 0); c.fill(); };
const MADE = {
  fir: { w: 0.7, d(c, K) { trunk(c, K, 0.022, 0.4); const r = rng(8); for (let i = 0; i < 11; i++) { const u = i / 10, y = -0.1 - u * 0.78, ww = 0.31 * Math.pow(1 - u, 0.8) + 0.03, tall = 0.17 - u * 0.05, n = 5; for (const [k, a, b] of [[K.leafLo, -1, 1], [K.leaf, -0.35, 1], [K.leafHi, 0.42, 1]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, y - tall); for (let q = n; q >= 0; q--) { const v = lerp(a, b, q / n); c.lineTo(v * ww, y + Math.abs(v) * 0.035 + (r() - 0.5) * 0.02); if (q) c.lineTo((v - (b - a) / n / 2) * ww, y - 0.03 - r() * 0.012); } c.closePath(); c.fill(); } } } },
  oak: { w: 1.1, d(c, K) { trunk(c, K, 0.042, 0.46); c.strokeStyle = K.bark; c.lineWidth = 0.034; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -0.34); c.quadraticCurveTo(-0.12, -0.42, -0.24, -0.52); c.moveTo(0, -0.36); c.quadraticCurveTo(0.12, -0.44, 0.24, -0.52); c.stroke(); crown(c, K, [[-0.3, -0.52, 0.17], [0.31, -0.5, 0.16], [-0.2, -0.7, 0.18], [0.2, -0.68, 0.18], [0, -0.55, 0.19], [0, -0.82, 0.165]], 5); } },
  poplar: { w: 0.4, d(c, K) { trunk(c, K, 0.02, 0.3); crown(c, K, [[0, -0.24, 0.085], [-0.03, -0.36, 0.11], [0.03, -0.48, 0.115], [-0.02, -0.61, 0.11], [0.015, -0.74, 0.095], [0, -0.86, 0.07], [0, -0.94, 0.045]], 31); } },
  birch: { w: 0.8, d(c, K) { for (const [x, l, t] of [[-0.03, -0.07, 0.72], [0.04, 0.09, 0.62]]) { c.strokeStyle = K.cream; c.lineWidth = 0.026; c.lineCap = "round"; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + l * 0.2, -t * 0.5, x + l, -t); c.stroke(); for (let i = 1; i < 8; i++) { const u = i / 8, px = x + l * u * u * 0.8 + l * u * 0.2; box(c, K.leafLo, px - 0.013, -t * u, i % 2 ? 0.014 : 0.02, 0.008); } } crown(c, K, [[-0.19, -0.58, 0.1], [0.2, -0.52, 0.11], [-0.08, -0.74, 0.12], [0.13, -0.7, 0.11], [0, -0.87, 0.1], [-0.25, -0.44, 0.07], [0.27, -0.38, 0.065]], 77); } },
  bush: { w: 2.2, d(c, K) { crown(c, K, [[-0.55, -0.26, 0.3], [0.55, -0.25, 0.28], [-0.12, -0.42, 0.4], [0.28, -0.4, 0.34], [-0.75, -0.12, 0.17], [0.8, -0.12, 0.16]], 91); } },
  grass: { w: 1.5, d(c, K) { const r = rng(12); for (let i = 0; i < 19; i++) { const x = (r() - 0.5) * 0.7, l = (r() - 0.5) * 0.8 + x * 0.5, hh = 0.45 + r() * 0.5, b = 0.045; c.fillStyle = [K.leafLo, K.leaf, K.leafHi][Math.floor(i / 8)]; c.beginPath(); c.moveTo(x - b, 0); c.quadraticCurveTo(x + l * 0.2 - b * 0.6, -hh * 0.6, x + l * 0.8, -hh); c.quadraticCurveTo(x + l * 0.2 + b, -hh * 0.55, x + b, 0); c.fill(); } } },
  flower: { w: 1.5, d(c, K) { MADE.grass.d(c, K); const r = rng(4); for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 1.1, y = -0.62 - r() * 0.3; c.strokeStyle = K.leaf; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x * 0.3, 0); c.quadraticCurveTo(x * 0.5, y * 0.7, x, y); c.stroke(); for (let q = 0; q < 5; q++) disc(c, K.cream, x + Math.cos(q * 1.257) * 0.045, y + Math.sin(q * 1.257) * 0.04, 0.032); } } },
  post: { w: 0.4, d(c, K) { box(c, mix(K.cream, "#000000", 0.25), -0.055, -1, 0.11, 1); box(c, K.cream, -0.015, -1, 0.07, 1); box(c, K.leafLo, -0.055, -0.88, 0.11, 0.2); } },
  pole: { w: 0.36, d(c, K) { box(c, K.bark, -0.013, -1, 0.026, 1); box(c, mix(K.bark, K.wood, 0.6), 0.002, -1, 0.011, 1); box(c, K.bark, -0.13, -0.93, 0.26, 0.018); box(c, K.bark, -0.09, -0.85, 0.18, 0.015); for (const x of [-0.115, -0.06, 0.06, 0.115]) box(c, K.cream, x - 0.006, -0.952, 0.012, 0.024); } },
  sign: { w: 0.8, d(c, K, lit) { box(c, mix(K.cream, "#000000", 0.4), -0.022, -0.62, 0.044, 0.62); c.save(); c.translate(0, -0.7); c.rotate(Math.PI / 4); const k = lit ? "#f5c044" : mix("#d9a53a", K.leafLo, 0.62); c.fillStyle = mix(k, "#000000", 0.7); c.beginPath(); c.roundRect(-0.21, -0.21, 0.42, 0.42, 0.04); c.fill(); c.fillStyle = k; c.beginPath(); c.roundRect(-0.19, -0.19, 0.38, 0.38, 0.03); c.fill(); c.restore(); c.strokeStyle = "#14161a"; c.lineWidth = 0.045; c.lineCap = "butt"; c.beginPath(); c.moveTo(-0.05, -0.56); c.bezierCurveTo(-0.05, -0.7, 0.05, -0.66, 0.05, -0.78); c.stroke(); poly(c, "#14161a", [[-0.02, -0.77], [0.12, -0.77], [0.05, -0.86]]); } },
  barn: { w: 1.9, d(c, K, lit) {
    const wall = K.red, lo = mix(wall, "#000000", 0.3), trim = mix(K.cream, wall, 0.25), roof = mix(K.stoneLo, "#000000", 0.2);
    poly(c, lo, [[-0.86, 0], [-0.86, -0.42], [-0.1, -0.42], [-0.1, 0]]); for (let i = 1; i < 12; i++) box(c, alpha("#000000", 0.16), -0.86 + i * 0.063, -0.42, 0.007, 0.42);
    poly(c, roof, [[-0.93, -0.4], [-0.84, -0.7], [-0.62, -0.95], [0.32, -0.95], [0.1, -0.7], [-0.02, -0.4]]); for (let i = 1; i < 5; i++) box(c, alpha("#ffffff", 0.05), -0.9 + i * 0.05, -0.4 - i * 0.12, 0.96, 0.008);
    poly(c, wall, [[-0.1, 0], [-0.1, -0.42], [0.02, -0.7], [0.32, -0.93], [0.62, -0.7], [0.74, -0.42], [0.74, 0]]); for (let i = 1; i < 13; i++) box(c, alpha("#000000", 0.14), -0.1 + i * 0.0646, -0.44, 0.007, 0.44);
    c.strokeStyle = trim; c.lineWidth = 0.022; c.lineJoin = "round"; c.beginPath(); c.moveTo(-0.14, -0.4); c.lineTo(0, -0.71); c.lineTo(0.32, -0.95); c.lineTo(0.64, -0.71); c.lineTo(0.78, -0.4); c.stroke();
    box(c, lo, 0.16, -0.36, 0.32, 0.36); c.lineWidth = 0.016; c.strokeRect(0.16, -0.36, 0.16, 0.36); c.strokeRect(0.32, -0.36, 0.16, 0.36); c.beginPath(); c.moveTo(0.16, 0); c.lineTo(0.32, -0.36); c.lineTo(0.48, 0); c.stroke();
    if (!lit) glow(c, 0.32, -0.6, 0.3, "#ffc060", 0.5); box(c, "#ffd887", 0.25, -0.68, 0.14, 0.15); box(c, lo, 0.315, -0.68, 0.012, 0.15); box(c, lo, 0.25, -0.61, 0.14, 0.012); } },
  hare: { w: 1, d(c, K, lit) { const f = lit ? "#a98558" : K.leafHi, b = lit ? "#6f5233" : K.leafLo; disc(c, b, -0.1, -0.24, 0.24, 0.25); disc(c, f, -0.05, -0.28, 0.19, 0.24); disc(c, b, -0.3, -0.12, 0.08); disc(c, f, 0.08, -0.55, 0.13, 0.12); c.save(); c.translate(0.02, -0.62); for (const a of [-0.28, 0.06]) { c.save(); c.rotate(a); disc(c, f, 0, -0.17, 0.045, 0.19); disc(c, b, 0.01, -0.16, 0.02, 0.13); c.restore(); } c.restore(); box(c, f, 0.02, -0.26, 0.07, 0.26); disc(c, lit ? "#fff4c8" : b, 0.13, -0.57, 0.028); } },
};
/* Small things are kept small, so that laying down many of them stays quick. */
const SMALL = new Set(["grass", "flower", "post", "hare"]);
function made(name, lit, D, P) { const m = MADE[name], H = SMALL.has(name) ? 80 : 340, W = H * (m.w + 0.1); return once(name + lit, D, Math.ceil(W), H * 1.06, (c) => { c.translate(W / 2, H * 1.04); c.scale(H, H); m.d(c, lit ? LAMPS : P, lit); }); }
/* What stands along the road, and where: p is how far along, o how far out,
   in halves of the road. It comes round again after LOOP. */
const ALONG = (() => {
  const r = rng(40), l = [], add = (kind, p, o, hh) => l.push({ kind, p: ((p % LOOP) + LOOP) % LOOP, o, hh });
  const clear = (p, side) => [[1.9, 1], [6.35, -1]].some(([q, s]) => s === side && Math.abs(p - q) < 0.24) || Math.abs(p - 4.5) < 0.12;
  for (let i = 0; i < 81; i++) { const s = i % 2 ? 1 : -1; if (i % 2 === 0 || i % 4 === 1) add("post", i * 0.1, s * 1.09, 0.062); }
  for (let i = 0; i < 125; i++) { const p = r() * LOOP, s = r() < 0.5 ? -1 : 1, wood = Math.sin(p * 1.55 + s) > 0.1; if (clear(p, s)) continue; const k = wood ? (r() < 0.62 ? "fir" : "oak") : ["oak", "poplar", "birch", "bush", "birch"][Math.floor(r() * 5)]; add(k, p, s * (k === "bush" ? 1.5 + r() * 1.3 : 1.75 + r() * 2.2), k === "bush" ? 0.1 + r() * 0.07 : (k === "poplar" ? 0.72 : k === "fir" ? 0.62 : 0.5) * (0.8 + r() * 0.4)); }
  for (let i = 0; i < 460; i++) { const o = 1.13 + r() * r() * 1.3; add(r() < 0.14 ? "flower" : "grass", r() * LOOP, (r() < 0.5 ? -1 : 1) * o, 0.03 + r() * 0.04); }
  for (let i = 0; i < 18; i++) add("pole", i * 0.45, -1.62, 0.74);
  add("sign", 1.05, 1.24, 0.3); add("sign", 3.7, 1.24, 0.3); add("sign", 5.7, -1.24, 0.3); add("barn", 1.9, 2.75, 0.56); add("barn", 6.35, -2.9, 0.56); add("hare", 0.72, 1.2, 0.085); add("hare", 3.2, -1.2, 0.085); add("hare", 7.1, 1.2, 0.085); add("arch", 4.5, 0, 1);
  for (const [a, b, s] of [[1.4, 2.6, 1], [0, 0.75, -1], [2.7, 3.5, -1], [5, 5.6, 1], [5.95, 7, -1]]) for (let p = a; p < b; p += 0.075) l.push({ kind: "fence", p, o: s * 1.42, hh: 0.095 });
  return l;
})();

function paint(c, w, h, t, dt) {
  const D = dark(), mv = !still(), hy = h * 0.44, vx = w * 0.5 + (mv ? Math.sin(t * 0.13) * w * 0.03 : 0), P = D ? NIGHT : DUSK;
  if (S && hook.state === "play" && S.t0) {
    const el = (performance.now() - S.t0) / 60000, want = S.keys ? (S.keys - S.wrong) / 5 / Math.max(el, 0.02) : 0;
    S.speed = lerp(S.speed, clamp(want / 120, 0.08, 1.4), dt * 1.5); S.dist += S.speed * dt * (mv ? 1 : 0); S.pulse = Math.max(0, S.pulse - dt * 6); S.shake = Math.max(0, S.shake - dt * 4);
    S.pacer = (el * S.pace * 0.9 * 5) / S.words.join(" ").length;
  }
  const dist = S ? S.dist : mv ? t * 0.2 : 0.2, gap = S ? S.gap : 1, m = Math.ceil(w * 0.04);
  c.drawImage(once("far", D, w + m * 2, h, (g) => farOff(g, w + m * 2, h, m, D, P)), vx - w * 0.5 - m, 0, w + m * 2, h);
  small(c, w, h, hy, vx, t, mv, D, P);
  /* The road: z is 0 at the horizon and 1 at the car. */
  const yz = (z) => hy + (h - hy) * Math.pow(z, 1.7), half = (z) => lerp(w * 0.012, w * 0.46, Math.pow(z, 1.7)), cx = (z) => lerp(vx, w * 0.5, Math.pow(z, 1.2));
  const strip = (a, b, z0 = 0, z1 = 1) => { c.beginPath(); for (let i = 0; i <= 14; i++) { const z = lerp(z0, z1, i / 14); c.lineTo(cx(z) + a * half(z), yz(z)); } for (let i = 14; i >= 0; i--) { const z = lerp(z0, z1, i / 14); c.lineTo(cx(z) + b * half(z), yz(z)); } c.closePath(); };
  /* Furrows, the verge, and the road with the sky's light on it. */
  c.strokeStyle = alpha(P.field, D ? 0.3 : 0.24); c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 11; i++) for (const s of [-1, 1]) { const o = s * (1.9 + i * 0.62); c.moveTo(cx(0.2) + o * half(0.2), yz(0.2)); c.quadraticCurveTo(cx(0.55) + o * half(0.55), yz(0.55), cx(1) + o * half(1), h); } c.stroke();
  c.fillStyle = alpha(P.verge, 0.75); strip(-1.2, 1.2); c.fill();
  const rg = c.createLinearGradient(0, hy, 0, h); for (const [p, k] of P.road) rg.addColorStop(p, k); c.fillStyle = rg; strip(-1, 1); c.fill();
  c.fillStyle = alpha("#000000", 0.1); strip(-0.68, -0.3); c.fill(); strip(0.3, 0.68); c.fill();
  /* The beam: it reaches as far as the player reads. */
  const goal = lerp(0.5, 0.06, clamp((gap + 1) / (MAXGAP + 1))), up = S ? clamp(1 - (performance.now() - S.upAt) / 900) : 0;
  reach = mv ? lerp(reach, goal, 1 - Math.exp(-dt * 5)) : goal;
  const bg = c.createLinearGradient(0, yz(0.98), 0, yz(reach)), Q = 9; for (const [p, a] of [[0, 0.1], [0.5, 0.074], [0.86, 0.046], [1, 0]]) bg.addColorStop(p, alpha(LAMP, a + (p < 1 ? up * 0.025 : 0))); c.fillStyle = bg;
  for (let q = 0; q < Q; q++) { const a = lerp(0.1, 0.3, q / Q), b = lerp(0.35, 2.3, q / Q); c.beginPath(); for (const s of [-1, 1]) for (let i = 0; i <= 14; i++) { const u = Math.pow((s < 0 ? i : 14 - i) / 14, 1.7), z = lerp(0.98, reach, u); c.lineTo(cx(z) + s * half(z) * lerp(a, b, Math.pow(u, 0.62)), yz(z)); } c.fill(); }
  const lit = (z, o) => { const u = clamp((z - reach) / (1 - reach)), wide = lerp(2.5, 1.0, u); return ease(clamp((z - reach) / (0.05 + reach * 0.3))) * clamp(1 - (Math.abs(o) - wide) / 1.3) * clamp((1.12 - z) / 0.25) * (0.8 + up * 0.2); };
  /* Mended patches, the lines, and what comes toward the car. */
  for (let i = 0; i < 7; i++) { const z0 = (i * 0.193 + dist * 0.5) % FARP; if (z0 > 1) continue; const o = [-0.5, 0.3, -0.15, 0.55, 0.1, -0.7, 0.42][i]; c.fillStyle = alpha("#000000", 0.13); strip(o - 0.12, o + 0.14, z0, Math.min(1, z0 + 0.05)); c.fill(); }
  for (const s of [-1, 1]) { c.fillStyle = alpha(P.line, D ? 0.5 : 0.6); strip(s * 0.925, s * 0.945); c.fill(); c.fillStyle = alpha("#fff3cf", 0.75); strip(s * 0.925, s * 0.945, reach + 0.03, 0.98); c.fill(); }
  for (let i = 0; i < 16; i++) {
    const z0 = (i / 16 + dist * 0.5) % 1, z1 = Math.min(1, z0 + 0.035 + z0 * 0.03), a = clamp(z0 * 5), on = lit(z0, 0);
    c.fillStyle = alpha(mix(P.line, "#fff6da", on), a * (0.5 + 0.45 * on)); strip(-0.022, 0.022, z0, z1); c.fill();
  }
  const near = []; for (const n of ALONG) { const far = (((n.p - dist * 0.5) % LOOP) + LOOP) % LOOP; if (far < FARP - 0.05) near.push({ n, z: FARP - far }); }
  near.sort((a, b) => a.z - b.z);
  const lead = S && S.t0 && hook.state === "play" && S.words[S.wi] ? S.pacer - (S.wi + S.ci / Math.max(1, S.words[S.wi].length)) / S.words.length : 0, pz = clamp(0.8 - lead * 6, 0.12, 0.8); let ahead = lead > 0.004;
  const pacer = () => { ahead = false; const s = Math.pow(pz, 1.7), x = cx(pz) + half(pz) * 0.4, y = yz(pz), cs = w * 0.2 * s + 5; for (const d of [-1, 1]) { c.fillStyle = alpha("#ff4a36", 0.13); c.beginPath(); c.ellipse(x + d * cs * 0.4, y + cs * 0.12, cs * 0.09, cs * 0.2, 0, 0, TAU); c.fill(); } car(c, x, y, cs, mix(D ? "#4a5268" : "#666c80", "#aab3c0", lit(pz, 0.4)), false); };
  for (const { n, z } of near) {
    if (ahead && z > pz) pacer();
    if (z < 0.05) continue; const s = Math.pow(z, 1.7), side = n.o < 0 ? -1 : 1, x = cx(z) + n.o * half(z), y = yz(z), H = n.hh * h * s, L = lit(z, n.o);
    if (n.kind === "arch") { arch(c, z, L, cx, half, yz, w, h, P); continue; }
    if (n.kind === "fence") {
      const z2 = Math.min(FARP, z + 0.075), x2 = cx(z2) + n.o * half(z2), y2 = yz(z2), H2 = n.hh * h * Math.pow(z2, 1.7), k = mix(P.wood, LAMPS.wood, L); if (Math.min(x, x2) > w || Math.max(x, x2) < 0) continue;
      for (const v of [0.42, 0.82]) { poly(c, k, [[x, y - H * v], [x2, y2 - H2 * v], [x2, y2 - H2 * (v - 0.13)], [x, y - H * (v - 0.13)]]); }
      const pw = Math.max(1, H * 0.13); box(c, mix(k, "#000000", 0.3), x - pw / 2, y - H, pw, H); box(c, k, x - (side > 0 ? pw / 2 : 0), y - H, pw / 2, H); continue;
    }
    if (n.kind === "pole") { const z2 = z + 0.45, u = Math.pow(z2, 1.7), x2 = cx(z2) + n.o * half(z2), y2 = yz(z2) - n.hh * h * u * 0.94, y1 = y - H * 0.94; c.strokeStyle = P.wire; c.lineWidth = Math.min(1.6, 0.5 + s * 2); c.beginPath(); for (const d of [-0.115, 0.115]) { c.moveTo(x + d * H, y1); c.quadraticCurveTo(lerp(x, x2, 0.42), lerp(y1, y2, 0.42) + h * 0.12 * u * 0.5, x2 + d * n.hh * h * u, y2); } c.stroke(); }
    const W = H * (MADE[n.kind].w + 0.1); if (x - W / 2 > w || x + W / 2 < 0 || H < 1.2) continue;
    if (H > h * 0.05) { c.fillStyle = alpha("#000000", 0.2); c.beginPath(); c.ellipse(x + side * H * 0.05, y, Math.min(W * 0.4, H * 0.3), H * 0.03, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(x, y); if (side > 0 && n.kind !== "sign") c.scale(-1, 1); c.globalAlpha = clamp((z - 0.05) * 14); c.drawImage(made(n.kind, 0, D, P), -W / 2, -H * 1.04, W, H * 1.06);
    if (L > 0.02) { c.globalAlpha = L; c.drawImage(made(n.kind, 1, D, P), -W / 2, -H * 1.04, W, H * 1.06); } c.restore();
    if (n.kind === "post") { const k = L > 0.12; disc(c, k ? "#ff9a4a" : "#7a3b22", x, y - H * 0.78, Math.max(0.8, H * 0.05), Math.max(1, H * 0.08)); if (k) glow(c, x, y - H * 0.78, H * 0.45 + 3, "#ff9a4d", 0.6 * L); }
  }
  if (ahead) pacer();
  /* The corners fall away from the light. */
  const v = c.createRadialGradient(w * 0.5, h * 0.6, h * 0.3, w * 0.5, h * 0.55, Math.max(w, h) * 0.72); v.addColorStop(0, alpha("#05060f", 0)); v.addColorStop(1, alpha("#05060f", D ? 0.55 : 0.4)); c.fillStyle = v; c.fillRect(0, 0, w, h);
  /* Our car, with the gorilla at the wheel. */
  const cw = Math.min(w * 0.42, h * 0.42), bob = mv ? Math.sin(t * 9) * 0.6 * (S ? S.speed : 0.3) : 0, sh = S && mv ? Math.sin(t * 60) * 3 * S.shake : 0, pulse = S ? S.pulse : 0;
  car(c, w * 0.5 + sh, h - cw * 0.03 + bob, cw, "#c8452c", true, pulse, D, mv ? t : 0);
}
let reach = 0.3;
/* What lives in the distance: stars that turn, a mill, and the night train. */
function small(c, w, h, hy, vx, t, mv, D, P) {
  const ox = vx - w * 0.5, T = mv ? t : 3, r = rng(90);
  for (let i = 0; i < (D ? 16 : 6); i++) { const x = r() * w + ox, y = r() * hy * (D ? 0.6 : 0.3), a = 0.35 + 0.35 * Math.sin(T * (0.4 + r() * 0.6) + i * 2); c.fillStyle = `rgba(255,250,235,${a})`; c.fillRect(x - 2.6, y - 0.5, 5.2, 1); c.fillRect(x - 0.5, y - 2.6, 1, 5.2); }
  const x = ox + w * 0.27, y = hy - h * 0.012, s = h * 0.06; poly(c, P.near, [[x - s * 0.2, y + s * 0.3], [x - s * 0.12, y - s * 0.62], [x + s * 0.12, y - s * 0.62], [x + s * 0.2, y + s * 0.3]]); poly(c, P.near, [[x - s * 0.15, y - s * 0.6], [x, y - s * 0.84], [x + s * 0.15, y - s * 0.6]]); box(c, "#ffd58a", x - s * 0.04, y - s * 0.3, s * 0.08, s * 0.11);
  c.save(); c.translate(x, y - s * 0.6); c.rotate(T * 0.35); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); box(c, P.near, -0.6, 0, 1.2, s * 0.62); c.fillStyle = alpha(P.near, 0.75); c.fillRect(0, s * 0.14, s * 0.11, s * 0.47); } c.restore();
  const u = ((T * 0.018) % 1.6) - 0.25, n = 9, cw = h * 0.026; if (u < 1.2) for (let i = 0; i < n; i++) { const tx = ox + w * (1 - u) + i * cw * 1.06; if (Math.abs(tx - vx) < w * 0.014) continue; box(c, P.roof, tx, hy - h * 0.004, cw, h * 0.0095); if (i) for (let q = 0; q < 4; q++) box(c, "#ffdc96", tx + cw * (0.1 + q * 0.23), hy - h * 0.0015, cw * 0.13, Math.max(1.3, h * 0.0035)); else box(c, "#fff3cf", tx - 2, hy, 2, 2); }
}
/* A stone bridge that carries the line over the road. */
function arch(c, z, L, cx, half, yz, w, h, P) {
  const s = Math.pow(z, 1.7), x = cx(z), y = yz(z), hw = half(z), H = h * s, k = mix(P.stone, LAMPS.stone, L), lo = mix(P.stoneLo, LAMPS.stoneLo, L * 0.9), z2 = Math.max(0.03, z - 0.07 * z - 0.01), s2 = Math.pow(z2, 1.7);
  const hole = (xx, yy, ww, hh, g = 0) => { c.moveTo(xx - ww * 1.32 - g, yy); c.lineTo(xx - ww * 1.32 - g, yy - hh * 0.42); c.bezierCurveTo(xx - ww * 1.32 - g, yy - hh * 1.12 - g, xx + ww * 1.32 + g, yy - hh * 1.12 - g, xx + ww * 1.32 + g, yy - hh * 0.42); c.lineTo(xx + ww * 1.32 + g, yy); };
  const q = 1.32, xb = cx(z2), yb = yz(z2), wb = half(z2), hb = h * s2;
  c.fillStyle = mix(lo, "#000000", 0.25); c.beginPath(); c.moveTo(x - hw * q, y); c.lineTo(x - hw * q, y - H * 0.42); c.bezierCurveTo(x - hw * q, y - H * 1.12, x + hw * q, y - H * 1.12, x + hw * q, y - H * 0.42); c.lineTo(x + hw * q, y); c.lineTo(xb + wb * q, yb); c.lineTo(xb + wb * q, yb - hb * 0.42); c.bezierCurveTo(xb + wb * q, yb - hb * 1.12, xb - wb * q, yb - hb * 1.12, xb - wb * q, yb - hb * 0.42); c.lineTo(xb - wb * q, yb); c.closePath(); c.fill();
  const e = Math.max(hw * 2.7, 1), top = y - H * 1.13; const g = c.createLinearGradient(0, top, 0, y); g.addColorStop(0, mix(k, lo, 0.35)); g.addColorStop(1, k);
  c.fillStyle = mix(P.leafLo, LAMPS.leaf, L * 0.5); c.beginPath(); c.moveTo(x - e * 2.3, y); c.quadraticCurveTo(x - e * 1.3, top + H * 0.2, x - e * 0.95, top + H * 0.02); c.lineTo(x - e * 0.6, y); c.moveTo(x + e * 2.3, y); c.quadraticCurveTo(x + e * 1.3, top + H * 0.2, x + e * 0.95, top + H * 0.02); c.lineTo(x + e * 0.6, y); c.fill();
  c.fillStyle = g; c.beginPath(); c.moveTo(x - e * 1.02, y); c.lineTo(x - e, top); c.lineTo(x + e, top); c.lineTo(x + e * 1.02, y); c.closePath(); hole(x, y, hw, H); c.fill("evenodd");
  c.save(); c.beginPath(); c.rect(x - e, top, e * 2, H * 1.13); hole(x, y, hw, H, H * 0.07); c.clip("evenodd"); const r = rng(3); for (let i = 0; i < (H > 40 ? 150 : 30); i++) { const yy = top + (0.08 + Math.floor(r() * 15) * 0.07) * H; c.fillStyle = r() < 0.5 ? alpha(lo, 0.5) : alpha("#ffffff", 0.05 + L * 0.06); c.fillRect(x + (r() - 0.5) * 2 * e, yy, H * (0.08 + r() * 0.07), H * 0.05); } c.restore();
  c.save(); c.beginPath(); c.rect(x - e, top, e * 2, H * 1.13); c.clip(); c.strokeStyle = mix(k, "#ffffff", 0.1 + L * 0.12); c.lineWidth = H * 0.06; c.beginPath(); hole(x, y, hw, H, H * 0.03); c.stroke(); c.strokeStyle = lo; c.lineWidth = H * 0.06; c.setLineDash([H * 0.008, H * 0.06]); c.stroke(); c.restore();
  box(c, mix(k, "#ffffff", 0.12), x - e * 1.02, top - H * 0.03, e * 2.04, H * 0.045); box(c, lo, x - e, top + H * 0.015, e * 2, H * 0.016);
}
/* A car from behind; y is where its tires stand. Ours is a small round coupe
   with a case on its roof; the pacer's is a square grey wagon. */
function car(c, x, y, s, k, mine, pulse = 0, D = false, t = 0) {
  const lo = mix(k, "#000000", 0.42), hi = mix(k, "#ffe0c0", 0.3), M = (f) => { c.beginPath(); f(); c.closePath(); };
  c.save(); c.translate(x, y); c.scale(s, s);
  disc(c, alpha("#000000", 0.55), 0, 0, 0.56, 0.05);
  for (const d of [-1, 1]) { c.fillStyle = "#0a0b10"; c.beginPath(); c.roundRect(d * 0.37 - 0.075, -0.17, 0.15, 0.18, 0.035); c.fill(); c.fillStyle = "#1c1e28"; for (let i = 0; i < 3; i++) c.fillRect(d * 0.37 - 0.05 + i * 0.038, -0.1, 0.012, 0.1); }
  box(c, "#0c0d13", -0.34, -0.13, 0.68, 0.07);
  if (!mine) {
    /* The wagon. */
    c.fillStyle = lo; c.beginPath(); c.roundRect(-0.48, -0.42, 0.96, 0.32, 0.05); c.fill(); c.fillStyle = k; c.beginPath(); c.roundRect(-0.48, -0.44, 0.96, 0.24, 0.05); c.fill();
    c.fillStyle = mix(k, "#000000", 0.14); c.beginPath(); c.moveTo(-0.45, -0.42); c.lineTo(-0.38, -0.76); c.quadraticCurveTo(0, -0.81, 0.38, -0.76); c.lineTo(0.45, -0.42); c.fill();
    c.strokeStyle = lo; c.lineWidth = 0.018; c.beginPath(); c.moveTo(-0.36, -0.82); c.lineTo(0.36, -0.82); c.moveTo(-0.32, -0.82); c.lineTo(-0.32, -0.77); c.moveTo(0.32, -0.82); c.lineTo(0.32, -0.77); c.stroke();
    poly(c, "#121829", [[-0.38, -0.46], [-0.33, -0.71], [0.33, -0.71], [0.38, -0.46]]); disc(c, "#05070d", -0.17, -0.55, 0.06, 0.07); box(c, "#05070d", -0.26, -0.5, 0.18, 0.04); poly(c, alpha("#c8d6f0", 0.12), [[0.02, -0.46], [0.1, -0.71], [0.22, -0.71], [0.14, -0.46]]);
    box(c, lo, -0.4, -0.31, 0.8, 0.012); for (const d of [-1, 1]) { glow(c, d * 0.425, -0.33, 0.2, "#ff3b2a", 0.45); box(c, "#7c1f1a", d * 0.425 - 0.035, -0.43, 0.07, 0.19); box(c, "#ff5a44", d * 0.425 - 0.024, -0.42, 0.048, 0.11); box(c, "#ffc48a", d * 0.425 - 0.024, -0.295, 0.048, 0.04); }
    c.fillStyle = mix(k, "#ffffff", 0.35); c.beginPath(); c.roundRect(-0.5, -0.19, 1, 0.05, 0.02); c.fill(); box(c, "#d9d5c8", -0.1, -0.29, 0.2, 0.065); c.restore(); return;
  }
  /* The lower body: fenders that swell over the wheels. */
  const body = () => { c.moveTo(-0.44, -0.09); c.bezierCurveTo(-0.53, -0.12, -0.54, -0.28, -0.47, -0.37); c.bezierCurveTo(-0.42, -0.43, -0.34, -0.43, -0.27, -0.42); c.lineTo(0.27, -0.42); c.bezierCurveTo(0.34, -0.43, 0.42, -0.43, 0.47, -0.37); c.bezierCurveTo(0.54, -0.28, 0.53, -0.12, 0.44, -0.09); };
  /* The case on the roof, strapped. */
  c.strokeStyle = "#3a3c48"; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.25, -0.735); c.lineTo(0.25, -0.735); for (const q of [-0.2, 0, 0.2]) { c.moveTo(q, -0.735); c.lineTo(q, -0.69); } c.stroke();
  c.fillStyle = "#8a5f3a"; c.beginPath(); c.roundRect(-0.2, -0.845, 0.26, 0.105, 0.018); c.fill(); c.fillStyle = "#a87748"; c.beginPath(); c.roundRect(-0.2, -0.845, 0.26, 0.04, 0.018); c.fill(); box(c, "#4d3422", -0.155, -0.845, 0.022, 0.105); box(c, "#4d3422", -0.005, -0.845, 0.022, 0.105);
  disc(c, "#3f6b5e", 0.145, -0.787, 0.052); disc(c, "#5a8f7e", 0.145, -0.787, 0.036); disc(c, "#3f6b5e", 0.145, -0.787, 0.02);
  /* The cabin and its window. */
  c.fillStyle = mix(k, "#000000", 0.16); M(() => { c.moveTo(-0.4, -0.39); c.bezierCurveTo(-0.35, -0.52, -0.32, -0.66, -0.22, -0.69); c.quadraticCurveTo(0, -0.725, 0.22, -0.69); c.bezierCurveTo(0.32, -0.66, 0.35, -0.52, 0.4, -0.39); }); c.fill();
  c.strokeStyle = hi; c.lineWidth = 0.012; c.beginPath(); c.moveTo(-0.27, -0.665); c.quadraticCurveTo(-0.24, -0.69, -0.2, -0.694); c.quadraticCurveTo(0, -0.722, 0.2, -0.694); c.quadraticCurveTo(0.24, -0.69, 0.27, -0.665); c.stroke();
  const glass = () => { c.moveTo(-0.315, -0.425); c.bezierCurveTo(-0.28, -0.53, -0.26, -0.62, -0.19, -0.64); c.quadraticCurveTo(0, -0.665, 0.19, -0.64); c.bezierCurveTo(0.26, -0.62, 0.28, -0.53, 0.315, -0.425); c.quadraticCurveTo(0, -0.41, -0.315, -0.425); };
  c.save(); M(glass); c.fillStyle = D ? "#2b3554" : "#5a5674"; c.fill(); c.strokeStyle = "#1a1016"; c.lineWidth = 0.022; c.stroke(); M(glass); c.clip();
  /* Through both panes: the lit road, the dash, the seats, and the driver. */
  poly(c, alpha(LAMP, 0.42), [[-0.24, -0.4], [-0.05, -0.565], [0.05, -0.565], [0.24, -0.4]]); box(c, "#14161f", -0.36, -0.475, 0.72, 0.09); glow(c, -0.14, -0.475, 0.12, "#ffcf7a", 0.4);
  box(c, "#0d0f16", -0.028, -0.632, 0.09, 0.03); c.fillStyle = "#efe6cf"; for (const q of [0, 0.034]) { c.beginPath(); c.arc(q, -0.617, 0.0085, 0, TAU); c.fill(); }
  c.fillStyle = "#23263a"; for (const q of [0.15]) { c.beginPath(); c.roundRect(q - 0.085, -0.46, 0.17, 0.1, 0.03); c.fill(); c.beginPath(); c.roundRect(q - 0.045, -0.515, 0.09, 0.05, 0.02); c.fill(); }
  const gx = -0.145, nod = Math.sin(t * 1.1) * 0.003, ink = "#0d0f16";
  c.strokeStyle = "#3b3f52"; c.lineWidth = 0.014; c.beginPath(); c.arc(gx, -0.455, 0.1, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
  disc(c, ink, gx, -0.405, 0.15, 0.075); disc(c, ink, gx - 0.1, -0.43, 0.045, 0.05); disc(c, ink, gx + 0.1, -0.43, 0.045, 0.05);
  c.save(); c.translate(gx, -0.525 + nod); disc(c, "#2b2e3a", -0.076, 0.012, 0.017, 0.022); disc(c, "#2b2e3a", 0.076, 0.012, 0.017, 0.022); c.fillStyle = ink; M(() => { c.moveTo(-0.072, 0.055); c.bezierCurveTo(-0.088, -0.03, -0.05, -0.094, 0, -0.094); c.bezierCurveTo(0.05, -0.094, 0.088, -0.03, 0.072, 0.055); }); c.fill(); c.strokeStyle = alpha(LAMP, 0.6); c.lineWidth = 0.007; c.beginPath(); c.arc(0, -0.01, 0.078, -0.95, 0.25); c.stroke();
  c.fillStyle = "#e2492d"; M(() => { c.moveTo(-0.077, -0.012); c.quadraticCurveTo(0, 0.004, 0.077, -0.012); c.lineTo(0.07, -0.05); c.quadraticCurveTo(0, -0.036, -0.07, -0.05); }); c.fill(); poly(c, "#c23a22", [[0.004, -0.018], [0.05, 0.05], [0.022, 0.064]]); poly(c, "#e2492d", [[-0.004, -0.018], [-0.035, 0.058], [-0.006, 0.07]]); disc(c, "#f0644a", 0, -0.02, 0.016, 0.014); c.restore();
  poly(c, alpha("#dfe6ff", 0.1), [[0.04, -0.4], [0.13, -0.67], [0.2, -0.67], [0.11, -0.4]]); poly(c, alpha("#dfe6ff", 0.07), [[0.14, -0.4], [0.23, -0.67], [0.25, -0.67], [0.16, -0.4]]); c.restore();
  for (const d of [-1, 1]) { c.fillStyle = lo; c.beginPath(); c.ellipse(d * 0.425, -0.5, 0.034, 0.026, 0, 0, TAU); c.fill(); box(c, lo, d * 0.39 - 0.02, -0.49, 0.04, 0.014); }
  const g = c.createLinearGradient(0, -0.43, 0, -0.09); g.addColorStop(0, hi); g.addColorStop(0.13, k); g.addColorStop(0.55, mix(k, "#000000", 0.12)); g.addColorStop(1, lo); c.fillStyle = g; M(body); c.fill();
  /* The lid, its seam, its handle, and the light over the plate. */
  c.strokeStyle = alpha("#000000", 0.28); c.lineWidth = 0.008; c.beginPath(); c.moveTo(-0.27, -0.415); c.bezierCurveTo(-0.26, -0.3, -0.25, -0.2, -0.2, -0.185); c.lineTo(0.2, -0.185); c.bezierCurveTo(0.25, -0.2, 0.26, -0.3, 0.27, -0.415); c.stroke(); c.strokeStyle = alpha("#ffffff", 0.13); c.beginPath(); c.moveTo(-0.24, -0.36); c.quadraticCurveTo(0, -0.385, 0.24, -0.36); c.stroke();
  c.fillStyle = "#c9c6c0"; c.beginPath(); c.roundRect(-0.06, -0.335, 0.12, 0.018, 0.009); c.fill(); glow(c, 0, -0.29, 0.12, "#fff0c0", 0.4);
  c.fillStyle = "#2a1a18"; c.beginPath(); c.roundRect(-0.112, -0.302, 0.224, 0.09, 0.012); c.fill(); c.fillStyle = "#f3ead2"; c.beginPath(); c.roundRect(-0.104, -0.294, 0.208, 0.074, 0.008); c.fill(); box(c, "#c8452c", -0.104, -0.294, 0.03, 0.074);
  /* The bumper, the pipe, and the lamps, which brighten with each key. */
  const b = c.createLinearGradient(0, -0.165, 0, -0.105); b.addColorStop(0, "#f2eee4"); b.addColorStop(0.45, "#9a9aa4"); b.addColorStop(0.6, "#55566a"); b.addColorStop(1, "#b9b2ac"); c.fillStyle = b; c.beginPath(); c.roundRect(-0.49, -0.165, 0.98, 0.058, 0.029); c.fill(); for (const d of [-1, 1]) { c.fillStyle = "#d6d2c8"; c.beginPath(); c.roundRect(d * 0.2 - 0.016, -0.185, 0.032, 0.09, 0.012); c.fill(); }
  c.fillStyle = "#6d6e7a"; c.beginPath(); c.roundRect(0.21, -0.085, 0.07, 0.034, 0.012); c.fill(); disc(c, "#0a0b10", 0.268, -0.068, 0.011, 0.012);
  for (const d of [-1, 1]) { glow(c, d * 0.385, -0.285, 0.24 + pulse * 0.08, "#ff3b2a", 0.42 + pulse * 0.3); disc(c, "#d6d2c8", d * 0.385, -0.285, 0.062, 0.066); disc(c, "#5c1512", d * 0.385, -0.285, 0.053, 0.057); disc(c, mix("#ee3a2a", "#ffb89a", pulse * 0.8), d * 0.385, -0.285, 0.045, 0.049); disc(c, mix("#ff8a70", "#fff0dc", pulse), d * 0.385 - 0.012, -0.3, 0.017, 0.013); }
  c.restore();
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey, { enter: false });
ui.onStart(fresh);
