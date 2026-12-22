/* A small flow chart drawer for the guide: boxes in ranks from top to
   bottom, joined by right-angle lines, drawn as SVG when the site is
   built. No library, no script, no request. A chart is at most 340 units
   wide, written at that size and never scaled down, so its text stays
   13 px on a phone. Colors come from the page's own tokens (guide-media.css),
   so one drawing serves every theme. plans/guide-wiki.md, 3.4.

     flow({ nodes: [{ id, lines: [...], kind?: "group" | "strong" }],
            edges: [[from, to, "back"?]], label, uid? })

   A "back" edge leaves the foot of its source, runs below it and up the
   right-hand gutter, and enters its target from the right.

     parseFlow(text)  reads the notation a page writes, one item a line:
       id: Line one | Line two [strong]     a box ([group] the same way)
       a -> b                                a line down
       a => b                                a line back up
       - A sentence.                         one step of the plain list
     and returns { nodes, edges, steps }. */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));

export const FLOW_WIDTH = 340;
const W = FLOW_WIDTH, GAP_Y = 34, LINE = 18, PAD = 11, PAD_X = 6, COL_GAP = 10, CHAR = 6.9;

export function flow({ nodes, edges, label, uid = "x" }) {
  const by = new Map();
  for (const n of nodes) {
    if (by.has(n.id)) throw new Error(`guideFlow "${label}": the box "${n.id}" is written twice`);
    by.set(n.id, { ...n, rank: 0 });
  }
  const list = [...by.values()];
  for (const [a, b] of edges) for (const id of [a, b]) if (!by.has(id)) throw new Error(`guideFlow "${label}": a line names "${id}", and there is no such box`);
  const fwd = edges.filter((e) => e[2] !== "back");
  for (let i = 0; i <= list.length; i++) {
    for (const [a, b] of fwd) by.get(b).rank = Math.max(by.get(b).rank, by.get(a).rank + 1);
    if (i === list.length && fwd.some(([a, b]) => by.get(b).rank <= by.get(a).rank)) throw new Error(`guideFlow "${label}": the lines go round in a circle; write the one that returns as "=>"`);
  }
  const ranks = [];
  for (const n of list) (ranks[n.rank] ||= []).push(n);
  for (let r = 0; r < ranks.length; r++) if (!ranks[r]) throw new Error(`guideFlow "${label}": a row of the chart is empty`);
  let y = 4;
  for (const row of ranks) {
    const w = Math.min(row.length === 1 ? (row[0].kind === "group" ? 230 : 170) : (W - 26 - COL_GAP * (row.length - 1)) / row.length, 230);
    const total = w * row.length + COL_GAP * (row.length - 1);
    const h = Math.max(...row.map((n) => n.lines.length)) * LINE + PAD * 2;
    row.forEach((n, i) => {
      for (const l of n.lines) if (l.length * CHAR > w - PAD_X * 2) throw new Error(`guideFlow "${label}": "${l}" does not fit in its box (${Math.floor((w - PAD_X * 2) / CHAR)} characters); split it over two lines with |`);
      Object.assign(n, { x: (W - 26 - total) / 2 + i * (w + COL_GAP), y, w, h });
    });
    y += h + GAP_Y;
  }
  const back = edges.some((e) => e[2] === "back");
  const H = Math.ceil(y - GAP_Y + (back ? 20 : 4));
  const r1 = (v) => Math.round(v * 10) / 10;
  const mid = (n) => r1(n.x + n.w / 2);
  const arrow = `gw-arrow-${uid}`;
  let out = "";
  for (const [a, b, kind] of edges) {
    const s = by.get(a), t = by.get(b);
    if (kind === "back") {
      const gx = W - 8, by2 = s.y + s.h + 14, ty = t.y + t.h / 2, sx = mid(s);
      out += `<path class="gw-flow__edge" d="M${sx} ${s.y + s.h} V${by2 - 6} Q${sx} ${by2} ${r1(sx + 6)} ${by2} H${gx - 6} Q${gx} ${by2} ${gx} ${by2 - 6} V${ty + 6} Q${gx} ${ty} ${gx - 6} ${ty} H${r1(t.x + t.w + 7)}" marker-end="url(#${arrow})"/>`;
    } else {
      const y1 = s.y + s.h, y2 = t.y - 7, ym = r1(y1 + (t.y - y1) / 2), x1 = mid(s), x2 = mid(t);
      out += x1 === x2
        ? `<path class="gw-flow__edge" d="M${x1} ${y1} V${y2}" marker-end="url(#${arrow})"/>`
        : `<path class="gw-flow__edge" d="M${x1} ${y1} V${ym} H${x2} V${y2}" marker-end="url(#${arrow})"/>`;
    }
  }
  for (const n of list) {
    out += `<rect class="gw-flow__box${n.kind ? " gw-flow__box--" + n.kind : ""}" x="${r1(n.x)}" y="${n.y}" width="${r1(n.w)}" height="${n.h}" rx="8"/>`;
    const top = n.y + (n.h - n.lines.length * LINE) / 2 + 13;
    n.lines.forEach((l, i) => { out += `<text class="gw-flow__text${n.kind === "strong" ? " gw-flow__text--strong" : ""}" x="${mid(n)}" y="${r1(top + i * LINE)}" text-anchor="middle">${esc(l)}</text>`; });
  }
  return `<figure class="gw-flow"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}"><defs><marker id="${arrow}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="gw-flow__head"/></marker></defs>${out}</svg><figcaption>${esc(label)}.</figcaption></figure>`;
}

export function parseFlow(text) {
  const nodes = [], edges = [], steps = [];
  const ids = new Set();
  const lines = String(text).split("\n").map((l) => l.trim()).filter(Boolean);
  lines.forEach((line, i) => {
    const at = `line ${i + 1} ("${line.slice(0, 40)}")`;
    let m;
    if ((m = /^-\s+(.+)$/.exec(line))) { steps.push(m[1].trim()); return; }
    if ((m = /^([\w-]+)\s*(->|=>)\s*([\w-]+)$/.exec(line))) {
      for (const id of [m[1], m[3]]) if (!ids.has(id) && !lines.some((l) => l.startsWith(id + ":"))) throw new Error(`guideFlow: ${at} names "${id}", and no box has that id`);
      edges.push(m[2] === "=>" ? [m[1], m[3], "back"] : [m[1], m[3]]);
      return;
    }
    if ((m = /^([\w-]+):\s*(.+?)(?:\s+\[(strong|group)\])?$/.exec(line))) {
      if (ids.has(m[1])) throw new Error(`guideFlow: ${at} writes the box "${m[1]}" a second time`);
      ids.add(m[1]);
      const lns = m[2].split("|").map((s) => s.trim()).filter(Boolean);
      if (!lns.length) throw new Error(`guideFlow: ${at} has a box with no words`);
      nodes.push({ id: m[1], lines: lns, ...(m[3] ? { kind: m[3] } : {}) });
      return;
    }
    throw new Error(`guideFlow: cannot read ${at}; write "id: Words | More words", "a -> b", "a => b" or "- A step."`);
  });
  if (!steps.length) throw new Error("guideFlow: write the steps, one a line, each starting \"- \"; they are the chart for a reader who does not see it");
  if (!nodes.length) throw new Error("guideFlow: no boxes");
  for (const [a, b] of edges) for (const id of [a, b]) if (!ids.has(id)) throw new Error(`guideFlow: a line names "${id}", and no box has that id`);
  return { nodes, edges, steps };
}
