/* Painting the house for one view: the layers of the inside, back to front, with light by time of day and one
   switch for each room's light. As in ../scene/paint.mjs one body serves every time and every switch: parts of
   a time carry only-day, only-dusk, only-night (or not-day), parts of a switch carry on-<room> or off-<room>, and
   the svg's classes (t-day, t-dusk, t-night, s-main, s-bunk, ...) choose what shows. STATE_CSS is that choice.

   Layers: the floors (one group for each room, so a room can be dimmed), the standing walls, the soft dark where
   walls meet the floor, the windows' sky, the strings of lights, the rugs, the sun's patches and the lights' pools
   on the floor, every shadow on the floor, then the things, the sills and the figures together in the kit's
   painter's order, each a group with its world box (for the live page's sort), and last the light that falls on
   what stands near a lamp. */

import { group, order, rbb } from "../kit.mjs";
import { leaves, bbOf, dirW, RIM_DEFS, STATE_RIM } from "../scene/lib.mjs";
import { hullOf } from "../scene/paint.mjs";
import { SWITCH_IDS } from "./house.mjs";
import { DECK } from "./deck.mjs";
import { fadeBoxes, drawParts, ROOMS, ROOM_IDS, DOORS, W, D, drawThing, roomAt, nearestRoom, r2, countEls } from "./hq-lib.mjs";

export const STATE_CSS = [
  ...[...SWITCH_IDS, "bowls"].map((s) => `.sx:not(.s-${s}) .on-${s},.sx.s-${s} .off-${s}{display:none}`),
  `.sx:not(.t-day) .only-day,.sx:not(.t-dusk) .only-dusk,.sx:not(.t-night) .only-night,.sx.t-day .not-day,.sx.t-night .not-night{display:none}`,
  `.sx.t-day .pool{opacity:.3}.sx.t-dusk .pool{opacity:.75}.sx.t-day .glow-top{opacity:.2}.sx.t-dusk .glow-top{opacity:.6}`,
  `.sx .glow-top{mix-blend-mode:screen}`,
  STATE_RIM,
  /* a thing in front of a figure fades so the figure reads through it (live.js, seeRun) */
  `.sx .sg>*{transition:opacity var(--seeT,.2s),fill-opacity var(--seeT,.2s),stroke-opacity var(--seeT,.2s)}.sx .see>*{opacity:.3}`,
  `.sx .see>path[fill="var(--vb-line)"]{opacity:1;fill-opacity:0;stroke-opacity:.45;stroke-width:1.6px}`,
  /* in the dark (night, dusk, the cellar, the dark page) the faded thing is a little more solid and its outline a pale line, so it reads clean and not as a dark haze */
  `.sx.t-night .see>*,.sx.t-dusk .see>*,.sx.cel .see>*,.sx.m-dark .see>*{opacity:.4}`,
  `.sx.t-night .see>path[fill="var(--vb-line)"],.sx.t-dusk .see>path[fill="var(--vb-line)"],.sx.cel .see>path[fill="var(--vb-line)"],.sx.m-dark .see>path[fill="var(--vb-line)"]{opacity:1;stroke:var(--vb-cream);stroke-opacity:.38}`,
  `@media (prefers-reduced-motion:reduce){.sx .sg{--seeT:0s}}`,
  /* lamplight on the walls and rim at dusk and night belongs to the lit room only */
].join("");
/* the focus option: a room that is not in focus is much dimmer and drawn at low detail: walls and the outlines of things
   only (no inner edges, no fine lines, no shadows, no light) */
export const FOCUS_CSS = [
  `.sx.focus.m-light .rm:not(.on){filter:url(#hdimL)}.sx.focus.m-dark .rm:not(.on){filter:url(#hdimD)}`,
  `.sx.focus .rm:not(.on) path[stroke-opacity]{stroke:none}`,
  `.sx.focus .rm:not(.on) path[fill=none],.sx.focus .rm.shd:not(.on){display:none}`,
].join("");
/* what the dimming does to a color: 30 percent of it, 70 percent of the page (a light page or a dark one) */
export const dimFilters = (pre = "h") => [["L", [0.953, 0.925, 0.875]], ["D", [0.086, 0.075, 0.059]]].map(([k, c]) => `<filter id="${pre}dim${k}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map((r) => [0, 1, 2].map((q) => (q === r ? ".3" : "0")).join(" ") + " 0 " + (c[r] * 0.7).toFixed(3)).join(" ")} 0 0 0 1 0"/></filter>`).join("");

