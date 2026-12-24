/* The coast road for two drivers (games/two/): the land, the cars, and the
   films of Typing Race's road (road.js), with a second player's car where the
   ghost was, and a little train on the shore that keeps one even pace.

   It knows nothing of the rules. Each frame it is told how far along each car
   and the train are, 0 to 1, and it is told of keys, wrong keys, and words.
   The sight holds both cars, and follows neither. */
import { person } from "../scenery/kit.js";
import { light, plane, sheet, sprite, film, still, skyOn, css, mulberry32, TAU } from "./paint.js";
import { makeCar } from "./cars.js";
import { LANDS, later, planks, TALL, ROAD, SEA, COATS, HAIR, SKIN } from "./lands.js";
import { gate, seaOn, stripOn } from "./road.js";
import { layRails, drawTrain } from "./train.js";

const LANE = [50, 91], SIZE = [1.06, 0.94], LEN = 2800, AT = 0.33;
const FACTORS = { capes: 0.1, hills: 0.22, town: 0.55, rails: 1, near: 1, grass: 1.35 };
const PAPER = ["#d8433b", "#f2b33d", "#3f8f86", "#f3e8d2", "#4c6fb5"];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createRoadForTwo(host, { drivers, paints, reduced = false }) {
  const land = LANDS.coast, L = light(land.hours[0], land.season), k = (q) => css(L.paint(q)), r = mulberry32(573);
  let w = 0, h = 0, res = 1, S = 1, W = 1, planes = null, cars = [], boats = [], folk = [], water, crowd, fx, way, sky, sp, films = null, t = 0, cam = 0, over = false, seaAt = -9, fxAt = -9, wayAt = -9, lead = 0, seenAt = 0, drift = 0, haste = 0;
  const fresh = () => ({ u: 0, v: 0, tilt: 0, hop: 0, hopV: 0, slip: 0, key: 0, roll: 0, home: 0 });
  const two = [fresh(), fresh()], train = { u: 0, v: 0 }, bits = [], state = { v: 0, near: 0 };

  function resize(width, height, dpr = 1) {
    if (planes && width === w && height === h) return;
    w = width; h = height; res = Math.min(dpr, w < 600 ? 2 : 1.6); S = Math.max(0.6, h / TALL); W = w / S;
    const from = W * AT; host.replaceChildren(); films = null; fxAt = seaAt = wayAt = -9;
    sky = sheet(host, w, h, 1, false); skyOn(sky.g, L, w, h, { sun: [w * 0.2, h - (SEA + 34) * S, 15 * Math.max(0.8, S)], horizon: h - SEA * S, clouds: 6 });
    const lay = (f, o, paint) => { const wide = W + (LEN + 460) * f + 40, e = { wide, W, lead: from, len: LEN * f, end: from + LEN * f, X: (q) => from + q * LEN * f, at: (x) => (x - from) / (LEN * f) }; return plane({ u: S, res, L, wide, tall: 440, ...o, paint: (p) => { p.gap = W * 0.02 - 160; paint(p, e); if (o.later !== false) later(p, wide, from, LEN * f); } }); };
    planes = {
      capes: lay(0.1, { far: 0.36, seed: 8, later: false }, land.far), hills: lay(0.22, { far: 0.2, seed: 11, tall: 480, blur: 26 }, land.mid),
      town: lay(0.55, { L: { ...L, lamps: Math.max(0.85, L.lamps) }, far: 0.16, seed: 31, blur: 64 }, land.front), rails: lay(1, { far: 0.06, seed: 51, tall: 176, blur: 110 }, (p, e) => layRails(p, e.wide, e.at)),
      near: lay(1, { seed: 21, blur: 110 }, land.near), grass: lay(1.35, { tall: 40, seed: 41, blur: 130, later: false }, land.nearest),
    };
    /* Far to near: the sea, the land, the train on its line, the road, the
       people at the rope, the far car, the near one, the gate, the paper. */
    water = sheet(host, w, (SEA + 2) * S, Math.min(res, 1.25)); for (const q of ["capes", "hills", "town", "rails"]) host.append(planes[q].el);
    const line = host.appendChild(document.createElement("div")); line.style.cssText = "position:absolute;inset:0"; host.append(planes.near.el);
    crowd = sheet(host, w, 190 * S, res); crowd.cv.style.display = "none"; const lanes = host.appendChild(document.createElement("div")); lanes.style.cssText = "position:absolute;inset:0";
    sp = { gate: sprite(host, [-60, -290, 130, 300], S, res) }; sp.gate.paint((c) => gate(c, k, 0, 0.6, true)); sp.gate.keep();
    fx = sheet(host, w, Math.min(h, 340 * S), Math.min(res, 1.25)); fx.cv.style.display = "none"; host.append(planes.grass.el);
    way = sheet(host, w, 56 * S, res); way.cv.style.bottom = "auto"; way.cv.style.top = 0; stripOn(units(way), W); still(way.cv);
    boats = [{ x: W * 0.36, y: -SEA + 46, s: 0.42, go: 5, kind: "sail" }, { x: W * 0.9, y: -SEA + 20, s: 0.24, go: -3, kind: "trawler" }, { x: W * 0.1, y: -SEA + 14, s: 0.18, go: 3, kind: "sail" }];
    folk = Array.from({ length: 16 }, (_, i) => ({ x: LEN - 190 + i * 30 + r() * 16, s: 50 + r() * 9, at: r() * 6, o: { coat: COATS[Math.floor(r() * 9)], hair: HAIR[Math.floor(r() * 6)], skin: SKIN[Math.floor(r() * 5)], hat: r() < 0.3 ? "#d9b04c" : null, does: r() < 0.75 ? "cheers" : "lifts", turn: -1 } }));
    cars = drivers.map((own, i) => makeCar("own", { L, k: S * res * (i ? 1 : 1.05), own, paint: paints[i] }));
    /* Its own whole length on film; the smoke is a film behind the funnel. */
    sp.train = film(line, [-420, -222, 440, 116], S, Math.min(res, 1.5), 4, (c, i) => drawTrain(c, k, 0, { v: 60, roll: (i / 4) * 9.4 * (Math.PI / 2), t: (i / 4) * 0.7, W }));
    sp.smoke = film(line, [-190, -300, 200, 120], S, 1, 12, (c, i) => { for (let j = 0; j < 9; j++) { const q = ((j + i / 12) % 9) / 9, a = Math.min(1, q * 9) * (1 - q); c.fillStyle = `rgba(255,250,240,${0.8 * a})`; c.beginPath(); for (const [dx, dy, z] of [[0, 0, 1], [-7, 3, 0.7], [6, 2, 0.75]]) { const x = -18 - q * 150 + dx, y = -212 - q * 46 + dy, z0 = (5 + q * 15) * z; c.moveTo(x + z0, y); c.arc(x, y, z0, 0, TAU); } c.fill(); } });
    const pip = (draw) => { const s = sprite(host, [-26, -34, 52, 38], S, res); s.paint(draw); return s; };
    sp.trainPip = pip((c) => { c.scale(0.2, 0.2); drawTrain(c, k, 0, { v: 0, roll: 0, t: 0, W: 0, small: true }); }); const each = () => cars.map((car) => (c) => car.draw(c, 0, 0, 0.23, { t: 0, v: 200, roll: 0, plain: true })); sp.pips = each().reverse().map(pip).reverse(); sp.repip = () => each().forEach((d, i) => sp.pips[i].paint(d));
    sp.lanes = lanes; sp.first = [1, 0].map((i) => [i, sprite(lanes, BOX, S * SIZE[i], res)]); draw();
  }
  const units = (q) => { q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, q.cv.width, q.cv.height); q.g.setTransform(S * q.res, 0, 0, S * q.res, 0, q.cv.height); return q.g; };

  /* The cars and their dust on film, once the drivers' pictures have come. */
  const BOX = [-104, -150, 190, 164];
  function shoot() {
    const N = 8, moods = { slow: { v: 60, loop: 0.74 }, fast: { v: 250, loop: 0.37 }, slip: { v: 160, loop: 0.5, struck: 0.8, lean: 0.1 }, glad: { v: 40, loop: 0.57, glad: 1 } }, puffs = Array.from({ length: 15 }, (_, i) => ({ p: i / 15, y: (i * 7) % 9, r: 3 + ((i * 5) % 4) }));
    const out = []; for (const i of [1, 0]) {
      const dust = film(sp.lanes, [-190, -62, 230, 76], S * SIZE[i], 1, 12, (c, n) => { for (const q of puffs) { const p = (q.p + n / 12) % 1, a = Math.sin(Math.PI * Math.min(1, p * 1.2)) * (1 - p); c.fillStyle = `rgba(${land.dust[0]},${0.6 * a})`; c.beginPath(); c.ellipse(-52 - p * 118, -8 - p * 20 - q.y, q.r * 1.3 + p * 13, q.r * 0.8 + p * 8, 0, 0, TAU); c.fill(); } });
      out[i] = { dust, moods: Object.fromEntries(Object.entries(moods).map(([q, o]) => [q, film(sp.lanes, BOX, S * SIZE[i], res, N, (c, n) => cars[i].draw(c, 0, 0, 1, { t: (n / N) * o.loop, roll: (n / N) * Math.PI * 15, bare: true, ...o }))])) };
    }
    for (const [, s] of sp.first) s.cv.remove(); sp.repip(); return out;
  }

  /* They wait on the grid one ahead of the other, so that both are seen, and
     the start takes the difference away within the first eighth of the road. */
  const grid = (i) => (i ? 1 : -1) * 38 * (1 - smooth(0, 0.125, two[i].u / LEN));
  const paper = (n) => { if (!reduced) for (let i = 0; i < n; i++) bits.push({ x: LEN + (Math.random() - 0.5) * 420, y: -250 - Math.random() * 90, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 60, a: Math.random() * 6, k: PAPER[i % 5], t: -Math.random() * 0.5 }); };

  function step(dt, { cars: at, train: tr }) {
    t += dt;
    two.forEach((o, i) => {
      /* Home, the first car stops farther on, so that both can be seen. */
      const want = o.home ? LEN + (o.home === 1 ? 160 : 40) : at[i] * LEN, was = o.u; o.u += (want - o.u) * (1 - Math.exp(-dt * (o.home ? 1.05 : 3.4)));
      const v = dt > 0 ? (o.u - was) / dt : 0, dv = v - o.v; o.v += dv * Math.min(1, dt * 9); o.roll += o.u - was + (o.slip > 0.4 ? dt * 260 : 0); o.key -= dt; o.slip = Math.max(0, o.slip - dt * 3.2);
      o.hop += o.hopV * dt; o.hopV -= 520 * dt; if (o.hop < 0) { o.hop = 0; o.hopV = 0; }
      o.tilt += (Math.max(-1, Math.min(1, dv / 420)) * -0.05 + (reduced ? 0 : Math.sin(t * 34 + i) * 0.03 * o.slip) - o.tilt) * Math.min(1, dt * 16);
    });
    const was = train.u; train.u = tr * LEN; train.v = dt > 0 ? (train.u - was) / dt : 0; lead = Math.max(two[0].u, two[1].u); state.v = Math.max(two[0].v, two[1].v); state.near = Math.max(0, 1 - Math.abs(LEN - lead) / 700);
    /* The first car is kept whole, on a narrow stage too. */ const aim = lead - Math.min(Math.abs(two[0].u - two[1].u), W * 0.4, W * (1 - AT) - 150); cam += (Math.max(0, aim) - cam) * Math.min(1, dt * 2.6);
    /* With less motion the land stands still: the cars drive across a view,
       and near its edge the next view takes its place. */
    if (reduced && !over) { const span = W * 0.4; cam = Math.max(0, Math.floor(Math.min(lead, LEN) / span) * span - W * 0.1); }
    /* The land blurs as it slides past, which keeps what is fine in it from
       flickering, and comes clear slowly. It goes by the sight, and not by
       a car, which leaps ahead of it at each key. */
    const pan = dt > 0 ? Math.abs(cam - seenAt) / dt : 0; seenAt = cam; drift += (pan - drift) * Math.min(1, dt * 8); const want = reduced ? 0 : smooth(14, 44, drift); haste += (want - haste) * Math.min(1, dt * (want > haste ? 16 : 1.4)); if (planes) for (const q of ["near", "rails", "town", "hills", "grass"]) planes[q].soft(haste);
    for (const p of bits) { p.t += dt; if (p.t < 0) continue; p.x += (p.vx + Math.sin(t * 3 + p.a) * 26) * dt; p.y = Math.min(-24, p.y + p.vy * dt); p.a += dt * 4; }
  }

  function draw() {
    if (!planes) return; for (const q in FACTORS) planes[q].place(Math.max(0, cam * FACTORS[q]), W);
    const X0 = W * AT - cam, end = X0 + LEN, tx = X0 + train.u, seen = tx > -30 && tx < W + 420, still0 = train.v < 6;
    sp.train.show(seen); sp.smoke.show(seen && !still0 && !reduced); if (seen) { sp.train.frame(train.u / 3.7); sp.train.at(tx, 0); sp.smoke.frame(t * 14); sp.smoke.at(tx, 0); }
    const by = end > -120 && end < W + 120; sp.gate.show(by); if (by) sp.gate.at(end, 0);
    if (!films && cars.every((c) => c.ready)) films = shoot();
    two.forEach((o, i) => {
      const x = X0 + o.u + grid(i), y = -LANE[i] + o.slip * 4, jolt = reduced ? 0 : Math.abs(Math.sin(t * (15 - i * 2))) * 0.8 * Math.min(1, o.v / 90);
      if (!films) { const s = sp.first.find(([j]) => j === i)[1]; s.paint((c) => cars[i].draw(c, 0, 0, 1, { t, v: 0, roll: 0, bare: true })); s.at(x, y); return; }
      const on = x > -140 && x < W + 160, mood = o.home ? "glad" : o.slip > 0.25 ? "slip" : o.v > 110 ? "fast" : "slow", f = films[i]; for (const q in f.moods) f.moods[q].show(on && q === mood);
      const puff = reduced || !on ? 0 : Math.min(0.9, o.v / 260 + o.slip); f.dust.show(puff > 0.08); if (puff > 0.08) { f.dust.fade(puff); f.dust.frame(t * 13); f.dust.at(x, y + 8); }
      if (on) { f.moods[mood].frame(mood === "glad" ? (reduced ? 0 : t * 10) : mood === "slip" ? t * 16 : o.roll / 13 + (reduced ? 0 : t * 2)); f.moods[mood].at(x, y - o.hop - jolt + (o.key > 0 ? o.key * 9 : 0), o.tilt); }
    });
    if (Math.abs(t - wayAt) > 0.1) { wayAt = t; const put = (s, u, y) => s.at(48 + (W - 96) * Math.min(1, u / LEN), -h / S + 10 + y); put(sp.pips[0], two[0].u, 24); put(sp.pips[1], two[1].u, 38); put(sp.trainPip, train.u, 31); }
    /* What is still painted is the sea, and the end: one of them a frame. */
    if (cam < LEN * 0.6 && Math.abs(t - seaAt) > 0.15) { seaAt = t; seaOn(units(water), { L, k, W, t: reduced ? 0 : t, from: cam, boats }); return; }
    const near = end > -300 && end < W + 300, high = bits.length > 0; if (near !== crowd.on) { crowd.on = near; crowd.cv.style.display = near ? "" : "none"; } if (high !== fx.on) { fx.on = high; fx.cv.style.display = high ? "" : "none"; }
    if (Math.abs(t - fxAt) > 0.05) { fxAt = t; if (near) people(units(crowd), X0); if (high) fall(units(fx), X0); }
  }
  function people(g, X0) { const up = state.near > 0.12 ? 1 : 0.1; g.save(); g.globalAlpha = 1 - 0.88 * haste; for (const f of folk) { const x = X0 + f.x, hop = reduced ? 0 : Math.abs(Math.sin(t * 5 + f.at)) * 5 * up * state.near; if (x > -30 && x < W + 30) person(g, k, x, -ROAD + 1 - hop, f.s, { ...f.o, up: up * (reduced ? 0.8 : 0.75 + 0.25 * Math.sin(t * 6 + f.at)) }); } g.restore(); planks(g, k, Math.max(-10, X0 + folk[0].x - 26), W + 10, -ROAD + 3); }
  function fall(g, X0) { for (const p of bits) if (p.t > 0) { const e = Math.abs(Math.cos(p.a * 1.7)); g.save(); g.translate(X0 + p.x, p.y); g.rotate(p.a); g.fillStyle = k(p.k); g.fillRect(-4, -2.6 * e - 0.5, 8, 5.2 * e + 1); g.restore(); } }

  /* All of it on one canvas, as it stands at this moment, which is how the
     check counts whether anything flashes. */
  function whole(c, z) {
    const X0 = W * AT - cam, end = X0 + LEN; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sky.cv, 0, 0, w * z, h * z); c.setTransform(S * z, 0, 0, S * z, 0, h * z); const lay = (q) => planes[q].draw(c, Math.max(0, cam * FACTORS[q]), W);
    seaOn(c, { L, k, W, t: reduced ? 0 : t, from: cam, boats }); for (const q of ["capes", "hills", "town", "rails"]) lay(q); drawTrain(c, k, X0 + train.u, { v: train.v, roll: train.u, t, W }); lay("near"); if (end > -300 && end < W + 300) people(c, X0);
    for (const i of [1, 0]) { const o = two[i]; cars[i].draw(c, X0 + o.u + grid(i), -LANE[i] + o.slip * 4 - o.hop, SIZE[i], { t, v: o.v, roll: o.roll, tilt: o.tilt, glad: o.home ? 1 : 0, struck: o.slip, bare: true }); }
    if (end > -120 && end < W + 120) gate(c, k, end, 0.6, true); fall(c, X0); lay("grass");
  }

  return {
    resize, step, draw, state, whole,
    key(i) { two[i].key = 0.14; }, word(i) { two[i].hopV = Math.max(two[i].hopV, 46 - 26 * haste); }, wrong(i) { two[i].slip = 1; },
    /* Home, first or second. */
    home(i, place) { two[i].home = place; paper(place === 1 ? 90 : 50); if (two[0].home && two[1].home) over = true; },
    reset() { two.forEach((o) => Object.assign(o, fresh())); train.u = train.v = 0; bits.length = 0; over = false; cam = seenAt = drift = haste = 0; wayAt = -9; },
  };
}
