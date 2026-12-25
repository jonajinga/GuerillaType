/* The portraits of what dresses a picture (plans/shop-items.md, release C):
   flags on one drawn pole, looks, folded bandanas, and frames as rings with
   nobody in them. Each kind is one drawing with its colors, emblems and
   fabrics as data. */
import { path } from "../parts/geom.mjs";
import { LAYERS } from "../parts/mark-points.mjs";
import { EDGE, INNER, f, hi, lo, rimOf, rimLine, inside, isDark, ol, p, line, circ, rect, tilt, box, form, cord, star, declare, mix, BRASS, STEEL, WOOD, LEATHER, SAND, CREAM } from "./kit.mjs";

const DARK = "#1A0E06", WHITE = "#FFFFFF", INK = "#111111";
const move = (s, x, y) => `<g transform="translate(${x} ${y})">${s}</g>`;
const ell = (cx, cy, rx, ry, c, extra = "") => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"${extra ? " " + extra : ""}/>`;

/* ================================ Flags ================================ */

/* The pole every flag flies from, and the cloth's three cuts. */
const POLE = rect(10.4, 5, 3.2, 40, 1.6, `fill="${WOOD}" ${ol()}`) + line("M12.8 8V43", lo(WOOD), 0.9) + circ(12, 4.6, 2.6, `fill="${BRASS}" ${ol(1.4)}`) + circ(11.3, 3.9, 0.8, `fill="${hi(BRASS)}"`);
const CLOTH = {
  rect: "M13.4 7.4C20 4.6 26 11 33 8.2C37 6.6 40 7 42.6 8L42.6 24.4C39 23 35.6 23.2 32.4 24.8C25.4 28.2 20 21.4 13.4 24.4Z",
  swallow: "M13.4 7.4C20 4.6 26 11 33 8.2C37 6.6 40 7 43.4 8L36.4 16.2L43.4 24.4C39 23 35.6 23.2 32.4 24.8C25.4 28.2 20 21.4 13.4 24.4Z",
  pennant: "M13.4 6.6C22 8 34 12.6 43.6 16C34 19.4 22 23.6 13.4 25.4Z",
};
const FOLD = "M24 7.8C27 9.6 30 9.4 33 8.2L32.4 24.8C29.4 26.2 26.4 25.4 23.6 23.8Z";
/* A flag: its cloth, what is on the cloth, the fold's shade, the pole. */
function flag(cloth, { cut = "rect", marks = "" } = {}) {
  const d = CLOTH[cut];
  const s = p(d, cloth) + inside(d, marks + p(FOLD, DARK, `opacity=".18"`) + p("M13.4 6H20.6L20.4 26H13.4Z", WHITE, `opacity=".16"`)) + rimLine(d, cloth) + p(d, "none", ol()) + POLE;
  const d24 = cut === "pennant" ? "M7 3.6C11 4.4 17 6.6 22 8.4C17 10.2 11 12.2 7 13Z" : cut === "swallow" ? "M7 4C10 2.6 13.6 5.6 17 4.2C19 3.4 20.4 3.6 22 4L18.6 8.2L22 12.4C19.6 11.8 18 11.9 16.4 12.7C13 14.2 10 11 7 12.4Z" : "M7 4C10 2.6 13.6 5.6 17 4.2C19 3.4 20.4 3.6 21.6 4L21.6 12.4C19.6 11.8 18 11.9 16.4 12.7C13 14.2 10 11 7 12.4Z";
  const s24 = `<g transform="rotate(5 6 22)">` + form(d24, cloth, 1.5) + rect(5, 2.4, 2, 20.6, 1, `fill="${WOOD}" ${ol(1.2)}`) + `</g>`;
  return { s: move(tilt(5, s, 12, 44), -1, 0), s24, ...declare(cloth) };
}
const key = (x, y, c = CREAM) => rect(x, y, 6, 5.6, 1.2, `fill="${c}" ${ol(1)}`) + line(`M${x + 1.8} ${y + 2.8}H${x + 4.2}`, EDGE, 1);
function lantern() {
  const c = "#D8402A", gold = "#E2B227";
  const body = "M22 18C22 13.6 26 11.6 31 11.6C36 11.6 40 13.6 40 18V30C40 34.4 36 36.4 31 36.4C26 36.4 22 34.4 22 30Z";
  const s = cord("M12 8H31V11", LEATHER, 1.4) + form(box(26.6, 9.6, 8.8, 3.4, 1.2), gold, 1.6)
    + p(body, c) + p("M35 12.6C38 13.6 40 15.4 40 18V30C40 32.6 38 34.6 35 35.6C37 28 37 20 35 12.6Z", lo(c)) + line("M26.6 12.6C25 19 25 29 26.6 35.4M31 11.8V36.2M35.4 12.6C37 19 37 29 35.4 35.4", lo(lo(c)), 1) + line("M24.4 16.6V26", hi(hi(c)), 1.1) + p(body, "none", ol())
    + form(box(26.6, 35.2, 8.8, 3.2, 1.2), gold, 1.6) + cord("M29 38.6V42.4M31 38.6V43.2M33 38.6V42.4", gold, 1.1, 1.4) + POLE;
  const s24 = `<g transform="rotate(5 6 22)">` + cord("M6 4H15V6", LEATHER, 0.9, 1.2) + form("M10.6 9C10.6 6.6 12.6 5.8 15 5.8C17.4 5.8 19.4 6.6 19.4 9V15C19.4 17.4 17.4 18.2 15 18.2C12.6 18.2 10.6 17.4 10.6 15Z", c, 1.5) + line("M13.4 18.6V21.6M15 18.6V22M16.6 18.6V21.6", gold, 1) + rect(5, 2.4, 2, 20.6, 1, `fill="${WOOD}" ${ol(1.2)}`) + `</g>`;
  return { s: move(tilt(5, s, 12, 44), -1, 0), s24, ...declare(c) };
}
const CAMP = {
  "flag-flag-green": () => flag("#3E8E4F", { marks: key(34, 12.6) }),
  "flag-flag-red": () => flag("#C8372D", { marks: key(34, 12.6) }),
  "flag-flag-blue": () => flag("#2F4A7A", { cut: "swallow", marks: key(26.6, 13) }),
  "flag-lantern": lantern,
  "flag-pennant-long": () => flag("#E89A2A", { cut: "pennant", marks: p("M13.4 13.4L36 14.6V17.4L13.4 18.6Z", "#B5661C") }),
  "flag-mountain": () => flag("#1F8585", { marks: p("M17 22L24 11.6L28 17L31 13.6L38 22.6Z", CREAM, ol(1)) + p("M24 11.6L26 14.4L24 15.8L22 14.4Z", "#1F8585") }),
  "flag-signal": () => flag("#F1E6C8", { marks: [0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2, 3].map((j) => ((i + j) % 2 ? "" : rect(13 + i * 5, 4 + j * 6, 5, 6, 0, `fill="#2F5C9A"`)))).join("") }),
  "flag-quills": () => flag("#4A3460", { marks: cord("M21 22L35 10", CREAM, 1.6, 1.4) + cord("M35 22L21 10", "#E2B227", 1.6, 1.4) }),
  "flag-stars": () => flag("#F1E6C8", { cut: "pennant", marks: p("M13 9H44V12H13ZM13 15H44V18H13ZM13 21H44V24H13Z", "#C8372D") + p("M13 5H25V20H13Z", "#26375F") + p(star(19, 13, 4.2), WHITE) }),
};

