// Redrawn samples for the Shop's items, one or two of each kind, for the board
// in plans/shop-items.md. Nothing here is served or wired into the site.
// Run: node art/shop/draw.mjs   (writes shop-<name>-<size>.svg beside this file)
//
// The method is the service mark's and the medal's (art/service/draw-logbook.mjs,
// art/honor-mark/draw.mjs): each drawing is written by script on a 48 grid (96 px
// shows the same grid at twice the size; 24 px is its own drawing on a 24 grid),
// in fixed colors of its own, with the family's dark warm outline, three tones
// to a form and one light from the top left.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mix } from "../tokens.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +(+n).toFixed(2);

/* The family's line and tones. */
export const EDGE = "#3A2E12";
const hi = (c) => mix(c, "#FFF8EC", 0.18), lo = (c) => mix(c, "#1A0E06", 0.22), rim = (c) => mix(c, "#FFFFFF", 0.5);
const ol = (w = 2) => `stroke="${EDGE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, c, w, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
/* A cord, a rim or a wire: the color over a wider dark line, so it is outlined on both sides. */
const cord = (d, c, w = 1.8) => line(d, EDGE, w + 2) + line(d, c, w);
const circ = (cx, cy, r, a) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${a}/>`;
const star = (cx, cy, R, r = R * 0.42, rot = -90) => "M" + Array.from({ length: 10 }, (_, i) => { const a = (rot + i * 36) * Math.PI / 180, q = i % 2 ? r : R; return `${f(cx + q * Math.cos(a))} ${f(cy + q * Math.sin(a))}`; }).join("L") + "Z";
const tilt = (deg, s, cx = 24, cy = 24) => `<g transform="rotate(${deg} ${cx} ${cy})">${s}</g>`;

const BRASS = "#CFA032", STEEL = "#8C949B", WOOD = "#A47A48", LEATHER = "#7A4E2D", OLIVE = "#68763F", SAND = "#C9B67A", CREAM = "#F1E6C8";

/* ---- Head: a beret. Red with the gold star keeps its red and gold. ---- */
function beret(k, { body = "#B8282E", pin = "star", dark = false } = {}) {
  const dome = "M6.5 30 C3.5 19 14 9.5 27 10 C39.5 10.5 46.5 19 43.5 27.5 C42.5 30.5 39 31.6 35 31.5 L10 33 C8 33 7 32 6.5 30Z";
  let s = line("M27.5 10 L29 6.6", EDGE, 2.6) + p(dome, body)
    + p("M43.5 27.5 C42.5 30.5 39 31.6 35 31.5 L19 32.4 C29 30.5 38 26 40.5 16.5 C43.6 19.6 44.8 23.8 43.5 27.5Z", lo(body))
    + line("M10.5 23 C12.5 16.5 18.5 13 25.5 12.8", dark ? rim(body) : hi(body), 2.2)
    + (dark ? line(dome, rim(body), 3.4, `opacity=".75"`) : "") + p(dome, "none", ol());
  // the band
  s += p("M9 31.4 L35.4 30 C36.4 31.6 36.6 33.6 35.8 35.2 L9.8 36.8 C8.6 35.2 8.4 33 9 31.4Z", lo(lo(body)), ol());
  if (dark) s += line("M10.6 32.6 L34 31.4", rim(body), 1);
  s += pin === "star"
    ? p(star(17.5, 23.5, 5.2), "#E2B227", ol(1.2)) + p(star(17.5, 23.5, 2.2), mix("#E2B227", "#FFFFFF", 0.45))
    : circ(17.5, 24, 2.6, `fill="${BRASS}" ${ol(1.2)}`) + circ(16.8, 23.3, 0.9, `fill="${hi(BRASS)}"`);
  return tilt(-6, s, 24, 22);
}
function beret24({ body = "#B8282E" } = {}) {
  return `<g transform="rotate(-6 12 11)">` + p("M3 15 C1.6 9 7.5 4.6 13.6 5 C19.8 5.4 23.2 9.6 21.6 13.6 C21 15 19.4 15.6 17.6 15.6 L5 16.4 C3.8 16.4 3.2 16 3 15Z", body, ol(1.5))
    + p("M4.6 15.4 L17.8 14.6 L18 17.4 L5 18.2Z", lo(lo(body)), ol(1.2)) + p(star(8.8, 11.6, 3), "#E2B227") + `</g>`;
}

