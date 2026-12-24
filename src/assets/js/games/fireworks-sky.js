/* The sky of Fireworks (games/fireworks.js): one canvas with a night
   sky, a skyline (games/fireworks-places.js), rockets and bursts
   (games/fireworks-shapes.js). It knows nothing of the rules: the game
   tells it what went up, what was set off and what lapsed, and it can
   play the same list back (the end card's Watch it again).

   COST. Sparks live in one pool of flat arrays, MAX of them and never
   more, and are drawn in batches, one stroke for each color and
   brightness, so a full sky is a few dozen strokes. The sky and the
   stars are painted once for each size. The gate holds a frame to 4 ms
   at the 95th percentile.

   THE CROWD (an endless show) is fifty figures at the foot of the stage,
   one for each two people, those at the edges the first to go. The place
   can change under them, faded through the night.

   REDUCED MOTION. No sparks and no rockets: a word lights one still
   burst, drawn from the same dots, which fades where it stands.

   COLOR. The stage keeps a night of its own in both themes (CLAUDE.md;
   plans/games.md, section 9, rule 2): five stage colors, kept in the
   game's stylesheet as --fw-1 to --fw-5 beside the sky's own, and read
   from there. */

import { shapeOf } from "./fireworks-shapes.js";
import { placeArt } from "./fireworks-places.js";
import { mulberry32 } from "../util/rng.js";

const TAU = Math.PI * 2;
export const MAX = 1200;
const HELD_BURSTS = 14;             // the most a volley keeps hanging, the latest first
const GOLD = 0, WHITE = 4;
const LEVELS = [1, 0.6, 0.28];

