/* The shells: one see-through canvas that draws fireworks. The show for a
   new best plays a plan on it (fx/best-show.js, laid behind the card's
   words by fx/best-stage.js); a game may add one shell at a time.

   HOW A SHELL IS MADE. A shell is one event, all lengths in CSS pixels and
   all times in seconds of the sky's own clock:

     sky.add({ kind: "shell", t, lift, from, x, y, r, shape, c1, c2, life })

   It leaves the ground at `from` when the clock is `t`, opens at x, y after
   `lift`, and spreads to the radius r. `shape` is a drawing in dots
   (games/fireworks-shapes.js), so a new shape there is a new shell here;
   c1 and c2 are places in the five colors; `life` lengthens or shortens it.
   crackle: true ends it in small stars, glow: true lights the air round it,
   and extra: true marks it as one a slow phone may go without. The other
   kinds are "mine" (a fan of sparks from the ground), "write" (signs in
   dots) and "figure" (sparks from given points). fx/shell-sound.js sounds
   the same event.

   WHAT ELSE A SHELL MAY ASK FOR, each left out unless it is given (the
   catalog of the Fireworks game, games/fireworks-shells.js, uses them all):

     dots     its own drawing, in place of `shape`: [x, y, second]
     bare     no rocket: a second break, or a burst that is lit from another
     fall, tail, hang   the drawing's own, when `dots` is given
     holds    it keeps its place: `fall` is all it falls, and below 0 it rises
     loose    how unevenly it spreads; rich: so many sparks inside it
     speed    how fast it opens, 1 as every other
     swirl    turns its sparks as they fly, in turns; wind: px a second
     c3, turns  a third color, taken at this share of its life
     sweep    its light goes round it, so many times a second (under 1.5)
     glitter  comes and goes from this share of its life, not only at the end
     heart    a bright middle that fades slowly, so the burst has a body
     held     it opens and then hangs, until release() lets it go
     faint    under half as bright, with half its sparks, for a shell
              more than a crowded sky has room for
     smoke    a night burst leaves smoke, and the next bursts light it

   And one more kind, "spray": sparks that each start at a place and a time of
   their own (a fountain, a waterfall, a shell that splits). `list` is flat,
   nine numbers for each: x, y, dx, dy, born, life, color, twinkle, swirl.

   And "constellation": stars that hang where `stars` puts them
   ([x, y, magnitude, tint], in a circle of radius 1), then faint lines along
   `links`, and `name` small beneath, if given. A star may wait for its turn:
   `born[i]` is its age when it is lit, and Infinity until then. `clear[i]`,
   0 to 1, is how sharp a star hangs; without it, all are sharp.

     load(plan, points)   a whole plan at once, from its seed
     add(event)           one more, for a show made as it goes
     draw(t)              the sky at the moment t; what is over is let go
                          when `keep` is false

   EVERY MOMENT IS WORKED OUT, NOT STEPPED. Where a spark is follows from
   its age alone, so a late frame costs nothing but itself: the show never
   runs slow, any moment can be drawn by itself (the still mark with less
   motion, a gate's frame), and a show played again is the same show.

   BY NIGHT AND BY DAY. On a dark page a burst is light: white at first,
   then its color, with a glow. On a light one light cannot show, so a
   burst is what a daylight firework is: colored streaks in the ink's own
   depth, and soft colored smoke. Which one follows the ground under it,
   whatever the theme, and each color is moved until it stands 3 to 1 on
   that ground.

   COST. Each burst is a few strokes, its sparks in one path. When frames
   run long the show gives up the glow round each streak, some sharpness
   and what is marked `extra`, then every other spark: shells, not frames. */

import { shapeOf } from "../games/fireworks-shapes.js";
import { mulberry32 } from "../util/rng.js";

const TAU = Math.PI * 2, DRAG = 3.1;
const NIGHT = ["#ffcb52", "#ff7a5e", "#5fd79a", "#8fbcff", "#fff4d6"];
const DAY = ["#b27300", "#cf3d20", "#14804f", "#2a61c8", "#6a4a1c"];

