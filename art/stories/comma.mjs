/* The comma: a unit in which some lines are sentences mended (plans/stories-and-courses.md, C4).

   A bear cooks in his kitchen at night, and three foxes are his guests. The picture first draws what
   the sentence at fault says, or seems to say, and changes at the word that mends it. The two commas
   of an aside have no meaning to draw, so the two handles of a pot stand for them.

   The state, on the root:
     data-view    room, bowls, pot, moon, eat, wash, laugh
     data-bowls   0, 1        honey and pickles in one bowl; in two
     data-pot     0, 1        one handle, one comma; two handles, two commas
     data-moon    0, 1        two moons, one of them thin; one moon
     data-eat     0, 1        the foxes on the plate; soup on the table, and the foxes under it
     data-wash    0, 1        the foxes in the suds with the pots; the foxes dry them
     data-laugh   0, 1        two bowls in pieces; the bear laughs
     data-names   off         the check takes the names away

   Flat shapes, two or three tones to each thing, light from the top left. Dark is the same kitchen by
   the light of its stove. A part that moves turns about a joint, which its outer group puts in place. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--d-${n})`;
const LIGHT = { wall: "#C5DCD2", walll: "#D6E8DF", rail: "#9DBDB0", panel: "#AFCABD", floor: "#E2B98F", floord: "#CE9F72", ink: "#26304E", paper: "#F7F3E8", white: "#FFFFFF", night: "#2C3F72", nightl: "#3E5590", star: "#F6E7BC", moon: "#FFF1C4", moond: "#EFD893", frame: "#F7F0E0", framed: "#D9C9A8", wood: "#B47C4C", woodd: "#8E5C34", woodl: "#CE9A66",
  bear: "#8A5A3C", beard: "#6B4129", bearl: "#A6734F", snout: "#D9AE84", snoutd: "#BD8C60", nose: "#3A2620", apron: "#F7F0E0", aprond: "#DCCDB0", tie: "#C8553A", fox: "#E07B39", foxd: "#B95A22", foxl: "#F29A5C", cream: "#FFF3DF", creamd: "#E9D3B0", sock: "#4A3029", pink: "#E8958A", s1: "#3E86AE", s2: "#4F8F5B", s3: "#C8478A",
  stove: "#4B5168", stoved: "#343950", stovel: "#69708B", flame: "#F08A2C", flamel: "#FFD564", bowl: "#5C8CB8", bowld: "#3F6B94", bowll: "#86AFD4", fish: "#9FB4C8", fishd: "#6F889F", honey: "#F2B135", honeyd: "#CF8A17", pick: "#7FA650", pickd: "#587B32", soup: "#D9632E", soupl: "#F0854E", pot: "#C8553A", potd: "#9A3B26", potl: "#E07A5C", steam: "#FFFFFF", sud: "#FFFFFF", sudd: "#CFE3EE", tap: "#A9AFBB", tapd: "#7A8295", basin: "#F2F4F6", basind: "#CBD3DB", towel: "#F2C14E", glow: "#FFF1C4" };
const DARK = { wall: "#2B4350", walll: "#34505E", rail: "#223642", panel: "#263C48", floor: "#5B4442", floord: "#4A3636", ink: "#EDEFF7", paper: "#1C2540", white: "#E9EEF6", night: "#16204A", nightl: "#22305F", star: "#F6E7BC", moon: "#F6E7BC", moond: "#D8C38A", frame: "#A7B0BF", framed: "#7C879A", wood: "#7F5638", woodd: "#5F3E27", woodl: "#9A6C48",
  bear: "#8F6244", beard: "#694530", bearl: "#AB7B58", snout: "#CDA27C", snoutd: "#A97D59", nose: "#1F1512", apron: "#D3D6DE", aprond: "#A9AFBF", tie: "#C24F38", fox: "#D67637", foxd: "#A95523", foxl: "#EA955B", cream: "#EFE3D0", creamd: "#CDB999", sock: "#2E1E1B", pink: "#D08078", s1: "#4C95BE", s2: "#5FA06C", s3: "#CC5A97",
  stove: "#353B54", stoved: "#22273B", stovel: "#4B526F", flame: "#EE8A32", flamel: "#FFD773", bowl: "#5585B1", bowld: "#38618A", bowll: "#7BA6CC", fish: "#93A9BF", fishd: "#647D95", honey: "#E5A833", honeyd: "#B97B18", pick: "#7A9F4E", pickd: "#537431", soup: "#CB5E2D", soupl: "#E57F4B", pot: "#B94F38", potd: "#873524", potl: "#D27257", steam: "#C9D6E2", sud: "#E3ECF4", sudd: "#A9C2D4", tap: "#8D95A8", tapd: "#626A80", basin: "#B4BDCB", basind: "#8B96A8", towel: "#DDB04A", glow: "#F6E7BC" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--d-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, c, s) => g(`translate(${x} ${y})`, k(c, s));
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const TICK = (c, x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, p(c, "M-12 0C-12-16 13-16 13 2C13 20 2 32-12 36C-4 26 1 20 1 12C-6 13-12 8-12 0Z"));
const FY = 560;

/* ---------- The kitchen ---------- */
const STEAM = l("steam", 7, "M-16 0C-26-14-6-24-16-40M8-4C-2-18 18-28 8-46", ' opacity=".75"');
const POT = (h) => `${h > 1 ? l("potd", 11, "M70-46C96-50 96-22 72-20") : ""}${h ? l("potd", 11, "M-70-46C-96-50-96-22-72-20") : ""}${p("potd", "M-76-60H76L68 14C66 26 58 30 48 30H-48C-58 30-66 26-68 14Z")}${p("pot", "M-76-60H52L48 8C46 22 38 30 26 30H-48C-58 30-66 26-68 14Z")}${el("potd", 0, -60, 78, 14)}${el("soup", 0, -58, 68, 10)}${el("soupl", -16, -60, 34, 4)}${l("potl", 8, "M-56-34L-52 4", ' opacity=".8"')}`;
const STOVE = `${rect("stoved", 322, 330, 176, 214, 10)}${rect("stove", 316, 330, 160, 214, 10)}${rect("stovel", 308, 318, 192, 18, 6)}${rect("stoved", 340, 402, 112, 92, 12)}${p("flame", "M364 488C356 458 382 452 380 428C404 440 404 458 412 466C418 456 420 448 418 438C444 452 444 476 436 488Z")}${p("flamel", "M382 488C378 470 394 466 396 452C412 462 412 474 418 478C426 474 428 470 428 466C436 476 432 484 428 488Z")}${l("stovel", 5, "M340 434H452M340 464H452", ' opacity=".7"')}${[346, 378, 410, 442].map((x) => o("stovel", x, 366, 7)).join("")}${rect("stoved", 376, -60, 44, 380)}${rect("stovel", 376, -60, 12, 380, 0, ' opacity=".5"')}`;
const SHELF = `${rect("woodd", 60, 214, 210, 14, 3)}${rect("wood", 60, 214, 210, 8, 3)}${[96, 166, 236].map((x, i) => g(`translate(${x} 214) scale(.5)`, `${p("bowld", "M-52-54H52C50-18 30 0 0 0S-50-18-52-54Z")}${p(["bowl", "honey", "pick"][i], "M-52-54H30C28-18 10 0-10 0C-34-4-50-22-52-54Z")}`)).join("")}${rect("woodd", 60, 330, 210, 14, 3)}${rect("wood", 60, 330, 210, 8, 3)}${rect("honey", 84, 282, 40, 48, 6)}${rect("honeyd", 82, 274, 44, 12, 4)}${rect("pick", 140, 270, 40, 60, 6)}${rect("pickd", 138, 262, 44, 12, 4)}${rect("tie", 200, 290, 48, 40, 5)}${rect("potd", 198, 282, 52, 11, 4)}`;
const SKY = `<g clip-path="url(#~pane)">${rect("night", 700, 80, 200, 210)}${p("nightl", "M700 250C750 226 800 250 840 236S890 232 900 236V290H700Z")}${[[722, 104], [762, 214], [866, 120], [884, 200], [726, 176], [812, 96]].map(([x, y]) => o("star", x, y, 2.4)).join("")}
${joint(840, 160, "d-full", `${o("moon", 0, 0, 52, ' opacity=".22"')}${o("moon", 0, 0, 36)}${o("moond", -11, -8, 7, ' opacity=".7"')}${o("moond", 12, 10, 9, ' opacity=".7"')}${o("moond", 10, -15, 4, ' opacity=".7"')}`)}${k("d-thin", g("translate(752 152)", p("moond", "M6-30C-30-30-36 26 4 32C-16 14-16-14 6-30Z")))}</g>`;
const WINDOW = joint(800, 185, "d-window", g("translate(-800 -185)", `${rect("framed", 684, 64, 236, 246, 8)}${rect("frame", 684, 64, 230, 240, 8)}${SKY}${l("frame", 9, "M800 80V290M700 186H900")}${rect("framed", 672, 302, 258, 16, 5)}${rect("frame", 672, 302, 258, 9, 4)}`));
const ROOM = `${p("wall", "M-1500-900H2700V600H-1500Z")}${p("walll", "M-1500-900H2700V60C1400 90 0 90-1500 60Z", ' opacity=".5"')}${p("panel", "M-1500 372H2700V560H-1500Z")}${p("rail", "M-1500 362H2700V376H-1500Z")}${l("rail", 4, list(40, (i) => `M${-400 + i * 62} 384V538`), ' opacity=".6"')}${p("floor", "M-1500 540H2700V1700H-1500Z")}${p("floord", list(26, (i) => `M${-520 + i * 96} 540H${-472 + i * 96}L${-500 + i * 104 - 14} 590H${-556 + i * 104 - 14}Z`), ' opacity=".55"')}${p("rail", "M-1500 534H2700V544H-1500Z")}
${SHELF}${STOVE}${WINDOW}${rect("woodd", 1010, 150, 190, 394, 6)}${rect("wood", 1010, 150, 180, 394, 6)}${rect("woodl", 1030, 176, 62, 150, 4)}${rect("woodl", 1108, 176, 62, 150, 4)}${rect("woodl", 1030, 350, 62, 166, 4)}${rect("woodl", 1108, 350, 62, 166, 4)}${o("honey", 1022, 354, 8)}`;
const LIGHTFALL = k("d-light", p("glow", "M664 352H930L820 700H420Z", ' opacity=".26"'));

