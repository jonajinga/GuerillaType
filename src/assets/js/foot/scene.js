/* The camp at the foot of the page (foot/camp.js; plans/footer.md), in
   layers so that it has depth. The country and the camp's goods are painted
   (foot/paint.js); the sky, the gorilla, the fire, and whoever comes by are
   drawings, whose colors are custom properties that foot/light.js works
   out. A layer stands on its horizon, which is y = 0. A picture, not an icon: it is hidden from a screen
   reader, which hears the state of the fire from the log's own words. */
import { dayNo, roll } from "./light.js";
import { scenery, yard, hangings, HANGS, bankOf } from "./paint.js";

const n1 = (x) => +x.toFixed(1);
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;
const C = (k) => `var(--c-${k})`, P = (k, d, more = "") => `<path fill="${C(k)}" d="${d}"${more}/>`;
const layer = (name, body, h = 620, deep = 90, w = 3000) => `<div class="foot-l foot-${name}"><svg viewBox="${-w / 2} ${-h} ${w} ${h + deep}" width="${w}" height="${h + deep}" style="margin-left:${-w / 2}px;bottom:${-deep}px" aria-hidden="true" focusable="false">${body}</svg></div>`;


/* The moon at its true age: the lit part as one path. */
function moonPath(age, r) { const k = Math.cos(age * 2 * Math.PI), full = age < .5 ? 1 : 0; return `M0 ${-r}A${r} ${r} 0 0 ${full} 0 ${r}A${n1(Math.abs(k) * r)} ${r} 0 0 ${k > 0 ? 1 - full : full} 0 ${-r}Z`; }
/* The stars that stand in the south, or overhead, in each season. */
const FIGURES = {
  winter: [[430, -452, [[0, 0, 3], [58, 8, 2.6], [20, 52, 2], [32, 49, 2], [44, 46, 2], [6, 104, 2.4], [66, 98, 3.2], [28, -26, 1.6], [34, 66, 1.4], [35, 76, 1.6]]]],
  spring: [[-470, -480, [[0, 0, 2.6], [44, 12, 2.4], [78, 4, 2.4], [112, 14, 2.2], [122, 50, 2.4], [178, 46, 2.6], [172, 4, 2.8]]]],
  summer: [[380, -470, [[0, 0, 3], [-34, 40, 2.4], [-70, 84, 2], [-108, 130, 2.6], [-74, 14, 2.2], [14, 74, 2.2]]]],
  fall: [[-430, -470, [[0, 0, 2.6], [32, 34, 2.8], [66, 14, 2.6], [94, 48, 2.4], [130, 22, 2.4]]]],
};
const twinkle = (part) => { const r = rng(400 + part); return `<g class="foot-stars">${Array.from({ length: 16 }, () => `<circle cx="${n1(-1100 + r() * 2200)}" cy="${n1(-560 + r() * 330)}" r="${n1(1.4 + r() * 1.1)}"/>`).join("")}</g>`; };
function heavens(L, wet) {
  const r = rng(77); let s = `<g class="foot-stars">`;
  for (let i = 0; i < 150; i++) { const y = -600 + r() * 420; s += `<circle cx="${n1(-1500 + r() * 3000)}" cy="${n1(y)}" r="${n1(.6 + r() * r() * 1.6)}"/>`; }
  s += `<g transform="rotate(-24 200 -380)"><ellipse cx="200" cy="-380" rx="900" ry="90" fill="url(#foot-way)"/><ellipse cx="260" cy="-372" rx="640" ry="34" fill="url(#foot-way)"/></g>`;
  for (let i = 0; i < 130; i++) { const u = (r() - .5) * 1500, v = (r() + r() - 1) * 74; s += `<circle cx="${n1(200 + u * .914 + v * .407)}" cy="${n1(-380 - u * .407 + v * .914)}" r="${n1(.4 + r() * .7)}"/>`; }
  for (const [x, y, pts] of FIGURES[L.season]) for (const [a, b, q] of pts) s += `<circle cx="${x + a}" cy="${y + b}" r="${q}"/>`;
  s += `</g>`;
  const arc = (t) => [n1(-430 + 860 * t), n1(-96 - 330 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))))];
  if (L.sun !== null) { const [x, y] = arc(L.sun); s += `<g class="foot-sun" opacity="${wet ? .4 : 1}" transform="translate(${x} ${y})"><circle r="150" fill="url(#foot-halo)" class="soft"/><circle r="30"/></g>`; }
  if (L.moon !== null && (L.sun === null)) { const [x, y] = arc(L.moon); s += `<g opacity="${wet ? .5 : 1}" transform="translate(${x} ${y})"><circle r="96" fill="url(#foot-halo)" class="soft" opacity=".5"/><circle r="24" fill="${C("sky-2")}"/><g transform="rotate(18)"><clipPath id="foot-lit"><path d="${moonPath(L.age, 24)}"/></clipPath><path d="${moonPath(L.age, 24)}" fill="#fdf6e0"/><g clip-path="url(#foot-lit)" fill="#d9d2c0" opacity=".7"><circle cx="-7" cy="-7" r="6.400"/><circle cx="4" cy="-10" r="4"/><circle cx="8" cy="3" r="4.600"/><circle cx="-3" cy="10" r="5"/><circle cx="-13" cy="4" r="2.600"/></g></g></g>`; }
  return `<defs><radialGradient id="foot-way"><stop offset="0" stop-color="#b9c8ff" stop-opacity=".2"/><stop offset="1" stop-color="#b9c8ff" stop-opacity="0"/></radialGradient><radialGradient id="foot-halo"><stop offset="0" stop-color="#fff6d8" stop-opacity=".75"/><stop offset=".3" stop-color="#ffeab8" stop-opacity=".28"/><stop offset="1" stop-color="#ffeab8" stop-opacity="0"/></radialGradient></defs>${s}`;
}