const E = 1e-6;
const BAND = { x0: -3.6, x1: 0.15, y0: 4.0, y1: 7.6 };

export function paintHouse(h, o = {}) {
  const { R, shell, nodes, pre, pj, view, S } = h, n = R.num;
  // the rooms this house has (an earlier step has fewer: buildHouse's step option)
  const RIDS = h.roomIds || ROOM_IDS, has = (id) => RIDS.includes(id);
  const defs = [R.filters(), RIM_DEFS, dimFilters(pre)];
  const P = (pts) => pts.map((q) => q.map(n).join(" ")).join("L");
  const poly = (pts) => `M${P(pts)}Z`;
  const stop = (of, c, a) => `<stop offset="${of}" style="stop-color:var(--${c});stop-opacity:${a}"/>`;
  const radial = (id, c, a) => `<radialGradient id="${pre}${id}">${stop(0, c, a)}${stop(0.42, c, Math.round(a * 0.5 * 100) / 100)}${stop(1, c, 0)}</radialGradient>`;
  defs.push(radial("gw", "sx-warm", 0.62), radial("gb", "sx-bulb", 0.8));
  defs.push(`<linearGradient id="${pre}sky" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(1, "sx-sky-bot", 1)}</linearGradient>`);
  defs.push(`<linearGradient id="${pre}yard" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(0.55, "sx-sky-bot", 1)}${stop(0.56, "sx-sky-hill", 1)}${stop(1, "sx-sky-hill", 1)}</linearGradient>`);
  const rmc = (room) => (room && room !== "yard" ? `rm rm-${room}` : "");
  const edgeLine = { edge: "var(--vb-line)" };

  /* 1. the floors, one group a room */
  let floors = "";
  const fgroups = new Map();
  for (const f of shell.floors) { if (!fgroups.has(f.room)) fgroups.set(f.room, []); fgroups.get(f.room).push(f.leaf); }
  for (const [room, ls] of fgroups) floors += `<g class="${rmc(room)}" data-room="${room}">${drawThing(R, group(ls, { id: "floor-" + room }), edgeLine).svg}</g>`;

  /* 2. the standing walls, in the kit's order, in runs by room */
  // a doorway's own frame (its jambs, header and pane) is sorted with the things, so a figure in the doorway can stand behind the near jamb and in front of the far one
  const inFrame = (s) => DOORS.some((d) => Math.min(s.bb[3], d.x1) - Math.max(s.bb[0], d.x0) > 0.04 && Math.min(s.bb[4], d.y1) - Math.max(s.bb[1], d.y0) > 0.04);
  // the walls round the courtyard are part of the deck's own sort: a thing on the deck behind one of them is behind it, not over it
  const inBand = (s) => s.bb[3] > BAND.x0 && s.bb[0] < BAND.x1 && s.bb[4] > BAND.y0 && s.bb[1] < BAND.y1;
  const stand = shell.standing.filter((s) => !inFrame(s) && !inBand(s)), frames = shell.standing.filter((s) => inFrame(s) || inBand(s)), ord = order(stand, view, W, D);
  const roomOf = (s) => nearestRoom((s.bb[0] + s.bb[3]) / 2, (s.bb[1] + s.bb[4]) / 2);
  let walls = "", run = [], runRoom = null;
  const flush = () => { if (run.length) walls += `<g class="${rmc(runRoom)}" data-room="${runRoom}" data-bb="${run.map((q) => q.bb.map(r2).join(" ")).join(";")}">${drawThing(R, group(run, { id: "walls" }), edgeLine).svg}</g>`; run = []; };
  for (const i of ord) { const s = stand[i], rm = roomOf(s); if (rm !== runRoom) { flush(); runRoom = rm; } run.push(s); }
  flush();

  /* the volume of a room (its floor to the wall tops), for clipping its light to itself */
  const volHull = (r) => hullOf([[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]].flatMap(([x, y]) => [pj(x, y, 0), pj(x, y, 3)]));
  for (const id of ROOM_IDS) defs.push(`<clipPath id="${pre}c-${id}"><path d="${poly(volHull(ROOMS[id]))}"/></clipPath>`);
  const clipped = (room, cls, inner) => `<g clip-path="url(#${pre}c-${room})" class="rm rm-${room}${cls ? " " + cls : ""}">${inner}</g>`;
  const fl2 = (pts) => pts.map(([x, y]) => pj(x, y, 0));
  const matF = (() => { const o0 = pj(0, 0, 0), a = pj(1, 0, 0), b = pj(0, 1, 0); return [a[0] - o0[0], a[1] - o0[1], b[0] - o0[0], b[1] - o0[1], o0[0], o0[1]].map((q) => Math.round(q * 100) / 100); })();
  const ellW = (cx, cy, rx, ry, grad, cls) => `<ellipse class="${cls}" transform="matrix(${matF.join(" ")})" cx="${r2(cx)}" cy="${r2(cy)}" rx="${rx}" ry="${ry}" fill="url(#${pre}${grad})"/>`;

  /* 3. the soft dark along the foot of every standing wall, on the floor */
  let ao = "";
  for (const id of RIDS) {
    const r = ROOMS[id], t = 0.55;
    const sides = [["N", [r.x0, r.y0], [r.x1, r.y0], [0, t], (m) => [(r.x0 + r.x1) / 2, r.y0 - 0.12, m]], ["S", [r.x0, r.y1], [r.x1, r.y1], [0, -t], (m) => [(r.x0 + r.x1) / 2, r.y1 + 0.12, m]],
      ["W", [r.x0, r.y0], [r.x0, r.y1], [t, 0], (m) => [r.x0 - 0.12, (r.y0 + r.y1) / 2, m]], ["E", [r.x1, r.y0], [r.x1, r.y1], [-t, 0], (m) => [r.x1 + 0.12, (r.y0 + r.y1) / 2, m]]];
    for (const [, a, b, d, mid] of sides) { const [mx, my] = mid(0); if (!h.standingAt(mx, my, 2.5)) continue; ao += `<path d="${poly(fl2([a, b, [b[0] + d[0], b[1] + d[1]], [a[0] + d[0], a[1] + d[1]]]))}" fill="var(--sx-ao)" fill-opacity=".34" filter="url(#${pre}b2)"/>`; }
  }

  /* 4. the windows: a hill under the sky, stars at night, a glint, and where the sun comes in a patch on the floor */
  let win = "", sun = "";
  const seen = new Set();
  for (const p of shell.panes) {
    const xs = p.pts.map((q) => q[0]), ys = p.pts.map((q) => q[1]), zs = p.pts.map((q) => q[2]);
    const alongX = Math.max(...xs) - Math.min(...xs) > 0.2, a0 = alongX ? Math.min(...xs) : Math.min(...ys), a1 = alongX ? Math.max(...xs) : Math.max(...ys), c = alongX ? ys[0] : xs[0];
    if (Math.max(...xs) - Math.min(...xs) < 0.2 && Math.max(...ys) - Math.min(...ys) < 0.2) continue;   // the pane's thin end faces
    const z0 = Math.min(...zs), z1 = Math.max(...zs);
    const key = `${alongX}${r2(a0)}${r2(a1)}${r2(c)}`;
    const W3 = (a, z, dc = 0) => (alongX ? pj(a, c + dc, z) : pj(c + dc, a, z));
    // which face looks to the camera: the polygon is only drawn if its normal faces us (the renderer decides), so skip the far twin
    const vis = (() => { const q = p.n; const [a, b] = rotVecLocal(q[0], q[1], view); return a + b > 1e-6; })();
    if (!vis || seen.has(key)) continue;
    seen.add(key);
    const idx = seen.size;
    const hill = [], N = 6;
    for (let k = 0; k <= N; k++) { const a = a0 + (a1 - a0) * (k / N); hill.push(W3(a, z0 + 0.16 + 0.09 * Math.sin(k * 0.9 + idx * 2.1) + 0.05 * Math.sin(k * 2.3), 0.002)); }
    hill.push(W3(a1, z0 + 0.0, 0.002), W3(a0, z0 + 0.0, 0.002));
    let s = `<path d="${poly(hill)}" fill="var(--sx-sky-hill)"/>`;
    const st = []; for (let k = 0; k < 6; k++) { const a = a0 + (a1 - a0) * ((k * 0.37 + idx * 0.21) % 0.9 + 0.05), z = z0 + 0.42 + (z1 - z0 - 0.55) * ((k * 0.61 + idx * 0.3) % 1), [x, y] = W3(a, z, 0.002); st.push(`M${n(x)} ${n(y)}h.1`); }
    s += `<path class="only-night" d="${st.join("")}" stroke="var(--sx-star)" stroke-width="${n(0.034 * S)}" stroke-linecap="round" fill="none"/>`;
    const g0 = a0 + (a1 - a0) * 0.55, g1 = a0 + (a1 - a0) * 0.75, sh = Math.min(0.25, (a1 - a0) * 0.3);
    s += `<path d="${poly([W3(g0, z1 - 0.02, 0.002), W3(g1, z1 - 0.02, 0.002), W3(g1 - sh, z0 + 0.02, 0.002), W3(g0 - sh, z0 + 0.02, 0.002)])}" fill="var(--sx-sheen)" opacity=".5"/>`;
    win += s;
    // the sun's patch: only where the light travels into the room
    const [lx, ly] = dirW(1, 0.62, view), nrm = alongX ? [0, 1] : [1, 0];
    for (const sg of [1, -1]) {
      const px = alongX ? (a0 + a1) / 2 : c + sg * 0.3, py = alongX ? c + sg * 0.3 : (a0 + a1) / 2, rid = roomAt(px, py);
      if (!rid || !has(rid)) continue;
      // the light travels along (lx, ly); it enters the room when it moves toward the room's side of the wall
      if (!((lx * nrm[0] + ly * nrm[1]) * sg < 0)) continue;
      const q = [[a0, z1], [a1, z1], [a1, z0], [a0, z0]].map(([a, z]) => { const t = z / 0.95, [x, y] = alongX ? [a, c] : [c, a]; return pj(x + lx * t, y + ly * t, 0); });
      sun += clipped(rid, "", `<path d="${poly(q)}"/>`);
    }
  }
  const sunS = () => `<g class="only-day" fill="var(--sx-sun)" opacity=".62" filter="url(#${pre}b1)">${sun}</g>`;

  /* 5. the lights: pools on the floor and glows over what stands near */
  let pools = "", glows = "";
  const L = h.lights;
  const poolFor = (id, cx, cy, rx, ry) => { pools += clipped(id, "", ellW(cx, cy, rx, ry, "gw", `pool on-${id}`)); };
  if (L.main) poolFor("main", L.main.at[0], L.main.at[1], 1.9, 1.7);
  if (L.bunk) poolFor("bunk", L.bunk.at[0], L.bunk.at[1], 1.7, 1.5);
  if (L.study) poolFor("study", L.study.at[0], L.study.at[1], 1.9, 1.7);
  if (L.workshop) poolFor("workshop", L.workshop.at[0], L.workshop.at[1], 1.8, 1.6);
  const glowAt = (id, x, y, z, r) => { const [sx, sy] = pj(x, y, z); glows += clipped(id, "", `<circle class="glow-top on-${id}" cx="${n(sx)}" cy="${n(sy)}" r="${n(r * S)}" fill="url(#${pre}gw)"/>`); };
  for (const id of ["main", "bunk", "study", "workshop"]) if (L[id]) glowAt(id, L[id].at[0], L[id].at[1], L[id].at[2], id === "bunk" || id === "workshop" ? 1.7 : 2.1);

  /* 6. string lights in the trophy hall, along the tops of whichever of its walls stand in this view */
  let strings = "", stringGlow = "", deckString = null;
  if (has("hall")) {
    const r = ROOMS.hall, sides = [["N", [r.x0 + 0.1, r.y0 + 0.04], [r.x1 - 0.1, r.y0 + 0.04]], ["S", [r.x0 + 0.1, r.y1 - 0.04], [r.x1 - 0.1, r.y1 - 0.04]], ["W", [r.x0 + 0.04, r.y0 + 0.1], [r.x0 + 0.04, r.y1 - 0.1]], ["E", [r.x1 - 0.04, r.y0 + 0.1], [r.x1 - 0.04, r.y1 - 0.1]]];
    const COLORS = ["sx-bulb", "vb-rose-hi", "vb-water-hi", "vb-marigold-hi", "vb-moss-hi"];
    let bulbN = 0, wire = "", zTop = 2.84, sag = 0.1;
    const B = bulbSet(R, n);
    for (const [side, A, B2] of sides) {
      const mid = [(A[0] + B2[0]) / 2, (A[1] + B2[1]) / 2];
      const out = { N: [0, -0.2], S: [0, 0.2], W: [-0.2, 0], E: [0.2, 0] }[side];
      if (!h.standingAt(mid[0] + out[0], mid[1] + out[1], 2.9)) continue;
      const len = Math.hypot(B2[0] - A[0], B2[1] - A[1]), nb = Math.max(3, Math.round(len / 0.5)), pt = (t, z) => pj(A[0] + (B2[0] - A[0]) * t, A[1] + (B2[1] - A[1]) * t, z);
      const seg = [], K = 14; for (let k = 0; k <= K; k++) { const t = k / K; seg.push(pt(t, zTop - sag * 4 * t * (1 - t))); }
      wire += "M" + seg.map((q) => `${n(q[0])} ${n(q[1])}`).join("L");
      for (let b = 0; b < nb; b++) {
        const t = (b + 0.5) / nb, z = zTop - sag * 4 * t * (1 - t), [x, y] = pt(t, z), c = COLORS[bulbN++ % COLORS.length];
        B.add(x, y, c);
        if (b % 2 === 0) stringGlow += `<circle class="on-hall pool twinkle" cx="${n(x)}" cy="${n(y + 0.05 * S * 1.3)}" r="${n(0.3 * S)}" fill="url(#${pre}gb)"/>`;
      }
    }
    const bulbs = B.svg("hall");
    if (wire) strings = `<path d="${wire}" fill="none" stroke="var(--sx-edge)" stroke-width="${n(R.FINE * 1.6)}"/>` + bulbs;
    pools += clipped("hall", "", ellW(2.6, 5.6, 2.3, 1.6, "gw", "pool on-hall"));
    stringGlow = clipped("hall", "", stringGlow);
  }
  /* the deck's string: one loop of wire from post to post, a bulb every third of a square, and its light on the boards */
  if (has("deck")) {
    const { a, b } = h.extras.deckStrings, K = 16, NB = 8, sag = 0.2, zAt = (t) => a[2] - sag * 4 * t * (1 - t);
    const pt = (t) => pj(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zAt(t));
    const wire = "M" + Array.from({ length: K + 1 }, (_, k) => pt(k / K).map(n).join(" ")).join("L");
    const COLORS = ["sx-bulb", "vb-marigold-hi", "vb-rose-hi", "vb-water-hi"];
    const B = bulbSet(R, n); let glow = "";
    for (let i = 0; i < NB; i++) {
      const [x, y] = pt((i + 0.5) / NB); B.add(x, y, COLORS[i % COLORS.length]);
      if (i % 2 === 0) glow += `<circle class="on-deck pool twinkle" cx="${n(x)}" cy="${n(y + 0.055 * S * 1.3)}" r="${n(0.34 * S)}" fill="url(#${pre}gb)"/>`;
    }
    const bulbs = B.svg("deck");
    // the string is sorted with the things (it hangs over the chairs and under nothing): a stand-in with the wire's box
    deckString = { strand: true, bb: [a[0], a[1] - 0.12, 2.0, b[0], a[1] + 0.12, a[2] + 0.04], svg: `<path d="${wire}" fill="none" stroke="var(--sx-edge)" stroke-width="${n(R.FINE * 1.6)}"/>${bulbs}` };
    stringGlow += clipped("deck", "", glow);
    pools += clipped("deck", "", ellW((a[0] + b[0]) / 2, 6.5, 1.7, 2.3, "gw", "pool on-deck"));
    sun += `<g class="rm rm-deck"><path class="deck-sun" fill-opacity=".3" d="${poly(fl2([[DECK.x0, DECK.y0], [DECK.x1, DECK.y0], [DECK.x1, DECK.y1], [DECK.x0, DECK.y1]]))}"/></g>`;
  }

  /* 7. the rugs, 8. every shadow on the floor */
  let rugs = "", shadows = "";
  const shadowsBy = {};
  for (const q of nodes) if (q.ground) rugs += `<g class="${rmc(q.room)}">${drawThing(R, q.node).svg}</g>`;
  for (const q of nodes) {
    if (q.shadow !== "floor") continue;
    let b = bbOf([q.node]);
    if (q.foot) { const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2, hh = q.foot / 2; b = [cx - hh, cy - hh, 0, cx + hh, cy + hh, b[5]]; }
    (shadowsBy[q.room || "yard"] ||= []).push(R.footShadow(b, q.sz ?? 0, { round: !!q.round }));
  }
  for (const [room, list] of Object.entries(shadowsBy)) shadows += `<g class="${room === "yard" ? "" : `rm rm-${room} shd`}">${mergeShadows(list)}</g>`;

  /* 9. the things, the low walls and the figures, in the kit's painter's order */
  const items = [];
  for (const ch of wallChains(shell.low)) items.push({ wall: true, bb: ch.bb, node: ch.node, pieces: ch.pieces, segs: ch.segs, room: roomOf(ch.node) });
  for (const s of frames) items.push({ wall: true, bb: s.bb, node: s, pieces: [{ bb: s.bb }], room: roomOf(s) });
  for (const q of nodes) if (!q.ground) items.push({ ...q, bb: q.node.bb });
  for (const sp of o.sprites || []) items.push({ sprite: true, bb: sp.bb, node: { id: sp.id, bb: sp.bb, raw: sp.raw, sprite: true, polys: [] }, id: sp.id, room: sp.room, shadow: null });
  if (deckString) items.push(deckString);
  const sorted = order(items.map((q) => ({ bb: q.bb })), view, W, D).map((i) => items[i]);
  let things = "", wallRun = [], wallRoom = null;
  const bbAttr = (b) => b.map(r2).join(" ");
  /* a low wall is drawn by segment (a piece between two openings or corners, a sliver joined to its neighbor), each its own group, so only the segment that covers a figure fades */
  const flushWalls = () => {
    for (const q of wallRun) for (const seg of q.segs || [[q.node]]) {
      const nodes = seg, g = group(nodes, { id: "sills" }), d = drawThing(R, g, edgeLine);
      things += `<g class="${rmc(wallRoom)}" data-id="sills" data-room="${wallRoom}" data-bb="${nodes.map((p) => bbAttr(p.bb)).join(";")}">${d.svg}</g>`;
    }
    wallRun = [];
  };
  for (const q of sorted) {
    if (q.strand) { flushWalls(); things += `<g class="rm rm-deck" data-room="deck" data-bb="${bbAttr(q.bb)}">${q.svg}</g>`; continue; }
    if (q.wall) { flushWalls(); wallRoom = q.room; wallRun.push(q); flushWalls(); continue; }
    flushWalls();
    const parts = q.sprite ? null : drawParts(R, q, view, W, D, { under: true }), d = parts || drawThing(R, q.node, { under: !q.sprite });
    let pre2 = "";
    if (q.shadow === "top") { const b = bbOf([q.node]); pre2 += R.footShadow(b, b[2], { round: !!q.round, cast: 0.08, pad: 0.015, contactOp: 0.5, castOp: 0.3 }); }
    if (q.shadow === "wall") pre2 += R.wallShadow(d.under);
    const idAttr = q.sprite ? "" : ` data-id="${q.id}"`;
    if (q.sprite) things += d.svg.replace(/^<g /, `<g data-room="${q.room}" data-bb="${bbAttr(q.bb)}" `);
    else { const fb = fadeBoxes(q.node, q.bb); things += `<g class="${rmc(q.room)}"${idAttr} data-room="${q.room}" data-bb="${bbAttr(q.bb)}"${fb ? ` data-fb="${fb}"` : ""}>${pre2}${q.under || ""}${d.svg}${q.over || ""}${q.id === "chalkboard" ? chalkText(h) : ""}</g>`; }
  }
  flushWalls();

  const B = R.B, pad = 0.2 * S;
  const vb = [B.x0 - pad, B.y0 - pad - 0.1 * S, B.x1 - B.x0 + 2 * pad, B.y1 - B.y0 + 2 * pad + 0.1 * S].map((v) => Math.round(v));
  const body = `<defs>${defs.join("")}</defs>${shell.defs.join("")}`
    + `<g class="l-floors">${floors}</g><g class="l-walls">${walls}</g><g class="l-ao">${ao}</g><g class="l-window">${win}</g><g class="l-strings">${strings}</g><g class="l-stringglow">${stringGlow}</g>`
    + `<g class="l-rugs">${rugs}</g><g class="l-sun">${sunS()}</g><g class="l-pools">${pools}</g><g class="l-shadows">${shadows}</g>`
    + `<g class="l-things">${things}</g><g class="l-top">${glows}</g>`;
  return { body, vb, elements: countEls(body) };
}
/* A string's bulbs as a few paths: the caps in one, the unlit glass in one, the lit glass in one path for each color. */
function bulbSet(R, n) {
  const rx = 0.034 * R.S, ry = 0.05 * R.S, caps = [], off = [], on = new Map(), ell = (x, y) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
  const edge = `stroke="var(--sx-edge)" stroke-width="${n(R.OUT * 0.6)}"`;
  return {
    add(x, y, c) { caps.push(`M${n(x - rx * 0.4)} ${n(y)}h${n(rx * 0.8)}v${n(ry * 0.4)}h${n(-rx * 0.8)}Z`); const d = ell(x, y + ry * 1.25); off.push(d); on.set(c, (on.get(c) || "") + d); },
    svg(room) { return `<path d="${caps.join("")}" fill="var(--vb-iron)"/><path class="off-${room}" d="${off.join("")}" fill="var(--sx-bulb-off)" ${edge}/>` + [...on].map(([c, d]) => `<path class="on-${room}" d="${d}" fill="var(--${c})" ${edge}/>`).join(""); },
  };
}
/* The shadows of a room's things, each a soft cast and a tight contact path, become one path of each kind: the same fill, opacity and blur
   for every shape, so where two overlap they read as one shadow (they would only darken twice). */
