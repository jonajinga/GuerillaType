/* The apostrophe: a unit in which some lines are sentences mended (plans/stories-and-courses.md, C4).

   A small harbor on a windy morning. Where the sentence at fault says something else, the picture draws
   that: otters who paddle, a seal in two hats, a snail that is a house. Where it says nothing else,
   letters on plates stand for the word, and the apostrophe has a round plate of its own.

   The state, on the root:
     data-view      quay, paddle, boat, hats, kite, snail, board
     data-paddle    0, 1        three otters paddle; one otter has a paddle
     data-hats      0, 1        one seal in two hats; a hat for each
     data-kite      0, 1        the plates say childrens with the apostrophe last; before the s
     data-snail     0, 1        a house with a snail's eyes; a snail with a shell
     data-board     0 to 3      it is; its; it's; They'll
     data-names     off         the check takes the names away

   The boats are tied up and nobody is in one. The only animals in the water are the otters, at play
   beside the pier. The wind lifts flags and scarves, and takes one letter. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--g-${n})`;
const LIGHT = { sky: "#BCE0EE", skyl: "#E2F3F4", cloud: "#FFFFFF", sun: "#FFEFB8", hill: "#8FBF9A", hilld: "#6FA481", sea: "#4FA6C4", sead: "#3A8CAD", seal: "#86CBDD", deck: "#C89A6A", deckd: "#A87A4C", deckl: "#DDB588", post: "#8A6240", postd: "#6C4A2E", ink: "#26304E", paper: "#FFF8E8", paperd: "#E4D5B4", white: "#FFFFFF",
  ot: "#8B6245", otd: "#6C4931", otl: "#A67C5C", cream: "#F1DDBE", creamd: "#D8BD96", nose: "#38231C", red: "#D8503A", redd: "#A93825", redl: "#EE7B62", green: "#4F9A5C", greend: "#37753F", se: "#7F93A8", sed: "#5F7288", sel: "#A3B5C6", sep: "#D5DEE6", blue: "#2F66A8", blued: "#224C80", bluel: "#5A8CC8", duck: "#F6C93F", duckd: "#D9A31F", beak: "#EE8A2E", yel: "#F6C93F", yeld: "#D9A31F",
  slug: "#D9B48A", slugd: "#B78F63", slugl: "#EBCDA9", shell: "#C8704A", shelld: "#9C4F2F", shelll: "#E09A72", wall: "#F6E6C6", walld: "#DCC49A", roof: "#C2553B", roofd: "#973D28", glass: "#8CC7DE", wood: "#A8744A", woodd: "#7E5433", sail: "#FFF8E8", saild: "#E6D8BA", steel: "#7C8798" };
const DARK = { sky: "#22315C", skyl: "#2F4478", cloud: "#3F5490", sun: "#F6E7BC", hill: "#2C5560", hilld: "#234650", sea: "#1F5674", sead: "#18465F", seal: "#3E7F9C", deck: "#6E563F", deckd: "#55412F", deckl: "#87694D", post: "#4E3A2A", postd: "#3A2A1E", ink: "#EDEFF7", paper: "#1C2540", paperd: "#46547F", white: "#E9EEF6",
  ot: "#8E674B", otd: "#694933", otl: "#A98061", cream: "#DCC6A6", creamd: "#B79F7C", nose: "#1E1310", red: "#CB4E3A", redd: "#95382A", redl: "#E0735C", green: "#58A266", greend: "#3D7547", se: "#8397AD", sed: "#5E7087", sel: "#A2B3C5", sep: "#C3CEDA", blue: "#4C82C2", blued: "#35609A", bluel: "#7BA6DA", duck: "#E3B73A", duckd: "#B98D1E", beak: "#DD8030", yel: "#E3B73A", yeld: "#B98D1E",
  slug: "#C29E78", slugd: "#957353", slugl: "#D9B994", shell: "#BB6946", shelld: "#874530", shelll: "#D38E69", wall: "#CDBE9F", walld: "#A6967A", roof: "#AC4B36", roofd: "#7D3427", glass: "#5C93AC", wood: "#8A6040", woodd: "#61422C", sail: "#C9CFDC", saild: "#9AA3B8", steel: "#8A94A8" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--g-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, c, s) => g(`translate(${x} ${y})`, k(c, s));
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const FY = 566;

/* ---------- Letters on plates; the apostrophe is round ---------- */
const PLATE = (ch, w = 52, h = 64) => `${rect("ink", -w / 2, -h / 2, w, h, 9)}${rect("paper", -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 6)}<text x="0" y="${r1(h * 0.2)}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="${r1(h * 0.66)}" font-weight="700" fill="${v("ink")}">${ch}</text>`;
const MARK = (s = 1) => `${o("ink", 0, 0, r1(24 * s))}${o("paper", 0, 0, r1(20 * s))}${g(`translate(0 ${r1(-8 * s)}) scale(${r1(s * 100) / 100 * 0.62})`, p("red", "M-12 0C-12-16 13-16 13 2C13 20 2 32-12 36C-4 26 1 20 1 12C-6 13-12 8-12 0Z"))}`;
/* A word on plates from x: a "'" is the round one, set a little high. */
const WORD = (word, x, y, w = 52, h = 64, gap = 5) => { let at = x, out = ""; for (const ch of word) { if (ch === " ") { at += w * 0.7; continue; } const mk = ch === "'", ww = mk ? h * 0.62 : w; out += g(`translate(${r1(at + ww / 2)} ${mk ? r1(y - h * 0.24) : y})`, mk ? MARK(h / 80) : PLATE(ch, w, h)); at += ww + gap; } return out; };