/* The things that come by. One a day, by the date and the hour. */
export const GUESTS = {
  owl: { name: "An owl in the oak", at: "night", in: "camp", d: () => `<g transform="translate(-229 -228)">${P("brown", "M-13 14Q-17-10-9-17L-11-25L-3-19H3L11-25L9-17Q17-10 13 14Q0 24-13 14Z")}${P("cream", "M-7 12Q-8-2 0-4Q8-2 7 12Q0 18-7 12Z")}<circle cx="-5" cy="-10" r="4.4" fill="${C("lamp")}"/><circle cx="5" cy="-10" r="4.4" fill="${C("lamp")}"/><circle cx="-5" cy="-10" r="1.9" fill="#15100c"/><circle cx="5" cy="-10" r="1.9" fill="#15100c"/>${P("brass", "M-2-7H2L0-3Z")}</g>` },
  fox: { name: "A fox at the edge of the trees", at: "any", in: "camp", d: () => `<g transform="translate(-300 30)">${P("fox", "M-34-20Q-52-34-46-46Q-30-44-24-24Q-8-34 12-26L18-40L24-32L32-36L32-24L46-16L32-10Q28-4 28 0H22L20-10H-12L-14 0H-20L-20-12Q-28-14-34-20Z")}${P("cream", "M46-16L32-10L26-14L34-19ZM-46-46Q-38-44-33-37Q-42-34-46-46Z")}<circle cx="33" cy="-22" r="1.8" fill="#15100c"/></g>` },
  canoe: { name: "A canoe on the lake", at: "day", in: "lake", d: () => `<g transform="translate(150 -28) scale(.8)">${P("red", "M-40-6Q-44 4-28 7H28Q44 4 40-6Q34 1 0 1T-40-6Z")}${P("dark", "M-8 0Q-12-20-2-24Q-8-34 0-37Q8-34 2-24Q12-18 8 0Z")}<path d="M6-18L24 9" stroke="${C("wood-l")}" stroke-width="2.6" stroke-linecap="round"/></g>` },
  balloon: { name: "A balloon over the hills", at: "day", in: "sky", d: () => `<g transform="translate(-250 -330)">${P("red", "M0-56C34-56 48-30 42-6C38 12 20 24 12 40H-12C-20 24-38 12-42-6C-48-30-34-56 0-56Z")}${P("cream", "M0-56C14-56 20-30 18-6C16 14 8 26 5 40H-5C-8 26-16 14-18-6C-20-30-14-56 0-56Z")}<path d="M-9 42L-7 54M9 42L7 54" stroke="${C("wood-d")}" stroke-width="1.6"/>${P("wood-l", "M-9 54H9L7 66H-7Z")}</g>` },
  deer: { name: "A deer by the water", at: "any", in: "shore", d: () => `<g transform="translate(158 0)">${P("brown", "M-30-34Q-34-40-30-44Q-10-42 6-42Q14-50 16-62L10-66L18-68L22-74L26-68L38-62L36-57L27-56Q26-42 20-30L20 0H16L13-22L6-24L4 0H0L-2-24H-16L-20-14L-18 0H-22L-26-16Z")}<path d="M20-72Q14-84 18-92M19-80L11-86M24-72Q30-82 27-92M27-80L34-86" fill="none" stroke="${C("wood-l")}" stroke-width="2.2" stroke-linecap="round"/></g>` },
  kite: { name: "A kite somebody let go", at: "day", in: "sky", d: () => `<g transform="translate(240 -350) rotate(18)">${P("teal", "M0-34L24 0L0 40L-24 0Z")}${P("cream", "M0-34L24 0H0ZM0 40L-24 0H0Z")}<path d="M0 40Q-20 66 0 88T-10 134" fill="none" stroke="${C("cream")}" stroke-width="2"/>${P("red", "M-14 60L-4 66L-14 72ZM12 84L2 90L12 96Z")}</g>` },
  washing: { name: "Bandanas on the line", at: "any", in: "camp", d: () => `<path d="M-150-152Q-236-112-330-150" fill="none" stroke="${C("wood-d")}" stroke-width="2"/>${[["red", -198, -135], ["teal", -238, -131], ["brass", -278, -135]].map(([k, x, y]) => P(k, `M${x - 14} ${y}L${x + 14} ${y - 1}L${x + 2} ${y + 26}Z`)).join("")}` },
  star: { name: "A shooting star", at: "night", in: "sky", d: () => `<g><path d="M-330-500L-190-446" stroke="#fff8e0" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><circle cx="-190" cy="-446" r="3.6" fill="#fff8e0"/></g>` },
};
export const guestOf = (d, night) => { const all = Object.keys(GUESTS).filter((k) => GUESTS[k].at === "any" || (GUESTS[k].at === "night") === night); return all[roll(dayNo(d) + 40, all.length)]; };
/* Days the camp keeps. */
export const feastOf = (d) => { const m = d.getMonth() + 1, n = d.getDate(); return (m === 12 && n === 31) || (m === 1 && n === 1) ? "newyear" : m === 12 && n > 17 ? "lights" : m === 10 && n > 24 ? "pumpkin" : m === 6 && n === 23 ? "typewriter" : ""; };

