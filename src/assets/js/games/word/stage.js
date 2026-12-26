/* The stage the three word games stand on (plans/games-art.md, step 2: a
   trial, not in the site). A place is data for the scenery engine
   (src/assets/js/games/scenery/engine.js). This paints it once in each light
   it needs, keeps the pictures, and lets the browser fade from one light to
   another, so that a frame draws only what moves.

     behind   the far, middle, and near ground, one picture for each light
     live     one canvas, cleared each frame: creatures, weather, the player
     front    what stands nearer than the player, one picture for each light
     over     the words, as text, above all of it

   FLAT. Where nothing passes between the two, a place says flat: true, and its
   front is laid on its behind once: one sheet to lay a frame instead of two.
   With still: true as well it has no live canvas, and what moves is drawn on
   patches (the desk). after(g) then paints on the sheet last.

   SHARP. The still pictures are painted at the screen's own ratio, up to 3. On
   a small screen they are first painted at 1.5, since the count waits for
   them, and then again at the full ratio, one plane in each idle moment, and
   between two keys if the round has begun.

   A SMALL SCREEN has no live canvas. All that moves there is a small picture,
   painted once at the screen's own ratio and moved by the browser
   (cutouts.js): stamp, group, glow, and a kept drawing lay one when the
   context they are given is a layer's pen. So nothing may be drawn on that
   pen with a path of its own. cut says whether it is so.

   FALLING BEHIND. scenery/sharp.js says what a device that cannot keep up
   gives up, in what order, and when it has it back.

   UNITS. The live canvas is in the engine's units: x 0 is the middle, y 0 is
   the foot of the stage and up is less than 0, S pixels to a unit. */
import { createScenery, scaleOf } from "../scenery/engine.js";
import { css, mix, rgb } from "../scenery/light.js";
import { createCutouts } from "./cutouts.js";
import { createSharp, LEAST } from "../scenery/sharp.js";