/* ---- Face: aviators. ---- */
function aviators(k) {
  const L = "M5 19 C5 16 8 15 13 15 C18 15 21 16.5 21 20 C21 26 17 31 12.5 31 C8 31 5 25 5 19Z";
  const R = "M43 19 C43 16 40 15 35 15 C30 15 27 16.5 27 20 C27 26 31 31 35.5 31 C40 31 43 25 43 19Z";
  const g = `<defs><linearGradient id="${k}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C3532"/><stop offset="1" stop-color="#5C9486"/></linearGradient></defs>`;
  let s = cord("M5.4 18 C3 17.6 1.8 19.4 2 22.4", BRASS, 1.4) + cord("M42.6 18 C45 17.6 46.2 19.4 46 22.4", BRASS, 1.4);
  for (const d of [L, R]) s += p(d, `url(#${k}a)`) + line(d, EDGE, 3.6) + line(d, BRASS, 1.5) ;
  s += cord("M18.6 16 Q24 13.4 29.4 16", BRASS, 1.4) + cord("M21 20.4 Q24 18.8 27 20.4", BRASS, 1.2);
  s += p("M8 18.6 L12 17.2 L9.6 24 L7.6 24.6Z", "#FFFFFF", `opacity=".5"`) + p("M30 18.6 L34 17.2 L31.6 24 L29.6 24.6Z", "#FFFFFF", `opacity=".5"`);
  s += line("M9 15.6 C11 15 14 15 17 15.6", hi(BRASS), 0.8) + line("M31 15.6 C33 15 36 15 39 15.6", hi(BRASS), 0.8);
  return g + tilt(-7, s, 24, 23);
}

/* ---- Neck: a compass on a cord. ---- */
function compass(k) {
  const g = `<defs><linearGradient id="${k}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi(BRASS)}"/><stop offset=".5" stop-color="${BRASS}"/><stop offset="1" stop-color="${lo(BRASS)}"/></linearGradient></defs>`;
  let s = cord("M15.5 2.5 C12.5 9 18 12.6 22.4 14.6", LEATHER, 1.8) + cord("M32.5 2.5 C35.5 9 30 12.6 25.6 14.6", LEATHER, 1.8);
  s += circ(24, 15.6, 2.7, `fill="none" ${ol(3.4)}`) + circ(24, 15.6, 2.7, `fill="none" stroke="${BRASS}" stroke-width="1.4"`);
  s += circ(24, 31, 13, `fill="url(#${k}a)" ${ol()}`) + circ(24, 31, 9.8, `fill="${CREAM}" stroke="${lo(BRASS)}" stroke-width="1.2"`);
  s += p("M33.6 28 A9.8 9.8 0 0 1 21.4 40.4 A12 12 0 0 0 33.6 28Z", mix(CREAM, "#1A0E06", 0.14));
  for (let i = 0; i < 8; i++) { const a = i * 45 * Math.PI / 180, r0 = i % 2 ? 8 : 7, r1 = 9; s += line(`M${f(24 + r0 * Math.sin(a))} ${f(31 - r0 * Math.cos(a))}L${f(24 + r1 * Math.sin(a))} ${f(31 - r1 * Math.cos(a))}`, EDGE, i % 2 ? 0.7 : 1.1); }
  s += `<g transform="rotate(32 24 31)">` + p("M24 23.4 L26.4 31 L21.6 31Z", "#C8372D", ol(0.9)) + p("M24 38.6 L26.4 31 L21.6 31Z", STEEL, ol(0.9)) + `</g>` + circ(24, 31, 1.3, `fill="${EDGE}"`);
  s += line("M16.6 27 A8.6 8.6 0 0 1 21.6 22.6", "#FFFFFF", 1.5, `opacity=".85"`);
  return g + s;
}
function compass24() {
  return cord("M8 1.5 C7 5 9.6 6.6 12 7.6", LEATHER, 1.2) + cord("M16 1.5 C17 5 14.4 6.6 12 7.6", LEATHER, 1.2)
    + circ(12, 15.4, 7, `fill="${BRASS}" ${ol(1.5)}`) + circ(12, 15.4, 4.6, `fill="${CREAM}"`)
    + `<g transform="rotate(32 12 15.4)">` + p("M12 11.2 L13.6 15.4 L10.4 15.4Z", "#C8372D") + p("M12 19.6 L13.6 15.4 L10.4 15.4Z", EDGE) + `</g>`;
}

