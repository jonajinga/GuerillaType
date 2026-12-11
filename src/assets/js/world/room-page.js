/* The inside of your quarters as a room you walk in (plans/world.md, phase 2, part 4). pages/quarters-page.js loads this when
   the inside opens and hands it the person's data; this puts the canvas in one focusable element, walks the gorilla with
   the keys or a tap, and arranges the things: E picks up what the gorilla stands beside, walking carries it, R turns it,
   Enter sets it down, Escape puts it back. Things not placed are in the Cache, a sheet opened from its button. Every save
   and every refusal is said in the page's polite live region.

   mountRoom(host, o) returns { update(o), turn(dir), frame(id), roomList(), look(), lookTo(key), putBack(), focus(), destroy() }. o:
     base, kind, step, name   the baked files, and the house shown and its step's name ("Lodge")
     owned                    the ids of the things the person owns (engine/quarters.js ownedThings)
     places, layout           their places map and their saved layout (preferences.quarters), or null
     petOf(id)                { animal, look, asleep } for a pet, from their profile
     state                    what their record shows in the room: { trophies, books, lampOn, picture, calendar, mission,
                              bests, keyboard, time, art: { frame, piece, href, night } } (quarters-page.js roomData)
     band, mode, time         the bandana's color; "light" or "dark"; "day", "dusk" or "night" by the person's clock
     save(layout)             keep a new layout (social/my-quarters.js saveLayout); true when kept
     say(text)                speak in the live region
     tools                    an element for the Arrange and Cache buttons (and, with menu, for the carry buttons alone)
     menu                     an element for Arrange and Cache as rows of a menu (.more-menu__item); the carry buttons stay in tools
     cover                    true: the room fills its box (passed to the scene's framing)
     caption(text)            the room's own words, as they are said, for a page that shows them
     onLook                   called when L is pressed: the page opens its Look around menu
     escape                   called by Escape when nothing is carried (the page puts the focus on Leave)
     helpAfter                the element the help line follows (the page's bar)
     readOnly                 a visit: walking only, no Arrange and no Cache (with onExit, its door still leads out)
     label                    the room's name for a screen reader in place of "Inside the <name>": text, or a function of
                              the ids in the room (a visit's room in words)
     cover, maxS              draw for a window (scene.js framing): the canvas is the host's box, the place fills it and is
                              followed wherever it is larger; a smaller place sits in the middle on the floor's color
     onExit                   the way out: standing in the doorway that leads outside, Enter calls it (the page goes out to the
                              green, plans/world-town.md, phase 3b)

   Written fresh for the site. */

import { openScene, fetchBaked, framing, getViews } from "./scene.js";
import { occupancy, doorAt } from "./grid.js";
import { walkable, move, stepSquare, bindKeys, createWalker } from "./walker.js";
import { readLayout, carriedSpot, besideOf, marksOf, whyWords, turnOf, nearestFree, spotOf, snapToPair, kindOf } from "./layout.js";
import { makePictures, leftOut } from "./pictures.js";
import { icon } from "../util/icons.js";

const reducedNow = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const NARROW = 700;
/* what a scene's views drawn ahead may hold in all, with the one shown: the pixels of canvas, backdrop and sheets, in bytes
   (plans/world-town.md, "Drawing speed"); drawing ahead stops when the next view would pass it */
const AHEAD_MB = { narrow: 64, wide: 96 };
const NEWER = "This arrangement was made by a newer version of the site. Reload the page to change it.";
const HELP = "Arrow keys or WASD walk. E picks up the thing beside you and N chooses the next one; walk to carry it, R turns it, Enter sets it down, Escape puts it back. With a mouse, press a thing to hold it and press again where it goes; the wheel turns it. Escape leaves the room.";
const HELP_VISIT = "Arrow keys or WASD walk. Escape leaves the room.";
const CSS = ".qworld{position:relative;height:100%;display:flex;align-items:center;justify-content:center;outline:none;touch-action:none}.qworld:focus-visible{outline:3px solid var(--focus, var(--accent));outline-offset:-3px}"
  + ".qworld canvas{display:block}.qworld__help{margin:var(--space-2) 0 0;color:var(--fg-1);font-size:var(--fs-200);overflow-wrap:anywhere}"
  + ".qworld-tools{display:flex;flex-wrap:wrap;gap:var(--space-2)}.qworld-tools .btn{min-height:44px;white-space:normal;text-align:left}.qworld-tools .btn .icon{width:18px;height:18px;flex:none}"
  + ".qcache__rows{list-style:none;margin:0;padding:0}.qcache__row{display:flex;align-items:center;justify-content:space-between;gap:var(--space-2);padding:var(--space-2) 0;border-bottom:1px solid var(--rule-soft)}.qcache__name{overflow-wrap:anywhere}";