/* A country's flag, by rule: the same pole and cloth, with the flag's own
   picture (a file the site already serves) laid on the cloth. `src` is
   that file's address. Its body is the cloth's ground, which shows only
   until the picture loads. */
export function countryFlag(src) {
  const d = CLOTH.rect, ground = "#E9E4D4";
  const s = p(d, ground) + inside(d, `<use href="${src}" x="13" y="4" width="30" height="25"/>` + p(FOLD, DARK, `opacity=".18"`) + p("M13.4 6H20.6L20.4 26H13.4Z", WHITE, `opacity=".16"`)) + p(d, "none", ol()) + POLE;
  const s24 = `<g transform="rotate(5 6 22)">` + inside("M7 4C10 2.6 13.6 5.6 17 4.2C19 3.4 20.4 3.6 21.6 4L21.6 12.4C19.6 11.8 18 11.9 16.4 12.7C13 14.2 10 11 7 12.4Z", `<use href="${src}" x="6.6" y="2.4" width="15.4" height="12.4"/>`) + p("M7 4C10 2.6 13.6 5.6 17 4.2C19 3.4 20.4 3.6 21.6 4L21.6 12.4C19.6 11.8 18 11.9 16.4 12.7C13 14.2 10 11 7 12.4Z", "none", ol(1.5)) + rect(5, 2.4, 2, 20.6, 1, `fill="${WOOD}" ${ol(1.2)}`) + `</g>`;
  return { s: move(tilt(5, s, 12, 44), -1, 0), s24, ...declare(ground) };
}

/* ================================ Looks ================================ */

/* A card: a tattoo's flash card, or the barber's card a beard is shown on. */
const CARD = "M11.2 8H36.8Q39 8 39 10.2V34L30 43H11.2Q9 43 9 40.8V10.2Q9 8 11.2 8Z";
const card = (marks, tape = true) => p(CARD, CREAM) + marks + p("M39 34V40.8Q39 43 36.8 43H30Z", mix(CREAM, DARK, 0.16)) + p(CARD, "none", ol()) + p("M30 43L39 34L32.4 35.6Z", hi(CREAM), ol(1.2))
  + (tape ? rect(18.5, 4.6, 11, 6.2, 0.8, `fill="${SAND}" ${ol(1.1)}`) : "");
const card24 = (marks) => form("M5.4 3.4H18.6Q19.8 3.4 19.8 4.6V16.4L15 21.4H5.4Q4.2 21.4 4.2 20.2V4.6Q4.2 3.4 5.4 3.4Z", CREAM, 1.5) + marks;
function tattoo(kind) {
  const c = kind === "key" ? "#1F7F7A" : kind === "star" ? "#C8922A" : "#2E7A4F";
  const art = kind === "key" ? rect(15, 15, 18, 18, 3.4, `fill="${mix(c, WHITE, 0.72)}" stroke="${c}" stroke-width="2"`) + rect(18.4, 17.4, 11.2, 10.6, 2, `fill="${CREAM}" stroke="${c}" stroke-width="1.5"`) + line("M21.4 24.6V20.6H24.6M24.6 22.6H22.6", c, 1.3)
    : kind === "star" ? p(star(24, 24.6, 10.4, 4.6), mix(c, WHITE, 0.55), `stroke="${c}" stroke-width="2" stroke-linejoin="round"`) + p(star(24, 24.6, 4.4, 2), c)
    : p("M14.6 32.4C13 22 19 14.6 33.6 14C34.4 27 28 34.6 14.6 32.4Z", mix(c, WHITE, 0.6), `stroke="${c}" stroke-width="2" stroke-linejoin="round"`) + line("M14.6 32.4C20.6 26.4 27 20 33.6 14M19.6 27.4L19 21.6M24.6 22.6L24.4 17.4M22.6 24.6L28.6 25.4", c, 1.3);
  const small = kind === "key" ? rect(8, 7.6, 8, 8, 1.6, `fill="${mix(c, WHITE, 0.6)}" stroke="${c}" stroke-width="1.4"`) : kind === "star" ? p(star(12, 11.6, 5.6, 2.4), "#8A5A12") : p("M7.6 15.6C7 10.6 10 7 16.6 6.8C17 13 14 16.6 7.6 15.6Z", c);
  return { s: tilt(-6, card(art + line("M15 37.4H24", lo(SAND), 1))), s24: card24(small), ...declare(CREAM) };
}
/* A beard, a mustache or a scar is not a thing that can lie on a table, so
   it is shown as a barber's card shows one: the look itself drawn large
   in ink, and beside it a small close view of the mark's own face with
   the look in its place. The look carries the card, since two close views
   of one face are too alike to tell apart (plans/shop-items.md, "No two
   portraits on a shelf may look alike"). */
