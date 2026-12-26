/* The stage of Skyline Guard: the city (skyline-place.js), what falls on it, the
   launcher with the player's own gorilla at it, and every answer to a key. It
   knows no rule. The game (skyline.js) says where a word is and what happened.

   KEPT PICTURES. The sky with the far bank, and the near bank with the fort,
   are painted once for each size, and so is each tower in four states. A frame
   lays them down and draws only what moves.

   HOW SHARP it is, and what a slow device gives up and has back, is
   scenery/sharp.js. One step down it is drawn in every second frame, with less
   finery; then at 2, in one frame of three; and at the last at 1.5.

   A KEY IS ANSWERED by the plate of its word alone, on a small canvas over the
   sheet (createCap in scenery/flight.js), since to lay the whole sheet for one
   letter is what kept a key waiting. The sheet follows in the next frame, or
   comes at once where there is no plate to show.

   THE ORDER keeps the words first: the place, the light on it, what falls,
   what bursts, the weather, and then every plate, with the word being typed
   last of all. */
import { mulberry32 } from "../util/rng.js";
import { css, mix, rgb } from "./scenery/light.js";
import { createSharp, quick } from "./scenery/sharp.js";
import { person, poly } from "./scenery/kit.js";
import { afloat, gulls } from "./scenery/parts.js";
import { TAU, clamp, canvas, ease, painter, createCap, createLight, createKeeper, createPieces, plate, stone, drawStone, crack, drawCracks } from "./scenery/flight.js";
import { HOURS, light, paintSky, paintBack, paintNear, paintFort, towerPictures, TOWER_W, TOWER_H, WATER, BANK, DECK } from "./skyline-place.js";

/* What falls, by how long its word is: its size, its colors, how it breaks. */
export const KINDS = {
  ember: { r: 11.5, core: "#fff3cf", mid: "#ffb347", far: "#ff5a2c", glow: "#ff9a4a" },
  ice: { r: 14.5, core: "#ffffff", mid: "#a8e4ff", far: "#4a8fe0", glow: "#8fd4ff" },
  copper: { r: 13.5, core: "#f2fff0", mid: "#6ff0b4", far: "#189a86", glow: "#5fe8b8" },
  stone: { r: 21, core: "#ffd59a", mid: "#ff8a4a", far: "#a83a26", glow: "#ff7a3c" },
};
export const kindOf = (text) => { const n = [...text].length; return n <= 4 ? "ember" : n === 5 ? "ice" : n === 6 ? "copper" : "stone"; };

