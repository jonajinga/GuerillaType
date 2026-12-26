/* The players in the bout games: each person's own picture in what they
   wear (lib/og/figure.js), painted once for each way it stands and each
   face, with the place's light on its edges, and kept.

   A figure is made of text the browser turns into a picture, which takes a
   moment, so all of them are asked for before a round starts; until one is
   ready, the last one that was is shown. */
import { canvas, css } from "./lit.js";

const POSES = [["back", "sit", "calm"], ["back", "throw", "calm"], ["back", "sit", "surprised"], ["front", "sit", "tired"], ["front", "throw", "proud"], ["front", "sit", "proud"]];
export function createFigure(figureOf, { px, turn = "right", warm = [255, 170, 92], cool = [150, 190, 255], warmSide = 1, poses = POSES } = {}) {
  const kept = new Map(); let last = null;
  const id = (v, p, f) => `${v}|${p}|${f}`;
  function make([view, pose, face]) {
    /* From the front the whole figure is a person's own body (og/figure.js, `frame`): the cheer and the fall. It says how much taller to draw it (grow) and its own room in its frame (fit), to which the kept picture is cut; the feet, the head, and the hand follow the cut. */
    const made = figureOf({ view, pose, face, turn, ...(view === "front" ? { frame: true } : {}) }); if (!made) return Promise.resolve();
    return new Promise((done) => {
      const im = new Image(); im.onerror = () => done(); im.onload = () => {
        const framed = made.grow && made.fit, [bx, by, bw, bh] = framed ? made.fit : made.box, u = framed ? (px * made.grow * 460) / (412 * made.box[3]) : px / 412, pad = 5, w = Math.ceil(bw * u + pad * 2), h = Math.ceil(bh * u + pad * 2), cut = (fill) => { const o = canvas(w, h), q = o.getContext("2d"); q.drawImage(im, pad, pad, bw * u, bh * u); if (fill) { q.globalCompositeOperation = "source-in"; q.fillStyle = fill; q.fillRect(0, 0, w, h); } return o; };
        const pic = cut(), a = cut(css(warm)), b = cut(css(cool)), out = canvas(w, h), c = out.getContext("2d"), e = Math.max(1, px / 70);
        c.globalAlpha = 0.95; c.drawImage(a, warmSide * e, -e * 0.4); c.globalAlpha = 0.6; c.drawImage(b, -warmSide * e * 0.8, -e * 0.7); c.globalAlpha = 1; c.drawImage(pic, 0, 0);
        /* the light falls off across it */
        c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(warmSide > 0 ? w : 0, 0, warmSide > 0 ? 0 : w, h * 0.4); g.addColorStop(0, css(warm, 0.26)); g.addColorStop(0.4, css(warm, 0.04)); g.addColorStop(1, "rgba(8,10,30,.34)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const at = ([x, y]) => [(x - bx) * u + pad, (y - by) * u + pad];
        kept.set(id(view, pose, face), { cv: out, w, h, feet: at(made.points.feet), head: at(made.points.head), hand: at(made.points.hand), px }); done();
      };
      /* A framed figure's drawing is cut to its own room too, so that what is laid in the cut box is the body and not the whole frame made small. */
      const svg = made.grow && made.fit ? made.svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${made.fit.join(" ")}" width="${Math.ceil(made.fit[2])}" height="${Math.ceil(made.fit[3])}"`) : made.svg;
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }
  const ready = Promise.all(poses.map(make));
  return { ready, get(view, pose, face) { return (last = kept.get(id(view, pose, face)) || kept.get(id(view, "sit", face)) || kept.get(id(view, pose, "calm")) || last); } };
}
/* The G board as it is held up against a blow: the mark's own, paper and ink. */
export function board(px, paper = "#f4eddc") {
  const cv = canvas(px * 1.5, px * 0.66), c = cv.getContext("2d"), w = cv.width, h = cv.height, r = h * 0.14; c.fillStyle = "#14110f"; c.beginPath(); c.roundRect(0, 0, w, h, r); c.fill(); c.fillStyle = paper; c.beginPath(); c.roundRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.84, r * 0.8); c.fill(); c.fillStyle = "#cbbfa4"; c.fillRect(h * 0.1, h * 0.84, w - h * 0.2, h * 0.05);
  c.fillStyle = "#14110f"; const k = (x, y, a) => { c.beginPath(); c.roundRect(x, y, a, h * 0.18, h * 0.035); c.fill(); }; const cell = (w - h * 0.24) / 10; for (let i = 0; i < 10; i++) k(h * 0.12 + i * cell + 1, h * 0.13, cell - 3); for (let i = 0; i < 9; i++) k(h * 0.12 + (i + 0.45) * cell, h * 0.36, cell - 3); k(h * 0.12, h * 0.59, cell * 1.8); k(h * 0.12 + cell * 2, h * 0.59, cell * 5.4); k(h * 0.12 + cell * 7.6, h * 0.59, cell * 2.3); return cv;
}