const WIDE = "M6.4 9H41.6Q43.8 9 43.8 11.2V31L35.8 39H6.4Q4.2 39 4.2 36.8V11.2Q4.2 9 6.4 9Z";
const thin = (pts) => pts.filter((q, i) => q[2] !== undefined || i % 2 === 0);
const layer = (id) => LAYERS[id].subs.map((sub) => path(thin(sub))).join(" ");
const HEAD_ONLY = path(thin([...LAYERS.body.subs[0].slice(2, 20), [64.4, 47.4], [57.6, 46.6], [51.4, 43.2], [46.8, 37.8], [44.8, 32.4], [45.6, 27.6]]));
const MARK_FACE = `<path d="${HEAD_ONLY}" fill="${INK}"/><path d="${["ear", "brow", "cheek", "muzzle", "eye"].map(layer).join(" ")}" fill="${WHITE}"/><path d="${["nose", "nostril-left", "nostril-right", "smile", "lip"].map(layer).join(" ")}" fill="${INK}"/>`;
const PEEK = "M29.4 16.4a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0 -13.2 0Z";
/* `at` is the middle of the close view, in the mark's own units; `worn` is the look drawn in those units; `big` is the look drawn large, about the middle of the card. */
function look(big, at, worn) {
  const k = 0.5;
  const s = p(WIDE, CREAM) + p("M43.8 31V36.8Q43.8 39 41.6 39H35.8Z", mix(CREAM, DARK, 0.16)) + p(WIDE, "none", ol()) + p("M35.8 39L43.8 31L37.8 32.6Z", hi(CREAM), ol(1.2))
    + `<g transform="translate(20.6 25.4)">${big}</g>`
    + p(PEEK, WHITE) + inside(PEEK, `<g transform="translate(${f(36 - at[0] * k)} ${f(16.4 - at[1] * k)}) scale(${k})">${MARK_FACE}${worn}</g>`) + p(PEEK, "none", ol(1.4));
  const s24 = form("M2.8 4.6H21.2Q22.4 4.6 22.4 5.8V15.4L18.4 19.4H2.8Q1.6 19.4 1.6 18.2V5.8Q1.6 4.6 2.8 4.6Z", CREAM, 1.5) + `<g transform="translate(11.6 12) scale(.58)">${big}</g>`;
  return { s: tilt(-5, s), s24, ...declare(CREAM) };
}
const JAW = [73, 36], BROWS = [71, 19];
const edged = (d) => p(d, INK, `stroke="${WHITE}" stroke-width=".5" stroke-linejoin="round"`);
const U = "M-15 -9C-15 5 -8 12.4 0 12.4C8 12.4 15 5 15 -9C11.6 -1 6 2.4 0 2.4C-6 2.4 -11.6 -1 -15 -9Z";
const LOOKS = {
  "look-tattoo-key": () => tattoo("key"), "look-tattoo-star": () => tattoo("star"), "look-tattoo-leaf": () => tattoo("leaf"),
  "look-scar-brow": () => look(line("M-13 -9C-7 -12 3 -11 11 -5", INK, 3) + line("M8 -11L-6 9", "#B8482E", 2.4) + line("M2.4 -8.6L7.6 -5M-1 -3.6L4.2 0M-4.4 1.4L0.8 5", "#B8482E", 1.5), BROWS, line("M75.8 11.4L71.4 19.2", WHITE, 1.3) + line("M72.6 12.4L75.6 14M71.2 15L74.2 16.6", WHITE, 0.9)),
  "look-scar-cheek": () => look(line("M-14 2C-12 8 -6 12 2 12", INK, 3) + line("M-10 -10L8 6", "#B8482E", 2.4) + line("M-7.6 -3.4L-2.4 -8.4M-3 0.6L2.2 -4.4M1.6 4.6L6.8 -0.4", "#B8482E", 1.5), [66, 34], line("M61 29.4L64.2 37.8", WHITE, 1.3) + line("M60.6 32.4L63.8 31.2M61.8 35.6L65 34.4", WHITE, 0.9)),
  "look-beard-short": () => look(`<path d="M-13.6 -7C-12.6 4 -7 10.6 0 10.6C7 10.6 12.6 4 13.6 -7M-10.4 -3C-9 3.6 -5 7.4 0 7.4C5 7.4 9 3.6 10.4 -3M-7 0.6C-5.6 3 -3 4.4 0 4.4C3 4.4 5.6 3 7 0.6" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-dasharray="0 3"/>`, JAW, `<path d="M62 35.6C63.6 41.6 68.6 45 74.8 45C78.4 45 81.6 43.4 83 40" fill="none" stroke="${WHITE}" stroke-width="1" stroke-linecap="round" stroke-dasharray="0 2"/>`),
  "look-beard-full": () => look(p(U, INK) + line("M-9.6 3L-8.4 8.4M-4.8 5L-4.4 11M0 5.6V11.8M4.8 5L4.4 11M9.6 3L8.4 8.4", CREAM, 1.2), JAW, p("M60.6 34C60.6 43 66 50 74 50.6C80.6 51 84.6 46 84.8 38C82.6 43 78.6 45.4 74 45.2C68 45 63.4 41.4 60.6 34Z", INK)),
  "look-goatee": () => look(p("M-6.6 -8.6C-2.6 -6.4 2.6 -6.4 6.6 -8.6C6.8 -0.6 4.6 6.6 0 11.4C-4.6 6.6 -6.8 -0.6 -6.6 -8.6Z", INK) + line("M0 -4V7", CREAM, 1.2), JAW, p("M70.6 43C73 44.4 78 44.4 80.4 42.6C80.6 46.6 79 49.6 76 51.2C73 49.8 71 46.8 70.6 43Z", INK)),
  "look-mustache-handlebar": () => look(p("M0 -0.6C-2.6 -3.6 -8 -3.4 -10.4 0C-12 2.2 -14.6 1 -14.6 -1.6C-14.6 -4.6 -12 -6.4 -9.6 -5.4C-12.6 -9.4 -17.4 -6 -17 -1C-16.6 4.6 -11 7.4 -6.4 4.6C-4 3.2 -1.8 2.4 0 2.4C1.8 2.4 4 3.2 6.4 4.6C11 7.4 16.6 4.6 17 -1C17.4 -6 12.6 -9.4 9.6 -5.4C12 -6.4 14.6 -4.6 14.6 -1.6C14.6 1 12 2.2 10.4 0C8 -3.4 2.6 -3.6 0 -0.6Z", INK), JAW, edged("M76.4 30.8C74.6 29.8 71.4 30 70 31.6C68.8 32.8 67.4 32.4 66.8 31C66.8 34 69.4 35.2 71.8 34C73.6 33.2 75.2 32.8 76.4 32.8C77.6 32.8 79.2 33.2 81 34C82.6 34.8 84.2 34.2 84.6 32.6L84.6 31.2C84 31.8 83 31.8 82.4 31.4C80.8 30.2 78.2 29.8 76.4 30.8Z")),
  "look-mustache-field": () => look(p("M0 -6C-6 -9 -14 -5.4 -15.6 4.6C-10 8.4 -4.4 7.4 0 4.4C4.4 7.4 10 8.4 15.6 4.6C14 -5.4 6 -9 0 -6Z", INK) + line("M-9.6 -2.4L-11 3.6M-5 -4L-5.6 3.4M5 -4L5.6 3.4M9.6 -2.4L11 3.6", CREAM, 1.1), JAW, edged("M76.4 30.2C73.8 29.2 70.4 30.2 69.4 33.4C71.8 34.6 74.4 34.2 76.4 33.2C78.4 34.2 81 34.6 83.4 33.4C82.4 30.2 79 29.2 76.4 30.2Z")),
  "look-mustache-thin": () => look(line("M-1.6 5.4C-6 3.6 -11 4 -15 7.4M1.6 5.4C6 3.6 11 4 15 7.4", INK, 3), JAW, line("M69.6 32.2C71.8 30.8 74.6 30.8 76.4 31.6C78.2 30.8 81 30.8 83.2 32.2", INK, 1.2)),
  "look-sideburns": () => look(p("M-15 -11H-7.6V3C-7.6 7.4 -10.6 9.6 -15 8ZM15 -11H7.6V3C7.6 7.4 10.6 9.6 15 8Z", INK) + line("M-12.6 -8V5M-10.2 -8V5M12.6 -8V5M10.2 -8V5", CREAM, 1), [66, 32], line("M61.4 26.6V37.4M62.9 27.6V36M64.4 28.8V34.6", WHITE, 0.9)),
};
/* ============================== Bandanas ============================== */