/* ── color ── */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const lightOf = (rgb) => { const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lightOf(a), y = lightOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function colorsOn(ground) {
  const night = lightOf(ground) < 0.2, to = night ? 255 : 0;
  return {
    night,
    colors: (night ? NIGHT : DAY).map(hex).map((c) => {
      for (let k = 0; k < 20 && contrast(c, ground) < 3; k++) c = c.map((v) => Math.round(v + (to - v) * 0.12));
      return c;
    }),
  };
}
/* How far out a spark is at an age, as a share of its throw, and how far it
   has fallen: for whoever must know where a spark will be. */
export const going = (a) => (1 - Math.exp(-DRAG * a)) / (1 - Math.exp(-DRAG * 1.6));
export const drop = (a) => (a / DRAG - (1 - Math.exp(-DRAG * a)) / (DRAG * DRAG)) * 6;
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/* ── the figures the shells write, each a few strokes in a box 0.62 wide
   and 1 tall ── */
const bow = (cx, cy, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + ((b - a) * i) / n) * TAU; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const GLYPHS = {
  0: [bow(0.31, 0.5, 0.28, 0.48, 0, 1, 24)],
  1: [[[0.1, 0.22], [0.36, 0.02], [0.36, 0.98]]],
  2: [[...bow(0.31, 0.29, 0.27, 0.27, 0.5, 1.08), [0.04, 0.98], [0.6, 0.98]]],
  3: [[...bow(0.29, 0.26, 0.26, 0.24, 0.55, 1.25), ...bow(0.29, 0.73, 0.29, 0.25, 0.75, 1.45)]],
  4: [[[0.46, 0.98], [0.46, 0.02], [0.02, 0.7], [0.61, 0.7]]],
  5: [[[0.56, 0.02], [0.12, 0.02], [0.08, 0.44], ...bow(0.3, 0.67, 0.28, 0.3, 0.7, 1.42)]],
  6: [[[0.5, 0.03], [0.2, 0.32], ...bow(0.31, 0.68, 0.27, 0.29, 0.52, 1.52, 22)]],
  7: [[[0.04, 0.02], [0.6, 0.02], [0.24, 0.98]]],
  8: [bow(0.31, 0.26, 0.23, 0.23, 0.25, 1.25, 18), bow(0.31, 0.74, 0.28, 0.25, 0.75, 1.75, 20)],
  9: [[[0.12, 0.97], [0.42, 0.68], ...bow(0.31, 0.32, 0.27, 0.29, 0.02, 1.02, 22)]],
  "+": [[[0.31, 0.28], [0.31, 0.78]], [[0.06, 0.53], [0.56, 0.53]]],
  ".": [[[0.1, 0.95], [0.12, 0.95]]],
  ",": [[[0.14, 0.92], [0.06, 1.1]]],
  s: [[...bow(0.27, 0.55, 0.2, 0.15, 0.95, 0.35, 10), ...bow(0.27, 0.83, 0.22, 0.15, 0.7, 1.4, 12)]],
  t: [[[0.22, 0.14], [0.22, 0.85], [0.3, 0.97], [0.46, 0.95]], [[0.04, 0.42], [0.44, 0.42]]],
};
const WIDE = { 1: 0.5, ".": 0.24, ",": 0.24, s: 0.52, t: 0.5 };
/* The dots of a piece of writing, in a box of its own height 1. */
export function writing(text, gap = 0.085) {
  const out = [];
  let x = 0;
  for (const ch of String(text)) {
    const lines = GLYPHS[ch];
    if (!lines) { x += 0.3; continue; }
    const mid = x + (WIDE[ch] || 0.62) / 2, dots = [];
    for (const line of lines) {
      let left = 0;
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], [bx, by] = line[i], len = Math.hypot(bx - ax, by - ay);
        let d = left;
        for (; d < len; d += gap) dots.push([x + ax + ((bx - ax) * d) / len, ay + ((by - ay) * d) / len]);
        left = d - len;
      }
    }
    out.push({ ch, mid, dots });
    x += (WIDE[ch] || 0.62) + 0.17;
  }
  return { wide: Math.max(0.1, x - 0.17), signs: out };
}

/* A burst made ready: for each spark where it is thrown, and its share
   of the burst's life. [dx, dy, second, life, twinkle] flat in one array. */
function ready(dots, r, rand, { turn = 0, loose = 0.05, rich = 0 } = {}) {
  const co = Math.cos(turn), si = Math.sin(turn), list = [];
  const add = (x, y, s, k) => list.push((x * co - y * si) * r * k, (x * si + y * co) * r * k, s, 0.78 + rand() * 0.3, rand());
  for (const [x, y, s] of dots) add(x, y, s ? 1 : 0, 1 - loose + rand() * loose * 2);
  for (let i = 0; i < rich; i++) { const a = rand() * TAU, k = Math.sqrt(rand()); add(Math.cos(a), Math.sin(a), rand() < 0.4 ? 1 : 0, 0.25 + 0.72 * k); }
  return Float32Array.from(list);
}
const N = 5;

/* `ground` is the color under the canvas; `palette` five colors of the
   caller's own ([r, g, b]), for a stage that keeps its own; `keep` false
   lets go of what is over, for a show without an end. `shared` shares the
   soft light among all that is open, so that a full sky keeps its colors
   and never burns to white, and its glows rise and fall slowly enough to
   run together and not to flash. `pull` is how hard things fall, 1 on the Earth.
   `dots(w, h)`, if given, says the pixels to a point, and then ease() only
   leaves things out, and can put them back. frame([x, y, w, h]) then keeps
   the canvas to that part of the stage, and frame() gives it all back. */