/* ---------- The harbor ---------- */
const BOAT = (c, d, li, plates = "") => `${l("post", 9, "M30-52V-250")}${p("saild", "M38-240C96-190 116-130 118-74H38Z")}${p("sail", "M38-240C78-190 92-130 92-74H38Z")}${p("sail", "M20-214C-22-170-46-124-52-74H20Z")}${p(li, "M30-250C52-258 62-240 84-246L78-226C60-222 50-236 30-230Z")}${p(d, "M-190-60H190C182-18 150 6 118 8H-116C-154 4-182-20-190-60Z")}${p(c, "M-190-60H150C140-18 104 4 78 8H-116C-154 4-182-20-190-60Z")}${rect(li, -194, -70, 388, 13, 5)}${plates}`;
const RIPPLE = (x, y, w) => l("seal", 5, `M${x} ${y}q${w / 4}-7 ${w / 2} 0t${w / 2} 0`, ' opacity=".9"');
const HARBOR = `${p("sky", "M-1500-900H2700V420H-1500Z")}${p("skyl", "M-1500 190H2700V330H-1500Z", ' opacity=".65"')}${o("sun", 370, 104, 60, ' opacity=".4"')}${o("sun", 370, 104, 38)}
${p("cloud", "M560 116C566 92 594 88 608 100C622 74 664 78 672 104C694 98 710 114 704 130H566C554 130 554 120 560 116Z", ' opacity=".9"')}${p("cloud", "M1010 84C1014 66 1036 62 1048 72C1060 52 1092 56 1098 76C1116 72 1128 84 1124 96H1014C1004 96 1004 88 1010 84Z", ' opacity=".85"')}
${p("hill", "M-1500 306C-600 220 0 250 260 272C470 240 700 290 900 262C1100 230 1400 270 2700 240V360H-1500Z")}${p("hilld", "M-1500 330C-300 270 200 316 520 300C800 288 1000 316 1300 290C1800 270 2300 310 2700 290V360H-1500Z")}
${p("sea", "M-1500 316H2700V640H-1500Z")}${p("sead", "M-1500 400C-300 388 300 412 800 400S2000 396 2700 404V640H-1500Z", ' opacity=".6"')}${[[60, 350, 60], [250, 384, 50], [470, 344, 64], [690, 372, 54], [930, 346, 60], [1120, 384, 50], [560, 424, 60], [860, 430, 54], [330, 436, 50]].map((a) => RIPPLE(...a)).join("")}`;
const PIER = `${[-60, 150, 352, 560, 770, 980, 1190].map((x) => `${rect("postd", x, 440, 30, 60, 5)}${rect("post", x, 440, 20, 60, 5)}${el("deckl", x + 14, 440, 16, 5)}`).join("")}${p("deck", "M-1500 484H2700V1700H-1500Z")}${p("deckl", "M-1500 484H2700V496H-1500Z")}${l("deckd", 4, list(24, (i) => `M${-420 + i * 92} 498L${-500 + i * 98} 640`), ' opacity=".6"')}${p("deckd", "M-1500 606H2700V612H-1500Z", ' opacity=".5"')}`;
const FLAGS = `${l("ink", 3, "M-40 60C200 128 420 122 640 40", ' opacity=".55"')}${[[74, 87, "red"], [171, 101, "yel"], [267, 107, "blue"], [361, 103, "red"], [441, 93, "yel"], [521, 77, "blue"]].map(([x, y, c]) => p(c, `M${x} ${y}L${x + 44} ${y + 3}L${x + 40} ${y + 40}C${x + 26} ${y + 30} ${x + 18} ${y + 40} ${x + 6} ${y + 34}Z`)).join("")}`;

