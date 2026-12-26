/* The pond, toward evening: a wide still pond under far hills and pines,
   with reeds and cattails at its edges. Each letter lies on a lily pad, in a
   gentle arc; a water lily opens round it when its key is found. The second
   time round a dragonfly comes to rest on the cattail by each pad. A frog on
   a stone at the near edge is the pet. */

import { v, sky, pine, tent, label, frog, shade, finish, sparks } from "../places.js";

const PINK = "#E35D92", PINKL = "#FF9CC1", PINKP = "#FFD0E2";

/* A short or long stroke of light on the water. */
const stroke = (d, w = 4, o = .8, c = v("waterl")) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
/* A leaf of a reed, from its foot at (x, y), h tall, its tip leaning by `lean`. */
const blade = (x, y, h, lean, c) => `<path fill="${c}" d="M${x - 5} ${y}Q${x - 4 + lean * .2} ${y - h * .6} ${x + lean} ${y - h}Q${x + 5 + lean * .25} ${y - h * .55} ${x + 6} ${y}Z"/>`;
/* A cattail's head and stem; (0, 0) is its tip, and h is how far down it goes. */
const cattail = (h) => `<path d="M0 2V${h}" stroke="${v("frog")}" stroke-width="5" stroke-linecap="round"/>
  <rect x="-7.5" y="9" width="15" height="36" rx="7.5" fill="${v("cap")}"/><rect x="-5" y="13" width="4.5" height="27" rx="2.2" fill="${v("trunkl")}"/>`;
