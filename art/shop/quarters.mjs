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
import { EDGE, f, hi, lo, rimOf, rimLine, inside, isDark, ol, p, line, tilt, box, star, declare, mix, contrast, SAND, CREAM } from "./kit.mjs";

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
  let tone = main;
  for (let t = 0.05; t <= 1 && contrast(tone, "#1A1A1A") < 4.3; t += 0.05) tone = mix(main, "#FFFFFF", t);
  for (let t = 0.05; t <= 1 && contrast(tone, "#F4F4F3") < 3.05; t += 0.05) tone = mix(main, "#1A0E06", t);
  const s24 = `<g transform="translate(${f(x / 2)} ${f(y / 2)}) scale(${+k2.toFixed(4)})"><defs><g id="${seed}f">${flat}</g></defs><use href="#${seed}f" fill="${EDGE}" stroke="${EDGE}" stroke-width="${f(3 / k2)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${seed}f" fill="${tone}" stroke="${tone}" stroke-width="${f(1 / k2)}" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  return { s, s24, ...declare(main) };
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
