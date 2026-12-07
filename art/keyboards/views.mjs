/* The places a person's keyboard shows (the owner, November 28, 2026:
   "only the G board looks good inside the gorilla ... We need another way
   to smartly and in a fun way display the user's full keyboard"). Each
   view draws the same definition through kit.mjs flat():

     desk(def)        on the Quarters desk, seen from above at three
                      quarters, in the lamp's light (room.mjs's desk)
     live(def)        the skin of the site's on-screen keyboard, its caps
                      from the site's own keyboardCaps() and the person's
                      choice of shape and key count; each cap its own group
                      so anime.js can press it
     keymap(def)      the Stats key map in the keyboard's own colors, the
                      misses as warm lights under the person's own keys
     showcase(def)    the profile card's keyboard, still on its stand under
                      a spotlight, the maker's plate on its case
     slung(def)       on the whole figure: slung on the back on a canvas
                      sling, peeking over the shoulder (figures.mjs)
     rack(defs)       the Quarters wall rack, a peg for each keyboard owned
     results(def)     the results card of a new personal best, the keys of
                      the run's word lit in order
     depotCard(def)   the Supply Depot card */

import { flat, capsFor, colorsOf, caseBox, caseD, capRects, r2, LAYOUT_NAME, FORMS, textPath, MATS } from "./kit.mjs";
import { keyboardCaps } from "../../src/assets/js/viz/keyboard-geometry.js";
import { theme, fixedTones, mix, CABLES, RESTS } from "../tokens.mjs";
import { DESK as ROOM_DESK } from "../quarters/room.mjs";
import { legendOf } from "./kit.mjs";
import { handsOver } from "./hands.mjs";

/* ---- on the desk ----
   In the room's units (400 by 250). The keyboard has its own place on the
   desk (art/quarters/room.mjs DESK_LAYOUT): the desk runs longer to the
   left, the lamp stands at its left end, the keyboard lies between the
   lamp and the open book, which keeps its place and is never covered.
   At steps 1 and 2 the desk is a crate, and the keyboard has a crate of
   its own. The board is seen from above at three quarters (its depth
   drawn at 0.62, the open book's own tilt, leaning back a little), its front face below, as wide
   as its place allows (a wide board's keys smaller). Detailed at room
   size: sculpted caps with their dish, every legend, the case's bevel
   catching the lamp, the lamp's reflection on the nearest caps, the
   cable running off the desk's back edge, the artisan key, the wrist
   rest when owned; at a profile's size it simplifies by the ladder. */
/* The keyboard's place on today's desk (art/quarters/room.mjs DESK, the
   Keyboard place, from the Bungalow up): the box it fills, lying on the
   desk's top, to the left of the open book and clear of the lamp. */