/* ---------- The otters: their feet at nought ---------- */
const OHEAD = `${o("otd", -36, -28, 12)}${o("otd", 36, -28, 12)}${o("otl", -36, -28, 6)}${o("otl", 36, -28, 6)}${p("otd", "M-50 0C-52-52 52-52 50 0C48 32 24 42 0 42S-48 32-50 0Z")}${p("ot", "M-50 0C-52-50 38-52 38 0C36 30 16 42-4 42C-26 42-48 32-50 0Z")}${p("creamd", "M-36 18C-30 0-12-2 0 8C12-2 30 0 36 18C30 38 14 42 0 42S-30 38-36 18Z")}${p("cream", "M-36 18C-30 0-12-2 0 8C10 0 24 0 28 16C24 36 10 41-2 41C-16 41-30 36-36 18Z")}${p("nose", "M-10 5C-10-3 10-3 10 5C10 11 4 14 0 14S-10 11-10 5Z")}${l("nose", 3.5, "M0 14V20M-9 22C-5 27-1 26 0 21C1 26 5 27 9 22")}${o("ink0", -20, -8, 5.4)}${o("ink0", 20, -8, 5.4)}${o("white", -21.7, -10, 1.8)}${o("white", 18.3, -10, 1.8)}${l("otd", 2.4, "M-22 20L-48 16M-22 26L-46 30M22 20L48 16M22 26L46 30", ' opacity=".7"')}`;
const OARM = `${p("otd", "M-13-2C-13-15 13-15 13-2L10 56C9 70-9 70-10 56Z")}${p("ot", "M-13-2C-13-14 4-14 4-2L2 56C1 66-9 66-10 56Z")}`;
const PADDLE = `${rect("woodd", -5, -120, 10, 200, 5)}${rect("wood", -5, -120, 6, 200, 3)}${p("greend", "M-22-200C-22-222 22-222 22-200L16-124C14-112-14-112-16-124Z")}${p("green", "M-22-200C-22-220 10-220 10-200L6-124C4-114-14-114-16-124Z")}${rect("greend", -14, 78, 28, 12, 6)}`;
const OTTER = (scarf, extra = "") => `${el("deckd", 4, 0, 62, 8, ' opacity=".8"')}${p("otd", "M30-22C70-20 104-34 112-62C124-60 126-40 114-24C96 0 58 6 24 2Z")}${el("otd", -22, -6, 24, 11)}${el("otd", 22, -6, 24, 11)}${p("otd", "M-44-10C-60-70-46-140-30-152H30C46-140 60-70 44-10C26 2-26 2-44-10Z")}${p("ot", "M-44-10C-60-70-46-140-30-152H14C30-130 38-70 22-6C6 0-30 0-44-10Z")}${p("cream", "M-24-14C-36-66-26-118-16-134H16C26-118 36-66 24-14C12-6-12-6-24-14Z")}${extra}${joint(-36, -128, "g-la", OARM)}${joint(36, -128, "g-ra", OARM)}${p(scarf, "M-36-160C-18-142 18-142 36-160L40-140C20-122-20-122-40-140Z")}${k("g-wind", p(scarf, "M30-150C56-164 76-140 104-152L100-130C76-120 58-142 32-132Z"))}${g("translate(0 -192)", OHEAD)}`;
const SWIM = (x, y, s, t) => g(`translate(${x} ${y}) scale(${s})`, `${g(`rotate(${t} 0 0)`, `${l("ot", 20, "M-40 20C-70 12-88-8-104-2")}${o("otd", -106, -2, 11)}${l("otd", 20, "M42 26C66 34 82 30 96 38")}${OHEAD}`)}${p("sea", "M-130 30C-90 18-60 42 0 32S90 18 130 32V62H-130Z")}${p("sead", "M-130 30C-90 18-60 42 0 32S90 18 130 32V62H-130Z", ' opacity=".6"')}${l("seal", 5, "M-126 32C-90 20-60 42 0 33S90 20 126 32M-80 48C-40 40 30 52 84 46")}`);
const SWIMMERS = k("g-swim", `${SWIM(420, 400, 0.86, -8)}${SWIM(630, 418, 0.96, 5)}${SWIM(842, 398, 0.86, -5)}`);

