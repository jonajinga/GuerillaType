/* What moves in the storm: the clouds, the rain, the sea, the steamer that is
   coming home, the lamp and its beam, the keeper, and what each mark does as
   it is typed. storm.js tells it what happened. */
import { createStage, glow, ease } from "./stage.js";
import { headlandPlace, spot, cloudShape } from "./headland.js";
import { gorilla } from "./me.js";
import { TAU, shade } from "../scenery/kit.js";

/* Which way a mark strikes. */
export const STRIKE = (ch) => (",;".includes(ch) ? "rain" : ".:".includes(ch) ? "hail" : "'\"`".includes(ch) ? "gulls" : "-_=~".includes(ch) ? "wind" : ch === "!" ? "bolt" : ch === "?" ? "spout" : "()[]{}<>".includes(ch) ? "wave" : /[^A-Za-z0-9 ]/.test(ch) ? "spark" : "");
/* The sky glows no oftener than this, in seconds, whatever is typed. */
const REST = 1.5;

export function openStorm(box, { dark = false, reduced = false } = {}) {
  const st = createStage(box, { place: headlandPlace, reduced }), k = st.k, T = 78, lit = "#ffcf7a";
  /* The lamp burns behind the keeper, to the left: its warmth along that side. */
  const me = { sit: gorilla(T, { view: "front", lit, litFrom: "left" }), right: gorilla(T, { view: "front", pose: "throw", lit, litFrom: "left" }), left: gorilla(T, { view: "front", pose: "throw", turn: "left", lit, litFrom: "left" }), glad: gorilla(T, { view: "front", pose: "throw", face: "grin", lit, litFrom: "left" }), low: gorilla(T, { view: "front", face: "tired" }) };
  const top = st.patch(), crown = st.layer(); let sheets = null, t = 0, s = spot(200), beam, storm, fx, lamps, lampNow, bolt, lastBolt, surge, done, way, shipX, gust, smoke, warm, drift = 0, lookWas = "", still = 0;
  function reset() { beam = { a: 0.2, on: 0.35, haste: 0.7, hush: 1 }; storm = 0.5; fx = []; lamps = 3; lampNow = 1; bolt = null; lastBolt = -9; surge = 0; done = null; way = 0; shipX = null; gust = 0; smoke = []; warm = 0; st.forget(); st.light("lift", dark ? 0 : 0.4, 0); }
  reset();
  /* The ceiling of cloud, three deep, each a wide picture that slides; and
     the same lit from behind. */
  function sheet(i, paint, half) { const n = Math.ceil((half * 2 + 400) / 104), wide = n * 104, c = document.createElement("canvas"), q = Math.min(1.5, st.S * st.res); c.width = Math.round(wide * q); c.height = Math.round(190 * q); const g = c.getContext("2d"); g.scale(c.width / wide, q); for (const [k2, dy] of [[paint[0], 0], [paint[1], -15]]) { g.fillStyle = k2; g.fillRect(0, 0, wide, 52 + dy); for (let j = -2; j < n + 2; j++) { const m = ((j % n) + n) % n; cloudShape(g, j * 104 + ((m * 41) % 30), 70 - i * 6 + dy + ((m * 37) % 44), 96 + ((m * 53) % 62), m + i * 9 + 3, 0.1); g.fill(); } } return { c, wide }; }
  function resize(w, h) { st.build(w, h); st.ready(Object.values(me).map((m) => (g) => m.draw(g, 0, 0, { scale: st.S * st.res })).concat(...[...Array(10).keys()].map((n) => (g) => coil(g, 0, 0, 1, 1, n)), ...[...Array(9).keys()].map((n) => (g) => gull(g, 0, 0, 1, n - 4)), ...["rain", "hail", "wind", "splash", "lift"].map((kind) => (g) => effect(g, { kind, x: 0, y: 0, at: t - 0.5, seed: 1 })), () => frame(0))); st.idle(() => { if (w === st.w && h === st.h) frame(0); }); s = spot(st.half); const n = [["#1d2942", "#2b3a57"], ["#151f36", "#223049"], ["#0e1629", "#19243b"]], l = [["#8995c4", "#aab6de"], ["#66719f", "#8893bf"], ["#4b557f", "#69749f"]]; sheets = n.map((p, i) => ({ dim: sheet(i, p, st.half), lit: sheet(i, l[i], st.half) })); if (st.w < 600) { const one = (key) => { const a = sheets.map((z) => z[key]), c = document.createElement("canvas"), q = a[0].c.height / 190; c.width = a[0].c.width; c.height = Math.round(232 * q); const g = c.getContext("2d"); a.forEach((z, i) => g.drawImage(z.c, 0, Math.round((2 - i) * 20 * q))); return { c, wide: a[0].wide, tall: 232 }; }; sheets = [{ dim: one("dim"), lit: one("lit"), one: true }]; } }
  const seaAt = (x, row) => { const a = (4 + row * 3.4) * (0.45 + storm * 1.5) * (row === 1 ? 1 + surge : 1 + surge * 0.5); return -s.sea + [10, 40, 78, 116][row] + Math.sin(x / (70 + row * 26) + t * (0.8 + row * 0.12) + row * 2) * a + Math.sin(x / (31 + row * 9) - t * 1.3 + row) * a * 0.3 - lift(x, row); };
  /* A wave typed: a swell that runs in from the right, steeper on the side
     it runs to, and is spent on the rock. */
  const crest = (f) => { if (f.when === t) return f.crest; const a = t - f.at, from = Math.min(st.half - 20, s.x + 178 + 250), p = Math.min(1, a / 1.6); f.when = t; return f.crest = [from + (s.x + 178 - from) * p, 46 * Math.sin(Math.min(1, a / 0.7) * Math.PI * 0.5) * (a > 1.5 ? Math.max(0, 1 - (a - 1.5) / 0.5) : 1)]; };
  const lift = (x, row) => { if (!row || row === 3 || !fx.length) return 0; let v = 0; for (const f of fx) if (f.kind === "wave") { const [xc, hh] = crest(f), d = x - xc; if (hh > 0.5 && d > -90 && d < 200) v = Math.max(v, hh * (row === 2 ? 1 : 0.55) * Math.exp(-((d / (d < 0 ? 30 : 74)) ** 2))); } return v; };

  /* Lightning is a slow glow behind the cloud, with its bolt drawn in the
     same slow light, and never two close together. */
  function strike(x, big) { if (reduced || t - lastBolt < REST) return false; lastBolt = t; const pts = [[x, -st.H + 92]]; let a = x; const foot = -s.sea + 20; for (let y = -st.H + 92; y < foot; ) { y += 24 + Math.random() * 30; a += (Math.random() - 0.5) * 54; pts.push([a, Math.min(y, foot)]); } bolt = { at: t, x, pts, big, limb: 2 + Math.floor(Math.random() * 3) }; st.light("lit", big ? 0.4 : 0.26, 260); setTimeout(() => st.light("lit", 0, 1100), 300); return true; }
  function struck(kind, x, y) {
    x = Math.max(s.x + 150, Math.min(st.half - 24, x)); if (kind === "bolt") return strike(x, true); if (kind === "wind") gust = 1; if (kind === "wave" && fx.some((f) => f.kind === "wave" && t - f.at < 1)) return true; if (kind === "spark") return strike(x, false);
    if (!reduced) { fx.push({ kind, x, y, at: t, seed: Math.random() * 9 }); if (fx.length > (st.w < 600 && !window.__ttFullShow ? 5 : 14)) fx.shift(); } return true;
  }
  function cleared(x, y, streak) { beam.flare = 1; if (!reduced) fx.push({ kind: "lift", x, y, at: t, seed: Math.random() * 9 }); storm = Math.max(0.18, storm - 0.05 - Math.min(0.06, streak * 0.006)); }
  function leaked(x) { lamps--; storm = Math.min(1, storm + 0.22); surge = 1.6; fx.push({ kind: "splash", x: Math.max(s.x + 150, x), at: t, seed: 1 }); for (let i = 0; i < 9; i++) smoke.push({ x: s.x + (Math.random() - 0.5) * 30, y: s.lamp[1] - 20, at: t + i * 0.09, seed: Math.random() * 6 }); }
  const wrong = () => { beam.shake = 1; };

  function shipShape(g) {
    g.fillStyle = k("#eadfca"); g.fillRect(-30, -31, 50, 16); g.fillStyle = k("#c9bca4"); g.fillRect(-30, -18, 50, 3); g.fillStyle = k("#eadfca"); g.fillRect(4, -43, 17, 13); g.fillStyle = k("#6b3f2a"); g.fillRect(2, -45, 21, 3); g.fillRect(-32, -33, 54, 2.6);
    g.fillStyle = k("#b8382f"); g.fillRect(-18, -54, 11, 22); g.fillStyle = k("#2b2f3b"); g.fillRect(-19, -57, 13, 6);
    g.strokeStyle = k("#4a3a30"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(33, -14); g.lineTo(33, -56); g.moveTo(-42, -14); g.lineTo(-42, -46); g.stroke(); g.lineWidth = 0.7; g.beginPath(); g.moveTo(33, -56); g.lineTo(58, -16); g.moveTo(33, -56); g.lineTo(-42, -46); g.lineTo(-58, -14); g.stroke();
    g.fillStyle = k("#27405e"); g.beginPath(); g.moveTo(-60, -16); g.lineTo(62, -19); g.quadraticCurveTo(55, 0, 43, 9); g.lineTo(-48, 9); g.quadraticCurveTo(-59, 0, -60, -16); g.fill(); g.fillStyle = k("#b8382f"); g.beginPath(); g.moveTo(-55, 2); g.lineTo(52, 2); g.lineTo(43, 9); g.lineTo(-48, 9); g.fill(); g.fillStyle = k("#f1e6d2"); g.fillRect(-59, -15, 119, 2);
    g.fillStyle = st.lamps > 0.3 ? "#ffd98a" : k("#6d8398"); for (let i = 0; i < 5; i++) g.fillRect(-26 + i * 9.4, -27, 5, 6); g.fillRect(8, -40, 9, 6); g.beginPath(); g.arc(33, -57, 2.4, 0, TAU); g.fill();
  }
  function ship(g, x, tilt) {
    const y = seaAt(x, 1) + 7, l = k("#fff"), z = 1.02; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(-z, z);
    if (!g.cut) glow(g, 0, -26, 74, 0.3 * st.lamps);
    st.stamp(g, "ship" + (st.lamps > 0.3), -64, -62, 130, g.cut ? 57 : 74, shipShape); g.restore();
    if (l && Math.random() < 0.2 && !reduced && smoke.length < (st.w < 600 ? 12 : 40)) smoke.push({ x: x + 13 * z, y: y - 58 * z, at: t, seed: Math.random() * 6, ship: 1 });
  }
  /* On a small screen a row of the sea is a picture of its waves, slid along
     and lifted, made again only when the light or the wind has changed; with
     a wave running through it, it is drawn as it is. */
  function sea(g, row) {
    if (st.w >= 600 || (row !== 3 && row && fx.some((f) => f.kind === "wave"))) { seaLive(g, row); return; }
    const from = s.x + 20, one = TAU * (70 + row * 26), wide = st.half + 30 - from + one, tall = 0.45 + storm * 1.5, a = 4 + row * 3.4, y0 = -s.sea + [10, 40, 78, 116][row];
    const slide = (((t * (0.8 + row * 0.12) + row * 2) / TAU) * one) % one;
    g.save(); g.beginPath(); g.rect(from, y0 - 60, st.half + 30 - from, -y0 + 66); g.clip(); g.translate(0, y0); g.scale(1, tall); g.translate(0, -y0);
    st.stamp(g, `sea${row}`, 0, -40, Math.ceil(wide), 40 - y0 * 2.4 + 8, (q) => {
      const at = (x) => Math.sin((x / one) * TAU) * a + Math.sin((x / one) * TAU * 2 + row) * a * 0.3;
      q.fillStyle = k(["#467a90", "#3b6a80", "#305a70", "#264c62"][row], 0.16 - row * 0.05); q.beginPath(); q.moveTo(0, 8 - y0 * 2.4); for (let x = 0; x <= wide + 8; x += 8) q.lineTo(x, at(x)); q.lineTo(wide + 8, 8 - y0 * 2.4); q.fill();
      q.strokeStyle = k("#d7ecee", 0.1); q.globalAlpha = 0.6; q.lineWidth = 1.2 + row * 0.7; q.lineCap = "round"; q.beginPath(); const n = Math.round(one / (104 - row * 9)); for (let i = 0; i * (one / n) < wide; i++) { const x = i * (one / n) + 12, l = 15 + row * 5; q.moveTo(x, at(x) + 2); q.quadraticCurveTo(x + l / 2, at(x + l / 2) - 1, x + l, at(x + l) + 2); } q.stroke();
    }, from - slide, y0 - 40, 2);
    g.restore();
  }
  function seaLive(g, row) { const from = s.x + 20, to = st.half + 30, c = ["#467a90", "#3b6a80", "#305a70", "#264c62"][row]; g.fillStyle = k(c, 0.16 - row * 0.05); g.beginPath(); g.moveTo(from, 6); for (let x = from; x <= to; x += st.w < 600 ? 22 : 11) g.lineTo(x, seaAt(x, row)); g.lineTo(to, 6); g.fill(); g.strokeStyle = k("#d7ecee", 0.1); g.globalAlpha = 0.3 + storm * 0.45; g.lineWidth = 1.2 + row * 0.7; g.lineCap = "round"; g.beginPath(); for (let x = from + ((row * 40) % 60); x < to; x += 104 - row * 9) { const a = x + Math.sin(t * 0.4 + x) * 10, l = 15 + row * 5; const y = seaAt(a + l / 2, row); g.moveTo(a, y + 2); g.quadraticCurveTo(a + l / 2, y - 1.5, a + l, y + 2); } g.stroke(); g.globalAlpha = 1; }
  /* A thing kept as a picture and laid at x, y, `z` times its size. */
  const at = (g, x, y, z, a, id, box, paint, soft = 0) => { if (a <= 0.01 || z <= 0.01) return; g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.scale(z, z); st.stamp(g, id, ...box, paint, box[0], box[1], 6, soft); g.restore(); };
  const line = (q, c, w) => { q.strokeStyle = c; q.lineWidth = w; q.lineCap = "round"; q.beginPath(); };
  const SPRAY = "#ecf7f8", spray = (g, a, x, y, r) => { g.globalAlpha = Math.max(0, Math.min(1, a)); st.dot(g, SPRAY, x, y, r); g.globalAlpha = 1; };
  /* The line of foam on a wave: on the wide sheet, with the water it is on. */
  const foam = (g, xc) => { line(g, k("#f2fafa"), 3.4); for (let q = -34; q <= 20; q += 6) { const x = xc + q, y = seaAt(x, 2) - 1; if (q === -34) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); };
  const gull = (g, x, y, a, n) => at(g, x, y, 1, a, "gull" + n, [-17, -10, 34, 20], (c) => { const w = (n / 4) * 7; line(c, "#f6f3ea", 2.8); c.moveTo(-15, -w); c.quadraticCurveTo(-6, -8, 0, 0); c.quadraticCurveTo(6, -8, 15, -w); c.stroke(); });
  /* One turn of a waterspout, in ten places round. */
  const coil = (g, x, y, z, a, n) => at(g, x, y, z, a, "coil" + n, [-35, -10, 70, 20], (c) => { line(c, "#bedeea", 4); c.ellipse(0, 0, 32, 6.4, 0, (n / 10) * TAU, (n / 10) * TAU + 4.2); c.stroke(); }, 1.2);
  function effect(g, f) {
    const a = t - f.at, y0 = f.y, floor = -s.sea + 44;
    if (f.kind === "rain") { if (a > 1.1) return false; for (let i = 0; i < 16; i++) { const x = f.x + ((i * 37) % 90) - 45, d = ((i * 53) % 30) / 100, p = Math.max(0, a - d) / 0.6; if (p <= 0) continue; if (p < 1) at(g, x, y0 + 20 + (floor - y0) * p * p, 1, 1, "comma", [-6, -5, 12, 18], (c) => { c.fillStyle = c.strokeStyle = "#bfe0f2"; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(2.4, 0); c.quadraticCurveTo(3, 7, -3, 10); c.stroke(); }); else { const q = (p - 1) / 0.6; if (q < 1 && (i % 2 || st.w >= 600)) at(g, x, floor + ((i * 29) % 40), (4 + q * 15) / 12, 0.8 * (1 - q), "ripple", [-13, -5, 26, 10], (c) => { line(c, "#d6eef6", 1.3); c.ellipse(0, 0, 12, 3.4, 0, 0, TAU); c.stroke(); }, 1.5); } } return true; }
    if (f.kind === "hail") { if (a > 1.25) return false; for (let i = 0; i < 5; i++) { const x = f.x + (i - 2) * 17, d = i * 0.05, p = (a - d) / 0.5; if (p <= 0) continue; const y = p < 1 ? y0 + 20 + (floor - y0) * p * p : floor - Math.abs(Math.sin((p - 1) * Math.PI * 1.1)) * 46 * Math.max(0, 1 - (p - 1) * 0.6); at(g, x + (p > 1 ? (p - 1) * (i - 2) * 16 : 0), y, 1, (1.25 - a) * 4, "hail", [-7, -7, 14, 14], (c) => { c.fillStyle = "#9fb8cc"; c.beginPath(); c.arc(0, 0, 5.4, 0, TAU); c.fill(); c.fillStyle = "#f2f8fc"; c.beginPath(); c.arc(-1.2, -1.2, 4, 0, TAU); c.fill(); }); } return true; }
    if (f.kind === "gulls") { if (a > 3) return false; for (const q of [0, 1]) gull(g, f.x + q * 24 + a * 84, y0 - 26 + q * 9 - a * 34, (3 - a) * 1.4, Math.round(Math.sin(t * 11 + q * 2) * 4)); return true; }
    if (f.kind === "wind") { if (a > 1) return false; at(g, f.x - 210 + a * 460, y0, 1, 0.62 * Math.sin(a * Math.PI), "gust", [-195, -46, 232, 78], (c) => { line(c, "#d6e6f0", 2.6); c.lineCap = "butt"; for (let i = 0; i < 4; i++) { const u = -i * 34, v = (i - 1.5) * 19; c.moveTo(u - 90, v); c.lineTo(u + 26, v); c.arc(u + 26, v - 7, 7, Math.PI / 2, -Math.PI * 0.8, true); } c.stroke(); }); return true; }
    if (f.kind === "spout") { if (a > 2) return false; const p = Math.sin(Math.min(1, a / 2) * Math.PI), hh = 170 * p; for (let i = 0; i < 15; i++) { const q = i / 15, y = floor - q * hh, w = (7 + q * q * 36) * p, x = f.x + Math.sin(t * 3 + q * 4) * 9 * q + a * 16, n = Math.floor((((t * 9 + i) / TAU) % 1) * 10); coil(g, x, y, w / 32, 0.7 * p * (1 - q * 0.5), n); } return true; }
    /* The wave is the sea's own surface, lifted (seaAt): here is only its
       foam, and what it throws up when it meets the rock. */
    if (f.kind === "wave") { if (a > 2.6) return false; const [xc, hh] = crest(f), y2 = -s.sea + 78; if (hh > 3) { if (!st.cut) foam(g, xc); for (let i = 0; i < 6; i++) { const x = xc - 26 + i * 9 + Math.sin(t * 5 + i) * 3; spray(g, 0.75, x, seaAt(x, 2) + 7 + (i % 3) * 5, 2.6 - (i % 3) * 0.6); } } const p = (a - 1.5) / 1.1; if (p > 0 && p < 1) for (let i = 0; i < 18; i++) { const v = ((i * 37) % 100) / 100, x = s.x + 178 + (i - 7) * 5 * p * (0.5 + v), y = y2 - (150 * p * (0.5 + v * 0.6) - 190 * p * p); spray(g, 0.95 * (1 - p), x, y, 5 * (1 - p * 0.5) * (0.4 + v)); } return true; }
    if (f.kind === "splash") { if (a > 1.5) return false; const p = Math.min(1, a / 1.5); for (let i = 0; i < 26; i++) { const v = ((i * 37) % 100) / 100, ang = (i / 25 - 0.5) * 1.5, x = f.x + ang * 96 * p * (0.6 + v), y = floor - (210 * p * (0.6 + v * 0.7) * Math.cos(ang) - 260 * p * p); if (y > floor + 16) continue; spray(g, 1 - p * 0.7, x, y, 6.5 * (1 - p * 0.6) * (0.5 + v)); } at(g, f.x, floor + 4, (20 + p * 110) / 75, 0.9 * (1 - p), "hoop", [-78, -14, 156, 28], (c) => { line(c, "#e2f2f6", 3); c.ellipse(0, 0, 75, 11.4, 0, 0, TAU); c.stroke(); }, 1.3); return true; }
    if (f.kind === "lift") { if (a > 0.9) return false; const p = a / 0.9; g.globalAlpha = (1 - p) * 0.9; for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU + f.seed; st.dot(g, "#ffe9b4", f.x + Math.cos(q) * (22 + p * 74), y0 - 20 + Math.sin(q) * (10 + p * 44), 4.6 * (1 - p * 0.5)); } g.globalAlpha = 1; return true; }
    return false;
  }
  /* One frame. aim: the line being typed, or with none begun the one nearest
     the sea, { x, y, typed } in units; the beam rests on it at every moment. way: how
     far the steamer has come, 0 to 1. */
  function frame(dt, { aim = null, progress = null, load = 0.5 } = {}) {
    t += dt; if (progress !== null) way = progress; surge = ease(surge, 0, dt, 1.1); gust = ease(gust, 0, dt, 1.4);
    const want = done ? (done.won ? 0.04 : 1) : Math.max(0.2, Math.min(1, load)); storm = ease(storm, want, dt, done ? 0.9 : 0.12); if (!done) st.light("lift", Math.round(Math.max(dark ? 0 : 0.3, (0.72 - storm) * 1.3) * 20) / 20, 1600);
    lampNow = ease(lampNow, done && !done.won ? 0 : lamps / 3, dt, 2.2); beam.flare = beam.flare ? ease(beam.flare, 0, dt, 3) : 0; beam.shake = beam.shake > 0.03 && !reduced ? ease(beam.shake, 0, dt, 9) : 0;
    const [lx, ly] = s.lamp, goal = aim ? Math.atan2(aim.y - ly, aim.x - lx) : 0.16 + (reduced ? 0 : Math.sin(t * 0.35) * 0.3); let d = goal - beam.a; d -= Math.round(d / TAU) * TAU; const swing = reduced ? d : d * (1 - Math.exp(-dt * (aim ? 14 : 1.4))); beam.a = reduced ? goal : beam.a + swing;
    /* A beam that swings from line to line many times in a second would flash
       across the sky, so it pales as its swings come faster. */
    beam.haste = ease(beam.haste, 0, dt, 0.9) + Math.abs(swing); beam.hush = 1 - Math.min(0.65, Math.max(0, beam.haste - 0.6) * 0.65); beam.on = ease(beam.on, aim ? (aim.typed ? 1 : 0.72) : 0.36, dt, 6); warm = ease(warm, aim && aim.typed ? 1 : 0, dt, 8); beam.off = aim ? Math.abs(d) : 0; drift += dt * (9 + storm * 16 + gust * 60);
    const away = done && !done.won, near = s.x + 236, far = st.half + 90, sx = away ? (shipX += dt * 34) : (shipX = far + (near - far) * Math.min(1, way));
    const air = (g) => {
      /* The cloud, and the light behind it. */
      const flash = bolt ? Math.min(1, (t - bolt.at) / 0.26) * Math.max(0, 1 - Math.max(0, t - bolt.at - 0.3) / 1.1) : 0, thin = st.amount("morn"); if (bolt && t - bolt.at > 1.5) bolt = null;
      if (sheets && thin < 0.98) for (let i = 0; i < sheets.length; i++) { const lay = sheets[i], w = lay.dim.wide, x0 = -((drift * (0.5 + i * 0.5)) % w) - st.half - 20, y = -st.H - 14 + (lay.one ? 0 : (2 - i) * 20) + thin * -120 - (1 - storm) * 26; g.globalAlpha = 1 - thin; /* They overlap while they are whole, and only meet as they fade, or the seam would show. */ for (const x of [x0, x0 + w - (thin > 0.004 ? 0 : 1)]) { if (x > st.half) continue; g.drawImage(lay.dim.c, x, y, w, lay.dim.tall || 190); if (flash > 0.02) { g.globalAlpha = flash * (bolt.big ? 0.72 : 0.5) * (1 - thin); g.drawImage(lay.lit.c, x, y, w, lay.lit.tall || 190); g.globalAlpha = 1 - thin; } } }
      g.globalAlpha = 1;
      if (bolt && flash > 0.02) { glow(g, bolt.x, -st.H + 96, st.w < 600 ? 330 : 210, (st.w < 600 ? 0.42 : 0.34) * flash, "206,216,255"); const { pts, limb, big } = bolt; g.save(); g.globalAlpha = flash * (big ? 1 : 0.55); g.lineJoin = g.lineCap = "round"; for (const [w, c] of [[9, "rgba(150,170,255,.26)"], [3, "rgba(240,244,255,.92)"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (big) for (let i = 1; i <= limb; i++) { const b = pts[Math.min(pts.length - 2, i * 2)], z = i % 2 ? 1 : -1; g.moveTo(b[0], b[1]); g.lineTo(b[0] + z * 26, b[1] + 24); g.lineTo(b[0] + z * 38, b[1] + 58); } g.stroke(); } g.restore(); }
    };
    const boat = (g) => { if (!away || sx < st.half + 90) ship(g, sx, reduced ? 0 : (Math.sin(t * 0.9) * 0.03 + Math.sin(t * 1.7) * 0.02) * (0.5 + storm * 1.6)); };
    const ray = (g) => { const thin = st.amount("morn");
      /* The beam: what is typed is what it falls on. */
      const pow = lampNow * beam.hush * (0.5 + 0.5 * beam.on) * (1 - thin * 0.9); if (pow > 0.02) { const long = 1500, a = beam.a + (beam.shake ? Math.sin(t * 38) * 0.02 * beam.shake : 0), c = Math.cos(a), z = Math.sin(a), half = 0.055 + 0.02 * warm; g.save(); g.globalCompositeOperation = "lighter"; for (const [q, v] of st.w < 600 ? [[half * 1.3, 0.24]] : [[half * 1.9, 0.11], [half, 0.17]]) { const key = v + "," + lx + "," + ly; let gr = rays.get(key); if (!gr) { if (rays.size > 8) rays.clear(); gr = g.createRadialGradient(lx, ly, 10, lx, ly, long * 0.7); gr.addColorStop(0, `rgba(255,232,170,${v * 2.1})`); gr.addColorStop(0.35, `rgba(255,226,160,${v * 1.2})`); gr.addColorStop(1, "rgba(255,220,150,0)"); rays.set(key, gr); } g.globalAlpha = pow; g.fillStyle = gr; g.beginPath(); g.moveTo(lx - z * 8, ly + c * 8); g.lineTo(lx + Math.cos(a + q) * long, ly + Math.sin(a + q) * long); g.lineTo(lx + Math.cos(a - q) * long, ly + Math.sin(a - q) * long); g.lineTo(lx + z * 8, ly - c * 8); g.fill(); } g.restore(); }
    };
    const blown = (g) => {
      smoke = smoke.filter((m) => { const a = t - m.at, l = m.ship ? 2.4 : 1.6; if (a < 0) return true; if (a > l) return false; const p = a / l; g.globalAlpha = 0.42 * (1 - p); st.dot(g, m.ship ? "#8f96a6" : "#c9ced8", m.x - a * (m.ship ? 16 + storm * 30 : 8) + Math.sin(a * 4 + m.seed) * 3, m.y - a * 22, 3 + p * 11, true); g.globalAlpha = 1; return true; });
    };
    const pour = (g) => {
      /* The rain slants with the wind. */
      if (!reduced) { const n = Math.round((st.w < 600 ? 240 : 330) * (st.spare ? 0.5 : 1) * Math.max(0, storm - 0.1) * Math.min(1.6, st.half / 340 + 0.3)), sl = 0.16 + gust * 0.7; if (n) { g.strokeStyle = "rgba(188,210,232,.36)"; g.lineWidth = 1.3; g.lineCap = "butt"; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i * 0.618034) % 1, b = (i * 0.754877) % 1, v = 0.95 + b * 0.5, p = (a + t * v) % 1, y = -st.H + p * st.H, x = ((((b * 1.31 - t * v * sl * 0.6) % 1) + 1) % 1) * 2 * st.half - st.half, l = 15 + b * 11; g.moveTo(x, y); g.lineTo(x - l * sl, y + l); } g.stroke(); } }
    };
    /* The lamp and its keeper, over the tower. */
    const [x, deck] = [s.x, s.deck], on = lampNow * (1 - st.amount("morn") * 0.6), lives = (i) => i < lamps && !away;
    /* The room, its light, and the gallery: one picture, painted again when
       one of them has changed. Three lamps hang there, and they are the count:
       a line let by puts one out. */
    const room = (g) => {
      if (on > 0.02) { g.fillStyle = `rgba(255,240,190,${0.95 * Math.min(1, on * 1.4)})`; g.fillRect(x - 20, deck - 57, 40, 45); g.fillStyle = `rgba(255,252,236,${on})`; g.beginPath(); g.ellipse(x, ly + 1, 9, 13, 0, 0, TAU); g.fill(); g.fillStyle = "#20242f"; for (const b of [-8.4, 5.6]) g.fillRect(x + b, deck - 59, 3, 47); }
      for (let i = 0; i < 3; i++) if (lives(i)) glow(g, x - 62 + i * 19, deck - 23, 27, 0.75 * (1 - thinOf()));
      for (let i = 0; i < 3; i++) { const alive = lives(i); g.save(); g.translate(x - 62 + i * 19, deck); g.strokeStyle = "#2b3040"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -14); g.stroke(); g.fillStyle = alive ? "#ffdf8c" : "#2c3344"; g.beginPath(); g.roundRect(-6, -31, 12, 16, 3); g.fill(); g.strokeStyle = alive ? "#20242f" : "#8d97b0"; g.lineWidth = 1.7; g.stroke(); if (!alive) { g.beginPath(); g.moveTo(-3, -27); g.lineTo(3, -19); g.moveTo(3, -27); g.lineTo(-3, -19); g.stroke(); } g.restore(); }
      g.fillStyle = "#59617a"; g.fillRect(x - 64, deck - 11, 40, 2);
    };
    const keeper = (g) => {
      if (on > 0.02) glow(g, x, ly - 2, 100, (0.62 + 0.2 * beam.flare * beam.hush) * on, "255,214,130");
      st.group(g, "room", [lamps, away, Math.round(on * 12), Math.round(thinOf() * 10)].join(), x - 92, deck - 62, 116, 64, room);
      const why = done ? (done.won ? "glad" : "low") : warm > 0.4 ? "right" : "sit", hop = done && done.won && !reduced ? Math.abs(Math.sin(t * 4)) * 5 : 0; me[why].draw(g, x + 38 + (beam.shake ? Math.sin(t * 40) * 2 * beam.shake : 0), deck - 1 - hop, { squash: 1 + (reduced ? 0 : Math.sin(t * 2) * 0.012), scale: st.cut ? st.scale : st.S * st.res });
    };
    const keep = () => { const look = [dt === 0, lamps, warm > 0.4, !!done, Math.round(lampNow * 12), Math.round((beam.flare || 0) * 5), Math.round(st.amount("morn") * 10), !!beam.shake].join(); if (look !== lookWas || ++still > 5 || (done && done.won)) { lookWas = look; still = 0; if (st.cut) { crown.begin(); keeper(crown.g); crown.end(); } else top.draw(x - 104, ly - 104, 208, 206, keeper); } };
    /* On a small screen what fills the stage, or comes in a shower of small
       pieces, is on one sheet, and the rest are pictures of their own. */
    const show = (g, own) => { fx = fx.filter((f) => (f.kind === "gulls" || f.kind === "wind") !== own || effect(g, f)); };
    if (st.cut) st.frame(dt, (g) => { boat(g); show(g, true); }, { wide: [(g) => { air(g); sea(g, 0); if (!away) glow(g, sx, seaAt(sx, 1) - 19, 74, 0.3 * st.lamps); sea(g, 1); sea(g, 2); for (const f of fx) if (f.kind === "wave" && crest(f)[1] > 3) foam(g, crest(f)[0]); }, (g) => { ray(g); show(g, false); sea(g, 3); blown(g); pour(g); keep(); }] });
    else { st.frame(dt, (g) => { air(g); sea(g, 0); boat(g); sea(g, 1); sea(g, 2); ray(g); fx = fx.filter((f) => effect(g, f)); sea(g, 3); blown(g); pour(g); }); keep(); }
  }
  const rays = new Map(), thinOf = () => st.amount("morn");
  /* A cloud for a line to hang under, as wide as the line. */
  const scraps = new Map();
  function cloudlet(wide) {
    const w = wide + 26, key = Math.round(w / 24), copy = document.createElement("canvas"); let one = scraps.get(key); if (!one) scraps.set(key, (one = scrap(key * 24)));
    copy.width = one.width; copy.height = one.height; copy.getContext("2d").drawImage(one, 0, 0); copy.style.cssText = `position:absolute;left:-13px;top:-35px;width:${w}px;height:40px;z-index:-1`; return copy;
  }
  /* Painted once for each width, to the nearest 24 px. */
  function scrap(w) { const c = document.createElement("canvas"), r = st.res, h = 40; c.width = w * r; c.height = h * r; const g = c.getContext("2d"); g.scale(r, r); for (const [col, dy, z] of [["#0b1222", 4, 1], ["#33435f", 0, 1], ["#566a8d", -5, 0.8]]) { g.fillStyle = col; g.save(); g.translate(w / 2, 26 + dy); g.scale((w * z) / 86, 1); g.beginPath(); const n = Math.max(4, Math.round(w / 26)); for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, a = 8 + 7 * Math.sin(p * Math.PI) * (0.7 + ((i * 37) % 10) / 22); g.moveTo((p - 0.5) * 72 + (a * 86) / w, -4); g.ellipse((p - 0.5) * 72, -4 - a * 0.25, (a * 1.5 * 86) / w, a, 0, 0, TAU); } g.fill(); g.restore(); } return c; }
  return {
    st, frame: st.paced(frame, 2), struck, strike, cleared, leaked, wrong, reset, cloudlet, resize, get spot() { return s; },
    /* Where the keeper stands on the gallery, in the stage's units, with room for the tallest build and what it wears: [left, top, right, bottom]. A plate on the page keeps clear of it (games/storm.js). */
    get keeper() { return [s.x + 38 - T * 0.62, s.deck - T * 1.7, s.x + 38 + T * 0.74, s.deck + 2]; },
    get level() { return storm; }, get lamps() { return lamps; }, get beam() { return { off: beam.off || 0, on: beam.on }; },
    finish({ won }) { done = { won, at: t }; if (won) { way = 1; st.light("lit", 0, 600); st.light("lift", 1, 1200); setTimeout(() => st.light("morn", 1, 2600), 500); } else { lamps = 0; st.light("lift", 0, 1500); } },
    set lamps(v) { lamps = v; }, set way(v) { way = v; }, remove() { st.remove(); },
  };
}
export { shade };
