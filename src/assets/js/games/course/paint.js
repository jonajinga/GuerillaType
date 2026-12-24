/* The painter for the two games of the course (Typing Race and Typing Golf):
   it hands the shared kit (games/scenery/kit.js, parts.js, woods.js) a canvas
   of any width, and cuts a wide picture into tiles, since a browser draws
   many small pictures quickly and one very wide one slowly.

   Units are the scenery's: y is 0 at the foot of the stage and up is less
   than 0, and `u` pixels go to one of them. */
import { mulberry32 } from "../../util/rng.js";
import { lightOf, css, mix, rgb, HOURS } from "../scenery/light.js";
export { css, mix, rgb, mulberry32 };
export const TAU = Math.PI * 2;

/* A low sun over the water, and the blue hour after it, when lamps are lit. */
export const OWN = Object.freeze({
  morning: { sky: ["#4f9ed8", "#a7d4ec", "#f3f1e2"], haze: "#c3dbe8", on: [1.02, 1.01, 0.98], lamps: 0, stars: 0 },
  gold: { sky: ["#4f97c4", "#c9d8cf", "#ffd796"], haze: "#e3c7a4", on: [1.04, 0.95, 0.83], lamps: 0.12, stars: 0 },
  evening: { sky: ["#3c5c9c", "#d99a92", "#ffb873"], haze: "#c99a94", on: [0.92, 0.75, 0.72], lamps: 0.6, stars: 0.08 },
  dusk: { sky: ["#16234f", "#53508f", "#e08d7c"], haze: "#5f5a8f", on: [0.54, 0.5, 0.7], lamps: 1, stars: 0.5 },
  /* No air, so no haze: a black sky and hard light. */
  moon: { sky: ["#04050b", "#070912", "#0c0f1c"], haze: "#8a8e9c", on: [0.86, 0.87, 0.93], lamps: 0.9, stars: 1 },
  night: HOURS.night,
});
export const light = (hour, season = "summer") => ({ ...lightOf({ hour, season, own: OWN }), night: hour === "dusk" || hour === "night" || hour === "moon" });

