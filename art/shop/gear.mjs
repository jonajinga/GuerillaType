/* The gear's portraits (plans/shop-items.md, release B): hats, glasses,
   neck gear and back gear, each drawn alone as the thing it is. The worn
   drawing stays on the picture; this is what a card shows. Each is drawn
   by hand from the kit, and things that come in colors share one drawing. */
import { EDGE, f, hi, lo, rimOf, rimLine, inside, isDark, ol, p, line, circ, rect, tilt, box, form, cord, star, declare, mix, BRASS, STEEL, WOOD, LEATHER, SAND, CREAM } from "./kit.mjs";

const DARK = "#1A0E06", WHITE = "#FFFFFF";
const OLIVE = "#68763F", KHAKI = "#B9A06A", RED = "#C8372D", TEAL = "#1F8585", NAVY = "#26375F", GREEN = "#3E8E4F";
/* A form with its shade on the lower right and its light on the upper left. */
const toned = (d, c, shade, light, w = 2) => p(d, c) + (shade ? p(shade, lo(c)) : "") + (light ? line(light, isDark(c) ? rimOf(c) : hi(hi(c)), 1.1) : "") + rimLine(d, c, w) + p(d, "none", ol(w));
const move = (s, x, y) => `<g transform="translate(${x} ${y})">${s}</g>`;

/* ================================ Head ================================ */

/* A beret. The red one keeps its red and its gold star. */
function beret(body, pin) {
  const dome = "M6.5 30C3.5 19 14 9.5 27 10C39.5 10.5 46.5 19 43.5 27.5C42.5 30.5 39 31.6 35 31.5L10 33C8 33 7 32 6.5 30Z";
  const band = "M9 31.4L35.4 30C36.4 31.6 36.6 33.6 35.8 35.2L9.8 36.8C8.6 35.2 8.4 33 9 31.4Z";
  let s = line("M27.5 10L29 6.6", EDGE, 2.6)
    + toned(dome, body, "M43.5 27.5C42.5 30.5 39 31.6 35 31.5L19 32.4C29 30.5 38 26 40.5 16.5C43.6 19.6 44.8 23.8 43.5 27.5Z", "M10.5 23C12.5 16.5 18.5 13 25.5 12.8")
    + form(band, lo(lo(body)));
  s += pin === "star" ? p(star(17.5, 23.5, 5.2), "#E2B227", ol(1.2)) + p(star(17.5, 23.5, 2.2), mix("#E2B227", WHITE, 0.45))
    : circ(17.5, 24, 2.6, `fill="${BRASS}" ${ol(1.2)}`) + circ(16.8, 23.3, 0.9, `fill="${hi(BRASS)}"`);
  const s24 = `<g transform="rotate(-6 12 11)">` + form("M3 15C1.6 9 7.5 4.6 13.6 5C19.8 5.4 23.2 9.6 21.6 13.6C21 15 19.4 15.6 17.6 15.6L5 16.4C3.8 16.4 3.2 16 3 15Z", body, 1.5)
    + p("M4.6 15.4L17.8 14.6L18 17.4L5 18.2Z", isDark(body) ? rimOf(body) : lo(lo(body)), ol(1.2)) + (pin === "star" ? p(star(8.8, 11.4, 3), "#E2B227") : circ(8.8, 11.2, 2.2, `fill="${BRASS}"`)) + `</g>`;
  return { s: move(tilt(-6, s, 24, 22), -0.6, 1.4), s24, ...declare(body) };
}

/* A hat with a crown and a brim all round: the boonie, the jungle hat, the straw hat. */
function brimmed(c, bandC, { crown = "soft", strap = false } = {}) {
  const brim = "M3.4 31.6C4 27.4 12 25.2 24 25.2C36 25.2 44 27.4 44.6 31.6C45 35.4 36 37.6 24 37.6C12 37.6 3 35.4 3.4 31.6Z";
  const top = crown === "flat" ? "M12.4 29L13.6 16.6Q13.8 14.4 16.4 14.2L31.6 14.2Q34.2 14.4 34.4 16.6L35.6 29C31 31.6 17 31.6 12.4 29Z"
    : crown === "dome" ? "M11.4 29C11 18 16 11.4 24 11.4C32 11.4 37 18 36.6 29C32 31.8 16 31.8 11.4 29Z"
    : "M12 29C11 21 13 14.6 17.6 13.6C21.6 12.8 26.6 13.2 30.4 13.6C35 14.6 37 21 36 29C31.4 31.6 16.6 31.6 12 29Z";
  let s = toned(brim, c, "M44.6 31.6C45 35.4 36 37.6 24 37.6C18 37.6 12.6 37 8.8 36C20 36.4 36 34 44 29.6C44.4 30.2 44.6 30.8 44.6 31.6Z", "M6.4 30.4C9 28 15.4 26.8 22 26.6")
    + toned(top, c, crown === "dome" ? "M30 13.4C35 16.4 37 22 36.6 29C34.6 30.2 31.6 31 28.4 31.2C32.4 26 33 19 30 13.4Z" : "M30.4 13.6C35 14.6 37 21 36 29C34.2 30 31.6 30.8 28.6 31.2C32 25.6 32.6 19 30.4 13.6Z", "M14.6 22C15 18.6 16.6 16 19.4 15.4")
    + form("M12.2 25.4C16.6 27.8 31.4 27.8 35.8 25.4L36 29C31.4 31.6 16.6 31.6 12 29Z", bandC, 1.4);
  if (strap) s += cord("M13 34.6C14 41 20 44 24 44C28 44 34 41 35 34.6", LEATHER, 1.4) + circ(24, 44, 1.5, `fill="${BRASS}" ${ol(1)}`);
  const s24 = form("M1.8 15.6C2.2 13 6.6 12.2 12 12.2C17.4 12.2 21.8 13 22.2 15.6C22.4 18 17.6 19 12 19C6.4 19 1.6 18 1.8 15.6Z", c, 1.5) + form("M6 14.6C5.6 9 8 5.6 12 5.6C16 5.6 18.4 9 18 14.6C15.6 16 8.4 16 6 14.6Z", c, 1.5) + line("M6.6 13.4C9 14.6 15 14.6 17.4 13.4", bandC, 1.6);
  return { s: tilt(-6, s, 24, 26), s24, ...declare(c) };
}

function fieldCap() {
  const c = "#5F6B3A";
  const crown = "M8 30C6.6 19 13.6 11 23.6 11C33 11 38.6 17.6 38.4 28.6Z", bill = "M30 27.4C37 27 43.6 28.6 45.4 32C46 33.6 44.6 34.6 42.6 34.4C37 33.6 31 33 25 33.4Z";
  const s = toned(bill, lo(c), "", "") + toned(crown, c, "M29 12.2C35.4 14.6 38.6 20.4 38.4 28.6L24 29.4C30 25.6 32 18.6 29 12.2Z", "M10.6 24C11.4 18.6 15 14.6 20 13.4")
    + line("M23.6 11.4C22.6 17 22.8 23.6 24 29.4", lo(lo(c)), 1.1) + form("M7.6 29.6L38.6 27.8L38.8 31.4L8.6 33.4Z", lo(lo(c)), 1.4) + circ(23.6, 11, 1.5, `fill="${lo(c)}" ${ol(1)}`);
  const s24 = form("M15 13.6C19 13.4 22.4 14.4 22.8 16.2C23 17 22.2 17.4 21.2 17.2L13 16.6Z", lo(c), 1.5) + form("M3.6 16C3 9.6 7 5.6 12 5.6C16.8 5.6 19.6 9 19.4 14.6Z", c, 1.5) + line("M4.6 16.4L19 15", rimOf(c), 1.2);
  return { s: move(tilt(-5, s, 24, 24), -1.6, 0), s24, ...declare(c) };
}

/* Headphones and the field headset: a band over two cups, or one cup and a microphone. */
function phones(c, mic) {
  const band = "M9.6 30C8.6 15 15 6.6 24 6.6C33 6.6 39.4 15 38.4 30";
  let s = cord(band, c, 3.4) + (isDark(c) ? "" : line("M13 16C15 11.6 19 9 23 8.6", hi(hi(c)), 1))
    + form(box(4.4, 26, 9.6, 16.4, 4), c) + form(box(34, 26, 9.6, 16.4, 4), c)
    + rect(6.4, 29, 5.6, 10.4, 2.6, `fill="${STEEL}" stroke="${lo(lo(c))}" stroke-width="1"`) + (mic ? "" : rect(36, 29, 5.6, 10.4, 2.6, `fill="${STEEL}" stroke="${lo(lo(c))}" stroke-width="1"`))
    + line("M7.8 31V37", hi(STEEL), 1);
  if (mic) s = cord(band.replace("C33 6.6 39.4 15 38.4 30", "C32 6.6 37.6 12 38.4 21"), c, 3.4) + form(box(34.6, 19, 7.6, 6.4, 2), lo(c))
    + form(box(4.4, 24, 10.6, 17.6, 4.4), c) + rect(6.6, 27.2, 6.2, 11.2, 2.8, `fill="${STEEL}" stroke="${lo(lo(c))}" stroke-width="1"`) + line("M8.2 29.4V36", hi(STEEL), 1)
    + cord("M10 41.4C12 46 22 46.6 29.6 42.6", "#3A3D42", 1.6) + form(box(28.6, 39, 8.4, 5.6, 2.8), "#3A3D42") + line("M31 40.8H34.6", rimOf("#3A3D42"), 0.9);
  const s24 = cord("M5 15C4.6 7.6 8 3.6 12 3.6C16 3.6 19.4 7.6 19 15", c, 2, 1.2) + form(box(2, 13, 5.4, 8.4, 2.2), c, 1.5) + (mic ? cord("M5 21C7 23.4 12 23 15.6 21", c, 1.2, 1.2) + circ(16.4, 20.6, 1.9, `fill="${STEEL}" ${ol(1.2)}`) : form(box(16.6, 13, 5.4, 8.4, 2.2), c, 1.5));
  return { s: mic ? move(s, 0, -1.4) : s, s24, ...declare(c) };
}

