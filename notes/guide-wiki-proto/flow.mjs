// A small flow chart drawer: boxes in ranks from top to bottom, drawn as
// SVG when the site is built. No library. Every chart is at most 340
// units wide and is never scaled down, so its text stays 13 px on a
// phone. Colors come from the page's own tokens, so one drawing serves
// every theme.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const W = 340, GAP_Y = 34, LINE = 18, PAD = 11, COL_GAP = 10;

export function flow({ nodes, edges, label }) {
  const by = new Map(nodes.map((n) => [n.id, n]));
  const fwd = edges.filter((e) => e[2] !== "back");
  for (const n of nodes) n.rank = 0;
  for (let i = 0; i < nodes.length; i++) for (const [a, b] of fwd) by.get(b).rank = Math.max(by.get(b).rank, by.get(a).rank + 1);
  const ranks = [];
  for (const n of nodes) (ranks[n.rank] ||= []).push(n);
  let y = 4;
  for (const row of ranks) {
    const w = Math.min(row.length === 1 ? (row[0].kind === "group" ? 230 : 170) : (W - 26 - COL_GAP * (row.length - 1)) / row.length, 230);
    const total = w * row.length + COL_GAP * (row.length - 1);
    const h = Math.max(...row.map((n) => n.lines.length)) * LINE + PAD * 2;
    row.forEach((n, i) => Object.assign(n, { x: (W - 26 - total) / 2 + i * (w + COL_GAP), y, w, h }));
    y += h + GAP_Y;
  }
  const H = y - GAP_Y + (edges.some((e) => e[2] === "back") ? 20 : 4);
  const mid = (n) => n.x + n.w / 2;
  let out = "";
  for (const [a, b, kind] of edges) {
    const s = by.get(a), t = by.get(b);
    if (kind === "back") {
      const gx = W - 8, by2 = s.y + s.h + 14, ty = t.y + t.h / 2, sx = s.x + s.w / 2;
      out += `<path class=gw-flow__edge d="M${sx} ${s.y + s.h} V${by2 - 6} Q${sx} ${by2} ${sx + 6} ${by2} H${gx - 6} Q${gx} ${by2} ${gx} ${by2 - 6} V${ty + 6} Q${gx} ${ty} ${gx - 6} ${ty} H${t.x + t.w + 7}" marker-end="url(#gw-arrow)"/>`;
    } else {
      const y1 = s.y + s.h, y2 = t.y - 7, ym = y1 + (t.y - y1) / 2, x1 = mid(s), x2 = mid(t);
      out += x1 === x2 ? `<path class=gw-flow__edge d="M${x1} ${y1} V${y2}" marker-end="url(#gw-arrow)"/>`
        : `<path class=gw-flow__edge d="M${x1} ${y1} V${ym} H${x2} V${y2}" marker-end="url(#gw-arrow)"/>`;
    }
  }
  for (const n of nodes) {
    out += `<rect class="gw-flow__box${n.kind ? " gw-flow__box--" + n.kind : ""}" x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx=8 />`;
    const top = n.y + (n.h - n.lines.length * LINE) / 2 + 13;
    n.lines.forEach((l, i) => { out += `<text class="gw-flow__text${n.kind === "strong" ? " gw-flow__text--strong" : ""}" x=${mid(n)} y=${top + i * LINE} text-anchor=middle>${esc(l)}</text>`; });
  }
  return `<figure class=gw-flow><svg viewBox="0 0 ${W} ${H}" width=${W} height=${H} role=img aria-label="${esc(label)}"><defs><marker id=gw-arrow viewBox="0 0 10 10" refX=8 refY=5 markerWidth=7 markerHeight=7 orient=auto-start-reverse><path d="M0 0 10 5 0 10z" class=gw-flow__head /></marker></defs>${out}</svg><figcaption>${esc(label)}.</figcaption></figure>`;
}
