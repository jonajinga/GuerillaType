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

   A SMALL SCREEN shares the work of a picture among frames, so that no frame
   has it all. A place drawn in every second frame gives its picture in two
   halves: one in each frame, on a canvas out of sight, which is shown when it
   is whole. What is far off and slow (birds, a mill, crates by the road) may
   have a sheet of its own, far, drawn a piece in each frame in the same way,
   while the player and the words' own things are drawn in all of them. shares
   says which, "halves" or "far", so that the canvases stand before a key is
   pressed.

   UNITS. The live canvas is in the engine's units: x 0 is the middle, y 0 is
   the foot of the stage and up is less than 0, S pixels to a unit. */
import { createScenery, scaleOf } from "../scenery/engine.js";
import { css, mix, rgb } from "../scenery/light.js";

const MOST = 3.4e6;   // the most pixels one picture may hold

export function createStage(box, { place, reduced = false, small = 0.8, shares = "" }) {
  const el = document.createElement("div"); el.className = "gx-place"; el.setAttribute("aria-hidden", "true"); box.prepend(el);
  const canvas = (cls) => { const c = document.createElement("canvas"); c.className = cls; return c; };
  /* Two of each: one shows, the other is being drawn. */
  const pair = () => { const both = [0, 1].map(() => { const c = canvas("gx-place__live"); return { c, g: c.getContext("2d") }; }); both[1].c.style.visibility = "hidden"; return { on: both[0], off: both[1], swap() { this.off.c.style.visibility = "visible"; this.on.c.style.visibility = "hidden"; [this.on, this.off] = [this.off, this.on]; } }; };
  const live = pair(), far = pair(); let half2 = null, piece = 0, parted2 = false, blank = true;
  let w = 0, h = 0, S = 1, res = 1, t = 0, def = null, L = {}, names = [], pics = {}, amount = {}, H = 720, half = 200;

  /* The pictures of every light are kept off the page. One canvas behind and
     one in front show them, mixed again only when the light has changed, so
     that the browser lays down three sheets a frame and not eight. A light
     marked quick (lightning) has sheets of its own, on the page only while
     it shines; on a small screen, one for the front alone, and the sky is lit
     by what the game draws. */
  let shown = {}, want = {}, mixed = "", mixAt = 0, box2 = {}, slow = 0, ease2 = 1;
  function build(nw, nh) {
    if (!nw || !nh || (nw === w && nh === h)) return; if (nw < 600 && ease2 === 1 && !window.__ttFullShow) ease2 = small;
    w = nw; h = nh; S = scaleOf(h); H = h / S; half = w / S / 2;
    res = Math.min(2, window.devicePixelRatio || 1); if (w * h * res * res > MOST) res = Math.sqrt(MOST / (w * h));
    def = place({ H, half, w, h, S }); names = Object.keys(def.lights); L = {}; pics = {}; shown = {}; mixed = ""; el.textContent = "";
    const cw = Math.round(w * res), ch = Math.round(h * res);
    const make = (part, name) => {
      const o = def.lights[name], c = canvas("gx-place__pic"); c.width = cw; c.height = ch;
      const land = createScenery({ seed: def.seed, moon: def.moon, heaven: def.heaven, planes: def[part].map((p) => ({ ...p, dark: true })), falls: false, hours: { [o.hour]: o }, foot: 40 }, { w, h, dpr: res, hour: o.hour, season: o.season || "summer", weather: "clear", reduced: true });
      const cg = c.getContext("2d");
      if (part === "behind") { const s = canvas(""); s.width = cw; s.height = ch; const sg = s.getContext("2d"); sg.setTransform(res, 0, 0, res, 0, 0); land.sky(sg); const f = canvas(""); f.width = cw; f.height = ch; land.draw(f.getContext("2d"), 3, 0, { under: [s, s] }); cg.drawImage(s, 0, 0); cg.drawImage(f, 0, 0); L[name] = land.L; }
      else land.draw(cg, 3, 0, {});
      return c;
    };
    for (const n of names) { pics[n] = { behind: make("behind", n), front: def.front ? make("front", n) : null }; if (def.flat) { pics[n].behind.getContext("2d").drawImage(pics[n].front, 0, 0); if (!def.still) pics[n].front = null; } }
    /* The part of the front that has anything in it, so no empty sheet is laid. */
    const parted = def.front && !def.flat;
    if (parted) { const q = 8, m = canvas(""); m.width = Math.ceil(cw / q); m.height = Math.ceil(ch / q); const mg = m.getContext("2d", { willReadFrequently: true }); mg.drawImage(pics[names[0]].front, 0, 0, m.width, m.height); const d = mg.getImageData(0, 0, m.width, m.height).data; let x0 = m.width, x1 = 0, y0 = m.height, y1 = 0; for (let i = 3, j = 0; i < d.length; i += 4, j++) if (d[i] > 2) { const x = j % m.width, y = (j / m.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } x0 = Math.max(0, x0 - 1) * q; y0 = Math.max(0, y0 - 1) * q; box2 = { x: x0, y: y0, w: Math.min(cw, (x1 + 2) * q) - x0, h: Math.min(ch, (y1 + 2) * q) - y0 }; }
    const sheet = (part) => { const c = canvas("gx-place__pic"); if (part === "behind") { c.width = cw; c.height = ch; c.getContext("2d", { alpha: false }); } else { c.width = box2.w; c.height = box2.h; c.style.cssText = `position:absolute;inset:auto;left:${box2.x / res}px;top:${box2.y / res}px;width:${box2.w / res}px;height:${box2.h / res}px`; } return c; };
    shown.behind = sheet("behind"); if (parted) shown.front = sheet("front");
    for (const n of names) if (def.lights[n].quick) { shown[n] = [sheet("behind"), parted && sheet("front")].filter(Boolean); if (w < 600 && shown[n].length > 1) shown[n] = [null, shown[n][1]]; shown[n].forEach((c, i) => { if (!c) return; c.getContext("2d").drawImage(i ? pics[n].front : pics[n].behind, i ? -box2.x : 0, i ? -box2.y : 0); c.style.opacity = 0; c.style.visibility = "hidden"; }); }
    sizeLive(); el.append(shown.behind); for (const n of names) if (shown[n] && shown[n][0]) el.append(shown[n][0]); if (!def.still) { parted2 = w < 600 && !window.__ttFullShow; el.append(live.on.c); if (parted2) for (const o of shares === "far" ? [far.on, far.off] : shares === "halves" ? [live.off] : []) { clear(o).fillRect(0, 0, 0.1, 0.1); clear(o); } } if (shown.front) el.append(shown.front); for (const n of names) if (shown[n] && shown[n][1]) el.append(shown[n][1]);
    mixNow(); tones.clear(); stamps.clear(); jobs.length = 0; shadeAt = -1;
  }
  let liveRes = 1, made = -1; const stamps = new Map(); const sizeLive = () => { liveRes = res * ease2; half2 = null; piece = 0; blank = true; for (const { c } of [live.on, live.off, far.on, far.off]) { c.width = c === live.on.c ? Math.round(w * liveRes) : 1; c.height = c === live.on.c ? Math.round(h * liveRes) : 1; } stamps.clear(); jobs.length = 0; shadeAt = -1; };
  /* The sheets, mixed from the lights as they stand. */
  function mixNow() {
    const id = names.map((n) => (amount[n] || 0).toFixed(3)).join(); if (id === mixed) return; mixed = id; tones.clear();
    for (const part of ["behind", "front"]) { const c = shown[part]; if (!c) continue; const q = c.getContext("2d"), dx = part === "front" ? -box2.x : 0, dy = part === "front" ? -box2.y : 0; q.globalAlpha = 1; q.clearRect(0, 0, c.width, c.height); const lay = names.filter((n, i) => !def.lights[n].quick && (i === 0 || amount[n] > 0.004)), full = lay.map((n) => (amount[n] || 0) > 0.996).lastIndexOf(true); for (const [i, n] of lay.entries()) { if (i < full) continue; q.globalAlpha = i === 0 ? 1 : amount[n]; q.globalCompositeOperation = part === "front" && i > full && i ? "source-atop" : "source-over"; q.drawImage(pics[n][part], dx, dy); } q.globalAlpha = 1; q.globalCompositeOperation = "source-over"; if (def.after && part === "behind") { q.save(); q.setTransform(S * res, 0, 0, S * res, (w / 2) * res, h * res); def.after(q, k); q.restore(); } }
  }
  /* The sheet once more, when what after() paints has changed. */
  const again = () => { mixed = ""; if (w) mixNow(); };
  /* A piece of the front, in the light that shows most, for a patch that has
     something behind it. Units. */
  function frontPiece(g2, x, y, pw, ph) { let n = names[0]; for (const m of names) if ((amount[m] || 0) > 0.5) n = m; g2.drawImage(pics[n].front, x * S * res + (w / 2) * res, y * S * res + h * res, pw * S * res, ph * S * res, x, y, pw, ph); }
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
    if (owed && (t < mixAt || t - mixAt > (t - great < 0.5 ? 0.22 : 0.8))) { owed = false; due = true; }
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
     many changes of light it shows. */
  function stamp(g2, id, x, y, pw, ph, paint, ax = x, ay = y, steps = 6) {
    const step = shade(steps); let v = stamps.get(id);
    if (!v) { if (stamps.size > 90) stamps.clear(); stamps.set(id, (v = { c: document.createElement("canvas") })); v.step = step; made = t; repaint(v, x, y, pw, ph, paint); }
    else if (v.step !== step) { v.step = step; jobs.push(() => repaint(v, x, y, pw, ph, paint)); }
    g2.drawImage(v.c, ax, ay, v.w, v.h);
  }
  /* A kept picture that is out of date shows as it was until a frame that
     draws nothing has painted it again (paced). */
  const jobs = [], aside = canvas("").getContext("2d");
  /* What a round will want is made ready while it counts down, one thing in
     each idle moment: each of these draws on a canvas nobody sees. */
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 40); let batch = 0;
  function ready(list) { const mine = ++batch, next = () => { const f = list.shift(); if (!f || mine !== batch || !w || !el.isConnected) return; aside.setTransform(S * liveRes, 0, 0, S * liveRes, 0, 0); f(aside); idle(next); }; idle(next); }
  function repaint(v, x, y, pw, ph, paint) { const z = S * liveRes * 1.25, a = Math.ceil(pw * z), b = Math.ceil(ph * z), q = v.g ||= v.c.getContext("2d"); if (v.c.width !== a || v.c.height !== b) { v.c.width = a; v.c.height = b; } else { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, a, b); } v.w = a / z; v.h = b / z; q.setTransform(z, 0, 0, z, -x * z, -y * z); paint(q); aside.drawImage(v.c, 0, 0, 1, 1); }
  /* Which step of the change of light it is, reckoned once in a frame. */
  const shades = new Map(); let shadeAt = -1;
  function shade(steps) { if (shadeAt !== t) { shadeAt = t; shades.clear(); } let v = shades.get(steps); if (v === undefined) { v = 0; for (let i = 1; i < names.length; i++) { const n = names[i]; if (!def.lights[n].quick) v = v * 7 + Math.round((amount[n] || 0) * steps); } shades.set(steps, v); } return v; }
  /* Several stamps that keep their places, laid as one: painted again when
     `state` or the light has changed. It gives back the state that shows. */
  function group(g2, id, state, x, y, pw, ph, paint) {
    const step = shade(6); let v = stamps.get(id);
    if (!v) { stamps.set(id, (v = { c: document.createElement("canvas"), step, state, shows: state })); repaint(v, x, y, pw, ph, paint); }
    else if (v.step !== step || v.state !== state) { v.step = step; v.state = state; if (!v.job) { v.job = true; jobs.push(() => { v.job = false; v.shows = v.state; repaint(v, x, y, pw, ph, paint); }); } }
    g2.drawImage(v.c, x, y, v.w, v.h); return v.shows;
  }
  /* Turned by a, and drawn at x, y, sx by sy: in place of a save, a move, a
     turn, a scale, and a restore. upright(g) puts the units back. */
  function turned(g2, x, y, a, sx, sy = sx) { const z = S * liveRes, c = Math.cos(a) * z, q = Math.sin(a) * z; g2.setTransform(c * sx, q * sx, -q * sy, c * sy, (w / 2) * liveRes + x * z, h * liveRes + y * z); }
  const upright = (g2) => g2.setTransform(S * liveRes, 0, 0, S * liveRes, (w / 2) * liveRes, h * liveRes);
  const clear = ({ c, g }) => { if (c.width !== live.on.c.width) { c.width = live.on.c.width; c.height = live.on.c.height; } if (c.parentNode !== el) (c === live.off.c ? live.on.c.after(c) : live.on.c.before(c)); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(S * liveRes, 0, 0, S * liveRes, (w / 2) * liveRes, h * liveRes); return g; };
  /* draw(g, t) is the picture, or its first half where there is a second.
     slow are the pieces of the far sheet, which lies under it. */
  function frame(dt, draw, { second = null, slow: pieces = null } = {}) {
    if (!w) return; t += dt; lights();
    /* A machine that cannot keep up draws what moves a little softer, once,
       and then once more. */
    /* window.__ttFullShow holds everything at its fullest, for counting flashes:
       a machine slowed by the count must not show a calmer picture. */
    if (window.__ttFullShow) slow = 0; else slow = dt > (ease2 < 0.8 ? 0.05 : 0.024) ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 12 && ease2 > 0.6 && res > 1) { slow = 0; ease2 *= 0.75; sizeLive(); }
    if (def.still) { draw(null, t); return; }
    /* All at once on a wide stage, and where nothing is shown yet. */
    if (!parted2 || blank) { blank = false; if (pieces) { const g = clear(parted2 ? far.on : live.on); for (const f of pieces) f(g, t); if (!parted2) { draw(g, t); return; } } const g = clear(live.on); draw(g, t); if (second) second(g, t); return; }
    if (second) { draw(clear(live.off), t); half2 = second; return; }
    draw(clear(live.on), t);
    /* A frame that has made a stamp has done enough. */
    if (pieces && made !== t) { if (!piece) clear(far.off); pieces[piece](far.off.g, t); if (++piece >= pieces.length) { piece = 0; far.swap(); } }
  }
  /* A small canvas over the front, for what is alive in the middle of it: its
     box in units, drawn with paint(g). */
  function patch() { const c = canvas("gx-place__patch"), pg = c.getContext("2d"); el.append(c); let was = ""; return { draw(x, y, pw, ph, paint) { const at = [x, y, pw, ph, S, w, h].join(); if (c.parentNode !== el) { el.append(c); was = ""; } if (at !== was) { was = at; c.width = Math.round(pw * S * res); c.height = Math.round(ph * S * res); c.style.cssText = `position:absolute;inset:auto;width:${pw * S}px;height:${ph * S}px;left:${x * S + w / 2}px;top:${y * S + h}px`; } pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, c.width, c.height); pg.setTransform(S * res, 0, 0, S * res, -x * S * res, -y * S * res); paint(pg); } }; }
  /* THE KEY COMES FIRST. A letter is text and is painted in the next frame.
     In that frame the picture stands still, so nothing holds the letter up,
     and it goes on in the one after. busy() asks the same of a frame with
     other work in it: a word that comes, a fruit that lands, a light mixed. A small screen may draw it in
     every second or third frame, and so does a slow machine, while the words move in all of them. */
  let held = 0, rest = false, rested = 0, clean = false, drew = false; const quiet = () => { rest = clean = true; };
  const paced = (f, often = 1) => (dt, o) => {
    held += dt; if (clean) { clean = false; rested++; return; }
    if (half2) { half2(live.off.g, t); half2 = null; live.swap(); rested++; return; }
    if (jobs.length && drew) { drew = false; jobs.shift()(); rested++; return; }
    const every = w < 600 && !window.__ttFullShow ? often : 1, base = ease2 < 0.8 && !reduced ? Math.max(1, every - 1) : every - 1;
    if (rested < (rest ? base + 1 : base)) { rested++; return; }
    if (due && rested < base + 2) { due = false; rested++; mixAt = t; mixNow(); return; }
    rest = false; rested = 0; drew = true; const d = Math.min(0.1, held); held = 0; f(d, o);
  };
  return {
    build, light, patch, stamp, ready, group, turned, upright, paced, again, frontPiece, key: quiet, busy: quiet, k, frame, el, x: (px) => (px - w / 2) / S, y: (py) => (py - h) / S, px: (x) => x * S + w / 2, py: (y) => y * S + h,
    get lamps() { let v = L[names[0]] ? L[names[0]].lamps : 0; for (const n of names.slice(1)) if (amount[n] && L[n]) v += (L[n].lamps - v) * amount[n]; return v; },
    amount: (n) => amount[n] || 0, forget() { amount = {}; want = {}; tones.clear(); for (const n of names) for (const c of shown[n] || []) if (c && c.style && Array.isArray(shown[n])) { c.style.transition = "none"; c.style.opacity = 0; c.style.visibility = "hidden"; } if (w) mixNow(); },
    get S() { return S; }, get H() { return H; }, get half() { return half; }, get w() { return w; }, get h() { return h; }, get t() { return t; }, get res() { return res; }, reduced, get spare() { return ease2 < 1 ? 1 : 0; },
    get scale() { return S * liveRes; }, idle, remove() { el.remove(); },
  };
}

