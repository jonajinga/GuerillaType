/* Figures you see (plans/plain-to-seen.md, the family): a figure against
   its usual, a key, a pair of keys, a line, and a small count, each as a
   string of HTML. One look for all of them, in pages/figures.css.

   Every drawing is out of a screen reader's sight and carries its words
   beside it (`say`); none tells anything by color alone: a gap is
   hatched, the usual is a tick, a key pressed by mistake has a dashed
   edge, and a bar has its figure at its end.

   Bars start at zero, and bars in one drawing share one scale.

   Pure: no storage and no clock, and no page but for barNode. */

import { keyboardCaps, viewBoxFor, CELL_H, GAP, PITCH_X, PITCH_Y } from "../viz/keyboard-geometry.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
const r1 = (x) => Math.round(x * 10) / 10;
const pct = (x) => Math.max(0, Math.min(100, r1(x)));
const said = (t) => (t ? `<span class="visually-hidden">${esc(t)}</span>` : "");
const drawn = (cls, html, words, tag = "div") => `<${tag} class="fig ${cls}">${said(words)}<${tag} class="fig__in" aria-hidden="true">${html}</${tag}></${tag}>`;

/* A figure with its unit small after it: "76 wpm". */
export const unitHtml = (t) => esc(t).replace(/ (wpm|cpm|wps|cps|wph|ms|s)$/, " <small>$1</small>");
/* A key. `wrong` is a key pressed in another's place. */
export const capHtml = (k, { wrong = false } = {}) => `<kbd class="fig-cap${wrong ? " fig-cap--wrong" : ""}">${esc(k === " " ? "space" : k)}</kbd>`;
const nameHtml = (r) => (r.keys ? r.keys.map((k) => capHtml(k)).join("") : esc(r.name));

/* One bar, `v` of `top`: a track where the end of the scale means
   something, a tick at `usual`, and hatching up to `to`. */
export function barHtml(v, top, { usual = null, to = null, soft = false } = {}) {
  const at = (x) => pct((x / (top || 1)) * 100), w = at(v), end = to == null ? w : at(to);
  return `<i${soft ? ' class="is-soft"' : ""} style="width:${w}%"></i>${end - w >= 0.5 && !soft ? `<b style="left:${w}%;width:${r1(end - w)}%"></b>` : ""}${usual == null ? "" : `<u style="left:${at(usual)}%"></u>`}`;
}

/* The same bar as an element, for a list's own row (.bar-row): under the
   name and the figure, which say it in words. */
export function barNode(html) {
  const el = document.createElement("span");
  el.className = "fig-bar fig-bar--track";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = html;
  return el;
}

/* Bars. rows: [{ name | keys, v, text, soft }]. `top` is the end of the
   scale, the largest by default. `usual` puts a tick on every bar and,
   under them, its words. `gap` hatches what a bar lacks of the longest. */
export function barsHtml(rows, { top = 0, usual = null, gap = false, words = "", tag = "div" } = {}) {
  const t = top || Math.max(...rows.map((r) => r.v), usual ? usual.v : 0) || 1;
  const html = rows.map((r) => `<span class="fig-row"><span class="fig-row__name">${nameHtml(r)}</span><span class="fig-bar${top ? " fig-bar--track" : ""}">${barHtml(r.v, t, { usual: usual ? usual.v : null, to: usual ? usual.v : gap ? t : null, soft: r.soft })}</span><span class="fig-row__fig">${unitHtml(r.text)}</span></span>`).join("");
  return drawn("fig-bars", html, words, tag) + (usual && usual.text ? `<${tag} class="fig-key" aria-hidden="true"><i></i>${esc(usual.text)}</${tag}>` : "");
}

/* Upright bars from zero, as the items of a list, each with its figure
   over it and its name under it: { name, v, fig, say }. One with no
   figure yet is an empty mark. */
