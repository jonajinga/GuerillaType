/* The meadow just before sunrise: far hills and pines, a tree with one long
   branch at the left of the middle, tall flowers in bud at the right, and a
   frog on its stone. The words are sun, owl, and bee.

   sun  1 a warm glow on the horizon  2 half a sun rising between two hills
        3 the whole sun, with rays, and the place grows warm
   owl  4 a round body with a pale belly, on the branch  5 wings and ear tufts
        6 two big eyes and a beak
   bee  7 a striped body  8 two pale wings
        9 an eye and a smile, the loop of its flight, and a flower that opens */
import { v, sky, tree, pine, tent, frog, shade, finish, sparks } from "../places.js";

const part = (n, body) => `<g class="fkw" data-n="${n}">${body}</g>`;
/* A shape shown flat, and the same shape painted. */
const both = (d, flat, paint) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-${paint})" d="${d}"/>`;
const line = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${more}/>`;

/* ---- the sun, about the valley between the two hills ---- */
const dawn = part(1, `${[[210, 100, "#FF9E6B", .12], [170, 80, "#FF9E6B", .16], [134, 62, "#FFB45C", .26], [106, 48, "#FFB45C", .42], [78, 32, "#FFE58A", .65], [56, 22, "#FFE58A", 1]].map(([rx, ry, c, o]) => `<ellipse cx="610" cy="280" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`).join("")}
  <ellipse class="pf" cx="610" cy="270" rx="300" ry="120" fill="url(#fkp-glow)"/>`);
const half = part(2, `<path fill="#F79A2E" d="M546 282a64 68 0 01128 0z"/><path fill="#FFC23D" d="M556 282a54 58 0 01108 0z"/>`);
const rays = Array.from({ length: 11 }, (_, i) => {
  const a = (-200 + i * 22) * Math.PI / 180, at = (r) => `${(610 + Math.cos(a) * r).toFixed(1)} ${(204 + Math.sin(a) * r).toFixed(1)}`;
  return line(`M${at(90)}L${at(i % 2 ? 105 : 116)}`, "#F9A825", 11);
}).join("");
const whole = part(3, `<circle class="pf" cx="610" cy="204" r="270" fill="url(#fkp-glow)"/><circle cx="610" cy="204" r="88" fill="#FFD968" opacity=".35"/>${rays}
  <circle cx="610" cy="204" r="76" fill="#F9A825"/><circle cx="605" cy="199" r="68" fill="#FFC93C"/><circle cx="596" cy="190" r="47" fill="#FFDD66"/>${line("M562 190Q568 160 596 150", "#FFF4C2", 9)}`);

/* ---- the owl, its feet on the branch ---- */
const branch = `<path fill="${v("trunk")}" d="M330 318Q372 326 410 316Q470 308 548 300Q562 301 556 311Q500 320 456 330Q402 344 334 374Z"/>
  <path fill="${v("trunkd")}" d="M334 374Q402 344 456 330Q500 320 556 311Q553 317 540 319Q496 329 458 341Q404 358 336 396Z"/>
  ${line("M346 328Q386 332 420 322M450 318Q490 313 530 307", v("trunkl"), 4)}${line("M506 317Q526 334 546 338", v("trunk"), 8)}
  <path fill="${v("leaf")}" d="M546 338q10-18 34-12q-10 18-34 12z"/><path fill="${v("leafl")}" d="M550 303q10-22 32-18q-7 19-32 18z"/><path fill="${v("leafd")}" d="M482 326q2 22 24 28q3-22-24-28z"/>`;
const owlAt = (body) => `<g transform="translate(427 310)">${body}</g>`;
const owlBody = part(4, owlAt(`<path fill="#B5764A" d="M0-142C40-142 62-108 62-68C62-24 36 2 0 2S-62-24-62-68C-62-108-40-142 0-142Z"/>
  <path fill="#96592F" d="M20-135C50-122 62-97 62-68C62-24 36 2 0 2C28-12 43-38 43-72C43-101 35-121 20-135Z"/>
  <ellipse cy="-43" rx="39" ry="40" fill="#F2D3A0"/>${line("M-18-52q6 8 12 0M6-52q6 8 12 0M-30-34q6 8 12 0M-6-34q6 8 12 0M18-34q6 8 12 0M-18-16q6 8 12 0M6-16q6 8 12 0", "#C98F58", 4)}
  ${line("M-22-1v9M-12 0v10M12 0v10M22-1v9", "#F2A62E", 7)}`));
const owlWings = part(5, owlAt(`<path fill="#B5764A" d="M-52-112L-58-166Q-34-150-18-138ZM52-112L58-166Q34-150 18-138Z"/><path fill="#7C4626" d="M-48-126L-53-156L-30-138ZM48-126L53-156L30-138Z"/>
  <path fill="#8A5130" d="M-52-94C-82-72-80-24-48-4C-36-28-36-68-52-94ZM52-94C82-72 80-24 48-4C36-28 36-68 52-94Z"/>
  ${line("M-62-58q5 24 12 36M-52-52q2 14 6 24M62-58q-5 24-12 36M52-52q-2 14-6 24", "#C98F58", 4)}`));
const eye = (x) => `<circle cx="${x}" cy="-99" r="29" fill="#F6E2BC"/><circle cx="${x}" cy="-99" r="20" fill="#F2A62E"/><circle cx="${x}" cy="-99" r="15" fill="#FFF7E2"/><circle cx="${x + (x < 0 ? 3 : -3)}" cy="-98" r="11" fill="#1B2340"/><circle cx="${x + (x < 0 ? -1 : -7)}" cy="-103" r="4" fill="#FFF7E2"/>`;
const owlFace = part(6, owlAt(`${eye(-25)}${eye(25)}${line("M-53-118Q-30-138-4-119M53-118Q30-138 4-119", "#7C4626", 7)}
  <path fill="#F2A62E" d="M-12-82Q0-88 12-82Q8-66 0-58Q-8-66-12-82Z"/><path fill="#D57F18" d="M0-86Q8-85 12-82Q8-66 0-58Z"/>`));

/* ---- the flowers in bud, and the bee over them ---- */
const stem = (x, y, foot, lean) => `${line(`M${x + lean} ${foot}Q${x - lean} ${(y + foot) / 2} ${x} ${y}`, v("stem"), 7)}
  <path fill="${v("stem")}" d="M${x} ${foot - 14}q-10-30-42-30q6 27 42 30zM${x + 2} ${foot - 28}q8-28 36-31q-3 27-36 31z"/>`;
const bud = (x, y) => `<g transform="translate(${x} ${y}) scale(1.18)"><path fill="#C2477A" d="M0-30C14-20 20-4 14 8Q0 18-14 8C-20-4-14-20 0-30Z"/><path fill="#E8739F" d="M0-30C-14-20-20-4-14 8Q-7 12-2 12C-10-4-8-20 0-30Z"/>
  <path fill="${v("stem")}" d="M-17-2Q-10 4-6-5Q0 6 6-5Q10 4 17-2Q18 17 0 18Q-18 17-17-2Z"/></g>`;
const flowers = [[708, 410, 462, 8], [770, 384, 466, -9], [832, 390, 458, 7], [870, 428, 470, -6]];
const ring = (n, r, rx, ry, fill, turn) => Array.from({ length: n }, (_, i) => `<ellipse cy="${-r}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${i * 360 / n + turn})"/>`).join("");
const bloom = `<g transform="translate(770 378)">${ring(7, 29, 17, 27, "#E8739F", 0)}${ring(7, 23, 12, 20, "#FFA8C5", 25)}<circle r="21" fill="#F2A62E"/><circle cx="-3" cy="-3" r="16" fill="#FFD04A"/>
  <circle cx="-7" cy="-6" r="3" fill="#FFF4C2"/><circle cx="5" cy="-2" r="3" fill="#C9781A"/><circle cx="-3" cy="8" r="3" fill="#C9781A"/></g>`;
const beeAt = (body) => `<g transform="translate(790 268)">${body}</g>`;
const HULL = "M-78 0C-78-34-46-53 0-53C46-53 74-27 76 2C74 31 46 53 0 53C-46 53-78 34-78 0Z";
const beeBody = part(7, beeAt(`<path fill="#3B2A3A" d="M70-13L104 6L70 19Z"/><path fill="#FFC93C" d="${HULL}"/>
  <path fill="#3B2A3A" d="M-12-52Q5-55 19-50Q33 0 19 50Q5 55-12 52Q4 0-12-52ZM42-41Q55-34 64-24Q74 4 62 29Q53 39 42 43Q53 0 42-41Z"/>
  <path fill="#E99A1E" opacity=".75" d="M-72 17C-60 41-34 53 0 53C30 53 52 43 66 27C44 39 16 42-6 40C-36 38-58 31-72 17Z"/>${line("M-55-31Q-42-43-24-46", "#FFF4C2", 7)}
  ${line("M-52-43Q-62-72-82-72M-34-50Q-36-78-52-90", "#3B2A3A", 6)}<circle cx="-84" cy="-72" r="8" fill="#3B2A3A"/><circle cx="-54" cy="-91" r="8" fill="#3B2A3A"/>
  ${line("M-30 48l-6 13M2 53v13M32 46l6 13", "#3B2A3A", 6)}`));
const wing = (turn, x, y, rx, ry) => `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse cy="${-ry}" rx="${rx}" ry="${ry}" fill="#A9D3EE"/><ellipse cx="-3" cy="${-ry - 3}" rx="${rx - 6}" ry="${ry - 7}" fill="#EEF8FF"/>${line(`M0-8Q-5 ${-ry} 2 ${-ry * 1.6}`, "#A9D3EE", 3.5)}</g>`;
const beeWings = part(8, beeAt(`${wing(42, 18, -36, 24, 42)}${wing(2, -2, -40, 28, 47)}`));
const beeFace = part(9, `${line("M880 310C892 342 866 364 848 346C834 328 858 308 874 328C894 354 880 394 834 410", v("gold"), 7, ' stroke-dasharray="1 15"')}
  ${bloom}${beeAt(`<circle cx="-47" cy="-9" r="15" fill="#FFF7E2"/><circle cx="-49" cy="-8" r="10" fill="#1B2340"/><circle cx="-53" cy="-12" r="3.6" fill="#FFF7E2"/>
  ${line("M-66 17Q-50 33-31 20", "#3B2A3A", 5.5)}<ellipse cx="-27" cy="7" rx="9" ry="6" fill="#F07B6B" opacity=".75"/>`)}`);

export default function meadow() {
  const hills = "M0 262Q180 214 330 258Q450 208 510 236C550 258 570 282 610 282C650 282 682 248 740 230Q796 212 862 252Q1020 204 1200 250V500H0Z";
  const far = "M0 326Q170 282 380 322T760 318T1200 308V500H0Z";
  const grass = "M0 424Q260 394 560 418T1200 408V500H0Z";
  const tufts = [70, 180, 300, 380, 470, 644, 930, 1040, 1140].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${462 + (i % 3) * 8}l-8-20l7 11l2-23l4 23l7-13l-5 22z"/>`).join("");
  const dots = [[322, 446], [420, 470], [482, 438], [640, 478], [672, 436], [930, 452], [200, 450], [1064, 476]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${v(i % 2 ? "petal" : "gold")}"/><circle cx="${x}" cy="${y}" r="2" fill="${v("key-edge")}"/>`).join("");
  return { says: "A meadow just before sunrise.", body: `${sky(1200, 500, { sun: [-400, -400] })}
    ${/* By night this place is a dawn: once the sun is up, its third key, the stars are gone and the sky is the dusky blue and rose of early morning. By day the two colors are clear, and nothing shows. */""}<g class="fkw" data-n="3" style="transform:none"><rect width="1200" height="380" fill="${v("dawn")}"/><ellipse cx="510" cy="340" rx="640" ry="230" fill="${v("dawn2")}"/></g>
    <rect class="fkp-cools" width="1200" height="300" fill="#5C6FB4" fill-opacity=".2"/>
    <ellipse class="pf fkp-warms" cx="610" cy="250" rx="520" ry="260" fill="url(#fkp-glow)"/>
    <path fill="${v("mtnd")}" d="M0 250L120 168L224 232L320 190L420 246L520 262L610 300L700 262L822 182L920 240L1040 160L1200 236V500H0Z"/>
    ${shade()}${dawn}${half}${whole}
    <path fill="${v("mtn")}" d="${hills}"/><rect class="pf" y="236" width="1200" height="110" fill="url(#fkp-haze)" opacity=".5"/>
    ${pine(498, 262, .55)}${pine(520, 270, .4)}${pine(726, 262, .5)}${pine(748, 256, .72)}${pine(772, 262, .5)}${pine(196, 262, .8)}${pine(1010, 256, .9)}${pine(1040, 262, .6)}
    <path fill="${v("far")}" d="${far}"/>
    <g class="fkp-far">${tent(650, 312, .66)}</g>
    <path fill="${v("mid")}" d="M0 376Q240 336 520 368T1000 354T1200 362V500H0Z"/><path fill="${v("midd")}" opacity=".6" d="M0 396Q260 360 540 392T1000 378T1200 388V500H0Z"/>
    ${both(grass, "near", "ground")}
    <path fill="${v("neard")}" d="M0 482Q300 462 600 482T1200 470V500H0Z"/>
    <ellipse cx="325" cy="430" rx="62" ry="11" fill="${v("neard")}"/>
    ${tufts}${dots}
    ${flowers.map(([x, y, foot, lean]) => stem(x, y, foot, lean) + bud(x, y)).join("")}
    ${tree(325)}${branch}
    ${frog(562, 444, 1.65)}
    ${owlBody}${owlWings}${owlFace}${beeBody}${beeWings}${beeFace}${finish()}
    ${sparks([[360, 380], [500, 380], [560, 130], [640, 370], [700, 120], [880, 200], [860, 340], [520, 200], [330, 240], [740, 440]])}` };
}
