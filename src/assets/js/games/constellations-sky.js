/* The sky of Star by Star: what hangs, what flies, and the hill.
   Back to front, each on a canvas no larger than it needs:

     back    the true stars round the figure, faint, and the Milky Way
     figure  the lines and the picture, once the figure is whole
     stars   the figure's own, one small canvas each, painted once; the
             browser makes them come and shimmer
     mark    the ring where the next one goes
     flights the rocket with its sparks: two, for the sparks of one line are
             still falling when the next line begins
     air     the bursts, by the shells' engine (fx/shell-sky.js)
     low     what burns on the ground at the end: over the hill it is a layer
             of its own, and below that it is laid into the front
     front   the hill and the lake (games/scenery/), as tall as they are

   How sharp each one is, and what a slow device gives up, is the one rule for
   every game (scenery/sharp.js).

   THE ROCKET IS THE LINE. It stands where the typing stands: each right key
   lifts it, each word sheds a few sparks, a wrong key knocks it aside with a
   puff of smoke, and the last key opens it where the star belongs.

   A STAR IS AS BRIGHT AS IT IS. Its size is its measured brightness, and its
   burst has its true color. What the typing decides is how clearly it is
   seen: `clear` from 1, sharp and with rays, to 0, soft in a haze. */
import { createShellSky } from "../fx/shell-sky.js";
import { throwShell, lights, NIGHT_COLORS, C } from "./fireworks-shells.js";
import { createScenery } from "./scenery/engine.js";
import { createSharp, quick } from "./scenery/sharp.js";
import hill from "./scenery/places/hill.js";
import { mulberry32 } from "../util/rng.js";
import { FIELD } from "./constellation-field.js";
import { lens, lay as flat } from "./constellations-place.js";
import { plateBits, lay, pointsOf } from "./constellations-draw.js";
import { pictureOf } from "./constellations-figures.js";

const TAU = Math.PI * 2, D = Math.PI / 180, TINT = [[255, 249, 234], [255, 200, 150], [184, 208, 255]], BURST = [[C.SILVER, C.WHITE, C.GOLD], [C.ORANGE, C.GOLD, C.RED], [C.BLUE, C.SILVER, C.WHITE]];
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/* The middle line of the Milky Way, [right ascension, declination, width in
   degrees, how bright], from the galaxy's own pole and center. */
export const MILKY = Array.from({ length: 180 }, (_, i) => { const l = i * 2, pole = 27.12825 * D, x = (122.93192 - l) * D, dec = Math.asin(Math.cos(pole) * Math.cos(x)) / D, ra = 192.85948 + Math.atan2(Math.sin(x), -Math.sin(pole) * Math.cos(x)) / D, near = Math.cos(l * D); return [(ra + 360) % 360, dec, 6.5 + 3 * Math.max(0, near), 0.55 + 0.45 * near]; });
const GRAIN = (() => { const rand = mulberry32(41), out = []; for (let i = 0; i < 5200; i++) { const [ra, dec, wide, much] = MILKY[Math.floor(rand() * 180)]; if (rand() > much) continue; const n = (rand() + rand() + rand() - 1.5) * wide * 1.5, m = (rand() - 0.5) * 4, a = rand() * TAU; out.push([ra + (Math.cos(a) * n + m) / Math.max(0.25, Math.cos(dec * D)), dec + Math.sin(a) * n, 0.1 + rand() * 0.22]); } return out; })();

