/* The sky of World by World: one world, and the things its story brings out
   of the dark, a thing for each line (plans/worlds.md).

   WHAT A WORLD SAYS OF ITSELF (games/worlds/<name>.js, `scene`):
     tilt, roll, flat   how it leans toward us and to the side, and how much
                        it is flattened
     light              where the light comes from, for a world that leans far
                        to the side, whose picture is turned (leaning())
     big, small         its radius in the sky, of the smaller side: `big` alone,
                        and `small` once there are things around it
     earth              true where a small Earth is wanted (k.earth)
     behind             a planet that stands in the sky behind a moon: { scene,
                        size, x, y }, its size out of the height
     look(n)            what ball() is given for skin n
     things             one for each line, in order:
       { skin: n, sweep }      the ball comes on in skin n. The first comes out
                               of the dark; a later one is laid over the one
                               before: "pole" from the north down, "spot" out
                               from a place `at` [x, y], or "all" at once
       { ring: { from, to } }  a ring, laid round piece by piece
       { moon, look, orbit: [distance, start, days, size], own }
                               shown large, and then away to its place. `own`
                               draws more on it, after the ball
       { plate(g, dot), reach, layer, brief }   a picture drawn once, which
                               comes up out of nothing. A `brief` one goes
                               again when its line is typed
       { draw(g, k), layer }   anything else, in the ball's own space, 1 to its
                               radius, y down: "back"; "through", under the near
                               half of the rings; "front"; "both" of these;
                               "top" of all, in the sky's own dots; or "last",
                               for front and top together
                               k has p (0 to 1, how far it has come), gone (0
                               to 1, once its line is typed), hazy, t
                               (seconds, still with motion off), still, and the
                               sky as { w, h, x, y, R } in dots

   The view draws back once, for the first moon, or for the first thing that
   says `away`.

   HOW FAR A THING HAS COME is its line's typing; a whole line is a whole thing.
   A line with a wrong key leaves its thing in haze.

   NOTHING FLICKERS. The view never slides over fine ground: it is still, or it
   draws back once, slowly at first: bright rings that pass a point quickly
   flash. Nothing pulses.

   NO KEY WAITS. The pictures are made by jobs (worlds-art.js) a slice at a
   time, once, for the size they will be seen at, and kept when the size
   changes: a round's end gives the sky another size, and to draw every ball
   again then held the last key for more than half a second.

   ON PANES (scenery/pane.js). The ball, its rings, and its plates stand on a
   pane that is painted only while one of them comes, dot for dot as they were
   made, and the browser gives it its slow sway. What lives has a sheet of its
   own, there only while something is on it. Back to front:
     sky     the stars, and a planet beyond
     back    moons and craft behind the ball
     body    the ball, and all that stands still on it
     mid     storms, and what passes under the near half of the rings. While
             there is any, that half and the plates before it are on
     near    a second pane like the body
     front   moons and craft before the ball, and what stands in the sky
   How sharp each is, and what a slow device gives up, is the one rule for
   every game (scenery/sharp.js). */
import { TAU, ball, haze, mix, clamp, plate, rings, SUN, rng, sheet, smooth } from "./worlds-art.js";
import { EARTH } from "./worlds-pencil.js";
import { createPane } from "./scenery/pane.js";
import { createSharp, quick } from "./scenery/sharp.js";

export const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
let known = null;   // how slow this device has proved, for the next round
/* Mimas's round, in seconds; every other moon goes by its own days. */
const DAY = 27.6;

