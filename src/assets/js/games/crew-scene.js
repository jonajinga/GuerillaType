/* All Hands, the stage: one canvas, the upper part of the screen. It knows
   nothing of the rules; the game hands it a view each frame and tells it
   what happened (on). No words are drawn here.

   THE AIRSHIP is drawn close (crew-ship.js), over the five places of the
   mail run (crew-places.js), one for each leg, painted with the scenery kit
   (scenery/). The height of the ship is told by the treetops under it, by
   its patches, its list, and its pennants.

   `close` frames the stage on the whole ship, for a phone with its
   keyboard up.

   NOTHING OF THE SCENERY IS DRAWN OVER A WINDOW. What comes in front of the
   ship (treetops, the camp on a narrow stage, leaves, and what the crew
   ducks from) is cut to everything but the windows, at any size and height.
   Fog and rain are weather and pass over the whole stage.

   With reduced motion the place is a still picture, the ship stands at its
   height and tilt, changes are steps, and the crew are seat shapes. */
import { createShip, createPeople, SHIP, windowBox, dotsBox, TEARS } from "./crew-ship.js";
import { buildCamp, paintAll, lightOfPlace, PLACES } from "./crew-places.js";
import { css, mix } from "./scenery/light.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const CAUSES = ["geese", "pine", "gust"];

