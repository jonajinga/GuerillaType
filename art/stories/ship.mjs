/* The picture book "I Saw a Ship A-Sailing" (plans/families.md, F4; approved by the owner,
   December 23, 2026), in the shape of art/stories/shape.mjs.

   One drawing that holds every part. Its root carries one value, the verses typed so far:

     data-verse  0  the sea, waiting
                 1  the ship, laden with pretty things
                 2  comfits in the cabin, apples in the hold, silk sails, gold masts
                 3  four-and-twenty white mice, with chains about their necks: count them
                 4  the captain, with a packet on his back, and the ship moves

   A part with the class s-a2 is there from verse 2 on, and one with s-u1 until verse 1. Silk
   and gold come over the plain sails and masts (s-p1), which go once they are covered. Every color is on the drawing's own root,
   and there is no id. */

const LIGHT = { sky: "#BFE0DA", sky2: "#D8ECDD", sun: "#FFF4D2", cloud: "#F1F7EC", sea1: "#4FA3A5", sea2: "#2F8089", sea3: "#1F636F", foam: "#E4F3EA", hull: "#B8432F", hulld: "#8E3024", cream: "#FFF1D0", creamd: "#EBD3A2", rose: "#E99A7E", rosed: "#CF7A61", gild: "#E2A52B", gildd: "#B47D18", navy: "#26304E", rope: "#26304E", navyl: "#3B4870", mouse: "#FFFDF6", moused: "#DCD5C6", ear: "#EFA79B", duck: "#F7C443", duckd: "#DB9F22", bill: "#E9752C", paper: "#C9996A", paperd: "#A87A4E", string: "#C8402F", apple: "#D2402E", leaf: "#4B8A4F", star: "rgba(255,244,210,0)", h2: "#7FB07F", h3: "#5B9467" };
const DARK = { sky: "#1B2747", sky2: "#26365C", sun: "#F6E7BC", cloud: "#2E4069", sea1: "#2A6678", sea2: "#1E5064", sea3: "#153B4D", foam: "#7FB3B8", hull: "#A33C2C", hulld: "#79291F", cream: "#F0DFB8", creamd: "#CDB585", rose: "#CE8068", rosed: "#A9614D", gild: "#DDA63A", gildd: "#A97A22", navy: "#0F1730", rope: "#8C9CC4", navyl: "#2C3A63", mouse: "#F3EEE2", moused: "#C4BCAC", ear: "#D9938A", duck: "#EDBB45", duckd: "#C38E24", bill: "#DA6E2B", paper: "#B98B5F", paperd: "#946A44", string: "#C8402F", apple: "#BF3B2C", leaf: "#3F7A46", star: "#F6E7BC", h2: "#2F5560", h3: "#264A50" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--s-${k}:${c}`).join(";");

const mouse = (x, y, s = 1, o = {}) => `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})">${o.body ? `<path fill="none" stroke="var(--ear)" stroke-width="5" stroke-linecap="round" d="M-18 62C-52 70-46 34-66 40"/><path fill="var(--mouse)" d="M-18 8C-34 30-32 70-14 74H22C36 66 32 28 20 8Z"/><path fill="var(--moused)" d="M-18 8C-34 30-32 70-14 74H0C-16 60-14 30-4 10Z"/>` : ""}<circle cx="-19" cy="-20" r="15" fill="var(--moused)"/><circle cx="-18" cy="-19" r="8" fill="var(--ear)"/><path fill="var(--mouse)" d="M-24-2C-24-20-10-26 4-24C20-22 38-6 42 4C40 14 22 22 4 22C-14 22-24 14-24-2Z"/><circle cx="8" cy="-24" r="16" fill="var(--mouse)"/><circle cx="9" cy="-23" r="9" fill="var(--ear)"/><circle cx="19" cy="-3" r="${o.eye || 4.4}" fill="var(--navy)"/><circle cx="42" cy="4" r="5.4" fill="var(--ear)"/><path d="M-20 14Q0 34 20 18" fill="none" stroke="var(--gild)" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 8.5"/></g>`;
const duck = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="var(--bill)" stroke-width="9" stroke-linecap="round" fill="none" d="M-12-10V6H8M22-10V6H42"/>
  <path fill="var(--duck)" d="M-92-86C-84-70-70-66-56-70C-30-78-6-84 6-104C16-122 14-136 16-152H72C76-128 78-112 74-88C70-40 44-8 4-8C-44-8-84-36-92-86Z"/><path fill="var(--duckd)" d="M-92-86C-84-36-44-8 4-8C30-8 50-22 62-44C30-22-30-20-56-44C-72-58-84-70-92-86Z"/><path fill="var(--duckd)" d="M-38-62C-14-74 18-66 30-44C14-26-22-28-38-62Z"/>
  <circle cx="44" cy="-158" r="35" fill="var(--duck)"/><path fill="var(--bill)" d="M70-172C86-172 104-164 112-154C100-148 84-148 72-150ZM72-150C84-146 94-144 100-140C92-132 78-134 68-140Z"/><circle cx="55" cy="-166" r="5.4" fill="var(--navy)"/>
  <path fill="var(--navy)" d="M6-182C2-206 20-222 48-222C76-222 92-204 86-186Z"/><path fill="var(--navyl)" d="M6-182C2-206 20-222 48-222C30-214 24-198 28-183Z"/><path fill="var(--gild)" d="M5-189H87L86-179H7Z"/><path fill="var(--navy)" d="M52-180H96C100-172 92-168 82-170Z"/>
  <path fill="none" stroke="var(--string)" stroke-width="5" stroke-linecap="round" d="M-18-92C6-100 40-96 74-104M-30-66C6-52 44-54 70-70"/><g transform="translate(6 12) rotate(-9 -42 -108)"><rect x="-80" y="-138" width="70" height="54" rx="4" fill="var(--paper)"/><path fill="var(--paperd)" d="M-80-98H-10V-88Q-10-84-14-84H-76Q-80-84-80-88Z"/><path stroke="var(--string)" stroke-width="5" d="M-45-138V-84M-80-114H-10"/><path stroke="var(--string)" stroke-width="5" fill="none" stroke-linecap="round" d="M-45-138C-66-160-70-140-45-138C-20-160-20-138-45-138"/></g></g>`;