export function createShellSky(canvas, { ground = [255, 255, 255], palette = null, u = 400, keep = true, seed = 1, shared = false, pull = 1, dots = null } = {}) {
  const ctx = canvas.getContext("2d");
  const own = colorsOn(ground), night = own.night, colors = palette || own.colors;
  const hot = night ? [255, 252, 240] : null;
  let w = 0, h = 0, dpr = 1, thick = Math.max(1.3, Math.min(2.3, u / 340)), parts = [], lasts = 0, spare = 0, veil = null, ox = 0, oy = 0;
  const g = { u };
  let haze = 1;                 // the same for smoke, which gathers
  let lastT = -9;
  let part = 1;                 // the share of soft light each burst has now
  let rand = mulberry32(seed);
  /* How often a spark's end comes and goes, in a second. Quick is prettier
     for a few shells; in a shared sky, full of them, quick would be a strobe,
     so there it is under one and a half. */
  const blink = (v) => 0.6 + v * 0.8;

  /* One soft round spot for each color, drawn once and stamped. */
  const soft = colors.map((c) => {
    const s = document.createElement("canvas"); s.width = s.height = 96;
    const x = s.getContext("2d"), r = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    r.addColorStop(0, css(c, 1)); r.addColorStop(0.35, css(c, 0.5)); r.addColorStop(0.7, css(c, 0.13)); r.addColorStop(1, css(c, 0));
    x.fillStyle = r; x.fillRect(0, 0, 96, 96);
    return s;
  });
  const spot = (c, x, y, r, a) => { if (a > 0.004) { ctx.globalAlpha = Math.min(1, a); ctx.drawImage(soft[c], x - r, y - r, r * 2, r * 2); } };

  function resize(nw, nh) {
    w = nw; h = nh;
    /* No more than about three million points, however sharp the screen. */
    dpr = dots ? dots(w, h) : Math.min([2, 1, 0.75][Math.min(2, spare)], window.devicePixelRatio || 1, Math.sqrt(3.2e6 / (w * h)));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; if (dots) frame();
  }

  function frame([x, y, fw, fh] = [0, 0, w, h]) {
    ox = x; oy = y; dpr = dots(w, h); canvas.width = Math.round(fw * dpr); canvas.height = Math.round(fh * dpr);
    canvas.style.width = `${fw}px`; canvas.style.height = `${fh}px`; canvas.style.transform = x || y ? `translate(${x}px,${y}px)` : "";
  }

  /* One event made ready. */
  function add(e, points = []) {
    if (e.kind === "shell") {
      const s = e.dots ? { dots: e.dots, fall: e.fall ?? 0.09, hang: e.hang ?? 1.2 } : shapeOf(e.shape), loose = e.shape === "plain" || e.shape === "wide" || e.shape === "willow";
      /* A willow is rich and slow: many long gold threads that bend over
         and fall. Its own dots set only the number of colors. */
      const dots = e.shape === "willow"
        ? Array.from({ length: 74 }, (_, i) => { const a = i * 2.39996, k = 0.12 + 0.88 * Math.sqrt((i + 0.5) / 74); return [Math.cos(a) * k, Math.sin(a) * k * 0.86 - 0.12, i % 5 === 0]; })
        : s.dots;
      const own = e.dots || e.loose != null;
      parts.push({
        kind: "burst", faint: e.faint ? e.dim || 0.42 : 1, half: e.faint ? true : undefined, held: !!e.held, t: e.t + e.lift, speed: (e.speed || 1) * (shared ? 0.78 : 1), swirl: (e.swirl || 0) * TAU, wind: e.wind || 0, c3: e.c3, turns: e.turns || 0.45, sweep: e.sweep || 0, heart: e.heart || 0, glitter: e.glitter ?? 0.62, x: e.x, y: e.y, r: e.r, c1: e.c1, c2: e.c2, glow: e.glow, extra: e.extra,
        life: e.life * (e.shape === "willow" ? 1.75 : Math.min(1.35, s.hang)), fall: e.holds ? s.fall : e.shape === "willow" ? 0.3 : 0.09 + s.fall * 0.5,
        tail: e.tail ?? (e.shape === "willow" ? 0.4 : loose ? 0.24 : 0.13),
        sparks: own ? ready(dots, e.r, rand, { turn: e.turn || 0, loose: e.loose ?? 0.03, rich: e.rich || 0 }) : ready(dots, e.r, rand, { turn: loose && e.shape !== "willow" ? rand() * TAU : 0, rich: loose && e.shape !== "willow" ? Math.round(e.r / 5) : 0 }),
        crackle: e.crackle, puffs: Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + rand(); return [Math.cos(a) * (0.3 + rand() * 0.35), Math.sin(a) * (0.3 + rand() * 0.35), 0.4 + rand() * 0.25, i % 3 === 2 ? 1 : 0]; }),
      });
      if (e.smoke && night) parts.push({ kind: "smoke", t: e.t + e.lift, x: e.x, y: e.y, r: e.r, wind: (e.wind || 0) * 0.6 + 5, life: 5.5, puffs: Array.from({ length: 6 }, () => [(rand() - 0.5) * 1.3, (rand() - 0.5) * 1.1, 0.42 + rand() * 0.4]) });
      if (!e.bare) parts.push({ kind: "rocket", t: e.t, lift: e.lift, x: e.x, y: e.y, from: e.from, bend: (rand() - 0.5) * 0.05 * g.u, big: e.loud > 0.6, extra: e.extra, seed: rand() });
    } else if (e.kind === "mine") {
      const n = 26, list = [];
      for (let i = 0; i < n; i++) { const a = -TAU / 4 + (rand() - 0.5) * 0.62, k = 0.4 + rand() * 0.75; list.push(Math.cos(a) * e.r * k, Math.sin(a) * e.r * k, i % 3 ? 0 : 1, 0.7 + rand() * 0.4, rand()); }
      parts.push({ kind: "burst", mine: true, t: e.t, x: e.x, y: h + 4, r: e.r, c1: e.c1, c2: e.c2, life: 0.8, fall: 0.4, tail: 0.12, sparks: Float32Array.from(list), puffs: [] });
    } else if (e.kind === "spray") {
      let end = 0;
      for (let i = 0; i < e.list.length; i += 9) end = Math.max(end, e.list[i + 4] + e.list[i + 5]);
      parts.push({ kind: "spray", dim: e.dim || 1, t: e.t, life: end, held: !!e.held, list: e.list, fall: e.fall ?? 0.3, tail: e.tail ?? 0.14, wind: e.wind || 0, glow: e.glow, x: e.x, y: e.y, r: e.r || 0, c1: e.c1 || 0, extra: e.extra, crackle: e.crackle, jets: e.jets, arms: e.arms || 0 });
    } else if (e.kind === "constellation") {
      parts.push({ kind: "stars", t: e.t + (e.lift || 0), x: e.x, y: e.y, r: e.r, life: e.life, stars: e.stars, links: e.links, name: e.name || "", born: e.born || null, clear: e.clear || null, seeds: e.stars.map(() => rand()) });
      if (e.lift && !e.bare) parts.push({ kind: "rocket", t: e.t, lift: e.lift, x: e.x, y: e.y, from: e.from, bend: (rand() - 0.5) * 0.05 * g.u, big: false, seed: rand() });
    } else if (e.kind === "figure" && points.length) {
      const list = [];
      let mx = 0, my = 0;
      for (const p of points) { mx += p[0] / points.length; my += p[1] / points.length; }
      const far = Math.max(...points.map((p) => Math.abs(p[0] - mx)), 1);
      for (const [x, y] of points) {
        const a = Math.atan2((y - my) * 2.2, x - mx) + (rand() - 0.5) * 0.7, k = (e.big ? 0.13 : 0.085) * g.u * (0.35 + rand());
        list.push({ x, y, late: (Math.abs(x - mx) / far) * 0.12, dx: Math.cos(a) * k, dy: Math.sin(a) * k - k * 0.25, life: 0.6 + rand() * 0.6, c: rand() < 0.25 ? 4 : 0 });
      }
      parts.push({ kind: "figure", t: e.t, list });
    } else if (e.kind === "write") {
      const box = writing(e.text), size = Math.min(e.h * 0.86, (e.w * 0.94) / box.wide, g.u * 0.4);
      const x0 = e.x + e.w / 2 - (box.wide * size) / 2, y0 = e.y + e.h / 2 - size / 2;
      box.signs.forEach((s, i) => {
        const x = x0 + s.mid * size, y = y0 + size * 0.5, list = [];
        for (const [dx, dy] of s.dots) list.push(x0 + dx * size - x, y0 + dy * size - y, 0, 0.94 + rand() * 0.1, rand());
        parts.push({ kind: "sign", t: e.t + i * 0.09, x, y, size, c1: 0, c2: 4, life: Math.min(2.3, (lasts || Infinity) - e.t - i * 0.09 - 0.25), sparks: Float32Array.from(list) });
      });
    }
  }
  /* `points`: the outline of the card's own number, [x, y] in the layer. */
  function load(plan, points = []) {
    rand = mulberry32(plan.seed ^ 0x51ed);
    g.u = plan.u; thick = Math.max(1.3, Math.min(2.3, plan.u / 340)); lasts = plan.lasts;
    parts = [];
    for (const e of plan.events) add(e, points);
  }

  function strokes(b, a, alpha, color, second, back, width) {
    ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width;
    ctx.beginPath();
    /* In a shared sky a shell of long threads, one that turns, or one that opens among others,
       has half its sparks, for good: many thin lines at once are what flashes,
       and nobody can count them there. */
    const S = b.sparks, step = spare > 1 || (b.half ??= shared && (b.tail > 0.3 || b.swirl || part < 0.97)) ? N * 2 : N, late = a / b.life;
    /* A tail is the spark's own path, looked up at a few earlier moments. */
    const bends = back < 0.05 ? 1 : back > 0.3 || (b.swirl && back > 0.1) ? 5 : 3, P = [], F = [], C = [], Z = [], W = [];
    for (let q = 0; q <= bends; q++) {
      const t = Math.max(0, a - back * (1 - q / bends)), out = going(t * (b.speed || 1)), turn = b.swirl ? b.swirl * (1 - Math.exp(-1.3 * t)) : 0;
      P.push(out); F.push(drop(t) * b.fall * g.u * 0.62 * pull); C.push(Math.cos(turn) * out); Z.push(Math.sin(turn) * out); W.push((b.wind || 0) * t);
    }
    const glitter = b.glitter ?? 0.62, sweep = b.sweep || 0, bent = b.swirl || b.wind;
    for (let i = 0; i < S.length; i += step) {
      if (second >= 0 && S[i + 2] !== second) continue;
      if (late > S[i + 3]) continue;
      /* The end of a spark is glitter: it comes and goes, each to its own time,
         about once in a second. Quicker, a sky full of them is a strobe
         (scripts/check-best-flash.mjs). */
      if (sweep && ((Math.atan2(S[i + 1], S[i]) / TAU + 1 + a * sweep) % 1) > 0.55) continue;
      if (late > glitter && ((S[i + 4] * 7 + a * blink(S[i + 4])) % 1) < 0.4) continue;
      if (bent) {
        ctx.moveTo(b.x + S[i] * C[0] - S[i + 1] * Z[0] + W[0], b.y + S[i] * Z[0] + S[i + 1] * C[0] + F[0]);
        for (let q = 1; q <= bends; q++) ctx.lineTo(b.x + S[i] * C[q] - S[i + 1] * Z[q] + W[q] + (q === bends ? 0.02 : 0), b.y + S[i] * Z[q] + S[i + 1] * C[q] + F[q]);
        continue;
      }
      ctx.moveTo(b.x + S[i] * P[0], b.y + S[i + 1] * P[0] + F[0]);
      for (let q = 1; q <= bends; q++) ctx.lineTo(b.x + S[i] * P[q] + (q === bends ? 0.02 : 0), b.y + S[i + 1] * P[q] + F[q]);
    }
    ctx.stroke();
  }
  const fadeOf = (p) => (p < 0.45 ? 1 : Math.max(0, 1 - ((p - 0.45) / 0.55) ** 1.6));

  function burst(b, a) {
    const p = a / b.life, fade = fadeOf(p);
    if (night) {
      if (shared) { if (b.glow && a < 1.1) spot(b.c1, b.x, b.y, b.r * (0.75 + a * 0.5), part * 0.15 * Math.min(1, a / 0.3) * (1 - a / 1.1) ** 1.2); }
      else if (b.glow && a < 0.5) spot(b.c1, b.x, b.y, b.r * (0.75 + a), part * 0.34 * (1 - a / 0.5) ** 1.5);
      if (spare < 2) spot(b.c1, b.x, b.y + drop(a) * b.fall * g.u * 0.5, b.r * (shared ? 1.7 : 1.15), shared ? part * 0.18 * fade * Math.min(1, a * 1.1) : 0.13 * fade * Math.min(1, a * 8));
      if (b.heart && spare < 3) { const y = b.y + drop(a) * b.fall * g.u * 0.4, k = b.heart * Math.min(1, a * 3.5) * (1 - p) ** 1.5; spot(b.c1, b.x, y, b.r * (0.5 + 0.25 * p), 0.42 * k * part); spot(4, b.x, y, Math.min(b.r * 0.17, g.u * 0.06) * (1 + p), 0.5 * k * (1 - p) * part); }
    } else {
      for (const [x, y, r, s] of b.puffs) spot(s ? b.c2 : b.c1, b.x + x * b.r * going(a), b.y + y * b.r * going(a) + a * 7, b.r * r * (0.5 + 0.75 * going(a)), 0.3 * Math.min(1, a * 9) * (1 - Math.min(1, p)) ** 1.1);
    }
    let c1 = colors[b.c1], c2 = colors[b.c2];
    /* A color taken in flight, over a fifth of a second. */
    if (b.c3 != null && p > b.turns) { const k = Math.min(1, ((p - b.turns) * b.life) / 0.2); c1 = c1.map((v, i) => Math.round(v + (colors[b.c3][i] - v) * k)); }
    const white = hot && !shared && a < 0.2;
    const back = b.tail * (1 + a * 0.5);
    /* The threads are faint on purpose, and the soft light round them fainter:
       brighter, a sky full of shells flashed (scripts/check-best-flash.mjs). */
    if (!spare && night) { const wide = shared ? 0.06 * Math.max(0.4, part) : 0.15; strokes(b, a, wide * fade, css(c1), 0, back, thick * 4.2); strokes(b, a, wide * fade, css(c2), 1, back, thick * 4.2); }
    /* Where every tail starts from one point they would add up to white, so
       a shared sky lets a thick one begin faint. */
    const thin = shared ? (w < g.u * 1.25 ? 0.3 : 0.38) * Math.min(1, 0.3 + a * 0.62) * Math.max(0.62, Math.sqrt(part)) * b.faint : 0.34;
    strokes(b, a, thin * fade, css(c1), 0, back, thick);
    strokes(b, a, thin * fade, css(c2), 1, back, thick);
    /* The head of each spark, brighter and thicker. */
    strokes(b, a, fade * b.faint, white ? css(hot) : css(c1), 0, 0.022, thick * (shared ? 1.35 : 1.75));
    strokes(b, a, fade * b.faint, white ? css(hot) : css(c2), 1, 0.022, thick * (shared ? 1.35 : 1.75));
    if (b.crackle && p > 0.4) crackle(b, a, p);
  }
  /* The heart of a fountain, white hot and steady. Its sparks all leave by one
     narrow way, and over the dark each of them would make it blink; over a
     light that stands they do not. It comes up and goes down once, and is
     never dimmed with the sparks. [x, foot, tall, from, until, half its width
     at the top, as a share of its height] */
  function heart([x, foot, tall, from, until, wide = 0.08], a) {
    const k = Math.min(1, (a - from) / 0.3, (until - a) / 0.5); if (k <= 0) return;
    const top = foot - tall * (0.55 + 0.45 * k);
    /* Three, one in another, so that it has no edge. */
    for (const [q, c] of [[1, "255,190,96"], [0.62, "255,218,140"], [0.3, "255,246,220"]]) {
      const g = ctx.createLinearGradient(0, foot, 0, top), r = tall * wide * q; g.addColorStop(0, `rgba(${c},${0.6 * k})`); g.addColorStop(0.5, `rgba(${c},${0.42 * k})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 2 * q, foot); ctx.quadraticCurveTo(x - r * 0.6, foot - tall * 0.5, x - r, top); ctx.lineTo(x + r, top); ctx.quadraticCurveTo(x + r * 0.6, foot - tall * 0.5, x + 2 * q, foot); ctx.fill();
    }
  }
  /* Sparks with a start of their own, drawn in one stroke for each color and
     each of three strengths. `arms`: they follow one another along so many
     lines, the first of the list in front. Only those in front have a bright
     head and twinkle: a row of heads going by one spot makes it blink. */
  function spray(b, a) {
    const L = b.list, back = b.tail, tails = new Map();
    if (night && b.glow && a < 0.5) spot(b.c1, b.x, b.y, b.r * (0.75 + a), 0.3 * (1 - a / 0.5) ** 1.5);
    if (night && b.jets) for (const v of b.jets) heart(v, a);
    for (let i = 0; i < L.length; i += 9 * (spare > 1 ? 2 : 1)) {
      const s = a - L[i + 4], p = s / L[i + 5];
      if (s <= 0 || p >= 1) continue;
      const led = b.arms && i >= b.arms * 9;
      if (!led && p > 0.6 && ((L[i + 7] * 7 + a * blink(L[i + 7])) % 1) < 0.4) continue;
      const band = p < 0.45 ? 0 : p < 0.75 ? 1 : 2, key = L[i + 6] * 3 + band;
      if (!tails.has(key)) tails.set(key, []);
      const seg = [], turn = L[i + 8];
      for (let q = 0; q <= 3; q++) {
        const t = Math.max(0, s - back * (1 - q / 3)), out = going(t), w0 = turn * t * TAU, k = turn ? Math.sin(w0) * 0.16 : 0;
        seg.push(L[i] + L[i + 2] * out - L[i + 3] * k * out + b.wind * t, L[i + 1] + L[i + 3] * out + L[i + 2] * k * out + drop(t) * b.fall * g.u * 0.62 * pull);
      }
      seg.led = led; tails.get(key).push(seg);
    }
    for (const [key, segs] of tails) {
      const c = css(colors[Math.floor(key / 3)]), fade = [1, 0.66, 0.3][key % 3] * b.dim;
      ctx.strokeStyle = c;
      if (!spare && night) { ctx.globalAlpha = 0.16 * fade; ctx.lineWidth = thick * 4; ctx.beginPath(); for (const v of segs) { ctx.moveTo(v[2], v[3]); ctx.lineTo(v[6], v[7]); } ctx.stroke(); }
      ctx.globalAlpha = 0.55 * fade; ctx.lineWidth = thick; ctx.beginPath();
      for (const v of segs) { ctx.moveTo(v[0], v[1]); ctx.lineTo(v[2], v[3]); ctx.lineTo(v[4], v[5]); ctx.lineTo(v[6], v[7]); }
      ctx.stroke();
      ctx.globalAlpha = fade; ctx.lineWidth = thick * 1.75; ctx.beginPath();
      for (const v of segs) if (!v.led) { ctx.moveTo(v[6], v[7]); ctx.lineTo(v[6] + 0.02, v[7]); }
      ctx.stroke();
      /* Those behind are as bright in all, but evenly. */
      if (b.arms) { ctx.globalAlpha = 0.6 * fade; ctx.lineWidth = thick * 1.3; ctx.beginPath(); for (const v of segs) if (v.led) { ctx.moveTo(v[0], v[1]); ctx.lineTo(v[2], v[3]); ctx.lineTo(v[4], v[5]); ctx.lineTo(v[6], v[7]); } ctx.stroke(); }
    }
  }
  /* Stars that hang, and the lines that make a figure of them. They come out
     fast and stand still, twinkle slowly, and go one at a time. */
  const TINTS = night ? [[255, 250, 236], [255, 206, 160], [186, 210, 255]] : [[60, 58, 80], [150, 74, 40], [42, 84, 160]];
  function stars(s, a) {
    const n = s.stars.length, ends = s.life - 1.5, out = s.born ? 1 : 1 - Math.exp(-4.6 * a), at = (i) => [s.x + s.stars[i][0] * s.r * out, s.y + s.stars[i][1] * s.r * out];
    const lit = (i) => { const age = s.born ? a - s.born[i] : a; if (!(age > 0)) return 0; return Math.min(1, age / 0.25) * Math.min(1, Math.max(0, (ends + s.seeds[i] * 1.2 - a) / 0.4)); };
    ctx.strokeStyle = css(night ? [168, 190, 240] : [70, 84, 120]); ctx.lineWidth = thick * 0.75; ctx.lineCap = "round";
    s.links.forEach(([i, j], q) => { const from = s.born ? Math.max(s.born[i], s.born[j]) + 0.1 : 0.75 + (q / Math.max(1, s.links.length)) * 0.8, k = Math.min(1, (a - from) / 0.35); if (!(k > 0)) return; const [x1, y1] = at(i), [x2, y2] = at(j), d = Math.hypot(x2 - x1, y2 - y1) || 1, gap = Math.min(d * 0.2, thick * 5), ux = (x2 - x1) / d, uy = (y2 - y1) / d, l = (d - gap * 2) * k; ctx.globalAlpha = 0.42 * Math.min(1, Math.max(0, (ends + 0.3 - a) / 0.9)); ctx.beginPath(); ctx.moveTo(x1 + ux * gap, y1 + uy * gap); ctx.lineTo(x1 + ux * (gap + l), y1 + uy * (gap + l)); ctx.stroke(); });
    for (let i = 0; i < n; i++) {
      const k = lit(i); if (!k) continue;
      const sharp = s.clear ? s.clear[i] ?? 1 : 1, [x, y] = at(i), mag = s.stars[i][2], size = thick * Math.max(1.05, 3.3 - mag * 0.55) * (1 + (1 - sharp) * 1.6), c = TINTS[s.stars[i][3] || 0], shine = 0.86 + 0.14 * Math.sin(a * 2.2 + s.seeds[i] * 9);
      if (night) { const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 6); halo.addColorStop(0, css(c, 0.42 * k * shine)); halo.addColorStop(1, css(c, 0)); ctx.globalAlpha = 1; ctx.fillStyle = halo; ctx.fillRect(x - size * 6, y - size * 6, size * 12, size * 12); }
      ctx.globalAlpha = k * shine * (0.35 + 0.65 * sharp); ctx.fillStyle = css(c); ctx.beginPath(); ctx.arc(x, y, size, 0, TAU); ctx.fill();
      if (mag < 1.6 && sharp > 0.7) { ctx.strokeStyle = css(c); ctx.lineWidth = thick * 0.6; ctx.globalAlpha = 0.6 * k * shine; ctx.beginPath(); ctx.moveTo(x - size * 3, y); ctx.lineTo(x + size * 3, y); ctx.moveTo(x, y - size * 3); ctx.lineTo(x, y + size * 3); ctx.stroke(); }
    }
    if (s.name && a > 1.2) { ctx.globalAlpha = 0.8 * Math.min(1, (a - 1.2) / 0.5) * Math.min(1, Math.max(0, (ends + 0.6 - a) / 0.6)); ctx.fillStyle = css(night ? [214, 224, 248] : [50, 60, 90]); ctx.font = `500 ${Math.max(13, thick * 7)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillText(s.name, s.x, Math.min(h - 8, s.y + s.r * Math.max(...s.stars.map((v) => v[1])) + thick * 15)); }
  }
  /* Smoke by night is seen only when something lights it: each burst that
     opens after it, by how near it is. */
  function smoke(s, a, t) {
    const p = a / s.life, body = Math.min(1, a / 0.8) * (1 - p) ** 1.2;
    let light = 0, c = 0;
    for (const b of parts) {
      if (b.kind !== "burst" || !b.glow) continue;
      const d = t - b.t;
      if (d <= 0 || d > 2 || b.t <= s.t) continue;
      const k = Math.min(1, d / 0.3) * (1 - d / 2) ** 1.4 * Math.max(0, 1 - Math.hypot(b.x - s.x, b.y - s.y) / (g.u * 1.1));
      if (k > light) { light = k; c = b.c1; }
    }
    const alpha = body * (0.028 + 0.2 * light) * haze;
    if (alpha < 0.006) return;
    for (const [x, y, r] of s.puffs) spot(light ? c : 4, s.x + x * s.r * (0.8 + a * 0.12) + s.wind * a, s.y + y * s.r * 0.8 - a * 3, s.r * r * (1 + a * 0.2), alpha);
  }
  /* Crackle: at the end of a shell's life its sparks each snap into a tiny
     star, for a moment, at a time of their own. */
  function crackle(b, a, p) {
    const S = b.sparks, k = going(a), f = drop(a) * b.fall * g.u * 0.62;
    ctx.strokeStyle = css(hot || colors[0]); ctx.globalAlpha = 0.95; ctx.lineWidth = thick * 0.8; ctx.beginPath();
    for (let i = 0; i < S.length; i += N * (spare ? 2 : 1)) {
      const when = 0.42 + S[i + 4] * 0.5, d = (p - when) * b.life;
      if (d < 0 || d > 0.075) continue;
      const x = b.x + S[i] * k, y = b.y + S[i + 1] * k + f, r = thick * (2 + 38 * d), t = S[i + 4] * 40;
      for (let q = 0; q < 3; q++) { const c = Math.cos(t + q * 1.047) * r, s = Math.sin(t + q * 1.047) * r; ctx.moveTo(x - c, y - s); ctx.lineTo(x + c, y + s); }
    }
    ctx.stroke();
  }
  function rocket(r, a) {
    const q = a / r.lift;
    const at = (v) => { v = Math.max(0, Math.min(1, v)); const e = 1 - (1 - v) ** 1.9; return [r.from + (r.x - r.from) * v + Math.sin(v * Math.PI) * r.bend, h + 6 + (r.y - h - 6) * e]; };
    const gone = Math.max(0, q - 1) / 0.45;
    if (gone >= 1) return;
    ctx.strokeStyle = css(colors[0]);
    const seg = 9, long = r.big ? 0.62 : 0.4;
    for (let i = 0; i < seg; i++) {
      const [x1, y1] = at(q - (i / seg) * long), [x2, y2] = at(q - ((i + 1) / seg) * long);
      if (y1 === y2) continue;
      ctx.globalAlpha = (1 - i / seg) ** 1.4 * (1 - gone) * 0.85; ctx.lineWidth = thick * (r.big ? 2 : 1.4) * (1 - (i / seg) * 0.6);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    if (q < 1) { const [x, y] = at(q); if (night) spot(0, x, y, thick * (r.big ? 13 : 8), 0.75); ctx.globalAlpha = 1; ctx.fillStyle = css(hot || colors[0]); ctx.beginPath(); ctx.arc(x, y, thick * (r.big ? 1.7 : 1.2), 0, TAU); ctx.fill(); }
    /* Embers shed on the way up. */
    ctx.globalAlpha = 0.75 * (1 - gone); ctx.lineWidth = thick; ctx.beginPath();
    for (let i = 0; i < (r.big ? 22 : 8); i++) {
      const born = (i + 0.5) / (r.big ? 22 : 8), age = (q - born) * r.lift;
      if (age < 0 || age > 0.42) continue;
      const [x, y] = at(born), j = ((i * 0.618 + r.seed) % 1) - 0.5;
      const ex = x + j * 90 * age, ey = y + age * age * 120 + age * 14;
      ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.02, ey + 1.5 + (0.42 - age) * 5);
    }
    ctx.stroke();
  }
  /* The card's own number, as it lands: light leaves its edges. */
  function figure(f, a) {
    for (const c of [0, 4]) {
      ctx.strokeStyle = css(colors[c]);
      for (let band = 0; band < 3; band++) {
        ctx.globalAlpha = [1, 0.62, 0.28][band]; ctx.lineWidth = thick * [1.7, 1.4, 1.1][band]; ctx.beginPath();
        for (const s of f.list) {
          if (s.c !== c) continue;
          const b = a - s.late, p = b / s.life;
          if (b <= 0 || p >= 1 || Math.min(2, Math.floor(p * 3)) !== band) continue;
          const k = going(b), k0 = going(Math.max(0, b - 0.09)), d = drop(b) * 0.05 * g.u;
          ctx.moveTo(s.x + s.dx * k0, s.y + s.dy * k0 + d * 0.7); ctx.lineTo(s.x + s.dx * k + 0.02, s.y + s.dy * k + d);
        }
        ctx.stroke();
      }
    }
  }
  /* A sign written in the sky: thrown out from its middle, then held where
     it reads, twinkling, until it lets go and falls. */
  function sign(s, a) {
    const p = a / s.life, out = 1 - Math.exp(-7.5 * a), let_ = Math.max(0, p - 0.78) / 0.22, S = s.sparks;
    const y0 = s.y + let_ * let_ * 26, dot = Math.max(thick * 1.9, s.size * 0.034);
    const fade = 1 - let_ ** 1.5;
    const pass = (alpha, color, width, streak) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.beginPath();
      for (let i = 0; i < S.length; i += N) {
        if (let_ > 0.15 && ((S[i + 4] * 5 + a * 6) % 1) < let_ * 0.6) continue;
        const x = s.x + S[i] * out, y = y0 + S[i + 1] * out, b = streak * Math.exp(-7.5 * a);
        ctx.moveTo(x - S[i] * b, y - S[i + 1] * b); ctx.lineTo(x + 0.02, y);
      }
      ctx.stroke();
    };
    if (night && !spare) pass(0.24 * fade, css(colors[0]), dot * 3, 0);
    if (!night) spot(0, s.x, s.y, s.size * 0.6, 0.16 * fade * Math.min(1, a * 6));
    pass(fade, css(a < 0.22 && hot ? hot : colors[0]), dot, 0.8);
    if (night) pass(0.85 * fade, css(hot), dot * 0.36, 0);
  }

  function wipe() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  /* A held burst opens as any other, then settles ever more slowly at this
     share of its life, and is not over until it is let go. */
  const HANG = 0.4, ageOf = (b, t) => { const a = t - b.t; if (!b.held) return a; const still = b.life * HANG; return a <= still ? a : still + b.life * 0.07 * (1 - Math.exp((still - a) * 0.5)); };
  /* Lets every held burst go: thrown wide, or let fall. */
  function release(t, outward) { let n = 0; for (const b of parts) { if (!b.held) continue; const a = Math.max(0, ageOf(b, t)); if (a > 0) { b.t = t - a; b.life = Math.min(b.life, a + (outward ? 1.1 : 0.6)); if (!outward) b.fall = (b.fall || 0.1) + 0.25; } b.held = false; n++; } return n; }
  const overAt = (b) => b.held ? Infinity : b.t + (b.kind === "rocket" ? b.lift * 1.5 : b.kind === "figure" ? 1.4 : b.life);
  let bare = false;
  function draw(t) {
    if (!keep) parts = parts.filter((b) => overAt(b) > t);
    /* An empty sky is wiped once. */
    if (!parts.length && bare) { lastT = t; return 0; }
    bare = !parts.length; wipe();
    ctx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (night) ctx.globalCompositeOperation = "lighter";
    if (shared) { const dt = t - lastT, follow = dt > 0 && dt < 0.5 ? 1 - Math.exp(-dt * 2.2) : 1, was = [haze, part]; lastT = t;
      haze = 1 / Math.max(1, parts.reduce((n, b) => n + (b.kind === "smoke" && t > b.t ? 1 : 0), 0) / 2.5); let n = 0; for (const b of parts) if (b.kind === "burst" && t > b.t && (b.held || t < b.t + b.life)) n += (b.held && t - b.t > 1 ? 0.5 : 1) * Math.min(1.6, b.r / (g.u * 0.3)); part = 1 / Math.max(1, n / 2.2);
      /* The shares change slowly, or every sky would dip as a shell opened. */
      haze = was[0] + (haze - was[0]) * follow; part = was[1] + (part - was[1]) * follow; }
    let lit = 0;
    for (const b of parts) {
      const a = ageOf(b, t);
      if (a <= 0 || (spare && b.extra)) continue;
      if (b.kind === "rocket") { if (a < b.lift * 1.5) { rocket(b, a); lit++; } }
      else if (b.kind === "figure") { if (a < 1.4) { figure(b, a); lit++; } }
      else if (a < b.life) { if (b.kind === "sign") sign(b, a); else if (b.kind === "spray") spray(b, a); else if (b.kind === "smoke") { if (spare < 2) smoke(b, a, t); } else if (b.kind === "stars") stars(b, a); else burst(b, a); lit++; }
    }
    ctx.globalAlpha = 1;
    /* The words' own clearing in the sky. */
    if (veil && lit) { ctx.globalCompositeOperation = "destination-out"; ctx.drawImage(veil.c, veil.x, veil.y, veil.w, veil.h); }
    return lit;
  }

  /* Every line of words on the card stands in a soft clearing, so sparks
     dim as they pass behind it and the smallest label still reads.
     `rects`: [x, y, w, h] in the layer. Drawn small, once, and stretched. */
  function clear(rects) {
    if (!rects.length) { veil = null; return; }
    const pad = 34, x0 = Math.min(...rects.map((r) => r[0])) - pad, y0 = Math.min(...rects.map((r) => r[1])) - pad;
    const x1 = Math.max(...rects.map((r) => r[0] + r[2])) + pad, y1 = Math.max(...rects.map((r) => r[1] + r[3])) + pad;
    const k = 0.5, c = document.createElement("canvas");
    c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((y1 - y0) * k);
    const v = c.getContext("2d");
    v.scale(k, k); v.shadowColor = "#000"; v.shadowOffsetX = 9999 * k;
    for (const [x, y, rw, rh] of rects) {
      const tall = rh > 50;
      v.shadowBlur = (tall ? 26 : 16) * k; v.globalAlpha = tall ? 0.7 : 0.86;
      v.fillRect(x - x0 - 5 - 9999, y - y0 + (tall ? rh * 0.14 : 0), rw + 10, tall ? rh * 0.72 : rh);
    }
    veil = { c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /* The still mark: one shell held open round the number, drawn once from
     the same dots, for a person who asked for less motion. */
  function still(x, y, r) {
    wipe();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    const n = 44;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, k = i % 2 ? 0.8 : 1, c = i % 4 === 1 ? 1 : 0;
      const at = (q) => [x + Math.cos(a) * r * k * q * 1.5, y + Math.sin(a) * r * k * q];
      ctx.strokeStyle = css(colors[c]);
      for (const [q0, q1, al, wd] of [[0.62, 0.78, 0.35, 1], [0.78, 0.93, 0.7, 1.3], [0.99, 0.99, 1, 2.8]]) {
        const [x0, y0] = at(q0), [x1, y1] = at(q1);
        ctx.globalAlpha = al; ctx.lineWidth = thick * wd; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + 0.02, y1); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (veil) { ctx.globalCompositeOperation = "destination-out"; ctx.drawImage(veil.c, veil.x, veil.y, veil.w, veil.h); }
  }

  /* Ends a constellation at an age: the stars go from there. */
  function forget(e, age) { for (const b of parts) if (b.kind === "stars" && b.stars === e.stars && b.x === e.x) b.life = Math.min(b.life, age); }

  return { resize, frame, load, add, forget, release, get held() { return parts.filter((b) => b.held && b.kind === "burst").length; }, draw, still, wipe, clear, ease(n) { if (dots) { spare = n; return; } if (n <= spare || n > 3) return; spare = n; resize(w, h); }, get spare() { return spare; }, get lasts() { return lasts; }, night, colors };
}
