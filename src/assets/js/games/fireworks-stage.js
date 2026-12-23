/* The stage the shells play on: a night, a town, and what the light does to
   them. Three canvases, back to front:

     back    the sky and its stars, painted once for each size
     air     the shells, drawn by the shared engine (fx/shell-sky.js)
     front   the skyline, its roofs lit by what is open above them, the
             windows, and the harbor's water, which mirrors the air

   The front takes the light of a burst by where it stands: a roof under it
   is brighter than one across the town. The water is the air's own canvas
   turned over, in bands that sway, so whatever is in the sky is in it.

   By day (`day`) the sky is pale and the shells are smoke and ink.

   LESS MOTION. Nothing flies: a shell is one still picture of itself, held
   and then let fade. */

import { createShellSky } from "../fx/shell-sky.js";
import { NIGHT_COLORS, DAY_COLORS } from "./fireworks-shells.js";
import { placeArt } from "./fireworks-places.js";
import { mulberry32 } from "../util/rng.js";

const NIGHT = { sky: ["#070b16", "#0c1220", "#18213a"], ground: [12, 18, 32], dark: "#04060c", edge: "#33415f", sea: "#0a1322", star: "#fff4d6", window: "#ffcb52" };
const DAY = { sky: ["#bcd7ea", "#dbe9f1", "#f3eee2"], ground: [225, 235, 241], dark: "#5d6b78", edge: "#46525d", sea: "#9fbdcc", star: "#ffffff", window: "#f7efd8" };

