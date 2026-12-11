/* A place of the town you walk in (plans/world-town.md, sections 2, 5 and 6): the green, and each place after it. The page
   (pages/town-page.js) hands this the place's baked file and what to show; this puts the canvas in one focusable element,
   walks the gorilla with the keys or a tap, follows it with the camera, and says what stands beside it. A spot (a door, the
   stall, the signpost) answers Enter, a tap on it or on what it names, or the action button on a touch screen.

   mountPlace(host, o) returns { scene, look(), lookTo(id), spotNow(), walker(), standAt(x, y), focus(), destroy() }. o:
     base, file, place   the baked files, the place's file (scene.js getViews), its descriptor (place.js bakedPlace)
     only, extras        the variants of fixtures to show, and the pictures the page draws (scene.js)
     addWalls            baked fixtures the page adds to the place, each with its own colors (scene.js): your house on its lot
     layout              baked things the page stands in the place (the Depot's showroom), as the quarters' layout (scene.js)
     pictures, vars      the page's pictures, and the colors outdoors for a mode and an hour (scene.js)
     mode, time, band    the theme, the hour, the bandana's color
     at                  where the gorilla stands first: { x, y }
     scale               pixels a unit
     say(text)           speak in the live region (and show the caption)
     act(spot)           a spot's action: go to a place, or open Places
     moved(x, y)         the gorilla stopped here (the page keeps it, in this browser)
     onLook, escape      L opens the page's Look around; Escape with nothing else to do (the page puts the focus on Leave)
     action              a button for the spot beside the gorilla, on a touch screen (the page's)
     label               the place's name for a screen reader

   Written fresh for the site. */

import { openScene, backingRatio } from "./scene.js";
import { walkable, move, stepSquare, bindKeys, createWalker } from "./walker.js";
import { squaresOf, wayTo } from "./path.js";

const reducedNow = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const CSS = ".qworld{position:relative;height:100%;display:flex;align-items:center;justify-content:center;outline:none;touch-action:none}.qworld:focus-visible{outline:3px solid var(--focus, var(--accent));outline-offset:-3px}.qworld canvas{display:block}";
export const HELP = "Arrow keys or WASD walk; up is north. Enter uses what is beside you. L looks around. Escape leaves.";
/* how near a spot the gorilla must stand to use it, in units */
const NEAR = 0.6;
/* a spot's own words for itself inside a sentence, where the page gave them (a thing of the Depot's showroom: "the wood stove") */
const inSentence = (s) => s.said || nameIn(s.name);
/* a spot's name inside a sentence: "your quarters", "the Cache", "the Supply Depot" */
export const nameIn = (name) => (/^your /i.test(name) ? name.replace(/^Your/, "your") : /^the /i.test(name) ? name.replace(/^The/, "the") : `the ${name}`);
const COMPASS = (dx, dy) => {
  const ns = dy < -1.5 ? "north" : dy > 1.5 ? "south" : "", we = dx < -1.5 ? "west" : dx > 1.5 ? "east" : "";
  return ns && we ? `${ns}-${we}` : ns || we;
};

/* A place's canvas has at most 1.25 device pixels a CSS pixel (fewer where the scene's own limit is lower). Measured on December 9,
   2026 on the gate's slowed browser: the green at its screen's own ratio (1.44 at 1440 by 900, 2 on a phone) held over 50 MB of
   pixels and cost 8 to 24 ms a frame; at 1.25 it costs 2 to 6 ms. The quarters keep their own ratio. */
