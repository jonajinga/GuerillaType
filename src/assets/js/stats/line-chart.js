/* One line chart for Stats: the summary's speed, and speed by day, week
   or month in Progress. Drawn at the width of its own box, so a label is
   12 px on a phone as on a computer (plans/quiet.md, standard 3).

   pts: [{ v, label, best }], oldest first. `v` is already in the
   person's unit. With `rings`, a point marked `best` gets a ring;
   without, the last point gets a dot. */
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

export function lineChart(svg, pts, { fromZero = true, height = 220, empty = "No runs yet.", rings = false } = {}) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = height, L = 34, R = 8, T = 10, B = 26;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc");
  if (!pts || !pts.length) {
    svg.innerHTML = `<text class="lc-empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">${empty}</text>`;
    return;
  }
  const vals = pts.map((p) => p.v);
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals), fromZero);
  const x = (i) => (pts.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const f = (n) => n.toFixed(1);
  const grid = ticks.map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${t}</text>`).join("");
  const line = vals.map((v, i) => `${i ? "L" : "M"}${f(x(i))},${f(y(v))}`).join("");
  const area = pts.length > 1 ? `<path class="lc-area" d="${line}L${f(x(pts.length - 1))},${f(y(lo))}L${f(x(0))},${f(y(lo))}Z"/>` : "";
  const at = [...new Set([0, Math.floor((pts.length - 1) / 2), pts.length - 1])];
  const anchor = (k) => (at.length === 1 ? "middle" : k === 0 ? "start" : k === at.length - 1 ? "end" : "middle");
  const labels = at.map((i, k) => `<text class="lc-tick" x="${f(x(i))}" y="${H - 6}" text-anchor="${anchor(k)}">${pts[i].label}</text>`).join("");
  const last = pts.length - 1;
  const marks = rings
    ? pts.map((p, i) => (p.best ? `<circle class="lc-best" cx="${f(x(i))}" cy="${f(y(vals[i]))}" r="5"/>` : "")).join("")
      + (pts.length === 1 && !pts[0].best ? `<circle class="lc-dot" cx="${f(x(0))}" cy="${f(y(vals[0]))}" r="3.5"/>` : "")
    : `<circle class="lc-dot" cx="${f(x(last))}" cy="${f(y(vals[last]))}" r="3.5"/>`;
  svg.innerHTML = `${grid}${area}<path class="lc-line" d="${line}"/>${marks}${labels}`;
}