export function createStage(box, { place, reduced = false }) {
  const el = document.createElement("div"); el.className = "gx-place"; el.setAttribute("aria-hidden", "true"); box.prepend(el);
  const canvas = (cls) => { const c = document.createElement("canvas"); c.className = cls; return c; };
  const pair = [0, 1].map(() => { const c = canvas("gx-place__live"); c.dataset.sharp = "wide"; return { c, g: c.getContext("2d") }; }), [{ c: live, g: liveG }, back] = pair, cuts = createCutouts(el), farLays = [0, 1, 2].map(() => cuts.layer()), mainLay = cuts.layer(), looseLay = cuts.layer(), overs = [];
  let w = 0, h = 0, S = 1, res = 1, t = 0, def = null, L = {}, names = [], pics = {}, amount = {}, H = 720, half = 200, cut = false, front = 0;

  /* The pictures of every light are kept off the page. One canvas behind and
     one in front show them, mixed again only when the light has changed, so
     that the browser lays down three sheets a frame and not eight. A light
     marked quick (lightning) has sheets of its own, on the page only while
     it shines; on a small screen, one for the front alone, and the sky is lit
     by what the game draws. */
  let shown = {}, want = {}, mixed = "", mixAt = 0, boxes = []; const sharp = createSharp(), most = () => (cut ? 3 : 2);
  function build(nw, nh) {
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh; S = scaleOf(h); H = h / S; half = w / S / 2;
    cut = w < 600; res = sharp.of("", w, h, { most: most() });
    def = place({ H, half, w, h, S }); names = Object.keys(def.lights); L = {}; pics = {}; shown = {}; mixed = ""; el.textContent = "";
    const cw = Math.round(w * res), ch = Math.round(h * res);
    /* One light's picture of one part, a plane at a time. */
    function* make(part, name, r) {
      const o = def.lights[name], c = canvas("gx-place__pic"); c.width = Math.round(w * r); c.height = Math.round(h * r); const cg = c.getContext("2d");
      const land = (planes) => createScenery({ seed: def.seed, moon: def.moon, heaven: def.heaven, planes, falls: false, hours: { [o.hour]: o }, foot: 40 }, { w, h, dpr: r, hour: o.hour, season: o.season || "summer", weather: "clear", reduced: true });
      if (part === "behind") { const bare = land([]); L[name] = bare.L; if (cut && o.quick) return null; cg.setTransform(r, 0, 0, r, 0, 0); bare.sky(cg); cg.setTransform(1, 0, 0, 1, 0, 0); yield; }
      const q = canvas(""); q.width = c.width; q.height = c.height; const qg = q.getContext("2d");
      for (const [i, p] of def[part].entries()) { land([{ ...p, dark: true, at: i }]).draw(qg, 3, 0, {}); cg.drawImage(q, 0, 0); if (i < def[part].length - 1) yield; }
      q.width = q.height = 1; return c;
    }
    /* A front keeps only what has anything in it, in two pieces where that is
       less: a tower at one side, and the rocks along the foot. */
    const parted = def.front && !def.flat; boxes = [];
    const trim = (o, r) => { const c = o.front; o.front = null; boxes.forEach((b, i) => { const q = canvas(""); q.width = Math.round(b.w * r); q.height = Math.round(b.h * r); q.getContext("2d").drawImage(c, -Math.round(b.x * r), -Math.round(b.y * r)); o["front" + i] = q; }); c.width = c.height = 1; return o; };
    const lay = (o) => { if (def.flat) { o.behind.getContext("2d").drawImage(o.front, 0, 0); if (!def.still) { o.front.width = o.front.height = 1; o.front = null; } } return o; };
    const all = (steps) => { let s; do s = steps.next(); while (!s.done); return s.value; }, first = cut && !window.__ttFullShow ? Math.min(res, 1.5) : res;
    const from = performance.now(); for (const n of names) pics[n] = lay({ r: first, behind: all(make("behind", n, first)), front: def.front ? all(make("front", n, first)) : null });
    if (parted) { const m = canvas(""), q = 8; m.width = Math.ceil(w / q); m.height = Math.ceil(h / q); const mg = m.getContext("2d", { willReadFrequently: true }); mg.drawImage(pics[names[0]].front, 0, 0, w / q, h / q); boxes = pieces(mg.getImageData(0, 0, m.width, m.height), q); for (const n of names) trim(pics[n], first); }
    const sheet = (b, r) => { const c = canvas("gx-place__pic"); c.dataset.sharp = b ? "near" : "ground"; if (!b) { c.width = Math.round(w * r); c.height = Math.round(h * r); c.getContext("2d", { alpha: false }); } else { c.width = Math.round(b.w * r); c.height = Math.round(b.h * r); c.style.cssText = `position:absolute;inset:auto;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`; } return c; };
    /* A device that is slow to paint begins with its large sheets at 2: slow is
       twice what the place takes on a quick one, in ms, or more. */
    if (cut && performance.now() - from > (def.slow || 160)) sharp.begin(2);
    const far = () => Math.min(ground(), cut && def.soft ? def.soft : 9); shown.behind = sheet(null, far()); boxes.forEach((b, i) => { shown["front" + i] = sheet(b, ground()); });
    const quick = {}, fast = (n) => { for (const [part, c] of Object.entries(quick[n])) { const p = pics[n][part]; if (!p) continue; c.getContext("2d").drawImage(p, 0, 0, c.width, c.height); p.width = p.height = 1; pics[n][part] = null; } };
    for (const n of names) if (def.lights[n].quick) { quick[n] = cut ? {} : { behind: sheet(null, far()) }; boxes.forEach((b, i) => { quick[n]["front" + i] = sheet(b, ground()); }); shown[n] = Object.values(quick[n]); for (const c of shown[n]) { c.style.opacity = 0; c.style.visibility = "hidden"; } fast(n); }
    el.append(shown.behind); for (const n in quick) if (quick[n].behind) el.append(quick[n].behind);
    cuts.size(w, h, S); wipe(); sizeLive(); if (cut && def.wide) el.append(live, back.c); if (cut) el.append(...farLays.map((l) => l.box), mainLay.box, looseLay.box); else if (!def.still) el.append(live);
    boxes.forEach((b, i) => { el.append(shown["front" + i]); for (const n in quick) el.append(quick[n]["front" + i]); }); for (const o of overs) el.append(o);
    mixNow(); jobs.length = 0; front++;
    /* The same again at the screen's own ratio. */
    batch++; const finer = function* () { for (const n of names) { const r = ground(); if (pics[n].r >= r) { yield "whole"; continue; } const o = { r, behind: yield* make("behind", n, Math.min(r, far())), front: null }; yield; if (def.front) o.front = yield* make("front", n, r); if (parted) trim(o, r); lay(o); for (const c of Object.values(pics[n])) if (c && c.width) c.width = c.height = 1; pics[n] = o; front++; if (quick[n]) fast(n); else { mixed = ""; due = true; if (!drawn) mixNow(); } yield "whole"; } };
    /* The large sheets again, at another ratio. */
    regrind = () => { const at = (c, a, b) => { if (c.width !== Math.round(a) || c.height !== Math.round(b)) { c.width = Math.round(a); c.height = Math.round(b); mixed = ""; due = true; } }; const g = ground(); at(shown.behind, w * far(), h * far()); boxes.forEach((b, i) => at(shown["front" + i], b.w * g, b.h * g)); if (mixed === "") mixNow(); if (!sharpen && names.some((n) => pics[n].r < g)) { sharpen = finer(); if (!working) { working = true; idle(work(batch)); } } };
    sharpen = names.some((n) => pics[n].r < ground()) ? finer() : null;
    todo = []; working = true; idle(work(batch));
  }
  /* One thing in each idle moment: the first light at its sharpest, then what
     the round will want (ready), then the other lights. A step that is long
     here waits for a rest between two keys. */
  let regrind = null; const ground = () => (cut ? sharp.of("ground", w, h) : res);
  let sharpen = null, drawn = false, lastKey = -1e9, todo = [], took = 0;
  const work = (mine) => { let whole = false; return function go() {
    if (mine !== batch || !el.isConnected) return; if (!sharpen && !todo.length) return void (working = false); working = true;
    const rests = performance.now() - lastKey; if (rests < 300 && (took > 12 || rests < 40)) { setTimeout(go, 100); return; }
    const from = performance.now(); if (todo.length && (whole || !sharpen)) { aside.setTransform(S * liveRes, 0, 0, S * liveRes, 0, 0); todo.shift()(aside); } else { const s = sharpen.next(); if (s.done) sharpen = null; else if (s.value === "whole") whole = true; } took = performance.now() - from; idle(go);
  }; };
  let working = false;
  let liveRes = 1; const stamps = new Map();
  const wipe = () => { for (const v of stamps.values()) for (const s of v.slots || []) s.c.remove(); stamps.clear(); jobs.length = 0; shadeAt = -1; };
  /* The one large sheet: all that moves on a wide stage; on a small one, only
     what fills it from edge to edge (a place that says wide), at 1.5. */
  let sheetRes = 1; const sizeLive = () => { liveRes = sharp.of("near", w, h, { most: most() }); sheetRes = cut ? Math.min(res, LEAST) : liveRes; const on = cut ? def.wide : !def.still; for (const { c } of pair) { const has = on && (cut || c === live); c.width = has ? Math.round(w * sheetRes) : 1; c.height = has ? Math.round(h * sheetRes) : 1; } };
  /* The sheets, mixed from the lights as they stand. */
  function mixNow() {
    const id = names.map((n) => (amount[n] || 0).toFixed(3)).join(); if (id === mixed) return; mixed = id; tones.clear();
    for (const part of ["behind", ...boxes.map((_, i) => "front" + i)]) { const c = shown[part]; const q = c.getContext("2d"); q.globalAlpha = 1; q.clearRect(0, 0, c.width, c.height); const lay = names.filter((n, i) => !def.lights[n].quick && (i === 0 || amount[n] > 0.004)), full = lay.map((n) => (amount[n] || 0) > 0.996).lastIndexOf(true); for (const [i, n] of lay.entries()) { if (i < full) continue; q.globalAlpha = i === 0 ? 1 : amount[n]; q.globalCompositeOperation = part !== "behind" && i > full && i ? "source-atop" : "source-over"; q.drawImage(pics[n][part], 0, 0, c.width, c.height); } q.globalAlpha = 1; q.globalCompositeOperation = "source-over"; if (def.after && part === "behind") { q.save(); const z = c.width / w; q.setTransform(S * z, 0, 0, S * z, (w / 2) * z, h * z); def.after(q, k); q.restore(); } }
  }
  /* The sheet once more, when what after() paints has changed. */
  const again = () => { mixed = ""; if (w) mixNow(); };
  /* A piece of the front, in the light that shows most, for a patch that has
     something behind it. Units. */
  function frontPiece(g2, x, y, pw, ph) { let n = names[0]; for (const m of names) if ((amount[m] || 0) > 0.5) n = m; const f = pics[n].front, r = f.width / w; g2.drawImage(f, (x * S + w / 2) * r, (y * S + h) * r, pw * S * r, ph * S * r, x, y, pw, ph); }
  /* How much of a light shows, 0 to 1, reached in ms. */
  function light(name, to, ms = 900) {
    if (def && def.lights[name] && def.lights[name].quick) { if (want[name] && want[name].to === to) return; want[name] = { to }; amount[name] = 0; for (const c of shown[name] || []) { if (!c) continue; c.style.visibility = "visible"; c.style.transition = `opacity ${ms}ms linear`; void c.offsetWidth; c.style.opacity = to; if (!to) setTimeout(() => { if (want[name] && !want[name].to) c.style.visibility = "hidden"; }, ms + 60); } return; }
    if (want[name] && Math.abs(want[name].to - to) < 0.002) return;
    /* A step too small to see is taken at once, and mixed once. */
    if (Math.abs(to - (amount[name] || 0)) < 0.03 && !(want[name] && want[name].ms)) ms = 1;
    want[name] = { to, from: amount[name] || 0, at: t, ms: Math.max(1, ms) }; if (ms < 20) { amount[name] = to; tones.clear(); if (ms) due = true; else if (w) mixNow(); }
  }
  /* What has moved is owed a mix. A small shift is mixed once or twice on its
     way and once at its end, a great one (the morning) four times a second:
     mixing is the dearest thing done here. */
  let owed = false, great = -9, due = false;
  function lights() {
    for (const n in want) {
      const q = want[n]; if (!q.ms) continue; const p = Math.min(1, ((t - q.at) * 1000) / q.ms);
      amount[n] = q.from + (q.to - q.from) * p; owed = true; if (Math.abs(q.to - q.from) > 0.12) great = t; if (p >= 1) delete q.ms;
    }
    if (owed && (t < mixAt || t - mixAt > (t - great < 0.5 ? 0.22 : cut ? 1.6 : 0.8))) { owed = false; due = true; }
  }
  /* A paint in the light of the moment, for what is drawn each frame. */
  const tones = new Map();
  function k(c, far = 0) {
    const id = far ? c + far : c; let v = tones.get(id); if (v) return v;
    let q = L[names[0]].paint(c, far); for (const n of names.slice(1)) if (amount[n]) q = mix(q, L[n].paint(c, far), amount[n]);
    tones.set(id, (v = css(q))); return v;
  }
  /* A small thing drawn often, kept as a picture: once for each name
     and each sixth of the change of light, a little larger than it is shown. x, y, pw, ph is its box in units, and
     paint draws it there; ax, ay lays it somewhere else, and `steps` is how
     many changes of light it shows. soft is for a thing with no edge, or one
     that grows as it goes: how sharp to paint it, whatever its size. */
  function stamp(g2, id, x, y, pw, ph, paint, ax = x, ay = y, steps = 6, soft = 0) {
    const step = shade(steps), m = g2.cut ? g2.getTransform() : undefined; let v = stamps.get(id);
    if (!v) { if (stamps.size > 140) for (const [i, o] of stamps) if (o.at < t - 1 && !o.job) { for (const q of o.slots || []) q.c.remove(); stamps.delete(i); } stamps.set(id, (v = { c: canvas(""), name: id, mark: soft ? "wide" : "near" })); v.step = step; repaint(v, x, y, pw, ph, paint, near(g2, soft, m)); }
    else { const big = g2.cut ? near(g2, soft, m) : v.big; if ((v.step !== step || v.old || big > v.big * 1.02) && !v.job) { v.job = true; jobs.push(() => { v.job = false; v.step = shade(steps); repaint(v, x, y, pw, ph, paint, v.old ? big : Math.max(big, v.big)); }); } }
    v.at = t; put(g2, v, ax, ay, m);
  }
  /* A small thing that is never the same twice, painted anew each time; far
     is for one that is far off, painted at 1.5. */
  function fresh(g2, id, x, y, pw, ph, paint, far = false) { if (!g2.cut) { paint(g2); return; } let v = stamps.get(id); if (!v) stamps.set(id, (v = { c: canvas(""), name: id, mark: far ? "wide" : "near" })); repaint(v, x, y, pw, ph, paint, far ? Math.min(res, LEAST) / liveRes : near(g2), true); v.at = t; put(g2, v, x, y); }
  const put = (g2, v, x, y, m) => (g2.cut ? g2.cut.lay(v, x, y, m) : g2.drawImage(v.c, x, y, v.w, v.h));
  /* How large a thing is laid beside its own units: its picture is painted for
     that, in steps of a tenth, so that one that is shown large is not dull. */
  const near = (g2, soft, m = g2.getTransform()) => { if (soft) return cut ? Math.max(soft, Math.min(res, LEAST) / liveRes) : soft; if (!cut) return 1; const own = g2.cut ? S : S * liveRes; return Math.min(2.4, Math.max(0.4, 1.1 ** Math.ceil(Math.log(Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) / own) / Math.log(1.1) - 0.01))); };
  /* A round thing: dust, spray, a puff. c is a color as it stands, or with
     `lit` one that takes the light of the moment. */
  function dot(g2, c, x, y, r, lit = false) { if (r < 0.1) return; if (!g2.cut) { g2.fillStyle = lit ? k(c) : c; g2.beginPath(); g2.arc(x, y, r, 0, Math.PI * 2); g2.fill(); return; } g2.save(); g2.translate(x, y); g2.scale(r / 8, r / 8); stamp(g2, "dot" + c, -9, -9, 18, 18, (q) => { q.fillStyle = lit ? k(c) : c; q.beginPath(); q.arc(0, 0, 8, 0, Math.PI * 2); q.fill(); }, -9, -9, 6, 1); g2.restore(); }
  /* A kept picture that is out of date shows as it was until a frame that
     draws nothing has painted it again (paced). */
  const jobs = [], aside = canvas("").getContext("2d");
  /* What a round will want is made ready while it counts down, one thing in
     each idle moment: each of these draws on a canvas nobody sees. */
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 40); let batch = 0;
  function ready(list) { todo.push(...list); if (!working) { working = true; idle(work(batch)); } }
  function repaint(v, x, y, pw, ph, paint, big = 1, anew = false) { const z = S * liveRes * (cut ? big : 1.25); v.big = big; v.old = false; v.made = (v.made || 0) + 1; const a = Math.ceil(pw * z), b = Math.ceil(ph * z), q = v.g ||= v.c.getContext("2d"); if (v.c.width !== a || v.c.height !== b) { v.c.width = a; v.c.height = b; } else { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, a, b); } v.w = a / z; v.h = b / z; q.setTransform(z, 0, 0, z, -x * z, -y * z); paint(q); if (!anew) aside.drawImage(v.c, 0, 0, 1, 1); }
  /* Which step of the change of light it is, reckoned once in a frame. */
  const shades = new Map(); let shadeAt = -1;
  function shade(steps) { if (shadeAt !== t) { shadeAt = t; shades.clear(); } let v = shades.get(steps); if (v === undefined) { v = 0; for (let i = 1; i < names.length; i++) { const n = names[i]; if (!def.lights[n].quick) v = v * 7 + Math.round((amount[n] || 0) * steps); } shades.set(steps, v); } return v; }
  /* Several stamps that keep their places, laid as one: painted again when
     `state` or the light has changed. It gives back the state that shows. */
  function group(g2, id, state, x, y, pw, ph, paint) {
    const step = shade(6); let v = stamps.get(id);
    if (!v) { stamps.set(id, (v = { c: canvas(""), step, state, shows: state })); repaint(v, x, y, pw, ph, paint, near(g2)); }
    /* How large it is laid is read now, while the pen stands as the group is drawn (a cart is turned and scaled by its own unit). Read later, when the waiting repaint runs, the pen has moved on, and a group on a phone was painted a tenth too small and stayed soft. */
    else if (v.step !== step || v.state !== state || v.old) { v.step = step; v.state = state; if (!v.job) { const big = near(g2); v.job = true; jobs.push(() => { v.job = false; v.shows = v.state; repaint(v, x, y, pw, ph, paint, big); }); } }
    v.at = t; put(g2, v, x, y); return v.shows;
  }
  /* Turned by a, and drawn at x, y, sx by sy: in place of a save, a move, a
     turn, a scale, and a restore. upright(g) puts the units back. */
  const own = (g2) => (g2.cut ? 1 : g2 === liveG || g2 === back.g ? sheetRes : liveRes);
  function turned(g2, x, y, a, sx, sy = sx) { const r = own(g2), z = S * r, c = Math.cos(a) * z, q = Math.sin(a) * z; g2.setTransform(c * sx, q * sx, -q * sy, c * sy, (w / 2) * r + x * z, h * r + y * z); }
  const upright = (g2) => { const r = own(g2); g2.setTransform(S * r, 0, 0, S * r, (w / 2) * r, h * r); };
  const clear = ({ c, g } = pair[0]) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); upright(g); };
  const swap = () => { pair.reverse(); pair[0].c.style.visibility = "visible"; pair[1].c.style.visibility = "hidden"; };
  /* draw(g, t) is the picture; slow are its far things (three at most), which lie
     under it; loose is what is loose in the air, over it; and
     on a small screen `wide` is what goes on the one large sheet, in two
     halves: one in this frame and one in the next, on a canvas out of sight,
     which is shown when it is whole. */
  function frame(dt, draw, { slow: pieces = null, loose = null, wide = null } = {}) {
    if (!w) return; t += dt; drawn = dt > 0 || drawn; lights();
    if (def.still) { draw(null, t); return; }
    if (cut) {
      const on = (l, f) => { l.begin(); f(l.g, t); l.end(); };
      if (wide) { const o = pair[1]; clear(o); wide[0](o.g, t); on(mainLay, draw); half2 = () => { wide[1](o.g, t); swap(); }; if (!dt) { half2(); half2 = null; } return; }
      const from = performance.now(); on(mainLay, draw); const ms = performance.now() - from, long = ms > usual * 1.4; usual += (ms - usual) * 0.05;
      /* While the round counts down, all of it stands there. */
      if (!dt) { if (pieces) pieces.forEach((f, i) => on(farLays[i], f)); if (loose) on(looseLay, loose); return; }
      /* What is loose in the air in every second frame, and in the others one
         of the far things, so that no frame moves them all; and none where the
         near things have taken longer than they do. */
      if (long && !waited) { waited = true; return; } waited = false; skip++; if (loose && skip % 2 === 0) on(looseLay, loose); if (pieces && (skip % 2 || !loose) && (!sharp.level || skip % 4 === 1)) { const i = turn++ % pieces.length; on(farLays[i], pieces[i]); } return; }
    clear(); if (pieces && sharp.level < 2) for (const f of pieces) f(liveG, t); draw(liveG, t); if (loose) loose(liveG, t);
  }
  /* A layer over the front, for a small screen: { begin(), g, clip(), end() }. */
  function layer() { const l = cuts.layer({ over: true }); overs.push(l.box); return l; }
  let usual = 1, waited = false, skip = -1, turn = 0, half2 = null;
  /* What a slow device gives up, and has back (scenery/sharp.js). */
  function pace(dt) { if (!sharp.pace(dt)) return; if (cut && regrind) regrind(); const now = sharp.of("near", w, h, { most: most() }); if (now === liveRes) return; if (cut) { liveRes = now; for (const v of stamps.values()) v.old = true; } else { wipe(); sizeLive(); } }
  /* A small canvas over the front, for what is alive in the middle of it: its
     box in units, drawn with paint(g). */
  function patch() { const c = canvas("gx-place__patch"); c.dataset.sharp = "near"; const pg = c.getContext("2d"); c.style.display = "none"; overs.push(c); if (w) el.append(c); let was = ""; return { draw(x, y, pw, ph, paint) { const at = [x, y, pw, ph, S, w, h].join(); if (c.parentNode !== el) { el.append(c); was = ""; } if (at !== was) { was = at; c.width = Math.round(pw * S * res); c.height = Math.round(ph * S * res); c.style.cssText = `position:absolute;inset:auto;width:${pw * S}px;height:${ph * S}px;left:${x * S + w / 2}px;top:${y * S + h}px`; } pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, c.width, c.height); pg.setTransform(S * res, 0, 0, S * res, -x * S * res, -y * S * res); paint(pg); } }; }
  /* THE KEY COMES FIRST. A letter is text and is painted in the next frame.
     In that frame the picture stands still, so nothing holds the letter up,
     and it goes on in the one after. busy() asks the same of a frame with
     other work in it: a word that comes, a fruit that lands, a light mixed. A small screen may draw it in
     every second or third frame, and so does a slow machine, while the words move in all of them. */
  let held = 0, rest = false, rested = 0, clean = false, drew = false; const quiet = () => { rest = clean = true; };
  const paced = (f, often = 1) => (dt, o) => {
    held += dt; pace(dt); if (clean) { clean = false; rested++; return; }
    if (half2) { const f = half2; half2 = null; f(); rested++; return; }
    if (jobs.length && drew) { drew = false; jobs.shift()(); rested++; return; }
    const base = cut && !window.__ttFullShow ? often - 1 + (sharp.level && often < 3 ? 1 : 0) : 0;
    if (rested < (rest ? base + 1 : base)) { rested++; return; }
    if (due && rested < base + 2) { due = false; rested++; mixAt = t; mixNow(); return; }
    rest = false; rested = 0; drew = true; const d = Math.min(0.1, held); held = 0; f(d, o);
  };
  return {
    build, light, patch, layer, stamp, fresh, dot, ready, group, turned, upright, paced, again, frontPiece, key() { lastKey = performance.now(); quiet(); }, busy: quiet, k, frame, el, x: (px) => (px - w / 2) / S, y: (py) => (py - h) / S, px: (x) => x * S + w / 2, py: (y) => y * S + h,
    get lamps() { let v = L[names[0]] ? L[names[0]].lamps : 0; for (const n of names.slice(1)) if (amount[n] && L[n]) v += (L[n].lamps - v) * amount[n]; return v; },
    amount: (n) => amount[n] || 0, forget() { amount = {}; want = {}; tones.clear(); for (const n of names) for (const c of shown[n] || []) if (c && c.style && Array.isArray(shown[n])) { c.style.transition = "none"; c.style.opacity = 0; c.style.visibility = "hidden"; } if (w) mixNow(); },
    get S() { return S; }, get H() { return H; }, get half() { return half; }, get w() { return w; }, get h() { return h; }, get t() { return t; }, get res() { return res; }, reduced, get spare() { return sharp.level; }, get cut() { return cut; }, get front() { return front; },
    get scale() { return S * liveRes; }, idle, remove() { batch++; sharpen = null; el.remove(); },
  };
}

