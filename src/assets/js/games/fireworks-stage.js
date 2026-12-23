/* The stage the shells play on: a night, a town, and what the light does to
   them. Three canvases, back to front:

     back    the sky and its stars, painted once for each size
     air     the shells, drawn by the shared engine (fx/shell-sky.js)
     front   the skyline, its roofs lit by what is open above them, the
             windows, and the harbor's water, which mirrors the air

   The front takes the light of a burst by where it stands: a roof under it
   is brighter than one across the town. The water is the air's own canvas
   turned over, in bands that sway, so whatever is in the sky is in it.

   THE CROWD (crowd(n), an endless show) is fifty figures at the foot, one for
   each two people, those at the edges the first to go. A burst lights their
   heads and shoulders on the side it stands, and for a moment they look up.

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
    glows = []; seat();
    const b = back.getContext("2d"), g = b.createLinearGradient(0, 0, 0, h), r = mulberry32(91);
    b.scale(dpr, dpr);
    look.sky.forEach((c, i) => g.addColorStop(i / 2, c));
    b.fillStyle = g; b.fillRect(0, 0, w, h);
    if (!day) { b.fillStyle = look.star; for (let i = 0, n = Math.min(120, Math.max(30, (w * h) / 7000)); i < n; i++) { const z = r() < 0.12 ? 1.8 : 1.1; b.globalAlpha = 0.16 + r() * 0.4; b.fillRect(r() * w, r() * art.ground * 0.86, z, z); } }
    paintFront();
  }

  /* ---- the crowd ---- */
  const FIGURES = 50, ROW = FIGURES / 2;
  let people = null, watching = 0, cheer = 0;
  function seat() {
    if (!people) return;
    const r = mulberry32(2609), k = Math.max(0.5, Math.min(1.5, (u - 130) / 300)), wide = Math.min(w - 20, ROW * 28.8 * k);
    people.k = k; people.bank = 16 * k;
    people.list.forEach((f, i) => {
      const row = i % 2, n = (i - row) / 2;
      f.row = row; f.x = (w - wide) / 2 + (wide * (n + 0.5 + row * 0.5)) / (ROW + 0.5) + (r() - 0.5) * 3 * k;
      f.k = k * (0.92 + r() * 0.16); f.up = r() < 0.4; f.rank = Math.abs(n - ROW / 2) + r() * 7;
    });
    [...people.list].sort((a, b) => a.rank - b.rank).forEach((f, i) => { f.rank = i; });
  }
  function crowd(n) {
    const fresh = !people;
    if (fresh) { people = { list: Array.from({ length: FIGURES }, () => ({ here: 0 })) }; seat(); }
    watching = Math.ceil(n / 2);
    if (fresh || reduced) for (const f of people.list) f.here = f.rank < watching ? 1 : 0;
  }
  function movePeople(dt) {
    cheer = Math.max(0, cheer - dt);
    for (const f of people.list) f.here += Math.max(-dt * 1.6, Math.min(dt * 2.4, (f.rank < watching ? 1 : 0) - f.here));
  }
  /* The strongest light on a place at the foot, its color, and the side. */
  function lightAt(x) {
    let k = 0, c = 0, side = 0;
    for (const b of glows) {
      const a = t - b.at;
      if (a <= 0 || a > 1.5) continue;
      const v = Math.min(1, a / 0.08) * (1 - a / 1.5) ** 1.6 * b.k * Math.max(0, 1 - Math.abs(b.x - x) / (u * 1.3));
      if (v > k) { k = v; c = b.c; side = Math.max(-1, Math.min(1, (b.x - x) / (u * 0.35))); }
    }
    return [k, c, side];
  }
  function drawPeople(f) {
    f.fillStyle = look.dark; f.fillRect(0, h - people.bank, w, people.bank);
    for (const row of [0, 1]) {
      const foot = h - (row ? 0 : 10 * people.k), tone = day ? (row ? "#2f3a44" : "#4b5863") : row ? "#2b3550" : "#1c2438";
      for (const p of people.list) {
        if (p.row !== row || p.here <= 0.01) continue;
        const z = p.k, y = foot + (1 - p.here) * 30 * z, [k, c, side] = day ? [0, 0, 0] : lightAt(p.x), rgb = NIGHT_COLORS[c].join(","), head = p.x + side * k * 1.4 * z, top = y - 21.3 * z - k * z;
        f.fillStyle = tone; f.strokeStyle = look.dark; f.lineWidth = 1.2;
        f.beginPath();
        f.moveTo(p.x - 7.5 * z, y + z); f.lineTo(p.x - 7.5 * z, y - 9 * z);
        f.quadraticCurveTo(p.x - 7.5 * z, y - 16 * z, p.x, y - 16 * z); f.quadraticCurveTo(p.x + 7.5 * z, y - 16 * z, p.x + 7.5 * z, y - 9 * z); f.lineTo(p.x + 7.5 * z, y + z); f.closePath();
        f.moveTo(head + 4.7 * z, top); f.arc(head, top, 4.7 * z, 0, Math.PI * 2);
        f.fill(); f.stroke();
        if (p.up && cheer > 0) { f.strokeStyle = tone; f.lineWidth = 3.2 * z; f.beginPath(); f.moveTo(p.x - 6 * z, y - 10 * z); f.lineTo(p.x - 10.5 * z, y - 22 * z); f.moveTo(p.x + 6 * z, y - 10 * z); f.lineTo(p.x + 10.5 * z, y - 22 * z); f.stroke(); }
        if (k < 0.03) continue;
        /* The lit side: the face turned up to it, and the shoulder. */
        f.fillStyle = `rgba(${rgb},${Math.min(0.95, k)})`; f.beginPath(); f.arc(head + side * 0.9 * z, top - 0.7 * z, 3.5 * z, 0, Math.PI * 2); f.fill();
        f.strokeStyle = `rgba(${rgb},${Math.min(0.85, k * 0.8)})`; f.lineWidth = 1.6 * z; f.beginPath();
        f.moveTo(p.x - 6.4 * z * (side > 0.4 ? 0 : 1), y - (side > 0.4 ? 15.3 : 11) * z); f.quadraticCurveTo(p.x + side * 3 * z, y - 16.4 * z, p.x + 6.4 * z * (side < -0.4 ? 0 : 1), y - (side < -0.4 ? 15.3 : 11) * z); f.stroke();
      }
    }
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
    if (people) drawPeople(f);
  }

  /* A frame over 12 ms, thirty times running, gives up some finery. */
  function step(dt) {
    t += dt;
    const t0 = performance.now(), n = sky.draw(t);
    lit += (Math.min(art.lights.length, n * 2) - lit) * Math.min(1, dt * 1.4);
    glows = glows.filter((b) => t - b.at < 1.6);
    if (people) movePeople(dt);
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
  return { resize, step, send, still, clear, crowd, cheer(s = 0.9) { cheer = reduced ? 0 : s; }, remove() { clearTimeout(hush); for (const c of [back, air, front]) c.remove(); }, get now() { return t; }, get size() { return { w, h, u }; }, reduced, get spare() { return sky.spare; } };
}
