/* A badge for every achievement, made from data (plans/avatar-engine.md,
   section 3, item 6; the board approved by the coordinating session in
   the owner's place, December 26, 2026).

   A badge is a struck piece in the rank's brass. What the catalog already
   says of an achievement makes it: its family gives the shape (the
   medals' twelve, honors/medal-art.js) and the emblem (the family's own
   icon), and its place on its ladder gives a grade, one to five
   (engine/achievement-families.js, badgeGrade). The piece grows richer
   with its grade, so that a first keystroke and a year of practice are
   not one piece:

     1  a plain piece
     2  a raised rim, with a dark line inside it
     3  a row of light beads on a rim of the darker brass
     4  short rays behind the piece
     5  finer rays, the beads, and a polished field

   An achievement on no ladder has no grade (0). It is the plain piece
   with a sign of its own, a small star set on its shoulder, and never a
   rim or beads, so that it is not taken for the lowest grade of a ladder.

   The emblem is dark on the brass, 4.4 to 1 against it and 5.8 to 1 on
   the polished field. The brass keeps its color in both themes
   (art/STANDARD.md); the rays carry an edge of the lighter brass so that
   they hold on a dark page. A badge has no ribbon and no drape, so it is
   not taken for a medal, and it is brass through, so it is not taken for
   a rank's insignia, which is ink.

   Never smaller than 32 px: below that the grades run together, so a
   smaller place keeps the mark it has. Drawn for its size, two ways: 32
   to 47 px with heavier lines and no beads' second line, 48 px and up in
   full. A picture with no words of its own, so aria-hidden; whatever
   names an achievement says so beside it. Pure: strings out. */

export const BADGE_MIN_PX = 32;
export const BADGE_BRASS = "#A27A0C", BADGE_HI = "#B39238", BADGE_LO = "#7E5F09", BADGE_LINE = "#3A2E12", BADGE_INK = "#1F1A0E";
const BRASS = BADGE_BRASS, HI = BADGE_HI, LO = BADGE_LO, LINE = BADGE_LINE, INK = BADGE_INK;

/* Each family's emblem: the one path of its icon (src/assets/img/icons/,
   on a 20 unit grid), kept here so that a badge is drawn where no icon
   sprite is: a results card, a public profile. npm run badges fails if
   one differs from its icon. */