export function columnsHtml(items) {
  const top = Math.max(...items.map((x) => x.v || 0)) || 1;
  return items.map((x) => `<li class="fig-col"><span class="visually-hidden" data-tip-sub>${esc(x.say)}</span><span class="fig-col__in" aria-hidden="true">${x.v == null ? "<u></u>" : `<b>${esc(x.fig)}</b><i style="height:${pct((x.v / top) * 100)}%"></i>`}</span><span class="fig-col__name" aria-hidden="true">${esc(x.name)}</span></li>`).join("");
}

/* One share and its figure, on a tile. */
export const barTile = (share, text) => `<span class="fig-bar fig-bar--track">${barHtml(share, 1)}</span><small>${esc(text)}</small>`;
/* The two smallest drawings, for a tile with a name and no axis: a line
   of points, oldest first, and plain columns from zero. */
export function sparkHtml(points) {
  const lo = Math.min(...points), span = Math.max(...points) - lo || 1;
  return `<svg class="fig-spark" viewBox="0 0 100 34" preserveAspectRatio="none" focusable="false"><path d="M${points.map((v, i) => `${r1((i / Math.max(1, points.length - 1)) * 100)} ${r1(31 - ((v - lo) / span) * 28)}`).join("L")}"/></svg>`;
}
export function colsHtml(values) {
  const top = Math.max(...values, 0) || 1;
  return `<span class="fig-mini">${values.map((v) => `<i style="height:${pct((v / top) * 100)}%"></i>`).join("")}</span>`;
}

/* One pair: the key wanted, then the key pressed, and how often. */
export const pairHtml = (x) => `${capHtml(x.want)}<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1.5 21.5 6 16 10.5"/></svg>${capHtml(x.typed, { wrong: true })}<b>${esc(x.n)}</b>`;
/* The keys mixed up: the one wanted, then the one pressed, and how often. */
export const pairsHtml = (items, words = "", tag = "div") => drawn("fig-pairs", items.map((x) => `<span class="fig-pair">${pairHtml(x)}</span>`).join(""), words, tag);

/* A line of points, oldest first, with a word at each end and a dashed
   level at the first. */
export function lineHtml(points, { from = "", to = "", words = "", tag = "div" } = {}) {
  const W = 320, H = 56, P = 5, lo = Math.min(...points), hi = Math.max(...points);
  const span = Math.max(hi - lo, Math.abs(hi) * 0.06) || 1, mid = (hi + lo) / 2;
  const x = (i) => r1(P + (i * (W - 2 * P)) / Math.max(1, points.length - 1)), y = (v) => r1(H / 2 - ((v - mid) / span) * (H - 2 * P));
  return drawn("fig-line", `<span>${esc(from)}</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path class="fig-line__level" d="M${P} ${y(points[0])}H${W - P}"/><path class="fig-line__run" d="M${points.map((v, i) => `${x(i)} ${y(v)}`).join("L")}"/></svg><b>${unitHtml(to)}</b>`, words, tag);
}

/* A count as marks. `on` is how many, or a list of true and false; `row`
   is the marks in a line. Up to 30: more is a bar. */
export function marksHtml(on, of, { row = of, wide = false, words = "" } = {}) {
  const lit = (i) => (Array.isArray(on) ? !!on[i] : i < on);
  return `<span class="fig fig-marks${wide ? " fig-marks--wide" : ""}" style="--n:${row}">${said(words)}${Array.from({ length: of }, (_, i) => `<i aria-hidden="true"${lit(i) ? ' class="is-on"' : ""}></i>`).join("")}</span>`;
}

/* One part of a whole. */
export const partHtml = (v, name, rest = "", words = "", tag = "div") => drawn("fig-part", `<span class="fig-bar fig-bar--track"><i style="width:${pct(v)}%"></i></span><span class="fig-part__names"><b>${esc(name)}</b><span>${esc(rest)}</span></span>`, words, tag);

/* One large figure and a note. */
export const bigHtml = (text, note = "", words = "", tag = "div") => drawn("fig-big", `<b>${unitHtml(text)}</b><span>${esc(note)}</span>`, words, tag);