/* ---- Back: a canteen. ---- */
function canteen(k) {
  const body = "M12 20 C12 15 17 13 24 13 C31 13 36 15 36 20 L37 36 C37 41 32 43.4 24 43.4 C16 43.4 11 41 11 36Z";
  let s = line("M28.6 7 C34.4 7.6 35.6 11.6 33.4 14.6", STEEL, 1.2)
    + `<rect x="20.4" y="8.6" width="7.2" height="6" fill="${STEEL}" ${ol()}/>`
    + `<rect x="19" y="4" width="10" height="5.6" rx="1.6" fill="${lo(STEEL)}" ${ol()}/>` + line("M21 5.8 H26", hi(STEEL), 1)
    + p(body, OLIVE)
    + p("M30 13.8 C34 14.8 36 16.6 36 20 L37 36 C37 40 34 42.2 29 43 C32.4 38 32.4 22 30 13.8Z", lo(OLIVE))
    + p("M15.2 19.4 C15.2 17.8 16.6 16.8 18.2 16.4 L17.4 37.6 C16 37.2 15 36.2 15 34.8Z", hi(OLIVE))
    + p(body, "none", ol())
    + p("M11.6 25 H36.3 L36.7 31.4 H11.3Z", SAND, ol(1.4)) + p("M30.8 25 H36.3 L36.7 31.4 H31.4Z", mix(SAND, "#1A0E06", 0.2))
    + line("M13.4 26.6 H34.6 M13.4 29.8 H34.8", lo(SAND), 0.7, `stroke-dasharray="1.4 1.4"`)
    + circ(24, 28.2, 2, `fill="${BRASS}" ${ol(1.1)}`) + circ(23.4, 27.6, 0.7, `fill="${hi(BRASS)}"`);
  return tilt(7, s, 24, 26);
}

/* ---- Flag: a camp flag on its pole. ---- */
function flag(k, { cloth = "#3E8E4F" } = {}) {
  const c = "M13.4 7.4 C20 4.6 26 11 33 8.2 C37 6.6 40 7 42.6 8 L42.6 24.4 C39 23 35.6 23.2 32.4 24.8 C25.4 28.2 20 21.4 13.4 24.4Z";
  let s = p(c, cloth)
    + p("M24 7.8 C27 9.6 30 9.4 33 8.2 L32.4 24.8 C29.4 26.2 26.4 25.4 23.6 23.8Z", lo(cloth))
    + p("M15 6.8 C17 6.2 19 6.4 20.6 7 L20.4 22.8 C18.6 22.2 17 22.4 15 23.4Z", hi(cloth))
    + p(star(37.4, 15.8, 3.4), CREAM) + p(c, "none", ol())
    + `<rect x="10.4" y="5" width="3.2" height="40" rx="1.6" fill="${WOOD}" ${ol()}/>` + line("M12.8 8 V43", lo(WOOD), 0.9)
    + circ(12, 4.6, 2.6, `fill="${BRASS}" ${ol(1.4)}`) + circ(11.3, 3.9, 0.8, `fill="${hi(BRASS)}"`);
  return tilt(5, s, 12, 44);
}
function flag24({ cloth = "#3E8E4F" } = {}) {
  return `<g transform="rotate(5 6 22)">` + p("M7 4 C10 2.6 13.6 5.6 17 4.2 C19 3.4 20.4 3.6 21.6 4 L21.6 12.4 C19.6 11.8 18 11.9 16.4 12.7 C13 14.2 10 11 7 12.4Z", cloth, ol(1.5))
    + `<rect x="5" y="2.4" width="2" height="20.6" rx="1" fill="${WOOD}" ${ol(1.2)}/>` + `</g>`;
}