export function createStage(box, { place = "square", day = false, reduced = false } = {}) {
  const make = () => { const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; box.append(c); return c; };
  const back = make(), air = make(), front = make();
  const look = day ? DAY : NIGHT;
  let w = 0, h = 0, u = 400, dpr = 1, art = null, t = 0, sky = null, glows = [], lit = 0, slow = 0;
  const seed = Math.floor(Math.random() * 2 ** 31);

  function resize(nw, nh) {
    if (!nw || !nh) return;
    w = nw; h = nh; u = Math.max(260, Math.min(760, Math.min(w * 1.05, h)));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    art = placeArt(place, w, h, Math.max(150, Math.min(720, Math.min(w * 0.95, h))));
    for (const c of [back, front]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    sky = createShellSky(air, { ground: look.ground, palette: day ? DAY_COLORS : NIGHT_COLORS, u, keep: false, seed });
    sky.resize(w, h);
    glows = [];
    const b = back.getContext("2d"), g = b.createLinearGradient(0, 0, 0, h), r = mulberry32(91);
    b.scale(dpr, dpr);
    look.sky.forEach((c, i) => g.addColorStop(i / 2, c));
    b.fillStyle = g; b.fillRect(0, 0, w, h);
    if (!day) { b.fillStyle = look.star; for (let i = 0, n = Math.min(120, Math.max(30, (w * h) / 7000)); i < n; i++) { const z = r() < 0.12 ? 1.8 : 1.1; b.globalAlpha = 0.16 + r() * 0.4; b.fillRect(r() * w, r() * art.ground * 0.86, z, z); } }
    paintFront();
  }

  function paintFront() {
    const f = front.getContext("2d");
    f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, front.width, front.height); f.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (art.water) {
      const top = art.water, deep = h - top;
      f.fillStyle = look.sea; f.fillRect(0, top, w, deep);
      const bands = Math.max(10, Math.round(deep / 4)), kx = air.width / w, ky = air.height / h;
      f.globalCompositeOperation = day ? "multiply" : "lighter";
      for (let i = 0; i < bands; i++) {
        const p = i / bands, y = top + p * deep, sway = Math.sin(t * 1.7 + i * 0.9) * (1.5 + p * 7) + Math.sin(t * 0.8 + i * 2.1) * (1 + p * 4);
        const from = top * (1 - (i + 1) / bands);
        f.globalAlpha = (day ? 0.3 : 0.62) * (1 - p * 0.45);
        f.drawImage(air, 0, Math.max(0, from) * ky, w * kx, (top / bands) * ky, sway, y, w, deep / bands + 0.6);
      }
      f.globalCompositeOperation = "source-over"; f.globalAlpha = 1;
    }
    f.lineJoin = "round";
    f.fillStyle = look.dark; f.fill(art.fill);
    f.strokeStyle = look.edge; f.lineWidth = 1.2; f.stroke(art.fill);
    f.lineWidth = 1; f.stroke(art.lines);
    if (!day) for (const b of glows) {
      const a = t - b.at;
      if (a <= 0 || a > 1.5) continue;
      const k = Math.min(1, a / 0.05) * (1 - a / 1.5) ** 2 * b.k, far = f.createRadialGradient(b.x, b.y, b.r * 0.3, b.x, b.y, u * 1.1 + b.r), c = NIGHT_COLORS[b.c].join(",");
      far.addColorStop(0, `rgba(${c},1)`); far.addColorStop(0.45, `rgba(${c},.55)`); far.addColorStop(1, `rgba(${c},0)`);
      f.globalAlpha = Math.min(1, k); f.strokeStyle = far; f.lineWidth = 2; f.stroke(art.fill); f.lineWidth = 1.2; f.stroke(art.lines);
      f.globalAlpha = Math.min(0.2, k * 0.2); f.fillStyle = far; f.fill(art.fill);
    }
    f.globalAlpha = 1; f.fillStyle = look.window; f.beginPath();
    for (let i = 0, n = Math.round(lit); i < n && i < art.lights.length; i++) { const [x, y, lw, lh, round] = art.lights[i]; if (round) { f.moveTo(x + lw, y + lw / 2); f.arc(x + lw / 2, y + lw / 2, lw / 2, 0, Math.PI * 2); } else f.rect(x, y, lw, lh); }
    f.fill();
  }

  /* A frame over 12 ms, thirty times running, gives up some finery. */
  function step(dt) {
    t += dt;
    const t0 = performance.now(), n = sky.draw(t);
    lit += (Math.min(art.lights.length, n * 2) - lit) * Math.min(1, dt * 1.4);
    glows = glows.filter((b) => t - b.at < 1.6);
    paintFront();
    slow = performance.now() - t0 > 12 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 30) { slow = 0; sky.ease(sky.spare + 1); }
    return n;
  }
  function send(events) {
    for (const e of events) {
      const v = { ...e, t: e.t + t };
      sky.add(v);
      if (e.kind === "shell" && e.r > 20) glows.push({ at: v.t + e.lift, x: e.x, y: e.y, r: e.r, c: e.c1, k: e.glow ? 0.95 : 0.4 });
    }
  }
  /* With less motion: the events as they stand half a second after the last
     of them opens, held, then faded. */
  let hush = 0;
  function still(events, hold = 2200) {
    clearTimeout(hush);
    air.style.transition = "none"; air.style.opacity = "1";
    sky.wipe();
    const one = createShellSky(air, { ground: look.ground, palette: day ? DAY_COLORS : NIGHT_COLORS, u, seed });
    one.resize(w, h);
    let at = 0;
    for (const e of events) { one.add({ ...e, smoke: false }); at = Math.max(at, e.kind === "spray" ? e.t + Math.min(1.2, (e.lasts || 1.1) * 0.6) : e.t + (e.lift || 0.5) + 0.5); }
    one.draw(at);
    paintFront();
    hush = setTimeout(() => { air.style.transition = "opacity .8s linear"; air.style.opacity = "0"; }, hold);
  }
  function clear() { clearTimeout(hush); air.style.opacity = "1"; resize(w, h); lit = 0; }
  resize(box.clientWidth, box.clientHeight);
  return { resize, step, send, still, clear, remove() { clearTimeout(hush); for (const c of [back, air, front]) c.remove(); }, get now() { return t; }, get size() { return { w, h, u }; }, reduced, get spare() { return sky.spare; } };
}
