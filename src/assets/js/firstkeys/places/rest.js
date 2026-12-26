/* Night coming on: a big branch reaches out from a tree, and two round
   owls sit on it, one for each hand, over far hills and pines. Under each
   owl hang four feathers, one for each resting key.

   What firstkeys/rest.js changes:
     .fkl-rest-place  everything here, so that its styles stay inside
     .fkl-owl[data-hand]       an owl, L or R; is-asleep while its four
                               keys are held (it sinks and shuts its eyes)
     .fkl-feather[data-code]   a key's feather; is-on while it is held
     .fkl-star[data-at]        five stars, 0 to 4; is-on as each comes out */
import { v, sky, tree, pine, tent, shade, finish, sparks } from "../places.js";

const LEFT = ["KeyA", "KeyS", "KeyD", "KeyF"], RIGHT = ["KeyJ", "KeyK", "KeyL", "Semicolon"];
const STARS = [[448, 128], [520, 80], [600, 58], [680, 80], [752, 128]];

/* The owls' own colors: warm browns that read on the dusk and on the night. */
const OWL = "#A8764E", OWLD = "#7E5136", OWLL = "#C99A6B", BELLY = "#F4E5C6", MARK = "#B78B62",
  DISC = "#E9CDA0", EYE = "#FFF7E2", IRIS = "#F2B632", PUPIL = "#1B2340", BEAK = "#E8873C";