export const DESK_BOX = Object.freeze({ x0: ROOM_DESK.keyboard.x, x1: ROOM_DESK.keyboard.x + ROOM_DESK.keyboard.w, front: ROOM_DESK.top });
export const DESK = { unit: 4.4, depth: 0.62, lean: 0.14, lamp: [132, 115] };
const REST_D = 2.8;
export function desk(def, { th = "light", roomPx = 800, layout, box = DESK_BOX } = {}) {
  const { W } = capsFor(def.form || "60", layout || def.layout || "qwerty");
  const avail = box.x1 - box.x0 - 2;
  const uRoom = Math.min(DESK.unit, avail / (W + 0.84 + DESK.lean * 2.6)), px = roomPx / 400, u = uRoom * px;
  const t = theme(th), s0 = 1 / px;
  const rest = def.rest && RESTS[def.rest], dR = rest ? REST_D : 0;
  // the lamp's reflection, in the board's own px: the caps nearest the lamp
  const pre = flat(def, { u, th, layout, legends: "none", idp: "dkm" });
  const wR = pre.w * s0, hR = pre.h * s0 * DESK.depth;
  const x0 = (box.x0 + box.x1) / 2 - (wR + DESK.lean * hR) / 2, fh = 1.8, y0 = box.front - dR - fh - hR;
  const k = flat(def, { u, th, layout, legends: "auto", detail: "desk", bevel: "#FFF2BF", reflect: { x: (DESK.lamp[0] - x0) / s0, y: -pre.h * 0.3, r: pre.w * 0.5 }, idp: `dk${def.id || ""}${roomPx}${th[0]}` });
  const m = `matrix(${r2(s0)},0,${r2(-DESK.lean * s0 * DESK.depth)},${r2(s0 * DESK.depth)},${r2(x0 + DESK.lean * hR)},${r2(y0)})`;
  const C = k.C, id = `dkc${def.id || ""}${roomPx}${th[0]}${Math.round(x0)}`;
  const fy = y0 + hR;
  let out = `<path d="M${r2(x0 - 2)},${r2(box.front + 0.4)}H${r2(x0 + wR + 2)}L${r2(x0 + wR - 1)},${r2(box.front + 1.6)}H${r2(x0 + 1)}Z" fill="var(--vb-shadow)"/>`;
  // the desk mat (release K5): under the board, a little wider than it, over the desk's top
  const mat = def.mat && MATS[def.mat];
  if (mat) out += `<rect x="${r2(x0 - 0.9)}" y="${r2(y0 - 0.8)}" width="${r2(wR + DESK.lean * hR + 1.8)}" height="${r2(box.front - dR - y0 + 0.2)}" rx="1" fill="${mat.color}" stroke="${t.ink}" stroke-opacity=".4" stroke-width=".25"/>`;
  // the cable, from the board's back edge off the desk's back, behind it
  const cable = def.cable && CABLES[def.cable] ? CABLES[def.cable] : (C.two ? t.ink : "#2A2A2A");
  const cx0 = x0 + DESK.lean * hR + wR * 0.12;
  // (it rises from the back edge, runs along the back of the desk and drops over its edge)
  const ex = box.x0 + 0.8;
  out += `<path d="M${r2(cx0 + 2)},${r2(y0 + 0.6)}C${r2(cx0 + 2)},${r2(y0 - 2.6)} ${r2(cx0 - 2)},${r2(y0 - 2.4)} ${r2((cx0 + ex) / 2)},${r2(y0 - 2.3)}S${r2(ex)},${r2(y0 - 1.6)} ${r2(ex)},${r2(y0 + 0.8)}" fill="none" stroke="${cable}" stroke-width=".9" stroke-linecap="round"/>`;
  // the front face of the case, under the top's front edge
  out += `<path d="M${r2(x0 + 0.6)},${r2(fy - 0.4)}H${r2(x0 + wR - 0.6)}Q${r2(x0 + wR)},${r2(fy)} ${r2(x0 + wR - 0.4)},${r2(fy + fh * 0.7)}L${r2(x0 + wR - 1.2)},${r2(fy + fh)}H${r2(x0 + 1.2)}L${r2(x0 + 0.4)},${r2(fy + fh * 0.7)}Q${r2(x0)},${r2(fy)} ${r2(x0 + 0.6)},${r2(fy - 0.4)}Z" fill="${C.two ? t.ink : C.case[2]}"/>`;
  const A = def.alive ? aliveArt(def.alive, k, th) : { under: "", over: "" };
  out += `<g transform="${m}">${A.under}${k.svg}${A.over}</g>`;
  // the lamp's light on the keys: warm, strongest toward the lamp, held to the case
  out += `<clipPath id="${id}"><path d="${caseD(k.B)}" transform="${m}"/></clipPath><g clip-path="url(#${id})" class="lamp-light"><ellipse cx="${r2(Math.max(x0 + 4, DESK.lamp[0] + 14))}" cy="${r2(y0 + hR * 0.4)}" rx="${r2(Math.min(30, wR * 0.5))}" ry="${r2(hR * 1.1)}" fill="#FFE7A0" fill-opacity=".2"/></g>`;
  // the wrist rest, in front of the board
  if (rest) { const T = fixedTones(rest.color), rw = wR * 0.9, rx = x0 + (wR - rw) / 2, ry = box.front - REST_D + 0.3; out += `<rect x="${r2(rx)}" y="${r2(ry)}" width="${r2(rw)}" height="${r2(REST_D - 0.6)}" rx="1" fill="${T[1]}"/><rect x="${r2(rx + 0.4)}" y="${r2(ry)}" width="${r2(rw - 0.8)}" height=".6" rx=".3" fill="${T[0]}"/><rect x="${r2(rx)}" y="${r2(ry + REST_D - 1.1)}" width="${r2(rw)}" height=".5" rx=".25" fill="${T[2]}"/>`; }
  // the board's outline on the desk, for the check that it keeps clear of the book and the lamp
  const bbox = [Math.min(x0, box.x0), y0 - 3, x0 + wR + DESK.lean * hR, box.front];
  return { svg: `<g class="desk-kb" data-x="${r2(x0)}" data-w="${r2(wR)}">${out}</g>`, x0, y0, w: wR, h: hR + fh, bbox, kbox: [x0, y0, x0 + wR + DESK.lean * hR, box.front] };
}

