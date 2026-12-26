/* The sky of a walk on the Moon (World by World; plans/worlds.md): one
   picture of the ground for each line. As the line is typed the light goes
   over the new picture from the side the Sun is on, and the ground draws a
   little nearer. A small Moon in the corner shows where the place is. With
   the last line the whole Moon stands there, with the walk marked on it.

   The pictures are ours, painted by art/moon/make.mjs from the measured
   heights of the ground; the tones of the seas and the rays are painted.
   They are fetched one after another, ahead of the line being typed, and
   asked for twice. One that does not come leaves a dark ground with a few
   stars, and the story goes on; with no picture of the whole Moon, its marks
   stand on a plain ball.

   It is told the same things as worlds-scene.js, and keeps the same three
   rules: nothing flickers, no key waits, and with less motion each picture
   stands still and whole. */
import { TAU, clamp, mix, rng, sheet, smooth } from "./worlds-art.js";
import { ease } from "./worlds-scene.js";
import { createPane } from "./scenery/pane.js";
import { quick } from "./scenery/sharp.js";
import { dataUrl } from "../engine/data-url.js";

/* A picture of the ground is SIDE pixels each way. V goes up when they are
   painted again, since a browser keeps them. */
const SIDE = 1200, V = 1, D = Math.PI / 180;
export const pictureOf = (id, n) => dataUrl(`/assets/img/moon/${id}-${n}-v${V}.avif`);
export const thumbOf = (id) => dataUrl(`/assets/img/moon/${id}-v${V}-160.webp`);
/* Where a place stands on a picture whose middle is at `mid`: across and
   down, from -1 to 1, and whether it is on the side that shows. */
export function spot([lat, lon], [la, lo, wide = 180]) {
  const c = Math.cos(lat * D), d = (lon - lo) * D, half = wide >= 170 ? 1.03 : Math.sin((wide / 2) * D);
  return { x: (c * Math.sin(d)) / half, y: -(Math.cos(la * D) * Math.sin(lat * D) - Math.sin(la * D) * c * Math.cos(d)) / half, near: Math.sin(la * D) * Math.sin(lat * D) + Math.cos(la * D) * c * Math.cos(d) > 0.02 };
}