/* ---------- The bear: his feet at nought ---------- */
const BARM = `${p("beard", "M-22-4C-22-24 22-24 22-4L19 78C18 104-18 104-19 78Z")}${p("bear", "M-22-4C-22-22 8-24 9-4L7 78C6 96-17 96-19 78Z")}${el("bearl", -4, 84, 11, 9)}`;
const BEAR = `${el("floord", 0, 0, 96, 11, ' opacity=".8"')}${el("beard", -36, -12, 42, 20)}${el("beard", 36, -12, 42, 20)}${el("bearl", -36, -8, 24, 9)}${el("bearl", 36, -8, 24, 9)}
${p("beard", "M-74-26C-104-110-80-206 0-212C80-206 104-110 74-26C40-8-40-8-74-26Z")}${p("bear", "M-74-26C-104-110-80-206 0-212C44-206 66-160 62-100C58-50 30-14-10-14C-40-14-60-18-74-26Z")}
${p("aprond", "M-50-170H50L66-40C40-22-40-22-66-40Z")}${p("apron", "M-50-170H50L46-34C10-24-44-26-66-40Z")}${l("apron", 9, "M-48-168C-44-196-30-206-22-212M48-168C44-196 30-206 22-212")}${rect("aprond", -30, -100, 60, 40, 8)}${rect("tie", -30, -100, 60, 9, 4)}
${o("beard", -48, -306, 25)}${o("beard", 48, -306, 25)}${o("snoutd", -48, -306, 13)}${o("snoutd", 48, -306, 13)}${p("beard", "M-68-262C-70-322 70-322 68-262C68-214 38-196 0-196S-68-214-68-262Z")}${p("bear", "M-68-262C-70-318 52-324 52-262C52-214 22-196-8-196C-40-198-68-216-68-262Z")}
${el("snoutd", 0, -234, 36, 27)}${el("snout", -2, -237, 33, 24)}${p("nose", "M-14-252C-14-262 14-262 14-252C14-242 4-238 0-238S-14-242-14-252Z")}
${k("d-open", `${o("ink0", -26, -272, 6.5)}${o("ink0", 26, -272, 6.5)}${o("white", -28, -274.5, 2.2)}${o("white", 24, -274.5, 2.2)}${l("nose", 5, "M0-238V-230M-13-227C-8-221-2-222 0-229C2-222 8-221 13-227")}`)}${k("d-merry", `${l("ink0", 5.5, "M-36-270C-32-279-20-279-16-270M16-270C20-279 32-279 36-270")}${p("nose", "M-19-231H19C18-212 8-206 0-206S-18-212-19-231Z")}${p("pink", "M-10-215C-6-222 6-222 10-215C6-208-6-208-10-215Z")}`)}
${p("white", "M-46-314C-66-352-34-376-16-362C-6-384 22-382 28-360C54-370 70-340 46-314Z")}${p("aprond", "M14-366C22-364 27-362 28-360C54-370 70-340 46-314H20C36-332 34-354 14-366Z")}${rect("white", -48, -324, 96, 18, 8)}${rect("aprond", -48, -312, 96, 6, 3)}`;
const MAN = `${BEAR}${joint(-70, -178, "d-la", BARM)}${joint(70, -178, "d-ra", g("scale(-1 1)", BARM))}`;

