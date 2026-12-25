/* The fingerprint of a page's state: what a picture of it shows, as the
   words, the places and the looks of its visible elements, so that the
   gate can tell when a picture no longer shows the page (a sentence
   changed, a button moved, a color moved) without comparing pixels.
   plans/guide-wiki.md, 3.1.

   inPage(frameSelector) runs in the page and returns one line for each
   visible element of the frame (or, with no frame, of the viewport):
   its tag, its own words, its box rounded to 2 px and relative to the
   frame (or, for a shot marked `long`, the part of it in view, where what
   lies below changes with the day the site was built), its color, its background color, its font size and the first
   family of its font. fingerprint() hashes the lines. The record keeps
   the hash, the number of elements, and up to 60 of the distinct words
   (40 characters each, sorted), so a mismatch can name what is new or
   gone.

   An icon drawn anew in the same place changes none of those lines, so
   iconsInPage() reads the drawings themselves: the shapes of each
   small drawing the frame shows, whether it is in the page, in the sprite
   (menu-icons.svg) or in a stylesheet's mask. The record keeps each
   as "name:hash", and sameState() asks for both to match. */
import { createHash } from "node:crypto";

export function inPage(arg) {
  const frameSel = arg && arg.frame, top = (arg && arg.top) || 0, long = arg && arg.long;
  const frameEl = frameSel ? document.querySelector(frameSel) : null;
  if (frameSel && !frameEl) return { error: `no element matches ${frameSel}` };
  const fr = frameEl ? frameEl.getBoundingClientRect() : { left: 0, top, right: innerWidth, bottom: innerHeight };
  const root = frameEl || document.body;
  const r2 = (v) => Math.round(v / 2) * 2;
  const lines = [], texts = new Set();
  const skip = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "LINK", "META", "HEAD"]);
  /* Nothing here has a box, so nothing of it can show. To ask for the style of a row that is not displayed is
     slow: the 8,000 rows of /quotes/ took over a minute, and this takes a moment. */
  const bare = (el) => !el.getClientRects().length && ![...el.querySelectorAll("*")].some((e) => e.getClientRects().length);
  const walk = (el) => {
    if (skip.has(el.tagName) || bare(el)) return;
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
      lines.push([el.tagName.toLowerCase(), own, r2(b.left - fr.left), r2(b.top - fr.top), r2(b.width), r2(long ? Math.min(b.bottom, innerHeight) - b.top : b.height), cs.color, cs.backgroundColor, cs.fontSize, cs.fontFamily.split(",")[0].trim()].join("␟"));
    }
    /* What a page has not drawn, because it is out of view (content-visibility),
       can show nothing here, and asking after each part of it draws it whole. */
    if (!inside && cs.contentVisibility === "auto") return;
    for (const c of el.children) walk(c);
  };
  walk(root);
  return { lines, texts: [...texts].sort().slice(0, 60) };
}

/* [name, shapes] of each icon shown. A drawing over 96 px is a picture and
   not an icon; only shapes are read, never an id made as the page runs. */
