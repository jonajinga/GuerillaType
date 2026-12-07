/* Every furnishing and thing of quarters boards 1 and 2, drawn once from
   the kit's parts (kit.mjs) on the 48-unit item square (art/STANDARD.md,
   section 2): name, family, place, grade, and how it is had.

   An item is { id, fam, place, name, grade, how, anchor, draw(o) }.
   draw(o) returns the drawing on the 48 square: a standing thing stands
   on y 44, a hung thing hangs about its middle, a window thing fits the
   window at 10, 8, 28 by 28, and a door thing fits the door at 14, 6,
   20 by 38. The room (room.mjs) and the outside (kinds.mjs) place the
   same drawing in their slots by those anchors, so a thing is drawn
   once and is the same everywhere. o.ctx: also draw the bit of window,
   door or roof the thing needs to read alone (on its card, not in a
   room). o.band: a bandana id for things in your color.

   Prices follow the Supply Depot (engine/depot.js PRICES): Standard 50,
   Rare 150, Unique 400 GuerillaCoin; Revolutionary is earned, never
   sold. The owner's answer D1: Standard, Rare and Unique all sold at
   once; seasonal things keep their dates (engine/depot.js SEASON_WHEN).

   Living things (the pets, a bird, bats) are the theme's ink and paper,
   flat, as the characters are (STANDARD, the owner's rule: no grays). */

import {
  flagCloth, markCut, within, boxes, sh, fl, ln, at, C, INK, PAPER, ell, rect, poly, line, smooth, star, heart, sagAt, r2, inside, contact, castOn, glow, metal, glint,
  plank, book, bookRow, pot, leaf, leaves, frond, fronds, flame, cup, medal, plaque, pennant, pane, bandHex, bandTones, BAND_IDS, mix, SPINES, TIER, markAt, uid, broadleaf, pine, palm, cloud,
} from "./kit.mjs";
import { keycap } from "./keycap.mjs";

export const PRICE = { standard: 50, rare: 150, unique: 400 };
export const GRADE = { standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary", step: "Comes with a step", earned: "Earned" };
export const PLACES = {
  shelf: "Trophy shelf", library: "Library shelf", desk: "Desk", wall: "Wall", window: "Window", floor: "Floor",
  door: "Door", roof: "Roof", yard: "Yard", light: "Lighting", pet: "Pet's bed", wallpaper: "Wallpaper", flooring: "Flooring", view: "Window view", top: "Along the top",
};
export const FAMILIES = [
  ["shelves", "Shelves"], ["trophies", "Trophies"], ["furniture", "Furniture"], ["views", "Views from the window"],
  ["finishes", "Wallpapers and floors"], ["places", "The five new places"], ["seasonal", "Seasonal sets"], ["celebrations", "Celebrations"],
];
const SEASON = {
  july4: ["Fourth of July", "July 1 to 7"], halloween: ["Halloween", "October 15 to 31"], dead: ["Day of the Dead", "October 28 to November 2"],
  thanks: ["Thanksgiving", "the week of Thanksgiving"], christmas: ["Christmas", "December 1 to 26"], newyear: ["New Year", "December 27 to January 7"],
  valentine: ["Valentine's Day", "February 7 to 14"], lunar: ["Lunar New Year", "the first fifteen days of Lunar New Year"], birthday: ["GuerillaType's birthday", "November 12 to 18"],
};
export const SEASONS = SEASON;
export const howOf = (it) => it.how || (it.grade === "revolutionary" ? "Earned, never sold"
  : it.season ? `${PRICE[it.grade]} GuerillaCoin, sold ${SEASON[it.season][1]}; then out each year on those dates`
    : PRICE[it.grade] ? `${PRICE[it.grade]} GuerillaCoin in the Supply Depot` : "");

/* ---- context drawn on a thing's own card ---------------------------- */
const WIN = { x: 10, y: 8, w: 28, h: 28 };
export const WINDOW_BOX = WIN;
export const DOOR_BOX = { x: 14, y: 6, w: 20, h: 38 };
const winCtx = () => sh(rect(WIN.x - 2, WIN.y - 2, WIN.w + 4, WIN.h + 4, 1), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }) + pane(WIN.x, WIN.y, WIN.w, WIN.h)
  + within(fl(rect(WIN.x + WIN.w / 2 - 0.6, WIN.y, 1.2, WIN.h) + rect(WIN.x, WIN.y + WIN.h / 2 - 0.6, WIN.w, 1.2), "woodDark"))
  + sh(rect(WIN.x - 4, WIN.y + WIN.h + 2, WIN.w + 8, 2.4, 0.6), "wood", { lo: [0, 0.8], hi: [0, 0.5] });
const doorCtx = () => fl(rect(10, 2, 28, 43), "wall") + fl(rect(12, 4, 24, 41), "wall-lo") + fl(rect(14, 6, 20, 38), "hole") + fl(rect(6, 44, 36, 2.4, 0.6), "floor");
const wallCtx = () => "";
const roofCtx = () => sh(poly([[2, 46], [24, 36], [46, 46]]), "woodDark", { lo: [0, 1.4], hi: [0, 0.8] });
const groundCtx = () => fl(rect(2, 43.6, 44, 2.6, 1.2), "grass");

/* ---- the shelves ---------------------------------------------------- */
/* A trophy shelf from x to x + w with its top at y, of a kind. Trophies
   stand on y. The room draws the same function, wider. */
export function trophyShelf(kind, x, y, w) {
  const brackets = (mat) => sh(poly([[x + 4, y + 3], [x + 9, y + 3], [x + 4, y + 9]]), mat, { lo: [0.8, 0], hi: 0 }) + sh(poly([[x + w - 9, y + 3], [x + w - 4, y + 3], [x + w - 4, y + 9]]), mat, { lo: [0.8, 0], hi: 0 });
  if (kind === "plain") return castOn(rect(x, y, w, 3)) + brackets("woodDark") + plank(x, y, w, 3.4, "woodDark");
  if (kind === "bamboo") {
    let s = castOn(rect(x, y, w, 4));
    /* short posts lashed under the rail, clear of the desk lamp's shade below */
    for (const xx of [x + 3, x + w - 4.6]) s += ln(`M${r2(xx)},${y + 2}V${y + 6}`, C("rope", 2), 0.6) + sh(rect(xx - 0.4, y - 0.6, 2, 7.6, 0.8), "bamboo", { lo: [0.6, 0], hi: [0.4, 0] });
    s += sh(rect(x, y, w, 2, 1), "bamboo", { lo: [0, 0.6], hi: [0, 0.4] }) + sh(rect(x + 1, y + 2.2, w - 2, 1.8, 0.9), "bamboo", { lo: [0, 0.6], hi: 0 });
    for (let xx = x + 10; xx < x + w - 6; xx += 12) s += fl(rect(xx, y, 0.6, 4), "bamboo-lo");
    return s;
  }
  if (kind === "crate") {
    /* an open crate on its side, hung on the wall: its inside deep and
       tall enough that every trophy stands within it on its floor (y),
       clear of the top board (the owner, November 30, 2026: the crate
       shelf did not look right, its trophies poking through its top) */
    const H = 28, t = 2.6, top = y - H - t;
    return castOn(rect(x, top, w, H + t + 4)) + fl(rect(x + t, y - H, w - 2 * t, H), "woodDark-lo")
      + at(1, [0.34, 0.67].map((f) => fl(rect(x + t, r2(y - H + H * f - 0.4), w - 2 * t, 0.8), "woodDark")).join(""))
      + fl(rect(x + t, y - H, w - 2 * t, 2.2), "var(--vb-shadow)") + fl(rect(x + t, y - H, 1.6, H), "var(--vb-shadow)")
      + sh(rect(x, top, t, H + t + 4, 0.4), "wood", { lo: [0.8, 0], hi: [0.5, 0] }) + sh(rect(x + w - t, top, t, H + t + 4, 0.4), "wood", { lo: [0.8, 0], hi: [0.5, 0] })
      + plank(x, top, w, t, "wood") + plank(x, y, w, 4, "wood")
      + at(1, [x + t / 2, x + w - t / 2].map((nx) => fl(ell(nx, top + t / 2, 0.5) + ell(nx, y + 2, 0.5), "iron")).join(""));
  }
  if (kind === "brass") {
    let s = castOn(rect(x, y, w, 3)) + brackets("brass") + plank(x, y, w, 3.4, "woodDark");
    s += fl(rect(x + 1, y - 8, w - 2, 1.2, 0.6), "brass");
    const posts = []; for (let xx = x + 2; xx <= x + w - 3; xx += (w - 5) / Math.max(1, Math.round(w / 14))) posts.push([xx, y - 7.4, 1.2, 7.4]); s += boxes(posts, "brass", [0.5, 0], [0.3, 0]);
    return s;
  }
  if (kind === "glass") {
    // a glass case: wood base and top, glass between, a sheen
    return castOn(rect(x, y - 26, w, 30)) + plank(x - 1, y, w + 2, 4, "woodDark") + plank(x - 1, y - 27, w + 2, 2.4, "woodDark")
      + `<path d="${rect(x + 0.6, y - 24.6, w - 1.2, 24.6)}" fill="var(--vb-glass-hi)" fill-opacity=".28"/>` + fl(rect(x, y - 24.6, 0.8, 24.6), "glass-lo") + fl(rect(x + w - 0.8, y - 24.6, 0.8, 24.6), "glass-lo")
      + at(1, `<path d="${poly([[x + 2, y - 4], [x + 9, y - 24.6], [x + 12, y - 24.6], [x + 5, y - 4]])}" fill="#fff" fill-opacity=".3"/>`) + at(2, `<path d="${poly([[x + w - 10, y - 4], [x + w - 5, y - 24.6], [x + w - 4, y - 24.6], [x + w - 9, y - 4]])}" fill="#fff" fill-opacity=".22"/>`);
  }
  return "";
}
/* The library place: the bookcase that comes with the step, and the
   things that go with it. A bookcase from x, top y, w by h. */
export function bookcase(x, y, w, h, rows = 3, seed = 0, mat = "woodDark") {
  let s = `<path data-shadow="1" d="${rect(x + 3, y + 3, w, h, 1)}" fill="var(--vb-shadow)"/>` + sh(rect(x, y, w, h, 1), mat, { lo: [1.6, 1.6], hi: [1, 1] }) + fl(rect(x + 2.4, y + 2.4, w - 4.8, h - 4.8), C(mat, 2));
  const rh = (h - 4.8) / rows;
  for (let r = 0; r < rows; r++) {
    const by = y + 2.4 + rh * (r + 1);
    s += at(1, fl(rect(x + 2.4, by - rh, 2, rh), "var(--vb-shadow)")) + bookRow(x + 3.4, x + w - 3.4 - (r === rows - 1 ? w * 0.3 : 0), by - 2, rh - 4, seed + r * 7) + plank(x + 2.4, by - 2, w - 4.8, 2.2, mat, { grain: false });
  }
  return s;
}
const crateCase = (x, y, w, h) => {
  // two crates stacked on their sides, books in each
  let s = "";
  for (let i = 0; i < 2; i++) {
    const yy = y + i * (h / 2), hh = h / 2;
    s += `<path data-shadow="1" d="${rect(x + 2, yy + 2, w, hh)}" fill="var(--vb-shadow)"/>` + sh(rect(x, yy, w, hh, 0.6), "wood", { lo: [1.2, 1.2], hi: [0.8, 0.8] }) + fl(rect(x + 1.8, yy + 1.8, w - 3.6, hh - 3.6), "wood-lo")
      + bookRow(x + 2.4, x + w - 2.4 - i * 6, yy + hh - 1.8, hh - 6, 3 + i * 5) + at(2, fl(rect(x + 2, yy + hh * 0.5, w - 4, 0.5), "wood-hi"));
  }
  return s;
};
const bookends = (x, by, w) => {
  // two stone bookends, rough-cut, books between
  const end = (xx, flip) => sh(`M${xx},${by}V${by - 14}Q${xx + flip * 2},${by - 16} ${xx + flip * 4},${by - 13}L${xx + flip * 6},${by - 4}V${by}Z`, "stone", { lo: [1, 1], hi: [0.6, 0.6] });
  return contact(x + w / 2, by, w / 2 + 2) + bookRow(x + 6.4, x + w - 6.4, by, 15, 11) + end(x + 6, -1) + end(x + w - 6, 1);
};
const ladder = (x, y, h, lean = 8) => {
  // a rolling library ladder leaning on the case, brass rail at the top
  const x1 = x + lean;
  let s = ln(`M${x},${y}L${x - lean * 0.2},${y + h}`, C("woodDark"), 1.6) + ln(`M${x1},${y}L${x1 + lean * 0.4},${y + h}`, C("woodDark"), 1.6);
  let rungs = ""; for (let i = 1; i < h / 6; i++) { const u = (i * 6) / h; rungs += `M${r2(x - lean * 0.2 * u)},${r2(y + h * u)}L${r2(x1 + lean * 0.4 * u)},${r2(y + h * u)}`; } s += ln(rungs, C("wood"), 1.1);
  return s + metal(rect(x - 2, y - 1.6, lean + 4, 1.6, 0.8), "brass") + fl(ell(x - lean * 0.2, y + h, 1.2), "iron") + fl(ell(x1 + lean * 0.4, y + h, 1.2), "iron");
};
export const globe = (cx, by, r = 7) => sh(poly([[cx - 5, by], [cx + 5, by], [cx + 2, by - 3], [cx - 2, by - 3]]), "woodDark", { lo: [0.6, 0.4], hi: 0 })
  + fl(rect(cx - 0.6, by - 6, 1.2, 4), "brass") + ln(`M${r2(cx - r - 1.4)},${r2(by - 6 - r)}A${r + 1.4},${r + 1.4} 0 0 0 ${r2(cx + 1.4)},${r2(by - 4.6)}`, C("brass"), 0.9)
  + sh(ell(cx, by - 6 - r, r), "#4E89A8", { lo: [1.4, 1.4], hi: [0.9, 0.9] })
  + at(1, `<path d="M${r2(cx - r * 0.5)},${r2(by - 6 - r * 1.5)}c${r2(r * 0.4)},${r2(-r * 0.3)} ${r2(r * 0.8)},0 ${r2(r * 0.7)},${r2(r * 0.4)}c${r2(-r * 0.2)},${r2(r * 0.4)} ${r2(-r * 0.7)},${r2(r * 0.4)} ${r2(-r * 0.7)},${r2(-r * 0.4)}zM${r2(cx + r * 0.1)},${r2(by - 6 - r * 0.7)}c${r2(r * 0.4)},0 ${r2(r * 0.6)},${r2(r * 0.3)} ${r2(r * 0.4)},${r2(r * 0.7)}c${r2(-r * 0.4)},0 ${r2(-r * 0.5)},${r2(-r * 0.3)} ${r2(-r * 0.4)},${r2(-r * 0.7)}z" fill="#6E9E4A"/>`);

/* ---- small shared things ------------------------------------------- */
const jar = (cx, by, w, h, body = "") => {
  const d = `M${r2(cx - w / 2)},${r2(by - h + 2)}Q${r2(cx - w / 2)},${by} ${r2(cx - w / 2 + 2)},${by}H${r2(cx + w / 2 - 2)}Q${r2(cx + w / 2)},${by} ${r2(cx + w / 2)},${r2(by - h + 2)}V${r2(by - h + 1)}H${r2(cx - w / 2)}Z`;
  return contact(cx, by, w / 2 + 1) + `<path d="${d}" fill="var(--vb-glass-hi)" fill-opacity=".35"/>` + inside(d, body)
    + `<path d="${d}" fill="none" stroke="var(--vb-glass-lo)" stroke-width=".7"/>` + at(1, `<path d="${rect(cx - w / 2 + 1.2, by - h + 3, 1.2, h - 5, 0.6)}" fill="#fff" fill-opacity=".5"/>`)
    + sh(rect(cx - w / 2 - 0.4, by - h - 1, w + 0.8, 2.4, 0.6), "iron", { lo: [0, 0.6], hi: 0 });
};
const candle = (cx, by, h, w = 4, mat = "cream", lit = true, halo = true) => contact(cx, by, w) + sh(rect(cx - w / 2, by - h, w, h, 0.8), mat, { lo: [w * 0.3, 0], hi: 0 })
  + fl(rect(cx - 0.25, by - h - 1.4, 0.5, 1.6), "iron") + (lit ? (halo ? glow(cx, by - h - 3, 6, "#FFD978", 0.55) : "") + flame(cx, by - h - 1, 4.4, 1.6, "flicker") : "");
