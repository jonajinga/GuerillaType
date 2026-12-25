/* The painted village above the text, adapted from sketch B (b/scene.js).
   It draws with the site's own scenery painter, copied unchanged into
   games/scenery/. It runs in a worker (scene-worker.js), so that no
   painting stands in a key's path; where a browser cannot do that it runs
   on the page, loaded the same way. The host only tells it what has
   happened. The rocket is its own small drawing on a second canvas. */
import { createScenery } from "./games/scenery/engine.js";
import village from "./games/scenery/places/village.js";
import { mulberry32 } from "./util/rng.js";

/* The four hours of one evening. The first is late afternoon. */
const HOURS = [
  { name: "day", moon: [0.2, 0.22], sky: ["#5b8fc4", "#b9c4d4", "#ffd7a0"], haze: "#c3bcc4", on: [1, 0.94, 0.88], stars: 0 },
  { name: "dawn", moon: [0.18, 0.36], sky: ["#3c508c", "#a8749c", "#ffa873"], haze: "#9c84a2", on: [0.82, 0.7, 0.74], stars: 0 },
  { name: "dusk", moon: [0.22, 0.18], sky: ["#141f4b", "#4c4a8c", "#d07f86"], haze: "#5a5288", on: [0.5, 0.45, 0.66], stars: 0.35 },
  { name: "night", moon: [0.2, 0.17], sky: ["#060b1c", "#101a3a", "#283463"], haze: "#22305c", on: [0.3, 0.35, 0.56], stars: 1 },
];
const CHALETS = [[-250, -34, 104, 78], [-420, -44, 92, 70], [-590, -42, 108, 82], [84, -14, 98, 78], [204, -10, 84, 66], [342, -14, 110, 84], [500, -16, 92, 74], [760, -22, 108, 80], [-830, -44, 96, 76], [920, -24, 92, 72], [-1160, -42, 104, 80]];
const ground = (x) => -58 - 8 * Math.sin(x / 170 + 1);
const TAU = Math.PI * 2;

