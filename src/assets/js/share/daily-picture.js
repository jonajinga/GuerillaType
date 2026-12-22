/* The daily result's picture (release 56; plans/social.md, section 6;
   plans/boards.md, "Release 56"): a square picture of a finished Daily
   run, drawn in the browser, for the person to post wherever they like.

   What it holds, and nothing else (the plan's rule, checked by
   scripts/check-daily-result.mjs): the site's name and "daily run", the
   UTC day of the Daily and its language when it is not English, the
   speed in the person's unit, the accuracy, one block for each word,
   filled for a word left right and hollow for one left wrong, a line that says
   so, and the site's address. No handle, no name and none of the words
   of the run: the model below has no place for them. The blocks are
   drawn as shapes, never typed as characters, so there is no emoji.

   A word is hollow when it was wrong as you moved on (the board's
   56.3): any letter of it typed wrong and not put right, or skipped.
   A mistake put right before the next word leaves it filled.

   The look is the share cards' (lib/og/theme.js, copied to
   /assets/js/og/ by the build and loaded with the picture): ink on
   paper and the cards' Inter, in a square (56.4), with the date on it
   (56.5). Nothing here is sent anywhere; share/daily-share.js hands the
   picture to the device's own share or to the clipboard, when the
   person presses Share.

   No import at the top, so node can test the model and the drawing
   (scripts/check-daily-result.mjs hands drawDaily lib/og/theme.js). */

export const SIZE = 1080;
export const MAX_BLOCKS = 200;
export const LEGEND = "Filled: a word left right. Hollow: a word left wrong.";
export const TITLE = "GuerillaType daily run";
const PAD = 72;
const FONT = "GT Daily Picture";

/* Left right (true) or left wrong (false), one for each word of the text, in
   order. `typed` is the engine's result.typed (a skipped place reads as
   its own letter there), `skipped` its result.skippedSpans. */
export function wordBlocks(target, typed, skipped) {
  const text = Array.isArray(target) ? target.join(" ") : String(target || "");
  const spans = Array.isArray(skipped) ? skipped.filter((s) => Array.isArray(s) && s.length === 2) : [];
  const out = [];
  let start = 0;
  for (let i = 0; i <= text.length && out.length < MAX_BLOCKS; i++) {
    if (i < text.length && !/\s/.test(text[i])) continue;
    if (i > start) {
      let clean = Array.isArray(typed);
      for (let j = start; clean && j < i; j++) if (typed[j] !== text[j]) clean = false;
      if (clean && spans.some(([a, b]) => a < i && b > start)) clean = false;
      out.push(clean);
    }
    start = i + 1;
  }
  return out;
}

/* "November 15, 2026" for a UTC day "2026-11-15". */
export function dayText(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day))) return "";
  const d = new Date(`${day}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/* The picture's model: { title, date, speed, accuracy, blocks }, or null
   when any part is not what it should be. `speed` is the run's speed as
   the person reads it ("61 wpm"), `acc` its accuracy in percent, `day`
   the Daily's UTC day, `lang` the name of its language, or none for
   English. */
const SPEED = /^\d[\d,]*(?:\.\d{1,2})? (?:wpm|cpm|wps|cps|wph)$/;
const LANG_NAME = /^[\p{L}][\p{L} ]{1,29}$/u;
export function dailyModel({ speed, acc, blocks, day, lang } = {}) {
  const date = dayText(day);
  const a = Number(acc);
  if (!date || typeof speed !== "string" || !SPEED.test(speed) || !Number.isFinite(a) || a < 0 || a > 100) return null;
  if (!Array.isArray(blocks) || !blocks.length || blocks.length > MAX_BLOCKS || !blocks.every((b) => b === true || b === false)) return null;
  if (lang != null && (typeof lang !== "string" || !LANG_NAME.test(lang))) return null;
  /* Never 100% unless every key was right. */
  const pct = a >= 100 ? 100 : Math.min(99, Math.floor(a));
  return {
    title: TITLE,
    date: lang ? `${date} · ${lang}` : date,
    speed,
    accuracy: `${pct}%`,
    blocks: blocks.slice(),
  };
}

/* The words a reader hears for the picture. */
export function pictureAlt(m) {
  const clean = m.blocks.filter(Boolean).length;
  return `Your daily run, ${m.date}: ${m.speed}, ${m.accuracy} accuracy, ${clean} of ${m.blocks.length} words left right.`;
}

/* Where the blocks go: up to 10 a row, as large as fits the space. */
export function blockGrid(n, box = { x: PAD, y: 432, w: SIZE - 2 * PAD, h: 436 }) {
  const cols = Math.min(10, Math.max(1, n));
  const rows = Math.ceil(n / cols);
  const gap = rows > 10 ? 6 : 16;
  const size = Math.floor(Math.min(76, (box.w - (cols - 1) * gap) / cols, (box.h - (rows - 1) * gap) / rows));
  const cells = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    cells.push({ x: box.x + c * (size + gap), y: box.y + r * (size + gap), size });
  }
  return cells;
}

/* Draw the model on a 2D context of SIZE by SIZE, in `theme` (the share
   cards' lib/og/theme.js: { COLORS, SITE }). Only these strings are
   drawn: the title, the date, "Speed", the speed, "Accuracy", the
   accuracy, the legend and the site's address; the blocks are shapes. */
export function drawDaily(ctx, m, theme, font = FONT) {
  const { COLORS, SITE } = theme;
  const face = (w, px) => `${w} ${px}px "${font}", Inter, system-ui, sans-serif`;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  /* Each line held to its room: a long speed or language is narrowed,
     never run into the next. */
  const text = (s, x, y, w, px, color, room = SIZE - PAD - x) => { ctx.font = face(w, px); ctx.fillStyle = color; ctx.fillText(s, x, y, room); };
  const half = SIZE / 2 - PAD - 20;
  text(m.title, PAD, 132, 600, 52, COLORS.fg);
  text(m.date, PAD, 190, 400, 34, COLORS.muted);
  text("Speed", PAD, 284, 400, 34, COLORS.muted, half);
  text(m.speed, PAD, 384, 600, 92, COLORS.fg, half);
  text("Accuracy", SIZE / 2 + 20, 284, 400, 34, COLORS.muted);
  text(m.accuracy, SIZE / 2 + 20, 384, 600, 92, COLORS.fg);
  const line = 6;
  for (const [i, cell] of blockGrid(m.blocks.length).entries()) {
    const r = Math.max(4, Math.round(cell.size / 8));
    ctx.beginPath();
    if (m.blocks[i]) {
      if (ctx.roundRect) ctx.roundRect(cell.x, cell.y, cell.size, cell.size, r); else ctx.rect(cell.x, cell.y, cell.size, cell.size);
      ctx.fillStyle = COLORS.fg;
      ctx.fill();
    } else {
      const h = line / 2;
      if (ctx.roundRect) ctx.roundRect(cell.x + h, cell.y + h, cell.size - line, cell.size - line, r); else ctx.rect(cell.x + h, cell.y + h, cell.size - line, cell.size - line);
      ctx.lineWidth = line;
      ctx.strokeStyle = COLORS.fg;
      ctx.stroke();
    }
  }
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
export async function dailyPng(m) {
  const [theme] = await Promise.all([import("../og/theme.js"), loadFonts()]);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  drawDaily(ctx, m, theme);
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
  if (!blob) throw new Error("the picture could not be made");
  return blob;
}