export function mergeShadows(list) {
  const by = new Map();
  for (const m of list.join("").matchAll(/<path d="([^"]*)" fill="var\(--sx-shadow\)" fill-opacity="([^"]*)" filter="url\(#(\w+)\)"\/>/g)) { const k = `${m[2]}|${m[3]}`; by.set(k, (by.get(k) || "") + m[1]); }
  return [...by].map(([k, d]) => { const [op, f] = k.split("|"); return `<path d="${d}" fill="var(--sx-shadow)" fill-opacity="${op}" filter="url(#${f})"/>`; }).join("");
}
/* The low walls and door frames, as runs along one wall line: pieces that lie on one line and touch end to end share a
   group, so a gorilla can be drawn behind one run and in front of the next (a doorway splits a run in two). A piece
   at a corner belongs to no run. Each run is one solid for the kit's sort, with the box of every piece kept for the page's own. */
const LINE_H = (() => { const ys = new Set(), xs = new Set(); for (const id of ROOM_IDS) { const r = ROOMS[id]; ys.add(r2(r.y0 - 0.125)); ys.add(r2(r.y1 + 0.125)); xs.add(r2(r.x0 - 0.125)); xs.add(r2(r.x1 + 0.125)); } return { ys: [...ys], xs: [...xs] }; })();
function wallChains(pieces) {
  const near = (v, list) => list.some((q) => Math.abs(q - v) < 0.012);
  const lines = new Map(), loose = [];
  for (const s of pieces) {
    const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2, h = near(cy, LINE_H.ys), v = near(cx, LINE_H.xs);
    // a piece square to both lines, or on neither, stands alone
    // a threshold (flat in the doorway) stands alone, so it does not join the two jambs into one run
    if (s.bb[5] < 0.1) loose.push([s]);
    else if (h && !v) { const k = "H" + r2(cy); (lines.get(k) || lines.set(k, []).get(k)).push(s); }
    else if (v && !h) { const k = "V" + r2(cx); (lines.get(k) || lines.set(k, []).get(k)).push(s); }
    else loose.push([s]);
  }
  const runs = [...loose];
  for (const [k, list] of lines) {
    const ai = k[0] === "H" ? 0 : 1, lo = (s) => s.bb[ai], hi = (s) => s.bb[ai + 3];
    list.sort((a, b) => lo(a) - lo(b));
    let cur = [list[0]], end = hi(list[0]);
    for (const s of list.slice(1)) { if (lo(s) <= end + 0.011) { cur.push(s); end = Math.max(end, hi(s)); } else { runs.push(cur); cur = [s]; end = hi(s); } }
    runs.push(cur);
  }
  return runs.map((pcs) => {
    const node = pcs.length === 1 ? pcs[0] : group(pcs, { id: "run" });
    // the segments a run fades by: its pieces, with a sliver (under 0.35 long) joining its neighbor
    const len = (q) => Math.max(q.bb[3] - q.bb[0], q.bb[4] - q.bb[1]), segs = [];
    for (const q of pcs) { const last = segs[segs.length - 1]; if (last && (len(q) < 0.35 || len(last.at(-1)) < 0.35) && segs.length) last.push(q); else segs.push([q]); }
    return { node, bb: node.bb, pieces: pcs.map((p) => ({ bb: p.bb })), segs };
  });
}
const rotVecLocal = (nx, ny, view) => { switch (view & 3) { case 0: return [nx, ny]; case 1: return [-ny, nx]; case 2: return [-nx, -ny]; default: return [ny, -nx]; } };