/* ---- the live keyboard's skin ----
   look: { shape, keys } as Settings > Keyboard > On-screen keyboard has
   them. The caps are the site's own (keyboardCaps), each in a group with
   data-key (its id, as the site's live keyboard marks them) and data-code,
   so the page can find a key by the physical key pressed. width: the
   drawing's width in px. */
export function liveCaps(layout, look) {
  // every key (the site's "full" count): the real board of the shape, its bottom row of
  // modifiers included, so every row ends flush and the case closes round the whole set
  if ((look.keys || "full") === "full") { const F = capsFor({ staggered: "60", split: "split", matrix: "ortho" }[look.shape || "staggered"] || "60", layout); return { caps: F.caps, W: F.W, H: F.H }; }
  const blank = layout === "blank";
  const site = keyboardCaps(blank ? "qwerty" : layout, { shape: look.shape || "staggered", labels: "upper", keys: look.keys || "numbers" });
  const caps = site.caps.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h, kind: c.kind === "space" ? "s" : c.id === "_enter" ? "x" : c.kind === "char" ? "a" : "m", legend: blank ? "" : c.kind === "char" ? legendOf(c) : ({ _tab: "Tab", _caps: "Caps", "_shift-l": "Shift", "_shift-r": "Shift", _enter: "Enter", _backspace: "Back" })[c.id] || "", id: c.id, code: c.code, notch: c.notch || 0, finger: c.finger, rot: c.rot, rx: c.px, ry: c.py }));
  // the block's own width, so the case closes in on the keys (no flat bezel past a short row)
  return { caps, W: Math.max(...caps.map((c) => c.x + c.w)), H: Math.max(...caps.map((c) => c.y + c.h)) };
}
export function live(def, { th = "light", width = 720, layout = "qwerty", look = { shape: "staggered", keys: "full" }, state = {}, groups = true } = {}) {
  const L = liveCaps(layout, look);
  const u = (width - 2) / (L.W + 0.84);
  return flat({ ...def, form: "live", _caps: L }, { u, th, layout, state, groups, idp: `lv${width}${th[0]}${Math.round(Math.random() * 1e6)}` });
}

/* ---- the Stats key map: the keyboard's own colors, the misses as warm
   lights under the person's own keys ---- */
export function keymap(def, { th = "light", width = 640, layout = "qwerty", misses = {} } = {}) {
  return live(def, { th, width, layout, look: { shape: "staggered", keys: "full" }, state: { heat: misses }, groups: false });
}

/* ---- the profile showcase: the board on a stand, tipped toward the
   viewer, still, under a spotlight (the owner, November 28, 2026: "no go on
   the spinning keyboard"). On hover the page may brighten the spotlight a
   little (class "spot"); nothing moves. ---- */
