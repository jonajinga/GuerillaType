/* The stage of Star Shooter: the place (stars-place.js), the stones, the ship
   with the player's own gorilla under its glass, and every answer to a key. It
   knows no rule. The game (stars.js) says where a stone is and what happened.

   ONE SUN lights the place, high on the right, and every stone and the ship are
   shaded for it as they turn.

   LAYERS, on a quick device, from behind: the place, painted once; the grains
   of the rings, on a sheet at 1.5 drawn now and then; the moons, the stones,
   and the ship, each a small picture as sharp as the screen, painted again only
   when it changes and moved by the browser (word/cutouts.js); one sheet at 1.5
   for what flies; and the words on their plates. A stone or a hull is painted
   in the light of the way it is turned, and the browser turns it on until the
   light has changed enough to show.

   A slow device has one sheet for all of it, since sheets laid over each other
   cost it more than they save: at 2 pixels to the point, and if it still falls
   behind at 1.5, and at last in every second frame. scenery/sharp.js says when
   it goes and comes back.

   THREE SHIPS, each with a shape and a way to turn: the Dart snaps round, the
   Beetle rolls past and comes back, and the Skiff swings wide and settles. */
import { mulberry32 } from "../util/rng.js";
import { css, mix, rgb } from "./scenery/light.js";
import { poly } from "./scenery/kit.js";
import { TAU, clamp, canvas, ease, createKeeper, createPieces, lay, plate, stone, drawStone, crack, drawCracks } from "./scenery/flight.js";
import { paintPlace, ringAt, moon } from "./stars-place.js";
import { createCutouts } from "./word/cutouts.js";
import { createSharp, quick, LEAST, MOST } from "./scenery/sharp.js";

export const KINDS = { stone: { c: "#c4a184", chip: "#c9a98c", glow: "#ffb27a" }, ice: { c: "#a9dcf6", chip: "#e2f6ff", glow: "#9fdcff" }, crystal: { c: "#b98cf0", chip: "#e6ccff", glow: "#c79bff" }, iron: { c: "#b9b0c6", chip: "#ffb765", glow: "#ff9448" } };
/* What a stone is made of follows how long its word is. A long one is two
   stones grown together, with the seam showing where it will part. */
export const kindOf = (text, piece) => { const n = [...text].length; return piece || n >= 7 ? "iron" : n <= 4 ? "stone" : n === 5 ? "ice" : "crystal"; };
export const SHIPS = {
  dart: { spring: 420, damp: 34, hull: "#f1ede2", trim: "#d8432f", dark: "#8f8a94", bolt: "#ffe08a", flame: "#ff9a4a", lone: "#ffa2a6" },
  beetle: { spring: 100, damp: 18, hull: "#e9b23c", trim: "#2c5f73", dark: "#8a5f22", bolt: "#a8f0ff", flame: "#6fd8ff", lone: "#76a4ff" },
  skiff: { spring: 90, damp: 17, hull: "#6fc3b0", trim: "#f3e8d2", dark: "#2f6a66", bolt: "#ffc0f0", flame: "#ff8ac8", lone: "#f68cff" },
};