export function createSky(canvas, { place, reduced = false, rand = Math.random }) {
  const ctx = canvas.getContext("2d");
  const css = getComputedStyle(canvas);
  const ink = (n, or) => css.getPropertyValue(n).trim() || or;
  const colors = [1, 2, 3, 4, 5].map((i) => ink(`--fw-${i}`, "#fff"));
  const night = ink("--fw-sky", "#0c1220"), dark = ink("--fw-ground", "#04060c"), edge = ink("--fw-edge", "#33415f"), sea = ink("--fw-sea", "#0a1322"), far = ink("--fw-far", "#9aa6c2");
  const between = (a, b) => a + rand() * (b - a);

  let w = 0, h = 0, u = 300, dpr = 1, t = 0, art = null, back = null, lit = 0, wantLit = 0, flash = 0;
  /* The pool. */
  const X = new Float32Array(MAX), Y = new Float32Array(MAX), VX = new Float32Array(MAX), VY = new Float32Array(MAX);
  const DRAG = new Float32Array(MAX), FALL = new Float32Array(MAX), AGE = new Float32Array(MAX), LIFE = new Float32Array(MAX), TAIL = new Float32Array(MAX), BLINK = new Float32Array(MAX), OX = new Float32Array(MAX), OY = new Float32Array(MAX);
  const COLOR = new Uint8Array(MAX), BIG = new Uint8Array(MAX), HELD = new Int32Array(MAX), NEXT = new Int16Array(MAX);
  const heads = new Int16Array(30);
  let cursor = 0;
  let rockets = [], stills = [], later = [], volley = 0;

  function spark(x, y, vx, vy, drag, fall, life, color, big, tail, held) {
    /* The next free place; with none, the next one along gives way. */
    let i = cursor;
    for (let n = 0; n < MAX; n++) { i = (i + 1) % MAX; if (!LIFE[i]) break; }
    if (LIFE[i]) i = (cursor + 1) % MAX;
    cursor = i;
    X[i] = OX[i] = x; Y[i] = OY[i] = y; VX[i] = vx; VY[i] = vy; DRAG[i] = drag; FALL[i] = fall; AGE[i] = 0; LIFE[i] = life;
    COLOR[i] = color; BIG[i] = big; TAIL[i] = tail; HELD[i] = held; BLINK[i] = rand() * TAU;
  }

  function burst(b) {
    const held = b.held && b.held === volleyId ? ++volley : 0;
    if (reduced) {
      stills.push({ ...b, t0: t, held: held > 0, let: 0 });
      if (stills.length > 30) stills.shift();
      return;
    }
    if (b.dud) {
      for (let i = 0; i < 12; i++) { const a = rand() * TAU, v = b.r * between(1, 2.4); spark(b.x, b.y, Math.cos(a) * v, Math.sin(a) * v, 3.4, u * 0.05, between(0.5, 0.9), WHITE, 0, 0.02, 0); }
      return;
    }
    flash = Math.min(1, flash + 0.3 + b.r / u);
    flashColor = b.c1;
    const s = shapeOf(b.shape), drag = 3.2, turn = b.shape === "pinwheel" || b.shape === "plain" || b.shape === "wide" ? rand() * TAU : 0;
    const co = Math.cos(turn), si = Math.sin(turn);
    const copies = b.rich && !reduced ? 2 : 1;
    for (let c = 0; c < copies; c++) for (const [dx, dy, second] of s.dots) {
      if (c && rand() < 0.5) continue;
      const r = b.r * (c ? between(0.35, 0.7) : between(0.96, 1.04));
      const x = (dx * co - dy * si) * r, y = (dx * si + dy * co) * r;
      spark(b.x, b.y, x * drag, y * drag, drag, u * s.fall, (b.life || 1.25) * s.hang * between(0.85, 1.15), second || c ? b.c2 : b.c1, c ? 0 : 1, 0.05 * s.tail, held);
    }
  }
  let flashColor = GOLD, volleyId = 1;

  /* What went up, in shares of the stage, so it can be played back at
     another size. `held` marks a rocket that joins the volley. */
  function launch(o) {
    const at = { x: o.x * w, y: o.y * h, r: o.r * u, shape: o.shape, c1: o.c1, c2: o.c2, rich: o.rich, dud: o.dud, life: o.life, held: o.held ? volleyId : 0 };
    if (reduced) { later.push({ t: t + Math.min(0.12, o.lead || 0), run: () => burst(at) }); return; }
    const x0 = (o.from == null ? o.x : o.from) * w;
    rockets.push({ ...at, t0: t, lead: o.lead || 0.4, x0, y0: art.floorAt(x0) - 6, bend: between(-0.03, 0.03) * u, small: !!o.small });
    if (rockets.length > 90) rockets.shift();
  }
  const pathOf = (r, p) => [r.x0 + (r.x - r.x0) * p + Math.sin(p * Math.PI) * r.bend, r.y0 + (r.y - r.y0) * (1 - (1 - p) * (1 - p))];

  /* The volley leaves the sky: thrown outward when it is set off, let
     fall when it lapses. */
  function release(outward) {
    for (let i = 0; i < MAX; i++) {
      if (!LIFE[i] || !HELD[i]) continue;
      HELD[i] = 0;
      if (outward) {
        const a = rand() * TAU, v = u * between(0.2, 0.75);
        VX[i] = Math.cos(a) * v; VY[i] = Math.sin(a) * v; DRAG[i] = 1.6; FALL[i] = u * 0.2; AGE[i] = 0; BIG[i] = 0; LIFE[i] = between(0.5, 1.1);
        if (rand() < 0.3) COLOR[i] = WHITE;
      } else { FALL[i] = u * 0.25; DRAG[i] = 1.5; LIFE[i] = AGE[i] + between(0.4, 0.8); }
    }
    for (const s of stills) if (s.held) { s.held = false; s.let = t; }
    volley = 0; volleyId++;
    if (outward) flash = 1;
  }

  /* ---- the crowd ---- */
  const FIGURES = 50, ROW = FIGURES / 2;
  let people = null, watching = 0, cheer = 0;
  function seatPeople() {
    if (!people) return;
    const r = mulberry32(2609), k = Math.max(0.5, Math.min(1.5, (u - 130) / 300)), wide = Math.min(w - 20, ROW * 28.8 * k);
    people.k = k; people.bank = 16 * k;
    people.list.forEach((f, i) => {
      const row = i % 2, n = (i - row) / 2;
      f.row = row; f.x = (w - wide) / 2 + (wide * (n + 0.5 + row * 0.5)) / (ROW + 0.5) + (r() - 0.5) * 3 * k;
      f.k = k * (0.92 + r() * 0.16); f.up = r() < 0.4; f.rank = Math.abs(n - ROW / 2) + r() * 7;
    });
    [...people.list].sort((a, b) => a.rank - b.rank).forEach((f, i) => { f.rank = i; });
  }
  function crowd(n) {
    if (!people) { people = { list: Array.from({ length: FIGURES }, () => ({ here: 0 })) }; seatPeople(); watching = Math.ceil(n / 2); for (const f of people.list) f.here = f.rank < watching ? 1 : 0; return; }
    watching = Math.ceil(n / 2);
  }
  /* A figure comes up from below the bank and goes down behind it. */
  function movePeople(dt) {
    cheer = Math.max(0, cheer - dt);
    for (const f of people.list) { const want = f.rank < watching ? 1 : 0; f.here = reduced ? want : f.here + Math.max(-dt * 1.6, Math.min(dt * 2.4, want - f.here)); }
  }
  function drawPeople() {
    ctx.fillStyle = dark; ctx.fillRect(0, h - people.bank, w, people.bank);
    for (const row of [0, 1]) {
      ctx.fillStyle = row ? colors[WHITE] : far; ctx.strokeStyle = dark; ctx.lineWidth = 1.4;
      const foot = h - (row ? 0 : 10 * people.k), arms = [];
      for (const f of people.list) {
        if (f.row !== row || f.here <= 0.01) continue;
        const z = f.k, y = foot + (1 - f.here) * 30 * z;
        ctx.beginPath();
        ctx.moveTo(f.x - 7.5 * z, y + z); ctx.lineTo(f.x - 7.5 * z, y - 9 * z);
        ctx.quadraticCurveTo(f.x - 7.5 * z, y - 16 * z, f.x, y - 16 * z); ctx.quadraticCurveTo(f.x + 7.5 * z, y - 16 * z, f.x + 7.5 * z, y - 9 * z); ctx.lineTo(f.x + 7.5 * z, y + z); ctx.closePath();
        ctx.moveTo(f.x + 4.7 * z, y - 21.3 * z); ctx.arc(f.x, y - 21.3 * z, 4.7 * z, 0, TAU);
        ctx.fill(); ctx.stroke();
        if (f.up && cheer > 0) arms.push([f.x, y, z]);
      }
      if (!arms.length) continue;
      ctx.strokeStyle = row ? colors[WHITE] : far; ctx.lineWidth = 3.2 * people.k; ctx.beginPath();
      for (const [x, y, z] of arms) { ctx.moveTo(x - 6 * z, y - 10 * z); ctx.lineTo(x - 10.5 * z, y - 22 * z); ctx.moveTo(x + 6 * z, y - 10 * z); ctx.lineTo(x + 10.5 * z, y - 22 * z); }
      ctx.stroke();
    }
  }
  /* Another place: the night closes over this one and opens on the next. */
  let veil = 0, going = "";
  function go(id) {
    if (reduced || !w) { place = id; if (w) resize(w, h); return; }
    going = id; veil = Math.max(veil, 0.001);
  }
  function moveVeil(dt) {
    if (going) { veil = Math.min(1, veil + dt * 1.8); if (veil >= 1) { place = going; going = ""; resize(w, h); } }
    else if (veil) veil = Math.max(0, veil - dt * 1.4);
  }

  function resize(nw, nh) {
    if (!nw || !nh) return;
    w = nw; h = nh;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    u = Math.max(150, Math.min(720, Math.min(w * 0.95, h)));
    art = placeArt(place, w, h, u);
    seatPeople();
    back = document.createElement("canvas");
    back.width = canvas.width; back.height = canvas.height;
    const b = back.getContext("2d");
    b.scale(dpr, dpr);
    b.fillStyle = night; b.fillRect(0, 0, w, h);
    b.fillStyle = colors[WHITE];
    let seed = 91;
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0, n = Math.min(90, Math.max(24, (w * h) / 9000)); i < n; i++) {
      b.globalAlpha = 0.2 + r() * 0.4;
      const z = r() < 0.15 ? 2 : 1.2;
      b.fillRect(r() * w, r() * art.ground * 0.86, z, z);
    }
    paint();
  }

  function step(dt) {
    t += dt;
    if (people) movePeople(dt);
    if (veil) moveVeil(dt);
    for (let i = later.length - 1; i >= 0; i--) if (later[i].t <= t) later.splice(i, 1)[0].run();
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i], p = (t - r.t0) / r.lead;
      if (p >= 1) { rockets.splice(i, 1); burst(r); }
      else if (!r.small && rand() < dt * 34) { const [x, y] = pathOf(r, Math.max(0, p)); spark(x, y, between(-14, 14), between(8, 36), 2, u * 0.1, between(0.2, 0.4), GOLD, 0, 0.02, 0); }
    }
    const oldest = volley - HELD_BURSTS;
    for (let i = 0; i < MAX; i++) {
      if (!LIFE[i]) continue;
      AGE[i] += dt;
      let fall = FALL[i];
      if (HELD[i]) {
        if (HELD[i] <= oldest) HELD[i] = 0;
        else if (AGE[i] > LIFE[i] * 0.5) { AGE[i] = LIFE[i] * 0.5; fall = Math.min(fall, u * 0.03); }
      }
      if (AGE[i] >= LIFE[i] || Y[i] > art.ground + 4) { LIFE[i] = 0; HELD[i] = 0; continue; }
      const d = Math.exp(-DRAG[i] * dt);
      VX[i] *= d; VY[i] = VY[i] * d + fall * dt;
      X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
    }
    flash *= Math.exp(-3.4 * dt);
    lit += (Math.min(wantLit, art.lights.length) - lit) * Math.min(1, dt * (wantLit < lit ? 3 : 6));
  }

  /* The rocket on its stand, a band filled for each letter typed. */
  let stand = null;
  function drawStand(thin) {
    const k = Math.max(0.9, Math.min(1.7, u / 330)), seg = 4.6 * k, wide = 8 * k, x = stand.x * w;
    const foot = art.floorAt(x), base = foot - u * 0.11, top = base - stand.of * seg, done = stand.typed * seg;
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.5; ctx.strokeStyle = colors[WHITE];
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, foot + 4); ctx.stroke();
    ctx.fillStyle = night;
    ctx.beginPath();
    ctx.moveTo(x - wide / 2, base); ctx.lineTo(x - wide / 2, top); ctx.lineTo(x, top - wide); ctx.lineTo(x + wide / 2, top); ctx.lineTo(x + wide / 2, base); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stand.bad ? edge : colors[stand.color];
    ctx.fillRect(x - wide / 2, base - done, wide, done);
    ctx.lineWidth = thin; ctx.stroke();
  }

  function drawSparks(line) {
    heads.fill(-1);
    for (let i = 0; i < MAX; i++) {
      if (!LIFE[i]) continue;
      const p = AGE[i] / LIFE[i];
      let level = p < 0.6 ? 0 : p < 0.82 ? 1 : 2;
      if (HELD[i] && Math.sin(t * 6 + BLINK[i]) < -0.4) level = 1;
      const k = (COLOR[i] * 3 + level) * 2 + BIG[i];
      NEXT[i] = heads[k]; heads[k] = i;
    }
    for (let k = 0; k < 30; k++) {
      if (heads[k] < 0) continue;
      const alpha = LEVELS[(k >> 1) % 3];
      ctx.strokeStyle = colors[Math.floor(k / 6)];
      /* The streak, then the spark at its head. */
      ctx.globalAlpha = alpha * 0.45; ctx.lineWidth = line; ctx.beginPath();
      for (let i = heads[k]; i >= 0; i = NEXT[i]) {
        ctx.moveTo(X[i], Y[i]);
        /* A spark at rest keeps a streak back toward its burst, so the
           burst still reads as one. */
        if (HELD[i] || (BIG[i] && AGE[i] > 0.35 && AGE[i] < LIFE[i] * 0.85)) ctx.lineTo(X[i] + (OX[i] - X[i]) * 0.38, Y[i] + (OY[i] - Y[i]) * 0.38);
        else ctx.lineTo(X[i] - VX[i] * TAIL[i], Y[i] - VY[i] * TAIL[i]);
      }
      ctx.stroke();
      ctx.globalAlpha = alpha; ctx.lineWidth = line * (k & 1 ? 2.2 : 1.4); ctx.beginPath();
      for (let i = heads[k]; i >= 0; i = NEXT[i]) { ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] - VX[i] * 0.008 + 0.02, Y[i] - VY[i] * 0.008); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function drawStills(line) {
    for (let i = stills.length - 1; i >= 0; i--) {
      const s = stills[i];
      let a = Math.min(1, (t - s.t0) / 0.15);
      if (s.let) a *= 1 - (t - s.let) / 0.8;
      else if (!s.held) a *= Math.min(1, 1.9 - (t - s.t0) / 0.8);
      if (a <= 0) { if (t - s.t0 > 0.15) stills.splice(i, 1); continue; }
      const dots = shapeOf(s.shape).dots;
      for (const second of [0, 1]) {
        ctx.globalAlpha = a * (s.dud ? 0.4 : 1);
        ctx.strokeStyle = colors[s.dud ? WHITE : second ? s.c2 : s.c1];
        ctx.lineWidth = line * 2.4;
        ctx.beginPath();
        for (const d of dots) if (d[2] === second) {
          const x = s.x + d[0] * s.r, y = s.y + d[1] * s.r;
          ctx.moveTo(s.x + d[0] * s.r * 0.86, s.y + d[1] * s.r * 0.86); ctx.lineTo(x + 0.02, y);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function paint() {
    if (!back) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(back, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const line = Math.max(1, Math.min(1.8, u / 330));
    if (reduced) drawStills(line); else drawSparks(line);
    ctx.strokeStyle = colors[GOLD];
    for (const r of rockets) {
      const p = Math.max(0, (t - r.t0) / r.lead);
      ctx.globalAlpha = 0.9; ctx.lineWidth = line * (r.small ? 1.5 : 2.2);
      ctx.beginPath();
      for (let q = 0; q < 5; q++) { const [x, y] = pathOf(r, Math.max(0, p - q * 0.05)); if (q) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (stand && !reduced) drawStand(line);
    if (art.water) {
      ctx.fillStyle = sea; ctx.fillRect(0, art.water, w, h - art.water);
      if (!reduced) drawWater(line);
    }
    ctx.fillStyle = dark; ctx.fill(art.fill);
    ctx.strokeStyle = edge; ctx.lineWidth = 1.2; ctx.stroke(art.fill);
    ctx.lineWidth = 1; ctx.stroke(art.lines);
    /* A burst lights the edges of the town for a moment. */
    if (flash > 0.04 && !reduced) {
      ctx.globalAlpha = Math.min(0.7, flash * 0.6);
      ctx.strokeStyle = colors[flashColor]; ctx.lineWidth = 1.5; ctx.stroke(art.fill);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = colors[GOLD];
    ctx.beginPath();
    for (let i = 0, n = Math.round(lit); i < n && i < art.lights.length; i++) {
      const [x, y, lw, lh, round] = art.lights[i];
      if (round) { ctx.moveTo(x + lw, y + lw / 2); ctx.arc(x + lw / 2, y + lw / 2, lw / 2, 0, TAU); } else ctx.rect(x, y, lw, lh);
    }
    ctx.fill();
    if (veil) { ctx.globalAlpha = veil * veil * (3 - 2 * veil); ctx.fillStyle = night; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
    if (people) drawPeople();
  }
  /* Every fourth spark, in the water below it, as a short line. */
  function drawWater(line) {
    const deep = h - art.water;
    ctx.lineWidth = line * 1.2; ctx.globalAlpha = 0.5;
    for (let c = 0; c < 5; c++) {
      ctx.strokeStyle = colors[c];
      ctx.beginPath();
      for (let i = c % 4; i < MAX; i += 4) {
        if (!LIFE[i] || COLOR[i] !== c || AGE[i] > LIFE[i] * 0.8) continue;
        const y = art.water + deep * (0.08 + 0.86 * Math.max(0, Math.min(1, (art.water - Y[i]) / art.water)));
        const half = (3 + ((i * 7) % 8)) * line, x = X[i] + Math.sin(t * 2.2 + y * 0.4) * 3;
        ctx.moveTo(x - half, y); ctx.lineTo(x + half, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  return {
    resize, launch, release, step, paint, crowd, go,
    /* Arms go up for a moment. */
    cheer(s = 0.9) { cheer = reduced ? 0 : s; },
    get people() { return people ? people.list.filter((f) => f.here > 0.5).length : 0; },
    get place() { return going || place; },
    after(s, run) { later.push({ t: t + s, run }); },
    stand(v) { stand = v; },
    /* A volley lights the town, all of it by fourteen rockets. */
    lightsFor: (n) => (n ? Math.min(1, 0.06 + n / 14) : 0),
    light(share) { wantLit = share * (art ? art.lights.length : 0); },
    clear() { LIFE.fill(0); HELD.fill(0); rockets = []; stills = []; later = []; volley = 0; stand = null; flash = 0; lit = 0; wantLit = 0; },
    get sparks() { let n = 0; for (let i = 0; i < MAX; i++) if (LIFE[i]) n++; return n; },
    get stills() { return stills.length; },
    get rockets() { return rockets.length; },
    get lit() { return Math.round(lit); },
  };
}
