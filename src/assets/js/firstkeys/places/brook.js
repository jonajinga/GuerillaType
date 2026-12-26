/* The brook, at noon in a wood: a clear brook runs across between mossy
   banks, and each letter lies on a flat stepping stone of a crossing from
   the near left bank to the far right one. A stone that is found lies in
   the sun, and a brass fish leaps beside it; the second time round a fern
   or marsh flowers open on the near bank. An otter keeps watch. */
import { v, sky, tree, pine, tent, label, shade, finish, sparks } from "../places.js";

/* A shape shown flat, and the same shape painted. */
const both = (d, flat, paint) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-${paint})" d="${d}"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"/>`;
const line = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${more}/>`;

/* One frond from its foot at 0: it rises and bends over to (dx, dy). */
function frond(dx, dy, c, w = 9) {
  const cx = dx * .2, cy = dy * 1.35;
  const leaves = [.22, .38, .54, .7, .84].map((t) => {
    const x = 2 * t * (1 - t) * cx + t * t * dx, y = 2 * t * (1 - t) * cy + t * t * dy;
    const a = Math.atan2(2 * (1 - t) * cy + 2 * t * (dy - cy), 2 * (1 - t) * cx + 2 * t * (dx - cx)) * 180 / Math.PI;
    const l = w * (1.25 - t * .7);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><ellipse rx="${(l * .45).toFixed(1)}" ry="${l.toFixed(1)}" cy="${(-l * .8).toFixed(1)}" transform="rotate(28)"/><ellipse rx="${(l * .45).toFixed(1)}" ry="${l.toFixed(1)}" cy="${(l * .8).toFixed(1)}" transform="rotate(-28)"/></g>`;
  }).join("");
  return `<g fill="${c}">${line(`M0 0Q${cx} ${cy} ${dx} ${dy}`, c, 3)}${leaves}</g>`;
}
const fern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${frond(-48, -30, v("leafd"))}${frond(46, -34, v("leafd"))}${frond(-22, -54, v("leaf"))}${frond(26, -50, v("leaf"))}${frond(2, -40, v("leafl"), 7)}</g>`;

/* A tall trunk deep in the wood. */
const bole = (x, w, o) => `<path fill="${v("trunkd")}" opacity="${o}" d="M${x - w * .7} 292Q${x - w / 2} 250 ${x - w * .4} 0H${x + w * .4}Q${x + w / 2} 250 ${x + w * .8} 292Z"/>`;
const leaves = (list) => list.map(([x, y, r, c]) => dot(x, y, r, c)).join("");

/* A blossom of five petals. */
const blossom = (x, y, s, c, eye) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="10" cy="-9" transform="rotate(${a})"/>`).join("")}<circle r="6" fill="${eye}"/></g>`;

/* The clump below a stone: its stalks are there from the start, and its head opens. */
function clump(i, x, y) {
  const ferny = i % 2 === 1;
  const c = i % 4 === 0 ? v("gold") : v("petal"), eye = i % 4 === 0 ? "#B0521F" : v("key");
  const foot = `<ellipse cy="22" rx="30" ry="7" fill="${v("neard")}"/>` +
    line("M-4 22Q-8 6-16-2M2 22V-4M6 22Q10 8 17 2", v("stem"), 4) +
    `<path fill="${v("stem")}" d="M-2 24c-10-14-24-12-30-4c10 8 20 8 30 4zM4 24c8-14 22-14 29-7c-8 9-19 11-29 7z"/>`;
  const tips = ferny
    ? line("M-16-2c-9-2-7-13 1-10M2-4c-9-5-3-17 6-11M17 2c9-2 8-13 0-10", v("leafl"), 4)
    : [[-16, -2], [2, -5], [17, 2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="${v("leafl")}"/>`).join("");
  const head = ferny
    ? `<g transform="translate(0 20)">${frond(-34, -26, "#86BE58", 8)}${frond(34, -28, "#86BE58", 8)}${frond(-12, -52, "#B9DC72", 9)}${frond(16, -46, "#B9DC72", 8)}</g>`
    : `${blossom(-18, -5, .95, c, eye)}${blossom(19, -1, .85, c, eye)}${blossom(2, -17, 1.25, c, eye)}`;
  return `<g class="fkp-b" data-at="${i}" transform="translate(${x} ${y})">${foot}${tips}<g class="fkp-head">${head}</g></g>`;
}

/* The top of a stepping stone: broad, flat, and a little uneven. */
const TOP = "M-50-3C-49-22-28-32-2-31C25-33 49-20 50-4C52 14 30 25 1 25C-27 27-51 15-50-3Z";
const SIDE = "M-50-3C-51 15-27 27 1 25C30 25 52 14 50-4L49 9C46 27 26 37 0 37C-27 38-47 27-49 10Z";

/* A brass fish in the middle of its leap, nose up and over. */
const fish = `<g transform="translate(20 -52) rotate(16)">
  <path fill="${v("key-edge")}" d="M-14 2L-30-9Q-24 2-29 13ZM-2-9Q4-19 12-9Z"/>
  <path fill="${v("key")}" d="M-17 3C-10-13 13-14 23 1C13 14-7 15-17 3Z"/>
  <path fill="#FFE58A" d="M-13 5C-3 13 11 12 20 4Q4 8-13 5Z"/>
  ${line("M7-7Q3 1 7 8", v("key-edge"), 2)}<circle cx="14" cy="-1" r="2.8" fill="#1B2340"/></g>`;

function stone(ch, i, x, y) {
  return `<g class="fkp-h" data-at="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
    <g transform="translate(0 6) scale(1 .6)"><circle class="fkp-on ff" r="68" fill="${v("glow")}"/><circle class="fkp-on pf" r="100" fill="url(#fkp-glow)"/></g>
    <g class="fkp-hang"><g transform="scale(.96)">
      <ellipse cy="27" rx="58" ry="17" fill="${v("waterd")}" opacity=".75"/>
      ${line("M-60 17Q-62 36-34 43M62 14Q64 34 36 43M-24 49Q0 54 22 49", v("waterl"), 3.5)}
      <path fill="${v("stoned")}" d="${SIDE}"/><path fill="#5F6E86" opacity=".3" d="${SIDE}"/><path fill="#1B2340" opacity=".18" d="M-49 10C-47 27-27 38 0 37C26 37 46 27 49 9L49 3C44 20 24 29 0 29C-27 30-45 21-50 4Z"/>
      <path fill="${v("stone")}" d="${TOP}"/>
      <path fill="#5F6E86" opacity=".3" d="${TOP}"/>
      <path fill="${v("stoned")}" d="M-44 6Q-30 22 0 21Q32 22 46 3Q44 20 24 23Q0 28-26 22Q-40 17-44 6Z" opacity=".7"/>
      ${line("M-39-10Q-33-21-20-24", "#FFF7E2", 4, ' opacity=".55"')}
      <ellipse cx="35" cy="9" rx="7" ry="3" fill="${v("waterl")}" opacity=".8"/>
      <g class="fkp-on">
        <path fill="#F8DC9C" d="${TOP}"/><path fill="#FFF0C4" d="M-45-6C-42-22-24-28-2-27C22-29 43-18 45-5Q20-16-6-13Q-30-12-45-6Z"/>
        ${line(TOP, "#FFE58A", 3.5)}
      </g>
      ${label(ch, -3, 25)}
      <g class="fkp-on">
        ${line("M-4-28Q2-68 30-66", "#FFF7E2", 3, ' stroke-dasharray="2 9"')}
        ${fish}
        ${line("M-14-31Q-12-43-20-47M-2-32V-42", "#FFF7E2", 4)}
        <circle cx="47" cy="-30" r="3.5" fill="#FFF7E2"/><circle cx="-24" cy="-35" r="3" fill="#FFF7E2"/>
      </g>
    </g></g>
    <g transform="translate(0 2) scale(1 .76)"><circle class="fkp-ring" r="66"/></g></g>`;
}

/* The otter, sitting on a rock at the water's edge. */
function otter(x, y) {
  const fur = "#9A6440", dark = "#73472D", pale = "#EBD3AC";
  const lid = (cx) => `<g class="fkp-lid"><rect x="${cx - 6}" y="-60" width="12" height="11" rx="5" fill="${fur}"/>${line(`M${cx - 4}-53q4 4 8 0`, "#1B2340", 2.2)}</g>`;
  return `<g class="fkp-pet" transform="translate(${x} ${y})">
    <ellipse cy="10" rx="50" ry="13" fill="${v("waterd")}" opacity=".7"/><path fill="${v("stoned")}" d="M-40 8Q-36-12 0-12T42 8Q20 18 0 17T-40 8Z"/><path fill="${v("stone")}" d="M-36 3Q-28-12 0-12T36 1Q10 6-36 3Z"/>
    <g class="fkp-hop">
      ${line("M-14-9Q-40-4-47-22", dark, 11)}
      <path fill="${fur}" d="M-21-6C-24-28-16-46 0-46S24-28 21-6Q0 2-21-6Z"/>
      <ellipse cy="-18" rx="11" ry="16" fill="${pale}"/>
      <ellipse cx="-15" cy="-5" rx="9" ry="5" fill="${dark}"/><ellipse cx="15" cy="-5" rx="9" ry="5" fill="${dark}"/>
      <ellipse cx="-8" cy="-26" rx="4.5" ry="8" transform="rotate(-35 -8 -26)" fill="${dark}"/><ellipse cx="8" cy="-26" rx="4.5" ry="8" transform="rotate(35 8 -26)" fill="${dark}"/>
      <circle cx="-18" cy="-66" r="7" fill="${fur}"/><circle cx="18" cy="-66" r="7" fill="${fur}"/><circle cx="-18" cy="-66" r="3" fill="${dark}"/><circle cx="18" cy="-66" r="3" fill="${dark}"/>
      <ellipse cy="-52" rx="24" ry="20" fill="${fur}"/>
      <ellipse cy="-43" rx="16" ry="10" fill="${pale}"/>
      <circle cx="-9" cy="-55" r="4" fill="#1B2340"/><circle cx="9" cy="-55" r="4" fill="#1B2340"/><circle cx="-10.3" cy="-56.5" r="1.4" fill="#FFF7E2"/><circle cx="7.7" cy="-56.5" r="1.4" fill="#FFF7E2"/>
      <ellipse cy="-47" rx="5.5" ry="4" fill="#1B2340"/>${line("M0-43v4M-6-39q3 3 6 0q3 3 6 0", "#1B2340", 1.8)}
      ${line("M-13-43l-15-3M-13-39l-14 3M13-43l15-3M13-39l14 3", "#FFF7E2", 1.4, ' opacity=".8"')}
      ${lid(-9)}${lid(9)}
    </g></g>`;
}

export default function brook(letters) {
  const n = letters.length, gap = Math.min(130, 500 / Math.max(1, n - 1)), rise = Math.min(26, 65 / Math.max(1, n - 1));
  const at = letters.map((_, i) => { const k = i - (n - 1) / 2; return [600 + k * gap, 357 - k * rise]; });
  /* The far stones are drawn first, so that nearer ones lie over them. */
  const stones = letters.map((ch, i) => stone(ch, i, ...at[i])).reverse().join("");
  const clumps = at.map(([x], i) => clump(i, +x.toFixed(1), 458 + (i % 3) * 2)).join("");

  const water = "M0 290Q200 278 380 294T700 286Q800 282 870 300T1200 288V470H0Z";
  const bank = "M0 402Q190 392 310 422Q420 448 600 438T900 436Q1050 418 1200 420V500H0Z";
  const beams = [[520, 40, 400, 110], [650, 60, 590, 150], [790, 40, 800, 100]].map(([x, w, to, wide]) => `<path class="pf" fill="${v("sun")}" opacity=".13" d="M${x} 0h${w}L${to + wide} 420H${to}Z"/>`).join("");

  return { says: "A clear brook runs through a wood at noon, with stepping stones across it. An otter sits at the water's edge. Far off, a camp.", body: `${sky(1200, 500, { sun: [668, 72] })}
    <path fill="${v("far")}" d="M0 120Q60 70 130 112Q190 66 270 118Q330 84 400 140Q450 108 510 160Q570 150 620 190Q690 176 730 146Q790 96 850 130Q920 76 1000 116Q1080 70 1200 108V320H0Z"/>
    <path fill="${v("mid")}" d="M0 210Q70 160 150 204Q230 164 320 214Q390 190 450 232Q540 208 610 248Q690 214 760 236Q850 176 930 212Q1030 158 1200 196V320H0Z"/>
    <rect class="pf" y="140" width="1200" height="160" fill="url(#fkp-haze)" opacity=".6"/>
    ${bole(60, 30, .75)}${bole(150, 18, .55)}${bole(356, 22, .65)}${bole(432, 12, .4)}${bole(520, 16, .45)}${bole(792, 20, .6)}${bole(862, 12, .4)}${bole(1064, 20, .6)}${bole(1140, 30, .75)}
    ${leaves([[0, 10, 92, "leafd"], [110, 0, 70, "leafd"], [180, 26, 46, "leaf"], [46, 66, 50, "leaf"], [356, -12, 66, "leafd"], [430, -26, 58, "leaf"], [316, 16, 34, "leaf"], [498, -30, 48, "leafd"], [830, -24, 62, "leaf"], [890, -6, 58, "leafd"], [1190, 14, 94, "leafd"], [1084, -4, 72, "leafd"], [1020, 22, 46, "leaf"], [1160, 72, 48, "leaf"], [392, 4, 22, "leafl"], [806, 14, 18, "leafl"], [62, 52, 22, "leafl"], [1140, 56, 24, "leafl"]])}
    ${beams}
    <g class="fkp-far">${tent(692, 244, .66)}</g>
    ${pine(642, 262, .62)}${pine(742, 258, .78)}${pine(766, 264, .55)}
    <path fill="${v("near")}" d="M0 272Q190 244 380 274T700 266Q800 258 880 278T1200 262V320H0Z"/>
    ${both(water, "water", "water")}
    <path fill="${v("neard")}" d="M0 272Q190 262 380 288T700 280Q800 274 878 300T1200 282V296Q1000 288 870 312Q790 290 700 294Q540 308 380 302Q190 282 0 298Z"/>
    ${[[50, 280, 26], [120, 279, 18], [296, 284, 22], [470, 297, 17], [610, 291, 24], [842, 290, 19], [916, 307, 30], [968, 302, 20], [1100, 293, 28]].map(([x, y, r]) => `<path fill="${v("leaf")}" d="M${x - r} ${y}a${r} ${r * .6} 0 01${r * 2} 0q${-r} ${r * .3} ${-r * 2} 0z"/><path fill="${v("leafl")}" d="M${x - r * .7} ${y - r * .25}q${r * .4}${-r * .4} ${r}${-r * .3}q${-r * .4} ${r * .1} ${-r} ${r * .3}z"/>`).join("")}
    <g transform="translate(470 282) rotate(-3)"><path fill="${v("trunk")}" d="M0-22H116Q128-11 116 3H0Z"/><path fill="${v("trunkd")}" d="M0-6H122Q120 0 116 3H0Z"/>${line("M22-15h30M66-12h24", v("trunkl"), 3)}<ellipse cy="-9.5" rx="9" ry="12.5" fill="${v("trunkl")}"/><ellipse cy="-9.5" rx="4" ry="6" fill="${v("trunk")}"/><path fill="${v("leaf")}" d="M34-22q12-12 28-4q14-6 22 4q-22 7-50 0z"/><path fill="${v("trunk")}" d="M92-20l10-18l7 3l-5 16z"/></g>
    ${line("M60 340q34-10 68 0M180 372q26-8 52 0M236 322q22-7 44 0M520 322q26-8 52 0M646 408q30-9 60 0M884 392q34-10 68 0M1010 340q28-8 56 0M1090 388q24-7 48 0M420 318q18-6 36 0", v("waterl"), 3.5, ' opacity=".85"')}
    ${fern(322, 284, .7)}${fern(866, 281, .65)}${fern(150, 278, .9)}${fern(1040, 276, .95)}
    ${otter(398, 305)}
    ${both(bank, "near", "ground")}
    <path fill="${v("leaf")}" d="M0 402Q190 392 310 422Q420 448 600 438T900 436Q1050 418 1200 420V430Q1050 430 900 447Q750 438 600 449Q420 460 306 434Q190 404 0 414Z"/>
    <path fill="${v("neard")}" d="M0 474Q300 458 600 478T1200 466V500H0Z"/>
    ${[[70, 406, 30], [220, 408, 22], [960, 430, 26], [1130, 421, 32]].map(([x, y, r]) => `<path fill="${v("leafl")}" d="M${x - r} ${y + 4}a${r} ${r * .55} 0 01${r * 2} 0z"/>`).join("")}
    ${[236, 964].map((x) => `<ellipse cx="${x}" cy="429" rx="44" ry="10" fill="${v("neard")}"/>`).join("")}
    ${tree(236)}${tree(964, 0, 1, true)}
    ${fern(178, 462, 1.35)}${fern(284, 480, .8)}${fern(920, 482, .85)}${fern(1030, 460, 1.3)}
    ${shade()}${stones}${clumps}${finish()}
    ${sparks([[360, 320], [440, 270], [520, 360], [590, 250], [660, 330], [730, 240], [800, 300], [870, 260], [400, 390], [690, 400]])}` };
}
