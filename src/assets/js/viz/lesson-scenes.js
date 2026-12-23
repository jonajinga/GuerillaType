/* The two drawings of a class's lesson on the projector
   (pages/class-lesson.js; plans/classes.md, "The lesson"): the hands on
   the keys, and the bridge the class builds. Both are plain SVG text, so
   the gate reads them without a page.

   THE HANDS know no layout: the finger for a key, and where its key
   sits, come from the same tables as every keyboard drawing
   (viz/hand-guide.js handTarget and homeKeys, engine/layouts.js). The
   finger that types is drawn reaching its key; the rest stay at home. */

import { layoutRows } from "../engine/layouts.js";
import { handTarget, homeKeys } from "./hand-guide.js";
import { FINGER } from "./key-card.js";

const U = 112, CAP = 102, PAD = 24;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);
const capOf = (c) => (isLetter(c) ? c.toUpperCase() : c);
const n1 = (v) => Math.round(v * 10) / 10;

/* "Left middle finger", or "" where the layout has no such key. */
export function fingerWords(ch, layoutId) {
  const t = handTarget(ch, layoutId);
  const w = t ? FINGER[t.finger] : "";
  return w ? w[0].toUpperCase() + w.slice(1) + (t.shift ? ", with Shift held" : "") : "";
}

