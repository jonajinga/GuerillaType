/* The sheet of Coming to Light: a picture that comes up out of blank paper
   as its story is typed (plans/coming-to-light.md).

   NOTHING IS DRAWN ON A KEY. Every part of the picture lies on the sheet, cut
   out and unseen, before the first key; a key only makes one of them show more
   strongly, which the browser does without painting. A line with a wrong key
   leaves its part soft: the same part, drawn small and stretched.

   THREE WAYS (`way`), a look that changes no rule:
     both      a pale print from the first key, and each part with its line
     darkroom  the whole picture from its dark parts up, a share with each line
     parts     each part with its line, on blank paper

   MISTAKES KEPT BLURRED, if a person asks for it (preferences.lightBlur): at
   the end stand() shows the whole sheet with its soft parts, and clear()
   brings one back as its words are typed again, until finish().

   THE LAST FRAME IS THE PICTURE ITSELF. finish() lays the picture's own file
   over everything, whole and in its own colors, and takes the rest away, so
   no way and no wrong key leaves a mark on it.

   OPENED IN SMALL PIECES. The parts' outlines are worked out in the count of
   three, before the picture is here. When it comes, each part is cut and laid
   down by itself in the page's idle time, the one being typed first; so if it
   comes late, on a slow line, no key waits for all of them at once.

   TWO SIZES. The round opens with the game's own small picture, 960 wide, and
   waits for no other. Where the screen draws more points than that, sharpen()
   asks the data host for one of 1,600, cut from the photograph's own file, and
   lays it in part by part between lines or at a pause, never near a key. A
   phone, and a device that asks to save data, keep the small one.

   A phone is too narrow for the whole picture, so the sheet fills the stage
   and slides to the part being typed, and shows itself whole at the end. */
import { dataUrl, dataBase } from "../engine/data-url.js";
import { LIBRARY_DIR } from "../engine/daily-picture.js";

const OWN = "/assets/img/coming-to-light/";
export const smallOf = (id) => `${OWN}${id}.avif`;
const saves = () => !!(navigator.connection && navigator.connection.saveData) || matchMedia("(prefers-reduced-data: reduce)").matches;
/* The large picture, where there is a data host to ask and the device should
   have it: the cut made for this game (scripts/light-large.mjs), or, if that
   is not there, the one that lies behind the pages. */
const largeOf = (story) => dataBase().origin && !saves() && Math.min(screen.width, screen.height) >= 600 ? ["sharp", "wide"].map((k) => dataUrl(`${LIBRARY_DIR}${story.pic}-${k}.avif`)) : [];
/* It comes as bytes, so that it can be decoded away from the page's own
   thread; null when there is none, and nothing is said. */
export const large = (story) => bytes(largeOf(story));
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = () => no(new Error(src)); i.src = src; });
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* The parts are outlined on a grid 900 wide and 562.5 high. They are laid
   down in the story's order, so a later one covers an earlier; a part with
   no outline is all that is left. */
const MW = 240, MH = 150, G = MW / 900;
function trace(x, [, shape, round]) {
  x.beginPath();
  if (!shape) x.rect(0, 0, MW, MH);
  else if (round) x.ellipse(shape[0] * G, shape[1] * G, shape[2] * G, shape[3] * G, 0, 0, 7);
  else for (let i = 0; i < shape.length; i += 2) x.lineTo(shape[i] * G, shape[i + 1] * G);
  x.closePath(); x.fill();
}
/* One part's mask: its shape less those laid over it, grown a little and
   softened at the edge, so that two neighbors meet with no pale seam. */