const hook = (x, y) => fl(ell(x, y, 0.9), "iron");
const bird = (x, y, k = 1, flip = 1) => `<g data-part="ink" transform="translate(${x} ${y}) scale(${flip * k} ${k})"><path d="M-4,0C-4,-3 -1,-4.4 1,-3.6C1.6,-5 3.4,-5.4 4.4,-4.4L6.4,-4L4.6,-3C4.8,-1 3.6,1.6 1,2L-2,2.4L-5.6,4L-4,0Z" fill="${INK}"/><path d="${ell(3.4, -3.8, 0.45)}" fill="${PAPER}"/></g>`;

/* ---- the catalog ---------------------------------------------------- */
const it = (o) => o;
export const ITEMS = [
  /* ===== Shelves: the trophy shelf (board 2, decision 59) ===== */
  it({ id: "shelf-plain", fam: "shelves", place: "shelf", name: "Plain shelf", grade: "step", how: "Comes with the Hut, the second step", anchor: "shelf",
    draw: () => trophyShelf("plain", 4, 34, 40) + cup(16, 34, 0.9) + medal(32, 34, "#C8372D", 0.9) }),
  it({ id: "shelf-bamboo", fam: "shelves", place: "shelf", name: "Bamboo shelf", grade: "standard", anchor: "shelf",
    draw: () => trophyShelf("bamboo", 4, 34, 40) + cup(16, 34, 0.9) + plaque(32, 34, 0.85) }),
  it({ id: "shelf-crate", fam: "shelves", place: "shelf", name: "Crate shelf", grade: "standard", anchor: "shelf",
    draw: () => trophyShelf("crate", 4, 40, 40) + medal(15, 40, "#1F8585", 0.95) + cup(32, 40, 0.95) }),
  it({ id: "shelf-brass", fam: "shelves", place: "shelf", name: "Brass rail shelf", grade: "rare", anchor: "shelf",
    draw: () => trophyShelf("brass", 4, 36, 40) + cup(16, 36, 0.95, true) + plaque(32, 36, 0.8) }),
  it({ id: "shelf-glass", fam: "shelves", place: "shelf", name: "Glass case", grade: "unique", anchor: "shelf",
    draw: () => trophyShelf("glass", 6, 42, 36) + medal(17, 42, "#2F6FD0", 0.8) + cup(31, 42, 0.8, true) }),
  /* the library shelf */
  it({ id: "lib-case", fam: "shelves", place: "library", name: "Bookcase", grade: "step", how: "Comes with the Lodge, the fourth step", anchor: "floor",
    draw: () => bookcase(10, 4, 28, 40, 3, 0) }),
  it({ id: "lib-crate", fam: "shelves", place: "library", name: "Crate bookcase", grade: "standard", anchor: "floor",
    draw: () => crateCase(10, 10, 28, 34) }),
  it({ id: "lib-bookends", fam: "shelves", place: "library", name: "Stone bookends", grade: "standard", anchor: "desk",
    draw: () => bookends(6, 40, 36) }),
  it({ id: "lib-ladder", fam: "shelves", place: "library", name: "Library ladder", grade: "rare", anchor: "floor",
    draw: (o) => (o.ctx ? bookcase(4, 4, 26, 40, 2, 4) : "") + ladder(26, 6, 38, 10) }),
  it({ id: "lib-globe", fam: "shelves", place: "library", name: "Globe on a stand", grade: "rare", anchor: "floor",
    draw: () => contact(24, 44, 9) + sh(`M17,44L21,30H27L31,44H29L25.4,32H22.6L19,44Z`, "woodDark", { lo: [0.8, 0], hi: [0.5, 0] }) + globe(24, 30, 9) }),

  /* ===== Trophies (board 1, decisions 13 to 15) ===== */
  it({ id: "trophy-cup", fam: "trophies", place: "shelf", name: "Cup", grade: "earned", how: "Earned with an achievement for speed, a best, a race or a win", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 8) + cup(24, 44, 1.7) }),
  it({ id: "trophy-medal", fam: "trophies", place: "shelf", name: "Medal", grade: "earned", how: "Earned with an achievement for accuracy, a streak, steadiness or a comeback", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 6) + medal(24, 44, "#C8372D", 1.7) }),
  it({ id: "trophy-plaque", fam: "trophies", place: "shelf", name: "Plaque", grade: "earned", how: "Earned with an achievement for days, hours, lessons, books and the rest", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 8) + plaque(24, 44, 1.7) }),
  it({ id: "trophy-cup-rare", fam: "trophies", place: "shelf", name: "Rare cup", grade: "earned", how: "Earned with the last step of a ladder, such as 100 wpm; Rare is written under its name", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 8) + cup(24, 44, 1.7, true) }),
  it({ id: "trophy-medal-rare", fam: "trophies", place: "shelf", name: "Rare medal", grade: "earned", how: "Earned with a campaign medal, such as a 30-day streak or a perfect run", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 6) + medal(24, 44, "#1F8585", 1.7, true) }),
  it({ id: "trophy-plaque-rare", fam: "trophies", place: "shelf", name: "Rare plaque", grade: "earned", how: "Earned with Year of practice or 250 days of practice", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 8) + plaque(24, 44, 1.7, true) }),
  it({ id: "trophy-cover", fam: "trophies", place: "shelf", name: "Cover to cover", grade: "earned", how: "Earned by typing a library book to its end (a new achievement, decision 15)", anchor: "desk", shine: true,
    draw: () => contact(24, 44, 8) + medal(24, 40, "#7A3029", 1.5, true) + book(15, 44, 18, 4, "#7A3029") + fl(rect(16, 40.6, 16, 0.8), "page") }),

  /* ===== Furniture: the desk (decision 59) ===== */
  it({ id: "desk-mug", fam: "furniture", place: "desk", name: "Tin mug", grade: "standard", anchor: "desk", motion: "steam",
    /* steam: three wisps over the rim, each rising and fading in turn
       (the owner, November 30, 2026: the mug should move); drawn at
       every size, wide enough to read at the desk's small scale */
    draw: () => contact(23, 44, 9) + [[19.4, 0], [23.4, -0.87], [27.2, -1.73]].map(([x, d]) => `<g class="steam" style="transform-origin:${x}px 24px;animation-delay:${d}s"><path d="M${x},24c-2.6,-3 2.6,-5.4 0,-8.6c-2.2,-2.6 1.6,-4.6 0,-7" fill="none" stroke="var(--vb-steam)" stroke-width="2" stroke-linecap="round"/></g>`).join("")
      + sh(`M31,30C37,30 37,40 31,40V37.4C33.6,37.4 33.6,32.6 31,32.6Z`, "steel", { lo: [0.6, 0.6], hi: 0 }) + sh(rect(15, 27, 16, 17, 1.6), "steel", { lo: [2.2, 0], hi: [1.4, 0] })
      + fl(ell(23, 27.2, 8, 1.8), "hole") + at(2, fl(rect(15, 30, 16, 1), "steel-lo")) }),
  it({ id: "desk-typewriter", fam: "furniture", place: "desk", name: "Typewriter", grade: "rare", anchor: "desk",
    draw: () => {
      let s = contact(24, 44, 20) + sh(`M7,44L10,32H38L41,44Z`, "iron", { lo: [1.4, 1], hi: [0.9, 0.6] }) + sh(rect(9, 22, 30, 4, 2), "iron", { lo: [0, 1], hi: [0, 0.6] })
        + fl(rect(11, 23, 26, 1.4, 0.7), "stone-lo") + sh(`M14,26H34L36,32H12Z`, "iron", { lo: [0, 0.8], hi: 0 }) + sh(rect(16, 14, 16, 9, 0.6), "page", { lo: [0.6, 0], hi: 0 });
      if (TIER >= 1) { let k = ""; for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - (r === 2 ? 2 : 0); i++) k += ell(13.6 + i * 3.4 + r * 1.6 + (r === 2 ? 1.7 : 0), 35 + r * 2.8, 1.2, 1); s += fl(k, "cream"); }
      return s + metal(rect(6, 22.6, 3, 2.4, 1), "steel") + metal(rect(39, 22.6, 3, 2.4, 1), "steel") + at(2, fl(rect(18, 16.4, 9, 0.6), "var(--vb-text-line)") + fl(rect(18, 18.4, 11, 0.6), "var(--vb-text-line)"));
    } }),
  it({ id: "desk-hourglass", fam: "furniture", place: "desk", name: "Hourglass", grade: "standard", anchor: "desk",
    draw: () => contact(24, 44, 9) + sh(rect(15, 40, 18, 4, 1), "woodDark", { lo: [0, 1], hi: [0, 0.6] }) + sh(rect(15, 10, 18, 4, 1), "woodDark", { lo: [0, 1], hi: [0, 0.6] })
      + sh(rect(16, 14, 2, 26), "wood", { lo: [0.6, 0], hi: 0 }) + sh(rect(30, 14, 2, 26), "wood", { lo: [0.6, 0], hi: 0 })
      + `<path d="M19,14H29C29,22 25,24 25,27C25,30 29,32 29,40H19C19,32 23,30 23,27C23,24 19,22 19,14Z" fill="var(--vb-glass-hi)" fill-opacity=".45"/>`
      + fl(`M20.6,19H27.4C26.8,22.6 24.6,24 24,26.4C23.4,24 21.2,22.6 20.6,19Z`, "sand") + fl(`M23.6,27.4H24.4V36H23.6Z`, "sand") + sh(`M19.6,40C20.4,36 22.4,34.6 24,34.6C25.6,34.6 27.6,36 28.4,40Z`, "sand", { lo: [0.6, 0.4], hi: 0 })
      + glint(rect(20, 15, 1, 5, 0.5)) }),
  it({ id: "desk-pencils", fam: "furniture", place: "desk", name: "Pencil cup", grade: "standard", anchor: "desk",
    draw: () => {
      let s = contact(24, 44, 9);
      [[-5, -14, "#C8372D"], [0, -16, "#E2B227"], [4, -12, "#2F6FD0"], [-2, -18, "#3E8E4F"]].forEach(([dx, rot, c], i) => { s += `<g transform="rotate(${rot / 2 + i * 6 - 8} ${24 + dx} 30)">` + sh(rect(23 + dx, 12 + i, 2.6, 20), c, { lo: [0.8, 0], hi: 0 }) + fl(poly([[23 + dx, 12 + i], [25.6 + dx, 12 + i], [24.3 + dx, 8.4 + i]]), "cream") + fl(poly([[23.8 + dx, 9.6 + i], [24.8 + dx, 9.6 + i], [24.3 + dx, 8.4 + i]]), "iron") + `</g>`; });
      return s + sh(rect(17, 28, 14, 16, 1.4), "leather", { lo: [2, 0], hi: [1.2, 0] }) + at(2, ln("M17.6,31H30.4M17.6,41H30.4", "var(--vb-leather-hi)", 0.5, ` stroke-dasharray="1 1"`));
    } }),
  it({ id: "desk-phone", fam: "furniture", place: "desk", name: "Field telephone", grade: "rare", anchor: "desk",
    draw: () => contact(24, 44, 16) + sh(rect(10, 26, 28, 18, 2), "olive", { lo: [1.6, 1.6], hi: [1, 1] }) + sh(rect(10, 26, 28, 3, 1.4), "olive", { lo: [0, 1], hi: 0 })
      + sh(ell(18, 36, 4.6), "iron", { lo: [0.8, 0.8], hi: [0.5, 0.5] }) + fl(ell(18, 36, 1.4), "olive") + metal(rect(28, 32, 7, 3, 0.6), "brass") + metal(rect(28, 37, 7, 3, 0.6), "brass")
      + ln("M38,30C44,30 44,22 36,20", C("iron"), 1) + sh(`M8,22C8,18 12,16 16,16H32C36,16 40,18 40,22H35C35,20.4 33,19.4 31,19.4H17C15,19.4 13,20.4 13,22Z`, "iron", { lo: [0.6, 0.8], hi: [0.4, 0.4] })
      + sh(rect(6, 20, 8, 5, 2), "iron", { lo: [0.6, 0.6], hi: 0 }) + sh(rect(34, 20, 8, 5, 2), "iron", { lo: [0.6, 0.6], hi: 0 }) }),
  it({ id: "desk-compass", fam: "furniture", place: "desk", name: "Brass compass", grade: "standard", anchor: "desk",
    draw: () => contact(24, 42, 15, 2.4) + metal(`M8,38C8,33 15,31 24,31C33,31 40,33 40,38C40,43 33,45 24,45C15,45 8,43 8,38Z`, "brass") + fl(`M11,37.4C11,34 17,33.4 24,33.4C31,33.4 37,34 37,37.4C37,40.6 31,42 24,42C17,42 11,40.6 11,37.4Z`, "cream")
      + fl(poly([[24, 34], [26.4, 37.6], [24, 41], [21.6, 37.6]]), "iron") + fl(poly([[24, 34], [26.4, 37.6], [21.6, 37.6]]), "red") + fl(ell(24, 37.6, 0.8), "brass")
      + metal(`M8,30C8,26 15,24 24,24C33,24 40,26 40,30V31.4C40,28 33,26.4 24,26.4C15,26.4 8,28 8,31.4Z`, "brass") + glint(`M12,35.4C14,34.4 17,34 19,34L18.6,34.8C16.6,34.8 14,35.4 12.6,36Z`) }),
  it({ id: "desk-bonsai", fam: "furniture", place: "desk", name: "Bonsai", grade: "rare", anchor: "desk",
    draw: () => contact(24, 44, 14) + sh(`M10,36H38L35,44H13Z`, "blue", { lo: [1.2, 0.6], hi: [0.8, 0] }) + fl(rect(9, 35, 30, 2, 0.6), "blue-lo")
      + sh(`M23,36C22,30 18,28 17,23L19,22.4C20.4,26 23,27 25,30C26,27 28,24 31,22.6L32,24C28.6,26 27,30 26.6,36Z`, "woodDark", { lo: [0.8, 0.4], hi: [0.5, 0] })
      + [[16, 21, 7, 4], [31, 20, 8, 4.4], [24, 15, 9, 5]].map(([x, y, w, h]) => sh(smooth([[x - w, y + h * 0.4], [x - w * 0.5, y - h], [x + w * 0.4, y - h * 0.9], [x + w, y + h * 0.3], [x, y + h]]), "pine", { lo: [1.2, 1.2], hi: [0.8, 0.8] })).join("") }),
  it({ id: "desk-quill", fam: "furniture", place: "desk", name: "Inkwell and quill", grade: "standard", anchor: "desk",
    draw: () => contact(22, 44, 10) + sh(`M14,44V36C14,33 17,31 20,31H24C27,31 30,33 30,36V44Z`, "glass", { lo: [1.6, 0.6], hi: [1, 0.6] }) + fl(rect(15.4, 38, 13.2, 5.6, 1), "night")
      + metal(rect(18, 27.6, 8, 3.6, 0.8), "brass") + glint(rect(16, 34, 1.2, 6, 0.6))
      + `<g transform="rotate(24 23 28)">` + ln("M23,30L23,4", C("iron"), 0.7) + sh(`M23,28C19,22 19,12 23,3C27,12 27,22 23,28Z`, "cream", { lo: [1.2, 0], hi: [0.8, 0] }) + at(2, ln("M23,27L23,5", C("cream", 2), 0.5)) + `</g>` }),
  it({ id: "desk-fan", fam: "furniture", place: "desk", name: "Desk fan", grade: "standard", anchor: "desk",
    draw: () => contact(24, 44, 11) + sh(`M15,44C15,41 19,40 24,40C29,40 33,41 33,44Z`, "iron", { lo: [0.8, 0.6], hi: [0.5, 0.4] }) + sh(rect(22.6, 28, 2.8, 13), "iron", { lo: [0.8, 0], hi: 0 })
      + fl(ell(24, 22, 13), "steel-hi") + [0, 1, 2].map((i) => `<path transform="rotate(${i * 120 + 20} 24 22)" d="M24,22C22,16 24,11 28,10.4C30,14 28,19 24,22Z" fill="${C("steel")}"/>`).join("")
      + ln(ell(24, 22, 13), C("steel", 2), 0.8) + at(1, ln(`M11,22H37M24,9V35`, C("steel", 2), 0.4)) + sh(ell(24, 22, 2.4), "brass", { lo: [0.5, 0.5], hi: 0 }) }),
  /* from board 1: the desk's own */
  it({ id: "desk-lamp", fam: "furniture", place: "desk", name: "Desk lamp", grade: "standard", anchor: "desk", motion: "lamp", how: "50 GuerillaCoin in the Supply Depot (board 1). Lit on a day you typed, dark on a day you did not",
    draw: () => `<g class="lamp-light">${glow(32, 30, 18, "#FFD978", 0.7)}<path class="glow" d="M28,30L36,27L46,44H30Z" fill="#FFE7A0" fill-opacity=".35"/></g>` + contact(14, 44, 9)
      + metal(`M6,44C6,42 10,41 14,41C18,41 22,42 22,44Z`, "brass") + ln("M14,42L16,20L29,16", C("brass"), 1.6) + sh(ell(16, 20, 1.6), "brass", { hi: 0 })
      + `<path class="lamp-bulb" d="${ell(32.4, 28, 3, 2.2)}" fill="#FFF2BF" transform="rotate(30 32.4 28)"/>` + sh(`M22,17C24,12 30,11 34,14L41,21C39,25 33,30 29,31Z`, "#2A6450", { lo: [1.6, 1.6], hi: [1, 1] }) }),
  it({ id: "desk-radio", fam: "furniture", place: "desk", name: "Radio", grade: "standard", anchor: "desk", how: "50 GuerillaCoin in the Supply Depot (board 1). Off the air until the site's stations exist",
    draw: () => contact(24, 44, 17) + sh(`M8,44V22C8,17 12,14 17,14H31C36,14 40,17 40,22V44Z`, "wood", { lo: [1.6, 1.2], hi: [1, 0.8] }) + fl(rect(11, 19, 26, 14, 2), "cloth-lo")
      + at(1, Array.from({ length: 6 }, (_, i) => fl(rect(12, 20.6 + i * 2.2, 24, 0.7), "cloth")).join("")) + fl(rect(11, 35, 26, 5, 1), "cream") + fl(rect(23.4, 35, 0.8, 5), "red")
      + sh(ell(14, 37.5, 2), "woodDark", { lo: [0.4, 0.4], hi: 0 }) + sh(ell(34, 37.5, 2), "woodDark", { lo: [0.4, 0.4], hi: 0 }) + ln("M33,14L40,4", C("steel"), 0.8) + fl(ell(40, 4, 0.9), "steel") }),

  /* ===== Furniture: the wall ===== */
  it({ id: "wall-clock", fam: "furniture", place: "wall", name: "Wall clock", grade: "standard", anchor: "wall",
    draw: () => castOn(ell(24, 24, 15)) + sh(ell(24, 24, 15), "woodDark", { lo: [1.6, 1.6], hi: [1, 1] }) + fl(ell(24, 24, 12), "cream")
      + at(1, Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 24 24)" d="${rect(23.5, 13.4, 1, i % 3 ? 1.4 : 2.6)}" fill="${C("iron")}"/>`).join(""))
      + ln("M24,24L24,16.4M24,24L29,26.6", C("iron"), 1.2) + fl(ell(24, 24, 1.2), "brass") + glint(`M14,20C15,16 18,13.4 21.4,12.6L21.6,13.6C18.6,14.4 16,16.8 15,20.4Z`) }),
  it({ id: "wall-barometer", fam: "furniture", place: "wall", name: "Barometer", grade: "rare", anchor: "wall",
    draw: () => castOn(`M16,6H32V30A8,8 0 0 1 16,30Z`) + sh(`M16,6C16,4 18,2 24,2C30,2 32,4 32,6V34A8,8 0 0 1 16,34Z`, "woodDark", { lo: [1.4, 1.4], hi: [0.9, 0.9] })
      + metal(ell(24, 34, 6.4), "brass") + fl(ell(24, 34, 5), "cream") + ln("M24,34L20.6,30.6", C("iron"), 0.8) + fl(rect(23, 7, 2, 18, 1), "cream") + fl(rect(23.4, 14, 1.2, 10.6), "red")
      + at(1, [9, 12, 15, 18, 21].map((y) => fl(rect(25.6, y, 2, 0.5), "iron")).join("")) + fl(ell(24, 25, 1.6), "red") }),
  it({ id: "wall-pennants", fam: "furniture", place: "wall", name: "Pennant string", grade: "standard", anchor: "wall", motion: "sway", how: "50 GuerillaCoin in the Supply Depot. Its flags fly the eight bandana colors",
    draw: () => {
      let s = hook(3, 14) + hook(45, 14) + ln(`M3,14Q24,26 45,14`, C("rope", 2), 0.7);
      BAND_IDS.slice(0, 6).forEach((b, i) => { const u = (i + 0.7) / 6.4, [x, y] = sagAt(3, 14, 45, 14, 6, u); s += `<g class="sway" style="transform-origin:${r2(x)}px ${r2(y)}px;animation-delay:-${i * 0.4}s">` + sh(poly([[x - 3, y], [x + 3, y], [x, y + 9]]), bandHex(b), { lo: [0.8, 0], hi: [0.5, 0] }) + `</g>`; });
      return s;
    } }),
  it({ id: "wall-stars", fam: "furniture", place: "wall", name: "Star chart", grade: "rare", anchor: "wall",
    draw: () => {
      let s = castOn(rect(8, 8, 32, 32)) + sh(rect(7, 7, 34, 34, 0.6), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }) + fl(rect(9.4, 9.4, 29.2, 29.2), "#24345C") + at(1, ln(ell(24, 24, 11), "#5B6E9A", 0.5) + ln("M13,24H35M24,13V35", "#5B6E9A", 0.4));
      const pts = [[14, 16], [19, 13], [25, 17], [31, 15], [34, 22], [28, 27], [18, 31], [33, 33], [14, 26]];
      s += ln(line([pts[0], pts[1], pts[2], pts[3], pts[4], pts[5], pts[2]]), "#C9D3EA", 0.4);
      return s + pts.map(([x, y], i) => fl(star(x, y, i % 3 ? 1.2 : 1.8), "#F3DC8C")).join("");
    } }),
  it({ id: "wall-fern", fam: "furniture", place: "wall", name: "Hanging fern", grade: "standard", anchor: "wall", motion: "sway",
    draw: () => hook(24, 2) + `<g class="sway" style="transform-origin:24px 2px">` + ln("M24,2L16,22M24,2L32,22M24,2V22", C("rope"), 0.6)
      + fronds([-140, -75, 160, 30, 100].map((a, i) => [24, 24, a, 14 + (i % 3) * 3, 3, 0.4])) + sh(`M15,22H33L30,31H18Z`, "clay", { lo: [1, 0.6], hi: 0 }) + `</g>` }),
  it({ id: "wall-wheel", fam: "furniture", place: "wall", name: "Ship's wheel", grade: "unique", anchor: "wall",
    draw: () => {
      let s = castOn(ell(24, 24, 13)), sp = "", kn = "";
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), si = Math.sin(a), P = (u, v) => [24 + c * u - si * v, 24 + si * u + c * v]; sp += poly([P(-1, -20), P(1, -20), P(1, -4), P(-1, -4)]); const [kx, ky] = P(0, -20.6); kn += ell(kx, ky, 1.7, 1.7); }
      s += sh(sp, "wood", { lo: [0.5, 0.5], hi: 0 }) + sh(kn, "wood", { lo: [0.5, 0.5], hi: [0.3, 0.3] });
      s += `<path fill-rule="evenodd" d="${ell(24, 24, 13)}${ell(24, 24, 10.4)}" fill="${C("wood")}"/>` + at(1, `<path fill-rule="evenodd" d="${ell(24.8, 24.8, 13)}${ell(24, 24, 13)}" fill="${C("wood", 2)}"/>`);
      return s + sh(ell(24, 24, 5), "wood", { lo: [1, 1], hi: [0.6, 0.6] }) + metal(ell(24, 24, 2.4), "brass");
    } }),
  it({ id: "wall-keycap", fam: "furniture", place: "wall", name: "Framed key cap", grade: "rare", anchor: "wall", how: "150 GuerillaCoin in the Supply Depot. The key is the site's own, its G in the theme's ink and paper",
    draw: () => castOn(rect(8, 8, 32, 32)) + sh(rect(7, 7, 34, 34, 0.6), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }) + fl(rect(9.6, 9.6, 28.8, 28.8), "cream") + fl(rect(9.6, 9.6, 28.8, 1.4), "var(--vb-shadow)")
      + `<g data-part="ink">` + keycap({ ink: INK, paper: PAPER }, { x: 14, y: 14, w: 20, h: 19, legend: "G" }) + `</g>` + fl(rect(17, 35.4, 14, 1.2), "brass") }),
  it({ id: "wall-calendar", fam: "furniture", place: "wall", name: "Wall calendar", grade: "standard", anchor: "wall", how: "50 GuerillaCoin in the Supply Depot. It shows today's month; nothing is counted on it",
    draw: () => {
      let s = hook(24, 4) + castOn(rect(10, 6, 28, 36)) + sh(rect(10, 6, 28, 36, 0.6), "page", { lo: [0.8, 0.8], hi: [0.5, 0.5] }) + fl(rect(10, 6, 28, 13), "#5A6630") + at(1, fl(poly([[12, 17], [20, 9], [26, 15], [30, 11], [36, 17]]), "#7D8B45"));
      let cells = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if (!(r === 2 && c === 3)) cells += rect(12.4 + c * 4, 22 + r * 4.6, 2.6, 2.4);
      s += fl(cells, "stone") + fl(rect(24.4, 31.2, 2.6, 2.4), "red");
      return s + fl(rect(10, 18.4, 28, 1.2), "iron") + Array.from({ length: 6 }, (_, i) => fl(ell(13 + i * 4.4, 6, 0.7), "iron")).join("");
    } }),
  it({ id: "wall-notice", fam: "furniture", place: "wall", name: "Notice board", grade: "standard", anchor: "wall", how: "50 GuerillaCoin in the Supply Depot (board 1). Only you see its notes",
    draw: () => castOn(rect(5, 9, 38, 30)) + sh(rect(5, 9, 38, 30, 0.8), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }) + sh(rect(7.4, 11.4, 33.2, 25.2), "cork", { lo: [-0.8, -0.8], hi: 0 })
      + [[10, 14, 11, 9, "page", -4], [24, 13, 13, 8, "#F3DC8C", 3], [12, 25, 12, 9, "#CFE6EE", 2], [27, 24, 10, 10, "page", -3]].map(([x, y, w, h, c, r]) => `<g transform="rotate(${r} ${x + w / 2} ${y})">` + sh(rect(x, y, w, h), c, { lo: [0.6, 0.6], hi: 0 }) + at(2, fl(rect(x + 1.4, y + 3, w - 3, 0.6), "var(--vb-text-line)") + fl(rect(x + 1.4, y + 5, w - 5, 0.6), "var(--vb-text-line)")) + fl(ell(x + w / 2, y + 1, 0.9), "red") + `</g>`).join("") }),
  it({ id: "wall-map", fam: "furniture", place: "wall", name: "Map", grade: "standard", anchor: "wall", how: "50 GuerillaCoin in the Supply Depot (board 1)",
    draw: () => castOn(rect(6, 10, 36, 28)) + sh(`M6,10L18,12L30,9L42,11V38L30,36L18,39L6,37Z`, "cream", { lo: [0.8, 0.8], hi: [0.5, 0.5] }) + fl(`M18,12V39L6,37V10Z`, "cream-lo") + at(1, fl(`M30,9V36L42,38V11Z`, "cream-lo"))
      + sh(`M9,20C12,16 18,17 20,20C24,19 26,23 24,26C26,30 20,32 17,30C13,32 9,28 11,25C8,24 8,21 9,20Z`, "#9CC466", { lo: [0.6, 0.6], hi: 0 }) + at(1, ln("M22,28C27,26 30,22 36,20", "#C8372D", 0.7, ` stroke-dasharray="1.6 1"`)) + fl(star(36, 19.4, 1.8), "red")
      + at(2, ln("M28,30C31,28 34,29 37,27", "#4E89A8", 0.6)) + hook(7, 10) + hook(41, 11) }),

  /* ===== Furniture: the window ===== */
  it({ id: "win-curtains", fam: "furniture", place: "window", name: "Curtains", grade: "standard", anchor: "window", how: "50 GuerillaCoin in the Supply Depot. In your bandana's color",
    draw: (o) => (o.ctx ? winCtx() : "") + metal(rect(4, 4.4, 40, 1.4, 0.7), "brass") + [4, 44].map((x) => fl(ell(x, 5.1, 1.4), "brass")).join("")
      + [[6, 1], [42, -1]].map(([x, d]) => { const t = bandTones(bandHex(o.band || "red")), w = 11 * d; return sh(`M${x},5.4H${x + w}C${x + w * 0.8},14 ${x + w * 0.3},22 ${x + w * 0.5},30C${x + w * 0.7},34 ${x + w * 0.9},38 ${x + w * 0.9},41H${x}Z`, t, { lo: [d > 0 ? 1.4 : -1.4, 0], hi: [d > 0 ? 0.9 : -0.9, 0] }) + at(2, ln(`M${x + w * 0.35},6C${x + w * 0.3},16 ${x + w * 0.2},28 ${x + w * 0.4},40`, t[2], 0.6)) + fl(rect(Math.min(x, x + w * 0.4), 27, Math.abs(w * 0.6), 1.6, 0.6), "brass"); }).join("") }),
  it({ id: "win-shutters", fam: "furniture", place: "window", name: "Shutters", grade: "standard", anchor: "window",
    draw: (o) => (o.ctx ? winCtx() : "") + [[1, 1], [39, -1]].map(([x]) => { let s = sh(rect(x, 6, 8, 32, 0.6), "#2F6A50", { lo: [0.8, 0.8], hi: [0.5, 0.5] }); if (TIER >= 1) for (let y = 9; y < 36; y += 2.6) s += fl(rect(x + 1.2, y, 5.6, 1.1), "#1F4F3A"); return s + fl(rect(x + (x < 20 ? 7.2 : 0), 10, 0.8, 3), "iron") + fl(rect(x + (x < 20 ? 7.2 : 0), 31, 0.8, 3), "iron"); }).join("") }),
  it({ id: "win-box", fam: "furniture", place: "window", name: "Window box", grade: "standard", anchor: "window",
    draw: (o) => (o.ctx ? winCtx() : "") + leaves([11, 17, 24, 31, 37].map((x, i) => (i % 2 ? [x, 40, -100 + i * 4, 7, 2] : [x, 40, -70 - i * 3, 6, 1.8])))
      + [["#C8372D", [[13, 33], [33, 31]]], ["#E2B227", [[20, 31], [38, 34]]], ["#C94C78", [[27, 33]]]].map(([c, pts]) => fl(pts.map(([x, y]) => star(x, y, 2.4, 1.3)).join(""), c, ` stroke="${c}" stroke-width=".9" stroke-linejoin="round"`)).join("") + fl([[13, 33], [20, 31], [27, 33], [33, 31], [38, 34]].map(([x, y]) => ell(x, y, 0.8)).join(""), "gold")
      + sh(rect(7, 39, 34, 6.6, 0.8), "wood", { lo: [1.2, 1.2], hi: 0 }) + at(1, fl(rect(7, 42, 34, 0.6), "wood-lo")) }),
  it({ id: "win-chime", fam: "furniture", place: "window", name: "Wind chime", grade: "standard", anchor: "window", motion: "sway",
    draw: (o) => (o.ctx ? winCtx() : "") + hook(24, 4) + `<g class="sway" style="transform-origin:24px 4px">` + ln("M24,4V10", C("rope"), 0.5) + sh(ell(24, 11, 6, 1.6), "wood", { lo: [0, 0.6], hi: 0 })
      + ln([[19, 22], [22, 26], [25, 24], [28, 20]].map(([x], i) => `M${x},12V${14 + i}`).join(""), C("rope"), 0.4) + boxes([[19, 22], [22, 26], [25, 24], [28, 20]].map(([x, len], i) => [x - 0.9, 14 + i, 1.8, len - 6]), "steel", [0.6, 0], [0.4, 0])
      + ln("M24,12V30", C("rope"), 0.4) + sh(ell(24, 32, 2.6, 3), "wood", { lo: [0.5, 0.5], hi: 0 }) + `</g>` }),
  it({ id: "win-feeder", fam: "furniture", place: "window", name: "Bird feeder", grade: "rare", anchor: "window", motion: "sway",
    draw: (o) => (o.ctx ? winCtx() : "") + hook(30, 2) + `<g class="sway" style="transform-origin:30px 2px">` + ln("M30,2V12", C("rope"), 0.6) + gableMini(30, 12) + `<path d="${rect(25, 16, 10, 10)}" fill="var(--vb-glass-hi)" fill-opacity=".5"/>`
      + fl(rect(25.6, 21, 8.8, 5), "sand") + sh(rect(23, 26, 14, 2.4, 0.6), "wood", { lo: [0, 0.8], hi: 0 }) + `</g>` + bird(20, 25, 1.1, 1) }),

  /* ===== Furniture: the floor ===== */
  it({ id: "floor-mat", fam: "furniture", place: "floor", name: "Woven mat", grade: "standard", anchor: "floor",
    draw: () => { let s = fl(ell(24, 41, 22, 5.4), "straw-lo") + fl(ell(24, 40, 22, 5.4), "straw"); if (TIER >= 1) for (let i = -3; i <= 3; i++) s += fl(`M${24 + i * 5.6},35.2L${24 + i * 6.6 + 1.4},44.6L${24 + i * 6.6 + 2.6},44.6L${24 + i * 5.6 + 1.2},35.2Z`, "straw-lo"); return s + `<path fill-rule="evenodd" d="${ell(24, 40, 18, 4)}${ell(24, 40, 16.6, 3.4)}" fill="${C("red")}"/>`; } }),
  it({ id: "floor-locker", fam: "furniture", place: "floor", name: "Footlocker", grade: "standard", anchor: "floor",
    draw: () => contact(24, 44, 20) + sh(rect(5, 26, 38, 18, 1), "olive", { lo: [1.6, 1.6], hi: [1, 1] }) + sh(rect(4, 22, 40, 6, 1), "olive", { lo: [0, 1.2], hi: [0, 0.6] })
      + [6, 39].map((x) => metal(rect(x, 22, 3, 22), "steel", [0, 0, 1, 0])).join("") + metal(rect(21, 26, 6, 6, 0.8), "brass") + fl(ell(24, 29, 0.9), "iron")
      + at(1, fl(rect(14, 34, 20, 0.8), "olive-hi")) }),
  it({ id: "floor-hammock", fam: "furniture", place: "floor", name: "Hammock", grade: "rare", anchor: "floor", motion: "sway",
    draw: () => hook(2, 14) + hook(46, 14) + `<g class="sway" style="transform-origin:24px 6px">` + ln("M2,14L9,26M2,14L8,30M46,14L39,26M46,14L40,30", C("rope"), 0.5)
      + sh(`M8,26Q24,46 40,26L40,30Q24,48 8,30Z`, bandTones(bandHex("green")), { lo: [0, 1.4], hi: [0, 0.8] }) + at(1, ln("M10,28Q24,44 38,28", bandTones(bandHex("green"))[0], 0.6)) + `</g>` + contact(24, 46, 14) }),
  it({ id: "floor-stove", fam: "furniture", place: "floor", name: "Wood stove", grade: "rare", anchor: "floor", motion: "flicker",
    draw: () => contact(24, 44, 14) + sh(rect(21, 1.6, 6, 14.4), "iron", { lo: [1.2, 0], hi: [0.6, 0] }) + sh(`M12,44V22C12,18 15,16 19,16H29C33,16 36,18 36,22V44H33V41H15V44Z`, "iron", { lo: [1.6, 1.4], hi: [1, 0.8] })
      + fl(rect(16, 24, 16, 12, 1.4), "hole") + `<g class="fire-glow">${glow(24, 32, 10, "#FFB347", 0.6)}</g>` + inside(rect(16, 24, 16, 12, 1.4), flame(24, 36, 10, 6, "flicker")) + ln(`M18,24V36M22,24V36M26,24V36M30,24V36`, C("iron"), 0.8)
      + metal(rect(20, 19, 8, 1.6, 0.8), "brass") }),
  it({ id: "floor-palm", fam: "furniture", place: "floor", name: "Potted palm", grade: "standard", anchor: "floor",
    draw: () => contact(24, 44, 9) + fronds([-150, -115, -78, -42].map((a, i) => [24, 28, a, 17 + (i % 2) * 4, 3, 0.3])) + pot(24, 44, 14, 14) }),
  it({ id: "floor-cushion", fam: "furniture", place: "floor", name: "Floor cushion", grade: "standard", anchor: "floor", how: "50 GuerillaCoin in the Supply Depot. In your bandana's color",
    draw: (o) => { const t = bandTones(bandHex(o.band || "orange")); return contact(24, 44, 19) + sh(`M5,40C5,33 13,30 24,30C35,30 43,33 43,40C43,44 35,45 24,45C13,45 5,44 5,40Z`, t, { lo: [1, 1.6], hi: [0.8, 0.8] }) + at(1, ln("M10,36Q24,41 38,36", t[2], 0.6) + fl(ell(24, 37, 1.6, 1), t[2])); } }),
  /* from board 1 */
  ...BAND_IDS.map((b) => it({ id: `floor-rug-${b}`, fam: "furniture", place: "floor", name: `Rug, ${b}`, grade: "standard", anchor: "floor", how: "50 GuerillaCoin in the Supply Depot (board 1), in each of the eight bandana colors",
    draw: () => rug(24, 40, 22, 5, b) })),
  it({ id: "floor-chest", fam: "furniture", place: "floor", name: "Chest", grade: "standard", anchor: "floor", how: "50 GuerillaCoin in the Supply Depot (board 1)",
    draw: () => contact(24, 44, 18) + sh(rect(7, 28, 34, 16, 1), "wood", { lo: [1.6, 1.6], hi: [1, 1] }) + sh(`M7,30C7,22 14,18 24,18C34,18 41,22 41,30Z`, "wood", { lo: [1.2, 1.4], hi: [0.8, 0.8] })
      + [11, 34].map((x) => metal(rect(x, 19.4, 3, 24.6), "iron", [0, 0, 1, 0])).join("") + metal(rect(7, 29, 34, 1.8), "iron") + metal(rect(21.6, 29, 4.8, 6, 0.8), "brass") + fl(ell(24, 32.4, 0.8), "hole") }),
  it({ id: "floor-plant", fam: "furniture", place: "floor", name: "Plant", grade: "standard", anchor: "floor", how: "50 GuerillaCoin in the Supply Depot (board 1)",
    draw: () => contact(24, 44, 9) + leaves([[-120, 18], [-95, 22], [-70, 18], [-140, 12], [-40, 12]].map(([a, l]) => [24, 32, a, l, l * 0.22])) + pot(24, 44, 13, 12) }),

  /* ===== The five new places (decision 60) ===== */
  it({ id: "door-plank", fam: "places", place: "door", name: "Plank door", grade: "standard", anchor: "door",
    draw: (o) => (o.ctx ? doorCtx() + within(doorAt(14, 6, 20, 38, "plank")) : doorAt(14, 6, 20, 38, "plank")) }),
  it({ id: "door-arch", fam: "places", place: "door", name: "Arched door", grade: "rare", anchor: "door",
    draw: (o) => (o.ctx ? doorCtx() : "") + doorAt(14, 6, 20, 38, "arch") }),
  it({ id: "door-beads", fam: "places", place: "door", name: "Bead curtain", grade: "standard", anchor: "door", motion: "sway",
    draw: (o) => (o.ctx ? doorCtx() + within(doorAt(14, 6, 20, 38, "beads")) : doorAt(14, 6, 20, 38, "beads")) }),
  it({ id: "door-bell", fam: "places", place: "door", name: "Ship's bell", grade: "standard", anchor: "door", motion: "sway",
    draw: (o) => (o.ctx ? doorCtx() + within(doorAt(14, 6, 20, 38, "plank")) : "") + shipBell(40, 8) }),
  it({ id: "roof-vane", fam: "places", place: "roof", name: "Arrow weather vane", grade: "standard", anchor: "roof",
    draw: (o) => (o.ctx ? roofCtx() : "") + vane(24, 40, false) }),
  it({ id: "roof-gorilla", fam: "places", place: "roof", name: "Gorilla weather vane", grade: "unique", anchor: "roof", how: "400 GuerillaCoin in the Supply Depot. The mark's own outline, cut from iron",
    draw: (o) => (o.ctx ? roofCtx() : "") + vane(24, 40, true, o) }),
  it({ id: "roof-solar", fam: "places", place: "roof", name: "Solar panel", grade: "standard", anchor: "roof",
    draw: (o) => (o.ctx ? roofCtx() : "") + fl(poly([[12, 38], [14, 40], [34, 30], [32, 28]]), "steel") + sh(poly([[6, 34], [30, 22], [42, 28], [18, 40]]), "#24345C", { lo: [0.6, 1], hi: [0.4, 0.6] })
      + at(1, ln("M12,31L36,25M18,28L24,37M24,25L30,34M30,22L36,31", "#5B6E9A", 0.5)) + at(2, `<path d="${poly([[10, 32], [22, 26], [24, 27], [12, 33]])}" fill="#fff" fill-opacity=".3"/>`) }),
  it({ id: "roof-dish", fam: "places", place: "roof", name: "Satellite dish", grade: "rare", anchor: "roof",
    draw: (o) => (o.ctx ? roofCtx() : "") + sh(rect(22, 30, 3, 10), "steel", { lo: [0.6, 0], hi: 0 }) + sh(`M12,14C8,22 12,32 22,34C28,30 30,20 26,12C22,10 16,10 12,14Z`, "steel", { lo: [1.2, 1.2], hi: [0.8, 0.8] })
      + fl(`M14,16C11,22 14,29 21,31C25,28 27,21 24,15C21,13.6 16.6,13.6 14,16Z`, "steel-lo") + ln("M19,22L30,16", C("iron"), 0.8) + fl(ell(31, 15.6, 1.4), "iron") }),
  it({ id: "roof-birdhouse", fam: "places", place: "roof", name: "Birdhouse", grade: "standard", anchor: "roof",
    draw: (o) => (o.ctx ? roofCtx() : "") + fl(rect(23, 30, 2, 10), "woodDark") + sh(rect(16, 16, 16, 15, 0.6), "#C8372D", { lo: [1.2, 1], hi: [0.8, 0.6] }) + gableMini(24, 16, 20) + fl(ell(24, 22, 2.4), "hole") + fl(rect(23.4, 26, 1.2, 3), "woodDark") + bird(31, 13, 0.8, -1) }),
  it({ id: "yard-firering", fam: "places", place: "yard", name: "Fire ring", grade: "standard", anchor: "floor", motion: "flicker",
    draw: (o) => (o.ctx ? groundCtx() : "") + `<g class="fire-glow">${glow(24, 36, 18, "#FFB347", 0.55)}</g>` + fireRing(24, 42) }),
  it({ id: "yard-mailbox", fam: "places", place: "yard", name: "Mailbox", grade: "standard", anchor: "floor",
    draw: (o) => (o.ctx ? groundCtx() : "") + contact(24, 44, 6) + sh(rect(22, 24, 4, 20), "wood", { lo: [1, 0], hi: [0.6, 0] }) + sh(`M10,26V16C10,11 14,9 18,9H28C32,9 36,11 36,16V26Z`, "#2F5C9A", { lo: [1.4, 1.2], hi: [0.9, 0.8] })
      + fl(ell(11, 18, 1.4, 8), "#284E83") + sh(rect(33, 6, 2, 9), "red", { lo: [0.5, 0], hi: 0 }) + sh(rect(33, 6, 6, 3.6), "red", { lo: [0, 0.8], hi: 0 }) }),
  it({ id: "yard-bike", fam: "places", place: "yard", name: "Bicycle", grade: "rare", anchor: "floor",
    draw: (o) => (o.ctx ? groundCtx() : "") + contact(24, 44, 20) + [12, 36].map((x) => ln(ell(x, 35, 8.4), C("iron"), 1.6) + at(1, ln(`M${x - 8},35H${x + 8}M${x},27V43M${x - 6},29L${x + 6},41M${x + 6},29L${x - 6},41`, C("steel"), 0.3))).join("")
      + ln("M12,35L19,24H32L36,35M19,24L24,35L32,24M24,35H12M17,21H22M32,24L30,18H34", C("#2F6FD0"), 1.4) + sh(rect(15.6, 19.6, 7, 2.4, 1.2), "leather", { lo: [0, 0.6], hi: 0 }) + fl(ell(24, 35, 2), "steel") }),
  it({ id: "yard-garden", fam: "places", place: "yard", name: "Vegetable patch", grade: "standard", anchor: "floor",
    draw: (o) => (o.ctx ? groundCtx() : "") + sh(rect(4, 34, 40, 10, 0.6), "wood", { lo: [0, 1.4], hi: [0, 0.6] }) + fl(rect(6, 34, 36, 4), "dirt-lo")
      + [10, 18, 26, 34].map((x, i) => (i % 2 ? [leaf(x, 35, -120, 9, 2.4), leaf(x, 35, -60, 9, 2.4), leaf(x, 35, -90, 11, 2.6)].join("") + sh(ell(x, 30, 3.4), "red", { lo: [0.6, 0.6], hi: [0.4, 0.4] }) : [leaf(x, 35, -110, 8, 2, "pine"), leaf(x, 35, -70, 8, 2, "pine")].join("") + fl(poly([[x - 1.4, 35], [x + 1.4, 35], [x, 40]]), "pumpkin"))).join("") }),
  it({ id: "yard-barrel", fam: "places", place: "yard", name: "Rain barrel", grade: "standard", anchor: "floor",
    draw: (o) => (o.ctx ? groundCtx() : "") + contact(24, 44, 13) + sh(`M12,16C11,24 11,36 12,44H36C37,36 37,24 36,16Z`, "wood", { lo: [2, 0], hi: [1.2, 0] })
      + at(1, [18, 24, 30].map((x) => fl(rect(x, 16, 0.6, 28), "wood-lo")).join("")) + [20, 38].map((y) => metal(rect(11, y, 26, 2), "iron")).join("") + fl(ell(24, 16, 12, 2.6), "water")
      + metal(rect(34, 36, 5, 2, 0.6), "brass") }),
  it({ id: "yard-swing", fam: "places", place: "yard", name: "Tire swing", grade: "standard", anchor: "floor", motion: "sway",
    draw: (o) => (o.ctx ? groundCtx() : "")
      /* its own frame of two posts and a bar, so in a yard it hangs from
         something rather than from the sky */
      + contact(8, 44, 3) + contact(40, 44, 3) + sh(`M6,44L9,4H11L10,44Z`, "woodDark", { lo: [0.5, 0], hi: 0 }) + sh(`M42,44L39,4H37L38,44Z`, "woodDark", { lo: [0.5, 0], hi: 0 })
      + sh(`M4,3H44V6.4H4Z`, "woodDark", { lo: [0, 1], hi: [0, 0.6] }) + `<g class="sway" style="transform-origin:24px 6px">` + ln("M24,6V24", C("rope"), 0.9)
      + `<path fill-rule="evenodd" d="${ell(24, 31, 9, 8)}${ell(24.6, 31, 4.6, 3.8)}" fill="${C("iron")}"/>` + at(1, `<path fill-rule="evenodd" d="${ell(24, 31, 9, 8)}${ell(23, 30, 9, 8)}" fill="${C("iron", 0)}"/>`) + `</g>` + contact(24, 44, 8) }),
  it({ id: "yard-sign", fam: "places", place: "yard", name: "Signpost", grade: "rare", anchor: "floor",
    draw: (o) => (o.ctx ? groundCtx() : "") + contact(24, 44, 5) + sh(rect(22, 8, 4, 36), "wood", { lo: [1, 0], hi: [0.6, 0] })
      + sh(`M8,11H32L36,14.5L32,18H8Z`, "wood", { lo: [0.8, 1], hi: [0.5, 0.6] }) + sh(`M40,21H16L12,24.5L16,28H40Z`, "wood", { lo: [0.8, 1], hi: [0.5, 0.6] }) + sh(`M10,31H30L33,34L30,37H10Z`, "wood", { lo: [0.8, 1], hi: [0.5, 0.6] })
      + at(1, fl(rect(11, 14, 16, 0.8), "woodDark") + fl(rect(19, 24, 16, 0.8), "woodDark") + fl(rect(13, 33.6, 13, 0.8), "woodDark")) }),
  it({ id: "light-lantern", fam: "places", place: "light", name: "Hurricane lantern", grade: "standard", anchor: "hang", motion: "sway",
    draw: () => hook(24, 2) + `<g class="sway" style="transform-origin:24px 2px">` + lantern(24, 4) + `</g>` }),
  it({ id: "light-string", fam: "places", place: "light", name: "String lights", grade: "standard", anchor: "top", motion: "twinkle",
    draw: () => stringLights(2, 10, 46, 10, 8, 7, ["#FFE6A6"]), wide: (x0, x1, y) => stringLights(x0, y, x1, y, 10, 22, ["#FFE6A6"]) }),
  it({ id: "light-oil", fam: "places", place: "light", name: "Oil lamp", grade: "standard", anchor: "desk", motion: "flicker",
    draw: () => contact(24, 44, 8) + glow(24, 20, 12, "#FFD978", 0.5) + sh(`M15,44C15,40 18,38 24,38C30,38 33,40 33,44Z`, "brass", { lo: [0.8, 0.6], hi: [0.5, 0.4] }) + sh(`M17,38C14,34 16,28 24,28C32,28 34,34 31,38Z`, "brass", { lo: [1.4, 1], hi: [0.9, 0.6] })
      + `<path d="M19,28C17,22 19,14 21,10H27C29,14 31,22 29,28Z" fill="var(--vb-glass-hi)" fill-opacity=".45"/>` + flame(24, 25, 9, 2.6, "flicker") + glint(rect(20, 14, 1, 9, 0.5)) + ln("M19,28C17,22 19,14 21,10H27C29,14 31,22 29,28", C("glass", 2), 0.5) }),
  it({ id: "light-candles", fam: "places", place: "light", name: "Candles", grade: "standard", anchor: "desk", motion: "flicker",
    draw: () => sh(`M8,44C8,41 14,40 24,40C34,40 40,41 40,44Z`, "brass", { lo: [0, 0.8], hi: 0 }) + glow(24, 22, 16, "#FFD978", 0.5) + candle(16, 41, 16, 4, "cream", true, false) + candle(24, 41, 22, 4, "cream", true, false) + candle(32, 41, 12, 4, "cream", true, false) }),
  it({ id: "light-fireflies", fam: "places", place: "light", name: "Firefly jar", grade: "rare", anchor: "desk", motion: "twinkle",
    draw: () => glow(24, 30, 14, "#E8F59A", 0.45) + jar(24, 44, 16, 24, [[20, 28], [27, 24], [24, 34], [29, 36], [19, 38]].map(([x, y], i) => `<g class="twinkle" style="animation-delay:-${i * 0.37}s">${fl(ell(x, y, 2.4), "rgba(232,245,154,.45)", ` class="glow"`)}${fl(ell(x, y, 1), "#F4FFC0")}</g>`).join("")) }),
  it({ id: "light-paper", fam: "places", place: "light", name: "Paper lantern", grade: "standard", anchor: "hang", motion: "sway",
    draw: () => hook(24, 2) + `<g class="sway" style="transform-origin:24px 2px">` + ln("M24,2V10", C("iron"), 0.5) + glow(24, 24, 15, "#FFD978", 0.4) + sh(smooth([[24, 10], [33, 13], [36, 24], [33, 35], [24, 38], [15, 35], [12, 24], [15, 13]]), "cloth", { lo: [1.6, 1.6], hi: [1, 1] })
      + at(1, [16, 21, 26, 31].map((y) => ln(`M${y < 24 ? 14 + (21 - y) * 0.2 : 13}, ${y}Q24,${y + 1.4} ${y < 24 ? 34 - (21 - y) * 0.2 : 35},${y}`, C("cloth", 2), 0.5)).join("")) + sh(rect(20, 9, 8, 2.4, 0.6), "iron", { lo: 0, hi: 0 }) + sh(rect(20, 37, 8, 2.4, 0.6), "iron", { lo: 0, hi: 0 }) + `</g>` }),
  it({ id: "pet-dog", fam: "places", place: "pet", name: "Dog bed", grade: "standard", anchor: "floor", motion: "breathe", how: "50 GuerillaCoin in the Supply Depot. The dog sleeps and never needs feeding",
    draw: () => contact(24, 44, 21) + sh(`M3,40C3,32 10,30 24,30C38,30 45,32 45,40C45,44 38,45 24,45C10,45 3,44 3,40Z`, "#8A3B2E", { lo: [1, 1.4], hi: [0.6, 0.6] }) + fl(ell(24, 37.6, 17, 4.4), "#6E2E24")
      + `<g data-part="ink" class="breathe" style="transform-origin:24px 40px"><path d="M10,37C10,30 16,26 24,26C31,26 36,29 37,33C40,31 43,33 42,36C41,39 37,39 34,38H12C10,38 10,37.6 10,37Z" fill="${INK}"/><path d="M33,30.4C35,27 38,27.4 38.4,30C37,31.6 35,31.6 33,30.4Z" fill="${INK}"/><path d="M36.6,34.6C37.6,34 38.6,34 39.4,34.6" fill="none" stroke="${PAPER}" stroke-width=".7" stroke-linecap="round"/><path d="M14,33.4C17,31 21,30.4 25,31" fill="none" stroke="${PAPER}" stroke-width=".5" stroke-linecap="round"/></g>` }),
  it({ id: "pet-cat", fam: "places", place: "pet", name: "Cat basket", grade: "standard", anchor: "floor", motion: "breathe", how: "50 GuerillaCoin in the Supply Depot. The cat sleeps and never needs feeding",
    draw: () => contact(24, 44, 18) + `<g data-part="ink" class="breathe" style="transform-origin:24px 40px"><path d="M13,34C13,28 18,25 24,25C28,25 31,27 32,29L33,25.6L35.6,28.6C36.6,30 36.6,32 35.6,34Z" fill="${INK}"/><path d="M14,33C10,33 9,30 11,28" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M31.4,31.4C32.4,30.8 33.4,30.8 34.2,31.4" fill="none" stroke="${PAPER}" stroke-width=".6" stroke-linecap="round"/></g>`
      + sh(`M7,32H41L38,44H10Z`, "straw", { lo: [1.4, 1], hi: [0.8, 0.6] }) + at(1, [35, 38, 41].map((y) => fl(rect(8 + (y - 32) * 0.24, y, 32 - (y - 32) * 0.5, 0.8), "straw-lo")).join("")) + sh(rect(6, 30.4, 36, 3, 1.5), "straw", { lo: [0, 0.8], hi: [0, 0.5] }) }),
  it({ id: "pet-parrot", fam: "places", place: "pet", name: "Parrot perch", grade: "rare", anchor: "floor", motion: "breathe", how: "150 GuerillaCoin in the Supply Depot. The parrot dozes and never needs feeding",
    draw: () => contact(24, 44, 9) + sh(`M17,44C17,42 20,41 24,41C28,41 31,42 31,44Z`, "woodDark", { lo: [0.6, 0.5], hi: 0 }) + sh(rect(23, 14, 2, 28), "wood", { lo: [0.6, 0], hi: 0 }) + sh(rect(10, 13, 22, 2.2, 1), "wood", { lo: [0, 0.8], hi: 0 })
      + `<g data-part="ink" class="breathe" style="transform-origin:18px 13px"><path d="M14,13C12,8 13,3 17,2C20,1 22,3 22,6C22,9 21,11 19,13Z" fill="${INK}"/><path d="M14.6,12.6L12,24L15,20L16.6,13Z" fill="${INK}"/><path d="M21,4.6C23,4.4 24,6 23,8C22.4,7 21.6,6.6 20.8,6.6Z" fill="${INK}"/><path d="M17.6,4.6C18.4,4.2 19.2,4.2 19.8,4.6" fill="none" stroke="${PAPER}" stroke-width=".6" stroke-linecap="round"/><path d="M15,8C16.4,9.6 18,10.2 20,10" fill="none" stroke="${PAPER}" stroke-width=".45" stroke-linecap="round"/></g>` }),
  it({ id: "pet-bowl", fam: "places", place: "pet", name: "Fish bowl", grade: "standard", anchor: "desk", motion: "swim", how: "50 GuerillaCoin in the Supply Depot. The fish swims slowly and never needs feeding",
    draw: () => { const d = `M16,16C8,20 7,34 13,40C16,43 32,43 35,40C41,34 40,20 32,16Z`; return contact(24, 44, 11) + sh(`M14,44C14,42 18,41 24,41C30,41 34,42 34,44Z`, "woodDark", { lo: [0, 0.5], hi: 0 })
      + `<path d="${d}" fill="var(--vb-glass-hi)" fill-opacity=".3"/>` + inside(d, `<path d="M7.6,22H40.4C41.6,28 40,36 35,40C32,43 16,43 13,40C8,36 6.4,28 7.6,22Z" fill="${C("water")}" fill-opacity=".55"/><path d="${rect(7, 22, 34, 1)}" fill="${C("water", 0)}"/>` + `<g data-part="ink" class="swim"><path d="M20,31C22,28 27,28 29,31C27,34 22,34 20,31ZM29,31L33,28V34Z" fill="${INK}"/><path d="${ell(22.4, 30.4, 0.6)}" fill="${PAPER}"/></g>` + leaf(15, 41, -80, 9, 1.6, "pine") + leaf(17, 41, -100, 7, 1.4, "pine"))
      + `<path d="${d}" fill="none" stroke="var(--vb-glass-lo)" stroke-width=".7"/>` + glint(`M13,26C13,22 15,19 17,18L17.6,19C16,20.4 14.6,23 14.4,26Z`); } }),

  /* ===== Seasonal sets (decision 64): three pieces each ===== */
  ...seasonal(),
];