/* A shape shown flat, and the same shape painted. */
const both = (d, flat, paint) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-${paint})" d="${d}"/>`;
const leaf = (x, y, r, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="${v(c)}" d="M0 0C10-16 32-16 44 0C32 14 10 14 0 0z"/><path d="M4 0H32" stroke="${v("leafd")}" stroke-width="2" stroke-linecap="round"/></g>`;

const BODY = "M0-144C48-144 68-110 68-68C68-22 42 2 0 2S-68-22-68-68C-68-110-48-144 0-144z";
const EARS = "M-54-108Q-66-134-62-162Q-38-152-18-136zM54-108Q66-134 62-162Q38-152 18-136z";

function eye(cx) {
  return `<circle cx="${cx}" cy="-93" r="22" fill="${EYE}"/><circle cx="${cx}" cy="-92" r="15" fill="${IRIS}"/><circle cx="${cx}" cy="-91" r="10" fill="${PUPIL}"/><circle cx="${cx - 4}" cy="-96" r="4.2" fill="#FFF"/><circle cx="${cx + 4}" cy="-87" r="2" fill="#FFF"/>
    <g class="fkl-rest-lid"><circle cx="${cx}" cy="-93" r="23" fill="${OWLL}"/></g>
    <path class="fkl-rest-shut" d="M${cx - 14}-91q14 13 28 0M${cx - 9}-83l-3 5M${cx}-80v6M${cx + 9}-83l3 5" fill="none" stroke="#4A2F1E" stroke-width="4" stroke-linecap="round"/>`;
}

/* A wing lies along the side, with three rows of rounded quills. */
const wing = (s) => `<g transform="scale(${s} 1)"><path fill="${OWLD}" d="M-58-92C-84-60-78-20-44-2C-38-10-42-18-38-24C-48-48-50-70-58-92z"/>
  <path d="M-70-56q4 12 17 9M-71-38q5 13 20 9M-63-20q5 11 17 9" fill="none" stroke="${OWLL}" stroke-width="3.5" stroke-linecap="round"/></g>`;

/* Three toes that grip the branch. */
const foot = (x) => `<g transform="translate(${x} 0)" fill="${BEAK}">${[-11, 0, 11].map((t) => `<rect x="${t - 5}" y="-9" width="10" height="22" rx="5"/><path fill="#8A4B23" d="M${t - 3} 10h6l-3 7z"/>`).join("")}</g>`;

function owl(side, x) {
  const marks = [[-22, -54], [-4, -57], [14, -54], [-13, -39], [5, -39], [-22, -24], [-4, -22], [14, -24]]
    .map(([a, b]) => `M${a} ${b}q4 8 8 0`).join("");
  return `<g class="fkl-owl" data-hand="${side}" transform="translate(${x} 318)">
    <g class="fkl-rest-halo"><circle class="ff" cy="-76" r="100" fill="${v("glow")}"/><circle class="pf" cy="-76" r="140" fill="url(#fkp-glow)"/></g>
    <g class="fkl-rest-sit">
      <path fill="${OWLD}" d="${EARS}"/><path fill="${OWLL}" d="M-52-120L-57-150L-32-136zM52-120L57-150L32-136z"/>
      <path fill="${OWL}" d="${BODY}"/>
      <ellipse cy="-39" rx="42" ry="39" fill="${BELLY}"/><path d="${marks}" fill="none" stroke="${MARK}" stroke-width="3.6" stroke-linecap="round"/>
      ${wing(1)}${wing(-1)}
      <path fill="${DISC}" d="M0-112C10-128 56-126 54-90C52-62 18-56 0-70C-18-56-52-62-54-90C-56-126-10-128 0-112z"/>
      <path d="M-18-133q5 7 10 0M-5-126q5 7 10 0M8-133q5 7 10 0" fill="none" stroke="${OWLD}" stroke-width="3.5" stroke-linecap="round"/>
      ${eye(-26)}${eye(26)}
      <path fill="${BEAK}" d="M-10-78Q0-86 10-78Q8-66 0-59Q-8-66-10-78z"/><path fill="#FFC27A" d="M-5-78q5-4 10 0q-5 3-10 0z"/>
      <path fill="${v("shade")}" d="${BODY}${EARS}"/>
    </g>
    ${foot(-25)}${foot(25)}</g>`;
}

/* A feather hangs by its quill below the branch; the brass one lies over it and shows while the key is down. */
const VANE = "M0 0C15 10 16 40 0 58C-16 40-15 10 0 0z", HALF = "M0 0C-15 10-16 40 0 58z";
const quill = `<path d="M0-8V42M0 16l-8 8M0 16l8 8M0 29l-7 7M0 29l7 7" fill="none" stroke="#FFF1DC" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
const feather = (code, x) => `<g class="fkl-feather" data-code="${code}" transform="translate(${x} 344)">
  <g class="fkl-rest-lit"><circle class="ff" cy="30" r="17" fill="${v("glow")}"/><circle class="pf" cy="30" r="34" fill="url(#fkp-glow)"/></g>
  <g class="fkl-rest-drop">
    <path d="${VANE}" fill="${OWL}" stroke="${BELLY}" stroke-width="3"/><path d="${HALF}" fill="${OWLD}"/><path fill="${v("shade")}" d="${VANE}"/>${quill}
    <g class="fkl-rest-lit"><path d="${VANE}" fill="#F6CE6E" stroke="#FFF7E2" stroke-width="3"/><path d="${HALF}" fill="${v("key")}"/>${quill}</g>
  </g></g>`;
const feathers = (codes, x) => codes.map((c, i) => feather(c, x - 45 + i * 30)).join("");

const STAR = "M0-23L6.5-8L23-7L10.5 4L14.5 20L0 11L-14.5 20L-10.5 4L-23-7L-6.5-8Z";
const star = ([x, y], i) => `<g class="fkl-star" data-at="${i}" transform="translate(${x} ${y})"><circle r="1" fill="none"/><g class="fkl-rest-in">
  <circle class="ff" r="34" fill="${v("glow")}"/><circle class="pf" r="54" fill="url(#fkp-glow)"/>
  <path fill="#FFE58A" stroke="#E2A52B" stroke-width="5" stroke-linejoin="round" d="${STAR}"/><path fill="#FFF9E6" d="${STAR}" transform="scale(.5)"/></g></g>`;

export default function rest() {
  /* The dusk is the sky's own colors drawn toward blue above and rose below, so the night theme stays night. */
  const dusk = (c, to, part) => `stop-color:color-mix(in srgb,${v(c)} ${part}%,${to})`;
  const tufts = [318, 372, 452, 528, 668, 742, 846, 892, 120, 1070].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${462 + (i % 3) * 9}l-7-18l6 10l2-20l4 20l6-12l-5 20z"/>`).join("");
  return { says: "Two owls on a branch as night comes.", body: `${sky(1200, 500, { sun: [842, 228] })}
    <linearGradient id="fkl-rest-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="${dusk("sky", "#4C5A9C", 48)}" stop-opacity=".9"/><stop offset=".45" style="${dusk("sky", "#8C86BC", 45)}" stop-opacity=".6"/><stop offset=".75" style="${dusk("sky2", "#F29C86", 62)}" stop-opacity=".72"/></linearGradient>
    <g class="fkl-rest-place">
    <rect width="1200" height="420" fill="url(#fkl-rest-dusk)"/>
    ${[[352, 66], [412, 188], [560, 170], [652, 146], [792, 54], [886, 112], [262, 120], [996, 76]].map(([x, y], i) => `<circle${i % 3 ? "" : ' class="fkp-twinkle"'} cx="${x}" cy="${y}" r="${i % 2 ? 2.2 : 3}" fill="#FFF7E2" opacity=".85"/>`).join("")}
    <path fill="${v("mtnd")}" d="M0 318L120 244L210 282L330 226L450 300L560 262L690 316L820 250L930 292L1050 232L1200 306V500H0Z"/>
    <path fill="${v("mtn")}" opacity=".7" d="M330 226L374 254L352 258L404 290L450 300L330 268L290 270L312 250Z"/>
    <rect class="pf" y="200" width="1200" height="190" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 372Q200 318 420 366T820 354T1200 362V500H0Z"/>
    ${[[392, 366, .9], [421, 370, .65], [556, 374, .55], [580, 372, .75], [806, 358, .8], [838, 362, 1], [868, 364, .6]].map((p) => pine(...p)).join("")}
    <g class="fkp-far">${tent(600, 372, .6, true)}</g>
    <path fill="${v("mid")}" d="M0 420Q250 376 520 414T1000 404T1200 414V500H0Z"/>
    ${both("M0 456Q300 422 640 448T1200 442V500H0Z", "near", "ground")}
    <path fill="${v("neard")}" d="M0 482Q300 466 600 484T1200 474V500H0Z"/>${tufts}
    ${tree(292)}
    <path fill="${v("trunk")}" d="M296 292C350 314 420 312 600 314S850 312 930 298Q946 297 936 308C860 334 760 336 600 337S390 342 298 370Z"/>
    <path fill="${v("trunkd")}" d="M298 370C390 342 440 337 600 337S860 334 936 308C870 327 760 326 600 326S400 328 298 348Z"/>
    <path d="M330 318q40 8 90 6M520 321h50M640 320q30 2 56-1M790 318q30-2 52-6" fill="none" stroke="${v("trunkl")}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M866 314q26-18 36-44" fill="none" stroke="${v("trunk")}" stroke-width="9" stroke-linecap="round"/>
    ${leaf(901, 270, -70, "leaf")}${leaf(899, 280, -12, "leafd")}${leaf(930, 302, -26, "leafl")}${leaf(932, 308, 28, "leaf")}${leaf(372, 316, -48, "leafl", .7)}${leaf(366, 318, -100, "leaf", .7)}
    ${shade()}${STARS.map(star).join("")}
    ${owl("L", 484)}${owl("R", 716)}${feathers(LEFT, 484)}${feathers(RIGHT, 716)}
    ${finish()}
    ${sparks([[380, 330], [440, 250], [560, 300], [600, 190], [650, 260], [790, 210], [830, 340], [350, 200], [880, 180], [600, 420]])}
    </g>` };
}