export function handsScene(ch, layoutId = "qwerty", taught = "") {
  const t = handTarget(ch, layoutId), home = homeKeys(layoutId);
  const homes = new Set(Object.values(home));
  /* The three letter rows, each whole between its first and last key that
     counts: a letter, a home key, or the new key. The number row is drawn
     only when the new key is on it. */
  const rows = layoutRows(layoutId).map((r, i) => ({ i, keys: r }));
  const counts = (k) => isLetter(k.ch) || homes.has(k.code) || (t && k.code === t.code);
  const shown = rows.filter(({ i, keys }) => i > 0 || (t && keys.some((k) => k.code === t.code)));
  const caps = [], at = {};
  shown.forEach(({ keys }, y) => {
    const hit = keys.map((k, j) => (counts(k) ? j : -1)).filter((j) => j >= 0);
    keys.slice(hit[0], hit[hit.length - 1] + 1).forEach((k) => {
      const c = { ...k, px: k.x * U, py: y * U };
      caps.push(c);
      at[k.code] = c;
    });
  });
  const x0 = Math.min(...caps.map((c) => c.px)), x1 = Math.max(...caps.map((c) => c.px)) + CAP;
  const low = shown.length * U, mid = (x0 + x1) / 2;
  const known = new Set(taught);
  const cap = (c, on, says = c.ch) => `<g class="${on ? "is-on" : known.has(c.ch) ? "is-known" : ""}"><rect class="ls-side" x="${c.px}" y="${c.py + 7}" width="${CAP}" height="${CAP}" rx="14"/><rect class="ls-cap" x="${c.px}" y="${c.py}" width="${CAP}" height="${CAP}" rx="14"/><text x="${c.px + 16}" y="${c.py + 38}">${esc(capOf(says))}</text></g>`;
  const lit = t && at[t.code];
  let out = caps.map((c) => cap(c, false)).join("")
    + `<rect class="ls-side" x="${n1(mid - 290)}" y="${low + 7}" width="560" height="${CAP}" rx="14"/><rect class="ls-cap" x="${n1(mid - 290)}" y="${low}" width="560" height="${CAP}" rx="14"/>`;
  /* A finger runs from the back of the hand to its tip, and the hand sits
     under its own four. */
  const fingers = Object.entries(home).filter(([f, code]) => at[code] && !f.endsWith("thumb"));
  const palmY = low + 250;
  let last = "";
  for (const side of ["L", "R"]) {
    const own = fingers.filter(([f]) => f[0] === side).map(([f, code]) => ({ f, x: at[code].px + CAP / 2, y: at[code].py + 86 }));
    if (!own.length) continue;
    own.sort((a, b) => a.x - b.x);
    const cx = own.reduce((s, o) => s + o.x, 0) / own.length + (side === "L" ? 14 : -14);
    const base = (o) => cx + (o.x - cx) * 0.6;
    const path = (o, x = o.x, y = o.y) => `M${n1(x)} ${n1(y)}Q${n1((x + base(o)) / 2 + (x - cx) * 0.12)} ${n1((y + palmY) / 2)} ${n1(base(o))} ${palmY + 30}`;
    const inner = side === "L" ? 1 : -1;
    const thumb = `M${n1(cx + inner * 250)} ${low + 112}Q${n1(cx + inner * 216)} ${low + 230} ${n1(cx + inner * 96)} ${palmY + 90}`;
    const palm = `M${n1(cx - 128)} ${palmY + 14}Q${n1(cx)} ${palmY - 34} ${n1(cx + 128)} ${palmY + 14}Q${n1(cx + 152)} ${palmY + 100} ${n1(cx + 112)} ${palmY + 260}H${n1(cx - 112)}Q${n1(cx - 152)} ${palmY + 100} ${n1(cx - 128)} ${palmY + 14}Z`;
    const resting = own.filter((o) => !t || o.f !== t.finger);
    const one = own.find((o) => t && o.f === t.finger);
    const nail = (x, y) => `<ellipse class="ls-nail" cx="${n1(x)}" cy="${n1(y - 6)}" rx="16" ry="14"/>`;
    out += `<g class="ls-hand"><path class="ls-edge" d="${thumb}"/><path class="ls-finger" d="${thumb}"/>`
      + resting.map((o) => `<path class="ls-edge" d="${path(o)}"/><path class="ls-finger" d="${path(o)}"/>${nail(o.x, o.y)}`).join("");
    if (one) {
      const x = lit ? lit.px + CAP / 2 + 6 : one.x, y = lit ? lit.py + 86 : one.y;
      last = `<path class="ls-edge" d="${path(one, x, y)}"/><path class="ls-finger is-on" d="${path(one, x, y)}"/>${nail(x, y)}`;
      out += `</g>${lit ? cap(lit, true, ch) : ""}<g class="ls-hand">${last}`;
    }
    out += `<path class="ls-palm" d="${palm}"/></g>`;
  }
  const words = fingerWords(ch, layoutId);
  const label = `A keyboard and the hands at rest on it.${words ? ` ${capOf(ch)} is lit, and so is the finger that types it: ${words.toLowerCase()}.` : ""}`;
  return `<svg class="ls ls-hands notranslate" translate="no" viewBox="${n1(x0 - PAD)} ${-PAD} ${n1(x1 - x0 + 2 * PAD)} ${palmY + 130 + PAD}" preserveAspectRatio="xMidYMin meet" role="img" aria-label="${esc(label)}" focusable="false">${out}</svg>`;
}

/* THE BRIDGE. A key is laid for each step of what the class has typed
   since the lesson began, so it only ever grows, and it names nobody. */
export const PLANKS = 26;
/* Half of it is the minutes, a full half at eight minutes a pupil, and
   half the pupils who have finished the work. */
export const MINS_EACH = 8;
export function planksFor({ mins = 0, done = 0, pupils = 0 } = {}) {
  if (!pupils) return 0;
  const share = Math.min(1, mins / (pupils * MINS_EACH)) / 2 + Math.min(1, done / pupils) / 2;
  return share > 0 ? Math.max(1, Math.round(share * PLANKS)) : 0;
}