/* ---- helpers the catalog uses --------------------------------------- */
function gableMini(cx, y, w = 16) { return sh(poly([[cx - w / 2 - 2, y + 1], [cx, y - w * 0.4], [cx + w / 2 + 2, y + 1], [cx + w / 2 + 2, y + 2.6], [cx - w / 2 - 2, y + 2.6]]), "woodDark", { lo: [0.6, 0.8], hi: [0.4, 0.4] }); }
export function rug(cx, cy, rx, ry, band) {
  const t = bandTones(bandHex(band));
  let s = fl(ell(cx, cy + 0.8, rx, ry), t[2]) + fl(ell(cx, cy, rx, ry), t[1]);
  if (TIER >= 1) s += `<path fill-rule="evenodd" d="${ell(cx, cy, rx * 0.88, ry * 0.8)}${ell(cx, cy, rx * 0.82, ry * 0.7)}" fill="${t[0]}"/>`;
  if (TIER >= 2) for (let i = -2; i <= 2; i++) s += `<path d="${poly([[cx + i * rx * 0.28, cy - ry * 0.3], [cx + i * rx * 0.28 + rx * 0.07, cy], [cx + i * rx * 0.28, cy + ry * 0.3], [cx + i * rx * 0.28 - rx * 0.07, cy]])}" fill="${i % 2 ? t[0] : mix(t[1], "#FFF8EC", 0.55)}"/>`;
  return s;
}
export function fireRing(cx, by, k = 1) {
  let s = "";
  const stones = [[-14, -2], [-10, 1], [-4, 2.4], [3, 2.4], [9, 1.4], [13.6, -1.4], [-13, -5]];
  s += sh(`M${cx - 12 * k},${by - 3 * k}L${cx + 10 * k},${by - 7 * k}L${cx + 11 * k},${by - 5 * k}L${cx - 11 * k},${by - 1 * k}Z`, "wood", { lo: [0, 1], hi: [0, 0.6] });
  s += sh(`M${cx - 10 * k},${by - 7 * k}L${cx + 12 * k},${by - 2 * k}L${cx + 11 * k},${by}L${cx - 11 * k},${by - 5 * k}Z`, "wood", { lo: [0, 1], hi: [0, 0.6] });
  s += flame(cx, by - 4 * k, 18 * k, 7 * k, "flicker");
  s += sh(stones.map(([x, y], i) => ell(cx + x * k, by + y * k, (3.6 + (i % 2) * 0.6) * k, 2.6 * k)).join(""), "stone", { lo: [0.8 * k, 0.8 * k], hi: [0.5 * k, 0.5 * k] });
  return s;
}
function doorAt(x, y, w, h, kind) {
  if (kind === "plank") {
    let s = sh(rect(x, y, w, h, 0.4), "wood", { lo: [1.2, 0.6], hi: [0.8, 0.4] });
    if (TIER >= 1) for (let i = 1; i < 4; i++) s += fl(rect(x + (w * i) / 4 - 0.3, y, 0.6, h), "wood-lo");
    return s + [y + h * 0.18, y + h * 0.78].map((yy) => metal(rect(x + 0.6, yy, w - 1.2, 2, 0.4), "iron")).join("") + ln(`M${x + 2},${y + h * 0.78}L${x + w - 2},${y + h * 0.2}`, C("wood-lo"), 1.4) + fl(ell(x + w - 3.4, y + h * 0.52, 1.2), "brass");
  }
  if (kind === "arch") {
    const d = `M${x},${y + h}V${y + w / 2}A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2}V${y + h}Z`;
    let s = sh(d, "woodDark", { lo: [1.2, 0.6], hi: [0.8, 0.4] });
    if (TIER >= 1) for (let i = 1; i < 3; i++) s += fl(rect(x + (w * i) / 3 - 0.3, y + 2, 0.6, h - 2), "woodDark-lo");
    return s + metal(rect(x + w / 2 - 3, y + w / 2 + 2, 6, 3, 0.6), "brass") + ln(ell(x + w - 4, y + h * 0.55 + 1.6, 1.6), C("iron"), 0.6) + fl(ell(x + w - 4, y + h * 0.55, 1), "iron");
  }
  if (kind === "beads") {
    // each strand three dotted strokes, one per color, the dots offset
    let s = sh(rect(x - 1, y - 1.4, w + 2, 2, 0.6), "wood", { lo: [0, 0.6], hi: 0 });
    const cols = ["#C8372D", "#E2B227", "#1F8585"];
    for (let i = 0; i < 6; i++) {
      const xx = r2(x + 1.8 + i * ((w - 3.6) / 5)), d = `M${xx},${y + 2}V${y + h - 2}`;
      s += `<g class="sway" style="transform-origin:${xx}px ${y}px;animation-delay:-${(i * 0.27).toFixed(2)}s">` + ln(`M${xx},${y}V${y + h - 2}`, C("rope"), 0.3)
        + cols.map((c, j) => ln(d, c, 2, ` stroke-dasharray="0 10.2" stroke-dashoffset="${-(((i + j) % 3) * 3.4)}"`)).join("") + `</g>`;
    }
    return s;
  }
  return "";
}
function shipBell(cx, y) {
  return metal(rect(cx - 5, y - 2, 6, 1.6, 0.6), "brass") + `<g class="sway" style="transform-origin:${cx}px ${y}px">` + ln(`M${cx},${y}V${y + 2}`, C("iron"), 0.6)
    + metal(`M${cx - 2},${y + 2}C${cx - 2},${y + 6} ${cx - 4},${y + 10} ${cx - 5},${y + 12}H${cx + 5}C${cx + 4},${y + 10} ${cx + 2},${y + 6} ${cx + 2},${y + 2}Z`, "brass") + fl(ell(cx, y + 12.6, 1.4), "iron")
    + ln(`M${cx},${y + 13}V${y + 18}`, C("rope"), 0.6) + `</g>`;
}
export function setSilhouette() {}
function vane(cx, by, gorilla, o = {}) {
  let s = sh(rect(cx - 0.8, by - (gorilla ? 27 : 26), 1.6, gorilla ? 27 : 26), "iron", { lo: [0.5, 0], hi: 0 }) + ln(`M${cx - 7},${by - 12}H${cx + 7}M${cx},${by - 18}V${by - 6}`, C("iron"), 0.7)
    + fl(ell(cx - 9, by - 12, 0.6) + ell(cx + 9, by - 12, 0.6), "iron") + (gorilla ? "" : fl(ell(cx, by - 26, 1.4), "brass"));
  if (gorilla) {
    // the master mark's head cut from iron, its face pierced through: the
    // mark's own paths at the size the vane shows, nothing redrawn; cut
    // flat at the neck as a vane is
    s += inside(rect(cx - 13, -1, 26, 15.6), markCut(cx - 10.2, -0.6, 19, "iron", o.px || 32));
  } else s += sh(`M${cx - 15},${by - 28}H${cx + 10}L${cx + 10},${by - 31}L${cx + 16},${by - 27}L${cx + 10},${by - 23}V${by - 26}H${cx - 15}L${cx - 18},${by - 23}V${by - 31}Z`, "iron", { lo: [0, 0.6], hi: 0 });
  return s;
}
function lantern(cx, y) {
  return ln(`M${cx},${y - 2}V${y + 2}`, C("iron"), 0.6) + ln(`M${cx - 4},${y + 6}A4,4 0 0 1 ${cx + 4},${y + 6}`, C("iron"), 0.6) + glow(cx, y + 20, 12, "#FFD978", 0.55)
    + sh(rect(cx - 6, y + 5, 12, 3, 1), "red", { lo: [0, 0.8], hi: 0 }) + `<path d="M${cx - 5},${y + 8}C${cx - 8},${y + 14} ${cx - 8},${y + 22} ${cx - 5},${y + 26}H${cx + 5}C${cx + 8},${y + 22} ${cx + 8},${y + 14} ${cx + 5},${y + 8}Z" fill="var(--vb-glass-hi)" fill-opacity=".5"/>`
    + flame(cx, y + 20, 7, 2, "flicker") + ln(`M${cx - 6},${y + 9}V${y + 25}M${cx + 6},${y + 9}V${y + 25}`, C("red"), 0.7) + sh(rect(cx - 7, y + 25, 14, 4, 1), "red", { lo: [0, 1], hi: [0, 0.6] }) + glint(rect(cx - 4, y + 11, 1, 8, 0.5));
}
export function stringLights(x0, y0, x1, y1, sag, n, colors, cls = "twinkle") {
  let s = ln(`M${x0},${y0}Q${(x0 + x1) / 2},${y0 + sag * 2} ${x1},${y1}`, C("iron"), 0.5);
  for (let i = 0; i < n; i++) {
    const [x, y] = sagAt(x0, y0, x1, y1, sag, (i + 0.5) / n), c = colors[i % colors.length];
    s += `<g class="${cls}" style="animation-delay:-${(i * 0.41).toFixed(2)}s">${fl(ell(x, y + 3, 3.4), c.replace(/^#(..)(..)(..)$/, (m, a, b, cc) => `rgba(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(cc, 16)},.35)`), ` class="glow"`)}</g>` + fl(rect(x - 0.7, y, 1.4, 1.2), "iron") + fl(ell(x, y + 2.6, 1.3, 1.8), c);
  }
  return s;
}
export function garland(kind, x0, x1, y, sag = 6) {
  const W = x1 - x0, n = Math.max(5, Math.round(W / 6)), pts = Array.from({ length: n }, (_, i) => sagAt(x0, y, x1, y, sag, (i + 0.5) / n));
  const rope = ln(`M${x0},${y}Q${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}`, C("rope", 2), 0.5);
  const flag = (x, yy, c, i) => `<g class="sway" style="transform-origin:${r2(x)}px ${r2(yy)}px;animation-delay:-${(i * 0.3).toFixed(2)}s">` + sh(poly([[x - 2.4, yy], [x + 2.4, yy], [x, yy + 6]]), c, { lo: [0.6, 0], hi: 0 }) + `</g>`;
  if (kind === "stars") return rope + pts.map(([x, yy], i) => flag(x, yy, ["#B8322B", "#F1E6C8", "#2F5C9A"][i % 3], i) + (i % 3 === 2 ? fl(star(x, yy + 2.2, 1.1), "#F1E6C8") : "")).join("");
  if (kind === "bunting") return rope + pts.map(([x, yy], i) => flag(x, yy, ["#C8372D", "#E2B227", "#1F8585", "#8350C8", "#C9661C"][i % 5], i)).join("");
  if (kind === "bats") return rope + pts.filter((_, i) => i % 2 === 0).map(([x, yy], i) => `<g class="sway" style="transform-origin:${r2(x)}px ${r2(yy)}px;animation-delay:-${i * 0.5}s"><g data-part="ink" transform="translate(${r2(x)} ${r2(yy + 3)})"><path d="M0,-1.6C1,-1.6 1.4,-0.6 1.4,0C3,-1.8 5.4,-1.6 6.4,-0.6C5.4,0 5,0.8 5,1.6C4,1 3,1.2 2.4,2C1.8,1.4 1,1.6 0,2.6C-1,1.6 -1.8,1.4 -2.4,2C-3,1.2 -4,1 -5,1.6C-5,0.8 -5.4,0 -6.4,-0.6C-5.4,-1.6 -3,-1.8 -1.4,0C-1.4,-0.6 -1,-1.6 0,-1.6Z" fill="${INK}"/></g></g>`).join("");
  if (kind === "marigolds") return rope + pts.map(([x, yy], i) => fl(ell(x, yy + 1, 2.4), i % 2 ? "marigold" : "pumpkin") + at(1, fl(ell(x - 0.5, yy + 0.5, 1), i % 2 ? "marigold-hi" : "pumpkin-hi"))).join("");
  if (kind === "leaves") return rope + pts.map(([x, yy], i) => leaf(x, yy, 70 + (i % 3) * 20, 5, 1.8, ["pumpkin", "red", "marigold"][i % 3])).join("");
  if (kind === "gold") return ln(`M${x0},${y}Q${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}`, C("gold"), 1.6) + at(1, ln(`M${x0},${y}Q${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}`, C("gold", 0), 0.6, ` stroke-dasharray="1 2"`)) + pts.filter((_, i) => i % 3 === 1).map(([x, yy]) => fl(star(x, yy + 4, 2.2), "gold")).join("");
  if (kind === "hearts") return rope + pts.map(([x, yy], i) => `<g class="sway" style="transform-origin:${r2(x)}px ${r2(yy)}px;animation-delay:-${(i * 0.3).toFixed(2)}s">` + sh(heart(x, yy + 3, 5), i % 2 ? "rose" : "#C94C78", { lo: [0.6, 0.6], hi: 0 }) + `</g>`).join("");
  if (kind === "picado") return ln(`M${x0},${y}L${x1},${y}`, C("rope", 2), 0.5) + Array.from({ length: Math.round(W / 9) }, (_, i) => { const x = x0 + 1 + i * 9, c = ["#C94C78", "#8350C8", "#1F8585", "#E8A020", "#C8372D"][i % 5]; return `<g class="sway" style="transform-origin:${x + 4}px ${y}px;animation-delay:-${(i * 0.3).toFixed(2)}s"><path fill-rule="evenodd" d="${rect(x, y, 8, 9)}${TIER >= 1 ? ell(x + 4, y + 4, 1.6) + rect(x + 1.4, y + 7, 1.2, 1) + rect(x + 5.4, y + 7, 1.2, 1) : ""}M${x},${y + 9}l1,1.4l1,-1.4l1,1.4l1,-1.4l1,1.4l1,-1.4l1,1.4l1,-1.4Z" fill="${c}"/></g>`; }).join("");
  if (kind === "lights") return stringLights(x0, y, x1, y, sag, n, ["#C8372D", "#E2B227", "#3E8E4F", "#2F6FD0"]);
  if (kind === "party") return stringLights(x0, y, x1, y, sag, n, ["#E2B227", "#C94C78", "#1F8585", "#F3DC8C"]);
  return rope;
}
function paperLanternRed(cx, y, k = 1) {
  return ln(`M${cx},${y}V${y + 3 * k}`, C("iron"), 0.5) + sh(smooth([[cx, y + 3 * k], [cx + 7 * k, y + 5 * k], [cx + 8 * k, y + 11 * k], [cx + 7 * k, y + 17 * k], [cx, y + 19 * k], [cx - 7 * k, y + 17 * k], [cx - 8 * k, y + 11 * k], [cx - 7 * k, y + 5 * k]]), "red", { lo: [1.2 * k, 1.2 * k], hi: [0.8 * k, 0.8 * k] })
    + at(1, ln(`M${cx},${y + 3 * k}V${y + 19 * k}M${cx - 4 * k},${y + 4 * k}Q${cx - 6 * k},${y + 11 * k} ${cx - 4 * k},${y + 18 * k}M${cx + 4 * k},${y + 4 * k}Q${cx + 6 * k},${y + 11 * k} ${cx + 4 * k},${y + 18 * k}`, C("red", 2), 0.4))
    + fl(rect(cx - 3 * k, y + 2 * k, 6 * k, 1.6 * k), "gold") + fl(rect(cx - 3 * k, y + 18.4 * k, 6 * k, 1.6 * k), "gold") + ln(`M${cx},${y + 20 * k}V${y + 25 * k}`, C("gold"), 0.8);
}
function seasonal() {
  const S = (season, grade, pieces) => pieces.map(([id, name, place, anchor, draw, motion]) => it({ id: `season-${season}-${id}`, fam: "seasonal", season, place, name, grade, anchor, motion, draw, wide: draw.wide }));
  const top = (k) => Object.assign(() => garland(k, 2, 46, 14, 6), { wide: (x0, x1, y) => garland(k, x0, x1, y, 8) });
  return [
    ...S("july4", "standard", [
      ["bunting", "Star bunting", "top", "top", top("stars"), "sway"],
      ["flag", "Flag on the porch", "door", "door", (o) => (o.ctx ? doorCtx() + within(doorAt(14, 6, 20, 38, "plank")) : "") + `<g transform="translate(9 0) rotate(-24 6 40)">` + fl(rect(5.4, 12, 1.2, 30), "woodDark") + flagCloth(6.6, 13, 18, 11, "#F1E6C8", [0, 2, 4].map((k) => fl(rect(4, 13 + k * 1.6 + (k ? 1.6 : 0), 24, 1.6), "#B8322B")).join("") + fl(rect(4, 12, 10, 7.4), "#2F5C9A") + at(1, fl(star(10.3, 16.2, 1.4), "#F1E6C8"))) + `</g>`, "flag"],
      ["sparklers", "Sparkler jar", "desk", "desk", () => jar(24, 44, 14, 14, "") + [[-3, -64], [0, -90], [3, -112]].map(([dx, a]) => { const r = (a * Math.PI) / 180, x = 24 + dx + Math.cos(r) * 18, y = 31 + Math.sin(r) * 18; return ln(`M${24 + dx},31L${r2(x)},${r2(y)}`, C("steel"), 0.6) + `<g class="twinkle">` + ln(Array.from({ length: 8 }, (_, i) => { const b = (i * 45 * Math.PI) / 180; return `M${r2(x)},${r2(y)}l${r2(Math.cos(b) * 3.4)},${r2(Math.sin(b) * 3.4)}`; }).join(""), "#FFE58F", 0.5) + fl(ell(x, y, 1), "#FFF6D8") + `</g>`; }).join(""), "twinkle"],
    ]),
    ...S("halloween", "standard", [
      ["pumpkin", "Carved pumpkin", "floor", "floor", () => contact(24, 44, 14) + glow(24, 32, 14, "#FFB347", 0.4) + [[-7, 0.9], [7, 0.9], [0, 1]].map(([dx, k]) => sh(ell(24 + dx, 33, 9 * k, 11), "pumpkin", { lo: [1.4, 1.4], hi: [0.9, 0.9] })).join("") + sh(`M23,22C22,19 23,16 25,15L26.4,16C25,17.6 25,19.6 25.6,22Z`, "moss", { lo: [0.5, 0], hi: 0 })
        + `<path d="M17,30L20,26.6L22,30ZM26,30L28,26.6L31,30ZM16,36C19,40 29,40 32,36L29,37.4L27,36L25,38L23,36L21,38L19,36Z" fill="#FFD46A"/>`, null],
      ["bats", "Bat garland", "top", "top", top("bats"), "sway"],
      ["candle", "A tall candle", "desk", "desk", () => sh(`M16,44C16,42 20,41 24,41C28,41 32,42 32,44Z`, "iron", { lo: [0, 0.6], hi: 0 }) + candle(24, 41, 28, 6, "#8350C8") + at(1, fl(`M21,13C21,17 22,19 22.4,22C23,19 22,16 22.6,13Z`, "#8350C8")), "flicker"],
    ]),
    ...S("dead", "rare", [
      ["marigolds", "Marigold garland", "top", "top", top("marigolds"), null],
      ["picado", "Papel picado banner", "wall", "wall", () => hook(2, 12) + hook(46, 12) + garland("picado", 2, 46, 12), "sway"],
      ["skull", "Sugar skull candle", "desk", "desk", () => contact(24, 44, 11) + glow(24, 12, 9, "#FFD978", 0.5) + flame(24, 14, 5, 1.6, "flicker") + fl(rect(23.7, 13, 0.6, 3), "iron")
        + sh(`M14,30C14,21 18,16 24,16C30,16 34,21 34,30C34,34 32,36 30,37V42C30,43.4 28,44 24,44C20,44 18,43.4 18,42V37C16,36 14,34 14,30Z`, "cream", { lo: [1.4, 1.2], hi: [0.9, 0.8] })
        + fl(ell(19.6, 29, 3, 3.4), "#8350C8") + fl(ell(28.4, 29, 3, 3.4), "#1F8585") + fl(ell(19.6, 29, 1.4, 1.6), "iron") + fl(ell(28.4, 29, 1.4, 1.6), "iron") + fl(poly([[24, 32], [25.2, 35], [22.8, 35]]), "iron")
        + at(1, [19, 22, 25, 28].map((x) => fl(rect(x, 38.6, 1, 2.6), "iron")).join("") + [0, 72, 144, 216, 288].map((a) => fl(ell(24 + Math.cos(a * Math.PI / 180) * 1.4, 21.4 + Math.sin(a * Math.PI / 180) * 1.4, 1), "#C94C78")).join("")), "flicker"],
    ]),
    ...S("thanks", "standard", [
      ["leaves", "Autumn leaf garland", "top", "top", top("leaves"), null],
      ["basket", "Harvest basket", "floor", "floor", () => contact(24, 44, 17) + [[16, 26, "pumpkin", 5], [24, 24, "red", 4.4], [31, 26, "#E2B227", 4.6], [20, 22, "#3E8E4F", 3.6], [28, 21, "#8350C8", 3]].map(([x, y, c, r]) => sh(ell(x, y, r), c, { lo: [0.8, 0.8], hi: [0.5, 0.5] })).join("")
        + sh(`M7,28H41L37,44H11Z`, "straw", { lo: [1.4, 1], hi: [0.8, 0.6] }) + at(1, [32, 36, 40].map((y) => fl(rect(8 + (y - 28) * 0.24, y, 32 - (y - 28) * 0.5, 0.8), "straw-lo")).join("")) + ln("M9,28C9,12 39,12 39,28", C("straw", 2), 1.6), null],
      ["corn", "Corn by the door", "door", "door", (o) => (o.ctx ? doorCtx() + within(doorAt(14, 6, 20, 38, "plank")) : "") + [[-4, -14], [0, 0], [4, 14]].map(([dx, rot]) => `<g transform="rotate(${rot} 36 10)">` + leaves([[36, 10, 90 + rot * 0.2 - 30, 14, 2.6], [36, 10, 90 + rot * 0.2 + 30, 14, 2.6]], "straw") + sh(`M${34 + dx * 0.2},12C${33 + dx * 0.2},18 ${34 + dx * 0.2},26 ${33 + dx * 0.2},30C${41 + dx * 0.2},26 ${42 + dx * 0.2},18 ${41 + dx * 0.2},12Z`, ["marigold", "red", "#8A3B2E"][rot === 0 ? 0 : rot < 0 ? 1 : 2], { lo: [0.8, 0], hi: [0.5, 0] }) + `</g>`).join("") + ln("M36,4V12", C("rope"), 0.8), null],
    ]),
    ...S("christmas", "standard", [
      ["lights", "String lights", "top", "top", top("lights"), "twinkle"],
      ["wreath", "Wreath on the door", "door", "door", (o) => (o.ctx ? doorCtx() + within(doorAt(14, 6, 20, 38, "plank")) : "") + leaves(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 360; return [24 + Math.cos(a * Math.PI / 180) * 6.4, 16 + Math.sin(a * Math.PI / 180) * 6.4, a + 110, 5.4, 2]; }), "pine") + fl([[19, 12], [29, 14], [22, 21], [27, 20]].map(([x, y]) => ell(x, y, 1.2)).join(""), "red") + sh(`M24,22L20,27L22,22ZM24,22L28,27L26,22Z`, "red", { lo: [0.4, 0], hi: 0 }) + sh(ell(24, 22, 1.8, 1.4), "red", { lo: [0.4, 0.4], hi: 0 }), null],
      ["tree", "Little tree", "floor", "floor", () => contact(24, 44, 10) + sh(rect(19, 37, 10, 7, 0.6), "red", { lo: [0.8, 0], hi: [0.5, 0] }) + fl(rect(23, 33, 2, 4), "woodDark")
        + [[34, 18, 13], [27, 14, 10], [20, 10, 7]].map(([by, w, h]) => fl(poly([[24, by - h - 6], [24 - w, by], [24, by + 1]]), "pine") + fl(poly([[24, by - h - 6], [24 + w, by], [24, by + 1]]), C("pine", 2))).join("")
        + [[19, 30, "#E2B227"], [28, 28, "#C8372D"], [22, 22, "#2F6FD0"], [27, 18, "#E2B227"], [16, 33, "#C8372D"], [31, 33, "#2F6FD0"]].map(([x, y, c]) => `<g class="twinkle" style="animation-delay:-${(x * 0.07).toFixed(2)}s">${fl(ell(x, y, 1.3), c)}</g>`).join("") + sh(star(24, 7, 3.4), "gold", { lo: [0.5, 0.5], hi: 0 }), "twinkle"],
    ]),
    ...S("newyear", "rare", [
      ["gold", "Gold garland", "top", "top", top("gold"), null],
      ["party", "Party lights", "window", "window", (o) => (o.ctx ? winCtx() : "") + garland("party", 6, 42, 6, 4), "twinkle"],
      ["clock", "Clock at midnight", "wall", "wall", () => castOn(ell(24, 24, 15)) + metal(ell(24, 24, 15), "gold") + fl(ell(24, 24, 12), "night") + at(1, Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 24 24)" d="${rect(23.5, 13.4, 1, i % 3 ? 1.4 : 2.6)}" fill="#F3DC8C"/>`).join("")) + ln("M24,24V14.6M24,24V16.6", "#F3DC8C", 1.4) + fl(ell(24, 24, 1.2), "gold") + fl(star(24, 31, 2), "#F3DC8C"), null],
    ]),
    ...S("valentine", "standard", [
      ["hearts", "Heart garland", "top", "top", top("hearts"), "sway"],
      ["roses", "Roses in a jar", "window", "window", (o) => (o.ctx ? winCtx() : "") + `<g transform="translate(0 -6)">` + ln([[20, 20], [24, 16], [28, 21]].map(([x, y]) => `M${x},${y}Q24,30 24,38`).join(""), C("pine"), 0.7) + leaves([[21, 26, 20, 4, 1.4], [25, 22, 20, 4, 1.4], [29, 27, 20, 4, 1.4]], "pine") + sh([[20, 20], [24, 16], [28, 21]].map(([x, y]) => ell(x, y, 2.6)).join(""), "rose", { lo: [0.5, 0.5], hi: [0.3, 0.3] }) + at(1, ln([[20, 20], [24, 16], [28, 21]].map(([x, y]) => `M${x - 1},${y}a1,1 0 1 0 1.6,-0.6`).join(""), C("rose", 2), 0.4)) + jar(24, 44, 10, 12, `<path d="${rect(18, 36, 12, 8)}" fill="${C("water")}" fill-opacity=".4"/>`) + `</g>`, null],
      ["card", "Card on the desk", "desk", "desk", () => contact(24, 44, 12) + sh(poly([[12, 44], [16, 24], [26, 26], [22, 44]]), "page", { lo: [0.6, 0], hi: 0 }) + sh(poly([[22, 44], [26, 26], [36, 24], [36, 44]]), "#F3D6DC", { lo: [1, 0.6], hi: [0.6, 0.4] }) + sh(heart(29.6, 33, 9), "rose", { lo: [0.5, 0.5], hi: 0 }), null],
    ]),
    ...S("lunar", "rare", [
      ["lanterns", "Red lanterns", "top", "top", Object.assign(() => ln("M2,6Q24,14 46,6", C("rope", 2), 0.5) + [[10, 7.6], [24, 10], [38, 7.6]].map(([x, y], i) => `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${i * 0.6}s">${paperLanternRed(x, y, 0.8)}</g>`).join(""),
        { wide: (x0, x1, y) => ln(`M${x0},${y}Q${(x0 + x1) / 2},${y + 16} ${x1},${y}`, C("rope", 2), 0.6) + [0.12, 0.3, 0.5, 0.7, 0.88].map((u, i) => { const [x, yy] = sagAt(x0, y, x1, y, 8, u); return `<g class="sway" style="transform-origin:${r2(x)}px ${r2(yy)}px;animation-delay:-${i * 0.6}s">${paperLanternRed(x, yy, 1.1)}</g>`; }).join("") }), "sway"],
      ["knot", "Lucky knot", "wall", "wall", () => hook(24, 3) + `<g class="sway" style="transform-origin:24px 3px">` + ln("M24,3V10", C("red"), 0.8) + `<g transform="rotate(45 24 20)">` + [0, 1, 2].map((i) => `<path fill-rule="evenodd" d="${rect(17 + i * 4.6 - 2, 13, 4, 14, 2)}" fill="${C("red")}"/>` + `<path d="${rect(17 - 2, 13 + i * 4.6, 14, 4, 2)}" fill="${C("red", 2)}" fill-opacity=".5"/>`).join("") + `</g>` + fl(rect(22, 30, 4, 3, 0.6), "gold") + [20, 22, 24, 26, 28].map((x) => ln(`M${x * 0.4 + 14.4},33L${x},44`, C("red"), 0.6)).join("") + `</g>`, "sway"],
      ["orange", "Orange tree", "floor", "floor", () => contact(24, 44, 9) + fl(rect(23, 28, 2, 8), "woodDark") + sh(smooth([[12, 26], [14, 15], [24, 9], [34, 15], [36, 26], [24, 31]]), "pine", { lo: [1.4, 1.4], hi: [0.9, 0.9] })
        + [[17, 20], [24, 15], [30, 21], [21, 26], [28, 27], [33, 17]].map(([x, y]) => sh(ell(x, y, 1.9), "pumpkin", { lo: [0.4, 0.4], hi: [0.3, 0.3] })).join("") + pot(24, 44, 12, 8, "#2F5C9A"), null],
    ]),
    ...S("birthday", "standard", [
      ["balloons", "Balloons", "floor", "floor", () => [[16, 14, "#C8372D", -6], [26, 10, "#1F8585", 0], [33, 18, "#E2B227", 6]].map(([x, y, c, rot], i) => `<g class="sway" style="transform-origin:24px 44px;animation-delay:-${i * 0.7}s">` + ln(`M${x},${y + 9}Q${x + rot * 0.3},${y + 22} 24,44`, C("iron"), 0.4) + sh(smooth([[x, y - 8], [x + 6, y - 3], [x + 4.6, y + 5], [x, y + 8], [x - 4.6, y + 5], [x - 6, y - 3]]), c, { lo: [1, 1], hi: [0.7, 0.7] }) + fl(poly([[x - 1, y + 9], [x + 1, y + 9], [x, y + 7.6]]), c) + glint(ell(x - 2.4, y - 3, 1, 1.8)) + `</g>`).join("") + fl(ell(24, 44, 1.2), "iron"), "sway"],
      ["bunting", "Bunting", "top", "top", top("bunting"), "sway"],
      ["cake", "A cake with one candle", "desk", "desk", () => contact(24, 44, 14) + sh(`M10,44C10,42 16,41 24,41C32,41 38,42 38,44Z`, "steel", { lo: [0, 0.5], hi: 0 }) + sh(rect(12, 30, 24, 12, 1), "#F3D6DC", { lo: [1.4, 1], hi: [0.9, 0.6] }) + sh(rect(12, 28, 24, 4, 1.6), "cream", { lo: [0, 0.8], hi: [0, 0.5] })
        + at(1, fl([14, 18, 22, 26, 30, 34].map((x) => ell(x, 32, 1.4, 1.6)).join(""), "cream") + fl(rect(15, 36, 1.4, 0.8) + rect(27, 36, 1.4, 0.8), "#C8372D") + fl(rect(21, 36, 1.4, 0.8) + rect(33, 36, 1.4, 0.8), "#1F8585")) + candle(24, 28, 8, 2.4, "#1F8585"), "flicker"],
    ]),
  ];
}

