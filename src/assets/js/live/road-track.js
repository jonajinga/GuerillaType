/* The road in a live race (plans/racing.md, RC3): the painted stage of
   Typing Race (games/course/road.js), with your car on it, the land going
   by at your own speed, and every other racer on the same road, each in
   their own character. A third form of the race's track, beside the lanes
   and the strip (live/track.js), with the same calls, so the page that
   moves a track moves this one.

   One other racer is the rival from Go to the end, drawn in full: the
   first of the others, a person before a recording. The rest are still
   pictures in their true places. Nobody is swapped during a race.

   Loaded when a race starts and never with the typing page; painted in
   the countdown, one car a frame, so that the first key finds it done. A
   key is never answered here: where everyone is goes in from the page's
   frame (tick), as the track's marks do.

   createRoadTrack({ id, racers, chars, seed, reduced, onSlow }) -> the
   track's calls, and tick().
     racers  [{ n, name, mark, you, rec, pic, handle }], you first
     onSlow  called once if frames fall behind, for the page to put the
             strip in its place

   Hidden from screen readers, as the track is: the place list says who
   is where, in words. */
import { createRoad } from "../games/course/road.js";
import { LANDS } from "../games/course/lands.js";
import { figureSvgWith } from "../og/figure.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { ownFigure } from "../games/own-figure.js";
import { wornBy, bodyBy } from "../social/worn.js";
import { markNode } from "../util/racer-mark.js";

/* A frame slower than this, on average over SLOW_OVER of them, and the
   road gives way to the strip. */
const SLOW_MS = 42, SLOW_OVER = 90;

/* Another person's character, as their picture, what it wears and their
   body make it; the plain gorilla for a recording with no name, a guest,
   or a picture that is not a mark. */
async function figureFor(r) {
  let mark = {}, worn = [], body = "";
  try { const p = r.pic ? parsePicture(r.pic) || {} : {}; if (p.kind === "mark") { mark = p; worn = r.handle ? wornBy(r.handle) : []; } } catch { /* the plain gorilla */ }
  try { await loadDepotItems(worn); } catch { worn = []; }
  try { body = r.handle ? bodyBy(r.handle) : ""; } catch { body = ""; }
  return (o) => { try { const how = { ...o }; if (how.frame === true) { how.frame = body; how.dark = false; } return figureSvgWith(outfitSvgLoaded, { who: mark.who, band: mark.band, worn, ink: "#0c0f13", paper: "#f4ead6", seed: "sky", ...how }); } catch { return null; } };
}

const darkNow = () => { const t = document.documentElement.dataset.theme; return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); };
/* A car's paint, by the racer's mark, so the car and the mark in the list are one color. */
/* The marks' colors as racer-mark.css has them for a light ground: a stage is painted, so a car keeps one paint in both themes. */
const PAINT = ["#c63a2c", "#1F6FB2", "#C2491D", "#1E7F5C", "#7A4FB0", "#B8387A", "#8A6500", "#0E7C8C"];
const paintOf = (r) => PAINT[(((Math.floor(Number(r.mark) || 0)) % 8) + 8) % 8] || "#7f97ad";

export async function createRoadTrack({ id, racers, chars, seed = 0, reduced = false, onSlow = () => {} }) {
  const root = document.createElement("div");
  root.className = "race-track race-track--road";
  root.id = id;
  root.setAttribute("aria-hidden", "true");
  const host = document.createElement("div");
  host.className = "race-track__road";
  root.append(host);
  /* Who is who, in words: each racer's mark, in the color of their car, and
     their name. On a wide screen, where the lanes gave the names; a phone
     has the road alone, as it had the strip. */
  const key = document.createElement("ul");
  key.className = "race-track__key";
  for (const r of racers) { const li = document.createElement("li"); const name = document.createElement("span"); name.textContent = r.you ? "You" : r.name; li.append(markNode(r.mark), name); key.append(li); }
  root.append(key);
  const [me, ...rest] = racers;
  let who = "gorilla";
  try { who = (parsePicture((await import("../social/my-picture.js")).shownPicture()) || {}).who || who; } catch { /* the plain gorilla */ }
  const figs = await Promise.all([ownFigure(), ...rest.map(figureFor)]);
  const own = { id: "own", who, figureOf: figs[0] };
  const car = (r, i) => ({ own: { id: `seat-${r.n}`, who: (() => { try { return (parsePicture(r.pic) || {}).who || "gorilla"; } catch { return "gorilla"; } })(), figureOf: figs[i + 1] }, paint: paintOf(r) });
  const rival = rest[0], others = rest.slice(1);
  const places = Object.keys(LANDS), place = places[Math.abs(seed) % places.length] || "coast";
  const road = createRoad(host, { rival: rival ? car(rival, 0) : { id: "toad" }, others: others.map((r, i) => car(r, i + 1)), place, chars, dark: darkNow(), own, reduced, low: true });
  const share = new Map(racers.map((r) => [r.n, 0])), home = new Set();
  let live = true, ticked = false, last = 0, lastI = 0, slow = 0, frames = 0, told = false, w = 0, h = 0;
  const size = () => { const cw = host.clientWidth, ch = host.clientHeight; if (cw > 0 && ch > 0 && (cw !== w || ch !== h)) { w = cw; h = ch; road.resize(w, h, window.devicePixelRatio || 1); } };
  const where = () => ({ you: (share.get(me.n) || 0) * chars, rival: rival ? (home.has(rival.n) ? chars : (share.get(rival.n) || 0) * chars) : 0, others: others.map((r) => (home.has(r.n) ? chars : (share.get(r.n) || 0) * chars)) });
  /* Before Go: the cars are painted, one a frame, with everyone standing. */
  const prep = () => { if (!live || ticked) return; size(); if (w) { road.step(0, where()); road.draw(); } if (++frames < 240) requestAnimationFrame(prep); };
  const seen = typeof ResizeObserver === "function" ? new ResizeObserver(size) : null;
  if (seen) seen.observe(host);
  requestAnimationFrame(prep);
  return {
    el: root,
    form: "road",
    measure: size,
    move(n, s) { if (share.has(n) && !home.has(n)) share.set(n, Math.max(0, Math.min(1, s))); },
    figure() {},
    keys() {},
    typed() {},
    finish(n) {
      if (home.has(n) || !share.has(n)) return;
      const first = home.size === 0;
      home.add(n);
      if (n === me.n) { if (rival && home.has(rival.n)) road.arrive(); else road.win(first); }
      else if (rival && n === rival.n && !home.has(me.n)) road.rivalHome();
    },
    /* Once a frame, from the page's own loop. */
    tick() {
      if (!live) return;
      if (!w) size();
      if (!w) return;
      const now = performance.now(), dt = ticked ? Math.min(100, now - last) : 16;
      ticked = true; last = now;
      const at = where();
      if (!home.has(me.n) && Math.floor(at.you) > lastI) { lastI = Math.floor(at.you); road.key(lastI); }
      road.step(dt / 1000, at);
      road.draw();
      /* A device that falls behind gets the strip. */
      if (!told && !home.has(me.n)) { slow += dt; if (++frames % SLOW_OVER === 0) { if (slow / SLOW_OVER > SLOW_MS) { told = true; onSlow(); } slow = 0; } }
    },
    destroy() { live = false; if (seen) seen.disconnect(); root.remove(); },
  };
}
