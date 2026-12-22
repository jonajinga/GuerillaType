/* Where a pet sleeps, eats and plays: beds, perches, the tank, the bat's
   box, the hammock, the owl's books, bowls, toys and two little houses,
   drawn from the quarters kit on the 48 square, standing on y 44.

   These are things, so they keep their own colors (STANDARD, section 6):
   wood, straw, brass, canvas, and the fabric you choose. A fabric is
   three CSS variables, so one drawing takes any of them:
     --fbf   the cloth: a color, or url(#pf-<id>) for a printed fabric
     --nm    the thread or paint of the name on it (cream on a dark
             cloth, dark on a light one: 3:1 or more either way)
   Its shade and light are the standard's mix laid over it (LO_OVER is the
   base mixed 22 percent toward black, HI_OVER 18 percent toward white),
   so a printed fabric shades exactly as a plain one does.

   A home is { back, front, seat }: back is drawn behind the pet, front in
   front of it, and seat [x, y, k] places the pet (its foot line y 44 goes
   to y, its middle to x, at scale k). The name is set in the site's
   fonts (Inter, JetBrains Mono, EB Garamond) on the home's own plate. */

import { sh, fl, ln, at, C, ell, rect, poly, smooth, r2, inside, within, contact, metal, glint, plank, leaf, leaves, LO_OVER, HI_OVER, bandTones, bandHex, mix, star } from "../quarters/kit.mjs";
import { FABRICS as DEPOT } from "../depot/draw.mjs";
import { measure } from "./outline.mjs";

export const CLOTH = { base: "var(--fbf)", tri: [HI_OVER, "var(--fbf)", LO_OVER] };
const FAB = [HI_OVER, "var(--fbf)", LO_OVER];
const cloth = (d, o = {}) => sh(d, FAB, o);

/* ---- fabrics -------------------------------------------------------- */
/* Plain cloths: the bandana colors and the Depot's solids. */
export const SOLIDS = [
  ["red", "Red", "#C8372D"], ["orange", "Orange", "#C9661C"], ["gold", "Gold", "#B08A12"], ["green", "Green", "#3E8E4F"], ["teal", "Teal", "#1F8585"],
  ["blue", "Blue", "#2F6FD0"], ["purple", "Purple", "#8350C8"], ["pink", "Pink", "#C94C78"], ["olive", "Olive drab", "#6E7D2C"], ["coyote", "Coyote", "#A57A43"],
  ["slate", "Slate", "#5E7790"], ["cream", "Cream", "#E9DFC6"],
];
/* Printed cloths: three of the Depot's bandana fabrics at a pet's scale,
   and five new prints for the pets. tile: the repeat on the 48 square. */
