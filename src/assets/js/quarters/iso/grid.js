/* The house as one grid of places (WQ10, plans/wq10-phase45.md, phase 4): the isometric inside with a button over
   each place, a roving group like the month calendar of Stats (stats/viz-month.js). One Tab stop; the arrow keys
   move among the places. It is not role=grid, because the room has no rows or columns to announce, and not
   application, which would turn off a screen reader's browse mode.

   gridMarkup(house, opts) is pure and returns the SVG as text, for the node test. mountGrid(host, house, opts)
   draws it into the page and wires the keys. describeHouse(house, opts) says every open place in words.

   Written fresh for the site. */

import { tweenFrame } from "./camera.js";

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const r1 = (v) => Math.round(v * 10) / 10;
/* the least a place may measure on the screen, in px: WCAG 2.5.8 (Target Size, minimum) */
export const MIN_PX = 24;

/* What the picture needs besides the house's own drawing: a hit takes the pointer and is clear, the focused one
   gets a ring that keeps its width on the screen, a dot marks each place (hidden by Hide spots, except on the
   place the keyboard is on). */
export const GRID_CSS = [
  ".hgrid{display:block;width:100%;height:100%}",
  ".hgrid__hit{fill:transparent;stroke:none;pointer-events:all;cursor:pointer;outline:none;vector-effect:non-scaling-stroke}",
  ".hgrid__hit:focus-visible{stroke:var(--focus);stroke-width:3px}",
  ".hgrid__dot{fill:var(--accent);stroke:var(--bg-0);stroke-width:1.5px;vector-effect:non-scaling-stroke;pointer-events:none}",
  ".qscene.is-bare .hgrid__hit:not(:focus-visible)+.hgrid__dot{display:none}",
].join("");

/* a hit's shape: the hull of the thing's corners on the screen, and a clear rectangle about its center when the
   hull is smaller than min units either way. Both run the same way round, so the two add and never cancel. */
