/* The ground of the Fireworks game, in planes. A place (places.js) is data:
   a list of planes from the sky's edge to the feet of the crowd, each a list
   of parts drawn with the kit. This lays them, drifts them, and lights them.

   TWICE PAINTED. Each plane is painted once in the light of the hour, with
   its lamps and windows, and once bare: paint alone. While a burst is open,
   its color is poured into a small picture of the light, from where it
   stands, and the bare plane is shown through that. So a burst over the
   harbor reddens the near roofs, leaves the far hills, and never lights the
   inside of a dark doorway. Both are painted once for each size; a frame
   only lays them down.

   A plane that is `dark` takes no light from a burst, which saves its bare
   painting and most of its cost: for one too far off to show it.

   WHAT IT OFFERS (the other games draw with it too, plans/games-art.md)
     const land = createScenery(place, { w, h, dpr, hour, season, weather,
                                         reduced, people })
       place      a drawing from places/, or one of the same form:
                  { seed, planes: [{ up, far, drift, tall, paint(p), live(g, env),
                    behind(g, env), water, wet, dark }], crowd, foot, hours,
                    always, moon, heaven, over, falls }
       hour       night, dusk, dawn, day; season spring to winter; weather
                  clear, rain, snow, fog
     land.sky(g)              the sky, once for each size, on a canvas behind
     land.draw(g, t, dt, o)   a frame of the ground, on a canvas in front, at
                  t seconds. o: glows [{ at, x, y, r, rgb, k, lasts }], what
                  is alight and lights the place; u, the size of a shell;
                  under [sky, what flies], for the water to show; low, a
                  canvas of what burns on the ground; boards; dim, 0 to 1;
                  sharp, the dots to a pixel of g, when fewer than dpr; top,
                  how far down the stage g begins, when it is no more than a
                  band of it
     land.parts(g, t, dt, o)  the same frame as an iterator, a piece a step;
                  each step gives the name of the piece that comes next, so
                  that the caller can learn what each one takes
     land.crowd(share), land.cheer(seconds), land.people
     land.foot, land.at(x, up)   where the ground is, in px of the stage
     scaleOf(h)               px to a unit, for a stage h px tall
   It is made again when the size, hour, season, or weather changes.

   KEEPING TO THE FRAME (measured at 390 px, a processor slowed four times)
     1. Never read a canvas in the frame that draws it (drawImage of a canvas
        still being drawn, getImageData): the browser must finish it first.
     2. What does not move is painted once and laid down whole. The planes
        are; a game's own still things should be too.
     3. Draw once for each frame of the screen, however many steps it holds.
     4. Watch the time a frame takes and the gap between two. When either is
        long, drop the wide soft glows and smoke first, then sharpness.
     5. Then let the ground wait: land.parts() draws it a piece at a time on
        a canvas out of sight, in what the rest of the frame leaves it, and
        it is shown whole. Learn what each piece takes, by its name, and do
        not begin one that will not fit.
     6. What answers a key is drawn in every frame, whatever waits.
   games/fireworks-stage.js (step, paintSome) does all six.

   Units: a plane is in its own units, y 0 at its foot and up less than 0,
   scale() of them to a pixel. x 0 is the middle of the stage, so a phone
   sees the middle of a picture whose sides are for a wide screen. */
import { mulberry32 } from "../../util/rng.js";
import { MOST, lightOf, css, rgb, mix } from "./light.js";
import { person, suited } from "./kit.js";

const TAU = Math.PI * 2, DEEP = 60;
export const scaleOf = (h) => Math.max(0.5, Math.min(1.5, h / 720));