export function createStarsStage(box, { ship: shipId = "dart", reduced = false, lives: most = 0, figureOf = null, came = null, look = {} } = {}) {
  const all = document.createElement("div"); all.className = "gx-place"; all.setAttribute("aria-hidden", "true"); box.append(all);
  const sheet = (z, mark) => { const c = document.createElement("canvas"); c.style.zIndex = z; c.dataset.sharp = mark; all.append(c); return c; }, ground = sheet(0, "ground"), under = sheet(1, "wide"), cv = sheet(3, "wide"), solo = sheet(3, "wide"), cuts = createCutouts(all), mid = cuts.layer(), top = cuts.layer(); mid.box.style.zIndex = 2; top.box.style.zIndex = 4; all.append(mid.box, top.box);
  const sharp = createSharp(), held = window.__ttSlowShow || 0; const slow = !held && !window.__ttFullShow && !quick(); if (held) sharp.begin(held); else if (slow) sharp.begin(2); const lite = () => sharp.level > 1;
  let g = cv.getContext("2d"); const main = g, low = under.getContext("2d"), whole = solo.getContext("2d", { alpha: false }), /* one with nothing to see through costs the browser less */ rand = mulberry32(Math.floor(Math.random() * 2 ** 31)), bits = createPieces({ gravity: 0, most: 340 }), who = createKeeper(figureOf, { crop: "bust", came }), rocks = new Map(), PAD = 14;
  let w = 0, h = 0, dpr = 1, res = 1, wide = 1, first = 0, tick = 0, painted = false, busy = false, wash = "", back = null, L = null, moons = [], hauler = null, convoy = null, t = 0, S = 1, R = 30, spec = SHIPS[shipId];
  let turn = 0, spin = 0, want = 0, ox = 0, oy = 0, vx = 0, vy = 0, bolts = [], rings = [], waves = [], shield = most, shards = 0, charge = 0, kick = 0, mood = "calm", moodFor = 0, cough = 0, level = 0, hurt = 0, joy = 0, ended = null, glints = [], muzzle = 0, side = 1, leanX = 0, leanY = 0, fired = -9, shots = 0;
  const cx = () => w / 2 + ox, cy = () => h / 2 + oy, glintsKept = Array.from({ length: 90 }, () => ({ a: rand() * TAU, k: rand(), v: 0.012 + rand() * 0.02, s: 0.5 + rand() * 1.1 }));

  function rockOf(o) { let f = rocks.get(o.id); if (!f) { const kind = kindOf(o.text, o.piece); f = { id: o.id, kind, k: KINDS[kind], stone: stone(rand, { n: kind === "crystal" ? 7 : kind === "ice" ? 8 : o.big ? 14 : 10, rough: kind === "crystal" ? 0.5 : kind === "ice" ? 0.36 : 0.22, lobes: o.big ? 2 : 1, squash: o.big ? 0.86 : 1 }), rot: rand() * TAU, spin: (rand() < 0.5 ? -1 : 1) * (0.3 + rand() * 0.5), cracks: [], lit: 0, push: 0, pa: 0, hurt: 0, born: t, big: o.big, seam: [[0, -0.6], [0.09, -0.32], [-0.08, -0.06], [0.07, 0.22], [-0.03, 0.58]] }; rocks.set(o.id, f); } return f; }
  /* A stone bursts into its own faces, still lit, each on its own way. */
  function breakUp(f, x, y, r, text, fs, from) {
    if (reduced) { rings.push({ x, y, r: r * 1.5, age: 0, life: 0.5, c: f.k.chip, still: true }); return; }
    const many = level >= 3 ? 1.5 : level >= 1 ? 1.2 : 1, sc = clamp(Math.min(w, h) / 620, 0.6, 1.2), slow = f.kind === "iron" ? 0.7 : f.kind === "ice" ? 1.5 : 1;
    f.stone.faces.forEach((q) => { const co = Math.cos(f.rot), si = Math.sin(f.rot), px = (q.cx * co - q.cy * si) * r, py = (q.cx * si + q.cy * co) * r, a = Math.atan2(py, px) + (rand() - 0.5) * 0.5, v = (40 + rand() * 120) * sc * slow, k = 0.42 + 0.7 * Math.max(0, Math.cos(a) * 0.62 - Math.sin(a) * 0.62 + 0.3), c = rgb(f.k.c); bits.shard({ x: x + px, y: y + py, vx: Math.cos(a) * v + Math.cos(from) * 34, vy: Math.sin(a) * v + Math.sin(from) * 34, rot: f.rot, vr: (rand() - 0.5) * 7, pts: q.p.map(([m, n]) => [(m - q.cx) * r * 0.72, (n - q.cy) * r * 0.72]), c: css([c[0] * k, c[1] * k, c[2] * k]), edge: f.kind === "iron" ? "rgba(255,150,80,.9)" : f.kind === "stone" ? null : "rgba(255,255,255,.7)", life: 0.6 + rand() * 0.5, drag: 0.7, g: 0 }); });
    const go = (n, fn) => { for (let i = 0; i < Math.round(n * many); i++) fn(i); };
    if (f.kind === "stone") { go(16, () => { const a = rand() * TAU, v = (30 + rand() * 90) * sc; bits.puff({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * 0.3, grow: 22 * sc, a: 0.24, life: 1, c: [196, 164, 138] }); }); go(18, () => { const a = rand() * TAU, v = (80 + rand() * 170) * sc; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: "#ffcf9a", w: 2, life: 0.6 + rand() * 0.4, drag: 1.2 }); }); }
    else if (f.kind === "ice") { go(40, () => { const a = rand() * TAU, v = rand() * 200 * sc; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: rand() < 0.5 ? "#ffffff" : "#a8e2ff", w: 1.8, life: 0.7 + rand() * 1.1, drag: 1.7, tail: 0.012 }); }); go(7, () => bits.puff({ x, y, vx: (rand() - 0.5) * 80, vy: (rand() - 0.5) * 80, r: r * 0.5, grow: 30 * sc, a: 0.16, life: 1.3, c: [190, 230, 255] })); }
    else if (f.kind === "crystal") { for (let ring = 0; ring < 2; ring++) waves.push({ x, y, r: r * 0.6, to: r * (3.4 + ring * 1.7), age: -ring * 0.09, life: 0.7, c: ring ? "#ffd0ff" : "#c79bff", w: 2.6 }); go(30, (i) => { const a = (i / 30) * TAU, v = (110 + (i % 3) * 50) * sc; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, swirl: 1.6, c: i % 2 ? "#e2c4ff" : "#a48bff", w: 2.4, life: 0.8 + rand() * 0.4, drag: 1.4, tail: 0.06 }); }); }
    else { waves.push({ x, y, r, to: r * 4.4, age: 0, life: 0.55, c: "#ff9a56", w: 4 }); go(34, () => { const a = rand() * TAU, v = (60 + rand() * 230) * sc; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: rand() < 0.5 ? "#ffd08a" : "#ff7a3a", w: 2.7, life: 0.6 + rand() * 0.7, drag: 1.3 }); }); go(7, () => bits.puff({ x, y, vx: (rand() - 0.5) * 90, vy: (rand() - 0.5) * 90, r: r * 0.4, grow: 26 * sc, a: 0.22, life: 1.1, c: [120, 96, 110] })); }
    if (f.kind === "stone" || f.kind === "ice") waves.push({ x, y, r, to: r * 3.2, age: 0, life: 0.45, c: f.k.chip, w: 2.6 });
    const T = [...text], cw = fs * 0.6; T.forEach((ch, i) => { const dx = (i - (T.length - 1) / 2) * cw; bits.letter({ ch, x: x + dx, y: y + r, vx: dx * 2.2 + Math.cos(from) * 40, vy: Math.sin(from) * 40 + (rand() - 0.5) * 90, vr: (rand() - 0.5) * 6, g: 0, life: 0.5 }); });
  }

  const api = {
    get shipR() { return R; }, kindOf, get flying() { return bolts.length + bits.count + waves.length + rings.filter((b) => !b.still).length; }, colors(k) { look = k; },
    resize(nw, nh) { if (!nw || !nh) return; w = nw; h = nh; dpr = Math.min(MOST, window.devicePixelRatio || 1); S = Math.min(w, h) / 720; R = clamp(Math.min(w, h) / 13.5, 32, 54); painted = false; backs.clear(); cuts.size(w, h, 1); fine(); },
    setShip(id) { shipId = id; spec = SHIPS[id] || SHIPS.dart; },
    aim(x, y) { want = Math.atan2(y - h / 2, x - w / 2) + Math.PI / 2; want -= Math.round((want - turn) / TAU) * TAU; if (reduced) turn = want; },
    /* A right key: a bolt, the ship thrown back by it, a chip off the stone. */
    shot(o, x, y, done, of) { asked = true;
      const f = rockOf(o); mood = "determined"; moodFor = 1.5; charge = done / of; const a = Math.atan2(y - h / 2, x - w / 2); f.pa = a; if (f.kind !== "stone" || f.cracks.length < 5) f.cracks.push(crack(rand, a + Math.PI - f.rot + (rand() - 0.5) * 0.9)); f.hurt = 1; if (reduced) return;
      const last = done === of; side = -side; /* Fast typing is one long push, not a shake: each shot throws the ship less, and shines less, the sooner it follows the last. */ const apart = (t - fired) / 0.22, shine = clamp((apart - 0.25) * 1.2, last ? 0.4 : 0.14, 1), push = clamp(apart, 0.12, 1) * (last ? 110 : 60), guns = level >= 3 ? 3 : level >= 2 ? 2 : 1, turnOf = apart < 2 ? shots++ % guns : -1; /* the guns fire together only when the typing is slow, and take turns otherwise, so that no line is lit again and again */ fired = t; vx -= Math.cos(a) * push; vy -= Math.sin(a) * push; muzzle = Math.max(muzzle, shine); f.push = Math.min(1.6, f.push + (last ? 0 : 0.7 * shine)); f.spin += (rand() - 0.5) * 1.2 * shine;
      for (let i = 0; i < guns; i++) { if (turnOf >= 0 && i !== turnOf) continue; const off = (guns === 1 ? side * 0.22 : (i - (guns - 1) / 2) * 0.55) * R; bolts.push({ a, off, x, y, age: 0, life: 0.11, last, shine }); }
      for (let i = 0; i < 4; i++) { const q = a + Math.PI + (rand() - 0.5) * 1.5, v = (70 + rand() * 120) * clamp(S, 0.6, 1.2); bits.spark({ x: x - Math.cos(a) * o.r * 0.8, y: y - Math.sin(a) * o.r * 0.8, vx: Math.cos(q) * v, vy: Math.sin(q) * v, c: f.k.chip, w: 2.2, life: 0.4 + rand() * 0.3, drag: 1 }); }
    },
    broke(o, x, y, fs) { const f = rockOf(o); free(f); rocks.delete(o.id); charge = 0; breakUp(f, x, y, o.r, o.text, fs, Math.atan2(y - h / 2, x - w / 2)); if (o.p > 0.7) { joy = 1.2; mood = "grin"; moodFor = 1.4; } },
    wrong() { asked = true; cough = 1; charge = 0; mood = "surprised"; moodFor = 0.7; if (reduced) return; const a = turn - Math.PI / 2; for (let i = 0; i < 4; i++) bits.puff({ x: cx() + Math.cos(a) * R, y: cy() + Math.sin(a) * R, vx: Math.cos(a) * 40 + (rand() - 0.5) * 30, vy: Math.sin(a) * 40 + (rand() - 0.5) * 30, r: 3, grow: 15, a: 0.36, life: 0.7, c: [170, 166, 186] }); },
    calm() { charge = 0; },
    hit(o, x, y, left) { const f = rockOf(o), a = Math.atan2(y - h / 2, x - w / 2); free(f); rocks.delete(o.id); charge = 0; hurt = 1; mood = "surprised"; moodFor = 1.6; shield = left; waves.push({ x: w / 2, y: h / 2, r: R * 1.1, to: R * 3, age: 0, life: 0.8, c: "#ff9a8a", w: 4, arc: a }); if (reduced) return; vx -= Math.cos(a) * 190; vy -= Math.sin(a) * 190; spin += (rand() < 0.5 ? -1 : 1) * 1.8; f.stone.faces.forEach((q) => { const d = a + (rand() - 0.5) * 2.2, v = 50 + rand() * 150; bits.shard({ x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v, rot: rand() * 6, vr: (rand() - 0.5) * 9, pts: q.p.map(([m, n]) => [(m - q.cx) * o.r, (n - q.cy) * o.r]), c: css(mix(f.k.c, "#2a2038", 0.3 + rand() * 0.4)), life: 1.1, drag: 0.6, g: 0 }); }); for (let i = 0; i < 26; i++) { const d = a + (rand() - 0.5) * 2, v = 60 + rand() * 210; bits.spark({ x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v, c: rand() < 0.5 ? "#a8dcff" : "#ffd0a0", w: 2.4, life: 0.5 + rand() * 0.5, drag: 1.4 }); } },
    streak(c) { level = c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1 : 0; },
    /* The end: the stones broken become new bright grains of the rings, and the
       ship flies on, or drifts until a light comes for it. */
    end({ won, count }) { ended = { won, t: 0, count: Math.min(90, count) }; for (const f of rocks.values()) free(f); rocks.clear(); charge = 0; mood = won ? "proud" : "tired"; moodFor = 99; for (let i = 0; i < ended.count; i++) { const a = 0.02 + rand() * 1.8, k = 0.08 + rand() * 0.88; glints.push({ x: w / 2 + (rand() - 0.5) * w * 0.7, y: h / 2 + (rand() - 0.5) * h * 0.7, a, k, wait: reduced ? 0 : 0.2 + i * (2 / Math.max(14, ended.count)), age: reduced ? 9 : 0 }); } if (won) want = turn + (((0.95 - turn) % TAU) + TAU * 1.5) % TAU - Math.PI; },
    get ended() { return ended; }, get spare() { return sharp.level; }, draw(dt, view) { t += dt; if (!held && dt) pace(dt); dt = Math.min(dt, 0.25); step(dt); tick++; if (!lite()) layers(dt, view); else { owed += dt; if (dt && sharp.level > 3 && tick % 2 && !asked) return; asked = false; /* a key is answered in the next frame */ paint(owed, view); owed = 0; } }, remove() { all.remove(); },
  };
  function paintHauler() { const s = clamp(S, 0.6, 1.3) * 1.2, k = s * res; hauler = canvas(30 * k, 6 * k); const c = hauler.getContext("2d"); c.scale(k, k); c.translate(1, 1); c.fillStyle = "#3b3a5e"; c.beginPath(); c.roundRect(0, 0, 13, 3.6, 1.4); c.fill(); c.fillStyle = "#9d9ac4"; c.fillRect(1, 0, 11, 1); c.fillStyle = "#ffd98a"; c.fillRect(1.4, 1.6, 1.4, 1.2); const gr = c.createLinearGradient(13, 0, 27, 0); gr.addColorStop(0, "rgba(140,200,255,.75)"); gr.addColorStop(1, "rgba(140,200,255,0)"); c.fillStyle = gr; c.fillRect(13, 1.1, 14, 1.4); }
  /* Each sheet's pixels, and every kept picture with them, by how quick the
     device has shown itself. The place is painted once in full; a slow device
     has it made smaller from that, or painted small if it never had it. */
  let owed = 0, mean = 0.016, late = 0, fell = -99, falls = 0, drawn = 0, asked = false; const backs = new Map(), PLACE = () => [w + PAD * 2, h + PAD * 2];
  function place(c, k) { const [W, H] = PLACE(); c.width = Math.round(W * k); c.height = Math.round(H * k); const q = c.getContext("2d", { alpha: false }); q.setTransform(k, 0, 0, k, 0, 0); L = paintPlace(q, W, H, k); L = { ...L, x: L.x - PAD, y: L.y - PAD }; }
  /* The one sheet goes to 1.5 sooner than sharp.js would have it: under 51
     frames a second for a second, by a running mean. It is not tried at 2 again
     for a while, and longer each time. The first seconds do not count, when much
     is painted for the first time. A round that began on a slow device stays on
     the one sheet: a device on the edge would go to and fro. */
  function pace(dt) {
    const was = sharp.level; let changed = sharp.pace(dt); if (changed && slow && sharp.level < 2) { sharp.begin(2); return; } if (changed && sharp.level === 2 && was === 3 && t - fell < 15 * falls) { sharp.begin(3); changed = false; }
    dt = Math.min(dt, 0.1); if ((drawn += dt) < 3) return void (changed && fine()); mean += (dt - mean) * 0.06; late = mean > 0.0195 ? late + dt : Math.max(0, late - dt); if (late > 1 && sharp.level === 2 && !window.__ttFullShow) { late = 0; fell = t; falls++; sharp.begin(3); changed = true; } if (changed) fine();
  }
  function fine() {
    if (!w) return; const one = lite(), [W, H] = PLACE(), k = wide = Math.min(dpr, sharp.level === 2 ? 2 : LEAST, Math.sqrt(3.4e6 / (W * H))), size = (c, a, b) => { a = Math.round(a); b = Math.round(b); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } };
    if (one && back && back === backs.get(k) && solo.width === Math.round(w * k)) return; // the same sheet, drawn more or less often
    if (one) { back = backs.get(k); if (!back) { const from = painted ? ground : [...backs.values()][0]; back = canvas(W * k, H * k); if (from && from.width > back.width) back.getContext("2d", { alpha: false }).drawImage(from, 0, 0, back.width, back.height); else place(back, k); backs.set(k, back); } }
    else if (!painted) { place(ground, sharp.of("ground", W, H)); painted = true; ground.style.cssText += `;inset:auto;left:0;top:0;width:${W}px;height:${H}px`; }
    res = one ? k : dpr; size(cv, one ? 1 : w * wide, one ? 1 : h * wide); size(solo, one ? w * wide : 1, one ? h * wide : 1); g = one ? whole : main; size(under, one ? 1 : w * wide, one ? 1 : h * wide);
    for (const c of [ground, under, cv, mid.box, top.box]) c.style.visibility = one ? "hidden" : "visible"; solo.style.visibility = one ? "visible" : "hidden"; low.setTransform(1, 0, 0, 1, 0, 0); main.setTransform(1, 0, 0, 1, 0, 0); main.clearRect(0, 0, cv.width, cv.height); busy = true; wash = "";
    moons = [[26, 4, "#cdbfb4", clamp(L.R * 0.1, 9, 26), { k: 1.5, v: 0.035, at: 0.9 }], [26, 11, "#a9c0d8", clamp(L.R * 0.055, 5, 15), { k: 1.12, v: 0.062, at: 3.8 }], [150, 21, "#b9b0c4", clamp(Math.min(w, h) * 0.075, 26, 74), { fixed: [0.83, 0.2] }]].map(([q, seed, c, m, how]) => { const o = canvas(m * 2.2 * res, m * 2.2 * res), z = o.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(moon(Math.max(q, Math.ceil(m * res)), seed, c), 0, 0, o.width, o.height); if (how.fixed) { z.fillStyle = "rgba(38,26,84,.5)"; z.beginPath(); z.arc(o.width / 2, o.height / 2, m * res, 0, TAU); z.fill(); } return { cv: o, s: m, ...how, see: pict("moon", o) }; });
    paintHauler(); convoy = pict("hauler", hauler); rounds.clear(); for (const f of rocks.values()) f.body = f.sign = null; spares.length = 0; for (const v of [hull, glass, flame, ring]) { v.c = null; v.is = ""; } cuts.size(w, h, 1);
    if (res > first) who.warm(["calm", "determined", "grin", "surprised", "tired", "proud"], R * 1.3 * (first = res));
  }
  function step(dt) {
    bits.step(dt); if (!reduced) { const q = Math.max(3, Math.ceil(dt * 180)); /* a spring stepped far flies apart */ for (let i = 0; i < q; i++) { const d = dt / q, sp = spec; spin = clamp(spin + ((want - turn) * sp.spring - spin * sp.damp) * d, -2.8, 2.8); if (ended && !ended.won) spin = 0.35; turn += spin * d; vx += (-ox * 210 - vx * 15) * d; vy += (-oy * 210 - vy * 15) * d; ox += vx * d; oy += vy * d; } }
    muzzle = Math.max(0, muzzle - dt * 9); cough = Math.max(0, cough - dt * 3); hurt = Math.max(0, hurt - dt * 0.7); joy = Math.max(0, joy - dt); moodFor -= dt; if (moodFor < 0) mood = "calm"; for (const list of [bolts, rings, waves]) for (const b of list) b.age += dt; bolts = bolts.filter((b) => b.age < b.life); rings = rings.filter((b) => b.age < b.life); waves = waves.filter((b) => b.age < b.life); if (ended) { ended.t += dt; for (const q of glints) if ((q.wait -= dt) < 0) q.age += dt; }
  }

  /* ---- drawing ---- */
  function passing() {
    for (const [m, x, y] of moonsNow()) lay(g, m.cv, x, y, res); grains();
    for (const [x, y] of haulers()) lay(g, hauler, x, y, res); comet();
  }
  const T0 = () => (reduced ? 0 : t);
  function moonsNow() { const T = T0(), out = []; for (const m of moons) { if (m.fixed) { const x = w * m.fixed[0], y = h * m.fixed[1] + Math.sin(T * 0.05) * 3; out.push([m, x - m.s * 1.1, y - m.s * 1.1]); continue; } const a = m.at + T * m.v, [x, y] = ringAt(L, a, m.k), hid = Math.sin(a) < 0 && Math.hypot(x - L.x, y - L.y) < L.R * 1.04; if (!hid) out.push([m, x - m.s * 1.1, y - m.s * 1.1]); } return out; }
  function grains() { const T = T0();
    /* Grains of the rings that catch the sun. */
    const shine = Array.from({ length: 10 }, () => []); for (const q of glintsKept) { const a = q.a + T * q.v; if (Math.sin(a) < 0.1) continue; const k = Math.round((0.35 + 0.5 * Math.sin(T * 1.4 + q.a * 9)) * 10); if (k > 0) shine[k].push(ringAt(L, a, q.k), q.s); }
    g.fillStyle = "#fff6e0"; shine.forEach((l, k) => { if (!l.length) return; g.globalAlpha = k / 10; g.beginPath(); for (let i = 0; i < l.length; i += 2) { const [x, y] = l[i]; g.moveTo(x + l[i + 1], y); g.arc(x, y, l[i + 1], 0, TAU); } g.fill(); }); g.globalAlpha = 1;
  }
  /* A slow line of haulers on their way in, each with a lamp. */
  function haulers() { const T = T0(), out = [], p = (T * 0.011 + 0.32) % 1.3; for (let i = 0; i < 4; i++) { const q = p - i * 0.026, x = w * (1.05 - q * 0.9), y = h * (0.3 + q * 0.32) + i, s = clamp(S, 0.6, 1.3) * 1.2; out.push([x - s, y - s]); } return out; }
  /* A comet, now and then. */
  const streaking = () => !reduced && t % 34 < 5;
  function comet() { const c = (t % 34) / 5; if (streaking()) { const x = w * (0.1 + c * 0.7), y = h * (0.1 + c * 0.16), gr = g.createLinearGradient(x, y, x - 90, y - 24), a = Math.sin(c * Math.PI); gr.addColorStop(0, `rgba(210,236,255,${a})`); gr.addColorStop(1, "rgba(160,200,255,0)"); g.strokeStyle = gr; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90, y - 24); g.stroke(); }
  }
  /* The round shades and glows of the stones, kept for each size: stops is a
     list of [how far out, color]. */
  const rounds = new Map();
  function round(id, r, from, stops) { id += r; let c = rounds.get(id); if (!c) { c = canvas(r * 2 * res, r * 2 * res); const q = c.getContext("2d"), m = c.width / 2, gr = q.createRadialGradient(m, m, m * from, m, m, m); for (const [at, k] of stops()) gr.addColorStop(at, k); q.fillStyle = gr; q.beginPath(); q.arc(m, m, m, 0, TAU); q.fill(); rounds.set(id, c); } return c; }
  /* Where a stone is in this frame, and how far it has come and turned. */
  function rockAt(o, dt) { const f = rockOf(o), d = f.push * 5 * clamp(S, 0.7, 1.2), grow = ease((t - f.born) / 0.3), x = o.x + Math.cos(f.pa) * d, y = o.y + Math.sin(f.pa) * d; f.push = Math.max(0, f.push - dt * 7); f.hurt = Math.max(0, f.hurt - dt * 5); if (!reduced) f.rot += f.spin * dt; return [f, x, y, grow]; }
  function rock(o, dt) { const [f, x, y, grow] = rockAt(o, dt); g.save(); g.translate(x, y); g.scale(grow, grow); rockBody(o, f, o.r, grow === 1); rockRim(o, o.r); g.restore(); }
  const nearing = (o) => (o.p > 0.68 ? (o.p - 0.68) / 0.32 : 0);
  function rockBody(o, f, q, whole) {
    /* A soft shade behind it and a dark edge, so that it stands clear of the
       planet's bright bands as it does of the dark. */
    const put = (c, r) => (whole ? lay(g, c, -r, -r, res) : g.drawImage(c, -r, -r, r * 2, r * 2)); put(round("shade", q * 1.75, 0.8 / 1.75, () => [[0, "rgba(9,7,28,.9)"], [0.42, "rgba(9,7,28,.74)"], [1, "rgba(9,7,28,0)"]]), q * 1.75);
    g.save(); g.rotate(f.rot); g.strokeStyle = "#0b0820"; g.lineWidth = Math.max(5, q * 0.24); g.lineJoin = "round"; g.beginPath(); f.stone.outer.forEach(([a, b], i) => (i ? g.lineTo(a * q * 1.08, b * q * 1.08) : g.moveTo(a * q * 1.08, b * q * 1.08))); g.closePath(); g.stroke(); g.restore();
    if (f.kind === "crystal" || f.kind === "ice") { /* added on a sheet of its own, it would hide what lies behind */ g.globalCompositeOperation = alone() ? "source-over" : "lighter"; put(round(f.kind, q * 2.1, 0.5 / 2.1, () => [[0, css(rgb(f.k.glow), alone() ? 0.36 : 0.3)], [1, css(rgb(f.k.glow), 0)]]), q * 2.1); g.globalCompositeOperation = "source-over"; }
    const bright = f.kind === "crystal" || f.kind === "ice"; drawStone(g, f.stone, q * 1.08, f.rot, f.k.c, { low: bright ? 0.4 : 0.26, high: bright ? 1.4 : 1.26, pits: !bright });
    if (f.big) drawCracks(g, [f.seam], q * 1.05, f.rot, css(mix("#ff7a3a", "#ffe0a0", 0.5 + 0.5 * Math.sin(t * 3 + f.rot))), 2.6);
    drawCracks(g, f.cracks, q * 1.02, f.rot, f.kind === "ice" ? "#ffffff" : f.kind === "crystal" ? "#fff0ff" : css(mix("#ffa860", "#fff0c8", f.hurt)), 1.5);
  }
  function rockRim(o, q) {
    /* The nearer it is, the redder its rim: the look of a near thing. */
    if (o.p > 0.68) { const a = (o.p - 0.68) / 0.32; g.strokeStyle = `rgba(255,120,96,${a * (reduced ? 0.8 : 0.55 + 0.35 * Math.sin(t * 5))})`; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, q * 1.34, 0, TAU); g.stroke(); }
  }
  /* The hulls. Each is drawn nose up, in parts of R, with the side nearer the
     sun lighter whichever way it is turned. */
  const lit = (c, nx, ny) => { const co = Math.cos(turn), si = Math.sin(turn), x = nx * co - ny * si, y = nx * si + ny * co, k = 0.74 + 0.34 * Math.max(0, x * 0.68 - y * 0.68 + 0.24), v = rgb(c); return css([v[0] * k, v[1] * k, v[2] * k]); };
  const HULLS = {
    dart(u, s) { for (const q of [-1, 1]) { g.fillStyle = lit(s.dark, q, 0.4); poly(g, [[q * 6 * u, -8 * u], [q * 36 * u, 23 * u], [q * 36 * u, 31 * u], [q * 8 * u, 22 * u]]); g.fill(); g.fillStyle = lit(s.hull, q, 0); poly(g, [[q * 6 * u, -12 * u], [q * 33 * u, 20 * u], [q * 33 * u, 25 * u], [q * 8 * u, 16 * u]]); g.fill(); g.fillStyle = lit(s.trim, q, 0.1); poly(g, [[q * 25 * u, 10.6 * u], [q * 33 * u, 20 * u], [q * 33 * u, 25 * u], [q * 25 * u, 22 * u]]); g.fill(); g.fillStyle = lit("#4a4860", q, 0); g.beginPath(); g.roundRect(q * 34 * u - 2 * u, 2 * u, 4 * u, 25 * u, 2 * u); g.fill(); g.fillStyle = lit("#5a5670", q, 0.6); g.beginPath(); g.roundRect(q * 11 * u - 5 * u, 16 * u, 10 * u, 14 * u, 3 * u); g.fill(); }
      g.fillStyle = lit(s.dark, 0, 1); g.beginPath(); g.moveTo(0, -42 * u); g.bezierCurveTo(17 * u, -20 * u, 17 * u, 12 * u, 11 * u, 27 * u); g.lineTo(-11 * u, 27 * u); g.bezierCurveTo(-17 * u, 12 * u, -17 * u, -20 * u, 0, -42 * u); g.fill(); for (const q of [-1, 1]) { g.fillStyle = lit(s.hull, q * 0.8, -0.4); g.beginPath(); g.moveTo(0, -42 * u); g.bezierCurveTo(q * 15 * u, -20 * u, q * 15 * u, 10 * u, q * 9 * u, 24 * u); g.lineTo(0, 24 * u); g.closePath(); g.fill(); } g.fillStyle = lit(s.trim, 0, -1); g.beginPath(); g.moveTo(0, -42 * u); g.quadraticCurveTo(6 * u, -33 * u, 8.4 * u, -26 * u); g.lineTo(-8.4 * u, -26 * u); g.quadraticCurveTo(-6 * u, -33 * u, 0, -42 * u); g.fill(); return [[-11, 30], [11, 30]]; },
    beetle(u, s) { for (const q of [-1, 1]) { g.strokeStyle = lit("#5b5870", q, 0); g.lineWidth = 4.4 * u; g.lineCap = "round"; g.beginPath(); for (const [a, b, c, d] of [[20, -14, 37, -24], [23, 2, 40, 3], [19, 16, 34, 28]]) { g.moveTo(q * a * u, b * u); g.lineTo(q * c * u, d * u); } g.stroke(); g.fillStyle = lit(s.trim, q, 0); for (const [c, d] of [[37, -24], [40, 3], [34, 28]]) { g.beginPath(); g.arc(q * c * u, d * u, 5 * u, 0, TAU); g.fill(); } }
      g.fillStyle = lit(s.dark, 0, 1); g.beginPath(); g.ellipse(0, 3 * u, 27 * u, 31 * u, 0, 0, TAU); g.fill(); for (const q of [-1, 1]) { g.fillStyle = lit(s.hull, q * 0.8, -0.2); g.beginPath(); g.ellipse(0, 1 * u, 25 * u, 29 * u, 0, q > 0 ? -Math.PI / 2 : Math.PI / 2, q > 0 ? Math.PI / 2 : Math.PI * 1.5); g.closePath(); g.fill(); for (const [a, b, r] of [[15, 12, 4], [10, 22, 3], [18, -2, 2.6]]) { g.fillStyle = lit(s.trim, q, 0); g.beginPath(); g.arc(q * a * u, b * u, r * u, 0, TAU); g.fill(); } } g.fillStyle = lit(s.trim, 0, -1); g.beginPath(); g.arc(0, -25 * u, 12 * u, Math.PI, 0); g.closePath(); g.fill(); g.fillStyle = lit("#4a4860", 0, -1); for (const q of [-1, 1]) { g.beginPath(); g.roundRect(q * 6 * u - 2.2 * u, -46 * u, 4.4 * u, 14 * u, 2 * u); g.fill(); } return [[0, 33]]; },
    skiff(u, s) { for (const q of [-1, 1]) { g.strokeStyle = lit(s.dark, q, 0); g.lineWidth = 4 * u; g.lineCap = "round"; g.beginPath(); g.moveTo(q * 8 * u, -8 * u); g.quadraticCurveTo(q * 22 * u, -14 * u, q * 30 * u, -4 * u); g.moveTo(q * 8 * u, 12 * u); g.quadraticCurveTo(q * 22 * u, 8 * u, q * 30 * u, 10 * u); g.stroke(); g.fillStyle = lit(s.hull, q, 0); g.beginPath(); g.moveTo(q * 31 * u, -38 * u); g.bezierCurveTo(q * 39 * u, -18 * u, q * 38 * u, 18 * u, q * 32 * u, 32 * u); g.lineTo(q * 27 * u, 32 * u); g.bezierCurveTo(q * 24 * u, 12 * u, q * 25 * u, -18 * u, q * 31 * u, -38 * u); g.fill(); g.fillStyle = lit(s.trim, q, -0.4); g.beginPath(); g.moveTo(q * 31 * u, -38 * u); g.quadraticCurveTo(q * 35.6 * u, -28 * u, q * 36 * u, -18 * u); g.lineTo(q * 27.6 * u, -18 * u); g.quadraticCurveTo(q * 28.4 * u, -28 * u, q * 31 * u, -38 * u); g.fill(); g.fillStyle = q > 0 ? "#7dffb0" : "#ff8a7a"; g.beginPath(); g.arc(q * 33 * u, 8 * u, 1.9 * u, 0, TAU); g.fill(); }
      for (const q of [-1, 1]) { g.fillStyle = lit(q > 0 ? s.hull : s.hull, q * 0.8, -0.2); g.beginPath(); g.moveTo(0, -36 * u); g.bezierCurveTo(q * 15 * u, -20 * u, q * 16 * u, 12 * u, q * 9 * u, 28 * u); g.lineTo(0, 30 * u); g.closePath(); g.fill(); } g.fillStyle = lit(s.trim, 0, 1); g.beginPath(); g.roundRect(-8 * u, 19 * u, 16 * u, 5 * u, 2 * u); g.fill(); return [[-29.5, 34], [29.5, 34], [0, 30]]; },
  };
  /* Where the ship is, and how large, in this frame. */
  function shipAt() { let x = cx(), y = cy(), k = 1; if (ended && ended.won && !reduced) { const p = clamp((ended.t - 0.9) / 2.3) ** 2.1, a = turn - Math.PI / 2; x += Math.cos(a) * p * w * 0.9; y += Math.sin(a) * p * w * 0.9; k = 1 - p * 0.55; } else if (ended && !reduced) { x += Math.sin(t * 0.6) * 6; y += Math.min(22, ended.t * 7); } return [x, y, k]; }
  /* The engines burn longer as a streak grows, and dim while the ship swings
     round, or their light would sweep to and fro. */
  const swingOf = () => (ended ? 1 : 1 / (1 + Math.abs(spin) * 0.16)), POSTS = { dart: [[-11, 29], [11, 29]], beetle: [[0, 32]], skiff: [[-29.5, 31], [29.5, 31], [0, 28]] };
  /* Light on a sheet of its own does not add to what lies under it, so it is
     painted a little paler and stronger there. */
  const alone = () => !lite();
  function flames(s, u, burn, swing, sway) { const posts = POSTS[shipId]; g.globalCompositeOperation = "lighter"; for (const [ex, ey] of posts) { const l = (22 + sway(ex)) * burn * u, wd = (shipId === "beetle" ? 9 : 5) * u; for (const [c, m, n, a] of [[alone() ? s.lone : s.flame, 1, 1, alone() ? 0.86 : 0.75], ["#ffffff", 0.45, 0.45, alone() ? 0.85 : 0.5]]) { const gr = g.createLinearGradient(0, ey * u, 0, ey * u + l * m); gr.addColorStop(0, css(rgb(c), a * swing)); gr.addColorStop(1, css(rgb(c), 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(ex * u - wd * n, ey * u); g.quadraticCurveTo(ex * u - wd * n * 0.8, ey * u + l * m * 0.5, ex * u, ey * u + l * m); g.quadraticCurveTo(ex * u + wd * n * 0.8, ey * u + l * m * 0.5, ex * u + wd * n, ey * u); g.fill(); } } g.globalCompositeOperation = "source-over"; }
  function flash(s, u) { g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(0, -44 * u, 0, 0, -44 * u, 15 * u); gr.addColorStop(0, css(rgb(s.bolt), muzzle * 0.8)); gr.addColorStop(1, css(rgb(s.bolt), 0)); g.fillStyle = gr; g.fillRect(-16 * u, -60 * u, 32 * u, 32 * u); g.globalCompositeOperation = "source-over"; }
  /* The glass, and the gorilla under it, who stays upright and looks where it
     shoots. */
  const faceNow = () => who.get(mood, R * 1.3 * first) || who.get("calm", R * 1.3 * first), bobOf = () => (reduced ? 0 : Math.sin(t * 2) * 0.5 + muzzle * 0.8);
  function glassy(f, k) { const q = R * 0.4, look = Math.sin(turn);
    g.fillStyle = "#1a1c34"; g.beginPath(); g.arc(0, 0, q * 1.13, 0, TAU); g.fill(); g.fillStyle = hurt > 0.2 ? css(mix("#7f9cc8", "#c86a66", hurt * 0.8)) : "#8fb0dc"; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill();
    if (f) { const fs = q * 2.12, bob = bobOf(); const left = look < -0.12, dy = Math.round(bob * res);
      /* Under the glass as one picture for each face, way, and small step of the bob. */
      const o = who.whole(f, `${left}|${dy}|${q}|${res}`, (c) => { const m = f.w / 2, z = fs * res; c.beginPath(); c.arc(m, m, q * res, 0, TAU); c.clip(); c.translate(m, m); c.scale(left ? -1 : 1, 1); c.imageSmoothingQuality = "high"; c.drawImage(f.rim, -z / 2 + res, -z * 0.47 + dy, z, z); c.drawImage(f.pic, -z / 2, -z * 0.46 + dy, z, z); });
      if (k === 1) lay(g, o.pic, (o.x - f.w / 2) / res, (o.y - f.w / 2) / res, res); else g.drawImage(o.pic, (o.x - f.w / 2) / res, (o.y - f.w / 2) / res, o.w / res, o.h / res); }
    g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = Math.max(1, q * 0.09); g.lineCap = "round"; g.beginPath(); g.arc(0, 0, q * 0.86, -1.15, -0.35); g.stroke(); g.strokeStyle = "#e8e6f0"; g.lineWidth = Math.max(1.2, q * 0.12); g.beginPath(); g.arc(0, 0, q * 1.07, 0, TAU); g.stroke();
  }
  /* The shield: one part of a ring for each life, and none in a Sprint. */
  const shieldNow = () => { const last = most && shield === 1; return [last, (last ? 0.62 + (reduced ? 0 : 0.24 * Math.sin(t * 3)) : most ? 0.62 : 0.24) + hurt * 0.3]; };
  function shieldRing(last, a, from) { const n = most || 3, r2 = R * 1.34; g.lineCap = "round"; g.strokeStyle = last ? `rgba(255,150,120,${a})` : `rgba(150,214,255,${a})`; g.beginPath(); for (let i = 0; i < n; i++) { if (most && i >= shield) continue; const a0 = -Math.PI / 2 + (i / n) * TAU + 0.12 + from; g.moveTo(Math.cos(a0) * r2, Math.sin(a0) * r2); g.arc(0, 0, r2, a0, a0 + TAU / n - 0.24); } g.lineWidth = R * 0.07; g.stroke(); g.lineWidth = R * 0.2; g.globalAlpha = 0.2; g.stroke(); g.globalAlpha = 1; }
  /* A light comes for a ship that is down. */
  function rescue(x, y) { const p = ease(ended.t / 3), X = w * 1.1 + (x + R * 2.4 - w * 1.1) * p, Y = h * 0.1 + (y - R * 1.5 - h * 0.1) * p; g.globalCompositeOperation = "lighter"; const gr = g.createLinearGradient(X, Y, x, y); gr.addColorStop(0, `rgba(255,240,200,${0.5 * p})`); gr.addColorStop(1, "rgba(255,240,200,0.05)"); g.fillStyle = gr; const a = Math.atan2(y - Y, x - X); poly(g, [[X, Y], [x + Math.cos(a + 1.57) * R * 1.3, y + Math.sin(a + 1.57) * R * 1.3], [x + Math.cos(a - 1.57) * R * 1.3, y + Math.sin(a - 1.57) * R * 1.3]]); g.fill(); g.globalCompositeOperation = "source-over"; g.fillStyle = "#e8e4f0"; g.beginPath(); g.roundRect(X - R * 0.55, Y - R * 0.34, R * 1.3, R * 0.56, R * 0.24); g.fill(); g.fillStyle = "#d8432f"; g.fillRect(X - R * 0.1, Y - R * 0.34, R * 0.18, R * 0.56); g.fillStyle = "#ffdf9a"; g.beginPath(); g.arc(X - R * 0.34, Y - R * 0.06, R * 0.12, 0, TAU); g.fill(); }
  function ship() {
    const s = spec, u = R / 42, [x, y, k] = shipAt(), swing = swingOf(), burn = ended ? (ended.won ? 2.6 : 0) : 0.75 + level * 0.36 * swing;
    g.save(); g.translate(x, y); g.scale(k, k); g.save(); g.rotate(turn); if (burn) flames(s, u, burn, swing, (ex) => (reduced ? 0 : Math.sin(t * 7 + ex) * 2)); HULLS[shipId](u, s); if (muzzle > 0.2) flash(s, u); g.restore();
    glassy(faceNow(), k); if (!ended) { const [last, a] = shieldNow(); shieldRing(last, a, reduced ? 0 : t * 0.12); } g.restore(); if (ended && !ended.won) rescue(x, y);
  }

  /* SMALL PICTURES, for the layers. Each is painted on a canvas of its own,
     w by h px about its middle, and says what it shows (`is`), so that it is
     painted again only when that has changed. */
  function pict(name, c = null) { return { c, w: c ? c.width / res : 0, h: c ? c.height / res : 0, made: 1, name, is: "" }; }
  const hull = pict("hull"), glass = pict("glass"), flame = pict("flame"), ring = pict("shield"), spares = [];
  function show(v, is, pw, ph, draw) {
    if (v.is === is) return v; const W = Math.ceil(pw * res), H = Math.ceil(ph * res); v.c ||= document.createElement("canvas"); if (v.c.width !== W || v.c.height !== H) { v.c.width = W; v.c.height = H; v.w = W / res; v.h = H / res; }
    const keep = g; g = v.c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(res, 0, 0, res, W / 2, H / 2); draw(); g = keep; v.is = is; v.made++; return v;
  }
  /* A stone that is gone leaves its canvases to the next. */
  const free = (f) => { for (const v of [f && f.body, f && f.sign]) if (v) { v.is = ""; spares.push(v); } };
  const some = (name) => { const n = spares.findIndex((v) => v.name === name); return n < 0 ? pict(name) : spares.splice(n, 1)[0]; };
  /* A stone's light is painted for the way it is turned; a stone is painted
     again when it has turned this far, one of them in a frame. */
  const TURNED = 0.09;
  const about = (v) => cut.lay(v, -v.w / 2, -v.h / 2);
  let cut = mid, faces = 0;

  function layers(dt, { rocks: list = [], fs = 18 } = {}) {
    lean(dt); const to = `translate(${Math.round((-PAD + clamp(leanX, -PAD, PAD)) * dpr) / dpr}px,${Math.round((-PAD + clamp(leanY, -PAD, PAD)) * dpr) / dpr}px)`; if (to !== wash) ground.style.transform = wash = to;
    if (!dt || streaking() || tick % (sharp.level ? 9 : 4) === 0) { g = low; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, under.width, under.height); g.setTransform(wide, 0, 0, wide, 0, 0); grains(); comet(); g = main; }
    /* What is near: the moons, the haulers, the stones, and the ship. */
    cut = mid; mid.begin(); const pen = mid.g; pen.setTransform(1, 0, 0, 1, 0, 0);
    for (const [m, x, y] of moonsNow()) mid.lay(m.see, x, y); for (const [x, y] of haulers()) mid.lay(convoy, x, y);
    let may = 1; for (const o of list) {
      const [f, x, y, grow] = rockAt(o, dt), q = o.r, half = q * (f.kind === "crystal" || f.kind === "ice" ? 2.12 : 1.77), v = (f.body ||= some("stone")), seam = f.big ? Math.round(2.5 + 2.5 * Math.sin(t * 3 + f.rot)) : 0, is = `${o.id}|${q}|${f.cracks.length}|${f.hurt > 0.5}|${seam}`;
      if (!v.is.startsWith(is + "|") || (may && Math.abs(f.rot - f.lit) > TURNED)) { may = 0; f.lit = f.rot; show(v, `${is}|${f.rot}`, half * 2, half * 2, () => { g.rotate(-f.rot); rockBody(o, f, q, true); }); }
      pen.save(); pen.translate(x, y); pen.scale(grow, grow); pen.rotate(f.rot); about(v); pen.restore();
    }
    const s = spec, u = R / 42, [sx, sy, k] = shipAt(), swing = swingOf(), burn = ended ? (ended.won ? 2.6 : 0) : 0.75 + level * 0.36;
    pen.save(); pen.translate(sx, sy); pen.scale(k, k); pen.save(); pen.rotate(turn);
    if (burn) { show(flame, `${shipId}|${burn}`, 84 * u, 200 * u, () => flames(s, u, burn, 1, () => 0)); pen.save(); pen.translate(0, 28 * u); pen.scale(1, (1 - (1 - swing) * 0.4) * (reduced ? 1 : 1 + 0.08 * Math.sin(t * 7))); pen.translate(0, -28 * u); pen.globalAlpha = swing; about(flame); pen.restore(); }
    if (!hull.is.startsWith(shipId) || Math.abs(turn - hull.turn) > 0.08) { hull.turn = turn; show(hull, `${shipId}|${turn}`, 100 * u, 100 * u, () => HULLS[shipId](u, s)); } about(hull); pen.restore();
    const f = faceNow(); if (f || !glass.is) show(glass, `${f ? (f.no ||= ++faces) : 0}|${Math.sin(turn) < -0.12}|${Math.round(bobOf() * res)}|${Math.round(hurt * 8)}`, R, R, () => glassy(f, 1)); about(glass);
    if (!ended) { const [last, a] = shieldNow(); show(ring, `${last}|${shield}|${most}`, R * 3, R * 3, () => shieldRing(last, 1, 0)); pen.save(); if (!reduced) pen.rotate((t * 0.12) % TAU); pen.globalAlpha = Math.min(1, a); about(ring); pen.restore(); }
    pen.restore(); mid.end();
    /* What flies. */
    const now = bolts.length + waves.length + rings.length + bits.count + glints.length > 0 || muzzle > 0.2 || hurt > 0 || (ended && !ended.won) || list.some(nearing);
    if ((now || busy) && (!dt || !sharp.level || tick % 2)) { busy = now; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(wide, 0, 0, wide, 0, 0); harm(); bits.under(g); for (const o of list) if (nearing(o)) { g.save(); g.translate(o.x, o.y); rockRim(o, o.r); g.restore(); } flying(); if (muzzle > 0.2) { g.save(); g.translate(sx, sy); g.rotate(turn); flash(s, u); g.restore(); } if (ended && !ended.won) rescue(sx, sy); bits.over(g, { font: look.font, fs }); grown(); }
    /* The words, the one in hand last. */
    cut = top; top.begin(); top.g.setTransform(1, 0, 0, 1, 0, 0);
    for (const pass of [false, true]) for (const o of list) if (!!o.on === pass) { const v = (rockOf(o).sign ||= some("word")), b = o.box; show(v, `${o.text}|${o.typed}|${!!o.on}|${fs}|${b.w}|${b.h}|${look.paper}|${look.ink}|${look.soft}|${look.on}|${look.font}`, b.w + 8, b.h + 10, () => plate(g, { x: -b.w / 2, y: -b.h / 2, w: b.w, h: b.h }, o.text, o.typed, o.on, look, { fs })); top.lay(v, b.x + b.w / 2 - v.w / 2 + (o.on && cough > 0 && !reduced ? Math.sin(t * 60) * cough * 3 : 0), b.y + b.h / 2 - v.h / 2); }
    top.end();
  }

  /* The bolts, and the rings that a hit sends out. */
  function flying() {
    g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    for (const b of bolts) { const p = b.age / b.life, nx = -Math.sin(b.a), ny = Math.cos(b.a), x0 = w / 2 + Math.cos(b.a) * R * 0.9 + nx * b.off, y0 = h / 2 + Math.sin(b.a) * R * 0.9 + ny * b.off, at = (q) => [x0 + (b.x - x0) * q, y0 + (b.y - y0) * q], [X, Y] = at(Math.min(1, p * 1.1)), [A, B] = at(Math.max(0, p - 0.42)); g.strokeStyle = spec.bolt; g.globalAlpha = (alone() ? 0.6 : 0.45) * b.shine; g.lineWidth = (b.last ? 9 : 6) * clamp(R / 42, 0.7, 1.3); g.beginPath(); g.moveTo(A, B); g.lineTo(X, Y); g.stroke(); g.globalAlpha = b.shine; g.strokeStyle = "#ffffff"; g.lineWidth = (b.last ? 3.6 : 2.2) * clamp(R / 42, 0.7, 1.3); g.beginPath(); g.moveTo(A, B); g.lineTo(X, Y); g.stroke(); } g.globalAlpha = 1;
    for (const b of waves) { if (b.age < 0) continue; const p = b.age / b.life; g.strokeStyle = css(alone() ? mix(b.c, "#ffffff", 0.2) : rgb(b.c), Math.min(1, (1 - p) * (alone() ? 1.1 : 0.8))); g.lineWidth = Math.max(0.5, b.w * (1 - p)); g.beginPath(); b.arc === undefined ? g.arc(b.x, b.y, b.r + (b.to - b.r) * ease(p), 0, TAU) : g.arc(b.x, b.y, b.r + (b.to - b.r) * ease(p), b.arc - 1.1, b.arc + 1.1); g.stroke(); } g.globalCompositeOperation = "source-over";
    for (const r of rings) { g.strokeStyle = css(rgb(r.c), 1 - r.age / r.life); g.lineWidth = 3; g.beginPath(); g.arc(r.x, r.y, r.r, 0, TAU); g.stroke(); }
  }
  /* The bright grains that the stones become. */
  function grown() {
    if (glints.length) { g.globalCompositeOperation = "lighter"; for (const q of glints) { if (!q.age) continue; const p = ease(q.age / 1.1), [rx, ry] = ringAt(L, q.a + Math.max(0, q.age - 1.1) * 0.03, q.k), x = q.x + (rx - q.x) * p, y = q.y + (ry - q.y) * p - Math.sin(p * Math.PI) * 40, r = 13 * clamp(R / 50, 0.6, 1.3) * (0.55 + 0.45 * p), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,244,214,.9)"); gr.addColorStop(0.22, "rgba(255,214,150,.34)"); gr.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = gr; g.globalAlpha = 0.16 + 0.84 * p ** 8; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  }
  /* The place leans away from what is aimed at: slowly, or the bright rings
     would flicker under the ship. */
  function lean(dt) { const slow = 1 - Math.exp(-dt * 0.7); leanX += ((reduced ? 0 : Math.sin(want) * -9) - leanX) * slow; leanY += ((reduced ? 0 : Math.cos(want) * 9) - leanY) * slow; }
  const harm = () => { if (hurt > 0) { g.fillStyle = `rgba(70,10,30,${hurt * 0.17})`; g.fillRect(0, 0, w, h); } };
  function paint(dt, { rocks: list = [], fs = 18 } = {}) {
    g.setTransform(res, 0, 0, res, 0, 0); lean(dt); const dx = leanX, dy = leanY, c = (v) => clamp(v, -PAD, PAD); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, Math.round((-PAD + c(dx)) * res), Math.round((-PAD + c(dy)) * res)); g.setTransform(res, 0, 0, res, 0, 0); passing(); harm();
    bits.under(g); for (const o of list) rock(o, dt); flying(); ship(); bits.over(g, { font: look.font, fs }); grown();
    for (const pass of [false, true]) for (const o of list) if (!!o.on === pass) plate(g, o.box, o.text, o.typed, o.on, look, { fs, shake: o.on && cough > 0 && !reduced ? Math.sin(t * 60) * cough * 3 : 0 });
  }
  return api;
}