const TRI = "M5 12Q24 9.6 43 12L25.6 40.4Q24 42.4 22.4 40.4Z";
/* Marks scattered over the cloth: [x, y] places, each drawn by `mark`. */
const SPOTS = [[11, 14.6], [19, 13.4], [27.6, 13.6], [36, 14.6], [14.6, 20], [23, 18.6], [31.6, 19.6], [18.6, 25.6], [27, 24.6], [22, 30.6], [26.6, 34]];
const scatter = (mark, every = 1) => SPOTS.filter((_, i) => i % every === 0).map(([x, y], i) => mark(x, y, i)).join("");
const blob = (x, y, rx, ry, c, rot = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`;
const camo = (cols, grow = 0) => scatter((x, y, i) => blob(x + 1, y + 1, 4.6 - (i % 3) + grow, 2.6 + (i % 2) + grow, cols[i % cols.length], (i * 47) % 180));
const FABRIC = {
  "band-olive": ["#7C8A4E"], "band-coyote": ["#B08A55"], "band-rust": ["#B5542A"], "band-slate": ["#6E8296"], "band-indigo": ["#4A52B8"],
  "band-berry": ["#B8306A"], "band-jade": ["#2E9C74"], "band-plum": ["#7A4A9C"], "band-ochre": ["#D9A02A"],
  "band-woodland": ["#7C8A4E", () => camo(["#3A5230", "#6E4D2C", "#1B2614"])],
  "band-tiger": ["#D08A2C", () => [0, 1, 2, 3, 4, 5, 6].map((i) => p(`M${f(7 + i * 5.6)} 10L${f(10.6 + i * 5.6)} ${f(17 + (i % 2) * 5)}L${f(9 + i * 5.6)} ${f(26 + (i % 3) * 4)}L${f(7.6 + i * 5.6)} ${f(18 + (i % 2) * 4)}Z`, "#1C1712")).join("")],
  "band-stars": ["#1E3264", () => scatter((x, y, i) => p(star(x, y + 1, i % 2 ? 1.9 : 2.5), "#F7F3E6"))],
  "band-night": ["#5E6E8E", () => scatter((x, y, i) => rect(x - 2.6, y - 1.6, 5 + (i % 2) * 2, 3.6, 0, `fill="${["#141B30", "#97A6C6", "#37445F"][i % 3]}"`))],
  "band-spangled": ["#F1E6C8", () => [0, 1, 2, 3, 4, 5].map((i) => rect(4, 13.4 + i * 5, 40, 2.4, 0, `fill="#C8372D"`)).join("") + p("M4 9H22V22H4Z", "#26375F") + [[9, 14], [15, 13.6], [12, 18.4], [18, 18]].map(([x, y]) => p(star(x, y, 1.8), WHITE)).join("")],
  "band-hearts": ["#EE8FB0", () => scatter((x, y) => p(`M${x} ${f(y + 2.6)}C${f(x - 3)} ${f(y + 0.6)} ${f(x - 2.6)} ${f(y - 2)} ${x} ${f(y - 0.6)}C${f(x + 2.6)} ${f(y - 2)} ${f(x + 3)} ${f(y + 0.6)} ${x} ${f(y + 2.6)}Z`, "#C8243F"))],
  "band-cloud": ["#C0302B", () => scatter((x, y) => line(`M${f(x - 2.6)} ${f(y + 1)}C${f(x - 3)} ${f(y - 1.4)} ${f(x - 0.4)} ${f(y - 2)} ${x} ${f(y - 0.4)}C${f(x + 0.6)} ${f(y - 2.4)} ${f(x + 3.4)} ${f(y - 1.6)} ${f(x + 2.6)} ${f(y + 1)}`, "#E2B227", 1.1), 1)],
  "band-sprinkles": ["#1FA39B", () => scatter((x, y, i) => line(`M${f(x - 1.2)} ${f(y + (i % 2 ? 1 : -1))}L${f(x + 1.2)} ${f(y + (i % 2 ? -1 : 1))}`, ["#F7D14A", "#F7F3E6", "#EE8FB0", "#7CC4EE"][i % 4], 1.5)) + scatter((x, y, i) => line(`M${f(x + 3)} ${f(y + 2.4)}l1.6 ${i % 2 ? 1.4 : -1.4}`, ["#EE8FB0", "#F7D14A"][i % 2], 1.4), 2)],
  "band-desert": ["#D8C190", () => camo(["#8E6C45", "#A0784A", "#8E6C45"], -1)],
  "band-checker": ["#F1E9D6", () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => rect(5 + i * 5, 8, 2.4, 36, 0, `fill="#7C9CC6" opacity=".8"`)).join("") + [0, 1, 2, 3, 4, 5, 6].map((i) => rect(4, 11 + i * 5, 40, 2.4, 0, `fill="#2E4F86" opacity=".7"`)).join("")],
  "band-paisley": ["#2E3F78", () => scatter((x, y, i) => `<g transform="rotate(${(i * 70) % 360} ${x} ${y})">` + p(`M${x} ${f(y - 3.8)}C${f(x + 4)} ${f(y - 2.8)} ${f(x + 3.6)} ${f(y + 3.4)} ${f(x - 0.8)} ${f(y + 3.2)}C${f(x - 3.6)} ${f(y + 2.8)} ${f(x - 3.2)} ${f(y - 0.8)} ${f(x - 0.6)} ${f(y - 0.8)}C${f(x + 0.8)} ${f(y - 1)} ${f(x + 0.8)} ${f(y - 2.6)} ${x} ${f(y - 3.8)}Z`, i % 2 ? "#C9662E" : "#E9DDBF") + `</g>`)],
  "band-keys": ["#1E6E6A", () => scatter((x, y, i) => rect(x - 2.2, y - 1.6, 4.4, 4.2, 1, `fill="${i % 4 === 2 ? "#E2B227" : "#EDE6D2"}"`))],
};
function bandana(id) {
  const [c, marks] = FABRIC[id], small = id === "band-woodland" ? () => blob(18, 15, 4, 2.6, "#3A5230", 20) + blob(27, 22, 3.4, 2.4, "#6E4D2C", 100) : id === "band-night" ? () => rect(12, 13, 7, 4, 0, `fill="#97A6C6"`) + rect(24, 19, 7, 4, 0, `fill="#97A6C6"`) + rect(19, 27, 6, 4, 0, `fill="#C3CEE4"`) : marks;
  const s = p(TRI, c) + inside(TRI, (marks ? marks() : "") + p("M24 10.6Q34 10.8 43 12L25.6 40.4Q24.8 41.6 24 41.6Z", DARK, `opacity=".2"`) + p("M5 12Q24 9.6 43 12L40.4 16.2Q24 14 7.6 16.2Z", WHITE, `opacity=".2"`))
    + (marks ? "" : line("M10.6 19.6L23.6 37.6M37.4 19.6L24.6 37.6", isDark(c) ? rimOf(c) : CREAM, 0.9, `stroke-dasharray="1.6 1.6"`))
    + line("M7.6 16.2Q24 14 40.4 16.2", mix(c, DARK, 0.4), 1.1) + rimLine(TRI, c) + p(TRI, "none", ol());
  const t24 = "M2.6 6Q12 4.6 21.4 6L13 20.4Q12 21.6 11 20.4Z";
  const s24 = `<g transform="rotate(-7 12 12)">` + p(t24, c) + (small ? inside(t24, `<g transform="scale(.5)">${small()}</g>`) : "") + rimLine(t24, c, 1.5) + p(t24, "none", ol(1.5)) + `</g>`;
  return { s: tilt(-7, s, 24, 25), s24, ...declare(c) };
}

