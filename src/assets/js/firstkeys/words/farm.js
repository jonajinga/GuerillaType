/* The farmyard, in the morning: a wooden fence across the middle distance, a
   little red barn behind it, straw on the ground, an empty nest in front, and
   a patch of mud. A small chick sits by the nest.
   hen: 1 her plump body and tail feathers; 2 her head with comb, wattle, and
        beak; 3 her wing, two legs, and eye.
   egg: 4 one egg in the nest; 5 a second beside it; 6 a third, and a shine on
        each.
   pig: 7 the round body and four short legs; 8 the head with ears and snout;
        9 the curly tail, eye, and a splash of mud. */
import { v, sky, pine, tent, flower, shade, finish, sparks } from "../places.js";

const both = (d, flat, paint) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-${paint})" d="${d}"/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (x, y, rx, ry, c, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
const part = (n, inner) => `<g class="fkw" data-n="${n}">${inner}</g>`;
/* A number from 0 to 1 that is the same every time, to scatter the straw. */
const rnd = (i) => Math.abs(Math.sin(i * 78.3 + 4.7) * 3917.31) % 1;

/* A few stalks of straw lying about a point. */
const straw = (x, y, k) => [0, 1, 2, 3].map((i) => {
  const a = (rnd(k * 7 + i) - .5) * 1.1, l = 11 + rnd(k + i * 3) * 10;
  const px = x + (i - 1.5) * 7, py = y + (rnd(k * 3 + i) - .5) * 9;
  return line(`M${(px - Math.cos(a) * l).toFixed(0)} ${(py - Math.sin(a) * l).toFixed(0)}L${(px + Math.cos(a) * l).toFixed(0)} ${(py + Math.sin(a) * l).toFixed(0)}`, i % 2 ? "#E9C35C" : "#C4973A", 3);
}).join("");

const fence = () => [318, 340].map((y) => `<rect y="${y}" width="1200" height="9" fill="${v("trunk")}"/><rect y="${y}" width="1200" height="4" fill="${v("trunkl")}"/>`).join("")
  + Array.from({ length: 19 }, (_, i) => { const x = 14 + i * 66; return `<path fill="${v("trunkl")}" d="M${x} 366V308l7-9l7 9v58z"/><path fill="${v("trunkd")}" d="M${x + 8} 366V300l6 8v58z"/>`; }).join("");

const barn = `<g transform="translate(688 318)">
  <path fill="${v("red")}" d="M-48 0V-56L-34-82L0-98L34-82L48-56V0Z"/><path fill="${v("redd")}" d="M16 0V-90L34-82L48-56V0Z"/>
  ${line("M-55-53L-37-85L0-103L37-85L55-53", v("paper"), 8)}
  <circle cy="-70" r="10" fill="${v("paper")}"/><circle cy="-70" r="6" fill="${v("capd")}"/>
  <path fill="${v("capd")}" d="M-19 0V-42H19V0Z"/>${line("M-19 0V-42H19V0M-19-42L19 0M19-42L-19 0", v("paper"), 3.5)}</g>`;

const mud = `<g transform="translate(-12 0)">${oval(798, 440, 120, 27, "#A77C55")}${oval(803, 443, 108, 21, "#855C3D")}
  ${oval(886, 463, 28, 8, "#855C3D")}${oval(703, 455, 15, 5, "#855C3D")}
  ${line("M722 447q22 8 46 5M832 456q20-1 34-8", "#C29A73", 4)}</g>`;

