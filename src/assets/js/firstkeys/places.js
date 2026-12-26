/* The places of First keys (plans/young-children.md): the path that is its
   home, and the place of each lesson. Every drawing is our own, written
   here as shapes, and each is one picture whose state is classes and one
   number on its root, so nothing is drawn again while a child types.

   A place is painted in full light (the coordinating session, in the
   owner's place, December 26, 2026: a lesson's place counts as a stage),
   and is flat where a device falls behind and in print: a shape with the
   class pf shows only painted, and one with ff only flat
   (pages/first-keys.css, .fkp[data-paint]).

   What the page may rely on, in every place:
     .fkp-h[data-at]   a thing that holds a letter; is-now while it asks,
                       is-lit when its key was found
     .fkp-b[data-at]   what opens for it the second time round; is-open
     .fkp-pet          something small and alive; is-glad for a moment
     the root          --lit from 0 to 1 as the place is finished, and
                       is-done at the end
   The colors are in pages/first-keys.css, for day and for night. */

import { big, drawnRows } from "./steps.js";
import { letterSvg } from "./letters.js";

export const v = (n) => `var(--p-${n})`;
const W = 1200, H = 500;

/* ---- parts that every place may use ---- */
export const defs = () => `<defs>
  <linearGradient id="fkp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--p-sky)"/><stop offset="1" style="stop-color:var(--p-sky2)"/></linearGradient>
  <radialGradient id="fkp-sun"><stop offset="0" style="stop-color:var(--p-sun)"/><stop offset=".34" style="stop-color:var(--p-sun)"/><stop offset=".36" style="stop-color:var(--p-sun);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--p-sun);stop-opacity:0"/></radialGradient>
  <radialGradient id="fkp-glow"><stop offset="0" style="stop-color:var(--p-warm);stop-opacity:.85"/><stop offset=".5" style="stop-color:var(--p-warm);stop-opacity:.3"/><stop offset="1" style="stop-color:var(--p-warm);stop-opacity:0"/></radialGradient>
  <linearGradient id="fkp-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--p-sky2);stop-opacity:0"/><stop offset="1" style="stop-color:var(--p-sky2);stop-opacity:.7"/></linearGradient>
  <linearGradient id="fkp-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--p-nearl)"/><stop offset="1" style="stop-color:var(--p-neard)"/></linearGradient>
  <linearGradient id="fkp-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--p-waterl)"/><stop offset="1" style="stop-color:var(--p-waterd)"/></linearGradient>
  <radialGradient id="fkp-vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#0a1030" stop-opacity="0"/><stop offset="1" stop-color="#0a1030" stop-opacity=".28"/></radialGradient></defs>`;