export function showcase(def, { th = "light", width = 300, layout } = {}) {
  const { W } = capsFor(def.form || "60", layout || def.layout || "qwerty");
  const u = Math.min(16, (width * 0.78) / (W + 0.84));
  const k = flat(def, { u, th, layout, idp: `sc${def.id || ""}${th[0]}` });
  const t = theme(th), H = Math.round(width * 0.62);
  const cx = width / 2, base = H - 22, kx = cx - k.w / 2;
  const spot = th === "dark" ? "#FFF2BF" : "#FFE7A0";
  let s = `<defs><radialGradient id="spot${th[0]}${def.id || ""}" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="${spot}" stop-opacity="${th === "dark" ? ".34" : ".55"}"/><stop offset="1" stop-color="${spot}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<path class="spot" d="M${r2(cx - 18)},0H${r2(cx + 18)}L${r2(cx + width * 0.42)},${base}H${r2(cx - width * 0.42)}Z" fill="url(#spot${th[0]}${def.id || ""})"/>`;
  // the stand: a plinth in the theme's ink, and its shadow
  s += `<ellipse cx="${r2(cx)}" cy="${base + 8}" rx="${r2(width * 0.36)}" ry="6" fill="${th === "dark" ? "#000" : "#1A0E06"}" fill-opacity=".18"/>`;
  s += `<path d="M${r2(cx - width * 0.3)},${base - 4}H${r2(cx + width * 0.3)}L${r2(cx + width * 0.33)},${base + 6}H${r2(cx - width * 0.33)}Z" fill="${t.ink}"/><path d="M${r2(cx - width * 0.3)},${base - 4}H${r2(cx + width * 0.3)}" stroke="${t.paper}" stroke-opacity=".35" stroke-width="1"/>`;
  // the board, tipped toward the viewer on the stand
  const tilt = 0.52, by = base - 6 - k.h * tilt, A = def.alive ? aliveArt(def.alive, k, th) : { under: "", over: "" };
  s += `<g><path d="M${r2(kx + 2)},${r2(base - 6)}h${r2(k.w - 4)}l-2,4h${r2(-(k.w - 8))}Z" fill="${k.C.two ? t.ink : k.C.case[2]}"/><g transform="translate(${r2(kx)} ${r2(by)}) scale(1 ${tilt})">${A.under}${k.svg}${A.over}</g></g>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" width="${width}" height="${H}">${s}</svg>`, w: width, h: H };
}

/* ---- slung on the back of the whole figure (figures.mjs slung) ----
   The board hangs on the gorilla's back, behind the body, on a canvas
   sling: its upper end peeks over the shoulder, the strap runs along the
   top of the back to the neck, where the head goes over it. Never in the
   hands, never in the body. */
