/* The windy hill, on a bright afternoon: a high green hilltop with a few
   pines and tall grass leaning with the wind, mountains far behind, and a
   big sky with long clouds. Each letter rides a kite on its own string,
   pegged in the grass. Lit, a kite takes its color, grows, gets tassels and
   bright bows, and glows like a lantern. The second time round a pinwheel
   opens under each. A rabbit sits in the grass. */
import { v, sky, pine, tent, label, shade, finish, sparks } from "../places.js";

/* The kite colors, light side and shaded side: red, blue-green, yellow. */
const INKS = [["#E8603F", "#BE3F2C"], ["#22A79A", "#167B74"], ["#F5B92E", "#D08E16"]];
const f = (n) => n.toFixed(1);

/* A diamond in two tones, lit from the left. */
const sail = (a, b, cls = "") => `<path${cls} fill="${a}" d="M0-56L48-9L0 58L-48-9Z"/><path${cls} fill="${b}" d="M0-56L48-9L0 58Z"/>`;
const bow = (x, y, a, fill, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path fill="${fill}" d="M0 0L-13-8V8ZM0 0L13-8V8Z"/><circle r="3.4" fill="${fill}"/></g>`;
const tail = (d) => `<path d="${d}" fill="none" stroke="${v("rope")}" stroke-width="2.6" stroke-linecap="round"/>`;

function kite(ch, i) {
  const [a, b] = INKS[i % 3], c = INKS[(i + 1) % 3][0], d = INKS[(i + 2) % 3][0];
  return `<g class="fkp-hang"><g class="fkp-sway">
    <circle class="fkp-on ff" cy="-4" r="72" fill="${v("glow")}"/><circle class="fkp-on pf" cy="-4" r="108" fill="url(#fkp-glow)"/>
    ${tail("M0 56C24 70 20 84 8 94S4 118 30 122")}
    ${bow(17, 74, 50, v("paperd"), .7)}${bow(9, 98, -58, v("paperd"), .7)}
    <path fill="${v("dot")}" d="M3-52L52-5L3 62L-45-5Z"/>${sail(v("paper"), v("paperd"))}
    <circle cy="-8" r="28.5" fill="${v("dot")}"/>
    <g class="fkp-on">
      <g transform="scale(1.09)">${sail(a, b)}
        <path fill="#FFE58A" opacity=".34" d="M0-43L35-9L0 43L-35-9Z"/></g>
      ${[-1, 1].map((s) => `<path fill="${c}" d="M${s * 49}-10l${s * 11} 17l${s * -13}-3Z"/><circle cx="${s * 51}" cy="-10" r="5" fill="#FFE58A"/>`).join("")}
      <circle cy="-61" r="5.5" fill="#FFE58A"/>
      ${bow(17, 76, 50, c, 1.15)}${bow(9, 99, -58, d, 1.2)}${bow(29, 121, 12, a, 1.3)}
    </g>
    ${label(ch, -8)}
    <circle class="fkp-ring" cy="0" r="68"/></g></g>`;
}

/* A pinwheel: the stick is always there, the wheel opens. */
function pinwheel(i, x, y) {
  const [a, b] = INKS[i % 3], c = INKS[(i + 1) % 3][0];
  return `<g class="fkp-b" data-at="${i}" transform="translate(${f(x)} ${y})">
    <path d="M0 0L-4 29" stroke="${v("post")}" stroke-width="5" stroke-linecap="round"/><circle r="4.5" fill="${v("post")}"/>
    <g class="fkp-head"><g transform="rotate(${14 + (i % 3) * 11})">${[0, 90, 180, 270].map((r, k) => `<g transform="rotate(${r})"><path fill="${k % 2 ? c : a}" d="M0 0L-2-27Q21-27 17-8Z"/><path fill="${k % 2 ? a : b}" opacity=".55" d="M0 0L17-8Q10-6 5-12Z"/></g>`).join("")}</g>
      <circle r="6" fill="#FFF7E2"/><circle r="3" fill="${v("key-edge")}"/></g></g>`;
}

/* A brown rabbit sitting up, its far ear bent by the wind. */
const rabbit = (x, y) => `<g class="fkp-pet" transform="translate(${f(x)} ${y}) scale(.95)">
  <ellipse cy="1" rx="34" ry="7" fill="${v("neard")}" opacity=".7"/>
  <g class="fkp-hop">
    <circle cx="-24" cy="-13" r="9" fill="#FFF7E2"/>
    <path fill="#9A6A48" d="M-9-48C-20-66-21-86-13-87S-1-68 0-50Z"/><path fill="#E99C94" d="M-8-54C-14-66-16-79-12-80S-5-68-4-55Z"/>
    <path fill="#B98660" d="M2-49C3-70 10-85 18-84C26-83 34-74 36-66C29-70 22-73 18-71C16-64 14-56 13-47Z"/><path fill="#E99C94" d="M6-53C8-68 12-78 17-78C18-77 16-70 11-56Z"/>
    <ellipse cx="-5" cy="-19" rx="23" ry="20" fill="#B98660"/><ellipse cx="6" cy="-17" rx="13" ry="15" fill="#F3E2C6"/>
    <ellipse cx="-15" cy="-13" rx="13" ry="13" fill="#9A6A48"/>
    <ellipse cx="-9" cy="-2" rx="14" ry="5.5" fill="#C99A72"/><ellipse cx="12" cy="-3" rx="7" ry="5" fill="#F3E2C6"/>
    <ellipse cx="4" cy="-42" rx="19" ry="16.5" fill="#B98660"/><ellipse cx="7" cy="-35" rx="11" ry="8" fill="#F3E2C6"/>
    <circle cx="-4" cy="-44" r="4.4" fill="#1B2340"/><circle cx="15" cy="-44" r="4.4" fill="#1B2340"/><circle cx="-5.4" cy="-45.6" r="1.5" fill="#FFF7E2"/><circle cx="13.6" cy="-45.6" r="1.5" fill="#FFF7E2"/>
    <rect class="fkp-lid" x="-9.5" y="-49.5" width="11" height="10" rx="4.5" fill="#B98660"/><rect class="fkp-lid" x="9.5" y="-49.5" width="11" height="10" rx="4.5" fill="#B98660"/>
    <path fill="#D9706A" d="M3-38h8l-4 4.5Z"/><path d="M7-34v3m-4 0q4 3 8 0" fill="none" stroke="#8A5A3C" stroke-width="1.6" stroke-linecap="round"/>
  </g></g>`;

/* A tuft of tall grass, every blade leaning to the right. */
const tuft = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M-12 2Q-10-18 8-30Q-4-16-3-2Q0-30 24-44Q8-24 7-2Q14-20 32-24Q18-14 16 2Z"/>`;
const wisp = (x, y, w, h) => `<path fill="${v("cloudd")}" d="M${x} ${y}q${w * .12} ${-h} ${w * .3} ${-h * .7}q${w * .14} ${-h * .9} ${w * .34} ${-h * .1}q${w * .2} ${-h * .3} ${w * .36} ${h * .8}z"/><path fill="${v("cloud")}" d="M${x + 6} ${y - 3}q${w * .12} ${-h * .9} ${w * .28} ${-h * .6}q${w * .14} ${-h * .9} ${w * .32} ${-h * .1}q${w * .16} ${-h * .2} ${w * .26} ${h * .4}q${-w * .4} ${-h * .1} ${-w * .86} ${h * .3}z"/>`;

export default function hill(letters) {
  const n = letters.length, size = n > 5 ? .9 : 1, gap = n > 5 ? 98 : n > 4 ? 114 : n > 3 ? 130 : 150;
  const at = letters.map((_, i) => {
    const x = 600 + (i - (n - 1) / 2) * gap, t = n > 1 ? i / (n - 1) : .5;
    return { x, y: Math.round(172 - (t - .5) * 66 + (i % 2 ? -18 : 14)), px: x - 30, py: 390 + (i % 2) * 7 };
  });
  const strings = at.map(({ x, y, px, py }) => `<path d="M${f(x)} ${y + 46 * size}Q${f(x - 4)} ${f((y + py) / 2 + 40)} ${f(px)} ${py - 8}" fill="none" stroke="${v("rope")}" stroke-width="2.4"/>
    <g transform="translate(${f(px)} ${py})"><ellipse cy="5" rx="11" ry="3.5" fill="${v("neard")}"/><path fill="${v("trunk")}" d="M-7-11L1-13L5 5H-1Z"/><path fill="${v("trunkd")}" d="M-2-12L1-13L5 5H2Z"/><circle cx="-2" cy="-7" r="3.6" fill="${v("rope")}"/></g>`).join("");
  const kites = letters.map((ch, i) => `<g class="fkp-h" data-at="${i}" transform="translate(${f(at[i].x)} ${at[i].y}) scale(${size})">${kite(ch, i)}</g>`).join("");
  const wheels = at.map(({ x }, i) => pinwheel(i, x + 10, 444 + (i % 2) * 6)).join("");
  const pools = at.map(({ x }) => `<ellipse class="pf fkp-warms" cx="${f(x)}" cy="444" rx="86" ry="30" fill="url(#fkp-glow)"/>`).join("");
  const k = n % 2 ? (n - 1) / 2 : n / 2 - 1, rx = (at[k].px + at[k + 1].px) / 2 - 2;
  const HILL = "M0 438C150 372 350 356 600 354S1040 372 1200 432V500H0Z";
  const grass = [[40, 440], [120, 412], [205, 392], [262, 420], [318, 436], [372, 372], [455, 366], [532, 368], [668, 364], [742, 372], [826, 378], [884, 430], [950, 388], [1032, 414], [1110, 428], [1170, 452]]
    .map(([x, y], i) => tuft(x, y, .6 + (i % 3) * .14, i % 2 ? v("neard") : v("midd"))).join("");
  const front = Array.from({ length: 27 }, (_, i) => tuft(i * 46 + (i % 3) * 9, 502, .78 + (i % 4) * .13, i % 3 ? v("neard") : v("pine"))).join("");
  return { says: "Kites fly on long strings over a windy green hill, with pine trees and tall grass. A rabbit sits in the grass. Far off are mountains and a camp.", body: `${sky(1200, 500, { sun: [214, 112] })}
    ${wisp(236, 52, 230, 24)}${wisp(700, 66, 320, 30)}${wisp(30, 214, 300, 26)}${wisp(878, 224, 290, 24)}${wisp(455, 262, 260, 18)}
    <path fill="${v("mtnd")}" d="M0 318L96 262L170 292L286 214L388 296L470 270L548 306L680 236L760 284L872 206L986 290L1082 248L1200 304V500H0Z"/>
    <path fill="${v("mtn")}" d="M286 214L388 296L330 290L300 262ZM872 206L986 290L924 284L890 252ZM680 236L760 284L716 280ZM96 262L170 292L126 290Z"/>
    <path fill="${v("cloud")}" d="M286 214l27 22l-13-3l-8 10l-9-11l-19 7ZM872 206l29 22l-14-3l-9 11l-9-12l-20 8Z"/>
    <rect class="pf" y="190" width="1200" height="160" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 334Q180 286 380 320T760 312T1200 318V500H0Z"/>
    ${pine(430, 324, .42)}${pine(452, 327, .56)}${pine(478, 325, .36)}${pine(912, 318, .5)}${pine(936, 321, .36)}
    <g class="fkp-far">${tent(792, 312, .7)}</g>
    <path fill="${v("mid")}" d="M0 368Q200 322 430 350T860 338T1200 352V500H0Z"/>
    <path class="ff" fill="${v("near")}" d="${HILL}"/><path class="pf" fill="url(#fkp-ground)" d="${HILL}"/>
    <path fill="${v("nearl")}" opacity=".55" d="M70 424C200 372 380 358 600 354C470 366 300 384 190 430Z"/>
    <path fill="${v("midd")}" opacity=".5" d="M330 500Q640 416 1200 450V500Z"/>
    ${pine(158, 424, 1.5)}${pine(268, 388, 1.65)}${pine(234, 398, 1.05)}${pine(930, 390, 1.55)}${pine(968, 402, 1.05)}${pine(1076, 420, 1.3)}
    ${grass}
    ${shade()}${pools}${strings}${rabbit(rx, 405)}${kites}${front}${wheels}${finish()}
    ${sparks([[350, 320], [440, 250], [520, 330], [610, 280], [690, 340], [770, 260], [860, 320], [400, 410], [730, 420], [560, 200]])}` };
}
