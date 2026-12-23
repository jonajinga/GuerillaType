/* A Sad Salad: the picture (plans/stories-and-courses.md, P3). The words use the home row's nine
   letters, the semicolon and the space, and nothing else, so the picture carries the sense.

   One kitchen, whose root carries the state (art/stories/README.md):

     data-dad, data-lad, data-lass   out, in, up, run, oh, sad, glad
     data-bowl    out, table, head, glad, empty
     data-flag    out, hand, wave, slash, floor, top
     data-flask   out, hand, up, floor, stand
     data-sky     sun, cloud, flash, rain, bow
     data-cat     sit, run, hide, eat
     data-fete    0, 1     plates and a string of flags, at the end

   Flat shapes, no outlines, two tones for each thing, light from the window at the left. Dark is
   the same kitchen by lamplight. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--s-${n})`;
const LIGHT = { wall: "#F9E2B0", walld: "#F1D395", rail: "#FFF3D6", tile: "#F2EBDD", tile2: "#E2D3B8", floor: "#E3A074", floord: "#D48D61", sky: "#A9DBE4", storm: "#6E83A0", sun: "#FFF4D2", hill: "#8FBF7A", cloud: "#F7FAF3", cloudd: "#8495AF", wood: "#B87A47", woodd: "#955C31", woodl: "#D29A63", cloth: "#D6493A", clothd: "#B0362A", cream: "#FFF6E4", creamd: "#E6D6B6",
  teal: "#3E8E8C", teald: "#2C6C6D", green: "#7DB356", greend: "#548A45", greenl: "#B5D66F", red: "#D8432F", redd: "#AC2F20", gold: "#F2B632", goldd: "#CF8E1F", navy: "#26304E", blue: "#4A7FB8", blued: "#355F90", skin: "#A96F48", skind: "#8A5635", skin2: "#BC8056", hair: "#33231F", hairl: "#513A33", white: "#FFFDF6", glass: "rgba(196,232,238,.62)", glassl: "rgba(255,255,255,.85)", juice: "#F4A63A", cat: "#E9A04C", catd: "#C67F2F", lamp: "#F2B632", glow: "rgba(255,244,210,0)", bolt: "#FFE98A" };
const DARK = { wall: "#4A4068", walld: "#40375C", rail: "#6A5E8A", tile: "#5B5278", tile2: "#4C4468", floor: "#6E4B50", floord: "#5E3F46", sky: "#1D2A50", storm: "#141B36", sun: "#F6E7BC", hill: "#27505A", cloud: "#3E4E80", cloudd: "#2A365E", wood: "#96623C", woodd: "#74482B", woodl: "#AE7A4C", cloth: "#B53C30", clothd: "#8D2C23", cream: "#EADFC6", creamd: "#C4B694",
  teal: "#357C7D", teald: "#265B5E", green: "#6C9E4C", greend: "#48773C", greenl: "#9DBE5E", red: "#C93F2E", redd: "#962A1D", gold: "#E8B040", goldd: "#BC8323", navy: "#1A2344", blue: "#4274AB", blued: "#2E5580", skin: "#9A6340", skind: "#7A4A2D", skin2: "#AB724B", hair: "#1E1518", hairl: "#3D2C2D", white: "#F3EDDD", glass: "rgba(170,210,222,.42)", glassl: "rgba(255,255,255,.6)", juice: "#DE942F", cat: "#CF8B40", catd: "#A96B28", lamp: "#FFD977", glow: "rgba(255,226,150,.17)", bolt: "#FFEFA6" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--s-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
/* A joint: the outer group puts it in its place, the inner turns about nought. */
const joint = (x, y, cls, s) => g(`translate(${x} ${y})`, g("", s, cls));

