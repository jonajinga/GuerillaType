/* The bosses of Boss Battle (games/boss.js) and the shared boss
   (/group-boss/), drawn as characters (phase 4; J6 in the decisions of
   24 November 2026) in the heads' own language: flat ink and paper only,
   no gray, two eyes under one line (phase 1, L2), an eye on a paper face
   made by an ink rim as the chimpanzee's is. Each boss keeps the thing it
   is named for (a bug, a key that is slow, a stuck Shift, Backspace, an
   alarm clock) and has the states the game shows:

     idle      waiting, its word on the bar
     hit       a word typed in time: eyes shut, knocked back, a burst
     strike    the bar is full and it strikes: brows down, mouth open
     late      the bar is nearly full: it gloats, lids half down
     defeated  its health is gone: eyes crossed out, tipped over, stars

   On the 96 grid; the game shows a boss from 48 to about 210 px, so it is
   drawn at L1 (under 96 px) and L2 (above). */

import { f, rr, poly, starD, pol, blob, uid } from "../depot/items1/kit.mjs";
import { path } from "../parts/geom.mjs";
import { almond } from "../phase1/heads.mjs";
import { taper } from "../parts/stroke.mjs";
import { legend } from "../parts/legends.mjs";

const C = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;
const E = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} a${f(rx)},${f(ry)} 0 1 0 ${f(2 * rx)},0 a${f(rx)},${f(ry)} 0 1 0 ${f(-2 * rx)},0 Z`;
const ink = (d) => `<path d="${d}" fill="@ink"/>`;
/* paper inside an ink edge, so it never melts into the page */
const paper = (d, w = 2.4) => `<path d="${d}" fill="@paper" stroke="@ink" stroke-width="${w}" stroke-linejoin="round"/>`;
const line = (pts, w) => ink(taper(pts, w));

/* The face: two eyes and a mouth, on a paper face, in a state. at: the
   right eye's center (the left is gap to its left), w: an eye's width. */
function face(st, { x, y, w, gap, mouth: [mx, my, mw], L }) {
  const xl = x - w - gap;
  let s = "";
  const eyeAt = (cx, cy, k) => {
    if (st === "hit") return line([[cx - w * 0.5, cy - w * 0.28], [cx, cy + w * 0.12], [cx + w * 0.5, cy - w * 0.28]], w * 0.22);
    if (st === "defeated") return line([[cx - w * 0.36, cy - w * 0.36], [cx + w * 0.36, cy + w * 0.36]], w * 0.2) + line([[cx + w * 0.36, cy - w * 0.36], [cx - w * 0.36, cy + w * 0.36]], w * 0.2);
    const a = almond(cx, cy, w * k), big = a.pts.map(([px, py, ...r]) => [a.iris.cx + (px - a.iris.cx) * 1.3, a.iris.cy + (py - a.iris.cy) * 1.5, ...r]);
    const id = uid("be");
    let e = ink(path(big)) + `<path d="${path(a.pts)}" fill="@paper"/>`;
    const ir = a.iris.r * (st === "strike" ? 0.8 : 1.05);
    e += `<clipPath id="${id}"><path d="${path(a.pts)}"/></clipPath><g clip-path="url(#${id})"><circle cx="${f(a.iris.cx - w * 0.12)}" cy="${f(a.iris.cy)}" r="${f(ir)}" fill="@ink"/><circle cx="${f(a.iris.cx - w * 0.12)}" cy="${f(a.iris.cy)}" r="${f(ir * 0.5)}" fill="@pupil"/>`;
    if (L >= 2) e += `<circle cx="${f(a.iris.cx - w * 0.12 - ir * 0.36)}" cy="${f(a.iris.cy - ir * 0.36)}" r="${f(Math.max(0.5, ir * 0.3))}" fill="@glint"/>`;
    // the late gloat: the upper lid down to half
    if (st === "late") e += `<rect x="${f(cx - w)}" y="${f(cy - w)}" width="${f(2 * w)}" height="${f(w * 1.04)}" fill="@ink"/>`;
    return e + `</g>`;
  };
  s += eyeAt(x, y, 1) + eyeAt(xl, y + 0.2, 0.92);
  // brows: down toward the middle when it strikes
  if (st === "strike") s += ink(poly([[xl - w * 0.6, y - w * 0.95], [xl + w * 0.6, y - w * 0.45], [xl + w * 0.5, y - w * 0.15], [xl - w * 0.6, y - w * 0.6]])) + ink(poly([[x + w * 0.6, y - w * 0.95], [x - w * 0.6, y - w * 0.45], [x - w * 0.5, y - w * 0.15], [x + w * 0.6, y - w * 0.6]]));
  // the gloat: one brow up
  if (st === "late") s += ink(`M${f(x - w * 0.6)},${f(y - w * 0.8)} C${f(x - w * 0.2)},${f(y - w * 1.3)} ${f(x + w * 0.3)},${f(y - w * 1.3)} ${f(x + w * 0.7)},${f(y - w * 0.9)} L${f(x + w * 0.6)},${f(y - w * 0.66)} C${f(x + w * 0.2)},${f(y - w * 1)} ${f(x - w * 0.2)},${f(y - w * 1)} ${f(x - w * 0.5)},${f(y - w * 0.58)} Z`);
  // the mouth
  if (st === "idle") s += line([[mx - mw / 2, my], [mx - mw * 0.1, my + mw * 0.14], [mx + mw / 2, my - mw * 0.08]], mw * 0.12);
  if (st === "hit") s += ink(E(mx, my + 1, mw * 0.18, mw * 0.22));
  if (st === "strike") { s += ink(`M${f(mx - mw / 2)},${f(my - mw * 0.1)} C${f(mx - mw * 0.2)},${f(my - mw * 0.16)} ${f(mx + mw * 0.2)},${f(my - mw * 0.16)} ${f(mx + mw / 2)},${f(my - mw * 0.1)} C${f(mx + mw * 0.4)},${f(my + mw * 0.5)} ${f(mx - mw * 0.4)},${f(my + mw * 0.5)} ${f(mx - mw / 2)},${f(my - mw * 0.1)} Z`); if (L >= 1) s += `<path d="${poly([[mx - mw * 0.36, my - mw * 0.1], [mx - mw * 0.24, my + mw * 0.08], [mx - mw * 0.12, my - mw * 0.11]])} ${poly([[mx + mw * 0.36, my - mw * 0.1], [mx + mw * 0.24, my + mw * 0.08], [mx + mw * 0.12, my - mw * 0.11]])}" fill="@paper"/>`; }
  if (st === "late") { s += ink(`M${f(mx - mw / 2)},${f(my - mw * 0.12)} C${f(mx - mw * 0.2)},${f(my + mw * 0.06)} ${f(mx + mw * 0.2)},${f(my + mw * 0.06)} ${f(mx + mw / 2)},${f(my - mw * 0.12)} C${f(mx + mw * 0.3)},${f(my + mw * 0.36)} ${f(mx - mw * 0.3)},${f(my + mw * 0.36)} ${f(mx - mw / 2)},${f(my - mw * 0.12)} Z`); if (L >= 1) s += line([[mx - mw * 0.36, my + mw * 0.02], [mx + mw * 0.36, my + mw * 0.02]], mw * 0.06).replace('fill="@ink"', 'fill="@paper"'); }
  if (st === "defeated") s += line([[mx - mw / 2, my], [mx - mw / 4, my - mw * 0.1], [mx, my], [mx + mw / 4, my - mw * 0.1], [mx + mw / 2, my]], mw * 0.1);
  return s;
}
/* What goes round a boss in a state: the hit's burst, the defeated's stars. */
const burst = (x, y, r) => paper(starD(x, y, r, 0.45, 8, -90), 2);
const dizzy = (x, y) => [[-12, 0, 3.4], [0, -4, 3], [12, 0, 3.4]].map(([dx, dy, r]) => paper(starD(x + dx, y + dy, r, 0.4), 1.4)).join("");
/* The pose: how the whole boss moves in a state, about its feet. */
const POSE = { idle: "", hit: "translate(5 1) rotate(7 48 84)", strike: "translate(-3 0) rotate(-5 48 84) ", late: "", defeated: "translate(2 4) rotate(-14 48 84)" };

/* ---- the five ---- */
const typo = (st, L) => {
  let s = "";
  for (const [y, dy] of [[56, -6], [64, 0], [72, 6]]) s += line([[30, y], [18, y + dy], [12, y + dy + 6]], 3.2) + line([[66, y], [78, y + dy], [84, y + dy + 6]], 3.2);
  s += ink(E(48, 64, 22, 19)) + (L >= 1 ? line([[48, 48], [48, 82]], 1.6).replace('fill="@ink"', 'fill="@paper"') + `<circle cx="38" cy="70" r="3" fill="@paper"/><circle cx="58" cy="72" r="2.4" fill="@paper"/><circle cx="56" cy="58" r="2" fill="@paper"/>` : "");
  s += line([[40, 30], [34, 18], [26, 14]], 2.2) + line([[56, 30], [62, 18], [70, 14]], 2.2) + `<circle cx="25" cy="14" r="3.4" fill="@ink"/><circle cx="71" cy="14" r="3.4" fill="@ink"/>`;
  s += ink(C(48, 40, 17)) + paper(E(48, 42, 14, 10.6), 0);
  return s + face(st, { x: 54.6, y: 39.4, w: 8.6, gap: 3, mouth: [48, 48, 10], L });
};
const slowKey = (st, L) => {
  let s = "";
  for (const x of [26, 40, 58, 72]) s += ink(rr(x - 5, 66, 10, 14, 5));
  s += ink(poly([[80, 60], [92, 66], [80, 66]]));
  // the shell is a key cap, its top dished, its letter a sleepy Z
  s += ink(rr(18, 26, 64, 46, 12)) + paper(rr(26, 30, 46, 32, 8), 1.6);
  if (L >= 1) s += legend("Z", 49, 45, 14, "@ink", 0.2);
  // the head, out to the left, its face paper
  s += ink(E(16, 56, 14, 12)) + paper(E(14, 56, 10.4, 8.4), 0);
  return s + face(st, { x: 19.6, y: 54, w: 6.6, gap: 2.2, mouth: [13.6, 60.6, 7.4], L });
};
const stuckShift = (st, L) => {
  let s = "";
  // the Shift arrow, standing on the bar of the key it is stuck to
  s += ink(rr(16, 80, 64, 8, 3));
  s += ink(poly([[48, 10], [86, 46], [66, 46], [66, 80], [30, 80], [30, 46], [10, 46]]));
  s += paper(rr(34, 48, 28, 26, 6), 0);
  // its two arms, braced against the key
  s += line([[30, 62], [20, 70], [18, 80]], 3.2) + line([[66, 62], [76, 70], [78, 80]], 3.2);
  if (L >= 1) s += `<path d="M30,84 h36" stroke="@paper" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  return s + face(st, { x: 54, y: 56.4, w: 8.6, gap: 3, mouth: [48, 67, 12], L });
};
const backspace = (st, L) => {
  let s = "";
  for (const x of [44, 70]) s += ink(rr(x - 4, 74, 9, 12, 4));
  // the key that goes back: its point to the left, and in its point a mouth that eats letters
  s += ink(poly([[8, 50], [30, 24], [88, 24], [88, 76], [30, 76]]));
  s += paper(rr(44, 30, 38, 26, 6), 0);
  // its mouth, open at the point, a letter going in
  s += paper(poly([[14, 50], [36, 37], [36, 63]]), 0);
  if (L >= 1 && st !== "defeated") s += paper(rr(22, 44, 11, 12, 2), 1.4) + legend("A", 27.5, 50, 7, "@ink", 0.22);
  return s + face(st, { x: 72, y: 42, w: 8.4, gap: 3, mouth: [63, 52.4, 12], L });
};
const deadline = (st, L) => {
  let s = "";
  // bells and their hammer, the body, the dial for a face, two feet
  s += ink("M20,30 C20,20 28,14 36,16 L28,32 Z") + ink("M76,30 C76,20 68,14 60,16 L68,32 Z") + line([[48, 18], [48, 26]], 3) + ink(rr(42, 14, 12, 5, 2));
  s += line([[34, 80], [28, 90]], 4) + line([[62, 80], [68, 90]], 4);
  s += ink(C(48, 54, 32)) + paper(C(48, 54, 25), 0);
  if (L >= 1) { let t = ""; for (let k = 0; k < 12; k++) { const [x0, y0] = pol(48, 54, 23, k * 30), [x1, y1] = pol(48, 54, k % 3 ? 21.4 : 19.4, k * 30); t += `M${f(x0)},${f(y0)} L${f(x1)},${f(y1)} `; } s += `<path d="${t}" stroke="@ink" stroke-width="1.6" stroke-linecap="round"/>`; }
  // the hands, at five to midnight
  s += line([[48.4, 56], [48.4, 42]], 2.4) + line([[48.4, 56], [46, 43.6]], 1.8) + `<circle cx="48.4" cy="56" r="2" fill="@ink"/>`;
  return s + face(st, { x: 59, y: 50, w: 8.4, gap: 4.8, mouth: [48.4, 65, 13], L });
};