const apple = (x, y, r = 15) => `<g transform="translate(${x} ${y}) scale(${r / 15})"><path fill="var(--apple)" d="M0-11C8-18 20-12 17 2C14 14 6 17 0 14C-6 17-14 14-17 2C-20-12-8-18 0-11Z"/><path stroke="var(--navy)" stroke-width="3" stroke-linecap="round" d="M0-10V-19"/><path fill="var(--leaf)" d="M1-16C6-24 13-23 16-20C12-14 6-13 1-16Z"/><path fill="var(--cream)" opacity=".6" d="M-12-4C-12-9-8-11-6-11C-9-8-9-4-10-1Z"/></g>`;
const waves = (y, a, c, off = 0) => { let d = `M${-1200 + off} ${y}`; for (let x = -1200 + off; x < 2400; x += a * 2) d += `Q${x + a} ${y - a * .36} ${x + a * 2} ${y}`; return `<path fill="var(--${c})" d="${d}V720H${-1200 + off}Z"/>`; };
const cloud = (x, y, s) => `<path fill="var(--cloud)" transform="translate(${x} ${y}) scale(${s})" d="M-90 24C-108 24-108-4-82-4C-80-34-38-44-22-20C-4-42 36-34 36-6C66-14 86 24 58 24Z"/>`;
const stars = [[90, 90], [250, 200], [330, 60], [470, 40], [880, 70], [960, 190], [1110, 60], [1060, 270], [160, 300], [1160, 170]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 3 : 5}" fill="var(--star)"/>`).join("");
/* The things the ship is laden with, on her deck. */
const chest = `<path fill="var(--paper)" d="M498 372H586V424H498Z"/><path fill="var(--paperd)" d="M498 402H586V424H498Z"/><path fill="var(--gild)" d="M494 374C494 346 512 338 542 338C572 338 590 346 590 374Z"/><path fill="var(--gildd)" d="M494 366H590V376H494Z"/><path fill="var(--cream)" d="M534 362H550V384H534Z"/>`;
const parcel = `<path fill="var(--h2)" d="M700 366H770V424H700Z"/><path fill="var(--h3)" d="M700 402H770V424H700Z"/><path stroke="var(--cream)" stroke-width="6" d="M735 366V424"/><path stroke="var(--cream)" stroke-width="6" stroke-linecap="round" fill="none" d="M735 364C708 344 706 366 735 364C764 344 764 366 735 364"/>`;
const vase = `<path fill="var(--navyl)" d="M622 352H658C654 366 656 372 666 384C676 400 670 424 660 430H620C610 424 604 400 614 384C624 372 626 366 622 352Z"/><path fill="none" stroke="var(--cream)" stroke-width="5" d="M610 398H670"/><path fill="var(--gild)" d="M617 345H663V355H617Z"/>`;
const roll = `<path fill="var(--rosed)" d="M788 382L846 360L854 396L796 420Z"/><path fill="var(--rose)" d="M788 382L846 360L849 374L791 396Z"/><circle cx="792" cy="401" r="19" fill="var(--rose)"/><path fill="none" stroke="var(--cream)" stroke-width="4" stroke-linecap="round" d="M792 401A5 5 0 1 1 798 396A11 11 0 1 1 782 401"/>`;
const comfit = (x, y, c, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${c})"/><path stroke="var(--cream)" stroke-width="3" stroke-linecap="round" d="M${x - r * .5} ${y + r * .45}L${x + r * .5} ${y - r * .45}"/>`;
/* Four-and-twenty: 8 at the rail, 4 on the cargo, 4 at the portholes,
   4 on the yards, 1 at the masthead, 1 on the forestay, and 2 on the
   bowsprit. */