/* ---------- The kitchen ---------- */
const WX = 338, WY = 104, WW = 190, WH = 196;
const WINDOW = `${p("woodl", `M${WX - 16} ${WY - 16}H${WX + WW + 16}V${WY + WH + 14}H${WX - 16}Z`)}<g clip-path="url(#~win)">${p("sky", `M${WX} ${WY}h${WW}v${WH}h${-WW}z`)}<g class="s-sun">${o("sun", WX + 128, WY + 58, 30)}</g><g class="s-bow" fill="none" stroke-width="9">${["red", "gold", "green", "blue"].map((c, i) => `<path stroke="${v(c)}" d="M${WX - 4 + i * 9} ${WY + 172}a${98 - i * 9} ${98 - i * 9} 0 0 1 ${196 - i * 18} 0"/>`).join("")}</g>
${p("storm", `M${WX} ${WY}h${WW}v${WH}h${-WW}z`, ' class="s-dim"')}${p("hill", `M${WX} ${WY + 156}q56-34 104-8t86-14v64h${-WW}z`)}
<g class="s-clouds">${p("cloudd", `M${WX - 20} ${WY + 64}q-4-34 34-32q14-30 52-20q34-24 58 6q42-10 46 24q36 0 30 26z`)}${p("cloudd", `M${WX + 40} ${WY + 90}q0-26 30-22q16-24 46-10q38-8 40 32z`, ' opacity=".8"')}</g>
<g class="s-rain">${l("cloud", 4, [[20, 90], [52, 106], [84, 92], [118, 108], [150, 94], [34, 136], [70, 146], [104, 138], [138, 148], [168, 136]].map(([x, y]) => `M${WX + x} ${WY + y}l-8 22`).join(""))}</g>
<g class="s-bolt">${p("white", `M${WX} ${WY}h${WW}v${WH}h${-WW}z`, ' opacity=".55"')}${p("bolt", `M${WX + 104} ${WY + 20}l-50 84h34l-26 70l74-98h-38l34-56z`)}</g></g>
${p("woodl", `M${WX + WW / 2 - 5} ${WY}h10v${WH}h-10zM${WX} ${WY + WH / 2 - 5}h${WW}v10h${-WW}z`)}${p("wood", `M${WX - 28} ${WY + WH + 8}h${WW + 56}v16h${-(WW + 56)}z`)}
${p("cloth", `M${WX - 22} ${WY - 22}h84q-6 74-52 118q-24-8-32-4z`)}${p("clothd", `M${WX + 28} ${WY - 22}h34q-6 74-52 118q18-54 18-118z`)}${p("cloth", `M${WX + WW + 22} ${WY - 22}h-84q6 74 52 118q24-8 32-4z`)}${p("clothd", `M${WX + WW + 22} ${WY - 22}h-28q0 60-4 114q24-6 32 0z`)}${l("woodd", 9, `M${WX - 36} ${WY - 24}h${WW + 72}`)}`;
const jar = (x, y, c, d, w = 34, h = 46) => `${p(c, `M${x} ${y}v${-h}q0-6 6-6h${w - 12}q6 0 6 6v${h}z`)}${p(d, `M${x + w * .66} ${y}v${-h - 6}h${w * .34 - 6}q6 0 6 6v${h}z`)}${p("creamd", `M${x - 2} ${y - h - 5}h${w + 4}v-9h${-w - 4}z`)}`;
const SHELF = `${p("wood", "M724 246H928V260H724Z")}${p("woodd", "M744 260h12v22h-12zM896 260h12v22h-12z")}${jar(738, 246, "teal", "teald")}${jar(782, 246, "gold", "goldd", 40, 58)}${p("cream", "M836 246c-14-2-20-18-14-32h52c6 14 0 30-14 32z")}${p("creamd", "M856 246c10-8 12-22 10-32h8c6 14 0 30-14 32z")}${l("cream", 7, "M874 220q18 0 12 16q-4 8-16 6")}${p("green", "M836 214q-8-26 8-40q12 14 6 40zM850 214q2-28 22-34q4 22-14 34z")}${jar(894, 246, "red", "redd", 28, 36)}
${p("wood", "M724 146H928V160H724Z")}${[[742, "blue", 30], [772, "gold", 24], [796, "red", 34], [830, "teal", 26]].map(([x, c, w]) => `${p(c, `M${x} 146v-${50 + w % 9}h${w - 4}v${50 + w % 9}z`)}${p("cream", `M${x + 5} 116h${w - 14}v6h${14 - w}z`)}`).join("")}${p("clay", "")}${p("goldd", "M880 146l-8-34h44l-8 34z")}${o("green", 894, 96, 20)}${o("greend", 912, 104, 12)}${o("green", 878, 104, 12)}`;
const tiles = Array.from({ length: 26 }, (_, i) => `M${-400 + i * 84 + (i % 2 ? 0 : 0)} 330h42v42h-42zM${-358 + i * 84} 372h42v42h-42zM${-400 + i * 84} 414h42v42h-42zM${-358 + i * 84} 456h42v42h-42z`).join("");
const boards = Array.from({ length: 24 }, (_, i) => `M${-520 + i * 110} 574l${-60 + i * 5} 160h10l${60 - i * 5}-160z`).join("");
const ROOM = `${p("wall", "M-1200-900H2600V600H-1200Z")}<path fill="${v("walld")}" d="${Array.from({ length: 30 }, (_, i) => `M${-1200 + i * 126}-900h46V330h-46z`).join("")}"/>
${p("tile", "M-1200 330H2600V574H-1200Z")}<path fill="${v("tile2")}" d="${tiles}"/>${p("rail", "M-1200 318H2600V334H-1200Z")}${p("creamd", "M-1200 552H2600V576H-1200Z")}
${p("floor", "M-1200 574H2600V1700H-1200Z")}<path fill="${v("floord")}" d="${boards}"/>`;
const SIDES = `<g>${p("teal", "M-60 180H204V622H-60Z")}${p("teald", "M170 180H204V622H170Z")}${p("teald", "M-60 356H204V364H-60Z")}${l("cream", 9, "M146 300v30M146 392v44")}${p("cream", "M8 214h96v110H8z")}${o("gold", 82, 240, 12)}${p("green", "M8 324v-26q30-24 56-6t40-4v36z")}${l("red", 5, "M34 300v-30m0 6l-11 10m11-10l11 10")}${o("red", 34, 262, 8)}</g>
<g>${p("cream", "M1056 376H1330V622H1056Z")}${p("creamd", "M1296 376H1330V622H1296Z")}${p("woodl", "M1040 356H1346V380H1040Z")}${p("navy", "M1084 430H1270V566H1084Z")}${p("gold", "M1100 520q12-40 26-10q10-46 28-10q14-36 28 0q16-30 26 8q14-26 24 12v34H1100z", ' opacity=".85"')}${l("wood", 9, "M1100 410h154")}${p("red", "M1100 356v-46h118v46z")}${p("redd", "M1190 356v-46h28v46z")}${l("redd", 9, "M1090 322h-20M1228 322h20M1140 302h36")}
${l("woodd", 7, "M1060 150H1290")}${[[1090, "teal", 26], [1158, "goldd", 32], [1236, "blued", 24]].map(([x, c, r]) => `${l(c, 7, `M${x} 152v36`)}${o(c, x, 188 + r, r)}`).join("")}</g>`;
const LAMP = g("translate(0-26)", `${l("navy", 5, "M630-400V56")}${p("glow", "M560 96L380 470H880L700 96Z")}${p("teal", "M566 100C572 66 602 52 630 52C658 52 688 66 694 100Z")}${p("teald", "M660 60q28 12 34 40h-26q-2-24-8-40z")}${o("lamp", 630, 102, 15)}`);
const TABLE = `${p("woodd", "M446 470H476L468 650H446ZM784 470H814L816 650H792Z")}${p("wood", "M414 446H846V476H414Z")}${p("cream", "M430 442H830V454L818 500L796 470L774 500L752 470L730 500L708 470L686 500L664 470L642 500L620 470L598 500L576 470L554 500L532 470L510 500L488 470L466 500L444 470Z")}<path fill="${v("cloth")}" d="${Array.from({ length: 9 }, (_, i) => `M${444 + i * 44} 442h16v14h-16z`).join("")}"/>${p("woodl", "M408 434H852Q856 446 846 448H414Q404 446 408 434Z")}`;

