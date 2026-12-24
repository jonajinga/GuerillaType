/* The cliff course of Typing Golf: a tee on one headland, a green on
   another, and the sea between. A hole is a text, and THE LINE YOU TYPE IS
   THE LINE THE BALL FLIES. Each right key sets one more point of the flight
   in the air; an even hand sets them evenly, and a slow key leaves one low.
   While the text is typed the club goes back; at its last key the gorilla
   strikes, and the ball goes along the line that was typed.

   Where it will come down is shown all the while. At par it is the cup. A
   stroke over is beside it; two are in the sand; more are in the sea. So a
   Backspace can be seen to cost something, and what.

   It knows nothing of the rules: the game tells it of each key and of the
   strokes over par, and it draws. */
import { pine, tree, person, poly, shade } from "../../src/assets/js/games/scenery/kit.js";
import { lighthouse, BOATS, faraway } from "../../src/assets/js/games/scenery/parts.js";
import { rock, tuft, flower, fern } from "../../src/assets/js/games/scenery/woods.js";
import { drawFigure } from "../../src/assets/js/games/fire-figures.js";
import { light, plane, sheet, sprite, skyOn, canvas, css, mix, mulberry32, TAU } from "./paint.js";
import { makeGolfer } from "./golfer.js";

const TALL = 440, SEA = 226;
/* The flight: up steadily, over, and down more steeply, as a ball that the
   air holds back does. 0 to 1 along, 0 to 1 high. */
const PEAK = 0.4064;
export const flight = (s) => (s * (1 - s ** 2.2)) / PEAK;

/* The holes of this place, in the order they are played: where the green is
   (0 to 1 across, units up), how wide, and the hour. */
export const HOLES = [
  { green: 0.77, up: 150, wide: 230, hour: "gold", season: "summer", wind: 0.6, seed: 4 },
  { green: 0.7, up: 104, wide: 176, hour: "evening", season: "summer", wind: 1, seed: 9, isle: true },
  { green: 0.8, up: 206, wide: 210, hour: "dusk", season: "summer", wind: 0.35, seed: 14 },
];