/* ---- views from the window (decision 63) ---------------------------
   A view is a picture: it keeps its own colors in both themes. Drawn in
   a box x, y, w, h; the window clips it. The fixed tones are the light
   theme's of the same materials. */
import { VARS } from "./kit.mjs";
const LT = (m) => [VARS.light[`vb-${m}-hi`], VARS.light[`vb-${m}`], VARS.light[`vb-${m}-lo`]];
const F = (m, k = 1) => LT(m)[k];
export const VIEWS = [
  { id: "view-jungle", name: "Jungle canopy", grade: "standard" }, { id: "view-river", name: "River bend", grade: "standard" },
  { id: "view-mountains", name: "Mountains", grade: "standard" }, { id: "view-city", name: "City at night", grade: "rare" },
  { id: "view-rain", name: "Rain", grade: "standard", motion: "rain" }, { id: "view-snow", name: "Snowfall", grade: "standard", motion: "snow" },
  { id: "view-dunes", name: "Dunes", grade: "standard" }, { id: "view-sea", name: "Open sea", grade: "standard" },
  { id: "view-clouds", name: "Above the clouds", grade: "rare", kind: "airship" }, { id: "view-deep", name: "The deep", grade: "rare", kind: "sub" },
  { id: "view-stars", name: "Night sky", grade: "rare", kind: "observatory" }, { id: "view-falls", name: "Behind the falls", grade: "rare", kind: "cave" },
].map((v) => ({ ...v, fam: "views", place: "view", how: v.kind ? `Comes with its kind; ${PRICE[v.grade]} GuerillaCoin for any other` : undefined }));

