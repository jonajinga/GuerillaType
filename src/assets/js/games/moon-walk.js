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
import { dataUrl } from "../engine/data-url.js";

/* Goes up when the pictures are painted again, since a browser keeps them. */
const V = 1, D = Math.PI / 180;
export const pictureOf = (id, n) => dataUrl(`/assets/img/moon/${id}-${n}-v${V}.avif`);
export const thumbOf = (id) => dataUrl(`/assets/img/moon/${id}-v${V}-160.webp`);
/* Where a place stands on a picture whose middle is at `mid`: across and
   down, from -1 to 1, and whether it is on the side that shows. */
export function spot([lat, lon], [la, lo, wide = 180]) {
  const c = Math.cos(lat * D), d = (lon - lo) * D, half = wide >= 170 ? 1.03 : Math.sin((wide / 2) * D);
  return { x: (c * Math.sin(d)) / half, y: -(Math.cos(la * D) * Math.sin(lat * D) - Math.sin(la * D) * c * Math.cos(d)) / half, near: Math.sin(la * D) * Math.sin(lat * D) + Math.cos(la * D) * c * Math.cos(d) > 0.02 };
}

export function createWalk(box, id, walk, { reduced = false } = {}) {
  const make = () => { const c = sheet(1, 1); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; box.append(c); return c; };
  const bg = make(), cv = make(), g = cv.getContext("2d"), veil = sheet(1, 1), v = veil.getContext("2d"), n = walk.stills.length, clears = [], p = new Float32Array(n), dim = new Float32Array(n), pics = [], lost = [], soft = [], homes = [];
  let line = 0, part = 0, w = 0, h = 0, dpr = 1, end = 0, left = n + walk.homes.length, off = false, key = "";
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
  function stars() { const c = bg.getContext("2d"), r = rng(41), W = bg.width, H = bg.height; c.fillStyle = "#05070f"; c.fillRect(0, 0, W, H); for (let i = 0, m = Math.round((w * h) / 1100); i < m; i++) { c.fillStyle = `rgba(230,236,255,${0.15 + 0.7 * r() ** 4})`; c.beginPath(); c.arc(r() * W, r() * H, (0.35 + 0.9 * r() ** 4) * dpr, 0, TAU); c.fill(); } }
  function resize(nw, nh) { if (!nw || !nh || (nw === w && nh === h)) return; w = nw; h = nh; dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.9e6 / (w * h))); for (const c of [bg, cv, veil]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); } key = ""; stars(); paint(0); }

  const size = (i) => Math.max(w, h) * (reduced ? 1 : mix(1.07, 1.01, p[i])), whole = (i) => walk.stills[i][2] >= 170;
  /* The ground fills the sky; the whole Moon stands in it. */
  function ground(c, i) {
    const s = whole(i) ? Math.min(w, h) * 0.97 : size(i), x = (w - s) / 2, y = (h - s) / 2; if (whole(i)) { c.fillStyle = "#05070f"; c.fillRect(0, 0, w, h); } c.drawImage(pics[i], x, y, s, s); if (dim[i] > 0) { c.globalAlpha = dim[i]; c.drawImage(hazed(i), x, y, s, s); c.globalAlpha = 1; }
    const at = walk.stills[i][5]; if (!at || lost[i]) return; const o = spot(at, walk.stills[i]), a = smooth(0.55, 0.9, p[i]), X = w / 2 + (o.x * s) / 2, Y = h / 2 + (o.y * s) / 2; ring(c, X, Y, 11 + 8 * (1 - a), a);
  }
  function ring(c, x, y, r, a) { if (a <= 0) return; c.globalAlpha = a; c.lineWidth = 4; c.strokeStyle = "rgba(5,7,15,.7)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 1.8; c.strokeStyle = "#ffd76a"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  /* The new ground, as far as the light has come. */
  function sweep(i, k) {
    if (k >= 1) { ground(g, i); return; } const a = walk.stills[i][3] * D, dx = -Math.sin(a), dy = Math.cos(a), far = (Math.abs(dx) * w + Math.abs(dy) * h) / 2, band = far * 0.42, at = mix(-far - band, far, k), q = v.createLinearGradient(w / 2 + dx * at, h / 2 + dy * at, w / 2 + dx * (at + band), h / 2 + dy * (at + band)); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(1, "rgba(0,0,0,0)");
    v.setTransform(dpr, 0, 0, dpr, 0, 0); v.globalCompositeOperation = "source-over"; v.clearRect(0, 0, w, h); ground(v, i); v.globalCompositeOperation = "destination-in"; v.fillStyle = q; v.fillRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(veil, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const homeOf = (i) => walk.homes.findIndex((m) => spot(walk.stills[i], m).near);
  function globe(i) {
    const m = homeOf(i); if (whole(i) || !homes[m] || p[i] <= 0) return; const r = clamp(Math.min(w, h) * 0.12, 30, 62), x = w - r - 12, y = h - r - 12, o = spot(walk.stills[i], walk.homes[m]); g.fillStyle = "#05070f"; g.beginPath(); g.arc(x, y, r + 3, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.drawImage(homes[m], x - r * 1.03, y - r * 1.03, r * 2.06, r * 2.06); g.restore(); mark(x + o.x * r * 1.03, y + o.y * r * 1.03, 3.6, true, 1);
  }
  function mark(x, y, r, full, a) { if (a <= 0) return; g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = r * 1.1; g.strokeStyle = "rgba(5,7,15,.8)"; g.stroke(); g.lineWidth = Math.max(1.4, r * 0.4); g.strokeStyle = "#ffd76a"; g.stroke(); if (full) { g.fillStyle = "#ffd76a"; g.fill(); } g.globalAlpha = 1; }
  /* The whole Moon, and every place the walk came to: a ring for a line
     typed with a wrong key, and a full mark for a clear one. */
  function map(a) {
    if (a <= 0 || !homes[0]) return; g.globalAlpha = smooth(0, 0.45, a); g.drawImage(bg, 0, 0, w, h); const k = homes.length, wide = w > h, s = Math.min(wide ? (w / k) * 0.98 : w * 0.98, wide ? h * 0.96 : (h / k) * 0.98), fade = g.globalAlpha;
    homes.forEach((c, m) => { if (!c) return; const x = wide ? (w * (m + 0.5)) / k + (k > 1 ? (0.5 - m) * (w / k - s) * 0.9 : 0) : w / 2, y = wide ? h / 2 : (h * (m + 0.5)) / k; g.globalAlpha = fade; g.drawImage(c, x - s / 2, y - s / 2, s, s); const on = walk.stills.map((t, i) => [t, i]).filter(([, i]) => !whole(i) && homeOf(i) === m), at = on.map(([t]) => { const o = spot(t[5] || t, walk.homes[m]); return [x + (o.x * s) / 2, y + (o.y * s) / 2]; }); at.forEach(([X, Y], j) => mark(X, Y, clamp(s * 0.012, 4, 7), clears[on[j][1]] !== false, smooth(0.42 + 0.05 * on[j][1], 0.54 + 0.05 * on[j][1], a))); }); g.globalAlpha = 1;
  }
  function paint(dt) {
    if (!w) return; const set = reduced ? 1 : 1 - Math.exp(-dt * 6);
    for (let i = 0; i < n; i++) { const want = !pics[i] ? 0 : i < line ? 1 : i === line ? (reduced ? 1 : part) : 0; p[i] += (want - p[i]) * set; if (Math.abs(want - p[i]) < 0.002) p[i] = want; const z = clears[i] === false ? 1 : 0; dim[i] = reduced ? z : dim[i] + clamp(z - dim[i], 0, dt / 0.9); }
    end = line < n ? 0 : reduced ? 1 : Math.min(1, end + dt / 4.2);
    /* Nothing is painted twice the same. */
    const now = [...p, ...dim, end, homes.length, left, w, h].join(); if (now === key) return; key = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high"; g.clearRect(0, 0, w, h); let top = -1; for (let i = 0; i < n; i++) if (pics[i] && p[i] >= 1) top = i; if (top >= 0) ground(g, top); let last = top; for (let i = top + 1; i < n; i++) if (pics[i] && p[i] > 0) { sweep(i, ease(p[i])); if (p[i] > 0.12) last = i; } if (last >= 0 && end < 0.45) globe(last); map(ease(end));
  }
  return {
    resize, step(dt) { if (!reduced) paint(dt); }, work() {}, paint, come(k) { part = k; if (reduced) paint(0); }, done(clear) { clears[line] = clear; line++; part = 0; if (reduced) paint(0); }, remove() { off = true; for (const c of [bg, cv]) c.remove(); },
    ready, get calm() { return 0; }, get made() { return 1; }, get left() { return left; }, canvases: [bg, cv],
  };
}