/* ---------- People ---------- */
/* A face about nought: the parts a mood shows and hides. */
const face = (r, cheek = "red") => `${o("navy", -r * .36, -r * .08, r * .115, ' class="s-eye"')}${o("navy", r * .36, -r * .08, r * .115, ' class="s-eye"')}${l("navy", r * .1, `M${r1(-r * .52)} ${r1(-r * .02)}q${r1(r * .16)} ${r1(-r * .24)} ${r1(r * .32)} 0M${r1(r * .2)} ${r1(-r * .02)}q${r1(r * .16)} ${r1(-r * .24)} ${r1(r * .32)} 0`, ' class="s-joy"')}
${o(cheek, -r * .56, r * .24, r * .16, ' opacity=".28"')}${o(cheek, r * .56, r * .24, r * .16, ' opacity=".28"')}
${l("hair", r * .1, `M${r1(-r * .58)} ${r1(-r * .4)}q${r1(r * .2)} ${r1(-r * .14)} ${r1(r * .4)} 0M${r1(r * .18)} ${r1(-r * .4)}q${r1(r * .2)} ${r1(-r * .14)} ${r1(r * .4)} 0`, ' class="s-brow"')}${l("hair", r * .1, `M${r1(-r * .6)} ${r1(-r * .28)}l${r1(r * .36)} ${r1(-r * .18)}M${r1(r * .6)} ${r1(-r * .28)}l${r1(-r * .36)} ${r1(-r * .18)}`, ' class="s-woe"')}
${l("navy", r * .1, `M${r1(-r * .24)} ${r1(r * .4)}q${r1(r * .24)} ${r1(r * .2)} ${r1(r * .48)} 0`, ' class="s-m-in"')}${p("navy", `M${r1(-r * .36)} ${r1(r * .34)}h${r1(r * .72)}q${r1(-r * .06)} ${r1(r * .42)} ${r1(-r * .36)} ${r1(r * .42)}t${r1(-r * .36)} ${r1(-r * .42)}z`, ' class="s-m-glad"')}${p("red", `M${r1(-r * .2)} ${r1(r * .66)}q${r1(r * .2)} ${r1(-r * .16)} ${r1(r * .4)} 0q${r1(-r * .2)} ${r1(r * .16)} ${r1(-r * .4)} 0z`, ' class="s-m-glad"')}<ellipse class="s-m-oh" cx="0" cy="${r1(r * .52)}" rx="${r1(r * .17)}" ry="${r1(r * .22)}" fill="${v("navy")}"/>${l("navy", r * .1, `M${r1(-r * .24)} ${r1(r * .56)}q${r1(r * .24)} ${r1(-r * .24)} ${r1(r * .48)} 0`, ' class="s-m-sad"')}${p("blue", `M${r1(r * .36)} ${r1(r * .1)}q${r1(r * .17)} ${r1(r * .26)} 0 ${r1(r * .34)}q${r1(-r * .17)} ${r1(-r * .08)} 0 ${r1(-r * .34)}z`, ' class="s-tear"')}`;
/* An arm hangs from its shoulder; the sleeve is the shirt's. */
const arm = (cls, x, y, len, w, skin, sleeve) => joint(x, y, cls, `${l(skin, w, `M0 0V${len}`)}${o(skin, 0, len + w * .2, w * .72)}${l(sleeve, w * 1.28, `M0 0V${r1(len * .42)}`)}`);