/* ---- Face and body: a tattoo, sold as a flash card. ---- */
function tattoo(k) {
  const INKC = "#1F7F7A";
  let s = `<rect x="9" y="8" width="30" height="35" rx="2.2" fill="${CREAM}" ${ol()}/>`
    + p("M39 34 V40.8 A2.2 2.2 0 0 1 36.8 43 H30Z", mix(CREAM, "#1A0E06", 0.16))
    + p("M30 43 L39 34 L32.4 35.6Z", hi(CREAM), ol(1.2))
    + `<rect x="15" y="15" width="18" height="18" rx="3.4" fill="${mix(INKC, "#FFFFFF", 0.72)}" stroke="${INKC}" stroke-width="2"/>`
    + `<rect x="18.4" y="17.4" width="11.2" height="10.6" rx="2" fill="${CREAM}" stroke="${INKC}" stroke-width="1.5"/>`
    + line("M21.4 24.6 V20.6 H24.6 M24.6 22.6 H22.6", INKC, 1.3)
    + line("M15 37.4 H24", lo(SAND), 1)
    + `<rect x="18.5" y="4.6" width="11" height="6.2" rx=".8" fill="${SAND}" opacity=".92" ${ol(1.1)}/>`;
  return tilt(-6, s);
}

/* ---- Frame: the rope frame, a ring with nobody in it. ---- */
function frame(k) {
  const ROPE = "#C79A57", cy = 20.6, R = 15;
  let s = circ(24, cy, R, `fill="none" stroke="${EDGE}" stroke-width="8"`) + circ(24, cy, R, `fill="none" stroke="${ROPE}" stroke-width="5"`);
  // the lay of the rope: short slanted strands
  for (let i = 0; i < 30; i++) { const a = (i * 12) * Math.PI / 180, b = a + 0.22; s += line(`M${f(24 + (R - 2.2) * Math.cos(a))} ${f(cy + (R - 2.2) * Math.sin(a))}L${f(24 + (R + 2.2) * Math.cos(b))} ${f(cy + (R + 2.2) * Math.sin(b))}`, lo(ROPE), 0.9); }
  s += line(`M${f(24 - R + 0.6)} ${f(cy - 5.6)} A${R - 0.4} ${R - 0.4} 0 0 1 20 ${f(cy - R + 0.9)}`, hi(ROPE), 1.4, `opacity=".9"`);
  s += cord("M21 36.4 L17.6 43.6", ROPE, 2.4) + cord("M27 36.4 L30.4 43.6", ROPE, 2.4)
    + `<ellipse cx="24" cy="35.8" rx="5" ry="3.2" fill="${ROPE}" ${ol()}/>` + line("M20.8 36.2 Q24 33.8 27.2 36.2", lo(ROPE), 1);
  return s;
}

/* ---- Bandana: folded, as it is sold. ---- */
function bandana(k, { cloth = "#7C8A4E" } = {}) {
  const t = "M5 12 Q24 9.6 43 12 L25.6 40.4 Q24 42.4 22.4 40.4Z";
  let s = p(t, cloth) + p("M24 10.6 Q34 10.8 43 12 L25.6 40.4 Q24.8 41.6 24 41.6Z", lo(cloth))
    + p("M5 12 Q24 9.6 43 12 L40.4 16.2 Q24 14 7.6 16.2Z", hi(cloth))
    + line("M10.6 19.6 L23.6 37.6 M37.4 19.6 L24.6 37.6", CREAM, 0.9, `stroke-dasharray="1.6 1.6" opacity=".9"`)
    + line("M7.6 16.2 Q24 14 40.4 16.2", lo(lo(cloth)), 1.1)
    + p(t, "none", ol());
  return tilt(-7, s, 24, 25);
}