export const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* A painter over a context already scaled to units. */
export function painter(c, { L, rand, half, W = half * 2, far = 0, smokes = null }) {
  return {
    c, L, rand, W, half, far, bare: false, hour: L.hour, u: 1,
    f: (k) => { c.fillStyle = css(L.paint(k, far)); },
    s: (k, t) => { c.strokeStyle = css(L.paint(k, far)); c.lineWidth = t; },
    k: (k) => css(L.paint(k, far)),
    lamp: (draw) => { c.save(); if (!L.lamps) c.globalAlpha = 0; draw(L.lamps * (1 - far * 0.35)); c.restore(); },
    glow: (x, y, r, a) => { if (L.lamps < 0.05) return; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,190,96,${a * L.lamps * (1 - far * 0.4)})`); g.addColorStop(1, "rgba(255,170,80,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
    smoke: (x, y) => { const a = rand(), seed = rand() * 9; if (smokes && smokes.length < 14 && a < 0.4) smokes.push({ x, y, seed }); },
    see: () => true,
  };
}

/* A wide plane: x from 0 to `wide`, painted once and kept as tiles. `paint`
   gets the painter with x 0 at the left edge. With `blur`, in units, it has a
   second copy smeared along the way it moves, as a camera that follows a fast
   car sees the land; soft(k) brings that in, 0 to 1. It is also what keeps
   fine things from flickering as they rush by. */
const TILE = 1024;
export function plane({ wide, tall, u, res, L, far = 0, seed = 1, blur = 0, paint }) {
  let k = u * res; const most = 15000; if (wide * k > most) k = most / wide;
  const big = canvas(wide * k, tall * k), c = big.getContext("2d"), smokes = [];
  c.scale(k, k); c.translate(0, tall);
  const p = painter(c, { L, far, rand: mulberry32(seed), half: wide / 2, smokes }); paint(p);
  const tiles = [];
  /* A tile with nothing in it is not kept, and one is no taller than what it
     holds: each is laid down in every frame. */
  const small = canvas(64, 64), sc = small.getContext("2d", { willReadFrequently: true });
  for (let x = 0; x < big.width; x += TILE) {
    const w = Math.min(TILE, big.width - x); sc.clearRect(0, 0, 64, 64); sc.drawImage(big, x, 0, w, big.height, 0, 0, 64, 64); const a = sc.getImageData(0, 0, 64, 64).data; let top = -1; for (let i = 3; i < a.length; i += 4) if (a[i]) { top = Math.floor(i / 256); break; } if (top < 0) continue;
    const cut = Math.floor((Math.max(0, top - 1) / 64) * big.height), t = canvas(w, big.height - cut); t.getContext("2d").drawImage(big, -x, -cut); tiles.push({ t, x: x / k, w: w / k, h: (big.height - cut) / k });
  }
  /* Smooth from side to side, so a quarter of the width holds it all. Three
     passes of four copies make 64 steps, and four at a time keep their color:
     many thin ones each lose a little of it. */
  const smear = () => {
    let from = canvas(big.width / 4, big.height); from.getContext("2d").drawImage(big, 0, 0, from.width, from.height);
    for (const far of [1, 0.25, 0.0625]) { const to = canvas(from.width, from.height), c2 = to.getContext("2d"); c2.globalCompositeOperation = "lighter"; c2.globalAlpha = 0.25; for (let i = 0; i < 4; i++) c2.drawImage(from, ((i + 0.5) / 4 - 0.5) * far * blur * k * (from.width / big.width), 0); from = to; }
    return tiles.map((v) => { const z = from.width / big.width, t = canvas(Math.ceil(v.t.width * z), v.t.height); t.getContext("2d").drawImage(from, v.x * k * z, big.height - v.t.height, v.t.width * z, v.t.height, 0, 0, t.width, t.height); return { t, x: v.x, w: v.w, h: v.h }; });
  }, smeared = blur ? smear() : [];
  big.width = big.height = 1;
  /* On the page a plane is one element that the browser slides: a frame then
     costs a change of place and no painting. Tiles out of sight are put out. */
  const el = document.createElement("div"); el.style.cssText = `position:absolute;left:0;bottom:0;width:${wide * u}px;height:${tall * u}px;will-change:transform`;
  let was = null; const sharp = document.createElement("div"), fast = document.createElement("div"); sharp.style.cssText = fast.style.cssText = "position:absolute;inset:0"; fast.style.display = "none"; if (blur) el.append(fast); el.append(sharp); let much = 0;
  for (const v of [...tiles, ...smeared]) { v.t.style.cssText = `position:absolute;bottom:0;left:${v.x * u}px;width:${v.w * u + 0.5}px;height:${v.h * u}px`; v.on = true; (smeared.includes(v) ? fast : sharp).append(v.t); const own = v.t; still(own, (i) => { v.t = i; }); }
  return {
    smokes, wide, tall, el,
    place(from, W) { const px = Math.round(-from * u * res) / res; if (px === was) return; was = px; el.style.transform = `translate3d(${px.toFixed(2)}px,0,0)`; for (const v of [...tiles, ...smeared]) { const x = v.x - from, on = x < W + 160 && x + v.w > -160; if (on !== v.on) { v.on = on; v.t.style.display = on ? "" : "none"; } } },
    /* `from` is the plane's x at the stage's left edge; W is the stage's
       width; both in units, on a context scaled to units with y 0 the foot. */
    soft(q) { q = blur ? Math.round(q * 20) / 20 : 0; if (q === much) return; much = q; /* The smear lies under, and the sharp land fades from over it, so the ground stays whole and nothing goes at one step. */ fast.style.display = q ? "" : "none"; fast.style.opacity = Math.min(1, q * 3); sharp.style.display = q === 1 ? "none" : ""; sharp.style.opacity = 1 - q; },
    draw(g, from, W) { for (const [list, a] of [[smeared, Math.min(1, much * 3)], [tiles, 1 - much]]) if (a) { const was = g.globalAlpha; g.globalAlpha = a; lay(g, list, from, W); g.globalAlpha = was; } },
  };
  function lay(g, list, from, W) { for (const v of list) { const x = v.x - from; if (x > W || x + v.w < 0) continue; g.drawImage(v.t, x, -v.h, v.w + 0.6, v.h); } }
}
/* A canvas laid over the stage's foot, `up` px high. */
export function sheet(host, w, up, res, alpha = true) { const cv = canvas(w * res, up * res); cv.style.cssText = `position:absolute;left:0;bottom:0;width:${w}px;height:${up}px;display:block`; host.append(cv); return { cv, g: cv.getContext("2d", { alpha }), up, res }; }

/* An image is laid down and slid for less than a canvas is, so a canvas that
   will not change again becomes one, in its own place and style. */
export function still(cv, done = () => {}) { cv.toBlob((b) => { if (!b || !cv.parentNode) return; const i = new Image(), url = URL.createObjectURL(b); i.onload = () => { URL.revokeObjectURL(url); i.style.cssText = cv.style.cssText; cv.replaceWith(i); done(i); }; i.src = url; }); }

/* A small canvas that the browser moves: box is [x, y, w, h] in units about
   the thing's own foot. What moves costs a frame nothing but its place; paint
   it when it changes, a dozen or so times a second. */
export function sprite(host, box, u, res) {
  const cv = canvas(box[2] * u * res, box[3] * u * res), g = cv.getContext("2d"); let was = "";
  cv.style.cssText = `position:absolute;left:0;bottom:0;width:${box[2] * u}px;height:${box[3] * u}px;transform-origin:${-box[0] * u}px ${-box[1] * u}px;will-change:transform`; host.append(cv);
  let el = cv;
  return {
    cv, get node() { return el; }, keep() { still(cv, (i) => { el = i; }); }, paint(draw) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(u * res, 0, 0, u * res, -box[0] * u * res, -box[1] * u * res); draw(g); },
    /* x and y in the stage's units, y 0 at its foot; a turn in radians. */
    at(x, y, turn = 0) { const t = `translate3d(${((x + box[0]) * u).toFixed(2)}px,${((y + box[1] + box[3]) * u).toFixed(2)}px,0)${turn ? ` rotate(${turn.toFixed(4)}rad)` : ""}`; if (t !== was) { was = t; el.style.transform = t; } },
    show(v) { const d = v ? "" : "none"; if (el.style.display !== d) el.style.display = d; },
  };
}

/* A film: `n` frames of a thing in motion, painted beforehand side by side,
   and then only slid behind a window. It costs a frame no painting at all.
   draw(g, i) paints one frame about the thing's own foot. A clone is another
   window on the same frames. */
export function film(host, box, u, res, n, draw) {
  const w = Math.ceil(box[2] * u), h = Math.ceil(box[3] * u), one = canvas(w * res, h * res), strip = canvas(w * n * res, h * res), g = one.getContext("2d"), sg = strip.getContext("2d");
  for (let i = 0; i < n; i++) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, one.width, one.height); g.setTransform(u * res, 0, 0, u * res, -box[0] * u * res, -box[1] * u * res); draw(g, i); sg.drawImage(one, i * w * res, 0); }
  const make = (into, pic) => {
    const out = document.createElement("div"); let on = pic, shown = -1, was = "", dim = "";
    out.style.cssText = `position:absolute;left:0;bottom:0;width:${w}px;height:${h}px;overflow:hidden;transform-origin:${-box[0] * u}px ${-box[1] * u}px;will-change:transform;display:none`; pic.style.cssText = `position:absolute;left:0;top:0;width:${w * n}px;height:${h}px;max-width:none;will-change:transform`; out.append(pic); into.append(out);
    return {
      el: out, swap(i) { on = i; },
      frame(i) { i = ((Math.floor(i) % n) + n) % n; if (i !== shown) { shown = i; on.style.transform = `translate3d(${-i * w}px,0,0)`; } },
      at(x, y, turn = 0) { const t = `translate3d(${((x + box[0]) * u).toFixed(1)}px,${((y + box[1] + box[3]) * u).toFixed(1)}px,0)${turn ? ` rotate(${turn.toFixed(3)}rad)` : ""}`; if (t !== was) { was = t; out.style.transform = t; } },
      show(v) { const d = v ? "" : "none"; if (out.style.display !== d) out.style.display = d; },
      fade(v) { const o = v.toFixed(1); if (o !== dim) { dim = o; out.style.opacity = o; } },
    };
  };
  const first = make(host, strip); still(strip, first.swap);
  first.clone = (into = host) => { const c = canvas(strip.width, strip.height); c.getContext("2d").drawImage(strip, 0, 0); const f = make(into, c); still(c, f.swap); return f; };
  return first;
}

/* A drawing kept as a picture: box is [x, y, w, h] in units. */
export function kept(box, k, draw) {
  const cv = canvas(box[2] * k, box[3] * k), c = cv.getContext("2d"); c.scale(k, k); c.translate(-box[0], -box[1]); draw(c);
  return (g) => g.drawImage(cv, box[0], box[1], box[2], box[3]);
}

/* The player's head with what it wears, and no body (og/figure.js, body:
   false): figureOf(options) gives a figure, or null. Drawn once for each face
   and each paint, and kept as a bitmap, so that a stage laid again is never
   without it. */
const heads = new Map();
export const PAPER = "#f6efe0", INK = "#17120f";
export function headOf(own, face, ink, paper) {
  const id = [own.id || "", face, ink, paper].join("|");
  if (!heads.has(id)) { const f = own.figureOf({ face, view: "front", crop: "bust", body: false, size: 340, ink, paper, seed: "course" + face }); heads.set(id, null); if (f) picture(f.svg).then((i) => { const c = canvas(340, 340); c.getContext("2d").drawImage(i, 0, 0, 340, 340); heads.set(id, { c, box: f.box, mid: f.points.head }); }, () => {}); }
  return heads.get(id);
}
/* Laid with the middle of the head at 0, 0; `k` units to one of the figure's. */
export const headOn = (g, h, k) => g.drawImage(h.c, (h.box[0] - h.mid[0]) * k, (h.box[1] - h.mid[1]) * k, h.box[2] * k, h.box[3] * k);
/* The fur of its body: the ink, but for an orangutan, whose hair keeps its
   own color. */
export const furOf = (own, L) => css(L.paint(String(own.who || "").startsWith("orangutan") ? "#B0521F" : INK));

/* An SVG's text as a picture, ready when the promise is. */
export const picture = (svg) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace(/var\([^,()]+,\s*([^()]+)\)/g, "$1")); });

export function skyOn(g, L, w, h, { sun = null, horizon = h * 0.5, seed = 3, clouds = 5, north = false } = {}) {
  const r = mulberry32(seed), gr = g.createLinearGradient(0, 0, 0, horizon); L.sky.forEach((c, i) => gr.addColorStop([0, 0.6, 1][i], css(c))); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (L.stars > 0.1) for (let i = 0; i < 90; i++) { const y = r() ** 1.4 * horizon * 0.6; g.globalAlpha = L.stars * (0.3 + 0.7 * r()) * (1 - y / horizon); g.fillStyle = "#fff8e6"; g.beginPath(); g.arc(r() * w, y, 0.5 + r() * 0.9, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  /* Northern lights, in the winter night. */
  if (north && L.stars > 0.6) { clouds = 1; sun = null; for (let j = 0; j < 3; j++) { const k = ["90,240,170", "110,220,220", "170,130,240"][j]; for (let i = 0; i < w; i += 3) { const y = horizon * (0.5 - j * 0.1) + Math.sin(i / (90 + j * 30) + j) * horizon * 0.12 + Math.sin(i / 31 + j) * 6, t = horizon * (0.3 + 0.12 * Math.sin(i / 57 + j * 2)), gg = g.createLinearGradient(0, y - t, 0, y); gg.addColorStop(0, `rgba(${k},0)`); gg.addColorStop(0.8, `rgba(${k},${0.3 - j * 0.06})`); gg.addColorStop(1, `rgba(${k},0)`); g.fillStyle = gg; g.fillRect(i, y - t, 3, t); } } }
  if (sun) {
    const [x, y, q] = sun, warm = L.night ? "255,170,120" : "255,232,170";
    const halo = g.createRadialGradient(x, y, 0, x, y, q * 11); halo.addColorStop(0, `rgba(${warm},.85)`); halo.addColorStop(0.16, `rgba(${warm},.42)`); halo.addColorStop(0.5, `rgba(${warm},.13)`); halo.addColorStop(1, `rgba(${warm},0)`); g.fillStyle = halo; g.fillRect(0, 0, w, h);
    g.fillStyle = L.night ? "#ffd2a0" : "#fff7df"; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill();
  }
  /* Long evening clouds: a bright underside toward the sun, a cool back. */
  const s = h / 440;
  for (let i = 0; i < clouds; i++) {
    const x = ((i * 0.618 + 0.17) % 1) * w * 1.1, y = horizon * (0.12 + ((i * 0.377 + 0.13) % 1) * 0.62), l = (90 + r() * 170) * s, t = (5 + r() * 9) * s, back = mix(L.sky[1], L.night ? "#6d6aa8" : "#ffffff", 0.45), under = mix(L.sky[2], "#fff3d8", L.night ? 0.1 : 0.5);
    for (const [dy, k, a] of [[0, back, 0.75], [t * 0.36, under, 0.7]]) { g.fillStyle = css(k, a); g.beginPath(); const n = 7, q = mulberry32(i * 31 + 7); g.moveTo(x - l, y + dy); for (let j = 0; j <= n; j++) { const e = j / n, up = Math.sin(e * Math.PI) * t * (0.7 + q() * 1.2); g.quadraticCurveTo(x - l + ((e - 0.5 / n) * 2) * l, y + dy - up * 1.3, x - l + e * 2 * l, y + dy - up * 0.5); } g.quadraticCurveTo(x, y + dy + t * 0.55, x - l, y + dy); g.fill(); }
  }
}