const DAD = g("translate(630 40)", g("", `${p("navy", "M-84 640q0-20 30-20q34 0 36 20zM18 640q2-20 36-20q30 0 30 20z")}${arm("s-arml", -74, 330, 104, 30, "skin", "blue")}${p("blue", "M-92 622V348C-92 300-58 286 0 286C58 286 92 300 92 348V622Z")}${p("blued", "M58 296C82 306 92 322 92 348V622H56C70 540 70 400 58 296Z")}${p("cream", "M-54 330H54L66 606H-66Z")}${p("creamd", "M38 330H54L66 606H44Z")}${l("cream", 9, "M-48 334L-34 288M48 334L34 288")}${p("red", "M0 396c-10-16-34-6-24 14c6 10 16 16 24 24c8-8 18-14 24-24c10-20-14-30-24-14z")}
${p("skind", "M-22 262H22V296Q0 314-22 296Z")}${joint(0, 268, "s-head", g("translate(0-62)", `${o("skin", -62, 4, 13)}${o("skind", 62, 4, 13)}${p("skin", "M-62-14C-62-58-34-76 0-76C34-76 62-58 62-14C62 38 34 66 0 66C-34 66-62 38-62-14Z")}${p("skind", "M36-66C54-54 62-38 62-14C62 38 34 66 0 66C-8 66-16 64-24 60C30 56 56 10 36-66Z", ' opacity=".55"')}
${p("hair", "M-66-8C-76-62-40-98 6-94C52-94 76-58 66-8C60-30 52-44 38-50C10-40-26-42-44-52C-56-42-62-28-66-8Z")}${p("hairl", "M-58-40C-50-78-16-90 14-86C-14-78-40-66-58-40Z")}${g("translate(0-4)", face(60))}${p("skind", "M-9 4Q0-6 9 4Q12 16 0 17Q-12 16-9 4Z")}${p("hair", "M0 20C10 12 32 14 42 30C30 34 12 34 0 28C-12 34-30 34-42 30C-32 14-10 12 0 20Z")}`))}
${arm("s-armr", 74, 330, 104, 30, "skin", "blue")}`, "s-dad"));
const legs = (sk, boot) => `<g class="s-legs">${joint(-18, 0, "s-legl", `${l(sk, 20, "M0 0V68")}${p(boot, "M-13 58H12V84H-24Q-24 68-13 66Z")}`)}${joint(18, 0, "s-legr", `${l(sk, 20, "M0 0V68")}${p(boot, "M-13 58H12V84H-24Q-24 68-13 66Z")}`)}</g>`;
const LAD = g("translate(420 566)", g("", g("", `${legs("skin2", "red")}${arm("s-arml", -38, -108, 58, 20, "skin2", "gold")}${p("gold", "M-46 6V-86C-46-116-30-126 0-126C30-126 46-116 46-86V6Z")}${p("goldd", "M28-120C40-114 46-104 46-86V6H26C34-40 34-86 28-120Z")}${p("cream", "M-46-84H46V-70H-46ZM-46-52H46V-38H-46Z")}${p("blued", "M-48-12H48V26H4L0 10L-4 26H-48Z")}
${joint(0, -128, "s-head", g("translate(0-46)", `${o("skin2", -48, 4, 10)}${o("skin2", 48, 4, 10)}${o("skin2", 0, 0, 48)}${p("skind", "M28-39A48 48 0 0 1-20 44C24 40 46 8 28-39Z", ' opacity=".26"')}${[[-40, -22, 17], [-28, -40, 18], [-8, -50, 19], [14, -50, 19], [33, -38, 18], [44, -20, 15], [2, -34, 16]].map(([x, y, r]) => o("hair", x, y, r)).join("")}${o("hairl", -24, -46, 8)}${o("hairl", -4, -56, 7)}${g("translate(0 4)", face(46))}${o("skind", 0, 12, 5)}`))}${arm("s-armr", 38, -108, 58, 20, "skin2", "gold")}`, "s-hop"), "s-lad"));
const puff = (x) => `${o("hair", x, -34, 24)}${o("hairl", x - 5, -42, 9)}${o("gold", x * .8, -24, 6)}`;
const LASS = g("translate(846 566)", g("", g("", `${legs("skin", "teal")}${arm("s-armr", 34, -104, 56, 19, "skin", "red")}${p("red", "M-36-96C-36-116-24-124 0-124C24-124 36-116 36-96L58 22H-58Z")}${p("redd", "M22-120C32-114 36-106 36-96L58 22H26C34-30 32-80 22-120Z")}${p("cream", "M-22-122Q0-100 22-122L16-128H-16Z")}${[[-30, -4], [-8, -30], [14, 2], [-4, -66]].map(([x, y]) => o("cream", x, y, 5)).join("")}
${joint(0, -126, "s-head", g("translate(0-44)", `${puff(-44)}${puff(44)}${o("skin", -45, 6, 9)}${o("skin", 45, 6, 9)}${o("skin", 0, 0, 46)}${p("skind", "M27-37A46 46 0 0 1-19 42C23 38 44 8 27-37Z", ' opacity=".26"')}${p("hair", "M-46 0C-52-34-30-54 0-54C30-54 52-34 46 0C38-22 22-32 2-34C-18-32-38-22-46 0Z")}${l("hairl", 5, "M0-52V-36")}${g("translate(0 4)", face(44))}${o("skind", 0, 12, 4.6)}`))}${arm("s-arml", -34, -104, 56, 19, "skin", "red")}`, "s-hop"), "s-lass"));
const CAT = g("translate(640 640)", g("", `<g class="s-tail">${l("cat", 15, "M50-22C88-18 96-56 78-72")}</g>${p("cat", "M-38 0C-48-40-20-66 8-62C44-60 62-34 58 0Z")}${p("catd", "M20-60C48-54 62-32 58 0H36C46-20 40-46 20-60ZM-4-62l14 0l-4 18zM-26-54l12-6l0 18z")}${joint(-20, -58, "s-head", `${p("cat", "M-34-10L-36-48L-14-32H14L36-48L34-10C36 14 18 26 0 26C-18 26-36 14-34-10Z")}${p("catd", "M-8-32H8L0-16ZM-30-38l12 9l-12 8zM30-38l-12 9l12 8z")}${o("navy", -13, -4, 4.6)}${o("navy", 13, -4, 4.6)}${p("red", "M-5 5H5L0 11Z")}${l("navy", 3, "M0 11Q-5 17-10 13M0 11Q5 17 10 13")}${l("cream", 2.4, "M-20 8l-20-4M-20 12l-20 4M20 8l20-4M20 12l20 4")}`)}`, "s-cat"));