/* ---- the hen, about her feet; she looks to the right ---- */
const hen = (inner) => `<g transform="translate(418 442)">${inner}</g>`;
const henBody = `${oval(-4, 2, 66, 10, v("neard"), ' opacity=".5"')}
  <path fill="#B9712F" d="M-48-76C-78-90-98-118-92-146C-70-140-52-122-38-96Z"/>
  <path fill="#D9954A" d="M-52-64C-86-66-108-86-112-112C-86-116-62-100-44-84Z"/>
  <path fill="#E9B469" d="M-42-86C-58-110-62-136-48-156C-32-138-22-116-22-92Z"/>
  <path fill="#FBE7C2" d="M-66-82C-44-112-20-90 2-94C24-98 30-116 52-112C74-106 74-70 62-52C48-30 22-22-4-22C-44-22-68-48-66-82Z"/>
  <path fill="#E6BF85" d="M-64-66C-56-38-32-22-4-22C28-22 52-34 64-56C40-40 14-36-10-38C-34-40-52-50-64-66Z"/>
  ${line("M-52-86q14-13 30-6", "#FFF9EA", 7)}`;
const henHead = `<path fill="#FBE7C2" d="M8-88C22-108 16-132 22-148C30-174 68-176 76-150C82-132 70-122 70-108C72-92 66-78 56-68C42-84 24-92 8-88Z"/>
  <path fill="#E6BF85" d="M70-108C72-92 66-78 56-68C54-84 56-98 70-120Z"/>
  <path fill="#D93A2B" d="M24-160C14-176 24-190 37-180C36-198 58-200 57-183C70-192 82-176 68-160C52-170 38-170 24-160Z"/>
  ${oval(46, -176, 5, 7, "#EF6650")}
  <path fill="#D93A2B" d="M70-128C84-124 88-102 78-98C68-96 64-112 70-128Z"/>
  <path fill="#F6A823" d="M72-152L103-137L73-129Z"/><path fill="#D27E12" d="M73-138L103-137L73-129Z"/>`;
const leg = (x) => line(`M${x}-28V-3M${x - 13} 0L${x}-5L${x + 17} 0M${x}-5L${x + 4} 2`, "#E58F1A", 6);
const henRest = `${leg(-22)}${leg(16)}
  <path fill="#E2A85C" d="M-44-78C-20-100 28-92 36-70C28-48 0-38-26-46L-52-50L-38-58L-58-64L-42-70Z"/>
  <path fill="#C4843E" d="M36-70C28-48 0-38-26-46L-52-50L-38-58C-6-52 20-56 36-70Z"/>
  ${line("M-24-68Q-2-58 16-66M-30-80Q-6-70 12-78", "#FBE7C2", 4)}
  <circle cx="52" cy="-145" r="9" fill="#FFF7E2"/><circle cx="53" cy="-145" r="6.5" fill="#1B2340"/><circle cx="51" cy="-148" r="2.4" fill="#FFF7E2"/>`;

/* ---- the nest and its eggs ---- */
const nestBack = `${oval(600, 466, 106, 17, v("neard"), ' opacity=".55"')}${oval(600, 440, 98, 27, "#B7842C")}${oval(600, 440, 80, 17, "#8A5E1F")}`;
const nestFront = `<path fill="#D3A23C" d="M502 440C520 462 560 468 600 468S680 462 698 440C704 470 660 482 600 482S496 470 502 440Z"/>
  ${line("M498 444q28 22 70 22M520 458q40 20 94 12M590 476q56 2 94-22M640 462q34-6 60-24M512 468l-20 6M688 464l22 6", "#F2CD66", 4)}
  ${line("M510 456q34 18 66 20M566 466q42 8 82-6M622 478q40-4 66-20M502 438l-18-8M696 438l20-9", "#A9761F", 3.5)}`;