/* The boxes, in px, that hold all of a picture that is not empty: one, or two
   where a cut across it leaves less to lay. d is the picture at 1 to q. */
function pieces(d, q) {
  const W = d.width, H = d.height, rows = Array.from({ length: H }, (_, y) => { let a = W, b = -1; for (let x = 0; x < W; x++) if (d.data[(y * W + x) * 4 + 3]) { if (x < a) a = x; b = x; } return [a, b]; });
  const box = (y0, y1) => { let a = W, b = -1, c = H, e = -1; for (let y = y0; y < y1; y++) { const [p, r] = rows[y]; if (r < 0) continue; a = Math.min(a, p); b = Math.max(b, r); c = Math.min(c, y); e = y; } if (b < 0) return null; const x = Math.max(0, a - 1), y = y0 ? c : Math.max(0, c - 1); return { x: x * q, y: y * q, w: Math.min(W, b + 2) * q - x * q, h: Math.min(y1, e + 2) * q - y * q }; };
  const size = (l) => l.reduce((n, b) => n + b.w * b.h, 0); let best = [box(0, H)].filter(Boolean); for (let y = 4; y < H - 4; y += 2) { const two = [box(0, y), box(y, H)].filter(Boolean); if (size(two) < size(best) * 0.85) best = two; }
  return best;
}