/* ---------- Things ---------- */
const leaf = (x, y, s, a, c = "green") => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="${v(c)}" d="M0 30C-10 26-14 18-26 16C-24 6-34 2-30-8C-22-14-26-24-14-28C-6-24-2-34 8-30C14-26 26-28 28-16C24-8 34 0 26 8C16 12 14 24 0 30Z"/>`;
const tomato = (x, y, r) => `${o("red", x, y, r)}${p("cream", `M${x - r * .6} ${y - r * .1}q0-${r1(r * .5)} ${r1(r * .5)}-${r1(r * .5)}q-${r1(r * .3)} ${r1(r * .3)}-${r1(r * .5)} ${r1(r * .5)}z`, ' opacity=".7"')}`;
const slice = (x, y, r) => `${o("greend", x, y, r)}${o("greenl", x, y, r - 3.5)}${o("green", x - r * .3, y, 2)}${o("green", x + r * .3, y - 2, 2)}${o("green", x, y + r * .35, 2)}`;
const GREENS = `${leaf(-62, -92, 1.25, -30, "greend")}${leaf(66, -94, 1.2, 40, "greend")}${leaf(-30, -108, 1.35, -8)}${leaf(34, -108, 1.3, 20)}${leaf(2, -120, 1.2, 80, "greenl")}${leaf(-84, -76, .8, -60)}${leaf(86, -78, .8, 60)}${tomato(-48, -80, 17)}${slice(12, -86, 17)}${tomato(58, -78, 15)}${slice(-14, -122, 13)}${tomato(26, -126, 13)}`;
/* The bowl stands on nought. */
const BOWL = `<g class="s-greens">${GREENS}</g>${p("cream", "M-104-76H104C104-26 66 0 34 0H-34C-66 0-104-26-104-76Z")}${p("creamd", "M62-76H104C104-26 66 0 34 0H6C46-10 66-40 62-76Z")}${p("teal", "M-99-52H99C96-44 92-36 87-30H-87C-92-36-96-44-99-52Z")}${p("cream", "M-60-34l10-12l10 12zM-22-34l10-12l10 12zM16-34l10-12l10 12zM54-34l10-12l10 12z")}
<g class="s-smile">${o("navy", -26, -26, 0)}${o("white", -32, -106, 16)}${o("white", 32, -106, 16)}${o("navy", -29, -104, 7.5)}${o("navy", 35, -104, 7.5)}${l("red", 10, "M-34-82Q0-50 34-82")}</g>`;
const FLAG = `${l("woodd", 8, "M0 52V-86")}${o("gold", 0, -90, 7)}<g class="s-cloth">${p("red", "M4-84C26-96 44-70 80-82L70-58L80-34C44-24 26-48 4-36Z")}${p("redd", "M44-76C56-74 66-77 80-82L70-58L80-34C66-30 54-32 44-36Z")}${o("gold", 32, -60, 9)}</g>`;
const FLASK = `${p("glass", "M-11-52V-26C-13-10-36 4-34 22C-32 38-18 42 0 42C18 42 32 38 34 22C36 4 13-10 11-26V-52Z")}<g class="s-juice">${p("juice", "M-27 10C-10 4 8 16 27 9C32 26 20 36 0 36C-20 36-32 26-27 10Z")}</g>${p("glassl", "M-15-58H15V-50H-15Z")}${l("glassl", 5, "M-22 10C-20 2-12-6-8-16")}`;
const SCATTER = `<g class="s-mess">${leaf(552, 428, .8, 20)}${leaf(716, 426, .7, 70, "greenl")}${tomato(590, 424, 12)}${slice(680, 424, 12)}${leaf(500, 622, .9, -20)}${leaf(764, 628, .8, 50, "greend")}${tomato(560, 650, 12)}${slice(722, 654, 13)}${leaf(890, 660, .7, 10, "greenl")}</g>`;
const HAT = `<g class="s-hat">${p("cream", "M-86 0C-86-50-54-76-26-76H26C54-76 86-50 86 0Z")}${p("creamd", "M26-76C54-76 86-50 86 0H48C56-30 46-60 26-76Z")}${p("teal", "M-82-24C-80-32-77-39-73-45H73C77-39 80-32 82-24Z")}${leaf(-70, 14, .95, 170)}${leaf(68, 16, .9, 200, "greenl")}${leaf(-34, 4, .7, 150, "greend")}${leaf(34, 2, .7, 190)}${tomato(4, 6, 13)}${leaf(-92, 46, .6, 100)}</g>`;
const plate = (x) => g(`translate(${x} 440)`, `<ellipse rx="44" ry="8" fill="${v("white")}"/>${leaf(-10, -14, .6, 10)}${leaf(12, -13, .55, 60, "greenl")}${tomato(2, -14, 9)}`);
const FETE = `<g class="s-fete">${plate(494)}${plate(770)}</g><g class="s-bunting">${l("woodd", 4, "M-500 40Q-250 130 0 62T300 62Q470 132 630 74Q800 132 960 62T1260 62Q1500 130 1800 40")}${[[-160, 94], [-70, 78], [60, 60], [150, 58], [240, 58], [350, 78], [430, 94], [510, 96], [720, 94], [800, 98], [880, 88], [1010, 58], [1100, 54], [1190, 58], [1300, 68]].map(([x, y], i) => p(["red", "gold", "teal", "blue"][i % 4], `M${x - 24} ${y}Q${x} ${y + 6} ${x + 24} ${y}L${x} ${y + 48}Z`)).join("")}</g>`;
const PUDDLE = `<g class="s-puddle">${p("juice", "M856 666C850 654 894 648 930 652C972 650 990 662 974 670C980 680 930 684 908 680C872 684 846 676 856 666Z")}${p("cream", "M890 662q24-6 48-2q-22 6-48 2z", ' opacity=".6"')}</g>`;

export const svg = `<svg class="s-pic" viewBox="0 60 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><clipPath id="~win"><path d="M${WX} ${WY}h${WW}v${WH}h${-WW}z"/></clipPath></defs>
${ROOM}${SIDES}${WINDOW}${SHELF}${LAMP}${DAD}${g("translate(630 212)", HAT)}
${CAT}${TABLE}${SCATTER}${g("translate(630 436) scale(.9)", g("", BOWL, "s-bowl"))}${FETE}${PUDDLE}
${LAD}${LASS}${g("translate(630 440)", g("", FLAG, "s-flag"))}${g("translate(630 440)", g("", FLASK, "s-flask"))}
<path class="s-white" fill="${v("bolt")}" d="M-1200-900H2600V1700H-1200Z"/></svg>`.replace(/<path fill="var\(--s-clay\)" d=""\/>/g, "").replace(/<circle cx="-26" cy="-26" r="0"[^>]*>/g, "");

/* ---------- The style sheet ---------- */
const S = ".s-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
/* How each person stands in each mood: arms (left, right), head, hop, legs. */
const BODY = {
  dad: { in: [14, -14, 0, 0], up: [128, -128, 0, 0], run: [30, -30, 0, 0], oh: [140, -140, 0, -8], sad: [6, -6, 7, 10], glad: [118, -118, -4, -4] },
  lad: { in: [14, -14, 0, 0], up: [14, -150, -3, 0], run: [70, -120, 8, -14], oh: [120, -120, 0, -16], sad: [4, -4, 14, 0], glad: [140, -140, -5, -14] },
  lass: { in: [14, -14, 0, 0], up: [150, -14, 3, 0], run: [120, -70, -8, -14], oh: [120, -120, 0, -16], sad: [4, -4, -14, 0], glad: [140, -140, 5, -14] },
};
const who = ["dad", "lad", "lass"];
const AWAY = { dad: "translateY(700px)", lad: "translateX(-900px)", lass: "translateX(900px)" };
const mood = (cls, ...ms) => who.map((w) => `${S}${at(w, ...ms)} .s-${w} .${cls}`).join();
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([k, c]) => [k, `light-dark(${c},${DARK[k]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("wall")}}
${S}.is-still *{transition:none!important}
${S} :is(.s-dad,.s-lad,.s-lass,.s-arml,.s-armr,.s-head,.s-hop,.s-legl,.s-legr,.s-bowl,.s-flag,.s-flask,.s-cat,.s-tail,.s-juice,.s-sun,.s-clouds,.s-dim,.s-bow,.s-rain,.s-hat,.s-mess,.s-fete,.s-bunting,.s-puddle,.s-smile,.s-greens,.s-cloth){transition:transform .5s cubic-bezier(.3,.7,.3,1),opacity .35s}
.s-joy,.s-woe,.s-m-in,.s-m-glad,.s-m-oh,.s-m-sad,.s-tear,.s-smile,.s-hat,.s-mess,.s-fete,.s-puddle,.s-bolt,.s-white,.s-bow,.s-rain{opacity:0}
${who.map((w) => `${S}${at(w, "out")} .s-${w}{transform:${AWAY[w]}}${Object.entries(BODY[w]).map(([m, [a, b, h, y]]) => `${S}${at(w, m)} .s-${w}{--a:${a}deg;--b:${b}deg;--h:${h}deg;--y:${y}px}`).join("")}.s-${w} .s-arml{transform:rotate(var(--a,14deg))}.s-${w} .s-armr{transform:rotate(var(--b,-14deg))}.s-${w} .s-head{transform:rotate(var(--h,0deg))}`).join("")}
.s-hop{transform:translateY(var(--y,0px))}${["lad", "lass"].map((w) => `${S}${at(w, "run")} .s-${w} .s-legl{transform:rotate(46deg)}${S}${at(w, "run")} .s-${w} .s-legr{transform:rotate(-46deg)}${S}${at(w, "glad", "oh")} .s-${w} .s-legl{transform:rotate(16deg)}${S}${at(w, "glad", "oh")} .s-${w} .s-legr{transform:rotate(-16deg)}`).join("")}
${mood("s-m-in", "out", "in")}{opacity:1}${mood("s-m-glad", "up", "run", "glad")}{opacity:1}${mood("s-m-oh", "oh")}{opacity:1}${mood("s-m-sad", "sad")}{opacity:1}${mood("s-woe", "sad", "oh")}{opacity:1}${mood("s-brow", "sad", "oh")}{opacity:0}${mood("s-tear", "sad")}{opacity:1}${mood("s-joy", "glad")}{opacity:1}${mood("s-eye", "glad")}{opacity:0}
${S}${at("bowl", "table")} .s-bowl{transform:none}${S}${at("bowl", "out")} .s-bowl{transform:translateY(60px) scale(.2);opacity:0}${S}${at("bowl", "head")} .s-bowl{transform:translateY(-190px) rotate(180deg) scale(.8);opacity:0}${S}${at("bowl", "head")} :is(.s-hat,.s-mess){opacity:1}.s-hat{transform:translateY(-46px)}${S}${at("bowl", "head")} .s-hat{transform:none}
${S}${at("bowl", "glad")} .s-smile{opacity:1}${S}${at("bowl", "empty")} .s-greens{opacity:0}
${S}${at("flag", "out")} .s-flag{transform:translate(-1120px,30px)}${S}${at("flag", "hand")} .s-flag{transform:translate(-154px,66px) rotate(18deg)}${S}${at("flag", "wave")} .s-flag{transform:translate(-138px,-46px) rotate(12deg)}${S}${at("flag", "slash")} .s-flag{transform:translate(-112px,14px) rotate(84deg)}${S}${at("flag", "floor")} .s-flag{transform:translate(-74px,226px) rotate(-86deg)}${S}${at("flag", "top")} .s-flag{transform:translate(-58px,-112px) rotate(-14deg) scale(-.86,.86)}
${S}${at("flask", "out")} .s-flask{transform:translate(1120px,40px)}${S}${at("flask", "hand")} .s-flask{transform:translate(168px,106px)}${S}${at("flask", "up")} .s-flask{transform:translate(142px,-54px) rotate(-6deg)}${S}${at("flask", "floor")} .s-flask{transform:translate(236px,208px) rotate(98deg)}${S}${at("flask", "stand")} .s-flask{transform:translate(118px,-38px) scale(.92)}
${S}${at("flask", "floor")} .s-puddle{opacity:1}${S}${at("flask", "floor")} .s-juice{opacity:0}
${S}${at("sky", "cloud", "flash", "rain")} .s-dim{opacity:.92}.s-dim{opacity:0}.s-clouds{transform:translateX(-260px)}${S}${at("sky", "cloud", "flash", "rain")} .s-clouds{transform:none}${S}${at("sky", "cloud", "flash", "rain")} .s-sun{transform:translateY(120px)}${S}${at("sky", "flash")} .s-bolt{opacity:1}${S}${at("sky", "rain")} .s-rain{opacity:1}${S}${at("sky", "bow")} .s-bow{opacity:1}
${S}${at("cat", "run")} .s-cat{transform:translate(-190px,14px) rotate(-6deg)}${S}${at("cat", "hide")} .s-cat{transform:translate(20px,34px) scale(1,.72)}${S}${at("cat", "eat")} .s-cat .s-head{transform:translate(-6px,26px) rotate(-10deg)}${S}${at("cat", "run")} .s-tail{transform:rotate(20deg)}
.s-bunting{transform:translateY(-220px)}${S}${at("fete", 1)} .s-bunting{transform:none}${S}${at("fete", 1)} .s-fete{opacity:1}
${S}.is-live${at("sky", "flash")} .s-white{animation:s-flash .5s ease-out}
@keyframes s-flash{0%{opacity:.5}100%{opacity:0}}`;

export const boxes = { wide: "0 60 1260 630", narrow: "315 60 630 630", cover: "210 60 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The story ---------- */
const b = (line, word, set, say, look, sound) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}) });
export const story = {
  id: "salad", title: "A Sad Salad", after: "", ages: "After the home row", grain: "word", lesson: 94,
  about: "Dad has a salad, a lad has a flag, and a storm is on its way.",
  start: { set: { dad: "out", lad: "out", lass: "out", bowl: "out", flag: "out", flask: "out", sky: "sun", cat: "sit", fete: 0 },
    look: "A sunny kitchen with red curtains. An orange cat sits under an empty table." },
  pages: [
    { lines: ["dad had a salad;"], beats: [
      b(0, 0, { dad: "in" }, "Dad comes to the table in his apron.", "", "step"),
      b(0, 3, { dad: "glad", bowl: "table" }, "He sets down a great bowl of salad, and he is proud of it.", "Dad stands behind the table with his arms wide. On it is a great bowl of lettuce, tomato, and cucumber. The cat sits under the table.", "set")] },
    { lines: ["a lad had a flag;"], beats: [
      b(0, 1, { dad: "in", lad: "in", flag: "hand" }, "A boy in a striped shirt comes in.", "", "step"),
      b(0, 4, { lad: "up", flag: "wave" }, "He waves a red flag.", "", "swish")] },
    { lines: ["a lass had a glass flask;"], beats: [
      b(0, 1, { lad: "in", flag: "hand", lass: "in", flask: "hand" }, "A girl in a red dress comes in.", "", "step"),
      b(0, 5, { lass: "up", flask: "up" }, "She holds up a glass flask of orange juice.", "Dad stands behind the salad. On the left a boy holds a red flag. On the right a girl holds up a flask of orange juice. The sun shines in at the window.", "clink")] },
    { lines: ["a dash; a slash; a flash;"], beats: [
      b(0, 1, { lad: "run", lass: "run", flag: "wave", cat: "run", sky: "cloud" }, "The children run about, and the cat runs too. Dark clouds come up outside.", "", "step"),
      b(0, 3, { flag: "slash" }, "The boy swings his flag like a sword.", "", "swish"),
      b(0, 5, { sky: "flash", dad: "oh", lad: "oh", lass: "oh", flag: "wave", cat: "hide" }, "Lightning! Everyone jumps, and the cat lies flat.", "Lightning fills the window. Dad, the boy, and the girl throw up their hands with their mouths open. The cat lies flat under the table.", "thunder")] },
    { lines: ["a flag falls; a flask falls;"], beats: [
      b(0, 2, { flag: "floor", sky: "rain" }, "The flag drops to the floor. It begins to rain.", "", "thud"),
      b(0, 5, { flask: "floor" }, "The flask drops too, and the juice runs out.", "", "splash")] },
    { lines: ["alas; a salad falls;"], beats: [
      b(0, 0, { dad: "oh" }, "Dad reaches for the bowl."),
      b(0, 3, { bowl: "head" }, "The bowl flies up and lands upside down on his head.", "The salad bowl sits on Dad's head like a hat, with lettuce over his ears. There is salad on the table and the floor, beside the flag and the spilled juice. It rains outside.", "splat")] },
    { lines: ["a sad lad; a sad lass; a sad dad;"], beats: [
      b(0, 2, { lad: "sad" }, "The boy hangs his head.", "", "low"), b(0, 5, { lass: "sad" }, "So does the girl.", "", "low"),
      b(0, 8, { dad: "sad" }, "And so does Dad, under his bowl.", "Dad, the boy, and the girl hang their heads, each with a tear. The bowl is still on Dad's head.", "low")] },
    { lines: ["dad adds a flag; a glad salad;"], beats: [
      b(0, 0, { dad: "in", bowl: "table", flask: "stand" }, "Dad fills the bowl again and sets it on the table.", "", "set"),
      b(0, 3, { flag: "top" }, "He stands the flag in the salad.", "", "swish"),
      b(0, 6, { bowl: "glad", sky: "bow", lad: "in", lass: "in", cat: "sit" }, "Now the salad has a face, and it smiles. A rainbow comes out.", "The salad stands on the table with the flag in it and a smiling face of its own. The rain is over, and there is a rainbow in the window.", "bright")] },
    { lines: ["all had salad; all glad"], beats: [
      b(0, 0, { lad: "glad" }), b(0, 2, { fete: 1, cat: "eat" }, "There is a plate for each child, and a string of flags across the room.", "", "clink"),
      b(0, 3, { lass: "glad" }),
      b(0, 4, { dad: "glad" }, "Dad, the boy, and the girl all laugh, with their arms in the air.", "The kitchen has a string of colored flags across it and a rainbow in the window. Dad, the boy, and the girl laugh with their arms in the air, around a salad that smiles. The cat bends its head to the floor for a bite.", "all")] },
  ],
  cover: { dad: "oh", lad: "oh", lass: "oh", bowl: "head", flag: "floor", flask: "floor", sky: "rain", cat: "hide", fete: 0 },
  sounds: {
    step: { ms: 130, parts: [["noise", { low: 480, ms: 60, peak: 0.12 }], ["noise", { low: 520, ms: 50, peak: 0.1, at: 80 }]] },
    set: { ms: 160, parts: [["tone", { from: 210, to: 150, ms: 110, peak: 0.16 }], ["noise", { low: 600, ms: 40, peak: 0.1 }]] },
    swish: { ms: 200, parts: [["noise", { band: 900, ms: 180, peak: 0.1 }]] },
    clink: { ms: 340, parts: [["tone", { from: 1320, ms: 300, peak: 0.07 }], ["tone", { from: 1760, ms: 220, peak: 0.05, at: 40 }]] },
    thunder: { ms: 900, long: true, parts: [["noise", { low: 220, ms: 860, peak: 0.24 }]] },
    thud: { ms: 160, parts: [["tone", { from: 150, to: 90, ms: 130, peak: 0.18 }]] },
    splash: { ms: 240, parts: [["noise", { band: 1500, ms: 200, peak: 0.1 }]] },
    splat: { ms: 300, parts: [["tone", { from: 240, to: 90, ms: 160, peak: 0.18 }], ["noise", { low: 900, ms: 160, peak: 0.16, at: 60 }]] },
    low: { ms: 380, parts: [["tone", { from: 294, to: 262, ms: 340, peak: 0.11, wave: "triangle" }]] },
    bright: { ms: 380, parts: [["tone", { from: 523, ms: 180, peak: 0.12, wave: "triangle" }], ["tone", { from: 659, ms: 240, peak: 0.12, wave: "triangle", at: 110 }]] },
    all: { ms: 900, long: true, parts: [["tone", { from: 523, ms: 260, peak: 0.12, wave: "triangle" }], ["tone", { from: 659, ms: 260, peak: 0.12, wave: "triangle", at: 140 }], ["tone", { from: 784, ms: 480, peak: 0.12, wave: "triangle", at: 280 }]] },
  },
};
