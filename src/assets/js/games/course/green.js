/* The green of the ninth hole with everybody in a golf match on it, whoever
   leads holding the flag's end of the line, in front (plans/golf-match.md,
   section 8). Painted once, from the game's own course, onto one canvas. */
import { createLinks } from "./links.js";
import { makeGolfer } from "./golfer.js";
import { HOLES } from "../golf-rules.js";

/* people: [{ id, figureOf, best }], from the left. */
export function paintGreen(canvas, people) {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  const k = Math.min(2, devicePixelRatio || 1), host = document.createElement("div"), W = Math.round(w * 2.2), H = Math.round(h * 2.2);
  host.style.cssText = `position:fixed;left:-9999px;top:0;width:${W}px;height:${H}px`; document.body.append(host);
  try {
    const links = createLinks(host, { own: people[0], reduced: true }); links.resize(W, H, 1); links.hole(HOLES - 1, 20); links.step(0.016);
    const all = links.whole(1), o = links.scene(), { S } = links.size, cw = w * (w > 600 ? 0.66 : 1.02 * Math.max(1, S / 1.1)), ch = (cw * h) / w, gx = o.gx * S, gy = H + o.gy * S;
    canvas.width = w * k; canvas.height = h * k;
    const g = canvas.getContext("2d"), x0 = Math.min(W - cw, gx - cw * 0.5), y0 = Math.max(0, gy - ch * 0.8), q = (w * k) / cw, n = people.length;
    g.drawImage(all, x0, y0, cw, ch, 0, 0, w * k, h * k);
    const X = (gx - x0) * q, Y = (gy - y0) * q, step = Math.min((w * k) / (n + 0.6), h * k * (n > 2 ? 0.44 : 0.62)), size = Math.min(1.5 * k * 0.62, step / 150);
    people.map((p, i) => [p, X + (i - (n - 1) / 2) * step]).sort((a, b) => Number(!!a[0].best) - Number(!!b[0].best))
      .forEach(([p, x]) => makeGolfer({ L: o.L, own: p }).draw(g, x, Y + (p.best ? 10 : 2) * k, size * (p.best ? 1.12 : 1), { q: 0, f: p.best ? 1 : 0, face: p.best ? "grin" : "original", reduced: true }));
  } finally { host.remove(); }
}