/* =============================== Frames =============================== */

const R = 17.4, CX = 24, CY = 24;
const at = (deg, r = R) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)];
const RING = `M${f(CX - R)} ${CY}a${R} ${R} 0 1 0 ${f(2 * R)} 0a${R} ${R} 0 1 0 ${f(-2 * R)} 0Z`;
const arc = (a0, a1, r = R) => { const [x0, y0] = at(a0, r), [x1, y1] = at(a1, r); return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}`; };
/* A ring of one color, with its light on the upper left. */
const ring = (c, w = 5) => cord(RING, c, w, 2.4) + line(arc(196, 252, R + w / 2 - 1.3), isDark(c) ? rimOf(c) : hi(hi(c)), 1.1);
const around = (n, draw, r = R, from = -90) => Array.from({ length: n }, (_, i) => { const a = from + i * 360 / n, [x, y] = at(a, r); return draw(x, y, a, i); }).join("");
const ring24 = (c, w = 3) => cord("M3.4 12a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0 -17.2 0Z", c, w, 1.3);
const spot24 = (n, draw) => Array.from({ length: n }, (_, i) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return draw(12 + 8.6 * Math.cos(a), 12 + 8.6 * Math.sin(a), i); }).join("");
const leaf = (x, y, a, c, len = 5) => `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">` + p(`M${f(x)} ${f(y)}C${f(x + len * 0.3)} ${f(y - 2.4)} ${f(x + len * 0.8)} ${f(y - 2)} ${f(x + len)} ${f(y)}C${f(x + len * 0.8)} ${f(y + 2)} ${f(x + len * 0.3)} ${f(y + 2.4)} ${f(x)} ${f(y)}Z`, c, ol(1)) + `</g>`;
const FRAMES = {
  "frame-rope": () => { const c = "#C79A57"; return { s: ring(c) + around(30, (x, y, a) => { const [x1, y1] = at(a + 12, R + 2.2), [x0, y0] = at(a, R - 2.2); return line(`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`, lo(c), 0.9); }) + cord("M21.4 40.4L19 44M26.6 40.4L29 44", c, 2.2) + `<ellipse cx="24" cy="40.6" rx="4.6" ry="2.8" fill="${c}" ${ol()}/>`, s24: ring24(c) + circ(12, 20.6, 2, `fill="${c}" ${ol(1.5)}`), c, dy: -1.4 }; },
  "frame-bamboo": () => { const c = "#8FAE52"; return { s: ring(c) + around(7, (x, y, a) => { const [x0, y0] = at(a, R - 2.6), [x1, y1] = at(a, R + 2.6); return line(`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`, EDGE, 1.6); }, R, -75) + leaf(...at(-52, R + 2), -70, "#4F8A3A", 6) + leaf(...at(128, R + 2), 110, "#4F8A3A", 6), s24: ring24(c) + spot24(5, (x, y) => circ(x, y, 0.9, `fill="${EDGE}"`)), c }; },
  "frame-brass": () => { const c = BRASS; return { s: `<defs><linearGradient id="§fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi(hi(c))}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${lo(c)}"/></linearGradient></defs>` + line(RING, EDGE, 8.4) + line(RING, "url(#§fb)", 6) + line(RING, lo(lo(c)), 0.8) + around(8, (x, y) => circ(x, y, 1.1, `fill="${lo(lo(c))}"`), R, -67), s24: ring24(c, 3.4), c }; },
  "frame-woodland": () => { const c = "#7C8A4E", cols = ["#3A5230", "#6E4D2C", "#1B2614"]; return { s: ring(c, 5.6) + around(14, (x, y, a, i) => line(arc(a, a + 12 + (i % 3) * 4, R + (i % 2 ? 1.2 : -1.2)), cols[i % 3], 2.2)), s24: ring24(c) + spot24(6, (x, y, i) => circ(x, y, 1.1, `fill="${cols[i % 3]}"`)), c }; },
  "frame-patriot": () => { const c = "#F1E6C8"; return { s: ring(c, 5.4) + around(9, (x, y, a) => line(arc(a, a + 14), "#C8372D", 5), R, -30).split("</g>").join("") + line(arc(200, 340), "#26375F", 5.4) + around(5, (x, y) => p(star(x, y, 2), WHITE), R, -150).replace(/§/g, "§") , s24: ring24(c) + cord("M5 7.4A8.6 8.6 0 0 1 19 7.4", "#26375F", 3, 1.3) + cord("M6 18.4A8.6 8.6 0 0 0 18 18.4", "#C8372D", 3, 1.3), c }; },
  "frame-spooky": () => { const c = "#4A3460"; return { s: ring(c, 5.4) + line("M31 9L41.6 6.4M33 12.6L42 13M36 5.6L38.6 14.6M39.4 4.6L41 14", "#E9DDBF", 0.9) + form("M5 9.6L10.6 7.6L9.6 13.4L13.6 11.6L12 17.6Z", c, 1.6) + circ(...at(60), 2.2, `fill="#E08A2A" ${ol(1.1)}`) + circ(...at(120), 2.2, `fill="#E08A2A" ${ol(1.1)}`), s24: ring24(c) + circ(17.6, 5.6, 2.2, `fill="#E08A2A" ${ol(1)}`), c }; },
  "frame-lights": () => { const c = "#2E7A3C", cols = ["#D8402F", "#F4C542", "#3F7FCF", "#58B368", "#E08A2A"]; return { s: cord(RING, c, 2, 2.2) + around(12, (x, y, a, i) => `<g transform="rotate(${f(a + 90)} ${f(x)} ${f(y)})">` + rect(x - 1.1, y - 3.6, 2.2, 2.2, 0.4, `fill="${STEEL}" ${ol(0.9)}`) + p(`M${f(x)} ${f(y - 2)}C${f(x + 2.6)} ${f(y)} ${f(x + 2.2)} ${f(y + 3.4)} ${f(x)} ${f(y + 4)}C${f(x - 2.2)} ${f(y + 3.4)} ${f(x - 2.6)} ${f(y)} ${f(x)} ${f(y - 2)}Z`, cols[i % 5], ol(1.1)) + `</g>`, R + 0.6, -75), s24: ring24(c, 1.4) + spot24(6, (x, y, i) => circ(x, y, 2.5, `fill="${cols[i % 5]}" ${ol(1)}`)), c: "#F4C542" }; },
  "frame-gold": () => { const c = "#E2B93C", sp = (x, y, r) => p(`M${f(x)} ${f(y - r)}L${f(x + r * 0.3)} ${f(y - r * 0.3)}L${f(x + r)} ${f(y)}L${f(x + r * 0.3)} ${f(y + r * 0.3)}L${f(x)} ${f(y + r)}L${f(x - r * 0.3)} ${f(y + r * 0.3)}L${f(x - r)} ${f(y)}L${f(x - r * 0.3)} ${f(y - r * 0.3)}Z`, "#FFF6DC", ol(1.1)); return { s: ring(c, 5.6) + line(RING, lo(c), 0.8) + sp(...at(-48, R + 1), 4.4) + sp(...at(150, R), 3.4) + sp(...at(74, R + 1), 2.8), s24: ring24(c, 3.2) + sp(18, 5.4, 3), c }; },
  "frame-marigold": () => { const c = "#2E7A3C", fl = (x, y, r = 3.6) => circ(x, y, r, `fill="#E89A2A" ${ol(1.2)}`) + circ(x, y, r * 0.42, `fill="#B5661C"`); return { s: cord(RING, c, 3, 2.2) + around(8, (x, y, a) => leaf(x, y, a + 90, "#4F8A3A", 5), R, -67) + around(8, (x, y) => fl(x, y)), s24: ring24(c, 1.6) + spot24(5, (x, y) => circ(x, y, 2.4, `fill="#E89A2A" ${ol(1)}`)), c: "#E89A2A" }; },
  "frame-leaves": () => { const c = "#8C4A22", cols = ["#B83A26", "#D2691E", "#E3A72F", "#8C4A22"]; return { s: cord(RING, c, 2.4, 2.2) + around(10, (x, y, a, i) => leaf(x, y, a + (i % 2 ? 60 : 120), cols[i % 4], 6.4)), s24: ring24(c, 1.6) + spot24(5, (x, y, i) => circ(x, y, 2.2, `fill="${cols[i % 3]}" ${ol(1)}`)), c: "#D2691E" }; },
  "frame-birthday": () => { const c = "#F7EEDC", cols = ["#EE8FB0", "#7CC4EE", "#F7D14A", "#58B368"]; return { s: ring(c, 5.6) + around(18, (x, y, a, i) => { const [x1, y1] = at(a + 5, R + (i % 2 ? 1.4 : -1.4)); return line(`M${f(x)} ${f(y)}L${f(x1)} ${f(y1)}`, cols[i % 4], 1.6); }), s24: ring24(c) + spot24(6, (x, y, i) => circ(x, y, 1, `fill="${cols[i % 4]}"`)), c }; },
  "frame-contour": () => { const c = "#E3CFA2", ink = "#8A6034"; return { s: ring(c, 5.8) + around(4, (x, y, a) => `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">` + line(`M${f(x - 2)} ${f(y - 3)}C${f(x + 2)} ${f(y - 2)} ${f(x + 2)} ${f(y + 2)} ${f(x - 2)} ${f(y + 3)}M${f(x - 0.6)} ${f(y - 1.2)}C${f(x + 0.6)} ${f(y - 0.6)} ${f(x + 0.6)} ${f(y + 0.6)} ${f(x - 0.6)} ${f(y + 1.2)}`, ink, 0.9) + `</g>`, R, -40) + line(arc(20, 100, R + 1.4) + arc(200, 280, R - 1.4), ink, 0.8), s24: ring24(c) + line("M6 8A8 8 0 0 1 10 4.6", ink, 0.9), c }; },
  "frame-ribbon": () => { const c = "#2A2A30", sp = (x, y) => circ(x, y, 4.4, `fill="${STEEL}" ${ol(1.4)}`) + circ(x, y, 2, `fill="${c}"`) + circ(x, y, 0.8, `fill="${hi(STEEL)}"`); return { s: ring(c, 5.2) + line(arc(-150, 150, R + 0.2), "#C8372D", 1.4) + sp(...at(118)) + sp(...at(62)), s24: ring24(c, 3.6) + line("M5.4 7.6A8.6 8.6 0 0 1 18.6 7.6", "#E0584A", 1.4) + circ(8, 19.6, 2.8, `fill="${hi(STEEL)}" ${ol(1)}`) + circ(16, 19.6, 2.8, `fill="${hi(STEEL)}" ${ol(1)}`), c }; },
  "frame-keys": () => { const c = "#8FA3B8", cols = ["#EDE6D2", "#EDE6D2", "#C8372D", "#EDE6D2", "#E2B227"]; return { s: ring(c, 5.4) + around(14, (x, y, a, i) => `<g transform="rotate(${f(a + 90)} ${f(x)} ${f(y)})">` + rect(x - 2.3, y - 2.3, 4.6, 4.6, 1, `fill="${cols[i % 5]}" ${ol(0.9)}`) + `</g>`), s24: ring24(c) + spot24(6, (x, y, i) => rect(x - 1.4, y - 1.4, 2.8, 2.8, 0.5, `fill="${cols[i % 5]}"`)), c }; },
  "frame-laurel": () => { const c = "#C9A227", side = (m) => Array.from({ length: 7 }, (_, i) => { const a = 90 + m * (22 + i * 21), [x, y] = at(a, R); return leaf(x, y, a + m * 60 - 90 + (m < 0 ? 180 : 0), i % 2 ? c : hi(c), 5); }).join(""); return { s: cord(arc(112, 248), lo(c), 1.6, 2) + cord(arc(-68, 68), lo(c), 1.6, 2) + side(1) + side(-1) + form("M20.6 39.4L24 41.4L27.4 39.4L28.4 44L24 42.6L19.6 44Z", "#C8372D", 1.6), s24: cord("M9 20A8.6 8.6 0 0 1 7 5.4", c, 2.4, 1.3) + cord("M15 20A8.6 8.6 0 0 0 17 5.4", c, 2.4, 1.3) + circ(12, 20.4, 1.8, `fill="#C8372D" ${ol(1)}`), c }; },
  "frame-flare": () => { const c = "#D8402F"; const [hx, hy] = at(-40); return { s: cord(arc(-30, 250), c, 4.4, 2.4) + line(arc(20, 240, R), "#F4C542", 1.4) + circ(hx, hy, 5, `fill="#F4C542" ${ol()}`) + circ(hx, hy, 2.2, `fill="#FFF6DC"`) + cord(`M${f(hx + 4.6)} ${f(hy - 4.6)}l1.4 -1.4M${f(hx - 0.6)} ${f(hy - 6.4)}v-1.8`, "#F4C542", 1.2), s24: cord("M17.6 5.6A8.6 8.6 0 1 1 5 7", c, 2.6, 1.3) + circ(18, 5.4, 3, `fill="#F4C542" ${ol(1.2)}`), c }; },
};