/* ---------- The foxes: their feet at nought ---------- */
const FOXHEAD = `${p("foxd", "M-34-40L-44-88L-8-66ZM34-40L44-88L8-66Z")}${p("sock", "M-36-66L-44-88L-26-77ZM36-66L44-88L26-77Z")}${p("fox", "M-34-40L-40-80L-10-62Z")}${p("foxd", "M-46-44C-44-76 44-76 46-44C44-20 16 4 0 6C-16 4-44-20-46-44Z")}${p("fox", "M-46-44C-44-76 30-78 32-46C30-20 8 2 0 6C-16 4-44-20-46-44Z")}${p("cream", "M-45-38C-30-44-12-34-4-14C-2-10 2-10 4-14C12-34 30-44 45-38C38-16 14 5 0 6C-14 5-38-16-45-38Z")}${el("nose", 0, 1, 7, 5.5)}`;
const EYES = `${k("d-calm", `${o("ink0", -18, -40, 5)}${o("ink0", 18, -40, 5)}${o("white", -19.5, -42, 1.7)}${o("white", 16.5, -42, 1.7)}`)}${k("d-wide", `${o("white", -18, -41, 10)}${o("white", 18, -41, 10)}${o("ink0", -17, -40, 5)}${o("ink0", 17, -40, 5)}`)}`;
const FARM = `${p("sock", "M-8 24C-9 40 9 40 8 24Z")}${p("foxd", "M-9-2C-9-12 9-12 9-2L8 26H-8Z")}`;
const FOX = (scarf, i) => `${el("floord", 4, 0, 46, 6, ' opacity=".8"')}${p("foxd", "M20-14C64-8 88-40 74-78C68-96 52-92 54-74C56-54 40-46 18-44Z")}${p("cream", "M74-78C68-96 52-92 54-74C55-68 54-63 51-59C62-56 74-62 76-70C76-73 75-76 74-78Z")}${p("foxd", "M-28-6C-38-50-22-84 0-86C22-84 38-50 28-6Z")}${p("fox", "M-28-6C-38-50-22-84 0-86C16-82 22-50 16-6Z")}${p("cream", "M-13-8C-19-44-10-72 0-74C10-72 19-44 13-8Z")}${rect("sock", -27, -14, 23, 14, 6)}${rect("sock", 4, -14, 23, 14, 6)}${joint(-24, -62, `d-fl d-fl${i}`, FARM)}${joint(24, -62, `d-fr d-fr${i}`, FARM)}${p(scarf, "M-27-86C-14-72 14-72 27-86L30-72C14-58-14-58-30-72Z")}${p(scarf, "M10-68L24-70L28-42L14-40Z")}${g("translate(0 -88)", `${FOXHEAD}${EYES}`)}`;
const SCARF = ["s1", "s2", "s3"];
const TOWEL = (i) => k("d-dry", `${g("translate(-2 -44)", `${p(["bowld", "potd", "pickd"][i], "M-34-22H34L30 16C28 24-28 24-30 16Z")}${p(["bowl", "pot", "s2"][i], "M-34-22H22L20 14C16 24-28 24-30 16Z")}${l(["bowld", "potd", "pickd"][i], 7, "M34-14C48-16 48 4 34 4")}`)}${p("towel", "M4-60C18-66 32-58 34-44L30-16L16-22L6-12L2-30Z")}${l("honeyd", 3, "M12-52L16-26M22-54L25-22", ' opacity=".7"')}`);
const FOXES = SCARF.map((s, i) => k(`d-f d-f${i + 1}`, `${FOX(s, i + 1)}${TOWEL(i)}`)).join("");

