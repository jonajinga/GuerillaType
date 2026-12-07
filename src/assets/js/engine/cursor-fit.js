/* Where the letters stand inside the line, for the cursor.
 *
 * A cursor is placed from the top of its letter's box, and every shape
 * is a few em from there. Fonts disagree about where their capitals,
 * their ascenders and their descenders sit inside that box, and the line
 * height moves the line's own top, so one set of numbers put the cursor
 * low or short in some fonts (the owner's report of December 7, 2026).
 *
 * This measures the typing font once (a canvas, never the page's
 * layout) and writes where its glyphs stand, in em of the text, as
 * custom properties on the text box. typing-surface.css reads them in
 * every cursor shape, the pace cursor and the Depot cursor's drawing,
 * with the old numbers as the fallback.
 *
 *   --tt-gt    top of the tallest letters (ascenders), down from the
 *              cursor's top
 *   --tt-gh    height from there to the bottom of the descenders
 *   --tt-gb    the baseline, down from the cursor's top
 *   --tt-gct   top of a capital letter, down from the cursor's top
 *   --tt-gcap  a capital letter's height
 *   --tt-gl    top of the line box, down from the cursor's top
 *
 * It runs where the renderer rebuilds its measures (a new text, a size, a
 * font swapping in, a resize), and in Settings' preview; never on a key.
 * The practice page's first paint (partials/practice/typing-shell.njk)
 * does the same sum, so the cursor does not move when the module loads.
 */

const SAMPLE = "Hdgp";
let cv = null;

/* Ink and font extents for one font, in px at its own size. Measured
   afresh each time: a family still arriving is measured in its stand-in,
   and a cache keyed by the font's name would keep those numbers once the
   family is in. A canvas measure costs a few microseconds, and this runs
   only where the renderer rebuilds its measures. */
function metricsFor(font) {
  try {
    if (!cv) cv = document.createElement("canvas");
    const g = cv.getContext("2d");
    g.font = font;
    const a = g.measureText(SAMPLE), h = g.measureText("H");
    const m = { fa: a.fontBoundingBoxAscent, fd: a.fontBoundingBoxDescent, ia: a.actualBoundingBoxAscent, id: a.actualBoundingBoxDescent, cap: h.actualBoundingBoxAscent };
    return m.fa >= 0 && m.fd >= 0 && m.ia > 0 && m.cap > 0 && m.fa + m.fd > 0 ? m : null;
  } catch { return null; }
}

const em = (px, size) => (Math.round(px / size * 1e4) / 1e4) + "em";

/* `box` is the text's element, `cs` its computed style, `rectH` the
   height of one letter's rect (the cursor's top is that rect's top). */
export function fitCursor(box, cs, rectH) {
  const size = parseFloat(cs.fontSize);
  if (!(size > 0) || !(rectH > 0)) return;
  const font = cs.font || `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const lh = parseFloat(cs.lineHeight);
  const L = lh > 0 ? lh : rectH;
  const m = metricsFor(font);
  if (!m) return;
  /* A letter's rect is the font's own box (ascent plus descent), or a
     whole line where the letters are inline blocks (the tape); the
     baseline sits where the font's box does inside it. */
  const base = (rectH - (m.fa + m.fd)) / 2 + m.fa;
  const v = [em(base - m.ia, size), em(m.ia + m.id, size), em(base, size), em(base - m.cap, size), em(m.cap, size), em((rectH - L) / 2, size)];
  const key = v.join(" ");
  if (box._ttFit === key) return;
  box._ttFit = key;
  const s = box.style;
  s.setProperty("--tt-gt", v[0]);
  s.setProperty("--tt-gh", v[1]);
  s.setProperty("--tt-gb", v[2]);
  s.setProperty("--tt-gct", v[3]);
  s.setProperty("--tt-gcap", v[4]);
  s.setProperty("--tt-gl", v[5]);
}