const PORTS = [[512, 486], [744, 494], [800, 480], [854, 458]];
export const MICE = [
  ...[[510, 390], [563, 397], [616, 401], [669, 401], [722, 398], [775, 391], [828, 379], [880, 358]].map(([x, y], i) => [x, y, .62, { flip: i % 3 === 1 }]),
  [540, 322, .62], [640, 329, .62, { flip: 1 }], [742, 345, .62], [806, 342, .62, { flip: 1 }],
  ...PORTS.map(([x, y], i) => [x - 3, y + 3, .44, { eye: 5.4, flip: i === 2 }]),
  [520, 94, .62], [722, 94, .62, { flip: 1 }], [716, 150, .62], [820, 150, .62, { flip: 1 }],
  [592, 40, .62], [884, 226, .62, { flip: 1 }],
  [926, 330, .62, { flip: 1 }], [974, 303, .62],
];
const mice = (a, b) => MICE.slice(a, b).map((m, i) => `<g class="s-a3" style="--i:${a + i}">${mouse(...m)}</g>`).join("");

/* What the second verse makes new: silk over plain sails, gold over wooden masts. */
const MASTS = (a, b) => `<path stroke="var(--${a})" stroke-width="17" stroke-linecap="round" d="M596 62V420M768 134V410M880 372L992 314"/><path stroke="var(--${b})" stroke-width="6" stroke-linecap="round" d="M601 62V420M773 134V410"/>`;
const SAILS = (s, sd, r, rd) => `<path fill="var(--${r})" d="M694 168H850C876 214 878 280 856 330C806 312 742 312 690 330C712 276 712 218 694 168Z"/><path fill="var(--${rd})" d="M694 168H728C748 218 746 276 726 317C712 320 700 324 690 330C712 276 712 218 694 168Z"/><path fill="var(--${s})" d="M470 112H722C752 190 754 278 726 354C646 328 546 328 462 354C492 272 494 192 470 112Z"/><path fill="var(--${sd})" d="M470 112H516C540 194 536 270 510 341C494 344 478 348 462 354C492 272 494 192 470 112Z"/>`;
const YARDS = (c) => `<path stroke="var(--${c})" stroke-width="11" stroke-linecap="round" d="M456 112H736M680 168H862"/>`;

