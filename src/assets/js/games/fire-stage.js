/* The clearing of Keep the Fire (games/fire.js), seen from high up at a
   slant (the owner, December 23, 2026: "this is this the view i want for Keep
   the Fire"). It knows nothing of the rules; the game hands it the state
   each frame and tells it what happened, as it did the stage before this.

   A creature's word is not drawn here but laid over as text (games/fire.js),
   so it is sharp, and the theme and the reader's font apply. place() is what
   it was: the fire's middle, and an ellipse that nearly fills the stage.

   THE KEPT PICTURE. The ground is one surface, lit once: by the fire, the
   pool, the lantern, the glowing caps, and the moon over all. Each thing that
   stands is painted once in the light at its foot, bright toward the fire and
   dark away from it, and kept as a small picture of its own. All of it is
   laid on a canvas under this one that then does not change. Creatures come
   straight in from every side, so the middle of the clearing is open ground,
   and the bank, the pool, the old stones, the tent and the great trees stand
   round it and in the corners.

   A FRAME clears the upper canvas and draws only what moves: the flames, the
   keeper, the creatures, sparks, and again any kept thing a creature has gone
   behind. The edge of the light, which the game moves, and the paling toward
   dawn are sheets the browser lays over the kept picture.

   THE LIGHT is the rule of the Fireworks game's scenery (scenery/light.js): a
   thing's paint in the hour, plus its paint times the light that falls on it.
   Parts are made as its kit makes them (scenery/kit.js, scenery/woods.js).

   THE KEEPER is the player's own gorilla in what it wears (og/figure.js),
   which the game passes in; here it takes two steps of tone, a warm dark
   brown toward the fire and a dimming away from it. With reduced motion it
   stands still, nothing flickers or sways, and the creatures still glide.

   COST. A frame is held to 4 ms at the 95th percentile by the gate, and the
   kept picture to a quarter of a second, painted once for each size. */

import { mulberry32 } from "../util/rng.js";
import { lightOf, css, rgb, mix } from "./scenery/light.js";
import { shade, poly, TAU } from "./scenery/kit.js";
import { tone, fern, tuft, rock, flower, log, stump, woodpile, tent, kettle, mug, TREES } from "./scenery/woods.js";
import { drawFigure, figure, viewOf } from "./fire-figures.js";

const SPARKS = 160, LAMP = [255, 170, 92], TEAL = [90, 230, 210], VIOLET = [190, 130, 255], MOON = [0.2, 0.27, 0.44];
/* The four fires. A fire is a look and nothing more: the colors of its flame
   from foot to heart, the light it throws on the clearing, and its ember. No
   fire changes a rule, so a best means the same with any of them. */
export const FIRES = Object.freeze({
  wood: { name: "Wood", flame: ["#c9321c", "#f26a1b", "#ffa826", "#ffe08a", "#fff6d6"], light: [255, 170, 92], ember: "#ffd98a", sparks: ["#f08d42", "#f3c65a"] },
  copper: { name: "Copper", flame: ["#0f6b4a", "#1f9a5c", "#4fd07a", "#b6f29a", "#f1ffe0"], light: [140, 232, 150], ember: "#c9f58c", sparks: ["#4fd07a", "#b6f29a"] },
  driftwood: { name: "Driftwood", flame: ["#1c4a9a", "#2f7fd0", "#58b8f0", "#b0e4ff", "#f0fbff"], light: [130, 190, 255], ember: "#b0e4ff", sparks: ["#58b8f0", "#b0e4ff"] },
  charcoal: { name: "Charcoal", flame: ["#a8482a", "#e0a070", "#f4dcc0", "#fff4e6", "#ffffff"], light: [255, 226, 196], ember: "#fff4e6", sparks: ["#f4dcc0", "#ffffff"] },
});
/* The places a fire can be kept. A place is its ground and what stands on
   it; no place changes a rule. The clearing is the wood as it was. At the
   river the fire burns on an island in the shallows, with a bank at either
   side and gravel spits to them; a creature wades where there is no gravel.
   In the snow the wood is white, the pool is ice, and only the ways and the
   hearth are trodden bare. */
export const PLACES = Object.freeze({
  clearing: { ground: ["#4a7a44", "#3f6c50", "#35506c"], lit: [0.31, 0.5, 0.26], earth: ["#6e5c44", "#7d6a4a", "#4a3d30", "#8a7654", "#57483a"], grass: ["#77a657", "#4f8a52", "#5c8f4c", "#6a9a52"], thin: 0.1, flowers: true, ferns: true, caps: true, water: "pool", flies: true, moon: MOON },
  river: { ground: ["#3fa9b4", "#2f8cab", "#2766a6"], lit: [0.46, 0.4, 0.3], earth: ["#8b8068", "#9a8f74", "#4a3d30", "#aaa088", "#6a6252"], grass: ["#86b060", "#5a9458", "#6a9c52", "#76a65a"], thin: 0.3, flowers: true, ferns: true, caps: true, water: "shallows", flies: true, moon: MOON },
  snow: { ground: ["#c3d2e6", "#aebfda", "#8598be"], lit: [0.52, 0.42, 0.3], earth: ["#77808e", "#8a929e", "#4a4640", "#9aa2ae", "#5c626c"], grass: ["#c0b68c", "#a39a76", "#aea680", "#c4bc94"], thin: 0.86, flowers: false, ferns: false, caps: false, water: "ice", flies: false, snowfall: true, moon: [0.31, 0.37, 0.54], trees: { oak: "#b9c8da", fir: "#9fb6c8" } },
  /* The summit: bare pale rock above the tree line, with the far side of the
     valley and a sea of cloud beyond its edge on every side. It has hours of
     its own: a night there begins at day's end and darkens. What comes to the
     fire wears a paler coat, as beasts of the heights do. */
  summit: { ground: ["#cdc6b6", "#b4b2b0", "#8c93a6"], lit: [0.44, 0.4, 0.3], earth: ["#aaa496", "#b8b2a2", "#4a3d30", "#c6c0b2", "#7c786a"], grass: ["#a2ae64", "#7f8e5a", "#8e9c5e", "#a8b46c"], thin: 0.8, flowers: false, ferns: false, caps: false, water: "none", flies: false, moon: MOON, sky: true, hours: true, coat: [224, 230, 240], trees: { fir: "#2f5a4e", oak: "#3d6a52" } },
});
const FACE = { calm: "calm", worried: "surprised", dawn: "proud", tired: "tired" };
/* How large each kind is drawn, and how far under its place its feet are, so
   that it stands inside the room the game leaves round it for its word. */
const SIZE = { moth: 0.56, beetle: 0.78, boar: 0.4, elder: 0.58, gnats: 1, fox: 0.46, wolf: 0.44, hedgehog: 0.62, toad: 0.62 }, FOOT = { moth: 6, beetle: 16, boar: 24, elder: 48, gnats: 0, fox: 18, wolf: 24, hedgehog: 12, toad: 10 };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };

/* `keepers`, at a fire kept by several people (together/fire.js): one for
   each seat, [{ of, at }], `of` drawing that seat's own character as
   `keeperOf` does and `at` the angle of the seat's side of the wood. Each
   sits on its own side of the fire, looks out over it, turns to the word
   its person types and throws at what its person scatters. Without it
   there is the one keeper, left of the fire, as there always was. */
