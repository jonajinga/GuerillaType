/* What moves in the orchard: the fruit on its way down, the cart and the
   gorilla on it, the crate that fills, the crows that come for what lands,
   leaves, and the evening. It knows nothing of the rules: catch.js tells it
   what happened. */
import { createStage, glow, ease } from "./stage.js";
import { orchard, FRUIT, fruitFor, crate, leaf, MILL, GROUND } from "./orchard.js";
import { gorilla } from "./me.js";
import { shade, TAU } from "../scenery/kit.js";
import { mix, css, rgb } from "./stage.js";

const TALL = 96, SEAT = 17, CRATE = [-62, 42, 30];
export function openOrchard(box, { dark = false, reduced = false } = {}) {
  const st = createStage(box, { place: orchard(dark), reduced }), k = st.k;
  /* What hangs near the eye keeps most of its color after sunset. */
  const near = new Map(), kn = (c) => { const id = c + Math.round(st.amount("last") * 6); let v = near.get(id); if (!v) { const q = k(c).match(/\d+/g).slice(0, 3).map(Number); near.set(id, (v = css(mix(q, rgb(c), dark || st.amount("last") ? 0.5 : 0)))); } return v; };
  /* The orchard's sun stands to the left: a pale gold along that side of the keeper. */
  const lit = "#ffe7a6", litFrom = "left", me = { sit: gorilla(TALL, { view: "front", lit, litFrom }), left: gorilla(TALL, { view: "front", pose: "throw", turn: "left", lit, litFrom }), right: gorilla(TALL, { view: "front", pose: "throw", lit, litFrom }), glad: gorilla(TALL, { view: "front", pose: "throw", face: "grin", lit, litFrom }), low: gorilla(TALL, { view: "front", face: "tired", lit, litFrom }) };
  let passed = 0, blown = 0, cart, heap, crates, lost, crows, bits, flying, streak, done, wind, t = 0, frost = 0, last = 0, sky = null, skyAt = 5, seen = Math.floor(Math.random() * 3);
  const unit = () => (st.S < 0.72 ? 0.72 / st.S : st.half > 460 ? 1.22 : 1);
  function reset() { cart = { x: 0, v: 0, go: 0, turned: -9, roll: 0, tilt: 0, reach: 0, side: "right", nod: 0 }; heap = []; crates = []; lost = []; crows = []; bits = []; flying = []; streak = 0; done = null; wind = 0; frost = 0; last = 0; st.forget(); }
  reset();
  const rowAt = (i) => { const row = i < 4 ? 0 : i < 7 ? 1 : 2, n = [4, 3, 2][row], j = i - [0, 4, 7][row]; return [CRATE[0] + CRATE[1] / 2 + (j - (n - 1) / 2) * 10.4, -CRATE[2] - 23 - row * 7.4]; };
  /* A fruit, from its kept picture. */
  const fruitAt = (g, kind, x, y, r) => { g.save(); g.translate(x, y); g.scale(r / 20, r / 20); st.stamp(g, kind, -30, -44, 60, 78, (c) => FRUIT[kind](c, kn, 0, 0, 20)); g.restore(); };
  const LEAVES = ["#e88a3a", "#c93a2e", "#a9b957", "#e9b94a"], leafAt = (g, c) => st.stamp(g, c, -1, -4, 12, 8, (q) => { q.fillStyle = k(c); leaf(q, 0, 0, 10, 0); });
  /* The fruit of a bonus word, blue for a frost and gold for a clear. */
  const bonus = (g, kind, power) => st.stamp(g, power + kind, -30, -44, 60, 78, (q) => FRUIT[kind](q, (c) => css(mix(c, power === "freeze" ? "#cdefff" : "#ffcf3f", 0.66)), 0, 0, 20));
  const rime = (g) => st.stamp(g, "frost", -34, -34, 68, 68, (q) => { q.strokeStyle = "rgba(226,244,255,.9)"; q.lineWidth = 1.5; q.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.2; q.moveTo(Math.cos(a) * 24, Math.sin(a) * 24); q.lineTo(Math.cos(a) * 32, Math.sin(a) * 32); } q.stroke(); });
  const FULL = 9, TOP = 215;
  const puffLeaves = (x, y, n, force = 40) => { if (reduced) return; for (let i = 0; i < n && bits.length < (st.cut && !window.__ttFullShow ? (st.spare ? 4 : 6) : 90); i++) bits.push({ x: x + (Math.random() - 0.5) * 16, y, vx: (Math.random() - 0.5) * force, vy: -Math.random() * force * 0.6, a: Math.random() * 6, s: 6 + Math.random() * 5, c: LEAVES[i % 4], at: t, kind: "leaf" }); };
  const drop = (x) => { heap.push(x); if (heap.length > FULL) { crates.push(heap.slice(0, FULL)); heap = heap.slice(FULL); } };

  /* The cart and its rider turn about twice in a second at most, and it has a
     top speed, since a lit cart that darts to and fro would flash. The fruit
     falls to wherever it is. */
  function steer(x) {
    if (x === cart.go) return; const way = x < cart.x ? -1 : 1;
    if (way !== cart.way) { if (t - cart.turned < 0.55) return; cart.way = way; cart.turned = t; cart.side = way < 0 ? "left" : "right"; }
    cart.go = x;
  }

  /* A caught word lets go of its fruit, and the cart runs under it. */
  function caught(f) {
    streak = f.streak || 0; cart.till = t + 0.7;
    steer(f.x);
    if (reduced) { drop(f); return; }
    flying.push({ ...f, y0: f.y, x0: f.x, at: t, ms: Math.min(0.46, 0.2 + Math.abs(f.y - GROUND) / 1500) + Math.min(0.3, Math.abs(f.x - cart.x) / 1600) });
    puffLeaves(f.x, f.y, 3 + Math.min(9, Math.floor(streak / 3)));
  }
  /* A missed one lands, bounces, and lies where it fell; a crow comes. */
  function missed(f) {
    streak = 0; const x = Math.max(-st.half + 50, Math.min(st.half - 50, f.x)); const drop0 = Math.max(0, GROUND - f.y - f.r * 2), wait = reduced || drop0 < 12 ? 0 : Math.sqrt(drop0 / 900); lost.push({ ...f, x, y0: f.y + f.r * 1.25, wait, at: t + wait, dir: Math.random() < 0.5 ? -1 : 1 });
    if (!reduced) for (let i = 0; i < (st.spare ? 6 : 12); i++) bits.push({ x, y: GROUND + 8, vx: (Math.random() - 0.5) * 130, vy: -50 - Math.random() * 90, a: 0, s: 1.6 + Math.random() * 2, c: i % 3 ? "#d3ab72" : "#e9774e", at: t + wait, kind: "dust" });
    crows.push({ x, at: t + 0.5 + wait, from: x > 0 ? 1 : -1 }); if (crows.length > 5) crows.shift(); cart.nod = 1;
  }
  const typed = (f) => { f.kick = 1; if (Math.random() < 0.5) puffLeaves(f.x, f.y - 8, 1, 20); };
  const wrong = () => { cart.shake = 1; };

  function wheel(g, x, y, r, a) { g.fillStyle = k("#4a3427"); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = k("#b98a55"); g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill(); g.fillStyle = k("#6b4d38"); g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.fill(); g.strokeStyle = k("#d9b27c"); g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i < 3; i++) { const q = a + (i * Math.PI) / 3; g.moveTo(x - Math.cos(q) * r * 0.7, y - Math.sin(q) * r * 0.7); g.lineTo(x + Math.cos(q) * r * 0.7, y + Math.sin(q) * r * 0.7); } g.stroke(); g.fillStyle = k("#e2b94e"); g.beginPath(); g.arc(x, y, r * 0.2, 0, TAU); g.fill(); }
  /* What stands still on the cart is laid as two pictures, one behind its
     rider and one before, and painted again when a fruit lands. */
  function drawCart(g) {
    const u = unit(), l = st.lamps, lit = l > 0.1; st.turned(g, cart.x, GROUND + 12, cart.tilt, u);
    /* The lantern on its pole lights the one who rides. */
    st.group(g, "cart-back", 0, -84, -100, 176, 112, (q) => { q.fillStyle = "rgba(20,12,10,.28)"; q.beginPath(); q.ellipse(4, 1, 84, 7, 0, 0, TAU); q.fill(); q.strokeStyle = k("#6b4d38"); q.lineWidth = 3; q.lineCap = "round"; q.beginPath(); q.moveTo(66, -22); q.lineTo(66, -92); q.lineTo(54, -96); q.stroke(); });
    if (l > 0.05) { glow(g, 54, -80, 92, 0.42 * l); glow(g, 20, -56, 88, 0.26 * l); }
    const why = done ? (done.won ? "glad" : "low") : cart.reach > 0.15 ? cart.side : "sit", bob = reduced ? 0 : Math.sin(t * 2.1) * 0.012 + cart.nod * 0.05, hop = done && done.won && !reduced ? Math.abs(Math.sin(t * 4)) * 5 : 0;
    me[why].draw(g, 14 + (cart.shake ? Math.sin(t * 40) * 2.5 * cart.shake : 0), -SEAT - 6 - hop, { squash: 1 + bob + cart.reach * 0.05, scale: st.scale * u });
    const heaped = `${crates.length} ${heap.length} ${lit}`, shows = st.group(g, "cart-front", heaped, -80, -112, 160, 110, (q) => {
      for (const [i, f] of heap.entries()) { const [a, b] = rowAt(i); fruitAt(q, f.kind, a, b + 6, 7.5); }
      st.stamp(q, "crate-front", CRATE[0] - 4, -SEAT - CRATE[2] - 6, CRATE[1] + 8, CRATE[2] + 6, (o) => crate(o, (c) => { o.fillStyle = kn(c); }, CRATE[0], -SEAT - 5, CRATE[1], CRATE[2] - 5)); q.fillStyle = k("#6b3f2a"); q.fillRect(-76, -SEAT - 6, 150, 9); q.fillStyle = k("#a86a42"); q.fillRect(-76, -SEAT - 6, 150, 3); q.fillStyle = k("#d8433b"); q.fillRect(-76, -SEAT + 1, 150, 2.4);
      q.fillStyle = k("#2f2622"); q.fillRect(48, -97, 12, 3); q.fillRect(47, -80, 14, 3); q.fillStyle = lit ? "#ffdf96" : k("#efe3c4"); q.fillRect(49, -94, 10, 14);
    });
    /* A fruit just landed lies where it fell until the picture has it. */
    const [had, n] = shows.split(" "); for (let i = +had === crates.length ? +n : 0; i < heap.length; i++) { const [a, b] = rowAt(i); fruitAt(g, heap[i].kind, a, b + 6, 7.5); }
    const c = Math.cos(cart.tilt), z = Math.sin(cart.tilt); for (const q of [-46, 44]) { st.turned(g, cart.x + (q * c + 9 * z) * u, GROUND + 12 + (q * z - 9 * c) * u, cart.tilt + cart.roll, u); st.stamp(g, "wheel", -14, -14, 28, 28, (v) => wheel(v, 0, 0, 13, 0)); }
    st.upright(g);
  }
  function crow(g, c) {
    const a = t - c.at; if (a < 0) return; const p = reduced ? 1 : Math.min(1, a / 1.1), e = 1 - (1 - p) ** 2, y = GROUND + 17 - (1 - e) * 260, x = c.x + c.from * (20 + (1 - e) * 300), d = -c.from, up = p < 1, peck = !up && !reduced ? Math.max(0, Math.sin(t * 5 + c.x)) * 0.7 : 0.2;
    g.save(); g.translate(x, y); g.scale(d * 1.15, 1.15);
    if (up) { const n = Math.round(Math.sin(t * 15) * 4); st.stamp(g, "crow" + n, -24, -42, 50, 56, (q) => { const f = (n / 4) * 13; q.fillStyle = k("#1d1b28"); q.beginPath(); q.ellipse(0, -8, 12, 5.6, -0.1, 0, TAU); q.fill(); q.beginPath(); q.moveTo(-6, -9); q.quadraticCurveTo(-8, -20 - f, -20, -15 - f * 1.4); q.quadraticCurveTo(-6, -10, 6, -9); q.fill(); q.beginPath(); q.arc(12, -12, 5, 0, TAU); q.fill(); q.fillStyle = k("#e2a13a"); q.beginPath(); q.moveTo(16, -14); q.lineTo(23, -11); q.lineTo(16, -10); q.fill(); }); }
    else { st.stamp(g, "crow-legs", -5, -6, 10, 9, (q) => { q.strokeStyle = k("#6b5a50"); q.lineWidth = 1.6; q.beginPath(); q.moveTo(-2, -4); q.lineTo(-3, 1); q.moveTo(3, -4); q.lineTo(3, 1); q.stroke(); }); g.rotate(peck * 0.5); st.stamp(g, "crow-sits", -24, -26, 47, 28, (q) => { q.fillStyle = k("#1d1b28"); q.beginPath(); q.ellipse(-1, -10, 11, 7, -0.35, 0, TAU); q.fill(); q.beginPath(); q.moveTo(-8, -9); q.lineTo(-22, -4); q.lineTo(-9, -4); q.fill(); q.beginPath(); q.arc(8, -18, 5.4, 0, TAU); q.fill(); q.fillStyle = k("#3d3a55"); q.beginPath(); q.ellipse(-3, -10.5, 7.6, 3.8, -0.25, 0, TAU); q.fill(); q.fillStyle = k("#e2a13a"); q.beginPath(); q.moveTo(12, -20); q.lineTo(20.5, -16.5); q.lineTo(12, -15.6); q.fill(); q.fillStyle = "#f4ead6"; q.beginPath(); q.arc(9.4, -19, 1.3, 0, TAU); q.fill(); }); }
    g.restore();
  }
  function sails(g) { const [x, y] = MILL(st.half); g.save(); g.translate(x, y - 24); g.rotate(reduced ? 0.5 : t * (0.35 + wind * 0.5)); st.stamp(g, "sails", -38, -38, 76, 76, (q) => { q.strokeStyle = q.fillStyle = k("#efe3cc", 0.4); q.lineWidth = 1.4; for (let i = 0; i < 4; i++) { q.rotate(TAU / 4); q.globalAlpha = 1; q.beginPath(); q.moveTo(0, 0); q.lineTo(0, -36); q.stroke(); q.globalAlpha = 0.8; q.fillRect(1, -35, 7, 26); } }); g.restore(); }
  /* A flock is one picture, painted anew: one canvas costs less than one for
     each bird. */
  function birds(g) { if (st.amount("last") > 0.7) return; const w = st.half * 2 + 300, x0 = ((t * 15) % w) - w / 2, y0 = -st.H * 0.66; st.fresh(g, "birds", x0 - 12, y0 - 12, 134, 52, (q) => { q.strokeStyle = k("#6a5a68", 0.3); q.lineWidth = 1.7; q.lineCap = "round"; q.beginPath(); for (let i = 0; i < 5; i++) { const x = x0 + i * 24 + (i % 2) * 9, y = y0 + Math.abs(i - 2) * 13 + Math.sin(t * 0.5 + i) * 5, f = reduced ? 2 : Math.sin(t * 6 + i * 1.3) * 4; q.moveTo(x - 8, y - f); q.quadraticCurveTo(x - 3, y - 4, x, y); q.quadraticCurveTo(x + 3, y - 4, x + 8, y - f); } q.stroke(); }); }
  /* Something crosses the sky now and then: geese, a balloon, a kite let go.
     It is never behind a word: where one comes near, it fades away. */
  function passer(g, dt, fruit) {
    if (reduced || done) return; const u = st.half > 460 ? 1.25 : 1;
    if (!sky) { if (t < skyAt) return; const kind = ["balloon", "geese", "kite"][seen++ % 3]; sky = { kind, at: t, d: Math.random() < 0.5 ? 1 : -1, y: -st.H * (kind === "geese" ? 0.72 : 0.56), a: 0 }; }
    const v = sky.kind === "geese" ? 74 : sky.kind === "kite" ? 46 : 21, x = sky.d * ((t - sky.at) * v - st.half - 60), y = sky.y + Math.sin(t * 0.5) * 9; if (sky.d * x > st.half + 70) { sky = null; skyAt = t + 9; return; }
    const near = fruit.some((f) => Math.abs(f.x - x) < 130 * u && f.y > y - 130 && f.y < y + 150); sky.a = ease(sky.a, near ? 0 : 1, dt, near ? 7 : 1.6); if (sky.a < 0.02) return;
    g.save(); g.globalAlpha = sky.a; g.translate(x, y); g.scale(u, u); g.lineCap = "round";
    flyer(g, sky); g.restore();
  }
  /* On a pen that is where it flies; a kite is turned there. */
  function flyer(g, sky) {
    g.lineCap = "round";
    if (sky.kind === "balloon") { st.stamp(g, "balloon", -44, -48, 88, 108, (g) => { const c = ["#d8433b", "#f3e0b4", "#d8433b", "#f3e0b4", "#d8433b"]; g.save(); g.beginPath(); g.moveTo(-9, 32); g.bezierCurveTo(-42, 4, -36, -44, 0, -44); g.bezierCurveTo(36, -44, 42, 4, 9, 32); g.closePath(); g.clip(); for (let i = 0; i < 5; i++) { g.fillStyle = k(c[i], 0.12); g.fillRect(-36 + i * 14.4, -46, 14.6, 80); } g.fillStyle = k("#7a1f1f", 0.1); g.globalAlpha = 0.3; g.beginPath(); g.ellipse(26, 0, 20, 52, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.restore(); g.strokeStyle = k("#6b4d38"); g.lineWidth = 1.1; g.lineCap = "round"; g.beginPath(); g.moveTo(-8, 32); g.lineTo(-6, 46); g.moveTo(8, 32); g.lineTo(6, 46); g.stroke(); g.fillStyle = k("#a86a42"); g.beginPath(); g.roundRect(-7.5, 45, 15, 11, 2.5); g.fill(); }); if (st.lamps > 0.3) glow(g, 0, 30, 40, 0.5 * st.lamps); }
    else if (sky.kind === "geese") st.fresh(g, "geese", -72, -44, 144, 88, (q) => { q.strokeStyle = k("#4e4654", 0.12); q.lineWidth = 2.6; q.lineCap = "round"; q.beginPath(); for (let i = -3; i <= 3; i++) { const a = -sky.d * Math.abs(i) * 19, b = i * 11, f = Math.sin(t * 5.2 + i) * 5; q.moveTo(a - 10, b - f); q.quadraticCurveTo(a - 4, b - 4, a, b); q.quadraticCurveTo(a + 4, b - 4, a + 10, b - f); q.moveTo(a - sky.d * 3, b); q.lineTo(a + sky.d * 9, b + 0.6); } q.stroke(); });
    else { g.rotate(sky.d * (0.35 + Math.sin(t * 1.4) * 0.12)); const n = sky.n ?? Math.floor(((t * 3) / TAU) * 8) % 8, d = sky.d; st.stamp(g, `tail${n} ${d}`, -26, 26, 52, 56, (q) => { q.strokeStyle = k("#6b4d38"); q.lineWidth = 1.4; q.lineCap = "round"; q.beginPath(); q.moveTo(0, 30); for (let i = 1; i < 9; i++) q.lineTo(Math.sin((n / 8) * TAU + i) * 6 - d * i * 2, 30 + i * 6); q.stroke(); }); st.stamp(g, "kite", -19, -28, 38, 60, (q) => { for (const [p, c] of [[[[0, -26], [17, -4], [0, 0]], "#f2b33d"], [[[0, -26], [-17, -4], [0, 0]], "#d8433b"], [[[17, -4], [0, 30], [0, 0]], "#d8433b"], [[[-17, -4], [0, 30], [0, 0]], "#f2b33d"]]) { q.fillStyle = k(c, 0.08); q.beginPath(); p.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.fill(); } }); }
  }
  function flies(g) { const a = st.lamps; if (a < 0.3 || reduced) return; for (let i = 0; i < (st.w < 600 ? 8 : 16); i++) { const x = Math.sin(i * 7.3 + t * 0.13) * st.half * 0.92, y = -58 - ((i * 47) % 130) + Math.sin(t * 0.7 + i * 2) * 12, q = Math.max(0, Math.sin(t * 0.9 + i * 1.9)); if (q < 0.1) continue; glow(g, x, y, 9, (st.w < 600 ? 1 : 0.6) * q * a, "214,240,120"); if (st.w < 600) continue; g.fillStyle = `rgba(240,250,170,${q * a})`; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); } }

  /* One frame. `fruit` are the words on their way down:
     { x, y, r, kind, power, aim } in units. */
  function frame(dt, { fruit = [], frozen = false } = {}) {
    t += dt; frost = ease(frost, frozen ? 1 : 0, dt, 4); wind = ease(wind, Math.min(1, streak / 20), dt, 1);
    const aim = fruit.find((f) => f.aim) || (fruit.length ? fruit.reduce((a, b) => (b.y > a.y ? b : a)) : null); if (aim && cart.till <= t) steer(aim.x);
    const side = st.half - 96 * unit(), goal = done ? 0 : cart.go, top = TOP / Math.max(1, unit());
    const want = Math.max(-side, Math.min(side, goal - (done ? 0 : 14 * unit()))), was = cart.x; cart.v += ((want - cart.x) * (cart.till > t || (aim && aim.aim) ? 130 : 24) - cart.v * (cart.till > t || (aim && aim.aim) ? 21 : 9)) * Math.min(dt, 0.033); cart.v = Math.max(-top, Math.min(top, cart.v)); cart.x += cart.v * dt; if (reduced) cart.x = want;
    cart.roll += (cart.x - was) / (13 * unit()); cart.tilt = ease(cart.tilt, reduced ? 0 : Math.max(-0.05, Math.min(0.05, cart.v / 9000)), dt, 9); cart.reach = ease(cart.reach, flying.length ? 1 : 0, dt, flying.length ? 22 : 7); cart.nod = ease(cart.nod, 0, dt, 5); cart.shake = cart.shake > 0.03 && !reduced ? ease(cart.shake, 0, dt, 9) : 0;
    st.frame(dt, (g) => {
      drawCart(g);
      for (const f of lost) { if (t < f.at) { const q = 1 - (f.at - t) / f.wait; fruitAt(g, f.kind, f.x, f.y0 + (GROUND + 5 - f.y0) * q * q, f.r); continue; } const a = t - f.at, b = reduced ? 1 : Math.min(1, a / 0.7), y = GROUND + 9 - Math.abs(Math.sin(b * Math.PI * 1.5)) * 26 * (1 - b), x = f.x + f.dir * 16 * b; g.save(); g.translate(x, y); g.rotate(f.dir * b * 1.7); fruitAt(g, f.kind, 0, -4, f.r * 0.8); g.restore(); }
      for (const c of crows) crow(g, c);
      for (const f of fruit) {
        f.kick = f.kick ? ease(f.kick, 0, dt, 9) : 0; const sway = reduced || frozen ? 0 : Math.sin(t * 1.9 + f.seed) * 0.13 + (f.kick || 0) * 0.16 * Math.sin(t * 34);
        if (f.hangs) { const l = f.y - f.hangs + st.H - 20; g.save(); g.translate(f.x, -st.H + 20); g.scale(1, l / 40); st.stamp(g, "string", -2, 0, 4, 40, (q) => { q.fillStyle = k("#8b6a4c"); q.fillRect(-1.2, 0, 2.4, 40); }, -2, 0, 6, 1); g.restore(); }
        g.save(); g.translate(f.x, f.y); g.rotate(sway * (f.late ? 2.6 : 1)); g.scale(1 + (f.kick || 0) * 0.1, 1 + (f.kick || 0) * 0.1);
        if (f.power) glow(g, 0, f.r, f.r * 2.4, 0.5, f.power === "freeze" ? "150,214,255" : "255,214,96");
        if (f.power) { g.translate(0, f.r * 1.25); g.scale(f.r / 20, f.r / 20); bonus(g, f.kind, f.power); } else fruitAt(g, f.kind, 0, f.r * 1.25, f.r); g.restore();
        if (frost > 0.03) { g.save(); g.globalAlpha = Math.min(1, frost); g.translate(f.x, f.y + f.r * 1.2); g.scale(f.r / 20, f.r / 20); rime(g); g.restore(); }
      }
      flying = flying.filter((f) => { const p = (t - f.at) / f.ms, u = unit(), hx = cart.x + (cart.side === "left" ? -33 : 45) * u, hy = GROUND + 12 - 96 * u; if (p < 1) { const q = p * p; fruitAt(g, f.kind, f.x0 + (hx - f.x0) * p, f.y0 + (hy - f.y0) * q, f.r); return true; } const b = (p - 1) * 2.1; if (b < 1) { const [ax, ay] = rowAt(heap.length % FULL), tx = cart.x + ax * u, ty = GROUND + 12 + ay * u; fruitAt(g, f.kind, hx + (tx - hx) * b, hy + (ty - hy) * b - Math.sin(b * Math.PI) * 26, f.r * (1 - 0.5 * b)); return true; } drop(f); st.busy(); if (f.land) setTimeout(f.land, 0); return false; });
    }, { loose: (g) => { const dt = t - blown, blownUp = []; blown = t;
      bits = bits.filter((b) => { const a = t - b.at; if (a < 0) return true; if (a > (b.kind === "dust" ? 0.8 : 4)) return false; if (b.kind === "dust") { b.vy += 420 * dt; } else { b.vy += (34 - b.vy) * dt * 1.6; b.vx += (Math.sin(t * 2 + b.a) * 26 + wind * 60 - b.vx) * dt; } b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > GROUND + 24) return false; g.globalAlpha = Math.min(1, ((b.kind === "dust" ? 0.8 : 4) - a) * 2); if (b.kind === "dust") { if (g.cut) blownUp.push([b, g.globalAlpha]); else st.dot(g, b.c, b.x, b.y, b.s, true); } else { st.turned(g, b.x, b.y, b.a + Math.sin(t * 2.2 + b.a) * 1.1, b.s / 10); leafAt(g, b.c); st.upright(g); } g.globalAlpha = 1; return true; });
      if (blownUp.length) { const X = blownUp.map(([b]) => b.x), Y = blownUp.map(([b]) => b.y), x = Math.min(...X) - 5, y = Math.min(...Y) - 5; st.fresh(g, "dust", x, y, Math.max(...X) + 5 - x, Math.max(...Y) + 5 - y, (q) => { for (const [b, a] of blownUp) { q.globalAlpha = a; q.fillStyle = k(b.c); q.beginPath(); q.arc(b.x, b.y, b.s, 0, TAU); q.fill(); } q.globalAlpha = 1; }); }
      /* A leaf now and then, more as the streak grows. */
      if (!reduced && t - last > 1.6 - wind * 1.3) { last = t; bits.push({ x: (Math.random() - 0.5) * st.half * 2, y: -st.H + 40, vx: 0, vy: 20, a: Math.random() * 6, s: 8, c: ["#e88a3a", "#a9b957", "#e9b94a"][Math.floor(Math.random() * 3)], at: t, kind: "leaf" }); }
      if (frost > 0.03 && !reduced) { g.globalAlpha = Math.min(1, frost); for (const p of [0, 1]) st.stamp(g, "snow" + p, -st.half, -st.H, st.half * 2, st.H, (q) => { q.fillStyle = "rgba(240,248,255,.85)"; for (let i = p; i < 46; i += 2) { q.beginPath(); q.arc((((i * 173) % 1000) / 500 - 1) * st.half, -(((i * 311) % 1000) / 1000) * st.H, 1 + (i % 3) * 0.7, 0, TAU); q.fill(); } }, -st.half + Math.sin(t + p * 2) * 4, -st.H + Math.sin(t * 0.7 + p * 3) * 5, 6, Math.min(1, 1.5 / st.res)); g.globalAlpha = 1; }
    }, slow: [
      (g) => { birds(g); passer(g, t - passed, fruit); passed = t; },
      (g) => { sails(g); flies(g); },
      (g) => {
        /* The full crates stand by the road, three high. */
        for (const [i, c] of crates.entries()) { const col = Math.floor(i / 3), x = -st.half + 62 + col * 46, y = GROUND - 14 - (i % 3) * 25; if (x > st.half - 80) continue; g.save(); g.translate(x, y); st.stamp(g, "crate" + c.slice(0, 4).map((f) => f.kind).join(), -2, -42, 48, 44, (q) => { for (let j = 0; j < 4; j++) FRUIT[c[j].kind](q, kn, 7 + j * 9.4, -28, 6.6); crate(q, (v) => { q.fillStyle = kn(v); }, 0, 0, 42, 25); }); g.restore(); }
      },
    ] });
  }
  return {
    st, frame: st.paced(frame), caught, missed, typed, wrong, reset, fruitFor, unit,
    resize: (w, h) => {
      st.build(w, h); const most = 24 * Math.max(1, unit() * 0.9); st.ready([...Object.keys(FRUIT).map((f) => (g) => fruitAt(g, f, 0, 0, most)), ...Object.values(me).map((m) => (g) => m.draw(g, 0, 0, { scale: st.scale * unit() })), ...LEAVES.map((c) => (g) => leafAt(g, c)), drawCart, ...["freeze", "clear"].map((p) => (g) => { g.scale(most / 20, most / 20); bonus(g, "apple", p); }), (g) => flyer(g, { kind: "balloon", d: 1 }), ...[...Array(16).keys()].map((i) => (g) => flyer(g, { kind: "kite", d: i < 8 ? 1 : -1, n: i % 8 })), ...[0, 1, 2, 3, 4].map((i) => (g) => crow(g, { x: 0, from: 1, at: t - 0.1 - i * 0.3 })), rime, birds, sails, () => frame(0)]);
      st.idle(() => { if (w === st.w && h === st.h) frame(0); });
      /* The last shows the cart and its rider while the round counts down. */
    },
    /* How far the evening has come, 0 to 1. */
    evening(q) { st.light("last", Math.round(q * 36) / 36, 900); },
    /* The end: won, the lamps are lit and it cheers over full crates; lost,
       the crows have the rest. */
    finish({ won }) { done = { won, at: t }; st.light("last", 1, 1600); if (won) for (let i = 0; i < 5; i++) puffLeaves((Math.random() - 0.5) * st.half * 1.4, -st.H * 0.8, 9, 90); else for (let i = crows.length; i < 5; i++) crows.push({ x: (i - 2) * Math.min(90, st.half * 0.32), at: t + 0.2 + i * 0.16, from: i % 2 ? 1 : -1 }); },
    get still() { return !flying.length; },
    snapshot: () => ({ crates: crates.length, heap: heap.length, flying: flying.length, lost: lost.length, crows: crows.length, cart: cart.x, evening: st.amount("last") }),
    fill(n) { const kinds = ["apple", "plum", "cherry", "pear", "apple", "grapes"]; for (let i = 0; i < n; i++) drop({ kind: kinds[i % 6] }); },
    get crates() { return crates.length; }, remove() { st.remove(); },
  };
}