export const viewBody = (id, x, y, w, h) => `<g class="qv">${viewInner(id, x, y, w, h)}</g>`;
function viewInner(id, x, y, w, h) {
  const X = (u) => r2(x + u * w), Y = (v) => r2(y + v * h), P = (pts) => pts.map(([u, v]) => [x + u * w, y + v * h]);
  const sky = (c) => `<path d="${rect(x, y, w, h)}" fill="${c}"/>`;
  const fsh = (d, m, o = {}) => sh(d, LT(m), o);
  const k = w / 60;
  switch (id) {
    case "view-jungle": return sky(F("sky")) + fl(ell(X(0.3), Y(0.2), 7 * k), "#FFF6D8")
      + fsh(smooth(P([[-0.1, 0.5], [0.2, 0.35], [0.5, 0.45], [0.8, 0.3], [1.1, 0.4], [1.1, 1.1], [-0.1, 1.1]])), "leaf", { lo: [0, 2 * k] })
      + [[0.1, 0.7, 0.22], [0.45, 0.62, 0.2], [0.85, 0.66, 0.26]].map(([u, v, r]) => fsh(smooth(P([[u - r, v + 0.2], [u - r * 0.8, v - 0.05], [u, v - r * 0.8], [u + r * 0.8, v - 0.06], [u + r, v + 0.2]])), "pine", { lo: [1.4 * k, 1.4 * k], hi: [1 * k, 1 * k] })).join("")
      + fronds([[X(1.02), Y(0.1), 150, 22 * k, 5, 0.3], [X(-0.02), Y(0.0), 40, 20 * k, 5, 0.3]], LT("leaf"));
    case "view-river": return sky(F("sky")) + fl(ell(X(0.75), Y(0.18), 6 * k), "#FFF6D8") + fsh(smooth(P([[-0.1, 0.5], [0.3, 0.42], [0.6, 0.5], [1.1, 0.4], [1.1, 1.1], [-0.1, 1.1]])), "leaf", { lo: [0, 2 * k] })
      + `<path d="M${X(0.55)},${Y(0.5)}C${X(0.4)},${Y(0.62)} ${X(0.75)},${Y(0.74)} ${X(0.3)},${Y(1.02)}H${X(0.9)}C${X(1)},${Y(0.76)} ${X(0.6)},${Y(0.62)} ${X(0.64)},${Y(0.5)}Z" fill="${F("water")}"/>`
      + at(1, `<path d="M${X(0.5)},${Y(0.82)}h${r2(6 * k)}M${X(0.62)},${Y(0.92)}h${r2(8 * k)}" stroke="${F("water", 0)}" stroke-width="${r2(0.8 * k)}"/>`) + broadleaf(X(0.12), Y(0.86), 30 * k, 12 * k, LT("pine"));
    case "view-mountains": return sky(F("sky")) + fl(ell(X(0.2), Y(0.2), 5 * k), "#FFF6D8")
      + fsh(poly(P([[-0.1, 0.8], [0.25, 0.25], [0.45, 0.55], [0.7, 0.18], [1.1, 0.7], [1.1, 1.1], [-0.1, 1.1]])), "stone", { lo: [2 * k, 0], hi: [1.2 * k, 0] })
      + fl(poly(P([[0.25, 0.25], [0.18, 0.36], [0.24, 0.34], [0.3, 0.38], [0.33, 0.34]])), F("snow")) + fl(poly(P([[0.7, 0.18], [0.62, 0.3], [0.69, 0.28], [0.75, 0.32], [0.8, 0.28]])), F("snow"))
      + fsh(smooth(P([[-0.1, 0.8], [0.3, 0.7], [0.7, 0.78], [1.1, 0.7], [1.1, 1.1], [-0.1, 1.1]])), "pine", { lo: [0, 2 * k] }) + pine(X(0.15), Y(1), 26 * k) + pine(X(0.85), Y(1.02), 30 * k);
    case "view-city": {
      let s = sky("#1A2644") + fl(ell(X(0.8), Y(0.18), 5 * k), "#F2EBD3") + fl(ell(X(0.82), Y(0.16), 4.4 * k), "#1A2644");
      for (let i = 0; i < 8; i++) { const bx = 0.12 * i - 0.04, bh = 0.32 + ((i * 37) % 30) / 100; s += fl(rect(X(bx), Y(1 - bh), 0.11 * w, bh * h + 1), i % 2 ? "#2B3A60" : "#24345C"); if (TIER >= 1) for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) if ((i * 7 + r * 3 + c) % 3) s += fl(rect(X(bx + 0.025 + c * 0.04), Y(1 - bh + 0.05 + r * 0.09), 0.022 * w, 0.04 * h), "#F2C25A"); }
      return s + [[0.1, 0.1], [0.3, 0.2], [0.55, 0.08], [0.45, 0.3]].map(([u, v]) => fl(ell(X(u), Y(v), 0.6 * k), "#FFF8E2")).join("");
    }
    case "view-rain": return sky(F("stone", 0)) + fsh(smooth(P([[-0.1, 0.55], [0.4, 0.45], [1.1, 0.55], [1.1, 1.1], [-0.1, 1.1]])), "leaf", { lo: [0, 2 * k] })
      + `<path d="${rect(x, y, w, h)}" fill="#46423D" fill-opacity=".14"/>` + `<g class="rain" stroke="rgba(70,100,120,.6)" stroke-width="${r2(0.8 * k)}" stroke-linecap="round" style="--dx:${r2(-h * 2.4 / 7)}px;--dy:${r2(h)}px">` + [0, -1].map((off) => Array.from({ length: 14 }, (_, i) => `<path d="M${X(((i * 29) % 100) / 100)},${Y(((i * 41) % 100) / 100 + off)}l${r2(-2.4 * k)},${r2(7 * k)}"/>`).join("")).join("") + `</g>`
      + [[0.2, 0.3], [0.6, 0.6], [0.8, 0.25], [0.35, 0.8]].map(([u, v]) => fl(ell(X(u), Y(v), 1.2 * k, 1.5 * k), F("sky", 2)) + fl(ell(X(u) - 0.4 * k, Y(v) - 0.5 * k, 0.5 * k), "#fff")).join("");
    case "view-snow": return sky("#DCE6EC") + fsh(smooth(P([[-0.1, 0.6], [0.4, 0.5], [1.1, 0.62], [1.1, 1.1], [-0.1, 1.1]])), "snow", { lo: [0, 2 * k] }) + pine(X(0.2), Y(0.95), 30 * k, 11 * k, true) + pine(X(0.75), Y(0.9), 24 * k, 9 * k, true)
      + `<g class="snow" fill="#fff" style="--dy:${r2(h)}px">` + [0, -1].map((off) => Array.from({ length: 11 }, (_, i) => `<path d="${ell(X(((i * 31) % 100) / 100), Y(((i * 43) % 100) / 100 + off), (0.7 + (i % 3) * 0.3) * k)}"/>`).join("")).join("") + `</g>`;
    case "view-dunes": return sky("#F6E7C4") + fl(ell(X(0.7), Y(0.25), 7 * k), "#FFF1C6") + fsh(smooth(P([[-0.1, 0.6], [0.3, 0.45], [0.6, 0.6], [1.1, 0.5], [1.1, 1.1], [-0.1, 1.1]])), "sand", { lo: [2 * k, 1 * k], hi: 0 })
      + fsh(smooth(P([[-0.1, 0.85], [0.45, 0.7], [1.1, 0.88], [1.1, 1.1], [-0.1, 1.1]])), "sand", { lo: [0, 1.6 * k] }) + palm(X(0.82), Y(0.8), 24 * k, 1);
    case "view-sea": return sky(F("sky")) + fl(ell(X(0.25), Y(0.22), 6 * k), "#FFF6D8") + cloud(X(0.55), Y(0.3), 18 * k) + fl(rect(x, Y(0.55), w, 0.45 * h), F("water")) + fl(rect(x, Y(0.55), w, 1.2 * k), F("water", 0))
      + at(1, [[0.1, 0.68], [0.5, 0.75], [0.7, 0.64], [0.3, 0.88], [0.8, 0.9]].map(([u, v]) => fl(rect(X(u), Y(v), 8 * k, 0.7 * k), F("water", 0))).join("")) + fl(poly(P([[0.62, 0.55], [0.66, 0.42], [0.68, 0.55]])), "#F1E6C8") + fl(rect(X(0.6), Y(0.55), 6 * k, 1.4 * k), F("woodDark"));
    case "view-clouds": return sky("#BFD8EE") + fl(ell(X(0.8), Y(0.15), 6 * k), "#FFF6D8") + [[0.05, 0.7, 30], [0.45, 0.82, 36], [0.2, 0.95, 40], [0.7, 0.6, 22]].map(([u, v, s]) => `<path d="M${X(u)},${Y(v)}c${r2(s * 0.1 * k)},${r2(-s * 0.25 * k)} ${r2(s * 0.45 * k)},${r2(-s * 0.3 * k)} ${r2(s * 0.55 * k)},${r2(-s * 0.08 * k)}c${r2(s * 0.15 * k)},${r2(-s * 0.14 * k)} ${r2(s * 0.42 * k)},${r2(-s * 0.06 * k)} ${r2(s * 0.45 * k)},${r2(s * 0.1 * k)}V${Y(1.2)}H${X(u)}Z" fill="#F7FAFC"/>`).join("") + at(1, fl(rect(X(0.05), Y(0.72), 30 * k, 1.2 * k), "#DCE8F2"));
    case "view-deep": return sky("#173B53") + `<path d="${rect(x, y, w, 0.3 * h)}" fill="#1F4F6F"/>` + at(1, [[0.2, 0.2], [0.6, 0.1], [0.4, 0.35]].map(([u, v]) => `<path d="${poly(P([[u, v], [u + 0.06, v], [u + 0.2, v + 0.6], [u + 0.1, v + 0.6]]))}" fill="#3A7393" fill-opacity=".35"/>`).join(""))
      + `<path d="M${X(0.3)},${Y(0.5)}c${r2(3 * k)},${r2(-3 * k)} ${r2(9 * k)},${r2(-3 * k)} ${r2(11 * k)},0c${r2(-2 * k)},${r2(3 * k)} ${r2(-8 * k)},${r2(3 * k)} ${r2(-11 * k)},0l${r2(-3 * k)},${r2(-2.4 * k)}v${r2(4.8 * k)}z" fill="#DA7A26"/>`
      + [[0.15, 1], [0.8, 1], [0.9, 1]].map(([u, v], i) => ln(`M${X(u)},${Y(v)}c${r2(-3 * k)},${r2(-8 * k)} ${r2(3 * k)},${r2(-14 * k)} 0,${r2(-22 * k - i * 4 * k)}`, F("leaf"), 1.4 * k)).join("") + [[0.7, 0.3], [0.72, 0.22], [0.69, 0.15]].map(([u, v], i) => ln(ell(X(u), Y(v), (0.6 + i * 0.2) * k), "rgba(255,255,255,.6)", 0.4 * k)).join("");
    case "view-stars": return sky("#1A2644") + Array.from({ length: 22 }, (_, i) => fl(i % 5 ? ell(X(((i * 37) % 100) / 100), Y(((i * 23) % 80) / 100), (i % 3 ? 0.5 : 0.9) * k) : star(X(((i * 37) % 100) / 100), Y(((i * 23) % 80) / 100), 1.8 * k), "#F3DC8C")).join("")
      + fl(ell(X(0.75), Y(0.25), 4 * k), "#F2EBD3") + fsh(smooth(P([[-0.1, 0.9], [0.5, 0.82], [1.1, 0.92], [1.1, 1.1], [-0.1, 1.1]])), "night", { lo: [0, 1] });
    case "view-falls": return sky("#4F93B8") + `<g>` + Array.from({ length: 10 }, (_, i) => `<path d="${rect(X(i / 10), y - h, 0.035 * w, 2 * h)}" fill="#fff" fill-opacity="${i % 2 ? ".35" : ".55"}"/>`).join("") + `</g>` + fl(rect(x, Y(0.9), w, 0.1 * h), "#EEF3F5");
  }
  return "";
}

