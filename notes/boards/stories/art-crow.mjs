/* The Crow and the Pitcher (Aesop, public domain), drawn as one picture-book scene in flat shapes:
   no outlines, two tones for each thing, light from the top left, every fill a variable so that the
   dark theme turns the hot afternoon into a moonlit night. The pitcher is drawn in cut-away, so the
   water and the pebbles inside can be seen; the water rises with each pebble dropped. */

export const P = `
:root{--c-sky:#BFE0DA;--c-sky2:#DDECD6;--c-sun:#FFF4D2;--c-glow:#D3E9D9;--c-star:rgba(255,244,210,0);--c-hill:#E6D29A;--c-field:#EDD9A0;--c-ground:#E2C685;--c-groundd:#CDAC68;--c-grass:#C39A45;--c-leaf:#86A56C;--c-leafd:#648A58;--c-trunk:#A87A4E;--c-stone:#D9D1C0;--c-stone2:#EEE8DA;--c-stoned:#B9AF9B;--c-clay:#CC6B43;--c-clayd:#A44E2E;--c-in:#FBEBCB;--c-water:#4FA3C4;--c-water2:#9AD3E2;--c-peb:#A7ADB6;--c-pebd:#808896;--c-crow:#1F2742;--c-crow2:#3D4C7C;--c-beak:#474D63;--c-beakd:#30354A;--c-eye:#FFF4D2;--c-leg:#4A4F62}
:root[data-theme=dark]{--c-sky:#1B2747;--c-sky2:#26365C;--c-sun:#F6E7BC;--c-glow:#223256;--c-star:#F6E7BC;--c-hill:#33506A;--c-field:#3B5C6B;--c-ground:#2F5560;--c-groundd:#244750;--c-grass:#5E8A80;--c-leaf:#2F6157;--c-leafd:#234C48;--c-trunk:#6F5A4C;--c-stone:#7C879C;--c-stone2:#9AA5B8;--c-stoned:#5C667C;--c-clay:#B5603C;--c-clayd:#853F26;--c-in:#F0DFB8;--c-water:#3F93B8;--c-water2:#8CC9DC;--c-peb:#9299A8;--c-pebd:#6B7386;--c-crow:#080C1C;--c-crow2:#44558F;--c-beak:#56607F;--c-beakd:#3A4360;--c-eye:#F6E7BC;--c-leg:#5E667E}
.pic{display:block;width:100%;height:100%}`;

const r1 = (n) => Math.round(n * 10) / 10;
const v = (name) => `var(--c-${name})`;