function pumpkin() {
  const c = "#E07B28";
  const body = "M5 28C4 19 10 13.4 17 13.6C19.6 12.6 28.4 12.6 31 13.6C38 13.4 44 19 43 28C42 36.6 35.6 41 31 40.6C28 41.6 20 41.6 17 40.6C12.4 41 6 36.6 5 28Z";
  const s = form("M21.6 13.6C21.4 10 22.6 7.6 26 6L28 8.6C26.2 9.8 26 11.6 26.4 13.6Z", GREEN, 1.6)
    + toned(body, c, "M31 13.6C38 13.4 44 19 43 28C42 36.6 35.6 41 31 40.6C28.6 41.4 25 41.6 22 41.4C32 38 37.6 26 31 13.6Z", "M8.6 24C9.4 19.6 12.6 16.6 16.6 16")
    + line("M17 14C13.6 21 13.6 33 17 40.4M31 14C34.4 21 34.4 33 31 40.4", lo(lo(c)), 1.1)
    + p("M12.6 21.6L18.6 23.6L14.6 27.4ZM29.4 23.6L35.4 21.6L33.4 27.4ZM22 26.4L24 23.4L26 26.4ZM12.4 30.6L15.6 32.4L18.4 30.6L21.6 33L24 31L26.4 33L29.6 30.6L32.4 32.4L35.6 30.6C34 36 28.6 37.4 24 37.4C19.4 37.4 14 36 12.4 30.6Z", "#3A1C08");
  const s24 = form("M2.6 14C2.2 8.6 6.4 6 12 6C17.6 6 21.8 8.6 21.4 14C21 19 17 21.4 12 21.4C7 21.4 3 19 2.6 14Z", c, 1.5) + form("M10.8 6.4C10.8 4.4 11.6 3 13.4 2.2L14.4 3.8C13.6 4.6 13.4 5.4 13.6 6.4Z", GREEN, 1.2) + p("M6.6 11L9.6 12.2L7.6 14ZM14.4 12.2L17.4 11L16.4 14ZM6.6 15.6L12 17L17.4 15.6C16.6 18.4 14.4 19 12 19C9.6 19 7.4 18.4 6.6 15.6Z", "#3A1C08");
  return { s, s24, ...declare(c) };
}

function beanie() {
  const c = RED, cuff = "#F3EEE2";
  const dome = "M9 30C8 17.6 14.6 10 24 10C33.4 10 40 17.6 39 30Z";
  let s = circ(24, 8, 4.4, `fill="${cuff}" ${ol()}`) + circ(22.8, 6.8, 1.3, `fill="${WHITE}"`)
    + toned(dome, c, "M30 11.6C36.6 14.6 40 21.6 39 30H26C31.6 25 33 17.6 30 11.6Z", "M11.6 24C12.2 18.6 15.4 14.6 20 13")
    + line("M16.6 12.4C14.6 18 14.6 24 15.6 30M24 10.4V30M31.4 12.4C33.4 18 33.4 24 32.4 30", lo(c), 1.1)
    + form(box(5.6, 29, 36.8, 9.6, 3.6), cuff) + p("M33 29H38.8Q42.4 29 42.4 32.6V35Q42.4 38.6 38.8 38.6H28C32 36.6 33.6 33 33 29Z", mix(cuff, DARK, 0.14));
  for (let i = 0; i < 8; i++) s += line(`M${f(9.6 + i * 4.2)} 31.2V36.4`, mix(cuff, DARK, 0.22), 1);
  const s24 = circ(12, 4.4, 2.4, `fill="${cuff}" ${ol(1.2)}`) + form("M4.6 15.6C4 9 7.4 5.4 12 5.4C16.6 5.4 20 9 19.4 15.6Z", c, 1.5) + form(box(2.8, 14.6, 18.4, 5.4, 2), cuff, 1.5);
  return { s, s24, ...declare(c) };
}

function partyHat() {
  const c = "#3F7FCF", stripe = "#F4C542";
  const cone = "M24 6.6L38.6 38C34 41.6 14 41.6 9.4 38Z";
  const s = toned(cone, c, "M24 6.6L38.6 38C36 40 31 41 26 41.2Z", "")
    + p("M20.2 14.8L27.6 14.4L29.6 18.6L18.2 19.2ZM15.6 24.6L32.6 25L34.6 29.4L13.6 29ZM11 34.6L37 35L38.6 38C34 41.6 14 41.6 9.4 38Z", stripe) + p("M27.6 14.4L29.6 18.6L26 18.8ZM32.6 25L34.6 29.4L27 29.2ZM37 35L38.6 38C36 40 31 41 26.6 41.2L27 34.8Z", lo(stripe))
    + line("M21.4 14L14 31", hi(hi(c)), 1.1) + p(cone, "none", ol())
    + p(star(24, 6.4, 5.4, 3.4), RED, ol(1.4));
  const s24 = form("M12 3.6L19.4 19C17 21 7 21 4.6 19Z", c, 1.5) + p("M9.4 9.6L14.6 9.6L16 12.6H8ZM6 16.4H18L19.4 19C17 21 7 21 4.6 19Z", stripe) + circ(12, 3.4, 2.2, `fill="${RED}" ${ol(1.2)}`);
  return { s: move(s, 0, 1.8), s24, ...declare(c) };
}

function helmet() {
  const c = "#5F6B3A", leaf = "#4F8A3A";
  const dome = "M5 31C3.6 18.6 12 10 24 10C36 10 44.4 18.6 43 31C42.8 33.4 41 34.2 39 34L9 34C7 34.2 5.2 33.4 5 31Z";
  let s = toned(dome, c, "M31 11.6C39.6 15 44 22.4 43 31C42.8 33.4 41 34.2 39 34H26C33.6 29 35.6 19.6 31 11.6Z", "M8 26C8.6 19.6 12.6 15 18 13.2");
  s += line("M9 20L39 20M6 27H42M15 12.6L11 33.6M24 10.4V34M33 12.6L37 33.6", lo(lo(c)), 0.9)
    + form("M4.6 33C12 36.4 36 36.4 43.4 33L44 36.4C36 40.6 12 40.6 4 36.4Z", lo(c))
    + form("M14 17C13 11 15 7 19.6 5.4C22 10 20.6 14.6 14 17Z", leaf, 1.4) + line("M14.6 16.4L19 6.6", hi(leaf), 0.9)
    + form("M29 19C28 13 31 8.6 36.6 7.6C38 12.6 35.6 17.4 29 19Z", leaf, 1.4) + line("M29.6 18.4L36 8.6", hi(leaf), 0.9)
    + form("M21 26C19 21.6 20.6 17.4 25 15.4C28 19.4 27 23.6 21 26Z", lo(leaf), 1.4);
  const s24 = form("M2.6 15.6C2 9.4 6.2 5.6 12 5.6C17.8 5.6 22 9.4 21.4 15.6C21.2 17.4 19.6 17.6 18 17.6H6C4.4 17.6 2.8 17.4 2.6 15.6Z", c, 1.5) + form("M7.4 9.6C7 6.4 8.2 4 10.8 3C12 5.6 11 8.4 7.4 9.6Z", leaf, 1.2) + form("M14.4 10.6C14 7.4 15.6 5 18.6 4.4C19.4 7.2 18 9.6 14.4 10.6Z", leaf, 1.2);
  return { s, s24, ...declare(c) };
}

function goggles() {
  const c = "#3A3D42", glass = "#5FA7A0";
  const lens = (x) => form(box(x, 15.6, 17, 14.8, 5.6), c) + rect(x + 2.4, 18, 12.2, 10, 3.6, `fill="${glass}" stroke="${STEEL}" stroke-width="1.4"`) + p(`M${x + 4.6} 20.6L${x + 8.6} 19.6L${x + 6.4} 25L${x + 4.4} 25.6Z`, WHITE, `opacity=".6"`);
  const s = cord("M6 23C4.4 25.6 4.2 30.6 6 34C12 40.6 36 40.6 42 34C43.8 30.6 43.6 25.6 42 23", "#565A61", 3) + form(box(20.6, 20, 6.8, 5, 1.6), lo(c), 1.4) + lens(4.6) + lens(26.4);
  const s24 = cord("M3 12C2 14 2.4 16.6 4 18C8 20.6 16 20.6 20 18C21.6 16.6 22 14 21 12", "#565A61", 1.6, 1.2) + form(box(2.4, 7.6, 8.6, 7.6, 2.8), glass, 1.5) + form(box(13, 7.6, 8.6, 7.6, 2.8), glass, 1.5);
  return { s: tilt(-4, s, 24, 26), s24, ...declare(c) };
}

function eyeshade() {
  const c = "#2E8A57", band = "#3A3D42";
  const visor = "M7 24.6C13 21.6 35 21.6 41 24.6C45 28.6 46 33 44.6 36C36 31.6 12 31.6 3.4 36C2 33 3 28.6 7 24.6Z";
  const s = cord("M8.6 24C8 13 15 7.6 24 7.6C33 7.6 40 13 39.4 24", band, 3)
    + toned(visor, c, "M41 24.6C45 28.6 46 33 44.6 36C39 33.2 31 32.2 24 32.6C32 30.6 38.6 27.6 41 24.6Z", "M8.6 26.4C13 24.6 19 23.8 24 23.8")
    + line("M5.6 33.6C13 30 35 30 42.4 33.6", lo(lo(c)), 1);
  const s24 = cord("M4.6 12C4.4 6.6 7.6 4 12 4C16.4 4 19.6 6.6 19.4 12", band, 1.6, 1.2) + form("M3.6 12.4C6.6 10.8 17.4 10.8 20.4 12.4C22.4 14.4 22.8 16.6 22.2 18C18 15.8 6 15.8 1.8 18C1.2 16.6 1.6 14.4 3.6 12.4Z", c, 1.5);
  return { s, s24, ...declare(c) };
}