export async function iconsInPage(arg) {
  const top = (arg && arg.top) || 0, frameEl = arg && arg.frame ? document.querySelector(arg.frame) : null, root = frameEl || document.body;
  const SHAPE = ["viewBox", "d", "points", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "transform", "fill-rule"];
  const shapes = (el) => [...el.querySelectorAll("*")].filter((e) => !/^(use|title|desc|style)$/i.test(e.tagName)).map((e) => [e.tagName.toLowerCase(), ...SHAPE.filter((a) => e.hasAttribute(a)).map((a) => `${a}=${e.getAttribute(a)}`)].join(" ")).join(";");
  const files = new Map(), found = [];
  const file = (url) => { if (!files.has(url)) files.set(url, fetch(url).then((q) => { if (!q.ok) throw new Error(`${url} answered ${q.status}`); return q.text(); }).then((t) => new DOMParser().parseFromString(t, "image/svg+xml").documentElement)); return files.get(url); };
  const nameOf = (url) => url.startsWith("data:") ? "drawing" : new URL(url, location.href).pathname.split("/").pop().replace(/\.svg$/, "");
  const shown = (el, cs) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0" && (frameEl || (b.right > 0 && b.bottom > top && b.left < innerWidth && b.top < innerHeight)); };
  /* As in inPage(): nothing that has no box, and nothing inside a part the page has not drawn. */
  const bare = (el) => !el.getClientRects().length && ![...el.querySelectorAll("*")].some((e) => e.getClientRects().length);
  const all = [], gather = (el) => {
    if (bare(el)) return;
    all.push(el);
    if (!frameEl && getComputedStyle(el).contentVisibility === "auto") { const b = el.getBoundingClientRect(); if (!(b.right > 0 && b.bottom > top && b.left < innerWidth && b.top < innerHeight)) return; }
    for (const c of el.children) gather(c);
  };
  gather(root);
  for (const el of all) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    const cs = getComputedStyle(el); if (!shown(el, cs)) continue;
    const b = el.getBoundingClientRect(), small = b.width <= 96 && b.height <= 96, tag = el.tagName.toLowerCase();
    if (tag === "svg" && small) {
      let name = ([...el.classList].find((c) => /^icon--(?!on$|rest$)/.test(c)) || "").slice(6), drawn = shapes(el);
      for (const u of el.querySelectorAll("use")) {
        const [url, id] = (u.getAttribute("href") || u.getAttribute("xlink:href") || "").split("#"); if (!id) continue;
        const from = url ? (await file(url)).querySelector(`[id="${CSS.escape(id)}"]`) : document.getElementById(id);
        name = name || id; drawn += `;${from ? `${from.getAttribute("viewBox") || ""} ${shapes(from)}` : "nothing"}`;
      }
      found.push([name || "drawing", drawn]);
    }
    if (tag === "img" && small && /\.svg(\?|$)/.test(el.currentSrc)) found.push([nameOf(el.currentSrc), shapes(await file(el.currentSrc))]);
    for (const part of [null, "::before", "::after"]) {
      const ps = part ? getComputedStyle(el, part) : cs; if (part && (ps.content === "none" || ps.display === "none")) continue;
      for (const v of new Set([ps.maskImage, ps.webkitMaskImage, ps.backgroundImage])) for (const [, url] of (v || "").matchAll(/url\("([^"]+)"\)/g)) if (/\.svg(\?|$)|^data:image\/svg/.test(url)) found.push([nameOf(url), shapes(await file(url))]);
    }
  }
  return found;
}

export const hashLines = (lines) => createHash("sha256").update(lines.join("\n")).digest("hex");

export async function fingerprint(page, frameSel, top = 0, long = false) {
  const r = await page.evaluate(inPage, { frame: frameSel || null, top, long });
  if (r.error) throw new Error(r.error);
  const icons = await page.evaluate(iconsInPage, { frame: frameSel || null, top });
  return { hash: hashLines(r.lines), n: r.lines.length, texts: r.texts, icons: [...new Set(icons.map(([name, drawn]) => `${name}:${hashLines([drawn]).slice(0, 8)}`))].sort().join(" ") };
}
/* Whether two records show the same. */
export const sameState = (was, now) => !!was && was.hash === now.hash && was.icons === now.icons;

/* What differs between two records, for a message: the counts, up to three
   words that are new or gone, and the icons drawn anew. */
export function describeDifference(was, now) {
  const a = new Set(was.texts || []), b = new Set(now.texts || []);
  const gone = [...a].filter((t) => !b.has(t)), added = [...b].filter((t) => !a.has(t));
  const bits = [`${was.n} elements when it was made, ${now.n} now`];
  if (added.length) bits.push(`new: ${added.slice(0, 3).map((t) => `"${t}"`).join(", ")}`);
  if (gone.length) bits.push(`gone: ${gone.slice(0, 3).map((t) => `"${t}"`).join(", ")}`);
  if (was.icons === undefined) bits.push("its icons were never recorded");
  else if (was.icons !== now.icons) {
    const x = new Set(was.icons.split(" ")), y = new Set((now.icons || "").split(" ")), names = [...new Set([...[...y].filter((i) => !x.has(i)), ...[...x].filter((i) => !y.has(i))].filter(Boolean).map((i) => i.split(":")[0]))];
    bits.push(`icons drawn anew, new or gone: ${names.slice(0, 6).join(", ")}`);
  }
  if (!added.length && !gone.length && was.hash !== now.hash) bits.push("the words are the same; a place, a size or a color moved");
  return bits.join("; ");
}