/* The sky, with its sun or moon, stars by night, and three clouds. `out` stars come out as stages are done. */
export function sky(w, h, { sun = [118, 236], stars = 14, out = 0 } = {}) {
  const st = Array.from({ length: stars }, (_, i) => `<circle${i % 4 === 0 ? ' class="fkp-twinkle"' : ""} cx="${(37 + i * 83.7 + (i % 3) * 61) % w}" cy="${18 + (i * 53) % (h * .42)}" r="${i % 3 ? 2.4 : 3.6}" fill="${v("star")}" style="animation-delay:${(i * .37).toFixed(2)}s"/>`).join("");
  const won = Array.from({ length: out }, (_, i) => `<path class="fkp-won" transform="translate(${(w * .5 + (i - (out - 1) / 2) * 46).toFixed(0)} ${34 + (i % 2) * 22})" fill="${v("gold")}" d="M0-11l3 8l8 1l-6 6l2 8l-7-4l-7 4l2-8l-6-6l8-1z"/>`).join("");
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${v("cloudd")}" d="M-70 18a26 26 0 0122-38a38 38 0 0170-8a28 28 0 0138 30a20 20 0 01-6 30H-58a18 18 0 01-12-14z"/><path fill="${v("cloud")}" d="M-66 14a24 24 0 0122-34a36 36 0 0166-8a26 26 0 0136 26q-40 14-124 16z"/></g>`;
  return `<rect class="ff" width="${w}" height="${h}" fill="${v("sky")}"/><rect class="pf" width="${w}" height="${h}" fill="url(#fkp-sky)"/>${st}
    <circle class="ff" cx="${sun[0]}" cy="${sun[1]}" r="118" fill="${v("halo")}"/><circle class="ff" cx="${sun[0]}" cy="${sun[1]}" r="66" fill="${v("sun")}"/>
    <circle class="pf" cx="${sun[0]}" cy="${sun[1]}" r="190" fill="url(#fkp-sun)"/>
    ${cloud(w * .42, 70, .9)}${cloud(w * .8, 118, .7)}${cloud(w * .1, 60, .6)}${won}`;
}
export const tree = (x, y = 0, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
  <path fill="${v("trunk")}" d="M-18 430C-12 330-16 220-9 96H13C19 220 17 330 26 430Z"/><path fill="${v("trunkd")}" d="M4 96H13C19 220 17 330 26 430H10C8 330 7 220 4 96Z"/>
  <path fill="${v("trunkl")}" d="M-9 150c2 60 0 130-3 200h5c2-70 3-140 2-200z" opacity=".7"/>
  <path class="pf fkp-warms" fill="${v("warm")}" d="M8 110H13C19 220 17 330 26 430H19C14 330 13 220 8 110Z"/>
  <circle fill="${v("leafd")}" cx="-56" cy="78" r="62"/><circle fill="${v("leafd")}" cx="48" cy="94" r="58"/><circle fill="${v("leaf")}" cx="-8" cy="30" r="74"/><circle fill="${v("leaf")}" cx="-78" cy="38" r="42"/>
  <circle fill="${v("leafl")}" cx="-30" cy="6" r="34"/><circle fill="${v("leafl")}" cx="-84" cy="26" r="18"/><circle fill="${v("leafd")}" cx="34" cy="14" r="30" opacity=".6"/><circle fill="${v("leafl")}" cx="30" cy="70" r="16" opacity=".8"/></g>`;
export const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-8" width="6" height="14" fill="${v("trunkd")}"/><path fill="${v("pined")}" d="M0-64L22-8H-22Z"/><path fill="${v("pine")}" d="M0-64L4-8H-22Z"/></g>`;
/* The camp's tent; `lit` shows its light, as at the end of a lesson. */
export const tent = (x, y, s = 1, lit = false) => `<g class="fkp-tent${lit ? " is-lit" : ""}" transform="translate(${x} ${y}) scale(${s})"><circle class="fkp-tentlit ff" cx="2" cy="6" r="60" fill="${v("glow")}"/><circle class="fkp-tentlit pf" cx="2" cy="6" r="84" fill="url(#fkp-glow)"/><path fill="${v("tentd")}" d="M-38 26L0-26L38 26Z"/><path fill="${v("tent")}" d="M-38 26L0-26L9 26Z"/><path fill="${v("capd")}" d="M-7 26L2-2L13 26Z"/><path class="fkp-tentlit" fill="${v("key")}" d="M-7 26L2-2L13 26Z"/><path d="M0-26V-44" stroke="${v("post")}" stroke-width="3"/><path fill="${v("red")}" d="M0-44l18 6l-18 6z"/></g>`;
/* A pale round label with a letter on it, the same in every place so that a letter always reads. */
export const label = (ch, y = 0, r = 25) => `<circle cy="${y}" r="${r}" fill="#FFF7E2"/>${letterSvg(big(ch), y + r * .6, r * 1.6)}`;
/* A lantern hangs from the point it is put at. `pool` is how far below it the ground lies. */
export const lantern = (ch, { pool = 0 } = {}) => `<g class="fkp-hang"><g class="fkp-sway">
  ${pool ? `<ellipse class="pf fkp-on" cy="${pool}" rx="110" ry="26" fill="url(#fkp-glow)"/>` : ""}
  <circle class="fkp-on ff" cy="62" r="70" fill="${v("glow")}"/><circle class="fkp-on pf" cy="62" r="104" fill="url(#fkp-glow)"/>
  <rect x="-1.5" width="3" height="18" fill="${v("rope")}"/>
  <rect x="-17" y="16" width="34" height="10" rx="3" fill="${v("cap")}"/><rect x="-17" y="22" width="34" height="4" rx="2" fill="${v("capd")}"/>
  <ellipse class="fkp-body" cy="64" rx="40" ry="42"/><path class="fkp-rib" d="M20 28c19 16 19 56 0 72c11-21 11-51 0-72zM-20 28c-11 21-11 51 0 72c-19-16-19-56 0-72z"/>
  ${ch ? label(ch, 64) : `<circle cy="64" r="25" fill="#FFF7E2"/>`}
  <rect x="-17" y="102" width="34" height="9" rx="3" fill="${v("cap")}"/><rect x="-2" y="111" width="4" height="14" rx="2" fill="${v("red")}"/><circle cy="128" r="5" fill="${v("redd")}"/>
  <circle class="fkp-ring" cy="64" r="60"/></g></g>`;
export const flower = (i, x, y, open = false) => `<g class="fkp-b${open ? " is-open" : ""}" data-at="${i}" transform="translate(${x} ${y})"><path d="M0 0V38" stroke="${v("stem")}" stroke-width="5" stroke-linecap="round"/><path fill="${v("stem")}" d="M0 26c10-12 20-10 24-4c-8 6-16 8-24 4zM0 32c-9-10-17-9-21-4c7 5 14 7 21 4z"/><circle r="5" cy="-2" fill="${v("stem")}"/>
  <g class="fkp-head">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="8.5" ry="15" cy="-14" transform="rotate(${a})" fill="${i % 2 ? v("red") : v("petal")}"/>`).join("")}<circle r="7.5" fill="${v("key")}"/><circle r="3.5" cx="-1.5" cy="-1.5" fill="#FFE58A"/></g></g>`;
/* A frog on its stone. With `pet`, it is the place's small live thing. */
export const frog = (x, y, s = 1, pet = true) => `<g class="${pet ? "fkp-pet " : ""}fkp-frog" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="40" ry="10" fill="${v("stoned")}"/><ellipse cx="-2" cy="4" rx="38" ry="10" fill="${v("stone")}"/>
  <g class="fkp-hop"><path fill="${v("frogd")}" d="M-26 2c-8-2-10-10-2-12l10 6zM26 2c8-2 10-10 2-12l-10 6z"/><ellipse cy="-10" rx="22" ry="15" fill="${v("frog")}"/><ellipse cy="-5" rx="15" ry="8" fill="${v("frogl")}"/>
  <circle cx="-11" cy="-24" r="8" fill="${v("frog")}"/><circle cx="11" cy="-24" r="8" fill="${v("frog")}"/><circle cx="-11" cy="-25" r="5" fill="#FFF7E2"/><circle cx="11" cy="-25" r="5" fill="#FFF7E2"/><circle cx="-10" cy="-25" r="2.4" fill="#1B2340"/><circle cx="12" cy="-25" r="2.4" fill="#1B2340"/>
  <rect class="fkp-lid" x="-17" y="-31" width="12" height="9" rx="4" fill="${v("frog")}"/><rect class="fkp-lid" x="5" y="-31" width="12" height="9" rx="4" fill="${v("frog")}"/>
  <path d="M-8-12q8 6 16 0" fill="none" stroke="${v("frogd")}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