const EGG = "M0-44C18-44 32-14 32 8C32 30 18 42 0 42S-32 30-32 8C-32-14-18-44 0-44Z";
const egg = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(.86)"><path fill="#FFF5E1" d="${EGG}"/>
  <path fill="#E9CFA6" d="M14-35C25-24 32-8 32 8C32 30 18 42 0 42C-14 42-25 35-30 23C-18 32 4 33 15 20C24 8 22-16 14-35Z"/></g>`;
const shine = (x, y) => `<g transform="translate(${x} ${y})">${oval(-14, -10, 6.5, 13, "#FFFFFF", ' transform="rotate(28 -14 -10)"')}<circle cx="-20" cy="11" r="3.5" fill="#FFFFFF"/>
  <path fill="#FFE58A" stroke="#E2A52B" stroke-width="2" stroke-linejoin="round" d="M19-55L23-43L35-39L23-35L19-23L15-35L3-39L15-43Z"/></g>`;

/* ---- the pig, about its feet; it looks to the left ---- */
const pig = (inner) => `<g transform="translate(784 444)">${inner}</g>`;
const trotter = (x, c, y = 0) => `<path fill="${c}" d="M${x - 11}-36H${x + 11}V${y - 6}Q${x + 11} ${y} ${x + 5} ${y}H${x - 5}Q${x - 11} ${y} ${x - 11} ${y - 6}Z"/><path fill="#9C4B5C" d="M${x - 11} ${y - 8}H${x + 11}V${y - 6}Q${x + 11} ${y} ${x + 5} ${y}H${x - 5}Q${x - 11} ${y} ${x - 11} ${y - 6}Z"/>`;
const pigBody = `${trotter(-10, "#CE7183", -7)}${trotter(62, "#CE7183", -7)}
  ${oval(16, -68, 76, 54, "#F29BA6")}
  <path fill="#D97D8D" d="M-58-56C-48-28-20-14 16-14C58-14 90-40 92-70C78-44 50-32 16-32C-14-32-40-40-58-56Z"/>
  ${oval(26, -103, 36, 11, "#FFC3C6")}
  ${trotter(-30, "#EE93A0")}${trotter(46, "#EE93A0")}`;
const pigHead = `<path fill="#D97D8D" d="M-70-106C-86-122-86-142-78-150C-62-146-48-134-42-118Z"/>
  <circle cx="-42" cy="-82" r="45" fill="#F6A7B0"/>
  <path fill="#E28896" d="M-70-47C-54-34-24-36-8-55C0-66 4-80 2-90C-6-62-36-42-70-47Z"/>
  <path fill="#E28896" d="M-30-118C-22-140-4-150 12-146C14-128 6-108-10-100Z"/><path fill="#C4687A" d="M-20-118C-14-132-4-140 5-139C6-128 0-117-10-111Z"/>
  <path fill="#C4687A" d="M-69-113C-78-124-79-135-76-140C-68-137-60-130-56-121Z"/>
  ${oval(-61, -66, 29, 23, "#D97D8D")}${oval(-64, -70, 28, 22, "#FFBCC0")}
  ${oval(-73, -70, 5, 8.5, "#9C4B5C")}${oval(-54, -70, 5, 8.5, "#9C4B5C")}
  ${line("M-52-46q12 4 22-5", "#9C4B5C", 4)}`;
const blob = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#855C3D"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .35}" fill="#C29A73"/>`;
const pigRest = `${line("M88-76C106-70 116-92 103-99C90-104 88-84 102-84C112-85 114-96 112-104", "#E57F90", 7)}
  <circle cx="-55" cy="-100" r="9.5" fill="#FFF7E2"/><circle cx="-56" cy="-99" r="6.5" fill="#1B2340"/><circle cx="-58" cy="-102" r="2.4" fill="#FFF7E2"/>
  ${oval(-24, -76, 10, 7, "#F07F93", ' opacity=".8"')}
  <path fill="#855C3D" d="M-66 2C-54-16-40-6-30-20C-22-4-8-14-2-2C12-16 26-2 34-18C44-4 56-14 64 0C76-10 90-6 98 4C62 14-24 15-66 2Z"/>
  ${blob(-86, -14, 8)}${blob(-96, 4, 5)}${blob(90, -28, 7)}${blob(103, -8, 5)}${blob(30, -50, 9)}${blob(48, -62, 5)}`;