/* The mark as it is. At night a black gorilla is lost, so the moon lights
   the edge of him that is up and away, and the fire the edge that faces
   it. In a dark theme he is light already. */
const ink1 = (c, d) => `<path fill="${/^(ink|band|pupil)$/.test(c) ? "var(--ink)" : "var(--paper)"}" fill-rule="evenodd" d="${d}"/>`;
/* His face as the logo has it. The parts of each eye stand together, so
   that a blink can close them (foot/camp.js). The wink is drawn, not made. */
const EYES = { calm: [[3], [10]], sleepy: [[3, 4, 5], [11, 12, 13]] };
export const faceOf = (m, face) => { const all = m.faces[face], eyes = EYES[face] || []; return all.map(([c, d], i) => { const e = eyes.find((l) => l.includes(i)); return !e ? ink1(c, d) : i === e[0] ? `<g class="eye">${e.map((n) => ink1(...all[n])).join("")}</g>` : ""; }).join(""); };
/* He sits in a small box of his own, x 0, y 0 at his feet, so that a breath
   lifts him from the ground. The bandana's two ends are apart, and each
   turns about the knot. */
function gorilla(m, edge, fire, own, tint) {
  const box = (cls, d) => `<svg class="${cls}"${own && own.knot && cls !== "body" ? ` style="transform-origin:${own.knot}"` : ""} viewBox="-90 -176 170 190" width="170" height="190" aria-hidden="true" focusable="false"><g transform="${(own && own.at) || "translate(-74 -158) scale(.424) translate(-98 -62)"}">${d}</g></svg>`;
  /* A person's own character (foot/mine.js): camp.js fills its body, and the same two lights lie along its edge. */
  if (own) return `<div class="foot-him own${edge ? " lit" : ""}"${edge ? ` style="--near:${fire ? "#ffa04a" : "#53699c"}"` : ""}><div class="him"><div class="breath">${box("end1", own.ends[0])}${box("end2", own.ends[1])}${box("body", `<g class="face"></g>`)}</div></div></div>`;
  const inked = (c, d) => (tint && c === "band" ? `<path fill="${tint}" d="${d}"/>` : ink1(c, d));
  const end = (i) => (edge ? `<path d="${m.band[i][1]}" fill="none" stroke="#8fabe0" stroke-width="8" stroke-linejoin="round"/>` : "") + inked(...m.band[i]);
  const rim = edge ? `<defs><linearGradient id="foot-rim" gradientUnits="userSpaceOnUse" x1="150" y1="90" x2="400" y2="300"><stop offset="0" stop-color="#a9c3f2"/><stop offset=".42" stop-color="#7f9bd0"/><stop offset=".66" stop-color="${fire ? "#c0683a" : "#53699c"}"/><stop offset=".86" stop-color="${fire ? "#ffa04a" : "#53699c"}"/></linearGradient><clipPath id="foot-noends"><path d="M0 0H600V600H0V141H262V118H279V74H0Z"/></clipPath></defs><path d="${m.outer}" clip-path="url(#foot-noends)" fill="none" stroke="url(#foot-rim)" stroke-width="8" stroke-linejoin="round"/>` : "";
  return `<div class="foot-him"><div class="him"><div class="breath">${box("end1", end(0))}${box("end2", end(1))}${box("body", `${rim}${inked("ink", m.body)}${inked("paper", m.boardMark)}${m.keys.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="var(--ink)"/>`).join("")}${inked("paper", m.ear)}${m.band.slice(2).map(([c, d]) => inked(c, d)).join("")}<g class="face"></g>`)}</div></div></div>`;
}
export function fireArt(n) {
  const log = (a, x, y) => `<g transform="translate(${x} ${y}) rotate(${a})">${`<rect x="-46" y="-8" width="92" height="16" rx="8" fill="${C("wood")}"/><rect x="-44" y="-8" width="80" height="5" rx="2.5" fill="${C("wood-l")}"/>`}<circle cx="${a > 0 ? 39 : -39}" r="6" fill="${C("wood-l")}"/></g>`;
  const coals = n ? `<ellipse cy="2" rx="46" ry="9" fill="#ff7a2e" opacity=".55"/>${[-34, -20, -6, 9, 23, 36].map((x, i) => `<ellipse cx="${x}" cy="${i % 2 ? 7 : 3}" rx="7" ry="4" fill="${i % 2 ? "#ffb357" : "#e2512a"}"/>`).join("")}` : "";
  const stones = `<ellipse cy="6" rx="64" ry="13" fill="${C("dark")}" opacity=".45"/>${[-58, -36, -12, 14, 38, 60].map((x, i) => `<ellipse cx="${x}" cy="${[3, 11, 15, 15, 11, 3][i]}" rx="14" ry="9" fill="${C(i % 2 ? "stone" : "stone-l")}"/>`).join("")}`;
  const art = (d) => `<svg class="foot-fire" viewBox="-100 -170 200 200" width="200" height="200" aria-hidden="true" focusable="false">${d}</svg>`;
  /* The flames burn between the two logs (foot/fire.js). */
  return art(stones + coals + log(16, -4, -2) + (n > 1 ? log(-32, 6, -10) : "") + (n ? "" : P("wood-l", "M-24-14L-6-30L2-14ZM4-14L16-28L24-14Z"))) + (n ? `<canvas class="foot-fire foot-flames" data-fire="${n}"></canvas>` : "") + art(log(-14, 4, 0));
}
/* A friend in a camp blanket, as in a camp's own picture, turned to the fire. */
function mate(head, x, s, tone) {
  return `<g class="mate" transform="translate(${x} 0) scale(${-s} ${s})"><g transform="translate(-52 -182)">${head}</g>${P(tone, "M-67-60Q-68-116-52-125Q-34-122-16-90Z")}${P(tone, "M-26-92C-54-86-64-68-68-40L-74 2Q-74 12-60 12H60Q74 12 74 2L68-40C64-68 54-86 34-92Q4-76-26-92Z")}${P("cream", "M-71-18Q0-6 71-18L72-9Q0 4-72-9Z", ` opacity=".85"`)}${P("dark", "M-30-91L-20 12H-60Q-74 12-74 2L-68-40C-64-68-54-86-30-91Z", ` opacity=".24"`)}</g>`;
}
/* The flag they fly, in strips. Each rises and falls a little after the one
   before it, more the further it is from the pole, and leans as the wave
   passes, so that its edges meet its neighbors'. Each is shaded as it turns
   from the light. */
function flagArt(flag, L) {
  const N = 12, w = 108 / N;
  return !flag ? "" : `<div class="foot-flag"><svg viewBox="-12 -16 24 250" width="24" height="250" aria-hidden="true" focusable="false"><path d="M-3-4V232" stroke="${C("wood")}" stroke-width="6" stroke-linecap="round"/><path d="M-4.500-4V232" stroke="${C("wood-l")}" stroke-width="2" stroke-linecap="round"/><circle cx="-3" cy="-8" r="5.500" fill="${C("brass")}"/></svg><div class="own-flag">${Array.from({ length: N }, (_, i) => `<div class="strip" style="left:${n1(i * w)}px;width:${n1(w + 1)}px;--i:${i}"><div class="wv"><svg viewBox="${n1(i * w)} 0 ${n1(w + 1)} 72" width="${n1(w + 1)}" height="72" aria-hidden="true" focusable="false">${flag}<path d="M0 0H109V72H0Z" fill="#0c1430" opacity="${n1(L.lamps * .5)}"/></svg><div class="sh"></div></div></div>`).join("")}</div></div>`;
}
/* What a person wears or who comes by, each in a small box that hangs from
   or stands on its own x 0, y 0. */
const stand = (cls, x, y, d, [l, t, w, h]) => `<div class="hang ${cls}" style="left:${x}px;top:${y}px"><svg viewBox="${l} ${t} ${w} ${h}" width="${w}" height="${h}" style="left:${l}px;top:${t}px" aria-hidden="true" focusable="false">${d}</svg></div>`;
/* Where each visitor to the camp stands, or hangs from. */
const PLACES = { owl: [-229, -203], fox: [-300, 30], washing: [-240, -150] };
function company(L, o) {
  const mine = o.mine || {}, mates = mine.mates || [], g = o.guest, at = PLACES[g]; let s = "";
  if (at && GUESTS[g].in === "camp") s += stand(`visitor ${g}`, ...at, `<g transform="translate(${-at[0]} ${-at[1]})">${GUESTS[g].d()}</g>`, [-150, -110, 300, 160]);
  if (mine.medal) s += stand("medal", -150, -88, `<g transform="translate(0 26)"><path d="M0-26V0" stroke="${C("red")}" stroke-width="9"/><path d="M-1.5-26h3V0h-3Z" fill="${C("cream")}"/><circle cy="9" r="11" fill="${C("brass")}"/><path d="M0 2l2 4.4 4.8.5-3.600 3.200 1 4.700L0 12.400l-4.200 2.400 1-4.700-3.600-3.200 4.800-.500Z" fill="${C("canvas-l")}"/></g>`, [-16, -2, 32, 52]);
  if (mates[1]) s += stand("friend two", 306, 0, mate(mates[1], 0, .56, "teal"), [-70, -130, 140, 145]);
  if (mates[0]) s += stand("friend", 236, 0, mate(mates[0], 0, .66, "red"), [-80, -150, 160, 165]);
  return s ? `<div class="foot-yard">${s}</div>` : "";
}
/* What lies still in the camp. mine: what the person has (foot/mine.js), or nothing. */
function campArt(m, L, o) {
  const { feast } = o, mine = o.mine || {}; let s = "";
  if (mine.keyboard) s += `<g class="board" transform="translate(-258 -107)">${mine.keyboard}</g>`;
  if (feast === "typewriter") s += `<g transform="translate(-246 -74)">${P("cream", "M18-28H60V6H18Z")}${P("dark", "M4 6H74L82 40H-4Z")}${P("iron", "M-4 0H82V10H-4Z")}${[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${10 + i * 11 + r * 2}" cy="${18 + r * 7}" r="2.600" fill="${C("cream")}"/>`).join("")).join("")}</g>`;
  if (feast === "pumpkin") s += `<g transform="translate(196 -12)">${P("fox", "M-26 16Q-40-2-26-18Q-12-28 0-20Q12-28 26-18Q40-2 26 16Q12 24 0 18Q-12 24-26 16Z")}${P("lamp", "M-16-6l6-7 5 7ZM6-6l5-7 6 7ZM-15 3Q0 14 16 3L10 11 5 8 0 13-6 8-10 11Z")}${P("tree", "M-3-20Q-4-30 5-31L6-26Q3-24 4-20Z")}</g>`;
  return s;
}

/* What falls: one tile, scattered by the same seed for everybody. */
function falling(kind, leaf) {
  const r = rng(kind === "rain" ? 9 : 21), W = kind === "leaves" ? 760 : 420; let d = "";
  for (let i = 0; i < (kind === "leaves" ? 9 : kind === "rain" ? 40 : 30); i++) { const x = n1(10 + r() * (W - 30)), y = n1(6 + r() * 384); d += kind === "rain" ? `M${x} ${y}l-6 ${n1(16 + r() * 14)}` : kind === "snow" ? `<circle cx="${x}" cy="${y}" r="${n1(1 + r() * 2.2)}"/>` : `<path fill="${leaf[i % 2]}" d="M${x} ${y}q8-9 17-2q-8 8-17 2Z"/>`; }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="420" fill="#fff">${kind === "rain" ? `<path d="${d}" stroke="#dcebf5" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/>` : d}</svg>`)}")`;
}
const C0 = (L, k) => L.vars[k];
const air = (kind, more = "", leaf = null) => `<div class="foot-air ${kind}${more}" style='background-image:${falling(kind, leaf)}'></div>`;

/* The painted part: the planes by name, and the camp's goods. */
export async function campPaint(L, o, at, rest) {
  const high = L.sun ?? L.moon, light = high === null || !["clear", "wind", "cloud"].includes(o.weather) ? null : (-430 + 860 * high) * at.sky;
  const planes = await scenery(L, { ...at, fire: o.fire, weather: o.weather, light }, rest);
  await rest(); Object.assign(planes, await hangings(L, { res: at.near, narrow: at.narrow, fire: o.fire, feast: o.feast }, rest));
  await rest(); planes.yard = yard(L, { res: at.near, narrow: at.narrow, fire: o.fire, feast: o.feast, board: !!(o.mine && o.mine.keyboard), mates: !!(o.mine && o.mine.mates.length) });
  return planes;
}
/* The whole scene: the layers behind the signs, the camp, and what falls.
   `at` says how wide the footer is in the scene's units, how sharp the
   screen, and where the camp and its fire stand (foot/camp.js). */
export function campScene(m, L, o, at) {
  const g = (k) => (o.guest && GUESTS[o.guest].in === k ? GUESTS[o.guest].d() : ""), r = rng(5);
  const glints = (n) => `<path stroke="${C("glint")}" stroke-width="2" stroke-linecap="round" d="${Array.from({ length: n }, () => { const t = r(); return `M${n1(-640 + r() * 1280)} ${n1(-58 + t * 66)}h${n1(8 + t * 40)}`; }).join("")}"/>`;
  /* Where the rain meets the lake. */
  const rings = (n) => Array.from({ length: n * 2 }, () => { const t = r(), w = 3 + t * 8; return `<ellipse cx="${n1(-620 + r() * 1240)}" cy="${n1(-56 + t * 74)}" rx="${n1(w)}" ry="${n1(w * .28)}" fill="none" stroke="${C("glint")}" stroke-width="1.200"/>`; }).join("");
  const burst = (x, y, c, d) => `<g class="burst" style="animation-delay:${d}s;transform-origin:${x}px ${y}px">${Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return `<path d="M${n1(x + Math.cos(a) * 22)} ${n1(y + Math.sin(a) * 22)}L${n1(x + Math.cos(a) * 62)} ${n1(y + Math.sin(a) * 62)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; }).join("")}</g>`;
  const slot = (name) => `<div class="foot-l foot-${name}" data-plane="${name}"></div>`, fog = (k) => (o.weather === "fog" ? `<div class="foot-fog ${k}"></div>` : "");
  return {
    back: layer("sky", heavens(L, ["rain", "snow", "fog"].includes(o.weather)) + (o.feast === "newyear" && L.night ? burst(-300, -400, "#ffd27a", 0) + burst(130, -450, "#ff8f7a", -1.1) + burst(430, -370, "#8fd9d2", -2) : ""), 620, 90, at.wide)
      + (L.vars.stars > 0 ? layer("sky tw a", twinkle(1), 620, 90, at.wide) + layer("sky tw b", twinkle(2), 620, 90, at.wide) : "") + (o.guest === "star" ? layer("sky shoot", GUESTS.star.d(), 620, 90, at.wide) : "")
      + slot("clouds") + (g("sky") && o.guest !== "star" ? layer(`sky guest ${o.guest}`, g("sky"), 620, 90, at.wide) : "") + slot("far") + slot("ridge") + fog("a") + `<div class="foot-l foot-shore foot-smoke"><i></i><i></i><i></i></div>` + slot("shore") + slot("lake") + `<div class="foot-l foot-lake" data-plane="ripple"></div><div class="foot-l foot-lake foot-boat" data-plane="boat"></div>` + layer("lake tw a", glints(9), 60, 40, at.W) + layer("lake tw b", glints(9), 60, 40, at.W) + (o.weather === "rain" ? layer("lake rings a", rings(9), 60, 40, at.W) + layer("lake rings b", rings(9), 60, 40, at.W) : "") + (g("lake") ? layer(`lake guest ${o.guest}`, g("lake"), 120, 40, at.W) : "")
      + slot("trees") + slot("ground") + slot("lap") + slot("blades1") + slot("blades2") + slot("reeds1") + slot("reeds2") + (g("shore") ? layer("ground guest deer", `<g transform="translate(0 ${n1(bankOf(at.mid)(158) + 6)})">${g("shore")}</g>`, 120, 90, at.W) : "") + slot("near") + fog("b"),
    /* The camp, in the parts that change by themselves (foot/camp.js). The
       glow lies on the ground behind it, and what hangs turns about the
       point it hangs by. */
    camp: {
      glow: o.fire ? `<canvas class="foot-glow" data-of="${o.fire}"></canvas>` : "",
      ground: `<div class="foot-yard"><div data-plane="yard"></div>${Object.entries(HANGS).map(([k, [x, y]]) => `<div class="hang ${k}" data-plane="${k}" style="left:${x}px;top:${y}px"></div>`).join("")}${o.mine && o.mine.keyboard ? "" : `<div class="hang mug" style="left:-228px;top:-54px"><i></i><i></i></div>`}</div>${L.night && L.season === "summer" && !["rain", "fog"].includes(o.weather) ? `<div class="foot-flies">${"<i></i>".repeat(7)}</div>` : ""}`,
      flag: flagArt(o.mine && o.mine.flag, L),
      company: company(L, o),
      art: `<svg class="foot-campart" viewBox="-400 -330 800 400" width="800" height="400" aria-hidden="true" focusable="false">${campArt(m, L, o)}</svg>`,
      him: gorilla(m, L.night && !o.dark, o.fire, o.mine && o.mine.him, o.tint),
      fire: fireArt(o.fire),
    },
    air: o.weather === "rain" ? air("rain") : o.weather === "snow" ? air("snow") + air("snow", " two") : o.weather === "wind" && L.season !== "winter" ? air("leaves", "", [C0(L, "leaf"), C0(L, "leaf-l")]) : "",
  };
}