export function createSky(canvas, { reduced = false, people: who = [], theme = {} } = {}) {
  const ctx = canvas.getContext("2d", { alpha: false });
  /* The sky and the far land, laid into one picture and made anew only every
     few frames: they drift by less than a pixel in that time. */
  let back = null, spare = null, step_ = 0, W = 0, H = 0, dpr = 1, F = null, world = null, t = 0;

  /* What moves on its own. */
  let shown = null, vel = 0, angle_ = 0, lurch = 0, bang = 0, duck = 0, fog = 0, camp = 0, flag = 0, scroll = 0, taut = 0, strain = 0, list = 0, fade = 0;
  let streakGoal = 0, torn = 0, handsOn = false, fogOn = false, madeLeg = false, ended = null, cause = "gust", causes = 0, causeAge = 9, puffIn = 0, burst = 0, stormAt = 0;
  let puffs = [], scraps = [], leaves = [], tiles = [], seats = [{ mood: "rest" }];
  let pose = null, snapshot = null, close = false;
  /* For the gate only (probe): the picture held still, or without what
     stands in front of the ship. */
  let held = false, bare = false;
  const people = createPeople(who, theme);
  /* Places painted or being painted, by leg, for the size the stage has. */
  const ready = new Map(), waiting = new Map();
  let worker = null, size = 0, mean = 0, slow = false, frames = 0;

  /* ---------------- the frame's measures ---------------- */
  function frame() {
    if (close) {
      /* The whole ship stands in the stage, balloon, pennants and keel,
         with a little sky round her at any height and list (the owner,
         December 25, 2026: "Can't see the air ship in full on mobile").
         Her box is SHIP's with her sack; 20 units more above and below are
         for her list, which is half as steep here.
         The camp and the trees keep to the foot. */
      const hang = 148, drop = H * 0.06, wide = SHIP.right - SHIP.left, tall = hang - SHIP.top + 40;
      /* 58 px at each side are the plates' (game.css), or 100 where the
         stage is so low that they stand side by side (data-low, set by
         games/crew.js at the same height); 24 units are for the width
         her list adds. */
      const side = H < 104 ? 100 : 58, s = clamp(Math.min((W - side * 2) / (wide + 24), (H - 9 - drop) / tall), 0.07, 1.1);
      const cx = W * 0.5 - ((SHIP.left + SHIP.right) / 2) * s, gyHi = 4 + (20 - SHIP.top) * s, gapMax = H * 0.12;
      const treeLo = gyHi + drop + (hang - 78) * s;
      return { phone: true, wide: false, s, hang, cx, gyHi, drop, gapMax, treeLo, crownTall: Math.max(30, H - treeLo), campSize: 84, campX: W * 0.86, campY: H * 0.84 };
    }
    const phone = W < 600 || H < 300, wide = !phone && W >= 1100 && H >= 420;
    const s = wide ? Math.min(W / 1440, H / 520) * 0.935 : phone ? clamp(W / 700, 0.4, 0.62) : Math.min(W / 1000, H / 540, 0.95);
    const hang = phone && H < 200 ? 148 : 180;
    const cx = W * (wide ? 0.345 : phone ? 0.5 : 0.47);
    const gyHi = phone ? H * (H >= 200 ? 0.32 : 0.25) : 282 * s + Math.max(0, H - 556 * s) * 0.45;
    const drop = H * (phone ? 0.11 : 0.1);
    const gapMax = clamp(H * (phone ? 0.9 : 0.915) - (gyHi + hang * s), 0, H * 0.15);
    const treeLo = gyHi + drop + (hang - 78) * s;
    const crownTall = Math.max(30, H - treeLo);
    const campSize = wide ? 320 * Math.min(1.1, H / 520) : phone ? (H >= 200 ? 112 : 84) : 220 * (H / 420);
    const campX = W * (wide ? 0.835 : 0.85), campY = H * (wide ? 0.69 : phone ? 0.8 : 0.71);
    return { phone, wide, s, hang, cx, gyHi, drop, gapMax, treeLo, crownTall, campSize, campX, campY };
  }
  /* The typing dots keep a size a person can see when the ship is small. */
  const zoomOf = () => (F && F.close ? clamp(0.42 / F.s, 1, 1.8) : 1);
  const gyAt = (h) => F.gyHi + F.drop * (1 - clamp(h, 0, 100) / 100);
  /* Where the highest treetops stand: clear of the ship while it is high,
     at the foot of the sack at 15, and over it below that. */
  const treesAt = (h) => gyAt(h) + F.hang * F.s + (h >= 18 ? (F.gapMax * (h - 18)) / 82 : -60 * F.s * (1 - h / 18));

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    /* About a million pixels at the most: a wide stage draws at ratio 1 and
       is scaled up by the page; a phone keeps ratio 2. */
    const d = Math.max(0.75, Math.floor(Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.0e6 / (w * h))) * 4) / 4);
    if (w === W && h === H && d === dpr && canvas.width === Math.round(w * d) && F && F.close === close) return;
    W = w; H = h; dpr = d;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    F = frame(); F.close = close; snapshot = null; fade = 0; size++; step_ = 0;
    back = canvasOf(canvas.width, canvas.height); spare = canvasOf(canvas.width, canvas.height);
    ready.clear(); waiting.clear();
    if (world) world.stale = true;
    prepare(world ? world.leg : 0);
  }

  /* ---------------- what is painted once for a leg ---------------- */
  const measures = () => ({ w: W, h: H, dpr, crownTall: F.crownTall, campSize: F.campSize, campDeep: H - F.campY + 10, ship: F.s * dpr });
  function painter() {
    if (worker !== null) return worker;
    worker = false;
    if (typeof Worker === "function" && typeof OffscreenCanvas === "function") {
      try {
        worker = new Worker(new URL("./crew-paint.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" });
        worker.onmessage = ({ data }) => {
          const job = waiting.get(data.leg);
          if (!job || data.size !== size) return;
          waiting.delete(data.leg); ready.set(data.leg, data.painted); job.done();
        };
        worker.onerror = () => { worker = false; for (const job of waiting.values()) job.done(); waiting.clear(); };
      } catch { worker = false; }
    }
    return worker;
  }
  /* Paint a leg's place ahead, off the page's own thread. The page may call
     this when a leg is made; the stage calls it too, for the leg to come. */
  function prepare(leg) {
    leg = clamp(Math.floor(leg), 0, PLACES.length - 1);
    if (!W || ready.has(leg)) return Promise.resolve();
    if (waiting.has(leg)) return waiting.get(leg).promise;
    if (!painter()) return Promise.resolve();
    const job = {};
    job.promise = new Promise((ok) => { job.done = ok; });
    waiting.set(leg, job);
    worker.postMessage({ leg, size, measures: measures() });
    return job.promise;
  }
  let coming = null;
  const spot = canvasOf(1, 1);
  /* A painted leg is taken up over a few frames, a step in each, while the
     last one still flies: its ship is painted, its pictures touched once,
     and its far land laid. atOnce: all in this frame (nothing to show). */
  function takeUp(leg, painted, atOnce) {
    const m = measures(), L = lightOfPlace(leg);
    const next = {
      leg, ...painted, L, id: PLACES[leg].id, size,
      camp: buildCamp(leg, m.campSize, m.campDeep, m.dpr, painted.camp),
      ship: createShip(L, PLACES[leg].from, PLACES[leg].key, painted.cloth),
    };
    const g = spot.getContext("2d"), touch = (cv) => g.drawImage(cv, 0, 0, 1, 1);
    const steps = [
      ...[0, 1, 2].map((part) => () => touch(next.ship.warm(shipNow(clamp(shown ?? 100, 0, 100)), part))),
      () => { touch(next.layers[next.layers.length - 1].cv); touch(next.layers[next.layers.length - 2].cv); },
      () => { touch(next.camp.still); touch(next.tree.cv); next.banks.forEach((b) => touch(b.cv)); },
    ];
    coming = { next, steps };
    step_ = 0;
    if (atOnce) while (coming) arrive();
  }
  function arrive() {
    const { next, steps } = coming;
    if (steps.length) { steps.shift()(); return; }
    if (!compose(next)) return;
    coming = null;
    /* The old place fades into the new one (the picture on the stage is still
       the old one here). */
    if (world && world.leg !== next.leg && !reduced && !slow) {
      snapshot = snapshot || canvasOf(canvas.width, canvas.height);
      snapshot.getContext("2d").drawImage(canvas, 0, 0); fade = 0.6;
    }
    world = next;
    for (const k of [...ready.keys()]) if (k !== world.leg && k !== world.leg + 1) ready.delete(k);
    if (world.leg + 1 < PLACES.length) prepare(world.leg + 1);
  }
  /* The place for a leg. If it is still being painted, the last one stands a
     moment longer; if it was never asked for, it is painted here at once. */
  function setLeg(leg) {
    if (coming && (coming.next.leg !== leg || coming.next.size !== size)) { coming = null; step_ = 0; }
    if (coming) return arrive();
    if (world && world.leg === leg && !world.stale) return;
    if (ready.has(leg)) takeUp(leg, ready.get(leg), !world || !!world.stale || reduced);
    else if (!waiting.has(leg)) { ready.set(leg, paintAll(leg, measures())); takeUp(leg, ready.get(leg), true); }
  }

  /* ---------------- events and time ---------------- */
  function on(name, detail) {
    if (name === "worked") { burst = 0.55; if (!reduced) vel += 2; }
    else if (name === "streak") streakGoal = clamp(((detail?.n ?? 0) - 1) / 4, 0, 1);
    else if (name === "missed") {
      streakGoal = 0; torn = Math.min(TEARS.length, torn + 1);
      if (reduced) return;
      /* One lurch at a time: a second order running out while she still
         swings adds its tear and no new jolt. */
      if (lurch <= 0) { lurch = 1; vel -= 8; }
      bang = bang <= 0 ? 1 : bang;
      const [x, y] = TEARS[torn - 1];
      for (let i = 0; i < 9; i++) scraps.push({ x, y, vx: -60 - hash(i + torn) * 260, vy: -190 + hash(i * 3) * 250, a: i, age: 0, k: ["#f1e2bd", "#cf6a44", "#6f9e77", "#e6d3a6"][i % 4], size: 8 + hash(i + 7) * 12 });
    } else if (name === "hands-start") {
      handsOn = true; causeAge = 0;
      cause = CAUSES.includes(detail?.cause) ? detail.cause : CAUSES[causes++ % CAUSES.length];
    } else if (name === "hands-end") handsOn = false;
    else if (name === "fog-start") fogOn = true;
    else if (name === "fog-end") fogOn = false;
    else if (name === "swap") tiles.push({ from: detail?.from ?? 0, to: detail?.to ?? 1, age: 0 });
    else if (name === "leg-made") madeLeg = true;
    else if (name === "leg-start") { madeLeg = false; ended = null; torn = 0; flag = 0; streakGoal = 0; scraps = []; }
    else if (name === "lost" || name === "made") ended = name;
  }

  const damageOf = (h) => clamp((78 - h) / 13, 0, 5);
  function step(dt, view, over) {
    const target = over === "lost" ? 0 : clamp(view.height ?? 100, 0, 100);
    const toward = (v, to, rate) => (reduced ? to : v + (to - v) * (1 - Math.exp(-dt * rate)));
    if (shown === null || reduced) { shown = target; vel = 0; }
    else if (over === "lost") { shown += (target - shown) * Math.min(1, dt * 0.7); vel = 0; }
    else for (let left = dt; left > 0; left -= 0.016) { const d = Math.min(0.016, left); vel += ((target - shown) * 9 - vel * 6) * d; shown += vel * d; }
    strain = toward(strain, over ? 0 : clamp(view.strain ?? 0, 0, 1), 4);
    taut = toward(taut, streakGoal, 1.8);
    duck = toward(duck, view.hands || handsOn ? 1 : 0, 7);
    fog = toward(fog, view.fog || fogOn ? 1 : 0, 1.6);
    const near = over === "made" || madeLeg ? 1 : clamp(((view.progress ?? 0) - 0.55) / 0.4, 0, 1);
    camp = toward(camp, reduced ? Math.round(near) : near, 2.2);
    flag = toward(flag, over === "made" || madeLeg ? 1 : 0, 1.6);
    /* A few degrees to one side as she sinks; a good run rights her. */
    list = toward(list, (clamp((60 - shown) / 55, 0, 1) * 0.062 + strain * 0.012) * (1 - taut) * (F.close ? 0.5 : 1), 2);
    if (reduced) { lurch = bang = fade = 0; puffs = []; scraps = []; leaves = []; tiles = []; return; }
    t += dt;
    causeAge += dt;
    scroll += dt * (over === "lost" ? 0.1 : over === "made" ? 0.15 : 1 + taut * 0.5) * (F.phone ? 0.6 : 1);
    fade = Math.max(0, fade - dt);
    lurch = Math.max(0, lurch - dt * 0.9); bang = Math.max(0, bang - dt * 1.4);
    for (const q of tiles) q.age += dt;
    tiles = tiles.filter((q) => q.age < 1.6);
    for (const q of scraps) { q.age += dt; q.vy += 260 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 6; }
    scraps = scraps.filter((q) => q.age < 1.6);
    /* The stovepipe: slow by itself, in rhythm on a good run, quick after work. */
    burst -= dt; puffIn -= dt;
    if (puffIn <= 0) { puffIn = (burst > 0 ? 0.13 : taut > 0.4 ? 0.42 : 0.85) * (slow ? 2 : 1); puffs.push({ x: -285, y: -66, age: 0, r: burst > 0 || taut > 0.4 ? 15 : 10 }); }
    /* Steam from a seam, when she is low or the crew is close to losing. */
    const leak = Math.max(clamp((42 - shown) / 30, 0, 1), clamp((strain - 0.55) / 0.4, 0, 1));
    if (leak > 0.05 && hash(Math.floor(t * 30)) < leak * 0.8) puffs.push({ x: -40 + hash(t) * 8, y: -112, age: 0, r: 7, steam: true });
    for (const q of puffs) { q.age += dt; if (q.steam) { q.x -= (40 + q.age * 60) * dt; q.y += (46 - q.age * 70) * dt; } else { q.x -= (70 + q.age * 50) * dt; q.y -= (46 - q.age * 18) * dt; } }
    puffs = puffs.filter((q) => q.age < (q.steam ? 0.9 : 1.9));
    if (shown < 15 && !over && leaves.length < 26 && hash(Math.floor(t * 40) + 3) < 0.6) {
      const x = F.cx + (hash(t * 3) - 0.45) * 560 * F.s;
      leaves.push({ x, y: treesAt(shown) + 6, vx: -50 - hash(t * 7) * 110, vy: -50 - hash(t * 11) * 70, a: hash(t) * 6, age: 0 });
    }
    for (const q of leaves) { q.age += dt; q.vy += 70 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 7; }
    leaves = leaves.filter((q) => q.age < 1.6);
  }

  /* ---------------- drawing ---------------- */
  function plane(layer, dy = 0, g = ctx) {
    const off = reduced ? 0 : ((scroll * layer.speed * F.s) % W + W) % W, x = -Math.round(off * dpr) / dpr;
    const y = Math.round((layer.y + dy) * dpr) / dpr;
    g.drawImage(layer.cv, x, y, layer.w, layer.h);
    if (x < 0) g.drawImage(layer.cv, x + layer.w - 1 / dpr, y, layer.w, layer.h);
  }
  function slide(bank, speed, alpha, g = ctx) {
    const off = reduced ? W * 0.13 : (((t * speed) % W) + W) % W;
    g.globalAlpha = alpha;
    const x = -Math.round(off * dpr) / dpr;
    const y = Math.round(bank.y * dpr) / dpr;
    g.drawImage(bank.cv, x, y, W, bank.h); g.drawImage(bank.cv, x + W - 1 / dpr, y, W, bank.h);
    g.globalAlpha = 1;
  }
  function goose(x, y, s, beat, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const up = Math.sin(beat) * 13;
    ctx.fillStyle = color("#4a3c34"); ctx.beginPath(); ctx.moveTo(2, -2); ctx.quadraticCurveTo(8, -up - 5, 17, -up * 1.5 - 3); ctx.quadraticCurveTo(10, -up * 0.3, 12, 1); ctx.fill();
    ctx.fillStyle = color("#7a6552"); ctx.beginPath(); ctx.ellipse(2, 0, 13, 5.4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = color("#efe6d6"); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(19, -2); ctx.lineTo(16, 3); ctx.fill();
    ctx.strokeStyle = color("#1c1a20"); ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-8, -1); ctx.quadraticCurveTo(-14, -2, -18, -6); ctx.stroke();
    ctx.fillStyle = color("#1c1a20"); ctx.beginPath(); ctx.ellipse(-19, -6.4, 4.4, 3, 0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-23, -7.4); ctx.lineTo(-27, -5.4); ctx.lineTo(-22, -4.6); ctx.fill();
    ctx.fillStyle = color("#f4efe4"); ctx.beginPath(); ctx.ellipse(-18.4, -5.4, 2, 1.6, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = color("#5f4e42"); ctx.beginPath(); ctx.moveTo(-6, -1); ctx.quadraticCurveTo(-2, -up - 9, 9, -up * 2 - 4); ctx.quadraticCurveTo(5, -up * 0.5, 8, 2); ctx.fill();
    ctx.restore();
  }
  /* Geese fly in a V, heading left. */
  function skein(x, y, s, n, color, gap = 1, wing = 5) {
    for (let i = 0; i < n; i++) {
      const rank = Math.ceil(i / 2), side = i & 1 ? 1 : -1;
      /* A slow wing, and birds a little lost in the air (birdPaint): a
         flock flashes where it is thick, dark, and quick. */
      goose(x + rank * 34 * s * gap, y + rank * side * 14 * s * gap + Math.sin(t * 2 + i) * 2 * s, s, reduced ? 1 : t * wing + i * 0.9, color);
    }
  }
  const birdPaint = (far) => (k) => css(world.L.paint(k, far));

  function lightning(g) {
    if (world.id !== "storm" || reduced) return;
    const period = 9.5, p = t % period, turn = Math.floor(t / period);
    /* Up over 1.3 s and down over 2.4: a glow in the cloud, never a flash. */
    const k = p < 1.3 ? ease(p / 1.3) : p < 3.7 ? 1 - ease((p - 1.3) / 2.4) : 0;
    stormAt = k;
    if (k <= 0.01) return;
    const x = W * (0.6 + hash(turn) * 0.34), y = H * (0.12 + hash(turn + 3) * 0.2), r = H * 0.66;
    g.globalCompositeOperation = "lighter"; g.globalAlpha = k * 0.62;
    g.drawImage(flare(), x - r, y - r * 0.7, r * 2, r * 1.4);
    g.globalAlpha = k * 0.7; g.strokeStyle = "#c9d6ff"; g.lineWidth = 1.6; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); let bx = x, by = y;
    g.moveTo(bx, by);
    for (let i = 0; i < 7; i++) { bx += (hash(turn * 9 + i) - 0.56) * H * 0.07; by += H * (0.03 + hash(turn + i * 5) * 0.035); g.lineTo(bx, by); }
    g.stroke();
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }

  let glowing = null;
  function flare() {
    if (glowing) return glowing;
    glowing = canvasOf(256, 256);
    const g = glowing.getContext("2d"), q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    q.addColorStop(0, "rgba(206,220,255,.85)"); q.addColorStop(0.35, "rgba(150,170,240,.35)"); q.addColorStop(1, "rgba(130,150,230,0)");
    g.fillStyle = q; g.fillRect(0, 0, 256, 256);
    return glowing;
  }
  /* The sky and the far land are laid into a spare picture, one plane in each
     frame, then shown: no frame pays for all of it. True when one is done. */
  function compose(of = world) {
    const g = spare.getContext("2d", { alpha: false }), far = of.layers.slice(0, -2);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (step_ === 0) g.drawImage(of.sky, 0, 0, W, H);
    else if (step_ <= far.length) {
      if (step_ === 2 && of === world) lightning(g);
      plane(far[step_ - 1], 0, g);
    } else {
      if (fog > 0.01) slide(of.banks[0], 9, fog * 0.9, g);
      [back, spare] = [spare, back]; step_ = 0;
      return true;
    }
    step_++;
    return false;
  }
  /* Rain: two strokes of short lines. */
  function rain() {
    const n = Math.round((W * H) / 3600), fall = reduced ? 0 : t * 620;
    ctx.lineCap = "round";
    for (const [half, color, wide] of [[0, "rgba(196,214,250,.26)", 1], [1, "rgba(206,224,255,.42)", 1.5]]) {
      ctx.strokeStyle = color; ctx.lineWidth = wide; ctx.beginPath();
      for (let i = half; i < n; i += 2) {
        const x = (((hash(i) * W - fall * 0.32) % W) + W) % W, y = (hash(i + 500) * H + fall * (1 + half * 0.25)) % H, len = 11 + hash(i + 900) * 15;
        ctx.moveTo(x, y); ctx.lineTo(x - len * 0.32, y + len);
      }
      ctx.stroke();
    }
  }

  /* What the ship is given to draw. */
  let over_ = null;
  function shipNow(height) {
    return {
      t, reduced, seats, close: F.close, zoom: zoomOf(), over: over_, hang: F.hang, scale: F.s * dpr, px: F.s * dpr,
      people, marks: reduced, damage: damageOf(height), torn, taut, strain, streak: taut, bang, duck: ease(clamp(duck, 0, 1)),
    };
  }

  function draw(view, dt = 0) {
    if (!W) resize();
    if (!W || !view) return;
    const began = performance.now();
    seats = view.seats && view.seats.length ? view.seats.slice(0, 8) : [{ mood: "rest" }];
    const leg = clamp(Math.floor(view.leg ?? 0), 0, PLACES.length - 1);
    setLeg(leg);
    const over = view.over || ended;
    over_ = over;
    if (!held) step(Math.min(0.1, Math.max(0, dt)), view, over);
    if (!world) {
      /* The first place is still being painted: its sky stands in. */
      const sky = PLACES[leg].hour.sky, g = ctx.createLinearGradient(0, 0, 0, canvas.height);
      sky.forEach((color, i) => g.addColorStop(i / 2, color));
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
      return;
    }
    const { ship, id } = world;

    if (!held) frames++;
    /* While a new leg is being taken up, the spare picture is its own. */
    if (coming || held) { /* the far land stands */ }
    else if (reduced) { step_ = 0; while (!compose()) { /* a still picture, whole */ } }
    else if (!slow || frames % 2) compose();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(back, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (id === "geese") {
      const span = W + 500, along = reduced ? W * 0.72 : span - ((t * 34) % span) - 250;
      skein(along, H * 0.17, 0.62 * Math.max(0.7, F.s), 9, birdPaint(0.6));
      skein(((along + W * 0.5) % span) - 100, H * 0.36, 0.42 * Math.max(0.7, F.s), 7, birdPaint(0.78));
    }
    /* The land nearest under the ship moves fastest and is laid every frame. */
    plane(world.layers[world.layers.length - 2]);

    /* The camp ahead. */
    /* It comes up out of the air where it stands: sliding in, its striped
       tents passed a point often enough to flash. */
    const cs = world.camp, campShow = camp > 0.004;
    const drawCamp = () => { ctx.save(); ctx.globalAlpha = ease(clamp(camp, 0, 1)); cs.draw(ctx, F.campX, F.campY, t, ease(clamp(flag, 0, 1)), reduced); ctx.restore(); };
    if (campShow && !F.phone) drawCamp();

    /* The ship. */
    const s = F.s, n = seats.length;
    /* No shake when the crew is near losing: the ship's hard edges flashed
       with it (check-crew-flash). The steam and the list say it. */
    const bob = reduced || over === "lost" ? 0 : Math.sin(t * 1.3) * 4 * s;
    const x = F.cx - (F.phone && !F.close ? ease(camp) * W * 0.07 : 0) + (over === "made" ? ease(clamp(flag, 0, 1)) * (F.wide ? 46 : 0) : 0) - (lurch > 0 ? 4 * s * Math.sin((1 - lurch) * Math.PI) : 0);
    const y = gyAt(shown) + bob + (over === "lost" ? (1 - clamp(shown / 30, 0, 1)) * 14 * s : 0);
    /* The tilt is held until it has truly changed: stepping to and fro
       between two angles, the hull's edges flashed. */
    const lean = list - (lurch > 0 ? 0.012 * Math.sin((1 - lurch) * Math.PI) : 0);
    if (Math.abs(lean - angle_) > 0.006) angle_ = lean;
    const angle = angle_;
    pose = { x, y, angle, s };
    ctx.save();
    /* Upright and on whole pixels, the ship is a plain copy. */
    const turn = Math.abs(angle) < 0.004 ? 0 : angle;
    ctx.translate(Math.round(x * dpr) / dpr, Math.round((y - 60 * s) * dpr) / dpr); ctx.rotate(turn); ctx.translate(0, 60 * s); ctx.scale(s, s);
    const smoke = mix(world.L.haze, "#ffffff", world.L.lamps > 0.6 ? 0.34 : 0.7);
    for (const q of puffs) {
      if (q.steam) continue;
      const k = q.age / 1.9;
      ctx.fillStyle = css(smoke, 0.72 * (1 - k)); ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1 + k * 2), 0, TAU); ctx.fill();
    }
    ship.draw(ctx, shipNow(clamp(view.height ?? 100, 0, 100)));
    for (const q of puffs) {
      if (!q.steam) continue;
      const k = q.age / 0.9;
      ctx.fillStyle = `rgba(240,244,255,${0.46 * (1 - k)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.6 + k * 2.4), 0, TAU); ctx.fill();
    }
    /* The bang of canvas where an order ran out, and what it throws off. */
    if (bang > 0.45 && torn) {
      const [bx, by] = TEARS[torn - 1], k = (1 - bang) / 0.55;
      ctx.strokeStyle = `rgba(255,240,204,${1 - k})`; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3, r0 = 46 + k * 40, r1 = r0 + 34; ctx.moveTo(bx + Math.cos(a) * r0, by + Math.sin(a) * r0); ctx.lineTo(bx + Math.cos(a) * r1, by + Math.sin(a) * r1); }
      ctx.stroke();
    }
    for (const q of scraps) {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(1, 0.35 + Math.abs(Math.sin(q.a * 1.7)) * 0.65);
      ctx.fillStyle = ship.lit(q.k); ctx.beginPath(); ctx.moveTo(-q.size, -q.size * 0.4); ctx.lineTo(q.size * 0.8, -q.size * 0.7); ctx.lineTo(q.size * 0.4, q.size * 0.8); ctx.fill();
      ctx.strokeStyle = "#3a2430"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    ctx.restore();

    /* The treetops, in front: they reach the ship as she sinks. Once the
       run is over the ship may settle into them, windows and all. */
    const front = () => {
      const reach = treesAt(shown) - F.treeLo - (over === "lost" ? (1 - clamp(shown / 30, 0, 1)) * 20 * s : 0);
      plane(world.layers[world.layers.length - 1], Math.max(0, reach));
      if (campShow && F.phone) drawCamp();
      for (const q of leaves) {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a);
        ctx.globalAlpha = clamp((1.6 - q.age) * 2, 0, 1);
        ctx.fillStyle = q.a % 2 > 1 ? "#a9c85a" : "#e5a93f"; ctx.beginPath(); ctx.ellipse(0, 0, 7 * Math.max(0.6, s), 3.4 * Math.max(0.6, s), 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
    if (!bare) { if (over) front(); else clearOfWindows(front); }
    /* Framed close, the fog is thinned, so that the windows still show. */
    if (fog > 0.01) slide(world.banks[1], 26, F.close ? fog * 0.4 : fog);
    if (id === "storm") rain();
    if (duck > 0.02 && !reduced && !bare) { if (over) allHands(x, y); else clearOfWindows(() => allHands(x, y)); }
    swaps(n);
    if (fade > 0 && snapshot) { ctx.globalAlpha = ease(Math.min(1, fade / 0.6)); ctx.drawImage(snapshot, 0, 0, W, H); ctx.globalAlpha = 1; }
    /* A guard for weak devices: when drawing runs long, the slow layers (the
       far land, its fog, the smoke) are renewed half as often. */
    mean += (performance.now() - began - mean) * 0.05;
    slow = mean > 9 || (slow && mean > 7);
  }

  /* Each window with its frame, its badge and the room for its dots, in the
     ship's units. */
  const windowAreas = () => seats.map((_, i) => {
    const b = windowBox(i, seats.length), top = F.close ? b.y - 15 : -32;
    return { x: b.x - 3, y: top, w: b.w + 6, h: b.y + b.h + 6 - top };
  });
  /* Draw with every window cut out, where the ship stands now. */
  function clearOfWindows(paint) {
    const { x, y, angle, s } = pose;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H);
    ctx.save(); ctx.translate(x, y - 60 * s); ctx.rotate(angle); ctx.translate(0, 60 * s); ctx.scale(s, s);
    for (const a of windowAreas()) ctx.rect(a.x, a.y, a.w, a.h);
    ctx.restore();
    ctx.clip("evenodd");
    paint();
    ctx.restore();
  }
  /* For the gate (scripts/check-crew.mjs): the same moment drawn with and
     without what stands in front of the ship, and the points that differ,
     counted in each window and over the rest of the stage. */
  function probe(view) {
    if (!world || !pose) return null;
    const read = (without) => {
      bare = without; held = true;
      draw(view, 0);
      bare = held = false;
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const a = read(false), b = read(true);
    draw(view, 0);
    const { x, y, angle, s } = pose, c = Math.cos(angle), n = Math.sin(angle), areas = windowAreas(), edge = 1.5 / s;
    const windows = areas.map(() => 0);
    let elsewhere = 0, points = 0;
    for (let py = 0; py < canvas.height; py++) for (let px = 0; px < canvas.width; px++) {
      const i = (py * canvas.width + px) * 4;
      const dx = px / dpr - x, dy = py / dpr - (y - 60 * s), u = (dx * c + dy * n) / s, v = (dy * c - dx * n) / s - 60;
      const at = areas.findIndex((r) => u > r.x + edge && u < r.x + r.w - edge && v > r.y + edge && v < r.y + r.h - edge);
      if (at >= 0) points++;
      if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) < 24) continue;
      if (at >= 0) windows[at]++; else elsewhere++;
    }
    return { windows, points, elsewhere };
  }

  /* What the crew ducks from: geese across the bow, a pine top close by, or
     a gust. */
  function allHands(x, y) {
    const s = F.s, k = ease(clamp(duck, 0, 1));
    ctx.globalAlpha = k;
    if (cause === "geese") {
      /* Big and close, so slow of wing and pale as the air they cross: dark
         and quick they flashed against the cloud (check-crew-flash). */
      const span = W + 420 * s, at = W * 0.78 - ((causeAge * W * 0.17) % span);
      skein(at < -300 * s ? at + span : at, y - 52 * s, 1.75 * Math.max(0.62, s), 9, birdPaint(0.72), 0.95, 3);
    } else if (cause === "pine") {
      const tr = world.tree, span = W + tr.w * 2, at = W * 0.78 - ((causeAge * W * 0.28) % span);
      ctx.globalAlpha = 1;
      /* Its top passes under the gondola, below the windows. */
      ctx.drawImage(tr.cv, at < -tr.w ? at + span : at, Math.max(H - tr.h * 0.96 * k, gyAt(shown) + 118 * s), tr.w, tr.h);
    }
    ctx.globalAlpha = k;
    ctx.lineCap = "round"; ctx.strokeStyle = "#fff6e4";
    const many = cause === "gust" ? 18 : 6;
    for (let i = 0; i < many; i++) {
      const span = W * 1.6, len = (50 + hash(i + 3) * 130) * Math.max(0.5, s);
      const px = ((((hash(i) * span - t * (620 + hash(i + 9) * 460)) % span) + span) % span) - W * 0.3;
      const py = H * (0.06 + 0.86 * ((i + hash(i + 17) * 0.7) / many));
      ctx.lineWidth = i % 3 ? 2 : 3.6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + len, py);
      if (i % 4 === 0) ctx.arc(px + len, py - len * 0.09, len * 0.09, Math.PI / 2, -Math.PI * 0.8, true);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /* A point of the ship on the stage. */
  function at(px, py) {
    const { x, y, angle, s } = pose, c = Math.cos(angle), n = Math.sin(angle), ux = px * s, uy = (py + 60) * s;
    return [x + ux * c - uy * n, y - 60 * s + ux * n + uy * c];
  }
  function bounds(bx, by, bw, bh) {
    const pts = [at(bx, by), at(bx + bw, by), at(bx, by + bh), at(bx + bw, by + bh)], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }
  /* Where each window and the ship stand, in the canvas's CSS pixels. */
  function layout() {
    if (!pose) {
      if (!F) resize();
      if (!F) return { windows: [], dots: [], ship: { x: 0, y: 0, w: 0, h: 0 } };
      pose = { x: F.cx, y: gyAt(shown ?? 70), angle: 0, s: F.s };
    }
    return {
      windows: seats.map((_, i) => { const b = windowBox(i, seats.length); return bounds(b.x, b.y, b.w, b.h); }),
      dots: seats.map((_, i) => { const b = dotsBox(i, seats.length, F.close, zoomOf()); return bounds(b.x, b.y, b.w, b.h); }),
      ship: bounds(SHIP.left, SHIP.top, SHIP.right - SHIP.left, F.hang - SHIP.top),
    };
  }
  /* A control tile blown from one window to another. */
  function swaps(n) {
    const s = F.s;
    for (const q of tiles) {
      const mid = (i) => { const b = windowBox(clamp(i | 0, 0, n - 1), n); return at(b.x + b.w / 2, b.y + b.h * 0.3); };
      const a = mid(q.from), b = mid(q.to), k = ease(clamp(q.age / 1.4, 0, 1)), size = Math.max(16, 46 * s);
      const x = lerp(a[0], b[0], k), y = Math.max(size, lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * Math.max(size * 2, 130 * s));
      /* It sails over: no spin and no streaks behind it, which flashed. */
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "#c58a50"; ctx.strokeStyle = "#2a1c22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff3d8"; ctx.beginPath(); ctx.arc(0, 0, size * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(size * 0.18, -size * 0.18); ctx.stroke();
      ctx.restore();
    }
  }

  function setOptions(opts = {}) {
    if (opts.close !== undefined) close = !!opts.close;
    if (opts.reduced !== undefined && !!opts.reduced !== reduced) { reduced = !!opts.reduced; fade = 0; }
  }
  return { resize, draw, on, setOptions, layout, probe, prepare, figures: () => people.ready, people, close: () => { if (worker) worker.terminate(); worker = false; } };
}