/* ---- celebrations (decisions 71 to 76) ------------------------------
   The four moments' bursts as drawings, for the board and as the still
   reference for fireworks.js: brass and the bandana colors, a burst a
   few seconds long behind the words. With less motion, or Celebrations
   off, nothing moves and a quiet line says the news instead. */
function burst(cx, cy, r, colors, delay = 0, t = 3) {
  const lines = {}, dots = {};
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, c = colors[i % colors.length], x1 = cx + Math.cos(a) * r * 0.35, y1 = cy + Math.sin(a) * r * 0.35, x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r + r * 0.12;
    lines[c] = (lines[c] || "") + `M${r2(x1)},${r2(y1)}L${r2(x2)},${r2(y2)}`; dots[c] = (dots[c] || "") + ell(x2, y2 + r * 0.06, Math.max(0.6, r * 0.08));
  }
  return `<g class="burst" style="transform-origin:${cx}px ${cy}px;--t:${t}s;animation-delay:-${r2(delay)}s">` + Object.entries(lines).map(([c, d]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(Math.max(0.6, r * 0.07))}" stroke-linecap="round"/><path d="${dots[c]}" fill="${c}"/>`).join("") + `<path d="${ell(cx, cy, r * 0.12)}" fill="${colors[0]}"/></g>`;
}
export const CELEBRATIONS = [
  { id: "celebrate-step", name: "A new step of your quarters", time: 4, quiet: "Built today, November 24, 2026.", colors: ["#E2B227", "#C8372D", "#F3DC8C", "#1F8585"] },
  { id: "celebrate-rare", name: "A rare trophy", time: 2.5, quiet: "A rare trophy for your shelf.", colors: ["#CFA032", "#B8322B", "#F3DC8C"] },
  { id: "celebrate-week", name: "Your camp's good week", time: 3, quiet: "A good week for your camp.", accounts: true, colors: ["#1F8585", "#E2B227", "#C94C78", "#2F6FD0"] },
  { id: "celebrate-best", name: "A new personal best, or a first place on a board", time: 3.2, quiet: "A new personal best: 72 wpm.", colors: ["#C8372D", "#E2B227", "#3E8E4F", "#8350C8"] },
].map((c) => ({ ...c, fam: "celebrations", place: "celebration", grade: "earned", how: `${c.time} seconds behind the words, never while you type${c.accounts ? "; with accounts only" : ""}`, motion: "burst",
  draw: () => burst(16, 18, 13, c.colors, 0, c.time) + burst(34, 14, 10, c.colors.slice().reverse(), c.time * 0.35, c.time) + burst(30, 32, 11, c.colors.slice(1).concat(c.colors[0]), c.time * 0.65, c.time) }));