/* ---- Background: Mountain pass, as a small backdrop. ---- */
function background(k) {
  const id = `${k}c`;
  let s = `<defs><clipPath id="${id}"><rect x="4" y="10" width="40" height="28" rx="3"/></clipPath></defs><g clip-path="url(#${id})">`
    + `<rect x="4" y="10" width="40" height="28" fill="#BFD9E4"/>` + circ(34.5, 17, 3.4, `fill="#F4D58A"`)
    + p("M4 30 L14 16 L20 23 L27 13.6 L38 27 L44 22 V38 H4Z", "#7F93A6") + p("M27 13.6 L29.6 17 L27.4 18.4 L25.4 16.4Z M14 16 L16 18.4 L14.2 19.6 L12.6 18.2Z", "#F3F6F8")
    + p("M27 13.6 L38 27 L44 22 V38 H24Z", mix("#7F93A6", "#1A0E06", 0.18), `opacity=".7"`)
    + p("M4 31 C12 26 20 28 26 31 C32 28 38 27 44 29 V38 H4Z", "#5F7A45") + p("M26 31 C32 28 38 27 44 29 V38 H22Z", lo("#5F7A45"))
    + p("M19 38 C20 35 25 33.6 24.4 31.2 C24 29.8 22 29.4 22.6 28 L24 28 C23.8 29 26.6 29.6 27 31.4 C27.6 34 24.6 35.6 25 38Z", SAND)
    + `</g><rect x="4" y="10" width="40" height="28" rx="3" fill="none" ${ol()}/>`;
  return s;
}

/* ---- Nameplate: the brass plate. ---- */
function nameplate(k) {
  const g = `<defs><linearGradient id="${k}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi(BRASS)}"/><stop offset=".55" stop-color="${BRASS}"/><stop offset="1" stop-color="${lo(BRASS)}"/></linearGradient></defs>`;
  let s = `<rect x="3" y="15" width="42" height="17" rx="2.4" fill="url(#${k}a)" ${ol()}/>`
    + `<rect x="5.2" y="17.2" width="37.6" height="12.6" rx="1.2" fill="none" stroke="${lo(BRASS)}" stroke-width=".8"/>`
    + line("M6 17.6 H40", mix(BRASS, "#FFFFFF", 0.5), 0.9)
    + circ(8, 23.5, 1.3, `fill="${lo(BRASS)}" ${ol(0.8)}`) + circ(40, 23.5, 1.3, `fill="${lo(BRASS)}" ${ol(0.8)}`)
    // the rank, three chevrons, then the handle's line
    + line("M12 21.4 L14 23.4 L16 21.4 M12 24 L14 26 L16 24", EDGE, 1.2)
    + line("M19.4 23.6 H36", EDGE, 2.4) + line("M19.4 27.2 H29", lo(BRASS), 1.2);
  return g + tilt(-6, s);
}

/* ---- Cursor: the pencil. ---- */
function cursor(k) {
  const Y = "#E2B227", PINK = "#D9737F";
  let s = `<rect x="19.5" y="3" width="9" height="5.4" rx="2" fill="${PINK}" ${ol()}/>`
    + `<rect x="19.5" y="7.4" width="9" height="4.6" fill="${STEEL}" ${ol()}/>` + line("M19.5 9.7 H28.5", lo(STEEL), 0.8)
    + p("M19.5 12 H28.5 V33 L24 44 L19.5 33Z", Y) + p("M19.5 12 H22.2 V33 H19.5Z", hi(Y)) + p("M25.8 12 H28.5 V33 H25.8Z", lo(Y))
    + p("M19.5 33 Q21 31.6 22.2 33 Q24 31.4 25.8 33 Q27.2 31.6 28.5 33 L24 44Z", mix(WOOD, "#FFFFFF", 0.4)) + p("M25.8 33 Q27.2 31.6 28.5 33 L24 44Z", WOOD)
    + p("M22.5 40.3 L24 44 L25.5 40.3Z", EDGE) + p("M19.5 12 H28.5 V33 L24 44 L19.5 33Z", "none", ol());
  return tilt(12, s);
}

/* ---- Personal best effect: a signal flare. ---- */
function flare(k, { c = "#D8402F" } = {}) {
  const burst = (R, r) => "M" + Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5 - 90) * Math.PI / 180, q = i % 2 ? r : R; return `${f(31 + q * Math.cos(a))} ${f(16 + q * Math.sin(a))}`; }).join("L") + "Z";
  return line("M6 44 C12 38 17 33 21.6 26.6", EDGE, 3.4, `stroke-dasharray=".1 5.6"`) + line("M6 44 C12 38 17 33 21.6 26.6", mix(c, "#FFFFFF", 0.45), 2, `stroke-dasharray=".1 5.6"`)
    + p(burst(14, 6.6), c, ol()) + p(burst(8.6, 4.2), "#F4C542") + p(burst(4, 2.2), "#FFF6DC")
    + circ(41.6, 31.4, 1.5, `fill="${c}" ${ol(1)}`) + circ(15.6, 9.6, 1.3, `fill="#F4C542" ${ol(1)}`);
}