/* Is the page dark? By its own ground, since a theme may be the person's. */
export function onDark() { const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [255, 255, 255]; return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] < 110; }

/* A picture of a drawing, kept at the size it is shown. draw() lays it with
   its foot at x, y, `tall` units high. */
export function keep(svg, tall) {
  const im = new Image(); let cv = null, at = 0; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return {
    get ready() { return im.complete && im.naturalWidth > 0; },
    came(f) { im.addEventListener("load", f, { once: true }); },
    draw(g, x, y, { flip = 1, turn = 0, squash = 1, scale = 0 } = {}) {
      if (!im.complete || !im.naturalWidth) return;
      const m = scale ? null : g.getTransform(), px = Math.ceil((tall * (scale || Math.hypot(m.b, m.d))) / 6) * 6, wide = (tall * im.naturalWidth) / im.naturalHeight;
      if (!cv || at !== px) { at = px; cv = document.createElement("canvas"); cv.height = px; cv.width = Math.round((px * im.naturalWidth) / im.naturalHeight); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); }
      g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(flip / Math.sqrt(squash), squash); g.drawImage(cv, -wide / 2, -tall, wide, tall); g.restore();
    },
  };
}
/* A halo, from one kept picture for each color. */
const halos = new Map();
export function glow(g, x, y, r, a, c = "255,196,110") {
  let v = halos.get(c); if (!v) { v = document.createElement("canvas"); v.width = v.height = 128; const h = v.getContext("2d"), q = h.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${c},1)`); q.addColorStop(1, `rgba(${c},0)`); h.fillStyle = q; h.fillRect(0, 0, 128, 128); halos.set(c, v); }
  const how = g.globalCompositeOperation, was = g.globalAlpha; g.globalCompositeOperation = "lighter"; g.globalAlpha = was * Math.min(1, a); g.drawImage(v, x - r, y - r, r * 2, r * 2); g.globalAlpha = was; g.globalCompositeOperation = how;
}
export const ease = (v, to, dt, quick) => v + (to - v) * (1 - Math.exp(-dt * quick));
export { css, mix, rgb };