export const svg = `<svg class="s-pic" viewBox="0 5 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill="var(--sky)" d="M-1200-900H2400V1600H-1200Z"/><circle cx="216" cy="176" r="86" fill="var(--sun)"/>${stars}<path fill="var(--sky2)" d="M-1200 440Q-900 400-600 450T-200 440T200 430T700 420T1260 440T1800 430T2400 440V720H-1200Z"/>${cloud(1010, 180, 1.15)}${cloud(330, 330, .8)}${cloud(60, 380, .7)}
  ${waves(520, 60, "sea1", 0)}
  <g class="s-a1"><g transform="translate(20 6)"><g class="s-tilt">
   <path fill="none" stroke="var(--rope)" stroke-width="3" d="M596 70L770 140L985 318"/>
   <g class="s-p1">${MASTS("paper", "paperd")}</g><g class="s-a2">${MASTS("gild", "gildd")}</g>
   <path fill="var(--hull)" class="s-u3" d="M596 60C610 62 622 74 640 92L622 94L620 112C608 104 600 96 596 88Z"/><path fill="var(--hull)" class="s-a4" d="M596 60C622 44 640 64 682 44L668 62L684 80C644 96 626 76 596 88Z"/>
   <g class="s-p1">${SAILS("cloud", "cloud", "cloud", "cloud")}</g><g class="s-a2">${SAILS("cream", "creamd", "rose", "rosed")}</g>
   <g class="s-a2"><path fill="var(--rose)" d="M481 160H738C742 178 744 194 745 212H490C490 194 487 176 481 160Z"/><path fill="var(--rosed)" d="M481 160H528C532 178 533 194 532 212H490C490 194 487 176 481 160Z"/></g><path class="s-u1" fill="none" stroke="var(--sky2)" stroke-width="4" d="M516 112C540 194 536 270 510 341M728 168C748 218 746 276 726 317"/>
   <g class="s-p1">${YARDS("paperd")}</g><g class="s-a2">${YARDS("gildd")}</g>
   ${mice(16, 24)}${vase}${chest}${parcel}${roll}${mice(8, 12)}${mice(0, 8)}
   <path fill="var(--hull)" d="M330 332H478V410C590 428 760 424 850 392L930 356C926 470 876 580 774 614H452C372 588 334 470 330 332Z"/><path fill="var(--hulld)" d="M334 420C380 520 480 560 620 560C740 560 860 520 918 428C900 516 856 588 774 614H452C382 590 346 512 334 420Z"/>
   <path fill="var(--cream)" d="M330 332H478V410C590 428 760 424 850 392L930 356L928 378L852 414C760 446 590 450 462 430V354H331Z"/>
   ${PORTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="var(--gildd)"/><circle cx="${x}" cy="${y}" r="20" fill="var(--navy)"/>`).join("")}${mice(12, 16)}
   <rect x="558" y="462" width="146" height="76" rx="10" fill="var(--gildd)"/><g class="s-p1"><rect x="566" y="470" width="130" height="60" rx="5" fill="var(--navy)"/></g>
   <g class="s-a2"><rect x="566" y="470" width="130" height="60" rx="5" fill="var(--sun)"/>${[[584, 516], [608, 518], [632, 516], [656, 518], [679, 516], [596, 498], [620, 499], [644, 498], [667, 499]].map(([x, y]) => apple(x, y, 13)).join("")}</g><path class="s-u1" stroke="var(--gildd)" stroke-width="5" d="M566 500H696M609 470V530M653 470V530"/>
   <path fill="var(--gildd)" d="M352 374H444V456H376Q354 420 352 374Z"/><g class="s-p1"><path fill="var(--navy)" d="M361 382H436V448H381Q363 416 361 382Z"/></g>
   <g class="s-a2"><path fill="var(--sun)" d="M361 382H436V448H381Q363 416 361 382Z"/>${comfit(388, 438, "apple") + comfit(407, 438, "leaf") + comfit(425, 438, "rose") + comfit(397, 421, "gild") + comfit(416, 421, "navyl") + comfit(407, 404, "apple")}</g><path class="s-u1" stroke="var(--gildd)" stroke-width="5" d="M399 382V448"/>
   <g class="s-a4">${duck(400, 332, 1.02)}</g>
  </g></g></g>
  ${waves(566, 74, "sea2", -40)}<g class="s-a4"><path fill="var(--foam)" d="M770 584C840 576 872 546 906 520C900 540 908 546 930 540C924 556 944 560 968 556C948 584 850 596 770 584Z"/><path stroke="var(--foam)" stroke-width="7" stroke-linecap="round" fill="none" d="M432 590Q360 604 292 586M400 616Q320 632 226 610"/></g><g class="s-u3"><path stroke="var(--foam)" stroke-width="7" stroke-linecap="round" fill="none" d="M300 566Q330 550 366 564M900 552Q940 534 978 552"/></g><path stroke="var(--foam)" stroke-width="7" stroke-linecap="round" fill="none" d="M120 618Q150 604 184 616M1010 628Q1040 614 1076 626"/>${waves(640, 92, "sea3", -10)}<path fill="var(--sea3)" d="M-1200 700H2400V1600H-1200Z"/></svg>`.replaceAll("var(--", "var(--s-");

/* ---------- The style ---------- */
const S = ".s-pic", at = (...n) => `${S}:is(${n.map((x) => `[data-verse="${x}"]`).join()})`;
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([k, x]) => [k, x === DARK[k] ? x : `light-dark(${x},${DARK[k]})`])))}}}
${S}{display:block;width:100%;height:100%}
${at(0)} .s-a1,${at(0, 1)} .s-a2,${at(0, 1, 2)} .s-a3,${at(0, 1, 2, 3)} .s-a4,${at(2, 3, 4)} :is(.s-u1,.s-p1),${at(4)} .s-u3{opacity:0}
.s-tilt{transform-box:view-box;transform-origin:600px 480px;transform:rotate(-2deg)}${at(4)} .s-tilt{transform:rotate(-4deg)}
${S}.is-live :is(.s-a1,.s-a2,.s-a4,.s-u1,.s-u3){transition:opacity .5s}${S}.is-live .s-p1{transition:opacity 0s .5s}${S}.is-live .s-a3{transition:opacity .2s calc(var(--i)*45ms)}${S}.is-live .s-tilt{transition:transform 1.2s ease-in-out}`;

