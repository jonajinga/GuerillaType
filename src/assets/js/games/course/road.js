/* The coast road of Typing Race: a day's drive in one text. It leaves a cape
   with a lighthouse, climbs through pines and over a stream, and comes down
   into a harbor town, where people stand at the rope. The land is as long as
   the text: each character is `STEP` units of road, so it slides past at the
   player's own speed and at no other.

   It knows nothing of the rules. The game tells it where both cars are and
   what happened (key, wrong, word), and it draws.

   PLANES, far to near: sky, mountains, sea with boats, capes, hills, and the
   road with all that stands along it. Each is painted once, when the text is
   known and before the count, and a frame only lays down the part in view.
   Drawn anew in each frame: the cars, dust, gulls, boats, people near the
   line, and what stands nearest the eye. */
import { person } from "../scenery/kit.js";
import { BOATS } from "../scenery/parts.js";
import { light, plane, sheet, sprite, film, skyOn, canvas, css, mix, mulberry32, TAU } from "./paint.js";
import { makeCar } from "./cars.js";
import { LANDS, falling, later, planks, TALL, ROAD, SEA, COATS, HAIR, SKIN, smooth, post } from "./lands.js";

export const STEP = 25;
const NEAR = 50, FAR = 91;
/* The finish: one tall pole with a red flag, drawn over the cars. It was a
   gate of two posts, and three dark things in a row are a flicker. */
export function gate(g, k, x, t, reduced) {
  /* The flag flies from the pole's top, away from the eye. */
  const a = [x - 27, -262], b = [x + 58, -ROAD - 166], sway = reduced ? 0 : Math.sin(t * 1.6) * 2.4;
  const at = (q, m) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + 5 * Math.sin(q * Math.PI) + m * (36 - q * 10) + (m ? Math.sin(q * 5 + t * 2) * (reduced ? 0 : 1.2) + sway * 0.3 : 0)];
  /* One red cloth, and a single row of checks at its foot: a whole cloth of
     checks flickers as it slides by (scripts/check-race-road.mjs, A). */
  const patch = (q0, q1, m0, m1, c) => { g.fillStyle = k(c); g.beginPath(); g.moveTo(...at(q0, m0)); for (let i = 1; i <= 8; i++) g.lineTo(...at(q0 + ((q1 - q0) * i) / 8, m0)); for (let i = 8; i >= 0; i--) g.lineTo(...at(q0 + ((q1 - q0) * i) / 8, m1)); g.fill(); };
  patch(0, 1, 0, 1, "#b8382f"); patch(0, 1, 0.79, 1, "#dba08a"); for (let i = 0; i < 8; i += 2) patch(i / 8, (i + 1) / 8, 0.79, 1, "#7c2620");
  post(g, k, x - 30, -14, 250);
}

/* The sea with its boats, and the strip along the top: a race of two draws
   them as well (course/road-two.js). */
export function seaOn(g, { L, k, W, t, from, boats }) {
  const top = -SEA, gr = g.createLinearGradient(0, top, 0, -ROAD); gr.addColorStop(0, css(mix(L.sky[2], L.paint("#5b9db0"), 0.42))); gr.addColorStop(0.4, k("#3f8da0")); gr.addColorStop(1, k("#2a6d86")); g.fillStyle = gr; g.fillRect(0, top, W, SEA - ROAD + 4);
  const sx = W * 0.2; g.lineCap = "round"; g.strokeStyle = L.night ? "rgba(255,190,150,.75)" : "rgba(255,244,206,.9)";
  for (let i = 0; i < 24; i++) { const e = i / 24, l = (2 + e * 22) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i * 2.3))); g.globalAlpha = 0.8 * (1 - e * 0.75); g.lineWidth = 0.8 + e * 1.5; const y = top + 2 + e * 100, x = sx + Math.sin(i * 5.1) * (4 + e * 26); g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = "rgba(255,255,255,.26)"; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < 34; i++) { const e = ((i * 0.618) % 1) ** 1.4, y = top + 5 + e * 112, x = ((((i * 0.377) % 1) * W * 1.2 - from * (0.03 + e * 0.12)) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1 + Math.sin(t * 0.6 + i) * 6, l = 4 + e * 22; g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 1.6, x + l, y); } g.stroke();
  for (const b of boats) { const x = b.x + t * b.go - from * 0.09 * (0.6 + b.s), y = b.y + Math.sin(t * 0.9 + b.x) * 1.2; if (x < -40 || x > W + 40) continue; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.8 + b.x) * 0.025); g.scale(b.go < 0 ? -b.s : b.s, b.s); g.fillStyle = "rgba(6,30,44,.3)"; g.beginPath(); g.ellipse(0, 8, 46, 4, 0, 0, TAU); g.fill(); BOATS[b.kind](g, k, b, L.lamps > 0.4); g.restore(); }
}
export function stripOn(g, W) {
  const m = 14, top = -46, x0 = m + 34, x1 = W - m - 34, y = top + 25; g.fillStyle = "rgba(250,242,226,.93)"; g.beginPath(); g.roundRect(m, top, W - m * 2, 42, 21); g.fill();
  g.strokeStyle = "#2a2430"; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); for (const q of [0.25, 0.5, 0.75]) { g.moveTo(x0 + (x1 - x0) * q, y - 4); g.lineTo(x0 + (x1 - x0) * q, y + 4); } g.stroke();
  for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? "#f6eedd" : "#141218"; g.fillRect(x1 + i * 4, y - 10 + j * 4, 4, 4); }
}

