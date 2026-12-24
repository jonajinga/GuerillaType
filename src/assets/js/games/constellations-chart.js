/* The chart of the sky: two round maps, north and south, each from its pole
   to 25 degrees past the equator. A figure stands on the map its middle
   belongs to. Those found show their lines, their stars and their picture;
   the rest are there, faint. On a dark page it is the night, and on a light
   one it is ink on paper. */
import { FIGURES, FIELD } from "./constellation-field.js";
import { lay, unlens } from "./constellations-place.js";
import { plate, lay as put, roomOf, NIGHT, PAPER } from "./constellations-draw.js";
import { pictureOf } from "./constellations-figures.js";
import { MILKY } from "./constellations-sky.js";
const D = Math.PI / 180, TAU = Math.PI * 2, EDGE = 118;
const LOOK = {
  dark: { page: "#0a1024", rim: "#4a5b8f", grid: "rgba(150,170,226,.17)", milk: [132, 150, 220], much: 0.03, star: [[255, 249, 234], [255, 206, 160], [190, 212, 255]], faint: "rgba(150,170,226,.34)", line: "#ffd887", name: "#fff1cf", next: "#aebbe2", fill: [110, 150, 235], edge: [190, 208, 255] },
  light: { page: "#fbf6e9", rim: "#8d8468", grid: "rgba(90,78,44,.17)", milk: [150, 134, 90], much: 0.022, star: [[38, 40, 58], [150, 62, 30], [34, 72, 150]], faint: "rgba(70,64,48,.34)", line: "#8a5200", name: "#3a2600", next: "#6b6350", fill: [178, 140, 60], edge: [110, 78, 24] },
};
export const half = (f) => (f.dec >= 0 ? 1 : -1);
/* Where a star falls on a map of radius R about 0,0. Right ascension runs
   with the clock in the north and against it in the south, as the sky is
   seen from below; the other way round is a globe seen from outside, and
   every figure on it is a mirror of itself. */