/* ---- Keyboard: a 60 percent board, seen from the front and a little above. ---- */
function keyboard(k, { caseC = "#4A4F55", caps = "#EFE7D2", accent = "#C8372D", second = "#68763F" } = {}) {
  let s = p("M3 15.4 Q3 13 5.4 13 H42.6 Q45 13 45 15.4 V34 Q45 36.6 42.4 36.6 H5.6 Q3 36.6 3 34Z", lo(caseC), ol())
    + p("M3 15.4 Q3 13 5.4 13 H42.6 Q45 13 45 15.4 V30.4 Q45 32.8 42.6 32.8 H5.4 Q3 32.8 3 30.4Z", caseC) + line("M5 14.3 H43", hi(caseC), 0.8);
  const rows = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.1], [1.9, 1, 1, 1, 1, 1, 1, 1, 1, 2.7], [1.3, 1.3, 6.2, 1.3, 1.3, 1.2]];
  const u = 2.55, gap = 0.45;
  rows.forEach((row, r) => { let x = 5.3; const y = 15.6 + r * 4.1; row.forEach((w, i) => {
    const wpx = w * u + (w - 1) * gap, c = (r === 0 && i === 0) ? accent : ((r === 1 && i === row.length - 1) || (r === 2 && i === row.length - 1)) ? second : caps;
    s += `<rect x="${f(x)}" y="${f(y + 0.7)}" width="${f(wpx)}" height="3" rx=".7" fill="${lo(c)}"/><rect x="${f(x)}" y="${f(y)}" width="${f(wpx)}" height="3" rx=".7" fill="${c}"/>`;
    x += wpx + gap; }); });
  return tilt(-7, s, 24, 25);
}
function keyboard24({ caseC = "#4A4F55", caps = "#EFE7D2", accent = "#C8372D" } = {}) {
  let s = `<rect x="1.6" y="6.6" width="20.8" height="11.8" rx="1.6" fill="${caseC}" ${ol(1.5)}/>`;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) s += `<rect x="${f(3.4 + i * 3)}" y="${f(8.4 + r * 2.9)}" width="2.2" height="2" rx=".4" fill="${r === 0 && i === 0 ? accent : caps}"/>`;
  return `<g transform="rotate(-7 12 12)">${s}</g>`;
}

/* ---- Keyboard part: a coiled cable, drawn as a cable. ---- */
function cable(k, { c = "#C8372D" } = {}) {
  let s = cord("M4 12 C8 12 9 20 12.6 25", c, 2);
  for (let i = 0; i < 7; i++) { const x = 15 + i * 3.3; s += `<ellipse cx="${f(x)}" cy="26" rx="3.6" ry="6.4" fill="none" stroke="${EDGE}" stroke-width="4"/><ellipse cx="${f(x)}" cy="26" rx="3.6" ry="6.4" fill="none" stroke="${i % 2 ? c : hi(c)}" stroke-width="2"/>`; }
  s += cord("M37.4 27 C40 31 40 36 37 40", c, 2)
    + `<rect x="1.6" y="5" width="6.4" height="8.4" rx="1.2" fill="${STEEL}" ${ol()}/>` + line("M3.4 7 H6.2", hi(STEEL), 1)
    + `<rect x="33.6" y="38.4" width="6" height="7" rx="1.2" fill="${STEEL}" ${ol()}/>` + `<rect x="32.8" y="36.6" width="7.6" height="3" rx="1" fill="${lo(STEEL)}" ${ol(1.2)}/>`;
  return s;
}