export const BOSSES = [
  { id: "typo", name: "The Typo", glyph: "bug", draw: typo, hitAt: [22, 34] },
  { id: "slow-key", name: "The Slow Key", glyph: "turtle", draw: slowKey, hitAt: [8, 36] },
  { id: "stuck-shift", name: "The Stuck Shift", glyph: "arrow-big-up", draw: stuckShift, hitAt: [20, 22] },
  { id: "backspace", name: "The Backspace", glyph: "delete", draw: backspace, hitAt: [12, 22] },
  { id: "deadline", name: "The Deadline", glyph: "alarm-clock", draw: deadline, hitAt: [16, 30] },
];
export const STATES = ["idle", "hit", "strike", "late", "defeated"];
export const STATE_NAMES = { idle: "Waiting", hit: "Hit", strike: "Strikes", late: "Gloats as the bar fills", defeated: "Defeated" };
export function bossBody(b, st = "idle", L = 2) {
  let s = `<g${POSE[st] ? ` transform="${POSE[st]}"` : ""}>${b.draw(st, L)}</g>`;
  if (st === "hit") s += burst(b.hitAt[0], b.hitAt[1], 9);
  if (st === "defeated") s += dizzy(48, 16);
  return s;
}
export const bossSvg = (b, st, L = 2, px = 192) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="${px}" height="${px}" aria-hidden="true">${bossBody(b, st, L)}</svg>`;