export function slung(def) {
  return {
    behind(ctx, t, { size }) {
      const { W, H } = capsFor(def.form || "60", def.layout || "qwerty");
      const len = 44, uG = len / (W + 0.84), ppu = size / 96;
      const k = flat(def, { u: uG * ppu, th: t.dark ? "dark" : "light", legends: "none", idp: `sl${size}${t.dark ? "d" : "l"}` });
      const sc = 1 / ppu, w = k.w * sc, h = k.h * sc;
      // the ring that keeps it apart from the page and the fur, then the board
      const ring = Math.max(0.9, 1.6 / ppu);
      return `<g transform="translate(27 37) rotate(-38) translate(${r2(-w / 2)} ${r2(-h / 2)}) scale(${r2(sc)})"><path d="${caseD(k.B)}" fill="none" stroke="${t.ink}" stroke-width="${r2(ring * 2 * ppu)}"/><path d="${caseD(k.B)}" fill="none" stroke="${t.paper}" stroke-width="${r2(ring * ppu * 0.8)}"/>${k.svg}</g>`;
    },
    over(ctx, t, { L, size, furId }) {
      // the canvas strap along the top of the back, under the head, and its buckle
      const d = "M16.4,27.6C22,25.8 29,25.4 35,26.2C41,27 46.4,29.6 51,33.2";
      let s = `<path d="${d}" fill="none" stroke="${t.dark ? "#565F33" : "#98A257"}" stroke-width="2.8" stroke-linecap="round"/>`;
      if (L >= 1) s += `<path d="${d}" fill="none" stroke="${t.dark ? "#7C8648" : "#C2CA88"}" stroke-width=".35" stroke-dasharray=".9 .7" transform="translate(0 -.7)"/><rect x="33.6" y="24.6" width="3.4" height="3.2" rx=".6" fill="#CFA032" stroke="#8A6609" stroke-width=".4" transform="rotate(8 35.3 26.2)"/>`;
      const id = `slc${size}${t.dark ? "d" : "l"}`;
      return `<clipPath id="${id}f"><use href="#${furId}"/></clipPath><clipPath id="${id}r"><path d="M0,0H51.6V40H0Z"/></clipPath><g clip-path="url(#${id}f)"><g clip-path="url(#${id}r)">${s}</g></g>`;
    },
  };
}

/* ---- the wall rack: a peg board of six, each keyboard owned on a pair of
   pegs, the empty pegs waiting for the next ---- */
export function rack(defs, { th = "light", width = 360, slots = 6 } = {}) {
  const t = theme(th), cols = 2, rows = Math.ceil(slots / cols), cw = width / cols, ch = cw * 0.42, H = rows * ch + 30;
  let s = `<rect x="4" y="4" width="${width - 8}" height="${r2(H - 8)}" rx="6" fill="#7A5233"/><rect x="10" y="10" width="${width - 20}" height="${r2(H - 20)}" rx="4" fill="#8E6440"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M10,${r2(14 + i * (H - 28) / 7)}C${width * 0.3},${r2(12 + i * (H - 28) / 7)} ${width * 0.6},${r2(17 + i * (H - 28) / 7)} ${width - 10},${r2(14 + i * (H - 28) / 7)}" fill="none" stroke="#6A4528" stroke-width=".8" stroke-opacity=".6"/>`;
  for (let i = 0; i < slots; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = 16 + c * cw, y = 18 + r * ch, d = defs[i];
    const peg = (px) => `<rect x="${r2(px - 3)}" y="${r2(y + ch - 22)}" width="6" height="7" rx="1.5" fill="#CFA032" stroke="#8A6609" stroke-width=".8"/>`;
    if (d) {
      const { W } = capsFor(d.form || "60", d.layout || "qwerty"), u = Math.min(13, (cw - 32) / (W + 0.84));
      const k = flat(d, { u, th, legends: u >= 12 ? "auto" : "none", idp: `rk${i}${th[0]}` });
      const kx = x + (cw - 32 - k.w) / 2, ky = y + ch - 22 - k.h * 0.82;
      s += `<g class="rack-kb" data-i="${i}"><rect x="${r2(kx + 2)}" y="${r2(ky + 4)}" width="${r2(k.w)}" height="${r2(k.h * 0.82)}" rx="4" fill="#1A0E06" fill-opacity=".25"/><g transform="translate(${r2(kx)} ${r2(ky)}) scale(1 .82)">${k.svg}</g></g>` + peg(kx + k.w * 0.25) + peg(kx + k.w * 0.75);
    } else {
      s += peg(x + (cw - 32) * 0.3) + peg(x + (cw - 32) * 0.7) + `<rect x="${r2(x + 6)}" y="${r2(y + 8)}" width="${r2(cw - 44)}" height="${r2(ch - 34)}" rx="5" fill="none" stroke="#F2EAD6" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    }
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${r2(H)}" width="${width}" height="${Math.round(H)}">${s}</svg>`, w: width, h: H };
}

/* ---- the results card of a new personal best: the keyboard with the
   keys of the run's word lit in order (data-order on each lit key) ---- */
export function results(def, { th = "light", width = 420, layout = "qwerty", word = "jungle" } = {}) {
  const L = liveCaps(layout, { shape: "staggered", keys: "full" });
  const ids = [...word.toLowerCase()].map((ch) => (L.caps.find((c) => c.legend.toLowerCase() === ch) || {}).id).filter(Boolean);
  const u = (width - 2) / (L.W + 0.84);
  return { ...flat({ ...def, form: "live", _caps: L }, { u, th, layout, groups: true, state: { word: ids }, idp: `rs${th[0]}` }), order: ids };
}

/* ---- the Depot card's picture ---- */
export function depotCard(def, { th = "light", width = 300, layout } = {}) {
  const { W } = capsFor(def.form || "60", layout || def.layout || "qwerty");
  const u = (width - 8) / (W + 0.84);
  const k = flat(def, { u, th, layout, idp: `dp${def.id || ""}${th[0]}` });
  const D = decor(def, k, th);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r2(-4 - D.l)} ${r2(-4 - D.t)} ${r2(k.w + 8 + D.l + D.r)} ${r2(k.h + 8 + D.t + D.b)}" width="${Math.round(k.w + 8 + D.l + D.r)}" height="${Math.round(k.h + 8 + D.t + D.b)}">${D.under}${k.svg}${D.overBoard || ""}${D.over}</svg>`;
}