function antlers() {
  const c = "#8A5A2B", band = "#3A3D42";
  const horn = (m) => form(`M${24 + m * 8} 27C${24 + m * 7.4} 22 ${24 + m * 9} 18 ${24 + m * 11.6} 15.6L${24 + m * 9.6} 10L${24 + m * 12.6} 9.4L${24 + m * 14} 14.4C${24 + m * 15} 13.6 ${24 + m * 16} 13 ${24 + m * 17.6} 12.6L${24 + m * 17.6} 6.6L${24 + m * 20.6} 7L${24 + m * 20.2} 14C${24 + m * 17.4} 15.6 ${24 + m * 14.4} 18.6 ${24 + m * 12.6} 22.6L${24 + m * 12} 27Z`, c) + line(`M${24 + m * 10.6} 24C${24 + m * 10.8} 21.6 ${24 + m * 11.8} 19.4 ${24 + m * 13.4} 17.6`, m < 0 ? hi(hi(c)) : lo(c), 1);
  const s = cord("M5.4 41.6C4 30 11 23.6 24 23.6C37 23.6 44 30 42.6 41.6", band, 3.2) + horn(-1) + horn(1);
  const h24 = (m) => form(`M${12 + m * 3.6} 13.6C${12 + m * 3.6} 10.6 ${12 + m * 5} 8.6 ${12 + m * 6.4} 7.6L${12 + m * 5.6} 3.6L${12 + m * 7.6} 3.4L${12 + m * 8.2} 6.4L${12 + m * 9.6} 3L${12 + m * 11.2} 3.6L${12 + m * 9.6} 8.4C${12 + m * 7.6} 9.6 ${12 + m * 6.6} 11.4 ${12 + m * 6.4} 13.6Z`, hi(hi(c)), 1.5);
  const s24 = cord("M3.4 20.6C2.8 15.4 6 12.6 12 12.6C18 12.6 21.2 15.4 20.6 20.6", "#8A929A", 2.8, 1) + h24(-1) + h24(1);
  return { s, s24, ...declare(c) };
}

const HEAD = {
  "head-boonie": () => brimmed("#98A257", "#7C8650"),
  "head-cap": fieldCap,
  "head-headphones": () => phones("#3A3D42", false),
  "head-headset": () => phones("#68763F", true),
  "head-pumpkin": pumpkin,
  "head-beanie": beanie,
  "head-party": partyHat,
  "head-jungle": () => brimmed(KHAKI, "#8A6A3A", { crown: "dome", strap: true }),
  "head-helmet": helmet,
  "head-goggles": goggles,
  "head-eyeshade": eyeshade,
  "head-straw": () => brimmed("#E0BE6A", "#3A3226", { crown: "flat" }),
  "head-antlers": antlers,
  "head-beret-owner": () => beret("#B8282E", "star"),
  "head-beret-olive": () => beret("#5F6B3A", "disc"),
  "head-beret-navy": () => beret(NAVY, "disc"),
  "head-beret-sand": () => beret("#C9B67A", "disc"),
};

/* ================================ Face ================================ */

