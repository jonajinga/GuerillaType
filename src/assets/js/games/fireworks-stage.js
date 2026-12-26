/* The stage the shells play on. Four pictures, back to front:

     back    the sky, its stars, moon, and clouds, painted once for each size
     air     the shells, drawn by the shared engine (fx/shell-sky.js)
     front   the place, in planes, lit by what is open (games/scenery/)
     low     what burns on the ground, laid into the front between the houses
             and the crowd

   The water shows the air and the houses upside down. By day a burst gives
   no light, and is smoke and ink.

   A place may change under the show (move): the old picture fades from over
   the new.

   HOW SHARP. As sharp as the screen (scenery/sharp.js). One that falls behind
   gives it up a step at a time, never under 1.5, and has it back. The finery
   goes by a quicker rule of its own (step). A device that is not a quick one
   begins at the last step, where the shells and the ground take turns, a frame
   each, and only the frame that answers a key is never left out.

   LESS MOTION. Nothing flies: a shell is one still picture of itself, held
   and then let fade. */

import { createShellSky } from "../fx/shell-sky.js";
import { NIGHT_COLORS, DAY_COLORS } from "./fireworks-shells.js";
import { createScenery } from "./scenery/engine.js";
import { createSharp, quick, LEAST } from "./scenery/sharp.js";

/* `place` is a place's own drawing (scenery/places/), which the caller
   fetches, so that only the chosen one is ever loaded. */
/* How light the last stage had to be, so that the next round on the same
   machine begins there and is not slow while it finds out. */
let lightest = 0;
/* What the shells, their sound, and the ground may have of a frame together
   on a slow machine, in ms. The ground has what the others leave. */
const ROOM = 2.5;