export function createWood(canvas, { reduced = false, keeperOf = null, keepers = null, fire: fireId = "wood", place: placeId = "clearing" } = {}) {
  const FIRE = FIRES[fireId] || FIRES.wood, WARM = FIRE.light, PL = PLACES[placeId] || PLACES.clearing, WET = PL.water === "shallows", NIGHT = lightOf({ hour: "night" }), DUSK = lightOf({ hour: "dusk" });
  /* The hour the painter paints in: night, or day's end where a place has hours. */
  let L = NIGHT, AMB = PL.moon;
  const ctx = canvas.getContext("2d"), host = canvas.parentElement;
  const under = (el, style) => { el.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;${style}`; el.setAttribute("aria-hidden", "true"); host.insertBefore(el, canvas); return el; };
  const ground = under(document.createElement("canvas"), "");
  /* A place with hours keeps a second picture, of day's end, over the night's, and lets it go as the night deepens. */
  const duskEl = PL.hours ? under(document.createElement("canvas"), "") : null;
  /* A place with sky has cloud in two layers that drift beyond its edge. The page's own compositor moves them, so a slow frame does not hold them, and with motion reduced they stand still. */
  const cloudOf = (secs, back) => { const box = under(document.createElement("div"), "overflow:hidden"), cv = document.createElement("canvas"); box.className = "gx-fire__cloud"; cv.style.cssText = "position:absolute;left:0;top:0;width:200%;height:100%;display:block"; box.append(cv); return { box, cv, secs, back, anim: null, pts: [] }; };
  const clouds = PL.sky ? [cloudOf(170, false), cloudOf(96, true)] : [];
  const shadeEl = under(document.createElement("div"), ""), dawnEl = under(document.createElement("div"), "background:#d9b0a4;mix-blend-mode:soft-light;opacity:0"), glowEl = under(document.createElement("div"), "mix-blend-mode:screen;opacity:0");
  let w = 0, h = 0, dpr = 1, k = 1, t = 0, cx = 0, cy = 0, rx = 0, ry = 0, light = 0.45, burn = 0, shake = 0, flare = 0, ready = false, sprites = [], lights = [], ringWas = -1, dawnWas = -1, glowWas = -1;
  const X = new Float32Array(SPARKS), Y = new Float32Array(SPARKS), VX = new Float32Array(SPARKS), VY = new Float32Array(SPARKS), LEFT = new Float32Array(SPARKS), HUE = new Uint8Array(SPARKS);
  let next = 0, throws = [], fading = [], kept = 0, lag = 0.016, behind = false;
  /* What a card taken at a fire kept by several shows: logs that fall in, an ember on its way to its taker, and for a while a ring drawn plainer (it has stepped out) or a light that holds still. */
  let gifts = [], plain = 0, still = 0;
  /* Which way a keeper looks toward a point that lies (dx, dy) from it. */
  const wayTo = (dx, dy) => `${Math.abs(dx) > Math.abs(dy) * 0.9 ? "side" : dy > 0 ? "front" : "back"}-${dx >= 0 ? "right" : "left"}`;
  const KEEP = (keepers && keepers.length ? keepers : [{ of: keeperOf, at: null }]).map((q) => ({ of: q.of, at: q.at, own: !!q.own, facing: q.at == null ? "side-left" : wayTo(Math.cos(q.at), Math.sin(q.at)), turned: 0, thrown: -9, figs: new Map() }));

  /* ---- where a creature stands, as before ---- */
  const outTo = new WeakMap();
  const settle = (dt, creatures) => { if (reduced) return; for (const c of creatures) { const at = outTo.get(c); if (at === undefined || c.p <= at) { outTo.set(c, c.p); continue; } const nx = at + (c.p - at) * (1 - Math.exp(-dt / 0.06)); outTo.set(c, c.p - nx < 0.003 ? c.p : nx); } };
  const place = (c) => { const at = outTo.get(c), p = at === undefined ? c.p : Math.min(at, c.p), r = 0.13 + 0.87 * Math.max(0, Math.min(1.05, p)); return { x: cx + Math.cos(c.at) * rx * r, y: cy + Math.sin(c.at) * ry * r }; };
  const E = (a, r) => [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];

  /* ---- light ---- */
  const lightAt = (x, y) => { let r = AMB[0], g = AMB[1], b = AMB[2]; for (const v of lights) { const q = v.k * Math.max(0, 1 - Math.hypot((x - v.x) / v.rx, (y - v.y) / v.ry)) ** 1.4; r += (v.c[0] / 255) * q; g += (v.c[1] / 255) * q; b += (v.c[2] / 255) * q; } return [r, g, b]; };
  const warmth = (l) => Math.max(l[0] - AMB[0], l[1] - AMB[1], l[2] - AMB[2]);
  let lit = AMB;
  /* At the river: where the ground is dry. The island round the fire, a
     bank at either side, and the gravel spits between them. */
  const isle = (a) => 0.5 + 0.05 * Math.sin(a * 3 + 0.6) + 0.035 * Math.sin(a * 7 + 1.9), bankL = (y) => cx - rx * (0.9 + 0.05 * Math.sin(y / (90 * k) + 0.4) + 0.02 * Math.sin(y / (31 * k))), bankR = (y) => cx + rx * (0.93 + 0.04 * Math.sin(y / (70 * k) + 1.3) + 0.02 * Math.sin(y / (27 * k)));
  const dry = (x, y) => { if (!WET) return true; if (x < bankL(y) || x > bankR(y)) return true; const a = Math.atan2((y - cy) / ry, (x - cx) / rx), r = Math.hypot((x - cx) / rx, (y - cy) / ry); if (r < isle(a)) return true; return Math.abs(y - cy - Math.sin((x - cx) / (60 * k)) * 5 * k) < 15 * k; };
  const paintOf = (c, gain = 0.8) => { const own = rgb(c), n = L.paint(own, 0); return css([n[0] + own[0] * lit[0] * gain, n[1] + own[1] * lit[1] * gain, n[2] + own[2] * lit[2] * gain]); };
  const hourIs = (name) => { L = name === "dusk" ? DUSK : NIGHT; AMB = name === "dusk" ? [0.1, 0.09, 0.13] : PL.moon; p.L = L; };
  const p = { c: null, L, rand: mulberry32(8123), W: 0, half: 0, bare: true, topLight: 0.5, warm: 0, f: (c) => { p.c.fillStyle = paintOf(c); }, s: (c, wd) => { p.c.strokeStyle = paintOf(c); p.c.lineWidth = wd; }, lamp: (f) => f(1), glow: (x, y, r, a, col = LAMP) => { const c = p.c; c.save(); c.globalCompositeOperation = "lighter"; const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, css(col, a)); q.addColorStop(1, css(col, 0)); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); } };
  const at = (x, y) => { lit = lightAt(x, y); p.warm = Math.max(0, 1 - Math.hypot((x - cx) / (rx * 1.15), (y - cy) / (ry * 1.15))) ** 1.4; return warmth(lit); };

  /* On the summit: where the rock ends. Beyond it, on every side, is sky. */
  const span = (x) => { const tt = ((x - cx) / rx) * 0.965; return Math.sqrt(Math.max(0, 1 - tt * tt)); };
  const edgeY = (x) => cy - ry * (1.07 * span(x) + (0.022 * Math.sin(x / (70 * k) + 0.6) + 0.013 * Math.sin(x / (23 * k))) * Math.min(1, span(x) * 3)) - 3 * k;
  /* and its near edge, where it drops away in front, and how deep the face of the drop is */
  const edgeB = (x) => cy + ry * (1.06 * span(x) + (0.02 * Math.sin(x / (60 * k) + 2.1) + 0.012 * Math.sin(x / (19 * k))) * Math.min(1, span(x) * 3)) + 3 * k;
  const dropOf = (x) => (34 + 20 * Math.abs(Math.sin(x / (37 * k))) + 8 * Math.sin(x / (11 * k))) * k * Math.min(1, span(x) * 2.2);
  const inSky = (x, y) => !!PL.sky && (y < edgeY(x) || y > edgeB(x));
  function summitGround(c, u, rand) {
    const rockAt = (x, y, m) => !inSky(x, y - m) && !inSky(x, y + m), hearth = (x, y) => Math.hypot(x - cx, (y - cy) / 0.56) < 100 * u;
    /* plates of rock, lighter and darker */
    for (let i = 0, n = Math.round((w * h) / 16000); i < n; i++) { const x = rand() * w, y = rand() * h; if (!rockAt(x, y, 20 * u)) continue; at(x, y); c.globalAlpha = 0.5; p.f(i % 2 ? "#b6b0a2" : "#817d78"); c.beginPath(); c.ellipse(x, y, (40 + rand() * 60) * u, (16 + rand() * 20) * u, rand() - 0.5, 0, TAU); c.fill(); c.globalAlpha = 1; }
    /* The cracks. Rock breaks along a few long lines that wander, and each
       throws off branches that are shorter and finer and end in nothing; so
       there are a handful of them, far apart in one place and close in
       another, and never a pattern. */
    c.lineCap = "round"; c.lineJoin = "round";
    const seg = (a, b, wd) => { at(a[0], a[1]); p.s("#d6d0c0", wd * 0.8); c.beginPath(); c.moveTo(a[0], a[1] + wd * 0.9); c.lineTo(b[0], b[1] + wd * 0.9); c.stroke(); p.s("#45434b", wd); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    const grow = (x, y, dir, len, wd, depth) => { const n = Math.max(2, Math.round(len / (15 * u))); for (let i = 0; i < n; i++) { dir += (rand() - 0.5) * (depth ? 0.9 : 0.6); const st = (10 + rand() * 12) * u, nx = x + Math.cos(dir) * st, ny = y + Math.sin(dir) * st * 0.6; if (!rockAt(nx, ny, 5 * u) || hearth(nx, ny)) return; seg([x, y], [nx, ny], wd * (1 - (i / n) * 0.65)); x = nx; y = ny;
        if (depth < 2 && rand() < (depth ? 0.12 : 0.24)) grow(x, y, dir + (rand() < 0.5 ? 1 : -1) * (0.5 + rand() * 0.7), len * (0.25 + rand() * 0.3), wd * 0.66, depth + 1);
        if (rand() < 0.16) { at(x, y); p.f(rand() < 0.5 ? "#5f8a48" : "#4a7340"); c.beginPath(); c.ellipse(x + (rand() - 0.5) * 5 * u, y, (3 + rand() * 5) * u, (1.5 + rand() * 2) * u, 0, 0, TAU); c.fill(); } } };
    for (let i = 0, n = 5 + Math.floor(rand() * 3), tries = 0; i < n && tries < 60; tries++) { const x = rand() * w, y = rand() * h; if (!rockAt(x, y, 12 * u) || hearth(x, y)) continue; i++; const dir = rand() * TAU, len = (150 + rand() * 260) * u; grow(x, y, dir, len, 2.3 * u, 0); grow(x, y, dir + Math.PI + (rand() - 0.5) * 0.6, len * (0.3 + rand() * 0.5), 2.1 * u, 0); }
    for (let i = 0; i < 9; i++) { const x = rand() * w, y = rand() * h; if (!rockAt(x, y, 10 * u) || hearth(x, y)) continue; grow(x, y, rand() * TAU, (30 + rand() * 50) * u, 1.1 * u, 2); }
    /* lichen, and loose stones */
    for (let i = 0, n = Math.round((w * h) / 12000); i < n; i++) { const x = rand() * w, y = rand() * h; if (!rockAt(x, y, 8 * u)) continue; at(x, y); const col = i % 3 ? "#c9b458" : "#a9c49c"; for (let j = 0; j < 5; j++) { p.f(j % 2 ? col : shade(col, 0.8)); c.beginPath(); c.ellipse(x + (rand() - 0.5) * 16 * u, y + (rand() - 0.5) * 8 * u, (2 + rand() * 4) * u, (1.2 + rand() * 2) * u, 0, 0, TAU); c.fill(); } }
    for (let i = 0; i < 40; i++) { const x = rand() * w, y = rand() * h; if (!rockAt(x, y, 10 * u) || Math.hypot(x - cx, (y - cy) / 0.56) < 110 * u) continue; at(x, y); rock(p, x, y, (5 + rand() * 9) * u, { fx: cx, k: i % 2 ? "#8c8a90" : "#a39e92" }); }
  }
  function summitSky(c, u, rand) {
    const top = c.createLinearGradient(0, 0, 0, cy), dusk = L.hour === "dusk", cloud = mix(L.sky[2], dusk ? "#ffe6d2" : "#aebce0", dusk ? 0.45 : 0.5), deep = mix(L.sky[2], "#10162e", dusk ? 0.45 : 0.6);
    top.addColorStop(0, css(L.sky[0])); top.addColorStop(0.5, css(L.sky[1])); top.addColorStop(1, css(L.sky[2]));
    /* in front, below the near edge: pale cloud, and standing in it the face of the drop */
    c.save(); c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, edgeB(x)); c.lineTo(w, h + 2); c.closePath(); c.clip();
    { const g = c.createLinearGradient(0, cy, 0, h); g.addColorStop(0, css(mix(cloud, deep, 0.35))); g.addColorStop(1, css(mix(cloud, "#ffffff", dusk ? 0.1 : 0.16))); c.fillStyle = g; c.fillRect(0, cy - 4, w, h); }
    /* the face: the moon, or the last of the day, on its upper part, and dark below */
    for (const [f, col] of [[1, dusk ? "#5e4a58" : "#3c4260"], [0.5, dusk ? "#8c6c70" : "#59638a"]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, edgeB(0) - 2); for (let x = 0; x <= w; x += 3) c.lineTo(x, edgeB(x) - 2); for (let x = w; x >= 0; x -= 3) c.lineTo(x, edgeB(x) + dropOf(x) * f); c.closePath(); c.fill(); }
    c.fillStyle = dusk ? "#3c2e3c" : "#232842"; for (let x = 8 * u; x < w; x += (14 + 9 * Math.abs(Math.sin(x))) * u) { if (span(x) < 0.2) continue; const y = edgeB(x), dp = dropOf(x); c.fillRect(x, y + dp * 0.12, 1.8 * u, dp * (0.5 + 0.35 * Math.abs(Math.sin(x * 1.7)))); }
    /* cloud lying against its foot, paler than the face, so that the drop is seen */
    for (let x = -20 * u; x < w + 20 * u; x += 34 * u) { const y = edgeB(x) + dropOf(x) * (0.86 + 0.2 * Math.sin(x)), r = (34 + 16 * Math.abs(Math.sin(x * 0.7))) * u; c.fillStyle = css(mix(cloud, "#ffffff", dusk ? 0.3 : 0.38), 0.92); c.beginPath(); c.ellipse(x, y + r * 0.3, r, r * 0.42, 0, 0, TAU); c.fill(); }
    c.restore();
    c.save(); c.beginPath(); c.moveTo(0, -2); for (let x = 0; x <= w; x += 4) c.lineTo(x, edgeY(x)); c.lineTo(w, -2); c.closePath(); c.clip();
    c.fillStyle = top; c.fillRect(0, 0, w, h);
    if (L.stars > 0) for (let i = 0; i < 150; i++) { const x = rand() * w, y = rand() * cy * 0.8, r = (0.5 + rand() * 1.1) * u; c.fillStyle = `rgba(236,240,255,${(0.3 + rand() * 0.6) * L.stars})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } else for (let i = 0; i < 150; i++) { rand(); rand(); rand(); rand(); }
    /* the sun gone down behind the far side, or the moon */
    c.globalCompositeOperation = "lighter"; const sx = dusk ? w * 0.1 : w * 0.9, sy = dusk ? cy - ry * 0.42 : cy - ry * 0.78, sg = c.createRadialGradient(sx, sy, 0, sx, sy, (dusk ? 260 : 120) * u); sg.addColorStop(0, dusk ? "rgba(255,176,104,.9)" : "rgba(210,226,255,.4)"); sg.addColorStop(0.4, dusk ? "rgba(240,120,110,.4)" : "rgba(210,226,255,.12)"); sg.addColorStop(1, "rgba(255,190,120,0)"); c.fillStyle = sg; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over";
    if (!dusk) { c.fillStyle = "#eef2ff"; c.beginPath(); c.arc(sx, sy, 13 * u, 0, TAU); c.fill(); c.fillStyle = css(L.sky[1]); c.beginPath(); c.arc(sx + 6 * u, sy - 3 * u, 12 * u, 0, TAU); c.fill(); }
    /* the far side of the valley, in two ranges, and the cloud that fills it */
    for (const [base, hi, col, seed] of [[0.62, 0.3, mix(deep, L.sky[1], 0.45), 1.7], [0.44, 0.24, deep, 4.1]]) { c.fillStyle = css(col); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6 * u) { const q = x / (90 * u) + seed; c.lineTo(x, cy - ry * (base + hi * (0.5 * Math.abs(Math.sin(q)) + 0.3 * Math.abs(Math.sin(q * 2.3 + 1)) + 0.2 * Math.sin(q * 5.1)))); } c.lineTo(w, h); c.closePath(); c.fill(); }
    const cg = c.createLinearGradient(0, cy - ry * 0.5, 0, cy + 10 * u); cg.addColorStop(0, css(cloud, 0)); cg.addColorStop(0.25, css(cloud, 0.9)); cg.addColorStop(1, css(mix(cloud, deep, 0.35), 1)); c.fillStyle = cg; c.fillRect(0, cy - ry * 0.5, w, ry * 0.5 + 12 * u);
    c.restore();
    /* the edge: the lip of the rock, lit by the moon or the last of the day all round, and by the fire where the fire is near */
    c.lineCap = "round"; c.lineJoin = "round";
    const x0 = cx - rx / 0.965 + 3 * u, x1 = cx + rx / 0.965 - 3 * u, along = (edge, dy, from = x0, to = x1) => { c.beginPath(); for (let x = Math.max(-6, from), n = 0; x <= Math.min(w + 6, to); x += 5, n++) { const y = edge(x) + dy * u; if (n) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); };
    c.strokeStyle = dusk ? "#4a3a48" : "#2c2f48"; c.lineWidth = 8 * u; along(edgeY, -5);
    for (const [edge, dy, wd] of [[edgeY, -1.2, 2.6], [edgeB, 0, 3]]) { c.strokeStyle = dusk ? "rgba(255,214,178,.85)" : "rgba(196,212,255,.8)"; c.lineWidth = wd * u; along(edge, dy);
      for (const [reach, a] of [[0.62, 0.22], [0.42, 0.26], [0.22, 0.3]]) { c.strokeStyle = css(WARM, a); c.lineWidth = 3.4 * u; along(edge, edge === edgeY ? 1 : -1.6, cx - rx * reach, cx + rx * reach); } }
  }
  /* The drifting cloud: each layer is one strip of puffs, painted twice end to end, so that it can slide by its own width for ever. */
  function paintClouds() {
    if (!clouds.length) return; const u = k, rand = mulberry32(4407);
    clouds.forEach((cl, n) => { const cv = cl.cv, q = cv.getContext("2d"); cv.width = w * 2; cv.height = h; q.clearRect(0, 0, w * 2, h);
      const puff = (x, y, r, a) => { for (const ox of [-w, 0, w, 2 * w]) { q.fillStyle = `rgba(236,240,252,${a})`; q.beginPath(); q.ellipse(x + ox, y, r, r * 0.3, 0, 0, TAU); q.fill(); q.fillStyle = `rgba(120,132,170,${a * 0.5})`; q.beginPath(); q.ellipse(x + ox + r * 0.08, y + r * 0.2, r * 0.9, r * 0.14, 0, 0, TAU); q.fill(); } };
      if (!n) for (let i = 0; i < 34; i++) puff(rand() * w, cy - ry * (0.14 + rand() * 0.34), (28 + rand() * 60) * u, 0.3 + rand() * 0.3);
      else { for (let i = 0; i < 46; i++) puff(rand() * w, cy + ry * 0.5 + rand() * (h - cy - ry * 0.5), (36 + rand() * 70) * u, 0.34 + rand() * 0.34); for (let i = 0; i < 16; i++) puff(rand() * w, cy - ry * 0.1 + rand() * ry * 0.5, (26 + rand() * 44) * u, 0.26 + rand() * 0.26); }
      /* where it is seen: beyond the far edge, or below the foot of the drop */
      const pts = []; if (!n) { pts.push([0, 0]); for (let x = 0; x <= w; x += 12) pts.push([x, edgeY(x) - 8 * u]); pts.push([w, 0]); } else { pts.push([0, h]); for (let x = 0; x <= w; x += 12) pts.push([x, edgeB(x) + Math.max(6 * u, dropOf(x) * 0.62)]); pts.push([w, h]); }
      cl.pts = pts; cl.box.style.clipPath = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
      if (cl.anim) { cl.anim.cancel(); cl.anim = null; }
      if (!reduced && cv.animate) cl.anim = cv.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], { duration: cl.secs * 1000, iterations: Infinity, direction: cl.back ? "reverse" : "normal" }); });
  }

  /* ---- the river's ground, the ice and the snow's own marks ---- */
  const mound = (c, x, y, r) => { at(x, y); p.f("#d4e0f0"); c.beginPath(); c.ellipse(x, y - r * 0.3, r, r * 0.46, 0, 0, TAU); c.fill(); p.f("#8fa0c0"); c.beginPath(); c.ellipse(x + r * 0.1, y - r * 0.06, r * 0.86, r * 0.2, 0, 0, Math.PI); c.fill(); p.f("#eef4fc"); c.beginPath(); c.ellipse(x - r * 0.2, y - r * 0.46, r * 0.5, r * 0.2, -0.2, 0, TAU); c.fill(); };
  function drifts(c, u, rand, trodden, inPool) {
    for (let i = 0, n = Math.round((w * h) / 9000); i < n; i++) { const x = rand() * w, y = rand() * h, r = (14 + rand() * 26) * u; if (trodden(x, y) || inPool(x, y) || Math.hypot(x - cx, (y - cy) / 0.56) < 150 * u) continue; mound(c, x, y, r); }
    /* the tracks of what came in the night, along the four ways */
    for (const a of [-Math.PI / 2, Math.PI * 0.98, 0.04, Math.PI * 0.52]) for (let r = 0.3, i = 0; r < 1.35; r += 0.028, i++) { const [x, y] = E(a + Math.sin(r * 5) * 0.05 + (i % 2 ? 0.02 : -0.02) / r, r); at(x, y); p.f("#59606c"); c.beginPath(); c.ellipse(x, y, 3.2 * u, 2 * u, a, 0, TAU); c.fill(); }
  }
  function icePool(c, u, rand, pool, poolAt) {
    const [x, y] = poolAt, s = u * 0.62; at(x, y); p.f("#8e98a8"); c.save(); c.translate(x, y); c.scale(1.07, 1.1); c.translate(-x, -y); pool(); c.fill(); c.restore();
    const q = c.createRadialGradient(x - 6 * s, y - 3 * s, 6 * s, x, y, 170 * s); q.addColorStop(0, "#a9d4e6"); q.addColorStop(0.5, "#6f9fc4"); q.addColorStop(1, "#46689c"); c.fillStyle = q; pool(); c.fill();
    c.save(); pool(); c.clip(); c.strokeStyle = "rgba(236,246,255,.6)"; c.lineWidth = 1.2; c.lineCap = "round";
    for (let i = 0; i < 7; i++) { let px = x + (rand() * 220 - 110) * s, py = y + (rand() * 100 - 50) * s; c.beginPath(); c.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (rand() * 44 - 22) * s; py += (rand() * 30 - 15) * s; c.lineTo(px, py); } c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(x + 50 * s, y - 24 * s, 44 * s, 10 * s, -0.2, 0, TAU); c.fill(); c.fillStyle = "rgba(255,170,92,.16)"; c.beginPath(); c.ellipse(x - 100 * s, y + 20 * s, 70 * s, 30 * s, 0.2, 0, TAU); c.fill(); c.restore();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, px = x + (Math.cos(a) * 166 + rand() * 12) * s, py = y + (Math.sin(a) * 92 + rand() * 8) * s; if (i % 2) mound(c, px, py, (10 + rand() * 8) * u); else { at(px, py); rock(p, px, py, (7 + rand() * 7) * u, { fx: cx, k: "#8f98a8" }); } }
  }
  function riverGround(c, u, rand) {
    /* the water's marks: the current's lines, bending round the island, and the moon on it */
    c.lineCap = "round";
    for (let i = 0, n = Math.round((w * h) / 3400); i < n; i++) { const x = rand() * w, y = rand() * h; if (dry(x, y)) continue; const kk = at(x, y), l = (7 + rand() * 13) * u, sag = (1.5 + rand() * 2.5) * u; c.strokeStyle = `rgba(${kk > 0.2 ? "255,214,160" : "196,238,248"},${(0.14 + rand() * 0.2 + kk * 0.34).toFixed(2)})`; c.lineWidth = (1 + rand() * 0.8) * u; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - sag, x + l, y); if (i % 3 === 0) { c.moveTo(x - l * 0.5, y + 4 * u); c.quadraticCurveTo(x + l * 0.1, y + 4 * u - sag, x + l * 0.7, y + 4 * u); } c.stroke(); }
    c.save(); c.globalCompositeOperation = "lighter"; const mx = cx + rx * 0.5, my = cy - ry * 0.82, mg = c.createRadialGradient(mx, my, 0, mx, my, 120 * u); mg.addColorStop(0, "rgba(220,236,255,.34)"); mg.addColorStop(1, "rgba(220,236,255,0)"); c.fillStyle = mg; c.fillRect(mx - 120 * u, my - 120 * u, 240 * u, 240 * u); c.restore();
    /* the banks and the island: a wet edge, gravel, then grass on the banks */
    /* Each is laid as shapes, and lit as the ground is: the hour's own paint,
       then each light added inside the shape. (They were dabs, one by one:
       some forty thousand, and over half a second on a slow phone.) */
    const wob = (i, n) => 0.011 * Math.sin(i * 1.3 + n) + 0.008 * Math.sin(i * 2.9 + n * 2) + 0.005 * Math.sin(i * 5.3 + n * 3);
    /* a shape through the middles of its points, so that its edge is a curve and has no corners */
    const round = (z, pts, shut) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length; if (shut) { const s0 = m(pts[n - 1], pts[0]); z.moveTo(s0[0], s0[1]); for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); z.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } z.closePath(); } else { z.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const e = m(pts[i], pts[i + 1]); z.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } z.lineTo(pts[n - 1][0], pts[n - 1][1]); z.closePath(); } };
    const shapes = (g, n) => { const isl = [], L = [[0, -8]], R = [[w, -8]], top = [], bot = [];
      for (let i = 0; i < 120; i++) { const an = (i / 120) * TAU, r = isle(an) + g + wob(i, n); isl.push([cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r]); }
      for (let y = -8, i = 0; y <= h + 8; y += 7 * u, i++) { L.push([bankL(y) + (g + wob(i, n)) * rx, y]); R.push([bankR(y) - (g + wob(i, n + 3)) * rx, y]); } L.push([0, h + 8]); R.push([w, h + 8]);
      for (let x = bankL(cy) - 8 * u, i = 0; x <= bankR(cy) + 8 * u; x += 8 * u, i++) { const m = cy + Math.sin((x - cx) / (60 * u)) * 5 * u, half = 15 * u + (g + wob(i, n + 5)) * ry; top.push([x, m - half]); bot.unshift([x, m + half]); }
      return { isl: () => { const z = new Path2D(); round(z, isl, true); return z; }, bank: () => { const z = new Path2D(); round(z, L, false); round(z, R, false); return z; }, spit: () => { const z = new Path2D(); round(z, [...top, ...bot], true); return z; } }; };
    const lay = (path, col) => { const own = rgb(col); lit = AMB; c.fillStyle = paintOf(col); c.fill(path); c.save(); c.clip(path); c.globalCompositeOperation = "lighter";
      for (const v of lights) { c.save(); c.translate(v.x, v.y); c.scale(v.rx, v.ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1), k2 = own.map((o, i) => (o * v.c[i] * 0.8 * v.k) / 255); for (const [d, f] of [[0, 1], [0.25, 0.668], [0.5, 0.379], [0.75, 0.144], [1, 0]]) q.addColorStop(d, css(k2.map((x) => x * f))); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); }
      c.restore(); };
    for (const [g, n, col] of [[0.03, 1, "#3a5f6e"], [0.012, 2, "#7a7462"], [-0.012, 3, null], [-0.05, 4, "#44764a"]]) { const sh = shapes(g, n); if (col === "#44764a") { lay(sh.bank(), col); continue; } lay(sh.bank(), col || "#4f7f4a"); lay(sh.isl(), col || PL.earth[1]); lay(sh.spit(), col || PL.earth[1]); }
    /* pebbles and wet patches on the gravel, tufts of darker green on the banks: what the dabs gave it */
    for (let i = 0, n = Math.round((w * h) / 1500); i < n; i++) { const x = rand() * w, y = rand() * h; if (!dry(x, y)) continue; const onBank = x < bankL(y) || x > bankR(y), v = rand(); at(x, y); p.f(onBank ? (v > 0.5 ? "#3f6d44" : "#588a50") : v > 0.6 ? "#a89e84" : v > 0.3 ? "#7a705c" : "#93896f"); c.beginPath(); c.ellipse(x, y, (onBank ? 5 + v * 7 : 2 + v * 5) * u, (onBank ? 3 + v * 4 : 1.2 + v * 2.4) * u, 0, 0, TAU); c.fill(); }
    /* stones in the shallows, and stepping stones on the two ways with no gravel */
    for (let i = 0; i < 46; i++) { const x = rand() * w, y = rand() * h; if (dry(x, y)) continue; at(x, y); c.fillStyle = "rgba(210,240,250,.3)"; c.beginPath(); c.ellipse(x, y + 2 * u, 13 * u, 4.4 * u, 0, 0, TAU); c.fill(); rock(p, x, y, (5 + rand() * 7) * u, { fx: cx, k: i % 2 ? "#7d8290" : "#6f6a5e" }); }
    for (const a of [-Math.PI / 2, Math.PI * 0.52]) for (let r = 0.56; r < 1.3; r += 0.1) { const [x, y] = E(a + Math.sin(r * 9) * 0.06, r); at(x, y); c.fillStyle = "rgba(210,240,250,.34)"; c.beginPath(); c.ellipse(x, y + 3 * u, 20 * u, 6 * u, 0, 0, TAU); c.fill(); p.f("#8a8f9a"); c.beginPath(); c.ellipse(x, y, 15 * u, 7 * u, 0, 0, TAU); c.fill(); p.f("#a9aeb8"); c.beginPath(); c.ellipse(x - 2 * u, y - 1.6 * u, 10 * u, 3.6 * u, 0, 0, TAU); c.fill(); }
    /* reeds at the water's edge */
    for (let i = 0; i < 150; i++) { const x = rand() * w, y = rand() * h; if (dry(x, y) || !(dry(x + 16 * u, y) || dry(x - 16 * u, y) || dry(x, y + 12 * u) || dry(x, y - 12 * u))) continue; if (Math.abs(y - cy) < 34 * u) continue; at(x, y); for (let j = 0; j < 4; j++) { const bx = x + (j - 1.5) * 3 * u, l = (16 + rand() * 16) * u; p.s(j % 2 ? "#6f9a5a" : "#55804c", 1.6 * u); c.beginPath(); c.moveTo(bx, y); c.quadraticCurveTo(bx + 2 * u, y - l * 0.6, bx + (j - 1.5) * 2 * u, y - l); c.stroke(); if (j === 1) { p.f("#6a4a34"); c.beginPath(); c.ellipse(bx + (j - 1.5) * 2 * u, y - l, 1.8 * u, 4.6 * u, 0, 0, TAU); c.fill(); } } }
  }

  /* ---- the kept picture ----
     Painted in pieces, each of which ends at a `yield`: all at once when the
     stage is given a size (bake), or a piece at a time while a round is still
     loading its words, so that the page is never held for long (prepare). */
  function* pieces() {
    const c = (aside || into).getContext("2d"), rand = (p.rand = mulberry32(8123)), u = k, BANK = 30 * u;
    p.c = c; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const caps = [[2.2, 0.82, TEAL], [0.95, 0.9, VIOLET], [-2.5, 1.12, VIOLET], [-0.5, 0.86, TEAL], [1.75, 1.08, TEAL], [2.95, 1.1, VIOLET], [0.35, 1.14, TEAL], [-1.2, 0.96, VIOLET]].filter(([a, r]) => PL.caps && (!WET || r > 1.05 || r < 0.5)).map(([a, r, col]) => [...E(a, r), col]).filter(([x, y]) => dry(x, y));
    const poolAt = E(-0.2 * Math.PI, 1.22), lampAt = E(-0.6 * Math.PI, 1.04);
    lights = [{ x: cx, y: cy, rx: rx * 1.15, ry: ry * 1.15, k: 1, c: WARM }, ...(PL.water === "pool" ? [{ x: poolAt[0], y: poolAt[1], rx: 150 * u, ry: 84 * u, k: 0.42, c: TEAL }] : PL.water === "ice" ? [{ x: poolAt[0], y: poolAt[1], rx: 150 * u, ry: 84 * u, k: 0.3, c: [150, 200, 255] }] : []), { x: lampAt[0], y: lampAt[1] - BANK, rx: 110 * u, ry: 62 * u, k: 0.55, c: LAMP }, ...caps.map(([x, y, col]) => ({ x, y, rx: 64 * u, ry: 36 * u, k: 0.55, c: col }))].filter((v, i) => !i || !inSky(v.x, v.y));
    lit = AMB; const far = Math.max(w, h) * 0.8, base = c.createRadialGradient(cx, cy, 40, cx, cy, far); base.addColorStop(0, paintOf(PL.ground[0])); base.addColorStop(0.6, paintOf(PL.ground[1])); base.addColorStop(1, paintOf(PL.ground[2])); c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter"; for (const v of lights) { c.save(); c.translate(v.x, v.y); c.scale(v.rx, v.ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1), col = [PL.lit[0] * v.c[0], PL.lit[1] * v.c[1], PL.lit[2] * v.c[2]]; q.addColorStop(0, css(col, v.k * 0.95)); q.addColorStop(0.5, css(col, v.k * 0.5)); q.addColorStop(1, css(col, 0)); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); } c.globalCompositeOperation = "source-over";
    /* the bank, in two wings at the back, each sloping to nothing at its ends */
    /* No bank is drawn. The ground rises at the back of the clearing by tone alone (below). */
    const WINGS = [], broken = (q, n) => Math.max(0, Math.min(1, 0.34 + 1.1 * Math.sin(q * 15 + n * 2.3) + 0.3 * Math.sin(q * 41 + n))), edgeR = (a) => 1.03 + 0.035 * Math.sin(a * 11) + 0.02 * Math.sin(a * 29), bankAt = (a) => { let n = 0; for (const [a0, a1] of WINGS) { n++; if (a > a0 && a < a1) { const q = (a - a0) / (a1 - a0); return BANK * Math.sin(q * Math.PI) ** 0.4 * broken(q, n) * (0.7 + 0.3 * Math.sin(q * 23 + n)); } } return 0; };
    const angle = (x, y) => Math.atan2((y - cy) / ry, (x - cx) / rx), rho = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry), up = (x, y) => (rho(x, y) > 1.02 ? bankAt(angle(x, y)) : 0);
    /* the rise at the back: a paler, cooler band of ground, and a soft shadow under its edge */
    if (!WET && !PL.sky) { const riseAt = (x) => cy - ry * (1.03 + 0.05 * Math.sin(x / (150 * u) + 0.8) + 0.02 * Math.sin(x / (47 * u))); c.fillStyle = "rgba(160,196,226,.085)"; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 8) c.lineTo(x, riseAt(x)); c.lineTo(w, 0); c.closePath(); c.fill(); for (let x = 0; x < w; x += 4) { const y = riseAt(x), sh = c.createLinearGradient(0, y, 0, y + 16 * u); sh.addColorStop(0, "rgba(3,5,16,.3)"); sh.addColorStop(1, "rgba(3,5,16,0)"); c.fillStyle = sh; c.fillRect(x, y, 4.4, 16 * u); }
      for (let x = 30 * u; x < w; x += 150 * u + rand() * 90 * u) { if (Math.abs(x - cx) < 40 * u) continue; const y = riseAt(x) + 3 * u, n = 2 + Math.floor(rand() * 2); at(x, y); for (let j = 0; j < n; j++) rock(p, x + j * 13 * u - 8 * u, y + (j % 2) * 3 * u, (5 + rand() * 5) * u, { fx: cx, k: j % 2 ? "#858a96" : "#6f6558" }); fern(p, x + 30 * u, y + 2 * u, (16 + rand() * 10) * u, { fx: cx, n: 6 }); } }
    /* trodden earth: the hearth's floor, and four ways in */
    const [EA, EB, EC, ED, EE] = PL.earth;
    /* the river first: its banks and its island, then the water's own marks */
    if (WET) riverGround(c, u, rand);
    if (PL.sky) summitGround(c, u, rand);
    const dab = (x, y, col, rr) => { at(x, y); p.f(col); c.beginPath(); c.ellipse(x, y, rr, rr * (ry / rx) * 1.1, 0, 0, TAU); c.fill(); };
    for (const a of [-Math.PI / 2, Math.PI * 0.98, 0.04, Math.PI * 0.52]) for (let r = 0.16; r < 1.4; r += 0.035) { const [x, y] = E(a + Math.sin(r * 5) * 0.05, r); if (WET && (Math.abs(Math.sin(a)) > 0.5 ? r > 0.5 : false)) continue; dab(x, y, EA, 22 * u); }
    for (const [R, col] of [[104, EA], [76, EB], [40, EC]]) for (let a = 0; a < TAU; a += 0.2) { const x = cx + Math.cos(a) * R * 0.7 * u, y = cy + Math.sin(a) * R * 0.7 * u * 0.56; dab(x, y, col, R * 0.36 * u); }
    for (let i = 0; i < 90; i++) { const a = rand() * TAU, R = (22 + rand() * 84) * u, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.56; at(x, y); p.f(i % 3 ? ED : EE); c.beginPath(); c.ellipse(x, y, (1.5 + rand() * 3) * u, (0.8 + rand()) * u, 0, 0, TAU); c.fill(); }
    /* the pool under the right wing, and the water that falls into it */
    yield;
    const pool = () => { const [x, y] = poolAt, s = u * 0.62; c.beginPath(); c.moveTo(x - 150 * s, y + 6 * s); c.bezierCurveTo(x - 160 * s, y - 60 * s, x - 60 * s, y - 84 * s, x + 20 * s, y - 72 * s); c.bezierCurveTo(x + 120 * s, y - 80 * s, x + 170 * s, y - 30 * s, x + 150 * s, y + 20 * s); c.bezierCurveTo(x + 130 * s, y + 70 * s, x - 10 * s, y + 84 * s, x - 80 * s, y + 60 * s); c.bezierCurveTo(x - 120 * s, y + 48 * s, x - 144 * s, y + 30 * s, x - 150 * s, y + 6 * s); c.closePath(); };
    if (PL.water === "ice") icePool(c, u, rand, pool, poolAt);
    if (PL.water === "pool") { const [x, y] = poolAt, s = u * 0.62; at(x, y); p.f("#55493a"); c.save(); c.translate(x, y); c.scale(1.07, 1.1); c.translate(-x, -y); pool(); c.fill(); c.restore(); const q = c.createRadialGradient(x - 6 * s, y - 3 * s, 6 * s, x, y, 170 * s); q.addColorStop(0, "#2fb7a8"); q.addColorStop(0.45, "#1c6f7c"); q.addColorStop(1, "#123a55"); c.fillStyle = q; pool(); c.fill(); c.save(); pool(); c.clip(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(255,170,92,.2)"; c.beginPath(); c.ellipse(x - 110 * s, y + 20 * s, 70 * s, 34 * s, 0.2, 0, TAU); c.fill(); c.fillStyle = "rgba(236,240,255,.75)"; c.beginPath(); c.ellipse(x + 62 * s, y - 22 * s, 13 * s, 8 * s, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(200,244,240,.34)"; c.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = (rand() * 260 - 130) * s, b = (rand() * 120 - 60) * s, l = (8 + rand() * 22) * s; c.beginPath(); c.moveTo(x + a - l, y + b); c.quadraticCurveTo(x + a, y + b - 2, x + a + l, y + b); c.stroke(); } c.globalCompositeOperation = "source-over"; for (const [a, b, r] of [[-70, 22, 15], [80, 30, 14], [20, 44, 10]]) { at(x + a * s, y + b * s); p.f("#3f8a5a"); c.beginPath(); c.ellipse(x + a * s, y + b * s, r * s, r * s * 0.5, 0, 0.5, TAU); c.lineTo(x + a * s, y + b * s); c.fill(); } c.restore(); p.glow(x, y - 4 * s, 180 * s, 0.2, TEAL);
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, px = x + (Math.cos(a) * 166 + rand() * 12) * s, py = y + (Math.sin(a) * 92 + rand() * 8) * s; at(px, py); rock(p, px, py, (7 + rand() * 8) * u, { fx: cx, k: "#7d8290" }); } }
    const inPool = (x, y) => (PL.sky ? inSky(x, y - 6 * u) : WET ? !dry(x, y) : Math.hypot((x - poolAt[0]) / (112 * u), (y - poolAt[1]) / (64 * u)) < 1);
    yield;
    /* grass in groups of different heights, bare where feet go; flowers open in the light */
    const trodden = (x, y) => { const r = rho(x, y), a = angle(x, y); if (Math.hypot(x - cx, (y - cy) / 0.56) < 108 * u) return true; for (const q of [-Math.PI / 2, Math.PI * 0.98, 0.04, Math.PI * 0.52]) { const d = Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))); if (d * r * rx < 24 * u) return true; } return false; };
    for (let y = 6; y < h + 10; y += 14 * u) for (let x = rand() * 20; x < w; x += 20 * u) { const jx = x + (rand() - 0.5) * 18 * u, jy = y + (rand() - 0.5) * 12 * u, v = rand(), patch = Math.sin(jx / (80 * u) + 1.3) * Math.cos(jy / (60 * u) + 0.4) + 0.6 * Math.sin((jx + jy) / (48 * u)), tall = Math.sin(jx / (120 * u) - 0.7) * Math.sin(jy / (100 * u) + 2); if (trodden(jx, jy) || inPool(jx, jy) || patch < -0.2 || v < PL.thin) continue; at(jx, jy); const sz = (4.4 + v * 7) * u * (1 + Math.max(0, tall) * 1.7); tuft(p, jx, jy - up(jx, jy), sz, v > 0.78 ? PL.grass[0] : tall > 0.4 ? PL.grass[1] : PL.grass[2]); if (tall > 0.5 && v > 0.45) { tuft(p, jx + sz * 0.5, jy + 2 - up(jx, jy), sz * 0.8, PL.grass[2]); tuft(p, jx - sz * 0.4, jy + 3 - up(jx, jy), sz * 0.66, PL.grass[3]); } }
    if (PL.snowfall) drifts(c, u, rand, trodden, inPool);
    yield;
    for (let i = 0, n = PL.flowers ? Math.round((w * h) / 5200) : 0; i < n; i++) { const x = rand() * w, y = rand() * h, v = rand(), q = rand(); if (trodden(x, y) || inPool(x, y)) continue; const kk = at(x, y), col = v > 0.66 ? "#f1e6b0" : v > 0.33 ? "#d9b8f0" : "#f6b7c8"; if (kk > 0.16) flower(p, x, y - up(x, y), (6 + kk * 7 + q * 3) * u, col); else { p.s("#5f9150", 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y - 6 * u); c.stroke(); p.f(col); c.beginPath(); c.ellipse(x + 1, y - 7 * u, 1.4 * u, 2.3 * u, 0, 0, TAU); c.fill(); } }
    /* each wing's face: strips from one point of its edge to the next, so a slope is a slope */
    for (const [a0, a1] of WINGS) { const n = Math.max(30, Math.round((a1 - a0) * rx / 4));
      for (let i = 0; i < n; i++) { const qa = a0 + ((a1 - a0) * i) / n, qb = a0 + ((a1 - a0) * (i + 1)) / n, [xa, ya] = E(qa, edgeR(qa)), [xb, yb] = E(qb, edgeR(qb)), ha = bankAt(qa), hb = bankAt(qb), band = (ta, ba) => { c.beginPath(); c.moveTo(xa - 0.3, ya - ta * ha); c.lineTo(xb + 0.3, yb - ta * hb); c.lineTo(xb + 0.3, yb - ba * hb); c.lineTo(xa - 0.3, ya - ba * ha); c.closePath(); c.fill(); }; if (ha < 2 && hb < 2) continue; at(xa, ya + 16 * u);
        const sh = c.createLinearGradient(0, Math.min(ya, yb), 0, Math.max(ya, yb) + 20 * u); sh.addColorStop(0, "rgba(3,5,16,.5)"); sh.addColorStop(1, "rgba(3,5,16,0)"); c.fillStyle = sh; c.beginPath(); c.moveTo(xa - 0.3, ya); c.lineTo(xb + 0.3, yb); c.lineTo(xb + 0.3, yb + 20 * u); c.lineTo(xa - 0.3, ya + 20 * u); c.closePath(); c.fill();
        const st = 0.06 * Math.sin(xa / 31); tone(p, "#5d4c3c", { fire: 0.2 }); band(1, -0.02); tone(p, "#75604a", { fire: 0.7 }); band(1, 0.66 - st); tone(p, "#8a7458", { fire: 0.9 }); band(0.5 - st, 0.45 - st); tone(p, "#3d3128", { fire: -0.6 }); band(0.16, -0.02);
        if (i % 2 === 0) { const v = (Math.sin(xa * 1.7) + 1) / 2; tone(p, v > 0.5 ? "#5c8f4c" : "#4f7f48", { fire: 0.6 }); poly(c, [[xa - 1, ya - ha - 2], [xb + 4, yb - hb - 2], [(xa + xb) / 2 + 2, (ya + yb) / 2 - (ha + hb) / 2 + (5 + v * 8) * u * (ha / BANK)]]); c.fill(); } tone(p, "#9fd07a", { fire: 1, top: 1 }); c.strokeStyle = c.fillStyle; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath(); c.moveTo(xa, ya - ha - 2.4); c.lineTo(xb, yb - hb - 2.4); c.stroke(); }
      /* stones in the face, roots over it, and what has fallen where it gave way */
      for (let i = 1; i < 16; i++) { const a = a0 + ((a1 - a0) * i) / 16 + rand() * 0.01, [x, y] = E(a, edgeR(a)), hh = bankAt(a), v = rand(); at(x, y + 16 * u); if (hh < 3 * u) { for (let j = 0; j < 3; j++) rock(p, x + (rand() - 0.5) * 26 * u, y + rand() * 16 * u, (4 + rand() * 7) * u, { fx: cx, k: j % 2 ? "#858a96" : "#6f6558" }); tuft(p, x + 6 * u, y + 4 * u, 12 * u, "#5c8f4c"); } else if (v > 0.5) rock(p, x, y - hh * (0.16 + v * 0.3), (4 + v * 6) * u, { fx: cx, k: "#858a96" }); else { p.s("#4d392c", 2.2 * u); c.lineCap = "round"; c.beginPath(); c.moveTo(x, y - hh - 2); c.quadraticCurveTo(x + 6 * u, y - hh * 0.5, x + 2 * u, y + 3 * u); c.moveTo(x + 4 * u, y - hh * 0.6); c.lineTo(x + 10 * u, y - hh * 0.2); c.stroke(); } } }
    /* the fall: a spring among rocks at the pool's head, and water over their face into it */
    if (PL.water === "pool" || PL.water === "ice") { const [x0, y0] = poolAt, x = x0 - 10 * u, y = y0 - 56 * u; at(x, y); for (const [dx, dy, r] of [[-30, 4, 18], [28, 6, 20], [-12, -14, 20], [14, -16, 22], [0, -34, 17], [-34, -18, 12], [38, -14, 12]]) rock(p, x + dx * u, y + dy * u, r * u, { fx: cx, k: "#7d8290" });
      if (PL.water === "ice") { c.fillStyle = "rgba(214,236,250,.9)"; for (let i = 0; i < 5; i++) { const ix = x - 9 * u + i * 4.6 * u, l = (22 + ((i * 7) % 5) * 7) * u; c.beginPath(); c.moveTo(ix - 2 * u, y - 44 * u); c.lineTo(ix + 2 * u, y - 44 * u); c.lineTo(ix, y - 44 * u + l); c.closePath(); c.fill(); } }
      else { c.fillStyle = "#2fb7a8"; ell(c, x + 1 * u, y - 46 * u, 12 * u, 4.4 * u); c.fillStyle = "rgba(170,232,240,.94)"; c.beginPath(); c.moveTo(x - 7 * u, y - 45 * u); c.lineTo(x + 9 * u, y - 45 * u); c.lineTo(x + 12 * u, y + 12 * u); c.lineTo(x - 10 * u, y + 12 * u); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.95)"; for (let i = 0; i < 3; i++) c.fillRect(x - 5 * u + i * 6 * u, y - 44 * u, 1.6 * u, 55 * u); for (let i = 0; i < 8; i++) ell(c, x - 14 * u + i * 4 * u + rand() * 2, y + 11 * u + rand() * 5 * u, (3 + rand() * 4) * u, (2 + rand() * 1.5) * u); p.glow(x, y - 10 * u, 50 * u, 0.24, [200, 240, 255]); }
      for (const [dx, dy, r] of [[-22, 12, 9], [24, 13, 10]]) rock(p, x + dx * u, y + dy * u, r * u, { fx: cx, k: "#858a96" }); if (PL.ferns) { fern(p, x - 44 * u, y + 6 * u, 22 * u, { fx: cx, n: 6 }); fern(p, x + 48 * u, y + 2 * u, 20 * u, { fx: cx, n: 6 }); } }
    yield;
    /* small things */
    const small = (x, y, f) => { if (!dry(x, y) || inSky(x, y - 10 * u)) return; at(x, y); f(x, y - up(x, y)); };
    for (const [a, r, s] of [[2.7, 0.94, 30], [-2.2, 0.9, 26], [0.55, 0.86, 28], [1.3, 1.1, 32], [-0.8, 0.9, 24], [3.05, 1.16, 30], [1.95, 1.2, 30], [-1.9, 1.12, 26], [0.1, 1.16, 28]]) small(...E(a, r), (x, y) => (PL.ferns ? fern(p, x, y, s * u, { fx: cx, n: 7 }) : PL.sky ? rock(p, x, y, s * 0.4 * u, { fx: cx, k: "#9a968c" }) : mound(c, x, y, s * 0.8 * u)));
    for (const [a, r, s] of [[2.4, 0.7, 14], [-0.35, 0.64, 16], [0.9, 1.04, 18], [-2.75, 0.98, 18], [1.6, 0.84, 12], [3.3, 0.82, 16]]) small(...E(a, r), (x, y) => rock(p, x, y, s * u, { fx: cx }));
    for (const [x, y, col] of caps) small(x, y, (sx, sy) => { for (const [dx, q] of [[0, 1], [-8, 0.6], [7, 0.7], [13, 0.4]]) { const hh = 12 * u * q, xx = sx + dx * u; tone(p, "#d9d6e8", { fire: 0.3 }); c.fillRect(xx - 1.3 * q * u, sy - hh, 2.6 * q * u, hh); c.fillStyle = css(col.map((v) => v * 0.9)); c.beginPath(); c.ellipse(xx, sy - hh, 6.6 * u * q, 4.4 * u * q, 0, Math.PI, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(xx - 1.6 * u * q, sy - hh - 2 * u * q, 2.1 * u * q, 1 * u * q, -0.3, 0, TAU); c.fill(); } p.glow(sx, sy - 8 * u, 38 * u, 0.42, col); });
    small(cx + 122 * u, cy + 50 * u, (x, y) => { log(p, x, y, 96 * u, 10 * u, { fx: cx, end: -1, mossy: true }); mug(p, x + 16 * u, y - 20 * u, 7 * u); }); small(cx + 66 * u, cy - 4 * u, (x, y) => { tone(p, "#7a7f8c", { fire: 0.3 }); c.beginPath(); c.ellipse(x, y, 12 * u, 4 * u, 0, 0, TAU); c.fill(); kettle(p, x, y - 2, 15 * u); }); small(cx - 150 * u, cy - 46 * u, (x, y) => stump(p, x, y, 22 * u, { fx: cx }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2; small(cx + Math.cos(a) * 40 * u, cy + 6 * u + Math.sin(a) * 22 * u, (x, y) => rock(p, x, y, (7 + (i % 3) * 1.6) * u, { fx: cx, k: "#858a96" })); }
    small(cx, cy + 6 * u, (x, y) => { c.fillStyle = "#2c2622"; ell(c, x, y, 28 * u, 12 * u); });
    yield;
    /* ---- what stands: its shadow on the ground, then each kept by itself ---- */
    const T = [], put = (x, y, f, box, tall, wide) => { if (!inSky(x, y - 14 * u)) T.push({ x, y, f, box, tall, wide }); }, tree = (kind, a, r, s, col) => { const [x, y] = E(a, r); put(x, y, (sx, sy, d) => TREES[kind](p, sx, sy, s * u, d, (PL.trees && PL.trees[kind]) || col), [s * u * 0.9, s * u * 0.9, s * u * 1.6, 14 * u], s * u * 1.1, s * u * 0.22); };
    tree("oak", -0.75 * Math.PI, 1.42, 130); tree("oak", -0.25 * Math.PI, 1.44, 130, "#447a56"); tree("fir", -0.7 * Math.PI, 1.16, 90); tree("fir", -0.78 * Math.PI, 1.24, 76); tree("birch", -0.33 * Math.PI, 1.2, 110); tree("fir", -0.29 * Math.PI, 1.3, 84);
    /* Nothing tall stands where it could hide a creature: at the sides and in
       front, trees are small and keep to the corners, outside the ring. */
    tree("oak", -0.94 * Math.PI, 1.34, 96, "#447a56"); tree("willow", -0.07 * Math.PI, 1.3, 90);
    tree("oak", 0.75 * Math.PI, 1.62, 110, "#3f7050"); tree("oak", 0.25 * Math.PI, 1.62, 110, "#3f7050"); tree("fir", 0.71 * Math.PI, 1.5, 60); tree("birch", 0.3 * Math.PI, 1.52, 70);
    const stone = (a, r, sw, sh, sign) => { const [x, y] = E(a, r); sw *= u; sh *= u; put(x, y, (sx, sy, d) => { const q = p.c, col = "#7d8290"; tone(p, col, { fire: 0.1 }); q.fillRect(sx - sw / 2, sy - sh, sw, sh); tone(p, col, { fire: 1 }); q.fillRect(d > 0 ? sx + sw * 0.18 : sx - sw / 2, sy - sh, sw * 0.32, sh); tone(p, col, { fire: -1 }); q.fillRect(d > 0 ? sx - sw / 2 : sx + sw * 0.2, sy - sh, sw * 0.3, sh); tone(p, shade(col, 1.3), { top: 1, fire: 0.1 }); poly(q, [[sx - sw / 2, sy - sh], [sx - sw * 0.34, sy - sh - sw * 0.34], [sx + sw * 0.5, sy - sh - sw * 0.26], [sx + sw / 2, sy - sh]]); q.fill(); for (let i = 0; i < 5; i++) { tone(p, i % 2 ? "#5f8a48" : "#4a7340", { top: 1 }); q.beginPath(); q.arc(sx - sw * 0.4 + i * sw * 0.2, sy - 2 - (i % 2) * 3, sw * 0.13, 0, TAU); q.fill(); }
        if (sign) { q.save(); q.strokeStyle = "rgba(150,250,235,.95)"; q.lineWidth = 1.8 * u; q.lineCap = "round"; q.shadowColor = "rgba(90,230,210,.9)"; q.shadowBlur = 8; q.beginPath(); const yy = sy - sh * 0.62; /* marks of our own, letters in no alphabet: a ring with a seed under an arc; three arcs, one in another */
          if (sign === 1) { q.arc(sx, yy, sw * 0.17, 0, TAU); q.moveTo(sx + sw * 0.28, yy + sw * 0.3); q.arc(sx, yy + sw * 0.3, sw * 0.28, 0, Math.PI); q.moveTo(sx + 1.4, yy); q.arc(sx, yy, 1.4, 0, TAU); } else { for (const r of [0.12, 0.22, 0.32]) { q.moveTo(sx + sw * r, yy + sw * 0.16); q.arc(sx, yy + sw * 0.16, sw * r, 0, Math.PI, true); } } q.stroke(); q.restore(); p.glow(sx, yy, sw * 1.2, 0.2, TEAL); } }, [sw, sw, sh + sw * 0.5, 8 * u], sh, sw * 0.5); };
    stone(0.8 * Math.PI, 1.36, 26, 44, 1); stone(0.74 * Math.PI, 1.3, 24, 34, 2); stone(0.86 * Math.PI, 1.24, 24, 28, 0);
    { const [x, y] = E(-0.8 * Math.PI, 1.2); put(x, y + 30 * u, (sx, sy, d) => tent(p, sx, sy, 62 * u, { fx: sx + d * 100 }), [126 * u, 84 * u, 84 * u, 20 * u], 60 * u, 44 * u); const [wx, wy] = E(-0.9 * Math.PI, 1.08); put(wx, wy, (sx, sy, d) => woodpile(p, sx, sy, 44 * u, { fx: sx + d * 100 }), [38 * u, 38 * u, 52 * u, 6 * u], 36 * u, 26 * u); }
    put(lampAt[0], lampAt[1], (sx, sy) => { const q = p.c; tone(p, "#4d392c"); q.fillRect(sx - 2.4 * u, sy - 64 * u, 4.8 * u, 64 * u); q.fillRect(sx - 2.4 * u, sy - 64 * u, 20 * u, 4 * u); tone(p, "#2b2f3b"); q.fillRect(sx + 9 * u, sy - 61 * u, 12 * u, 17 * u); q.fillStyle = "#ffd98a"; q.fillRect(sx + 10.5 * u, sy - 59 * u, 9 * u, 12 * u); p.glow(sx + 15 * u, sy - 52 * u, 54 * u, 0.6); }, [60 * u, 76 * u, 116 * u, 8 * u], 60 * u, 4 * u);
    /* at the frame's edges, trees and ferns that overlap it, outside the ring */
    for (const [fxx, fy, kind, sz] of [[-0.02, 0.3, "oak", 110], [-0.03, 0.62, "fir", 80], [1.02, 0.36, "fir", 90], [1.03, 0.66, "oak", 110], [0.1, 1.2, "oak", 130], [0.9, 1.22, "oak", 130], [0.2, 1.16, "fir", 86], [0.8, 1.15, "birch", 90]]) put(fxx * w, fy * h, (sx, sy, d) => TREES[kind](p, sx, sy, sz * u, d, PL.trees && PL.trees[kind]), [sz * u * 0.9, sz * u * 0.9, sz * u * 1.6, 14 * u], sz * u * 1.1, sz * u * 0.22);
    for (let i = 0; i < 26; i++) { const sideE = i % 4, x = sideE === 0 ? rand() * 20 * u : sideE === 1 ? w - rand() * 20 * u : rand() * w, y = sideE === 2 ? h - rand() * 14 * u : sideE === 3 ? 8 * u + rand() * 14 * u : rand() * h; if (rho(x, y) < 1.12) continue; const fs = (22 + rand() * 16) * u; small(x, y, (sx, sy) => (PL.ferns ? fern(p, sx, sy, fs, { fx: cx, n: 7 }) : PL.sky ? rock(p, sx, sy, fs * 0.3, { fx: cx, k: "#8c8a90" }) : mound(c, sx, sy, fs * 0.7))); }
    if (PL.sky) { summitSky(c, u, rand); /* a cairn where the way down begins */ const [qx, qy] = E(0.62 * Math.PI, 0.96); at(qx, qy); for (const [dx, dy, r] of [[0, 0, 15], [-9, -2, 9], [10, -1, 10], [1, -14, 11], [-3, -25, 8], [2, -34, 5.5]]) rock(p, qx + dx * u, qy + dy * u, r * u, { fx: cx, k: "#9a968c" }); }
    yield;
    T.sort((a, b) => a.y - b.y);
    for (const v of T) { const kk = Math.min(1, at(v.x, v.y)), dx = v.x - cx, dy = (v.y - cy) / 0.56, n = Math.hypot(dx, dy) || 1; if (kk < 0.03) continue; const len = Math.min(300 * u, v.tall * (1.5 + (160 * u) / n)), ux = dx / n, uy = (dy / n) * 0.56, px = -uy / 0.56, py = ux * 0.56, yy = v.y - up(v.x, v.y), q = c.createLinearGradient(v.x, yy, v.x + ux * len, yy + uy * len); q.addColorStop(0, `rgba(3,5,16,${0.6 * kk})`); q.addColorStop(1, "rgba(3,5,16,0)"); c.fillStyle = q; c.beginPath(); c.moveTo(v.x - px * v.wide, yy - py * v.wide); c.lineTo(v.x + px * v.wide, yy + py * v.wide); c.lineTo(v.x + px * v.wide * 1.5 + ux * len, yy + py * v.wide * 1.5 + uy * len); c.lineTo(v.x - px * v.wide * 1.5 + ux * len, yy - py * v.wide * 1.5 + uy * len); c.closePath(); c.fill(); }
    sprites = []; for (const v of T) { const [l, r, tp, b] = v.box, cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil((l + r) * dpr)); cv.height = Math.max(1, Math.ceil((tp + b) * dpr)); const q = cv.getContext("2d"); q.setTransform(dpr, 0, 0, dpr, l * dpr, tp * dpr); p.c = q; at(v.x, v.y); p.rand = mulberry32(Math.round(v.x * 7 + v.y * 13) + 999); v.f(0, 0, v.x < cx ? 1 : -1); sprites.push({ z: v.y, cv, x: v.x - l, y: v.y - up(v.x, v.y) - tp, w: l + r, h: tp + b }); if (sprites.length % 3 === 0) yield; }
    p.c = c; { let n = 0; for (const s of sprites) { c.drawImage(s.cv, s.x, s.y, s.w, s.h); if (++n % 4 === 0) yield; } }
    const vg = c.createRadialGradient(cx, cy, Math.min(w, h) * 0.5, cx, cy, far * 1.1); vg.addColorStop(0, "rgba(6,8,26,0)"); vg.addColorStop(1, "rgba(6,8,26,.5)"); c.fillStyle = vg; c.fillRect(0, 0, w, h);
    glowEl.style.background = `radial-gradient(ellipse ${Math.round(rx * 0.62)}px ${Math.round(ry * 0.62)}px at ${Math.round(cx)}px ${Math.round(cy)}px, ${css(WARM, 0.85)}, ${css(WARM, 0.3)} 46%, ${css(WARM, 0)})`;
  }

  /* Where the pieces are painted: the night's picture, or day's end. */
  let into = ground, nightIn = false;
  function bake() {
    if (duskEl) { hourIs("dusk"); into = duskEl; for (const done of pieces()) void done; }
    hourIs("night"); into = ground; for (const done of pieces()) void done; nightIn = true;
  }
  /* While it is painted a piece at a time it is painted aside, off the page, and laid down whole: a canvas on the page would be shown again after every piece. */
  let made = "", turn = 0, longestMs = 0, laterMs = 0, aside = null, duskWas = -1;
  const keyOf = (nw, nh) => `${nw}x${nh}@${Math.min(2, window.devicePixelRatio || 1)}`;
  function size(nw, nh) {
    w = nw; h = nh; dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const cv of [canvas, ground, duskEl]) if (cv) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    k = Math.max(0.62, Math.min(1.35, Math.min(w / 900, h / 560) * 1.1));
    cx = w / 2; cy = h * 0.52; rx = w / 2 - 34 * k; ry = Math.min(h * 0.46, h / 2 - 22 * k);
    paintClouds(); nightIn = false; duskWas = -1;
  }
  function resize(nw, nh) {
    if (!nw || !nh) return;
    /* Already painted for this size, while the round was loading. */
    if (ready && made === keyOf(nw, nh)) return;
    turn++; aside = null; size(nw, nh);
    const t0 = performance.now(); bake(); bakedMs = longestMs = performance.now() - t0; ready = true; made = keyOf(nw, nh); ringWas = dawnWas = glowWas = -1;
  }
  /* Give way to the page: a key, a touch or a file that has come is seen to, and then the next piece. (A timer would wait out a frame each time.) */
  const breathe = () => new Promise((go) => { if (typeof MessageChannel === "undefined") { setTimeout(go, 0); return; } const ch = new MessageChannel(); ch.port1.onmessage = () => { ch.port1.close(); go(); }; ch.port2.postMessage(0); });
  /* The same picture, a piece at a time, giving way to the page between
     pieces. A place with hours is ready when day's end is painted; its
     night is painted after, behind that picture, before it is wanted. */
  async function prepare(nw, nh) {
    if (!nw || !nh) return;
    const mine = ++turn; ready = false; size(nw, nh);
    const run = async (hourName, canvasFor) => { hourIs(hourName); into = canvasFor; aside = document.createElement("canvas"); aside.width = ground.width; aside.height = ground.height; let sum = 0, longest = 0;
      for (const it = pieces(); ;) { const t0 = performance.now(), r = it.next(), d = performance.now() - t0; sum += d; longest = Math.max(longest, d); if (r.done) break; await breathe(); if (mine !== turn) { aside = null; return null; } hourIs(hourName); }
      const t0 = performance.now(), g = canvasFor.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(aside, 0, 0); aside = null; hourIs("night"); const d = performance.now() - t0; return [sum + d, Math.max(longest, d)]; };
    const first = await run(duskEl ? "dusk" : "night", duskEl || ground); if (!first) return;
    bakedMs = first[0]; longestMs = first[1]; nightIn = !duskEl; ready = true; made = keyOf(nw, nh); ringWas = dawnWas = glowWas = -1;
    if (duskEl) { const later = await run("night", ground); if (!later) return; laterMs = later[0]; longestMs = Math.max(longestMs, later[1]); nightIn = true; }
  }
  let bakedMs = 0;

  function spark(x, y, n, hue, force = 1) { if (reduced) return; for (let i = 0; i < n; i++) { next = (next + 1) % SPARKS; const a = Math.random() * TAU, v = (30 + Math.random() * 130) * k * force; X[next] = x; Y[next] = y; VX[next] = Math.cos(a) * v; VY[next] = Math.sin(a) * v - 30 * k; LEFT[next] = 0.35 + Math.random() * 0.45; HUE[next] = hue; } }
  const fireAt = () => [cx, cy - 14 * k];
  function scatter(c, late = 0, who = 0) { const { x, y } = place(c); throws.push({ x, y, t0: t + late, n: c.kind === "elder" ? 40 : c.kind === "boar" ? 20 : 12, hue: c.gnats || c.kind === "gnats" ? 3 : 1 }); fading.push({ c: { ...c }, t0: t + late + 0.12, was: walk.get(c) }); const q = KEEP[who] || KEEP[0]; q.thrown = t + late; faceTo(x, y, q); }

  /* ---- the creatures: how each is walking, kept from frame to frame ---- */
  const walk = new WeakMap();
  function stride(c, dt) { const { x, y } = place(c), o = figure(c.kind) || figure("moth"); let m = walk.get(c); if (!m) { m = { x, y, ph: (c.seed || 0) % 6, view: "side", dir: 1, turn: 0 }; walk.set(c, m); }
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy), s = (SIZE[c.kind] || 1) * k; m.turn = Math.max(0, m.turn - dt * 6);
    /* it faces the way it goes; standing, it faces the fire */
    const fx = d > 0.2 ? dx : cx - x, fy = d > 0.2 ? dy : cy - y, want = viewOf(c.kind, o.flies ? (fy > 0 ? "front" : "back") : Math.abs(fx) > Math.abs(fy) * 1.15 ? "side" : fy > 0 ? "front" : "back"), dir = fx >= 0 ? 1 : -1;
    if (want !== m.view || (want === "side" && dir !== m.dir)) { m.view = want; m.dir = dir; m.turn = reduced ? 0 : 1; }
    m.ph += reduced ? 0 : o.hops ? dt * 5.4 : o.flies ? dt * 9 : d > 0.05 ? (d * Math.PI) / ((o.stride || 20) * s * 0.9) : dt * 0.5; m.x = x; m.y = y; return m; }
  const tonesAt = (x, y, shown, great = false) => { const l0 = lightAt(x, y), l = great && !shown ? [Math.max(l0[0], 0.5), Math.max(l0[1], 0.56), Math.max(l0[2], 0.74)] : l0; if (great) shown = true; const mk = (gn, sh) => (col) => { const own = PL.coat ? mix(shade(col, sh), PL.coat, 0.36) : rgb(shade(col, sh)), n = L.paint(own, 0), q = shown ? gn : gn * 0.25; return css([n[0] + own[0] * l[0] * q, n[1] + own[1] * l[1] * q, n[2] + own[2] * l[2] * q]); }; return { lit: shown ? Math.min(1, warmth(l)) : 0, k: mk(0.66, 1), hi: mk(0.95, 1.12), lo: mk(0.2, 0.8), moon: "rgba(170,196,255,.32)" }; };
  function creature(c, alpha, target, m) {
    const { x, y } = place(c), shown = c.p <= light;
    if (c.gnats) { ctx.globalAlpha = alpha; const T = tonesAt(x, y, shown); for (const [gx, gy] of gnatPlaces(c)) { const yy = gy + 13 * k, f = reduced ? 0.6 : Math.abs(Math.sin(t * 14 + gx)); ctx.fillStyle = T.k("#f2f4f8"); ctx.globalAlpha = alpha * 0.75; ell(ctx, gx - 2.6 * k, yy - 2.2 * k, (3.4 * f + 1) * k, 2 * k); ell(ctx, gx + 2.6 * k, yy - 2.2 * k, (3.4 * f + 1) * k, 2 * k); ctx.globalAlpha = alpha; ctx.fillStyle = T.k("#3a3f4c"); ell(ctx, gx, yy, 2 * k, 2.8 * k); } ctx.globalAlpha = 1; return; }
    const o = figure(c.kind); if (!o) return; const great = c.kind === "elder", s = (SIZE[c.kind] || 1) * k, fy = y + (FOOT[c.kind] || 0) * k, T = tonesAt(x, fy, shown, great), dx = x - cx, dy = (fy - cy) / 0.56, n = Math.hypot(dx, dy) || 1, wide = o.len * (m.view === "side" ? 0.44 : 0.28) * s;
    ctx.globalAlpha = alpha;
    /* its shadow, thrown from the fire, and the one under it; a ring of gold under the one being typed */
    if (T.lit > 0.02) { const len = Math.min(96 * k, 30 * k + (3200 * k) / n) * T.lit; ctx.fillStyle = `rgba(3,5,16,${0.5 * T.lit})`; ctx.beginPath(); ctx.ellipse(x + (dx / n) * len * 0.5, fy + (dy / n) * len * 0.28, wide * 0.5 + len * 0.5, o.len * 0.09 * s + len * 0.14, Math.atan2(dy * 0.56, dx), 0, TAU); ctx.fill(); }
    ctx.fillStyle = "rgba(3,5,16,.4)"; ell(ctx, x, fy, wide, Math.max(3, o.len * 0.09 * s));
    if (WET && !dry(x, fy)) { const q = reduced ? 0.5 : (t * 0.9 + (c.seed || 0)) % 1; ctx.strokeStyle = "rgba(206,238,250,.5)"; ctx.lineWidth = 1.4 * k; for (const z of [q, (q + 0.5) % 1]) { ctx.globalAlpha = alpha * (1 - z) * 0.8; ctx.beginPath(); ctx.ellipse(x, fy, wide * (0.9 + z * 0.9), Math.max(3, o.len * 0.09 * s) * (1 + z * 1.4), 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = alpha; }
    if (target) { ctx.strokeStyle = gold; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.ellipse(x, fy, wide + 7 * k, Math.max(5, o.len * 0.09 * s) + 4 * k, 0, 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.translate(x, fy); ctx.scale(1 - m.turn * 0.4, 1);
    /* the Elder alone: a pale edge of moon all round it, and a lantern's glow from within */
    if (great) { const pale = "rgba(206,222,255,.9)", E2 = { lit: 0, k: () => pale, hi: () => pale, lo: () => pale, moon: "rgba(0,0,0,0)" }, st2 = { ahead: 1, shine: 0, struck: 0, fear: 0, t }; ctx.globalAlpha = alpha * (k > 1 ? 0.62 : 0.9); for (const [ox, oy] of k > 1 ? [[-1.1, -1]] : [[-1.1, -1], [1.1, -1]]) drawFigure(ctx, c.kind, E2, ox, oy, s, m.dir, reduced ? 1 : m.ph, st2, m.view); ctx.globalAlpha = alpha; }
    drawFigure(ctx, c.kind, T, 0, 0, s, m.dir, reduced ? 1 : m.ph, { ahead: Math.sign(cx - x) || 1, shine: shown ? Math.max(0, Math.min(1, (n - 150 * k) / (160 * k))) * 0.9 : 0.95, struck: 0, fear: 0, t }, m.view);
    if (great) { ctx.globalCompositeOperation = "lighter"; const gy = -o.high * 0.46 * s, gr = ctx.createRadialGradient(0, gy, 0, 0, gy, 44 * k); gr.addColorStop(0, `rgba(255,196,110,${0.5 * alpha})`); gr.addColorStop(0.4, `rgba(255,170,80,${0.2 * alpha})`); gr.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = gr; ctx.fillRect(-44 * k, gy - 44 * k, 88 * k, 88 * k); ctx.globalCompositeOperation = "source-over"; }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function gnatPlaces(c) { const { x, y } = place(c), n = c.gnats.length; return c.gnats.map((_, i) => { const ring = i < 5 ? 0 : 1, m = ring ? n - 5 : Math.min(5, n), a = (i / Math.max(1, m)) * TAU + c.seed + (reduced ? 0 : Math.sin(t * 1.4 + i) * 0.16), r = (n < 2 ? 0 : ring ? 52 : 28) * Math.max(0.85, k); return [Math.max(12, Math.min(w - 12, x + Math.cos(a) * r)), Math.max(14, Math.min(h - 20, y + Math.sin(a) * r * 0.8))]; }); }

  /* ---- the fire: a log for each one left, and flames as high as they allow ---- */
  function fire(logs) {
    const x = cx, y = cy + 6 * k, LAID = [[-26, 4, 22, -3], [26, 4, -22, -3], [-30, 9, 30, 10], [-16, 14, 20, 13], [-34, -1, -12, 7], [34, -1, 12, 7], [-10, 18, 14, 18]];
    ctx.lineCap = "round"; for (let i = 0; i < logs && i < LAID.length; i++) { const [a, b, c2, d] = LAID[i]; ctx.strokeStyle = "#33241c"; ctx.lineWidth = 10 * k; ctx.beginPath(); ctx.moveTo(x + a * k, y + b * k); ctx.lineTo(x + c2 * k, y + d * k); ctx.stroke(); ctx.strokeStyle = i % 2 ? "#7a5236" : "#6e4a30"; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(x + a * k, y + (b - 2) * k); ctx.lineTo(x + c2 * k, y + (d - 2) * k); ctx.stroke(); }
    if (burn <= 0.02) return; const tt = reduced ? 1.3 : t, up = (0.5 + 0.11 * Math.max(0, burn)) * k;
    for (const [col, wk, hk] of FIRE.flame.map((col, i) => [col, [1, 0.8, 0.58, 0.34, 0.16][i], [1, 0.88, 0.72, 0.5, 0.26][i]])) for (const [dx, tall, sp, ph] of [[-13, 0.62, 1.7, 0], [12, 0.7, 2.1, 1.4], [-5, 0.9, 1.3, 2.6], [6, 0.96, 1.9, 4.1], [0, 1.2, 1.5, 5.3]]) { const fl = reduced ? 0 : Math.sin(tt * sp * 3.1 + ph) * 0.5 + Math.sin(tt * sp * 7.3 + ph * 2) * 0.24, wd = 13 * wk * up, ht = 62 * tall * hk * up * (reduced ? 1 : 0.92 + 0.1 * Math.sin(tt * sp * 5 + ph)), xx = x + dx * up * (1 - (1 - wk) * 0.3), ln = fl * 8 * hk * k, y0 = y - 2 * k; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(xx - wd, y0); ctx.bezierCurveTo(xx - wd * 1.2, y0 - ht * 0.42, xx - wd * 0.2 + ln * 0.4, y0 - ht * 0.62, xx + ln, y0 - ht); ctx.bezierCurveTo(xx + wd * 0.5 + ln * 0.3, y0 - ht * 0.6, xx + wd * 1.25, y0 - ht * 0.36, xx + wd, y0); ctx.closePath(); ctx.fill(); }
  }

  /* ---- the keeper ---- */
  function figOf(q, mood, pose) { if (!q.of) return null; const id = `${mood}|${q.facing}|${pose}`; let f = q.figs.get(id); if (f) return f.ready ? f : null; const [view, turn] = q.facing.split("-"), made = q.of({ face: FACE[mood] || "calm", view, turn, pose }); f = { ready: false }; q.figs.set(id, f); if (!made) return null;
    const im = new Image(); im.onload = () => { /* A person's own body comes in a frame that is mostly room, and that much larger in the figure's own units (its `grow`), so one unit is the same size here for both, and the body stands about as tall as the old figure sits. */ const unit = (76 * k) / 412, bw = made.box[2], bh = made.box[3], cw = Math.ceil(bw * unit * 2), ch = Math.ceil(bh * unit * 2), mk = (fill, grad) => { const o = document.createElement("canvas"); o.width = cw; o.height = ch; const q = o.getContext("2d"); q.drawImage(im, 0, 0, cw, ch); if (fill || grad) { q.globalCompositeOperation = "source-in"; if (grad) { const gr = q.createLinearGradient(grad[0] * cw, 0, grad[1] * cw, 0); gr.addColorStop(0, grad[2]); gr.addColorStop(1, grad[3]); q.fillStyle = gr; } else q.fillStyle = fill; q.fillRect(0, 0, cw, ch); } return o; };
      Object.assign(f, { ready: true, k, own: !!made.grow, pic: mk(), rim: mk(css(WARM)), moon: mk("#8fb0ff"), warm: mk(null, [1, 0, css(WARM.map((v) => v * 0.56), 0.78), css(WARM.map((v) => v * 0.56), 0)]), cold: mk(null, [0, 1, "rgba(10,16,44,.5)", "rgba(10,16,44,0)"]),
        /* for a keeper that sits right of the fire: the warm side and the cold side changed over */
        ...(q.at == null ? {} : { warmL: mk(null, [0, 1, css(WARM.map((v) => v * 0.56), 0.78), css(WARM.map((v) => v * 0.56), 0)]), coldL: mk(null, [1, 0, "rgba(10,16,44,.5)", "rgba(10,16,44,0)"]) }), w: bw * unit, h: bh * unit, fx: (made.points.feet[0] - made.box[0]) * unit, fy: (made.points.feet[1] - made.box[1]) * unit }); };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(made.svg); return null; }
  /* The one keeper stands left of the fire and turns to what it throws at.
     Several sit round the fire, each on its own side of it; one behind the
     fire or before it sits a little aside, so that the flames hide nobody. */
  const keepAt = (q = KEEP[0]) => (q.at == null ? [cx - 82 * k, cy + 34 * k] : [cx + Math.cos(q.at) * 112 * k + Math.sin(q.at) * 50 * k, cy + 6 * k + Math.sin(q.at) * 84 * k]);
  /* On a device that falls behind, the friends are stills that do not turn: each new way a sitter looks is a
     picture to make, and four of them turning would cost the keys their answer. The person's own still turns,
     and a throw is still thrown. */
  function faceTo(x, y, q = KEEP[0]) { if (behind && q.at != null && !q.own) return; const [kx, ky] = keepAt(q), want = wayTo(x - kx, y - ky); if (want !== q.facing) { q.facing = want; q.turned = reduced ? 0 : 1; } }
  function keeper(q, mood) {
    /* Only the person's own character wears the night's mood on its face; a friend's is calm, which is one picture and not three. */
    if (q.at != null && !q.own) mood = "calm";
    const thrown = q.thrown, facing = q.facing, turned = q.turned;
    if (h < 230) return; const throwing = t - thrown < 0.42 && t >= thrown && facing.slice(0, 4) !== "side", made = (throwing && figOf(q, mood, "throw")) || figOf(q, mood, "sit") || figOf(q, "calm", "sit"), /* round a fire kept by several, a sitter whose next picture is still being made is drawn as it last was, and never left out */ f = made || (q.at != null && q.shown && q.shown.k === k ? q.shown : null); if (!f || f.k !== k) { if (f) q.figs.clear(); return; }
    q.shown = f;
    kept++; const [x, y] = keepAt(q), lean = reduced ? 0 : Math.max(0, 1 - Math.max(0, t - thrown) / 0.45) * (t >= thrown ? 0.1 : 0) * (facing.endsWith("left") ? -1 : 1), br = reduced ? 0 : Math.sin(t * 1.6) * 0.008, glowK = Math.min(1, 0.3 + burn * 0.14);
    ctx.fillStyle = "rgba(3,5,16,.45)"; ell(ctx, x, y, 30 * k, 8 * k); ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(1 - turned * 0.4, 1 + br);
    /* The fire lights the side that faces it. */
    const far = q.at != null && x > cx + 4 * k, way = far ? -1 : 1, warm = far ? f.warmL : f.warm, cold = far ? f.coldL : f.cold;
    const lay = (c, ox, oy, g) => {
      c.globalAlpha = 0.9 * g; c.drawImage(f.rim, ox + 1.8 * k * way, oy - 0.6, f.w, f.h); c.globalAlpha = 0.5; c.drawImage(f.moon, ox - 1.3 * k * way, oy - 1, f.w, f.h); c.globalAlpha = 1; c.drawImage(f.pic, ox, oy, f.w, f.h);
      /* A coat of a person's own may be pale, and the fire's warmth laid over it whole would wash it out: it takes a third. */
      c.globalCompositeOperation = "lighter"; c.globalAlpha = g * (f.own ? 0.33 : 1); c.drawImage(warm, ox, oy, f.w, f.h); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(cold, ox, oy, f.w, f.h);
    };
    if (q.at == null) lay(ctx, -f.fx, -f.fy, glowK);
    else {
      /* Round a fire kept by several, each sitter is one still picture, its five layers laid down once: made
         only when it first turns a way, throws, or the fire's light changes by a step. So four cost a frame
         four pictures and not twenty. */
      const step = Math.round(glowK * 8) / 8, id = `${facing}|${throwing ? 1 : 0}|${mood}|${step}|${f.k}`, pad = Math.ceil(3 * k);
      /* Each picture made is kept, so a sitter that turns back to where it looked a moment ago makes nothing. */
      const kept = q.flats || (q.flats = new Map());
      let o = kept.get(id);
      if (!o || o.of !== f) {
        if (kept.size > 40) kept.clear();
        const sc = Math.max(1, Math.min(3, dpr)), cw = Math.ceil((f.w + pad * 2) * sc), ch = Math.ceil((f.h + pad * 2) * sc);
        o = document.createElement("canvas"); o.width = cw; o.height = ch; o.of = f;
        const c = o.getContext("2d"); c.setTransform(sc, 0, 0, sc, 0, 0); lay(c, pad, pad, step);
        kept.set(id, o);
      }
      ctx.drawImage(o, -f.fx - pad, -f.fy - pad, f.w + pad * 2, f.h + pad * 2);
    }
    ctx.restore();
  }

  const gold = "#f3c65a";
  function step(dt, logs, creatures = []) {
    /* How the device is keeping up: the time between frames, smoothed. Under about 25 a second it has fallen behind. */
    if (dt > 0) { lag += (Math.min(0.2, dt) - lag) * 0.04; behind = lag > 0.04; }
    t += dt; settle(dt, creatures); for (const c of creatures) stride(c, dt);
    burn += (logs - burn) * Math.min(1, dt * 4); shake = Math.max(0, shake - dt * 2.5); flare = Math.max(0, flare - dt * 1.9); plain = Math.max(0, plain - dt / 1.4); still = Math.max(0, still - dt / 3); for (const q of KEEP) q.turned = Math.max(0, q.turned - dt * 6);
    for (let i = 0; i < SPARKS; i++) if (LEFT[i] > 0) { LEFT[i] -= dt; const d = Math.exp(-3 * dt); VX[i] *= d; VY[i] = VY[i] * d + 60 * k * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; }
  }

  function draw(s, { lightAt: edge, done, mood = "calm" }) {
    if (!ready) return; light = edge;
    /* the sheets over the kept picture: the edge of the light, the dawn, the fire's own glow */
    const last = Math.max(0, Math.min(1, (done - (s.waves - 1) / s.waves) * s.waves)), pale1 = s.phase === "dawn" ? 1 : last * 0.55, ring = 0.13 + 0.87 * edge, lit0 = burn > 0.02 ? 1 : 0, ringKey = Math.round(ring * 400) + lit0 * 1000 + Math.round(pale1 * 20) * 10000;
    if (ringKey !== ringWas) { ringWas = ringKey; const dark = (0.5 * (1 - pale1 * 0.7)).toFixed(3); shadeEl.style.background = lit0 ? `radial-gradient(ellipse ${Math.round(rx * ring * 1.12)}px ${Math.round(ry * ring * 1.12)}px at ${Math.round(cx)}px ${Math.round(cy)}px, rgba(4,6,20,0) 0, rgba(4,6,20,0) 80%, rgba(4,6,20,${dark}) 100%)` : `rgba(4,6,20,${(0.62 * (1 - pale1 * 0.7)).toFixed(3)})`; }
    if (duskEl) { const q = Math.max(0, Math.min(1, (done - 0.05) / 0.4)), raw = nightIn ? 1 - q * q * (3 - 2 * q) : 1, a = raw < 0.012 ? 0 : raw; /* gone, it is taken off the page, so that the browser has one picture fewer to lay down each frame */ if (a !== duskWas && (a === 0 || a === 1 || Math.abs(a - duskWas) > 0.008)) { duskWas = a; duskEl.style.opacity = a.toFixed(3); duskEl.style.display = a ? "block" : "none"; } }
    if (Math.abs(pale1 - dawnWas) > 0.01) { dawnWas = pale1; dawnEl.style.opacity = (pale1 * 0.9).toFixed(2); }
    const glowNow = reduced ? Math.min(0.5, burn * 0.07) : Math.min(0.7, burn * 0.06 + flare * 0.3 + 0.02 * (1 - Math.min(1, still * 2)) * Math.sin(t * 9)); if (Math.abs(glowNow - glowWas) > 0.012) { glowWas = glowNow; glowEl.style.opacity = glowNow.toFixed(3); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, w, h);
    if (shake > 0 && !reduced) ctx.translate(Math.sin(t * 60) * shake * 5, 0);
    /* where the light ends, and a flare going out over it */
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring, ry * ring, 0, 0, TAU); const shown = Math.min(1, Math.max(plain, still)); ctx.lineWidth = 1.4 + 1.2 * shown; ctx.strokeStyle = gold; ctx.globalAlpha = 0.34 + 0.4 * shown; ctx.stroke(); ctx.globalAlpha = 1;
    if (flare > 0) { const q = 1 - flare; ctx.beginPath(); ctx.ellipse(cx, cy, rx * ring * (reduced ? 1 : q), ry * ring * (reduced ? 1 : q), 0, 0, TAU); ctx.lineWidth = 7 * k; ctx.strokeStyle = gold; ctx.globalAlpha = flare; ctx.stroke(); ctx.globalAlpha = 1; }
    /* what moves, from the back to the front, and any kept thing something has gone behind */
    const list = [{ z: cy + 7 * k, f: () => fire(s.logs), x: cx - 40 * k, y: cy - 90 * k, w: 80 * k, h: 110 * k }, ...KEEP.map((q) => { const [x, y] = keepAt(q); return { z: y, f: () => keeper(q, mood), x: x - 38 * k, y: y - 94 * k, w: 76 * k, h: 100 * k }; })];
    const add = (c, alpha, target, m) => { if (!m) return; const { x, y } = place(c), r = 50 * k * (c.kind === "elder" ? 1.6 : 1); list.push({ z: y + (FOOT[c.kind] || 0) * k, f: () => creature(c, alpha, target, m), x: x - r, y: y - r * 1.5, w: r * 2, h: r * 2.2 }); };
    /* A creature on another person's side, at a fire kept by several, is dim until it is in the light. */
    for (const c of s.creatures) add(c, c.dim ? 0.5 : 1, c === s.target, walk.get(c) || stride(c, 0));
    for (let i = fading.length - 1; i >= 0; i--) { const f = fading[i], a = 1 - (t - f.t0) / 0.22; if (a <= 0) { fading.splice(i, 1); continue; } if (!f.c.gnats && f.was) add(f.c, Math.min(1, a), false, f.was); }
    const movers = list.slice(); for (const sp of sprites) if (movers.some((m) => m.z < sp.z && m.x < sp.x + sp.w && m.x + m.w > sp.x && m.y < sp.y + sp.h && m.y + m.h > sp.y)) list.push({ z: sp.z, f: () => ctx.drawImage(sp.cv, sp.x, sp.y, sp.w, sp.h) });
    list.sort((a, b) => a.z - b.z); for (const v of list) v.f();
    /* a few fireflies, away from the fire */
    if (PL.snowfall && !reduced) { ctx.fillStyle = "#eef4fc"; for (let i = 0; i < 70; i++) { const sp = 18 + (i % 7) * 5, x = (((i * 137.5 + Math.sin(t * 0.5 + i) * 16 * k + t * 6 * ((i % 3) - 1)) % w) + w) % w, y = (i * 61.3 + t * sp * k) % h; ctx.globalAlpha = 0.35 + (i % 5) * 0.1; ell(ctx, x, y, (1 + (i % 3) * 0.6) * k, (1 + (i % 3) * 0.6) * k); } ctx.globalAlpha = 1; }
    for (let i = 0; i < (PL.flies ? 9 : 0); i++) { const a = i * 2.4 + 0.7, r = 0.78 + ((i * 37) % 50) / 100, tt = reduced ? i : t, x = cx + Math.cos(a) * rx * r + Math.sin(tt * 0.4 + i * 2.1) * 14 * k, y = cy + Math.sin(a) * ry * r + Math.sin(tt * 0.6 + i) * 9 * k, on = reduced ? 0.7 : Math.max(0, Math.sin(tt * 1.1 + i * 1.9)) ** 3; if (on < 0.06 || x < 4 || x > w - 4 || y < 4 || y > h - 4) continue; ctx.globalAlpha = 0.28 * on; ctx.fillStyle = "#c9f58c"; ell(ctx, x, y, 5.4 * k, 5.4 * k); ctx.globalAlpha = 0.95 * on; ctx.fillStyle = "#eaffc4"; ell(ctx, x, y, 1.5 * k, 1.5 * k); } ctx.globalAlpha = 1;
    /* a card's gift: a log that falls onto the fire, or an ember from the fire to its taker's hands */
    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i], pr = (t - g.t0) / g.secs, [fx, fy] = fireAt();
      if (pr < 0) continue;
      if (pr >= 1) { if (g.log) spark(fx, fy + 6 * k, 8, 0, 0.7); else spark(g.x, g.y, 7, 0, 0.45); gifts.splice(i, 1); continue; }
      if (g.log) {
        const e = pr * pr, x = fx + g.side * (30 - 22 * e) * k, y = fy - 118 * k + 124 * k * e;
        ctx.save(); ctx.translate(x, y); ctx.rotate(g.side * (0.5 - 0.35 * e));
        ctx.fillStyle = "#7a4a2c"; ctx.beginPath(); ctx.roundRect(-15 * k, -5 * k, 30 * k, 10 * k, 4 * k); ctx.fill();
        ctx.fillStyle = "#d09a66"; ell(ctx, 13 * k, 0, 2.6 * k, 4.2 * k);
        ctx.restore();
      } else {
        const a = Math.max(0, pr - 0.25), at = (q) => [fx + (g.x - fx) * q, fy + (g.y - fy) * q - Math.sin(q * Math.PI) * 26 * k], [x0, y0] = at(a), [x1, y1] = at(pr);
        ctx.strokeStyle = FIRE.ember; ctx.lineWidth = 3.4 * k; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
    /* an ember on its way out to a creature, from the keeper's side of the fire */
    for (let i = throws.length - 1; i >= 0; i--) { const q = throws[i], pr = (t - q.t0) / 0.13; if (pr < 0) continue; const [fx, fy] = fireAt(); if (pr >= 1) { spark(q.x, q.y, q.n, q.hue); throws.splice(i, 1); continue; } ctx.strokeStyle = FIRE.ember; ctx.lineWidth = 3 * k; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(fx + (q.x - fx) * Math.max(0, pr - 0.3), fy + (q.y - fy) * Math.max(0, pr - 0.3) - Math.sin(Math.max(0, pr - 0.3) * Math.PI) * 14 * k); ctx.lineTo(fx + (q.x - fx) * pr, fy + (q.y - fy) * pr - Math.sin(pr * Math.PI) * 14 * k); ctx.stroke(); }
    [FIRE.sparks[0], FIRE.sparks[1], "#f58a76", "#86cdbd"].forEach((color, hue) => { ctx.strokeStyle = color; ctx.lineWidth = 2.4 * k; ctx.beginPath(); for (let i = 0; i < SPARKS; i++) if (LEFT[i] > 0 && HUE[i] === hue) { ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i] - VX[i] * 0.035, Y[i] - VY[i] * 0.035); } ctx.stroke(); });
  }

  return {
    resize, prepare, step, draw, place, gnatPlaces, scatter,
    /* Where each keeper sits, at its feet, and the room its body takes: for a seat's mark on the ground, and for the plates to keep clear of. */
    /* Whether the device has fallen behind, so that the friends stay as stills. */
    get behind() { return behind; },
    get sitters() { return KEEP.map((q) => { const [x, y] = keepAt(q); return { x, y, w: 62 * k, h: 86 * k, way: q.facing }; }); },
    /* A keeper turns to the word its person has begun. */
    look(who, c) { const q = KEEP[who]; if (q) { const { x, y } = place(c); faceTo(x, y, q); } },
    pop(x, y) { spark(x, y, 5, 3, 0.6); },
    lost() { shake = 1; const [x, y] = fireAt(); spark(x, y, 26, 2, 1.5); },
    flare() { flare = 1; },
    /* A card taken at a fire kept by several, shown in the wood itself: a log falls in for kindle, the ring
       is drawn plainer as it steps out for wider, the light holds still for steady, a spark rises for one more
       flare, and an ember goes to the hands of the seat that took it. With motion reduced nothing flies: the
       fire is larger, the ring is where it now is, and the card says the rest. */
    card(kind, who = 0) {
      const [fx, fy] = fireAt();
      if (kind === "wider") plain = 1;
      else if (kind === "steady") still = 1;
      else if (reduced) return;
      else if (kind === "kindle") gifts.push({ log: true, side: who % 2 ? 1 : -1, t0: t, secs: 0.5 });
      else if (kind === "flare") spark(fx, fy - 20 * k, 12, 0, 0.8);
      else if (kind === "ember") { const [x, y] = keepAt(KEEP[who] || KEEP[0]); gifts.push({ x, y: y - 40 * k, t0: t, secs: 0.4 }); }
    },
    get gifts() { return gifts.length; },
    get size() { return k; },
    get placeId() { return PLACES[placeId] ? placeId : "clearing"; },
    get fire() { return { x: cx, y: cy - 18 * k, w: 92 * k, h: 110 * k }; },
    get keeper() { return kept; },
    get sparks() { let n = 0; for (let i = 0; i < SPARKS; i++) if (LEFT[i] > 0) n++; return n; },
    get baked() { return bakedMs; },
    /* the longest the page was held by one piece of the kept picture */
    get held() { return longestMs; },
    /* what lies over the kept picture besides the sheets: day's end and how much of it shows, and each layer of cloud with where it has drifted to */
    get layers() { return { dusk: duskEl ? { cv: duskEl, a: Math.max(0, duskWas) } : null, later: laterMs, clouds: clouds.map((cl) => { const t = cl.anim && cl.anim.currentTime != null ? (Number(cl.anim.currentTime) % (cl.secs * 1000)) / (cl.secs * 1000) : null; return { cv: cl.cv, pts: cl.pts, x: t == null ? 0 : -(cl.back ? 1 - t : t) * w }; }) }; },
    /* what the browser's sheets are showing, for a count of flashing (scripts/check-keep-the-fire.mjs) */
    get sheets() { return { cx, cy, rx, ry, ring: 0.13 + 0.87 * light, glow: glowWas, dawn: dawnWas, lit: burn > 0.02, light: WARM }; },
  };
}