let known = null;   // how slow this device has proved, for the next round
export function createHeavens(box, { reduced = false, still = false, later = false } = {}) {
  /* A canvas on the stage, and at(): where it lies and how many pixels it has,
     in px of the stage. Its size is written only when it changes, for that
     empties it. */
  function sheet(mark, inside = box) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), s = { c, g, x: 0, y: 0, w: 0, h: 0, k: 1, on: true };
    c.setAttribute("aria-hidden", "true"); c.dataset.sharp = mark; c.style.cssText = "position:absolute;inset:0 auto auto 0;display:block;pointer-events:none"; if (inside) inside.append(c);
    s.at = (x, y, w, h, k) => {
      const q = window.devicePixelRatio || 1, W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)); x = Math.round(x * q) / q; y = Math.round(y * q) / q; let fresh = false;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; fresh = true; } if (s.w !== w || s.h !== h) { c.style.width = `${w}px`; c.style.height = `${h}px`; }
      if (s.x !== x || s.y !== y) c.style.transform = x || y ? `translate(${x}px,${y}px)` : ""; Object.assign(s, { x, y, w, h, k }); s.show(true); return fresh;
    };
    /* The pen, in px of the stage, on a canvas wiped clean. */
    s.pen = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s.k, 0, 0, s.k, -s.x * s.k, -s.y * s.k); return g; };
    s.show = (on) => { if (s.on !== on) { s.on = on; c.style.display = on ? "block" : "none"; } };
    return s;
  }
  const hold = (css) => { const e = document.createElement("div"); e.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;${css}`; box.append(e); return e; };
  const back = sheet("ground"), figure = sheet("near"), lit = hold("width:100%;height:100%"), mark = sheet("near"), flights = [0, 1].map(() => ({ s: sheet("near"), sparks: [] })), air = sheet("wide"), over = hold("overflow:hidden"), low = sheet("wide", over), fronts = [sheet("ground"), sheet("ground")];
  for (const v of [figure, mark, flights[0].s, flights[1].s, low, fronts[1]]) v.show(false);
  const parts = [back.c, figure.c, lit, mark.c, ...flights.map((v) => v.s.c), air.c, over, ...fronts.map((v) => v.c)], bg = back.g;
  let w = 0, h = 0, u = 400, t = 0, sky = null, ground = null, land = null, glows = [], lastGlow = -9, busyLow = false;
  let fig = null, L = null, view = null, from = null, placed = [], order = [], next = 0, whole = 0, thick = 1.6, cut = null, bits = null, small = null, drawn = false, ring = -1, flight = flights[0];
  const rocket = { on: false, want: 0, at: 0, knock: 0, side: 1, gone: 0 };
  const rand = mulberry32(Math.floor(Math.random() * 2 ** 31));

  const sharp = createSharp({ gives: ["ground", "near"] }), held = window.__ttSlowShow || 0;
  if (known === null) known = quick() ? 0 : 2; if (held || known) sharp.begin(held || known);
  /* A device that has given up more than some movement. */
  const slow = () => sharp.level > 1;
  const near = () => sharp.of("near", 1, 1), wide = () => sharp.of("wide", w, h, { most: slow() ? 1.5 : 2 });
  let bursts = [], cutAt = 0, lean = 0, built = "", builds = 0, waiting = null, top = 0;
  /* The back while the sky turns is painted in every frame, and nobody can
     read a star that moves. */
  const backAt = (most = 3) => back.at(0, 0, w, h, sharp.of("ground", w, h, { most, budget: 4e6 }));
  /* As sharp as the level says. What is painted already and stands still is
     left as it is, unless it can be sharper now; `anew` paints it all. What
     this empties is painted again before the frame is shown. */
  function fine(anew) {
    const k = back.k; if (anew || (!from && k < sharp.of("ground", w, h, { budget: 4e6 }) - 0.01)) { backAt(from ? 2 : 3); if (view && !from) paintSky(view); }
    if (anew || reduced) hillside(0);
    sky.resize(w, h); ground.resize(w, h); bursts = []; sky.ease(slow() ? 2 : 0); ground.ease(slow() ? 2 : 0);
    if (anew || (bits && cutAt < near())) uncut(); if (anew) for (const p of placed) if (p) p.s.k = 0; ring = -1;
  }
  function resize(nw, nh) {
    const as = `${nw} ${nh} ${window.devicePixelRatio}`; if (!nw || !nh || built === as) return;
    built = as; builds++;
    w = nw; h = nh; u = Math.max(240, Math.min(760, Math.min(w * 1.05, h * 1.1))); thick = Math.max(1.35, Math.min(2.2, u / 330));
    /* `shared` keeps a dying spark from glittering fast: the willows beside a
       finished figure flashed four times in a second without it. */
    const engine = (s) => createShellSky(s.c, { ground: [8, 13, 30], palette: NIGHT_COLORS, u, keep: false, seed: 7, shared: true, dots: wide });
    sky = engine(air); ground = engine(low); glows = []; lastGlow = -9;
    land = createScenery(hill, { w, h, dpr: sharp.of("ground", w, h / 3), hour: "night", season: "summer", weather: "clear", reduced, people: Math.max(5, Math.min(11, Math.round(w / 130))) });
    /* Nothing of the hill stands higher than this, its smallest smoke and all. */
    top = Math.max(0, Math.floor(floor() - 40 * land.S)); over.style.width = `${w}px`; over.style.height = `${top}px`;
    if (fig) { view = frameOf(fig); from = null; } fine(true);
    if (waiting) { const f = waiting; waiting = null; open(...f); }
  }
  /* The hill is painted on whichever of its two canvases is out of sight, a
     few pieces in a frame, and is shown when it is whole. */
  let paint = null, pieces = 24, done = 0, beat = 0, since = 0;
  const hill_ = (f, dt) => land.parts(f.g, t, dt, { glows, u, under: sharp.level > 1 ? [back.c] : [back.c, air.c], low: busyLow ? low.c : null, sharp: f.k, top });
  const ready = (f) => f.at(0, top, w, h - top, sharp.of("ground", w, h - top));
  const hillside = (dt) => { paint = null; ready(fronts[0]); fronts[1].show(false); for (const _ of hill_(fronts[0], dt)) { /* all of it at once */ } beat = 0; };
  function someHill(every) {
    if (!paint) { if (++beat < every) return; ready(fronts[1]); fronts[1].show(false); paint = hill_(fronts[1], since); since = 0; done = 0; beat = 0; }
    for (let n = Math.ceil(pieces / (slow() ? 24 : every)); n > 0; n--) { done++; if (paint.next().done) { paint = null; pieces = done; fronts.reverse(); fronts[0].show(true); fronts[1].show(false); return; } }
  }
  /* The part of the sky a figure stands in, so that its picture fits above
     the hill. */
  /* The highest of its mountains stands 196 (scenery/places/hill.js). */
  const floor = () => h - 198 * (land ? land.S : 1);
  function frameOf(f) {
    /* How far the figure and its picture reach on each side, as they lean. */
    const l = flat(f), co = Math.cos(lean), si = Math.sin(lean), pic = pictureOf(f.con), round = pic ? pointsOf(pic) : [];
    const X = [...l.stars, ...round].map(([x, y]) => [x * co - y * si, x * si + y * co]), far = (q, s) => Math.max(...X.slice(0, l.stars.length).map((v) => v[q] * s + 0.07), ...X.slice(l.stars.length).map((v) => v[q] * s));
    const R = [far(1, -1), far(0, 1), far(1, 1), far(0, -1)], top = Math.max(14, h * 0.035), high = floor() - top - 4, wide = Math.min(w - 28, 760), r = Math.min(wide / (R[1] + R[3]), high / (R[0] + R[2]));
    return { ra: f.ra, dec: f.dec, cx: l.cx, cy: l.cy, lean, scale: r / l.far, r, x: w / 2 + ((R[3] - R[1]) / 2) * r, y: top + R[0] * r + (high - (R[0] + R[2]) * r) / 2 };
  }
  function paintSky(v) {
    const g = bg, at = lens(v.ra, v.dec), co = Math.cos(v.lean) * v.scale, si = Math.sin(v.lean) * v.scale, put = ([a, b]) => { a -= v.cx; b -= v.cy; return [v.x + a * co - b * si, v.y + a * si + b * co]; };
    g.setTransform(back.k, 0, 0, back.k, 0, 0); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#040817"); gr.addColorStop(0.55, "#0b1330"); gr.addColorStop(1, "#1d2850"); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, w, h);
    /* The Milky Way: soft light with a brighter heart, dust that parts it, and
       a grain too fine to be told apart, which is what it is. */
    const deg = D * v.scale, seen = (x, y, q) => x > -q && x < w + q && y > -q && y < h + q;
    const cloud = (x, y, q, c, a) => { const s = g.createRadialGradient(x, y, 0, x, y, q); s.addColorStop(0, `rgba(${c},${a})`); s.addColorStop(0.5, `rgba(${c},${a * 0.45})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(x - q, y - q, q * 2, q * 2); };
    const step = Math.max(0.4, Math.min(1, 90 / (deg * 2)));
    g.globalCompositeOperation = "lighter";
    for (const [i, [ra, dec, wide, much]] of MILKY.entries()) { const p = at(ra, dec); if (!p) continue; const [x, y] = put(p), q = wide * deg; if (!seen(x, y, q * 1.6)) continue; const ox = Math.sin(i * 1.7) * q * 0.3, oy = Math.cos(i * 2.9) * q * 0.3; cloud(x + ox, y + oy, q * (1.15 + 0.3 * Math.sin(i * 2.3)), "150,164,226", 0.085 * much * step); cloud(x - ox * 0.6, y - oy * 0.6, q * 0.52, "226,216,236", 0.085 * much * step); if (i % 5 === 0) cloud(x + oy, y - ox, q * 0.34, "240,190,200", 0.07 * much * step); }
    for (const [ra, dec, a] of GRAIN) { const p = at(ra, dec); if (!p) continue; const [x, y] = put(p); if (!seen(x, y, 2)) continue; g.fillStyle = `rgba(214,220,250,${a})`; g.fillRect(x, y, 1, 1); }
    g.globalCompositeOperation = "source-over";
    for (const [i, [ra, dec, wide, much]] of MILKY.entries()) { if (much < 0.62) continue; const p = at(ra, dec); if (!p) continue; const [x, y] = put(p), q = wide * deg * (0.2 + 0.12 * Math.sin(i * 1.3)); if (seen(x, y, q * 3)) cloud(x + Math.sin(i * 0.9) * q, y + Math.cos(i * 1.4) * q, q * 1.5, "9,14,36", 0.34 * (much - 0.5)); }
    /* The dark cloud beside the Cross, uneven, as dust is. */
    for (const [ra, dec, size] of [[192.4, -62.6, 2.6], [195.6, -63.4, 2.3], [190.6, -64.2, 1.9], [194.2, -61.4, 1.7], [197.6, -64.6, 1.5], [189.4, -62.9, 1.1]]) { const p = at(ra, dec); if (!p) continue; const [x, y] = put(p), rr = size * deg; if (x < -rr || x > w + rr || y < -rr || y > h + rr) continue; const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, "rgba(9,14,36,.5)"); q.addColorStop(0.5, "rgba(9,14,36,.34)"); q.addColorStop(1, "rgba(9,14,36,0)"); g.fillStyle = q; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    const own = fig ? fig.stars : [];
    for (let i = 0; i < FIELD.length; i += 4) {
      const ra = FIELD[i] / 100, dec = FIELD[i + 1] / 100, p = at(ra, dec); if (!p) continue; const [x, y] = put(p); if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
      if (own.some((s) => Math.abs(s[1] - dec) < 0.05 && Math.abs(s[0] - ra) * Math.cos(dec * D) < 0.05)) continue;
      const m = FIELD[i + 2] / 10, c = TINT[FIELD[i + 3]]; g.fillStyle = css(c, Math.max(0.3, 0.8 - m * 0.08)); g.beginPath(); g.arc(x, y, Math.max(0.55, 1.75 - m * 0.2) * Math.max(0.85, thick / 1.8), 0, TAU); g.fill();
    }
  }
  const starAt = (i) => { const [a, b] = L.stars[i], co = Math.cos(view.lean), si = Math.sin(view.lean); return [view.x + (a * co - b * si) * view.r, view.y + (a * si + b * co) * view.r]; };

  const clear = () => { for (const p of placed) if (p) p.s.c.remove(); figure.show(false); mark.show(false); ring = -1; for (const f of flights) { f.sparks = []; f.s.show(false); } };
  /* Another figure: the sky turns to it. `go` is the order its stars go up. */
  function open(f, go, leans = 0) {
    if (!land) { waiting = [f, go, leans]; return; }
    lean = leans;
    const old = fig && view; fig = f; L = flat(f); uncut(); view = frameOf(f); order = go; clear(); placed = f.stars.map(() => null); next = 0; whole = 0; Object.assign(rocket, { on: false, want: 0, at: 0, knock: 0 });
    /* The short way round, and no pole in the middle of the picture. */
    if (old && !reduced && !still) { let d = view.ra - old.ra; d = ((d + 540) % 360) - 180; const q = Math.atan2(Math.sin(view.lean - old.lean), Math.cos(view.lean - old.lean)); from = { v: { ...old, ra: view.ra - d, lean: view.lean - q }, at: t }; backAt(2); } else { from = null; backAt(); paintSky(view); }
  }
  const between = (a, b, k) => Object.fromEntries(Object.keys(b).map((q) => [q, q === "scale" || q === "r" ? Math.exp(Math.log(a[q]) + (Math.log(b[q]) - Math.log(a[q])) * k) : a[q] + (b[q] - a[q]) * k]));

  /* ---- the rocket ---- */
  const track = (k) => { const [x, y] = starAt(order[next]), x0 = w / 2 + (x - w / 2) * 0.35, y0 = h - 30 * land.S, e = 1 - (1 - k) ** 1.35; return [x0 + (x - x0) * k + Math.sin(k * Math.PI) * (x < w / 2 ? -1 : 1) * u * 0.035, y0 + (y - y0) * e]; };
  function lift(k) { asked = true; if (next >= order.length) return; if (!rocket.on) { rocket.on = true; rocket.at = 0; flight = flights[next % 2]; flight.sparks = []; } rocket.want = Math.min(0.93, k * 0.93); if (!reduced) shed(2, 34); }
  function shed(n, v, smoke = false) { const [x, y] = track(rocket.at); for (let i = 0; i < n; i++) { const a = smoke ? rand() * TAU : TAU / 4 + (rand() - 0.5) * 1.3; flight.sparks.push({ x, y, dx: Math.cos(a) * v * (0.4 + rand()), dy: Math.sin(a) * v * (0.4 + rand()), t, life: smoke ? 0.9 + rand() * 0.5 : 0.35 + rand() * 0.5, smoke, c: rand() < 0.3 ? 1 : 0 }); } if (flight.sparks.length > 160) flight.sparks.splice(0, flight.sparks.length - 160); }
  function word() { if (!reduced && rocket.on) shed(9, 78); }
  function slip() { asked = true; rocket.knock = 1; rocket.side = -rocket.side; if (!reduced && rocket.on) shed(5, 20, true); }
  /* The line is done: the rocket opens, and the star is left hanging. */
  function place(clear) {
    asked = true;
    const i = order[next], s = fig.stars[i], [x, y] = starAt(i), mag = s[2]; placed[i] = { at: t + (reduced ? 0 : 0.16), clear, seed: rand() * 9, s: sheet("near", lit) }; placed[i].s.show(false);
    if (!reduced) {
      const id = mag < 1 ? "chrysanthemum" : mag < 2 ? "eye" : mag < 3 ? "peony" : mag < 3.8 ? "dahlia" : "hoop", size = Math.max(0.52, 1.12 - mag * 0.14);
      const ev = throwShell(id, { t: 0, x, y, w, h, u, rand, colors: BURST[s[3]], size, lift: 0.01, foot: h }).map((e) => ({ ...e, bare: true, lift: e.kind === "shell" && e.lift ? 0 : e.lift, smoke: clear < 0.7 }));
      framed(ev); lastGlow = lights(ev, lastGlow - t) + t; for (const e of ev) { sky.add({ ...e, t: e.t + t }); if (e.glow) glows.push({ at: t, x, y, r: e.r, rgb: NIGHT_COLORS[e.c1], k: mag < 1.5 ? 0.95 : 0.7 }); }
    }
    next++; Object.assign(rocket, { on: false, want: 0, at: 0, knock: 0 });
    return s;
  }
  /* On a slow device the bursts' canvas is only as large as what is open. */
  function framed(ev) {
    if (!slow()) return; bursts = bursts.filter((b) => b[4] > t);
    for (const e of ev) if (e.r) bursts.push([e.x - e.r * 1.2, e.y - e.r * 1.2, e.x + e.r * 1.2, e.y + e.r * 1.2 + u * 0.4, t + e.t + (e.lift || 0) + 4]);
    const m = (q, f) => f(...bursts.map((b) => b[q])), x = Math.max(0, Math.floor(m(0, Math.min))), y = Math.max(0, Math.floor(m(1, Math.min))); sky.frame([x, y, Math.ceil(Math.min(w, m(2, Math.max))) - x, Math.ceil(Math.min(h, m(3, Math.max))) - y]);
  }
  /* The last is placed: lines, then the picture, and fans from the shore. */
  function finish() {
    whole = t + (reduced ? 0 : 0.7);
    if (reduced) return;
    const ev = throwShell("fans", { t: 1.9, x: w / 2, y: h * 0.4, w, h, u: u * 0.62, rand, foot: h - 34 * land.S, colors: BURST[0] });
    /* Where there is room beside the figure, a willow on each side of it. */
    if (w > 900 && slow()) sky.frame();
    if (w > 900) for (const [i, q] of [0.13, 0.87].entries()) for (const e of throwShell("willow", { t: 2.5 + i * 0.5, x: w * q, y: h * 0.26, w, h, u, rand, foot: h, size: 0.9, lift: 0.7 })) { const v = { ...e, t: e.t + t, smoke: false, glow: false }; sky.add(v); if (e.kind === "shell") glows.push({ at: v.t + e.lift, x: e.x, y: e.y, r: e.r, rgb: NIGHT_COLORS[e.c1], k: 0.4 }); } lastGlow = lights(ev, lastGlow - t) + t; for (const e of ev) { ground.add({ ...e, t: e.t + t }); if (e.wide) for (const q of [0.2, 0.5, 0.8]) glows.push({ at: t + e.t + 0.2, x: w * q, y: h - 90 * land.S, r: 20, rgb: NIGHT_COLORS[C.GOLD], k: 0.32, lasts: 1.4 }); }
  }
  /* Nightfall and dawn, for a night's sky: light laid over the stars behind
     the figure, by its strength alone, so that it costs nothing to change. */
  let glow = null;
  function light(k) {
    if (!glow) { glow = document.createElement("div"); glow.style.cssText = "position:absolute;inset:0;pointer-events:none;background:linear-gradient(#24386f 0%,#5d6aa5 38%,#d99a7c 66%,#ffcf8f 82%)"; back.c.after(glow); }
    const s = k.toFixed(2); if (glow.style.opacity !== s) glow.style.opacity = s;
  }
  /* All at once, for a picture of a finished figure or one part way. */
  function show(clears, whole_ = true) { clears.forEach((c, q) => { if (c != null) placed[order[q]] = { at: t - 9, clear: c, seed: q, s: sheet("near", lit) }; }); next = clears.filter((c) => c != null).length; if (whole_) whole = t - 9; }

  /* A star is painted once, when it is placed; then the browser brings it up
     out of the dark and makes it shimmer, which costs a frame nothing. */
  function star(i, p) {
    const age = t - p.at, up = reduced ? 1 : Math.min(1, age / 0.25); if (!(up > 0)) return; if (!p.s.k || p.s.k < near()) paintStar(i, p);
    const shine = Math.round(up * (reduced || slow() ? 1 : 0.95 + 0.05 * Math.sin(t * 1.7 + p.seed)) * 50) / 50; if (p.shine !== shine) p.s.c.style.opacity = p.shine = shine;
  }
  function paintStar(i, p) {
    const s = fig.stars[i], [x, y] = starAt(i), c = TINT[s[3]], size = thick * Math.max(1.1, 3.4 - s[2] * 0.56), clear = p.clear, reach = size * (5 + (1 - clear) * 6), r = Math.ceil(clear < 0.7 ? size * 11.4 : reach);
    p.s.at(x - r, y - r, r * 2, r * 2, near()); const g = p.s.pen();
    const halo = g.createRadialGradient(x, y, 0, x, y, reach); halo.addColorStop(0, css(c, 0.5 - (1 - clear) * 0.2)); halo.addColorStop(0.35, css(c, 0.15 + (1 - clear) * 0.1)); halo.addColorStop(1, css(c, 0)); g.fillStyle = halo; g.fillRect(x - reach, y - reach, reach * 2, reach * 2);
    /* A hazy star hangs in a wisp, wider than it is tall. */
    if (clear < 0.7) for (let n = 0; n < 3; n++) { const dx = Math.sin(p.seed + n * 2.1) * size * 2.4, dy = Math.cos(p.seed + n * 1.7) * size * 0.9, q = g.createRadialGradient(0, 0, 0, 0, 0, size * 5); q.addColorStop(0, `rgba(176,188,222,${0.24 * (1 - clear)})`); q.addColorStop(1, "rgba(176,188,222,0)"); g.save(); g.translate(x + dx, y + dy); g.scale(1.7, 0.7); g.fillStyle = q; g.fillRect(-size * 5, -size * 5, size * 10, size * 10); g.restore(); }
    g.fillStyle = css(c, 0.55 + 0.45 * clear); g.beginPath(); g.arc(x, y, size * (0.86 + 0.14 * clear), 0, TAU); g.fill();
    if (clear > 0.7) { const l = size * (s[2] < 1.6 ? 3.6 : 2.5); g.strokeStyle = css(c, 0.72); g.lineWidth = thick * 0.6; g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); g.moveTo(x, y - l); g.lineTo(x, y + l); g.stroke(); }
  }
  const uncut = () => { cut = bits = small = null; drawn = false; figure.of = 0; };
  /* The picture is cut a body at a time while the lines are typed, and what is
     left of it when the figure is whole. */
  function carve(all) {
    const pic = pictureOf(fig.con); if (!pic || (cut && cut.whole)) return; if (!bits) bits = plateBits(pic, { r: view.r, dpr: (cutAt = near()), stars: L.stars });
    do { const { value, done } = bits.next(); if (done) { cut.whole = true; return; } cut = value; } while (all);
  }
  /* A copy with fewer pixels, for as long as the picture is coming out of the
     dark, since all of it changes in every frame of that. */
  function smaller(k) { const c = document.createElement("canvas"); c.width = Math.round(cut.w * k); c.height = Math.round(cut.h * k); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cut.canvas, 0, 0, c.width, c.height); return { ...cut, canvas: c }; }
  /* The lines, and the picture that comes out of the stars. When both are
     whole they are not painted again. */
  function drawFigure() {
    const a = reduced ? 9 : t - whole, pic = pictureOf(fig.con); if (drawn || a <= 0) return; const comes = a < 3.3, k = comes ? Math.min(near(), slow() ? 1.25 : 2) : Math.max(near(), cutAt);
    if (pic && (!cut || a > 1.3)) carve(a > 1.3); if (pic && cut.whole && comes) small ||= k < cutAt ? smaller(k) : cut;
    if (figure.of !== k) {
      const at = fig.stars.map((_, i) => starAt(i)), co = Math.cos(view.lean), si = Math.sin(view.lean); let x0 = view.x, y0 = view.y; figure.of = k;
      if (pic) { x0 -= cut.ox; y0 -= cut.oy; for (const [x, y] of [[0, 0], [cut.w, 0], [0, cut.h], [cut.w, cut.h]]) at.push([view.x + (x - cut.ox) * co - (y - cut.oy) * si, view.y + (x - cut.ox) * si + (y - cut.oy) * co]); }
      /* The picture's own pixels lie on the canvas's, or it is blurred. */
      const X = at.map((p) => p[0]), Y = at.map((p) => p[1]), left = x0 - Math.ceil((x0 - Math.max(0, Math.min(...X) - 4)) * k) / k, high = y0 - Math.ceil((y0 - Math.max(0, Math.min(...Y) - 4)) * k) / k;
      figure.at(left, high, Math.min(w, Math.max(...X) + 4) - left, Math.min(h, Math.max(...Y) + 4) - high, k); figure.x = left; figure.y = high;
    }
    const g = figure.pen(), each = Math.min(0.16, 1.6 / fig.links.length); if (pic && a > 1.4) lay(g, comes ? small : cut, view.x, view.y, reduced ? 1 : ease((a - 1.4) / 1.9), { stars: L.stars, turn: view.lean });
    g.lineCap = "round"; g.lineWidth = thick * 0.95;
    fig.links.forEach(([i, j], q) => { const k = ease((a - q * each) / 0.34); if (!k) return; const [x1, y1] = starAt(i), [x2, y2] = starAt(j), d = Math.hypot(x2 - x1, y2 - y1) || 1, gap = Math.min(d * 0.2, thick * 5), ux = (x2 - x1) / d, uy = (y2 - y1) / d, l = (d - gap * 2) * k; g.strokeStyle = "rgba(255,226,166,.72)"; g.beginPath(); g.moveTo(x1 + ux * gap, y1 + uy * gap); g.lineTo(x1 + ux * (gap + l), y1 + uy * (gap + l)); g.stroke(); });
    drawn = !comes;
  }
  /* Where the next star goes: a thin ring that fills as the line is typed. */
  function drawMark() {
    if (next >= order.length) { mark.show(false); return; }
    const k = Math.round((rocket.on ? (reduced ? rocket.want : rocket.at) : 0) * 200) / 200, as = next + k; if (ring === as) return; ring = as;
    const [x, y] = starAt(order[next]), r = thick * 5.4, q = Math.ceil(r + 2); mark.at(x - q, y - q, q * 2, q * 2, near()); const g = mark.pen(); g.strokeStyle = "rgba(214,224,255,.5)"; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    if (k) { g.strokeStyle = "rgba(255,214,120,.95)"; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, k / 0.93)); g.stroke(); }
  }
  /* A rocket's canvas goes up with it: as tall as its tail, with room for the
     sparks on every side, and one size for the whole of a line. */
  const SIDE = 40, OVER = 34, UNDER = 60;
  function drawFlight(f, dt) {
    f.sparks = f.sparks.filter((s) => t - s.t < s.life); const flies = f === flight && rocket.on && next < order.length; if (!flies && !f.sparks.length) { f.s.show(false); return; }
    if (flies) {
      rocket.at += (rocket.want - rocket.at) * Math.min(1, dt * 14); rocket.knock *= Math.exp(-dt * 7);
      const [x, y] = starAt(order[next]), long = Math.min(0.34, rocket.at), [rx, ry] = track(rocket.at), [bx] = track(rocket.at - long), wide_ = Math.ceil(Math.abs(x - w / 2) * 0.23 + u * 0.03) + SIDE * 2;
      f.s.at((rx + bx) / 2 - wide_ / 2, ry - OVER, wide_, Math.ceil((h - y) * 0.36) + OVER + UNDER, near());
    }
    const g = f.s.pen(); g.lineCap = "round";
    if (flies) {
      const jolt = Math.sin(rocket.knock * 9) * rocket.knock * 9 * rocket.side, n = 14, long = Math.min(0.34, rocket.at);
      for (let i = 0; i < n; i++) { const [x1, y1] = track(rocket.at - (i / n) * long), [x2, y2] = track(rocket.at - ((i + 1) / n) * long); g.strokeStyle = `rgba(255,${200 - i * 6},${120 - i * 5},${(1 - i / n) ** 1.5 * 0.85})`; g.lineWidth = thick * 2.1 * (1 - (i / n) * 0.72); g.beginPath(); g.moveTo(x1 + (i ? 0 : jolt), y1); g.lineTo(x2, y2); g.stroke(); }
      const [rx, ry] = track(rocket.at), rr = thick * (10 + Math.sin(t * 9) * 0.8), q = g.createRadialGradient(rx + jolt, ry, 0, rx + jolt, ry, rr); q.addColorStop(0, "rgba(255,226,150,.85)"); q.addColorStop(1, "rgba(255,180,80,0)"); g.fillStyle = q; g.fillRect(rx + jolt - rr, ry - rr, rr * 2, rr * 2); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(rx + jolt, ry, thick * 1.5, 0, TAU); g.fill();
    }
    for (const s of f.sparks) { const a = t - s.t, k = 1 - a / s.life, x = s.x + s.dx * a * (1 - a * 0.4), y = s.y + s.dy * a + (s.smoke ? -10 * a : 50 * a * a); if (s.smoke) { g.fillStyle = `rgba(170,178,204,${0.2 * k})`; g.beginPath(); g.arc(x, y, 3 + a * 10, 0, TAU); g.fill(); } else { g.strokeStyle = s.c ? `rgba(255,246,220,${k})` : `rgba(255,196,96,${k})`; g.lineWidth = thick * 0.95; g.beginPath(); g.moveTo(x, y); g.lineTo(x - s.dx * 0.03, y - s.dy * 0.03 - a * 2); g.stroke(); } }
  }
  let idle = 0;
  function drawNear(dt) {
    if (!fig || from) return;
    if (whole) drawFigure(); else if (next && ++idle % (slow() ? 3 : 2) === 0) carve(); placed.forEach((p, i) => { if (p) star(i, p); }); drawMark(); if (!reduced) for (const f of flights) drawFlight(f, dt);
  }
  /* HOW FAST THE DEVICE IS, by the clock on the wall, since the game's own
     time comes in pieces: scenery/sharp.js judges it. A gap of a quarter
     second is a page that was away, and the first frames are a page still
     loading. What it answers is kept for the next round. */
  let seenAt = 0, drawnAt = 0, count = 0, owed = 0, asked = false;
  function watch() {
    const now = performance.now(), real = (now - seenAt) / 1000; seenAt = now;
    if (!held && real < 0.25 && ++count > 12 && sharp.pace(real)) { const was = known; if (sharp.level > Math.max(2, was)) sharp.begin(sharp.last); known = sharp.level; fine(); }
  }
  function step(dt) {
    if (!land) return;
    /* Thirty pictures a second on a slow device, and the rest of the time is
       the keys': but a key is answered in the next frame. */
    watch(); const now = performance.now(); if (slow() && !held && !reduced && !asked && !owed && now - drawnAt < 25) { owed = dt; return; }
    asked = false; drawnAt = now; dt += owed; owed = 0;
    t += dt;
    if (from) { const k = (t - from.at) / 1.7; if (k >= 1) { from = null; backAt(); paintSky(view); } else paintSky(between(from.v, view, ease(k))); }
    drawNear(dt); air.show(sky.draw(t) > 0); busyLow = ground.draw(t) > 0; low.show(busyLow); glows = glows.filter((b) => t - b.at < (b.lasts || 1.9));
    /* The hill is the dearest part of a frame and the least looked at, so it
       has half the frames, and on a slow device far fewer, so that a key is
       never kept waiting by the lake. With less motion it is a picture, drawn
       once for each size. */
    since += dt; if (!reduced) someHill([2, 4, glows.length ? 12 : 40][Math.min(2, sharp.level)]);
  }
  /* A sky is dear to build. `later`: whoever asked for it gives its size
     once the page has settled, and it is built then, once. */
  if (!later) resize(box.clientWidth, box.clientHeight);
  return { resize, light, open, lift, word, slip, place, finish, show, step, starAt: (q) => starAt(order[q]), remove() { for (const c of [...parts, glow]) if (c) c.remove(); }, get outline() { const co = Math.cos(view.lean) * view.r, si = Math.sin(view.lean) * view.r; return (pictureOf(fig.con) ? pointsOf(pictureOf(fig.con)) : []).map(([x, y]) => [view.x + x * co - y * si, view.y + x * si + y * co]); }, get turning() { return !!from; }, get whole() { return whole ? t - whole : 0; }, get size() { return { w, h, floor: floor() }; }, get now() { return t; }, get next() { return next; }, get calm() { return sharp.level; }, get builds() { return builds; }, get front() { return fronts[0].c; }, cheer() { land.cheer(1.6); }, picture: () => cut };
}