export function createWalk(box, id, walk, { reduced = false } = {}) {
  /* PANES. A picture of the ground is brought to the stage's size once. The
     ground that is whole stands on a pane painted once; one the light still
     goes over has a pane where a plain copy is laid and cut by the light, in
     each frame; and it is the browser that draws a pane nearer. The whole Moon
     at the end and the small one in the corner have panes too. The ground is
     at two pixels to the point, and on a quick device as sharp as its picture
     is; the small Moon is at the screen's own ratio. A slow device draws every other frame, but
     a key is answered in the next; it does not draw the ground nearer; and on a
     wide screen it has one pixel and a half to the point. */
  const bg = createPane(box, "ground"), hold = document.createElement("div"); hold.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;isolation:isolate;pointer-events:none"; box.append(hold);
  const grounds = [0, 1, 2].map(() => ({ v: createPane(hold, "ground"), i: -1, as: "" })), corner = createPane(box, "near"), end_ = createPane(box, "ground"), stuck = window.__ttSlowShow || 0, fine = !stuck && (quick() || window.__ttFullShow), sized = []; for (const v of [...grounds.map((q) => q.v), corner, end_]) v.show(false);
  let world = null;
  const n = walk.stills.length, clears = [], p = new Float32Array(n), dim = new Float32Array(n), pics = [], lost = [], soft = [], homes = [];
  let line = 0, part = 0, w = 0, h = 0, dpr = 1, end = 0, left = n + walk.homes.length, off = false, key = "", endAs = "", held = 0, drew = 0, asked = false;
  const once = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => ok(null); i.src = src; });
  const load = async (src) => (await once(src)) || (off ? null : (await new Promise((ok) => setTimeout(ok, 1200)), once(`${src}?again`)));
  /* The small Moon first, then the ground, a picture at a time. */
  const ready = (async () => {
    for (let i = 0; i < walk.homes.length; i++) { homes[i] = (await load(pictureOf(id, `home${i || ""}`))) || plain(); left--; if (off) return; if (reduced) paint(0); }
    for (let i = 0; i < n; i++) { pics[i] = await load(pictureOf(id, i + 1)); if (!pics[i]) { lost[i] = true; pics[i] = dark(); } left--; if (off) return; if (reduced) paint(0); }
  })();
  const dark = () => { const c = sheet(300, 300), x = c.getContext("2d"), r = rng(7); x.fillStyle = "#070a14"; x.fillRect(0, 0, 300, 300); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(230,236,255,${0.15 + 0.5 * r() ** 3})`; x.fillRect(r() * 300, r() * 300, 0.7, 0.7); } return c; };
  const plain = () => { const c = sheet(400, 400), x = c.getContext("2d"), q = x.createRadialGradient(130, 120, 10, 200, 200, 194); q.addColorStop(0, "#c9c6bf"); q.addColorStop(0.6, "#87868a"); q.addColorStop(1, "#24262f"); x.fillStyle = "#05070f"; x.fillRect(0, 0, 400, 400); x.fillStyle = q; x.beginPath(); x.arc(200, 200, 194, 0, TAU); x.fill(); return c; };
  /* The same picture seen through haze: made very small, and drawn large. */
  const hazed = (i) => { if (!soft[i]) { const a = sheet(150, 150), b = sheet(38, 38); b.getContext("2d").drawImage(pics[i], 0, 0, 38, 38); const x = a.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(pics[i], 0, 0, 150, 150); x.globalAlpha = 0.6; x.drawImage(b, 0, 0, 150, 150); x.globalAlpha = 0.22; x.fillStyle = "#7d8494"; x.fillRect(0, 0, 150, 150); soft[i] = a; } return soft[i]; };
  function stars() { const c = bg.g, r = rng(41), W = bg.c.width, H = bg.c.height; c.fillStyle = "#05070f"; c.fillRect(0, 0, W, H); for (let i = 0, m = Math.round((w * h) / 1100); i < m; i++) { c.fillStyle = `rgba(230,236,255,${0.15 + 0.7 * r() ** 4})`; c.beginPath(); c.arc(r() * W, r() * H, (0.35 + 0.9 * r() ** 4) * dpr, 0, TAU); c.fill(); } }
  function resize(nw, nh) { if (!nw || !nh || (nw === w && nh === h)) return; w = nw; h = nh; dpr = Math.min(window.devicePixelRatio || 1, fine ? Math.max(2, SIDE / Math.max(w, h)) : w > 700 ? 1.5 : 2, Math.sqrt((fine ? 3.4e6 : 1.9e6) / (w * h))); bg.at(0, 0, w, h, dpr); sized.length = 0; world = null; for (const q of grounds) q.as = ""; endAs = ""; key = ""; stars(); paint(0); }

  const BASE = reduced ? 1 : 1.01, whole = (i) => walk.stills[i][2] >= 170, near = (i) => (reduced || !fine || whole(i) ? 1 : mix(1.07, 1.01, p[i]) / BASE), sideOf = (i) => (whole(i) ? Math.min(w, h) * 0.97 : Math.max(w, h) * BASE);
  /* The ground fills the sky; the whole Moon stands in it. */
  function sizedOf(i) { if (sized[i]) return sized[i]; const c = sheet(w * dpr, h * dpr), x = c.getContext("2d"), s = sideOf(i); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingQuality = "high"; x.fillStyle = "#05070f"; x.fillRect(-1, -1, w + 2, h + 2); x.drawImage(pics[i], (w - s) / 2, (h - s) / 2, s, s); for (const q of Object.keys(sized)) if (q < i - 2) delete sized[q]; return (sized[i] = c); }
  /* The ground i on its pane, as far as the light has come. */
  function ground(q, i, k) {
    const v = q.v, a = smooth(0.55, 0.9, p[i]), at = !lost[i] && walk.stills[i][5], how = [i, dim[i], at && a].join(), as = `${how} ${k}`; if (v.at(0, 0, w, h, dpr)) q.as = ""; v.turn(w / 2, h / 2, 0, near(i)); if (as === q.as) return;
    const c = v.g, side = walk.stills[i][3] * D, dx = -Math.sin(side), dy = Math.cos(side), far = (Math.abs(dx) * w + Math.abs(dy) * h) / 2, band = far * 0.42, lit = k < 1 ? mix(-far - band, far, k) : far; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.save();
    /* What the light has gone over stays as it is: only the part where it
       moves is painted again, in whole pixels, so that it has no seam. */
    if (q.as && q.how === how && lit >= q.lit) { const [X, Y, X1, Y1] = boxOf(dx, dy, q.lit - 2, lit + band + 2); c.beginPath(); c.rect(X, Y, X1 - X, Y1 - Y); c.clip(); } q.as = as; q.how = how; q.lit = lit;
    c.clearRect(0, 0, v.c.width, v.c.height); c.drawImage(sizedOf(i), 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); const s = sideOf(i);
    if (dim[i] > 0) { c.imageSmoothingQuality = "high"; c.globalAlpha = dim[i]; c.drawImage(hazed(i), (w - s) / 2, (h - s) / 2, s, s); c.globalAlpha = 1; }
    if (at) { const o = spot(at, walk.stills[i]); ring(c, w / 2 + (o.x * s) / 2, h / 2 + (o.y * s) / 2, 11 + 8 * (1 - a), a); }
    if (k < 1) { const e = c.createLinearGradient(w / 2 + dx * lit, h / 2 + dy * lit, w / 2 + dx * (lit + band), h / 2 + dy * (lit + band)); e.addColorStop(0, "rgba(0,0,0,1)"); e.addColorStop(1, "rgba(0,0,0,0)"); c.globalCompositeOperation = "destination-in"; c.fillStyle = e; c.fillRect(-1, -1, w + 2, h + 2); c.globalCompositeOperation = "source-over"; }
    c.restore();
  }
  /* The part of the stage from `a` to `b` along the way the light goes, as an
     upright box in pixels of the pane. */
  function boxOf(dx, dy, a, b) {
    const X = [], Y = [], see = (x, y) => { const t = x * dx + y * dy; if (t >= a - 0.01 && t <= b + 0.01 && Math.abs(x) <= w / 2 + 0.01 && Math.abs(y) <= h / 2 + 0.01) { X.push(x); Y.push(y); } };
    for (const x of [-w / 2, w / 2]) { for (const y of [-h / 2, h / 2]) see(x, y); if (Math.abs(dy) > 1e-6) for (const t of [a, b]) see(x, (t - x * dx) / dy); } if (Math.abs(dx) > 1e-6) for (const y of [-h / 2, h / 2]) for (const t of [a, b]) see((t - y * dy) / dx, y);
    return X.length ? [Math.floor((Math.min(...X) + w / 2) * dpr) - 1, Math.floor((Math.min(...Y) + h / 2) * dpr) - 1, Math.ceil((Math.max(...X) + w / 2) * dpr) + 1, Math.ceil((Math.max(...Y) + h / 2) * dpr) + 1] : [0, 0, 1, 1];
  }
  function ring(c, x, y, r, a) { if (a <= 0) return; c.globalAlpha = a; c.lineWidth = 4; c.strokeStyle = "rgba(5,7,15,.7)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 1.8; c.strokeStyle = "#ffd76a"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  const homeOf = (i) => walk.homes.findIndex((m) => spot(walk.stills[i], m).near);
  function globe(i, a) {
    const m = i < 0 ? -1 : homeOf(i); if (a <= 0 || m < 0 || whole(i) || !homes[m] || p[i] <= 0) { corner.show(false); return; } const r = clamp(Math.min(w, h) * 0.12, 30, 62), x = w - r - 12, y = h - r - 12, o = spot(walk.stills[i], walk.homes[m]);
    corner.at(x - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8, Math.min(3, window.devicePixelRatio || 1)); corner.c.style.opacity = a; const c = corner.pen(); c.imageSmoothingQuality = "high"; c.fillStyle = "#05070f"; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.drawImage(homes[m], x - r * 1.03, y - r * 1.03, r * 2.06, r * 2.06); c.restore(); mark(c, x + o.x * r * 1.03, y + o.y * r * 1.03, 3.6, true, 1);
  }
  function mark(g, x, y, r, full, a) { if (a <= 0) return; g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = r * 1.1; g.strokeStyle = "rgba(5,7,15,.8)"; g.stroke(); g.lineWidth = Math.max(1.4, r * 0.4); g.strokeStyle = "#ffd76a"; g.stroke(); if (full) { g.fillStyle = "#ffd76a"; g.fill(); } g.globalAlpha = 1; }
  /* The whole Moon, and every place the walk came to: a ring for a line
     typed with a wrong key, and a full mark for a clear one. */
  function map(a) {
    if (a <= 0 || !homes[0]) { end_.show(false); return; } end_.at(0, 0, w, h, dpr); end_.c.style.opacity = smooth(0, 0.45, a); const all = walk.stills.map((t, i) => [t, i]).filter(([, i]) => !whole(i)), lit = all.map(([, i]) => smooth(0.42 + 0.05 * i, 0.54 + 0.05 * i, a)), now = [...lit, homes.filter(Boolean).length].join(); if (now === endAs) return; endAs = now;
    const k = homes.length, wide = w > h, s = Math.min(wide ? (w / k) * 0.98 : w * 0.98, wide ? h * 0.96 : (h / k) * 0.98), mid = (m) => [wide ? (w * (m + 0.5)) / k + (k > 1 ? (0.5 - m) * (w / k - s) * 0.9 : 0) : w / 2, wide ? h / 2 : (h * (m + 0.5)) / k];
    if (!world || world.n !== homes.filter(Boolean).length) { world = { n: homes.filter(Boolean).length, c: sheet(end_.c.width, end_.c.height) }; const x = world.c.getContext("2d"); x.drawImage(bg.c, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingQuality = "high"; homes.forEach((c, m) => { if (c) { const [X, Y] = mid(m); x.drawImage(c, X - s / 2, Y - s / 2, s, s); } }); }
    const g = end_.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(world.c, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    all.forEach(([t, i], j) => { const m = homeOf(i); if (!homes[m]) return; const o = spot(t[5] || t, walk.homes[m]), [X, Y] = mid(m); mark(g, X + (o.x * s) / 2, Y + (o.y * s) / 2, clamp(s * 0.012, 4, 7), clears[i] !== false, lit[j]); });
  }
  function paint(dt) {
    if (!w) return; const set = reduced ? 1 : 1 - Math.exp(-dt * 6);
    for (let i = 0; i < n; i++) { const want = !pics[i] ? 0 : i < line ? 1 : i === line ? (reduced ? 1 : part) : 0; p[i] += (want - p[i]) * set; if (Math.abs(want - p[i]) < 0.002) p[i] = want; const z = clears[i] === false ? 1 : 0; dim[i] = reduced ? z : dim[i] + clamp(z - dim[i], 0, dt / 0.9); }
    end = line < n ? 0 : reduced ? 1 : Math.min(1, end + dt / 4.2);
    /* Nothing is painted twice the same. */
    const now = [...p, ...dim, end, homes.length, left, w, h].join(); if (now === key) return; key = now;
    let top = -1; for (let i = 0; i < n; i++) if (pics[i] && p[i] >= 1) top = i; let last = top; const shown = top >= 0 ? [[top, 1]] : [];
    for (let i = top + 1; i < n; i++) if (pics[i] && p[i] > 0) { shown.push([i, ease(p[i])]); if (p[i] > 0.12) last = i; }
    /* A pane keeps its ground when the one behind it goes. */
    const use = shown.slice(-grounds.length), free = grounds.filter((q) => !use.some(([i]) => i === q.i)); use.forEach(([i, k], z) => { const q = grounds.find((v) => v.i === i) || free.pop(); q.i = i; ground(q, i, k); q.v.c.style.zIndex = z + 1; }); for (const q of free) { q.i = -1; q.as = ""; q.v.show(false); }
    bg.show(top < 0);
    /* The next ground is brought to size before its line begins. */
    if (line + 1 < n && pics[line + 1] && !sized[line + 1] && p[line] > 0.3) sizedOf(line + 1);
    globe(last, 1 - smooth(0, 0.45, ease(end))); map(ease(end));
  }
  return {
    resize, step(dt) { if (reduced) return; const now = performance.now(); if (!fine && !stuck && !asked && now - drew < 30) { held += dt; return; } asked = false; drew = now; paint(dt + held); held = 0; }, work() {}, paint, come(k) { asked = true; part = k; if (reduced) paint(0); }, done(clear) { asked = true; clears[line] = clear; line++; part = 0; if (reduced) paint(0); }, remove() { off = true; for (const v of [bg, corner, end_]) v.c.remove(); hold.remove(); },
    ready, get calm() { return fine ? 0 : 4; }, get made() { return 1; }, get left() { return left; },
  };
}