/* A pair of glasses: two lenses of a shape, a bridge and the arms' ends. */
function glasses(frame, lensD, glassC, { glint = true, wire = 1.5 } = {}) {
  const [L, R] = lensD;
  let s = cord("M5.4 19C3.8 18.6 3.2 20.4 3.6 23.4", frame, 1.4) + cord("M42.6 19C44.2 18.6 44.8 20.4 44.4 23.4", frame, 1.4);
  for (const d of [L, R]) s += p(d, glassC) + line(d, EDGE, wire + 2.1) + line(d, frame, wire);
  s += cord("M19.6 19.6Q24 16.6 28.4 19.6", frame, 1.4);
  if (glint) s += p("M8.6 20.6L12 19.4L10 25L8.2 25.6ZM30.6 20.6L34 19.4L32 25L30.2 25.6Z", WHITE, `opacity=".55"`);
  return s;
}
function aviators() {
  const L = "M5 19C5 16 8 15 13 15C18 15 21 16.5 21 20C21 26 17 31 12.5 31C8 31 5 25 5 19Z", R = "M43 19C43 16 40 15 35 15C30 15 27 16.5 27 20C27 26 31 31 35.5 31C40 31 43 25 43 19Z";
  const s = `<defs><linearGradient id="§av" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C3532"/><stop offset="1" stop-color="#5C9486"/></linearGradient></defs>` + glasses(BRASS, [L, R], "url(#§av)") + cord("M21 21.4Q24 19.8 27 21.4", BRASS, 1.2);
  const s24 = form("M2 9.6C2 8 4 7.4 6.6 7.4C9.4 7.4 10.8 8.4 10.8 10.2C10.8 13.4 8.6 16 6.4 16C4 16 2 13 2 9.6Z", "#3F6E66", 1.5) + form("M22 9.6C22 8 20 7.4 17.4 7.4C14.6 7.4 13.2 8.4 13.2 10.2C13.2 13.4 15.4 16 17.6 16C20 16 22 13 22 9.6Z", "#3F6E66", 1.5) + line("M10.4 9.4Q12 8.2 13.6 9.4", BRASS, 1.2);
  return { s: tilt(-5, s, 24, 23), s24, ...declare(BRASS) };
}
const ring = (cx, cy, r) => `M${f(cx - r)} ${cy}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
function roundGlasses() {
  const c = STEEL, glass = "#D6E6EA";
  const s = glasses(c, [ring(13, 23, 8), ring(35, 23, 8)], glass, { wire: 1.8 });
  const s24 = form(ring(6.6, 12, 4.4), glass, 1.5) + form(ring(17.4, 12, 4.4), glass, 1.5) + line("M11 11.4Q12 10.6 13 11.4", EDGE, 1.2);
  return { s: tilt(-5, s, 24, 23), s24, ...declare(glass) };
}
function halfmoon() {
  const c = "#C9A227", glass = "#E4EEF0";
  const L = "M5 20H21C21 26.6 17.6 30 13 30C8.4 30 5 26.6 5 20Z", R = "M27 20H43C43 26.6 39.6 30 35 30C30.4 30 27 26.6 27 20Z";
  const s = glasses(c, [L, R], glass, { glint: false }) + line("M8 22.6H13M30 22.6H35", WHITE, 1.1);
  const s24 = form("M2 9.6H10.6C10.6 13.6 8.8 15.6 6.4 15.6C3.8 15.6 2 13.6 2 9.6Z", glass, 1.5) + form("M13.4 9.6H22C22 13.6 20.2 15.6 17.6 15.6C15.2 15.6 13.4 13.6 13.4 9.6Z", glass, 1.5) + line("M10.6 10.4H13.4", c, 1.3);
  return { s: tilt(-5, s, 24, 23), s24, ...declare(c) };
}
function heartGlasses() {
  const c = "#D8405E", glass = "#F29BB0";
  const heart = (cx) => `M${cx} 31.4C${cx - 6} 27.6 ${cx - 9} 24 ${cx - 9} 20.4C${cx - 9} 17 ${cx - 6.4} 15 ${cx - 3.6} 15.6C${cx - 2} 16 ${cx - 0.8} 17 ${cx} 18.6C${cx + 0.8} 17 ${cx + 2} 16 ${cx + 3.6} 15.6C${cx + 6.4} 15 ${cx + 9} 17 ${cx + 9} 20.4C${cx + 9} 24 ${cx + 6} 27.6 ${cx} 31.4Z`;
  const s = glasses(c, [heart(13), heart(35)], glass, { glint: false, wire: 1.8 }) + line("M7.6 20.6C7.8 19 8.8 18 10.2 17.8M29.6 20.6C29.8 19 30.8 18 32.2 17.8", WHITE, 1.2);
  const h24 = (cx) => `M${cx} 16.6C${cx - 3.4} 14.4 ${cx - 5} 12.4 ${cx - 5} 10.4C${cx - 5} 8.4 ${cx - 3} 7.4 ${cx - 1.4} 8C${cx - 0.8} 8.2 ${cx - 0.4} 8.8 ${cx} 9.6C${cx + 0.4} 8.8 ${cx + 0.8} 8.2 ${cx + 1.4} 8C${cx + 3} 7.4 ${cx + 5} 8.4 ${cx + 5} 10.4C${cx + 5} 12.4 ${cx + 3.4} 14.4 ${cx} 16.6Z`;
  const s24 = form(h24(6.4), c, 1.5) + form(h24(17.6), c, 1.5);
  return { s: tilt(-5, s, 24, 23), s24, ...declare(c) };
}

/* Face paint: an open tin of it, its lid beside it, and a stroke of the color. */
function paint(c) {
  const tin = STEEL;
  const s = form("M26.6 37.4C26.6 33.6 31 31.6 36 31.6C41 31.6 45.4 33.6 45.4 37.4C45.4 41.2 41 43.2 36 43.2C31 43.2 26.6 41.2 26.6 37.4Z", lo(tin)) + line("M30 36.6C31.6 35 34 34.4 36.6 34.4", hi(hi(tin)), 1)
    + form("M3 22V28C3 33 10 36.4 19 36.4C28 36.4 35 33 35 28V22Z", tin) + p("M26 23V35.2C31.4 34 35 31.4 35 28V22Z", lo(tin))
    + form("M3 22C3 17 10 13.6 19 13.6C28 13.6 35 17 35 22C35 27 28 30.4 19 30.4C10 30.4 3 27 3 22Z", hi(tin))
    + toned("M6.6 22C6.6 18.6 12 16.4 19 16.4C26 16.4 31.4 18.6 31.4 22C31.4 25.4 26 27.6 19 27.6C12 27.6 6.6 25.4 6.6 22Z", c, "M31.4 22C31.4 25.4 26 27.6 19 27.6C15.6 27.6 12.6 27.2 10.2 26.2C18 26.4 26 24.6 30.6 20C31.2 20.6 31.4 21.4 31.4 22Z", "M10 20.6C12 19.2 15 18.4 18.6 18.2", 1.2)
    + cord("M12 8.4L24 6M17 11.4L30 8.8", c, 2.6);
  const s24 = form("M2 11V14.6C2 17.6 6.4 19.6 12 19.6C17.6 19.6 22 17.6 22 14.6V11Z", tin, 1.5) + form("M2 11C2 8 6.4 6 12 6C17.6 6 22 8 22 11C22 14 17.6 16 12 16C6.4 16 2 14 2 11Z", c, 1.5);
  return { s: move(s, -0.2, 1.6), s24, ...declare(c) };
}

/* A long thin thing, laid across the box: the grass stem and the toothpick. */
function grass() {
  const c = "#8FAE52", seed = "#C9B25A";
  let s = cord("M5 43C14 35.6 24 27 32.6 17.6", c, 2.2) + form("M14.6 35C13 29 15.6 23.6 21.6 20.6C22.4 26.6 20 31.6 14.6 35Z", lo(c), 2) + line("M15.6 33L20.6 22.6", hi(c), 0.9);
  for (let i = 0; i < 4; i++) { const x = 30.6 + i * 2.5, y = 20 - i * 3; s += form(`M${f(x)} ${f(y)}C${f(x - 4.4)} ${f(y - 1.6)} ${f(x - 5)} ${f(y - 5.6)} ${f(x - 2.6)} ${f(y - 8)}C${f(x + 0.6)} ${f(y - 6)} ${f(x + 1.6)} ${f(y - 2.6)} ${f(x)} ${f(y)}Z`, seed, 2) + form(`M${f(x + 0.6)} ${f(y - 0.4)}C${f(x + 4.6)} ${f(y + 0.6)} ${f(x + 7)} ${f(y - 2)} ${f(x + 7)} ${f(y - 5.4)}C${f(x + 3.6)} ${f(y - 5.6)} ${f(x + 1)} ${f(y - 3.6)} ${f(x + 0.6)} ${f(y - 0.4)}Z`, hi(seed), 2); }
  const s24 = cord("M3 21C8 17 13 12 17.6 6.6", c, 1.6, 1.2) + form("M15.6 9.6C13.4 8 13.4 5 15 3.4C17 4.6 17.6 7 15.6 9.6Z", seed, 1.5) + form("M16.6 9C19.4 9.4 21.4 7.6 21.4 5.2C18.8 5 17 6.4 16.6 9Z", seed, 1.5);
  return { s: move(s, 0, 0), s24, ...declare(c) };
}
function toothpick() {
  const c = "#E3C58E";
  const d = "M4.6 40.4L7.4 43.6L43.6 9.2L45 5L40.6 6Z";
  const s = toned(d, c, "M7.4 43.6L43.6 9.2L45 5L6 42Z", "") + line("M8.4 39.6L39 10.4", WHITE, 1, `opacity=".7"`) + line("M11 37.4L13.6 40M14.2 34.4L16.8 37", lo(lo(c)), 1);
  const s24 = form("M2 19.2L4.8 22L21.8 5.6L22.4 2.2L19 2.8Z", c, 1.5);
  return { s, s24, ...declare(c) };
}

function monocle(c, glass) {
  const s = `<defs><linearGradient id="§mo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi(hi(c))}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${lo(c)}"/></linearGradient></defs>`
    + cord("M30 30.6C36 33 41.4 36.6 40 43", c, 1.6) + circ(40, 43.4, 1.9, `fill="${c}" ${ol(1.2)}`)
    + circ(20.6, 20, 15.2, `fill="url(#§mo)" ${ol()}`) + circ(20.6, 20, 11.2, `fill="${glass}" stroke="${lo(lo(c))}" stroke-width="1.2"`)
    + p("M30.2 14.6A11.2 11.2 0 0 1 14 29.2A14 14 0 0 0 30.2 14.6Z", mix(glass, DARK, 0.16)) + p("M13 17.4L18.6 12.6L16 21.6L12.6 23Z", WHITE, `opacity=".7"`)
    + form(box(30.2, 26.2, 5, 5, 1.6), lo(c), 1.4);
  const s24 = cord("M15 15C18 16.4 20.4 18.6 19.8 21.6", c, 1.3, 1.2) + circ(10.4, 10.4, 7.4, `fill="${c}" ${ol(1.5)}`) + circ(10.4, 10.4, 4.8, `fill="${glass}"`);
  return { s: move(s, 1.4, 0), s24, ...declare(c) };
}

/* Glowing eyes, as the mask they glow through. */
function glowEyes() {
  const c = "#2A2A30", glow = "#8CF04A";
  const mask = "M3.6 22C3.6 15.6 9 13.6 15.6 14.6C19 15.2 21.6 16.6 24 16.6C26.4 16.6 29 15.2 32.4 14.6C39 13.6 44.4 15.6 44.4 22C44.4 29 40 33.6 34 33.6C29.6 33.6 27 30 24 30C21 30 18.4 33.6 14 33.6C8 33.6 3.6 29 3.6 22Z";
  const eye = (m) => `M${24 + m * 5.6} 25C${24 + m * 8} 20 ${24 + m * 13} 18.6 ${24 + m * 17.6} 19.6C${24 + m * 16.6} 24.6 ${24 + m * 12} 27.4 ${24 + m * 5.6} 25Z`;
  const s = cord("M4.6 21C3.8 20 3.6 17.8 4.4 16M43.4 21C44.2 20 44.4 17.8 43.6 16", "#55555F", 1.6) + form(mask, c)
    + p(eye(-1), glow, ol(1.2)) + p(eye(1), glow, ol(1.2)) + line("M10 22.4C12 21 14.6 20.6 17 21M38 22.4C36 21 33.4 20.6 31 21", "#E9FFC8", 1.2);
  const s24 = form("M1.8 11C1.8 7.6 5 6.6 8 7.2C9.6 7.6 10.8 8.2 12 8.2C13.2 8.2 14.4 7.6 16 7.2C19 6.6 22.2 7.6 22.2 11C22.2 14.6 19.6 17 16.8 17C14.6 17 13.4 15.2 12 15.2C10.6 15.2 9.4 17 7.2 17C4.4 17 1.8 14.6 1.8 11Z", c, 1.5) + p("M9.4 12.6C8.4 10.4 6 9.6 3.8 10C4.4 12.4 6.4 13.6 9.4 12.6ZM14.6 12.6C15.6 10.4 18 9.6 20.2 10C19.6 12.4 17.6 13.6 14.6 12.6Z", glow);
  return { s: tilt(-3, s, 24, 24), s24, ...declare(c) };
}

function rose() {
  const c = "#C8243F", stem = "#3E8E4F";
  const s = cord("M8 44C14 38 20 31 25 24", stem, 2.2)
    + form("M13.6 37.6C10 33.6 10.6 29 14.6 26C17.6 30 17.4 34.4 13.6 37.6Z", stem, 1.6) + line("M13.8 36L14.6 28", hi(stem), 0.9)
    + form("M20 30.6C24 31.6 27.6 34.6 28 38.6C23.6 38.4 20.6 35.6 20 30.6Z", lo(stem), 1.6)
    + toned("M19.6 16C19 9.6 24.6 4.6 31.6 5C39 5.4 44 10.6 43.6 17C43.2 23.6 37.6 28.4 30.6 28C24 27.6 20 22.6 19.6 16Z", c, "M43.6 17C43.2 23.6 37.6 28.4 30.6 28C28 27.8 25.6 27 23.8 25.6C32 25.6 39.6 20 41 9.6C42.8 11.6 43.8 14.2 43.6 17Z", "M22.6 14C23.4 10.6 26 8.2 29.6 7.6")
    + line("M26 17C26 12.6 30 10 34 11.6C37.6 13 38 17.6 35 20C32.6 21.8 29.4 20.6 29.6 17.6C29.8 15.6 31.6 14.8 33 15.6M24 22C27 25 33 25.6 37.6 22", lo(lo(c)), 1.2);
  const s24 = cord("M4 22C7 19 10 15.6 12.6 12", stem, 1.5, 1.2) + form("M9.6 8C9.4 4.6 12.4 2.2 16 2.4C19.6 2.6 22.2 5.4 22 8.6C21.8 12 18.8 14.4 15.2 14.2C12 14 9.8 11.4 9.6 8Z", c, 1.5);
  return { s, s24, ...declare(c) };
}

function quill() {
  const c = "#F4F0E4", nib = "#3A3D42";
  const vane = "M12 37.6C10 26 16.6 13.6 28.6 6.6C35 3.4 41.6 3 44.6 4C45 12 41 21.6 33.6 27.6C27 33 19.6 36.4 12 37.6Z";
  const s = cord("M5.6 44L13.4 35.6", "#E3C58E", 2) + p("M4.6 45.4L7.8 44.4L5.8 42.4Z", nib, ol(1.2))
    + toned(vane, c, "M44.6 4C45 12 41 21.6 33.6 27.6C27 33 19.6 36.4 12 37.6L43.4 5Z", "")
    + line("M12.6 36.6C22 27 33 15.6 43.6 5", lo(lo(c)), 1.2) + line("M18 30L15 24.6M23.6 24.6L20.6 18.6M29.6 18.6L26.6 13M35 13L33 8.4M24 30.6L29 31M30 24.6L35.6 24.6M35.6 18.6L40.6 17.6", mix(c, DARK, 0.25), 0.9);
  const s24 = cord("M2.4 22.4L7 17.6", "#E3C58E", 1.4, 1.2) + form("M6 18.6C5 13 8.4 7 14.4 3.6C17.6 2 20.8 1.8 22.2 2.2C22.4 6.2 20.4 11 16.8 14C13.4 16.6 9.8 18 6 18.6Z", c, 1.5) + line("M6.6 18L21.6 2.8", mix(c, DARK, 0.3), 1);
  return { s: move(s, 0, -0.8), s24, ...declare(c) };
}

function earring() {
  const c = "#F1E6C8", G = "#1F8585";
  const s = cord("M24 16.6C24 11 20 6.6 15.6 8C12 9.2 11.6 13.6 14 16", BRASS, 1.6) + circ(24, 18, 2.4, `fill="${BRASS}" ${ol(1.2)}`)
    + form("M11.6 41L14.4 23.6Q14.8 21.4 17 21.4H31Q33.2 21.4 33.6 23.6L36.4 41Q36.8 44 33.8 44H14.2Q11.2 44 11.6 41Z", lo(c)) + p("M27 21.4H31Q33.2 21.4 33.6 23.6L36.4 41Q36.8 44 33.8 44H29Z", lo(lo(c)))
    + rect(15.6, 22.4, 16.8, 15.4, 2.6, `fill="${c}" ${ol(1.2)}`) + line("M17.6 24.6H26", WHITE, 0.9) + line("M20.6 34L24 26.6L27.4 34M21.8 31.4H26.2", G, 1.5);
  const s24 = cord("M12 8.4C12 5.4 10 3.2 7.6 4C5.8 4.6 5.6 6.8 6.8 8", BRASS, 1.3, 1.2) + form("M5.6 20.4L7 11.6Q7.2 10.4 8.4 10.4H15.6Q16.8 10.4 17 11.6L18.4 20.4Q18.6 22 17 22H7Q5.4 22 5.6 20.4Z", lo(c), 1.5) + rect(8, 11.2, 8, 7, 1.2, `fill="${c}" stroke="${EDGE}" stroke-width="1"`);
  return { s: move(s, 0, -1.6), s24, ...declare(c) };
}

const FACE = {
  "face-aviators": aviators,
  "face-round": roundGlasses,
  "face-paint-olive": () => paint("#5E8A3A"),
  "face-paint-ochre": () => paint("#D9902A"),
  "face-paint-blue": () => paint("#2F6FD0"),
  "face-grass": grass,
  "face-toothpick": toothpick,
  "face-monocle-brass": () => monocle(BRASS, "#F3E9CF"),
  "face-monocle-silver": () => monocle("#B4BCC4", "#DCEBF0"),
  "face-glow-eyes": glowEyes,
  "face-rose": rose,
  "face-halfmoon": halfmoon,
  "face-hearts": heartGlasses,
  "face-quill": quill,
  "face-earring": earring,
};

/* ================================ Neck ================================ */

function tags() {
  const c = "#8FA3B8";
  const tag = (x, y, rot) => `<g transform="rotate(${rot} ${x + 7} ${y})">` + toned(box(x, y, 14, 21, 4), c, `M${x + 9} ${y}H${x + 10}Q${x + 14} ${y} ${x + 14} ${y + 4}V${y + 17}Q${x + 14} ${y + 21} ${x + 10} ${y + 21}H${x + 6}C${x + 9.6} ${y + 15} ${x + 10.6} ${y + 7} ${x + 9} ${y}Z`, `M${x + 2.6} ${y + 9}V${y + 5}Q${x + 2.6} ${y + 2.6} ${x + 5} ${y + 2.6}`)
    + circ(x + 7, y + 3.6, 1.5, `fill="${EDGE}"`) + line(`M${x + 3.6} ${y + 9}H${x + 10.4}M${x + 3.6} ${y + 12.6}H${x + 10.4}M${x + 3.6} ${y + 16.2}H${x + 8}`, lo(lo(c)), 1.1) + `</g>`;
  const chain = "M24.6 23C14 19 6 13 7 7.6C8 3 16 3 24 5C32 3 40 3 41 7.6C42 13 34 19 26 22.4";
  const s = line(chain, EDGE, 3.4) + line(chain, STEEL, 1.6, `stroke-dasharray="0 2.4"`) + tag(20.6, 23.4, 12) + tag(13.4, 22.4, -10);
  const s24 = cord("M12 11C7 9 3.6 6.4 4 4C4.6 2 8 2.2 12 3C16 2.2 19.4 2 20 4C20.4 6.4 17 9 12.6 10.8", STEEL, 1, 1.2) + `<g transform="rotate(-8 12 16)">` + form(box(7.6, 10.6, 8.8, 12, 2.4), c, 1.5) + `</g>`;
  return { s, s24, ...declare(c) };
}

function compass() {
  const g = `<defs><linearGradient id="§co" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi(BRASS)}"/><stop offset=".5" stop-color="${BRASS}"/><stop offset="1" stop-color="${lo(BRASS)}"/></linearGradient></defs>`;
  let s = cord("M15.5 2.5C12.5 9 18 12.6 22.4 14.6", LEATHER, 1.8) + cord("M32.5 2.5C35.5 9 30 12.6 25.6 14.6", LEATHER, 1.8)
    + circ(24, 15.6, 2.7, `fill="none" stroke="${EDGE}" stroke-width="3.4"`) + circ(24, 15.6, 2.7, `fill="none" stroke="${BRASS}" stroke-width="1.4"`)
    + circ(24, 31, 13, `fill="url(#§co)" ${ol()}`) + circ(24, 31, 9.8, `fill="${CREAM}" stroke="${lo(BRASS)}" stroke-width="1.2"`)
    + p("M33.6 28A9.8 9.8 0 0 1 21.4 40.4A12 12 0 0 0 33.6 28Z", mix(CREAM, DARK, 0.14));
  for (let i = 0; i < 8; i++) { const a = i * 45 * Math.PI / 180, r0 = i % 2 ? 8 : 7; s += line(`M${f(24 + r0 * Math.sin(a))} ${f(31 - r0 * Math.cos(a))}L${f(24 + 9 * Math.sin(a))} ${f(31 - 9 * Math.cos(a))}`, EDGE, i % 2 ? 0.7 : 1.1); }
  s += `<g transform="rotate(32 24 31)">` + p("M24 23.4L26.4 31L21.6 31Z", RED, ol(0.9)) + p("M24 38.6L26.4 31L21.6 31Z", STEEL, ol(0.9)) + `</g>` + circ(24, 31, 1.3, `fill="${EDGE}"`) + line("M16.6 27A8.6 8.6 0 0 1 21.6 22.6", WHITE, 1.5, `opacity=".85"`);
  const s24 = cord("M8 1.5C7 5 9.6 6.6 12 7.6", LEATHER, 1.2, 1.2) + cord("M16 1.5C17 5 14.4 6.6 12 7.6", LEATHER, 1.2, 1.2) + circ(12, 15.4, 7, `fill="${BRASS}" ${ol(1.5)}`) + circ(12, 15.4, 4.6, `fill="${CREAM}"`)
    + `<g transform="rotate(32 12 15.4)">` + p("M12 11.2L13.6 15.4L10.4 15.4Z", RED) + p("M12 19.6L13.6 15.4L10.4 15.4Z", EDGE) + `</g>`;
  return { s: g + move(s, 0, 1.4), s24, ...declare(BRASS) };
}

