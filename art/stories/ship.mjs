/* The picture book "I Saw a Ship A-Sailing" (plans/families.md, F4).
   One picture in four parts, and each verse, typed, adds its own:
     1  the ship, laden with pretty things
     2  comfits in the cabin, apples in the hold, silk sails, gold masts
     3  four-and-twenty white mice, with chains about their necks: count them
     4  the captain, with a packet on his back, and the ship moves
   0 is the sea, waiting. */
export const P = `
:root{--sky:#BFE0DA;--sky2:#D8ECDD;--sun:#FFF4D2;--cloud:#F1F7EC;--sea1:#4FA3A5;--sea2:#2F8089;--sea3:#1F636F;--foam:#E4F3EA;--hull:#B8432F;--hulld:#8E3024;--cream:#FFF1D0;--creamd:#EBD3A2;--rose:#E99A7E;--rosed:#CF7A61;--gild:#E2A52B;--gildd:#B47D18;--navy:#26304E;--rope:#26304E;--navyl:#3B4870;--mouse:#FFFDF6;--moused:#DCD5C6;--ear:#EFA79B;--duck:#F7C443;--duckd:#DB9F22;--bill:#E9752C;--paper:#C9996A;--paperd:#A87A4E;--string:#C8402F;--apple:#D2402E;--leaf:#4B8A4F;--star:rgba(255,244,210,0);
--kt:#26304E;--h1:#A9CBA0;--h2:#7FB07F;--h3:#5B9467;--h4:#3F7753;--path:#F6E3B4;--roof:#B8432F;--wall:#FFF1D0}
:root[data-theme=dark]{--sky:#1B2747;--sky2:#26365C;--sun:#F6E7BC;--cloud:#2E4069;--sea1:#2A6678;--sea2:#1E5064;--sea3:#153B4D;--foam:#7FB3B8;--hull:#A33C2C;--hulld:#79291F;--cream:#F0DFB8;--creamd:#CDB585;--rose:#CE8068;--rosed:#A9614D;--gild:#DDA63A;--gildd:#A97A22;--navy:#0F1730;--rope:#8C9CC4;--navyl:#2C3A63;--mouse:#F3EEE2;--moused:#C4BCAC;--ear:#D9938A;--duck:#EDBB45;--duckd:#C38E24;--bill:#DA6E2B;--paper:#B98B5F;--paperd:#946A44;--apple:#BF3B2C;--leaf:#3F7A46;--star:#F6E7BC;
--kt:#E8ECEF;--h1:#3B5C6B;--h2:#2F5560;--h3:#264A50;--h4:#1C3A40;--path:#D9C492;--roof:#A33C2C;--wall:#E5D3A8}
.pic{display:block;width:100%;height:100%}.frame{border-radius:var(--r);overflow:hidden;background:var(--sky)}`;
export const mouse = (x, y, s = 1, o = {}) => `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})">${o.body ? `<path fill="none" stroke="var(--ear)" stroke-width="5" stroke-linecap="round" d="M-18 62C-52 70-46 34-66 40"/><path fill="var(--mouse)" d="M-18 8C-34 30-32 70-14 74H22C36 66 32 28 20 8Z"/><path fill="var(--moused)" d="M-18 8C-34 30-32 70-14 74H0C-16 60-14 30-4 10Z"/>` : ""}<circle cx="-19" cy="-20" r="15" fill="var(--moused)"/><circle cx="-18" cy="-19" r="8" fill="var(--ear)"/><path fill="var(--mouse)" d="M-24-2C-24-20-10-26 4-24C20-22 38-6 42 4C40 14 22 22 4 22C-14 22-24 14-24-2Z"/><circle cx="8" cy="-24" r="16" fill="var(--mouse)"/><circle cx="9" cy="-23" r="9" fill="var(--ear)"/><circle cx="19" cy="-3" r="${o.eye || 4.4}" fill="var(--navy)"/><circle cx="42" cy="4" r="5.4" fill="var(--ear)"/><path d="M-20 14Q0 34 20 18" fill="none" stroke="var(--gild)" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 8.5"/></g>`;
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
export function ship(n = 4, o = {}) {
  const sail = n > 1 ? ["cream", "creamd", "rose", "rosed"] : ["cloud", "cloud", "cloud", "cloud"], mast = n > 1 ? ["gild", "gildd"] : ["paper", "paperd"];
  const mice = (a, b) => n > 2 ? MICE.slice(a, b).map((m) => mouse(...m)).join("") : "";
  const alt = ["The sea, with no ship yet", "A ship at sea, laden with a chest, a jar, a parcel, and a rolled carpet", "The ship has silk sails and gold masts, sweets in the cabin, and apples in the hold", "Four-and-twenty white mice, with gold chains about their necks, sail the ship", "The captain, a duck with a packet on his back, and the ship under way"][n];
  return `<svg class="pic" data-art role="img" aria-label="${o.alt || alt}" viewBox="${o.box || "0 0 1200 700"}" preserveAspectRatio="${o.at || "xMidYMid"} ${o.fit || "meet"}">
  <path fill="var(--sky)" d="M-1200-900H2400V1600H-1200Z"/><circle cx="216" cy="176" r="86" fill="var(--sun)"/>${stars}<path fill="var(--sky2)" d="M-1200 440Q-900 400-600 450T-200 440T200 430T700 420T1260 440T1800 430T2400 440V720H-1200Z"/>${cloud(1010, 180, 1.15)}${cloud(330, 330, .8)}${cloud(60, 380, .7)}
  ${waves(520, 60, "sea1", 0)}
  ${n ? `<g transform="translate(20 6) rotate(${n > 3 ? -4 : -2} 600 480)">
   <path fill="none" stroke="var(--rope)" stroke-width="3" d="M596 70L770 140L985 318"/>
   <path stroke="var(--${mast[0]})" stroke-width="17" stroke-linecap="round" d="M596 62V420M768 134V410M880 372L992 314"/><path stroke="var(--${mast[1]})" stroke-width="6" stroke-linecap="round" d="M601 62V420M773 134V410"/>
   <path fill="var(--hull)" d="${n > 3 ? "M596 60C622 44 640 64 682 44L668 62L684 80C644 96 626 76 596 88Z" : "M596 60C610 62 622 74 640 92L622 94L620 112C608 104 600 96 596 88Z"}"/>
   <path fill="var(--${sail[2]})" d="M694 168H850C876 214 878 280 856 330C806 312 742 312 690 330C712 276 712 218 694 168Z"/><path fill="var(--${sail[3]})" d="M694 168H728C748 218 746 276 726 317C712 320 700 324 690 330C712 276 712 218 694 168Z"/>
   <path fill="var(--${sail[0]})" d="M470 112H722C752 190 754 278 726 354C646 328 546 328 462 354C492 272 494 192 470 112Z"/><path fill="var(--${sail[1]})" d="M470 112H516C540 194 536 270 510 341C494 344 478 348 462 354C492 272 494 192 470 112Z"/>
   ${n > 1 ? `<path fill="var(--rose)" d="M481 160H738C742 178 744 194 745 212H490C490 194 487 176 481 160Z"/><path fill="var(--rosed)" d="M481 160H528C532 178 533 194 532 212H490C490 194 487 176 481 160Z"/>` : `<path fill="none" stroke="var(--sky2)" stroke-width="4" d="M516 112C540 194 536 270 510 341M728 168C748 218 746 276 726 317"/>`}
   <path stroke="var(--${mast[1]})" stroke-width="11" stroke-linecap="round" d="M456 112H736M680 168H862"/>
   ${mice(16, 24)}${vase}${chest}${parcel}${roll}${mice(8, 12)}${mice(0, 8)}
   <path fill="var(--hull)" d="M330 332H478V410C590 428 760 424 850 392L930 356C926 470 876 580 774 614H452C372 588 334 470 330 332Z"/><path fill="var(--hulld)" d="M334 420C380 520 480 560 620 560C740 560 860 520 918 428C900 516 856 588 774 614H452C382 590 346 512 334 420Z"/>
   <path fill="var(--cream)" d="M330 332H478V410C590 428 760 424 850 392L930 356L928 378L852 414C760 446 590 450 462 430V354H331Z"/>
   ${PORTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="var(--gildd)"/><circle cx="${x}" cy="${y}" r="20" fill="var(--navy)"/>`).join("")}${mice(12, 16)}
   <rect x="558" y="462" width="146" height="76" rx="10" fill="var(--gildd)"/><rect x="566" y="470" width="130" height="60" rx="5" fill="var(--${n > 1 ? "sun" : "navy"})"/>
   ${n > 1 ? [[584, 516], [608, 518], [632, 516], [656, 518], [679, 516], [596, 498], [620, 499], [644, 498], [667, 499]].map(([x, y]) => apple(x, y, 13)).join("") : `<path stroke="var(--gildd)" stroke-width="5" d="M566 500H696M609 470V530M653 470V530"/>`}
   <path fill="var(--gildd)" d="M352 374H444V456H376Q354 420 352 374Z"/><path fill="var(--${n > 1 ? "sun" : "navy"})" d="M361 382H436V448H381Q363 416 361 382Z"/>
   ${n > 1 ? comfit(388, 438, "apple") + comfit(407, 438, "leaf") + comfit(425, 438, "rose") + comfit(397, 421, "gild") + comfit(416, 421, "navyl") + comfit(407, 404, "apple") : `<path stroke="var(--gildd)" stroke-width="5" d="M399 382V448"/>`}
   ${n > 3 ? duck(400, 332, 1.02) : ""}
  </g>` : ""}
  ${waves(566, 74, "sea2", -40)}${n > 3 ? `<path fill="var(--foam)" d="M770 584C840 576 872 546 906 520C900 540 908 546 930 540C924 556 944 560 968 556C948 584 850 596 770 584Z"/><path stroke="var(--foam)" stroke-width="7" stroke-linecap="round" fill="none" d="M432 590Q360 604 292 586M400 616Q320 632 226 610"/>` : `<path stroke="var(--foam)" stroke-width="7" stroke-linecap="round" fill="none" d="M300 566Q330 550 366 564M900 552Q940 534 978 552"/>`}<path stroke="var(--foam)" stroke-width="7" stroke-linecap="round" fill="none" d="M120 618Q150 604 184 616M1010 628Q1040 614 1076 626"/>${waves(640, 92, "sea3", -10)}<path fill="var(--sea3)" d="M-1200 700H2400V1600H-1200Z"/></svg>`;
}
