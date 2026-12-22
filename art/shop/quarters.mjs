/* The quarters' portraits (plans/shop-items.md, release E). Furniture,
   things for outside, pet homes and art frames were already drawn alone
   and read at a glance, so they are re-inked, not redrawn: the drawing the
   room uses, with the family's outline in place of the theme's ink (which
   turned to a white edge on a dark page), its own colors fixed, no drop
   shadow, and no slab of roof or strip of ground under it. Rugs are drawn
   whole, from above. Walls and floors are sample chips at one scale. A
   kind or a style of quarters is its house alone, with no landscape.

   A pet is a character and stays the theme's ink and paper, drawn by the
   pets' own code; it has no portrait here. */
import * as K from "../quarters/kit.mjs";
import { ITEMS } from "../quarters/items.mjs";
import { KINDS, STYLES } from "../quarters/kinds.mjs";
import { FRAMES, framePreview } from "../quarters/frames.mjs";
import { WALLPAPERS, FLOORINGS, wallFill, floorFill } from "../quarters/room.mjs";
import * as PH from "../pets/homes.mjs";
import { FIT } from "./quarters-fit.mjs";
import { EDGE, f, hi, lo, rimOf, rimLine, inside, isDark, ol, p, line, tilt, box, star, circ, declare, mix, contrast, SAND, CREAM } from "./kit.mjs";

const DARK = "#1A0E06";
/* The room's drawings name their colors by variable, so one drawing serves
   both themes there. A portrait is one drawing for both: each variable
   takes its light value, and the theme's ink becomes the family's line. */
const CLOTH = { ...PH.fabricVars("teal"), ...PH.collarVars("teal") };
const fixed = (s) => s
  .replace(/<path data-shadow="1"[^>]*\/>/g, "").replace(/<!--in-->/g, "")
  .replace(/ (?:class|style|data-[\w-]+)="[^"]*"/g, "")
  .replace(/var\(--q-ink\)/g, EDGE).replace(/var\(--q-paper\)/g, "#FFFFFF").replace(/#111111|#000000/gi, EDGE)
  .replace(/var\((--[\w-]+)\)/g, (m, n) => K.VARS.light[n.slice(2)] ?? CLOTH[n] ?? m);
/* The color that fills most of a drawing: the one its longest paths carry. */
function bodyOf(s) {
  const by = {};
  for (const m of s.matchAll(/<(?:path|use|rect|circle)\b[^>]*>/g)) { const c = (/ fill="(#[0-9A-Fa-f]{6})"/.exec(m[0]) || [])[1]; if (c && !/opacity/.test(m[0])) by[c.toUpperCase()] = (by[c.toUpperCase()] || 0) + ((/ d="([^"]*)"/.exec(m[0]) || [0, ""])[1].length || 12); }
  delete by[EDGE];
  /* The paper inside a mark a thing wears (the gorilla on a roof) is not the thing's color. */
  if (Object.keys(by).length > 1) delete by["#FFFFFF"];
  return Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c]) => c)[0] || "#8A6A4A";
}
/* A color brought to a middle tone, told apart at 3:1 from a light card and from a dark one. */
function mid(main) {
  let tone = main;
  for (let t = 0.05; t <= 1 && contrast(tone, "#1A1A1A") < 4.3; t += 0.05) tone = mix(main, "#FFFFFF", t);
  for (let t = 0.05; t <= 1 && contrast(tone, "#F4F4F3") < 3.05; t += 0.05) tone = mix(main, "#1A0E06", t);
  return tone;
}
/* ---- The 24 px drawings made by hand (release F): seventeen thin things
   whose forms, made flat, were mostly outline. Each is the thing in a few
   full shapes on the 24 grid, in middle tones, with the 1.5 line. ---- */
