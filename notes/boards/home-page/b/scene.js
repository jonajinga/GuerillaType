/* The painted place above the text (Direction B). It uses the site's own
   scenery painter, copied unchanged into games/scenery/, and never stands in
   a key's path: the page only tells it what has happened, and it paints in
   the next frame. */
import { createScenery } from "./games/scenery/engine.js";
import village from "./games/scenery/places/village.js";
import { createShellSky } from "./fx/shell-sky.js";

/* The four hours of one evening, in the form of the engine's own HOURS. The
   last two are the engine's dusk and night. `lamps` is set for each painting:
   0 with the windows dark, 1 with them lit. */
const HOURS = [
  { name: "day", moon: [0.22, 0.2], sky: ["#5b8fc4", "#b9c4d4", "#ffd7a0"], haze: "#c3bcc4", on: [1, 0.94, 0.88], stars: 0 },
  { name: "dawn", moon: [0.2, 0.34], sky: ["#3c508c", "#a8749c", "#ffa873"], haze: "#9c84a2", on: [0.82, 0.7, 0.74], stars: 0 },
  { name: "dusk", moon: [0.24, 0.16], sky: ["#141f4b", "#4c4a8c", "#d07f86"], haze: "#5a5288", on: [0.5, 0.45, 0.66], stars: 0.35 },
  { name: "night", moon: [0.24, 0.14], sky: ["#060b1c", "#101a3a", "#283463"], haze: "#22305c", on: [0.3, 0.35, 0.56], stars: 1 },
];
const UP = [126, 112, 66, 0];
const CHALETS = [[-250, -34, 104, 78], [-420, -44, 92, 70], [-590, -42, 108, 82], [84, -14, 98, 78], [204, -10, 84, 66], [342, -14, 110, 84], [500, -16, 92, 74], [760, -22, 108, 80], [-830, -44, 96, 76], [920, -24, 92, 72], [-1160, -42, 104, 80]];
const ground = (x) => -58 - 8 * Math.sin(x / 170 + 1);

