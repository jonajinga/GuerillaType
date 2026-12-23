/* A camp's picture (plans/camps.md, "The pages"; drawn first as the board
   camps-home-a): a dusk, the fire at the strength of its week, what the
   camp has grown, its flag in its color, and its people around the fire.
   Few flat shapes, in the colors of css/pages/camp-scene.css, so that a
   thing the camp grows is one shape more. Two frames, one wide and one
   for a phone; the stylesheet shows one.

   The people's heads are their own pictures (social/person.js), laid over
   the drawing where seats() says. The drawing is still. What a screen
   reader hears comes from social/camp-fire.js, campWords. */

import { grownBy } from "./camp-fire.js";

const f = (x) => +x.toFixed(1);
let uid = 0;
/* Someone in a camp blanket, the side toward the fire lit. `flip` seats
   them on the right. */
function body(x, y, s, tone, flip) {
  const d = "M-30 22C-58 28-68 46-72 74L-78 116Q-79 130-64 130H64Q79 130 78 116L72 74C68 46 58 28 30 22Z", id = `camp-b${uid++}`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path fill="var(--${tone})" d="M-90 10H90V140H-90Z"/><path fill="var(--cream)" opacity=".85" d="M-90 96H90V104H-90ZM-90 111H90V116H-90Z"/><path fill="var(--shade)" d="M-14 24L20 140H-10L-34 24Z"/><path fill="var(--lit)" opacity=".55" d="M26 10H90V140H62C66 104 56 60 26 10Z"/></g></g>`;
}
/* The fire at four strengths: 0 embers, 1, 2, 3 logs. */
function fire(x, y, n, s = 1) {
  const log = (a, dx, dy) => `<g transform="translate(${dx} ${dy}) rotate(${a})"><rect x="-62" y="-11" width="124" height="22" rx="11" fill="var(--wood)"/><circle cx="${a > 0 ? -52 : 52}" r="8" fill="var(--woodl)"/></g>`;
  const flame = `<path fill="var(--f1)" d="M-2-150C10-116 48-98 52-50C55-14 34 8 0 8C-34 8-56-14-52-52C-50-74-38-82-34-104C-24-96-18-88-16-78C-4-96-6-124-2-150Z"/><path fill="var(--f2)" d="M4-98C10-76 32-62 32-32C32-8 18 6 0 6C-20 6-34-8-32-32C-31-46-22-50-19-64C-12-60-8-54-6-48C2-60 4-78 4-98Z"/><path fill="var(--f3)" d="M2-50C6-38 16-30 16-16C16-2 8 4 0 4C-9 4-17-3-16-16C-15-28-2-34 2-50Z"/>`;
  const embers = `<path fill="var(--f1)" d="M-44 2Q-30-20-8-14Q8-30 24-14Q40-16 46 2Z"/><path fill="var(--f2)" d="M-20 2Q-10-10 2-7Q14-12 22 2Z"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${[-92, -62, -28, 28, 62, 92].map((a, i) => `<ellipse cx="${a}" cy="${[14, 26, 33, 33, 26, 14][i]}" rx="19" ry="13" fill="var(--stone)"/>`).join("")}
  ${n ? `<g transform="scale(${[0, .62, .84, 1.06][n]})">${flame}</g>` : embers}${n > 1 ? log(-14, 4, 8) : ""}${log(14, 0, 12)}</g>`;
}
const pine = (x, y, h) => `<path fill="var(--t1)" d="M${x} ${y - h}C${f(x + h * .07)} ${f(y - h * .7)} ${f(x + h * .2)} ${f(y - h * .3)} ${f(x + h * .23)} ${y}H${f(x - h * .23)}C${f(x - h * .2)} ${f(y - h * .3)} ${f(x - h * .07)} ${f(y - h * .7)} ${x} ${y - h}Z"/>`;
const tent = (x, y, s, c, lamp) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="var(--${c})" d="M0-168L188-150L262 0H78Z"/><path fill="var(--shade)" d="M0-168L188-150L262 0H78Z"/><path fill="var(--${c})" d="M0-168L84 0H-88Z"/><path fill="var(--glow)" d="M0-120L42 0H-34Z"/><path fill="var(--hood)" d="M0-120L10 0H-34Z"/><path stroke="var(--wood)" stroke-width="7" stroke-linecap="round" d="M0-186V-160M188-166V-148"/>${lamp ? `<g transform="translate(-52 -118)"><path d="M0-34V-12M0-34H50" stroke="var(--wood)" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-13" y="-12" width="26" height="32" rx="7" fill="var(--glow)"/><path fill="var(--wood)" d="M-15-15H15V-8H-15ZM-15 18H15V25H-15Z"/></g>` : ""}</g>`;
const tower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="var(--wood)" stroke-width="11" stroke-linecap="round" fill="none" d="M-52 0L-36-190M52 0L36-190M-46-70L42-130M46-70L-42-130"/><path fill="var(--wood)" d="M-66-206H66V-188H-66Z"/><path fill="var(--hood)" d="M-46-262H46V-206H-46Z"/><path fill="var(--glow)" d="M-26-250H8V-218H-26Z"/><path fill="var(--woodl)" d="M-52-236H-46V-190H-52ZM46-236H52V-190H46Z"/><path fill="var(--wood)" d="M0-318L74-256H-74Z"/></g>`;
const bench = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" rx="13" fill="var(--wood)"/><ellipse cx="${x + w / 2 - 12}" cy="${y + 13}" rx="9" ry="10" fill="var(--woodl)"/>`;
const kettle = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="var(--wood)" stroke-width="7" stroke-linecap="round" fill="none" d="M-4 60V-74Q-4-90 12-90H44V-66"/><path fill="none" stroke="var(--iron)" stroke-width="5" d="M24-34Q24-66 44-66Q64-66 64-34"/><path fill="var(--iron)" d="M20-38H68Q82-4 70 8H18Q6-4 20-38ZM14-24L-2-34L-6-26L12-8Z"/><path fill="var(--lit)" opacity=".55" d="M24-30H34Q24-8 30 2H22Q14-8 24-30Z"/></g>`;
const mast = (x, y, h, w) => `<path d="M${x} ${y}V${y - h}M${x - 4} ${y - h + 12}H${x + w + 6}" stroke="var(--wood)" stroke-width="7" stroke-linecap="round"/><svg x="${x + 4}" y="${y - h + 10}" width="${w}" height="${f(w * 1.3)}" viewBox="0 0 100 130"><path fill="var(--camp)" d="M8 6H92V122L50 96L8 122Z"/><path fill="var(--shade)" d="M8 6H92V34H8Z"/><path fill="var(--cream)" transform="translate(25 40) scale(1.05)" d="M25 3C29 14 41 19 41 32C41 41 33 46 24 46C15 46 7 41 7 31C7 24 13 21 13 14C17 16 19 19 19 23C24 18 25 11 25 3Z"/></svg>`;
/* A string of lights from the tent to the mast, and a small cabin. */
const lights = (x0, x1, y, sag, r) => { const n = 9, at = (t) => [f(x0 + (x1 - x0) * t), f(y + 4 * sag * t * (1 - t))]; return `<path d="M${x0} ${y}Q${f((x0 + x1) / 2)} ${f(y + 2 * sag)} ${x1} ${y}" fill="none" stroke="var(--wood)" stroke-width="${f(r / 2)}"/>${Array.from({ length: n - 1 }, (_, i) => { const [x, yy] = at((i + 1) / n); return `<circle cx="${x}" cy="${f(yy + r)}" r="${r}" fill="var(--glow)"/>`; }).join("")}`; };
const cabin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="var(--woodl)" d="M-80-84H80V0H-80Z"/><path stroke="var(--wood)" stroke-width="5" d="M-80-63H80M-80-42H80M-80-21H80"/><path fill="var(--wood)" d="M0-158L104-80H-104ZM48-150H68V-100H48Z"/><path fill="var(--hood)" d="M-20-56H14V0H-20Z"/><path fill="var(--glow)" d="M32-58H62V-30H32Z"/></g>`;

/* o: { W, H, gy, fy, fs, fire, moon, stars, trees, people: [[x, y, s, tone, flip]], behind, front } */
function scene(o) {
  const { W, H, gy, fy } = o, c = W / 2, [mx, my, mr] = o.moon, lit = [.5, .72, .86, 1][o.fire];
  const far = `<path fill="var(--h1)" d="M0 ${gy - 60}C${f(W * .14)} ${gy - 150} ${f(W * .26)} ${gy - 120} ${f(W * .42)} ${gy - 76}C${f(W * .56)} ${gy - 38} ${f(W * .72)} ${gy - 200} ${W} ${gy - 120}V${H}H0Z"/>`;
  const trees = o.trees.map(([x, t]) => pine(f(W * x), gy + 24, t)).join("");
  const stars = o.stars.map(([x, y]) => `<circle cx="${f(W * x)}" cy="${y}" r="3" fill="var(--cream)" opacity="var(--staro)"/>`).join("");
  return `<svg class="camp-scene__art camp-scene__art--${o.cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><path fill="var(--sky)" d="M0 0H${W}V${H}H0Z"/>${stars}<circle cx="${mx}" cy="${my}" r="${mr}" fill="var(--moon)"/>${far}${trees}<path fill="var(--gr)" d="M0 ${gy}C${f(W * .25)} ${gy - 26} ${f(W * .7)} ${gy - 20} ${W} ${gy + 6}V${H}H0Z"/><ellipse cx="${c}" cy="${fy}" rx="${f(W * .47 * lit)}" ry="${f(132 * lit * o.fs)}" fill="var(--p1)"/><ellipse cx="${c}" cy="${fy + 8}" rx="${f(W * .3 * lit)}" ry="${f(82 * lit * o.fs)}" fill="var(--p2)"/>${o.behind}${o.people.map((p) => body(...p)).join("")}${fire(c, fy, o.fire, o.fs)}${o.front}</svg>`;
}

/* The seats, from the fire's middle outward, so that a small camp sits
   close: [x, y, size, blanket, on the right]. A phone's frame seats five. */
const WIDE = { W: 1040, H: 540, dy: 98, at: [[520, 296, .78, "b2"], [412, 318, .84, "b3"], [632, 318, .84, "b1", 1], [286, 372, .96, "b1"], [762, 372, .96, "b3", 1], [186, 366, .92, "b2"], [862, 366, .92, "b2", 1]] };
const TALL = { W: 520, H: 334, dy: 94, at: [[260, 164, .54, "b2"], [172, 178, .56, "b3"], [348, 178, .56, "b1", 1], [62, 214, .68, "b1"], [458, 214, .68, "b3", 1]] };
export const SEATS = { wide: WIDE.at.length, tall: TALL.at.length };
const HEAD_R = 38;
/* Where each head goes in a frame, as shares of its width and height. */
export const headsAt = (frame) => { const F = frame === "tall" ? TALL : WIDE; return F.at.map(([x, y, s, , flip]) => ({ x: x / F.W, y: y / F.H, w: (2 * HEAD_R * s) / F.W, flip: !!flip })); };
/* Further seats are drawn first, so that who is nearer covers them. */
const seated = (F, n) => F.at.slice(0, n).sort((a, b) => a[2] - b[2]);

/* { logs: 0 to 3, lit: weeks lit, people: how many, years: whole years
     since it was founded } -> the two frames */
export function campScene({ logs = 0, lit = 0, people = 1, years = 0 } = {}) {
  const has = new Set(grownBy(lit).map((g) => g.id)), if_ = (k, v) => (has.has(k) ? v : "");
  /* Each founding day adds a pine, five at most. */
  const more = Array.from({ length: Math.min(5, years) }, (_, i) => [.27 + i * .085, 120 + (i % 3) * 34]);
  const wide = scene({ ...WIDE, gy: 316, fy: 446, fs: 1, fire: logs, cls: "wide", people: seated(WIDE, people), moon: [166, 96, 46],
    stars: [[.3, 60], [.42, 36], [.55, 92], [.66, 44], [.78, 80], [.92, 40], [.08, 96]], trees: [[.02, 230], [.075, 180], [.13, 210], [.2, 150], [.72, 150], [.8, 190], [.87, 240], [.94, 200], [.99, 260], ...more],
    front: if_("kettle", kettle(404, 462, .84)),
    behind: if_("cabin", cabin(740, 332, .9)) + if_("tower", tower(880, 336, .92)) + tent(150, 356, 1.05, "camp", has.has("lamp")) + if_("tent2", tent(570, 338, .62, "b3")) + if_("lights", lights(150, 424, 170, 30, 7)) + mast(424, 330, 268, 70) + if_("bench", bench(236, 456, 330) + bench(804, 456, 330)) });
  const tall = scene({ ...TALL, gy: 162, fy: 264, fs: .62, fire: logs, cls: "tall", people: seated(TALL, people), moon: [52, 40, 21],
    stars: [[.3, 34], [.42, 18], [.68, 30], [.93, 14], [.03, 74]], trees: [[.02, 120], [.12, 90], [.62, 74], [.71, 104], [.985, 140], ...more.map(([x, t]) => [x, t * .5])],
    front: if_("kettle", kettle(150, 274, .54)),
    behind: if_("cabin", cabin(376, 172, .5)) + if_("tower", tower(446, 186, .5)) + tent(98, 200, .6, "camp", has.has("lamp")) + if_("tent2", tent(330, 176, .34, "b3")) + if_("lights", lights(98, 290, 96, 18, 4)) + mast(290, 176, 158, 48) + if_("bench", bench(80, 278, 190) + bench(440, 278, 190)) });
  return wide + tall;
}
