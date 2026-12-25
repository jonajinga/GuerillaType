/* The village over the welcome's words: which hour it is, which windows are
   lit, and the rockets: one at a line's end, and in the room Play a game,
   where it is night throughout, one for each word. It draws with the site's
   own scenery (games/scenery/) and runs in a worker
   (welcome-scene-worker.js). The page only says what has happened.

   One evening goes by with each line. On a light page it runs from late
   afternoon to sunset, dusk, and night. On a dark page it begins at dusk,
   with two windows' worth of light, so that the picture is never a bright
   band and the typing still lights the village. Within a line it never goes
   back, so that a letter taken back and typed again blinks nothing.

   Each hour is painted twice, with its lamps and without. A word finished
   lays one more window's part of the lit painting over the dark one.

   STILL (motion off) and PAUSED are stills: the picture changes only when
   the hour does, at once, with the windows of the words so far; nothing
   drifts and no rocket goes up. */
import { createScenery } from "../games/scenery/engine.js";
import village from "../games/scenery/places/village.js";
import { mulberry32 } from "../util/rng.js";

const HOURS = [
  { name: "day", moon: [0.2, 0.22], sky: ["#5b8fc4", "#b9c4d4", "#ffd7a0"], haze: "#c3bcc4", on: [1, 0.94, 0.88], stars: 0 },
  { name: "dawn", moon: [0.18, 0.36], sky: ["#3c508c", "#a8749c", "#ffa873"], haze: "#9c84a2", on: [0.82, 0.7, 0.74], stars: 0 },
  { name: "dusk", moon: [0.22, 0.18], sky: ["#141f4b", "#4c4a8c", "#d07f86"], haze: "#5a5288", on: [0.5, 0.45, 0.66], stars: 0.35 },
  { name: "night", moon: [0.2, 0.17], sky: ["#060b1c", "#101a3a", "#283463"], haze: "#22305c", on: [0.3, 0.35, 0.56], stars: 1 },
];
const NIGHT = 3, LIT_AT_DUSK = 2;
/* Where the village's chalets stand (places/village.js): x, y, width, height. */
const CHALETS = [[-250, -34, 104, 78], [-420, -44, 92, 70], [-590, -42, 108, 82], [84, -14, 98, 78], [204, -10, 84, 66], [342, -14, 110, 84], [500, -16, 92, 74], [760, -22, 108, 80], [-830, -44, 96, 76], [920, -24, 92, 72], [-1160, -42, 104, 80]];
const ground = (x) => -58 - 8 * Math.sin(x / 170 + 1);
const TAU = Math.PI * 2;
/* The village's cable (places/village.js, cableCar) stops at a place in the
   sky, 330 across and 262 up. Here it goes on from there at the slope it
   has, 244 up for every 760 across, and out of the picture. */
const CABLE = 1;
function cable(g, e) {
  g.strokeStyle = e.k(0, -160)("#39404f"); g.lineWidth = 1;
  g.beginPath(); g.moveTo(330, -262); g.lineTo(3370, -1238); g.stroke();
}