export function bridgeScene(laid, keys) {
  const l0 = 238, l1 = 1202, y0 = 566, w = (l1 - l0) / PLANKS;
  const y = (x, up = 0, s = 78) => { const f = (x - l0) / (l1 - l0); return y0 - up + 4 * s * f * (1 - f); };
  const curve = (up, s) => { let d = ""; for (let i = 0; i <= 40; i++) { const x = l0 + (l1 - l0) * i / 40; d += `${i ? "L" : "M"}${n1(x)} ${n1(y(x, up, s))}`; } return d; };
  const posts = Array.from({ length: PLANKS + 1 }, (_, i) => { const x = l0 + i * w; return `M${n1(x)} ${n1(y(x))}V${n1(y(x, 92, 100))}`; }).join("");
  const all = [...keys];
  const planks = Array.from({ length: PLANKS }, (_, i) => {
    const x = l0 + i * w + w / 2, a = Math.atan((y(x + 4) - y(x - 4)) / 8) * 57.3;
    return `<g class="lb-key"${i < laid ? "" : " hidden"} transform="translate(${n1(x)} ${n1(y(x))}) rotate(${n1(a)})"><rect class="lb-side" x="-17" y="-6" width="34" height="37" rx="6"/><rect class="lb-cap" x="-17" y="-10" width="34" height="33" rx="6"/><text y="14">${esc(capOf(all[i % all.length]))}</text></g>`;
  }).join("");
  const palm = (x, yy, s, f) => `<g transform="translate(${x} ${yy}) scale(${f ? -s : s} ${s})"><path class="lb-rock" d="M-7 0Q4-80-3-170l9-2Q18-84 9 0z"/>${[-158, -118, -82, -44, -8, 28].map((r) => `<path class="lb-leaf" transform="translate(2 -170) rotate(${r})" d="M0 0Q38-30 98 6 48-2 0 0z"/>`).join("")}</g>`;
  return `<svg class="ls ls-bridge notranslate" translate="no" viewBox="0 220 1440 680" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${bridgeWords(laid)}" focusable="false">
  <path class="lb-far" d="M0 520L150 420l120 62 170-132 150 104 130-74 170 118 170-150 200 150 180-104v540H0z"/>
  <path class="lb-water" d="M150 900V742q300-52 570-30t570 34v154z"/><path class="lb-wave" d="M520 776q150-14 330 2M420 842q230-20 540 4M760 734q90-6 170 4"/>
  <path class="lb-rock" d="M0 566h252l-12 62 28 50-38 76 20 54-34 92H0zM1440 566h-252l14 58-30 60 38 68-22 58 34 90h218z"/>
  <path class="lb-leaf" d="M0 540q80-14 160-2t96 24q4 14-10 16H0zM1440 536q-90-10-160 4t-94 22q-6 14 10 16h244z"/>
  ${palm(60, 552, 1.15)}${palm(150, 552, 0.8, 1)}${palm(1404, 548, 1.2, 1)}
  <g transform="translate(1300 550)"><path class="lb-cap" d="M-46 0v-58h92V0z"/><path class="lb-flag" d="M-64-52L0-106l64 54zM2-150l42 13-42 13z"/><path class="lb-rock" d="M-13 0v-34a13 13 0 0 1 26 0V0zM-2-104v-46h4v46z"/></g>
  <path class="lb-rope lb-rope--thin" d="${posts}"/><path class="lb-rope" d="${curve(92, 100)}"/><path class="lb-rope" d="${curve(-4)}"/>
  ${planks}<path class="lb-rock" d="M226 456h16v118h-16zM1198 456h16v118h-16z"/></svg>`;
}
export const bridgeWords = (laid) => `A rope bridge over a gorge, made of keys. ${laid} of ${PLANKS} are laid.`;
/* Where the gorilla stands, as shares of the drawing: on the last key
   laid, or on the near bank before the first. */
export function gorillaAt(laid) {
  const l0 = 238, l1 = 1202, w = (l1 - l0) / PLANKS;
  const x = laid ? l0 + (laid - 0.9) * w : 196;
  const f = (x - l0) / (l1 - l0), y = laid ? 566 + 4 * 78 * f * (1 - f) - 8 : 562;
  return { x: x / 1440, y: (y - 220) / 680 };
}