export function createPlace({ out, fx, canvas, onStats }) {
  let w = 0, h = 0, ratio = 1, z, vw, vh, lands = [], sig = "";
  let step = 0, words = 0, total = 13, done = false, paused = false, visible = true, reduced = false;
  let t = 3, last = 0, timer = 0, dirty = true, glows = [], fading = [], lastKey = -1e9, gen = 0, peopleShare = 1;
  let groups = [], cross = null, slow = false, cost = 6, frames = 0, worst = 0, skipped = 0;
  const gctx = canvas(), comp = out.getContext("2d");
  const snap = canvas();

  const now = () => performance.now();
  const raf = (f) => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(f) : setTimeout(() => f(now()), 16));

  function measure() {
    /* The painter draws small stages small, so it is given a smaller stage
       than the box and the picture is drawn up to size. */
    const scale = Math.max(0.55, Math.min(1.12, h / (w < 700 ? 500 : 540)));
    z = scale / 0.5; vw = w / z; vh = h / z;
    lands = [];
    out.width = Math.round(w * ratio); out.height = Math.round(h * ratio);
    gctx.width = out.width; gctx.height = out.height;
    group();
  }

  /* What each word lights, from the middle of the picture outward. */
  function group() {
    if (!vw) return;
    const half = vw / 0.5 / 2 - 6, seen = (x, m = 0) => Math.abs(x) < half + m;
    const lamps = [-236, 214, -660, 640].filter((x) => seen(x)).map((x) => ({ p: 3, x, y: ground(x) - 90, rx: 62, ry: 70, o: Math.abs(x) * 0.6 }));
    const strings = [[-660, -236], [-236, 214], [214, 640]].flatMap(([a, b]) => {
      const n = 3, part = (b - a) / n;
      return [0, 1, 2].map((i) => { const x = a + part * (i + 0.5), q = (i + 0.5) / n; return { p: 3, x, y: ground(a) * (1 - q) + ground(b) * q - 78 + 24 * 4 * q * (1 - q), rx: part * 0.62, ry: 24, o: Math.abs(x) + 130 }; });
    }).filter((s) => seen(s.x));
    let houses = CHALETS.filter(([x, , cw]) => seen(x + cw / 2, 30)).map(([x, y, cw, ch]) => ({ p: 2, x: x + cw / 2, y: y - ch * 0.62, rx: cw * 0.78, ry: ch * 0.95, o: Math.abs(x + cw / 2), house: [x, y, cw, ch] }));
    const church = { p: 1, x: 176, y: -80, rx: 80, ry: 100, o: 300 };
    let units = [...houses, ...lamps, ...strings, church];
    if (units.length < total + 3) {
      houses = houses.flatMap(({ house: [x, y, cw, ch], o }) => [
        { p: 2, x: x + cw / 2, y: y - 14, rx: cw * 0.66, ry: 22, o },
        { p: 2, x: x + cw / 2, y: y - ch * 0.62, rx: cw * 0.66, ry: ch * 0.3, o: o + 160 },
        { p: 2, x: x + cw / 2, y: y - ch - cw * 0.22, rx: cw * 0.34, ry: cw * 0.3, o: o + 330 },
      ]);
      units = [...houses, ...lamps, ...strings, church];
    }
    units.sort((a, b) => a.o - b.o);
    groups = Array.from({ length: total }, (_, i) => units.slice(Math.floor((i * units.length) / total), Math.floor(((i + 1) * units.length) / total)));
  }

  function make(i, lit) {
    const key = i * 2 + (lit ? 1 : 0);
    if (lands[key]) return lands[key];
    const H = HOURS[i];
    const def = {
      ...village, moon: H.moon, hours: { [H.name]: { ...H, lamps: lit ? (i ? 1 : 0.85) : 0 } },
      /* Still planes, so that a light stays on its window. Only the last
         hour takes the rocket's light. */
      planes: village.planes.map((p) => ({ ...p, drift: 0, dark: i === 3 && lit ? p.dark : true })),
      crowd: { ...village.crowd, deep: 26 },
    };
    const land = createScenery(def, { w: vw, h: vh, dpr: Math.min(2, out.width / vw), hour: H.name, season: "winter", reduced, people: w < 700 ? 6 : 16 });
    land.crowd(peopleShare);
    land.applied = 0;
    land.skyCv = canvas(); land.skyCv.width = out.width; land.skyCv.height = out.height;
    const g = land.skyCv.getContext("2d"), k = out.width / vw; g.setTransform(k, 0, 0, k, 0, 0); land.sky(g);
    /* A spare of each dark painting, to put the lights out again. */
    if (!lit) for (const pl of land.planes) { pl.pristine = canvas(); pl.pristine.width = pl.base.cv.width; pl.pristine.height = pl.base.cv.height; pl.pristine.getContext("2d").drawImage(pl.base.cv, 0, 0); }
    return (lands[key] = land);
  }

  /* Lay the lit painting's window over the dark one, softly round the edge. */
  const tmp = canvas();
  function patch(dark, lit, s, alpha) {
    const pl = dark.planes[s.p], src = lit.planes[s.p].base.cv, k = src.width / (lit.W + pl.base.pad * 2);
    const cx = (s.x + dark.W / 2 + pl.base.pad) * k, cy = (pl.base.top + s.y) * k, rx = s.rx * k, ry = s.ry * k;
    const x = Math.floor(cx - rx), y = Math.floor(cy - ry), cw = Math.ceil(rx * 2), ch = Math.ceil(ry * 2);
    tmp.width = cw; tmp.height = ch;
    const c = tmp.getContext("2d");
    c.drawImage(src, -x, -y);
    c.globalCompositeOperation = "destination-in";
    c.translate(cw / 2, ch / 2); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "#000"); g.addColorStop(0.72, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    const d = pl.base.cv.getContext("2d");
    d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = alpha; d.drawImage(tmp, x, y); d.restore();
  }
  function unlight(land) {
    for (const pl of land.planes) if (pl.pristine) { const d = pl.base.cv.getContext("2d"); d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, pl.base.cv.width, pl.base.cv.height); d.drawImage(pl.pristine, 0, 0); d.restore(); }
    land.applied = 0;
  }
  function catchUp(i, soft) {
    const dark = make(i, false);
    if (dark.applied > words) unlight(dark);
    if (dark.applied === words) return dark;
    const lit = make(i, true);
    for (let n = dark.applied; n < words; n++) for (const s of groups[n] || []) {
      if (soft && n === words - 1) fading.push({ dark, lit, s, left: 5 });
      else patch(dark, lit, s, 1);
    }
    dark.applied = words;
    return dark;
  }
  const shown = () => (done ? make(3, true) : catchUp(step, false));

  /* One frame of the village, onto the visible canvas. */
  function paint(dt) {
    const land = shown(), g = gctx.getContext("2d");
    land.draw(g, t, dt, { glows: glows.map((v) => ({ ...v, at: v.at })), u: vh * 0.9, sharp: gctx.width / vw });
    let a = 1;
    if (cross) { a = Math.min(1, (now() - cross.at) / cross.ms); comp.globalAlpha = 1; comp.drawImage(snap, 0, 0); }
    comp.globalAlpha = a; comp.drawImage(land.skyCv, 0, 0); comp.drawImage(gctx, 0, 0); comp.globalAlpha = 1;
    if (a >= 1) cross = null;
  }
  /* Keep what is on screen, to fade the next hour in over it. */
  function turn(ms) {
    if (!ms || reduced || paused) { cross = null; return; }
    snap.width = out.width; snap.height = out.height; snap.getContext("2d").drawImage(out, 0, 0);
    cross = { at: now(), ms };
  }

  function loop() {
    timer = 0;
    if (!w) return;
    const moving = !reduced && !paused && visible;
    const busy = fading.length || cross || glows.length;
    const n = now(), every = slow ? 50 : 33;
    if (!dirty && !busy && !moving) return;
    if (!visible && !dirty) return;
    /* A key has just arrived: this frame is left out. */
    if (n - lastKey < 50 && !cross) { skipped++; return wake(); }
    if (!dirty && n - last < every - 4) return wake();
    const dt = last ? Math.min(0.06, (n - last) / 1000) : 0.033; last = n;
    if (moving) t += dt;
    if (fading.length) { for (const f of fading) { f.left--; patch(f.dark, f.lit, f.s, f.left ? 0.4 : 1); } fading = fading.filter((f) => f.left); }
    glows = glows.filter((v) => t - v.at < 1.9);
    const a = now();
    paint(moving ? dt : 0);
    const took = now() - a;
    frames++; cost += (took - cost) * 0.1; if (frames > 10) worst = Math.max(worst, took);
    /* A device whose frames run long is given 20 a second instead of 30. */
    if (!slow && frames > 20 && cost > 12) slow = true;
    dirty = false;
    if (moving || fading.length || cross || glows.length) wake();
  }
  function wake() { if (!timer) timer = raf(loop); }

  /* ---- the rocket: one rising light and one soft bloom, 1.6 s ---- */
  const fg = fx.getContext("2d");
  let fr = 1, rockets = [], queue = [], begun = -1e9, ftimer = 0, count = 0;
  const SPOTS = [[0.66, 0.3], [0.3, 0.24], [0.54, 0.36], [0.8, 0.34], [0.2, 0.34], [0.43, 0.22]];
  const COLORS = ["#ffcb52", "#ff9a6e", "#8fe0b4", "#a9c8ff", "#ffe9a8"];
  function bloom(spot, color) {
    const rand = mulberry32(17 + count * 31), r = Math.min(h * 0.3, w * 0.22);
    const sparks = Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU + rand() * 0.14, v = (i % 2 ? 0.7 : 1) * (0.86 + rand() * 0.2); return [Math.cos(a) * v, Math.sin(a) * v]; });
    return { x: spot[0] * w, y: spot[1] * h, r, sparks, color };
  }
  function drawBloom(b, age, still) {
    const spread = still ? 0.86 : 1 - Math.pow(1 - Math.min(age / 0.85, 1), 2.6), fade = still ? 0.9 : Math.max(0, 1 - Math.pow(age / 1.05, 2)), fall = still ? 0 : age * age * b.r * 0.22;
    const halo = fg.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 1.3);
    halo.addColorStop(0, "rgba(255,214,130," + 0.28 * fade + ")"); halo.addColorStop(1, "rgba(255,214,130,0)");
    fg.fillStyle = halo; fg.fillRect(b.x - b.r * 1.3, b.y - b.r * 1.3, b.r * 2.6, b.r * 2.6);
    fg.lineCap = "round"; fg.strokeStyle = b.color; fg.lineWidth = 1.6; fg.globalAlpha = 0.55 * fade; fg.beginPath();
    for (const [dx, dy] of b.sparks) { const x = b.x + dx * b.r * spread, y = b.y + dy * b.r * spread + fall; fg.moveTo(x - dx * b.r * 0.18 * spread, y - dy * b.r * 0.18 * spread); fg.lineTo(x, y); }
    fg.stroke();
    fg.fillStyle = "#fff6da"; fg.globalAlpha = Math.min(1, fade * 1.2); fg.beginPath();
    for (const [dx, dy] of b.sparks) { const x = b.x + dx * b.r * spread, y = b.y + dy * b.r * spread + fall; fg.moveTo(x + 1.7, y); fg.arc(x, y, 1.7, 0, TAU); }
    fg.fill(); fg.globalAlpha = 1;
  }
  function fxLoop() {
    ftimer = 0;
    const n = now();
    if (queue.length && n - begun >= 520) {
      begun = n; queue.shift();
      const b = bloom(SPOTS[count % SPOTS.length], COLORS[count % COLORS.length]); count++;
      rockets.push({ at: n, b, lit: false });
    }
    fg.setTransform(fr, 0, 0, fr, 0, 0); fg.clearRect(0, 0, w, h);
    rockets = rockets.filter((r) => n - r.at < 1600);
    for (const r of rockets) {
      const age = (n - r.at) / 1000;
      if (age < 0.55) {
        const k = age / 0.55, e = 1 - (1 - k) * (1 - k), y = h * 0.74 - (h * 0.74 - r.b.y) * e, x = r.b.x - (1 - e) * 12;
        const tail = fg.createLinearGradient(x, y, x, y + 34);
        tail.addColorStop(0, "#ffe2a0"); tail.addColorStop(1, "rgba(255,210,130,0)");
        fg.fillStyle = tail; fg.fillRect(x - 1.5, y, 3, 34);
        fg.fillStyle = "#fff6da"; fg.beginPath(); fg.arc(x, y, 2.4, 0, TAU); fg.fill();
      } else {
        if (!r.lit) { r.lit = true; if (done) { glows.push({ at: t, x: r.b.x / z, y: r.b.y / z, r: r.b.r / z, rgb: [255, 203, 82], k: 0.45 }); wake(); } }
        drawBloom(r.b, age - 0.55);
      }
    }
    if (rockets.length || queue.length) ftimer = raf(fxLoop);
  }
  function fire() {
    if (paused || !w) return;
    if (reduced) { fg.setTransform(fr, 0, 0, fr, 0, 0); fg.clearRect(0, 0, w, h); drawBloom(bloom(SPOTS[count % SPOTS.length], COLORS[count % COLORS.length]), 0, true); count++; return; }
    queue.push(1); if (queue.length > 6) queue.shift();
    if (!ftimer) ftimer = raf(fxLoop);
  }
  function wipe() { rockets = []; queue = []; glows = []; fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fx.width, fx.height); }

  /* The other hours are painted when there is nothing else to do. */
  function idle() {
    const mine = ++gen, todo = [[0, true], [3, false], [3, true], [1, false], [1, true], [2, false], [2, true]];
    const next = () => {
      if (mine !== gen) return;
      if (now() - lastKey < 120) return setTimeout(next, 140);
      const job = todo.shift(); if (!job) return; make(...job); setTimeout(next, 40);
    };
    setTimeout(next, 250);
  }

  function build() {
    measure();
    fr = w < 700 ? 1 : Math.min(2, ratio);
    fx.width = Math.round(w * fr); fx.height = Math.round(h * fr);
    cross = null; fading = []; wipe();
    last = 0; paint(0); idle(); wake();
  }

  return {
    size(nw, nh, dpr) {
      const s = [nw, nh, dpr].join();
      if (s === sig || !nw || !nh) return;
      sig = s; w = nw; h = nh; ratio = Math.min(2, dpr || 1);
      build();
    },
    reduced(v) { if (v === reduced) return; reduced = v; if (w) build(); },
    key() { lastKey = now(); },
    /* n words of `of` are typed, and the text is `share` done. */
    progress(n, of, share) {
      lastKey = now();
      if (of !== total) { total = of; group(); }
      const next = share >= 0.62 ? 2 : share >= 0.3 ? 1 : 0;
      const same = n === words && next === step && !done;
      words = n; done = false;
      if (same) return;
      if (!w) { step = next; return; }
      if (next !== step) { turn(600); step = next; catchUp(step, false); }
      else catchUp(step, !reduced && !paused);
      dirty = true; wake();
    },
    finish(of, fly) {
      total = of; words = of; step = 3;
      if (!w) { done = true; return; }
      turn(700); done = true; fading = [];
      if (!reduced && !paused) shown().cheer(3);
      if (fly) { wipe(); setTimeout(fire, reduced ? 0 : 260); }
      dirty = true; wake();
    },
    /* The village by night with every window lit: the game room. */
    night(of) { total = of || total; words = total; step = 3; wipe(); if (!w) { done = true; return; } turn(500); done = true; dirty = true; wake(); },
    rocket() { fire(); },
    reset(ms) {
      done = false; words = 0; step = 0; fading = []; wipe();
      if (!w) return;
      turn(ms);
      for (let i = 0; i < 4; i++) if (lands[i * 2]) unlight(lands[i * 2]);
      dirty = true; wake();
    },
    pause(v) {
      paused = v; last = 0;
      if (v) { cross = null; fading.forEach((f) => patch(f.dark, f.lit, f.s, 1)); fading = []; wipe(); }
      dirty = true; wake();
    },
    visible(v) { if (v === visible) return; visible = v; last = 0; if (v) { dirty = true; wake(); } },
    /* For the board's checks: the crowd taken away, and what frames cost. */
    people(share) { peopleShare = share; lands.forEach((l) => l && l.crowd(share)); dirty = true; wake(); },
    stats() { onStats && onStats({ frames, average: +cost.toFixed(1), worst: +worst.toFixed(1), twenty: slow, skipped }); },
  };
}
