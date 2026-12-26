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

   createRoadTrack({ shell, racers, chars, seed, reduced, onSlow }) -> the
   track's calls, and tick().
     racers  [{ n, name, mark, you, rec, pic, handle }], you first
     onSlow  called once if frames fall behind, for the page to put the
             strip in its place

   Hidden from screen readers, as the track is: the place list says who
   is where, in words.

   Its sounds are Typing Race's own (games/course/tunes.js), under the
   games' switch and volume: a note for each right key, the engine by
   your own speed, and a few bars at your line. Nothing sounds before
   your first key, and every call is made from the frame, never from a
   key. `prefs` are the person's own (games/sounds.js reads them); sound(v)
   turns it, and loud says whether it is on. */
import { createRoad } from "../games/course/road.js";
import { LANDS } from "../games/course/lands.js";
import { figureSvgWith } from "../og/figure.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { ownFigure } from "../games/own-figure.js";
import { wornBy, bodyBy } from "../social/worn.js";
import { createTunes } from "../games/course/tunes.js";
import { gameSoundPrefs, GAME_VOLUME } from "../games/sounds.js";

/* One maker of sound for every race of a visit. */
let tunes = null;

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
/* A car's paint, by its racer's mark: your own red, then the hue of each
   mark (racer-mark.css), a stage being painted and so one paint in both
   themes. The shades are chosen so that every pair of the eight stands
   apart to a person who does not tell red from green as to one who does:
   the nearest two are as far apart as any two were before (measured in
   CIE Lab, as seen plainly and with either kind of red-green blindness;
   the rust beside your red, and the blue beside the purple, were not). */
export const YOU_PAINT = "#c63a2c";
const PAINT = [YOU_PAINT, "#1F6FB2", "#E9A21B", "#2E9E6B", "#3A2470", "#E88BB5", "#3E2C0A", "#0A4F59"];
const paintOf = (r) => PAINT[(((Math.floor(Number(r.mark) || 0)) % 8) + 8) % 8] || "#7f97ad";

export async function createRoadTrack({ shell, racers, chars, seed = 0, reduced = false, onSlow = () => {}, prefs = null }) {
  const sound = gameSoundPrefs(prefs || {});
  /* The page made the place for it before this file was asked for
     (roadShell below is its shape), so that nothing moves when the road
     arrives. */
  const root = shell, host = shell.querySelector(".race-track__road");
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
  let loud = sound.on, sung = false;
  /* Made in the countdown and kept shut until your first key, so that key does not wait for it and nothing sounds before it. */
  const voice = () => { if (!loud) return; try { if (!tunes) tunes = createTunes({ level: 0.32 * ((sound.volume || GAME_VOLUME) / GAME_VOLUME) }); tunes.set(false); tunes.on("race"); } catch { loud = false; } };
  voice();
  let live = true, ticked = false, last = 0, lastI = 0, slow = 0, frames = 0, told = false, w = 0, h = 0;
  const size = () => { const cw = host.clientWidth, ch = host.clientHeight; if (cw > 0 && ch > 0 && (cw !== w || ch !== h)) { w = cw; h = ch; road.resize(w, h, window.devicePixelRatio || 1); const z = road.size, line = `${Math.round(56 * z.S)}px`; /* where the line of progress lies, for the numeral to keep clear of (practice.css) */ root.style.setProperty("--road-top", z.foot ? "0px" : line); root.style.setProperty("--road-foot", z.foot ? line : "0px"); } };
  const where = () => ({ you: (share.get(me.n) || 0) * chars, rival: rival ? (home.has(rival.n) ? chars : (share.get(rival.n) || 0) * chars) : 0, others: others.map((r) => (home.has(r.n) ? chars : (share.get(r.n) || 0) * chars)) });
  /* Before Go: the cars are painted, one a frame, with everyone standing. */
  /* The first step is a long one, so that each car is at its place at the line at once: a step of no time moves nothing. */
  let stood = false;
  const prep = () => { if (!live || ticked) return; size(); if (w) { road.step(stood ? 0 : 1, where()); stood = true; road.draw(); } if (++frames < 240) requestAnimationFrame(prep); };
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
      if (n === me.n) { if (rival && home.has(rival.n)) road.arrive(); else road.win(first); if (loud && tunes && sung) { tunes[first ? "won" : "green"](); tunes.off(); } }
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
      if (!home.has(me.n) && Math.floor(at.you) > lastI) { lastI = Math.floor(at.you); road.key(lastI); if (loud && tunes) { if (!sung) { sung = true; tunes.hold(false); tunes.set(true); } tunes.key(0); } }
      road.step(dt / 1000, at);
      road.draw();
      if (loud && tunes && sung && !home.has(me.n)) tunes.drive(Math.min(1, road.state.v / 420), road.state.near || 0);
      /* A device that falls behind gets the strip. */
      if (!told && !home.has(me.n)) { slow += dt; if (++frames % SLOW_OVER === 0) { if (slow / SLOW_OVER > SLOW_MS) { told = true; onSlow(); } slow = 0; } }
    },
    get loud() { return loud; },
    sound(v) { loud = !!v; if (loud) { voice(); if (lastI > 0 && tunes) { sung = true; tunes.hold(false); tunes.set(true); } } else if (tunes) { tunes.set(false); tunes.off(); } },
    destroy() { live = false; if (tunes) tunes.off(); if (seen) seen.disconnect(); root.remove(); },
  };
}
