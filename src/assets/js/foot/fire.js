/* The fire in the camp at the foot of the page (foot/camp.js), drawn a
   frame at a time while the camp may move, and once where it may not.

   A flame is five tongues that run together. Each leans and stretches by
   slow waves of its own that climb it, so that the tip follows what the
   foot did a moment before, as a flame's does. Three skins of them, each
   smaller and paler than the last, make the body; licks break from the top
   and go out; embers ride the heat; and the kettle steams. x 0, y 0 is the
   middle of the hearth, and up is less than 0.

   It is drawn in a worker, which is this same file, so that the page's own
   thread does nothing for it and no key waits on a flame. A browser that
   cannot hand a canvas to a worker draws it on the page, at half the rate. */
const TAU = Math.PI * 2, W = 260, TOP = 320, DEEP = 16;
/* A smooth wander between -1 and 1; no two seeds go together. */
const wave = (t, s) => (Math.sin(t * 1.7 + s) + .5 * Math.sin(t * 3.9 + s * 2.3) + .28 * Math.sin(t * 7.1 + s * 4.1)) / 1.78;
const chance = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const TONGUES = [[-30, .54, 19], [-15, .8, 25], [1, 1, 30], [17, .74, 24], [30, .48, 18]];
const SKINS = [[1, 1, "#c9321f", "#f4812a"], [.7, .74, "#f1692a", "#ffbe4d"], [.42, .5, "#ffc65c", "#fffbe4"]];

/* level: 1 lit, 2 high. res: device pixels to a unit. glow: a small canvas
   for the light it throws, stretched behind the camp; base, how strong. */
function hearth(canvas, glow, level, res, base) {
  const c = canvas.getContext("2d"), gc = glow.getContext("2d"), H = level > 1 ? 142 : 100, wide = level > 1 ? 1.12 : .86; let flared = -9;
  canvas.width = Math.round(W * res); canvas.height = Math.round((TOP + DEEP) * res);
  const paint = SKINS.map(([k, , top, low]) => { const g = c.createLinearGradient(0, -H * k, 0, 4); g.addColorStop(0, top); g.addColorStop(1, low); return g; });
  glow.width = 136; glow.height = 112; const shine = gc.createRadialGradient(0, 0, 0, 0, 0, 1); shine.addColorStop(0, "rgba(255,164,74,.78)"); shine.addColorStop(.46, "rgba(255,143,60,.26)"); shine.addColorStop(1, "rgba(255,143,60,0)");
  const soft = (r, g, b) => { const s = c.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, `rgba(${r},${g},${b},1)`); s.addColorStop(1, `rgba(${r},${g},${b},0)`); return s; }, puff = soft(236, 232, 226), spark = soft(255, 190, 96);
  const dab = (x, y, r, a, fill) => { if (a <= 0 || r <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(r, r); c.fillStyle = fill; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };

  function tongue(t, i, tall, broad, big) {
    const [x0, h, w] = TONGUES[i], s = i * 2.7 + 1, high = H * h * tall * big * (1 + .17 * wave(t * 1.35, s + 7)), N = 9, left = [], right = [];
    for (let j = 0; j <= N; j++) {
      const u = j / N, body = 1.62 * Math.sqrt(u + .1) * (1 - u) ** .86, lean = u ** 1.35 * (13 * wave(t * 1.5 - u * 2.3, s) + 5 * wave(t * .7 - u, 3));
      const x = x0 * wide * broad * (1 - u * .72) + lean * tall, y = 4 - u * high, half = w * wide * broad * body * (1 + .1 * wave(t * 2.3 - u * 4, s + 3));
      left.push([x - half, y]); right.unshift([x + half, y]);
    }
    const p = [...left, ...right], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = p.length, [mx, my] = mid(p[n - 1], p[0]);
    c.moveTo(mx, my); for (let j = 0; j < n; j++) { const m = mid(p[j], p[(j + 1) % n]); c.quadraticCurveTo(p[j][0], p[j][1], m[0], m[1]); } c.closePath();
  }

  /* One frame at t seconds. The light rises and falls with the fire. */
  function draw(t) {
    c.setTransform(res, 0, 0, res, 0, 0); c.clearRect(0, 0, W, TOP + DEEP); c.translate(W / 2, TOP);
    /* A log just thrown on: it catches, leaps, and settles. */
    const a = t - flared, big = a >= 0 && a < 1.8 ? 1 + .62 * Math.sin(Math.min(1, a / 1.8) * Math.PI) * (1 - a / 2.6) - .75 * Math.max(0, 1 - a / .22) : 1, hot = Math.max(0, big - 1);
    for (let i = 0; i < 5; i++) { const p = (t * .2 + i / 5) % 1; dab(40 + p * 20 + 7 * wave(t * .6 + p * 3, i), -108 - p * 74, 5 + p * 15, .3 * Math.sin(p * Math.PI) * (1 - p * .4), puff); }
    SKINS.forEach(([tall, broad], k) => {
      c.beginPath(); for (let i = 0; i < 5; i++) if (k < 2 || (i > 0 && i < 4)) tongue(t - k * .05, i, tall, broad, big);
      if (k === 0) for (let i = 0; i < 3; i++) { const p = (t * .72 + i / 3 + .1 * wave(t * .3, i)) % 1, r = (1 - p) * 6 * wide, x = 15 * wave(t * 1.1, i * 5) * (.5 + p), y = -H * big * (.8 + p * .5); c.moveTo(x, y - r * 2.1); c.quadraticCurveTo(x + r * 1.5, y, x, y + r); c.quadraticCurveTo(x - r * 1.5, y, x, y - r * 2.1); }
      c.globalAlpha = k ? 1 : .94; c.fillStyle = paint[k]; c.fill();
    });
    c.globalCompositeOperation = "lighter";
    for (let i = 0, n = 13 + Math.round(hot * 40); i < n; i++) { const s = i * 1.9, v = .17 + chance(i + 40) * .2, p = (t * v + chance(i)) % 1, y = -34 - p * (level > 1 ? 262 : 214), x = 24 * Math.sin(s) * (1 - p) + 22 * wave(t * .8 + p * 5, s) * p + p * 15; dab(x, y, (2.6 + (i % 3)) * (1 - p * .55), Math.min(1, p * 9) * (1 - p) ** .8 * (.75 + .25 * Math.sin(t * 11 + s)), spark); }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, 136, 112); gc.globalAlpha = Math.min(1, base * (.92 + .07 * wave(t * 1.35, 12.4) + .045 * wave(t * 2.4, 3) + hot * .25)); gc.setTransform(68, 0, 0, 56, 68, 56); gc.fillStyle = shine; gc.fillRect(-1, -1, 2, 2);
  }
  return { draw, flare: (t) => { flared = t; }, light: (v) => { base = v; } };
}

