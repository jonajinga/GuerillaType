/* The picture of a day's picks (plans/todays-picks.md, "Sharing and
   comparing"; T4): a square picture of the day's set as the person has
   typed it, drawn in the browser, for the person to post wherever they
   like, as the daily run's is (share/daily-picture.js).

   What it holds, and nothing else (checked by scripts/check-today.mjs):
   the site's name and "today's picks", the date, the count of the set
   typed, a line for each of the six picks with its kind, a block filled
   for a pick typed and hollow for one not, and the speed of its run in
   the person's unit, and the site's address. No handle, no name, and
   none of the words of any pick: the model below has no place for
   them. The blocks are drawn as shapes, never typed as characters, so
   there is no emoji.

   The look is the share cards' (lib/og/theme.js, copied to
   /assets/js/og/ by the build and loaded with the picture). Nothing
   here is sent anywhere; share/today-share.js hands the picture to the
   device's own share or to the clipboard, when the person presses
   Share today.

   No import at the top, so node can test the model and the drawing. */

export const SIZE = 1080;
export const TITLE = "GuerillaType today's picks";
export const LEGEND = "Filled: a pick typed. Hollow: not yet.";
const PAD = 72;
const FONT = "GT Daily Picture";
const SPEED = /^\d[\d,]*(?:\.\d{1,2})? (?:wpm|cpm|wps|cps|wph)$/;
const KIND = /^[\p{L}][\p{L} -]{1,29}$/u;

/* "December 12, 2026" for a day "2026-12-12". */
export function dayText(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day))) return "";
  const d = new Date(`${day}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/* The picture's model: { title, date, count, rows: [{ kind, speed }] },
   or null when any part is not what it should be. `rows` is one entry
   for each pick of the set in order: its kind's word ("Quote") and the
   speed of its run as the person reads it ("61 wpm"), or null for a
   pick not typed. */
export function todayModel({ day, rows } = {}) {
  const date = dayText(day);
  if (!date || !Array.isArray(rows) || rows.length < 1 || rows.length > 8) return null;
  if (!rows.every((r) => r && typeof r.kind === "string" && KIND.test(r.kind) && (r.speed == null || (typeof r.speed === "string" && SPEED.test(r.speed))))) return null;
  const typed = rows.filter((r) => r.speed != null).length;
  return { title: TITLE, date, count: `${typed}/${rows.length}`, typed, rows: rows.map((r) => ({ kind: r.kind, speed: r.speed == null ? null : r.speed })) };
}

/* The words a reader hears for the picture. */
export function pictureAlt(m) {
  const lines = m.rows.map((r) => (r.speed ? `${r.kind}, ${r.speed}` : `${r.kind}, not typed`));
  return `Your picks of ${m.date}: ${m.typed} of ${m.rows.length} typed. ${lines.join(". ")}.`;
}

/* Draw the model on a 2D context of SIZE by SIZE, in `theme` (the share
   cards' lib/og/theme.js: { COLORS, SITE }). Only these strings are
   drawn: the title, the date, "Typed", the count, each kind and speed,
   the legend and the site's address; the blocks are shapes. */
export function drawToday(ctx, m, theme, font = FONT) {
  const { COLORS, SITE } = theme;
  const face = (w, px) => `${w} ${px}px "${font}", Inter, system-ui, sans-serif`;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.textBaseline = "alphabetic";
  const text = (s, x, y, w, px, color, room = SIZE - PAD - x, align = "left") => { ctx.font = face(w, px); ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y, room); };
  text(m.title, PAD, 132, 600, 52, COLORS.fg);
  text(m.date, PAD, 190, 400, 34, COLORS.muted);
  text("Typed", PAD, 284, 400, 34, COLORS.muted);
  text(m.count, PAD, 384, 600, 92, COLORS.fg);
  /* A line for each pick: its block, its kind, and its speed at the
     right. The lines share the room between the count and the legend. */
  const top = 452, room = 440, step = Math.min(76, Math.floor(room / m.rows.length)), size = Math.min(44, step - 20), line = 6;
  m.rows.forEach((r, i) => {
    const y = top + i * step, r8 = Math.max(4, Math.round(size / 8));
    ctx.beginPath();
    if (r.speed) {
      if (ctx.roundRect) ctx.roundRect(PAD, y, size, size, r8); else ctx.rect(PAD, y, size, size);
      ctx.fillStyle = COLORS.fg;
      ctx.fill();
    } else {
      const h = line / 2;
      if (ctx.roundRect) ctx.roundRect(PAD + h, y + h, size - line, size - line, r8); else ctx.rect(PAD + h, y + h, size - line, size - line);
      ctx.lineWidth = line;
      ctx.strokeStyle = COLORS.fg;
      ctx.stroke();
    }
    const base = y + size - 8;
    text(r.kind, PAD + size + 28, base, 400, 38, COLORS.fg, 520);
    if (r.speed) text(r.speed, SIZE - PAD, base, 600, 38, COLORS.fg, 300, "right");
  });
  text(LEGEND, PAD, 944, 400, 30, COLORS.muted);
  ctx.fillStyle = COLORS.rule;
  ctx.fillRect(PAD, 978, SIZE - 2 * PAD, 2);
  text(SITE.domain, PAD, 1028, 400, 30, COLORS.muted);
}

/* The cards' Inter, from the files the share cards already use; without
   them the picture is drawn in the system's sans-serif. */
let fonts = null;
function loadFonts() {
  if (!fonts) {
    fonts = (async () => {
      if (typeof FontFace === "undefined" || typeof document === "undefined" || !document.fonts) return;
      const faces = [["400", "inter-400.ttf"], ["600", "inter-600.ttf"]].map(([weight, file]) => new FontFace(FONT, `url(/assets/fonts/og/${file})`, { weight }));
      const done = await Promise.allSettled(faces.map((f) => f.load()));
      done.forEach((d, i) => { if (d.status === "fulfilled") document.fonts.add(faces[i]); });
    })().catch(() => {});
  }
  return fonts;
}

/* The picture as a PNG blob. */
export async function todayPng(m) {
  const [theme] = await Promise.all([import("../og/theme.js"), loadFonts()]);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  drawToday(ctx, m, theme);
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
  if (!blob) throw new Error("the picture could not be made");
  return blob;
}