const pat = (id, w, h, body, tr = "") => `<pattern id="pf-${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"${tr ? ` patternTransform="${tr}"` : ""}>${body}</pattern>`;
export const PRINTS = {
  woodland: { name: "Woodland", ground: "#7C8A4E", def: () => pat("woodland", 44, 44, DEPOT.woodland.body(), "scale(.22)") },
  tiger: { name: "Tiger pattern", ground: "#D08A2C", def: () => pat("tiger", 40, 20, DEPOT.tiger.body(), "rotate(-12) scale(.24)") },
  stars: { name: "Star field", ground: "#1E3264", def: () => pat("stars", 30, 26, DEPOT.stars.body(), "scale(.2)") },
  ticking: { name: "Ticking stripes", ground: "#EFE6D2", def: () => pat("ticking", 5, 5, `<rect width="5" height="5" fill="#EFE6D2"/><rect x=".6" width="1.4" height="5" fill="#2F5C9A"/><rect x="2.8" width=".5" height="5" fill="#2F5C9A"/>`) },
  gingham: { name: "Gingham", ground: "#F2EEE4", def: () => pat("gingham", 4, 4, `<rect width="4" height="4" fill="#F2EEE4"/><rect width="2" height="4" fill="#8FC2C2"/><rect width="4" height="2" fill="#8FC2C2"/><rect width="2" height="2" fill="#1F8585"/>`) },
  paws: { name: "Paw prints", ground: "#E9DCC0", def: () => pat("paws", 10, 10, `<rect width="10" height="10" fill="#E9DCC0"/><g fill="#7A4E2D"><ellipse cx="3" cy="3.6" rx="1.3" ry="1.1"/><circle cx="1.6" cy="1.8" r=".5"/><circle cx="2.6" cy="1.3" r=".5"/><circle cx="3.6" cy="1.3" r=".5"/><circle cx="4.5" cy="1.9" r=".5"/><ellipse cx="8" cy="8.6" rx="1.3" ry="1.1"/><circle cx="6.6" cy="6.8" r=".5"/><circle cx="7.6" cy="6.3" r=".5"/><circle cx="8.6" cy="6.3" r=".5"/><circle cx="9.5" cy="6.9" r=".5"/></g>`) },
  bananas: { name: "Banana print", ground: "#3E8E4F", def: () => pat("bananas", 9, 9, `<rect width="9" height="9" fill="#3E8E4F"/><path d="M1.2,2.4C2.4,4 4.6,4 5.6,2.2L6,2.6C5,5 2.2,5.2.8,2.8Z" fill="#F0CD4A"/><path d="M5.4,6.6C6.4,8 8.2,8 9,6.4L9.3,6.8C8.4,8.8 6.2,9 5,7Z" fill="#F0CD4A"/>`) },
  keycaps: { name: "Keycaps", ground: "#2F5C9A", def: () => pat("keycaps", 6, 6, `<rect width="6" height="6" fill="#2F5C9A"/><rect x=".8" y=".8" width="3.6" height="3.6" rx=".6" fill="#D9D1BC"/><rect x="1.3" y="1.1" width="2.6" height="2.4" rx=".5" fill="#F4EFE2"/>`) },
};
/* A fabric's variables: its cloth and the name's thread, chosen for 3:1. */
const lumH = (h) => { const c = [1, 3, 5].map((i) => { let v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const CREAM = "#FBF3DF", THREAD_DARK = "#2A1F14";
export function fabricVars(id) {
  const solid = SOLIDS.find((s) => s[0] === id), p = PRINTS[id];
  const ground = solid ? solid[2] : p ? p.ground : "#1F8585";
  const cr = (a, b) => { const x = lumH(a), y = lumH(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const nm = cr(THREAD_DARK, ground) > cr(CREAM, ground) ? THREAD_DARK : CREAM;
  return { "--fbf": solid ? solid[2] : `url(#pf-${id})`, "--fbl": ground, "--nm": nm };
}
export const varsStyle = (v) => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
/* The collar's variables from a bandana color. */
export function collarVars(id) { const t = bandTones(bandHex(id)); return { "--cl": t[1], "--cl-lo": t[2] }; }

/* ---- the name, in the site's fonts ---------------------------------- */
export const LETTERING = {
  plain: { name: "Plain (Inter)", family: "'Inter GT',Inter,system-ui,sans-serif", weight: 600, k: 1 },
  typed: { name: "Typewriter (JetBrains Mono)", family: "'JetBrains Mono GT','JetBrains Mono',ui-monospace,monospace", weight: 500, k: 0.94 },
  book: { name: "Book (EB Garamond)", family: "'EB Garamond GT','EB Garamond',Georgia,serif", weight: 600, k: 1.16 },
};
/* The name. On cloth it is sewn on a small label in the cloth's plain
   color (--fbl, a print's ground), stitched round in the thread, so it
   reads the same on every print (the owner, November 28, 2026). On
   brass, wood or a fixed color it is set straight on the thing. */
export const nameText = (x, y, size, o = {}, fill = "var(--nm)") => {
  const key = o.lettering || "plain", L = LETTERING[key], fs = r2(size * L.k);
  const text = `<text class="pet-name" x="${r2(x)}" y="${r2(y)}" text-anchor="middle" font-family="${L.family}" font-weight="${L.weight}" font-size="${fs}" fill="${fill}">${o.name || ""}</text>`;
  if (fill !== "var(--nm)") return text;
  const w = measure(o.name || "", key, fs) + size * 1.1, h = size * 1.34, lx = x - w / 2, ly = y - size * 0.98, sw = r2(Math.max(0.2, size * 0.07)), inset = size * 0.2;
  return within(`<g class="pet-tag" data-x="${r2(x)}" data-size="${r2(size)}"><rect class="pet-label" x="${r2(lx)}" y="${r2(ly)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(size * 0.22)}" fill="var(--fbl)"/>`
    + `<rect class="pet-stitch" x="${r2(lx + inset)}" y="${r2(ly + inset)}" width="${r2(w - 2 * inset)}" height="${r2(h - 2 * inset)}" rx="${r2(size * 0.12)}" fill="none" stroke="var(--nm)" stroke-width="${sw}" stroke-dasharray="${r2(size * 0.22)} ${r2(size * 0.16)}"/>${text}</g>`);
};

/* ---- floor beds ----------------------------------------------------- */
export const BEDS = {};
/* The round bed: a bolster all round, a soft seat. */
BEDS.cushion = {
  name: "Round bed", grade: "standard",
  back: () => contact(24, 44, 22, 1.8) + cloth(smooth([[3, 40], [4.6, 32.6], [14, 29.6], [24, 29], [34, 29.6], [43.4, 32.6], [45, 40], [24, 41.4]]), { lo: [0, 1.4], hi: [0, 0.8] })
    + fl(ell(24, 38.6, 17.6, 4.6), "var(--fbf)") + fl(ell(24, 38.6, 17.6, 4.6), LO_OVER) + fl(ell(24, 39.4, 16.4, 3.6), LO_OVER),
  front: (o) => cloth(smooth([[2.6, 40.6], [5, 37.8], [24, 38.8], [43, 37.8], [45.4, 40.6], [43.6, 44.4], [24, 45.2], [4.4, 44.4]]), { lo: [0, 1.4], hi: [0, 0.9] })
    + at(2, ln("M7,42.6Q24,44.2 41,42.6", LO_OVER, 0.35, ` stroke-dasharray=".8 .7"`)) + (o.name ? nameText(24, 43.3, 3.3, o) : ""),
  seat: [24, 41.4, 0.86],
};
/* A straw basket with a blanket in your cloth. */
BEDS.basket = {
  name: "Straw basket", grade: "standard",
  back: () => contact(24, 44, 20, 1.8) + sh(rect(5, 30, 38, 10, 4), "straw", { lo: [0, 1], hi: [0, 0.6] }) + fl(rect(7, 32, 34, 7, 3), "straw-lo")
    + cloth(smooth([[7.4, 36.6], [14, 33.6], [24, 34.8], [34, 33.4], [40.6, 36.4], [40, 40], [8, 40]]), { lo: [0, 1], hi: [0, 0.6] }),
  front: (o) => {
    const d = "M4,36.6H44L41.4,44.6H6.6Z";
    let s = sh(d, "straw", { lo: [1.2, 1], hi: [0.6, 0.5] }) + at(1, inside(d, [38.6, 41.2, 43.8].map((y) => fl(rect(3, y, 42, 0.7), "straw-lo")).join("") + [9, 15, 21, 27, 33, 39].map((x) => fl(rect(x, 36.6, 0.6, 8), "straw-lo")).join("")));
    s += sh(rect(3.4, 35.4, 41.2, 2.8, 1.4), "straw", { lo: [0, 0.8], hi: [0, 0.5] });
    // the blanket's corner over the rim, with the name on it
    s += cloth("M27,36C31,35.6 37,35.6 41,36.2L40.4,42.6C36,43.4 31,43.2 27.6,42.4Z", { lo: [0.8, 0.8], hi: [0.5, 0.5] });
    return s + (o.name ? nameText(34, 40.6, 2.9, o) : "");
  },
  seat: [24, 40.4, 0.84],
};
/* A crate on its side: wood, a cushion in your cloth, the name burned in. */
BEDS.crate = {
  name: "Crate bed", grade: "standard",
  back: () => contact(24, 44, 22, 1.8) + sh(rect(3, 27, 42, 14, 1), "wood", { lo: [1.2, 1.2], hi: [0.8, 0.8] }) + fl(rect(5, 29, 38, 11), "wood-lo")
    + at(1, fl(rect(5, 33.6, 38, 0.6), "woodDark")) + cloth(rect(5.6, 35.6, 36.8, 5.6, 2.4), { lo: [0, 1], hi: [0, 0.6] }),
  front: (o) => {
    let s = plank(3, 38.4, 42, 6, "wood") + at(1, fl(ell(6, 41.4, 0.6) + ell(42, 41.4, 0.6), "iron"));
    return s + sh(rect(15, 39.4, 18, 4, 0.6), "brass", { lo: [0, 0.5], hi: [0, 0.4] }) + (o.name ? nameText(24, 42.4, 2.9, o, "var(--vb-woodDark-lo)") : "");
  },
  seat: [24, 40.2, 0.86],
};
/* A field cot: canvas in your cloth on crossed legs. */
BEDS.cot = {
  name: "Field cot", grade: "rare",
  back: () => contact(24, 44, 21, 1.6) + ln("M7,44L17,37.6M17,44L7,37.6M31,44L41,37.6M41,44L31,37.6", C("woodDark"), 1.4)
    + cloth("M3.4,37.6Q24,41.2 44.6,37.6L44.6,39.4Q24,43 3.4,39.4Z", { lo: [0, 0.8], hi: 0 }),
  front: (o) => sh(rect(2, 36.6, 44, 1.8, 0.9), "wood", { lo: [0, 0.6], hi: 0 }) + cloth("M3,38.2H45V40.6Q24,42.4 3,40.6Z", { lo: [0, 0.8], hi: [0, 0.4] })
    + (o.name ? nameText(24, 40.4, 2.2, o) : ""),
  seat: [24, 39.2, 0.82],
};
/* Seasonal beds, sold on their dates: a pumpkin, a heart. */
BEDS.pumpkin = {
  name: "Pumpkin bed", grade: "standard", season: "halloween",
  back: () => contact(24, 44, 22, 1.8) + sh(smooth([[3, 40], [5, 31], [14, 27.4], [24, 28.6], [34, 27.4], [43, 31], [45, 40], [24, 42]]), "pumpkin", { lo: [1.4, 1.4], hi: [0.8, 0.8] })
    + fl(ell(24, 37.6, 17, 4.6), "#F4C987") + fl(ell(24, 38.4, 15.6, 3.6), "pumpkin-lo") + sh(rect(22.6, 24.6, 2.8, 4.6, 1), "pine", { lo: [0.6, 0], hi: 0 }),
  front: (o) => {
    const d = smooth([[2.6, 40.4], [6, 37.6], [24, 38.8], [42, 37.6], [45.4, 40.4], [42, 44.6], [24, 45.4], [6, 44.6]]);
    return sh(d, "pumpkin", { lo: [0, 1.4], hi: [0, 0.8] }) + at(1, inside(d, ln("M14,38.4Q12.6,41.6 14,45M24,38.8V45.6M34,38.4Q35.4,41.6 34,45", C("pumpkin", 2), 0.7))) + (o.name ? nameText(24, 43.4, 3.1, o, CREAM) : "");
  },
  seat: [24, 41.2, 0.86],
};
BEDS.heart = {
  name: "Heart cushion", grade: "standard", season: "valentine",
  back: () => contact(24, 44, 21, 1.8) + sh("M24,30.6C20,26 7,25.6 4.4,32.4C2.6,37.4 6,41.6 10,41.6H38C42,41.6 45.4,37.4 43.6,32.4C41,25.6 28,26 24,30.6Z", "rose", { lo: [1.2, 1.2], hi: [0.8, 0.8] })
    + fl(ell(24, 38.4, 16.4, 3.8), "rose-lo"),
  front: (o) => sh("M3.4,40.4Q24,37.4 44.6,40.4Q44.8,44.8 40,45H8Q3.2,44.8 3.4,40.4Z", "rose", { lo: [0, 1.2], hi: [0, 0.8] }) + (o.name ? nameText(24, 43.4, 3.1, o, CREAM) : ""),
  seat: [24, 41, 0.86],
};

/* ---- the other homes ------------------------------------------------ */
export const HOMES = {};
/* Perches for the parrot: the bar at y 24.6, where its feet grip. */
HOMES.perch = {
  name: "Wooden perch", grade: "standard",
  back: () => contact(24, 44, 10) + sh(rect(23, 24, 2.2, 18.6), "wood", { lo: [0.7, 0], hi: [0.4, 0] }),
  front: (o) => sh(rect(10, 24.2, 26, 2.2, 1.1), "wood", { lo: [0, 0.8], hi: [0, 0.4] }) + fl(ell(9.6, 25.3, 1.3) + ell(36.4, 25.3, 1.3), "woodDark")
    + sh("M14.6,44C14.6,41.4 18.6,40.4 24,40.4C29.4,40.4 33.4,41.4 33.4,44Z", FAB, { lo: [0, 0.8], hi: [0, 0.5] })
    + sh(rect(18.4, 41.6, 11.2, 2.4, 0.6), "brass", { lo: [0, 0.5], hi: [0, 0.4] }) + (o.name ? nameText(24, 43.4, 1.7, o, "var(--vb-woodDark-lo)") : ""),
  seat: [24, 44, 1],
};
HOMES.bamboo = {
  name: "Bamboo perch", grade: "standard",
  back: () => contact(24, 44, 12) + [16, 31].map((x) => sh(rect(x, 24, 2.2, 20, 1), "bamboo", { lo: [0.7, 0], hi: [0.4, 0] }) + at(1, fl(rect(x, 31, 2.2, 0.6) + rect(x, 38, 2.2, 0.6), "bamboo-lo"))).join(""),
  front: (o) => sh(rect(8, 24.2, 32, 2.2, 1.1), "bamboo", { lo: [0, 0.8], hi: [0, 0.4] }) + at(1, fl(rect(19, 24.2, 0.6, 2.2) + rect(29, 24.2, 0.6, 2.2), "bamboo-lo"))
    + ln("M15.6,26.4L18.6,29.6M18.4,26.4L15.4,29.6M30.6,26.4L33.6,29.6M33.4,26.4L30.4,29.6", C("rope"), 0.6)
    + sh(rect(12, 41.2, 24, 2.8, 1), FAB, { lo: [0, 0.8], hi: [0, 0.5] }) + (o.name ? nameText(24, 43.3, 2.1, o) : ""),
  seat: [24, 44, 1],
};
HOMES.ring = {
  name: "Brass ring swing", grade: "rare",
  back: () => ln("M22,0V3.2", C("iron"), 0.6) + fl(ell(22, 3.6, 0.9), "iron") + ln(`M22,3.6C9,4 8,24.2 14,25.6`, C("brass"), 1.2),
  front: (o) => ln(`M22,3.6C35,4 36,24.2 30,25.6`, C("brass"), 1.2) + sh(rect(12, 24.2, 20, 2.2, 1.1), FAB, { lo: [0, 0.8], hi: [0, 0.4] })
    + ln("M24,26.4V32", C("rope"), 0.5) + fl(rect(19.4, 32, 9.2, 3.6, 0.6), "brass") + (o.name ? nameText(24, 34.8, 1.6, o, "var(--vb-woodDark-lo)") : ""),
  seat: [22, 44, 1], swing: true,
};
/* The tank: glass, water, gravel in your color, a sunken key cap. */
HOMES.tank = {
  name: "Desk tank", grade: "standard",
  back: (o = {}) => {
    const d = rect(5, 15, 38, 26);
    let s = contact(24, 44, 21) + sh(rect(3, 40.6, 42, 3.6, 0.6), "woodDark", { lo: [0, 0.8], hi: [0, 0.5] });
    s += `<path d="${d}" fill="var(--vb-glass-hi)" fill-opacity=".35"/>` + inside(d, `<path d="${rect(5, 19, 38, 22)}" fill="${C("water")}" fill-opacity=".6"/>` + fl(rect(5, 19, 38, 0.8), C("water", 0))
      + fl(poly([[5, 41], [5, 38], [12, 37.4], [20, 38.4], [28, 37.2], [36, 38.2], [43, 37.4], [43, 41]]), "var(--fbf)") + fl(rect(5, 39.6, 38, 1.4), LO_OVER)
      + leaves([[10, 38.6, -95, 14, 2], [12, 38.8, -70, 11, 1.8], [8.4, 38.8, -118, 9, 1.6]], "pine")
      // the sunken key cap, tilted in the gravel
      + `<g transform="rotate(-14 34 35)">` + fl(rect(29.4, 31, 9.4, 7.4, 1.2), "cream-lo")
      + `<path d="M35.6,33.2A1.7,1.7 0 1 0 35.6,35.4H34.2V34.4" fill="none" stroke="${C("iron")}" stroke-width=".6" stroke-linecap="round"/></g>`);
    return s;
  },
  front: (o) => {
    const d = rect(5, 15, 38, 26);
    let s = `<g class="bubbles">` + ln(ell(36, 27, 0.7) + ell(37, 22.4, 0.9) + ell(35.6, 18.6, 0.6), "water-hi", 0.4) + `</g>`;
    s += within(`<path d="${d}" fill="none" stroke="var(--vb-glass-lo)" stroke-width=".8"/>` + glint(rect(6.4, 17, 1.2, 20, 0.6))) + sh(rect(4, 13.6, 40, 2, 0.6), "iron", { lo: [0, 0.6], hi: 0 });
    s += sh(rect(18, 41.2, 12, 2.4, 0.6), "brass", { lo: [0, 0.5], hi: [0, 0.4] }) + (o.name ? nameText(24, 43, 1.8, o, "var(--vb-woodDark-lo)") : "");
    return s;
  },
  fish: [[16, 26, 0.86, false, "swim"], [30, 31, 0.7, true, "swim2"]],
};
/* The bat's box under the beam: painted in your color; the bat hangs
   from the bar under it. */
HOMES.box = {
  name: "Bat box", grade: "standard",
  back: () => sh(poly([[14, 6], [24, 0.6], [34, 6], [34, 13], [14, 13]]), FAB, { lo: [1, 1], hi: [0.6, 0.6] }) + fl(poly([[14, 6], [24, 0.6], [34, 6], [34, 7.2], [24, 1.8], [14, 7.2]]), "woodDark") + fl(rect(18, 11.2, 12, 1.8), "hole"),
  front: (o) => sh(rect(15, 12.4, 18, 1.6, 0.8), "woodDark", { lo: [0, 0.6], hi: 0 }) + (o.name ? nameText(24, 9.6, 2.6, o) : ""),
  seat: [24, 50.4, 0.86], hang: true,
};
/* The monkey's hammock along the top, in your cloth. */
HOMES.hammock = {
  name: "Hammock", grade: "standard",
  back: () => ln("M2,6L8,22M46,6L40,22", C("rope"), 0.8) + fl(ell(2, 6, 1.2) + ell(46, 6, 1.2), "iron") + cloth("M6,22Q24,38 42,22L42,24Q24,42 6,24Z", { lo: [0, 0.8], hi: 0 }),
  front: (o) => cloth("M6,23Q14,38.6 24,38.6Q34,38.6 42,23L42.6,25Q34,43 24,43Q14,43 5.4,25Z", { lo: [0, 1.2], hi: [0, 0.6] }) + at(1, ln("M8,26Q24,44 40,26", LO_OVER, 0.35, ` stroke-dasharray=".8 .7"`))
    + (o.name ? nameText(24, 41.6, 2.6, o) : ""),
  seat: [24, 41, 0.72],
};
/* The owl's books: the course it finished, in cloth bindings. */
HOMES.books = {
  name: "Stack of books", grade: "standard",
  back: () => contact(24, 44, 18),
  front: (o) => sh(rect(8, 38, 32, 6, 0.8), FAB, { lo: [0, 1.4], hi: [0, 0.6] }) + fl(rect(38, 38.8, 1.6, 4.4), "page") + sh(rect(10, 33, 28, 5, 0.8), "#2F5272", { lo: [0, 1.2], hi: [0, 0.6] }) + fl(rect(36.4, 33.8, 1.4, 3.4), "page")
    + sh(rect(12.6, 28.6, 23, 4.4, 0.8), "#7A3029", { lo: [0, 1.2], hi: [0, 0.6] }) + fl(rect(34.4, 29.4, 1.2, 2.8), "page")
    + fl(rect(14, 30.4, 6, 0.6) + rect(11.4, 35, 6, 0.6), "rgba(233,204,116,.75)") + (o.name ? nameText(23, 42.4, 3.4, o) : ""),
  seat: [24, 29.6, 0.86],
};
/* The owl's books on the high place, where the headroom holds one: the
   bottom book of the stack, its name the same. */
HOMES.book = {
  name: "Book, on the high place", grade: "standard", inRoomOnly: true,
  back: () => contact(24, 44, 18),
  front: (o) => sh(rect(8, 38, 32, 6, 0.8), FAB, { lo: [0, 1.4], hi: [0, 0.6] }) + fl(rect(38, 38.8, 1.6, 4.4), "page") + (o.name ? nameText(23, 42.4, 3.4, o) : ""),
  seat: [24, 38.4, 0.86],
};
/* The gecko's cork bark on the wall. */
HOMES.cork = {
  name: "Cork bark", grade: "standard",
  back: () => `<path data-shadow="1" d="${smooth([[10, 6], [38, 5], [40, 26], [37, 44], [11, 44], [8, 26]])}" fill="var(--vb-shadow)" transform="translate(1.4 1.2)"/>` + sh(smooth([[10, 6], [38, 5], [40, 26], [37, 44], [11, 44], [8, 26]]), "cork", { lo: [1.4, 1.4], hi: [0.8, 0.8] })
    + at(1, ln("M14,10Q13,24 15,40M24,8Q25,26 23,42M33,10Q35,24 33,40", C("cork", 2), 0.6)),
  front: (o) => (o.name ? sh(rect(15, 38.4, 18, 4.4, 0.8), FAB, { lo: [0, 0.8], hi: 0 }) + nameText(24, 41.6, 2.8, o) : ""),
  seat: [24, 42, 0.86],
};

/* ---- bowls, always full --------------------------------------------- */
const food = (cx, y, w) => fl(smooth([[cx - w, y], [cx - w * 0.6, y - 2.4], [cx, y - 3], [cx + w * 0.6, y - 2.4], [cx + w, y]]), "leather") + at(1, fl(ell(cx - w * 0.4, y - 1.6, 0.8) + ell(cx + w * 0.1, y - 2.4, 0.8) + ell(cx + w * 0.5, y - 1.4, 0.8), "leather-hi"));
export const BOWLS = {
  steel: { name: "Steel bowl", grade: "standard", draw: () => contact(24, 44, 13) + food(24, 37, 10) + metal("M10,36.6H38L35,43.6Q24,45 13,43.6Z", "steel") + sh(rect(9.4, 35.4, 29.2, 2.4, 1.2), "steel", { lo: [0, 0.6], hi: [0, 0.4] }) + glint(rect(14, 38.6, 1, 3.4, 0.5)) },
  enamel: { name: "Enamel bowl", grade: "standard", draw: () => contact(24, 44, 13) + food(24, 37, 10) + sh("M10,36.6H38L35,43.6Q24,45 13,43.6Z", FAB, { lo: [1.2, 1], hi: [0.6, 0.5] }) + sh(rect(9.4, 35.4, 29.2, 2.4, 1.2), "cream", { lo: [0, 0.6], hi: 0 }) + fl(rect(9.6, 37.3, 28.8, 0.5), "iron") },
  clay: { name: "Clay bowl", grade: "standard", draw: () => contact(24, 44, 13) + food(24, 37, 10) + sh("M9.6,36H38.4C38.4,41 34,44.4 24,44.4C14,44.4 9.6,41 9.6,36Z", "clay", { lo: [1.2, 1.2], hi: [0.7, 0.7] }) + at(1, ln("M12,39.6Q24,42 36,39.6", C("clay", 0), 0.6)) },
};

/* ---- toys ----------------------------------------------------------- */
export const TOYS = {
  ball: { name: "Ball", grade: "standard", draw: () => contact(24, 44, 7) + sh(ell(24, 37.6, 6.2), "red", { lo: [1.4, 1.4], hi: [0.9, 0.9] }) + inside(ell(24, 37.6, 6.2), fl("M16,38.6Q24,35 32,38.6V40.6Q24,37 16,40.6Z", "cream")) },
  rope: { name: "Rope knot", grade: "standard", draw: () => contact(24, 44, 11) + ln("M13,40Q18,34 24,39.6Q30,45 35,39", C("rope"), 3) + at(1, ln("M13,40Q18,34 24,39.6Q30,45 35,39", C("rope", 2), 3, ` stroke-dasharray=".6 1.4"`)) + sh(ell(24, 39.6, 3.4, 3), "rope", { lo: [0.8, 0.8], hi: [0.5, 0.5] }) + sh(rect(9, 38, 4.6, 4, 1.2), "#1F8585", { lo: [0.8, 0], hi: 0 }) + sh(rect(34.4, 37, 4.6, 4, 1.2), "#1F8585", { lo: [0.8, 0], hi: 0 }) },
  banana: { name: "Banana plush", grade: "standard", draw: () => contact(24, 44, 12) + sh("M11,36C15,42.6 32,43.4 37.6,34.6C38.6,33.4 40.2,34 39.6,35.6C36,44.6 15,45.6 9.4,37.6C8.8,36.4 10.2,35 11,36Z", "#E8C33A", { lo: [0.8, 1.2], hi: [0.5, 0.6] }) + fl(rect(38.4, 32.4, 2, 2.6, 0.6), "woodDark") + fl(ell(11, 37.4, 1.1), "woodDark") + at(1, fl(ell(21, 39.6, 0.6) + ell(26, 39.8, 0.6), "iron") + ln("M22.2,41.4Q23.6,42.2 25,41.4", C("iron"), 0.45)) },
  keycap: { name: "Key cap squeaker", grade: "rare", draw: () => contact(24, 44, 9) + sh(rect(15, 32, 18, 12, 2), "cream", { lo: [1.6, 1.6], hi: [0.8, 0.8] }) + fl(rect(17.2, 33.4, 12.4, 7.8, 1.6), "cream-hi")
    + `<path d="M25.6,35.4A2.6,2.6 0 1 0 25.6,39H23.6V37.6" fill="none" stroke="${C("iron")}" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>` },
};

/* ---- little houses -------------------------------------------------- */
export const HOUSES = {
  doghouse: { name: "Doghouse", grade: "rare", draw: (o = {}) => {
    let s = contact(24, 44, 22, 2) + sh(rect(6, 20, 36, 24, 0.6), "wood", { lo: [1.4, 1.4], hi: [0.8, 0.8] });
    if (true) s += at(1, [24.6, 29.2, 33.8, 38.4].map((y) => fl(rect(6, y, 36, 0.6), "wood-lo")).join(""));
    s += fl("M15,44V33A9,9 0 0 1 33,33V44Z", "hole") + fl("M15,44V33A9,9 0 0 1 33,33V34A9,9 0 0 0 15,34Z", "var(--vb-shadow)");
    s += sh(poly([[2.4, 22], [24, 6], [45.6, 22], [43.6, 24.4], [24, 9.6], [4.4, 24.4]]), FAB, { lo: [1, 1.2], hi: [0.6, 0.6] });
    s += sh(rect(17, 15.6, 14, 4.6, 0.8), "cream", { lo: [0, 0.8], hi: 0 }) + (o.name ? nameText(24, 19, 3, o, THREAD_DARK) : "");
    return s;
  } },
  cattree: { name: "Cat tree", grade: "rare", draw: (o = {}) => {
    let s = contact(24, 44, 18, 1.8) + sh(rect(8, 40, 32, 4, 1.2), FAB, { lo: [0, 1], hi: [0, 0.6] });
    s += sh(rect(20.6, 10, 6.8, 30), "rope", { lo: [1.4, 0], hi: [0.8, 0] }) + at(1, inside(rect(20.6, 10, 6.8, 30), fl(Array.from({ length: 10 }, (_, i) => poly([[20.6, 11.6 + i * 3], [27.4, 10.4 + i * 3], [27.4, 11.2 + i * 3], [20.6, 12.4 + i * 3]])).join(""), "rope-lo")));
    s += sh(rect(10, 22, 18, 3.6, 1.4), FAB, { lo: [0, 1], hi: [0, 0.6] }) + sh(rect(18, 7, 22, 3.6, 1.4), FAB, { lo: [0, 1], hi: [0, 0.6] });
    s += `<g class="sway" style="transform-origin:12px 25.6px">` + ln("M12,25.6V32", C("iron"), 0.4) + sh(ell(12, 33.4, 1.8), "red", { lo: [0.5, 0.5], hi: 0 }) + `</g>`;
    return s + (o.name ? nameText(24, 43, 2.6, o) : "");
  } },
};

/* Which homes each pet can live in. */
export const HOME_OF = {
  dog: ["cushion", "basket", "crate", "cot"], cat: ["basket", "cushion", "crate", "cot"], tortoise: ["crate", "cushion", "basket", "cot"],
  panther: ["cot", "cushion", "basket", "crate"], pup: ["cushion", "basket", "crate", "cot"],
  parrot: ["perch", "bamboo", "ring"], fish: ["tank"], bat: ["box"], monkey: ["hammock"], owl: ["books"], gecko: ["cork"],
};
export const homeOf = (id) => BEDS[id] || HOMES[id];
/* Every fabric's pattern, for a page or a file. */
export const printDefs = (ids = Object.keys(PRINTS)) => ids.filter((i) => PRINTS[i]).map((i) => PRINTS[i].def()).join("");