export function createPlace({ out, fx, canvas, ready }) {
  let w = 0, h = 0, ratio = 1, z = 1, vw = 0, vh = 0, sig = "", lands = [], groups = [];
  let share = 0, step = 0, words = 0, total = 13, done = false, night = false;
  let dark = false, still = false, paused = false, seen = true, told = false;
  /* The clock begins with the sled halfway down its slope, as it is in the still pictures. */
  let t = 5.9, last = 0, timer = 0, dirty = true, glows = [], fading = [], cross = null, lastKey = -1e9, gen = 0, slow = false, cost = 6, frames = 0;
  const comp = out.getContext("2d"), fg = fx.getContext("2d"), ground2 = canvas(), snap = canvas(), tmp = canvas();
  const now = () => performance.now();
  const raf = (f) => (self.requestAnimationFrame ? self.requestAnimationFrame(f) : setTimeout(() => f(now()), 16));
  const calm = () => still || paused;
  /* The last picture, with every lamp lit. */
  const full = () => done || night;
  const stepAt = () => (dark ? (share >= 0.5 ? NIGHT : 2) : share >= 0.62 ? 2 : share >= 0.3 ? 1 : 0);
  /* How many of the groups of lights are lit. */
  const lit = () => words + (dark ? LIT_AT_DUSK : 0);

  function measure() {
    /* The painter draws a small stage small, so it is given a smaller stage
       than the box, and the picture is drawn up to size. */
    z = Math.max(0.55, Math.min(1.12, h / (w < 700 ? 500 : 540))) / 0.5; vw = w / z; vh = h / z;
    lands = [];
    out.width = Math.round(w * ratio); out.height = Math.round(h * ratio);
    ground2.width = out.width; ground2.height = out.height;
    group();
  }

  /* What each word lights, from the middle of the picture outward. */
  function group() {
    if (!vw) return;
    const many = total + (dark ? LIT_AT_DUSK : 0), half = vw - 6, shows = (x, m = 0) => Math.abs(x) < half + m;
    const lamps = [-236, 214, -660, 640].filter((x) => shows(x)).map((x) => ({ p: 3, x, y: ground(x) - 90, rx: 62, ry: 70, o: Math.abs(x) * 0.6 }));
    const strings = [[-660, -236], [-236, 214], [214, 640]].flatMap(([a, b]) => {
      const part = (b - a) / 3;
      return [0, 1, 2].map((i) => { const x = a + part * (i + 0.5), q = (i + 0.5) / 3; return { p: 3, x, y: ground(a) * (1 - q) + ground(b) * q - 78 + 24 * 4 * q * (1 - q), rx: part * 0.62, ry: 24, o: Math.abs(x) + 130 }; });
    }).filter((s) => shows(s.x));
    const houses = CHALETS.filter(([x, , cw]) => shows(x + cw / 2, 30)), church = { p: 1, x: 176, y: -80, rx: 80, ry: 100, o: 300 };
    let units = [...houses.map(([x, y, cw, ch]) => ({ p: 2, x: x + cw / 2, y: y - ch * 0.62, rx: cw * 0.78, ry: ch * 0.95, o: Math.abs(x + cw / 2) })), ...lamps, ...strings, church];
    /* A phone sees few houses, so each is lit a floor at a time. */
    if (units.length < many + 3) units = [...houses.flatMap(([x, y, cw, ch]) => {
      const m = x + cw / 2, o = Math.abs(m);
      return [{ p: 2, x: m, y: y - 14, rx: cw * 0.66, ry: 22, o }, { p: 2, x: m, y: y - ch * 0.62, rx: cw * 0.66, ry: ch * 0.3, o: o + 160 }, { p: 2, x: m, y: y - ch - cw * 0.22, rx: cw * 0.34, ry: cw * 0.3, o: o + 330 }];
    }), ...lamps, ...strings, church];
    units.sort((a, b) => a.o - b.o);
    groups = Array.from({ length: many }, (_, i) => units.slice(Math.floor((i * units.length) / many), Math.floor(((i + 1) * units.length) / many)));
  }

  /* One hour's painting, with its lamps lit or not. */
  function make(i, on) {
    const key = i * 2 + (on ? 1 : 0);
    if (lands[key]) return lands[key];
    const H = HOURS[i];
    const land = createScenery({
      ...village, moon: H.moon, hours: { [H.name]: { ...H, lamps: on ? (i ? 1 : 0.85) : 0 } },
      /* The planes do not drift, so that a light stays on its window. Only
         the last picture takes the rocket's light. */
      planes: village.planes.map((p, n) => ({ ...p, ...(n === CABLE && { live(g, e) { p.live(g, e); cable(g, e); } }), drift: 0, dark: i === NIGHT && on ? p.dark : true })),
      crowd: { ...village.crowd, deep: 26 },
    }, { w: vw, h: vh, dpr: Math.min(2, out.width / vw), hour: H.name, season: "winter", reduced: still, people: w < 700 ? 6 : 16 });
    land.applied = 0;
    land.air = canvas(); land.air.width = out.width; land.air.height = out.height;
    const g = land.air.getContext("2d"), k = out.width / vw; g.setTransform(k, 0, 0, k, 0, 0); land.sky(g);
    /* A spare of each dark painting, to put its lights out again. */
    if (!on) for (const pl of land.planes) { pl.spare = canvas(); pl.spare.width = pl.base.cv.width; pl.spare.height = pl.base.cv.height; pl.spare.getContext("2d").drawImage(pl.base.cv, 0, 0); }
    return (lands[key] = land);
  }

  /* Lay the lit painting's window over the dark one, soft at the edge. */
  function patch({ from, to, s }, alpha) {
    const pl = to.planes[s.p], src = from.planes[s.p].base.cv, k = src.width / (from.W + pl.base.pad * 2);
    const rx = s.rx * k, ry = s.ry * k, x = Math.floor((s.x + to.W / 2 + pl.base.pad) * k - rx), y = Math.floor((pl.base.top + s.y) * k - ry);
    tmp.width = Math.ceil(rx * 2); tmp.height = Math.ceil(ry * 2);
    const c = tmp.getContext("2d");
    c.drawImage(src, -x, -y);
    c.globalCompositeOperation = "destination-in";
    c.translate(tmp.width / 2, tmp.height / 2); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "#000"); g.addColorStop(0.72, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    const d = pl.base.cv.getContext("2d");
    d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = alpha; d.drawImage(tmp, x, y); d.restore();
  }
  function unlight(land) {
    for (const pl of land.planes) { const d = pl.base.cv.getContext("2d"); d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, pl.base.cv.width, pl.base.cv.height); d.drawImage(pl.spare, 0, 0); d.restore(); }
    land.applied = 0;
  }
  const allOut = () => { fading = []; for (let i = 0; i <= NIGHT; i++) if (lands[i * 2]) unlight(lands[i * 2]); };
  /* The hour's painting with the lights of the words so far; `soft` lets the
     newest come on over a few frames. */
  function catchUp(soft) {
    const to = make(step, false);
    if (to.applied >= lit()) return to;
    const from = make(step, true);
    for (let n = to.applied; n < lit(); n++) for (const s of groups[n] || []) {
      if (soft && n === lit() - 1) fading.push({ from, to, s, left: 5 }); else patch({ from, to, s }, 1);
    }
    to.applied = lit();
    return to;
  }

  /* One frame of the village, onto the canvas on the page. */
  function paint(dt) {
    const land = full() ? make(NIGHT, true) : catchUp(false);
    land.draw(ground2.getContext("2d"), t, dt, { glows, u: vh * 0.9, sharp: out.width / vw });
    let a = 1;
    if (cross) { a = Math.min(1, (now() - cross.at) / cross.ms); comp.drawImage(snap, 0, 0); }
    comp.globalAlpha = a; comp.drawImage(land.air, 0, 0); comp.drawImage(ground2, 0, 0); comp.globalAlpha = 1;
    if (a >= 1) cross = null;
  }
  /* Keep what is on screen, for the next hour to come in over. */
  function turn(ms) {
    cross = null;
    if (calm() || !seen) return;
    snap.width = out.width; snap.height = out.height; snap.getContext("2d").drawImage(out, 0, 0);
    cross = { at: now(), ms };
  }

  function loop() {
    timer = 0;
    if (!w || !seen) return;
    const moving = !calm(), n = now();
    if (!dirty && !moving) return;
    /* A key has just come in: this frame is left out. */
    if (moving && n - lastKey < 50 && !cross) return again();
    if (!dirty && n - last < (slow ? 50 : 33) - 4) return again();
    const dt = moving ? (last ? Math.min(0.06, (n - last) / 1000) : 0.033) : 0;
    last = n; t += dt;
    for (const f of fading) { f.left--; patch(f, f.left && moving ? 0.4 : 1); }
    fading = fading.filter((f) => f.left && moving);
    glows = glows.filter((v) => t - v.at < 1.9);
    dirty = false;
    const a = now();
    paint(dt);
    /* A device whose frames run long is given 20 a second and not 30. */
    cost += (now() - a - cost) * 0.1;
    if (!slow && ++frames > 20 && cost > 12) slow = true;
    if (moving) again();
  }
  function again() { if (!timer) timer = raf(loop); }
  const change = () => { dirty = true; again(); };

  /* ---- the rocket: a light that rises, and one soft burst of 36 sparks ---- */
  const SPOTS = [[0.66, 0.3], [0.3, 0.24], [0.54, 0.36]], COLORS = ["#ffcb52", "#ff9a6e", "#8fe0b4", "#a9c8ff"], RISE = 0.55, ALL = 1.6;
  /* The rockets of words typed fast wait their turn: APART is longer than a
     rise, and leaves no more than two bursts in any second. */
  const APART = 560;
  let up = [], count = 0, wait = 0, beat = 0, held = 0, turnAt = 0;
  function fire() {
    if (calm() || !seen || !w) return;
    const rand = mulberry32(17 + count * 31), spot = SPOTS[count % SPOTS.length];
    up.push({
      at: now(), x: spot[0] * w, y: spot[1] * h, r: Math.min(h * 0.3, w * 0.22), color: COLORS[count % COLORS.length], open: false,
      sparks: Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU + rand() * 0.14, v = (i % 2 ? 0.7 : 1) * (0.86 + rand() * 0.2); return [Math.cos(a) * v, Math.sin(a) * v]; }),
    });
    count++;
    if (!beat) beat = raf(fly);
  }
  function send() {
    clearTimeout(wait);
    if (!held) return;
    const left = turnAt - now();
    if (left <= 0) { held--; turnAt = now() + APART; fire(); }
    wait = setTimeout(send, Math.max(1, turnAt - now()));
  }
  function burst(b, age) {
    const far = 1 - (1 - Math.min(age / 0.85, 1)) ** 2.6, fade = Math.max(0, 1 - (age / 1.05) ** 2), fall = age * age * b.r * 0.22, wide = b.r * 1.3;
    const halo = fg.createRadialGradient(b.x, b.y, 0, b.x, b.y, wide);
    halo.addColorStop(0, `rgba(255,214,130,${0.28 * fade * Math.min(1, age / 0.12)})`); halo.addColorStop(1, "rgba(255,214,130,0)");
    fg.fillStyle = halo; fg.fillRect(b.x - wide, b.y - wide, wide * 2, wide * 2);
    fg.lineCap = "round"; fg.strokeStyle = b.color; fg.lineWidth = 1.6; fg.globalAlpha = 0.55 * fade; fg.beginPath();
    for (const [dx, dy] of b.sparks) { const x = b.x + dx * b.r * far, y = b.y + dy * b.r * far + fall; fg.moveTo(x - dx * b.r * 0.18 * far, y - dy * b.r * 0.18 * far); fg.lineTo(x, y); }
    fg.stroke();
    fg.fillStyle = "#fff6da"; fg.globalAlpha = Math.min(1, fade * 1.2); fg.beginPath();
    for (const [dx, dy] of b.sparks) { const x = b.x + dx * b.r * far, y = b.y + dy * b.r * far + fall; fg.moveTo(x + 1.7, y); fg.arc(x, y, 1.7, 0, TAU); }
    fg.fill(); fg.globalAlpha = 1;
  }
  function fly() {
    beat = 0;
    const k = fx.width / w, n = now();
    fg.setTransform(k, 0, 0, k, 0, 0); fg.clearRect(0, 0, w, h);
    up = up.filter((b) => n - b.at < ALL * 1000);
    for (const b of up) climb(b, (n - b.at) / 1000);
    if (up.length) beat = raf(fly);
  }
  function climb(b, age) {
    if (age < RISE) {
      const e = 1 - (1 - age / RISE) ** 2, y = h * 0.74 - (h * 0.74 - b.y) * e, x = b.x - (1 - e) * 12, tail = fg.createLinearGradient(x, y, x, y + 34);
      tail.addColorStop(0, "#ffe2a0"); tail.addColorStop(1, "rgba(255,210,130,0)");
      fg.fillStyle = tail; fg.fillRect(x - 1.5, y, 3, 34);
      fg.fillStyle = "#fff6da"; fg.beginPath(); fg.arc(x, y, 2.4, 0, TAU); fg.fill();
    } else {
      /* The village takes its light, as it does a shell's in the games. */
      if (!b.open) { b.open = true; if (full()) glows.push({ at: t, x: b.x / z, y: b.y / z, r: b.r / z, rgb: [255, 203, 82], k: 0.45 }); }
      burst(b, age - RISE);
    }
  }
  function wipe() { clearTimeout(wait); up = []; held = 0; glows = []; fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fx.width, fx.height); }

  /* The other hours are painted ahead, one at a time, between keys. */
  function ahead() {
    const mine = ++gen, todo = dark ? [[2, true], [3, false], [3, true]] : [[0, true], [1, false], [1, true], [2, false], [2, true], [3, true]];
    const next = () => {
      if (mine !== gen || !seen) return;
      if (now() - lastKey < 120) { setTimeout(next, 140); return; }
      const job = todo.shift();
      if (job) { make(...job); setTimeout(next, 40); }
    };
    setTimeout(next, 250);
  }

  /* All of it at a new size, or with motion on or off. */
  function build() {
    measure();
    const k = w < 700 ? 1 : ratio;
    fx.width = Math.round(w * k); fx.height = Math.round(h * k);
    cross = null; fading = []; wipe();
    last = 0; dirty = false; paint(0); ahead(); again();
    if (!told) { told = true; raf(() => ready()); }
  }

  return {
    size(nw, nh, dpr) {
      const s = [nw, nh, dpr].join();
      if (s === sig || !nw || !nh) return;
      sig = s; w = nw; h = nh; ratio = Math.min(2, dpr || 1);
      build();
    },
    still(v) { if (v === still) return; still = v; if (w) build(); },
    /* The page's ground is dark, or is not. */
    dark(v) {
      if (v === dark) return;
      if (w) turn(500);
      dark = v; if (!full()) step = stepAt();
      group(); allOut();
      if (w) { ahead(); change(); }
    },
    /* One key: n words of `of` are typed, and the line is `part` done. */
    progress(n, of, part) {
      lastKey = now();
      if (done) return;
      if (of !== total) { total = of; group(); allOut(); }
      const more = n > words, was = step;
      words = Math.max(words, n); share = Math.max(share, part); step = Math.max(step, stepAt());
      if (!w) return;
      if (step !== was) { turn(600); fading = []; catchUp(false); change(); }
      else if (more && !calm()) { catchUp(true); again(); }
    },
    finish() {
      if (done) return;
      if (w) turn(700);
      done = true; step = NIGHT; fading = [];
      if (!w) return;
      wipe();
      if (!calm() && seen) { make(NIGHT, true).cheer(3); wait = setTimeout(fire, 260); }
      change();
    },
    reset() {
      if (w) turn(500);
      done = false; words = 0; share = 0; step = stepAt();
      /* A rocket still up burns out over the new line. */
      glows = []; allOut(); change();
    },
    /* The room Play a game: night, from its opening until it is left. */
    night(v) {
      if (v === night) return;
      if (w) turn(700);
      night = v; step = v ? NIGHT : stepAt();
      if (w) { wipe(); change(); }
    },
    /* A word is typed there. */
    rocket() {
      if (calm() || !seen || !w) return;
      lastKey = now(); held++; send();
    },
    pause(v) { paused = v; last = 0; if (v) { cross = null; wipe(); } change(); },
    seen(v) { if (v === seen) return; seen = v; last = 0; if (v) { if (w) ahead(); change(); } else { cross = null; wipe(); } },
  };
}