/* ---- Keyboard part: an artisan key, one keycap with a jungle leaf. ---- */
function artisan(k) {
  const CAP = "#EFE7D2", G = "#3E8E4F";
  let s = p("M7.6 38 L11.6 15.6 Q12.2 12.6 15.4 12.6 H32.6 Q35.8 12.6 36.4 15.6 L40.4 38 Q41 42 37.2 42 H10.8 Q7 42 7.6 38Z", mix(CAP, "#1A0E06", 0.2), ol())
    + p("M27 12.6 H32.6 Q35.8 12.6 36.4 15.6 L40.4 38 Q41 42 37.2 42 H31Z", mix(CAP, "#1A0E06", 0.34))
    + `<rect x="12.6" y="13.6" width="22.8" height="20.4" rx="3.6" fill="${CAP}" ${ol(1.2)}/>`
    + line("M15 16 H28", "#FFFFFF", 1, `opacity=".9"`)
    + p("M17 30 C15.6 22 21 17 31.4 16.6 C31.8 26 27 31.6 17 30Z", G, ol(1.2)) + p("M31.4 16.6 C31.8 26 27 31.6 17 30 C24 27.6 29 23 31.4 16.6Z", lo(G))
    + line("M17 30 C21.6 25.6 26.6 21 31.4 16.6", hi(G), 0.9);
  return s;
}

/* ---- Quarters: a rug, seen whole. ---- */
function rug(k, { c = "#C8372D" } = {}) {
  let s = "";
  for (let i = 0; i < 7; i++) { const y = 17 + i * 3; s += line(`M3.4 ${y} H6 M42 ${y} H44.6`, SAND, 1.6) ; }
  s += `<rect x="5.4" y="14" width="37.2" height="24" rx="2.4" fill="${c}" ${ol()}/>`
    + p("M36 14 H40.2 Q42.6 14 42.6 16.4 V35.6 Q42.6 38 40.2 38 H12 Q30 36 36 14Z", lo(c), `opacity=".8"`)
    + `<rect x="8.4" y="17" width="31.2" height="18" rx="1.2" fill="none" stroke="${SAND}" stroke-width="1.3"/>`
    + p("M24 19.6 L31 26 L24 32.4 L17 26Z", SAND) + p("M24 22.4 L28 26 L24 29.6 L20 26Z", c)
    + p(star(12.4, 26, 1.8), SAND) + p(star(35.6, 26, 1.8), SAND);
  return tilt(-8, s, 24, 26);
}

/* ---- Quarters: a kind, the stilt hut, as a thing and not a landscape. ---- */
function hut(k) {
  const THATCH = "#D9B15A", WALL = "#B98A52";
  let s = cord("M14 30 V44 M34 30 V44 M20 31 V44 M28 31 V44", WOOD, 1.6)
    + line("M36.4 31 L41 44 M39.4 31 L44 44", EDGE, 2.6) + line("M36.4 31 L41 44 M39.4 31 L44 44", WOOD, 1) + line("M37.6 34.6 H40.6 M38.8 38 H41.8 M40 41.4 H43", WOOD, 1)
    + `<rect x="9" y="29" width="30" height="3.4" rx="1" fill="${WOOD}" ${ol()}/>`
    + `<rect x="12" y="17" width="24" height="12.6" fill="${WALL}" ${ol()}/>` + p("M27 17 H36 V29.6 H27Z", lo(WALL), `opacity=".75"`)
    + line("M12 21 H36 M12 25 H36", lo(WALL), 0.7)
    + `<rect x="16" y="20.6" width="5.6" height="9" rx=".6" fill="${EDGE}"/>` + `<rect x="26" y="20.6" width="6" height="5" rx=".6" fill="#F4D58A" ${ol(1.1)}/>` + line("M29 20.6 V25.6", EDGE, 0.8)
    + p("M24 3.6 L42.6 17.4 Q43 18.6 41.6 18.6 H6.4 Q5 18.6 5.4 17.4Z", THATCH, ol()) + p("M24 3.6 L42.6 17.4 Q43 18.6 41.6 18.6 H26Z", lo(THATCH), `opacity=".8"`)
    + line("M24 6.6 L13 16.6 M24 8.6 L19 16.8 M24 8.6 V16.8", lo(THATCH), 0.8) + line("M22.6 6 L10.4 15.6", hi(THATCH), 1)
    + p("M24 3.6 L42.6 17.4 Q43 18.6 41.6 18.6 H6.4 Q5 18.6 5.4 17.4Z", "none", ol());
  return s;
}