/* ---------- The table and what stands on it ---------- */
const TABLE = `${rect("woodd", 392, 420, 26, 144, 4)}${rect("woodd", 782, 420, 26, 144, 4)}${rect("wood", 392, 420, 16, 144, 4)}${rect("wood", 782, 420, 16, 144, 4)}${rect("woodd", 350, 400, 500, 30, 8)}${rect("wood", 350, 398, 500, 20, 8)}${rect("woodl", 356, 398, 488, 7, 4)}`;
const BOWL = (c = "bowl", d = "bowld", h = "bowll") => `${p(d, "M-62-56H62C60-18 36 0 0 0S-60-18-62-56Z")}${p(c, "M-62-56H40C38-18 14 0-12 0C-42-4-60-22-62-56Z")}${l(h, 7, "M-48-40C-46-26-38-16-28-10", ' opacity=".9"')}`;
const FISH = (x, y, t) => g(`translate(${x} ${y}) rotate(${t})`, `${p("fishd", "M-40 0C-24-18 14-18 30-2L48-14V14L30 2C14 18-24 18-40 0Z")}${p("fish", "M-40 0C-24-18 14-18 30-2C10-2-20 0-40 0Z")}${o("ink0", -26, -3, 3)}${l("fishd", 3, "M-14-9C-9-4-9 4-14 9")}`);
const PICK = (x, y, t) => g(`translate(${x} ${y}) rotate(${t})`, `${rect("pickd", -30, -10, 60, 21, 10)}${rect("pick", -30, -10, 58, 14, 7)}${o("pickd", -12, -4, 2.2)}${o("pickd", 4, -5, 2.2)}${o("pickd", 17, -3, 2.2)}`);
const HONEY = `${el("honeyd", 0, -56, 58, 15)}${el("honey", -2, -59, 53, 11)}${l("woodl", 8, "M18-62L46-116")}${el("woodd", 14, -66, 14, 10)}${l("honey", 5, "M4-64H24M6-70H25")}`;
const FISHES = `${FISH(-14, -70, -14)}${FISH(16, -78, 12)}${FISH(2, -92, -4)}`, PICKLES = `${PICK(-22, -66, -24)}${PICK(18, -68, 18)}${PICK(0, -84, -6)}`;
const FRONT = "M-62-56C-40-42 40-42 62-56C60-18 36 0 0 0S-60-18-62-56Z";
const INBOWL = (x, inner, cols) => g(`translate(${x} 400)`, `${el(cols[1], 0, -56, 62, 14)}${inner}${p(cols[1], FRONT)}${p(cols[0], "M-62-56C-44-45-10-42 20-45C18-16 4 0-12 0C-42-4-60-22-62-56Z")}${l(cols[2], 7, "M-48-38C-46-26-38-16-28-10", ' opacity=".9"')}`);
const B1 = ["bowl", "bowld", "bowll"], B2 = ["pot", "potd", "potl"], B3 = ["s2", "pickd", "pick"];
const SPREAD = k("d-spread", `${INBOWL(450, FISHES, B1)}${k("d-b0", INBOWL(690, `${HONEY}${PICK(-30, -72, -40)}${PICK(-4, -80, 24)}`, B2))}${k("d-b1", `${INBOWL(600, HONEY, B2)}${INBOWL(750, PICKLES, B3)}`)}`);
const FORK = l("tap", 6, "M0 70V8M-9-18V-4C-9 8 9 8 9-4V-18M0-18V6"), KNIFE = `${l("woodd", 9, "M0 70V34")}${p("tap", "M-6 30V-26C8-16 8 10 6 30Z")}`;
const TINYFOX = (x, s, i) => g(`translate(${x} 396) scale(${s})`, FOX(SCARF[i], 0));
const MEAL = k("d-meal", `${k("d-e0", `${el("basind", 600, 396, 176, 20)}${el("basin", 596, 392, 170, 16)}${TINYFOX(488, 0.7, 0)}${TINYFOX(706, 0.7, 2)}${TINYFOX(597, 0.7, 1)}`)}${k("d-e1", `${g("translate(560 400) scale(1.1)", `${el("bowld", 0, -56, 62, 14)}${el("soup", 0, -54, 54, 10)}${el("soupl", -12, -56, 26, 4)}${p("bowld", FRONT)}${p("bowl", "M-62-56C-44-45-10-42 20-45C18-16 4 0-12 0C-42-4-60-22-62-56Z")}`)}${g("translate(560 316)", STEAM)}`)}${g("translate(424 330)", FORK)}${g("translate(752 330)", KNIFE)}`);
const HIDERS = k("d-hide", [[486, 0], [600, 1], [712, 2]].map(([x, i]) => g(`translate(${x} 562) scale(.84)`, FOX(SCARF[i], 0))).join(""));