export const BADGE_EMBLEMS = Object.freeze({
  "gauge": "M.8 16.3v-3.8a9.2 9.2 0 0 1 18.4 0v3.8zm16.9-3.8v1.3h-6.2a2 2 0 0 0 0-1.6l2.9-5-.8-.5-3.5 4.6H10a1.7 1.7 0 0 0-1.5 2.4H2.3v-1.2q0-3.2 2.3-5.4A7 7 0 0 1 10 4.8q3.2 0 5.4 2.3a7 7 0 0 1 2.3 5.4",
  "aim": "M10.23.67h-.46a.67.67 0 0 0-.67.66v1.9A6.8 6.8 0 0 0 3.23 9.1h-1.9a.67.67 0 0 0-.66.67v.46c0 .37.3.67.66.67h1.9a6.8 6.8 0 0 0 5.87 5.87v1.9c0 .36.3.66.67.66h.46c.37 0 .67-.3.67-.66v-1.9a6.8 6.8 0 0 0 5.87-5.87h1.9c.36 0 .66-.3.66-.67v-.46c0-.37-.3-.67-.66-.67h-1.9a6.8 6.8 0 0 0-5.87-5.87v-1.9c0-.36-.3-.66-.67-.66m4.81 8.43a5.1 5.1 0 0 0-4.14-4.15v.38c0 .37-.3.67-.67.67h-.46a.6.6 0 0 1-.47-.2.6.6 0 0 1-.2-.47v-.38A5.1 5.1 0 0 0 4.96 9.1h.37q.28 0 .47.2.2.19.2.47v.46c0 .37-.3.67-.67.67h-.37a5.1 5.1 0 0 0 4.14 4.14v-.37c0-.37.3-.67.67-.67h.46c.37 0 .67.3.67.67v.37a5.1 5.1 0 0 0 4.14-4.14h-.37a.67.67 0 0 1-.67-.67v-.46q0-.28.2-.47.19-.2.47-.2zM8.7 10a1.3 1.3 0 1 1 2.6 0 1.3 1.3 0 1 1-2.6 0",
  "endurance": "M3.5.8h13q.4 0 .7.2.3.3.3.8v.1a1 1 0 0 1-1 1h-.7v2.4C15.8 8 12 8.8 12 10c0 1.2 3.8 2 3.8 4.7v2h.7a1 1 0 0 1 1 1v.6q0 .3-.3.7l-.7.3h-13a1 1 0 0 1-1-1v-.6q.1-1 1-1h.7v-2C4.2 12 8 11.2 8 10c0-1.2-3.8-2-3.8-4.7V3h-.7a1 1 0 0 1-1-1v-.1q.1-1 1-1M14.3 4H5.7v1.3q0 1 1.8 2 2 1.5 2 2.7 0 1.2-2 2.6-1.8 1.2-1.8 2V16h.8c.2-2 2.4-2.9 3.5-3.8 1.1 1 3.3 1.7 3.5 3.8h.8v-1.3q0-1-1.8-2-2-1.5-2-2.7 0-1.2 2-2.6 1.8-1.2 1.8-2z",
  "flame": "M17 12.5C17 7.2 11 5 10.7.7c-1.4 2.8-1 5.6-2.5 8Q7 8.5 6 6.2c-1.3 2-3 3.8-3 6.6 0 3.9 3 6.5 7 6.5 4 0 7-2.6 7-6.8m-4.5-5.7q3 3.5 3 5.7 0 5.4-5.5 5.3-2.4 0-4-1.4-1.5-1.4-1.5-3.6 0-1.5 1.4-3.8.8 1 2 1.1l1 .2.5-.8Q10.4 8 11 5zm.3 8c0-1.8-2.1-2.5-2.6-4-.7 1.9-3 2.2-3 4Q7.3 17 10 17q2.7 0 2.8-2.2",
  "totals": "M17.33 1.33H2.67c-1.02 0-1.84.82-1.84 1.84v13.66c0 1.02.82 1.84 1.84 1.84h14.66c1.02 0 1.84-.82 1.84-1.84V3.17c0-1.02-.82-1.84-1.84-1.84m.34 3.87V3.17q0-.34-.34-.34H2.67q-.34 0-.34.34V5.2h1.88v-.28a1 1 0 0 1 1-1h.25a1 1 0 0 1 1 1v.28h.92v-.28a1 1 0 0 1 1-1h.25q.4 0 .7.29a1 1 0 0 1 .3.71v.28zm-5.21 5.34h.91v-.29c.01-.55.45-1 1.01-1h.24q.41.01.71.29a1 1 0 0 1 .3.71v.29h2.04V6.46H9.63v.29a1 1 0 0 1-1 1h-.25a1 1 0 0 1-1-1v-.29h-.92v.29a1 1 0 0 1-1 1h-.25a1 1 0 0 1-1-1v-.29H2.33v4.08h7.88v-.29a1 1 0 0 1 1-1h.25a1 1 0 0 1 1 1zm0 1.26h.91v.28a1 1 0 0 0 1.01 1h.24q.41 0 .71-.29a1 1 0 0 0 .3-.71v-.28h2.04v4.34q-.16.03-.34.03H2.67q-.18 0-.34-.03V11.8h7.88v.28a1 1 0 0 0 1 1h.25a1 1 0 0 0 1-1z",
  "lessons": "M13.5.9h-7q-.7 0-.7.7 0 .8.8.8h6.9q.6 0 .7-.7 0-.8-.7-.8m2 2.7h-11q-.8 0-.8.7a.7.7 0 0 0 .8.8h11a.7.7 0 0 0 0-1.5M3.8 6.4h12.6c1.3 0 2.4 1 2.4 2.4v7.9c0 1.3-1 2.4-2.4 2.4H3.7c-1.3 0-2.4-1-2.4-2.4V8.8c0-1.3 1-2.4 2.4-2.4m13.5 10-.9.2H3.7l-.9-.2V8.8q0-.9.9-.9h12.6q.9 0 .9.9zM6.9 14.6l2.3-6h1.7l2.2 6h-1.7l-.4-1.2H9l-.4 1.2zm3.6-2.5-.5-1.6-.5 1.6z",
  "challenges": "M18 2.5H2Q1 2.5.8 3.7v4.8q0 .5.4.8.3.4.8.4h.8v7.5H1.7q-.4 0-.6.2l-.3.6v.3q0 .8.9.9h4.1q.8 0 .9-.9V18q0-.8-.9-.8h-1V9.7h10.4v7.5h-1q-.8 0-.9.8v.3q0 .8.9.9h4.1q.8 0 .9-.9V18q0-.8-.9-.8h-1.1V9.7h.8q.5 0 .8-.4.4-.3.4-.8V3.7A1.2 1.2 0 0 0 18 2.5M2.7 4l-.4 1.3V4zm5.8 0L7.4 8.2H4.6L5.7 4zm3 0h2.9l-1.2 4.2h-2.8zm5.9 0-1.2 4.2h1.5V4z",
  "library": "M.6 3c3.55-.7 7.14-.1 9.4 1.7 2.26-1.8 5.85-2.4 9.4-1.7v12.4c-3.55-.7-7.14-.1-9.4 1.8-2.26-1.9-5.85-2.5-9.4-1.8zm8.46 2.87.21.17v8.12c-1.9-1.24-4.49-1.73-7.17-1.48v-8.4q4.3-.53 6.96 1.59m1.67.17v8.12c1.9-1.24 4.49-1.73 7.17-1.48v-8.4q-4.3-.53-6.96 1.59zm-6.51.56h2.25q.3 0 .52.21.2.22.21.51c0 .41-.32.73-.73.73H4.22a.8.8 0 0 1-.51-.21.8.8 0 0 1-.21-.51q0-.3.21-.52a.8.8 0 0 1 .51-.21m11.55 0h-2.25c-.4 0-.72.32-.72.73 0 .4.32.72.72.72h2.25c.41 0 .73-.32.73-.73a.8.8 0 0 0-.21-.51.8.8 0 0 0-.52-.21M4.22 9.8h2.25q.3 0 .52.21.2.22.21.52c0 .4-.32.72-.73.72H4.22a.7.7 0 0 1-.72-.72q0-.3.21-.52a.8.8 0 0 1 .51-.21m11.55 0h-2.25a.8.8 0 0 0-.51.21.8.8 0 0 0-.21.52c0 .4.32.72.72.72h2.25c.41 0 .73-.32.73-.72q0-.3-.21-.52a.8.8 0 0 0-.52-.21",
  "duels": "m4.44 1.13 4.84 5.22-1.02 1.11-4.52-4.88-1.25-.09.09 1.25 4.91 4.55-.83.89-1.17-1.17a1 1 0 0 0-.84-.31L1.13 4.44.87.87zm14.43 3.31.26-3.57-3.57.26-8.87 9.56-1.94-1.94-1.5 1.5 6.5 6.5 1.5-1.5-1.94-1.94zm-1.45-.7.09-1.25-1.25.09-8.15 8.79.52.52zm-6.6 9.6L15.5 9l1.25 1.25-4.55 4.55a1 1 0 0 0-.21-.29zM7 14.5 5.5 13l-2.78 2.78-.35-.03a1.88 1.88 0 0 0 0 3.75 1.88 1.88 0 0 0 1.85-2.22zm7.5-1.5L13 14.5l2.78 2.78q-.03.17-.03.34a1.88 1.88 0 1 0 1.53-1.84z",
  "games": "M7.67.83a3.84 3.84 0 0 0-.84 7.58v3.26H4.67a2.16 2.16 0 0 0-2.17 2.16v2.75c0 .58.23 1.13.63 1.54.41.4.96.63 1.54.63h10.66a2.2 2.2 0 0 0 1.54-.63c.4-.41.63-.96.63-1.54v-2.75a2.16 2.16 0 0 0-2.17-2.16H8.5V8.41a3.84 3.84 0 0 0 2.8-4.98l-.01-.01A3.8 3.8 0 0 0 7.67.83m0 5.17c.82 0 1.63-.27 2.29-.76q.04-.27.04-.57 0-2.34-2.33-2.34-2.34 0-2.34 2.34 0 .3.04.57a4 4 0 0 0 2.3.76M16 16.14q-.33.1-.67.11H4.67q-.34 0-.67-.11v-2.31q0-.27.2-.47a.6.6 0 0 1 .47-.19h10.66q.28 0 .47.19.2.2.2.47zm-2.6-2.41q-.31.33-.32.77.01.45.32.77a1.09 1.09 0 0 0 1.85-.77 1.07 1.07 0 0 0-1.08-1.08q-.45 0-.77.31",
  "discover": "M4.7 1.2h2.1a1 1 0 0 1 1 1v2q.6.1.6.8l.1 1.7h3l.1-1.7q0-.6.6-.8v-2q0-1 1-1h2.1a1 1 0 0 1 1 1v2q.6.1.7.8l1.7 10.9.2 1.3q.1.8-.2 1.2-.4.4-1.2.4h-5.2q-.8 0-1.2-.4-.4-.4-.3-1.2v-1.6l.4-4.8H8.8l.3 4.8.1 1.6q0 .8-.3 1.2-.4.4-1.2.4H2.5q-.9 0-1.2-.4-.3-.4-.2-1.2l.2-1.3L3 4.9q.1-.5.7-.7v-2q0-1 1-1m3 15.1h-5L4.6 5.7H7zm7.9-10.6 1.7 10.6h-5l.8-10.6z",
  "sparkle": "M19.8 4.2C17.1 3.6 16.5 3 16 .3c-.5 2.7-1.2 3.3-3.8 3.9 2.7.5 3.3 1.1 3.8 3.8.5-2.7 1.1-3.3 3.8-3.8M8 3.3c1.1 5.5 2.3 6.8 7.8 7.9-5.5 1-6.7 2.3-7.8 7.8-1.1-5.5-2.3-6.7-7.8-7.8C5.7 10 6.9 8.8 8 3.3"
});
/* The family's icon, by the family's id (engine/achievement-family-list.js). */
export const BADGE_ICON = Object.freeze({ speed: "gauge", accuracy: "aim", endurance: "endurance", streaks: "flame", volume: "totals", lessons: "lessons", challenges: "challenges", library: "library", duels: "duels", games: "games", exploration: "discover", special: "sparkle" });