/* ---- what is alive in a whole keyboard, held still (release K8) ----
   A picture of the three live elements (keyboards/alive.js draws them in the
   browser): in the board's own pixels, so the card, the desk and the stand
   draw it the same way. `under` goes behind the board, `over` on the case's top
   bezel, `pad` is what a card must add round it.
     daylight  a wash of the day's four lights, dawn, day, dusk and night, behind the board
     carriage  the rail along the top of the case, the carriage a little past its middle
     rhythm    a soft wash of teal behind the board and seven bars of a beat under its front */
export function aliveArt(kind, k, th = "light") {
  const t = theme(th), out = { under: "", over: "", pad: { l: 0, r: 0, t: 0, b: 0 } };
  if (kind === "daylight" || kind === "rhythm") {
    const mx = k.w * 0.05, my = k.h * 0.2, id = `ka-${kind}`;
    out.pad = { l: mx, r: mx, t: my, b: my };
    const stops = kind === "daylight" ? [[0, "#7f9fd8"], [0.34, "#f2cf6b"], [0.68, "#e58f4a"], [1, "#4b5791"]] : [[0, "#3f8fa0"], [1, "#3f8fa0"]];
    out.under = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs>`
      + `<rect x="${r2(-mx)}" y="${r2(-my)}" width="${r2(k.w + 2 * mx)}" height="${r2(k.h + 2 * my)}" rx="${r2(k.h * 0.14)}" fill="url(#${id})" fill-opacity=".42"/>`;
    if (kind === "rhythm") {
      const hs = [0.35, 0.6, 0.9, 1, 0.8, 0.5, 0.3], bw = k.w * 0.03, gap = bw * 1.6, x0 = k.w / 2 - (hs.length * bw + (hs.length - 1) * (gap - bw)) / 2, top = k.h + my * 0.16, room = my * 0.62;
      out.under += hs.map((h, i) => `<rect x="${r2(x0 + i * gap)}" y="${r2(top + room * (1 - h))}" width="${r2(bw)}" height="${r2(room * h)}" rx="${r2(bw / 2)}" fill="#3f8fa0" fill-opacity=".8"/>`).join("");
    }
  } else if (kind === "carriage") {
    const b = k.B.b, rh = Math.max(1.2, b * 0.3), ry = Math.max(0.6, (b - rh) / 2), rx = b * 0.9, rw = k.w - 2 * rx, cw = Math.max(rh * 3.2, rw * 0.1), cx = rx + (rw - cw) * 0.62;
    out.over = `<g class="kb-carriage"><rect x="${r2(rx)}" y="${r2(ry + rh * 0.3)}" width="${r2(rw)}" height="${r2(rh * 0.4)}" rx="${r2(rh * 0.2)}" fill="${t.ink}" fill-opacity=".45"/>`
      + `<rect x="${r2(cx)}" y="${r2(ry)}" width="${r2(cw)}" height="${r2(rh)}" rx="${r2(rh * 0.4)}" fill="${t.ink}"/>`
      + `<rect x="${r2(cx + cw * 0.12)}" y="${r2(ry + rh * 0.22)}" width="${r2(cw * 0.76)}" height="${r2(rh * 0.2)}" rx="${r2(rh * 0.1)}" fill="${t.paper}" fill-opacity=".7"/>`
      + `<path d="M${r2(rx - rh * 0.1)},${r2(ry + rh * 0.5)}h${r2(-Math.min(rx * 0.6, rh * 1.2))}" stroke="${t.ink}" stroke-width="${r2(Math.max(0.6, rh * 0.22))}" stroke-linecap="round"/></g>`;
  }
  return out;
}

/* ---- what a card adds round the board (release K5): a desk mat under it,
   a light's glow under it (release K6), and a voice's sound mark beside it. The mark is part of the picture: arcs
   for a sound that carries (wide and heavy for Deep, one small thin one for
   Quiet) and short strike lines for the Typewriter. ---- */
export function decor(def, k, th = "light") {
  const t = theme(th), out = { under: "", over: "", l: 0, t: 0, r: 0, b: 0 };
  const mat = def.mat && MATS[def.mat];
  if (mat) {
    const mx = k.w * 0.07, my = k.h * 0.16;
    out.l = out.r = mx; out.t = my * 0.6; out.b = my * 0.9;
    out.under = `<rect x="${r2(-mx)}" y="${r2(-my * 0.6)}" width="${r2(k.w + 2 * mx)}" height="${r2(k.h + my * 1.5)}" rx="${r2(k.h * 0.08)}" fill="${mat.color}" stroke="${t.ink}" stroke-opacity=".45" stroke-width="${r2(Math.max(0.6, k.w * 0.004))}"/>`;
  }
  if (def.lights) {
    /* A light's own picture (release K6): a soft glow behind the board, never over a cap. Wave and
       Color cycle are a wash of their colors; Ripple is three rings spreading from the middle. */
    const mx = k.w * 0.06, my = k.h * 0.22, id = `kl-${def.lights.mode}`;
    out.l = out.r = Math.max(out.l, mx); out.t = Math.max(out.t, my); out.b = Math.max(out.b, my);
    const stops = { wave: [[0, "#3f8fa0"], [1, "#7d82d6"]], cycle: [[0, "#d9a21b"], [0.34, "#6f9a1f"], [0.67, "#3f8fa0"], [1, "#7d82d6"]] }[def.lights.mode];
    let g = "";
    if (def.lights.mode === "afterglow") {
      /* Afterglow (release K8): a warm gold that is brightest where a key was pressed and fades away from it, three presses in a trail. */
      g = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#e2af3c" stop-opacity=".62"/><stop offset="1" stop-color="#e2af3c" stop-opacity=".08"/></linearGradient></defs>` +
        `<rect x="${r2(-mx)}" y="${r2(-my)}" width="${r2(k.w + 2 * mx)}" height="${r2(k.h + 2 * my)}" rx="${r2(k.h * 0.14)}" fill="url(#${id})"/>`;
    } else if (stops) {
      g = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs>` +
        `<rect x="${r2(-mx)}" y="${r2(-my)}" width="${r2(k.w + 2 * mx)}" height="${r2(k.h + 2 * my)}" rx="${r2(k.h * 0.14)}" fill="url(#${id})" fill-opacity=".42"/>`;
    } else {
      const cx = k.w * 0.5, cy = k.h * 0.5;
      g = `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(k.w * 0.1)}" ry="${r2(k.w * 0.04)}" fill="#d9a21b" fill-opacity=".4"/>` +
        [[0.2, 0.6], [0.34, 0.4], [0.48, 0.25]].map(([f, o]) => `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(k.w * f)}" ry="${r2(k.w * f * 0.38)}" fill="none" stroke="#d9a21b" stroke-opacity="${o}" stroke-width="${r2(Math.max(1, k.w * 0.012))}"/>`).join("");
    }
    out.under += `<g class="kb-lights-glow">${g}</g>`;
  }
  if (def.alive) {
    const A = aliveArt(def.alive, k, th);
    out.l = Math.max(out.l, A.pad.l); out.r = Math.max(out.r, A.pad.r); out.t = Math.max(out.t, A.pad.t); out.b = Math.max(out.b, A.pad.b);
    out.under += `<g class="kb-alive kb-alive--${def.alive}">${A.under}</g>`;
    out.overBoard = A.over;
  }
  if (def.voice) {
    const s = k.h * 0.34, sw = Math.max(1, k.w * 0.012), cx = k.w + s * 0.35 + out.r, cy = k.h * 0.32;
    out.r += s * 1.45;
    const arc = (r, w) => { const a = 0.9; return `<path d="M${r2(cx + r * Math.cos(-a))},${r2(cy + r * Math.sin(-a))}A${r2(r)},${r2(r)} 0 0 1 ${r2(cx + r * Math.cos(a))},${r2(cy + r * Math.sin(a))}" fill="none" stroke="${t.ink}" stroke-width="${r2(w)}" stroke-linecap="round"/>`; };
    let m = "";
    if (def.voice === "deep") m = arc(s * 0.38, sw * 1.9) + arc(s * 0.72, sw * 1.9) + arc(s * 1.06, sw * 1.9);
    else if (def.voice === "quiet") m = arc(s * 0.4, sw * 0.8);
    else for (const a of [-0.7, 0, 0.7]) m += `<path d="M${r2(cx + s * 0.3 * Math.cos(a))},${r2(cy + s * 0.3 * Math.sin(a))}L${r2(cx + s * 0.95 * Math.cos(a))},${r2(cy + s * 0.95 * Math.sin(a))}" fill="none" stroke="${t.ink}" stroke-width="${r2(sw * 1.6)}" stroke-linecap="square"/>`;
    out.over = `<g class="kb-voice-mark">${m}</g>`;
  }
  return out;
}
export { LAYOUT_NAME, FORMS };