/* ---------- The seals ---------- */
const HAT = `${p("blued", "M-66 2C-60-12 60-12 66 2C58 16-58 16-66 2Z")}${p("blue", "M-66 0C-60-12 46-12 52 0C40 10-58 12-66 0Z")}${p("blued", "M-42-4C-44-52 44-52 42-4C20 6-20 6-42-4Z")}${p("blue", "M-42-4C-44-50 26-52 28-4C10 4-24 5-42-4Z")}${l("bluel", 5, "M-30-18C-28-32-18-38-8-40", ' opacity=".8"')}${p("paper", "M-42-12C-20-3 20-3 42-12V-4C20 6-20 6-42-4Z", ' opacity=".9"')}`;
const SEAL = `${el("deckd", 20, 2, 116, 10, ' opacity=".8"')}${p("sed", "M60-30C96-40 116-62 138-54C148-46 136-32 124-26C142-24 150-10 138-2C116 6 80 4 50 2Z")}${p("sed", "M-72 0C-92-70-66-190 0-196C66-190 94-80 84 0C40 10-40 10-72 0Z")}${p("se", "M-72 0C-92-70-66-190 0-196C40-190 62-90 48 4C10 9-44 8-72 0Z")}${p("sep", "M-46-4C-60-60-44-108-6-112C32-108 48-60 34-2C10 5-26 4-46-4Z")}${p("sed", "M-66-50C-92-40-108-14-100-2C-80 0-62-14-56-30Z")}${p("sed", "M66-50C92-40 106-14 98-2C78 0 60-14 56-30Z")}
${el("sel", -13, -124, 20, 15)}${el("sel", 13, -124, 20, 15)}${p("nose", "M-9-137C-9-144 9-144 9-137C9-131 4-128 0-128S-9-131-9-137Z")}${l("nose", 3.4, "M0-128V-121M-9-118C-5-113 0-114 0-119C0-114 5-113 9-118")}${o("ink0", -27, -150, 7.5)}${o("ink0", 27, -150, 7.5)}${o("white", -29.5, -153, 2.6)}${o("white", 24.5, -153, 2.6)}${l("sed", 2.4, "M-26-126L-54-130M-26-120L-52-116M26-126L54-130M26-120L52-116")}`;
const SEALS = `${joint(500, FY, "g-seal1", `${SEAL}${g("translate(0 -186)", HAT)}${k("g-hat2", g("translate(0 -224)", HAT))}`)}${joint(770, FY, "g-seal2", `${SEAL}${k("g-hat3", g("translate(0 -186)", HAT))}${k("g-wonder", l("ink", 5, "M-44-172C-38-178-28-178-22-174M22-180C30-184 38-182 44-176"))}`)}`;