const f2 = (n) => +n.toFixed(2);
const ring = (n, cx, cy, r, rot = -90) => Array.from({ length: n }, (_, i) => { const t = ((rot + (360 / n) * i) * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const starPts = (n, cx, cy, r, inner, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const t = ((rot + (180 / n) * i) * Math.PI) / 180, rr = i % 2 ? inner : r; return [cx + rr * Math.cos(t), cy + rr * Math.sin(t)]; });
/* A box with round corners, as points. */
function boxPts(x, y, w, h, rx) {
  const out = [], arc = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const t = ((a0 + i * 15) * Math.PI) / 180; out.push([cx + rx * Math.cos(t), cy + rx * Math.sin(t)]); } };
  arc(x + w - rx, y + rx, -90); arc(x + w - rx, y + h - rx, 0); arc(x + rx, y + h - rx, 90); arc(x + rx, y + rx, 180);
  return out;
}
/* A family's shape as the points of its outline, about (cx, cy), half-size r. */
export function badgeOutline(id, cx, cy, r) {
  switch (id) {
    case "speed": return ring(48, cx, cy, r);
    case "accuracy": return boxPts(cx - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8, r * 0.32);
    case "endurance": return ring(6, cx, cy, r);
    case "streaks": return starPts(5, cx, cy + r * 0.06, r * 1.12, r * 0.62);
    case "volume": return [[cx, cy - r * 1.08], [cx + r, cy], [cx, cy + r * 1.08], [cx - r, cy]];
    case "lessons": return boxPts(cx - r * 0.78, cy - r * 0.98, r * 1.56, r * 1.96, r * 0.2);
    case "library": return [[cx - r * 0.95, cy - r * 0.8], [cx + r * 0.95, cy - r * 0.8], [cx + r * 0.95, cy + r * 0.62], [cx, cy + r], [cx - r * 0.95, cy + r * 0.62]];
    case "challenges": {
      const out = [[cx - r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy - r * 0.9]];
      const q = (p0, c, p1) => { for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]); } };
      q([cx + r * 0.9, cy + r * 0.1], [cx + r * 0.9, cy + r * 0.8], [cx, cy + r * 1.05]);
      q([cx, cy + r * 1.05], [cx - r * 0.9, cy + r * 0.8], [cx - r * 0.9, cy + r * 0.1]);
      return out;
    }
    case "games": return ring(8, cx, cy, r * 1.02, -67.5);
    case "exploration": return starPts(8, cx, cy, r * 1.08, r * 0.86);
    case "duels": return ring(5, cx, cy + r * 0.06, r * 1.06);
    default: return starPts(4, cx, cy, r * 1.15, r * 0.62);
  }
}
const poly = (pts, paint) => `<polygon points="${pts.map(([x, y]) => `${f2(x)},${f2(y)}`).join(" ")}" ${paint} stroke-linejoin="round"/>`;
/* Points set evenly along an outline, `gap` apart, for the beads. */
function along(pts, gap) {
  const seg = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])]; });
  const total = seg.reduce((a, s) => a + s[2], 0), n = Math.max(6, Math.round(total / gap)), out = [];
  let k = 0, used = 0;
  for (let i = 0; i < n; i++) {
    const at = (total * i) / n;
    while (k < seg.length - 1 && used + seg[k][2] < at) { used += seg[k][2]; k++; }
    const [p, q, len] = seg[k], t = len ? (at - used) / len : 0;
    out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  }
  return out;
}