function maskOf(story, i) {
  const m = canvas(MW, MH), x = m.getContext("2d"); trace(x, story.parts[i]);
  x.globalCompositeOperation = "destination-out"; for (let j = i + 1; j < story.parts.length; j++) trace(x, story.parts[j]);
  const r = story.parts[i][3] || story.soft || 2, big = canvas(MW, MH), b = big.getContext("2d");
  for (let a = 0; a < 8; a++) b.drawImage(m, Math.cos(a * Math.PI / 4) * r, Math.sin(a * Math.PI / 4) * r); b.drawImage(m, 0, 0);
  const tiny = canvas(MW / Math.max(1, r), MH / Math.max(1, r)), t = tiny.getContext("2d"); t.imageSmoothingQuality = "high"; t.drawImage(big, 0, 0, tiny.width, tiny.height);
  const out = canvas(MW, MH), o = out.getContext("2d", { willReadFrequently: true }); o.imageSmoothingQuality = "high"; o.drawImage(tiny, 0, 0, MW, MH);
  const px = o.getImageData(0, 0, MW, MH).data; let x0 = MW, y0 = MH, x1 = 0, y1 = 0;
  for (let k = 3, n = 0; k < px.length; k += 4, n++) if (px[k]) { const cx = n % MW, cy = (n / MW) | 0; if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy; }
  return { mask: out, box: [x0 / MW, y0 / MH, (x1 + 1 - x0) / MW, (y1 + 1 - y0) / MH] };
}
/* The darkroom's masks: the picture's tones cut at as many places as it has
   lines, dark first. Each holds all before it, and the last is the whole.
   Read from the game's own small picture, never from another host's, whose
   points a page may not read. */
function tones(small, n) {
  const c = canvas(MW, MH), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(small, 0, 0, MW, MH);
  const d = x.getImageData(0, 0, MW, MH).data, l = new Float32Array(MW * MH);
  for (let i = 0; i < l.length; i++) l[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  const sorted = l.slice().sort();
  return (j) => {
    const m = canvas(MW, MH), y = m.getContext("2d"), p = y.createImageData(MW, MH), top = j === n - 1 ? 1e4 : sorted[Math.floor(l.length * (j + 1) / n)];
    for (let i = 0; i < l.length; i++) p.data[i * 4 + 3] = 255 * Math.min(1, Math.max(0, (top + 14 - l[i]) / 28));
    y.putImageData(p, 0, 0); return { mask: m, box: [0, 0, 1, 1] };
  };
}
/* A picture as bytes: an image to show and one to cut from, both decoded away
   from the page's own thread. The address is given back with URL.revokeObjectURL. */
async function pictureOf(blob) { const url = URL.createObjectURL(blob); try { const [bit, im] = await Promise.all([createImageBitmap(blob), load(url)]); return { bit, im, url }; } catch { URL.revokeObjectURL(url); return null; } }
const bytes = async (list) => { for (const src of list) try { const r = await fetch(src); if (r.ok) return await r.blob(); } catch {} return null; };
/* The next idle moment of the page, soon in any case. */
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f) : (f) => setTimeout(f, 30);
const moment = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 250 }) : setTimeout(ok, 20)));

