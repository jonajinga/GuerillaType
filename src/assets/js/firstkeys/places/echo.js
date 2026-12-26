/* Echo's place, evening by a brook: four frogs on four stones in a row
   across the water, in the keyboard's order from left to right, and five
   lily buds in front of them.

   What the lesson changes:
     .fkl-echo      wraps the whole place, so that the lesson's style stays here
     .fkl-frog      a frog on its stone, with data-code for its key; is-on
                    while it sings, which shows its .fkp-on brass and glow;
                    the .fkp-frog inside is is-glad for its hop
     .fkl-perch     the unseen point the light sits on, in a frog or a lily
     .fkl-lily      a water lily, data-at 0 to 4; its .fkp-b group is is-open
                    once its tune is played, and its .fkl-bud goes */
import { v, sky, pine, label, frog, shade, finish, sparks } from "../places.js";
import { letterSvg } from "../letters.js";
import { big } from "../steps.js";

const CODES = ["KeyD", "KeyF", "KeyJ", "KeyK"];
const XS = [382, 527, 673, 818], FY = 312;
/* The lilies open from the outside in turn, and the fifth is in the middle. */
const LILIES = [360, 480, 720, 840, 600];
const PINK = "#F2A9BC", PINKD = "#D9789A";

function seat(code, ch, x, i) {
  const y = FY, lean = [-5, 4, -3, 5][i];
  /* A boulder is widest at the water, and no two lean alike. */
  const rock = `M${x - 60} ${y + 12}C${x - 70} ${y + 30 + lean} ${x - 76} ${y + 58} ${x - 70} ${y + 87}Q${x} ${y + 101} ${x + 70} ${y + 87}C${x + 76} ${y + 58} ${x + 70} ${y + 30 - lean} ${x + 60} ${y + 12}Z`;
  const ly = y + 55;
  return `<g class="fkl-frog" data-code="${code}">
    <ellipse cx="${x}" cy="${y + 90}" rx="80" ry="11" fill="${v("waterd")}" opacity=".75"/>
    <path fill="${v("stone")}" d="${rock}"/>
    <path fill="${v("stoned")}" d="M${x + 60} ${y + 12}C${x + 70} ${y + 30 - lean} ${x + 76} ${y + 58} ${x + 70} ${y + 87}Q${x + 52} ${y + 91} ${x + 34 + lean} ${y + 93}Q${x + 56 - lean} ${y + 56} ${x + 36} ${y + 24}Z"/>
    <path fill="${v("frogd")}" d="M${x - 62 + i * 3} ${y + 87}q-3-22 9-24q5 9 14 8q9 2 8 10q9 0 12 11q-22 4-43-5z" opacity=".55"/>
    <path d="M${x - 46} ${y + 30}q8-10 20-11" fill="none" stroke="#FFF7E2" stroke-width="5" stroke-linecap="round" opacity=".45"/>
    <path d="M${x - 76} ${y + 91}q18 7 40 7M${x + 40} ${y + 97}q22-2 36-9" fill="none" stroke="${v("waterl")}" stroke-width="4" stroke-linecap="round"/>
    <circle class="fkp-on ff" cx="${x}" cy="${y - 14}" r="54" fill="${v("glow")}"/><circle class="fkp-on pf" cx="${x}" cy="${y - 10}" r="90" fill="url(#fkp-glow)"/>
    ${frog(x, y, 1.6)}
    <circle cx="${x}" cy="${ly}" r="29" fill="#FFF7E2"/>
    <g class="fkp-on"><circle cx="${x}" cy="${ly}" r="33" fill="${v("key")}" stroke="#FFE58A" stroke-width="5"/></g>
    <g transform="translate(${x} 0)">${letterSvg(big(ch), ly + 29 * .6, 29 * 1.6)}</g>
    <circle class="fkl-perch" cx="${x}" cy="${y - 84}" r="2" fill="none"/></g>`;
}