/* ---- the live keyboard with the hand guide's hands resting on it ----
   Returns the keyboard and the hands as two svgs of the same box, so a
   page can lay the hands over the keys (and change them alone). */
export function liveWithHands(def, { th = "light", width = 720, layout = "qwerty", look = { shape: "staggered", keys: "full" }, who = "gorilla", items = [], lit = null, state = {}, groups = true, accent, style = "tint", colors = true } = {}) {
  const k = live(def, { th, width, layout, look, state, groups });
  const u = (width - 2) / (liveCaps(layout, look).W + 0.84);
  // the hands held to the case, the wrists fading at its bottom edge
  const H = handsOver(k.rects, u, { who, th, items, lit, style, colors, accent: accent || k.C.x[1], bottom: k.h, clipD: caseD(k.B) });
  const pad = 4, h = Math.ceil(k.h);
  const box = `viewBox="${-pad} ${-pad} ${Math.round(k.w + 2 * pad)} ${h + pad}" width="${Math.round(k.w + 2 * pad)}" height="${h + pad}"`;
  return { kb: `<svg xmlns="http://www.w3.org/2000/svg" ${box}>${k.svg}</svg>`, hands: `<svg xmlns="http://www.w3.org/2000/svg" ${box} class="hands__svg">${H.svg}</svg>`, both: `<svg xmlns="http://www.w3.org/2000/svg" ${box}>${k.svg}${H.svg}</svg>`, u, k, H };
}
