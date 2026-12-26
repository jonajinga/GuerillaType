/* The sky of the long way out (worlds/outward.js): one world after another
   comes up out of the dark ahead, stands while its line is typed, and goes to
   its place on a strip at the foot, where every distance is true. The light
   runs along the strip as the line is typed. With the last line they all
   stand in one row, and the row is not to scale.

   It is told the same things as worlds-scene.js, and keeps the same three
   rules: nothing flickers, no key waits, and the pictures are made once. */
import { TAU, SUN, ball, haze, mix, clamp, rings, rng, sheet, smooth } from "./worlds-art.js";
import { smallMoon, strew } from "./worlds-pencil.js";
import { ease } from "./worlds-scene.js";
import { createPane } from "./scenery/pane.js";
import { createSharp, quick } from "./scenery/sharp.js";

let known = null;   // how slow this device has proved, for the next round
const FAR = 46, chance = strew(12);
export function createTrip(box, trip, { reduced = false } = {}) {
  const bg = createPane(box, "ground"), cv = createPane(box, "near"), g = cv.g, sharp = createSharp({ gives: ["ground", "near"] }), stuck = window.__ttSlowShow || 0;
  if (known === null) known = quick() ? 0 : 2; if (stuck || known) sharp.begin(stuck || known);
  /* All of it may move, so it is one sheet: at the screen's own ratio, or at
     two on a slow device, and then at one and a half. */
  const slow = () => sharp.level > 1, dots = () => sharp.of("near", w, h, { most: !slow() ? 3 : w > 700 ? 1.5 : 2 });
  const n = trip.length, p = new Float32Array(n), gone = new Float32Array(n), clears = [], art = [], jobs = [];
  let line = 0, part = 0, w = 0, h = 0, dpr = 1, t = 0, r0 = 0, made = 0, row = 0, held = 0, drew = 0, seen = 0, count = 0, asked = false;
  const big = () => Math.min(h * 0.27, w * 0.24);
  function draw0() {
    jobs.length = 0; made++; r0 = Math.min(slow() ? 230 : 290, big() * dpr);
    trip.forEach((v, i) => { if (!v.of) return; const S = v.of, R = r0 * v.size, look = S.look(v.skin ?? S.things.filter((q) => q.skin != null).pop().skin), light = S.light || SUN, a = (art[i] = { R, roll: S.roll || 0, oblate: Math.hypot((S.flat || 1) * Math.cos(S.tilt || 0), Math.sin(S.tilt || 0)) }); if (S.wide) jobs.push({ j: rings(R, { tilt: S.tilt, flat: S.flat || 1, light, at: S.ringAt, from: 1, to: S.wide, reach: S.wide + 0.05 }), then: (c) => { a.ring = c; } }); jobs.push({ j: ball(R, { tilt: S.tilt, flat: S.flat || 1, light, ...look }), then: (c) => { a.c = c; jobs.unshift({ j: haze(c), then: (q) => { a.h = q; } }); } }); });
  }
  function work(ms) { const end = performance.now() + ms; while (jobs.length && performance.now() < end) { const v = jobs[0]; if (v.j.step(Math.max(1, end - performance.now()))) { jobs.splice(jobs.indexOf(v), 1); v.then(v.j.c); } } }
  function stars() { bg.at(0, 0, w, h, sharp.of("ground", w, h, { budget: 4e6 })); const c = bg.g, dpr = bg.k, r = rng(77), W = bg.c.width, H = bg.c.height, q = c.createLinearGradient(0, 0, W * 0.4, H); q.addColorStop(0, "#0b1022"); q.addColorStop(0.5, "#070a16"); q.addColorStop(1, "#04060d"); c.fillStyle = q; c.fillRect(0, 0, W, H); for (let i = 0, m = Math.round((w * h) / 800); i < m; i++) { const k = r(), b = r() ** 5; c.fillStyle = `rgba(${k < 0.2 ? "255,214,170" : k < 0.5 ? "190,210,255" : "255,250,240"},${0.2 + 0.75 * b})`; c.beginPath(); c.arc(r() * W, r() * H, (0.35 + 1.15 * b) * dpr, 0, TAU); c.fill(); } }
  function resize(nw, nh) { if (!nw || !nh || (nw === w && nh === h)) return; w = nw; h = nh; if (!r0 && w > 700 && slow()) sharp.begin(sharp.last); cv.at(0, 0, w, h, (dpr = dots())); if (!r0 || big() * dpr > r0 * 1.6) draw0(); stars(); paint(0); }

  const foot = () => h - Math.max(14, h * 0.05), along = (at) => w * 0.05 + (w * 0.9 * at) / FAR, hazy = (i) => clears[i] === false;
  function lay(i, x, y, R, a) { const v = art[i]; if (!v || !v.c || a <= 0) return; const k = R / v.R, put = (c) => g.drawImage(c, (-c.width / 2) * k, (-c.height / 2) * k, c.width * k, c.height * k); g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(v.roll); if (v.ring) put(v.ring); put((hazy(i) && v.h) || v.c); if (v.ring) { g.beginPath(); g.ellipse(0, 0, R, R * v.oblate, 0, 0, Math.PI); g.clip(); put(v.ring); } g.restore(); g.globalAlpha = 1; }
  /* Rocks between Mars and Jupiter, far apart as they are; and worlds of ice. */
  function belt(i, a) { const ice = trip[i].ice, m = ice ? 40 : 26; for (let q = 0; q < m; q++) { const s = (ice ? 1 : 1.5) * Math.min(w, h) * (0.004 + 0.017 * chance(q, 2) ** 2), y = h * (0.12 + 0.62 * chance(q, 1)), x = ((((chance(q) + (reduced ? 0 : t * 0.006 * (0.5 + chance(q, 3)))) % 1) + 1) % 1) * (w + s * 4) - s * 2, b = a * smooth((q / m) * 0.6, (q / m) * 0.6 + 0.35, p[i]); if (b <= 0) continue; const e = g.createRadialGradient(x - s * 0.4, y - s * 0.4, 0, x, y, s); (ice ? ["#fbf3ea", "#b7a698", "#2c2723"] : ["#c9bcae", "#786b5f", "#1c1814"]).forEach((c, j) => e.addColorStop([0, 0.6, 1][j], c)); g.globalAlpha = b * (hazy(i) ? 0.4 : 1); g.fillStyle = e; g.beginPath(); for (let j = 0; j < 14; j++) { const u = (j / 14) * TAU, d = s * (ice ? 1 : 0.78 + 0.34 * chance(q * 14 + j, 3)); g.lineTo(x + Math.cos(u) * d, y + Math.sin(u) * d); } g.fill(); } g.globalAlpha = 1; }
  /* The strip: a thread, the light, and each world a small disk where it is. */
  const DISK = ["#ffd98a", "#b9aa9a", "#f2deae", "#6fa8ea", "#e07b48", null, "#dcb48c", "#ecd09a", "#a6e0e6", "#86bfea", "#e2c4a0", null];
  function strip() { const y = foot(), far = line >= n ? FAR : mix(line ? trip[line - 1].at : 0, trip[Math.min(line, n - 1)].at, ease(part)); g.globalAlpha = 1; g.strokeStyle = "rgba(150,170,220,.3)"; g.lineWidth = 1; g.beginPath(); g.moveTo(along(0), y); g.lineTo(along(FAR), y); g.stroke(); g.strokeStyle = "rgba(255,236,190,.85)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(along(0), y); g.lineTo(along(shown), y); g.stroke(); shown += (far - shown) * lag; trip.forEach((v, i) => { if (!DISK[i] || gone[i] < 0.6) return; const s = Math.max(1.6, Math.min(4.5, 3.4 * v.size)); g.globalAlpha = smooth(0.6, 1, gone[i]); g.fillStyle = "#070a16"; g.beginPath(); g.arc(along(v.at), y, s + 0.8, 0, TAU); g.fill(); g.fillStyle = DISK[i]; g.beginPath(); g.arc(along(v.at), y, s, 0, TAU); g.fill(); }); const x = along(shown), q = g.createRadialGradient(x, y, 0, x, y, 9); q.addColorStop(0, "#fffdf0"); q.addColorStop(0.25, "rgba(255,240,200,.85)"); q.addColorStop(1, "rgba(255,230,170,0)"); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(x - 9, y - 9, 18, 18); }
  let shown = 0, lag = 1;
  /* The last row: ten worlds, as large as they can be and still stand apart. */
  function family(a) { if (a <= 0) return; const all = trip.map((v, i) => [v, i]).filter(([v]) => v.of), two = w < 700, per = two ? 5 : 10; all.forEach(([v, i], q) => { const gap = w / (per + 0.6), X = gap * (0.8 + (q % per)), Y = two ? h * (q < 5 ? 0.3 : 0.58) : h * (0.44 + 0.05 * Math.sin(q * 1.3)), R = Math.min(gap * 0.44, h * 0.16) * (i ? 0.45 + 0.55 * v.size : 1.12) * (v.of.wide > 2.1 && v.of.roll > -1 && v.of.roll < 1 ? 0.7 : 1); lay(i, X, Y, R, a * smooth(q * 0.05, q * 0.05 + 0.5, a)); }); }
  function paint(dt) {
    if (!w || !r0) return; const set = reduced ? 1 : 1 - Math.exp(-dt * 7); lag = reduced ? 1 : 1 - Math.exp(-dt * 6);
    for (let i = 0; i < n; i++) { const want = i < line ? 1 : i === line ? part * 0.985 : 0; p[i] += (want - p[i]) * set; if (Math.abs(want - p[i]) < 0.002) p[i] = want; const g1 = i < line ? 1 : 0; gone[i] = reduced ? g1 : g1 ? Math.min(1, gone[i] + dt / 2.6) : 0; }
    row = reduced ? (line >= n ? 1 : 0) : line >= n ? Math.min(1, row + dt / 3.4) : 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = "medium"; const X = w * 0.5, Y = h * 0.43, y1 = foot();
    trip.forEach((v, i) => {
      if (p[i] <= 0.001) return; if (!v.of) { belt(i, (1 - smooth(0.1, 0.8, gone[i])) * (i === n - 1 ? 1 - 0.6 * row : 1)); return; }
      if (gone[i] >= 1) return; const before = i ? smooth(0.18, 0.62, gone[i - 1]) : 1, come = ease(clamp(p[i] * 1.12)) * before, u = ease(clamp((gone[i] - 0.25) / 0.75)), out = ease(clamp(gone[i] * 2.2)), R = big() * v.size * (0.1 + 0.9 * come) * mix(1, 0.24, out) * mix(1, 0.12, u), x = mix(mix(X + w * 0.06, X, come), along(v.at), u), y = mix(mix(Y - h * 0.05, Y, come), y1, u);
      lay(i, x, y, R, Math.min(1, come * 2.2) * (1 - smooth(0.75, 1, u))); if (v.moon && come > 0.3) { g.globalAlpha = smooth(0.3, 0.8, come) * (1 - out); smallMoon(g, x + R * 1.75, y - R * 0.5, R * 0.27); g.globalAlpha = 1; }
    });
    family(ease(row)); strip();
  }
  function step(dt) {
    if (reduced) { if (jobs.length) { work(9); paint(0); } return; } t += dt; const now = performance.now(), real = (now - seen) / 1000; seen = now;
    if (!stuck && real < 0.25 && ++count > 12 && sharp.pace(real)) { if (sharp.level > Math.max(2, known)) sharp.begin(sharp.last); known = sharp.level; cv.at(0, 0, w, h, (dpr = dots())); drew = 0; }
    /* The pictures are made as worlds-scene.js makes them: fastest before the
       first key, and on a slow device in the frames that draw nothing. */
    const waits = slow() && !stuck && !asked && now - drew < 30, before = !line && !part;
    if (jobs.length && (before || waits || !slow() || !(art[Math.min(line + 1, n - 1)] || art[line] || {}).c)) work(window.__ttFullShow || stuck ? 1e4 : before && slow() ? 24 : waits ? 9 : 5 + (sharp.level ? 0 : 4));
    if (waits) { held += dt; return; } asked = false; drew = now; paint(dt + held); held = 0;
  }
  return {
    resize, step, work, paint, come(k) { asked = true; part = k; if (reduced) paint(0); }, done(clear) { asked = true; clears[line] = clear; line++; part = 0; if (reduced) paint(0); }, remove() { jobs.length = 0; for (const v of [bg, cv]) v.c.remove(); },
    get calm() { return sharp.level; }, get made() { return made; }, get left() { return jobs.length; },
  };
}
