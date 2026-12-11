/* The fingerprint of a page's state: what a picture of it shows, as the
   words, the places and the looks of its visible elements, so that the
   gate can tell when a picture no longer shows the page (a sentence
   changed, a button moved, a color moved) without comparing pixels.
   plans/guide-wiki.md, 3.1.

   inPage(frameSelector) runs in the page and returns one line for each
   visible element of the frame (or, with no frame, of the viewport):
   its tag, its own words, its box rounded to 2 px and relative to the
   frame, its color, its background color, its font size and the first
   family of its font. fingerprint() hashes the lines. The record keeps
   the hash, the number of elements, and up to 60 of the distinct words
   (40 characters each, sorted), so a mismatch can name what is new or
   gone. */
import { createHash } from "node:crypto";

export function inPage(arg) {
  const frameSel = arg && arg.frame, top = (arg && arg.top) || 0;
  const frameEl = frameSel ? document.querySelector(frameSel) : null;
  if (frameSel && !frameEl) return { error: `no element matches ${frameSel}` };
  const fr = frameEl ? frameEl.getBoundingClientRect() : { left: 0, top, right: innerWidth, bottom: innerHeight };
  const root = frameEl || document.body;
  const r2 = (v) => Math.round(v / 2) * 2;
  const lines = [], texts = new Set();
  const skip = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "LINK", "META", "HEAD"]);
  const walk = (el) => {
    if (skip.has(el.tagName)) return;
    const b = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (cs.display === "none") return;
    const visible = b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0";
    const inside = frameEl || (b.right > 0 && b.bottom > top && b.left < innerWidth && b.top < innerHeight);
    if (visible && inside) {
      let own = "";
      for (const c of el.childNodes) if (c.nodeType === 3) own += c.nodeValue;
      own = own.replace(/\s+/g, " ").trim();
      if (own) texts.add(own.slice(0, 40));
      lines.push([el.tagName.toLowerCase(), own, r2(b.left - fr.left), r2(b.top - fr.top), r2(b.width), r2(b.height), cs.color, cs.backgroundColor, cs.fontSize, cs.fontFamily.split(",")[0].trim()].join("␟"));
    }
    for (const c of el.children) walk(c);
  };
  walk(root);
  return { lines, texts: [...texts].sort().slice(0, 60) };
}

export const hashLines = (lines) => createHash("sha256").update(lines.join("\n")).digest("hex");

export async function fingerprint(page, frameSel, top = 0) {
  const r = await page.evaluate(inPage, { frame: frameSel || null, top });
  if (r.error) throw new Error(r.error);
  return { hash: hashLines(r.lines), n: r.lines.length, texts: r.texts };
}

/* What differs between two records, for a message: the counts, and up to
   three words that are new or gone. */
export function describeDifference(was, now) {
  const a = new Set(was.texts || []), b = new Set(now.texts || []);
  const gone = [...a].filter((t) => !b.has(t)), added = [...b].filter((t) => !a.has(t));
  const bits = [`${was.n} elements when it was made, ${now.n} now`];
  if (added.length) bits.push(`new: ${added.slice(0, 3).map((t) => `"${t}"`).join(", ")}`);
  if (gone.length) bits.push(`gone: ${gone.slice(0, 3).map((t) => `"${t}"`).join(", ")}`);
  if (!added.length && !gone.length) bits.push("the words are the same; a place, a size or a color moved");
  return bits.join("; ");
}