const F = (d, c) => p(d, c) + p(d, "none", ol(1.5));
const B = (x, y, w, h, r, c) => F(box(x, y, w, h, r), c);
const thick = (d, c, w = 2) => line(d, EDGE, w + 1.5) + line(d, c, w);
const RED = mid("#C8372D"), GREEN = mid("#3E8E4F"), BLUE = mid("#2F6FD0"), GOLD = mid("#B08A12"), TEAL = mid("#1F8585"), TIMBER = mid("#A47A48"), HIDE = mid("#7A4E2D"), IRON = mid("#8C949B"), PAPER = "#F1E6C8";
const pennant = (x, y, c) => F(`M${x} ${y}L${x + 3.6} ${f(y + 1.2)}L${x} ${f(y + 2.4)}Z`, c);
const SMALL = {
  "desk-pencils": () => F("M7.6 11.6V5L9 2.6L10.4 5V11.6Z", RED) + F("M10.6 11.6V4.4L12 2.2L13.4 4.4V11.6Z", GREEN) + F("M13.6 11.6V5L15 2.6L16.4 5V11.6Z", BLUE) + B(6.4, 11, 11.2, 10.4, 1.8, HIDE) + line("M8.4 13.6H15.6", hi(hi(HIDE)), 1),
  "wall-pennants": () => line("M2.6 4.6Q12 7.6 21.4 4.6", EDGE, 1.5) + F("M2.4 4.6L9.4 6.4L5 20Z", hi(RED)) + F("M8.6 6.4L15.4 6.4L12 21.6Z", hi(GOLD)) + F("M14.6 6.4L21.6 4.6L19 20Z", hi(BLUE)),
  "wall-notice": () => B(2.6, 4, 18.8, 16, 1.6, TIMBER) + `<rect x="5.2" y="6.6" width="13.6" height="10.8" rx=".6" fill="${hi(hi(TIMBER))}" stroke="${EDGE}" stroke-width="1"/>` + p("M6.8 8H11V11.6H6.8ZM13 12.2H17.2V15.8H13Z", PAPER) + circ(8.9, 8.6, 1, `fill="${RED}"`) + circ(15.1, 12.8, 1, `fill="${RED}"`),
  "floor-cushion": () => F("M2.4 13C2.4 9 6.8 6.6 12 6.6C17.2 6.6 21.6 9 21.6 13C21.6 16.6 17.2 18.6 12 18.6C6.8 18.6 2.4 16.6 2.4 13Z", TEAL) + line("M5.4 15.4Q12 18.4 18.6 15.4", lo(TEAL), 1.2) + circ(12, 12, 1.2, `fill="${hi(hi(TEAL))}"`),
  "roof-vane": () => B(10.2, 8, 3.6, 13.6, 0.8, IRON) + B(5, 13.4, 14, 3.4, 1.4, IRON) + F("M2.6 3.4H14.4V1.9L21.6 6L14.4 10.1V8.6H2.6Z", IRON),
  "roof-gorilla": () => B(10.9, 12.6, 2.2, 9, 0.6, IRON) + B(5.6, 16, 12.8, 2.2, 1, IRON) + F("M7.2 9.8C6.4 5.4 9.2 2.4 12.8 2.4C16.4 2.4 18.6 5 18 8C19.2 8.6 19.2 10.4 17.8 11C17 12.6 15 13 13.4 12.6L12.8 13.8H9.2Z", IRON) + circ(15, 7, 0.9, `fill="${EDGE}"`) + line("M14 10.4Q15.6 11 17 10", EDGE, 0.9),
  "yard-sign": () => B(10.8, 2.4, 2.4, 19.2, 0.6, HIDE) + F("M4 4H16.4L19.6 6.4L16.4 8.8H4Z", TIMBER) + F("M20 9.8H7.6L4.4 12.2L7.6 14.6H20Z", TIMBER) + F("M5 15.6H15.4L18.6 18L15.4 20.4H5Z", TIMBER),
  "light-paper": () => { const d = "M12 5.4C16.6 5.4 19 8.6 19 12.6C19 16.6 16.6 19.8 12 19.8C7.4 19.8 5 16.6 5 12.6C5 8.6 7.4 5.4 12 5.4Z"; return line("M12 3.8V2.2", EDGE, 1.5) + p(d, PAPER) + inside(d, line("M4 9.2H20M4 12.6H20M4 16H20", mid("#C9B67A"), 1.6)) + p(d, "none", ol(1.5)) + B(9, 3.6, 6, 2.4, 0.6, HIDE) + B(9, 19, 6, 2.4, 0.6, HIDE); },
  "kind-desert": () => { const c = mid("#D9B98A"); return line("M18.6 8V3", EDGE, 1.4) + F("M18.6 2.6L22 3.9L18.6 5.2Z", TEAL) + F("M2.6 21.4V9.6H5.8V7.6H9V9.6H12V7.6H15.2V9.6H18.2V7.6H21.4V21.4Z", c) + p("M10.2 21.4V16.6C10.2 14.4 13.8 14.4 13.8 16.6V21.4Z", EDGE) + p("M5.4 12.4H7.8V15H5.4ZM16.2 12.4H18.6V15H16.2Z", PAPER); },
  "kind-train": () => B(2.6, 7.4, 18.8, 10.4, 1.6, RED) + B(2.2, 5.2, 19.6, 2.6, 1.2, lo(RED)) + p("M5 10H8V13.4H5ZM10.5 10H13.5V13.4H10.5ZM16 10H19V13.4H16Z", PAPER) + circ(7, 19.2, 2.2, `fill="${IRON}" ${ol(1.5)}`) + circ(17, 19.2, 2.2, `fill="${IRON}" ${ol(1.5)}`),
  "kind-airship": () => F("M18.6 6.4L21.8 4.6V14.2L18.6 12.4Z", TEAL) + F("M2.4 9.4C2.4 5.6 7 3.4 12.2 3.4C17.4 3.4 20.6 6 20.6 9.4C20.6 12.8 17.4 15.4 12.2 15.4C7 15.4 2.4 13.2 2.4 9.4Z", mid("#8FA0B4")) + line("M3 9.4H20", lo(mid("#8FA0B4")), 1) + line("M9.8 15.2V17.4M14.2 15.2V17.4", EDGE, 1.2) + B(8, 17.2, 8, 3.8, 1, TIMBER),
  "kind-sub": () => { const c = mid("#E0A81C"); return line("M13.4 5.4V2.8H16", EDGE, 1.5) + B(9.6, 5, 5.4, 5, 1, c) + F("M2.4 14C2.4 10.6 5.4 9 9 9H16.6C19.8 9 21.6 11 21.6 14C21.6 17 19.8 19 16.6 19H9C5.4 19 2.4 17.4 2.4 14Z", c) + [7.6, 12, 16.4].map((x) => circ(x, 14, 1.3, `fill="${PAPER}" stroke="${EDGE}" stroke-width=".8"`)).join(""); },
  "style-bunker": () => line("M5.4 10V3.2", EDGE, 1.4) + F("M5.4 2.8L9.2 4.1L5.4 5.4Z", GREEN) + F("M2.6 19.4V15.2C2.6 9.8 7 7.2 12 7.2C17 7.2 21.4 9.8 21.4 15.2V19.4Z", mid("#9A9A8E")) + `<rect x="7.4" y="12.2" width="9.2" height="2.4" rx=".6" fill="${EDGE}"/>` + B(2.2, 18.4, 19.6, 3, 1.2, mid("#68763F")),
  "style-stockade": () => line("M12 7V2.6", EDGE, 1.4) + F("M12 2.2L15.8 3.5L12 4.8Z", TEAL) + [2.6, 6.4, 10.2, 14, 17.8].map((x, i) => F(`M${x} 21.4V9.4L${f(x + 1.8)} 6.8L${f(x + 3.6)} 9.4V21.4Z`, i % 2 ? hi(TIMBER) : TIMBER)).join("") + `<rect x="2.6" y="13.4" width="18.8" height="2" fill="${lo(HIDE)}"/>`,
  "home-cot": () => thick("M5.4 13L10.4 20.4M10.4 13L5.4 20.4M13.6 13L18.6 20.4M18.6 13L13.6 20.4", TIMBER, 1.9) + B(2.4, 8.8, 19.2, 4.6, 1.4, TEAL) + B(3.6, 6.2, 6, 3.4, 1.4, PAPER),
  "home-bamboo": () => { const c = mid("#B9A44C"); return B(3.4, 4, 3.8, 17, 0.8, c) + B(16.8, 4, 3.8, 17, 0.8, c) + F("M7.2 8.4Q12 14.6 16.8 8.4V12.6Q12 19.6 7.2 12.6Z", TEAL) + B(2.4, 2.4, 19.2, 3.8, 1.4, c) + B(2.4, 18.4, 19.2, 3.4, 1.2, c); },
  "home-ring": () => { const c = mid("#CFA032"); return line("M12 4V2.4", EDGE, 1.5) + `<circle cx="12" cy="10.4" r="6.6" fill="none" stroke="${EDGE}" stroke-width="4.5"/><circle cx="12" cy="10.4" r="6.6" fill="none" stroke="${c}" stroke-width="3"/>` + B(6.2, 12.4, 11.6, 2.2, 1, TEAL) + B(11, 17.4, 2, 3, 0.4, c) + B(6.6, 19.6, 10.8, 2.2, 1, c); },
};
/* A drawing of the room's, re-inked: under it, every form it drew, stroked
   in the family's line so two units show all round; and for a dark thing,
   a line of its rim light between the two. `fit` places it in the box. */