/* A stand of reeds and cattails at an edge of the pond. */
const stand = (x, y, s, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
  ${blade(-34, 0, 112, -26, v("pined"))}${blade(-10, 0, 150, -8, v("pine"))}${blade(18, 0, 120, 30, v("pined"))}${blade(40, 0, 86, 36, v("pine"))}
  <g transform="translate(-22 -134) rotate(-5)">${cattail(134)}</g><g transform="translate(12 -172)">${cattail(172)}</g><g transform="translate(36 -112) rotate(8)">${cattail(112)}</g>
  ${blade(-24, 4, 78, -34, v("frog"))}${blade(2, 4, 96, 16, v("frog"))}${blade(28, 4, 62, 22, v("frog"))}</g>`;

/* A petal from the flower's heart, `a` degrees from straight up. */
const petal = (a, len, wide, c) => `<path transform="rotate(${a})" fill="${c}" d="M0 0C${-wide} ${-len * .22} ${-wide} ${-len * .66} 0 ${-len}C${wide} ${-len * .66} ${wide} ${-len * .22} 0 0Z"/>`;

const lily = () => `<g class="fkp-on"><g transform="scale(.93)">
  ${[-128, 128, -96, 96, -62, 62, -30, 30, 0].map((a) => petal(a, Math.abs(a) > 100 ? 44 : 60, 17, PINK)).join("")}
  ${[-112, 112, -78, 78, -46, 46, -15, 15].map((a) => petal(a, Math.abs(a) > 100 ? 39 : 49, 13, PINKL)).join("")}
  ${[-62, -30, 0, 30, 62].map((a) => petal(a, 39, 8, PINKP)).join("")}
  <circle r="31.5" fill="${v("gold")}"/>
  ${Array.from({ length: 14 }, (_, k) => { const t = k / 14 * Math.PI * 2; return `<circle cx="${(Math.cos(t) * 31).toFixed(1)}" cy="${(Math.sin(t) * 31).toFixed(1)}" r="3.6" fill="#FFE58A"/>`; }).join("")}</g></g>`;

const pad = (i) => `<ellipse cy="9" rx="50" ry="27" fill="${v("waterd")}" opacity=".75"/>
  <g transform="scale(${i % 2 ? -1 : 1} 1)"><path transform="translate(0 4)" fill="${v("frogd")}" d="M0 0L45 9A48 28 0 1 0 37 18Z"/><path fill="${v("frog")}" d="M0 0L45 9A48 28 0 1 0 37 18Z"/>
  <path d="M0 0L-40-11M0 0L-30 17M0 0L-4-25M0 0L29-19M0 0L2 25" stroke="${v("frogl")}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g>`;

/* A bud waits on its pad until the flower opens. */
const bud = (i) => `<g transform="translate(${i % 2 ? -30 : 30} -14) rotate(${i % 2 ? -24 : 24})"><path fill="${PINK}" d="M0-25C12-15 12 0 0 4C-12 0-12-15 0-25Z"/><path fill="${PINKL}" d="M0-25C-12-15-12 0 0 4C-5-6-4-16 0-25Z"/><path fill="${v("frogl")}" d="M-10-7Q-9 7 0 7T10-7Q5 0 0-1T-10-7Z"/></g>`;

const holder = (ch, i, x, y) => `<g class="fkp-h" data-at="${i}" transform="translate(${x} ${y})">
  <ellipse class="fkp-on ff" cy="6" rx="66" ry="42" fill="${v("glow")}"/><ellipse class="fkp-on pf" cy="4" rx="112" ry="72" fill="url(#fkp-glow)"/>
  ${stroke("M-60 14Q-52 34-24 39", 3.5)}${stroke("M60 8Q56 30 30 38", 3.5)}${stroke("M-30 46Q0 52 26 46", 3, .5)}
  ${pad(i)}${bud(i)}${lily()}${label(ch, 0, 25)}<circle class="fkp-ring" cy="-4" r="63"/></g>`;

/* A dragonfly seen from above, its feet at (0, 0). */
const dragonfly = (i) => {
  const c = i % 2 ? "#E8603C" : "#6A5CE0";
  const wing = (x, y, a, rx) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="${rx}" rx="${rx}" ry="7.5" fill="#FFF7E2" opacity=".86"/><path d="M4 0H${rx * 1.6}" stroke="${c}" stroke-width="1.4" opacity=".5"/></g>`;
  return `<g transform="translate(0 -5) rotate(${i % 2 ? 24 : -24})">
    ${wing(0, -6, -20, 19)}${wing(0, -6, 200, 19)}${wing(0, 1, 12, 16)}${wing(0, 1, 168, 16)}
    <path d="M0-4V27" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M-3 9H3M-3 16H3M-3 23H3" stroke="#FFE58A" stroke-width="2.4"/>
    <ellipse cy="-4" rx="7" ry="10" fill="${c}"/><circle cy="-15" r="7" fill="${c}"/>
    <circle cx="-5" cy="-18" r="4.6" fill="#FFF7E2"/><circle cx="5" cy="-18" r="4.6" fill="#FFF7E2"/><circle cx="-5" cy="-18.6" r="2.3" fill="#1B2340"/><circle cx="5" cy="-18.6" r="2.3" fill="#1B2340"/></g>`;
};

/* The cattail by a pad, always there, and the dragonfly that comes to it. */
const perch = (i, x, y) => `<g class="fkp-b" data-at="${i}" transform="translate(${x} ${y})">
  ${blade(-4, 520 - y, 520 - y - 34, -24, v("pine"))}${blade(5, 520 - y, 520 - y - 56, 25, v("pined"))}${cattail(520 - y)}<g class="fkp-head">${dragonfly(i)}</g></g>`;

export default function pond(letters) {
  const n = letters.length, step = Math.min(150, 490 / Math.max(1, n - 1));
  const at = letters.map((_, i) => { const x = 600 + (i - (n - 1) / 2) * step; return [+x.toFixed(1), +(312 + 28 * (1 - ((x - 600) / 250) ** 2)).toFixed(1)]; });
  /* The frog sits in a gap between two cattails. */
  const fx = 600 + (n % 2 ? step / 2 : 0);
  const water = "M0 206Q300 200 600 205T1200 202V500H0Z";
  return { says: "A still pond toward evening, with lily pads, reeds, and cattails, under far hills and pines. A frog sits on a stone. Far off, a camp.", body: `<defs><linearGradient id="fkp-pondlight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--p-sky2)"/><stop offset=".3" style="stop-color:var(--p-water)"/><stop offset="1" style="stop-color:var(--p-waterd)"/></linearGradient></defs>
    ${sky(1200, 500, { sun: [752, 132] })}
    <ellipse class="pf" cx="640" cy="196" rx="520" ry="96" fill="url(#fkp-glow)" opacity=".75"/>
    <path fill="${v("mtnd")}" d="M0 160L110 108L220 156L350 82L470 162L560 138L660 174L850 104L960 156L1080 96L1200 146V215H0Z"/>
    <path fill="${v("mtn")}" d="M350 82L394 123L370 120L424 160L350 132L312 142L328 112ZM1080 96L1118 128L1096 126L1146 160L1080 138L1050 146Z" opacity=".75"/>
    <rect class="pf" y="96" width="1200" height="116" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 178Q180 146 340 180T640 188Q780 160 940 178T1200 168V215H0Z"/>
    ${[[312, .8], [338, 1.05], [366, .7], [430, .55], [848, .7], [878, 1], [906, .75], [160, .9], [196, .65], [1030, .85], [1064, .6]].map(([x, s], i) => pine(x, 196 - (i % 3) * 3, s)).join("")}
    <g class="fkp-far">${tent(620, 186, .62)}</g>
    <path fill="${v("mid")}" d="M0 196Q220 182 420 199T800 200T1200 190V212H0Z"/>
    <path class="ff" fill="${v("water")}" d="${water}"/><path class="pf" fill="url(#fkp-pondlight)" d="${water}"/>
    <path fill="${v("sky2")}" opacity=".8" d="M0 206Q300 200 600 205T1200 202V214Q900 220 600 215T0 218Z"/>
    ${[[338, 56], [878, 52], [180, 40], [1046, 40]].map(([x, h]) => [0, 1, 2, 3, 4].map((k) => { const w = (h * .5) * (1 - k / 6); return stroke(`M${x - w + (k % 2 ? 6 : -4)} ${219 + k * h * .2}h${w * 2}`, 5.5, .34 - k * .03, v("pined")); }).join("")).join("")}
    ${stroke("M386 222H500M420 232H466", 5, .28, v("mtnd"))}${stroke("M930 224H1010M160 228H226", 5, .28, v("mtnd"))}
    <g>${[[752, 222, 46], [746, 236, 30], [760, 250, 38], [749, 266, 18], [756, 284, 26], [750, 304, 12]].map(([x, y, w]) => stroke(`M${x - w} ${y}h${w * 2}`, 4.5, .85, v("sun"))).join("")}</g>
    ${stroke("M340 232H450M470 232H492", 3.5, .75)}${stroke("M820 262H918", 3.5, .6)}${stroke("M506 256H590", 3, .55)}${stroke("M96 290H232M254 290H270", 4, .6)}${stroke("M930 318H1070", 4, .55)}${stroke("M372 426H436", 3, .45)}${stroke("M690 404H790M804 404H816", 3, .45)}
    <path class="ff" fill="${v("near")}" d="M0 372Q130 380 210 428T338 500H0ZM1200 364Q1060 380 988 428T862 500H1200Z"/><path class="pf" fill="url(#fkp-ground)" d="M0 372Q130 380 210 428T338 500H0ZM1200 364Q1060 380 988 428T862 500H1200Z"/>
    <path fill="${v("neard")}" d="M0 436Q120 440 190 470T262 500H0ZM1200 428Q1090 438 1022 470T946 500H1200Z"/>
    ${stand(206, 420, 1.15)}${stand(92, 462, .9, true)}${stand(996, 422, 1.15, true)}${stand(1112, 458, .9)}${stand(300, 246, .42)}${stand(908, 250, .46, true)}
    ${shade()}
    <ellipse cx="${fx}" cy="476" rx="62" ry="13" fill="${v("waterd")}" opacity=".8"/>${stroke(`M${fx - 64} 480q14 9 36 10M${fx + 64} 480q-14 9-36 10`, 3, .7)}
    <g transform="translate(${fx} 464) scale(1.15)"><path fill="${v("stoned")}" d="M-44 10Q-40-8-8-8T44 6Q40 18 0 18T-44 10Z"/></g>${frog(fx, 462, 1.05)}
    ${at.map(([x], i) => perch(i, x, 404 + [0, 18, 6][i % 3])).join("")}
    ${at.map(([x, y], i) => holder(letters[i], i, x, y)).join("")}
    ${finish()}
    ${sparks([[360, 300], [430, 380], [520, 270], [590, 390], [660, 280], [730, 360], [800, 300], [870, 390], [470, 220], [700, 230]])}` };
}