/* ---------- The pitcher: a profile, half the width at each height above the base ---------- */
const PX = 500, PY = 538, TOP = 260, WALL = 12, FLOOR = 12;
const PROFILE = [[0, 46], [16, 60], [60, 78], [104, 80], [150, 68], [196, 46], [228, 38], [260, 46]];
function half(t) {
  const p = PROFILE, n = p.length;
  if (t <= 0) return p[0][1];
  if (t >= TOP) return p[n - 1][1];
  let i = 0;
  while (t > p[i + 1][0]) i++;
  const slope = (k) => (p[Math.min(n - 1, k + 1)][1] - p[Math.max(0, k - 1)][1]) / (p[Math.min(n - 1, k + 1)][0] - p[Math.max(0, k - 1)][0]);
  const h = p[i + 1][0] - p[i][0], u = (t - p[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p[i][1] + (u3 - 2 * u2 + u) * h * slope(i) + (-2 * u3 + 3 * u2) * p[i + 1][1] + (u3 - u2) * h * slope(i + 1);
}
/* A band of the pitcher between two heights, inset from the clay by `inset`. */
function band(t0, t1, inset) {
  const ts = [];
  for (let t = t0; t < t1; t += 6) ts.push(t);
  ts.push(t1);
  const right = ts.map((t) => `${r1(half(t) - inset)} ${r1(-t)}`), left = ts.slice().reverse().map((t) => `${r1(inset - half(t))} ${r1(-t)}`);
  return `M${right.join("L")}L${left.join("L")}Z`;
}
const CLAY = band(0, TOP, 0), HOLLOW = band(FLOOR, TOP, WALL);
const CLAY_SHADE = (() => {
  const ts = [];
  for (let t = 0; t <= TOP; t += 6) ts.push(t);
  ts.push(TOP);
  return `M${ts.map((t) => `${r1(half(t))} ${r1(-t)}`).join("L")}L${r1(half(TOP) - WALL)} ${-TOP}L${ts.slice().reverse().filter((t) => t >= FLOOR).map((t) => `${r1(half(t) - WALL)} ${r1(-t)}`).join("L")}L${r1(WALL + 6 - half(FLOOR))} ${-FLOOR}L${r1(8 - half(0))} 0Z`;
})();
const level = (n) => 42 + n * 26.5;

/* ---------- Pebbles ---------- */
const pebble = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse rx="17" ry="12.5" fill="${v("peb")}"/><path fill="${v("pebd")}" d="M-15.5 5C-8 11 8 10 16.6 2.5C15 9 8 12.5 0 12.5C-7 12.5-13 10-15.5 5Z"/></g>`;
/* In the pitcher, in the order they fall. */
const INSIDE = [[1, -26, 1, 4], [-33, -27, .95, -8], [35, -28, .95, 10], [-17, -49, 1, 6], [19, -50, 1, -6], [-50, -52, .9, -14], [51, -54, .88, 16], [1, -72, 1, 0]];
/* On the ground and on the wall, in the order she takes them: the last one left is the nearest. */
const OUTSIDE = [[322, 646, 1.05, -6], [812, 652, 1, 8], [374, 666, .95, 10], [610, 668, 1.05, -4], [392, 533, .9, -8], [740, 646, .95, -10], [458, 652, 1, 6], [540, 645, .95, 0]];

/* ---------- The yard ---------- */
const stars = [[70, 80], [210, 190], [500, 70], [640, 110], [760, 50], [990, 90], [1090, 210], [1150, 60], [120, 290], [930, 240], [-200, 150], [1420, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 3 : 5}" fill="${v("star")}"/>`).join("");
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="${v("trunk")}" stroke-width="12" stroke-linecap="round" d="M0 0V-60"/><path fill="${v("leaf")}" d="M0-168C36-168 58-134 54-98C50-64 28-46 0-46C-28-46-50-64-54-98C-58-134-36-168 0-168Z"/><path fill="${v("leafd")}" d="M30-154C50-140 58-118 54-98C50-64 28-46 0-46C-22-46-40-58-49-78C-22-62 14-70 28-100C36-118 36-138 30-154Z"/></g>`;
const tuft = (x, y, s = 1, flip = 0) => `<path transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="none" stroke="${v("grass")}" stroke-width="5" stroke-linecap="round" d="M0 0C-2-14-10-24-20-30M4 0C4-18 2-30-2-42M9 0C12-14 18-22 28-26M14 0C18-8 24-12 32-12"/>`;
const stonesIn = (x0, x1, y, step, w, h, off) => { let s = ""; for (let x = x0 + off; x < x1; x += step) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${v("stoned")}" opacity=".55"/>`; return s; };

function yard() {
  return `<path fill="${v("sky")}" d="M-1200-900H2400V1600H-1200Z"/><circle cx="340" cy="136" r="112" fill="${v("glow")}"/><circle cx="340" cy="136" r="70" fill="${v("sun")}"/>${stars}
  <path fill="${v("sky2")}" d="M-1200 400Q-900 372-600 396T0 388T520 380T1000 392T1500 380T2400 396V520H-1200Z"/>
  <path fill="${v("hill")}" d="M-1200 452Q-700 420-300 446T300 436T900 428T1500 444T2400 432V560H-1200Z"/>
  ${tree(316, 478, 1)}${tree(1010, 462, .62)}${tree(1076, 466, .5)}${tree(96, 468, .56)}
  <path fill="${v("field")}" d="M-1200 478Q-600 462 0 474T1200 470T2400 478V620H-1200Z"/>
  ${tuft(250, 520, 1)}${tuft(960, 522, 1.1, 1)}${tuft(1120, 520, .9)}${tuft(60, 522, .9, 1)}
  <path fill="${v("ground")}" d="M-1200 596H2400V1600H-1200Z"/>
  <path fill="${v("stone")}" d="M-1200 546H2400V608H-1200Z"/><path fill="${v("stone2")}" d="M-1200 516H2400V548H-1200Z"/>
  ${stonesIn(-1200, 2400, 556, 232, 104, 20, 40)}${stonesIn(-1200, 2400, 582, 232, 120, 20, 150)}
  <path fill="${v("groundd")}" d="M-1200 606H2400V618H-1200Z"/>
  <g transform="translate(-40 0)"><path fill="${v("stoned")}" opacity=".6" d="M604 528C640 520 700 520 880 524L910 546H640C610 546 596 536 604 528Z"/>
  <path fill="${v("stone")}" d="M654 338H806V610H654Z"/><path fill="${v("stoned")}" d="M776 338H806V610H776Z"/>
  <rect x="672" y="388" width="84" height="26" rx="10" fill="${v("stoned")}" opacity=".55"/><rect x="690" y="470" width="70" height="24" rx="10" fill="${v("stoned")}" opacity=".55"/><rect x="668" y="552" width="88" height="26" rx="10" fill="${v("stoned")}" opacity=".55"/>
  <path fill="${v("stoned")}" d="M654 338H806V352H654Z"/>
  <rect x="638" y="312" width="184" height="30" rx="9" fill="${v("stone2")}"/><path fill="${v("stone")}" d="M796 312H813Q822 312 822 321V333Q822 342 813 342H796Z"/>
  <path fill="${v("groundd")}" d="M640 606H1010L1060 640H700Z" opacity=".7"/></g>`;
}