export function createStage(box, { place, hour = "night", season = "summer", weather = "clear", reduced = false, people = null } = {}) {
  const make = (inPage = true) => { const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); if (inPage) { c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; box.append(c); } return c; };
  const back = make(), air = make(), low = make(false); back.dataset.sharp = "ground"; air.dataset.sharp = "near"; let lastN = 0, lastM = 0, keyed = false, front = make(), spareFront = null, piece = null, name = "", left = 0; const took = {};
  let w = 0, h = 0, u = 400, dpr = 1, fine = 1, t = 0, sky = null, ground = null, land = null, glows = [], boards = [], swell = null, dim = 0, slow = 0, turn = 0, since = 0, wait = 0, share = 1, busyLow = false, sent = false, held = false, look = { place, hour, season, weather };
  /* A gate counts flashes in the last state too: window.__ttFullShow = "slow". */
  const sharp = createSharp(), bent = () => window.__ttFullShow === "slow", lean = () => bent() || sharp.level === sharp.last;
  const of = (part, cw, ch) => (bent() ? Math.min(window.devicePixelRatio || 1, LEAST) : sharp.of(part, cw, ch));
  let screen = 0, beat = 0, fresh = true;
  /* The least finery this stage gives up, whichever engine is made next: a line
     of text that goes away makes them anew. */
  let least = 0;
  /* Asked three times, since a slow device has quick moments. */
  const isQuick = () => quick() && quick() && quick();
  if (bent() || (!window.__ttFullShow && !isQuick())) { sharp.begin(sharp.last); least = bent() ? 3 : 1; }
  front.dataset.sharp = "near";
  const seed = Math.floor(Math.random() * 2 ** 31), day = () => look.hour === "day" || look.hour === "dawn";
  const engine = (canvas) => { const s = createShellSky(canvas, { ground: day() ? [214, 226, 236] : [12, 18, 32], palette: day() ? DAY_COLORS : NIGHT_COLORS, u, keep: false, seed, shared: true, pull: look.place.pull ?? 1, ratio: (cw, ch) => of("near", cw, ch) }); s.resize(w, h); s.ease(Math.max(least, lightest)); return s; };

  function resize(nw, nh) {
    if (!nw || !nh) return;
    /* The same size again, as a round begins: nothing to make anew. */
    if (sky && nw === w && nh === h && screen === window.devicePixelRatio) return; screen = window.devicePixelRatio;
    const was = u, had = !!sky; w = nw; h = nh; u = Math.max(260, Math.min(760, Math.min(w * 1.05, h))); dpr = of(lean() ? "near" : "", w, h);
    piece = null; if (spareFront) { spareFront.remove(); spareFront = null; }
    fine = Math.min(dpr, of("ground", w, h)); back.width = Math.round(w * dpr); back.height = Math.round(h * dpr);
    /* A line of text that goes away makes the stage a little taller: what is
       in the air stays there. */
    if (had && Math.abs(u / was - 1) < 0.25) { sky.resize(w, h); ground.resize(w, h); } else { glows = []; sky = engine(air); ground = engine(low); }
    low.style.width = low.style.height = "";
    build();
  }
  function build() {
    land = createScenery(look.place, { w, h, dpr, hour: look.hour, season: look.season, weather: look.weather, reduced, people });
    land.crowd(share);
    const b = back.getContext("2d"); b.setTransform(dpr, 0, 0, dpr, 0, 0); land.sky(b);
    paint(0);
  }
  /* Snow gives back most of the light that falls on it, so it is lit less,
     or it would flash with the shells. */
  const pale = () => (((look.place.always || {}).season || look.season) === "winter" ? 0.6 : 1);
  const look3 = () => ({ glows, u, under: sky.spare > 1 || !shone ? [back] : [back, shone], low: busyLow ? low : null, boards, dim, sharp: fine });
  const paint = (dt) => { piece = null; const cw = Math.round(w * fine), ch = Math.round(h * fine); if (front.width !== cw || front.height !== ch) { front.width = cw; front.height = ch; } land.draw(front.getContext("2d"), t, dt, look3()); };
  /* What the water shows of the shells: the picture that is on the screen, at
     half its size, taken before the next is drawn over it. To read a canvas in
     the frame that draws it makes the browser stop and finish it first, which
     held the page for 12 to 40 ms on a slow machine. */
  let shone = null;
  function reflect() {
    if (sky.spare > 1 || !look.place.planes.some((v) => v.water)) { shone = null; return; }
    if (sky.spare && piece && name !== "mirror") return;
    const cw = Math.max(1, Math.round(w / 2)), ch = Math.max(1, Math.round(h / 2)); if (!shone) shone = make(false); if (shone.width !== cw || shone.height !== ch) { shone.width = cw; shone.height = ch; }
    const c = shone.getContext("2d"); c.globalCompositeOperation = "copy"; c.drawImage(air, 0, 0, cw, ch); if (busyLow) { c.globalCompositeOperation = day() ? "destination-over" : "lighter"; c.drawImage(low, 0, 0, cw, ch); }
  }
  /* On a machine that is slow the ground is drawn out of sight, a piece in
     each frame, and shown whole when it is done: its lamps and people can
     wait a little, a rocket and a key cannot. */
  function paintSome(dt, ms) {
    if (!piece) {
      if (!spareFront) { spareFront = make(); spareFront.dataset.sharp = "near"; front.before(spareFront); spareFront.style.visibility = "hidden"; }
      /* Less sharp from here on: the next picture is smaller, and the place is
         not made again for it, which would hold up a key. */
      const cw = Math.round(w * fine), ch = Math.round(h * fine); if (spareFront.width !== cw || spareFront.height !== ch) { spareFront.width = cw; spareFront.height = ch; }
      name = ""; piece = land.parts(spareFront.getContext("2d"), t, dt, look3());
    }
    /* A piece that would run past the time is left for a frame with more
       room, and after three frames it is drawn whatever it takes. */
    const from = performance.now(); let now = from, over = false;
    while (!over && (left > 0 || now - from + (took[name] || 0) < ms)) { const was = now, next = piece.next(); now = performance.now(); took[name] = Math.max(now - was, (took[name] || 0) * 0.9); name = next.value; over = next.done; left = 0; }
    if (!over) { if (now === from) left++; return false; }
    piece = null; [front, spareFront] = [spareFront, front]; front.style.visibility = ""; spareFront.style.visibility = "hidden"; return true;
  }

  /* Another place, hour, season, or weather. */
  function move(next) {
    const night = day(); look = { ...look, ...next };
    const old = make(); old.width = front.width; old.height = front.height; const o = old.getContext("2d"); o.drawImage(back, 0, 0); o.drawImage(front, 0, 0);
    if (night !== day() || next.place) { sky = engine(air); ground = engine(low); }
    build();
    if (reduced) { old.remove(); return; }
    old.style.transition = "opacity 1.4s ease"; requestAnimationFrame(() => requestAnimationFrame(() => { old.style.opacity = "0"; })); setTimeout(() => old.remove(), 1500);
  }

  /* The sheets at what the device can carry now. */
  function fit() { fine = Math.min(dpr, of("ground", w, h)); sky.resize(w, h); ground.resize(w, h); low.style.width = low.style.height = ""; fresh = true; }
  /* Frames that take over 14 ms, or come late, give up some finery: first
     the glow, then sharpness, then spare shells and half the sparks. A gap
     of a quarter second or more is a pause and says nothing. */
  let before = 0;
  /* `draw` false: time passes and nothing is drawn, for a frame that holds
     more than one step. `spent`: the milliseconds that something else has
     had of this frame, which the ground then goes without. */
  function step(dt, draw = true, spent = 0) {
    t += dt; since += dt; if (!sky || !draw) return 0;
    /* The frame after a key is the letter's: on a device that has given
       something up, the sky waits for it, a rocket just sent up too. */
    const letter = keyed && sky.spare > 1 && (!window.__ttFullShow || bent()); keyed = false;
    if (!letter) reflect();
    /* Before anything is painted, never after: easing empties the canvas, and
       an empty frame in the middle of a show is a flash of the whole sky. */
    /* A gate that counts flashes wants the whole show, however slowly it is
       drawn (scripts/check-fireworks-flash.mjs). */
    if (window.__ttFullShow) slow = 0;
    const from = performance.now(), gap = before ? from - before : 0; before = from;
    if (gap < 250 && sharp.pace(gap / 1000)) fit(); else if (letter) return lastN + lastM;
    if (slow > 24 && sky.spare < 3) { slow = 0; lightest = sky.spare + 1; sky.ease(lightest); ground.ease(lightest); least = Math.max(least, lightest); if (lightest > 1 && !lean()) { sharp.begin(sharp.last); fit(); } }
    /* On a slow device every second frame is the ground's own, unless a rocket
       has just been sent up. */
    const rests = lean() && !fresh && !sent && (beat = 1 - beat), t0 = performance.now(); if (!rests) { lastN = sky.draw(t); lastM = ground.draw(t); fresh = false; }
    const n = lastN, m = lastM; busyLow = m > 0;
    /* The town turns its lamps down as the sky fills: by the finale's own
       measure, or by how much is in the air. */
    let want = Math.min(0.3, n * 0.018); if (swell) { const q = t - swell.t0; want = 0; for (let i = 1; i < swell.at.length; i++) { const [a, x] = swell.at[i - 1], [b, y] = swell.at[i]; if (q >= a && q <= b) want = x + ((y - x) * (q - a)) / (b - a || 1); } if (q > swell.at[swell.at.length - 1][0]) swell = null; }
    dim += (want - dim) * Math.min(1, dt * 1.6);
    glows = glows.filter((b) => t - b.at < (b.lasts || 1.9)); boards = boards.filter((b) => t - b.t < b.lasts);
    const alone = lean() ? !rests : sent && !held; sent = false; held = alone;
    if (bent()) { if (turn++ % 12 === 0) { paint(since); since = 0; } }
    else if (!sky.spare) { paint(since); since = 0; }
    /* The frame that sends a rocket up is the answer to a key, and carries
       nothing else; but never two of them running. */
    else if (alone) { /* the ground waits a frame */ }
    else if (piece || turn++ % (lean() ? [1, 1, 1, 5] : [1, 2, 1, 10])[sky.spare] === 0) { if (!piece) { wait = since; since = 0; } paintSome(wait, (lean() ? ROOM + 1.5 : sky.spare > 2 ? ROOM - 1 : ROOM) - spent - (performance.now() - t0)); }
    const end = performance.now();
    if (gap < 250) slow = end - t0 > 14 || gap > 26 ? slow + (gap > 40 ? 3 : 1) : Math.max(0, slow - 1);
    return n + m;
  }
  const colorOf = (c) => (day() ? DAY_COLORS : NIGHT_COLORS)[c] || NIGHT_COLORS[0];
  function send(events) {
    sent = true;
    for (const e of events) {
      const long = look.place.long || 1, v = { ...e, t: e.t + t, ...(e.kind === "shell" && !e.holds ? { life: e.life * long } : null) };
      if (e.kind === "board") { boards.push(v); continue; }
      (e.low ? ground : sky).add(v);
      if (e.kind === "shell" && e.r > 20) glows.push({ at: v.t + e.lift, x: e.x, y: e.y, r: e.r, rgb: colorOf(e.c1), k: (e.glow ? 0.95 : 0.4) * (e.soft || 1) * pale() });
      else if (e.low && e.kind === "spray" && e.list.length > 250) {
        /* A fire on the ground lights what is round it while it burns. */
        let x = 0, y = 0; const n = e.list.length / 9; for (let i = 0; i < e.list.length; i += 9) { x += e.list[i]; y += e.list[i + 1]; }
        for (const s of e.wide ? [0.22, 0.5, 0.78] : [x / n / w]) glows.push({ at: v.t, x: s * w, y: y / n - u * 0.12, r: u * 0.05, rgb: colorOf(e.c1), k: (e.wide ? 0.34 : 0.5) * pale(), lasts: e.lasts || 1.6 });
      }
    }
  }
  /* With less motion: the events as they stand half a second after the last
     of them opens, held, then faded. One picture takes the place of another
     at once, and quick hands would have several in a second, which flashes:
     so a picture stands for 0.7 s, and what comes sooner is in the next one. */
  let hush = 0, next = 0, waiting = [], put = -9, pictures = 0;
  function still(events, hold = 2200) {
    const early = put + 0.7 - t;
    if (early > 0) { waiting.push(...events); if (!next) next = setTimeout(() => { put = -9; next = 0; still(waiting.splice(0), hold); }, early * 1000); return; }
    clearTimeout(hush); put = t; pictures++;
    air.style.transition = "none"; air.style.opacity = "1";
    const a = engine(air), b = engine(low); let at = 0;
    boards = events.filter((e) => e.kind === "board").map((e) => ({ ...e, t: t - 1 }));
    for (const e of events) { if (e.kind === "board") continue; (e.low ? b : a).add({ ...e, smoke: false }); at = Math.max(at, e.kind === "spray" ? e.t + Math.min(1.2, (e.lasts || 1.1) * 0.6) : e.t + (e.lift || 0.5) + (e.kind === "constellation" ? 2 : 0.5)); }
    a.draw(at); busyLow = b.draw(at) > 0; glows = events.filter((e) => e.kind === "shell" && e.r > 20).slice(0, 1).map((e) => ({ at: t - 0.3, x: e.x, y: e.y, r: e.r, rgb: colorOf(e.c1), k: 0.9 }));
    reflect(); paint(0);
    hush = setTimeout(() => { air.style.transition = "opacity .8s linear"; air.style.opacity = "0"; glows = []; boards = []; busyLow = false; paint(0); }, hold);
  }
  function clear() { clearTimeout(hush); clearTimeout(next); next = 0; waiting = []; air.style.opacity = "1"; glows = []; boards = []; swell = null; busyLow = false; sky = engine(air); ground = engine(low); }
  /* THE FIRST ROCKET IS NOT THE FIRST TIME. A browser puts off painting what
     it has not been asked to show: the houses as a burst lights them, the
     soft round lights of the shells. All of it would fall on the key that
     sends the first shell. So it is asked for before the round: a light too
     faint to see on the place, and one shell of each color off the stage. */
  function warm() {
    const at = t + 0.02;
    glows.push({ at, x: w / 2, y: h * 0.4, r: u * 0.3, rgb: [255, 255, 255], k: 0.02, lasts: 1.6 });
    NIGHT_COLORS.forEach((_, i) => sky.add({ kind: "shell", t: at, lift: 0.05, from: -4 * w, x: -4 * w, y: h / 2, r: u * 0.2, shape: "plain", c1: i, c2: 4, life: 0.5, glow: true, heart: 0.8 }));
  }
  resize(box.clientWidth, box.clientHeight);
  /* One hiccup is not a slow machine: the round after next tries a step more. */
  lightest = Math.max(0, lightest - 1);
  return {
    resize, step, send, warm, keyed() { keyed = true; }, swell(at) { swell = { t0: t, at }; }, still, clear, move, forget: (e, age) => sky.forget(e, age), release(outward) { if (sky) sky.release(t, outward); }, crowd(n) { share = n / 100; if (land) land.crowd(share); }, cheer(s) { if (land) land.cheer(s); },
    remove() { clearTimeout(hush); clearTimeout(next); for (const c of [back, air, front, spareFront]) if (c) c.remove(); },
    get now() { return t; }, get pictures() { return { put: pictures, waiting: waiting.length }; }, get size() { return { w, h, u, foot: land ? land.foot : h, at: land ? land.at : null }; }, get look() { return look; }, get people() { return land ? land.people : 0; }, reduced, get spare() { return sky.spare; },
  };
}