function reinked(key, draw) {
  const seed = `§${key.replace(/[^a-z0-9]/gi, "")}`;
  K.idSpace(seed);
  const body = K.atTier(TIER[key.split("-")[0]] ?? 2, draw).replace(/<path data-shadow="1"[^>]*\/>/g, "");
  const [k, x, y] = FIT[key] || [1, 0, 0], main = bodyOf(fixed(body)), dark = isDark(main), rim = rimOf(main);
  const under = (c, kw) => `<g fill="${c}" stroke="${c}" stroke-width="${f(kw)}" stroke-linejoin="round" stroke-linecap="round">${K.keyCopy(body, kw)}</g>`;
  const s = `<g transform="translate(${f(x)} ${f(y)}) scale(${+k.toFixed(4)})">${fixed(under(EDGE, 4 / k) + (dark ? under(rim, 1.7 / k) : "") + body)}</g>`;
  /* At 24 px: the same forms, flat. Each is drawn once and used twice: edged in the line, then laid over it in the drawing's main color, lightened until it reads on a dark page, and a little fuller than the form, so a thin thing (a string of pennants, a hammock) is more than its outline. */
  const k2 = k / 2, flat = fixed(K.keyCopy(body, 0)).replace(/ stroke-width="[^"]*"/g, "");
  /* The flat's one color is the main color brought to a middle tone, so that it is told apart at 3:1 from a light card and from a dark one. */
  const tone = mid(main);
  const s24 = `<g transform="translate(${f(x / 2)} ${f(y / 2)}) scale(${+k2.toFixed(4)})"><defs><g id="${seed}f">${flat}</g></defs><use href="#${seed}f" fill="${EDGE}" stroke="${EDGE}" stroke-width="${f(3 / k2)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${seed}f" fill="${tone}" stroke="${tone}" stroke-width="${f(1 / k2)}" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  /* A thin thing gets a 24 px drawing of its own, by hand (release F). */
  return { s, s24: SMALL[key] ? SMALL[key]() : s24, ...declare(main) };
}
/* How much of its detail a drawing keeps on a card: a house keeps less, being the largest. */
const TIER = { kind: 1, style: 1 };
const both = (key, draw) => reinked(key, draw);

/* ---- Rugs, whole, from above ---- */
const RUGS = { red: "#C8372D", orange: "#C9661C", gold: "#B08A12", green: "#3E8E4F", teal: "#1F8585", blue: "#2F6FD0", purple: "#8350C8", pink: "#C94C78" };
function rug(c) {
  const d = box(5.4, 14, 37.2, 24, 2.4);
  let s = "";
  for (let i = 0; i < 7; i++) s += line(`M3.4 ${17 + i * 3}H6M42 ${17 + i * 3}H44.6`, SAND, 1.6);
  s += p(d, c) + p("M36 14H40.2Q42.6 14 42.6 16.4V35.6Q42.6 38 40.2 38H12Q30 36 36 14Z", lo(c)) + rimLine(d, c) + p(d, "none", ol())
    + `<rect x="8.4" y="17" width="31.2" height="18" rx="1.2" fill="none" stroke="${SAND}" stroke-width="1.3"/>`
    + p("M24 19.6L31 26L24 32.4L17 26Z", SAND) + p("M24 22.4L28 26L24 29.6L20 26Z", c) + p(star(12.4, 26, 1.8), SAND) + p(star(35.6, 26, 1.8), SAND);
  const d24 = box(2.6, 7, 18.8, 12, 1.4);
  const s24 = `<g transform="rotate(-8 12 13)">` + p(d24, c) + rimLine(d24, c, 1.5) + p(d24, "none", ol(1.5)) + p("M12 9.6L15.6 13L12 16.4L8.4 13Z", SAND) + `</g>`;
  return { s: tilt(-8, s, 24, 26), s24, ...declare(c) };
}
function mat() {
  const c = "#D9B15A", d = "M4 24C4 15.6 13 10 24 10C35 10 44 15.6 44 24C44 32.4 35 38 24 38C13 38 4 32.4 4 24Z";
  let weave = "";
  for (let i = 0; i < 9; i++) weave += line(`M2 ${f(12 + i * 3.2)}H46`, lo(c), 0.9) + line(`M${f(6 + i * 4.6)} 8V40`, hi(hi(c)), 0.8);
  const s = p(d, c) + inside(d, weave + p("M30 10C40 14 46 20 44 28C42 34 34 38 24 38C34 34 38 22 30 10Z", DARK, `opacity=".14"`)) + p(d, "none", ol())
    + `<ellipse cx="24" cy="24" rx="16" ry="10.4" fill="none" stroke="${lo(lo(c))}" stroke-width="1.2" stroke-dasharray="2 1.6"/>`;
  const d24 = "M2 12C2 8 6.6 5 12 5C17.4 5 22 8 22 12C22 16 17.4 19 12 19C6.6 19 2 16 2 12Z";
  return { s: tilt(-6, s), s24: p(d24, c) + p(d24, "none", ol(1.5)) + `<ellipse cx="12" cy="12" rx="6.6" ry="4" fill="none" stroke="${lo(lo(c))}" stroke-width="1"/>`, ...declare(c) };
}

/* ---- Walls and floors: a sample chip with a turned corner, every pattern at the room's own scale ---- */
function chip(key, fill) {
  const d = "M8 7H40Q41 7 41 8V32L32 41H8Q7 41 7 40V8Q7 7 8 7Z", d24 = "M4.4 3.6H19.6Q20.4 3.6 20.4 4.4V16L16 20.4H4.4Q3.6 20.4 3.6 19.6V4.4Q3.6 3.6 4.4 3.6Z";
  K.idSpace(`§${key.replace(/[^a-z0-9]/gi, "")}`);
  const pattern = fixed(K.atTier(2, () => fill(7, 7, 34, 34))), main = bodyOf(pattern);
  K.idSpace(`§${key.replace(/[^a-z0-9]/gi, "")}s`);
  const small = fixed(K.atTier(0, () => fill(3.6, 3.6, 16.8, 16.8)));
  const s = inside(d, pattern) + rimLine(d, main) + p(d, "none", ol()) + p("M41 32L32 41L33 34Q33.2 33 34.2 32.8Z", CREAM, ol(1.4));
  /* At 24 px a pale wall would be only its outline on a light page, so the chip carries a line of its own shade inside its edge. */
  return { s: tilt(-5, s), s24: inside(d24, small + line(d24, mix(main, DARK, 0.5), 3.4)) + rimLine(d24, main, 1.5) + p(d24, "none", ol(1.5)), ...declare(main) };
}

/* ---- What draws each id ---- */
const THING = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
/* A thing for the roof or the yard stands alone, with no slab or strip under it; a thing for a window or a door keeps the bit of window or door that says what it is. */
const alone = (id) => /^(roof|yard)-/.test(id);
const HOUSES = Object.fromEntries([...KINDS.filter((k) => k.grade !== "free").map((k) => [`kind-${k.id}`, () => k.draw(3, { band: "teal" }).body]), ...STYLES.map((s) => [s.id, () => s.draw({ band: "teal" }).body])]);
const WALL = Object.fromEntries([...WALLPAPERS.map((w) => [w.id, (x, y, w2, h) => wallFill(w.id, x, y, w2, h)]), ...FLOORINGS.map((w) => [w.id, (x, y, w2, h) => floorFill(w.id, x, y, w2, h)])]);
const FRAME = Object.fromEntries(FRAMES.filter((fr) => fr.grade !== "free").map((fr) => [fr.id, fr]));

/* The portrait of a thing of the quarters, by the id its catalog gives it
   ("floor-rug-red", "kind-tree", "style-stilt", "frame-oak", "home-cot"),
   or null for one not drawn here: a pet, or an id this file does not know. */
export function portrait(id) {
  const rugId = /^floor-rug-(\w+)$/.exec(id);
  if (rugId && RUGS[rugId[1]]) return rug(RUGS[rugId[1]]);
  if (id === "floor-mat") return mat();
  if (WALL[id]) return chip(id, WALL[id]);
  if (HOUSES[id]) return both(id, HOUSES[id]);
  if (FRAME[id]) return both(id, () => framePreview(id));
  if (/^home-/.test(id) && PH.homeOf(id.slice(5))) { const h = PH.homeOf(id.slice(5)); return both(id, () => h.back({}) + h.front({})); }
  if (/^animal-/.test(id)) return null;
  const it = THING[id];
  return it ? both(id, () => it.draw({ ctx: !alone(id), band: "teal" })) : null;
}
/* Every id drawn here, for the generator: the things the room knows, the houses, the frames, the walls and floors, the homes. */
export const QUARTERS_IDS = [...ITEMS.map((it) => it.id).filter((id) => !/^animal-/.test(id)), ...Object.keys(HOUSES), ...Object.keys(FRAME), ...Object.keys(WALL), ...Object.keys(PH.BEDS).concat(Object.keys(PH.HOMES)).map((h) => `home-${h}`)];
export const loadMark = () => K.loadMark();
export { svgOf } from "./kit.mjs";