/* Rock, in tall lit facets, from the turf's edge to the water. */
function cliff(p, pts, foot, k = "#c49a78") {
  const c = p.c, r = p.rand; p.f(shade(k, 0.72)); poly(c, [...pts, [pts[pts.length - 1][0] + 6, foot], [pts[0][0] - 6, foot]]); c.fill(); c.save(); poly(c, [...pts, [pts[pts.length - 1][0] + 6, foot], [pts[0][0] - 6, foot]]); c.clip();
  const x0 = pts[0][0], x1 = pts[pts.length - 1][0], n = Math.max(4, Math.round((x1 - x0) / 17));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n + (r() - 0.5) * 8, w = 9 + r() * 14, top = Math.min(...pts.map((q) => q[1])); p.f(shade(k, [1.08, 0.94, 0.82, 1.18][Math.floor(r() * 4)])); poly(c, [[x, top - 4], [x + w, top - 4], [x + w * 0.7 + (r() - 0.5) * 10, foot], [x - w * 0.4 + (r() - 0.5) * 10, foot]]); c.fill(); p.f(shade(k, 0.6)); poly(c, [[x + w, top], [x + w + 3, top], [x + w * 0.8, foot], [x + w * 0.66, foot]]); c.fill(); }
  for (let y = Math.min(...pts.map((q) => q[1])) + 24; y < foot; y += 21) { p.f(shade(k, 1.3)); c.globalAlpha = 0.4; c.beginPath(); c.moveTo(x0 - 9, y); for (let x = x0 - 9; x < x1 + 12; x += 13) c.lineTo(x, y + Math.sin(x / 19 + y) * 3); c.lineTo(x1 + 12, y + 2.4); for (let x = x1 + 12; x > x0 - 9; x -= 13) c.lineTo(x, y + 2.6 + Math.sin(x / 19 + y) * 3); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
function foamAt(p, x0, x1, y) { const c = p.c, r = p.rand; for (let i = 0; i < (x1 - x0) / 11; i++) { const x = x0 + i * 11 + r() * 6, q = 5 + r() * 9; p.f(i % 2 ? "#8c7264" : "#a48772"); c.beginPath(); c.ellipse(x, y + 1, q * 1.2, q * 0.8, 0, Math.PI, 0); c.fill(); } }

export function createLinks(host, { own, reduced = false }) {
  let g = null, live = null, man = null, ball = null, lineAt = "", manAt = -9, turn = 0, fresh = true; let w = 0, h = 0, res = 1, S = 1, W = 1, scenes = [], at = 0, slowAt = -9;
  const st = { t: 0, q: 0, q0: 0, f: 0, hit: -1, over: 0, land: null, aim: 0, dots: [], shake: 0, flown: -1, spot: 0, joy: 0, boo: 0, rings: [], sand: [], last: 0, mean: 0, rest: null };

  function build(o) {
    const L = light(o.hour, o.season), opt = { u: S, res, L }, gx = W * o.green, gw = Math.min(o.wide, W * 0.36), up = o.up, tee = Math.min(136, W * 0.2);
    const box = document.createElement("div"); box.style.cssText = "position:absolute;inset:0;opacity:0;transition:opacity .4s"; host.append(box); const sky = sheet(box, w, h, 1, false), sg = sky.g; skyOn(sg, L, w, h, { sun: [w * (o.isle ? 0.42 : 0.47), h - (SEA + (o.hour === "gold" ? 52 : 15)) * S, 17 * Math.max(0.8, S)], horizon: h - SEA * S, clouds: 6, seed: o.seed });
    const teeTop = (x) => -92 + 5 * Math.sin(x / 40) - 9 * Math.max(0, 1 - x / 130);
    const edge = Math.min(tee + 108, W * 0.4);
    const far = plane({ ...opt, wide: W + 40, tall: 400, far: 0.5, seed: o.seed, paint(p) { const c = p.c, cape = (x0, x1, hh) => { const pts = []; for (let i = 0; i <= 16; i++) { const e = i / 16; pts.push([x0 + (x1 - x0) * e, -SEA - hh * Math.sin(Math.min(1, e * 1.3) * Math.PI * 0.6) * (1 - Math.max(0, e - 0.8) * 4) - p.rand() * 4]); } p.f("#a98b78"); poly(c, [[x0, -SEA + 12], ...pts, [x1, -SEA + 12]]); c.fill(); p.f("#8aa564"); poly(c, [...pts, ...pts.slice().reverse().map(([x, y], i) => [x, y + 6 + (i % 3) * 3])]); c.fill(); return pts; };
      p.f("#8a8fb0"); poly(c, [[0, -SEA + 3], [0, -SEA - 38], [W * 0.1, -SEA - 62], [W * 0.17, -SEA - 40], [W * 0.27, -SEA - 78], [W * 0.38, -SEA - 30], [W * 0.46, -SEA - 12], [W * 0.5, -SEA + 3]]); c.fill(); p.f("#777c9f"); poly(c, [[W * 0.27, -SEA - 78], [W * 0.38, -SEA - 30], [W * 0.46, -SEA - 12], [W * 0.5, -SEA + 3], [W * 0.3, -SEA + 3]]); c.fill();
      const x = W * (o.isle ? 0.8 : 0.52); cape(x - 30, x + 104, 26); c.save(); c.translate(x + 30, -SEA - 23); c.scale(0.36, 0.36); lighthouse(p, 0, 0); c.restore(); faraway(p, () => -SEA - 14, W * 0.02, W * 0.02 + 74, 6); } });
    const land = plane({ ...opt, wide: W + 40, tall: 440, seed: o.seed + 3, paint(p) {
      const c = p.c, r = p.rand;
      /* ---- the green's headland ---- */
      const L0 = gx - gw * 0.56, R0 = o.isle ? gx + gw * 0.56 : W + 40, foot = o.isle ? -58 : -44, top = (x) => -up - 7 * Math.cos(((x - gx) / gw) * 3), deep = 46;
      const rim = []; for (let i = 0; i <= 18; i++) { const e = i / 18, x = L0 + (R0 - L0) * e; rim.push([x, -up + (o.isle ? Math.sin(e * Math.PI) : Math.min(1, e * 4) * 0.9 + 0.1) * deep * 0.62 + Math.sin(i * 1.7) * 2.4]); }
      cliff(p, rim, foot, o.isle ? "#b99a86" : "#c8a07c");
      p.f("#5d8a48"); c.beginPath(); c.moveTo(L0, rim[0][1]); for (let x = L0; x <= R0; x += 9) c.lineTo(x, top(x) - 15 * Math.sin(Math.min(1, Math.max(0, (x - L0) / (gw * 0.7))) * Math.PI * 0.5)); for (const q of rim.slice().reverse()) c.lineTo(q[0], q[1] + 2); c.closePath(); c.fill();
      p.f("#89ab58"); c.beginPath(); c.moveTo(L0, rim[0][1]); for (let i = 0; i < rim.length; i++) c.lineTo(rim[i][0], rim[i][1] + 1); for (const q of rim.slice().reverse()) c.lineTo(q[0], q[1] - 5 - Math.sin(q[0] / 7) * 1.6); c.fill();
      /* trees behind the green, then the mown green in its stripes */
      if (!o.isle) for (let i = 0; i < 9; i++) { const x = gx + gw * 0.36 + i * 24 + r() * 14, y = -up - 13 - (i % 3) * 3; if (x < W + 60) (i % 3 === 1 ? tree : pine)(p, x, y, 56 + r() * 52, i % 2 ? "#33624a" : "#3d7050"); }
      else { pine(p, L0 + 22, -up - 6, 58); pine(p, R0 - 20, -up - 4, 70, "#3d7050"); pine(p, R0 - 36, -up - 6, 48); }
      const gy = -up + 3, rx = gw * 0.36, ry = 15; p.f("#4b7a3f"); c.beginPath(); c.ellipse(gx, gy + 1.5, rx + 5, ry + 3, 0, 0, TAU); c.fill(); c.save(); c.beginPath(); c.ellipse(gx, gy, rx, ry, 0, 0, TAU); c.clip(); for (let i = -7; i < 8; i++) { p.f(i % 2 ? "#a9cc6c" : "#98bf60"); poly(c, [[gx + i * rx * 0.15, gy - ry], [gx + (i + 1) * rx * 0.15, gy - ry], [gx + (i + 1) * rx * 0.2, gy + ry], [gx + i * rx * 0.2, gy + ry]]); c.fill(); } c.restore();
      p.f("#2a2a24"); c.beginPath(); c.ellipse(gx, gy + 1, 5, 1.9, 0, 0, TAU); c.fill();
      /* the sand, before the green, on the side the ball comes from */
      const sx = gx - rx * 1.02, sy = gy + 7; p.f("#b99a62"); c.beginPath(); c.ellipse(sx, sy, 21, 8, 0.1, 0, TAU); c.fill(); p.f("#f2dcae"); c.beginPath(); c.ellipse(sx + 1, sy + 1.6, 18.5, 6, 0.1, 0, TAU); c.fill(); p.s("#d9bf8a", 0.8); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(sx - 12, sy + i * 1.6); c.quadraticCurveTo(sx, sy + 2.6 + i * 1.5, sx + 13, sy + i * 1.6); } c.stroke();
      foamAt(p, L0 - 4, R0 + 6, foot);
      /* ---- the tee's headland, near ---- */
      const near = []; for (let x = -10; x <= edge; x += 12) near.push([x, teeTop(x) + (x > edge - 26 ? (x - edge + 26) * 0.5 : 0)]); cliff(p, [...near.slice(-7), [edge + 7, -72]], 6, "#b98c6a"); 
      p.f("#5f8c48"); c.beginPath(); c.moveTo(-10, 10); for (const q of near) c.lineTo(...q); c.quadraticCurveTo(edge + 14, -70, edge + 2, -56); c.quadraticCurveTo(edge - 26, -36, edge - 24, 10); c.fill();
      p.f("#79a654"); c.beginPath(); c.moveTo(-10, -60); for (const q of near) c.lineTo(...q); c.quadraticCurveTo(edge - 6, -66, tee, -58); c.quadraticCurveTo(20, -52, -10, -60); c.fill();
      p.f("#9cc266"); c.beginPath(); c.ellipse(tee + 16, -71, 74, 11.5, 0, 0, TAU); c.fill(); p.f("#8db85b"); c.beginPath(); c.ellipse(tee + 16, -69.6, 66, 8.4, 0, 0, TAU); c.fill();
      for (const q of [-44, 72]) { p.f("#c63a2c"); c.beginPath(); c.arc(tee + q, -73, 3.8, 0, TAU); c.fill(); p.f("#f0907a"); c.beginPath(); c.arc(tee + q - 1, -74.2, 1.3, 0, TAU); c.fill(); }
      for (let i = 0; i < 30; i++) { const x = r() * (edge - 30), y = -46 + r() * 50; if (i % 5 === 0) rock(p, x, y, 7 + r() * 9, { k: "#a79a90", fx: x + 9 }); else if (i % 4 === 1) flower(p, x, y, 10 + r() * 6, ["#f4b9c4", "#fdf2d0", "#e8a13a"][i % 3]); else if (i % 7 === 2) fern(p, x, y + 6, 19, { fx: x + 9 }); else tuft(p, x, y, 12 + r() * 7, i % 2 ? "#4f7d3e" : "#8fb35c"); }
    } });
    const rr = mulberry32(o.seed * 5), folk = Array.from({ length: W < 760 ? 5 : 8 }, (_, i) => ({ x: gx + gw * (0.36 + 0.055 * i) * (i % 4 === 3 && !o.isle ? 1.06 : 1) - (o.isle ? gw * 0.2 : 0), y: -up + 2 + (i % 2) * 4, s: 26 + rr() * 5, o: { coat: ["#8a3b34", "#2f5d73", "#c9bfa8", "#6b4a7c", "#b8863a", "#3f7050"][i % 6], hair: ["#2a1f1c", "#8a5a34", "#c39a5a"][i % 3], skin: ["#e8bd98", "#8d5a3c", "#c98f66"][i % 3], hat: i % 3 === 1 ? "#f0e6d0" : null, does: i % 3 ? "cheers" : "points", turn: -1 }, up: 0, at: rr() * 6 }));
    box.append(far.el); const water = sheet(box, w, (SEA + 2) * S, Math.min(res, 1.25)); box.append(land.el); const slow = sheet(box, w, h, Math.min(res, 1.5)); return { ...o, box, water, slow, L, sky, far, land, gx, gy: -up + 3, gw, tee, ball0: [tee + 18, -73], cup: [gx, -up + 3], sandAt: [gx - gw * 0.36 * 1.02, -up + 12], folk: o.isle ? folk.slice(0, 4) : folk, golfer: makeGolfer({ L, own }), T: { k: (q) => css(L.paint(q)), hi: (q) => css(L.paint(shade(q, 1.22))), lo: (q) => css(L.paint(shade(q, 0.7))), moon: "rgba(255,240,214,.4)", lit: 0.3 }, boat: { x: W * 0.3, y: -SEA + 34, s: 0.4 }, edge };
  }
  function resize(width, height, dpr = 1) { if (scenes.length && width === w && height === h) return; w = width; h = height; res = Math.min(dpr, w < 600 ? 2 : 1.6); host.replaceChildren(); S = Math.max(0.6, h / TALL); W = w / S; scenes = HOLES.map(build); live = sheet(host, w, h, res); man = sprite(host, [-128, -196, 262, 214], S, res); ball = sprite(host, [-8, -8, 16, 16], S, 2); ball.paint((c) => { g = c; ballAt(0, 0, 4.6); }); lineAt = ""; show(); draw(); }
  const show = () => scenes.forEach((o, i) => { o.box.style.opacity = i === at ? 1 : 0; });

  /* Where the ball will come down with this many strokes over par. */
  function landing(o, over) { return over <= 0 ? o.cup : over === 1 ? [o.gx - o.gw * 0.15, o.gy + 3] : over === 2 ? o.sandAt : [o.gx - o.gw * 0.56 - 46 - Math.min(5, over - 3) * 9, -SEA + 176]; }
  const high = (o) => Math.min(TALL - o.up - 74, 138);
  /* The flight's point at s, on the way to `to`. */
  function pointAt(o, s, to, off = 0) { const [x0, y0] = o.ball0, up = flight(s) * high(o) - off * Math.sin(Math.min(1, s) * Math.PI); return [x0 + (to[0] - x0) * s, y0 + (to[1] - y0) * s ** 1.25 - up]; }

  const api = {
    resize, state: st, get size() { return { w, h, S, W, res }; },
    /* A hole begins: `n` keys long. */
    hole(i, n) { at = scenes.length ? i % scenes.length : 0; slowAt = manAt = -9; fresh = true; show(); Object.assign(st, { n, q: 0, q0: 0, f: 0, hit: -1, over: 0, dots: [], flown: -1, joy: 0, boo: 0, rings: [], sand: [], last: 0, mean: 0, rest: null, kinks: [], aim: 0 }); st.land = scenes.length ? landing(scenes[at], 0).slice() : null; },
    still() { fresh = true; draw(); },
    /* A right key: `gap` seconds since the one before it, or 0. */
    key(pos, gap, space) { const m = st.mean || gap || 0.2, even = gap ? Math.max(-1, Math.min(1, gap / m - 1)) : 0; if (gap) st.mean = m + (gap - m) * 0.2; st.dots[pos - 1] = { off: even * 9, born: st.t, space, kink: false }; st.q0 = 0.12 + 0.88 * (pos / st.n); return flight(pos / st.n); },
    wrong(pos) { st.shake = 1; st.bad = pos; },
    back(pos, over) { st.dots.length = Math.min(st.dots.length, pos); if (st.dots[pos - 1]) st.dots[pos - 1].kink = true; st.bad = null; st.over = over; st.q0 = 0.12 + 0.88 * (pos / st.n); },
    strike(over) { st.hit = 0; st.over = over; },
    step(dt) {
      st.t += dt; if (!scenes.length) return; const o = scenes[at], to = landing(o, st.over), k = 1 - Math.exp(-dt * 6); st.land ||= to.slice(); st.land[0] += (to[0] - st.land[0]) * k; st.land[1] += (to[1] - st.land[1]) * k; st.shake = Math.max(0, st.shake - dt * 3.4);
      if (st.hit < 0) st.q += (st.q0 - st.q) * (1 - Math.exp(-dt * 9));
      else {
        const was = st.hit; st.hit += dt; const T0 = 0.11, FLY = 0.74; if (st.hit < T0) st.q = Math.max(0, st.q * (1 - dt / Math.max(0.02, T0 - was))); else { st.q = 0; st.f = Math.min(1, (st.hit - T0) / 0.3); st.f = 1 - (1 - st.f) ** 2; }
        const e = (st.hit - T0) / FLY; if (e >= 0) { if (st.flown < 0 && api.on) api.on("strike"); st.flown = Math.min(1, 1 - (1 - Math.min(1, e)) ** 1.35); if (e >= 1 && !st.rest) { st.rest = { t: 0 }; if (api.on) api.on(st.over <= 0 ? "cup" : st.over === 1 ? "green" : st.over === 2 ? "sand" : "sea"); if (st.over <= 1) st.joy = st.over ? 0.3 : 1; if (st.over === 2 && !reduced) for (let i = 0; i < 16; i++) st.sand.push({ x: to[0], y: to[1], vx: (Math.random() - 0.4) * 60, vy: -40 - Math.random() * 60, t: 0 }); if (st.over > 2) for (let i = 0; i < 3; i++) st.rings.push({ x: to[0], y: to[1], t: -i * 0.13 }); if (st.over > 2 && !reduced) for (let i = 0; i < 14; i++) st.sand.push({ x: to[0], y: to[1], vx: (Math.random() - 0.5) * 50, vy: -50 - Math.random() * 70, t: 0, wet: true }); } }
        if (st.rest) st.rest.t += dt;
      }
      for (const p of st.sand) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; } st.sand = st.sand.filter((p) => p.t < 0.7); for (const q of st.rings) q.t += dt;
      const want = st.rest ? (st.over <= 0 ? 1 : st.over === 1 ? 0.5 : 0) : st.hit > 0.2 ? 0.35 : 0; for (const f of o.folk) f.up += (want - f.up) * Math.min(1, dt * 7);
    },
    draw,
    /* All of it on one canvas: for the pictures of the holes, and for the checks. */
    whole(k0 = Math.max(1, 640 / w)) { const o = scenes[at], out = canvas(w * k0, h * k0), c = out.getContext("2d"); c.drawImage(o.sky.cv, 0, 0, out.width, out.height); const set = () => c.setTransform(S * k0, 0, 0, S * k0, 0, h * k0); set(); o.far.draw(c, 0, W); g = c; sea(o); o.land.draw(c, 0, W); ambient(o); play(o); return out; },
  };

  function sea(o) {
    const L = o.L, k = (q) => css(L.paint(q)), t = reduced ? 0 : st.t, top = -SEA, gr = g.createLinearGradient(0, top, 0, 0); gr.addColorStop(0, css(mix(L.sky[2], L.paint("#5b9db0"), 0.42))); gr.addColorStop(0.3, k("#439aa8")); gr.addColorStop(1, k("#1f5f7c")); g.fillStyle = gr; g.fillRect(0, top, W, SEA);
    const sx = W * (o.isle ? 0.42 : 0.47); g.lineCap = "round"; g.strokeStyle = L.night ? "rgba(255,186,146,.8)" : "rgba(255,244,206,.92)"; for (let i = 0; i < 34; i++) { const e = i / 34, l = (3 + e * 30) * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.9 + i * 2.3))); g.globalAlpha = 0.8 * (1 - e * 0.8); g.lineWidth = 0.8 + e * 2; const y = top + 2 + e * 190, x = sx + Math.sin(i * 5.1) * (4 + e * 34); g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = "rgba(255,255,255,.24)"; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 40; i++) { const e = ((i * 0.618) % 1) ** 1.3, y = top + 5 + e * 215, x = ((i * 0.377) % 1) * W + Math.sin(t * 0.5 + i) * 8, l = 4 + e * 26; g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 2.4, x + l, y); } g.stroke();
    const b = o.boat, bx = ((b.x + t * 3) % (W * 0.7)), by = b.y + Math.sin(t * 0.9) * 1.2; g.save(); g.translate(bx, by); g.rotate(Math.sin(t * 0.8) * 0.03); g.scale(b.s, b.s); g.fillStyle = "rgba(6,30,44,.3)"; g.beginPath(); g.ellipse(0, 8, 46, 4, 0, 0, TAU); g.fill(); BOATS.sail(g, k, b, L.lamps > 0.4); g.restore();
  }
  /* The surf at the cliffs' feet, in and out. */
  function surf(o) { const t = reduced ? 1 : st.t, a = (x0, x1, y) => { g.strokeStyle = `rgba(255,250,240,${o.L.night ? 0.42 : 0.72})`; for (let j = 0; j < 3; j++) { const e = (t * 0.22 + j / 3) % 1; g.globalAlpha = Math.sin(e * Math.PI) * 0.8; g.lineWidth = 2.6 - j * 0.5; g.beginPath(); for (let x = x0; x <= x1; x += 8) { const yy = y + 2 + e * 9 + Math.sin(x / 13 + j * 2) * 1.8; x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); } g.globalAlpha = 1; }; const L0 = o.gx - o.gw * 0.56; a(L0 - 12, o.isle ? o.gx + o.gw * 0.56 + 12 : W + 10, o.isle ? -57 : -43); }
  function flag(o) { const [x, y] = o.cup, t = reduced ? 0.4 : st.t, wd = 0.5 + 0.5 * o.wind, k = (q) => css(o.L.paint(q)); g.strokeStyle = k("#fff8e8"); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 0.5); g.lineTo(x, y - 58); g.stroke(); g.fillStyle = css(mix(o.L.paint("#d8382c"), "#ff5a44", 0.35)); g.beginPath(); g.moveTo(x, y - 58); const n = 8; for (let i = 1; i <= n; i++) { const e = i / n; g.lineTo(x + e * 31 * wd, y - 58 + e * 7 + Math.sin(t * (3 + wd * 5) - e * 5) * 3.4 * e + (1 - wd) * e * 16); } for (let i = n; i >= 0; i--) { const e = i / n; g.lineTo(x + e * 31 * wd, y - 38 - e * 6 + Math.sin(t * (3 + wd * 5) - e * 5) * 3.4 * e + (1 - wd) * e * 18); } g.fill(); }
  function ballAt(x, y, r) { g.fillStyle = "#c9b9b0"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - r * 0.12, y - r * 0.14, r * 0.86, 0, TAU); g.fill(); }

  function line(o) {
    const n = st.n || 1, to = st.land || o.cup, off = (i) => { const a = st.dots[i]; return a ? a.off : 0; };
    if (st.hit < 0) {
      /* what is still to be typed: a faint path to where it now would fall */
      for (let i = Math.max(1, st.dots.length + 1); i <= n; i++) { const [x, y] = pointAt(o, i / n, to); g.fillStyle = "rgba(24,22,40,.34)"; g.beginPath(); g.arc(x, y, 2.7, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); }
      const pulse = 0.5; g.lineWidth = 2; g.strokeStyle = "rgba(20,18,28,.55)"; g.beginPath(); g.ellipse(to[0], to[1], 14 + pulse * 3, 4.6 + pulse, 0, 0, TAU); g.stroke(); g.strokeStyle = st.over ? "#ffd28a" : "#ffffff"; if (st.over) g.setLineDash([6, 4]); g.beginPath(); g.ellipse(to[0], to[1] - 1, 14 + pulse * 3, 4.6 + pulse, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    }
    /* what is typed: a thread, and a point for each key */
    if (st.dots.length > 1) { for (const [lw, c] of [[5.4, "rgba(20,18,28,.4)"], [2.4, "#fff6de"]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); g.moveTo(...o.ball0); for (let i = 0; i < st.dots.length; i++) g.lineTo(...pointAt(o, (i + 1) / n, to, off(i))); g.stroke(); } }
    st.dots.forEach((d, i) => { if (!d) return; const [x, y] = pointAt(o, (i + 1) / n, to, d.off), e = (i + 1) / n, pop = reduced ? 0 : Math.max(0, 1 - (st.t - d.born) / 0.22), r = (d.space ? 4.2 : 2.9) * (1 - e * 0.35) + pop * 4; g.fillStyle = "rgba(20,18,28,.5)"; g.beginPath(); g.arc(x, y, r + 1.3, 0, TAU); g.fill(); g.fillStyle = st.flown * n > i ? "#ffd86b" : "#ffffff"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (d.kink) { g.strokeStyle = "#141218"; g.lineWidth = 4.6; cross(x, y, 6); g.strokeStyle = "#ff8a62"; g.lineWidth = 2.4; cross(x, y, 6); } });
    if (st.bad != null && st.hit < 0) { const [x, y] = pointAt(o, (st.bad + 1) / n, to), j = reduced ? 0 : Math.sin(st.t * 50) * 3 * st.shake; g.strokeStyle = "#141218"; g.lineWidth = 7; cross(x + j, y, 9); g.strokeStyle = "#ff8a62"; g.lineWidth = 3.6; cross(x + j, y, 9); }
  }
  const cross = (x, y, r) => { g.lineCap = "round"; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); };

  const units = (q) => { g = q.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.cv.width, q.cv.height); g.setTransform(S * q.res, 0, 0, S * q.res, 0, q.cv.height); };
  function draw() {
    if (!scenes.length) return; const o = scenes[at];
    /* The painted things take turns. The line is painted when a key changes
       it, the golfer a dozen times a second and in every frame of the swing,
       and the ball is only moved. */
    if (fresh) { fresh = false; lineAt = ""; units(o.water); sea(o); units(o.slow); ambient(o); golfer(o); }
    const swing = st.hit >= 0 && st.hit < 0.6, busy = swing || st.sand.length || st.rings.some((q) => q.t < 1), young = st.dots.length && st.dots[st.dots.length - 1] && st.t - st.dots[st.dots.length - 1].born < 0.12;
    const key = [at, st.dots.length, st.over, st.bad, young ? 1 : 0, st.shake > 0.3 ? 1 : 0, Math.round(st.land ? st.land[0] : 0), st.flown < 0 ? 0 : Math.floor(st.flown * st.n), st.rest ? 1 : 0].join();
    if (key !== lineAt || busy) { lineAt = key; units(live); line(o); marks(); }
    else if (Math.abs(st.t - manAt) > 0.08) { manAt = st.t; golfer(o); }
    else if (Math.abs(st.t - slowAt) > (st.rest ? 0.06 : 0.1)) { slowAt = st.t; turn = 1 - turn; if (turn || st.rest) { units(o.slow); ambient(o); } else { units(o.water); sea(o); } }
    if (swing) { manAt = st.t; golfer(o); }
    man.at(o.tee, -72); const b = where(o); ball.show(b.r > 0); if (b.r > 0) ball.at(b.x, b.y);
  }
  const golfer = (o) => man.paint((c) => o.golfer.draw(c, 0, 0, 0.98, stance()));
  function stance() { const nod = st.hit >= 0 ? -0.08 : 0.17 - 0.1 * st.q + (reduced ? 0 : Math.sin(st.t * 46) * 0.05 * st.shake), face = st.rest ? (st.over <= 0 ? "grin" : st.over > 1 ? "surprised" : "original") : st.shake > 0.3 ? "surprised" : "determined"; return { q: st.q, f: st.f, face, nod, joy: st.rest && st.over <= 0 ? Math.min(1, st.rest.t * 4) : 0, t: st.t, reduced }; }
  /* The ball: on its peg, on its line, and then where it came to lie. */
  function where(o) {
    if (st.flown < 0) return { x: o.ball0[0], y: o.ball0[1] - 3.4, r: 4.4 };
    const to = st.land || o.cup, n = st.n || 1, s = st.flown, i = Math.min(n - 1, Math.max(0, s * n - 1)), a = st.dots[Math.floor(i)], b = st.dots[Math.ceil(i)], f = i % 1; let [x, y] = pointAt(o, s, to, (a ? a.off : 0) * (1 - f) + (b ? b.off : 0) * f), r = 4.6 - 1.7 * s; const u = st.rest ? st.rest.t : 0;
    if (st.rest) { if (st.over <= 0) { const q = Math.min(1, u / 0.26); y += -Math.abs(Math.sin(q * Math.PI)) * 7 + (q >= 1 ? 4 : 0); if (q >= 1) r = 0; } else if (st.over === 1) { const q = Math.min(1, u / 0.4); x += q * 13; y -= Math.abs(Math.sin(q * Math.PI * 2)) * 8 * (1 - q); } else if (st.over > 2) r = 0; else y += 1.4; }
    return { x, y: y - 1.4, r };
  }
  function marks() {
    for (const q of st.rings) if (q.t > 0 && q.t < 1) { g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - q.t)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y, 6 + q.t * 36, 2 + q.t * 10, 0, 0, TAU); g.stroke(); }
    for (const p of st.sand) { g.fillStyle = p.wet ? `rgba(240,252,255,${1 - p.t / 0.7})` : `rgba(246,222,170,${1 - p.t / 0.7})`; g.beginPath(); g.arc(p.x, p.y, 2.2, 0, TAU); g.fill(); }
  }
  function ambient(o) {
    const k = (q) => css(o.L.paint(q)), t = st.t; surf(o);
    for (let i = 0; i < 4; i++) { const tt = reduced ? 3 : t, x = ((i * 233 + tt * (15 + i * 4)) % (W + 120)) - 60, y = -300 - ((i * 53) % 70), f = Math.sin(tt * 5 + i * 2); g.strokeStyle = o.L.night ? "#d9d3e2" : "#fff"; g.lineWidth = 1.7; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 8, y - f * 3.4); g.quadraticCurveTo(x - 4, y - 3.4, x, y); g.quadraticCurveTo(x + 4, y - 3.4, x + 8, y - f * 3.4); g.stroke(); }
    for (const f of o.folk) if (f.x < W + 10) person(g, k, f.x, f.y - (reduced ? 0 : Math.abs(Math.sin(t * 6 + f.at)) * 4 * f.up * (st.rest ? 1 : 0)), f.s, { ...f.o, up: f.up });
    flag(o); if (st.flown < 0) { g.fillStyle = k("#e9c46a"); g.fillRect(o.ball0[0] - 1, o.ball0[1], 2, 6); }
    drawFigure(g, "hedgehog", o.T, Math.max(24, o.tee - 70), -58, 0.62, 1, reduced ? 0 : t * (st.joy > 0.5 ? 9 : 1.4), { struck: 0, fear: 0, ahead: 1, shine: 0 }, "side");
    /* A strip of grass nearest the eye. */
    const near = reduced ? 0 : 1; for (let i = 0; i < o.edge / 26 - 1; i++) { const x = i * 26 + ((i * 37) % 11), s = 13 + ((i * 53) % 9), sw = near * Math.sin(t * 1.8 + i) * 2.4 * o.wind; for (let j = -1; j < 2; j++) { g.fillStyle = k(j ? "#4d7a3c" : "#7da850"); g.beginPath(); g.moveTo(x + j * 4 - 2.4, 2); g.quadraticCurveTo(x + j * 5, -s * 0.6, x + j * 7 + sw, -s); g.quadraticCurveTo(x + j * 6 + 2, -s * 0.5, x + j * 4 + 2.4, 2); g.fill(); } }
  }
  function play(o) { line(o); o.golfer.draw(g, o.tee, -72, 0.98, stance()); const b = where(o); if (b.r > 0) ballAt(b.x, b.y, b.r); marks(); }
  return api;
}