export function createRoad(host, { rival: who = { id: "toad" }, others = [], place = "coast", chars = 160, dark = false, own, reduced = false, low = false, onEvent = () => {} }) {
  const land = LANDS[place] || LANDS.coast, L = light(land.hours[dark ? 1 : 0], land.season), k = (q) => css(L.paint(q)), len = chars * STEP;
  /* `low`: on a stage too low for the line along the top and the cars under it,
     as on a phone held sideways, the line lies along the foot, before the
     wheels, and the road is as small as it must be for a whole car, its driver
     and the tallest hat with it. A car from its wheels up, in units: the
     player's 142 with the most it hops, the creatures' 92. */
  const CAR = NEAR + 142, tallest = Math.max(CAR, FAR + (who.id && others.every((o) => o.id) ? 92 : 123)), LINE = 56;
  let foot = false;
  let w = 0, h = 0, res = 1, S = 1, W = 1, planes = null, sky = null, you, rival, boats = [], g = null, fx, crowd, cloth, water, way, sp = null, films = null, seaAt = -9, wayAt = -9, fxAt = -9;
  const r = mulberry32(chars * 7 + 3), at0 = 0.33;
  /* where each car is, in units along the road */
  const START = { t: 0, you: 0, want: 0, v: 0, rv: 0, rival: 0, tilt: 0, hop: 0, hopV: 0, slip: 0, key: 0, finger: 0, clean: 0, glad: 0, sad: 0, over: 0, cam: 0, ahead: 0, roll: 0, rroll: 0, side: 0, near: 0, haste: 0, quick: false, home: 0, out: 0 }, st = { ...START };
  const dust = [], bits = [], gulls = [];
  /* The other cars of a race of many (a live race, pages/live-run.js): the
     rival is one person from Go to the end, on film as ever, and each of
     these is a still picture in its true place, with a pip on the line. It
     is painted once, and a frame only moves it. Each is { id?, own?, paint? }
     as the rival is, with an `own.id` of its own. */
  const more = others.map((o, i) => ({ o, i, at: 0, car: null, sp: null, pip: null, done: false }));

  function resize(width, height, dpr = 1) {
    if (planes && width === w && height === h) return;
    w = width; h = height; res = Math.min(dpr, w < 600 ? 2 : 1.6); S = Math.max(0.6, h / TALL); foot = low && h / S < tallest + LINE; if (foot) S = Math.min(S, h / tallest); W = w / S;
    const lead = W * at0, end = lead + len, wide = len + W + 460, X = (e) => lead + e * len, at = (x) => (x - lead) / len, opt = { u: S, res, L };
    host.replaceChildren(); sky = sheet(host, w, h, 1, false); const sg = sky.g; skyOn(sg, L, w, h, { north: land.season === "winter", sun: [w * 0.2, h - (SEA + 34) * S, 15 * Math.max(0.8, S)], horizon: h - SEA * S, clouds: 6 });
    const farWide = (f) => W + (len + 460) * f + 40;
    const lay = (f, o, paint) => { const wide1 = farWide(f), e = { wide: wide1, W, lead, len: len * f, end: lead + len * f, X: (q) => lead + q * len * f, at: (x) => (x - lead) / (len * f) }; return plane({ ...opt, wide: wide1, tall: 440, ...o, paint: (p) => { p.gap = W * 0.02 - 160; paint(p, e); if (o.later !== false) later(p, wide1, lead, len * f); } }); };
    planes = {
      capes: lay(0.1, { far: 0.36, seed: 8, later: false }, land.far), hills: lay(0.22, { far: 0.2, seed: 11, tall: 480, blur: 26 }, land.mid),
      /* Evening comes to where the race ends first: its windows are lit. */
      town: lay(0.55, { L: { ...L, lamps: Math.max(0.85, L.lamps) }, far: 0.16, seed: 31, blur: 120 }, land.front),
      near: lay(1, { seed: 21, blur: 110 }, land.near), grass: lay(1.35, { tall: 40, seed: 41, blur: 130, later: false }, land.nearest),
    };
    water = sheet(host, w, (SEA + 2) * S, Math.min(res, 1.25)); for (const q of ["capes", "hills", "town", "near", "grass"]) host.append(planes[q].el);
    water.cv.style.display = land.sea ? "" : "none";
    /* Far to near: people at the rope, the rival, dust, the player, the gate,
       then the gulls and the paper that falls, and the grass. */
    crowd = sheet(host, w, 190 * S, res); crowd.cv.style.display = "none";
    const box = [-104, -150, 190, 164], under = [-80, -44, L.night ? 350 : 170, 58];
    sp = { rivalUnder: sprite(host, under, S * 0.94, res), rival: sprite(host, box, S * 0.94, res), youUnder: sprite(host, under, S * 1.06, res), you: sprite(host, box, S * 1.06, res), gate: sprite(host, [-60, -290, 130, 300], S, res) }; const gateEl = sp.gate; sp.gateEl = () => gateEl.node;
    fx = sheet(host, w, Math.min(h, 340 * S), Math.min(res, 1.25)); fx.cv.style.display = "none"; host.append(planes.grass.el); films = null; fxAt = -9;
    if (land.falls && !reduced) { const hh = h, veil = sheet(host, w + 60, hh * 2, 1); falling(veil.g, land.falls, w + 60, hh * 2, r); /* the second half is the first again, so that the fall never shows a seam */ veil.g.clearRect(0, hh, w + 60, hh); veil.g.drawImage(veil.cv, 0, 0, w + 60, hh, 0, hh, w + 60, hh); veil.cv.style.willChange = "transform"; veil.cv.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${land.falls === "rain" ? -14 : 0}px,${hh}px,0)` }], { duration: land.falls === "rain" ? 620 : 9000, iterations: Infinity }); }
    way = sheet(host, w, h, 1); way.cv.style.height = 56 * S + "px"; way.cv.className = "gx-race__line"; way.cv.style.bottom = foot ? 0 : "auto"; way.cv.style.top = foot ? "auto" : 0; way.cv.height = Math.round(56 * S * res); way.cv.width = Math.round(w * res); seaAt = wayAt = -9;
    boats = [{ x: W * 0.36, y: -SEA + 46, s: 0.42, go: 5, kind: "sail" }, { x: W * 0.9, y: -SEA + 20, s: 0.24, go: -3, kind: "trawler" }, { x: W * 1.25, y: -SEA + 58, s: 0.5, go: 4, kind: "sail" }, { x: W * 0.1, y: -SEA + 14, s: 0.18, go: 3, kind: "sail" }];
    you = makeCar("own", { L, k: S * res * 1.05, own }); rival = makeCar(who.id || "own", { L, k: S * res, own: who.own || null, paint: who.paint || null });
    /* Behind the rival, the dust, the player's car and the gate, and a little farther off. Their pips are made before the player's and the rival's, which lie over them on the line. */
    for (const o of more) { o.car = makeCar(o.o.id || "own", { L, k: S * res, own: o.o.own || null, paint: o.o.paint || null }); o.sp = sprite(host, box, S * 0.9, res); host.insertBefore(o.sp.cv, sp.rival.cv); o.sp.show(false); o.pip = sprite(host, [-26, -34, 52, 38], S, res); o.pip.show(false); o.done = false; }
    folk = Array.from({ length: 16 }, (_, i) => ({ x: len - 190 + i * 30 + r() * 16, o: { coat: COATS[Math.floor(r() * 9)], hair: HAIR[Math.floor(r() * 6)], skin: SKIN[Math.floor(r() * 5)], hat: r() < 0.3 ? "#d9b04c" : null, does: r() < 0.75 ? "cheers" : "lifts", turn: -1 }, s: 50 + r() * 9, at: r() * 6, up: 0 }));
    sp.gate.paint((c) => gate(c, k, 0, 0.6, true)); for (const [q, car] of [["youUnder", you], ["rivalUnder", rival]]) sp[q].paint((c) => car.draw(c, 0, 0, 1, { under: true })); for (const q of ["youUnder", "rivalUnder"]) sp[q].show(L.night); sp.youPip = sprite(host, [-26, -34, 52, 38], S, res); sp.rivalPip = sprite(host, [-26, -34, 52, 38], S, res); strip(); pips(); draw(); setTimeout(pips, 350); for (const q of ["gate", "youUnder", "rivalUnder"]) sp[q].keep();
  }
  let folk = [];
  /* How far the light under the player's car reaches, as a width: Eyes Ahead
     (race.js) lengthens it as the player reads farther ahead. */
  let beam = 1, beamOn = 1;

  const puff = (x, y, n, col, v = 1) => { if (reduced) return; for (let i = 0; i < n && dust.length < 70; i++) dust.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 4, vx: -(24 + Math.random() * 50) * v + st.v * 0.3, vy: -(6 + Math.random() * 22), r: 3 + Math.random() * 5, t: 0, l: 0.5 + Math.random() * 0.5, c: col }); };
  const ground = () => { const e = st.you / len; return land.dust[e < 0.3 ? 0 : Math.min(land.dust.length - 1, e < 0.68 ? 1 : 2)]; };

  const ev = {
    key(i) { st.key = 0.14; st.quick = true; st.finger = i % 5; if (i % 2 === 0) puff(st.you - 56, -NEAR - 2, 1, ground()); },
    word(clean) { st.hopV = Math.max(st.hopV, 46 - 26 * (st.haste || 0)); puff(st.you - 60, -NEAR - 14, 2, L.night ? "150,146,170" : "222,218,214", 0.7); st.clean = clean ? st.clean + 1 : 0; if (st.clean && st.clean % 4 === 0 && gulls.length < 4) gulls.push({ x: -150, y: -290 - Math.random() * 30, i: gulls.length, at: Math.random() * 6, off: 0 }); },
    wrong() { st.slip = 1; st.clean = 0; puff(st.you - 44, -NEAR, 7, ground(), 1.5); for (const b of gulls) b.off = 1; },
    /* `paper`: whether any is thrown. */
    win(paper = true) { st.over = 1; st.glad = 1; st.wonAt = st.t; if (paper && !reduced) for (let i = 0; i < 54; i++) bits.push({ x: len + (Math.random() - 0.5) * 420, y: -250 - Math.random() * 90, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 60, a: Math.random() * 6, k: ["#d8433b", "#f2b33d", "#3f8f86", "#f3e8d2", "#4c6fb5"][i % 5], t: -Math.random() * 0.5 }); },
    lose() { st.over = 2; st.sad = 1; },
    /* The rival is over the line first, and drives on out of sight while the
       player still types; then the player's own car crosses. */
    rivalHome() { st.home = st.t || 1e-3; },
    arrive() { st.over = 3; },
    /* Back at the start, on the same land, for a text as long as the last
       (pages/welcome-race-worker.js): nothing is painted again. */
    again() { Object.assign(st, START); dust.length = bits.length = gulls.length = 0; for (const f of folk) f.up = 0; for (const o of more) o.at = 0; },
  };

  function step(dt, { you: n, rival: m, others: list }) {
    st.t += dt; st.moved = true; const wide = 1 - Math.exp(-dt * 7);
    let want = n * STEP; if (st.over) want = st.over === 2 ? Math.min(len - 90, n * STEP + 40) : len + 118;
    const was = st.you; /* smoothed twice, so that a key's push is no shiver */ const soon = 1 - Math.exp(-dt * 13); st.want += (want - st.want) * (st.over ? 1 : soon); st.you += (st.want - st.you) * (st.over ? 1 - Math.exp(-dt * 2.6) : soon); const v = dt > 0 ? (st.you - was) / dt : 0; st.v += (v - st.v) * Math.min(1, dt * 9);
    if (st.home && st.out < 2600) st.out += dt * Math.max(0, Math.min(420, (st.t - st.home - 0.6) * 220));
    const gone = m * STEP + (st.over === 2 || m >= chars ? 104 : 0) + st.out - (more.length ? 80 * Math.max(0, 1 - m / 20) : 0), wasR = st.rival; st.rival += (gone - st.rival) * (m >= chars ? 1 - Math.exp(-dt * 3) : 1 - Math.exp(-dt * 12)); st.rv += ((dt > 0 ? (st.rival - wasR) / dt : 0) - st.rv) * Math.min(1, dt * 9);
    /* The others: each stands back in a row at the start and comes to its true place within the first words, so that seven are not drawn on one spot; and those who are home stand along the road past the gate. */
    if (list) for (const o of more) { const c = Math.min(chars, list[o.i] || 0), to = c * STEP + (c >= chars ? 104 + (o.i % 4) * 46 : 0) - (160 + o.i * 26) * Math.max(0, 1 - c / 20); o.at += (to - o.at) * (1 - Math.exp(-dt * 12)); }
    st.roll += st.you - was + (st.slip > 0.4 ? dt * 260 : 0); st.rroll += st.rival - wasR; st.key -= dt; st.slip = Math.max(0, st.slip - dt * 3.2);
    st.hop += st.hopV * dt; st.hopV -= 520 * dt; if (st.hop < 0) { st.hop = 0; st.hopV = 0; }
    st.tilt += ((Math.max(-1, Math.min(1, (v - st.v) / 420)) * -0.035 + (reduced ? 0 : Math.sin(st.t * 34) * 0.03 * st.slip)) - st.tilt) * Math.min(1, dt * 16);
    /* The sight runs a little ahead of a fast car, and stays with the car over
       the line: a car that runs across the view as the land does flickers. */
    const lead = Math.min(60, st.v * 0.12); st.ahead += (lead - st.ahead) * Math.min(1, dt * 2); st.cam = st.you - st.ahead * 0.4;
    /* With less motion the land stands still: the car drives across a view,
       and at its edge the next view takes its place. */
    if (reduced) { const span = W * 0.56, page = Math.floor(Math.min(st.you, len) / span); st.cam = page * span + W * (at0 - 0.14); }
    for (const p of dust) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 1 - dt * 2; p.r += dt * 13; } while (dust.length && dust[0].t > dust[0].l) dust.shift();
    for (const p of bits) { p.t += dt; if (p.t < 0) continue; p.x += (p.vx + Math.sin(st.t * 3 + p.a) * 26) * dt; p.y = Math.min(-24, p.y + p.vy * dt); p.a += dt * 4; }
    for (let i = gulls.length - 1; i >= 0; i--) { const b = gulls[i]; if (b.off) { b.off += dt * 2.4; b.y -= dt * 150; b.x -= dt * 80; if (b.off > 3.5) gulls.splice(i, 1); } else { b.x += (-24 + b.i * 44 - b.x) * Math.min(1, dt * 1.4); b.y += (-236 - (b.i % 2) * 26 - b.y) * Math.min(1, dt * 1.6); } }
    const near = Math.max(0, 1 - Math.min(Math.abs(len - st.you), Math.abs(len - st.rival)) / 700); for (const f of folk) f.up += ((near > 0.12 ? 1 : 0.1) - f.up) * Math.min(1, dt * 4);
    if (!st.over) { const d = Math.sign(st.you - st.rival); if (Math.abs(st.you - st.rival) > 24 && d !== st.side) { if (st.side) onEvent(d > 0 ? "pass" : "passed"); st.side = d; } }
    st.near = near;
    /* The land blurs little by little from about 10 wpm, and wholly by 105, and
       clears again slowly: sharp things that rush by flicker.
       Lit windows and dark pines on snow stand out the most, so a place may
       ask for more (soft). It blurs most from halfway, as the town comes into view with its windows
       and its people. */
    st.haste = reduced ? 0 : Math.max(Math.min(1, smooth(20, 70, st.v) * ((land.soft || 0.62) + 0.24 * smooth(0.38, 0.54, st.you / len)) + 0.38 * smooth(110, 220, st.v)), (st.haste || 0) - dt * 0.7); if (planes) for (const q of ["near", "town", "hills", "grass"]) planes[q].soft(st.haste);
  }

  const sea = (g, from) => seaOn(g, { L, k, W, t: reduced ? 0 : st.t, from, boats });
  function gull(x, y, s, f) { g.strokeStyle = L.night ? "#d9d3e2" : "#ffffff"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 3.4 * s; g.beginPath(); g.moveTo(x - 17 * s, y - f * 9 * s); g.quadraticCurveTo(x - 8 * s, y - 7 * s + f * 2, x, y); g.quadraticCurveTo(x + 8 * s, y - 7 * s + f * 2, x + 17 * s, y - f * 9 * s); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.ellipse(x + 2 * s, y + s, 8 * s, 3.2 * s, 0.1, 0, TAU); g.fill(); g.strokeStyle = "#4b4a55"; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(x - 17 * s, y - f * 9 * s); g.lineTo(x - 13 * s, y - f * 8 * s - 2 * s); g.moveTo(x + 17 * s, y - f * 9 * s); g.lineTo(x + 13 * s, y - f * 8 * s - 2 * s); g.stroke(); g.fillStyle = "#f2b33d"; g.fillRect(x + 9 * s, y, 4 * s, 1.8 * s); }

  const units = (q) => { q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, q.cv.width, q.cv.height); q.g.setTransform(S * q.res, 0, 0, S * q.res, 0, q.cv.height); return q.g; };
  const FACTORS = { capes: 0.1, hills: 0.22, town: 0.55, near: 1, grass: 1.35 };
  function draw() {
    if (!planes) return; const from = st.cam;
    for (const q in FACTORS) planes[q].place(Math.max(0, from * FACTORS[q]), W);
    const X0 = W * at0 - from, on = (x, m = 260) => x > -m && x < W + m, yx = X0 + st.you, rx = X0 + st.rival, end = X0 + len, seen = on(rx, 160);
    if (!films && you.ready) films = shoot();
    if (L.night) { sp.youUnder.at(yx, -NEAR); if (beam !== 1 || beamOn !== 1) { /* The beam grows from the lamp. A `scale` of its own would stretch the sprite's place as well, so the place is put back by as much. */ const u = sp.youUnder.node, k = S * 1.06; beamOn = reduced ? beam : beamOn + (beam - beamOn) * 0.08; if (Math.abs(beam - beamOn) < 0.004) beamOn = beam; u.style.transformOrigin = `${(((you.lamp || [60])[0] + 80) * k).toFixed(1)}px 100%`; u.style.scale = `${beamOn.toFixed(3)} 1`; u.style.translate = `${(-(beamOn - 1) * (yx - 80) * k).toFixed(1)}px 0`; } const lit = seen || on(rx + 200, 120); sp.rivalUnder.show(lit); if (lit) sp.rivalUnder.at(rx, -FAR); }
    const gate1 = on(end, 120); sp.gate.show(gate1); if (gate1) sp.gate.at(end, 0);
    for (const o of more) { const x = X0 + o.at, v = o.done && on(x, 160); o.sp.show(v); if (v) o.sp.at(x, -FAR - 4 - (o.i % 3) * 5); }
    if (films) {
      const mood = st.glad ? "glad" : st.slip > 0.25 ? "slip" : st.v > 110 ? "fast" : "slow", theirMood = joy() ? "glad" : st.rv > 110 ? "fast" : "slow";
      for (const q in films.you) films.you[q].show(q === mood); const f = films.you[mood]; f.frame(mood === "glad" ? st.t * 10 : mood === "slip" ? st.t * 16 : st.roll / 13 + st.t * 2); f.at(yx, -NEAR + st.slip * 4 - st.hop - jolt(15, st.v) + (st.key > 0 ? st.key * 9 : 0), st.tilt);
      for (const q in films.rival) films.rival[q].show(seen && q === theirMood); if (seen) { const o = films.rival[theirMood]; o.frame(theirMood === "glad" ? st.t * 10 : st.rroll / 13 + st.t * 2); o.at(rx, -FAR - jolt(13, st.rv)); }
      const puffs = reduced ? 0 : Math.min(0.9, st.v / 260 + st.slip); films.dust.show(puffs > 0.08); if (puffs > 0.08) { films.dust.fade(puffs); films.dust.frame(st.t * 13); films.dust.at(yx, -NEAR + 8); }
      films.gulls.forEach((f, i) => { const b = gulls[i]; f.show(!!b); if (b) { f.frame(reduced ? 1 : st.t * 11 + i * 3); f.at(yx + b.x, b.y + (reduced ? 0 : Math.sin(st.t * 2 + b.at) * 5)); } });
      sp.you.show(false); sp.rival.show(false);
    } else { sp.you.paint((c) => you.draw(c, 0, 0, 1, { ...mine(), hop: 0, tilt: 0, bare: true })); sp.rival.paint((c) => rival.draw(c, 0, 0, 1, { ...theirs(), hop: 0, bare: true })); sp.you.at(yx, -NEAR); sp.rival.at(rx, -FAR); }
    if (Math.abs(st.t - wayAt) > 0.1) { wayAt = st.t; way.cv.style.display = st.over ? "none" : ""; for (const [q, u] of [["youPip", st.you], ["rivalPip", st.rival]]) { sp[q].show(!st.over); sp[q].at(48 + (W - 96) * Math.min(1, u / len), (foot ? -LINE : -h / S) + 10 + (q === "youPip" ? 24 : 38)); } for (const o of more) { o.pip.show(!st.over && o.done); if (o.done) o.pip.at(48 + (W - 96) * Math.min(1, Math.max(0, o.at) / len), (foot ? -LINE : -h / S) + 48); } }
    /* The key comes first: a frame that answers one only moves things, and so
       do most. What is still painted is the sea, and the end. */
    if (!st.moved) { if (land.sea) sea(units(water), from); return; }
    st.moved = false; if (st.quick) { st.quick = false; return; }
    /* One of the others is painted, once, and never in a frame that answers a key: one car a frame, so no frame paints two. */
    for (const o of more) if (!o.done && o.car.ready) { o.sp.paint((c) => o.car.draw(c, 0, 0, 1, { t: 0, v: 200, roll: 0, hop: 0, bare: true })); o.pip.paint((c) => o.car.draw(c, 0, 0, 0.23, { t: 0, v: 200, roll: 0, plain: true })); o.done = true; return; }
    if (land.sea && from < len * 0.6 && Math.abs(st.t - seaAt) > 0.15) { seaAt = st.t; sea(units(water), from); return; }
    const near = on(end, 300), high = bits.length > 0;
    if (near !== crowd.on) { crowd.on = near; crowd.cv.style.display = near ? "" : "none"; } if (high !== fx.on) { fx.on = high; fx.cv.style.display = high ? "" : "none"; }
    if (Math.abs(st.t - fxAt) > 0.05) { fxAt = st.t; if (near) people(units(crowd), X0); if (high) above(units(fx), X0); }
  }
  /* The cars, the dust, and a gull on film, in each mood they have. */
  function shoot() {
    const under = host.insertBefore(document.createElement("div"), sp.youUnder.cv.parentNode ? sp.youUnder.cv : null), over = host.insertBefore(document.createElement("div"), sp.gateEl()), high = host.insertBefore(document.createElement("div"), fx.cv), box = [-104, -150, 190, 164], N = 8, turn = (i) => (i / N) * Math.PI;
    for (const q of [under, over, high]) q.style.cssText = "position:absolute;inset:0";
    const go = (car, into, z, moods) => Object.fromEntries(Object.entries(moods).map(([q, o]) => [q, film(into, box, S * z, res, N, (c, i) => car.draw(c, 0, 0, 1, { t: (i / N) * o.loop, v: o.v, roll: turn(i) * 15, bare: true, ...o }))]));
    const drift = Array.from({ length: 15 }, (_, i) => ({ p: i / 15, y: (i * 7) % 9, r: 3 + ((i * 5) % 4) }));
    return {
      rival: go(rival, under, 0.94, { slow: { v: 60, loop: 0.74 }, fast: { v: 250, loop: 0.37 }, glad: { v: 40, loop: 0.7, glad: 1 } }),
      dust: film(under, [-190, -62, 230, 76], S, 1, 12, (c, i) => { for (const q of drift) { const p = (q.p + i / 12) % 1, a = Math.sin(Math.PI * Math.min(1, p * 1.2)) * (1 - p); c.fillStyle = `rgba(${land.dust[0]},${0.42 * a * (L.night ? 0.5 : 1)})`; c.beginPath(); c.ellipse(-52 - p * 118, -8 - p * 20 - q.y, q.r * 1.3 + p * 13, q.r * 0.8 + p * 8, 0, 0, TAU); c.fill(); } }),
      you: go(you, over, 1.06, { slow: { v: 60, loop: 0.74 }, fast: { v: 250, loop: 0.37 }, slip: { v: 160, loop: 0.5, struck: 0.8, lean: 0.1 }, glad: { v: 40, loop: 0.57, glad: 1 } }),
      gulls: ((one) => [one, one.clone(), one.clone(), one.clone()])(film(high, [-26, -24, 52, 40], S, res, 10, (c, i) => { g = c; gull(0, 0, 0.95, Math.sin((i / 10) * TAU)); })),
    };
  }
  const jolt = (rate, v) => (reduced ? 0 : Math.abs(Math.sin(st.t * rate)) * 0.8 * Math.min(1, v / 90) * (1 - 0.6 * (st.haste || 0)));
  const mine = () => ({ t: st.t, v: st.v, roll: st.roll, hop: st.hop + jolt(15, st.v), tilt: st.tilt, lean: st.sad * 0.12, glad: st.glad, struck: st.slip, key: st.key, finger: st.finger });
  const joy = () => st.over === 2 || (st.home > 0 && st.t - st.home < 1.8);
  const theirs = () => { const gap = st.rival - st.you; return { t: st.t + 3, v: st.rv, roll: st.rroll, hop: jolt(13, st.rv), tilt: 0, lean: 0, glad: joy() ? 1 : 0, look: Math.abs(gap) < 170 && gap > 0 ? -0.6 : 0 }; };
  /* People at the rope come clear as the car slows, as the land does. */
  const clear = () => 1 - 0.88 * (st.haste || 0);
  function people(g, X0) { g.save(); g.globalAlpha = clear(); for (const f of folk) { const x = X0 + f.x, hop = reduced ? 0 : Math.abs(Math.sin(st.t * 5 + f.at)) * 5 * f.up * (st.near || 0); if (x > -30 && x < W + 30) person(g, k, x, -ROAD + 1 - hop, f.s, { ...f.o, up: f.up * (reduced ? 0.8 : 0.75 + 0.25 * Math.sin(st.t * 6 + f.at)) }); } g.restore(); planks(g, k, Math.max(-10, X0 + folk[0].x - 26), W + 10, -ROAD + 3); }
  function motes(g, X) { for (const p of dust) { const a = (1 - p.t / p.l) * Math.max(0, Math.min(1, (p.x - st.you + 180) / 60)); g.fillStyle = `rgba(${p.c},${0.26 * a * (L.night ? 0.5 : 1)})`; g.beginPath(); g.ellipse(X + p.x, p.y, p.r * 1.3, p.r * 0.8, 0, 0, TAU); g.fill(); } }
  function flock(x, y) { for (const b of gulls) gull(x + b.x, y + b.y + (reduced ? 0 : Math.sin(st.t * 2 + b.at) * 5), 0.95, reduced ? 0.3 : Math.sin(st.t * 9 + b.at)); }
  function above(to, X0) {
    g = to;
    for (const p of bits) if (p.t > 0) { g.save(); g.translate(X0 + p.x, p.y); g.rotate(p.a); g.fillStyle = k(p.k); g.fillRect(-4, -2.6 * Math.abs(Math.cos(p.a * 1.7)) - 0.5, 8, 5.2 * Math.abs(Math.cos(p.a * 1.7)) + 1); g.restore(); }
  }
  /* All of it on one canvas, a new one or one given: for the photograph, for
     the checks, and for a race painted in a worker (pages/welcome-race-worker.js),
     which has the strip along the top as well. */
  function whole(from = st.cam, k0 = 1, out = canvas(w * k0, h * k0), top = false) {
    const c = out.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sky.cv, 0, 0, out.width, out.height); c.setTransform(S * k0, 0, 0, S * k0, 0, h * k0); const lay = (q) => (st.skip || "").includes(q) || planes[q].draw(c, from * FACTORS[q], W);
    if (land.sea) sea(c, from); lay("capes"); lay("hills"); lay("town"); lay("near"); cars(c, from); lay("grass");
    if (top) { c.save(); c.translate(0, 56 - h / S); stripOn(c, W); c.restore(); for (const [car, u, y] of [[you, st.you, 24], [rival, st.rival, 38]]) car.draw(c, 48 + (W - 96) * Math.min(1, u / len), 10 + y - h / S, 0.23, { t: 0, v: 200, roll: 0, plain: true }); }
    return out;
  }
  function cars(c, from) { const X0 = W * at0 - from, rx = X0 + st.rival, end = X0 + len; if (end < W + 260 && end > -300) people(c, X0); if (rx > -140 && rx < W + 260) rival.draw(c, rx, -FAR, 0.94, theirs()); motes(c, X0); you.draw(c, X0 + st.you, -NEAR + st.slip * 4, 1.06, mine()); if (end < W + 260) gate(c, k, end, st.t, reduced); above(c, X0); flock(X0 + st.you, 0); }
  /* The whole way, small, with both cars on it. */
  const pips = () => { if (sp) for (const [q, car] of [["rivalPip", rival], ["youPip", you]]) sp[q].paint((c) => car.draw(c, 0, 0, 0.23, { t: 0, v: 200, roll: 0, plain: true })); };
  const strip = () => stripOn(units({ ...way, res }), W);
  return {
    resize, step, draw, ...ev, state: st, step1: STEP, whole, reach(k) { beam = Math.max(1, Math.min(2, k)); }, get size() { return { w, h, S, W, res, foot }; }, L,
    /* The photograph: the line, as it is at this moment, or as it was at a mark
       made then and painted later, when no key is waiting. A low stage is seen
       taller in it, so that a car is whole. */
    mark: () => ({ ...st }),
    photo(then = null) { const now = { ...st }, seen = h; if (then) Object.assign(st, then); h = Math.max(h, 330 * S); for (const q of ["near", "town", "hills", "grass"]) planes[q].soft(0); const all = whole(len + 30 - W * (0.52 - at0), Math.max(1, 640 / w) * Math.max(1, 0.6 / S)); h = seen; const sw = Math.min(all.width, all.height * 1.3), sh = (sw * 500) / 760, out = canvas(760, 500); out.getContext("2d").drawImage(all, (all.width - sw) / 2, all.height * 0.98 - sh, sw, sh, 0, 0, 760, 500); Object.assign(st, now); return out; },
  };
}