export const onChart = (side, R) => (ra, dec) => { const q = ((90 - side * dec) / EDGE) * R, a = (ra + 90) * D; return [Math.cos(a) * q, side * Math.sin(a) * q]; };
export function drawChart(canvas, { size, side = 1, dark = true, found = {}, next = [], dpr = 2 }) {
  const g = canvas.getContext("2d"), K = LOOK[dark ? "dark" : "light"], R = size / 2 - 3, c = size / 2; canvas.width = canvas.height = Math.round(size * dpr); canvas.style.width = canvas.style.height = `${size}px`;
  const map0 = onChart(side, R), at = (ra, dec) => { const [x, y] = map0(ra, dec); return [c + x, c + y]; };
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size); g.save(); g.beginPath(); g.arc(c, c, R, 0, TAU); g.fillStyle = K.page; g.fill(); g.clip();
  for (const [ra, dec, wide, much] of MILKY) { if (side * dec < 90 - EDGE - 12) continue; const [x, y] = at(ra, dec), r = (wide / EDGE) * R * 1.25, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${K.milk.join(",")},${K.much * 2.6 * much})`); q.addColorStop(1, `rgba(${K.milk.join(",")},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.strokeStyle = K.grid; g.lineWidth = 1; g.beginPath(); for (const d of [60, 30, 0]) { const r = ((90 - d) / EDGE) * R; g.moveTo(c + r, c); g.arc(c, c, r, 0, TAU); } for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.moveTo(c + Math.cos(a) * R * 0.084, c + Math.sin(a) * R * 0.084); g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); } g.stroke();
  const k = Math.max(0.62, Math.min(1.1, size / 620));
  for (let i = 0; i < FIELD.length; i += 4) { const m = FIELD[i + 2] / 10, dec = FIELD[i + 1] / 100; if (m > 4.9 || side * dec < 90 - EDGE) continue; const [x, y] = at(FIELD[i] / 100, dec); g.fillStyle = `rgba(${K.star[FIELD[i + 3]].join(",")},${Math.max(0.3, 0.74 - m * 0.09)})`; g.beginPath(); g.arc(x, y, Math.max(0.5, 2.3 - m * 0.4) * k, 0, TAU); g.fill(); }
  const mine = FIGURES.filter((f) => half(f) === side), links = (f, s) => { g.beginPath(); for (const [i, j] of f.links) { const [x1, y1] = at(...f.stars[i]), [x2, y2] = at(...f.stars[j]); g.moveTo(x1, y1); g.lineTo(x2, y2); } g.strokeStyle = s; g.stroke(); };
  g.lineCap = "round"; g.lineWidth = 0.9 * k; for (const f of mine) if (!found[f.con]) links(f, K.faint);
  for (const f of mine) if (found[f.con]) {
    const l = lay(f), back = unlens(f.ra, f.dec), map = ([a, b]) => at(...back(a * l.far + l.cx, b * l.far + l.cy));
    /* So small a piece of the sky is as good as flat: the plate is laid down
       turned and sized by where two of its points fall. */
    const pic = pictureOf(f.con); if (pic) { const [x0, y0] = map([0, 0]), [x1, y1] = map([0.5, 0]), r = Math.hypot(x1 - x0, y1 - y0) * 2, m = plate(pic, { r, dpr: dpr * 1.5, look: dark ? NIGHT : PAPER, stars: l.stars, fine: r * dpr > 60 }); put(g, m, x0, y0, 1, { turn: Math.atan2(y1 - y0, x1 - x0) }); }
    g.lineWidth = 1.5 * k; links(f, K.line); for (const s of f.stars) { const [x, y] = at(s[0], s[1]); g.fillStyle = `rgb(${K.star[s[3]].join(",")})`; g.beginPath(); g.arc(x, y, Math.max(1.1, 3.5 - s[2] * 0.55) * k, 0, TAU); g.fill(); }
  }
  g.restore(); g.strokeStyle = K.rim; g.lineWidth = 1.6; g.beginPath(); g.arc(c, c, R, 0, TAU); g.stroke();
  /* Names: the found, and more quietly those that can be typed now. Each is
     laid under its figure and moved off the names before it. */
  const laid = [], named = mine.filter((v) => found[v.con] || next.includes(v.con)).sort((a, b) => !!found[b.con] - !!found[a.con]), px = Math.max(12, 14 * k); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.font = `600 ${px}px Inter, system-ui, sans-serif`;
  const drawn = new Map(named.map((f) => { const l = lay(f), back = unlens(f.ra, f.dec), draws = found[f.con] && pictureOf(f.con), pic = draws ? roomOf(draws) : null, edge = pic ? Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU, x = Math.cos(a), y = Math.sin(a); return [x * (x > 0 ? pic[1] : pic[3]) * 0.92, y * (y > 0 ? pic[2] : pic[0]) * 0.92]; }) : []; return [f, [...f.links.flatMap(([i, j]) => [0, 0.25, 0.5, 0.75, 1].map((q) => { const p = at(...f.stars[i]), r = at(...f.stars[j]); return [p[0] + (r[0] - p[0]) * q, p[1] + (r[1] - p[1]) * q]; })), ...edge.map(([a, b]) => at(...back(a * l.far + l.cx, b * l.far + l.cy)))]]; })), every = [...drawn.values()].flat();
  for (const f of named) {
    const pts = drawn.get(f), tw = g.measureText(f.name).width / 2 + 3, th = px * 0.62, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), L = Math.min(...xs), Rr = Math.max(...xs), T = Math.min(...ys), B = Math.max(...ys), mx = (L + Rr) / 2, my = (T + B) / 2;
    let best = null;
    for (const far of [0, 0.8, 1.7]) for (const [x, y] of [[mx, B + th * 1.5 + far * px], [mx, T - th * 1.5 - far * px], [Rr + tw + 4 + far * px, my], [L - tw - 4 - far * px, my], [Rr + tw * 0.6, B + th + far * px], [L - tw * 0.6, B + th + far * px], [Rr + tw * 0.6, T - th - far * px], [L - tw * 0.6, T - th - far * px]]) {
      if (![-1, 1].every((s) => Math.hypot(x + s * tw - c, Math.abs(y - c) + th) < R - 4) || laid.some((b) => Math.abs(b[0] - x) < b[2] + tw + 4 && Math.abs(b[1] - y) < th * 2.1)) continue;
      const over = every.filter((p) => Math.abs(p[0] - x) < tw && Math.abs(p[1] - y) < th).length + far * 0.5; if (!best || over < best[2]) best = [x, y, over];
    }
    /* Where there is no room, no name: pressing a figure says it. */
    if (!best) continue;
    const [x, y] = best; laid.push([x, y, tw, f.con]); g.strokeStyle = K.page; g.lineWidth = 4; g.strokeText(f.name, x, y); g.fillStyle = found[f.con] ? K.name : K.next; g.fillText(f.name, x, y);
  }
  return { names: laid, at: (x, y) => { let best = null, far = R * 0.16; for (const f of mine) { const d = Math.min(...f.stars.map((s) => { const p = at(s[0], s[1]); return Math.hypot(p[0] - x, p[1] - y); })); if (d < far) { far = d; best = f; } } return best; } };
}