/* Lights that rise when a place is finished. */
export const sparks = (pts) => pts.map(([x, y], i) => `<circle class="fkp-spark" cx="${x}" cy="${y}" r="5" fill="#FFE58A" style="animation-delay:${(i * .47).toFixed(2)}s"/>`).join("");
/* What every place ends with: the night's shade that lifts as it is lit (painted), its warmth, and a soft dark edge. */
export const finish = (w = W, h = H) => `<ellipse class="pf fkp-warms" cx="${w / 2}" cy="${h * .6}" rx="${w * .47}" ry="${h * .6}" fill="url(#fkp-glow)"/><rect class="pf" width="${w}" height="${h}" fill="url(#fkp-vig)"/>`;
export const shade = (w = W, h = H) => `<rect class="pf fkp-cools" width="${w}" height="${h}" fill="${v("shade")}"/>`;
/* A sign: the keyboard as the layout has it, with the keys a stop teaches in brass. About 92 wide and 46 high, about its middle. */
export function plate(keysOn, layout, s = 1) {
  const on = new Set(keysOn), rows = drawnRows(layout), wide = Math.max(...rows.map((r) => r.in + r.keys.length)), k = 76 / wide;
  return `<g transform="scale(${s})"><rect x="-46" y="-26" width="92" height="46" rx="8" fill="${v("plate")}"/>${rows.map((r, j) => r.keys.map((key, i) => `<rect x="${(-38 + (r.in + i) * k).toFixed(1)}" y="${-18 + j * 11}" width="${(k * .8).toFixed(1)}" height="8" rx="1.5" fill="${on.has(key.ch) ? v("key-edge") : v("dot")}"/>`).join("")).join("")}</g>`;
}