export function createScenery(def, { w, h, dpr = 1, hour = "night", season = "summer", weather = "clear", reduced = false, people: count = null } = {}) {
  /* A place may keep one season, and a world has no weather of ours. */
  ({ hour, season, weather } = { hour, season, weather, ...def.always });
  const L = lightOf({ hour, season, weather, own: def.hours }), S = scaleOf(h), W = w / S, halfW = W / 2, smokes = [];
  const canvas = (cw, ch) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(cw)); c.height = Math.max(1, Math.round(ch)); return c; };
  const res = Math.min(dpr, MOST);

  function paint(plane, bare, i) {
    const pad = 40, cw = (W + pad * 2) * S * res, top = plane.tall || 420, ch = (top + (plane.deep || DEEP)) * S * res, cv = canvas(cw, ch), c = cv.getContext("2d");
    c.scale(S * res, S * res); c.translate(halfW + pad, top);
    const rand = mulberry32((def.seed || 1) * 97 + (plane.at ?? i) * 13), far = plane.far || 0;
    const p = {
      c, L, rand, W, half: halfW + pad, bare, hour, far, u: S,
      f: (k) => { c.fillStyle = css(L.paint(k, far, bare)); }, s: (k, t) => { c.strokeStyle = css(L.paint(k, far, bare)); c.lineWidth = t; },
      lamp: (draw) => { c.save(); if (bare || !L.lamps) c.globalAlpha = 0; draw(bare ? 0 : L.lamps * (1 - far * 0.35)); c.restore(); },
      glow: (x, y, r, a) => { if (bare || !L.lamps) return; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,190,96,${a * L.lamps * (1 - far * 0.4)})`); g.addColorStop(1, "rgba(255,170,80,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
      /* Both paintings take the same chances, or they would not match. */
      smoke: (x, y) => { const a = rand(), seed = rand() * 9; if (!bare && smokes.length < 14 && a < 0.4) smokes.push({ x, y, plane: i, seed }); },
      see: (x, m = 90) => Math.abs(x) < halfW + pad + m,
    };
    plane.paint(p, def);
    return { cv, pad, top, cw: cv.width, ch: cv.height };
  }
  const planes = def.planes.map((pl, i) => ({ ...pl, base: paint(pl, false, i), bare: L.night && !pl.dark ? paint(pl, true, i) : null }));

  /* ---- the light of the bursts ---- */
  const lw = Math.max(40, Math.round(w / 8)), lh = Math.max(30, Math.round(h / 8)), pool = canvas(lw, lh), pc = pool.getContext("2d"), now = canvas(lw, lh), nc = now.getContext("2d");
  /* The lit picture is worked out at half size, and only from the top of the
     tallest thing down: the sky over it has nothing to light. */
  const HALF = 0.5, over = Math.max(0, Math.floor(h - Math.max(1, ...planes.filter((pl) => pl.bare).map((pl) => (pl.up || 0) + pl.base.top)) * S)), litW = Math.max(1, Math.round(w * HALF)), litH = Math.max(1, Math.round((h - over) * HALF)), one = (h - over) / litH;
  let lit = 0, lights = [];
  /* The place takes the light slowly and gives it up more slowly still. A
     quick show would otherwise make every wall blink, which is a danger to
     some people and tiring to the rest. */
  let poured = -9, dark = 1;
  function* pour(glows, t, u) {
    const dt = t - poured, follow = reduced || dt <= 0 || dt > 0.5 ? 1 : 1 - Math.exp(-dt * 1.8); poured = t;
    lights = [];
    for (const b of glows) { const a = t - b.at, whole = b.lasts || 1.8; if (a <= 0 || a > whole) continue; const k = b.lasts ? Math.min(1, a / 0.35) * Math.min(1, (whole - a) / 0.6) * (0.86 + 0.14 * Math.sin(t * 5 + b.x)) * b.k : Math.min(1, a / 0.06) * (1 - a / whole) ** 1.7 * b.k; if (k > 0.015) lights.push({ x: b.x, y: b.y, r: u * 0.95 + b.r * 1.4, k, c: b.rgb }); }
    /* Many at once share it, so that a full sky lights the place no more than
       a few shells do. */
    const all = lights.reduce((n, v) => n + v.k, 0), each = 1 / Math.max(1, all / 1.5); for (const v of lights) v.k *= each;
    dark = lights.length ? 0 : Math.min(1, dark + (dt > 0 ? dt / 1.6 : 1)); lit = dark < 1;
    if (!lit) { nc.fillStyle = "#000"; pc.globalCompositeOperation = "source-over"; pc.globalAlpha = 1; pc.fillStyle = "#000"; pc.fillRect(0, 0, lw, lh); return; }
    yield "pour";
    nc.globalCompositeOperation = "source-over"; nc.fillStyle = "#000"; nc.fillRect(0, 0, lw, lh); nc.globalCompositeOperation = "lighter";
    for (const [i, v] of lights.entries()) { if (i && i % 4 === 0) yield "pour"; const x = (v.x / w) * lw, y = (v.y / h) * lh, r = (v.r / w) * lw, g = nc.createRadialGradient(x, y, r * 0.06, x, y, r); g.addColorStop(0, css(v.c, v.k)); g.addColorStop(0.4, css(v.c, v.k * 0.6)); g.addColorStop(1, css(v.c, 0)); nc.fillStyle = g; nc.fillRect(x - r, y - r, r * 2, r * 2); }
    yield "pool";
    pc.globalCompositeOperation = "source-over"; pc.globalAlpha = follow; pc.drawImage(now, 0, 0); pc.globalAlpha = 1;
  }
  /* What moves takes the light as slowly as the place does: kept as twelve
     columns across the stage. */
  const COLS = 12, soft = new Float32Array(COLS * 3 + 3);
  function follow3(dt) { const f = reduced || dt <= 0 || dt > 0.5 ? 1 : 1 - Math.exp(-dt * 2.4), y = h * 0.86; for (let i = 0; i < COLS; i++) { const x = ((i + 0.5) / COLS) * w; let r = 0, g = 0, b = 0; for (const v of lights) { const k = v.k * Math.max(0, 1 - Math.hypot(v.x - x, (v.y - y) * 0.7) / v.r); r += (v.c[0] / 255) * k; g += (v.c[1] / 255) * k; b += (v.c[2] / 255) * k; } soft[i * 3] += (r - soft[i * 3]) * f; soft[i * 3 + 1] += (g - soft[i * 3 + 1]) * f; soft[i * 3 + 2] += (b - soft[i * 3 + 2]) * f; } for (let c = 0; c < 3; c++) soft[COLS * 3 + c] = soft[COLS * 3 - 3 + c]; }
  /* A thing drawn each frame: its paint in the hour, and what falls on it. */
  function tone(x, y, far = 0, gain = 0.95) {
    const q = Math.max(0, Math.min(COLS - 1.001, (x / w) * COLS - 0.5)), i = Math.floor(q), f = q - i, [r, g, b] = [0, 1, 2].map((c) => soft[i * 3 + c] * (1 - f) + soft[i * 3 + 3 + c] * f);
    return (paintOf) => { const c = rgb(paintOf), a = L.paint(paintOf, far); return css([a[0] + c[0] * r * gain, a[1] + c[1] * g * gain, a[2] + c[2] * b * gain]); };
  }

  /* ---- the crowd ---- */
  const rc = mulberry32((def.seed || 1) * 31 + 5), many = count ?? Math.round(Math.min(46, W / 17)), COATS = ["#8a3b34", "#2f5d73", "#6b4a7c", "#3f7050", "#b8863a", "#4a5168", "#a4553f", "#c9bfa8", "#77324a"], HAIR = ["#2a1f1c", "#4b3022", "#8a5a34", "#c39a5a", "#6e6a68", "#1c1a20"], SKIN = ["#e8bd98", "#c98f66", "#8d5a3c", "#5f3b28", "#d9a27c"], pickOf = (a) => a[Math.floor(rc() * a.length)];
  const crowd = !def.crowd ? [] : Array.from({ length: many }, (_, i) => { const near = rc(), side = ((i + 0.5) / many - 0.5) * W * 1.02 + (rc() - 0.5) * 20, does = pickOf(["stands", "stands", "points", "cheers", "cheers", "lifts"]); return { x: side, y: -def.crowd.from - (1 - near) * def.crowd.deep, s: def.crowd.size * (0.84 + near * 0.26) * (rc() < 0.16 ? 0.68 : 1), near, up: 0, at: rc() * 6, want: 0, opt: { coat: pickOf(COATS), hair: pickOf(HAIR), skin: pickOf(SKIN), hat: rc() < (season === "winter" ? 0.6 : 0.16) ? pickOf(["#2c3040", "#a63a34", "#d9b04c", "#3f7050"]) : null, does, child: pickOf(["#e0b040", "#d8605a", "#5aa0c8"]) }, rank: 0 }; }).sort((a, b) => a.near - b.near);
  crowd.map((f) => f).sort((a, b) => Math.abs(a.x) * (0.8 + a.at * 0.05) - Math.abs(b.x) * (0.8 + b.at * 0.05)).forEach((f, i) => { f.rank = i; });
  let share = 1, cheer = 0;

  const put = (g, plane, img, dx, k = 1) => { const b = plane.base; g.drawImage(img, (w / 2 - (halfW + b.pad) * S + dx) * k, (h - (plane.up || 0) * S - b.top * S) * k, (b.cw / res) * k, (b.ch / res) * k); };

  /* The light, laid on in as few passes as will do: the planes before the
     water in one, so that it is in the water too, and the rest in another.
     The bare planes of a pass are kept as one picture, made again twice a
     second, since they drift by less than a pixel in that time. */
  const wets = planes.findIndex((pl) => pl.water), runs = (wets > 0 ? [[0, wets - 1], [wets, planes.length - 1]] : [[0, planes.length - 1]]).map(([from, to]) => ({ from, to, at: -9, cv: null, top: 0, tall: litH, tmp: null }));
  function* lay(run, t) { run.cv ||= canvas(litW, run.tall); const c = run.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, litW, run.tall); c.translate(0, -over * HALF - run.top); for (let q = run.from; q <= run.to; q++) if (planes[q].bare) { if (q > run.from) yield `lay${q}`; put(c, planes[q], planes[q].bare.cv, reduced ? 0 : Math.sin(t * 0.05) * (planes[q].drift || 0) * S, HALF); } run.at = t; }
  /* A plane's picture is mostly the empty air over its roofs, and to light
     that costs as much as to light the roofs. Read once, as the place is
     made, and never in a frame; a plane drifts sideways only. */
  let shown = null;
  const whole = (steps) => { for (const _ of steps) { /* all of it at once */ } };
  function trim(run) {
    const d = run.cv.getContext("2d").getImageData(0, 0, litW, run.tall).data, bare = (y) => { for (let i = (y * litW) * 4 + 3, end = i + litW * 4; i < end; i += 4) if (d[i]) return false; return true; };
    let a = 0, b = run.tall; while (a < b - 1 && bare(a)) a++; while (b > a + 1 && bare(b - 1)) b--;
    /* A row to spare at each edge, for the light is drawn at twice the size. */
    a = Math.max(0, a - 1); b = Math.min(run.tall, b + 1);
    run.top = a; run.tall = b - a; run.cv = null; whole(lay(run, 0));
  }
  function* shine(g, i, t) {
    const run = runs.find((v) => v.to === i); if (!run || !planes.slice(run.from, run.to + 1).some((pl) => pl.bare)) return;
    if (t - run.at > 0.5 || t < run.at) { yield `lay${run.from}`; yield* lay(run, t); }
    yield `mix${i}`;
    const tc = run.tmp.getContext("2d"), y = over + run.top * one, deep = run.tall * one;
    tc.globalCompositeOperation = "copy"; tc.drawImage(run.cv, 0, 0);
    tc.globalCompositeOperation = "multiply"; tc.drawImage(pool, 0, (y / h) * lh, lw, (deep / h) * lh, 0, 0, litW, run.tall);
    tc.globalCompositeOperation = "destination-in"; tc.drawImage(run.cv, 0, 0);
    yield `shine${i}`;
    g.globalCompositeOperation = "lighter"; g.drawImage(run.tmp, 0, y, w, deep); shown = { img: run.tmp, y, deep }; g.globalCompositeOperation = "source-over";
  }

  /* One frame of the ground. `under` are the canvases behind it (the sky,
     the shells), which the water shows upside down. */
  function draw(g, t, dt, o) { for (const _ of parts(g, t, dt, o)) { /* all of it at once */ } }
  /* The same frame a piece at a time, for a machine that is slow: each step
     of the iterator is one piece. Draw it on a canvas out of sight, a few
     milliseconds in each frame of the screen, and show it when it is done. */
  function* parts(g, t, dt, { glows = [], u = 500, under = [], low = null, boards = [], dim = 0, sharp = res, top = 0 } = {}) {
    yield* pour(glows, t, u); follow3(dt); cheer = Math.max(0, cheer - dt); yield "begin";
    g.setTransform(sharp, 0, 0, sharp, 0, -top * sharp); g.clearRect(0, top, w, h - top);
    const env = { t, dt, S, W, L, w, h, half: halfW, reduced, tone, lights, lit, season, hour, weather };
    for (const [i, plane] of planes.entries()) {
      const dx = reduced ? 0 : Math.sin(t * 0.05) * (plane.drift || 0) * S;
      if (plane.water) { yield "mirror"; const m = mirrorOf(i, under.slice(1)); yield "water"; reflect(g, plane, t, m); }
      yield `plane${i}`;
      if (plane.behind) live(g, plane, plane.behind, env, dx);
      put(g, plane, plane.base.cv, dx); yield `live${i}`;
      for (const s of smokes) if (s.plane === i) smoke(g, plane, s, t, dx);
      if (plane.live) { live(g, plane, plane.live, env, dx); yield `after${i}`; }
      if (dim > 0.01 && L.night && i === planes.length - 1) { g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(7,10,26,${dim * 0.46})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; }
      if (lit) { yield* shine(g, i, t); }
      if (plane.wet && !plane.water) { yield `mirror${i}`; const m = mirrorOf(i); yield `wet${i}`; wet(g, plane, m); }
      /* What burns on the ground: before the houses, behind the crowd. */
      if (i === planes.length - 1) for (const b of boards) board(g, b, t);
      if (low && i === planes.length - 1) { if (L.night) g.globalCompositeOperation = "lighter"; g.drawImage(low, 0, 0, w, h); g.globalCompositeOperation = "source-over"; }
      yield "crowd";
      if (def.crowd && def.crowd.on === i) yield* people(g, plane, t, dt, dx);
    }
    if (def.over) { g.save(); def.over(g, env); g.restore(); }
    fallOf(g, t);
  }
  const live = (g, plane, f, env, dx) => { g.save(); g.translate(w / 2 + dx, h - (plane.up || 0) * S); g.scale(S, S); f(g, { ...env, k: (x, y, gain) => tone(w / 2 + dx + x * S, h - (plane.up || 0) * S + y * S, plane.far || 0, gain) }, def); g.restore(); };
  function smoke(g, plane, s, t, dx) {
    const x0 = w / 2 + dx + s.x * S, y0 = h - (plane.up || 0) * S + s.y * S; let q = 0; for (const v of lights) q = Math.max(q, v.k * Math.max(0, 1 - Math.hypot(v.x - x0, v.y - y0) / v.r));
    const c = mix(L.haze, L.night ? "#8a93b4" : "#ffffff", 0.45);
    for (let i = 0; i < 6; i++) { const p = ((t * 0.12 + s.seed + i / 6) % 1), a = Math.sin(p * Math.PI) * 0.2 * (1 + q * 1.6), r = (3 + p * 15) * S; g.fillStyle = css(c, a); g.beginPath(); g.arc(x0 + (Math.sin(p * 4 + s.seed) * 7 + p * 26) * S, y0 - p * 62 * S, r, 0, TAU); g.fill(); }
  }
  function* people(g, plane, t, dt, dx) {
    const seen = Math.round(share * crowd.length); let n = 0;
    for (const f of crowd) {
      if (++n % 12 === 0) yield "crowd";
      if (f.rank >= seen) continue;
      const x = w / 2 + dx + f.x * S, y = h + f.y * S; let k = 0, side = 0;
      for (const v of lights) { const q = v.k * Math.max(0, 1 - Math.abs(v.x - x) / v.r); if (q > k) { k = q; side = Math.sign(v.x - x) || 1; } }
      if (k > 0.3) { f.want = 1; f.hold = t + 0.9 + f.at * 0.25; f.turn = side; } else if (t > (f.hold || 0)) f.want = 0;
      if (cheer > 0 && f.opt.does !== "points") f.want = 1;
      f.up += (f.want - f.up) * Math.min(1, dt * (5 + f.at * 0.5)); if (reduced) f.up = f.opt.does === "points" ? 0.8 : 0.3;
      const hop = f.opt.does === "cheers" ? Math.abs(Math.sin(t * (def.crowd.hop ? 1.7 : 3.6) + f.at)) * (def.crowd.hop || 1.6) * f.up * S : 0;
      g.fillStyle = "rgba(4,6,14,.32)"; g.beginPath(); g.ellipse(x, y, f.s * 0.2 * S, f.s * 0.045 * S, 0, 0, TAU); g.fill();
      (def.crowd.suits ? suited : person)(g, tone(x, y - f.s * S * 0.8), x, y - hop, f.s * S, { ...f.opt, up: f.up, turn: f.turn || (f.at > 3 ? 1 : -1) });
    }
  }
  /* The water: what stands over its line, upside down, in bands that sway
     more the nearer they are. */
  /* What stands over the water, or behind wet stones, for the bands to be cut
     from. Never read off the canvas being drawn: that waits for all of it to
     be painted, which was most of a frame's cost on a machine with no
     graphics chip. It is the planes as painted, kept at half size, and the
     light that is on them. */
  const mirrors = new Map();
  /* The part of the stage that a plane's bands show, top and foot. */
  const strip = (plane) => { const deep = (plane.water || plane.wet.from) * S, top = h - deep; return [plane.water ? top - Math.min(top, deep * 2.3) : top - deep * 1.9, top]; };
  function mirrorOf(i, air = []) {
    let m = mirrors.get(i);
    if (!m) {
      m = { still: canvas(w * 0.5, h * 0.5), now: canvas(w * 0.5, h * 0.5) }; mirrors.set(i, m);
      const c = m.still.getContext("2d"); for (let q = 0; q <= i; q++) if (!planes[q].water || q < i) put(c, planes[q], planes[q].base.cv, 0, 0.5);
      /* Only the strip the bands are cut from is painted again. */
      const [from, to] = strip(planes[i]), n = m.now.getContext("2d"), y = Math.floor(from * 0.5) - 2; n.beginPath(); n.rect(0, y, m.now.width, Math.ceil(to * 0.5) + 2 - y); n.clip();
    }
    if (!lit && !air.length) return m.still;
    const c = m.now.getContext("2d"), W2 = m.now.width, H2 = m.now.height;
    c.globalCompositeOperation = "copy"; c.globalAlpha = air.length ? 0.76 : 1; c.drawImage(m.still, 0, 0); c.globalCompositeOperation = "lighter"; if (lit && shown) c.drawImage(shown.img, 0, shown.y * 0.5, W2, shown.deep * 0.5);
    /* The shells, brighter in the water than the houses are. */
    c.globalAlpha = L.night ? 1 : 0.5; if (!L.night) c.globalCompositeOperation = "destination-over"; for (const img of air) c.drawImage(img, 0, 0, W2, H2); c.globalAlpha = 1; return m.now;
  }
  function reflect(g, plane, t, self) {
    const top = h - plane.water * S, deep = h - top; if (deep < 4) return;
    const sky = g.createLinearGradient(0, top, 0, h); sky.addColorStop(0, css(mix(L.sky[2], L.haze, 0.35))); sky.addColorStop(1, css(mix(L.sky[0], "#0d2030", L.night ? 0.3 : 0.12))); g.fillStyle = sky; g.fillRect(0, top, w, deep);
    const sy = self.height / h, n = Math.max(10, Math.min(26, Math.round(deep / 5))), tallest = Math.min(top, deep * 2.3);
    for (let i = 0; i < n; i++) {
      const p = i / n, sway = reduced ? 0 : (Math.sin(t * 1.6 + i * 0.8) * (0.8 + p * 5) + Math.sin(t * 0.7 + i * 1.9) * p * 5) * S;
      g.globalAlpha = 0.88 * (1 - p * 0.42);
      g.drawImage(self, 0, Math.max(0, top - ((i + 1) / n) * tallest) * sy, self.width, (tallest / n) * sy, sway, top + p * deep, w, deep / n + 0.7);
    }
    g.globalAlpha = 1;
    if (L.stars > 0.3 || L.hour === "day") { const mx = w * (def.moon ? def.moon[0] : 0.8); g.strokeStyle = "rgba(244,239,220,.5)"; g.lineCap = "round"; for (let i = 0; i < 22; i++) { const p = i / 22, l = (3 + p * 15) * S * (0.4 + Math.abs(Math.sin((reduced ? 0 : t) * 1.4 + i * 2.3))); g.globalAlpha = 0.75 * (1 - p * 0.75); g.lineWidth = (0.8 + p * 1.4) * S; g.beginPath(); g.moveTo(mx - l + Math.sin(i * 5) * 5 * S, top + 3 + p * deep); g.lineTo(mx + l + Math.sin(i * 5) * 5 * S, top + 3 + p * deep); g.stroke(); } g.globalAlpha = 1; }
    g.strokeStyle = css(mix(L.sky[2], "#ffffff", 0.3), L.night ? 0.16 : 0.34); g.lineWidth = 1.1; g.beginPath();
    for (let i = 0; i < 46; i++) { const p = ((i * 0.618) % 1) ** 1.5, y = top + 2 + p * deep, x = ((i * 0.377) % 1) * w + Math.sin((reduced ? 0 : t) * 0.6 + i) * 8, l = (5 + p * 34) * S; g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 1.4 * S, x + l, y); } g.stroke();
  }
  /* Wet stones: a faint, broken image of what stands behind them. */
  function wet(g, plane, self) {
    const top = h - plane.wet.from * S, deep = plane.wet.from * S, n = Math.max(6, Math.min(12, Math.round(deep / 5))), much = plane.wet.much * (weather === "rain" ? 2 : 1);
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < n; i++) { const p = i / n; g.globalAlpha = much * (1 - p * 0.7) * (i % 3 ? 1 : 0.55); g.drawImage(self, 0, (top - ((i + 1) / n) * deep * 1.9) * (self.height / h), self.width, ((deep * 1.9) / n) * (self.height / h), ((i * 37) % 5) - 2, top + p * deep, w, deep / n); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  /* The board behind a word in fire: dark, so that the word is read whatever
     stands behind it, on two posts. */
  function board(g, b, t) {
    const a = t - b.t, k = reduced ? 1 : Math.min(1, a / 0.35) * Math.min(1, Math.max(0, (b.lasts - a) / 0.5)); if (!(k > 0)) return;
    g.globalAlpha = k; g.fillStyle = "#171a26"; for (const x of [b.x + b.w * 0.08, b.x + b.w * 0.92]) g.fillRect(x - 2.5 * S, b.y, 5 * S, b.foot - b.y + 6 * S);
    g.globalAlpha = 0.93 * k; g.fillStyle = "#0a0d18"; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 6 * S); g.fill(); g.globalAlpha = k; g.strokeStyle = "#4a3a2c"; g.lineWidth = 3 * S; g.stroke(); g.globalAlpha = 1;
  }
  /* What falls: rain, snow, leaves, or blossom. */
  const drops = weather === "rain" ? 90 : weather === "snow" ? 80 : def.falls === false ? 0 : season === "fall" || season === "spring" ? 12 : 0;
  function fallOf(g, t) {
    if (!drops || reduced) return;
    const wetNow = weather === "rain", white = weather === "snow"; g.lineWidth = wetNow ? 1 : 0; if (wetNow) { g.strokeStyle = "rgba(190,208,236,.3)"; g.beginPath(); }
    for (let i = 0; i < drops; i++) { const a = (i * 0.618) % 1, b = (i * 0.377) % 1, v = wetNow ? 1.6 + b : white ? 0.07 + b * 0.07 : 0.05 + b * 0.04, y = ((a + t * v) % 1.05) * h, x = ((b * 1.7 + (wetNow ? -t * 0.12 : Math.sin(t * 0.7 + i) * 0.02 + t * 0.012)) % 1.05 + 1.05) % 1.05 * w;
      if (wetNow) { g.moveTo(x, y); g.lineTo(x - 2.5, y + 13); } else { g.fillStyle = white ? `rgba(240,245,255,${0.4 + b * 0.5})` : css(L.paint((L.leaf || ["#ffffff"])[0]), 0.9); g.beginPath(); if (white) g.arc(x, y, 0.9 + b * 1.7, 0, TAU); else g.ellipse(x, y, 3.4, 1.8, t + i, 0, TAU); g.fill(); } }
    if (wetNow) g.stroke();
  }

  /* The sky behind the shells, painted once. */
  function sky(g) {
    const r = mulberry32((def.seed || 1) * 7 + 3), gr = g.createLinearGradient(0, 0, 0, h * 0.86); L.sky.forEach((c, i) => gr.addColorStop([0, 0.55, 1][i], css(c))); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (def.heaven) { def.heaven(g, { w, h, S, L, r, hour, css, mix, reduced }); return; }
    if (L.stars) for (let i = 0, n = Math.min(240, (w * h) / 3600); i < n; i++) { const b = r() ** 4, y = r() ** 1.3 * h * 0.62; g.globalAlpha = L.stars * (0.2 + 0.7 * r()) * (1 - y / h); g.fillStyle = r() < 0.16 ? "#ffdcae" : r() < 0.3 ? "#b9d0ff" : "#fff8e6"; g.beginPath(); g.arc(r() * w, y, (0.5 + b * 1.4) * Math.max(0.8, S), 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    const mx = w * (def.moon ? def.moon[0] : 0.8), my = h * (def.moon ? def.moon[1] : 0.16), mr = 19 * Math.max(0.8, S);
    if (!["rain", "snow", "fog"].includes(weather)) { const halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 7); halo.addColorStop(0, L.night ? "rgba(214,224,255,.26)" : "rgba(255,240,190,.6)"); halo.addColorStop(1, "rgba(214,224,255,0)"); g.fillStyle = halo; g.fillRect(mx - mr * 7, my - mr * 7, mr * 14, mr * 14); g.fillStyle = L.night ? "#f4efdc" : "#fff6d2"; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill(); if (L.night) { g.fillStyle = "rgba(190,186,176,.5)"; for (const [a, b, q] of [[-0.3, -0.2, 0.24], [0.28, 0.1, 0.18], [-0.05, 0.42, 0.2], [0.36, -0.42, 0.1]]) { g.beginPath(); g.arc(mx + a * mr, my + b * mr, q * mr, 0, TAU); g.fill(); } } }
    /* Clouds: a flat foot and a few heads, one shape each, so that nothing
       doubles where the heads meet. */
    for (let i = 0, n = weather === "clear" ? 4 : 10; i < n; i++) {
      const x = ((i * 0.618 + 0.12) % 1) * w, y = h * (0.07 + ((i * 0.377 + 0.1) % 1) * 0.3), q = (34 + r() * 44) * S, c = mix(L.sky[1], L.night ? "#7d88b4" : "#ffffff", L.night ? 0.24 : 0.75), heads = 4 + Math.floor(r() * 3);
      for (const [k, dy, al] of [[1, 0, 0.55], [0.8, q * 0.1, 0.35]]) { g.fillStyle = css(k === 1 ? c : mix(c, L.sky[1], 0.5), al); g.beginPath(); const rr = mulberry32(i * 17 + 3); for (let j = 0; j < heads; j++) { const p2 = (j + 0.5) / heads, a = q * k * (0.2 + 0.3 * Math.sin(p2 * Math.PI) * (0.7 + rr() * 0.6)), cx = x + (p2 - 0.5) * q * 2.4, cy = y - a * 0.35 + dy; g.moveTo(cx + a, cy); g.arc(cx, cy, a, 0, TAU); } g.moveTo(x - q * 1.25, y); g.roundRect(x - q * 1.3, y - q * 0.1 + dy, q * 2.6, q * 0.24, q * 0.12); g.fill(); }
    }
  }
  /* The kept pictures are made now and not in the first frame that wants
     them, which would be a hitch as a round begins. */
  for (const run of runs) if (planes.slice(run.from, run.to + 1).some((pl) => pl.bare)) { whole(lay(run, 0)); trim(run); run.tmp = canvas(litW, run.tall); }
  planes.forEach((pl, i) => { if (pl.water || pl.wet) mirrorOf(i); });
  return { draw, parts, sky, S, L, W, planes, foot: h - (def.foot || 44) * S, at: Object.assign((x, up) => [w / 2 + x * S, h - up * S], { scale: S }), crowd: (n) => { share = Math.max(0, Math.min(1, n)); }, cheer: (s = 0.9) => { cheer = reduced ? 0 : s; }, get people() { return Math.round(share * crowd.length); } };
}