/* The pet: a small yellow chick. */
const chick = `<g class="fkp-pet" transform="translate(489 471)">${oval(0, 1, 24, 5, v("neard"), ' opacity=".6"')}<g class="fkp-hop">
  ${line("M-7-8V0M7-8V0M-11 1H-3M3 1H11", "#E58F1A", 3)}
  ${oval(0, -22, 22, 17, "#FFD23F")}<path fill="#EFAE22" d="M-21-19C-18-2 16-1 21-18C8-10-9-10-21-19Z"/>
  <circle cx="4" cy="-42" r="16" fill="#FFD23F"/>${line("M3-57q-2-8-8-9M5-57q2-7 8-7", "#EFAE22", 3)}
  <path fill="#EFAE22" d="M-17-28Q-2-32 6-20Q-6-12-17-28Z"/>
  <path fill="#F08A1D" d="M16-45L30-39L16-34Z"/>
  <circle cx="8" cy="-45" r="5" fill="#1B2340"/><circle cx="6.5" cy="-47" r="1.8" fill="#FFF7E2"/>
  <rect class="fkp-lid" x="2" y="-51" width="12" height="12" rx="5" fill="#FFD23F"/></g></g>`;

export default function farm() {
  const yard = "M0 372Q260 350 600 366T1200 360V500H0Z";
  const tufts = [70, 190, 318, 742, 905, 1015, 1128].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${480 + (i % 3) * 7}l-7-18l6 10l2-20l4 20l6-12l-5 20z"/>`).join("");
  const litter = [[140, 420], [262, 462], [330, 397], [356, 470], [498, 394], [545, 381], [672, 394], [738, 478], [878, 398], [952, 446], [1080, 414], [430, 484]].map(([x, y], i) => straw(x, y, i + 1)).join("");
  return { says: "A farmyard in the morning.", body: `${sky(1200, 500, { sun: [824, 92] })}
    <path fill="${v("mtnd")}" d="M0 290Q130 196 270 262Q390 180 520 256Q640 212 760 262Q890 176 1010 250Q1110 206 1200 240V500H0Z"/>
    <rect class="pf" y="160" width="1200" height="170" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 306Q200 244 410 290T820 280T1200 278V500H0Z"/>
    ${pine(318, 292, 1.1)}${pine(350, 298, .8)}${pine(596, 296, .9)}${pine(622, 290, .65)}${pine(774, 292, 1.05)}${pine(872, 288, .8)}${pine(130, 290, 1)}${pine(1070, 280, 1.1)}
    <g class="fkp-far">${tent(553, 288, .7)}</g>
    <path fill="${v("mid")}" d="M0 334Q260 300 520 322T1000 314T1200 320V500H0Z"/>
    ${barn}${fence()}
    ${both(yard, "near", "ground")}
    <path fill="${v("path")}" d="M236 430C250 386 420 374 600 378S966 388 976 434C982 482 790 494 600 492S226 480 236 430Z"/>
    ${[[322, 368], [492, 364], [715, 362], [880, 366], [130, 372], [1060, 368]].map(([x, y]) => `<path fill="${v("leaf")}" d="M${x - 24} ${y}q4-18 15-8q8-20 20 0q10-9 14 8z"/>`).join("")}
    ${flower(0, 262, 398, true)}${flower(1, 940, 392, true)}${flower(2, 1030, 424, true)}${flower(3, 200, 424, true)}
    ${mud}${litter}${tufts}
    ${shade()}
    ${hen(part(1, henBody) + part(2, henHead) + part(3, henRest))}
    ${nestBack}${part(4, egg(546, 424, -12))}${part(5, egg(600, 430, 0))}${part(6, egg(654, 424, 12))}
    ${nestFront}${part(6, shine(546, 424) + shine(600, 430) + shine(654, 424))}
    ${pig(part(7, pigBody) + part(8, pigHead) + part(9, pigRest))}
    ${chick}${finish()}
    ${sparks([[340, 300], [410, 236], [500, 340], [560, 270], [620, 330], [690, 250], [760, 290], [850, 320], [880, 250], [460, 380]])}` };
}