/* ---- what the room shows of your practice (release 299, WQ2) --------
   Two small drawings on the 48 square, fixed parts of the room rather
   than things to buy: a wall calendar and today's mission card. They
   read the room's state (engine/quarters-state.js). Nothing here ever
   shows a loss: a day not practiced is a quiet dot, never crossed out,
   and a task not done is an open box. */

/* The wall calendar of the month: a sheet with a red head on two rings,
   a grid of seven columns (Monday first) and up to six rows. m: { first
   (the weekday of day 1, Monday 0), length (days in the month), days
   (the day numbers practiced) }. A practiced day is a green square, any
   other day a small dot. */
export function calendarArt(m = {}) {
  const first = Math.max(0, Math.min(6, m.first | 0)), length = Math.max(28, Math.min(31, m.length | 0 || 30));
  const done = new Set(Array.isArray(m.days) ? m.days : []);
  let s = ln("M16,4.4L24,0.8L32,4.4", "rope", 0.7) + castOn(rect(8, 4, 32, 40, 1.5))
    + sh(rect(8, 4, 32, 40, 1.5), "page", { lo: [1, 1.2], hi: [0.6, 0.6] })
    + sh(rect(8, 4, 32, 9.4, 1.5), "red", { lo: [0, 1], hi: 0 });
  s += metal(ell(16, 5, 1.5, 2), "steel") + metal(ell(32, 5, 1.5, 2), "steel") + fl(ell(24, 1.2, 0.9), "brass");
  const dots = [], marks = [];
  for (let d = 1; d <= length; d++) {
    const i = first + d - 1, cx = 11.6 + (i % 7) * 4.1, cy = 17.6 + Math.floor(i / 7) * 4.2;
    if (done.has(d)) marks.push(rect(cx - 1.7, cy - 1.7, 3.4, 3.4, 0.7));
    else dots.push(ell(cx, cy, 0.62));
  }
  return s + (dots.length ? fl(dots.join(""), "steel") : "") + (marks.length ? fl(marks.join(""), "leaf") : "");
}