/* A scarf, knotted, its two ends hanging. `marks` draws its pattern on the
   loop and on each end, which are plain shapes. */
function scarf(c, marks = () => "", { fringe = c } = {}) {
  const loop = "M5 17C5 10.6 13 7 24 7C35 7 43 10.6 43 17C43 22.6 36 25.6 24 25.6C12 25.6 5 22.6 5 17Z";
  const endL = "M17.6 22.6L24.6 23.6L21 41.6L10.6 39.6Z", endR = "M24 23.6L31.6 22.6L37.6 39L28 42Z";
  let s = "";
  for (let i = 0; i < 4; i++) s += line(`M${f(12 + i * 2.6)} ${f(40.4 + i * 0.5)}l-.6 3.2M${f(29.6 + i * 2.4)} ${f(41.8 - i * 0.8)}l1 3`, fringe, 1.4);
  s += p(endR, c) + inside(endR, marks("R")) + p("M31.6 22.6L37.6 39L33 40.4L28.4 23Z", DARK, `opacity=".2"`) + rimLine(endR, c) + p(endR, "none", ol())
    + p(endL, c) + inside(endL, marks("L")) + rimLine(endL, c) + p(endL, "none", ol())
    + p(loop, c) + inside(loop, marks("loop")) + p("M43 17C43 22.6 36 25.6 24 25.6C19 25.6 14.6 25 11.4 24C22 24.4 34 21.6 40.6 12.4C42.2 13.8 43 15.4 43 17Z", DARK, `opacity=".2"`)
    + line("M9 14.6C11.6 11.4 17 9.6 23 9.4", isDark(c) ? rimOf(c) : hi(hi(c)), 1.1) + rimLine(loop, c) + p(loop, "none", ol())
    + form("M18.6 20.6C20.6 19.4 27.4 19.4 29.4 20.6L30 26C27.6 27.6 20.4 27.6 18 26Z", lo(c), 1.6);
  const s24 = form("M9 11.6L12.4 12L10.6 21.4L5.4 20.4Z", c, 1.5) + form("M12 12L15.6 11.6L18.8 20.4L14 21.8Z", c, 1.5) + form("M2.4 8.6C2.4 5.2 6.6 3.4 12 3.4C17.4 3.4 21.6 5.2 21.6 8.6C21.6 11.6 17.8 13 12 13C6.2 13 2.4 11.6 2.4 8.6Z", c, 1.5);
  return { s, s24, ...declare(c) };
}
/* Stripes across the loop and the ends, for a scarf that has them. */
const band = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const stripes = (cols, w = 2.4) => (part) => {
  if (part === "loop") return cols.map((c, i) => band(`M${f(11 + i * 9)} ${f(i % 2 ? 9.4 : 10.6)}L${f(9.6 + i * 9)} ${f(i % 2 ? 23.6 : 22.4)}`, c, w)).join("");
  return part === "L" ? cols.map((c, i) => band(`M${f(16.4 - i * 0.9)} ${f(27.6 + i * 4.4)}L${f(23.2 - i * 0.9)} ${f(28.8 + i * 4.4)}`, c, w)).slice(0, 3).join("")
    : cols.map((c, i) => band(`M${f(26 + i * 1.3)} ${f(28.6 + i * 4.2)}L${f(33.2 + i * 1.5)} ${f(26.6 + i * 4.2)}`, c, w)).slice(0, 3).join("");
};
/* A check: thin lines both ways. */
const check = (a, b) => (part) => stripes([a, b, a, b], 1.2)(part) + (part === "loop" ? line("M7 14.6C14 12.4 34 12.4 41 14.6M6.4 19.6C14 22 34 22 41.6 19.6", b, 1.1) : part === "L" ? line("M20.6 23.4L15.4 40.4", b, 1.1) : line("M28.6 23.4L33 40.4", b, 1.1));