export function createSheet(stage, { reduced = false } = {}) {
  const box = document.createElement("div"); box.className = "gx-ctl__sheet"; box.toggleAttribute("data-still", reduced);
  stage.append(box);
  let story = null, way = "both", parts = [], faint = null, whole = null, ready = false, gone = false, over = false, stood = false, settled = false, at = 0, begun = false, W = 0, H = 0, failed = false, asked = false, keyAt = -1e4, fresh = true;
  const urls = [];
  const marks = [];                      // what each line has come to: null, "crisp", or "soft"
  const place = (c, [x, y, w, h]) => { c.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; return c; };
  /* A part cut from the picture at `scale` of the sheet's own size. */
  function outline({ mask, box: b }, w, h) {
    const c = canvas(w * b[2], h * b[3]), x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    x.drawImage(mask, b[0] * MW, b[1] * MH, b[2] * MW, b[3] * MH, 0, 0, c.width, c.height); return place(c, b);
  }
  function fill(c, src, { box: b }) { const x = c.getContext("2d"); x.globalCompositeOperation = "source-in"; x.drawImage(src, b[0] * src.width, b[1] * src.height, b[2] * src.width, b[3] * src.height, 0, 0, c.width, c.height); return c; }
  const cut = (src, k, w, h) => fill(outline(k, w, h), src, k);
  async function open(s, how) {
    story = s; way = how; const w = 960, h = 600, n = s.lines.length, coming = bytes([smallOf(s.id)]).then((b) => b && pictureOf(b)).catch(() => null), outlines = [];
    if (way !== "darkroom") for (const [p] of s.lines) { await moment(); if (gone) return; outlines.push(maskOf(s, s.parts.findIndex((q) => q[0] === p))); }
    const pic = await coming; if (pic) urls.push(pic.url);
    if (gone) { urls.forEach((u) => URL.revokeObjectURL(u)); return; } if (!pic) { failed = true; return; }
    const { bit, im } = pic; whole = im; whole.className = "gx-ctl__whole"; whole.alt = ""; box.append(whole); fit();
    if (!over) await moment(); if (gone) return;
    const tone = way === "darkroom" ? tones(bit, n) : null;
    /* Small and stretched is soft. */
    const mid = canvas(w / 3, h / 3), low = canvas(w / 11, h / 11); for (const [c, from] of [[low, bit], [mid, low]]) { const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(from, 0, 0, c.width, c.height); }
    if (way === "both" && !over) {
      await moment(); if (gone) return;
      faint = canvas(MW * 2, MH * 2); faint.className = "gx-ctl__faint"; const f = faint.getContext("2d"); f.drawImage(bit, 0, 0, faint.width, faint.height); f.globalCompositeOperation = "saturation"; f.fillStyle = "#808080"; f.fillRect(0, 0, faint.width, faint.height); box.prepend(faint); if (begun) print();
    }
    /* Each part in turn, the one being typed before the rest. */
    const left = new Set(s.lines.keys());
    while (left.size && !over) {
      await moment(); if (gone) return; if (over) break;
      const i = left.has(at) ? at : left.values().next().value, k = tone ? tone(i) : outlines[i], soft = cut(mid, k, w / 3, h / 3); left.delete(i);
      await moment(); if (gone) return; if (over) break;
      lay(i, { k, soft, crisp: cut(bit, k, w, h) });
    }
    bit.close(); ready = true; fit(); if (stood) stand(); if (over) finish();
  }
  /* A part takes its place among the others, since a later one lies over an
     earlier, and shows as much as its line has come to. */
  function lay(i, p) {
    parts[i] = p; const above = parts.find((q, j) => j > i && q); (above ? above.soft : whole).before(p.soft, p.crisp);
    if (marks[i]) settle(i, marks[i] === "crisp"); else if (i === at) lift(i, 0, fresh);
  }
  /* A gap: a line's end, a second with no key, or the finished picture, and
     always 300 ms since the last key. rest() runs `f` at the next one, when the
     page is idle. */
  const gap = () => performance.now() - keyAt >= (fresh || over ? 300 : 1000);
  const rest = (f) => { if (gone) return; if (gap()) idle(() => (gone ? 0 : gap() ? f() : rest(f))); else setTimeout(() => rest(f), 60); };
  /* A key was pressed; at the end of a line, lift() says so. */
  function touch() { keyAt = performance.now(); fresh = false; }
  /* The large picture, laid in one part at a time, the part being typed first,
     each no larger than the screen draws it and in two steps; then the whole,
     which the end shows. A round with no gap in it keeps the small one until
     its end. */
  async function sharpen() {
    const blob = await large(story); if (gone || !blob) return;
    const pic = await pictureOf(blob); if (!pic) return; const { bit, im } = pic; urls.push(pic.url); if (gone) { URL.revokeObjectURL(pic.url); return; }
    const left = parts.map((_, i) => (i + at) % parts.length), w = Math.min(1600, W * devicePixelRatio);
    const swap = () => { if (over && !settled) { setTimeout(() => rest(swap), 100); return; } im.className = whole.className; im.alt = ""; if ("on" in whole.dataset) im.dataset.on = ""; whole.replaceWith(im); whole = im; };
    const next = () => {
      if (over || !left.length) { bit.close(); im.decode().catch(() => {}).then(() => rest(swap)); return; }
      const p = parts[left.shift()], c = outline(p.k, w, w * 0.625);
      rest(() => { if (over) return next(); fill(c, bit, p.k); c.style.cssText = p.crisp.style.cssText; p.crisp.replaceWith(c); p.crisp = c; rest(next); });
    };
    rest(next);
  }
  const show = (c, v) => { c.style.visibility = v > 0 ? "visible" : "hidden"; c.style.opacity = v; };
  function print() { begun = true; if (faint) faint.style.opacity = 0.2; }
  /* How far line `i` is typed, from 0 to 1. With less motion its part is
     simply there when the line is done. */
  function lift(i, k, turn = !k) { at = i; fresh = turn; if (over || !parts[i]) return; if (k) { if (!reduced) show(parts[i].crisp, k); } else { parts[i].crisp.style.visibility = "visible"; slide(); } }
  function settle(i, clean) { marks[i] = clean ? "crisp" : "soft"; if (!parts[i]) return; const p = parts[i]; if (clean) show(p.crisp, 1); else { p.soft.style.transition = "none"; show(p.soft, 1); p.crisp.style.opacity = 0; } }
  /* The whole sheet as it was typed, soft parts and all. */
  function stand() { stood = true; if (ready) slide(); }
  /* How much of a soft part has been put right, from 0 to 1. */
  function clear(i, k) { if (ready && parts[i]) show(parts[i].crisp, k); }
  function finish() {
    over = true; if (!ready) return; slide();
    /* Then the sheet comes off its moving layer, so that the browser draws the
       picture as it draws any other. */
    const tidy = () => { if (gone) return; for (const c of [faint, ...parts.flatMap((p) => [p.soft, p.crisp])]) if (c) c.remove(); box.dataset.still = ""; settled = true; slide(); };
    /* The picture comes a moment after the last key, so that the key does not
       wait while it is drawn. */
    setTimeout(() => { if (gone) return; whole.dataset.on = ""; if (reduced) tidy(); else setTimeout(tidy, 900); }, 300);
  }
  let sw = 0, sh = 0;
  function fit(w = stage.clientWidth, h = stage.clientHeight) {
    sw = w; sh = h; if (!w || !h) return; const all = Math.min(w, h * 1.6), k = over || stood || w > h * 1.25 ? all : Math.max(w, h * 1.6);
    W = Math.round(k); H = Math.round(k * 0.625); box.style.width = `${W}px`; box.style.height = `${H}px`; slide();
    if (ready && !asked && W * (devicePixelRatio || 1) > 960) { asked = true; sharpen(); }
  }
  function slide() {
    if (!sw) return; if ((over || stood) && (W > sw + 1 || H > sh + 1)) { fit(); return; }
    const b = parts[at] && parts[at].k.box, n = story ? story.lines.length : 1, c = way === "darkroom" ? at / Math.max(1, n - 1) : b ? b[0] + b[2] / 2 : 0.5;
    const x = W <= sw ? (sw - W) / 2 : Math.min(0, Math.max(sw - W, sw / 2 - c * W)), y = (sh - H) / 2;
    if (settled) { box.style.transform = "none"; box.style.willChange = "auto"; box.style.left = `${Math.round(x)}px`; box.style.top = `${Math.round(y)}px`; return; }
    box.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  return { open, touch, print, lift, settle, stand, clear, finish, resize: fit, get ready() { return ready; }, get failed() { return failed; }, get src() { return whole ? whole.src : ""; }, remove() { gone = true; urls.forEach((u) => URL.revokeObjectURL(u)); box.remove(); parts = []; } };
}