export function createGuardStage(box, { hour = "dusk", reduced = false, slots, launcherX, figureOf = null, came = null, look = {} } = {}) {
  const cv = document.createElement("canvas"); cv.className = "gx-sky__canvas"; cv.dataset.sharp = "near"; cv.setAttribute("aria-hidden", "true"); box.append(cv);
  const sharp = createSharp({ gives: ["near"], bears: 0.2 }), cap = createCap(box); if (!quick()) sharp.begin(2);
  const g = cv.getContext("2d", { alpha: false }), rand = mulberry32(Math.floor(Math.random() * 2 ** 31)), glow = createLight(), bits = createPieces({ gravity: 250 }), who = createKeeper(figureOf, { came });
  let w = 0, h = 0, S = 1, T = 1, res = 1, first = 1, full = null, small = null, due = true, struck = false, turn = 0, owed = 0, L = light(hour), back = null, near = null, towers = [], drop = null, t = 0, folk = [], bareTmp = null, W = 0;
  const n = slots.length, state = Array.from({ length: n }, () => ({ up: 1, down: 0, rise: 0, wave: 9, lit: 0, seen: true })), falls = new Map();
  let shots = [], beams = [], ribbons = [], lanterns = [], kick = 0, tap = 0, tapSide = 1, aim = 0, aimTo = 0, charge = 0, level = 0, mood = "calm", moodFor = 0, cough = 0, gloom = 0, cheer = 0, shake = 0, dawn = 0, ended = null, flares = 0, rings = [], spare = 0;
  const sx = (i) => slots[i] * w, ground = () => h - BANK * S, px = () => launcherX * w, py = () => h - (BANK + 21 + 41) * S;

  function build() {
    const half = w / 2 / S + 30, mk = (alpha) => { const c = canvas(w * res, h * res), q = c.getContext("2d", { alpha }); return [c, q]; }, uns = slots.map((v) => ((v - 0.5) * w) / S);
    const paint = (q, k, bare) => { q.setTransform(k * S, 0, 0, k * S, (w / 2) * k, h * k); return painter(q, L, mulberry32(23), { half, bare }); };
    let q; [back, q] = mk(false); q.setTransform(res, 0, 0, res, 0, 0); paintSky(q, w, h, S, L, hour);
    const river = (c, k, bare) => () => { /* the water, with what stands over it upside down */
      const top = h - WATER * S, deep = (WATER - BANK) * S + 8; c.save(); c.setTransform(k, 0, 0, k, 0, 0); if (!bare) { const s = c.createLinearGradient(0, top, 0, top + deep); s.addColorStop(0, css(mix(L.sky[2], L.haze, 0.4))); s.addColorStop(1, css(mix(L.sky[0], "#0d2030", L.night ? 0.35 : 0.1))); c.fillStyle = s; } else c.fillStyle = "#223344"; c.fillRect(0, top, w, deep);
      if (!bare) { const copy = canvas(w * k, (top + 2) * k), o = copy.getContext("2d"); o.drawImage(c.canvas, 0, 0); const bands = 18; for (let i = 0; i < bands; i++) { const p = i / bands, src = top - ((i + 1) / bands) * Math.min(top, deep * 2.6), sh = (Math.min(top, deep * 2.6) / bands); c.globalAlpha = 0.62 * (1 - p * 0.55); c.drawImage(copy, 0, Math.max(0, src) * k, w * k, sh * k, Math.sin(i * 1.9) * (1 + p * 5) * S, top + p * deep, w, deep / bands + 0.8); } c.globalAlpha = 1; } c.restore(); };
    { const p = paint(q, res, false); paintBack(p, river(q, res, false)); }
    [near, q] = mk(true); { const p = paint(q, res, false); paintNear(p, uns); paintFort(p); }
    /* The same in its own paint, a quarter the size, for light to fall on. */
    const kb = 0.34, bare = canvas(w * kb, h * kb); q = bare.getContext("2d"); q.fillStyle = "#000"; q.fillRect(0, 0, bare.width, bare.height); { const p = paint(q, kb, true); paintBack(p, river(q, kb, true)); p.far = 0; const p2 = paint(q, kb, true); paintNear(p2, uns); paintFort(p2); }
    bareTmp = bare; T = Math.min(S * 1.3, (w / 7 / 78) * 1.14); towers = slots.map((_, i) => towerPictures(i, L, T * res)); layBare();
    const r = mulberry32(5), COATS = ["#a8433a", "#2f6a86", "#7a5590", "#46805a", "#d09a3e", "#c4b69c", "#8a3f5a"], HAIR = ["#2a1f1c", "#4b3022", "#8a5a34", "#6e6a68"], SKIN = ["#e8bd98", "#c98f66", "#8d5a3c", "#5f3b28"], of = (a) => a[Math.floor(r() * a.length)];
    folk = Array.from({ length: Math.min(26, Math.round(w / 34)) }, (_, i, a) => { const x = ((i + 0.5) / 26 + (r() - 0.5) * 0.02) * w * (26 / Math.min(26, Math.round(w / 34))), s = 20 * S * (0.9 + r() * 0.25) * (r() < 0.2 ? 0.7 : 1), opt = { coat: of(COATS), hair: of(HAIR), skin: of(SKIN), hat: r() < (L.snow ? 0.7 : 0.15) ? of(COATS) : null, does: "cheers" }, pic = (up) => { const c = canvas(s * 1.1 * res, s * 1.6 * res), q = c.getContext("2d"); q.scale(res, res); person(q, (k) => css(L.paint(k)), s * 0.55, s * 1.55, s, { ...opt, up }); return c; }; return { x, y: h - (BANK - 7 - r() * 6) * S, s, a: pic(0), b: pic(1), at: r() * 6, go: (r() - 0.5) * 5 }; }).filter((f) => Math.abs(f.x - px()) > 50 * S);
    who.warm(["calm", "determined", "grin", "surprised", "tired", "proud"], 70 * S * (first = res)); full = { res, back, near, towers, folk }; small = null; fit();
  }
  /* One drop of rain, kept as a picture, since all of them are alike. */
  function rainDrop() { const l = 14 * S + 4; drop = canvas(6 * res, (l + 4) * res); const q = drop.getContext("2d"); q.scale(res, res); q.strokeStyle = "rgba(206,226,240,.32)"; q.lineWidth = 1.1; q.lineCap = "round"; q.beginPath(); q.moveTo(4, 2); q.lineTo(1.6, 2 + l); q.stroke(); }
  /* The towers in the bare picture, again whenever one falls or stands up. */
  function layBare() { const c = canvas(bareTmp.width, bareTmp.height), q = c.getContext("2d"), k = c.width / w; q.drawImage(bareTmp, 0, 0); towers.forEach((o, i) => q.drawImage(state[i].up ? o.bare : o.ruinBare, (sx(i) - (TOWER_W / 2) * T) * k, (ground() - (TOWER_H - 8) * T) * k, TOWER_W * T * k, TOWER_H * T * k)); glow.size(w, h, c); }

  /* ---- what the game tells it ---- */
  const topOf = (i) => ground() - (state[i].up ? towers[i].tall : 34) * T;
  function wordOf(o) { let f = falls.get(o.id); if (!f) { const kind = kindOf(o.text); f = { id: o.id, kind, k: KINDS[kind], stone: stone(rand, { n: kind === "ice" ? 7 : 10, rough: kind === "ice" ? 0.34 : 0.22 }), rot: rand() * TAU, spin: (rand() < 0.5 ? -1 : 1) * (kind === "stone" ? 1.1 : 2.4), cracks: [], hurt: 0, seed: rand() * 9, born: t, at: 0 }; falls.set(o.id, f); } return f; }
  const sizeOf = (f) => f.k.r * clamp(S * 1.25, 0.86, 1.5);
  function hit(f, x, y, text, fs) {
    const k = f.k, q = sizeOf(f), light = k.glow; glow.burst(x, y, Math.max(150, w * 0.3) * (f.kind === "stone" ? 1.3 : 1), light, f.kind === "stone" ? 0.95 : 0.7, 1.7);
    if (reduced) { rings.push({ x, y, r: q * 3, age: 0, life: 0.6, c: k.mid, still: true }); return; }
    const many = (level >= 3 ? 1.5 : level >= 1 ? 1.2 : 1) * (w < 500 ? 0.8 : 1), go = (n, fn) => { n = Math.round(n * many); for (let i = 0; i < n; i++) fn(i / n, i); };
    rings.push({ x, y, r: q, to: q * (f.kind === "stone" ? 7 : 5), age: 0, life: 0.5, c: k.mid });
    if (f.kind === "ember") { go(44, (p) => { const a = p * TAU + rand() * 0.2, v = (120 + rand() * 170) * S; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, c: rand() < 0.4 ? k.core : rand() < 0.6 ? k.mid : k.far, w: 2.4, life: 0.8 + rand() * 0.9, g: 0.9, drag: 2.3, tail: 0.07 }); }); }
    else if (f.kind === "ice") { go(13, (p) => { const a = p * TAU + rand() * 0.4, v = (70 + rand() * 150) * S, z = q * (0.35 + rand() * 0.5); bits.shard({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, rot: rand() * TAU, vr: (rand() - 0.5) * 14, pts: [[-z * 0.3, -z], [z * 0.4, -z * 0.2], [z * 0.1, z], [-z * 0.4, z * 0.3]], c: rand() < 0.5 ? "rgba(190,236,255,.92)" : "rgba(120,190,240,.9)", edge: "rgba(255,255,255,.9)", g: 0.95, life: 1.7 }); }); go(26, () => { const a = rand() * TAU, v = rand() * 90 * S; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: "#e6f8ff", w: 1.8, life: 1 + rand() * 1.1, g: 0.16, drag: 1.5, tail: 0.01 }); }); }
    else if (f.kind === "copper") { go(52, (p, i) => { const arm = i % 4, a = (arm / 4) * TAU + (i / 52) * 3.4, v = (60 + (i / 52) * 210) * S; bits.spark({ x: x + Math.cos(a) * q * 0.4, y: y + Math.sin(a) * q * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, swirl: 3.1, c: i % 3 ? k.mid : k.core, w: 2.6, life: 0.9 + rand() * 0.7, g: 0.1, drag: 1.8, tail: 0.07 }); }); }
    else { go(8, (p) => { const a = p * TAU + rand() * 0.4, v = (60 + rand() * 120) * S, z = q * (0.34 + rand() * 0.34), m = 5; bits.shard({ x: x + Math.cos(a) * q * 0.4, y: y + Math.sin(a) * q * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * S, rot: rand() * TAU, vr: (rand() - 0.5) * 9, pts: Array.from({ length: m }, (_, i) => [Math.cos((i / m) * TAU) * z * (0.7 + rand() * 0.4), Math.sin((i / m) * TAU) * z * (0.7 + rand() * 0.4)]), c: ["#6a5148", "#54403c", "#7e6256"][Math.floor(rand() * 3)], edge: "#ff9a56", edgeW: 1.3, trail: [70, 60, 66], g: 1.2, life: 2 }); }); go(34, () => { const a = rand() * TAU, v = (60 + rand() * 230) * S; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, c: rand() < 0.5 ? k.mid : k.far, w: 2.8, life: 0.7 + rand() * 0.8, g: 1, drag: 1.8 }); }); go(9, () => bits.puff({ x: x + (rand() - 0.5) * q, y: y + (rand() - 0.5) * q, r: q * 0.7, vx: (rand() - 0.5) * 50, vy: -10 - rand() * 24, grow: 26 * S, a: 0.34, life: 1.4, c: [82, 70, 78] })); }
    /* The word comes apart into its letters, as it always has. */
    const L2 = [...text], cw = fs * 0.6; L2.forEach((ch, i) => { const dx = (i - (L2.length - 1) / 2) * cw; bits.letter({ ch, x: x + dx, y: y - q * 1.6, vx: dx * 2.6 + (rand() - 0.5) * 50, vy: -70 - rand() * 90, vr: (rand() - 0.5) * 7, g: 1 }); });
  }

  const api = {
    get size() { return { S, T, w, h, ground: ground() }; }, topOf, get kept() { return bits.count; }, kindOf,
    resize(nw, nh) { if (!nw || !nh) return; w = nw; h = nh; res = sharp.of("", w, h, { most: sharp.level > 1 ? 2 : 3, budget: 4.2e6 }); S = clamp(h / 720, 0.5, 1.5); W = w / S; bits.floor = h - (BANK - 12) * S; build(); },
    setHour(id) { hour = id; L = light(id); if (w) build(); },
    aim(x, y) { aimTo = clamp(Math.atan2(x - px(), py() - y), -1.35, 1.35); },
    /* A right key: the launcher takes a charge, the gorilla's hand goes down,
       and the thing it is aimed at cracks. */
    key(o, done, of) { struck = true; charge = done / of; tap = 1; tapSide = -tapSide; mood = "determined"; moodFor = 1.6; if (!o) return; const f = wordOf(o); f.hurt = 1; if (f.kind !== "ember") f.cracks.push(crack(rand, rand() * TAU)); if (!reduced) for (let i = 0; i < 3; i++) { const a = rand() * TAU; bits.spark({ x: o.x, y: o.y, vx: Math.cos(a) * 70 * S, vy: Math.sin(a) * 70 * S, c: f.k.core, w: 1.8, life: 0.4, g: 0.4 }); } },
    wrong() { struck = true; cough = 1; charge = 0; mood = "surprised"; moodFor = 0.7; if (!reduced) { const a = aim, m = 56 * S; for (let i = 0; i < 4; i++) bits.puff({ x: px() + Math.sin(a) * m, y: py() - Math.cos(a) * m, vx: Math.sin(a) * 30 + (rand() - 0.5) * 16, vy: -Math.cos(a) * 30, r: 3 * S, grow: 15 * S, a: 0.42, life: 0.8, c: [120, 116, 128] }); } },
    /* A letter was taken back: the plate shows it in the next frame. */
    show() { struck = true; },
    calm() { struck = true; charge = 0; },
    /* The shot, and what follows when it arrives. `where` gives the word's place
       at each frame, so the shot meets it wherever it has fallen to. */
    fire(o, where, fs, then, { near = false } = {}) {
      struck = true; const f = wordOf(o); aim = aimTo; kick = 1; charge = 0; flares++; const m = 60 * S, x0 = px() + Math.sin(aim) * m, y0 = py() - Math.cos(aim) * m; if (!reduced) { for (let i = 0; i < 9; i++) { const a = aim + (rand() - 0.5) * 0.7, v = (90 + rand() * 150) * S; bits.spark({ x: x0, y: y0, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, c: "#ffe2a0", w: 2.2, life: 0.35, g: 0.2, drag: 3 }); } for (let i = 0; i < 4; i++) bits.puff({ x: x0, y: y0, vx: Math.sin(aim) * 40 + (rand() - 0.5) * 30, vy: -Math.cos(aim) * 40, r: 4 * S, grow: 20 * S, a: 0.3, life: 0.9, c: [214, 200, 190] }); }
      shots.push({ f, o, where, fs, then, near, x0, y0, age: 0, life: reduced ? 0.001 : 0.17 });
    },
    lost(i, x, y) { const s = state[i]; s.up = 0; s.down = reduced ? 9 : 0.0001; s.rise = 0; gloom = 1; shake = reduced ? 0 : 1; mood = "tired"; moodFor = 2.6; charge = 0; layBare(); glow.burst(x, y, 170 * S, "#ff7a4a", 0.8, 1.9); if (!reduced) for (let q = 0; q < 30; q++) { const a = -Math.PI * rand(), v = (40 + rand() * 190) * S; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: rand() < 0.5 ? "#ffb060" : "#ff6a3a", w: 2.6, life: 0.7 + rand() * 0.6 }); } },
    landed(x, y) { if (reduced) return; for (let q = 0; q < 14; q++) { const a = -Math.PI * rand(), v = (30 + rand() * 120) * S; bits.spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: "#ffb060", w: 2.2, life: 0.6 }); } for (let q = 0; q < 5; q++) bits.puff({ x: x + (rand() - 0.5) * 20 * S, y, r: 5 * S, vy: -14, vx: (rand() - 0.5) * 40, grow: 24 * S, a: 0.3, c: [120, 108, 112] }); },
    rebuilt(i) { const s = state[i]; s.up = 1; s.down = 0; s.rise = reduced ? 0 : 0.0001; s.wave = reduced ? 9 : -1.1; layBare(); api.cheer(i); },
    /* A close call: the tower saved lights from the ground up, and those near
       it cheer. */
    cheer(i) { cheer = 1.5; mood = "grin"; moodFor = 1.4; if (i !== undefined && state[i].up && state[i].wave > 1) state[i].wave = 0; },
    streak(c) { level = c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1 : 0; for (const s of state) s.want = Math.min(1, c / 20); },
    waveDone() { cheer = 2; mood = "proud"; moodFor = 2; state.forEach((s, i) => { if (s.up) s.wave = reduced ? 9 : -i * 0.13; }); },
    /* The end: a lantern goes up for every word shot down. */
    end({ won, count }) { ended = { won, t: 0, count: Math.min(90, count), sent: 0 }; falls.clear(); mood = won ? "proud" : "tired"; moodFor = 99; level = 0; charge = 0; aimTo = 0; if (won) { cheer = 5; state.forEach((s, i) => { s.want = 1; if (s.up) s.wave = -i * 0.16; }); } if (reduced) for (let i = 0; i < ended.count; i++) { const l = lantern(i, 9); l.y = l.stay; lanterns.push(l); } },
    get ended() { return ended; }, get spare() { return spare; }, get flying() { return shots.length + bits.count + rings.filter((r) => !r.still).length + ribbons.length; }, set(standing) { standing.forEach((up, i) => { if (!up) { state[i].up = 0; state[i].down = 9; } }); if (w) layBare(); }, colors(k) { look = k; },
    draw(dt, view) {
      t += dt; dt = Math.min(dt, 0.25); step(dt); owed += dt; turn = (turn + 1) % (Math.min(2, sharp.level) + 1);
      if (dt && !window.__ttFullShow) {
        if (struck) { struck = false; due = true; const o = view.words.find((q) => q.on) || view.words.findLast((q) => q.shot); if (o) { cap.show(o, look, view.fs, shakeOf(o)); return; } }
        if (turn && !due) return;
      }
      turn = 0; due = struck = false; paint(owed, view); owed = 0; cap.hide();
    },
    remove() { cv.remove(); cap.remove(); },
  };
  const lantern = (i, age = 0) => ({ x: w * (0.04 + 0.92 * ((i * 0.618) % 1)), y: h - (BANK + 6 + rand() * 40) * S, v: (74 + rand() * 96) * Math.max(0.7, S), s: (0.95 + rand() * 0.8) * Math.max(0.7, S), age, stay: h * (0.07 + ((i * 0.377) % 1) * 0.42), at: rand() * 6, c: rand() < 0.7 ? "#ffb95c" : "#ff8f5a" });

  /* The sheet, and the kept pictures it is laid from, by how quick the machine
     has shown itself. The small ones are made from the large, which takes a few
     thousandths of a second, and the large are kept, to come back to. */
  function fit() {
    spare = Math.min(3, sharp.level); due = true; const to = Math.min(full.res, sharp.of("near", w, h, { budget: 4.2e6 })); let v = full;
    if (to < full.res) v = small = small && small.res === to ? small : (() => { const k = to / full.res, less = (img, alpha = true) => { const c = canvas(img.width * k, img.height * k); c.getContext("2d", { alpha }).drawImage(img, 0, 0, c.width, c.height); return c; };
      return { res: to, back: less(full.back, false), near: less(full.near), towers: full.towers.map((o) => ({ ...o, ...Object.fromEntries(["dark", "some", "all", "ruin"].map((p) => [p, less(o[p])])), edge: o.edge.map((q, i) => (i < 2 ? Math.floor(q * k) : Math.ceil(q * k) + 1)) })), folk: full.folk.map((f) => ({ ...f, a: less(f.a), b: less(f.b) })) }; })();
    ({ res, back, near, towers, folk } = v); const a = Math.round(w * res), b = Math.round(h * res); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } paintSmall();
  }
  const shakeOf = (o) => (o.on && cough > 0 && !reduced ? Math.sin(t * 60) * cough * 3 : 0);
  function step(dt) {
    if (full && sharp.pace(dt)) fit(); bits.step(dt); aim += (aimTo - aim) * Math.min(1, dt * (reduced ? 99 : 20)); kick = Math.max(0, kick - dt * 4.2); tap = Math.max(0, tap - dt * 9); cough = Math.max(0, cough - dt * 3); cheer = Math.max(0, cheer - dt); shake = Math.max(0, shake - dt * 1.6); gloom = Math.max(0, gloom - dt * 0.5); moodFor -= dt; if (moodFor < 0) mood = "calm";
    for (const s of state) { if (s.down) s.down += dt; if (s.rise) { s.rise += dt; if (s.rise > 1.4) s.rise = 0; } s.wave += dt; s.lit += ((s.want || 0) - s.lit) * Math.min(1, dt * 1.6); if (s.down > 0 && s.down < 1.5 && !reduced && rand() < dt * 60) { const i = state.indexOf(s); bits.puff({ x: sx(i) + (rand() - 0.5) * 60 * T, y: ground() - rand() * 12 * S, vx: (rand() - 0.5) * 70 * S, vy: -16 * S, r: 6 * S, grow: 40 * S, a: 0.24, life: 1.8, c: L.night ? [112, 98, 108] : [176, 156, 150] }); } if (s.down > 1.4 && !reduced && rand() < dt * 5) { const i = state.indexOf(s); bits.puff({ x: sx(i) + (rand() - 0.5) * 22 * T, y: ground() - 26 * T, vx: 7 * S, vy: -26 * S, r: 4 * S, grow: 13 * S, a: 0.24, life: 2.6, c: L.night ? [74, 66, 80] : [130, 118, 124] }); } }
    for (const r of rings) r.age += dt; rings = rings.filter((r) => r.age < r.life); for (const r of ribbons) r.age += dt; ribbons = ribbons.filter((r) => r.age < 0.75);
    for (const s of shots.slice()) { s.age += dt; if (s.age >= s.life) { shots.splice(shots.indexOf(s), 1); const [x, y] = s.where(); falls.delete(s.o.id); if (!reduced) ribbons.push({ x0: s.x0, y0: s.y0, x, y, age: 0 }); s.then(); hit(s.f, x, y, s.o.text, s.fs); } }
    if (ended) { ended.t += dt; if (!reduced && ended.t > 0.3) { const due = Math.min(ended.count, Math.floor((ended.t - 0.3) * Math.max(9, ended.count / 1.8))); while (ended.sent < due) lanterns.push(lantern(ended.sent++)); } dawn = Math.min(1, dawn + dt * 0.3); for (const l of lanterns) { l.age += dt; /* up, and then it hangs over the town */ l.y -= Math.min(l.v * Math.min(1, l.age), (l.y - l.stay) * 0.9) * dt; l.x += Math.sin(t * 0.7 + l.at) * 7 * dt; } }
  }

  /* ---- drawing ---- */
  /* A tower's picture is as many points as it covers, so it is laid on whole points. */
  const whole = (img, x, y, b) => { if (shake > 0) { g.drawImage(img, x, y, TOWER_W * T, TOWER_H * T); return; } g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, b[0], b[1], b[2], b[3], Math.round(x * res) + b[0], Math.round(y * res) + b[1], b[2], b[3]); g.setTransform(res, 0, 0, res, 0, 0); };
  function tower(i) {
    const s = state[i], o = towers[i], x = sx(i) - (TOWER_W / 2) * T, y = ground() - (TOWER_H - 8) * T, tw = TOWER_W * T, th = TOWER_H * T;
    if (!s.up) {
      const a = s.down, fall = 1.25;
      if (a < fall) { const p = (a / fall) ** 1.8, lean = (i % 2 ? 1 : -1) * p * 0.1; g.save(); g.beginPath(); g.rect(x - 40 * T, 0, tw + 80 * T, ground() + 3 * S); g.clip(); g.translate(sx(i) + Math.sin(a * 46) * 1.4 * S * (1 - p), ground() + p * o.tall * T * 0.92); g.rotate(lean); g.drawImage(o.dark, -tw / 2, -(TOWER_H - 8) * T, tw, th); g.restore(); g.globalAlpha = clamp((a - 0.5) * 2); g.drawImage(o.ruin, x, y, tw, th); g.globalAlpha = 1; }
      else { whole(o.ruin, x, y, o.edge); const q = 0.5 + 0.2 * Math.sin(t * 3 + i), r = 26 * T, gr = g.createRadialGradient(sx(i), ground() - 9 * T, 0, sx(i), ground() - 9 * T, r); gr.addColorStop(0, `rgba(255,130,60,${reduced ? 0.4 : q * 0.7})`); gr.addColorStop(1, "rgba(255,90,40,0)"); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.fillRect(sx(i) - r, ground() - 9 * T - r, r * 2, r * 2); g.globalCompositeOperation = "source-over"; }
      return;
    }
    /* A part of its height, counted from the foot, point for point. */
    const cut = (img, from, to, a = 1) => { const line = (p) => Math.round(Math.max(0, Math.min(1, 1 - (8 + p * o.tall * 1.1) / TOWER_H)) * img.height), y1 = to >= 1 ? 0 : line(to), y2 = from <= 0 ? img.height : line(from); if (y2 <= y1) return; g.globalAlpha = a; if (shake > 0) g.drawImage(img, 0, y1, img.width, y2 - y1, x, y + (y1 / img.height) * th, tw, ((y2 - y1) / img.height) * th); else { const [bx, by, bw, bh] = o.edge, a1 = Math.max(y1, by), a2 = Math.min(y2, by + bh); if (a2 > a1) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, bx, a1, bw, a2 - a1, Math.round(x * res) + bx, Math.round(y * res) + a1, bw, a2 - a1); } g.setTransform(res, 0, 0, res, 0, 0); } g.globalAlpha = 1; };
    if (s.rise) { const p = ease(s.rise / 1.3); cut(o.dark, 0, p); g.strokeStyle = "#d9b26a"; g.lineWidth = 1.4; const yy = ground() - p * o.tall * T; g.beginPath(); for (let q = 0; q < 4; q++) { g.moveTo(sx(i) - 30 * T, yy + q * 9 * T); g.lineTo(sx(i) + 30 * T, yy + q * 9 * T); } for (const d of [-30, -10, 10, 30]) { g.moveTo(sx(i) + d * T, yy - 5 * T); g.lineTo(sx(i) + d * T, yy + 30 * T); } g.stroke(); return; }
    if (s.lit > 0.97) whole(o.all, x, y, o.edge); else if (s.lit > 0.03) { cut(o.some, s.lit, 1); cut(o.all, 0, s.lit); } else whole(o.some, x, y, o.edge);
    if (gloom > 0) { g.globalAlpha = Math.min(1, gloom * 1.6) * 0.86; whole(o.dark, x, y, o.edge); g.globalAlpha = 1; }
    if (s.wave < 1.5) { const p = s.wave / 0.75; if (s.wave < 0) { g.drawImage(o.dark, x, y, tw, th); } else { const a = clamp((1.5 - s.wave) / 0.6); cut(o.all, 0, p, a); } }
  }
  /* A round glow, kept as a picture for each color and size. */
  const halos = new Map();
  function halo(c, a, r) { const id = `${c}|${a}|${r}|${res}`; let p = halos.get(id); if (!p) { p = canvas(r * 2 * res, r * 2 * res); const m = p.width / 2, q = p.getContext("2d"), gr = q.createRadialGradient(m, m, m * 0.14, m, m, m); gr.addColorStop(0, css(rgb(c), a)); gr.addColorStop(1, css(rgb(c), 0)); q.fillStyle = gr; q.fillRect(0, 0, m * 2, m * 2); halos.set(id, p); } return p; }
  /* The flying shape of each kind: its trail first, then its body. */
  function trail(f, o, q) {
    const lx = o.dx, ly = o.dy, nx = -ly, ny = lx, k = f.k, long = (f.kind === "ice" ? 250 : f.kind === "stone" ? 190 : 170) * S * Math.min(1, 0.45 + (o.y / h) * 1.9), wob = reduced ? 0 : 1, half = q * (f.kind === "ice" ? 0.7 : 1.02), night = L.night;
    if (night) g.globalCompositeOperation = "lighter";
    for (const [len, wide, c, a] of [[1, 1, k.far, night ? 0.5 : 0.62], [0.72, 0.66, k.mid, night ? 0.55 : 0.8], [0.4, 0.36, k.core, 0.75]].filter((_, i) => i !== 1 || (w >= 600 && !spare))) {
      const e = long * len, tx = o.x - lx * e, ty = o.y - ly * e, s = Math.sin(t * 13 + f.seed) * 5 * S * wob * len, gr = g.createLinearGradient(o.x, o.y, tx, ty); gr.addColorStop(0, css(rgb(c), a)); gr.addColorStop(1, css(rgb(c), 0)); g.fillStyle = gr; g.beginPath();
      g.moveTo(o.x + nx * half * wide, o.y + ny * half * wide); g.quadraticCurveTo(o.x - lx * e * 0.5 + nx * (half * wide * 0.7 + s), o.y - ly * e * 0.5 + ny * (half * wide * 0.7 + s), tx + nx * s, ty + ny * s); g.quadraticCurveTo(o.x - lx * e * 0.5 - nx * (half * wide * 0.7 - s), o.y - ly * e * 0.5 - ny * (half * wide * 0.7 - s), o.x - nx * half * wide, o.y - ny * half * wide); g.arc(o.x, o.y, half * wide, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); g.fill();
    }
    const gl = sizeOf(f) * 2.7; many(); put(halo(k.glow, night ? 0.5 : 0.4, gl), o.x - gl, o.y - gl); base(); g.globalCompositeOperation = "source-over";
  }
  function fallen(f, o, dt) {
    const q = sizeOf(f), k = f.k, grow = ease((t - f.born) / 0.25); f.hurt = Math.max(0, f.hurt - dt * 6); if (!reduced) f.rot += f.spin * dt; trail(f, o, q * grow);
    if (!reduced && rand() < dt * (f.kind === "stone" ? 20 : 26)) { const off = (rand() - 0.5) * q * 1.6; if (f.kind === "stone") bits.puff({ x: o.x - o.dx * q + off, y: o.y - o.dy * q, vx: -o.dx * 10, vy: -8, r: q * 0.4, grow: 15 * S, a: 0.2, life: 1, c: [90, 76, 82] }); else bits.spark({ x: o.x + off, y: o.y - o.dy * q, vx: -o.dx * 40 + off, vy: -o.dy * 30, c: f.kind === "ice" ? "#e2f6ff" : k.mid, w: f.kind === "ice" ? 1.5 : 1.9, life: 0.5 + rand() * 0.5, g: f.kind === "ice" ? 0.05 : -0.1, drag: 1, tail: f.kind === "ice" ? 0.004 : 0.03, swirl: f.kind === "copper" ? 5 : 0 }); }
    g.save(); g.translate(o.x + (f.hurt ? Math.sin(t * 90) * f.hurt * 2 * S : 0), o.y); g.scale(grow, grow);
    if (f.kind === "ember") { g.fillStyle = k.far; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); g.fillStyle = k.mid; g.beginPath(); g.arc(o.dx * q * 0.14, o.dy * q * 0.14, q * 0.8, 0, TAU); g.fill(); g.fillStyle = k.core; g.beginPath(); g.arc(o.dx * q * 0.26, o.dy * q * 0.26, q * (0.46 + 0.2 * o.done), 0, TAU); g.fill(); }
    else if (f.kind === "copper") { g.save(); g.rotate(Math.atan2(o.dy, o.dx)); g.fillStyle = k.far; g.beginPath(); g.moveTo(q * 1.15, 0); g.bezierCurveTo(q * 0.7, q * 1.25, -q * 0.9, q * 0.9, -q * 1.7, 0); g.bezierCurveTo(-q * 0.9, -q * 0.9, q * 0.7, -q * 1.25, q * 1.15, 0); g.fill(); g.fillStyle = k.mid; g.beginPath(); g.ellipse(q * 0.2, 0, q * 0.82, q * 0.62, 0, 0, TAU); g.fill(); g.fillStyle = k.core; g.beginPath(); g.ellipse(q * 0.36, -q * 0.1, q * (0.36 + 0.2 * o.done), q * 0.32, 0, 0, TAU); g.fill(); g.restore(); drawCracks(g, f.cracks, q * 0.8, f.rot * 0.2, "#eafff2", 1.2); }
    else if (f.kind === "ice") { drawStone(g, f.stone, q * 1.12, f.rot, "#bfe6fb", { low: 0.5, high: 1.3, pits: false }); drawCracks(g, f.cracks, q * 1.05, f.rot, "#ffffff", 1.3); }
    else { drawStone(g, f.stone, q * 1.1, f.rot, "#7b5f54", { low: 0.34, high: 1.06, warm: [1.1, 0.95, 0.9] }); const s = 0.6 + 0.4 * Math.sin(t * 5 + f.seed); drawCracks(g, [[[-0.7, -0.2], [-0.3, 0.05], [0.1, -0.12], [0.55, 0.2]], [[0.05, -0.1], [0.12, 0.35], [-0.1, 0.72]], ...f.cracks], q * 1.05, f.rot, css(mix("#ff6a34", "#ffd08a", s)), 1.9); }
    g.restore();
  }
  function launcher() {
    const x = px(), y = py(), u = S, back2 = ease(kick) * 9 * u;
    g.save(); g.translate(x, y); /* the arms that hold it */ g.fillStyle = css(L.paint("#4d5064")); poly(g, [[-13 * u, 40 * u], [-7 * u, -4 * u], [7 * u, -4 * u], [13 * u, 40 * u]]); g.fill();
    g.rotate(aim); g.translate(0, back2); const brass = mix(L.paint("#e0a844"), "#e0a844", 0.45), dark = mix(L.paint("#8c5f26"), "#8c5f26", 0.4), hi = mix(L.paint("#f8dc98"), "#f8dc98", 0.5);
    g.fillStyle = css(dark); g.beginPath(); g.roundRect(-10 * u, -6 * u, 20 * u, 20 * u, 6 * u); g.fill();
    const gr = g.createLinearGradient(-9 * u, 0, 9 * u, 0); gr.addColorStop(0, css(hi)); gr.addColorStop(0.35, css(brass)); gr.addColorStop(1, css(dark)); g.fillStyle = gr; poly(g, [[-9 * u, 4 * u], [-6.6 * u, -52 * u], [6.6 * u, -52 * u], [9 * u, 4 * u]]); g.fill(); g.fillStyle = css(hi); g.beginPath(); g.roundRect(-8.6 * u, -57 * u, 17.2 * u, 7 * u, 2 * u); g.fill(); g.fillStyle = "#15131c"; g.beginPath(); g.ellipse(0, -57 * u, 6 * u, 1.8 * u, 0, 0, TAU); g.fill();
    /* Five rings that fill as the word is typed. */
    for (let i = 0; i < 5; i++) { const on = clamp(charge * 5 - i), yy = -8 * u - i * 9 * u, ww = (9.4 - i * 0.5) * u; g.fillStyle = css(mix(dark, "#fff0b8", on)); g.beginPath(); g.roundRect(-ww, yy, ww * 2, 4 * u, 2 * u); g.fill(); if (on > 0.05) { g.globalCompositeOperation = "lighter"; g.globalAlpha = on * 0.5; const q = g.createRadialGradient(0, yy + 2 * u, 0, 0, yy + 2 * u, 20 * u); q.addColorStop(0, "rgba(255,190,90,.8)"); q.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = q; g.fillRect(-20 * u, yy - 18 * u, 40 * u, 40 * u); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; } }
    if (kick > 0.55 && !reduced) { const a = (kick - 0.55) / 0.45; g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(0, -62 * u, 0, 0, -62 * u, 24 * u); q.addColorStop(0, `rgba(255,236,170,${a * 0.8})`); q.addColorStop(1, "rgba(255,160,70,0)"); g.fillStyle = q; g.fillRect(-26 * u, -88 * u, 52 * u, 52 * u); g.globalCompositeOperation = "source-over"; }
    g.restore();
    const f = who.get(mood, 70 * u * first) || who.get("calm", 70 * u * first); if (!f) return; const fine = res / first; /* kept from when the stage was finer */
    const bob = (reduced ? 0 : Math.sin(t * 1.7) * 0.5 + tap * 1.7 + kick * 3.4) * u, lean = reduced ? 0 : tap * 0.03 * tapSide + aim * 0.05, hop = ended && ended.won && !reduced ? Math.abs(Math.sin(t * 6)) * 5 * u : 0;
    const tilt = Math.round(lean / 0.012) * 0.012, o = who.whole(f, `${L.night}|${u}|${res}|${tilt.toFixed(3)}`, (q) => { q.scale(fine, fine); q.translate(f.fx, f.fy); q.rotate(tilt); q.translate(-f.fx, -f.fy); const put = (im, dx, dy, a) => { q.globalAlpha = a; q.drawImage(im, dx * u * first, dy * u * first); }; put(f.rim, 1.5, -0.8, L.night ? 0.85 : 0.6); put(f.cool, -1.4, -0.6, 0.6); put(f.pic, 0, 0, 1); }); many(); put(o.pic, x + (o.x - f.fx * fine) / res, h - (BANK + 21) * S + bob - hop + (o.y - f.fy * fine) / res); base();
  }
  /* Beams from the ground: one on the word being typed, and others that join
     as a streak grows. */
  function beam(x0, y0, x1, y1, wide, a, c = [255, 236, 190]) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, css(c, a)); gr.addColorStop(0.75, css(c, a * 0.42)); gr.addColorStop(1, css(c, 0)); g.fillStyle = gr; poly(g, [[x0 + nx * 2, y0 + ny * 2], [x1 + nx * wide, y1 + ny * wide], [x1 - nx * wide, y1 - ny * wide], [x0 - nx * 2, y0 - ny * 2]]); g.fill(); }
  function weather() {
    if (reduced || (L.weather !== "rain" && L.weather !== "snow")) return; const rain = L.weather === "rain", n = Math.min(110, Math.round(w / (rain ? 9 : 7))) >> (spare ? 1 : 0); if (rain) many(); else g.fillStyle = "rgba(246,250,255,.85)", g.beginPath();
    for (let i = 0; i < n; i++) { const a = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1, b = Math.abs(Math.sin(i * 311.7) * 24634.6) % 1, y = ((a + t * (rain ? 1.15 + b * 0.6 : 0.05 + b * 0.06)) % 1.04) * h, x = ((((Math.abs(Math.sin(i * 74.7) * 9631.3) % 1 + (rain ? -t * 0.1 : Math.sin(t * 0.6 + i) * 0.014 + t * 0.01)) % 1.04) + 1.04) % 1.04) * w; if (rain) put(drop, x - 4, y - 2); else { const r = 0.8 + b * 1.9; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } }
    if (rain) { for (let i = 0; i < 16; i++) { const p = (t * 1.7 + i * 0.37) % 1, x = ((i * 0.618 + Math.floor(t * 1.7 + i * 0.37) * 0.31) % 1) * w, y = h - (6 + ((i * 7) % 26)) * S; put(drips[Math.floor(p * 12)], x - 7 * S - 2, y - 2 * S - 2); } base(); } else g.fill();
  }
  /* The two trams and a ring of rain at each size, kept as pictures. */
  const trams = [], drips = [];
  function paintTram(dir, lane) { const u = S, lampOn = L.lamps, k = canvas(104 * u * res, 24 * u * res), c = k.getContext("2d"); c.scale(res, res); c.translate(dir > 0 ? 3 * u : 101 * u, 21 * u); c.scale(dir * u, u); c.fillStyle = css(L.paint(lane ? "#d8a83e" : "#c4473a", 0.1)); for (const q of [0, 33]) { c.beginPath(); c.roundRect(q, -13, 31, 12, 3); c.fill(); } c.fillStyle = css(L.paint("#f1e6cc", 0.1)); c.fillRect(1, -4.6, 62, 1.4); c.fillStyle = `rgba(255,232,170,${0.35 + 0.6 * lampOn})`; for (let i = 0; i < 5; i++) { c.fillRect(3 + i * 5.6, -11, 4.2, 5); c.fillRect(36 + i * 5.6, -11, 4.2, 5); } c.strokeStyle = css(L.paint("#4a4860")); c.lineWidth = 1; c.beginPath(); c.moveTo(14, -13); c.lineTo(18, -19); c.lineTo(23, -19); c.stroke(); if (lampOn > 0.5) { const q = c.createLinearGradient(64, 0, 96, 0); q.addColorStop(0, "rgba(255,240,190,.5)"); q.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = q; poly(c, [[64, -8], [98, -14], [98, 0], [64, -4]]); c.fill(); } return k; }
  function paintSmall() { trams[0] = paintTram(1, 0); trams[1] = paintTram(-1, 5); for (let i = 0; i < 12; i++) { const p = (i + 0.5) / 12, c = canvas((14 * S + 4) * res, (4 * S + 4) * res), q = c.getContext("2d"); q.scale(res, res); q.lineWidth = 1.1; q.strokeStyle = "rgba(220,236,246,.4)"; q.beginPath(); q.ellipse(7 * S + 2, 2 * S + 2, p * 7 * S, p * 2 * S, 0, 0, TAU); q.stroke(); drips[i] = c; } rainDrop(); }
  function tram(dir, lane, off) { const span = w + 420 * S, x = (((t * 26 * S * dir + off * span) % span) + span) % span - 210 * S, y = h - (DECK + 3 + lane) * S; many(); put(trams[lane ? 1 : 0], x - (dir > 0 ? 3 : 101) * S, y - 21 * S); base(); }
  /* On a narrow stage the houses hide the river but for the middle. */
  const FLEET = [{ kind: "sail", x: -30, y: -84, s: 0.6, k: "#c9563c", go: 5 }, { kind: "trawler", x: 260, y: -78, s: 0.62, flip: true, go: -7 }, { kind: "sail", x: 470, y: -88, s: 0.54, k: "#e2b94e", go: 4 }, { kind: "row", x: -330, y: -76, s: 0.62 }], boats = afloat(FLEET), boat = afloat(FLEET.slice(0, 1));
  function alive() {
    tram(1, 0, 0.1); tram(-1, 5, 0.62);
    g.save(); g.translate(w / 2, h); g.scale(S, S); (w < 600 ? boat : boats)(g, { t, reduced, half: W / 2, L, k: () => (c) => css(L.paint(c, 0.1)) }); g.restore();
    /* The river's glints. */
    g.strokeStyle = css(mix(L.sky[2], "#ffffff", 0.45), 0.4); g.lineWidth = 1.2 * S; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < Math.min(44, w / 30); i++) { const p = ((i * 0.618) % 1) ** 1.3, y = h - (WATER - 5 - p * 64) * S, x = ((i * 0.377) % 1) * w + Math.sin((reduced ? 0 : t) * 0.6 + i) * 7, l = (3 + p * 11) * S * (0.6 + 0.4 * Math.sin((reduced ? 0 : t) * 1.5 + i * 2)); g.moveTo(x - l, y); g.lineTo(x + l, y); } g.stroke();
    if (L.hour === "dawn" || L.hour === "dusk" && L.weather === "clear") { g.save(); g.translate(w / 2, h); g.scale(S, S); gulls(g, { t, reduced, L, half: W / 2, k: () => () => css(L.night ? [226, 200, 216] : [70, 70, 100], 0.9) }, [[0, -300, 15], [40, -312, 15], [420, -340, 12], [900, -286, 17]]); g.restore(); }
  }
  function people() { many(); for (const f of folk) { const up = cheer > 0 && !reduced ? Math.sin(t * 9 + f.at) > -0.3 : cheer > 0, hop = up && !reduced ? Math.abs(Math.sin(t * 7 + f.at)) * 3 * S : 0, x = f.x + (reduced ? 0 : Math.sin(t * 0.13 + f.at) * f.go * 4 * S); put(up ? f.b : f.a, x - f.s * 0.55, f.y - f.s * 1.55 - hop); } base(); }

  /* A kept picture is laid down point for point, which is much the cheapest. */
  /* Small kept pictures, laid the same way: many() stands the canvas on its own
     points, each is put there, and base() goes back to the stage's measure. */
  let jx = 0, jy = 0; const base = () => g.setTransform(res, 0, 0, res, jx * res, jy * res), many = () => g.setTransform(1, 0, 0, 1, 0, 0);
  const put = (img, x, y) => (res < 1.5 ? g.drawImage(img, (x + jx) * res, (y + jy) * res) : g.drawImage(img, Math.round((x + jx) * res), Math.round((y + jy) * res)));
  const kept = (img, up = 0) => { if (shake > 0) { g.drawImage(img, 0, 0, w, h); return; } const y = up ? Math.max(0, Math.floor((h - up * S) * res)) : 0; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, 0, y, img.width, img.height - y, 0, y, img.width, img.height - y); g.setTransform(res, 0, 0, res, 0, 0); };

  function paint(dt, { words = [], standing = null, title = "", titleA = 0, fs = 18, streak = 0 } = {}) {
    g.setTransform(res, 0, 0, res, 0, 0); const j = shake > 0 ? shake * 3 * S : 0; jx = j ? Math.sin(t * 38) * j * 0.6 : 0; jy = j ? Math.sin(t * 31) * j : 0; if (j) base();
    kept(back); alive(); kept(near, 235); for (let i = 0; i < n; i++) tower(i); people(); launcher();
    const steady = []; for (const o of words) { const f = wordOf(o); if (o.p < 0.42 || spare) continue; steady.push({ x: o.x, y: o.y, r: 104 * S, c: rgb(f.k.glow), k: (o.p - 0.4) * 0.6 * (f.kind === "stone" ? 1.3 : 1) }); } for (const l of lanterns) if (steady.length < 9 && l.age < 2) steady.push({ x: l.x, y: l.y, r: 90 * S, c: [255, 180, 90], k: 0.2 });
    if (spare < 3) glow.draw(g, dt, steady);
    if (gloom > 0) { g.fillStyle = `rgba(16,8,20,${Math.min(1, gloom * 1.5) * 0.3})`; g.fillRect(-9, -9, w + 18, h + 18); }
    if (dawn > 0) { const q = g.createLinearGradient(0, 0, 0, h); const c = ended && ended.won ? [255, 196, 130] : [120, 130, 190]; q.addColorStop(0, css(c, 0.03 * dawn)); q.addColorStop(1, css(c, (ended && ended.won ? 0.26 : 0.16) * dawn)); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    bits.under(g);
    const target = words.find((o) => o.on); if (L.night) g.globalCompositeOperation = "lighter";
    if (target && !ended) { const m = 58 * S; beam(px() + Math.sin(aim) * m, py() - Math.cos(aim) * m, target.x, target.y, sizeOf(wordOf(target)) * 1.7, 0.12 + 0.26 * target.done); }
    if (streak >= 5 && !ended) { const many = Math.min(spare || w < 600 ? 2 : 6, streak >= 20 ? 6 : streak >= 10 ? 4 : 2); for (let q = 0; q < many; q++) { const i = [1, 4, 0, 5, 2, 3][q]; if (!state[i].up) continue; const a = reduced ? (i - 2.5) * 0.16 : Math.sin(t * 0.5 + i * 1.3) * 0.36, y0 = topOf(i) + 4 * T, l = h * (w < 600 ? 0.44 : 0.62); beam(sx(i), y0, sx(i) + Math.sin(a) * l, y0 - Math.cos(a) * l, (w < 600 ? 26 : 34) * S, L.night ? 0.13 : 0.2, i % 2 ? [190, 220, 255] : [255, 226, 176]); } }
    /* The smoke a shot leaves hangs where it went. */
    for (const r of ribbons) { const a = 1 - r.age / 0.75; const gr = g.createLinearGradient(r.x0, r.y0, r.x, r.y); gr.addColorStop(0, `rgba(255,226,180,${a * 0.12})`); gr.addColorStop(1, `rgba(255,226,180,${a * 0.42})`); g.strokeStyle = gr; g.lineWidth = (1.5 + r.age * 9) * S; g.lineCap = "round"; g.beginPath(); g.moveTo(r.x0, r.y0); g.lineTo(r.x, r.y); g.stroke(); }
    g.globalCompositeOperation = "source-over";
    for (const o of words) fallen(wordOf(o), o, dt); for (const s of shots) { const [x, y] = s.where(), p = s.age / s.life, q = p * p * 0.6 + p * 0.4, X = s.x0 + (x - s.x0) * q, Y = s.y0 + (y - s.y0) * q, b = Math.max(0, q - 0.3), gr = g.createLinearGradient(s.x0 + (x - s.x0) * b, s.y0 + (y - s.y0) * b, X, Y); gr.addColorStop(0, "rgba(255,170,80,0)"); gr.addColorStop(1, "rgba(255,240,196,1)"); g.strokeStyle = gr; g.lineWidth = 4.4 * S; g.lineCap = "round"; g.beginPath(); g.moveTo(s.x0 + (x - s.x0) * b, s.y0 + (y - s.y0) * b); g.lineTo(X, Y); g.stroke(); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(X, Y, 3.8 * S, 0, TAU); g.fill(); }
    for (const r of rings) { const p = r.age / r.life; g.strokeStyle = css(rgb(r.c), (1 - p) * (r.still ? 0.9 : 0.55)); g.lineWidth = (r.still ? 3 : 4 * (1 - p) + 0.6) * S; g.beginPath(); g.arc(r.x, r.y, r.still ? r.r : r.r + (r.to - r.r) * ease(p), 0, TAU); g.stroke(); }
    bits.over(g, { add: L.night, font: look.font, fs }); weather();
    for (const l of lanterns) { const a = Math.min(1, l.age * 2), q = l.s, R = 24 * q; if (a <= 0) continue; g.globalAlpha = a; g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, R); gr.addColorStop(0, "rgba(255,170,80,.42)"); gr.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = gr; g.fillRect(l.x - R, l.y - R, R * 2, R * 2); g.globalCompositeOperation = "source-over"; g.fillStyle = l.c; g.beginPath(); g.moveTo(l.x - 6.4 * q, l.y - 7 * q); g.quadraticCurveTo(l.x, l.y - 14 * q, l.x + 6.4 * q, l.y - 7 * q); g.lineTo(l.x + 4.4 * q, l.y + 7 * q); g.lineTo(l.x - 4.4 * q, l.y + 7 * q); g.closePath(); g.fill(); g.fillStyle = "#fff0c0"; g.beginPath(); g.ellipse(l.x, l.y + 2 * q, 2.6 * q, 4 * q, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
    for (const pass of [false, true]) for (const o of words) if (!!o.on === pass) plate(g, o.box, o.text, o.typed, o.on || o.shot, look, { fs, faint: o.spent, shake: shakeOf(o) });
    if (titleA > 0 && title) { const k = Math.round(fs * 1.25); g.globalAlpha = titleA; g.font = `600 ${k}px ${look.font}`; g.textAlign = "center"; g.textBaseline = "middle"; const tw = g.measureText(title).width; g.fillStyle = "rgba(12,14,28,.72)"; g.beginPath(); g.roundRect(w / 2 - tw / 2 - 18, h * 0.36 - k, tw + 36, k * 2, k); g.fill(); g.fillStyle = "#fff3d6"; g.fillText(title, w / 2, h * 0.36 + 1); g.textAlign = "left"; g.globalAlpha = 1; }
  }
  return api;
}