/* Today's mission as a card pinned up: a header and one row for each
   task (up to four), an open box for a task not done yet and a ticked
   one for a task done. m: { tasks: [met, ...] } or { tasks: [{ met }] },
   and complete (every box ticked). */
export function missionArt(m = {}) {
  const raw = Array.isArray(m.tasks) ? m.tasks : [], tasks = (raw.length ? raw : [false]).slice(0, 4).map((t) => !!(m.complete || (t && typeof t === "object" ? t.met : t)));
  let s = castOn(rect(12, 6, 24, 34)) + sh(rect(12, 6, 24, 34, 1), "cream", { lo: [1, 1], hi: [0.6, 0.6] }) + sh(rect(12, 6, 24, 6, 1), "olive", { lo: [0, 0.8], hi: 0 });
  s += at(1, fl(rect(16, 8.4, 12, 1.2), "cream"));
  tasks.forEach((met, i) => {
    const y = 15 + i * 6.2;
    if (met) s += fl(rect(15, y, 3.8, 3.8, 0.7), "leaf") + ln(`M15.9,${r2(y + 2)}L16.8,${r2(y + 2.9)}L18,${r2(y + 0.9)}`, "page", 0.8);
    else s += ln(rect(15.3, y + 0.3, 3.2, 3.2, 0.6), "leather", 0.7);
    s += fl(rect(20.6, y + 1.3, met ? 11 : 9, 1.2, 0.5), met ? "leaf" : "steel");
  });
  return s + metal(ell(24, 6.6, 1.4), "red");
}

/* ---- what the room shows of your bests and your reading (release 300, WQ3) --
   Two more small drawings on the 48 square, fixed parts of the room: a
   plaque for a best, which stands on the trophy shelf, and a ribbon that
   hangs from the book you are in the middle of. They read the room's
   state (engine/quarters-state.js bests and reading). */

/* A best's plaque: a small oak board on a foot with a brass plate, the
   plate marked with a clock for a timed test and with lines of words for
   a test of words, and two engraved lines under it. It is the
   achievement plaque's smaller cousin: lighter wood, a foot of its own,
   and no star. m: { mode: "time" | "words" }. Stands on y 45. */
export function bestArt(m = {}) {
  const words = m.mode === "words";
  let s = contact(24, 45, 12.5, 1.5) + sh(rect(14, 11, 20, 31, 2), "wood", { lo: [1.4, 1.4], hi: [0.9, 0.9] })
    + at(2, fl(rect(15.2, 12.6, 1.3, 27, 0.6), "wood-hi"))
    + sh(rect(11, 41, 26, 4, 1.2), "woodDark", { lo: [0, 0.9], hi: [0, 0.5] })
    + metal(rect(17, 15, 14, 13, 1), "brass");
  if (words) s += fl(rect(19.4, 18.4, 9.2, 1.5, 0.7), "woodDark") + fl(rect(19.4, 21.6, 6.6, 1.5, 0.7), "woodDark") + fl(rect(19.4, 24.8, 8.2, 1.5, 0.7), "woodDark");
  else s += ln(ell(24, 22.2, 4.2), "woodDark", 1.1) + ln("M24,22.2V19.2M24,22.2L26.2,23.6", "woodDark", 1) + fl(rect(22.8, 16.4, 2.4, 1.1, 0.4), "woodDark");
  return s + fl(rect(18.2, 31.2, 11.6, 1.3, 0.6), C("brass", 2)) + fl(rect(19.8, 34, 8.4, 1.1, 0.5), C("brass", 2));
}

/* The reading ribbon: a bookmark of gold cloth (no spine on the shelf is
   gold so bright, and a red one is lost among the red books), 6 wide and 33 tall, hung
   from a band at the top and cut in a V at its end, with a slight bend
   so it hangs rather than stands. The room scales it to the book. */
export function ribbonArt() {
  const body = "M21,5L27,5L27.6,37L24,33.4L20.4,37Z";
  return contact(24, 40, 6, 1) + sh(body, "#E8B91F", { lo: [1.4, 0.4], hi: [0.9, 0.2] })
    + at(1, fl("M21,5L22.6,5L22.4,35L20.4,37Z", C("#E8B91F", 0))) + sh(rect(20, 3.4, 8, 3, 1), "leather", { lo: [0, 0.8], hi: [0, 0.4] });
}