function binoculars() {
  const c = "#55633A";
  const barrel = (x) => toned(`M${x + 1.6} 17H${x + 12.4}L${x + 15} 38Q${x + 15.4} 41.6 ${x + 12} 41.6H${x + 2}Q${x - 1.4} 41.6 ${x - 1} 38Z`, c, `M${x + 9} 17H${x + 12.4}L${x + 15} 38Q${x + 15.4} 41.6 ${x + 12} 41.6H${x + 9.6}Z`, `M${x + 3} 21L${x + 2} 33`)
    + form(box(x + 0.6, 12.6, 12.8, 5.4, 1.6), lo(c)) + form(box(x - 2, 38.6, 18, 5.4, 2), "#3A3D42") + line(`M${x + 1} 40.4H${x + 12}`, "#7FD0C8", 1.2);
  const s = cord("M10.6 13C8 6 14 3 24 3C34 3 40 6 37.4 13", LEATHER, 1.6) + form(box(19, 20, 10, 9, 2), lo(lo(c))) + circ(24, 24.4, 2.4, `fill="${STEEL}" ${ol(1.2)}`) + barrel(5.6) + barrel(28.4);
  const s24 = cord("M6 7C5 3.6 8 2 12 2C16 2 19 3.6 18 7", LEATHER, 1.1, 1.2) + form("M3.4 7.6H10L11.4 21.4H2Z", c, 1.5) + form("M14 7.6H20.6L22 21.4H12.6Z", c, 1.5) + line("M3.6 19.6H10M14 19.6H20.4", "#7FD0C8", 1.2);
  return { s: move(s, 0, 1.2), s24, ...declare(c) };
}

/* A bandolier: a strap laid at a slant, with what it carries in its loops. */
function bandolier(strapC, kind) {
  const strap = "M3 14.6L9.4 7.6L45 33.4L38.6 40.4Z";
  let s = toned(strap, strapC, "M41.4 30.8L45 33.4L38.6 40.4L35.6 38.2Z", "M8.6 10.6L16 16");
  s += line("M6.4 13.6L39.6 37.6M10.4 9.6L43.6 33.6", isDark(strapC) ? rimOf(strapC) : lo(lo(strapC)), 0.9, `stroke-dasharray="1.6 1.6"`);
  if (kind === "pencils") {
    const cols = ["#E2B227", RED, "#3F7FCF", "#E2B227"];
    cols.forEach((c, i) => { const x = 11.6 + i * 7.4, y = 15 + i * 5.36; s += `<g transform="rotate(36 ${f(x)} ${f(y)})">` + form(`M${f(x - 2)} ${f(y - 9)}H${f(x + 2)}V${f(y + 6)}L${f(x)} ${f(y + 10.6)}L${f(x - 2)} ${f(y + 6)}Z`, c, 1.6) + p(`M${f(x - 2)} ${f(y + 6)}H${f(x + 2)}L${f(x)} ${f(y + 10.6)}Z`, "#EBD3A8", ol(1)) + rect(x - 2, y - 11.4, 4, 3, 1, `fill="#D9737F" ${ol(1.2)}`) + form(box(x - 3.4, y - 2.4, 6.8, 4.8, 1), lo(strapC), 1.4) + `</g>`; });
  } else {
    const cols = ["#F1E6C8", "#1F8585", "#F1E6C8", "#C8372D", "#F1E6C8"];
    cols.forEach((c, i) => { const x = 10 + i * 6.9, y = 12.4 + i * 5; s += `<g transform="rotate(36 ${x} ${y})">` + form(box(x - 3.4, y - 3.6, 7.2, 7.2, 1.6), lo(c), 1.6) + rect(x - 2.4, y - 3, 5.2, 4.8, 1, `fill="${c}"`) + `</g>`; });
  }
  s += form(box(36, 31.6, 7.4, 7.4, 1.6), BRASS, 1.6) + rect(38, 33.6, 3.4, 3.4, 0.6, `fill="${lo(strapC)}"`);
  const s24 = form("M1.6 7.4L5 3.6L22.4 16.6L19 20.4Z", strapC, 1.5) + (kind === "pencils" ? [0, 1, 2].map((i) => line(`M${f(7.6 + i * 4.4)} ${f(4.6 + i * 3.4)}L${f(5 + i * 4.4)} ${f(12 + i * 3.4)}`, ["#E2B227", RED, "#3F7FCF"][i], 2.2)).join("") : [0, 1, 2].map((i) => `<g transform="rotate(36 ${f(6.4 + i * 4.6)} ${f(8.4 + i * 3.4)})">` + rect(4.2 + i * 4.6, 6.2 + i * 3.4, 4.4, 4.4, 0.8, `fill="${["#F1E6C8", "#1F8585", "#F1E6C8"][i]}" stroke="${EDGE}" stroke-width="1"`) + `</g>`).join(""));
  return { s, s24, ...declare(strapC) };
}

/* A medal on its ribbon: the brass star and the bronze key. */
function medal(metalC, ribbonC, stripeC, kind) {
  const rib = "M13 4H35L31 22H17Z";
  let s = toned(rib, ribbonC, "M29 4H35L31 22H26.6Z", "") + p("M21.6 4H26.4L25.6 22H22.4Z", stripeC) + rimLine(rib, ribbonC) + p(rib, "none", ol())
    + form(box(15.6, 20.4, 16.8, 4.4, 1.6), lo(metalC), 1.6);
  if (kind === "star") s += p(star(24, 34.6, 11.6, 5.4), metalC, ol()) + p(star(24, 34.6, 5.2, 2.6), hi(hi(metalC))) + line("M17 31.6L20.6 32L24 25.6", hi(hi(metalC)), 1);
  else s += circ(24, 34.4, 10.6, `fill="${metalC}" ${ol()}`) + p("M32.4 28A10.6 10.6 0 0 1 17.6 42.8A13 13 0 0 0 32.4 28Z", lo(metalC)) + circ(24, 34.4, 7.4, `fill="none" stroke="${lo(lo(metalC))}" stroke-width="1"`)
    + rect(20.2, 30.4, 7.6, 7.6, 1.6, `fill="${hi(metalC)}" stroke="${lo(lo(metalC))}" stroke-width="1.2"`) + line("M16.6 31A8.6 8.6 0 0 1 20.6 26.6", hi(hi(metalC)), 1.2);
  const s24 = form("M6.6 2H17.4L15.4 10.6H8.6Z", ribbonC, 1.5) + p("M10.8 2.6H13.2L12.8 10H11.2Z", stripeC) + (kind === "star" ? p(star(12, 16.6, 6.4, 3), metalC, ol(1.5)) : circ(12, 16.4, 5.6, `fill="${metalC}" ${ol(1.5)}`));
  return { s, s24, ...declare(metalC) };
}

function ribbonScarf() {
  const r = scarf("#2A2A30", (part) => (part === "loop" ? line("M6 18.6C14 21.6 34 21.6 42 18.6", RED, 2.4) : part === "L" ? line("M22.6 24L18.6 41", RED, 2.2) : line("M26.4 24L31 41", RED, 2.2)), { fringe: "#55555F" });
  const spool = circ(37.4, 37.6, 6.6, `fill="${STEEL}" ${ol()}`) + circ(37.4, 37.6, 3.4, `fill="#2A2A30" stroke="${lo(STEEL)}" stroke-width="1"`) + circ(37.4, 37.6, 1.1, `fill="${hi(STEEL)}"`) + line("M33 35A5 5 0 0 1 35.4 33", hi(hi(STEEL)), 1);
  return { ...r, s: r.s + spool };
}
function collar() {
  const c = "#D9C08C";
  const L = "M24 12C17 9 9 9 4 12.6L8.6 27.6L21 33.6Z", R = "M24 12C31 9 39 9 44 12.6L39.4 27.6L27 33.6Z";
  const s = form("M14 9.6C18 6 30 6 34 9.6L33 15C29 13 19 13 15 15Z", lo(c)) + toned(L, c, "M8.6 27.6L21 33.6L23.2 17C19 23 14 26.4 8.6 27.6Z", "M7.4 14.4C10.6 12.4 14.6 11.6 18.6 12")
    + toned(R, c, "M39.4 27.6L27 33.6L26 26C31 28 35.6 28.2 39.4 27.6Z", "M28.6 12.4C32 11.6 36 12 39.6 13.6")
    + line("M6.6 14.6L10 26.4L20.4 31.6M41.4 14.6L38 26.4L27.6 31.6", lo(lo(c)), 0.9, `stroke-dasharray="1.6 1.6"`)
    + p(star(13.6, 20.6, 3.6), BRASS, ol(1.2)) + circ(34.4, 20.6, 3, `fill="${BRASS}" ${ol(1.2)}`) + circ(33.6, 19.8, 1, `fill="${hi(hi(BRASS))}"`) + circ(24, 36.6, 2.2, `fill="${lo(c)}" ${ol(1.2)}`);
  const s24 = form("M12 6C8.6 4.4 4.6 4.4 2 6.4L4.4 14L10.6 17Z", c, 1.5) + form("M12 6C15.4 4.4 19.4 4.4 22 6.4L19.6 14L13.4 17Z", c, 1.5) + circ(7, 10.4, 1.6, `fill="${BRASS}"`) + circ(17, 10.4, 1.6, `fill="${BRASS}"`);
  return { s: move(s, 0, 2.4), s24, ...declare(c) };
}