export async function mountRoom(host, o0) {
  let o = { ...o0 };
  /* a browser that cannot draw the room says so in the stage, and the page's other parts go on working */
  if (typeof OffscreenCanvas === "undefined") {
    const p = document.createElement("p");
    p.className = "qworld__help"; p.setAttribute("role", "status");
    p.textContent = "Your browser cannot draw the room. Update it to walk here.";
    host.replaceChildren(p);
    const none = async () => {};
    return { scene: null, layout: null, cache: [], walker: () => null, carrying: () => null, update: none, turn: none, frame: none, roomList: () => [], look: () => [], lookTo: () => false, putBack: () => false, arranging: () => false, cameraRoom: () => "", focus() {}, destroy() { host.replaceChildren(); }, said: () => p.textContent, nearestFree: () => null };
  }
  if (!document.getElementById("qworld-css")) { const st = document.createElement("style"); st.id = "qworld-css"; st.textContent = CSS; document.head.append(st); }
  const el = document.createElement("div");
  el.className = "qworld";
  el.tabIndex = 0;
  el.setAttribute("role", "application");
  el.setAttribute("aria-describedby", "qworld-help");
  let canvas = document.createElement("canvas");
  const tokens = document.createElement("div");
  canvas.setAttribute("aria-hidden", "true");
  tokens.className = "qart"; tokens.hidden = true;
  el.append(canvas, tokens);
  /* the keys, said when the room takes the focus (aria-describedby) and never shown over it: how the room works is the
     page's information window and the guide's (the owner, December 10, 2026) */
  const help = document.createElement("p");
  help.className = "visually-hidden"; help.id = "qworld-help";
  /* the room's own words, said politely as the gorilla walks; a save is said by the page (o.say), with its note */
  const live = document.createElement("p");
  live.className = "visually-hidden"; live.setAttribute("aria-live", "polite");
  host.replaceChildren(el, live);
  (o.helpAfter || host).after(help);

  /* the Arrange and Cache buttons, with the page's own tools */
  const tools = document.createElement("div");
  tools.className = "qworld-tools";
  /* icons alone, each named by its aria-label and its tooltip (the owner, December 10, 2026: "buttons only no text") */
  const carryBtn = (k, name, ic) => `<button type="button" class="btn btn--small btn--icon" data-world-${k} aria-label="${name}" data-tip="${name}" data-tip-quiet hidden>${icon(ic)}</button>`;
  const carryHtml = carryBtn("turn", "Turn", "rotate-cw") + carryBtn("set", "Set down", "check") + carryBtn("back", "Put back", "undo-2");
  /* with a menu, Arrange and Cache are its rows and the carry buttons are the tools'; without one, all five are the tools' */
  const menuBox = o.menu ? document.createElement("div") : null;
  if (menuBox) {
    menuBox.className = "qworld-menu";
    menuBox.style.display = "contents";
    menuBox.innerHTML = `<button type="button" class="more-menu__item" aria-pressed="false" data-world-arrange><span class="more-menu__label">Arrange</span><span class="more-menu__check" aria-hidden="true">${icon("check")}</span></button><button type="button" class="more-menu__item" aria-haspopup="dialog" data-world-cache>Cache</button>`;
    tools.innerHTML = carryHtml;
  } else {
    tools.innerHTML = `<button type="button" class="btn btn--small" aria-pressed="false" data-world-arrange>Arrange</button><button type="button" class="btn btn--small" aria-haspopup="dialog" data-world-cache>Cache</button>` + carryHtml;
  }
  const arrangeBtn = (menuBox || tools).querySelector("[data-world-arrange]"), cacheBtn = (menuBox || tools).querySelector("[data-world-cache]");
  const carryBtns = ["turn", "set", "back"].map((k) => tools.querySelector(`[data-world-${k}]`));
  /* while a thing is carried, in any input mode, its three keys are buttons too, so touch can finish an Arrange */
  /* Turn is left out for a thing drawn the same at every facing (the catalog's turns: false); the gorilla holds its arms out */
  const paintCarry = () => { for (const b of carryBtns) b.hidden = !st.carry; if (st.carry && (cat.things[st.carry.id] || {}).turns === false) carryBtns[0].hidden = true; if (st.scene) st.scene.carry(!!st.carry); };
  if (o.tools) o.tools.append(tools);
  if (menuBox) o.menu.append(menuBox);
  const dlg = document.createElement("dialog");
  dlg.className = "sheet dialog qcache";
  dlg.setAttribute("aria-labelledby", "qcache-title");
  dlg.innerHTML = `<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head dialog__head"><h2 class="sheet__title dialog__title" id="qcache-title" tabindex="-1">Cache</h2><button type="button" class="sheet__close dialog__close" aria-label="Close" data-closes>${icon("x")}</button></div><div class="sheet__body"><p class="qcache__lead">Things you own and have not placed. Take one out to place it.</p><ul class="qcache__rows" data-cache-rows></ul></div>`;
  document.body.append(dlg);

  const st = { newer: false, keepS: null, view: 0, camera: null, scene: null, room: null, layout: null, cache: [], w: null, free: null, keys: null, carry: null, arranging: false, beside: [], pick: 0, said: "", raf: 0, last: 0, path: null, alive: true, opening: null };
  /* what the room has that the record has nothing for is left out of it (pictures.js leftOut) */
  /* the catalog, and with it the shell and the gorilla, asked for at once; the first scene uses them (sceneArgs, early) */
  const first = fetchBaked(o.base, { kind: o.kind, step: o.step });
  const baked = await first.catalog;
  /* the room's own things, less what the record has nothing for; worked out again when the record changes (a picture chosen) */
  const cat = { ...baked, room: { ...baked.room } };
  const roomFor = () => { const without = new Set(leftOut(o.state || null, o.step)); cat.room[o.step] = (baked.room[o.step] || []).filter((e) => !without.has(e.id)); };
  roomFor();
  /* The files of the things the layout can hold (what it lists, the places, the room's own things, of those owned or the room's)
     are asked for now, so they arrive while the layout is read; the scene waited for them after it, and asked again for the shell
     and the gorilla this call had fetched and let go: about 70 ms of the first paint on the gate's slowed browser (measured
     December 11, 2026). They serve the scenes of this kind and step only. */
  const early = (() => {
    const mine = new Set(o.owned || []), own = new Set((cat.room[o.step] || []).map((e) => e.id));
    const listed = o.layout && Array.isArray(o.layout.things) ? o.layout.things.map((e) => e && e.id) : [];
    const ids = [...new Set([...listed, ...Object.values(o.places || {}), ...own])].filter((id) => typeof id === "string" && cat.things[id] && !cat.things[id].page && (mine.has(id) || own.has(id)));
    return { kind: o.kind, step: o.step, files: { catalog: cat, shell: first.shell, gorilla: first.gorilla, things: new Map(ids.map((id) => [id, getViews(`${o.base}things/${id}.txt`)])) } };
  })();
  first.shell.catch(() => {}); first.gorilla.catch(() => {});
  for (const p of early.files.things.values()) p.catch(() => {});
  const nameOf = (id) => ((cat.things[id] || {}).name || "thing").replace(/^./, (c) => c.toLowerCase());
  const deskOf = (list) => list.find((e) => e.id === "hero-desk" && !e.desk && !e.wall) || null;

  /* ---- the layout, from what the person owns ---- */
  function readMine() {
    const r = readLayout(o.layout, { cat, step: o.step, kind: o.kind, owned: o.owned, places: o.places || {} });
    st.layout = r.layout; st.room = r.room; st.cache = r.cache; st.newer = !!r.newer;
  }
  function freeNow() {
    const occ = occupancy(cat.grids[o.step]);
    for (const e of st.layout.things) if (!e.wall && !e.desk) occ.place(e.id, cat.things[e.id], e);
    st.free = walkable(cat.grids[o.step], occ);
  }
  /* the room as drawn: with a thing carried, it is drawn where it would go, or, where it can go nowhere (a desk thing away
     from the desk), where it last could: it never leaves the picture while it is held */
  const shownLayout = () => {
    const list = st.room.entries(), at = st.carry && (st.carry.at || st.carry.shown);
    return at ? [...list, at] : list;
  };

  const boxNow = () => [Math.max(240, host.clientWidth || 360), Math.max(200, host.clientHeight || Math.min(innerHeight * 0.6, 760))];
  /* ---- a reframe: the picture already painted is copied, and the copy moved and scaled to where the new camera puts the house,
     a transform the compositor does alone; the room is painted at full detail once the move ends. Reduced motion jumps. ---- */
  const GLIDE_MS = 600;
  let ghost = null;
  function glide(camera) {
    const sc = st.scene;
    if (!sc || reducedNow() || !canvas.width) return Promise.resolve();
    const g = cat.grids[o.step], box = boxNow();
    const f = framing({ grid: g, step: o.step, view: st.view, box, camera, walker: { x: st.w.x, y: st.w.y }, cover: !!o.cover, maxS: o.maxS });
    const xs = g.rooms.flatMap((r) => [r.x0, r.x1]), ys = g.rooms.flatMap((r) => [r.y0, r.y1]);
    const P = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
    const a = P.map(([x, y]) => sc.screenOf(x, y)), b = P.map(([x, y]) => f.at(x, y));
    const s = Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) / Math.max(1e-6, Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]));
    /* the canvas sits in the middle of the room's box (CSS above), so the new one's corner is known before it is made */
    const ox = canvas.offsetLeft, oy = canvas.offsetTop, nx = (el.clientWidth - Math.min(f.vw, el.clientWidth)) / 2, ny = (el.clientHeight - f.vh) / 2;
    const tx = nx + b[0][0] - s * a[0][0] - ox, ty = ny + b[0][1] - s * a[0][1] - oy;
    if (ghost) ghost.remove();
    ghost = document.createElement("canvas");
    ghost.width = canvas.width; ghost.height = canvas.height;
    ghost.getContext("2d").drawImage(canvas, 0, 0);
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, { position: "absolute", left: `${ox}px`, top: `${oy}px`, width: canvas.style.width, height: canvas.style.height, transformOrigin: "0 0", willChange: "transform", pointerEvents: "none" });
    el.append(ghost);
    canvas.style.visibility = "hidden";
    const gh = ghost;
    return new Promise((done) => {
      requestAnimationFrame(() => {
        gh.style.transition = `transform ${GLIDE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`;
        gh.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
        setTimeout(done, GLIDE_MS);
      });
    });
  }
  /* a turn: the picture already painted stays up, as a copy, until the next view is painted, so the room never shows blank */
  function holdCopy() {
    if (!st.scene || !canvas.width) return;
    if (ghost) ghost.remove();
    ghost = document.createElement("canvas");
    ghost.width = canvas.width; ghost.height = canvas.height;
    ghost.getContext("2d").drawImage(canvas, 0, 0);
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, { position: "absolute", left: `${canvas.offsetLeft}px`, top: `${canvas.offsetTop}px`, width: canvas.style.width, height: canvas.style.height, pointerEvents: "none" });
    el.append(ghost);
    canvas.style.visibility = "hidden";
  }
  function unghost() { if (ghost) { ghost.remove(); ghost = null; } canvas.style.visibility = ""; }

  /* ---- the scene: opened again for a turn, a camera or a new step ---- */
  async function open({ keepAhead = false } = {}) {
    /* the box the picture fills: the page's stage (taller than wide on a narrow screen, quarters.css) */
    const box = boxNow();
    /* a new scene draws the thing held where it would land; the float over the old one goes */
    dropFloat();
    const camera = st.camera ?? (box[0] < NARROW ? "room" : "house");
    if (!st.w) { const d = deskOf(st.layout.things), s = d ? spotOf(cat, cat.grids[o.step], d) : null; st.w = createWalker(s ? s.bb[0] + 0.25 : 1, s ? s.bb[4] + 0.3 : 1); if (!st.free(st.w.x, st.w.y)) placeWalker(); }
    const old = st.scene;
    /* the marks are taken down while a new picture is made, and put back once it is all painted */
    delete el.dataset.worldDrawn;
    if (camera !== st.cameraUsed || !st.boxUsed || box[0] !== st.boxUsed[0] || box[1] !== st.boxUsed[1]) st.keepS = null;
    if (!keepAhead || camera !== st.cameraUsed) invalidate();
    st.cameraUsed = camera; st.boxUsed = box;
    /* while a copy of the picture stands over the canvas (a reframe, a turn, a refit), the new one is painted in slices, so the
       copy's frames are drawn meanwhile; with nothing over it (the first paint) it is painted at once */
    st.scene = await openScene({ ...sceneArgs(canvas, st.view), sliced: !!ghost });
    /* the scene shown before lets go of the canvas and its backdrop */
    if (old && old !== st.scene) { old.unmount(); old.done.catch(() => {}); }
    /* what is painted, once every picture is: the ids, for the gates to read (data-world-drawn); then the other views, ahead */
    const sc = st.scene;
    sc.done.then(() => { if (st.scene === sc) { markDrawn(sc); st.input = performance.now(); schedulePrep(); } }, () => {});
    el.dataset.worldTime = o.time === "dusk" || o.time === "night" ? o.time : "day";
    if (st.keys) wake();
    el.setAttribute("aria-label", (typeof o.label === "function" ? o.label(st.layout.things.map((e) => e.id)) : o.label) || `Inside the ${o.name}`);
    return st.scene;
  }
  /* cv is null for a view drawn ahead: it holds its pictures and no canvas */
  const sceneArgs = (cv, view) => ({
    canvas: cv, tokens, base: o.base, kind: o.kind, step: o.step, view, layout: shownLayout(), walker: { x: st.w.x, y: st.w.y, facing: st.w.facing },
    box: st.boxUsed, mode: o.mode, time: o.time || "day", band: o.band, camera: st.cameraUsed, pictures: makePictures({ tokens, step: o.step, petOf: o.petOf, state: o.state || null }), catalog: cat,
    cover: !!o.cover, maxS: o.maxS, ...(st.keepS ? { scale: st.keepS } : {}),
    ...(early.kind === o.kind && early.step === o.step ? { early: early.files } : {}),
  });
  const markDrawn = (sc) => { el.dataset.worldDrawn = sc.items.filter((it) => it.sprite).map((it) => it.id).join(" "); };

  /* ---- the other three views, drawn ahead while the room is idle, so a turn only shows a view already painted. Each is a
     scene of its own on a canvas off the page, made one at a time, never while the gorilla walks or a thing is carried; all
     are dropped when a thing is placed, the camera, the theme, the time or the step changes (open() and relayout). ---- */
  const ready = new Map();
  let readyGen = 0, prepping = false, prepTimer = 0;
  st.input = 0;
  const markAhead = () => { el.dataset.worldAhead = String(ready.size); };
  function invalidate() { readyGen++; ready.clear(); markAhead(); }
  /* any press or key on the page holds the drawing ahead back a little, so it never runs under a person's hand */
  const touched = () => { st.input = performance.now(); };
  document.addEventListener("pointerdown", touched, true); document.addEventListener("keydown", touched, true);
  const busyNow = () => !!(st.carry || (st.keys && st.keys.dir()) || (st.path && st.path.length) || performance.now() - st.input < 400);
  function schedulePrep() {
    if (prepping || prepTimer || !st.alive) return;
    const go = () => { prepTimer = 0; prepNext(); };
    prepTimer = typeof requestIdleCallback === "function" ? (requestIdleCallback(go, { timeout: 1000 }), 1) : setTimeout(go, 50);
  }
  /* the most the views drawn ahead may hold with the one shown (bytes), by the width of the box */
  const aheadLimit = () => ((st.boxUsed || boxNow())[0] < NARROW ? AHEAD_MB.narrow : AHEAD_MB.wide) * 1048576;
  async function prepNext() {
    if (!st.alive || !st.scene) return;
    if (busyNow()) { prepTimer = setTimeout(() => { prepTimer = 0; schedulePrep(); }, 200); return; }
    const want = [1, 3, 2].map((d) => (st.view + d) % 4).find((v) => !ready.has(v));
    if (want == null) return;
    /* a view ahead holds its pictures only; none is drawn when the next would take the total past the limit */
    if (el.worldBytes() + st.scene.sheetBytes > aheadLimit()) return;
    prepping = true;
    const gen = readyGen;
    /* The view's painting waits, at each stage, until the room is idle and nobody walks, carries or presses, and stops when the
       views are dropped. Begun just before a walk, a view's first painting ran as one task of 150 to 250 ms at 1280 by 900 on
       the gate's slowed browser, and held the walk's frames for as long (measured December 11, 2026). */
    const pause = () => new Promise((go, stop) => {
      const wait = () => {
        if (gen !== readyGen || !st.alive) { stop(new Error("world: the views ahead were dropped")); return; }
        if (busyNow()) { setTimeout(wait, 200); return; }
        if (typeof requestIdleCallback === "function") requestIdleCallback(() => (busyNow() ? setTimeout(wait, 200) : go()), { timeout: 1000 });
        else setTimeout(go, 50);
      };
      wait();
    });
    try {
      const sc = await openScene({ ...sceneArgs(null, want), pause });
      await sc.done;
      if (gen === readyGen && st.alive && el.worldBytes() + sc.bytes <= aheadLimit()) { ready.set(want, { scene: sc }); markAhead(); }
    } catch { /* drawn when the turn comes, as before */ }
    prepping = false;
    schedulePrep();
  }
  /* a turn to a view drawn ahead: its scene takes the canvas, and the one shown keeps only its pictures, as the view it shows */
  function showReady(view, from) {
    const r = ready.get(view);
    if (!r) return false;
    ready.delete(view);
    const was = st.scene;
    was.unmount();
    st.scene = r.scene;
    st.scene.mount(canvas, false);
    st.scene.placeWalker(st.w.x, st.w.y, st.w.facing);
    if (st.carry) st.scene.carry(true);
    if (st.scene.follows) st.scene.follow(1, { reduced: true });
    ready.set(from, { scene: was }); markAhead();
    markDrawn(st.scene);
    return true;
  }
  /* about how many bytes the views drawn ahead hold, with the one shown (for quarters-perf) */
  /* the page point of each thing's middle, and whether a press there finds it (for the gates) */
  el.worldMiddles = () => {
    const r = canvas.getBoundingClientRect();
    return st.scene.items.map((it) => {
      const [x, y] = st.scene.screenOf((it.bb[0] + it.bb[3]) / 2, (it.bb[1] + it.bb[4]) / 2, (it.bb[2] + it.bb[5]) / 2), h = st.scene.hitAt(x, y);
      return { id: it.id, x: x + r.left, y: y + r.top, on: x >= 0 && y >= 0 && x < r.width && y < r.height, found: !!(h.thing && h.thing.key === it.key) };
    });
  };
  /* the time the shown scene has spent inside draw() in all, in ms (for the gates: the work of a frame is the change between frames) */
  el.worldWork = () => (st.scene ? st.scene.t.drawMs : 0);
  /* for the gates: what the scene drew in its last frame (scene.js drawnNow), and the thing carried */
  /* the thing held under the pointer is drawn by its own canvas, and listed with its box there */
  el.worldDrawnNow = () => {
    const d = st.scene ? st.scene.drawnNow() : { items: [], marks: null };
    if (fl && fl.cv.isConnected) {
      const b = fl.cv.getBoundingClientRect(), r = canvas.getBoundingClientRect(), x = b.left - r.left, y = b.top - r.top;
      d.items.push({ key: fl.id, id: fl.id, box: [x, y, b.width, b.height], on: x < r.width && y < r.height && x + b.width > 0 && y + b.height > 0, float: true });
    }
    return d;
  };
  /* a page point where a press finds the thing id, searched over the box it was drawn in, or null */
  el.worldFind = (id) => {
    /* the thing held: the middle of its picture */
    if (fl && fl.id === id) { const b = fl.cv.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }
    const d = st.scene ? st.scene.drawnNow().items.find((q) => q.id === id) : null, r = canvas.getBoundingClientRect();
    if (!d) return null;
    const [x0, y0, w, h] = d.box;
    for (let v = 0.5; v < 1; v += 0.1) for (const sv of [1, -1]) for (let u = 0.5; u < 1; u += 0.1) for (const su of [1, -1]) {
      const x = x0 + w * (0.5 + su * (u - 0.5)), y = y0 + h * (0.5 + sv * (v - 0.5)), hit = st.scene.hitAt(x, y);
      if (hit.thing && hit.thing.id === id) return { x: x + r.left, y: y + r.top };
    }
    return null;
  };
  el.worldCarry = () => (st.carry ? { id: st.carry.id, at: st.carry.at, why: st.carry.why, turned: st.carry.turned, held, turnShown: !carryBtns[0].hidden, float: !!fl } : null);
  /* where the gorilla stands, and whether it is on its way somewhere (for the gates) */
  el.worldWalker = () => (st.w ? { x: st.w.x, y: st.w.y, walking: !!(st.path && st.path.length) } : null);
  /* the thing held under the pointer, for the gates: its picture's box on the page, and the work of the marks' layer */
  el.worldFloat = () => { if (!fl) return null; const b = fl.cv.getBoundingClientRect(); return { id: fl.id, box: [b.left, b.top, b.width, b.height], shown: fl.cv.isConnected && b.width > 0 && b.height > 0 }; };
  el.worldMarksWork = () => (st.scene ? { ms: st.scene.t.marksMs || 0, paints: st.scene.t.marksPaints || 0, draws: st.scene.t.draws } : null);
  el.worldBytes = () => [st.scene, ...[...ready.values()].map((r) => r.scene)].reduce((n, sc) => n + (sc ? sc.bytes : 0), 0);

  /* the walker on the free square nearest the room's middle */
  function placeWalker() {
    const g = cat.grids[o.step];
    for (const r of g.rooms) for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) {
      const x = r.x0 + (i + 0.5) * 0.5, y = r.y0 + (j + 0.5) * 0.5;
      if (st.free(x, y)) { st.w.x = x; st.w.y = y; return; }
    }
  }

  /* the doorway that leads outside, when the gorilla stands in it and the page has somewhere to go */
  const atWayOut = () => { if (!o.onExit || !st.w) return false; const d = doorAt(cat.grids[o.step], st.w.x, st.w.y); return !!(d && d.sides.some((x) => !x.room)); };
  /* ---- words ---- */
  const say = (t) => { if (t) { live.textContent = ""; live.textContent = t; if (o.caption) o.caption(t); } };
  function lookAround() {
    const b = besideOf(cat, cat.grids[o.step], st.room.entries().filter((e) => !(cat.things[e.id] || {}).fixed), st.w);
    const same = b.join() === st.beside.join();
    st.beside = b;
    if (!same) st.pick = 0;
    const room = st.scene.walkerRoom(), rn = room ? st.scene.roomName(room) : "";
    let words = "";
    if (st.carry) return;
    if (atWayOut()) words = "The door out. Enter goes out to the green.";
    else
    if (b.length) words = `Beside the ${nameOf(b[st.pick])}${b.length > 1 ? `, and ${b.length - 1} more` : ""}.`;
    else if (rn) words = `In the ${rn.toLowerCase()}.`;
    if (words !== st.said) { st.said = words; say(words); }
  }

  /* ---- Arrange ----
     carry: { id, from, base, turned, at, why }: from is the entry it was picked up from (null from the Cache), base the entry
     whose surface it goes on (from, or the thing's default), at where it would go now, and why not, or "". */
  function showCarry(holder = st.w) {
    /* carried by the gorilla, or anywhere but under the pointer, the thing is drawn in the room again */
    if (fl && !holder.float) land();
    const c = st.carry, g = cat.grids[o.step], deskE = deskOf(st.room.entries());
    /* where it was held from last (the gorilla, or the pointer), so a turn keeps it there */
    st.holder = holder;
    /* held from anywhere but the pointer (the gorilla walking, the Cache), the next press or move puts it under the pointer again */
    if (!holder.here) st.carrySq = "";
    paintCarry();
    if (!c) { st.scene.setMarks(null); return; }
    const shape = { ...c.base, ...(c.turned != null && !c.base.desk && !c.base.wall ? { r: c.turned } : {}) };
    /* picked up by a press, it stays where it stood until the pointer moves it (it jumped to the gorilla's side, release 396) */
    c.at = holder.stay ? holder.stay : snapToPair(st.room, cat, carriedSpot(cat, g, shape, holder, deskE, st.view));
    c.why = c.at ? st.room.whyNot(c.at) : "desk";
    if (c.at) c.shown = c.at;
    else if (!c.shown && c.from) c.shown = c.from;
    invalidate(); lay();
    const m = c.at || c.shown;
    st.scene.setMarks(m ? { ...marksOf(cat, g, m, deskE), ok: !c.why } : null);
  }
  /* a layout a newer version of the site made is shown as the default room and never saved over: Arrange stays off */
  const refuseNewer = () => { if (!st.newer) return false; say(NEWER); return true; };
  function pickUp(id, { stay = false } = {}) {
    if (st.carry || o.readOnly || (cat.things[id] && cat.things[id].fixed) || refuseNewer()) return;
    const from = st.room.take(id);
    if (!from) return;
    st.carry = { id, from, base: from, turned: from.desk || from.wall ? null : from.r || 0 };
    showCarry(stay ? { stay: from, here: true } : st.w);
    say(`Picked up the ${nameOf(id)}. Walk to carry it, R turns it, Enter sets it down, Escape puts it back.`);
  }
  function takeOut(id) {
    if (st.carry || o.readOnly || refuseNewer()) return;
    const d = cat.defaults[o.step][id], base = d ? { id, ...d } : { id, room: cat.grids[o.step].rooms[0].id, at: [0, 0], r: 0 };
    st.carry = { id, from: null, base, turned: base.desk || base.wall ? null : base.r || 0 };
    showCarry();
    say(`Took the ${nameOf(id)} out of the Cache. Walk to where it goes, R turns it, Enter sets it down, Escape puts it back.`);
  }
  function turnCarried() {
    const c = st.carry;
    if (!c) return;
    if (c.base.desk) { say(`The ${nameOf(c.id)} turns with the desk.`); return; }
    if ((cat.things[c.id] || {}).turns === false) { say(`The ${nameOf(c.id)} does not turn.`); return; }
    if (c.base.wall) c.base = { ...c.base, wall: turnOf(c.at || c.base).wall };
    else c.turned = ((c.turned || 0) + 1) & 3;
    if (fl) { fl.key = null; aim(holderNow()); lay(() => paintFloat()); say(`Turned the ${nameOf(c.id)}.`); return; }
    let h = st.holder || st.w;
    if (h.stay) { const sp = spotOf(cat, cat.grids[o.step], c.at || h.stay); h = sp ? { x: (sp.bb[0] + sp.bb[3]) / 2, y: (sp.bb[1] + sp.bb[4]) / 2, facing: [0, 1], here: true } : st.w; }
    showCarry(h);
    say(`Turned the ${nameOf(c.id)}.`);
  }
  function setDown() {
    const c = st.carry;
    if (!c) return;
    if (!c.at) { say(`Take the ${nameOf(c.id)} to the desk.`); return; }
    const why = st.room.whyNot(c.at);
    if (why) { say(whyWords(why, nameOf(c.id))); return; }
    st.room.put(c.at);
    st.carry = null;
    paintCarry();
    commit(`Set down the ${nameOf(c.id)}.`);
  }
  function putBack() {
    const c = st.carry;
    if (!c) return false;
    st.carry = null;
    paintCarry();
    if (fl) fl.landing = true;
    if (c.from) st.room.put(c.from);
    st.scene.setMarks(null);
    invalidate(); lay();
    say(c.from ? `Put the ${nameOf(c.id)} back.` : `The ${nameOf(c.id)} is back in the Cache.`);
    return true;
  }
  function commit(words) {
    if (st.newer) { say(NEWER); return; }
    if (fl) fl.landing = true;
    st.layout = { ...st.layout, things: st.room.entries() };
    const placed = new Set(st.layout.things.map((e) => e.id));
    st.cache = st.cache.filter((id) => !placed.has(id));
    freeNow();
    if (!st.free(st.w.x, st.w.y)) placeWalker();
    st.scene.setMarks(null);
    invalidate(); lay();
    const ok = o.save(st.layout);
    o.say(ok ? `${words} Saved.` : `${words} It could not be saved on this device.`);
    paintCache();
  }

  /* ---- the Cache ---- */
  function paintCache() {
    const rows = dlg.querySelector("[data-cache-rows]");
    rows.innerHTML = st.cache.length ? st.cache.map((id) => `<li class="qcache__row"><span class="qcache__name">${(cat.things[id] || {}).name || id}</span><button type="button" class="btn btn--small" data-take="${id}">Take out</button></li>`).join("")
      : `<li class="qcache__row"><span class="qcache__name">Everything you own is placed.</span></li>`;
    cacheBtn.textContent = st.cache.length ? `Cache (${st.cache.length})` : "Cache";
  }
  dlg.addEventListener("click", (e) => {
    const b = e.target.closest("[data-take]");
    if (b) { dlg.close(); el.focus(); takeOut(b.dataset.take); return; }
    if (e.target.closest("[data-closes]")) dlg.close();
  });
  cacheBtn.addEventListener("click", () => { paintCache(); dlg.showModal(); });
  carryBtns[0].addEventListener("click", () => { turnCarried(); el.focus({ preventScroll: true }); });
  carryBtns[1].addEventListener("click", () => { setDown(); el.focus({ preventScroll: true }); });
  carryBtns[2].addEventListener("click", () => { putBack(); el.focus({ preventScroll: true }); });
  arrangeBtn.addEventListener("click", () => {
    if (!st.arranging && refuseNewer()) return;
    st.arranging = !st.arranging;
    arrangeBtn.setAttribute("aria-pressed", String(st.arranging));
    paintHelp();
    say(st.arranging ? "Arrange is on: press a thing to hold it and press again where it goes, or drag it there. R or the mouse wheel turns it." : "Arrange is off.");
  });

  /* ---- walking: the keys while the room has focus, and a tap on the floor ---- */
  st.keys = bindKeys(el, {
    view: () => st.view, reduced: reducedNow,
    onStep: (d) => { if (stepSquare(st.w, cat.grids[o.step], st.free, d[0], d[1])) moved(); },
  });
  el.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "escape") { e.preventDefault(); if (!putBack()) { if (o.escape) o.escape(); else (o.tools && !menuBox ? arrangeBtn : el).focus(); } return; }
    if (k === "l" && o.onLook) { e.preventDefault(); o.onLook(); return; }
    /* a visit arranges nothing, but its door still leads out (/town/visit/) */
    if (o.readOnly) { if (k === "enter" && atWayOut()) { e.preventDefault(); o.onExit(); } return; }
    if (k === "e") { e.preventDefault(); if (st.carry) setDown(); else if (st.beside.length) pickUp(st.beside[st.pick]); else say("Nothing is beside you to pick up."); }
    else if (k === "n" && !st.carry && st.beside.length > 1) { e.preventDefault(); st.pick = (st.pick + 1) % st.beside.length; st.said = ""; lookAround(); }
    else if (k === "r" && st.carry) { e.preventDefault(); turnCarried(); }
    else if (k === "enter" && st.carry) { e.preventDefault(); setDown(); }
    else if (k === "enter" && atWayOut()) { e.preventDefault(); o.onExit(); }
  });
  function moved() {
    st.scene.moveWalker(st.w.x, st.w.y);
    if (st.carry) showCarry();
    lookAround();
    wake();
  }
  /* A press: with Arrange on, a thing is picked up. Dragged, it follows the pointer and is set down where it is let go. Pressed
     and let go without a drag (a click, or a tap on a touch screen), it stays held: it follows the mouse, the Turn, Set down
     and Put back buttons show, R or the wheel turns it. While it is held, a press on the floor moves it there and a drag
     carries it under the finger or the mouse; it is set down where it is let go if it fits there, and otherwise it stays
     held where it is, its squares red, so nothing jumps back across the room (release 396). A press off the floor (a wall,
     the sky) leaves it where it is. With Arrange off, the gorilla walks to the square pressed, over free squares. */
  let drag = null, held = false;
  /* the floor square under a pointer, as a key, or "" off the floor */
  const squareAt = (e) => {
    const r = canvas.getBoundingClientRect(), h = st.scene.hitAt(e.clientX - r.left, e.clientY - r.top);
    return h.square ? { key: `${h.square.room}:${h.square.i}:${h.square.j}`, sq: h.square } : null;
  };
  /* the thing goes where the pointer is, held from the square under it; only when that square changes, so a move within one
     square costs nothing */
  const carryTo = (e) => {
    const s0 = squareAt(e);
    if (!s0) return false;
    if (s0.key === st.carrySq) return true;
    st.carrySq = s0.key;
    const rm = cat.grids[o.step].rooms.find((x) => x.id === s0.sq.room);
    showCarry({ x: rm.x0 + (s0.sq.i + 0.5) * 0.5, y: rm.y0 + (s0.sq.j + 0.5) * 0.5, facing: [0, 1], here: true });
    return true;
  };
  /* ---- a thing held under the pointer (release 399): its picture, on a canvas of its own over the room, follows the finger or the
     mouse continuously, moved by a transform and never drawn again while it moves; the squares where it would land (the marks)
     snap to the nearest that it covers, green where it fits and red where it does not, on a second canvas over the room that is
     painted again only when they change. The room under them is not drawn again until the thing lands: set down, put back, or
     carried by the gorilla, when the room draws it in its place and the float goes in the same frame. ---- */
  let fl = null;
  const local = (e) => { const r = fl ? fl.rect : canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const overlay = () => {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    Object.assign(c.style, { position: "absolute", left: `${canvas.offsetLeft}px`, top: `${canvas.offsetTop}px`, pointerEvents: "none" });
    return c;
  };
  /* the entry the room holds for the thing, and the point on the screen of its middle, where the pointer holds it */
  const heldEntry = () => st.carry && (st.carry.at || st.carry.shown || st.carry.from);
  const middleOf = (e) => {
    const sp = e && spotOf(cat, cat.grids[o.step], e, deskOf(st.room.entries()));
    return sp ? { a: st.scene.screenOf((sp.bb[0] + sp.bb[3]) / 2, (sp.bb[1] + sp.bb[4]) / 2, sp.bb[2]), z: sp.bb[2] } : null;
  };
  /* the thing's picture, drawn into the float, placed with its middle at the point held */
  function paintFloat() {
    if (!fl || !st.scene) return false;
    const pic = st.scene.pictureOf(fl.id), m = middleOf(heldEntry());
    if (!pic || !m) return false;
    const cv = fl.cv;
    if (cv.width !== pic.w || cv.height !== pic.h) { cv.width = pic.w; cv.height = pic.h; }
    const x = cv.getContext("2d");
    x.clearRect(0, 0, cv.width, cv.height);
    x.drawImage(pic.bmp, pic.src[0], pic.src[1], pic.src[2], pic.src[3], 0, 0, pic.w, pic.h);
    cv.style.width = `${pic.box[2]}px`; cv.style.height = `${pic.box[3]}px`;
    fl.off = [pic.box[0] - m.a[0], pic.box[1] - m.a[1]];
    fl.z = m.z;
    placeFloat();
    return true;
  }
  /* at a whole device pixel, as the room draws its pictures, so the thing is as sharp held as it was standing */
  const placeFloat = () => {
    const d = Math.max(1, window.devicePixelRatio || 1), px = (v) => Math.round(v * d) / d;
    fl.cv.style.transform = `translate(${px(fl.a[0] + fl.off[0])}px, ${px(fl.a[1] + fl.off[1])}px)`;
  };
  /* the float begins where the room drew the thing, so nothing moves when it is lifted */
  function startFloat() {
    if (fl || !st.carry || !st.scene) return !!fl;
    const m = middleOf(heldEntry());
    if (!m) return false;
    fl = { id: st.carry.id, cv: overlay(), ml: overlay(), a: m.a.slice(), a0: m.a.slice(), p0: [0, 0], off: [0, 0], z: m.z, key: null, holder: null, landing: false, rect: canvas.getBoundingClientRect() };
    Object.assign(fl.ml.style, { width: canvas.style.width, height: canvas.style.height });
    fl.cv.style.willChange = "transform"; fl.cv.style.transformOrigin = "0 0";
    if (!paintFloat()) { fl = null; return false; }
    el.append(fl.ml, fl.cv);
    st.scene.marksOn(fl.ml);
    st.scene.hold(fl.id);
    const c = st.carry, g = cat.grids[o.step], at = heldEntry();
    fl.key = JSON.stringify(c.at || null);
    if (at) st.scene.setMarks({ ...marksOf(cat, g, at, deskOf(st.room.entries())), ok: !c.why });
    return true;
  }
  /* the float goes: the room draws the thing again (when it lands, the room has already drawn it where it lands) */
  function dropFloat() {
    if (!fl) return;
    const f = fl;
    fl = null;
    if (st.scene) { st.scene.marksOn(null); st.scene.hold(null); }
    f.cv.remove(); f.ml.remove();
    wake();
  }
  /* the thing lands: the room is laid out with it where it is now, and the float goes once that is drawn (lay) */
  function land() { if (fl) { fl.landing = true; lay(); } }
  /* where the thing would land, held at the point a (the canvas's CSS pixels): only when that changes are the marks drawn again */
  function aim(holder) {
    const c = st.carry, g = cat.grids[o.step];
    if (!c || !holder) return false;
    fl.holder = holder;
    const deskE = deskOf(st.room.entries()), shape = { ...c.base, ...(c.turned != null && !c.base.desk && !c.base.wall ? { r: c.turned } : {}) };
    const sp = snapToPair(st.room, cat, carriedSpot(cat, g, shape, holder, deskE, st.view));
    /* off the floor, a floor or wall thing keeps the squares it had; a desk thing away from the desk has none */
    if (!sp && kindOf(shape, cat) !== "desk") return false;
    const key = JSON.stringify(sp);
    if (key === fl.key) return true;
    fl.key = key;
    c.at = sp; c.why = sp ? st.room.whyNot(sp) : "desk";
    if (sp) c.shown = sp;
    const m = c.at || c.shown;
    st.scene.setMarks(m ? { ...marksOf(cat, g, m, deskE), ok: !c.why } : null);
    return true;
  }
  /* the pointer moved: the picture follows it exactly, and the squares below it snap; true when the pointer is over the floor */
  function floatTo(e) {
    const p = local(e);
    fl.a[0] = fl.a0[0] + p[0] - fl.p0[0]; fl.a[1] = fl.a0[1] + p[1] - fl.p0[1];
    placeFloat();
    return aim(holderNow());
  }
  /* the point held, in the world, at the height of the thing's foot */
  const holderNow = () => { const [x, y] = st.scene.worldAt(fl.a[0], fl.a[1], fl.z); return { x, y, facing: [0, 1], here: true, float: true }; };
  /* a press holds the thing from where it is pressed: on its picture, by that point; beside it, its middle comes to the pointer */
  function grab(e, onIt = false) {
    if (!fl && !startFloat()) return carryTo(e);
    fl.rect = canvas.getBoundingClientRect();
    const p = local(e), b = fl.cv.getBoundingClientRect();
    const inside = onIt || (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom);
    fl.p0 = p; fl.a0 = inside ? fl.a.slice() : p.slice();
    return floatTo(e);
  }
  /* every relayout of the room; when the latest is drawn, a float that has landed goes, and then the work after it */
  let layN = 0;
  function lay(after = null) {
    const n = ++layN;
    return st.scene.relayout(shownLayout()).then(() => {
      if (n !== layN) return;
      if (fl && fl.landing) dropFloat();
      if (after) after();
      schedulePrep();
    }, () => {});
  }
  /* let go of a thing held under the pointer: set down where it fits; where it does not, it stays held there, and why is said */
  const letGo = () => {
    const c = st.carry;
    if (!c) { held = false; return; }
    if (!c.why && c.at) { setDown(); if (!st.carry) held = false; return; }
    held = true;
    say(whyWords(c.why === "desk" ? "" : c.why, nameOf(c.id)) || `Take the ${nameOf(c.id)} to the desk.`);
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.target !== canvas) return;
    const r = canvas.getBoundingClientRect(), h = st.scene.hitAt(e.clientX - r.left, e.clientY - r.top);
    el.focus({ preventScroll: true });
    if (held && !st.carry) held = false;
    if (held && st.arranging) {
      /* a press while holding: the thing moves under the pointer, and the press's end decides */
      drag = { id: st.carry.id, x: e.clientX, y: e.clientY, moved: true, held: true, floor: grab(e) };
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    if (st.arranging && !o.readOnly && h.thing && !st.carry) { pickUp(h.thing.id, { stay: true }); if (st.carry) grab(e, true); drag = { id: h.thing.id, x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); return; }
    if (h.thing && !st.arranging) say(`The ${nameOf(h.thing.id)}.`);
    if (h.square) walkTo(h.square);
  });
  el.addEventListener("pointermove", (e) => {
    if (!st.carry) return;
    if (drag) {
      /* a float follows from the first pixel, so nothing jumps; a press must move 6 px to count as a drag rather than a press
         that holds */
      const onFloor = fl ? floatTo(e) : false;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.moved = true;
      if (fl ? onFloor : carryTo(e)) drag.floor = true;
      return;
    }
    if (held && e.pointerType === "mouse" && e.target === canvas) { if (fl) floatTo(e); else carryTo(e); }
  });
  const endDrag = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!st.carry) return;
    if (e.type === "pointercancel") { held = true; return; }
    if (d.held) { if (d.floor) letGo(); return; }
    if (!d.moved) { held = true; say(`Holding the ${nameOf(st.carry.id)}. Move it where it goes and press again to set it down${(cat.things[st.carry.id] || {}).turns === false ? "" : "; R or the mouse wheel turns it"}.`); return; }
    letGo();
  };
  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
  /* the wheel turns a thing held or dragged, a quarter at a time */
  let wheelAt = 0;
  el.addEventListener("wheel", (e) => {
    if (!st.carry) return;
    e.preventDefault();
    const t = performance.now();
    if (t - wheelAt < 180) return;
    wheelAt = t;
    turnCarried();
  }, { passive: false });
  /* the way over free squares to a square, square by square (a breadth-first walk) */
  function walkTo(sq) {
    const g = cat.grids[o.step], rm = g.rooms.find((x) => x.id === sq.room), goal = [rm.x0 + (sq.i + 0.5) * 0.5, rm.y0 + (sq.j + 0.5) * 0.5];
    if (!st.free(goal[0], goal[1])) return false;
    const key = (x, y) => `${Math.round(x * 4)},${Math.round(y * 4)}`, start = [Math.round((st.w.x - 0.25) * 2) / 2 + 0.25, Math.round((st.w.y - 0.25) * 2) / 2 + 0.25];
    const prev = new Map([[key(...start), null]]), todo = [start];
    const steps = [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5], [0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75]];
    let found = null;
    while (todo.length && !found && prev.size < 4000) {
      const p = todo.shift();
      for (const [dx, dy] of steps) {
        const q = [p[0] + dx, p[1] + dy], k = key(...q);
        if (prev.has(k) || !st.free(q[0], q[1])) continue;
        prev.set(k, p); todo.push(q);
        if (Math.hypot(q[0] - goal[0], q[1] - goal[1]) < 0.3) { found = q; break; }
      }
    }
    if (!found) return false;
    const path = [];
    for (let p = found; p; p = prev.get(key(...p))) path.unshift(p);
    st.path = path.slice(1);
    if (reducedNow()) { const end = st.path[st.path.length - 1]; st.w.x = end[0]; st.w.y = end[1]; st.path = null; moved(); return true; }
    wake();
    return true;
  }

  /* ---- the frames: only while something moves ---- */
  function frame(now) {
    st.raf = 0;
    if (!st.alive || !st.scene) return;
    const dt = Math.min(0.1, (now - (st.last || now)) / 1000);
    st.last = now;
    let busy = false;
    const d = st.keys.dir();
    if (d) { if (move(st.w, st.free, d[0], d[1], dt)) moved(); busy = true; }
    else if (st.path && st.path.length) {
      const [tx, ty] = st.path[0], dx = tx - st.w.x, dy = ty - st.w.y, len = Math.hypot(dx, dy);
      /* the first frame after a rest has no time in it: no step is taken, and that is not a blocked way */
      if (len < 0.05) st.path.shift();
      else if (dt <= 0) { /* wait for the next frame */ }
      else if (!move(st.w, st.free, dx / len, dy / len, Math.min(dt, len / 2.2))) st.path = null;
      else moved();
      busy = true;
    } else st.scene.rest();
    if (st.scene.follow(dt, { reduced: reducedNow() })) busy = true;
    /* a flame or a hung thing moving: a dozen frames a second is enough for it, while the room is on screen; it waits while a thing
       is held under the pointer, so only the thing and its squares are drawn as it moves (release 399). It waits too while a copy
       of the picture stands over the canvas (a reframe's glide, a turn, a refit): the canvas is hidden then, and each of its
       draws still costs the page a frame's commit of the whole canvas, about 18 ms at 1280 by 900 on the gate's slowed browser,
       which made a reframe's glide stutter (measured December 11, 2026) */
    if (st.seen && !fl && !document.hidden && !reducedNow() && st.scene.moving) {
      if (!ghost && now - (st.animAt || 0) >= 80) { st.animAt = now; st.scene.animate(now / 1000); }
      busy = true;
    }
    if (busy) wake();
    else st.last = 0;
  }
  function wake() { if (!st.raf && st.alive) st.raf = requestAnimationFrame(frame); }
  el.addEventListener("keydown", () => { st.input = performance.now(); wake(); });
  /* the moving things run only while the room is on screen and the page is shown */
  st.seen = true;
  if (typeof IntersectionObserver === "function") { st.io = new IntersectionObserver((es) => { st.seen = es.some((x) => x.isIntersecting); if (st.seen) wake(); }); st.io.observe(el); }
  const onVisible = () => { if (!document.hidden) wake(); };
  document.addEventListener("visibilitychange", onVisible);
  el.addEventListener("focus", () => lookAround());

  /* after a refit, a thing held under the pointer stays where it was held; one the gorilla carries stays beside it */
  const stayHolder = () => (held && st.carry && (st.carry.at || st.carry.shown) ? { stay: st.carry.at || st.carry.shown, here: true } : st.w);
  /* ---- a refit: when the host's box changes (a window resized, a phone turned) the scene is opened again at the new size,
     keeping the walker, a thing carried, the view and Arrange; the picture shown is held, as in a turn, until the new one is ready ---- */
  let refitTimer = 0, refitting = false;
  async function refit() {
    refitTimer = 0;
    if (!st.alive || !st.scene) return;
    if (refitting) { refitTimer = setTimeout(refit, 150); return; }
    const [w, h] = boxNow(), [uw, uh] = st.boxUsed || [w, h];
    if (o.cover) {
      /* a window: a small change moves the window over the same pictures; a large one (the scale, the camera, the pixel ratio)
         opens the scene again behind the picture held */
      if (w === uw && h === uh) return;
      /* a thing held under the pointer lands where it would land, and is held there still (the next press takes it up again) */
      if (fl) fl.landing = true;
      if ((st.camera ?? (w < NARROW ? "room" : "house")) === st.cameraUsed && st.scene.resize([w, h])) {
        for (const r of [...ready.values()]) if (!r.scene.resize([w, h])) { invalidate(); break; }
        st.boxUsed = [w, h]; st.keepS = st.scene.S;
        if (st.carry) showCarry(stayHolder());
        return;
      }
      dropFloat();
    } else if (Math.abs(w - uw) <= 24 && Math.abs(h - uh) <= 24) return;
    refitting = true;
    const mine = (st.framing = {});
    holdCopy();
    st.keepS = null;
    try { await open(); if (st.alive && st.carry) showCarry(stayHolder()); } catch { /* the held picture goes when the box next changes */ } finally { refitting = false; if (st.framing === mine) unghost(); }
  }
  if (typeof ResizeObserver === "function") { st.ro = new ResizeObserver(() => { clearTimeout(refitTimer); refitTimer = setTimeout(refit, 150); }); st.ro.observe(host); }

  /* ---- Look around: what is in the room the gorilla is in, and where, in the order of the drawing; choosing one walks the
     gorilla to the free square beside it (the same walk as a tap) ---- */
  const COMPASS = { N: "north", S: "south", W: "west", E: "east" };
  function whereWords(e, bb, rm) {
    if (e.desk) return "on the desk";
    if (e.wall) return COMPASS[e.wall] ? `on the ${COMPASS[e.wall]} wall` : "on the wall";
    const fx = ((bb[0] + bb[3]) / 2 - rm.x0) / Math.max(1e-6, rm.x1 - rm.x0), fy = ((bb[1] + bb[4]) / 2 - rm.y0) / Math.max(1e-6, rm.y1 - rm.y0);
    const ns = fy < 1 / 3 ? "north" : fy > 2 / 3 ? "south" : "", we = fx < 1 / 3 ? "west" : fx > 2 / 3 ? "east" : "";
    if (ns && we) return `in the ${ns}-${we} corner`;
    if (ns || we) return `by the ${ns || we} wall`;
    return "in the middle";
  }
  function lookItems() {
    if (!st.scene || st.carry) return [];
    const g = cat.grids[o.step], id = st.scene.walkerRoom(), rm = id && g.rooms.find((r) => r.id === id);
    if (!rm) return [];
    const entries = st.room.entries();
    return st.scene.items.filter((it) => it.room === id).map((it) => {
      const e = entries.find((x) => (x.key ?? x.id) === it.key) || {};
      return { key: it.key, id: it.id, name: (cat.things[it.id] || {}).name || it.id, where: whereWords(e, it.bb, rm), bb: it.bb, room: id };
    });
  }
  function lookTo(key) {
    const it = lookItems().find((x) => x.key === key);
    if (!it) return false;
    const g = cat.grids[o.step], rm = g.rooms.find((r) => r.id === it.room), [x0, y0, , x1, y1] = it.bb;
    const gap = (x, y) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
    const nm = nameOf(it.id);
    if (gap(st.w.x, st.w.y) <= 0.5) { st.beside = []; lookAround(); say(`Beside the ${nm}.`); return true; }
    const sq = [];
    for (let j = 0; j < rm.ny; j++) for (let i = 0; i < rm.nx; i++) {
      const x = rm.x0 + (i + 0.5) * 0.5, y = rm.y0 + (j + 0.5) * 0.5;
      if (st.free(x, y)) sq.push({ room: rm.id, i, j, d: gap(x, y), w: Math.hypot(x - st.w.x, y - st.w.y) });
    }
    sq.sort((a, b) => a.d - b.d || a.w - b.w);
    for (const c of sq.slice(0, 16)) if (walkTo(c)) { say(`Walking to the ${nm}.`); return true; }
    say(`The way to the ${nm} is blocked.`);
    return false;
  }

  readMine(); freeNow();
  /* the short line until Arrange is on; the keys for arranging, and the Cache, only while arranging (plans/quiet.md) */
  function paintHelp() {
    help.textContent = st.arranging && !o.readOnly ? HELP : HELP_VISIT;
    cacheBtn.hidden = !st.arranging;
  }
  paintHelp();
  tools.hidden = !!o.readOnly;
  await open();
  lookAround(); st.said = "";
  paintCache();

  return {
    get scene() { return st.scene; },
    get layout() { return st.layout; },
    get cache() { return st.cache; },
    walker: () => ({ x: st.w.x, y: st.w.y, facing: st.w.facing }),
    carrying: () => (st.carry ? { id: st.carry.id, at: st.carry.at, why: st.carry.why } : null),
    /* the person's data changed (a purchase, a new step, the theme) */
    async update(next) {
      const stepChanged = next.step !== o.step || next.kind !== o.kind;
      o = { ...o, ...next };
      roomFor();
      if (st.carry) putBack();
      readMine(); freeNow();
      st.keepS = null;
      if (stepChanged) { st.w = null; st.camera = null; }
      await open();
      paintCache();
    },
    async turn(dir) {
      const from = st.view;
      st.view = (((st.view + (dir < 0 ? -1 : 1)) % 4) + 4) % 4;
      if (!st.carry && showReady(st.view, from)) { lookAround(); schedulePrep(); return; }
      const mine = (st.framing = {});
      holdCopy();
      try { await open({ keepAhead: true }); } finally { if (st.framing === mine) unghost(); }
    },
    /* the camera: a room's id fills the box with that room, "" shows the whole house, null the default for the width */
    async frame(id) {
      const camera = id === "" ? "house" : id;
      /* the view already shown, at its own scale and with no other move under way: nothing to glide or paint again (on a wide
         screen, Whole house when the whole house shows glided a copy for 600 ms and painted the same picture again) */
      if (!ghost && st.scene && camera === st.cameraUsed && st.keepS == null) { st.camera = camera; return; }
      const mine = (st.framing = {});
      await glide(camera);
      if (st.framing !== mine) return;
      st.camera = camera; st.keepS = null;
      try { await open(); } finally { if (st.framing === mine) unghost(); }
    },
    roomList: () => cat.grids[o.step].rooms.map((r) => ({ id: r.id, name: r.name })),
    /* the room the camera shows: one chosen, or on a narrow screen the walker's; "" for the whole house */
    cameraRoom: () => (st.camera === "house" ? "" : st.camera || (st.scene && st.scene.follows ? st.scene.walkerRoom() || "" : "")),
    look: () => lookItems().map(({ key, name, where }) => ({ key, name, where })),
    lookTo,
    putBack,
    arranging: () => st.arranging,
    focus: () => el.focus(),
    destroy() { dropFloat(); st.alive = false; clearTimeout(refitTimer); if (st.ro) st.ro.disconnect(); document.removeEventListener("visibilitychange", onVisible); document.removeEventListener("pointerdown", touched, true); document.removeEventListener("keydown", touched, true); if (st.io) st.io.disconnect(); st.keys.stop(); if (st.raf) cancelAnimationFrame(st.raf); tools.remove(); if (menuBox) menuBox.remove(); dlg.remove(); help.remove(); host.replaceChildren(); },
    said: () => live.textContent,
    nearestFree: (id) => nearestFree(st.room, cat, cat.grids[o.step], { id, ...(cat.defaults[o.step][id] || {}) }),
  };
}