/* The letter keys of the person's layout, small, with keys marked
   (marks: [[key, 1 to 3]], 3 the heaviest) and an arrow from the key
   wanted to the key pressed (paths: [[from, to]]). The number row is
   drawn only when a key on it is meant. "" when none of the keys has a
   cap, as on the numpad. A picture of what the bars beside it say, so it
   has no words of its own. */
export function boardHtml(layoutId, { marks = [], paths = [] } = {}) {
  if (layoutId === "numpad") return "";
  const has = (c, k) => c.kind === "char" && (c.base === k || c.shift === k || c.base === String(k).toLowerCase());
  const all = [...marks.map((m) => m[0]), ...paths.flat()];
  const small = { shape: "staggered", labels: "lower", keys: "letters" };
  let look = small, caps = keyboardCaps(layoutId, look).caps;
  if (all.some((k) => !caps.some((c) => has(c, k)))) { look = { ...small, keys: "numbers" }; caps = keyboardCaps(layoutId, look).caps; }
  const at = (k) => caps.find((c) => has(c, k));
  if (!all.some((k) => at(k))) return "";
  const ink = new Map(marks.map(([k, m]) => [at(k), m]));
  const rows = caps.filter((c) => c.kind === "char");
  const keys = rows.map((c) => {
    const X = c.x * PITCH_X, Y = c.y * PITCH_Y, w = c.w * PITCH_X - GAP, h = c.h * PITCH_Y - GAP, m = ink.get(c);
    return `<g${m ? ` class="is-${m}"` : ""}><rect x="${r1(X)}" y="${r1(Y)}" width="${r1(w)}" height="${r1(h)}" rx="9"/><text x="${r1(X + w / 2)}" y="${r1(Y + CELL_H / 2)}">${esc(c.base)}</text></g>`;
  }).join("");
  const mid = (c) => c.x * PITCH_X + (c.w * PITCH_X - GAP) / 2;
  const arrows = paths.map(([a, b]) => {
    const p = at(a), q = at(b);
    if (!p || !q || p === q) return "";
    const x1 = mid(p), x2 = mid(q), y1 = p.y * PITCH_Y + 5, y2 = q.y * PITCH_Y + 1, up = Math.min(y1, y2) - 26;
    return `<path d="M${r1(x1)} ${y1}C${r1(x1)} ${up} ${r1(x2)} ${up} ${r1(x2)} ${y2}M${r1(x2 - 9)} ${y2 - 11}L${r1(x2)} ${y2}L${r1(x2 + 9)} ${y2 - 11}"/>`;
  }).join("");
  const W = Number(viewBoxFor(layoutId, look).split(" ")[2]), H = Math.max(...rows.map((c) => (c.y + c.h) * PITCH_Y)) - GAP, over = paths.length ? 26 : 2;
  return `<svg class="fig-board" viewBox="-2 ${-over} ${W + 2} ${H + over + 2}" aria-hidden="true" focusable="false">${keys}${arrows}</svg>`;
}

/* A finding's `view` (engine/coach/words.js, "The drawings") drawn, with
   `words` for a screen reader. `tag` is "span" inside a summary, which
   holds no block. */
export function viewHtml(v, { words = "", tag = "div" } = {}) {
  switch (v && v.kind) {
    case "bars": return barsHtml(v.rows, { gap: !!v.gap, words, tag });
    case "usual": return barsHtml(v.rows, { top: v.top, usual: v.usual, words, tag });
    case "pairs": return pairsHtml(v.items, words, tag);
    case "line": return lineHtml(v.points, { from: v.from, to: v.to, words, tag });
    case "part": return partHtml(v.v, v.name, v.rest, words, tag);
    case "marks": return marksHtml(v.on, v.of, { row: v.row, wide: true, words });
    case "big": return bigHtml(v.text, v.note, words, tag);
    default: return said(words);
  }
}
