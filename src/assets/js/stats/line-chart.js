/* One line chart for Stats: the summary's speed, and speed by day, week
   or month in Progress. Drawn at the width of its own box, so a label is
   12 px on a phone as on a computer (plans/quiet.md, standard 3).

   pts: [{ v, label, best }], oldest first, one for each period of the
   time drawn, evenly spaced, so the line keeps time (release 242): a
   point whose `v` is null had no runs, and the line breaks there rather
   than joining its neighbors as if they were next to each other. `v` is
   already in the person's unit. With `rings`, a point marked `best` gets
   a ring; without, the last point with a value gets a dot. A point with
   no neighbor on either side gets a dot of its own, so it shows. */
const STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];

export function niceScale(min, max, fromZero) {
  const lo0 = fromZero ? 0 : Math.max(0, min);
  const span = Math.max(1, max - lo0);
  const step = STEPS.find((s) => span / s <= 4) || 2000;
  const lo = fromZero ? 0 : Math.floor(lo0 / step) * step;
  let hi = Math.ceil(max / step) * step;
  if (hi <= lo) hi = lo + step;
  const ticks = [];
  for (let t = lo; t <= hi + 1e-9; t += step) ticks.push(t);
  return { lo, hi, ticks };
}

/* A value as a number; a speed in cpm may come written "1,200". */
const toNum = (v) => (v == null || v === "" ? NaN : Number(String(v).replace(/,/g, "")));
const has = (p) => p && Number.isFinite(toNum(p.v));

/* The runs of points with a value next to each other, as index lists. */
export function segments(pts) {
  const out = [];
  let cur = null;
  (pts || []).forEach((p, i) => {
    if (!has(p)) { cur = null; return; }
    if (!cur) { cur = []; out.push(cur); }
    cur.push(i);
  });
  return out;
}

/* With `band` (release 256, Progress's measured speed): each point may
   carry `lo` and `hi`, in the same unit, and the line runs inside a band
   between them, broken where a point has none. */
export function lineChart(svg, pts, { fromZero = true, height = 220, empty = "No runs yet.", rings = false, band = false } = {}) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = height, L = 34, R = 8, T = 10, B = 26;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc");
  if (!pts || !pts.some(has)) {
    svg.innerHTML = `<text class="lc-empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">${empty}</text>`;
    return;
  }
  const vals = pts.map((p) => (has(p) ? toNum(p.v) : null));
  const bandOf = (p) => (band && p && Number.isFinite(toNum(p.lo)) && Number.isFinite(toNum(p.hi)) ? [toNum(p.lo), toNum(p.hi)] : null);
  const real = [...vals.filter((v) => v != null), ...pts.flatMap((p) => bandOf(p) || [])];
  const { lo, hi, ticks } = niceScale(Math.min(...real), Math.max(...real), fromZero);
  const x = (i) => (pts.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const f = (n) => n.toFixed(1);
  const grid = ticks.map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${t}</text>`).join("");
  const segs = segments(pts);
  const line = segs.map((g) => g.map((i, k) => `${k ? "L" : "M"}${f(x(i))},${f(y(vals[i]))}`).join("")).join("");
  const area = segs.filter((g) => g.length > 1).map((g) => {
    const d = g.map((i, k) => `${k ? "L" : "M"}${f(x(i))},${f(y(vals[i]))}`).join("");
    return `<path class="lc-area" d="${d}L${f(x(g[g.length - 1]))},${f(y(lo))}L${f(x(g[0]))},${f(y(lo))}Z"/>`;
  }).join("");
  let bands = "";
  if (band) {
    const runs = [];
    let cur = null;
    pts.forEach((p, i) => { if (!bandOf(p)) { cur = null; return; } if (!cur) runs.push(cur = []); cur.push(i); });
    bands = runs.filter((g) => g.length > 1).map((g) => {
      const top = g.map((i, k) => `${k ? "L" : "M"}${f(x(i))},${f(y(bandOf(pts[i])[1]))}`).join("");
      const bottom = [...g].reverse().map((i) => `L${f(x(i))},${f(y(bandOf(pts[i])[0]))}`).join("");
      return `<path class="lc-band" d="${top}${bottom}Z"/>`;
    }).join("");
  }
  const at = [...new Set([0, Math.floor((pts.length - 1) / 2), pts.length - 1])];
  const anchor = (k) => (at.length === 1 ? "middle" : k === 0 ? "start" : k === at.length - 1 ? "end" : "middle");
  const labels = at.map((i, k) => `<text class="lc-tick" x="${f(x(i))}" y="${H - 6}" text-anchor="${anchor(k)}">${pts[i].label}</text>`).join("");
  const last = segs[segs.length - 1][segs[segs.length - 1].length - 1];
  const lone = segs.filter((g) => g.length === 1).map((g) => g[0]);
  const dot = (i) => `<circle class="lc-dot" cx="${f(x(i))}" cy="${f(y(vals[i]))}" r="3.5"/>`;
  const marks = rings
    ? pts.map((p, i) => (p.best && vals[i] != null ? `<circle class="lc-best" cx="${f(x(i))}" cy="${f(y(vals[i]))}" r="5"/>` : "")).join("")
      + lone.filter((i) => !pts[i].best).map(dot).join("")
    : [...new Set([...lone, last])].map(dot).join("");
  svg.innerHTML = `${grid}${band ? bands : area}<path class="lc-line" d="${line}"/>${marks}${labels}`;
}

const escLabel = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* A bar chart drawn at its box's width, labels 12 px (standard 3).
   bars: [{ v (in the person's unit, or null for none), label, on }]. */
export function barChart(svg, bars, { height = 160, fromZero = true } = {}) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = height, L = 34, R = 4, T = 8, B = 24;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc", "bc");
  const vals = bars.map((b) => b.v).filter((v) => v != null);
  if (!vals.length) { svg.innerHTML = ""; return; }
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals), fromZero);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const f = (n) => n.toFixed(1);
  const step = (W - L - R) / bars.length;
  const bw = Math.max(2, step * 0.7);
  const grid = ticks.map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${t}</text>`).join("");
  const rects = bars.map((b, i) => (b.v == null ? "" : `<rect class="bc-bar${b.on ? " bc-bar--on" : ""}" x="${f(L + i * step + (step - bw) / 2)}" y="${f(y(b.v))}" width="${f(bw)}" height="${f(Math.max(0, y(lo) - y(b.v)))}" rx="1.5"/>`)).join("");
  const labels = bars.map((b, i) => (b.label ? `<text class="lc-tick" x="${f(L + i * step + step / 2)}" y="${H - 6}" text-anchor="middle">${escLabel(b.label)}</text>` : "")).join("");
  svg.innerHTML = grid + rects + labels;
}