/* ---- the meadow: paper lanterns on a rope between two trees, over a brook ---- */
function meadow(letters) {
  const n = letters.length;
  const rope = (t) => [(1 - t) ** 2 * 262 + 2 * t * (1 - t) * 600 + t * t * 938, (1 - t) ** 2 * 92 + 2 * t * (1 - t) * 176 + t * t * 92];
  const span = Math.min(.148, .74 / Math.max(1, n - 1)), first = .5 - span * (n - 1) / 2;
  const lans = letters.map((ch, i) => { const [x, y] = rope(first + i * span); return `<g class="fkp-h" data-at="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${lantern(ch, { pool: 446 - y })}</g>`; }).join("");
  const flowers = letters.map((_, i) => flower(i, 600 + (i - (n - 1) / 2) * 99 + (i % 2 ? 8 : -6), 452 + (i % 3) * 9)).join("");
  const tufts = [60, 180, 300, 455, 520, 700, 760, 905, 1010, 1130].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${448 + (i % 3) * 8}l-7-18l6 10l2-20l4 20l6-12l-5 20z"/>`).join("");
  return { says: "Lanterns on a rope over a meadow.", body: `${sky(W, H)}
    <path fill="${v("mtnd")}" d="M0 300L120 214L210 262L330 176L450 268L560 220L690 290L820 206L930 262L1050 190L1200 280V500H0Z"/><path fill="${v("mtn")}" d="M330 176L372 208L352 214L400 250L450 268L330 240L290 250L310 212Z" opacity=".7"/>
    <rect class="pf" y="160" width="${W}" height="190" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 330Q200 262 420 320T820 304T1200 310V500H0Z"/>
    ${pine(318, 306, .7)}${pine(352, 312, .9)}${pine(384, 316, .6)}${pine(846, 300, .8)}${pine(880, 304, .6)}${pine(500, 322, .5)}
    <g class="fkp-far">${tent(668, 300, .78)}</g>
    <path fill="${v("mid")}" d="M0 380Q250 326 520 372T1000 360T1200 372V500H0Z"/><path fill="${v("midd")}" d="M0 398Q260 350 520 392T1000 384T1200 392V500H0Z" opacity=".6"/>
    <path class="ff" fill="${v("water")}" d="M640 352q40 22-14 44q-70 30-30 104h130q-52-58 4-96q58-36-40-54z"/><path class="pf" fill="url(#fkp-water)" d="M640 352q40 22-14 44q-70 30-30 104h130q-52-58 4-96q58-36-40-54z"/>
    <path d="M642 372q14 8-2 18M620 438q-10 22 4 44M690 420q-16 20-6 44" fill="none" stroke="${v("waterl")}" stroke-width="4" stroke-linecap="round"/>
    <path class="ff" fill="${v("near")}" d="M0 436Q300 404 590 432L560 500H0ZM726 430Q960 410 1200 420V500H740Q700 460 726 430Z"/><path class="pf" fill="url(#fkp-ground)" d="M0 436Q300 404 590 432L560 500H0ZM726 430Q960 410 1200 420V500H740Q700 460 726 430Z"/>
    <path fill="${v("neard")}" d="M0 478Q300 456 574 474L566 500H0ZM728 470Q960 458 1200 466V500H742Z"/>
    ${tufts}${frog(672, 446, .9)}
    ${tree(250)}${tree(950, 0, 1, true)}
    <path d="M262 92Q600 260 938 92" fill="none" stroke="${v("rope")}" stroke-width="4"/>
    ${shade()}${lans}${flowers}${finish()}
    ${sparks([[380, 300], [470, 350], [560, 280], [650, 340], [740, 290], [830, 350], [430, 250], [690, 240], [900, 280], [320, 340]])}` };
}

/* The places, by name. One that is not drawn yet is the meadow. */
const MADE = { meadow };
export function addPlace(name, draw) { MADE[name] = draw; }
/* How much of a place a screen of this width shows: a narrow one sees the middle, where everything that matters is drawn. */
export const view = (width) => (width < 620 ? "300 0 600 500" : width < 1000 ? "200 0 800 500" : "0 0 1200 500");
/* A lesson's place, whole: 1200 by 500, with everything that matters in its middle 600. */
export function place(kind, letters) {
  const p = (MADE[kind] || meadow)(letters);
  /* A place of Play has no letters asked for, and a place of words draws things, not letters: both are told by their own sentence. */
  return `<svg class="fkp" data-place="${MADE[kind] ? kind : "meadow"}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${p.says}">${defs()}${p.body}</svg>`;
}