export function createPlace(box, { reduced = false, onFirst } = {}) {
  const canvas = (cls) => { const c = document.createElement("canvas"); c.className = cls || ""; c.setAttribute("aria-hidden", "true"); return c; };
  const layers = [0, 1].map(() => { const d = document.createElement("div"); d.className = "layer"; const sky = canvas(), front = canvas(); d.append(sky, front); box.append(d); return { d, sky, front, step: -1 }; });
  const rocket = canvas("rocket"); box.append(rocket);

  let w, h, z, dpr, vw, vh, lands = [], on = 0, step = 0, words = 0, total = 13, done = false, paused = false, visible = true;
  let t = 3, last = 0, raf = 0, dirty = true, glows = [], shell = null, shellT = 0, fading = [], gen = 0, soon = 0;
  let groups = [];

  function measure() {
    w = box.clientWidth; h = box.clientHeight;
    /* The painter draws small stages small, so it is given a smaller stage
       than the box and the picture is drawn up to size. */
    const scale = Math.max(0.68, Math.min(1.12, h / 540));
    z = scale / 0.5; vw = w / z; vh = h / z;
    dpr = Math.min(2, (window.devicePixelRatio || 1) * z);
    lands = []; layers.forEach((l) => (l.step = -1));
    group();
  }

  /* What each word lights, from the middle of the picture outward and from
     near to far. */
  function group() {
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
      /* A narrow picture has few houses: each lights a floor at a time. */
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
    const land = createScenery(def, { w: vw, h: vh, dpr, hour: H.name, season: "winter", reduced, people: w < 700 ? 6 : 16 });
    land.applied = 0;
    /* A spare of each dark painting, to put the lights out again. Made here,
       in idle time, so that no word has to wait for it. */
    if (!lit) for (const pl of land.planes) { pl.pristine = canvas(); pl.pristine.width = pl.base.cv.width; pl.pristine.height = pl.base.cv.height; pl.pristine.getContext("2d").drawImage(pl.base.cv, 0, 0); }
    return (lands[key] = land);
  }

  /* Lay the lit painting's window over the dark one, softly round the edge. */
  const tmp = canvas();
  function patch(dark, lit, s, alpha) {
    const pl = dark.planes[s.p], src = lit.planes[s.p].base.cv, k = dark.S * Math.min(dpr, 2);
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
  /* Bring a painting up to the number of words typed. `soft`: the newest
     word's lights come on over a few frames. */
  function catchUp(i, soft) {
    const dark = make(i, false);
    if (dark.applied > words) unlight(dark);
    if (dark.applied === words) return dark;
    const lit = make(i, true);
    for (let n = dark.applied; n < words; n++) for (const s of groups[n] || []) {
      if (soft && n === words - 1) fading.push({ dark, lit, s, left: 6 });
      else patch(dark, lit, s, 1);
    }
    dark.applied = words;
    return dark;
  }
  const shown = () => (done ? make(3, true) : catchUp(step, false));

  function place(l, i, ahead) {
    const land = i === 3 && (done || ahead) ? make(3, true) : catchUp(i, false);
    if (l.step === i && l.land === land) return;
    l.step = i; l.land = land;
    for (const c of [l.sky, l.front]) { c.width = Math.round(w * Math.min(2, window.devicePixelRatio || 1)); c.height = Math.round(h * Math.min(2, window.devicePixelRatio || 1)); }
    const k = l.sky.width / vw, g = l.sky.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); land.sky(g);
    paint(l, 0);
  }
  function paint(l, dt) {
    const g = l.front.getContext("2d");
    l.land.draw(g, t, dt, { glows, u: vh * 0.9, sharp: l.front.width / vw });
  }
  function show(i, ms) {
    const from = layers[on], to = layers[1 - on];
    to.d.style.transition = "none"; to.d.style.opacity = "0"; to.d.style.zIndex = "2"; from.d.style.zIndex = "1";
    place(to, i);
    to.d.getBoundingClientRect();
    to.d.style.transition = ms && !reduced && !paused ? `opacity ${ms}ms linear` : "none";
    to.d.style.opacity = "1";
    on = 1 - on;
    dirty = true; wake();
    /* The next hour is made ready on the hidden layer while nothing else is
       going on, so that its turn costs a fade and no more. */
    clearTimeout(soon);
    if (i < 3) soon = setTimeout(() => (window.requestIdleCallback || ((f) => f()))(() => { if (step === i && !done) place(layers[1 - on], i + 1, true); }, { timeout: 800 }), ms + 150);
  }

  function frame(now) {
    raf = 0;
    const moving = !reduced && !paused && visible && !document.hidden;
    const busy = fading.length || shell;
    /* Thirty frames a second is enough for smoke and a cable car. */
    if (!dirty && !busy && moving && now - last < 31) return wake();
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.033; last = now;
    if (moving) t += dt;
    if (fading.length) { for (const f of fading) { f.left--; patch(f.dark, f.lit, f.s, f.left ? 0.4 : 1); } fading = fading.filter((f) => f.left); }
    if (shell) {
      shellT += dt;
      if (!shell.draw(shellT) && shellT > 1.5) { shell.wipe(); shell = null; glows = []; }
    }
    if (moving || dirty || busy) paint(layers[on], moving ? dt : 0);
    dirty = false;
    if (moving || fading.length || shell) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  function launch() {
    if (reduced || paused) return;
    const r = Math.min(h * 0.24, w * 0.24), x = w * (w < 700 ? 0.6 : 0.56), y = h * 0.27;
    const sky = createShellSky(rocket, { ground: [16, 26, 58], u: Math.max(260, Math.min(760, h * 1.2)), keep: false, shared: true });
    sky.resize(w, h);
    /* One rocket and one bloom, in gold, fading over two seconds. */
    sky.add({ kind: "shell", t: 0.05, lift: 1.1, from: x - w * 0.04, x, y, r, shape: "plain", c1: 0, c2: 4, life: 2.3, glow: true, heart: 0.6 });
    shell = sky; shellT = 0;
    glows = [{ at: t + 1.15, x: x / z, y: y / z, r: r / z, rgb: [255, 203, 82], k: 0.5 }];
  }

  /* The other hours are painted when the page has nothing else to do. */
  function idle() {
    const mine = ++gen, todo = [[0, true], [1, false], [1, true], [2, false], [2, true], [3, false], [3, true]];
    const later = window.requestIdleCallback || ((f) => setTimeout(f, 60));
    const next = () => { if (mine !== gen) return; const job = todo.shift(); if (!job) return; make(...job); later(next, { timeout: 1500 }); };
    later(next, { timeout: 1500 });
  }

  function build() {
    measure();
    layers[1 - on].d.style.opacity = "0";
    place(layers[on], step);
    layers[on].d.style.opacity = "1";
    idle(); dirty = true; wake();
  }
  build();
  requestAnimationFrame(() => { box.classList.add("is-painted"); if (onFirst) onFirst(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = 0; if (visible) wake(); }).observe(box);
  document.addEventListener("visibilitychange", () => { last = 0; wake(); });
  let resizing = 0;
  window.addEventListener("resize", () => { clearTimeout(resizing); resizing = setTimeout(() => { if (box.clientWidth !== w || Math.abs(box.clientHeight - h) > 60) build(); }, 200); });

  return {
    /* n words of `of` are typed, and the text is `share` done. */
    progress(n, of, share) {
      if (of !== total) { total = of; group(); }
      const next = share >= 0.62 ? 2 : share >= 0.3 ? 1 : 0;
      words = n;
      if (next !== step) { step = next; show(step, 600); } else catchUp(step, !reduced && !paused);
      dirty = true; wake();
    },
    finish(of, fly = true) {
      total = of; words = of; done = true; step = 3; fading = [];
      show(3, 600);
      if (!reduced && !paused) layers[on].land.cheer(3);
      if (fly) launch();
    },
    reset(ms = 1000) {
      done = false; words = 0; step = 0; fading = []; glows = [];
      if (shell) { shell.wipe(); shell = null; }
      for (let i = 0; i < 4; i++) if (lands[i * 2] && i !== layers[on].step) unlight(lands[i * 2]);
      layers[1 - on].step = -1;
      show(0, ms);
    },
    /* The board's stepper: an hour with the lights it would have by then. */
    hour(i) { done = i === 3; fading = []; for (let j = 0; j < 4; j++) if (lands[j * 2]) unlight(lands[j * 2]); step = i; words = Math.round((total * [0, 4, 9, 13][i]) / 13); layers.forEach((l) => (l.step = -1)); show(i, 0); },
    pause(v) {
      paused = v; last = 0;
      if (v) { layers.forEach((l) => (l.d.style.transition = "none")); fading.forEach((f) => patch(f.dark, f.lit, f.s, 1)); fading = []; if (shell) { shell.wipe(); shell = null; glows = []; } }
      dirty = true; wake();
    },
    get state() { return { step, words, done, paused }; },
  };
}