const placeRatio = (box) => Math.min(1.25, backingRatio(box));
export async function mountPlace(host, o0) {
  let o = { ...o0 };
  if (typeof OffscreenCanvas === "undefined") {
    const p = document.createElement("p");
    p.setAttribute("role", "status");
    p.textContent = "Your browser cannot draw this place. Update it to walk here.";
    host.replaceChildren(p);
    return { scene: null, look: () => [], lookTo: () => false, spotNow: () => null, walker: () => null, standAt() {}, focus() {}, destroy() { host.replaceChildren(); } };
  }
  if (!document.getElementById("qworld-css")) { const st = document.createElement("style"); st.id = "qworld-css"; st.textContent = CSS; document.head.append(st); }
  const el = document.createElement("div");
  el.className = "qworld"; el.tabIndex = 0;
  el.setAttribute("role", "application");
  el.setAttribute("aria-label", o.label || o.place.name);
  el.setAttribute("aria-describedby", "qworld-help");
  const canvas = document.createElement("canvas"), tokens = document.createElement("div");
  canvas.setAttribute("aria-hidden", "true");
  tokens.className = "qart"; tokens.hidden = true;
  el.append(canvas, tokens);
  const help = document.createElement("p");
  help.id = "qworld-help"; help.className = "visually-hidden"; help.textContent = HELP;
  const live = document.createElement("p");
  live.className = "visually-hidden"; live.setAttribute("aria-live", "polite");
  host.replaceChildren(el, live, help);

  const place = o.place, grid = place.grid;
  const st = { scene: null, w: createWalker(o.at.x, o.at.y), path: null, raf: 0, last: 0, alive: true, said: "", spot: null, boxUsed: null, arrive: null };
  const free = walkable(grid, null);
  const squares = squaresOf(grid, free);
  if (!free(st.w.x, st.w.y)) { const s = place.spots[0]; st.w.x = s.at[0]; st.w.y = s.at[1]; }

  const boxNow = () => [Math.max(240, host.clientWidth || 360), Math.max(200, host.clientHeight || 600)];
  const args = (box) => ({ canvas, tokens, base: o.base, place, placeFile: o.file, layout: o.layout || [], walker: { x: st.w.x, y: st.w.y }, box, mode: o.mode, time: o.time || "day", band: o.band, camera: "house", cover: true, dpr: placeRatio(box), scale: o.scale, maxS: o.scale, pictures: o.pictures, vars: o.vars, only: o.only, extras: o.extras, addWalls: o.addWalls, catalog: o.catalog });
  async function open() {
    const box = boxNow();
    st.boxUsed = box;
    const old = st.scene;
    st.scene = await openScene(args(box));
    if (old && old !== st.scene) old.unmount();
    st.scene.follow(1, { reduced: true });
    st.scene.done.then(() => { el.dataset.worldDrawn = "1"; }, () => {});
    return st.scene;
  }

  /* ---- words: what is beside the gorilla, said once as it arrives ---- */
  const say = (t) => { if (!t) return; live.textContent = ""; live.textContent = t; if (o.say) o.say(t); };
  const spotNear = () => {
    let best = null, bd = NEAR;
    for (const s of place.spots) { const d = Math.hypot(s.at[0] - st.w.x, s.at[1] - st.w.y); if (d <= bd) { best = s; bd = d; } }
    return best;
  };
  const hint = (s) => s.words || (s.action.go ? `${s.name}. Enter goes in.` : `${s.name}. Enter opens Places.`);
  function lookAround() {
    const s = spotNear();
    if (s !== st.spot) { st.spot = s; if (o.action) o.action(s); }
    const words = s ? hint(s) : "";
    if (words !== st.said) { st.said = words; say(words); }
  }

  /* ---- walking ---- */
  st.keys = bindKeys(el, { view: () => 0, reduced: reducedNow, onStep: (d) => { st.path = null; if (stepSquare(st.w, grid, free, d[0], d[1])) moved(); } });
  function moved() { st.scene.moveWalker(st.w.x, st.w.y); lookAround(); wake(); }
  let saveT = 0;
  const keep = () => { clearTimeout(saveT); saveT = setTimeout(() => { if (o.moved) o.moved(st.w.x, st.w.y); }, 400); };
  function walkTo(x, y, then = null) {
    const way = wayTo(squares, [st.w.x, st.w.y], [x, y]);
    if (!way) return false;
    st.path = way; st.arrive = then;
    if (reducedNow()) { const end = way[way.length - 1]; st.w.x = end[0]; st.w.y = end[1]; st.path = null; moved(); keep(); arrived(); return true; }
    wake();
    return true;
  }
  function arrived() { const f = st.arrive; st.arrive = null; if (f) f(); }
  function frame(now) {
    st.raf = 0;
    if (!st.alive || !st.scene) return;
    const dt = Math.min(0.1, (now - (st.last || now)) / 1000);
    st.last = now;
    let busy = false;
    const d = st.keys.dir();
    if (d) { st.path = null; st.arrive = null; if (move(st.w, free, d[0], d[1], dt)) { moved(); keep(); } busy = true; }
    else if (st.path && st.path.length) {
      const [tx, ty] = st.path[0], dx = tx - st.w.x, dy = ty - st.w.y, len = Math.hypot(dx, dy);
      if (len < 0.05) { st.path.shift(); if (!st.path.length) { st.path = null; keep(); arrived(); } }
      else if (dt > 0 && !move(st.w, free, dx / len, dy / len, Math.min(dt, len / 2.2))) { st.path = null; st.arrive = null; }
      else moved();
      busy = true;
    } else st.scene.rest();
    if (st.scene.follow(dt, { reduced: reducedNow() })) busy = true;
    if (busy) wake(); else st.last = 0;
  }
  function wake() { if (!st.raf && st.alive) st.raf = requestAnimationFrame(frame); }

  /* ---- a spot used: Enter, a tap, or the action button ---- */
  function use(s) { if (s && o.act) o.act(s); }
  const spotOf = (id) => place.spots.find((s) => s.id === id) || null;
  /* a press on what a spot names (a building, the stall, the lot's own picture) walks there and uses it on arrival */
  const spotFor = (fixture) => place.spots.find((s) => fixture === s.id || (s.fixtures || []).includes(fixture) || fixture.startsWith(`${s.id}-`) || (s.id === "stall" && /^stall-/.test(fixture)) || (s.id === "lot" && /^lot-/.test(fixture))) || null;
  function goUse(s) {
    if (!s) return;
    if (Math.hypot(s.at[0] - st.w.x, s.at[1] - st.w.y) <= NEAR) { use(s); return; }
    if (!walkTo(s.at[0], s.at[1], () => { lookAround(); use(s); })) say(`The way to ${inSentence(s)} is blocked.`);
  }
  el.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "escape") { e.preventDefault(); if (st.path) { st.path = null; st.arrive = null; return; } if (o.escape) o.escape(); return; }
    if (k === "l" && o.onLook) { e.preventDefault(); o.onLook(); return; }
    if (k === "enter" || k === " ") { const s = spotNear(); if (s) { e.preventDefault(); use(s); } else if (k === "enter") { e.preventDefault(); say("Nothing is beside you. L looks around."); } }
  });
  el.addEventListener("keydown", () => wake());
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect(), h = st.scene.hitAt(e.clientX - r.left, e.clientY - r.top);
    el.focus({ preventScroll: true });
    const s = (h.fixture && spotFor(h.fixture)) || (h.thing && spotFor(h.thing.id));
    if (s) { goUse(s); return; }
    if (h.square) { const rm = grid.rooms.find((x) => x.id === h.square.room); walkTo(rm.x0 + (h.square.i + 0.5) * 0.5, rm.y0 + (h.square.j + 0.5) * 0.5); }
  });
  el.addEventListener("focus", () => { st.said = ""; lookAround(); });

  /* ---- Look around: every spot, with the way to it from where the gorilla stands ---- */
  function look() {
    return place.spots.map((s) => {
      const dx = s.at[0] - st.w.x, dy = s.at[1] - st.w.y, near = Math.hypot(dx, dy) <= NEAR, dir = COMPASS(dx, dy);
      return { id: s.id, name: s.name, where: near ? "beside you" : dir ? `to the ${dir}` : "nearby" };
    });
  }
  function lookTo(id) {
    const s = spotOf(id);
    if (!s) return false;
    if (Math.hypot(s.at[0] - st.w.x, s.at[1] - st.w.y) <= NEAR) { st.said = ""; lookAround(); return true; }
    if (walkTo(s.at[0], s.at[1], () => { st.said = ""; lookAround(); })) { say(`Walking to ${inSentence(s)}.`); return true; }
    say(`The way to ${inSentence(s)} is blocked.`);
    return false;
  }

  /* ---- a refit when the window changes ---- */
  let refitT = 0;
  async function refit() {
    refitT = 0;
    if (!st.alive || !st.scene) return;
    const box = boxNow();
    if (st.boxUsed && box[0] === st.boxUsed[0] && box[1] === st.boxUsed[1]) return;
    if (st.scene.resize(box)) { st.boxUsed = box; st.scene.follow(1, { reduced: true }); return; }
    await open();
  }
  if (typeof ResizeObserver === "function") { st.ro = new ResizeObserver(() => { clearTimeout(refitT); refitT = setTimeout(refit, 150); }); st.ro.observe(host); }

  await open();
  lookAround(); st.said = "";
  /* the gates read these: the scene's own work, and its pixels */
  el.worldWork = () => (st.scene ? st.scene.t.drawMs : 0);
  el.worldBytes = () => (st.scene ? st.scene.bytes : 0);
  el.worldFirst = () => (st.scene ? st.scene.t.built : 0);
  el.worldT = () => (st.scene ? st.scene.t : null);
  el.worldSheets = () => (st.scene ? st.scene.sheetBytes : 0);
  el.worldBacking = () => canvas.width * canvas.height;

  return {
    get scene() { return st.scene; },
    look, lookTo,
    spotNow: () => spotNear(),
    use: (id) => goUse(spotOf(id)),
    walker: () => ({ x: st.w.x, y: st.w.y }),
    /* the gorilla set down at a point (a door arrived at), the camera with it */
    standAt(x, y) { st.path = null; st.w.x = x; st.w.y = y; st.scene.placeWalker(x, y); st.scene.follow(1, { reduced: true }); st.said = ""; lookAround(); },
    /* the theme or the hour changed */
    async repaint(next) { o = { ...o, ...next }; await st.scene.repaint({ mode: next.mode, time: next.time }); },
    async reopen(next) { o = { ...o, ...next }; await open(); },
    focus: () => el.focus({ preventScroll: true }),
    destroy() { st.alive = false; clearTimeout(refitT); clearTimeout(saveT); if (st.ro) st.ro.disconnect(); st.keys.stop(); if (st.raf) cancelAnimationFrame(st.raf); host.replaceChildren(); },
  };
}