/* ---- the path: the home of the course ---- */

/* What stands at a stop, so that each is a place of its own: a child says "the frogs". About 90 across, on the ground at 0. */
const AT_STOP = {
  name: () => `<rect x="-34" y="-74" width="68" height="62" rx="12" fill="${v("key-edge")}"/><rect x="-34" y="-82" width="68" height="62" rx="12" fill="${v("key")}"/><circle cx="-12" cy="-58" r="4.5" fill="#1B2340"/><circle cx="12" cy="-58" r="4.5" fill="#1B2340"/><path d="M-14-44q14 12 28 0" fill="none" stroke="#1B2340" stroke-width="5" stroke-linecap="round"/>`,
  meadow: () => `<path d="M-30 0V-96q0-16 22-16" fill="none" stroke="${v("post")}" stroke-width="6" stroke-linecap="round"/><g transform="translate(-6 -112) scale(.5)" class="fkp-h is-lit">${lantern("")}</g>${flower(0, 24, -34, true)}`,
  pond: () => `<ellipse cx="0" cy="-6" rx="52" ry="16" fill="${v("water")}"/><ellipse cx="-24" cy="-8" rx="20" ry="7" fill="${v("leaf")}"/><g transform="translate(12 -14)">${frog(0, 0, .9, false)}</g>`,
  orchard: () => `<rect x="-5" y="-50" width="10" height="50" rx="4" fill="${v("trunk")}"/><circle cx="0" cy="-70" r="38" fill="${v("leaf")}"/><circle cx="-16" cy="-84" r="18" fill="${v("leafl")}"/><circle cx="-14" cy="-62" r="8" fill="${v("red")}"/><circle cx="14" cy="-78" r="8" fill="${v("red")}"/><circle cx="12" cy="-52" r="8" fill="${v("red")}"/>`,
  hill: () => `${pine(-26, 0, 1.1)}${pine(4, -4, .8)}<path d="M26-40l22-44" stroke="${v("rope")}" stroke-width="2.5"/><path fill="${v("red")}" d="M48-112l18 22l-18 22l-18-22z"/><path fill="${v("redd")}" d="M48-112l18 22l-18 22z"/>`,
  brook: () => `<path fill="${v("water")}" d="M-56-4q28-16 56-6t56-6v18h-112z"/><ellipse cx="-26" cy="-10" rx="18" ry="7" fill="${v("stone")}"/><ellipse cx="6" cy="-14" rx="18" ry="7" fill="${v("stone")}"/><ellipse cx="38" cy="-10" rx="18" ry="7" fill="${v("stone")}"/>`,
  /* Play: fireflies. The words: the first thing each place draws. */
  play: () => [[-30, -66, 13], [8, -40, 10], [34, -78, 9], [-6, -92, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${v("glow")}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFE58A"/>`).join(""),
  "word-meadow": () => `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-3.5" y="-46" width="7" height="14" rx="3.5" transform="translate(0 -52) rotate(${a})" fill="#F79A2E"/>`).join("")}<circle cy="-52" r="24" fill="#FFC93C"/><circle cx="-6" cy="-58" r="12" fill="#FFDD66"/>`,
  "word-farm": () => `<ellipse cx="-4" cy="-34" rx="30" ry="24" fill="#FBE7C2"/><path fill="#E6BF85" d="M-30-40l-22-18l4 30z"/><circle cx="24" cy="-62" r="14" fill="#FBE7C2"/><path fill="#D93A2B" d="M16-74q4-12 10-4q6-10 10 2q-8 8-20 2z"/><path fill="#F6A823" d="M36-62l12 4l-12 5z"/><circle cx="27" cy="-64" r="2.5" fill="#1B2340"/><path d="M-10-10v12M4-10v12" stroke="#F6A823" stroke-width="4" stroke-linecap="round"/>`,
  "word-porch": () => `<path fill="#EE9A3A" d="M-26-4c-6-40 8-58 26-58s32 18 26 58z"/><circle cy="-70" r="24" fill="#EE9A3A"/><path fill="#EE9A3A" d="M-22-82l-2-22l18 12zM22-82l2-22l-18 12z"/><ellipse cy="-22" rx="12" ry="18" fill="#FDEBC8"/><circle cx="-9" cy="-72" r="3.2" fill="#1B2340"/><circle cx="9" cy="-72" r="3.2" fill="#1B2340"/><path fill="#F59AA0" d="M-4-64h8l-4 5z"/>`,
  "word-wood": () => `<path fill="#E47B2C" d="M-22-4c-8-36 4-56 22-56s30 20 22 56z"/><path fill="#E47B2C" d="M24-10c30 2 40-26 26-46c-2 24-14 30-30 28z"/><path fill="#FFF1DC" d="M46-56c6 8 8 16 6 24c-6-6-10-12-6-24z"/><path fill="#E47B2C" d="M-26-58l2-30l18 16l12 0l18-16l2 30q-26 30-52 0z"/><path fill="#FFF1DC" d="M-16-52q16 26 32 0q-16 8-32 0z"/><circle cy="-36" r="4" fill="#1B2340"/><circle cx="-10" cy="-58" r="3" fill="#1B2340"/><circle cx="10" cy="-58" r="3" fill="#1B2340"/>`,
  /* The middle row in words: a flag at a picnic, a bowl of salad on a table, and the story as an open book. */
  "row-picnic": () => `<path d="M-18 0V-104" fill="none" stroke="${v("post")}" stroke-width="6" stroke-linecap="round"/><path fill="#D93A2B" d="M-15-102c18-8 32 8 52 0v34c-20 8-34-8-52 0z"/><path fill="#B92A20" d="M-15-84c18-8 32 8 52 0v16c-20 8-34-8-52 0z"/><ellipse cx="14" cy="-4" rx="40" ry="9" fill="#F3E3C0"/>`,
  "row-table": () => `<path fill="#6FA644" d="M-40-40c4-22 22-30 40-22c16-12 36-2 40 22z"/><circle cx="-12" cy="-46" r="9" fill="#D93A2B"/><circle cx="16" cy="-50" r="8" fill="#E3503F"/><path fill="#F3E3C0" d="M-46-40h92c-2 26-20 36-46 36s-44-10-46-36z"/><path fill="#DCC79C" d="M-36-18c8 10 22 14 36 14s28-4 36-14c-6 6-20 9-36 9s-30-3-36-9z"/>`,
  story: () => `<path fill="#F3E3C0" d="M-50-66c18-8 36-6 50 4c14-10 32-12 50-4v54c-18-8-36-6-50 4c-14-10-32-12-50-4z"/><path fill="#DCC79C" d="M-3-62h6v54h-6z"/><path d="M-40-50q14-4 28 2M-40-38q14-4 28 2M-40-26q14-4 28 2M12-48q14-6 28-2M12-36q14-6 28-2" fill="none" stroke="#B9A47C" stroke-width="3" stroke-linecap="round"/><path fill="#6FA644" d="M14-30c4-10 20-12 26-2c-8 8-20 8-26 2z"/>`,
  echo: () => `<ellipse cx="0" cy="-6" rx="56" ry="15" fill="${v("water")}"/><g transform="translate(-24 -12)">${frog(0, 0, .7, false)}</g><g transform="translate(26 -10)">${frog(0, 0, .7, false)}</g>`,
  rest: () => `<path d="M-56-30q56-16 112 0" fill="none" stroke="${v("trunk")}" stroke-width="10" stroke-linecap="round"/>${[-22, 22].map((x) => `<ellipse cx="${x}" cy="-56" rx="19" ry="23" fill="${v("trunkd")}"/><ellipse cx="${x}" cy="-51" rx="12" ry="15" fill="${v("trunkl")}"/><path d="M${x - 10}-62q4 4 8 0M${x + 2}-62q4 4 8 0" fill="none" stroke="#FFF7E2" stroke-width="2.4" stroke-linecap="round"/>`).join("")}`,
  bumps: () => [-36, 4].map((x) => `<rect x="${x}" y="-58" width="34" height="34" rx="7" fill="${v("key-edge")}"/><rect x="${x}" y="-64" width="34" height="34" rx="7" fill="${v("key")}"/><rect x="${x + 11}" y="-40" width="12" height="3.5" rx="1.7" fill="#1B2340"/>`).join(""),
};
/* One stop: what stands there, a lantern that is lit when it is done, and its sign. `side` is which way the sign hangs. The stop that is next has no ring: the light sits on it, wide, and says "here". */
function stop(st, i, x, y, { s, side, state, layout, says }) {
  const px = side * 150 * s, lx = -side * 62 * s;
  const keys = st.letters || [];
  return `<g class="fkp-stop${state}" data-stop="${st.id}" role="button" tabindex="0" aria-label="${says}"${state === " is-now" ? ' aria-current="step"' : ""} transform="translate(${x} ${y})">
    <ellipse cx="0" cy="3" rx="${70 * s}" ry="${10 * s}" fill="${v("neard")}" opacity=".55"/>
    <g transform="scale(${s})">${(AT_STOP[st.place || st.kind] || AT_STOP.meadow)()}</g>
    <path d="M${lx} 0V${-70 * s}" stroke="${v("post")}" stroke-width="${5 * s}" stroke-linecap="round"/><g class="fkp-h fkp-mark" transform="translate(${lx} ${-102 * s}) scale(${.34 * s})">${lantern("")}</g>
    <g transform="translate(${px} ${-46 * s})"><path d="M${-side * 52 * s} 0H${-side * 78 * s}" stroke="${v("post")}" stroke-width="${5 * s}"/>${plate(keys, layout, 1.1 * s)}</g>
    <rect class="fkp-focus" x="${Math.min(lx - 24 * s, px - 60 * s)}" y="${-126 * s}" width="${Math.abs(px - lx) + 84 * s}" height="${140 * s}" rx="14"/></g>`;
}
const smooth = (pts) => pts.map(([x, y], i) => (i ? `S${(pts[i - 1][0] + x) / 2} ${(pts[i - 1][1] + y) / 2 + (i % 2 ? 26 : -26)} ${x} ${y}` : `M${x} ${y}`)).join("");
/* The way from one hill to the other: a signpost with what the other hill holds on it. It is a button, as a stop is. */
function way(x, y, s, to, says) {
  const sign = to === 2 ? AT_STOP.bumps() : `<g transform="translate(-6 -98) scale(.5)" class="fkp-h is-lit">${lantern("")}</g>`;
  return `<g class="fkp-stop fkp-way-to" data-hill="${to}" role="button" tabindex="0" aria-label="${says}" transform="translate(${x} ${y})">
    <path d="M0 0V${-92 * s}" stroke="${v("post")}" stroke-width="${6 * s}" stroke-linecap="round"/>
    <path fill="${v("plate")}" d="M${-50 * s} ${-96 * s}h${88 * s}l${20 * s} ${22 * s}l${-20 * s} ${22 * s}h${-88 * s}z" transform="${to === 2 ? "" : `scale(-1 1)`}"/>
    <g transform="translate(${(to === 2 ? -4 : 4) * s} ${-30 * s}) scale(${.62 * s})">${sign}</g>
    <rect class="fkp-focus" x="${-64 * s}" y="${-108 * s}" width="${128 * s}" height="${118 * s}" rx="14"/></g>`;
}
/* How far apart the stops of the tall path stand, of its 600 across: a page shows whole stops by this. */
export const TALL_STEP = 250;
/* home(list, done, { tall, layout, says }) draws the path. `list` is the stops in order, `done` the ids that are done, and says(stop, state) the name a screen reader is given. The stop that is next is the first not done. */
export function home(all, done, { tall = false, layout = "qwerty", says = (st) => st.id, hill = 1, next: nextId = null, ways = ["Next", "Back"] } = {}) {
  /* One hill at a time. The stop that is next is the first of the whole path that is not done, which may be on the other hill; the stars count every stop done. */
  const list = all.filter((st) => (st.hill || 1) === hill), hills = Math.max(...all.map((st) => st.hill || 1));
  const first = nextId || (all.find((st) => !done.includes(st.id)) || {}).id;
  const next = list.findIndex((st) => st.id === first), n = list.length, got = all.filter((st) => done.includes(st.id)).length;
  const dusk = hill > 1 ? " fkp--dusk" : "";
  const state = (st, i) => (done.includes(st.id) ? " is-done" : i === next ? " is-now" : "");
  if (tall) {
    const step = TALL_STEP, Ht = 430 + n * step, P = list.map((_, i) => [i % 2 ? 392 : 208, Ht - 130 - i * step, i % 2 ? -1 : 1]);
    const bands = Array.from({ length: Math.ceil((Ht - 270) / 216) }, (_, k) => { const y = 270 + k * 216; return `<path fill="${k % 2 ? v("mid") : v("near")}" d="M0 ${y + 40}Q150 ${y - 20} 300 ${y + 22}T600 ${y + 10}V${Ht}H0Z"/><path fill="${v("neard")}" opacity=".35" d="M0 ${y + 120}Q200 ${y + 80} 420 ${y + 118}T600 ${y + 104}V${y + 256}H0Z"/>`; }).join("");
    return `<svg class="fkp fkp--home${dusk}" viewBox="0 0 600 ${Ht}" role="group" aria-label="First keys">${defs()}
      ${sky(600, 330, { sun: [470, 110], stars: 8, out: got })}
      <path fill="${v("mtnd")}" d="M0 250L90 180L180 236L290 150L420 240L520 196L600 250V400H0Z"/><rect class="pf" y="120" width="600" height="200" fill="url(#fkp-haze)"/>
      <path fill="${v("far")}" d="M0 290Q150 230 300 262T600 250V500H0Z"/>${tent(300, 204, 1.6, true)}${pine(120, 262, 1.2)}${pine(480, 258, 1)}${pine(70, 270, .8)}
      ${bands}${Array.from({ length: n }, (_, i) => pine(i % 2 ? 56 : 548, Ht - 240 - i * step, 1 + (i % 3) * .15)).join("")}
      <path class="fkp-way" d="${smooth([[300, Ht], ...P.map(([x, y]) => [x, y]), [300, 236]])}" stroke-width="22"/>
      ${P.map(([x, y, side], i) => stop(list[i], i, x, y, { s: 1.15, side, state: state(list[i], i), layout, says: says(list[i], state(list[i], i)) })).join("")}
      ${hill < hills ? way(470, 330, 1.25, hill + 1, ways[0]) : ""}${hill > 1 ? way(120, Ht - 40, 1.25, hill - 1, ways[1]) : ""}</svg>`;
  }
  /* Wide: three stops a row, back and forth up the hill. */
  const rows = Math.ceil(n / 3), Hw = 330 + rows * 150, P = list.map((_, i) => { const r = Math.floor(i / 3), c = i % 3, col = r % 2 ? 2 - c : c; return [230 + col * 330, Hw - 60 - r * 150 - (c === 1 ? 18 : 0), 1]; });
  const top = P[n - 1][1] - 150;
  return `<svg class="fkp fkp--home${dusk}" viewBox="0 0 1200 ${Hw}" role="group" aria-label="First keys">${defs()}
    ${sky(1200, Hw, { sun: [1040, 96], out: got })}
    <path fill="${v("mtnd")}" d="M0 250L110 170L220 230L340 140L470 220L560 180L700 240L840 160L960 230L1080 170L1200 240V${Hw}H0Z"/>
    <rect class="pf" y="120" width="1200" height="200" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 290Q200 210 420 240T900 200T1200 250V${Hw}H0Z"/>
    ${pine(90, 268, 1)}${pine(130, 276, .7)}${pine(1110, 250, .9)}${pine(1150, 262, .6)}
    <path fill="${v("mid")}" d="M0 330Q260 150 640 ${top + 20}Q900 ${top} 1200 300V${Hw}H0Z"/>
    <path class="ff" fill="${v("near")}" d="M0 ${Hw - 220}Q300 ${Hw - 300} 640 ${Hw - 280}T1200 ${Hw - 240}V${Hw}H0Z"/><path class="pf" fill="url(#fkp-ground)" d="M0 ${Hw - 220}Q300 ${Hw - 300} 640 ${Hw - 280}T1200 ${Hw - 240}V${Hw}H0Z"/>
    <path fill="${v("neard")}" d="M0 ${Hw - 26}Q300 ${Hw - 50} 600 ${Hw - 32}T1200 ${Hw - 38}V${Hw}H0Z"/>
    <path class="fkp-way" d="${smooth([[120, Hw], ...P.map(([x, y]) => [x, y]), [600, top + 40]])}" stroke-width="16"/>
    ${tent(600, top + 30, 1.25, true)}${pine(480, top + 70, 1)}${pine(730, top + 74, .8)}
    ${P.map(([x, y, side], i) => stop(list[i], i, x, y, { s: .92, side, state: state(list[i], i), layout, says: says(list[i], state(list[i], i)) })).join("")}
    ${hill < hills ? way(770, top + 64, 1, hill + 1, ways[0]) : ""}${hill > 1 ? way(70, Hw - 44, 1, hill - 1, ways[1]) : ""}
    <rect class="pf" width="1200" height="${Hw}" fill="url(#fkp-vig)"/></svg>`;
}