const NECK = {
  "neck-tags": tags,
  "neck-compass": compass,
  "neck-scarf": () => scarf("#5F6B3A"),
  "neck-shemagh": () => scarf("#E3D6B0", check("#2A2A3A", "#8C3A2E"), { fringe: "#2A2A3A" }),
  "neck-xmas-scarf": () => scarf("#C0302B", stripes(["#F3EEE2", "#2E7A3C", "#F3EEE2", "#2E7A3C"]), { fringe: "#F3EEE2" }),
  "neck-flannel": () => scarf("#B5542A", check("#5A2A16", "#E9B864"), { fringe: "#5A2A16" }),
  "neck-binoculars": binoculars,
  "neck-bandolier-pencils": () => bandolier("#7C8A4E", "pencils"),
  "neck-bandolier-keys": () => bandolier("#7A4E2D", "keys"),
  "neck-ribbon-scarf": ribbonScarf,
  "neck-medal-star": () => medal(BRASS, "#1F8585", "#F1E6C8", "star"),
  "neck-medal-bronze": () => medal("#B4703A", "#5F6B3A", "#E08A3A", "key"),
  "neck-collar-pins": collar,
};

/* ================================ Back ================================ */

/* A pack strap with its patch: a mountain on the olive, a key on the coyote. */
function strap(c, patchC, kind) {
  const web = "M14.2 5H27.2L34 41Q34.6 44.6 31 44.6H20Q16.4 44.6 15.8 41Z";
  let s = toned(web, c, "M23.2 5H27.2L34 41Q34.6 44.6 31 44.6H27.6Z", "M17.4 8.6L20 24")
    + line("M16.6 5L22.4 43M24.6 5L31.4 43", lo(lo(c)), 0.9, `stroke-dasharray="1.6 1.6"`)
    + form("M12 9.6H30L30.6 14.6H12.6Z", "#3A3D42", 1.6) + rect(17.6, 10.6, 7, 3, 0.8, `fill="${STEEL}"`)
    + form(box(13.4, 21.6, 19.2, 14.4, 2.4), patchC, 1.6);
  s += kind === "mountain" ? p("M15.6 33.4L21.4 25L24.6 29.4L27 26.6L30.6 33.4Z", "#3E6E46", ol(1)) + p("M21.4 25L23 27.4L21.4 28.6L19.8 27.4Z", WHITE)
    : rect(18.4, 24.4, 9.2, 8.8, 1.8, `fill="${WHITE}" ${ol(1.1)}`) + line("M21.4 31L23 27L24.6 31", "#2E7A4F", 1.3);
  const s24 = form("M7 1.8H13.6L17 20.4Q17.2 22.2 15.4 22.2H10Q8.2 22.2 8 20.4Z", c, 1.5) + form(box(6.8, 10.6, 9.6, 7.4, 1.4), patchC, 1.3);
  return { s: move(tilt(kind === "mountain" ? -8 : 8, s, 24, 24), 0, 0), s24, ...declare(c) };
}

/* An antenna on its base: the whip alone, or with a pennant. */
function antenna(pennant) {
  const base = "#55633A", rod = "#8FA3B8";
  let s;
  if (pennant) {
    s = cord("M14 40L33 5", rod, 1.8) + form("M33 5L45 12.6L28.6 13Z", "#F08A2A", 1.6) + p("M38 8.2L45 12.6L34 12.8Z", lo("#F08A2A")) + circ(33.2, 4.6, 2, `fill="${STEEL}" ${ol(1.2)}`)
      + `<g transform="rotate(28 13 40)">` + form(box(7.6, 32, 10.8, 11, 2.4), base) + line("M10 34.6V40.6", hi(hi(base)), 1) + form(box(10, 28.6, 6, 4.6, 1.2), "#3A3D42", 1.4) + `</g>`;
  } else {
    s = cord("M33 41C30 30 24 16 12.6 4.6", rod, 1.8) + circ(12.4, 4.4, 2.2, `fill="${STEEL}" ${ol(1.2)}`);
    for (let i = 0; i < 4; i++) s += cord(`M${f(28.2 + i * 1)} ${f(27 + i * 2.8)}l5.6 -1.6`, STEEL, 1.4);
    s += `<g transform="rotate(-16 33 40)">` + form(box(26.6, 34.6, 13, 9, 2.4), base) + line("M29 37H36", hi(hi(base)), 1) + `</g>`;
  }
  const s24 = pennant ? cord("M7 20L16.6 2.6", rod, 1.3, 1.2) + form("M16.6 2.6L22.6 6.6L14.4 6.8Z", "#F08A2A", 1.3) + form(box(3.4, 17, 6.4, 5.4, 1.4), base, 1.5)
    : cord("M16.4 20C15 14.6 12 8 6.4 2.4", rod, 1.3, 1.2) + circ(6.2, 2.4, 1.3, `fill="${STEEL}" ${ol(1)}`) + form(box(13, 17.6, 7.4, 4.8, 1.4), base, 1.5);
  return { s: move(s, 0, pennant ? 0 : 0.4), s24, ...declare(pennant ? "#F08A2A" : rod) };
}

function papel() {
  const cols = ["#EE8FB0", "#E89A2A", "#8A6CD8", "#3E8E4F", "#2F6FD0"];
  let s = "", s24 = "";
  cols.forEach((c, i) => {
    const x = 4 + i * 8.2, y = 10.6 + Math.sin((i + 0.5) / 5 * Math.PI) * 4.2;
    s += form(`M${f(x)} ${f(y)}H${f(x + 7.2)}V${f(y + 19)}L${f(x + 5.4)} ${f(y + 16.6)}L${f(x + 3.6)} ${f(y + 19)}L${f(x + 1.8)} ${f(y + 16.6)}L${f(x)} ${f(y + 19)}Z`, c, 2)
      + p(`M${f(x + 3.7)} ${f(y + 3.4)}L${f(x + 5.6)} ${f(y + 6)}L${f(x + 3.7)} ${f(y + 8.6)}L${f(x + 1.8)} ${f(y + 6)}Z`, mix(c, DARK, 0.4)) + circ(x + 2.2, y + 12, 0.9, `fill="${mix(c, DARK, 0.4)}"`) + circ(x + 5.2, y + 12, 0.9, `fill="${mix(c, DARK, 0.4)}"`);
  });
  s = s + cord("M3.6 9.6C13 17 35 17 44.4 9.6", LEATHER, 1.4);
  [0, 1, 2].forEach((i) => { s24 += form(`M${f(2.6 + i * 6.6)} ${f(7 + (i === 1 ? 1.6 : 0))}h5.6v10l-2.8 -2l-2.8 2Z`, cols[i * 2], 1.5); });
  s24 += cord("M1.6 5.6C7 9.6 17 9.6 22.4 5.6", LEATHER, 1, 1.2);
  return { s: move(s, 0, 3), s24, ...declare(cols[0]) };
}

function radio() {
  const c = "#5F6B3A";
  const body = box(8, 15, 25, 29, 3);
  const s = cord("M27.6 15V4.6", STEEL, 1.6) + circ(27.6, 4.4, 1.7, `fill="${STEEL}" ${ol(1.1)}`)
    + toned(body, c, "M26 15H30Q33 15 33 18V41Q33 44 30 44H23C27 35 28 24 26 15Z", "M10.6 18.4V30")
    + rect(11.6, 18.6, 12, 7.6, 1.2, `fill="#BFE3D9" ${ol(1.2)}`) + line("M13.6 22.4H18M13.6 24.2H21", "#2E7A4F", 1)
    + circ(28.4, 22.4, 2.6, `fill="#3A3D42" ${ol(1.1)}`) + line("M28.4 22.4L29.8 20.6", WHITE, 1)
    + line("M12 30.6H29M12 33.6H29M12 36.6H29M12 39.6H29", lo(lo(c)), 1.3)
    + cord("M33 26C38.6 26 41 30 40 35C39.4 38.6 36.6 40 35 40", "#3A3D42", 1.8) + form(box(33.6, 36.4, 8.4, 8.6, 2.4), "#3A3D42") + line("M36 39V42.6", rimOf("#3A3D42"), 1);
  const s24 = cord("M14 7V2", STEEL, 1.2, 1.2) + form(box(4.6, 7, 13.4, 15, 2), c, 1.5) + rect(6.8, 9.4, 6.4, 4, 0.8, `fill="#BFE3D9"`) + line("M7 16.4H15.6M7 19H15.6", rimOf(c), 1.1);
  return { s: move(s, -0.6, 0), s24, ...declare(c) };
}

function canteen() {
  const c = "#68763F";
  const body = "M12 20C12 15 17 13 24 13C31 13 36 15 36 20L37 36C37 41 32 43.4 24 43.4C16 43.4 11 41 11 36Z";
  const s = cord("M28.6 7C34.4 7.6 35.6 11.6 33.4 14.6", STEEL, 1.2, 1.6) + rect(20.4, 8.6, 7.2, 6, 0, `fill="${STEEL}" ${ol()}`) + rect(19, 4, 10, 5.6, 1.6, `fill="${lo(STEEL)}" ${ol()}`) + line("M21 5.8H26", hi(STEEL), 1)
    + toned(body, c, "M30 13.8C34 14.8 36 16.6 36 20L37 36C37 40 34 42.2 29 43C32.4 38 32.4 22 30 13.8Z", "M15.6 34V20C15.6 18.4 16.6 17.4 18.2 16.8")
    + p("M11.6 25H36.3L36.7 31.4H11.3Z", SAND, ol(1.4)) + p("M30.8 25H36.3L36.7 31.4H31.4Z", mix(SAND, DARK, 0.2))
    + line("M13.4 26.6H34.6M13.4 29.8H34.8", lo(SAND), 0.7, `stroke-dasharray="1.4 1.4"`) + circ(24, 28.2, 2, `fill="${BRASS}" ${ol(1.1)}`) + circ(23.4, 27.6, 0.7, `fill="${hi(BRASS)}"`);
  const s24 = rect(9.6, 2, 4.8, 4.6, 1, `fill="${STEEL}" ${ol(1.2)}`) + form("M5.6 10C5.6 7.4 8.4 6.4 12 6.4C15.6 6.4 18.4 7.4 18.4 10L19 18.6C19 21 16 22.2 12 22.2C8 22.2 5 21 5 18.6Z", c, 1.5) + p("M5.4 12.6H18.6L18.8 15.8H5.2Z", SAND);
  return { s: tilt(7, s, 24, 26), s24, ...declare(c) };
}