/* Runs a hearth: `run` while the camp may move, one still frame otherwise. */
const now = () => performance.now() / 1000;
function keeper(fire, next, stop) {
  let on = false, beat = 0; const step = () => { fire.draw(now()); beat = next(step); };
  fire.draw(2.4);
  return ({ run, flare, light }) => {
    if (light !== undefined) { fire.light(light); if (!on) fire.draw(2.4); }
    if (flare) fire.flare(now());
    if (run !== undefined && run !== on) { on = run; if (on) beat = next(step); else stop(beat); }
  };
}
if (typeof document === "undefined") {
  let tell = null; const frame = self.requestAnimationFrame ? [(f) => self.requestAnimationFrame(f), (n) => self.cancelAnimationFrame(n)] : [(f) => setTimeout(f, 33), clearTimeout];
  self.onmessage = ({ data: d }) => { if (d.canvas) tell = keeper(hearth(d.canvas, d.glow, d.level, d.res, d.base), ...frame); else if (tell) tell(d); };
}

/* A fire on the page. Tell it { run }, { flare }, or { light }. */
export function kindle(canvas, glow, level, res, base) {
  const here = (a, b) => keeper(hearth(a, b, level, res, base), (f) => setTimeout(() => requestAnimationFrame(f), 20), clearTimeout);
  if (!canvas.transferControlToOffscreen || typeof Worker === "undefined") { const tell = here(canvas, glow); return { tell, out: () => tell({ run: false }) }; }
  let last = {}, tell = null, w = null;
  /* A worker that fails has taken the canvases with it, so new ones stand in. */
  const fail = () => { if (tell || !w) return; w.terminate(); const [a, b] = [canvas, glow].map((e) => { const n = e.cloneNode(); e.replaceWith(n); return n; }); tell = here(a, b); tell(last); };
  try {
    w = new Worker(import.meta.url, { type: "module" }); w.onerror = fail;
    const a = canvas.transferControlToOffscreen(), b = glow.transferControlToOffscreen(); w.postMessage({ canvas: a, glow: b, level, res, base }, [a, b]);
  } catch { fail(); }
  return { tell: (m) => { last = { ...last, ...m, flare: undefined }; if (tell) tell(m); else if (w) w.postMessage(m); }, out: () => { if (tell) tell({ run: false }); else if (w) w.terminate(); w = null; } };
}