function pitcher(n) {
  const t = level(n);
  return `<g transform="translate(${PX} ${PY})">
  <ellipse cx="34" cy="-1" rx="78" ry="9" fill="${v("stoned")}" opacity=".7"/>
  <path fill="none" stroke="${v("clay")}" stroke-width="15" stroke-linecap="round" d="M-40-212C-104-224-118-150-74-112"/><path fill="none" stroke="${v("clayd")}" stroke-width="6" stroke-linecap="round" d="M-45-207C-98-214-106-152-70-118"/>
  <path fill="${v("clay")}" d="${CLAY}"/><path fill="${v("clayd")}" d="${CLAY_SHADE}"/>
  <circle cx="${r1(-half(TOP) + 6)}" cy="${-TOP}" r="6.5" fill="${v("clay")}"/><circle cx="${r1(half(TOP) - 6)}" cy="${-TOP}" r="6.5" fill="${v("clayd")}"/>
  <path fill="${v("in")}" d="${HOLLOW}"/>
  <path fill="${v("water")}" d="${band(FLOOR, t, WALL)}"/><path fill="${v("water2")}" d="${band(t - 7, t, WALL)}"/>
  ${INSIDE.slice(0, n).map((p) => pebble(...p)).join("")}
  </g>`;
}

/* ---------- The crow ---------- */
/* The head, drawn about its own middle with the beak to the left; `turn` swings the beak down. */
function head(x, y, o = {}) {
  const turn = o.turn || 0, gape = o.gape || 0;
  return `<g transform="translate(${x} ${y})"><g transform="rotate(${-turn})">
  <path fill="${v("beakd")}" transform="rotate(${-gape} -14 4)" d="M-12-2L-72 4C-60 13-38 17-12 17Z"/>
  ${o.pebble ? pebble(-70, 10, .9, 8) : ""}
  <path fill="${v("beak")}" d="M-10-22C-36-25-66-14-82 6C-66 1-40 3-12 9Z"/></g>
  <circle r="32" fill="${v("crow")}"/><path fill="${v("crow2")}" d="M-25-9C-23-25-8-33 8-29C-6-27-18-20-25-9Z"/>
  <g transform="rotate(${-turn})">${o.shut ? `<path fill="none" stroke="${v("eye")}" stroke-width="5" stroke-linecap="round" d="M-21-10Q-12-1-2-9"/>` : `<circle cx="-11" cy="-9" r="9" fill="${v("eye")}"/><circle cx="-12.5" cy="-8.5" r="4.6" fill="${v("crow")}"/>`}</g></g>`;
}
const BODY = "M-72 0C-72-40-22-54 28-42C70-32 104-6 124 16C84 42 22 54-20 50C-56 46-72 26-72 0Z";
const TAIL = "M70-20L182 4C190 16 184 34 170 38L70 32Z";
const WING = "M-30-22C8-42 74-24 156 18C114 34 62 40 20 34C-12 28-32 6-30-22Z";
const perches = {
  look: { body: [34, -92], tilt: 30, head: [-34, -168], turn: 52, gape: 24 },
  drop: { body: [8, -88], tilt: 8, head: [-78, -113], turn: 24, gape: 13, pebble: 1 },
  drink: { body: [-34, -84], tilt: -24, head: [-126, -73], turn: 70, gape: 7, shut: 1 },
};
function perched(pose) {
  const fx = 650, fy = 312, c = perches[pose], [bx, by] = [fx + c.body[0], fy + c.body[1]], a = c.tilt * Math.PI / 180;
  const at = (x, y) => [r1(bx + x * Math.cos(a) - y * Math.sin(a)), r1(by + x * Math.sin(a) + y * Math.cos(a))];
  const sh = at(-50, -12), hip = at(8, 30), hx = fx + c.head[0], hy = fy + c.head[1];
  return `<g>
  <path fill="none" stroke="${v("leg")}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M${hip[0] - 10} ${hip[1]}L${fx - 12} ${fy - 4}M${hip[0] + 14} ${hip[1]}L${fx + 16} ${fy - 4}M${fx - 32} ${fy - 4}H${fx - 4}M${fx - 4} ${fy - 4}H${fx + 28}"/>
  <g transform="translate(${bx} ${by}) rotate(${c.tilt})"><path fill="${v("crow")}" d="${TAIL}"/><path fill="${v("crow")}" d="${BODY}"/><path fill="${v("crow2")}" d="${WING}"/><path fill="none" stroke="${v("crow")}" stroke-width="4" stroke-linecap="round" d="M34 22C66 14 96 12 124 16M10 8C40-2 70-2 96 2"/></g>
  <path stroke="${v("crow")}" stroke-width="50" stroke-linecap="round" d="M${sh[0]} ${sh[1]}L${hx} ${hy}"/>
  ${head(hx, hy, c)}</g>`;
}
function flying() {
  const wing = "M-34-12C-52-70-38-132 0-176C36-140 62-80 36 8Z";
  return `<g transform="translate(716 204) rotate(-14) scale(.9)">
  <path fill="${v("crow")}" transform="rotate(44 6 -6)" d="${wing}"/>
  <path fill="${v("crow")}" d="M72-18L186-26C196-8 194 16 182 32L72 30Z"/>
  <path fill="${v("crow")}" d="${BODY}"/>
  <path stroke="${v("crow")}" stroke-width="48" stroke-linecap="round" d="M-50-6L-84-2"/>
  <path fill="none" stroke="${v("leg")}" stroke-width="6" stroke-linecap="round" d="M20 46L46 56M40 44L66 52"/>
  <path fill="${v("crow2")}" d="${wing}"/>
  <path fill="none" stroke="${v("crow")}" stroke-width="4" stroke-linecap="round" d="M2-140C4-100 6-64 8-28M22-108C24-80 24-54 24-26"/>
  ${head(-88, -2, { turn: -6, gape: 12 })}</g>`;
}

