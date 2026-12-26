/* What the units of Music share (plans/music.md): their tune, their colors, and the room they stand in.
   `room(pre)` gives a drawing its own copy, under the prefix of its classes and colors. */

const half = [["G4", 1], ["A4", 1], ["B4", 1], ["G4", 1]], up = [["B4", 1], ["C5", 1], ["D5", 2]];
const bells = [["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 1], ["G4", 1]], din = [["G4", 1], ["D4", 1], ["G4", 2]];
export const TUNE = [...half, ...half, ...up, ...up, ...bells, ...bells, ...din, ...din];

export function room(pre) {
  const r1 = (n) => Math.round(n * 10) / 10;
  const v = (n) => `var(--${pre}-${n})`;
  const LIGHT = { wall: "#F3DFC0", walld: "#E6CBA2", table: "#A8683F", tabled: "#834C2B", tablel: "#C48255", box: "#D9994F", boxd: "#A96D2C", boxl: "#EDB970", hole: "#5B3417", ink: "#2B2433", paper: "#FFFBF0", paperd: "#DCCFB4", rule: "#CDBE9F", dim: "#8C7F68", str: "#FFF6DC", strd: "#6E5230", red: "#D93A35", redd: "#9E2320", barn: "#B4453A", barnd: "#8A2F28", barnl: "#C96254", grass: "#8DB56B", grassd: "#6C9450", sky: "#BFE0EA", stone: "#9AA1AE", stoned: "#6F7685", stonel: "#C0C6D0", cop: "#D07C45", copd: "#9C5427", copl: "#E9A470", skin: "#F7ECD4", metal: "#C9CFD8", metald: "#7F8896", metall: "#EEF1F5", blue: "#4470B4", soft: "#4470B4", blued: "#2C4F88", night: "#33406E", moon: "#FFE9A6", face: "#EBC19C", faced: "#C99670", hair: "#6A4327", stick: "#6E5230", linen: "#FFFDF6", linend: "#DDD2BA" };
  const DARK = { wall: "#2B2A44", walld: "#232238", table: "#5E3A28", tabled: "#42271A", tablel: "#7A4E37", box: "#B67C3C", boxd: "#855321", boxl: "#D09A55", hole: "#3A2110", ink: "#F3EEE2", paper: "#3A3750", paperd: "#1E1D30", rule: "#57536F", dim: "#A19DB8", str: "#FFF6DC", strd: "#20182C", red: "#F0574F", redd: "#A92E2A", barn: "#8E3A33", barnd: "#6A2824", barnl: "#A5524A", grass: "#3F6550", grassd: "#325242", sky: "#26345A", stone: "#7F8798", stoned: "#5B6272", stonel: "#A4ACBB", cop: "#B96C3B", copd: "#844623", copl: "#D79261", skin: "#E3D8BF", metal: "#A9B0BC", metald: "#666F7E", metall: "#D5DAE2", blue: "#4F79BC", soft: "#8FB2E8", blued: "#33558C", night: "#182040", moon: "#F4DE9C", face: "#D9AE8A", faced: "#AD7D5B", hair: "#4E3120", stick: "#A98A5E", linen: "#E4DDCF", linend: "#B4AB9B" };
  const vars = (q) => Object.entries(q).map(([n, c]) => `--${pre}-${n}:${c}`).join(";");
  const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
  const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
  const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
  const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
  const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
  const g = (t, s) => `<g transform="${t}">${s}</g>`;
  const k = (c, s) => `<g class="${pre}-${c}">${s}</g>`;
  const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;

  /* What hangs at the two ends of a wide picture: a window with the bell tower in it, and a guitar. */
  const TOWER = `${rect("tabled", 34, 60, 150, 236, 10)}${rect("night", 44, 70, 130, 216, 5)}${o("moon", 148, 100, 15)}${p("copd", "M66 172L96 116L126 172Z")}${rect("stone", 70, 170, 52, 116)}${rect("night", 82, 184, 28, 34, 14)}${p("copl", "M86 212C90 208 88 194 96 194S102 208 106 212Z")}${l("tabled", 6, "M109 70V286M44 178H174")}`;
  const GUITAR = g("translate(1150 190) rotate(7)", `${l("stick", 4, "M0-150V-132")}${rect("tabled", -9, -132, 18, 150, 3)}${rect("tabled", -15, -146, 30, 34, 5)}${p("boxd", "M0-10C34-14 42 14 34 36C28 54 58 66 56 100C54 140 24 150 0 150S-54 140-56 100C-58 66-28 54-34 36C-42 14-34-14 0-10Z")}${p("box", "M0-4C28-8 36 14 28 36C22 58 50 68 49 100C47 134 22 142 0 142S-47 134-49 100C-50 68-22 58-28 36C-36 14-28-8 0-4Z")}${o("hole", 0, 58, 17)}${rect("tabled", -22, 106, 44, 8, 3)}${l("str", 1.6, "M-7.5-128V108M-4.5-128V108M-1.5-128V108M1.5-128V108M4.5-128V108M7.5-128V108")}`);
  const FLOORS = `${rect("wall", -1500, -900, 4260, 1300)}${[...Array(30)].map((_, i) => rect("walld", -1480 + i * 140, -900, 6, 1290)).join("")}${rect("tabled", -1500, 384, 4260, 1200)}${rect("table", -1500, 384, 4260, 16)}${rect("tablel", -1500, 384, 4260, 4)}${TOWER}${GUITAR}`;

  /* A finger, from above, which stops the string. */
  const FINGER = `${p("blued", "M700-20H812V44H700Z")}${rect("linen", 694, 34, 124, 24, 8)}${p("faced", "M704 58H808C814 96 806 124 792 138L784 144C786 170 786 192 782 212C780 226 756 226 754 212L748 150C718 148 702 110 704 58Z")}${p("face", "M708 58H796C800 94 794 122 780 134L776 138C778 168 778 190 775 210C772 219 760 219 758 210L752 142C724 142 708 104 708 58Z")}${l("faced", 3, "M744 100C742 116 744 130 752 142M772 104C772 118 774 128 776 138")}${rect("linen", 760, 188, 14, 20, 6)}`;

  /* The head of the style sheet: the colors in both themes, and the letters. */
  const S = `.${pre}-pic`;
  const head = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("wall")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S} .${pre}-sign{font-family:Georgia,"Times New Roman",serif;font-style:italic}`;
  return { r1, v, vars, p, l, o, el, rect, g, k, T, FLOORS, FINGER, S, head };
}