/* Where to look: `narrow` for a phone, `page` for a printed page and
   `front` for its cover, `cover` for the shelf. */
export const boxes = { wide: "0 5 1200 600", narrow: "300 -40 720 720", page: "250 -10 780 690", front: "260 -20 760 760", cover: "200 -32 880 660" };

/* ---------- The story ---------- */
const verse = (n, lines, say, look) => ({ lines, beats: [{ at: [lines.length - 1, lines[lines.length - 1].split(" ").length - 1], set: { verse: n }, say, look }] });
export const story = {
  id: "ship", title: "I Saw a Ship A-Sailing", from: { work: "The Real Mother Goose", year: 1916 }, ages: "All ages", grain: "verse",
  about: "A ship, four-and-twenty mice, and a duck.",
  wants: ["A ship is coming", "The ship needs her sails", "The ship needs her sailors", "The ship needs a captain", "The book is done"],
  start: { set: { verse: 0 }, look: "The sea, with low hills behind it and three clouds. There is no ship yet." },
  pages: [
    verse(1, ["I saw a ship a-sailing,", "A-sailing on the sea;", "And, oh! it was all laden", "With pretty things for thee!"],
      "A red ship comes, with a chest, a blue jar, a parcel, and a rolled carpet on her deck.",
      "A red ship on the sea, with plain sails and wooden masts. On her deck are a chest, a blue jar, a parcel, and a rolled carpet. Her windows are dark."),
    verse(2, ["There were comfits in the cabin,", "And apples in the hold;", "The sails were made of silk,", "And the masts were made of gold."],
      "The windows light up. There are sweets in the cabin and apples in the hold, and the sails turn to silk and the masts to gold.",
      "The red ship has striped silk sails and gold masts. Sweets are piled in the cabin window, and red apples in the hold. The chest, the jar, the parcel, and the carpet are on her deck."),
    verse(3, ["The four-and-twenty sailors", "That stood between the decks,", "Were four-and-twenty white mice", "With chains about their necks."],
      "Four-and-twenty white mice come aboard, each with a gold chain about its neck.",
      "Four-and-twenty white mice sail the ship: eight at the rail, four on the cargo, four at the portholes, four on the yards, two on the bowsprit, one on the rope, and one at the masthead. Each has a gold chain about its neck."),
    verse(4, ["The captain was a duck,", "With a packet on his back;", "And when the ship began to move,", "The captain said, \u201cQuack! Quack!\u201d"],
      "The captain comes, a yellow duck in a blue cap, with a packet on his back. The flag flies, and the ship begins to move.",
      "A yellow duck in a blue cap stands at the stern, with a packet tied on his back. The four-and-twenty mice are at their places, the flag flies, and white water curls at the bow."),
  ],
  cover: { verse: 4 },
};

/* A small picture for the last printed page: one of the crew. */
const spot = `<svg class="s-pic" viewBox="-104 -84 200 200" aria-hidden="true"><circle cx="-4" cy="16" r="96" fill="var(--s-sky)"/>${mouse(0, 0, 1, { body: 1 }).replaceAll("var(--", "var(--s-")}</svg>`;

export const scene = { css, svg, boxes, spot };