function hitPath(h, min = 0) {
  const pts = Array.isArray(h.pts) && h.pts.length >= 3 ? h.pts : [[h.x, h.y], [h.x + h.w, h.y], [h.x + h.w, h.y + h.h], [h.x, h.y + h.h]];
  const turn = pts.reduce((s, q, i) => s + (q[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * q[1]), 0);
  const ring = turn >= 0 ? pts : [...pts].reverse();
  let d = `M${ring.map((q) => `${r1(q[0])} ${r1(q[1])}`).join("L")}Z`;
  if (h.w < min || h.h < min) {
    const w = Math.max(h.w, min), t = Math.max(h.h, min), x = h.x + h.w / 2 - w / 2, y = h.y + h.h / 2 - t / 2;
    d += `M${r1(x)} ${r1(y)}H${r1(x + w)}V${r1(y + t)}H${r1(x)}Z`;
  }
  return d;
}
const centerOf = (h) => [r1(h.x + h.w / 2), r1(h.y + h.h / 2)];

/* The SVG as text. opts:
     labelOf(hit)  the place's name and what stands there, "Desk: a typewriter"
     opensOf(place) the id of the sheet it opens
     name          the step's name; the group is "Inside the <name>"
     mode          "light" or "dark", the page's own
     stop          the place that holds the Tab stop; the first when it is not here
     frame         the viewBox shown; the house's whole one when none
     unit          viewBox units in a screen px, for the least size of a hit and the dot (1 when unknown) */
export function gridMarkup(house, opts = {}) {
  const { labelOf = (h) => h.place, opensOf = () => "quarters-sheet", name = "quarters", mode = "light", frame = house.viewBox, unit = 1, framed = null } = opts;
  const focused = !!(framed && house.rooms.some((r) => r.id === framed));
  const here = house.hits.some((h) => h.place === opts.stop) ? opts.stop : house.hits.length ? house.hits[0].place : null;
  const hits = house.hits.map((h) => {
    const c = centerOf(h);
    return `<path class="hgrid__hit" role="button" tabindex="${h.place === here ? 0 : -1}" aria-label="${esc(labelOf(h))}" aria-haspopup="dialog" data-place="${esc(h.place)}" data-opens="${esc(opensOf(h.place))}" data-room="${esc(h.room)}" d="${hitPath(h, MIN_PX * unit)}"/>`
      + `<circle class="hgrid__dot" cx="${c[0]}" cy="${c[1]}" r="${r1(5 * unit)}" aria-hidden="true"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="hs t-${house.time} m-${mode}${focused ? " focus" : ""} hgrid quarters-house__svg" viewBox="${frame.join(" ")}" style="${house.vars}" role="group" aria-label="Inside the ${esc(name)}" aria-describedby="quarters-describe" data-quarters-grid data-calm-grid>`
    + `<style>${house.css}${GRID_CSS}</style><g class="hgrid__art" aria-hidden="true">${focused ? house.body.split(`class="rm" data-room="${framed}"`).join(`class="rm on" data-room="${framed}"`) : house.body}</g><g class="hgrid__hits">${hits}</g></svg>`;
}

/* The room in words: today's sentence first (opts.lead), then one sentence for each room that has places, named
   through labelOf, so a thing the view does not draw is still named; at dusk and night, the lamp when it is lit. */
export function describeHouse(house, { lead = "", roomName = null, labelOf = (h) => h.place } = {}) {
  const nameOf = (r) => (roomName ? roomName(r) : r.name);
  const item = (h) => labelOf(h).replace(/^([^:]+): /, (m, a) => `${a.replace(/^./, (c) => c.toLowerCase())}, `);
  const out = lead ? [String(lead).trim()] : [];
  for (const r of house.rooms) {
    const list = house.hits.filter((h) => h.room === r.id);
    if (list.length) out.push(`${nameOf(r)}: ${list.map(item).join("; ")}.`);
  }
  if (house.things.some((t) => t.lit)) out.push("The desk lamp is lit.");
  return out.join(" ");
}

/* Draw the grid into host and wire it. opts: labelOf, opensOf, name, mode, stop, as gridMarkup; framed, the id of
   the room the camera is on (none: the whole house); frame, a viewBox to open on instead; onRoom(roomId), called
   when the stop moves into another room, by a key or a press.
   Returns { svg, at, focusPlace, frame, destroy }:
     at()                         the place that holds the Tab stop
     focusPlace(place, {focus})   move the stop there, and the focus unless focus is false
     frame(box)                   set the viewBox, and fit each place to it; frame() reads it
     glide(box, {reduced})        move the camera to box in 650 ms, on a layer of its own; { cancel, done }
     focus(roomId)                keep that room bright and dim the rest; none: the whole house, nothing dimmed
     destroy()                    let go of the listeners */
export function mountGrid(host, house, opts = {}) {
  const { onRoom = null, framed = null } = opts;
  const room = (id) => house.rooms.find((r) => r.id === id);
  let cur = opts.frame || (framed && room(framed) ? room(framed).frame : house.viewBox);
  const size = () => { const b = host.getBoundingClientRect(); return [b.width || 640, b.height || 400]; };
  const perPx = (f) => { const [w, h] = size(); return 1 / Math.min(w / f[2], h / f[3]); };
  host.innerHTML = gridMarkup(house, { ...opts, frame: cur, unit: perPx(cur) });
  const svg = host.querySelector("svg.hgrid");
  /* the room the camera is on stays bright; the others are dimmed (house.js FOCUS_CSS); the whole house dims none */
  const focus = (id) => {
    const on = !!(id && house.rooms.some((r) => r.id === id));
    svg.classList.toggle("focus", on);
    for (const g of svg.querySelectorAll("g.rm")) g.classList.toggle("on", on && g.dataset.room === id);
  };
  const hits = house.hits, byPlace = new Map();
  for (const h of hits) {
    const el = svg.querySelector(`.hgrid__hit[data-place="${CSS.escape(h.place)}"]`);
    byPlace.set(h.place, { h, el, dot: el.nextElementSibling });
  }
  let stop = hits.some((h) => h.place === opts.stop) ? opts.stop : hits.length ? hits[0].place : null, lastRoom = stop ? byPlace.get(stop).h.room : null;
  const setStop = (place) => {
    if (!byPlace.has(place)) return;
    stop = place;
    for (const [p, x] of byPlace) x.el.setAttribute("tabindex", p === place ? "0" : "-1");
  };
  /* each place fits the frame: at least MIN_PX on the screen, its dot the same size at any zoom */
  const fit = () => {
    const u = perPx(cur);
    for (const { h, el, dot } of byPlace.values()) { el.setAttribute("d", hitPath(h, MIN_PX * u)); dot.setAttribute("r", r1(5 * u)); }
  };
  const moved = (place) => {
    setStop(place);
    const r = byPlace.get(place).h.room;
    if (r !== lastRoom) { lastRoom = r; if (onRoom) onRoom(r); }
  };
  const onFocus = (e) => { const el = e.target.closest && e.target.closest(".hgrid__hit"); if (el) moved(el.dataset.place); };
  const onClick = (e) => { const el = e.target.closest && e.target.closest(".hgrid__hit"); if (el) moved(el.dataset.place); };

  const cx = (h) => h.x + h.w / 2, cy = (h) => h.y + h.h / 2;
  const roomIds = house.rooms.map((r) => r.id).filter((id) => hits.some((h) => h.room === id));
  const onKey = (e) => {
    const el = e.target.closest && e.target.closest(".hgrid__hit");
    if (!el || e.altKey || e.metaKey) return;
    const i = hits.findIndex((h) => h.place === el.dataset.place);
    if (i < 0) return;
    const inRoom = hits.map((h, k) => k).filter((k) => hits[k].room === hits[i].room);
    const last = hits.length - 1;
    let j = i;
    switch (e.key) {
      case "ArrowRight": j = Math.min(last, i + 1); break;
      case "ArrowLeft": j = Math.max(0, i - 1); break;
      case "ArrowDown": case "ArrowUp": {
        const dir = e.key === "ArrowDown" ? 1 : -1;
        let best = -1, score = Infinity;
        for (const k of inRoom) {
          const dy = (cy(hits[k]) - cy(hits[i])) * dir;
          if (k === i || dy <= 0.5) continue;
          const s = dy + 2 * Math.abs(cx(hits[k]) - cx(hits[i]));
          if (s < score) { score = s; best = k; }
        }
        j = best >= 0 ? best : Math.max(0, Math.min(last, i + dir));
        break;
      }
      case "Home": j = e.ctrlKey ? 0 : inRoom[0]; break;
      case "End": j = e.ctrlKey ? last : inRoom[inRoom.length - 1]; break;
      case "PageDown": case "PageUp": {
        const at = roomIds.indexOf(hits[i].room) + (e.key === "PageDown" ? 1 : -1);
        if (at >= 0 && at < roomIds.length) j = hits.findIndex((h) => h.room === roomIds[at]);
        break;
      }
      case "Enter": case " ":
        e.preventDefault();
        if (!e.repeat) el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        return;
      default: return;
    }
    e.preventDefault();
    if (j !== i) byPlace.get(hits[j].place).el.focus({ preventScroll: true });
  };
  /* The camera's move. The viewBox is held at the frame the move starts from and the whole picture is moved and scaled
     with a transform on its own layer, which the compositor does without drawing the house again for each frame (a
     house of 1,300 elements drawn again 40 times in a second is more than a phone can do); at the end the viewBox is
     set to the frame reached and the transform goes, so the picture stays sharp where it rests. */
  let glideOn = null;
  const settle = () => {
    svg.style.transform = svg.style.transformOrigin = svg.style.willChange = "";
    svg.setAttribute("viewBox", cur.join(" "));
    fit();
  };
  const glide = (to, { reduced = false } = {}) => {
    if (glideOn) glideOn.cancel();
    const from = cur.slice(), [W, H] = size();
    const k = (f) => Math.min(W / f[2], H / f[3]), off = (f) => [(W - f[2] * k(f)) / 2, (H - f[3] * k(f)) / 2];
    const k0 = k(from), o0 = off(from);
    if (!reduced) { svg.style.willChange = "transform"; svg.style.transformOrigin = "0 0"; }
    const t = tweenFrame(from, to, (f) => {
      cur = f.slice();
      if (reduced || f.every((v, i) => v === to[i])) { settle(); return; }
      const a = k(f) / k0, o = off(f);
      svg.style.transform = `matrix(${a},0,0,${a},${k(f) * (from[0] - f[0]) + o[0] - a * o0[0]},${k(f) * (from[1] - f[1]) + o[1] - a * o0[1]})`;
    }, { reduced });
    const job = { cancel: () => { t.cancel(); if (glideOn === job) { glideOn = null; settle(); } }, done: t.done };
    glideOn = job;
    t.done.then(() => { if (glideOn === job) glideOn = null; });
    return job;
  };
  svg.addEventListener("focusin", onFocus);
  svg.addEventListener("click", onClick);
  svg.addEventListener("keydown", onKey);
  fit();

  return {
    svg,
    at: () => stop,
    focusPlace(place, { focus = true } = {}) {
      if (!byPlace.has(place)) return;
      if (focus) byPlace.get(place).el.focus({ preventScroll: true });
      else { setStop(place); lastRoom = byPlace.get(place).h.room; }
    },
    frame(box) {
      if (box) { if (glideOn) glideOn.cancel(); cur = box.slice(); svg.setAttribute("viewBox", cur.join(" ")); fit(); }
      return cur.slice();
    },
    glide,
    focus,
    destroy() {
      if (glideOn) glideOn.cancel();
      svg.removeEventListener("focusin", onFocus);
      svg.removeEventListener("click", onClick);
      svg.removeEventListener("keydown", onKey);
    },
  };
}