/* The words on the chalkboard, on the face the camera sees, reading left to right on the screen. One text with two lines;
   the number is its own tspan (class chalk-num) so the page can chalk a new one. The matrix lays the text on the slate:
   a local unit is a hundredth of a floor square, the x axis runs along the board, the y axis down it. */
export function chalkText(h, best = 72) {
  const { pj, view, S, extras: { chalk: c } } = h, n = h.R.num, x = c.along === "x";
  const nrm = (sg) => (x ? [0, sg] : [sg, 0]);
  const vis = (sg) => { const [a, b] = rotVecLocal(...nrm(sg), view); return a + b > 1e-6; };
  const front = vis(1), plane = (front ? c.p1 : c.p0) + (front ? 0.004 : -0.004);
  const at = (t, z) => (x ? pj(t, plane, z) : pj(plane, t, z));
  const s = at(c.a0 + 1, c.z1)[0] >= at(c.a0, c.z1)[0] ? 1 : -1, t0 = s > 0 ? c.a0 : c.a1, p0 = at(t0, c.z1), p1 = at(t0 + s, c.z1);
  const m = [(p1[0] - p0[0]) / 100, (p1[1] - p0[1]) / 100, 0, S / 100, p0[0], p0[1]].map((v) => Math.round(v * 1e4) / 1e4);
  const wid = (c.a1 - c.a0) * 100, k = Math.min(1, wid / 76), f = (v) => n(v * k);
  return `<text transform="matrix(${m.join(" ")})" x="${n(wid / 2)}" y="${f(27)}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="${f(14)}" fill="var(--vb-cream)" data-chalk="1"><tspan>Best:</tspan><tspan x="${n(wid / 2)}" dy="${f(24)}" font-size="${f(17)}" class="chalk-line"><tspan class="chalk-num">${best}</tspan> wpm</tspan></text>`;
}