/* Is the page dark? By its own ground, since a theme may be the person's. */
export function onDark() { const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [255, 255, 255]; return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] < 110; }

/* A picture of a drawing, kept at the size it is shown. draw() lays it with
   its foot at x, y, `tall` units high. */
export function keep(svg, tall) {
  const im = new Image(); let cv = null, at = 0, first = null; const v = { made: 0, name: "own" };
  /* The drawing becomes a picture in an idle moment after it has come, while
     a round is still counting down, one pose at a time and never in a burst:
     with filters in it, each takes long enough to make a slow moment, and a
     stage that finds its first moments slow begins less sharp. A pose that
     is wanted before then is made on the spot. */
  const once = () => { if (!first && im.complete && im.naturalWidth) { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); first = c; } };
  im.addEventListener("load", () => (window.requestIdleCallback ? requestIdleCallback(once, { timeout: 3000 }) : setTimeout(once, 200)), { once: true }); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return {
    get ready() { return im.complete && im.naturalWidth > 0; },
    came(f) { im.addEventListener("load", f, { once: true }); },
    draw(g, x, y, { flip = 1, turn = 0, squash = 1, scale = 0 } = {}) {
      if (!im.complete || !im.naturalWidth) return;
      const m = scale ? null : g.getTransform(), big = scale || Math.hypot(m.b, m.d) * (g.cut ? g.cut.dots : 1), px = scale ? Math.ceil(tall * big) : Math.ceil((tall * big) / 6) * 6, wide = (tall * im.naturalWidth) / im.naturalHeight;
      /* The drawing is turned into a picture once, at the size it was made
         (first), and every size a stage asks for after is made from that
         picture. A drawing with filters in it (a person's own body, with its
         rims) is slow to draw, and a stage that steps its sharpness down on
         a slow device asks for a new size at each step: drawn from the
         drawing each time, that made the device slower still. */
      if (!cv || at !== px) { at = px; once(); cv ||= document.createElement("canvas"); cv.height = px; cv.width = Math.round((px * im.naturalWidth) / im.naturalHeight); const q = cv.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(first, 0, 0, cv.width, cv.height); v.c = cv; v.w = wide; v.h = tall; v.made++; }
      g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(flip / Math.sqrt(squash), squash); if (g.cut) g.cut.lay(v, -wide / 2, -tall); else g.drawImage(cv, -wide / 2, -tall, wide, tall); g.restore();
    },
  };
}
/* A halo, from one kept picture for each color. */
const halos = new Map();
export function glow(g, x, y, r, a, c = "255,196,110") {
  const kept = g.cut ? g.cut.halos : halos; let v = kept.get(c); if (!v) { v = document.createElement("canvas"); v.width = v.height = 128; const h = v.getContext("2d"), q = h.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${c},1)`); q.addColorStop(1, `rgba(${c},0)`); h.fillStyle = q; h.fillRect(0, 0, 128, 128); if (g.cut) v = { c: v, w: 128, h: 128, made: 1, mark: "soft" }; kept.set(c, v); }
  if (g.cut) { const a0 = g.globalAlpha; g.save(); g.globalAlpha = a0 * Math.min(1, a); g.translate(x - r, y - r); g.scale(r / 64, r / 64); g.cut.lay(v, 0, 0); g.restore(); return; }
  const how = g.globalCompositeOperation, was = g.globalAlpha; g.globalCompositeOperation = "lighter"; g.globalAlpha = was * Math.min(1, a); g.drawImage(v, x - r, y - r, r * 2, r * 2); g.globalAlpha = was; g.globalCompositeOperation = how;
}
export const ease = (v, to, dt, quick) => v + (to - v) * (1 - Math.exp(-dt * quick));
export { css, mix, rgb };