/* ---- Quarters: a wall, as a sample chip with a turned corner. ---- */
function wall(k) {
  const B = "#A9AE52", id = `${k}c`;
  let s = `<defs><clipPath id="${id}"><path d="M8 7 H40 Q41 7 41 8 V32 L32 41 H8 Q7 41 7 40 V8 Q7 7 8 7Z"/></clipPath></defs><g clip-path="url(#${id})"><rect x="7" y="7" width="34" height="34" fill="${B}"/>`;
  for (let i = 0; i < 5; i++) { const x = 7 + i * 6.8; s += `<rect x="${f(x + 4.6)}" y="7" width="2.2" height="34" fill="${lo(B)}"/><rect x="${f(x + 0.8)}" y="7" width="1.2" height="34" fill="${hi(B)}"/>` + line(`M${f(x)} ${14 + (i % 2) * 9} h6.8 M${f(x)} ${31 + (i % 2) * 5} h6.8`, lo(lo(B)), 0.9); }
  s += `</g>` + p("M8 7 H40 Q41 7 41 8 V32 L32 41 H8 Q7 41 7 40 V8 Q7 7 8 7Z", "none", ol()) + p("M41 32 L32 41 L33 34 Q33.2 33 34.2 32.8Z", CREAM, ol(1.4));
  return tilt(-5, s);
}

export const SAMPLES = [
  { id: "head", kind: "Head", name: "Red beret with a gold star", today: "head-beret-owner", draw: beret, small: beret24 },
  { id: "head-navy", kind: "Head, a dark item", name: "Navy beret", today: "head-beret-navy", draw: (k) => beret(k, { body: "#26375F", pin: "disc", dark: true }), small: () => beret24({ body: "#26375F" }) },
  { id: "face", kind: "Face", name: "Aviators", today: "face-aviators", draw: aviators },
  { id: "neck", kind: "Neck", name: "Compass on a cord", today: "neck-compass", draw: compass, small: compass24 },
  { id: "back", kind: "Back", name: "Canteen", today: "back-canteen", draw: canteen },
  { id: "flag", kind: "Flag", name: "Camp flag, green", today: "flag-flag-green", draw: flag, small: flag24 },
  { id: "look", kind: "Face and body", name: "Key cap tattoo", today: "look-tattoo-key", draw: tattoo },
  { id: "frame", kind: "Frame", name: "Rope frame", today: "frame-rope", draw: frame },
  { id: "bandana", kind: "Bandana", name: "Olive drab bandana", today: "band-olive", draw: bandana },
  { id: "background", kind: "Background", name: "Mountain pass", today: "background-pass", draw: background },
  { id: "nameplate", kind: "Nameplate", name: "Brass plate", today: "nameplate-brass", draw: nameplate },
  { id: "cursor", kind: "Cursor", name: "Pencil", today: "cursor-pencil", draw: cursor },
  { id: "effect", kind: "Personal best effect", name: "Signal flare, red", today: "effect-flare-red", draw: flare },
  { id: "keyboard", kind: "Keyboard", name: "Keyboard, 60 percent", today: "keyboard-form-60", draw: keyboard, small: keyboard24 },
  { id: "cable", kind: "Keyboard part", name: "Coiled cable, red", today: "keyboard-cable-red", draw: cable },
  { id: "artisan", kind: "Keyboard part", name: "Artisan key, a jungle leaf", today: "keyboard-artisan-leaf", draw: artisan },
  { id: "rug", kind: "Quarters, a thing", name: "Rug, red", today: "q:rug-red", draw: rug },
  { id: "hut", kind: "Quarters, a style", name: "Stilt hut", today: "q:style-stilt", draw: hut },
  { id: "wall", kind: "Quarters, a wall", name: "Bamboo slats", today: "q:wall-bamboo", draw: wall },
];

export const svg = (sm, size) => {
  const small = size <= 24 && sm.small, box = small ? 24 : 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" width="${size}" height="${size}">${small ? sm.small() : sm.draw(`s${sm.id.replace(/[^a-z]/g, "")}${size}`)}</svg>`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const sm of SAMPLES) for (const size of sm.small ? [24, 48, 96] : [48, 96]) writeFileSync(join(OUT, `shop-${sm.id}-${size}.svg`), svg(sm, size) + "\n");
  console.log(`${SAMPLES.length} samples written`);
}