/* ---------- The sink ---------- */
const SUDS = (a) => a.map(([x, y, r]) => `${o("sudd", x, y, r)}${o("sud", x - r * 0.12, y - r * 0.14, r1(r * 0.86))}`).join("");
const SINK = k("d-sink", `${l("tapd", 15, "M352 398V330C352 306 392 306 392 332")}${l("tap", 9, "M350 398V330C350 308 390 308 390 332")}
${k("d-w0", `${g("translate(424 398) rotate(-14) scale(.7)", POT(2))}${g("translate(718 380) rotate(16) scale(.62)", POT(2))}${[[556, 0], [640, 1], [796, 2]].map(([x, i]) => g(`translate(${x} ${i === 1 ? 404 : 420}) scale(.92)`, FOX(SCARF[i], 0))).join("")}`)}${k("d-w1", `${g("translate(476 404) rotate(-10) scale(.72)", POT(2))}`)}
${k("d-w0", SUDS([[676, 392, 26], [724, 388, 30], [770, 394, 24], [820, 390, 26], [600, 398, 26], [648, 396, 28]]))}${SUDS([[380, 392, 24], [418, 386, 28], [462, 394, 26], [508, 390, 30], [552, 394, 24], [584, 388, 26]])}
${k("d-w0", `${rect("basind", 344, 400, 510, 150, 10)}${rect("basin", 344, 400, 496, 142, 10)}${rect("basind", 336, 394, 526, 22, 8)}${rect("basin", 336, 394, 520, 13, 6)}`)}${k("d-w1", `${rect("basind", 344, 400, 266, 150, 10)}${rect("basin", 344, 400, 252, 142, 10)}${rect("basind", 336, 394, 282, 22, 8)}${rect("basin", 336, 394, 276, 13, 6)}`)}${SUDS([[420, 406, 13], [466, 414, 10], [560, 408, 12]])}${[[548, 320, 11], [540, 236, 8], [590, 268, 9], [366, 268, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("sud")}" stroke-width="3" opacity=".85"/>`).join("")}`);

/* ---------- The pot, its handles, and its commas ---------- */
const CARRY = k("d-carry", `${joint(484, 468, "d-tilt", `${k("d-p0", g("translate(88 14)", POT(1)))}${k("d-p1", g("translate(88 14)", POT(2)))}${g("translate(88 -58) scale(.8)", STEAM)}`)}`);
const LABEL = (x, y) => `${o("ink", x, y, 34)}${o("paper", x, y, 30)}${TICK("ink", x, y - 9, 1)}`;
const COMMAS = k("d-commas", `${LABEL(424, 392)}${k("d-p1", LABEL(712, 392))}`);

/* ---------- Two bowls in pieces ---------- */
const SHARD = (x, y, t, c, d) => g(`translate(${x} ${y}) rotate(${t})`, `${p(d, "M-34-20L-10-28L4-16L26-26L30 2C18 14-20 14-32 2Z")}${p(c, "M-34-20L-10-28L4-16L12 8C-6 12-24 10-32 2Z")}`);
const BROKEN = k("d-broken", `${SHARD(622, 584, -12, "bowl", "bowld")}${SHARD(676, 598, 24, "bowl", "bowld")}${SHARD(812, 602, 8, "pot", "potd")}${SHARD(872, 594, -26, "pot", "potd")}${p("bowll", "M648 572l12-8l8 10zM726 604l14-4l-2 12z")}${p("potl", "M768 594l12-6l6 12zM844 612l12-6l4 10z")}`);
const HA = k("d-ha", l("ink", 7, "M404 214L376 200M398 246H366M622 214L650 200M628 246H660"));

export const svg = `<svg class="d-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><clipPath id="~pane"><rect x="700" y="80" width="200" height="210"/></clipPath></defs>
${ROOM}${LIGHTFALL}${k("d-stool", `${rect("woodd", 500, 494, 200, 68, 6)}${rect("wood", 500, 494, 188, 62, 6)}${rect("woodl", 494, 488, 212, 12, 4)}`)}${k("d-bear", MAN)}${CARRY}${COMMAS}${SINK}${HIDERS}${k("d-table", TABLE)}${SPREAD}${MEAL}${BROKEN}${FOXES}${HA}${k("d-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".d-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, x, cls, css) => `${S}[data-view="${view}"]${at(n, x)} ${cls}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1) => `transform:translate(${x}px,${y}px)${s === 1 ? "" : ` scale(${s})`}`;
const BEARAT = { room: to(590, FY), bowls: to(600, FY), pot: to(572, FY), moon: to(480, FY), eat: to(600, 496), wash: to(446, 520), laugh: to(512, FY) };
const FOXAT = { room: [740, 828, 908], bowls: [1004, 1080, 1152], pot: [800, 884, 1010], moon: [636, 730, 826], eat: [1004, 1080, 1152], wash: [690, 790, 890], laugh: [716, 800, 884] };
export const css = `${S}{${vars(LIGHT)};--d-ink0:#1E1B30}[data-theme="dark"] ${S}{${vars(DARK)};--d-ink0:#12101F}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("wall")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .4s}
:is(.d-thin,.d-light,.d-merry,.d-wide,.d-dry,.d-table,.d-spread,.d-b1,.d-meal,.d-e1,.d-hide,.d-stool,.d-sink,.d-carry,.d-commas,.d-p1,.d-w1,.d-broken,.d-ha){opacity:0}
${Object.entries(BEARAT).map(([n, t]) => on("view", [n], ".d-bear", t)).join("")}${Object.entries(FOXAT).map(([n, xs]) => xs.map((x, i) => on("view", [n], `.d-f${i + 1}`, to(x, FY + 4))).join("")).join("")}
${S} .d-la{transform:rotate(10deg)}${S} .d-ra{transform:rotate(-10deg)}${S} .d-fl{transform:rotate(12deg)}${S} .d-fr{transform:rotate(-12deg)}
${on("view", ["bowls"], ":is(.d-table,.d-spread)", SHOW)}${on("view", ["bowls"], ".d-la", "transform:rotate(38deg)")}${on("view", ["bowls"], ".d-ra", "transform:rotate(-38deg)")}${on("bowls", [1], ".d-b1", SHOW)}${on("bowls", [1], ".d-b0", HIDE)}
${on("view", ["pot"], ":is(.d-carry,.d-commas)", SHOW)}${on("view", ["pot"], ".d-la", "transform:rotate(12deg)")}${inv("pot", "pot", 0, ".d-tilt", "transform:rotate(17deg)")}${inv("pot", "pot", 0, ".d-ra", "transform:rotate(-26deg)")}${on("pot", [1], ".d-p1", SHOW)}${on("pot", [1], ".d-p0", HIDE)}${inv("pot", "pot", 1, ".d-ra", "transform:rotate(-12deg)")}${inv("pot", "pot", 0, ".d-wide", SHOW)}${inv("pot", "pot", 0, ".d-calm", HIDE)}
${on("view", ["moon"], ".d-window", "transform:translate(-20px,8px) scale(1.3)")}${on("view", ["moon"], ".d-light", SHOW)}${on("moon", [0], ".d-thin", HIDE)}${inv("moon", "moon", 0, ".d-thin", SHOW)}${inv("moon", "moon", 1, ".d-full", "transform:translate(-40px,0)")}
${on("view", ["eat"], ":is(.d-table,.d-meal,.d-stool)", SHOW)}${on("view", ["eat"], ".d-f", HIDE)}${on("view", ["eat"], ".d-la", "transform:rotate(52deg)")}${on("view", ["eat"], ".d-ra", "transform:rotate(-52deg)")}${inv("eat", "eat", 1, ":is(.d-e1,.d-hide)", SHOW)}${inv("eat", "eat", 1, ".d-e0", HIDE)}${on("view", ["eat"], ".d-wide", SHOW)}${on("view", ["eat"], ".d-calm", HIDE)}
${on("view", ["wash"], ".d-sink", SHOW)}${inv("wash", "wash", 0, ".d-f", HIDE)}${inv("wash", "wash", 0, ".d-wide", SHOW)}${inv("wash", "wash", 0, ".d-calm", HIDE)}${inv("wash", "wash", 1, ":is(.d-w1,.d-dry)", SHOW)}${inv("wash", "wash", 1, ".d-w0", HIDE)}${inv("wash", "wash", 1, ".d-fl", "transform:rotate(-34deg)")}${inv("wash", "wash", 1, ".d-fr", "transform:rotate(34deg)")}
${on("view", ["laugh"], ".d-broken", SHOW)}${on("view", ["laugh"], ".d-wide", SHOW)}${on("view", ["laugh"], ".d-calm", HIDE)}${inv("laugh", "laugh", 1, ":is(.d-merry,.d-ha)", SHOW)}${inv("laugh", "laugh", 1, ".d-open", HIDE)}${inv("laugh", "laugh", 1, ".d-la", "transform:rotate(-24deg)")}${inv("laugh", "laugh", 1, ".d-ra", "transform:rotate(24deg)")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .d-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "room", bowls: 0, pot: 0, moon: 1, eat: 0, wash: 0, laugh: 0 };
export const story = {
  id: "comma", title: "The comma", after: "", ages: "Age 11 and up", grain: "line",
  about: "Give five sentences the commas they lack, and watch a bear's kitchen come right.",
  start: { set: { ...START }, look: "A kitchen at night. A big brown bear in an apron and a cook's hat stands by his stove, and three small foxes in scarves stand beside him. A full moon is in the window." },
  pages: [
    { lines: ["A list of three things with one \"and\" needs two commas."], beats: [
      b(0, 3, { view: "bowls" }, "Two bowls stand on the table. One holds fish, and the other holds honey with pickles in it.", "", "turn"),
      b(0, 10, {}, "With no comma after \"honey,\" honey and pickles look like one dish.")] },
    { lines: ["The bear set out fish, honey, and pickles."], before: ["The bear set out fish, honey and pickles."], fault: ["honey and"], beats: [
      b(0, 5, { bowls: 1 }, "Now there are three bowls: one of fish, one of honey, and one of pickles.", "The bear stands behind a table with three bowls: one of fish, one of honey, and one of pickles.", "bright")] },
    { lines: ["An aside inside a sentence usually gets two commas, never just one."], beats: [
      b(0, 4, { view: "pot" }, "The bear carries a pot of soup by its one handle, and it tips. Over the handle is a comma.", "", "turn"),
      b(0, 11, {}, "The pot has one handle, and the aside has one comma.")] },
    { lines: ["The bear, a careful cook, carried the soup."], before: ["The bear, a careful cook carried the soup."], fault: ["cook carried"], beats: [
      b(0, 4, { pot: 1 }, "The pot has two handles now, the aside has two commas, and the pot is level.", "The bear carries a pot of soup by its two handles, and it is level. Over each handle is a comma.", "bright")] },
    { lines: ["An aside adds a fact and takes commas; words that say which one take none."], beats: [
      b(0, 5, { view: "moon", moon: 0 }, "Two moons are in the window. One is thin, and the other is full and lights the kitchen.", "", "turn"),
      b(0, 14, {}, "With no commas, the words tell which moon. So there must be more than one.")] },
    { lines: ["The moon, which was full, lit the kitchen."], before: ["The moon which was full lit the kitchen."], fault: ["moon which was full"], beats: [
      b(0, 4, { moon: 1 }, "There is one moon, and the commas say so. That it was full is an added fact.", "One full moon is in the window, and its light falls on the three foxes.", "bright")] },
    { lines: ["If a part with \"when\" or \"if\" comes first, put a comma after it."], beats: [
      b(0, 6, { view: "eat" }, "The bear sits down to eat with a fork and a knife, and the three foxes sit on his plate.", "", "turn"),
      b(0, 13, {}, "With no comma, the bear seems to eat the foxes.")] },
    { lines: ["When the bear eats, the foxes hide."], before: ["When the bear eats the foxes hide."], fault: ["eats the"], beats: [
      b(0, 3, { eat: 1 }, "Now the bear has a bowl of soup, and the foxes hide under the table.", "The bear eats soup at the table. The three foxes hide under it.", "bright")] },
    { lines: ["Two whole sentences joined by \"and\" or \"but\" need a comma between them."], beats: [
      b(0, 4, { view: "wash" }, "The bear washes up. In the suds are his pots, and with them the three foxes.", "", "turn"),
      b(0, 12, {}, "With no comma, the foxes seem to be in the wash.")] },
    { lines: ["The bear washed the pots, and the foxes dried them."], before: ["The bear washed the pots and the foxes dried them."], fault: ["pots and"], beats: [
      b(0, 4, { wash: 1 }, "Now only pots are in the suds. The foxes stand beside the sink and dry pots with towels.", "The bear washes pots at the sink, and beside him the three foxes dry pots with towels.", "bright")] },
    { lines: ["The foxes broke two bowls, but the bear only laughed."], beats: [
      b(0, 4, { view: "laugh" }, "Two bowls lie on the floor in pieces. The foxes stare with wide eyes.", "", "low"),
      b(0, 9, { laugh: 1 }, "The bear laughs with his eyes shut.", "Two bowls lie on the floor in pieces. The three foxes stare with wide eyes, and the bear laughs.", "bright")] },
  ],
  cover: { ...START, view: "bowls", bowls: 1 },
  sounds: {
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