/* The badge of a family at a grade (1 to 5, or 0 for an achievement on no
   ladder), `size` px across; "" for a family not known. The box is 48
   units. */
export function badgeSvg(family, grade, { size = 48, cls = "" } = {}) {
  const icon = BADGE_ICON[family], d = icon && BADGE_EMBLEMS[icon];
  if (!d) return "";
  const px = Math.max(BADGE_MIN_PX, Math.round(Number(size) || 48)), s = px < 48;
  const g = Math.min(5, Math.max(0, Math.round(Number(grade) || 0))), rays = g >= 4, cx = 24, cy = 24;
  const r = rays ? 16 : s ? 21 : 20, w = s ? 4.8 : 4.2, beads = g === 3 || g === 5;
  let b = "";
  if (rays) {
    const fine = g === 5;
    b += poly(starPts(fine ? 16 : 12, cx, cy, 23, fine ? 18.6 : 18), `fill="${fine ? HI : BRASS}" stroke="${LINE}" stroke-width="${s ? 2 : 1.4}"`);
    /* An edge of the lighter brass inside the rays, so that they hold on a dark page. */
    if (!fine) b += poly(starPts(12, cx, cy, 20.6, 17), `fill="none" stroke="${HI}" stroke-width="${s ? 1.4 : 1}"`);
  }
  b += poly(badgeOutline(family, g === 0 ? cx - 1.5 : cx, g === 0 ? cy + 1.5 : cy, g === 0 ? r - 1.5 : r), `fill="${beads ? LO : g >= 2 ? HI : BRASS}" stroke="${LINE}" stroke-width="${s ? 3 : 2}"`);
  /* The raised rim: a band of the lighter brass, and the field within a dark line, so that a rimmed piece is plainly not a plain one. */
  if (g >= 2) b += poly(badgeOutline(family, cx, cy, r - w), `fill="${g === 5 ? HI : BRASS}" stroke="${LINE}" stroke-width="${s ? 1.5 : 1.1}"`);
  /* The beads: a row of light points on a rim of the darker brass, so that a beaded piece parts from a rimmed one at 32 px on every shape, the narrow ones too. */
  if (beads) b += along(badgeOutline(family, cx, cy, r - w / 2 - (s ? 0.2 : 0)), s ? 5.6 : 5).map(([x, y]) => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${s ? 1.7 : 1.6}" fill="${HI}"/>`).join("");
  /* The emblem fills the field: smaller within a rim, and smaller again within rays. */
  const es = s ? (rays ? 0.8 : g >= 2 ? 0.94 : 1.04) : rays ? 0.66 : g >= 2 ? 0.8 : 0.9;
  const ex = g === 0 ? cx - 1.5 : cx, ey = g === 0 ? cy + 1.5 : cy;
  b += `<path transform="translate(${f2(ex - 10 * es)} ${f2(ey - 10 * es)}) scale(${es})" fill="${INK}" fill-rule="evenodd" d="${d}"/>`;
  /* The sign of an achievement on no ladder: a small star on the piece's shoulder. */
  if (g === 0) b += poly(starPts(5, 39, 9.5, s ? 7.4 : 6.6, s ? 3.3 : 2.9), `fill="${HI}" stroke="${LINE}" stroke-width="${s ? 1.8 : 1.3}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg"${cls ? ` class="${cls}"` : ""} viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true" focusable="false" data-badge="${family}" data-grade="${g}">${b}</svg>`;
}