/* ---------- The children and the kite ---------- */
const DUCK = (c, up) => `${el("deckd", 0, 0, 40, 6, ' opacity=".8"')}${rect("beak", -17, -16, 9, 14, 3)}${rect("beak", 8, -16, 9, 14, 3)}${el("beak", -15, -2, 13, 5)}${el("beak", 13, -2, 13, 5)}${p("duckd", "M-42-50C-44-84 44-84 42-48C40-16 18-10 0-10S-40-18-42-50Z")}${p("duck", "M-42-50C-44-82 28-84 28-48C26-20 10-11-6-11C-26-12-40-24-42-50Z")}${o("duckd", 0, -96, 33)}${o("duck", -4, -98, 29)}${p("duckd", "M-6-128C-12-142 0-146 2-134C8-146 18-138 8-126Z")}${p("beak", "M22-100L50-94L24-84C18-88 18-96 22-100Z")}${o("ink0", 10, -104, 4.4)}${o("white", 8.7, -105.6, 1.5)}${p(c, "M-28-74C-12-62 14-62 28-74L30-62C14-50-14-50-30-62Z")}${p("duckd", up ? "M26-58C44-70 56-88 62-100L74-92C70-68 50-44 32-40Z" : "M-30-54C-48-46-54-34-52-26C-38-28-28-36-24-44Z")}`;
const KITE = `${l("ink", 3, "M0 0C-60 120-180 260-300 352", ' opacity=".75"')}${g("rotate(24)", `${p("redd", "M0-84L56-6L0 88L-56-6Z")}${p("red", "M0-84L56-6H-56Z")}${p("yel", "M0 88L-56-6H0Z")}${p("yeld", "M0 88L56-6H0Z")}${l("ink", 4, "M0-84V88M-56-6H56")}`)}${l("blue", 6, "M-36 80C-10 110-50 130-20 158S-40 196-14 214")}${p("blue", "M-22 122l-22-6l4 20zM-22 122l20-10l2 22zM-28 172l-20-8l2 22zM-28 172l22-6l-2 20z")}`;
const PLAY = k("g-play", `${joint(792, 142, "g-kite", KITE)}${g("translate(404 560) scale(.62)", OTTER("green"))}${g("translate(486 566) scale(.98)", DUCK("red", 1))}${g("translate(345 572) scale(.86)", DUCK("blue", 0))}
${rect("woodd", 540, 470, 396, 104, 8)}${rect("wood", 540, 470, 388, 98, 8)}${rect("woodd", 532, 462, 412, 16, 5)}${k("g-w0", WORD("childrens'", 552, 524, 32, 50, 3.4))}${k("g-w1", WORD("children's", 552, 524, 32, 50, 3.4))}`);