const FULL = ["with a little water at the bottom", "a quarter full of water", "a third full of water", "almost half full of water", "half full of water", "two thirds full of water", "three quarters full of water", "nearly full of water", "full of water to the brim"];
const LABEL = { fly: "A crow flies down to a tall pitcher", look: "A thirsty crow peers into a tall pitcher", drop: "A crow holds a pebble over a tall pitcher", drink: "A crow drinks from a tall pitcher" };

/* o.pebbles: 0 to 8 in the pitcher. o.pose: fly, look, drop or drink. o.box, o.fit, o.alt as in the other pictures. */
export function crow(o = {}) {
  const n = Math.max(0, Math.min(8, Math.round(Number(o.pebbles) || 0))), pose = LABEL[o.pose] ? o.pose : "look";
  const left = Math.max(0, 8 - n - (pose === "drop" ? 1 : 0));
  const alt = o.alt || `${LABEL[pose]} ${FULL[n]}${n ? `, with ${n === 1 ? "one pebble" : `${["", "", "two", "three", "four", "five", "six", "seven", "eight"][n]} pebbles`} in it` : ""}`;
  return `<svg class="pic" data-art role="img" aria-label="${alt}" viewBox="${o.box || "0 0 1200 700"}" preserveAspectRatio="${o.at || "xMidYMid"} ${o.fit || "slice"}">
  ${yard()}${tuft(300, 640, 1.1)}${tuft(905, 668, 1.1, 1)}${tuft(1090, 640, 1)}${tuft(120, 660, 1, 1)}
  ${OUTSIDE.slice(0, left).map((p) => pebble(...p)).join("")}
  ${pitcher(n)}${pose === "fly" ? flying() : perched(pose)}</svg>`;
}

/* The emblem: the crow's head with a pebble in her beak. */
export const CROW_SPOT = `<svg class="spot" data-art aria-hidden="true" viewBox="-92 -40 170 106"><path fill="${v("crow")}" d="M-22 20C-24 42-16 56-8 66H72C74 28 56-2 24-20Z"/>${head(0, 0, { turn: 8, gape: 13, pebble: 1 })}</svg>`;