/* A lily pad with its notch, about (x, y). */
function pad(x, y, rx) {
  const d = `M${x} ${y}L${x + rx * .82} ${y - rx * .2}A${rx} ${rx * .32} 0 1 0 ${x + rx} ${y + rx * .04}Z`;
  return `<path fill="${v("frogd")}" transform="translate(0 4)" d="${d}"/><path fill="${v("frog")}" d="${d}"/>
    <path d="M${x} ${y}l${-rx * .7} ${-rx * .12}M${x} ${y}l${-rx * .5} ${rx * .2}M${x} ${y}l${rx * .2} ${rx * .25}" stroke="${v("frogl")}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
}

const petal = (a, len, color) => `<path fill="${color}" transform="rotate(${a})" d="M0 0C-12 ${-len * .35} -8 ${-len * .8} 0 ${-len}C8 ${-len * .8} 12 ${-len * .35} 0 0Z"/>`;

function lily(x, i) {
  const y = 442 + (x === 600 ? 8 : (i % 2) * 6);
  return `<g class="fkl-lily" data-at="${i}">${pad(x, y, 44)}
    <g transform="translate(${x - 6} ${y - 2})"><g class="fkp-b">
      <g class="fkl-bud"><path fill="${PINK}" d="M0 0C-17-4-14-24 0-34C14-24 17-4 0 0Z"/><path fill="${PINKD}" d="M0-34C14-24 17-4 0 0C6-12 6-22 0-34Z"/><path fill="${v("frogl")}" d="M0 0C-17-4-15-18-10-24C-8-10-2-4 0 0ZM0 0C17-4 15-18 10-24C8-10 2-4 0 0Z"/></g>
      <g class="fkp-head">${[-80, 80, -48, 48, -16, 16].map((a) => petal(a, 40, PINKD)).join("")}${[-64, 64, -32, 32, 0].map((a) => petal(a, 34, PINK)).join("")}${[-40, 40, -13, 13].map((a) => petal(a, 25, v("petal"))).join("")}<ellipse cy="-6" rx="9" ry="6" fill="${v("key")}"/></g>
    </g></g>
    <circle class="fkl-perch" cx="${x - 6}" cy="${y - 46}" r="2" fill="none"/></g>`;
}

/* A stand of reeds and cattails at the water's edge. */
const reeds = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-16 0Q-18-50-30-86M0 0V-112M14 0Q18-46 30-74" fill="none" stroke="${v("stem")}" stroke-width="5" stroke-linecap="round"/>
  <path fill="${v("stem")}" d="M-8 0Q-34-30-46-34Q-22-40-4-8ZM8 0Q30-42 48-46Q26-52 2-12Z"/>
  <rect x="-6" y="-100" width="12" height="34" rx="6" fill="${v("cap")}"/><rect x="-35" y="-82" width="11" height="28" rx="5.5" fill="${v("cap")}" transform="rotate(-20 -30 -68)"/></g>`;

export default function echo(keys) {
  const ripples = [[430, 292], [600, 280], [760, 300], [330, 340], [455, 394], [600, 372], [745, 398], [880, 346], [150, 330], [1040, 320], [240, 420], [960, 410], [540, 418], [670, 416]]
    .map(([x, y], i) => `M${x - 22 - (i % 3) * 8} ${y}h${44 + (i % 3) * 16}`).join("");
  const water = "M0 276Q300 258 620 272T1200 268V500H0Z";
  /* One path to a bank: where two overlap inside one path, they leave a hole. */
  const banks = ["M0 418Q150 430 270 500H0Z", "M1200 408Q1040 428 930 500H1200Z", "M100 494Q600 456 1100 486V500H100Z"];
  return { says: "Four frogs on stones in a brook.", body: `<g class="fkl-echo">${sky(1200, 500, { sun: [736, 168] })}
    <path fill="${v("mtnd")}" d="M0 250L130 168L250 226L384 128L492 214L600 190L700 236L840 140L960 222L1080 162L1200 226V300H0Z"/>
    <path fill="${v("mtn")}" d="M384 128L420 158L404 164L456 202L492 214L396 190L348 196L362 160ZM840 140L876 168L860 174L920 212L960 222L858 198L812 204L822 170Z" opacity=".75"/>
    <rect class="pf" y="130" width="1200" height="140" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 250Q180 196 390 250T800 244T1200 236V300H0Z"/>
    ${pine(328, 254, 1.15)}${pine(364, 258, .8)}${pine(432, 260, .6)}${pine(862, 250, 1.05)}${pine(894, 256, .7)}${pine(130, 236, 1)}${pine(1080, 240, .9)}
    <path fill="${v("mid")}" d="M0 272Q240 240 520 268T1200 258V300H0Z"/>
    <path class="ff" fill="${v("water")}" d="${water}"/><path class="pf" fill="url(#fkp-water)" d="${water}"/>
    <path d="M702 282h68M716 296h42M722 310h28" fill="none" stroke="${v("sun")}" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    <path d="${ripples}" fill="none" stroke="${v("waterl")}" stroke-width="4" stroke-linecap="round"/>
    ${banks.map((d) => `<path class="ff" fill="${v("near")}" d="${d}"/><path class="pf" fill="url(#fkp-ground)" d="${d}"/>`).join("")}
    ${reeds(316, 318, .8)}${reeds(886, 322, .8)}${reeds(130, 446, 1.3)}${reeds(1072, 440, 1.3)}${reeds(316, 492, .75)}${reeds(892, 492, .75)}
    ${pad(230, 366, 34)}${pad(975, 372, 30)}
    ${shade()}
    ${CODES.map((code, i) => seat(code, keys[code], XS[i], i)).join("")}
    ${LILIES.map(lily).join("")}
    ${finish()}
    ${sparks([[380, 260], [465, 330], [555, 240], [645, 320], [740, 250], [830, 300], [420, 420], [680, 220], [870, 410], [320, 390]])}</g>` };
}
