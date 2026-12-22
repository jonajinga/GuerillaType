/* The small pictures the workbench chooses by (December 2026): a board in its
   own form, a strip of three caps in a case, and a light on five keys. Shapes
   only, no words. Their colors are the keyboard's own custom properties
   (--kbs-*, keyboards/skin.js), taken from what holds them, so a strip can
   show the colors its choice would give and a board the colors of the build. */

import { boardCaps, casesOf } from "../viz/board-forms.js";
import { keyboardCaps } from "../viz/keyboard-geometry.js";
import { FINGER_RGB, HEAT_RGB, cycleColor } from "./lights.js";

const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, String(v));
  e.append(...kids);
  return e;
}
const svg = (w, h, cls, ...kids) => el("svg", { viewBox: `0 0 ${w} ${h}`, class: `wb-mini ${cls}`, "aria-hidden": "true", focusable: "false" }, ...kids);
const r1 = (v) => Math.round(v * 10) / 10;

/* Put a skin's colors on an element, or take them off. */
export function wearVars(node, skin) {
  if (!node) return;
  for (const name of [...node.style]) if (name.startsWith("--kbs-")) node.style.removeProperty(name);
  for (const [name, value] of Object.entries((skin && skin.vars) || {})) node.style.setProperty(name, value);
}

/* A board: a whole keyboard's form, or one of the seven shapes of the plain
   one. All the keys of a color are one path, so a grid of them stays light. */
export function boardPic(form, shape = "staggered") {
  const got = form ? boardCaps(form, "qwerty") : keyboardCaps("qwerty", { shape, labels: "lower", keys: "numbers" });
  const U = 10, V = 9, P = form === "split" ? 2.4 : 4, g = 1.4;
  const paths = { a: "", m: "", x: "", s: "" };
  let x0 = 0, y0 = 0, x1 = got.width * U, y1 = got.height * V;
  const turned = got.caps.some((c) => c.rot), at = (c, x, y) => {
    if (!c.rot) return [x, y];
    const a = (c.rot * Math.PI) / 180, px = (c.px / 70) * U, dx = x - px;
    return [px + dx * Math.cos(a) - y * Math.sin(a), dx * Math.sin(a) + y * Math.cos(a)];
  };
  if (turned) { x0 = y0 = Infinity; x1 = y1 = -Infinity; }
  for (const c of got.caps) {
    const x = c.x * U, y = c.y * V, w = c.w * U - g, h = c.h * V - g;
    const pts = c.notch ? [[x, y], [x + w, y], [x + w, y + h], [x + c.notch * U, y + h], [x + c.notch * U, y + V - g], [x, y + V - g]] : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const q = pts.map(([a, b]) => at(c, a, b));
    if (turned) for (const [a, b] of q) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    paths[c.kind === "space" ? "s" : c.accent || c.id === "_enter" ? "x" : c.kind === "mod" && !c.pad ? "m" : "a"] += `M${q.map(([a, b]) => `${r1(a)} ${r1(b)}`).join("L")}Z`;
  }
  const w = x1 - x0 - (turned ? 0 : g), h = y1 - y0 - (turned ? 0 : g);
  const cases = form === "split" ? casesOf(form, got).map((c) => [c.x * U - P, -P, c.w * U - g + 2 * P, h + 2 * P]) : [[x0 - P, y0 - P, w + 2 * P, h + 2 * P]];
  const pic = svg(1, 1, "wb-mini--board");
  pic.setAttribute("viewBox", [x0 - P - 1, y0 - P - 1, w + 2 * P + 2, h + 2 * P + 2].map(r1).join(" "));
  for (const [x, y, cw, ch] of cases) pic.append(el("rect", { x: r1(x), y: r1(y), width: r1(cw), height: r1(ch), rx: 4, class: "wb-mini__case" }));
  for (const [k, d] of Object.entries(paths)) if (d) pic.append(el("path", { d, class: `wb-mini__${k}` }));
  return pic;
}

/* Three caps in a case: a letter, a key beside the letters, and Enter, each
   with a mark in the color of its legend. */
export function stripPic() {
  const cap = (x, w, k) => [el("rect", { x, y: 7, width: w, height: 26, rx: 3, class: `wb-mini__${k}` }), el("rect", { x: x + w / 2 - 5, y: 18, width: 10, height: 4, rx: 2, class: `wb-mini__${k}-ink` })];
  return svg(140, 40, "wb-mini--strip", el("rect", { x: 1, y: 1, width: 138, height: 38, rx: 6, class: "wb-mini__case" }), ...cap(8, 28, "a"), ...cap(41, 40, "m"), ...cap(86, 46, "x"));
}

/* A light on five keys, held still. */
const rgb = (c) => `rgb(${c.map(Math.round).join(" ")})`;
const LIT = {
  off: [0, 0, 0, 0, 0], steady: [0.55, 0.55, 0.55, 0.55, 0.55], press: [0, 0, 1, 0, 0], trail: [0.12, 0.3, 0.5, 0.75, 1], ripple: [0.8, 0.25, 0, 0.25, 0.8],
  wave: [0.2, 0.55, 1, 0.55, 0.2], breathing: [0.4, 0.4, 0.4, 0.4, 0.4], afterglow: [0.12, 0.25, 0.45, 0.7, 1], heat: [0, 0.35, 1, 0.55, 0.15], next: [0, 0, 0, 0, 0],
};
const AMBER = "rgb(217 162 27)";
export function lightPic(mode) {
  const own = mode === "cycle" ? [0, 0.12, 0.25, 0.38, 0.5].map((u) => rgb(cycleColor(u))) : mode === "zones" ? ["L_ring", "L_middle", "R_index", "R_middle", "R_ring"].map((f) => rgb(FINGER_RGB[f])) : null;
  const color = mode === "heat" ? rgb(HEAT_RGB) : AMBER;
  const pic = svg(110, 24, "wb-mini--light");
  for (let i = 0; i < 5; i++) pic.append(
    el("rect", { x: 2 + i * 22, y: 3, width: 18, height: 18, rx: 4, class: `wb-mini__key${mode === "next" && i === 2 ? " is-next" : ""}` }),
    el("rect", { x: 2 + i * 22, y: 3, width: 18, height: 18, rx: 4, fill: own ? own[i] : color, "fill-opacity": own ? 0.75 : (LIT[mode] || LIT.off)[i] }));
  return pic;
}