/* ---------- The snail ---------- */
const STALKS = `${l("slugd", 13, "M-150-60C-166-100-176-124-178-150M-128-64C-134-106-136-130-132-160")}${l("slug", 8, "M-152-60C-168-100-178-124-180-150M-130-64C-136-106-138-130-134-160")}${o("white", -180, -158, 17)}${o("white", -133, -168, 17)}${o("ink0", -184, -157, 7.5)}${o("ink0", -137, -167, 7.5)}${o("white", -186.5, -160, 2.4)}${o("white", -139.5, -170, 2.4)}`;
const SNAIL = k("g-snail", `${el("deckd", 20, 2, 224, 12, ' opacity=".8"')}${k("g-s0", `${p("walld", "M-160 0V-196H170V0Z")}${p("wall", "M-160 0V-196H136V0Z")}${p("roofd", "M-190-190L-10-318L204-190L190-176H-178Z")}${p("roof", "M-190-190L-10-318L150-190V-176H-178Z")}${rect("roofd", 78, -312, 36, 66, 4)}${rect("woodd", -34, -118, 74, 118, 8)}${rect("wood", -34, -118, 64, 118, 8)}${o("yel", 18, -56, 5)}${rect("woodd", 74, -138, 66, 66, 6)}${rect("glass", 80, -132, 54, 54, 4)}${l("woodd", 5, "M107-132V-78M80-105H134")}${rect("woodd", -128, -138, 62, 62, 6)}${rect("glass", -122, -132, 50, 50, 4)}${l("woodd", 5, "M-97-132V-82M-122-107H-72")}${g("translate(6 -128)", STALKS)}`)}
${k("g-s1", `${STALKS}${p("slugd", "M-190-22C-196-70-150-88-122-62C-108-44-90-34-60-34H150C190-34 220-18 240 0H-168C-184 0-188-8-190-22Z")}${p("slug", "M-190-22C-196-68-154-84-128-60C-112-42-92-30-60-30H140C170-30 196-20 210-6H-168C-184-6-188-12-190-22Z")}${l("slugd", 4, "M-180-22C-174-12-162-12-156-20")}${o("shelld", 36, -124, 112)}${o("shell", 28, -130, 102)}${l("shelld", 13, "M118-112C116-186 30-222-24-178C-72-136-48-52 20-54C74-58 90-124 46-146C10-160-20-128-2-104C10-92 30-98 28-114")}${l("shelll", 8, "M-52-150C-44-184-14-206 18-208", ' opacity=".9"')}`)}`);

/* ---------- The harbor board ---------- */
const BOARDX = 630;
const LETTERS = (t, w = 74) => { const W = [...t].reduce((n, c) => n + (c === " " ? w * 0.7 : (c === "'" ? 92 * 0.62 : w) + 7), -7); return [BOARDX - W / 2, W]; };
const ROW = (t, w = 74) => WORD(t, LETTERS(t, w)[0], 236, w, 92, 7);
const BOARD = k("g-board", `${rect("postd", 424, 150, 26, 420, 5)}${rect("post", 424, 150, 17, 420, 5)}${rect("postd", 812, 150, 26, 420, 5)}${rect("post", 812, 150, 17, 420, 5)}${rect("woodd", 372, 148, 520, 176, 14)}${rect("wood", 372, 148, 510, 168, 14)}${l("woodd", 4, "M392 204H862M392 262H862", ' opacity=".5"')}
${k("g-t0", ROW("it is"))}${k("g-t1", ROW("its"))}${k("g-t2", ROW("it's"))}${k("g-t3", ROW("They'll", 58))}
${k("g-blown", `${g("translate(858 120) rotate(24)", PLATE("i", 62, 78))}${l("ink", 6, "M700 128C740 108 772 120 800 112M716 98C752 80 780 92 806 86M740 150C770 140 788 146 806 140", ' opacity=".75"')}`)}`);
const CROWD = k("g-crowd", `${g("translate(360 572) scale(.8)", SEAL + g("translate(0 -186)", HAT))}${g("translate(900 576) scale(.8)", SEAL + g("translate(0 -186)", HAT))}${g("translate(480 574) scale(.9)", OTTER("red"))}${g("translate(596 576) scale(.95)", DUCK("red", 0))}${g("translate(684 578) scale(.95)", DUCK("blue", 1))}${g("translate(778 578) scale(.68)", OTTER("green"))}`);

const TESSBOAT = k("g-tboat", g("translate(668 420)", BOAT("red", "redd", "redl", WORD("Tess's", -150, -22, 46, 54, 5))));
const TESS = k("g-tess", OTTER("red", `${k("g-pad", g("translate(58 -92)", PADDLE))}`));