/* =============================== Colors =============================== */

/* A color (art/depot/draw.mjs, COLORS; scripts/check-dye.mjs holds the
   two lists together): a bottle of dye, corked. It is wide and squat, so
   that most of it is the color; the dye stands up into its shoulder; and
   a rim of light runs inside the outline in every color, so that the
   bottle holds on a dark ground at the row's size. */
export const DYE = {
  "color-brick": "#BB6158", "color-moss": "#61611A", "color-fern": "#708F14", "color-clover": "#17A117",
  "color-denim": "#38618A", "color-cobalt": "#2050DF", "color-violet": "#7529E0", "color-lilac": "#A77CB6",
  "color-magenta": "#DF20DF", "color-mulberry": "#913B8A", "color-wine": "#894D66", "color-cherry": "#E02957",
};
function bottle(c) {
  const glass = mix(c, WHITE, 0.72), rim = rimOf(c);
  const body = "M7 24q0 -7 8 -7h4v-5h10v5h4q8 0 8 7v14q0 4 -4 4h-26q-4 0 -4 -4Z";
  const dye = "M7 24q0 -4.6 5.6 -5.2h22.8q5.6 .6 5.6 5.2v14q0 4 -4 4h-26q-4 0 -4 -4Z";
  const cork = "M19.4 5h9.2l-1 7h-7.2Z";
  const s = tilt(5,
    p(body, glass) + inside(body, p(dye, c) + p("M29 17h14v27h-14Z", lo(c)) + p("M29 9h10v9h-10Z", mix(glass, DARK, 0.12)) + line(body, rim, 3.8))
    + line("M12.6 18.8h22.8", EDGE, INNER) + p(body, "none", ol(2)) + p(cork, WOOD, ol(2))
    + line("M12 25v11", hi(hi(c)), 1.8) + line("M21.6 13.4v2.6", WHITE, 1.2));
  const s24 = `<g transform="rotate(5 12 12)">` + p("M3.5 12q0 -3.5 4 -3.5h2v-2.5h5v2.5h2q4 0 4 3.5v7q0 2 -2 2h-13q-2 0 -2 -2Z", c, ol(1.5))
    + line("M4.9 12.2q0 -2.3 2.7 -2.3h8.8q2.7 0 2.7 2.3v6.4q0 .9 -.9 .9h-12.4q-.9 0 -.9 -.9Z", rim, 2)
    + p("M9.7 2.6h4.6l-.5 3.4h-3.6Z", WOOD, ol(1.5)) + `</g>`;
  return { s, s24, body: c, rim };
}

/* The portrait of a flag, a look, a bandana, a frame or a color, by its id. */
const DRAW = {
  ...CAMP, ...LOOKS,
  ...Object.fromEntries(Object.entries(DYE).map(([id, c]) => [id, () => bottle(c)])),
  ...Object.fromEntries(Object.keys(FABRIC).map((id) => [id, () => bandana(id)])),
  ...Object.fromEntries(Object.entries(FRAMES).map(([id, draw]) => [id, () => { const r = draw(); return { s: r.dy ? move(r.s, 0, r.dy) : r.s, s24: r.s24, ...declare(r.c) }; }])),
};
export const PICTURE_IDS = Object.keys(DRAW);
export const portrait = (id) => (DRAW[id] ? DRAW[id]() : null);
export { svgOf } from "./kit.mjs";