function rucksack() {
  const c = "#6E7A45", roll = "#A63A2E";
  const body = "M9 22Q9 17.6 13.4 17.6H34.6Q39 17.6 39 22V40Q39 44.4 34.6 44.4H13.4Q9 44.4 9 40Z";
  const s = toned(box(7, 5.6, 34, 11, 5.5), roll, "M30 5.6H35.5Q41 5.6 41 11.1Q41 16.6 35.5 16.6H26C30 14 31.6 9.6 30 5.6Z", "M11.6 9.4C13 8 15 7.6 17.6 7.6")
    + cord("M15.6 5V17.6M32.4 5V17.6", LEATHER, 1.8)
    + toned(body, c, "M31 17.6H34.6Q39 17.6 39 22V40Q39 44.4 34.6 44.4H27C31.6 37 32.6 26 31 17.6Z", "M11.6 30V22.6")
    + form("M9 22Q9 17.6 13.4 17.6H34.6Q39 17.6 39 22V26.6Q24 32.6 9 26.6Z", hi(c), 1.6) + form(box(21, 26.4, 6, 5, 1.2), BRASS, 1.4)
    + form(box(15, 33.6, 18, 8, 2), lo(c), 1.6) + line("M17 35.6H31", lo(lo(c)), 1, `stroke-dasharray="1.6 1.6"`);
  const s24 = form(box(3.4, 2.4, 17.2, 5.8, 2.9), roll, 1.5) + form(box(4.6, 8.4, 14.8, 13.8, 2.4), c, 1.5) + line("M5.4 13.4Q12 16.4 18.6 13.4", lo(lo(c)), 1.2) + rect(10.6, 13.6, 2.8, 2.6, 0.6, `fill="${BRASS}"`);
  return { s, s24, ...declare(c) };
}

function mapTube() {
  const c = "#2F5C9A";
  const tube = "M5.6 36.6L34 6.4L41.6 13.6L13.2 43.8Z";
  const s = cord("M12 34C4 26 12 12 30 12", LEATHER, 1.6)
    + toned(tube, c, "M37.8 10L41.6 13.6L13.2 43.8L9.4 40.2Z", "M9.4 34.6L32 10.6")
    + form("M30.6 9.8L34.6 5.6Q36 4.2 37.6 5.6L42.4 10.2Q43.8 11.6 42.4 13.2L38.4 17.4Z", BRASS, 1.6) + line("M34.6 7.6L36.2 6", hi(hi(BRASS)), 1)
    + form("M4.4 37.6L8.6 33.4L16.4 40.8L12.2 45Q10.8 46.2 9.4 45L4.6 40.4Q3.2 39 4.4 37.6Z", lo(BRASS), 1.6)
    + line("M17 23.6L24.6 30.8M22.6 17.6L30.2 24.8", rimOf(c), 1.2);
  const s24 = form("M2.8 18.2L16.6 3.4L20.6 7.2L6.8 22Z", c, 1.5) + form("M15 4.8L17.4 2.4L21.6 6.4L19.2 8.8Z", BRASS, 1.3) + form("M2.2 18.8L4.4 16.4L8.6 20.4L6.4 22.6Z", BRASS, 1.3);
  return { s: move(s, 0, -1), s24, ...declare(c) };
}

function gloves() {
  const c = "#C9A872", ink = "#26375F";
  const glove = (x, y, rot) => `<g transform="rotate(${rot} ${x + 9} ${y + 14})">` + toned(`M${x + 3} ${y + 27}V${y + 11}C${x + 1} ${y + 9.6} ${x - 1} ${y + 6} ${x + 0.6} ${y + 4.6}C${x + 2.6} ${y + 3} ${x + 4} ${y + 6} ${x + 4.6} ${y + 7.6}V${y + 2.4}C${x + 4.6} ${y - 0.6} ${x + 8.2} ${y - 0.6} ${x + 8.2} ${y + 2.4}V${y + 1}C${x + 8.2} ${y - 2} ${x + 11.8} ${y - 2} ${x + 11.8} ${y + 1}V${y + 2.4}C${x + 11.8} ${y - 0.4} ${x + 15.4} ${y - 0.4} ${x + 15.4} ${y + 2.6}V${y + 5.4}C${x + 15.4} ${y + 3} ${x + 18.6} ${y + 3} ${x + 18.6} ${y + 6}V${y + 16}C${x + 18.6} ${y + 20} ${x + 17} ${y + 22} ${x + 16} ${y + 23.6}V${y + 27}Z`, c, "", `M${x + 6} ${y + 12}V${y + 20}`)
    + p(`M${x + 4.6} ${y + 2.4}C${x + 4.6} ${y - 0.6} ${x + 8.2} ${y - 0.6} ${x + 8.2} ${y + 2.4}V${y + 6}H${x + 4.6}ZM${x + 8.2} ${y + 1}C${x + 8.2} ${y - 2} ${x + 11.8} ${y - 2} ${x + 11.8} ${y + 1}V${y + 5}H${x + 8.2}ZM${x + 11.8} ${y + 2.6}C${x + 11.8} ${y - 0.4} ${x + 15.4} ${y - 0.4} ${x + 15.4} ${y + 2.6}V${y + 6}H${x + 11.8}Z`, ink, `opacity=".85"`)
    + form(box(x + 1.6, y + 24.4, 16, 5.6, 1.6), lo(c), 1.6) + `</g>`;
  const s = cord("M24 6.6C22 2.6 28 2.6 26.6 7.6", STEEL, 1.4) + glove(4.6, 11.6, -14) + glove(24.4, 11.6, 14);
  const g24 = (x, rot) => `<g transform="rotate(${rot} ${x + 4} 12)">` + form(`M${x + 1} 21V9C${x} 8 ${x - 0.6} 6.6 ${x + 0.4} 6C${x + 1.4} 5.4 ${x + 2} 6.6 ${x + 2.2} 7.4V5C${x + 2.2} 3 ${x + 8.6} 3 ${x + 8.6} 5.6V14C${x + 8.6} 17 ${x + 8} 18 ${x + 7.6} 19V21Z`, c, 1.5) + p(`M${x + 2.4} 4.6H${x + 8.4}V7.6H${x + 2.4}Z`, ink) + `</g>`;
  const s24 = g24(2.6, -12) + g24(13, 12);
  return { s, s24, ...declare(c) };
}

function batWings() {
  const c = "#5A4580";
  const wing = (k) => { const m = k * 0.95; return `M${24 + m * 2} 20C${24 + m * 8} 10 ${24 + m * 16} 6.6 ${24 + m * 21.6} 9C${24 + m * 20} 13 ${24 + m * 21} 18 ${24 + m * 21.6} 22C${24 + m * 18.6} 21 ${24 + m * 16.6} 22.6 ${24 + m * 15.6} 26C${24 + m * 13} 24 ${24 + m * 10.6} 25.6 ${24 + m * 9.6} 29.6C${24 + m * 7.6} 27 ${24 + m * 4.6} 27.6 ${24 + m * 2} 31Z`; };
  const s = [-0.95, 0.95].map((m) => toned(wing(m / 0.95), c, "", "") + line(`M${24 + m * 2.6} 20.6C${24 + m * 9} 15 ${24 + m * 15} 11.6 ${24 + m * 20.6} 9.6M${24 + m * 3} 21.6C${24 + m * 8} 20 ${24 + m * 13} 22 ${24 + m * 15.4} 25.4M${24 + m * 3} 22.6C${24 + m * 6} 23 ${24 + m * 8.6} 26 ${24 + m * 9.6} 29`, rimOf(c), 1.1)).join("")
    + form("M20.6 18Q24 15.6 27.4 18V33Q24 35.4 20.6 33Z", lo(c)) + cord("M21 21L16 36.6M27 21L32 36.6", LEATHER, 1.6);
  const w24 = (m) => `M${12 + m * 1} 10C${12 + m * 4} 5 ${12 + m * 8} 3.4 ${12 + m * 10.6} 4.6C${12 + m * 10} 7 ${12 + m * 10.4} 9.4 ${12 + m * 10.6} 11.4C${12 + m * 8.6} 11 ${12 + m * 7.6} 12 ${12 + m * 7} 13.6C${12 + m * 5.6} 12.6 ${12 + m * 4.4} 13.6 ${12 + m * 4} 15.6C${12 + m * 3} 14.4 ${12 + m * 2} 14.6 ${12 + m * 1} 16Z`;
  const s24 = form(w24(-1), c, 1.5) + form(w24(1), c, 1.5) + form("M10.2 9.4Q12 8.2 13.8 9.4V17Q12 18.2 10.2 17Z", lo(c), 1.3);
  return { s: move(s, 0, 3.4), s24, ...declare(c) };
}

const BACK = {
  "back-strap-olive": () => strap("#6E7A45", "#E3CFA2", "mountain"),
  "back-strap-coyote": () => strap("#B08A55", "#2E7A4F", "key"),
  "back-antenna-whip": () => antenna(false),
  "back-antenna-pennant": () => antenna(true),
  "back-papel": papel,
  "back-radio": radio,
  "back-canteen": canteen,
  "back-rucksack": rucksack,
  "back-maptube": mapTube,
  "back-gloves": gloves,
  "back-batwings": batWings,
};

/* The portrait of a piece of gear, by its id, or null for one not drawn here. */
const DRAW = { ...HEAD, ...FACE, ...NECK, ...BACK };
export const GEAR_IDS = Object.keys(DRAW);
export const gearPortrait = (id) => (DRAW[id] ? DRAW[id]() : null);
export { gearPortrait as portrait };
export { svgOf } from "./kit.mjs";