export const svg = `<svg class="g-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${HARBOR}${FLAGS}${g("translate(1096 436) scale(.92)", BOAT("blue", "blued", "bluel"))}${g("translate(128 430) scale(.7)", BOAT("yel", "yeld", "paper"))}${k("g-rboat", g("translate(770 428) scale(.7)", BOAT("red", "redd", "redl")))}${SWIMMERS}${TESSBOAT}${PIER}${k("g-seals", SEALS)}${PLAY}${SNAIL}${BOARD}${CROWD}${TESS}${k("g-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".g-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, x, cls, css) => `${S}[data-view="${view}"]${at(n, x)} ${cls}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1) => `transform:translate(${x}px,${y}px)${s === 1 ? "" : ` scale(${s})`}`;
export const css = `${S}{${vars(LIGHT)};--g-ink0:#1E1B30}[data-theme="dark"] ${S}{${vars(DARK)};--g-ink0:#12101F}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .4s}
:is(.g-pad,.g-swim,.g-tboat,.g-hat2,.g-wonder,.g-play,.g-w1,.g-snail,.g-s1,.g-board,.g-t1,.g-t2,.g-t3,.g-blown,.g-crowd){opacity:0}
${on("view", ["quay", "hats"], ".g-tess", to(394, FY))}${on("view", ["paddle", "boat"], ".g-tess", to(620, FY + 6, 1.24))}${on("view", ["kite", "snail", "board"], ".g-tess", to(1130, FY))}
${S} .g-la{transform:rotate(12deg)}${S} .g-ra{transform:rotate(-12deg)}
${on("view", ["quay"], ".g-seal1", "transform:translate(130px,0) scale(.86)")}${on("view", ["quay"], ".g-seal2", "transform:translate(70px,0) scale(.86)")}${on("view", ["paddle", "boat", "kite", "snail", "board"], ".g-seals", HIDE)}
${on("view", ["paddle", "boat"], ".g-rboat", HIDE)}${on("view", ["board"], ".g-rboat", HIDE)}
${inv("paddle", "paddle", 0, ".g-swim", SHOW)}${inv("paddle", "paddle", 0, ".g-tess", `${HIDE};${to(620, FY + 60, 1.24)}`)}${inv("paddle", "paddle", 1, ".g-pad", SHOW)}${inv("paddle", "paddle", 1, ".g-ra", "transform:rotate(-40deg)")}
${on("view", ["boat"], ".g-tboat", SHOW)}${on("view", ["boat"], ".g-pad", SHOW)}${on("view", ["boat"], ".g-tess", to(382, FY + 10, 1.02))}${on("view", ["boat"], ".g-ra", "transform:rotate(-40deg)")}
${on("view", ["hats"], ".g-tess", to(1090, FY))}${inv("hats", "hats", 0, ":is(.g-hat2,.g-wonder)", SHOW)}${inv("hats", "hats", 0, ".g-hat3", HIDE)}${on("hats", [1], ".g-hat3", SHOW)}
${on("view", ["kite"], ".g-play", SHOW)}${inv("kite", "kite", 1, ".g-w1", SHOW)}${inv("kite", "kite", 1, ".g-w0", HIDE)}${on("view", ["kite"], ".g-rboat", HIDE)}
${on("view", ["snail"], ".g-snail", `${SHOW};${to(640, FY + 6)}`)}${on("snail", [1], ".g-s1", SHOW)}${on("snail", [1], ".g-s0", HIDE)}${on("view", ["snail"], ".g-rboat", HIDE)}
${on("view", ["board"], ".g-board", SHOW)}${on("board", [1, 2, 3], ".g-t0", HIDE)}${on("board", [1], ".g-t1", SHOW)}${on("board", [2], ".g-t2", SHOW)}${on("board", [3], ".g-t3", SHOW)}${on("board", [1], ".g-blown", SHOW)}${inv("board", "board", 3, ".g-crowd", SHOW)}${inv("board", "board", 3, ".g-tess", `${HIDE};${to(1130, FY)}`)}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .g-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "quay", paddle: 0, hats: 1, kite: 0, snail: 0, board: 0 };
export const story = {
  id: "apostrophe", title: "The apostrophe", after: "", ages: "Age 11 and up", grain: "line",
  about: "Put the apostrophe where it belongs, and a harbor comes right.",
  start: { set: { ...START }, look: "A small harbor on a windy morning. Three sailboats are tied up behind a pier. On the pier stand an otter in a red scarf and two seals in blue hats." },
  pages: [
    { lines: ["To show one owner, add an apostrophe and s."], beats: [
      b(0, 3, { view: "paddle" }, "Three otters paddle beside the pier.", "", "turn"),
      b(0, 8, {}, "With no apostrophe, the otters seem to paddle.")] },
    { lines: ["The otter's paddle was green."], before: ["The otters paddle was green."], fault: ["otters paddle"], beats: [
      b(0, 1, { paddle: 1 }, "Now there is one otter, and the green paddle is hers.", "An otter in a red scarf stands on the pier. She holds a green paddle.", "bright")] },
    { lines: ["For one owner whose name ends in s, usually do the same: Tess's boat."], beats: [
      b(0, 6, { view: "boat" }, "The otter is Tess. Behind her is her red boat.", "", "turn"),
      b(0, 12, {}, "The plates on the boat say \"Tess's,\" with an apostrophe and one more s. Some writers leave out that last s.", "Tess the otter stands beside her red boat. Letters on plates on its side say \"Tess's.\" The apostrophe has a round plate.", "bright")] },
    { lines: ["When a word for many owners ends in s, add only an apostrophe."], beats: [
      b(0, 5, { view: "hats", hats: 0 }, "One seal wears two blue hats, and the other has none.", "", "turn"),
      b(0, 12, {}, "The apostrophe comes after one seal. One seal seems to own both hats.")] },
    { lines: ["The two seals' hats were blue."], before: ["The two seal's hats were blue."], fault: ["seal's hats"], beats: [
      b(0, 2, { hats: 1 }, "The apostrophe comes after the s now, and each seal has a hat.", "Two seals sit on the pier, each in a blue hat.", "bright")] },
    { lines: ["When a word for many owners ends without s, add an apostrophe and s."], beats: [
      b(0, 5, { view: "kite" }, "Two ducklings and a young otter fly a kite from the pier. The plates on the kite's box say \"childrens',\" with the apostrophe at the end.", "", "turn"),
      b(0, 12, {}, "\"Children\" is already a word for many. There is no word \"childrens.\"")] },
    { lines: ["The children's kite flew high."], before: ["The childrens' kite flew high."], fault: ["childrens'"], beats: [
      b(0, 1, { kite: 1 }, "The apostrophe moves to stand before the s.", "Two ducklings and a young otter fly a red and yellow kite. The plates on its box say \"children's,\" with the apostrophe before the s.", "bright")] },
    { lines: ["Such words as \"its\" and \"yours\" show an owner with no apostrophe."], beats: [
      b(0, 4, { view: "snail" }, "On the pier is a little house with a snail's eyes.", "", "turn"),
      b(0, 10, {}, "\"It's\" is short for \"it is.\" The words seem to say that the snail is a house.")] },
    { lines: ["The snail carried its house."], before: ["The snail carried it's house."], fault: ["it's"], beats: [
      b(0, 3, { snail: 1 }, "Now it is a snail again, and the shell is its house.", "A big snail with a round shell on its back is on the pier.", "bright")] },
    { lines: ["Two words run together into one, as in \"don't,\" take an apostrophe."], beats: [
      b(0, 2, { view: "board" }, "A large board stands on the pier, with letters on plates. It says \"it is.\"", "", "turn"),
      b(0, 6, { board: 1 }, "The wind takes an i, and the letters close up.", "", "low"),
      b(0, 11, {}, "With no apostrophe, \"its\" shows an owner.")] },
    { lines: ["It's too windy to sail."], before: ["Its too windy to sail."], fault: ["Its"], beats: [
      b(0, 0, { board: 2 }, "The apostrophe stands where the i was.", "On the board, letters on plates say \"it's.\" The apostrophe has a round plate.", "bright")] },
    { lines: ["They'll all sail tomorrow."], beats: [
      b(0, 0, { board: 3 }, "The board says \"They'll\" now.", "", "turn"),
      b(0, 3, {}, "All the animals stand together on the pier.", "All the animals stand on the pier under a board that says \"They'll\": two seals, two otters, and two ducklings.", "bright")] },
  ],
  cover: { ...START, view: "hats", hats: 1 },
  sounds: {
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
