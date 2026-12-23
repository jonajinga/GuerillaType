/* A picture of the build, to keep (release K7, "The showcase"; plans/
   keyboards.md): the live keyboard's own drawing, saved as a PNG file.

   It is drawn from the same SVG that is on the page, not from a second
   drawing. The SVG takes its colors from the page's stylesheets, which a
   picture cannot carry, so each element is given the colors the page
   resolved for it (computed styles, in the theme the person has now) and the
   box's own color is laid behind it. Any mark of a moment (the next key, a
   key held down, a mistake) is left out, so the picture is the build and not
   the instant. The rest is how the site already saves an image (share/local-
   card.js, share/daily-picture.js): the SVG as an image on a canvas, the
   canvas as a PNG, a link that downloads it. No library, and nothing is
   sent anywhere. */

import { atFullSize } from "../viz/live-keyboard.js";

const PROPS = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity", "opacity", "font-family", "font-size", "font-weight", "letter-spacing", "text-anchor", "dominant-baseline", "display", "visibility", "paint-order", "stroke-linecap"];
const MARKS = ".is-next,.is-pressed,.is-down,.is-missed,.is-wrong,.is-shaking,.is-lit";
const NS = "http://www.w3.org/2000/svg";

/* The SVG text of the picture: `host` is the keyboard's box (#tt-live-keyboard),
   `svg` its drawing. Synchronous, so no frame is drawn between taking the
   marks off and putting them back. */
export function pictureSvg(host, svg, { scale = 2, pad = 24, label = "", name = "", bare = false } = {}) {
  host.setAttribute("data-snap", "");
  const held = [...svg.querySelectorAll(MARKS)].map((el) => [el, el.getAttribute("class")]);
  try {
    for (const [el] of held) el.classList.remove("is-next", "is-pressed", "is-down", "is-missed", "is-wrong", "is-shaking", "is-lit");
    void svg.getBoundingClientRect();
    const clone = svg.cloneNode(true);
    const from = [svg, ...svg.querySelectorAll("*")], to = [clone, ...clone.querySelectorAll("*")];
    for (let i = 0; i < from.length; i++) {
      const cs = getComputedStyle(from[i]);
      for (const prop of PROPS) { const v = cs.getPropertyValue(prop); if (v) to[i].style.setProperty(prop, v); }
      to[i].removeAttribute("class");
    }
    const vb = svg.viewBox.baseVal;
    /* its name under it, as large as a key's letter and a half */
    const line = name ? 64 : 0;
    const x = vb.x - pad, y = vb.y - pad, w = vb.width + 2 * pad, h = vb.height + 2 * pad + line;
    let ground = getComputedStyle(host).backgroundColor;
    if (!ground || /rgba?\(.*,\s*0\)$|transparent/.test(ground)) ground = getComputedStyle(document.body).backgroundColor || "#ffffff";
    const back = document.createElementNS(NS, "rect");
    for (const [k, v] of Object.entries({ x, y, width: w, height: h, rx: 18, ry: 18, fill: ground })) back.setAttribute(k, String(v));
    if (!bare) clone.insertBefore(back, clone.firstChild);
    if (name) {
      const t = document.createElementNS(NS, "text"), body = getComputedStyle(document.body);
      for (const [k, v] of Object.entries({ x: vb.x + vb.width / 2, y: vb.y + vb.height + 48, "text-anchor": "middle", "font-size": 34, "font-weight": 600, "font-family": body.fontFamily, fill: body.color })) t.setAttribute(k, String(v));
      t.textContent = name;
      clone.append(t);
    }
    clone.setAttribute("xmlns", NS);
    clone.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    clone.setAttribute("width", String(Math.round(w * scale)));
    clone.setAttribute("height", String(Math.round(h * scale)));
    clone.removeAttribute("style");
    if (label) { const t = document.createElementNS(NS, "title"); t.textContent = label; clone.insertBefore(t, clone.firstChild); }
    return new XMLSerializer().serializeToString(clone);
  } finally {
    for (const [el, cls] of held) if (cls == null) el.removeAttribute("class"); else el.setAttribute("class", cls);
    host.removeAttribute("data-snap");
  }
}

/* The SVG on a canvas, as a PNG blob. */
export async function pictureBlob(svgText) {
  const url = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("the browser would not draw the keyboard")); img.src = url; });
    const w = img.naturalWidth || 1440, h = img.naturalHeight || 480;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
    if (!blob) throw new Error("the picture could not be made");
    return blob;
  } finally { URL.revokeObjectURL(url); }
}

/* The picture, handed to the browser as a file. */
export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* A file name from a build's name: "guerillatype-keyboard-home-row.png". */
export const fileName = (name) => `guerillatype-keyboard-${String(name || "build").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "build"}.png`;

/* All of it: the picture of the keyboard in `host`, saved. */
export async function savePicture(host, svg, name) {
  const blob = await pictureBlob(atFullSize(() => pictureSvg(host, svg, { name, label: `${name}, a keyboard from GuerillaType` })));
  saveFile(blob, fileName(name));
  return blob;
}

/* A sticker: the keyboard alone, nothing behind it, with a white edge that a
   printer cuts along. STICKER is its longer side in dots: 10 inches at 300 to
   the inch, with an edge an eighth of an inch wide. */
export const STICKER = 3000, STICKER_EDGE = 38;
export async function stickerBlob(svgText) {
  const url = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("the browser would not draw the keyboard")); img.src = url; });
    const s = (STICKER - 2 * STICKER_EDGE) / Math.max(img.naturalWidth, img.naturalHeight), w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s), E = STICKER_EDGE;
    const canvas = document.createElement("canvas"); canvas.width = w + 2 * E; canvas.height = h + 2 * E;
    const c = canvas.getContext("2d"); if (!c) throw new Error("no 2d context");
    for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24; c.drawImage(img, E + (E - 1) * Math.cos(a), E + (E - 1) * Math.sin(a), w, h); }
    c.globalCompositeOperation = "source-in"; c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height);
    c.globalCompositeOperation = "source-over"; c.drawImage(img, E, E, w, h);
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png")); if (!blob) throw new Error("the sticker could not be made");
    return blob;
  } finally { URL.revokeObjectURL(url); }
}