export function createWorld(box, world, { reduced = false } = {}) {
  const pane = (mark) => { const v = createPane(box, mark); v.show(false); return v; }, bg = pane("ground"), rear = pane("wide"), body = pane("near"), mid = pane("wide"), fore = pane("near"), front = pane("wide"), panes = [bg, rear, body, mid, fore, front];
  const sharp = createSharp({ gives: ["ground", "near"] }), stuck = window.__ttSlowShow || 0; if (known === null) known = quick() ? 0 : 2; if (stuck || known) sharp.begin(stuck || known);
  const slow = () => sharp.level > 1, fine = () => sharp.of("near", 1, 1), wide = () => sharp.of("wide", w, h, { most: slow() ? 1.5 : 3 });
  const S = world, T = S.things, n = T.length, SB = Math.sin(S.tilt || 0), flat = S.flat || 1, moons = T.flatMap((v, i) => (v.moon ? [v] : v.moons || []).map((m) => ({ ...m, i })));
  const p = new Float32Array(n), gone = new Float32Array(n), clears = []; let line = 0, part = 0, whole = false, w = 0, h = 0, dpr = 1, t = 0, R = 0, still = 0, ink = 0, as = [], cx = 0, cy = 0, far = 0, drawn = 0, held = 0, drew = 0, seen = 0, count = 0, asked = false, wholeAt = 0, showAll = false;
  const roll = S.roll || 0, light = S.light || SUN, oblate = Math.hypot(flat * Math.cos(S.tilt || 0), SB), firstAway = T.findIndex((v) => v.moon || v.moons || v.away), away = firstAway < 0 ? n : firstAway;
  const Rbig = () => Math.min(h * (S.big?.[0] || 0.315), w * (S.big?.[1] || 0.3)), Rfar = () => (away === n ? Rbig() : Math.min(h * (S.small?.[0] || 0.27), w * (S.small?.[1] || 0.104))), Rmoon = () => Math.min(h * 0.17, w * 0.125);

  /* ---- the pictures, made once */
  const art = { r: 0, skins: [], hazy: [], rings: {}, moons: {}, plates: {} }, jobs = []; let made = 0;
  let due = 0; const add = (j, then) => jobs.push({ j, then, i: due });
  function draw0() {
    due = jobs.length = 0; art.earth = null; art.r = Math.min(slow() ? 360 : 440, Rbig() * dpr); art.m = Math.min(slow() ? 130 : 170, Rmoon() * dpr); made++;
    const kinds = [...new Set(T.filter((v) => v.skin != null).map((v) => v.skin))], soft = (key, k, c) => add(haze(c), (q) => { art[key][k] = q; });
    if (S.behind) { const { scene: P, size } = S.behind, r = Math.min(200, h * size * dpr), look = P.look(P.things.filter((v) => v.skin != null).pop().skin), b = {}; if (P.wide) add(rings(r, { tilt: P.tilt, flat: P.flat, at: P.ringAt, from: 1, to: P.wide, reach: P.wide + 0.05 }), (c) => { b.ring = c; }); add(ball(r, { tilt: P.tilt, flat: P.flat || 1, ...look }), (c) => { art.behind = { ...b, c, r }; stars(); }); }
    if (S.earth) add(ball(Math.min(110, h * 0.1 * dpr), EARTH), (c) => { art.earth = c; });
    T.forEach((v, i) => { due = i;
      if (v.skin != null && kinds.includes(v.skin)) { const k = v.skin; kinds.splice(kinds.indexOf(k), 1); add(ball(art.r, { tilt: S.tilt, flat, light, ...S.look(k) }), (c) => { art.skins[k] = c; jobs.unshift({ i, j: haze(c), then: (q) => { art.hazy[k] = q; } }); }); }
      if (v.plate) add(plate(art.r, v.reach || 1.1, v.plate), (c) => { art.plates[i] = { c }; jobs.unshift({ i, j: haze(c), then: (q) => { art.plates[i].h = q; } }); });
      if (v.ring) add(rings(art.r, { tilt: S.tilt, flat, light, at: S.ringAt, reach: 2.52, ...v.ring }), (c) => { art.rings[i] = { c }; jobs.unshift({ i, j: haze(c), then: (q) => { art.rings[i].h = q; } }); });
      for (const m of moons.filter((q) => q.i === i)) {
        const size = art.m * (m.stand?.[2] || 1), tiny = Math.max(6, Math.max(4, m.orbit[3] * Rfar()) * dpr * 1.5); art.moons[m.moon] = {};
        add(ball(size, m.look), (c) => { Object.assign(art.moons[m.moon], { c, r: size }); jobs.unshift({ i, j: haze(c, 10), then: (q) => { art.moons[m.moon].h = q; } }); }); add(ball(tiny, m.look), (c) => { Object.assign(art.moons[m.moon], { d: c, dr: tiny }); jobs.unshift({ i, j: haze(c, 4), then: (q) => { art.moons[m.moon].dh = q; } }); });
      }
    });
  }
  function work(ms) { const end = performance.now() + ms; while (jobs.length && performance.now() < end) { const v = jobs[0]; if (v.j.step(Math.max(1, end - performance.now()))) { jobs.splice(jobs.indexOf(v), 1); v.then(v.j.c); ink++; } } }

  function resize(nw, nh) {
    if (!nw || !nh || (nw === w && nh === h)) return; w = nw; h = nh;
    /* A slow device with a wide screen gives up at once what it would in a few
       seconds: it has five times a phone's pixels to fill. */
    if (!art.r && w > 700 && slow()) sharp.begin(sharp.last);
    dpr = Math.min(slow() ? 2 : 3, fine());
    /* Only a sky much larger than the pictures were made for has them made
       again. */
    if (!art.r || Rbig() * dpr > art.r * 1.6) draw0(); stars(); as = []; paint(0);
  }
  function stars() {
    bg.at(0, 0, w, h, sharp.of("ground", w, h, { budget: 4e6 })); const g = bg.g, dpr = bg.k, r = rng(S.seed || 31), W = bg.c.width, H = bg.c.height, u = Math.max(W, H), q = g.createLinearGradient(0, 0, W * 0.4, H); q.addColorStop(0, "#0b1022"); q.addColorStop(0.5, "#070a16"); q.addColorStop(1, "#04060d"); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter"; for (let i = 0; i < 150; i++) { const k = r(), x = k * W * 1.1, y = H * (0.95 - 0.75 * k) + (r() + r() + r() - 1.5) * H * 0.2, s = u * (0.025 + r() ** 2 * 0.09), e = g.createRadialGradient(x, y, 0, x, y, s), c = r() < 0.7 ? "92,108,176" : "150,112,128"; e.addColorStop(0, `rgba(${c},.036)`); e.addColorStop(1, `rgba(${c},0)`); g.fillStyle = e; g.fillRect(x - s, y - s, s * 2, s * 2); } g.globalCompositeOperation = "source-over";
    const beyond = () => { const b = art.behind; if (!b) return; const { scene: P, x, y } = S.behind, lay = (c) => g.drawImage(c, -c.width / 2, -c.height / 2); g.save(); g.translate(W * x[w > 700 ? 0 : 1], H * y[w > 700 ? 0 : 1]); g.rotate(P.roll || 0); const k = (h * S.behind.size * dpr) / b.r; g.scale(k, k); if (b.ring) lay(b.ring); lay(b.c); if (b.ring) { g.beginPath(); g.ellipse(0, 0, b.r, b.r * Math.hypot((P.flat || 1) * Math.cos(P.tilt || 0), Math.sin(P.tilt || 0)), 0, 0, Math.PI); g.clip(); lay(b.ring); } g.restore(); g.globalAlpha = 1; };
    for (let i = 0, m = Math.round((w * h) / 900); i < m; i++) { const k = r(), band = r() < 0.5, x = r() * W, y = band ? H * (0.95 - (0.75 * x) / W / 1.1) + (r() + r() - 1) * H * 0.2 : r() * H, b = r() ** 5; g.fillStyle = `rgba(${k < 0.2 ? "255,214,170" : k < 0.5 ? "190,210,255" : "255,250,240"},${0.2 + 0.75 * b})`; g.beginPath(); g.arc(x, y, (0.35 + 1.15 * b) * dpr, 0, TAU); g.fill(); }
    beyond();
  }

  /* ---- laying the pictures down */
  const calm = () => reduced || slow(), fitted = new Map(); let fitAt = "";
  /* Away, the pictures are smaller than they were made: each is sized once. */
  function fit(c, k) { const at = k.toFixed(4); if (at !== fitAt) { fitted.clear(); fitAt = at; } let q = fitted.get(c); if (!q) { q = sheet(Math.round((c.width * k) / 2) * 2, Math.round((c.height * k) / 2) * 2); const f = q.getContext("2d"); f.imageSmoothingQuality = "high"; f.drawImage(c, 0, 0, q.width, q.height); fitted.set(c, q); } return q; }
  /* On a pane that is painted for good, `still` is its pixels to a px. */
  function lay(g, c, a = 1) {
    if (!c) return; const k = R / art.r; g.globalAlpha = a; const n = k * still;
    if (still && Math.abs(n - 1) > 0.002) { const q = fit(c, n); g.drawImage(q, -q.width / 2 / still, -q.height / 2 / still, q.width / still, q.height / still); }
    else g.drawImage(c, (-c.width / 2) * k, (-c.height / 2) * k, c.width * k, c.height * k); g.globalAlpha = 1;
  }
  const hazy = (i) => clears[i] === false, skinOf = (k, i) => (hazy(i) && art.hazy[k]) || art.skins[k];
  /* The ball: the last skin that is whole, and over it the one that comes. */
  function planet(g) {
    let under = -1, over = -1; T.forEach((v, i) => { if (v.skin == null) return; if (!art.skins[v.skin]) return; if (p[i] >= 1) under = i; else if (p[i] > 0.001 && over < 0) over = i; });
    if (under >= 0) {
      lay(g, T[under].ring ? art.skins[T[under].skin] : skinOf(T[under].skin, under));
      /* What an earlier line brought in haze stays in haze under the later. */
      T.forEach((v, i) => { if (v.skin == null || i >= under || !hazy(i)) return; const h = art.hazy[T[under].skin]; if (!v.at) { lay(g, h, 0.42); return; } g.save(); g.beginPath(); g.arc(v.at[0] * R, v.at[1] * R, R * (v.reach || 1.2), 0, TAU); g.clip(); lay(g, h, 0.85); g.restore(); });
    }
    if (over < 0) return; const v = T[over], k = p[over], e = ease(k); g.save(); if (over) { g.beginPath(); g.ellipse(0, 0, R, R * oblate, 0, 0, TAU); g.clip(); }
    if (over === 0) {
      const x = (-1.75 + 3.5 * k) * R, q = g.createLinearGradient(x - R * 0.75, 0, x + R * 0.75, 0); g.beginPath(); g.ellipse(0, 0, R * 1.2, R * 1.2, 0, 0, TAU); g.clip(); lay(g, art.skins[v.skin], ease(k * 2)); g.globalCompositeOperation = "source-atop"; g.beginPath(); g.ellipse(0, 0, R * 1.02, R * (0.02 + oblate), 0, 0, TAU); g.clip(); g.globalCompositeOperation = "source-over"; q.addColorStop(0, "rgba(6,8,16,0)"); q.addColorStop(1, "rgba(6,8,16,1)"); if (!S.glow) { g.fillStyle = q; g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); }
    } else if (v.sweep === "pole") {
      const s = 1.02 - 2.04 * e, c = Math.sqrt(Math.max(0, 1 - s * s)), y = -s * flat * Math.cos(S.tilt || 0) * R; g.beginPath(); g.moveTo(-R * 1.2, -R * 1.2); g.lineTo(-R * 1.2, y); g.lineTo(-c * R, y); g.ellipse(0, y, c * R, Math.max(0.01, c * R * SB), 0, Math.PI, 0, true); g.lineTo(R * 1.2, y); g.lineTo(R * 1.2, -R * 1.2); g.closePath(); g.clip(); lay(g, art.skins[v.skin]);
    } else if (v.sweep === "spot") { const [x, y] = v.at; g.beginPath(); g.arc(x * R, y * R, Math.max(0.01, e * R * (v.reach || 1.2)), 0, TAU); g.clip(); lay(g, art.skins[v.skin], Math.min(1, k * 5)); }
    else lay(g, art.skins[v.skin], e);
    g.restore();
  }
  /* A ring is laid whole behind the ball, and then its near half before it,
     only where the ball is, and a pixel past its soft edge, so that no seam
     shows. */
  function half(g, i, back) {
    const a = art.rings[i], k = p[i]; if (!a || k <= 0) return; g.save(); if (!back) { const e = 1.2 / (still || 2); g.beginPath(); g.ellipse(0, 0, R + e, R * oblate + e, 0, 0, Math.PI); g.clip(); }
    if (k < 1) { g.scale(1, SB); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 2.6, -TAU / 4, -TAU / 4 + TAU * k); g.closePath(); g.scale(1, 1 / SB); g.clip(); }
    lay(g, (hazy(i) && a.h) || a.c); g.restore();
    if (k > 0.004 && k < 1 && !reduced) { const r = rng(Math.floor(t * 14) + 9), { from, to } = T[i].ring; for (let q = 0; q < 34; q++) { const u = -TAU / 4 + TAU * k + r() ** 2 * 0.5 * (1 - k * 0.5), d = mix(Math.max(1.25, from), Math.min(2.27, to), r()), b = Math.sin(u) * d; if (b < 0 !== back) continue; g.globalAlpha = 0.15 + 0.5 * r(); g.fillStyle = "#ffeecb"; const s = Math.max(1, R * 0.012) * (0.5 + r()); g.beginPath(); g.arc(Math.cos(u) * d * R, b * R * SB, s / 2, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  }
  /* ---- the moons */
  const tipped = (m) => [m.tip || 0, Math.sin((S.tilt || 0.3) + (m.tip || 0) * 0.45)];
  function at(m) { const [q, a0, days] = m.orbit, a = a0 - (reduced ? 0 : (t * TAU) / (DAY * days)), [e, b] = tipped(m), x = Math.cos(a) * q, y = Math.sin(a) * q * b; return { x: x * Math.cos(e) - y * Math.sin(e), y: x * Math.sin(e) + y * Math.cos(e), back: Math.sin(a) < 0, r: Math.max(3.4, m.orbit[3] * R) }; }
  function orbits(g, back) { for (const m of moons) { const k = ease(gone[m.i] * 1.6 - 0.6); if (k <= 0) continue; const [e, b] = tipped(m), q = m.orbit[0] * R; g.save(); g.rotate(e); g.strokeStyle = `rgba(176,192,232,${0.24 * k})`; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, q, q * b, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke(); g.restore(); } }
  function orb(g, m, x, y, r, a, tiny, turn) {
    const v = art.moons[m.moon]; if (!v) return; const mist = hazy(m.i), img = tiny ? (mist && v.dh) || v.d : (mist && v.h) || v.c, k = img ? r / (tiny ? v.dr : v.r) : 0, own = m.own && ((lay2) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(r, r); g.globalAlpha = a; m.own(g, { t: reduced ? 3 : t, still: reduced, r, layer: lay2, hazy: mist }); g.restore(); g.globalAlpha = 1; });
    if (own) own("back"); if (img) { g.globalAlpha = a; g.drawImage(img, x - (img.width / 2) * k, y - (img.height / 2) * k, img.width * k, img.height * k); g.globalAlpha = 1; } if (own) own("front");
  }
  function stand(m) { const q = Rmoon(), wide = w > 700, X = wide ? w * 0.17 : w * 0.2, Y = wide ? h * 0.32 : h * 0.24, o = m.stand; return o ? [X + q * (wide ? o[0][0] : o[1][0]), Y + q * (wide ? o[0][1] : o[1][1])] : [X, Y]; }
  /* ---- anything else a line brings */
  function plates(g, layer) { T.forEach((v, i) => { const a = art.plates[i]; if (!v.plate || !a || (v.layer || "front") !== layer || p[i] <= 0.001) return; const k = ease(p[i]) * (v.brief ? 1 - ease(gone[i] * 1.6) : 1); if (k > 0) lay(g, (hazy(i) && a.h) || a.c, k); }); }
  const told = (i) => ({ p: p[i], gone: gone[i], hazy: hazy(i), t: reduced ? 4 : t, still: reduced, w, h, x: cx, y: cy, R, wide: w > 700, now: i === line, unit: 1 / R, earth: art.earth, moon: (id) => { const m = art.moons[id]; return m && m.c ? m : null; }, moonAt: (id) => { const m = moons.find((q) => q.moon === id); return m ? at(m) : null; }, whole: wholeAt });
  const layersOf = (v) => (!v.draw ? [] : v.layer === "both" ? ["through", "front"] : v.layer === "last" ? ["front", "top"] : [v.layer || "front"]);
  /* A thing whose line is typed may be gone for good. That is asked once, of a
     pen that only listens, at a few moments, since some come round again. */
  const over = new Map();
  function gone_(v, i, layer) {
    if (gone[i] < 1 || (v.layer === "both" && !whole)) return false; const id = `${i} ${layer}`; let was = over.get(id);
    if (was === undefined) { let n = 0; const any = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : (...a) => { if (/^(fill|stroke|drawImage|fillRect|strokeRect|fillText)$/.test(String(k))) n++; return a.length < 0 ? 0 : any; }), set: () => true, apply: () => any }); for (const s of [0, 1.3, 3.7, 7.9, 12.1]) v.draw(any, { ...told(i), t: Math.max(t, wholeAt) + s }, layer); over.set(id, (was = n === 0)); }
    return was;
  }
  const lives = (layer) => T.some((v, i) => p[i] > 0.001 && layersOf(v).includes(layer) && !gone_(v, i, layer));
  function draws(g, layer) { T.forEach((v, i) => { if (p[i] <= 0.001 || !layersOf(v).includes(layer) || gone_(v, i, layer)) return; g.save(); if (layer !== "top") g.scale(R, R); v.draw(g, told(i), layer); g.restore(); g.globalAlpha = 1; }); }

  function paint(dt) {
    if (!w || !art.r) return; const all = showAll, set = reduced ? 1 : 1 - Math.exp(-dt * 7);
    for (let i = 0; i < n; i++) { const want = all || i < line ? 1 : i === line ? part * 0.985 : 0; p[i] += (want - p[i]) * (all ? 1 : set); if (Math.abs(want - p[i]) < 0.002) p[i] = want; const g1 = all || i < line ? 1 : 0; gone[i] = reduced || all ? g1 : g1 ? Math.min(1, gone[i] + dt / 4.6) : 0; }
    const back = all || line >= away ? 1 : 0; drawn = reduced || all ? back : Math.min(back, drawn + dt / 4); far = ease(drawn);
    const base = mix(Rbig(), Rfar(), far), grow = calm() ? 1 : 1 + 0.006 * Math.sin(t * 0.21), turn = roll + (calm() ? 0 : 0.012 * Math.sin(t * 0.17)); R = base; cx = w / 2 + (calm() ? 0 : Math.sin(t * 0.13) * w * 0.004) + (w > 700 && away < n ? w * 0.03 * far : 0); cy = h * mix(0.5, away === n || w > 700 ? 0.51 : 0.6, far);
    const drifts = S.drift && !hazy(S.drift.line) && p[S.drift.line] > 0, passes = lives("through") || T.some((v, i) => v.plate && v.layer === "through" && p[i] > 0.001), split = drifts || passes, ways = moons.some((m) => gone[m.i] * 1.6 > 0.6), rears = ways || lives("back"), all_ = [split, rears], moves = far > 0 && far < 1;
    solid(body, `${all_}`, moves, (g) => { if (!rears) plates(g, "back"); T.forEach((v, i) => v.ring && half(g, i, true)); planet(g); if (!split) before(g); });
    if (split) solid(fore, "", moves, before); else fore.show(false); for (const v of [body, fore]) if (v.on) v.turn(cx, cy, turn, grow);
    R = base * grow; const near = [], live = (v, on, draw, far_ = 0) => { if (!on) { v.show(false); return null; } const X = far_ ? Math.max(0, Math.floor(cx - far_ * R)) : 0, Y = far_ ? Math.max(0, Math.floor(cy - far_ * R)) : 0; v.at(X, Y, far_ ? Math.min(w - X, Math.ceil(far_ * Rbig() * 2)) : w, far_ ? Math.min(h - Y, Math.ceil(far_ * Rbig() * 2)) : h, wide()); const g = v.pen(); g.imageSmoothingQuality = "medium"; g.save(); g.translate(cx, cy); g.rotate(turn); draw(g); const m = g.getTransform(); g.restore(); return m; };
    const placed = []; for (const m of moons) if (gone[m.i] >= 1) { const o = at(m); (o.back ? placed : near).push([m, o]); }
    live(rear, rears, (g) => { orbits(g, true); for (const [m, o] of placed) orb(g, m, o.x * R, o.y * R, o.r, 1, true, -roll); plates(g, "back"); draws(g, "back"); });
    live(mid, split, (g) => { if (drifts) { g.save(); g.scale(R, R); S.drift.draw(g, t, ease(p[S.drift.line])); g.restore(); } plates(g, "through"); draws(g, "through"); }, passes ? 0 : 1.06);
    near.sort((a, b) => a[1].y - b[1].y); const comes = moons.some((m) => p[m.i] > 0.001 && gone[m.i] < 1);
    const tr = live(front, ways || comes || lives("front") || lives("top"), (g) => { draws(g, "front"); orbits(g, false); for (const [m, o] of near) orb(g, m, o.x * R, o.y * R, o.r, 1, true, -roll); }); if (!tr) return; const g = front.g, dpr = front.k;
    /* A moon out of the dark, and then away to its place. It grows small
       before it goes, so that no large bright thing crosses the sky. */
    for (const m of moons) { const i = m.i; if (p[i] <= 0.001 || gone[i] >= 1) continue; const [x0, y0] = stand(m), late = m.late || 0, big = m.stand?.[2] || 1, prev = i > 0 && moons.some((q) => q.i === i - 1), k = ease(clamp(((p[i] - late) / (1 - late)) * (late || big < 1 ? 2.2 : 1.15))) * (prev ? smooth(0.12, 0.5, gone[i - 1]) : 1), u = ease((gone[i] - 0.22) / 0.78), out = ease(gone[i] * 2), o = at(m); if (k <= 0) continue;
      const X = (tr.a * o.x * R + tr.c * o.y * R + tr.e) / dpr, Y = (tr.b * o.x * R + tr.d * o.y * R + tr.f) / dpr, r = mix(Rmoon() * big * (0.12 + 0.88 * k), o.r, mix(out * 0.72, 1, u)); orb(g, m, mix(x0, X, u), mix(y0, Y, u) - Math.sin(u * Math.PI) * h * 0.05, r, Math.min(1, k * 2.4), u > 0.92, 0); }
    draws(g, "top");
  }
  /* What stands before the ball and does not move. */
  function before(g) { if (g === body.g) plates(g, "through"); T.forEach((v, i) => v.ring && half(g, i, false)); plates(g, "front"); }
  /* A pane that is painted only when something on it has changed. Its middle is
     the ball's, and it reaches as far as what is on it, or as the sky does. */
  function solid(v, how, moves, draw) {
    const k = moves ? Math.min(fine(), slow() ? 1.25 : 2) : Math.abs(R * fine() - art.r) < 1 || (far === 0 && art.r < R * fine()) ? art.r / R : fine();
    const now = [how, k.toFixed(4), R.toFixed(2), ink, ...T.map((q, i) => (q.draw && q.skin == null && !q.plate && !q.ring ? "" : `${p[i].toFixed(3)}${hazy(i)}${q.brief ? gone[i].toFixed(2) : ""}`)), !reduced && T.some((q, i) => q.ring && p[i] > 0.004 && p[i] < 1) ? Math.floor(t * 14) : ""].join(); const was = as[v === body ? 0 : 1];
    if (now === was) { v.show(true); return; } as[v === body ? 0 : 1] = now;
    let X = 0, Y = 0; const reach = (c) => { if (c) { X = Math.max(X, c.width / 2 / art.r); Y = Math.max(Y, c.height / 2 / art.r); } }; T.forEach((q, i) => { if (p[i] <= 0.001) return; if (q.skin != null && v === body) reach(art.skins[q.skin]); if (art.plates[i]) reach(art.plates[i].c); if (art.rings[i]) reach(art.rings[i].c); });
    if (!X) { v.show(false); return; }
    const co = Math.abs(Math.cos(roll)), si = Math.abs(Math.sin(roll)), a = Math.max(cx, w - cx) + w * 0.01, b = Math.max(cy, h - cy) + h * 0.01, W = Math.min(X * R, a * co + b * si + 8), H = Math.min(Y * R, a * si + b * co + 8), g = v.g;
    v.at(0, 0, (Math.ceil(W * k) * 2) / k, (Math.ceil(H * k) * 2) / k, k); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, v.c.width, v.c.height); g.setTransform(k, 0, 0, k, v.c.width / 2, v.c.height / 2); g.imageSmoothingQuality = "medium"; still = moves ? 0 : k; draw(g); still = 0; g.globalAlpha = 1;
  }
  function step(dt) {
    if (reduced) { if (jobs.length) { work(9); paint(0); } return; }
    const now = performance.now(), real = (now - seen) / 1000; seen = now; t += dt;
    /* By the clock on the wall. A gap of a quarter second is a page that was
       away, and the first frames are a page still loading. */
    if (!stuck && real < 0.25 && ++count > 12 && sharp.pace(real)) { if (sharp.level > Math.max(2, known)) sharp.begin(sharp.last); known = sharp.level; }
    /* The pictures are made fastest before the first key. After it, on a slow
       device, what this line or the next wants has a slice of every frame, and
       the rest only of those that draw nothing. Fewer frames draw there, but a
       key is answered in the next. */
    const waits = slow() && !stuck && !asked && now - drew < (w > 700 && sharp.level === sharp.last ? 45 : 30), before = !line && !part;
    if (jobs.length && (before || waits || !slow() || jobs[0].i <= line + 1)) work(window.__ttFullShow || stuck ? 1e4 : before && slow() ? 24 : waits ? 9 : 5 + (sharp.level ? 0 : 4));
    if (waits) { held += dt; return; } asked = false; drew = now; paint(dt + held); held = 0;
  }
  return {
    resize, step, work, paint,
    /* A line's typing, 0 to 1, and its end: whether it was clear. */
    come(k) { asked = true; part = k; if (reduced) paint(0); }, done(clear) { asked = true; clears[line] = clear; line++; part = 0; if (line === n) { whole = true; wholeAt = t + 0.92; } if (reduced) paint(0); },
    all(marks = []) { showAll = true; line = n; marks.forEach((v, i) => { clears[i] = v; }); if (reduced) { while (jobs.length) work(1e4); paint(0); } },
    remove() { jobs.length = 0; for (const v of panes) v.c.remove(); },
    get size() { return { w, h, x: cx, y: cy, R }; }, get calm() { return sharp.level; }, get made() { return made; }, get left() { return jobs.length; }, get whole() { return whole; },
  };
}
