/* The family of pieces in plans/plain-to-seen.md, as strings of HTML, for the
   boards alone: nothing here is part of the built site. Each drawing is hidden
   from a screen reader and carries its words beside it (`say`).

   against  a figure against its usual, on one scale from zero, the gap hatched
   keys     each key as a cap, its accuracy, and a tick at the usual
   board    the letter keys, small, with keys marked and paths between them
   pair     the key wanted and the key pressed, as two caps and a count
   line     a speed over weeks or over a run, with both ends named
   marks    a count of so many, as marks: days, sittings, runs
   part     one share of a whole */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const say = (t) => (t ? `<span class="visually-hidden">${esc(t)}</span>` : "");

/* A figure with its unit after it, small: "76 wpm". */
export const fig = (t) => esc(t).replace(/ (wpm|cpm|wps|cps|wph|ms|s)$/, " <small>$1</small>");
export const cap = (k, cls = "") => `<kbd class="ps-cap ${cls}">${esc(k === " " ? "space" : k)}</kbd>`;

/* rows: [{ name, v, text }]; the longest sets the scale. The gap is drawn on
   the shorter bar, so the eye reads the difference as a length. */
export function against(rows, { gap = "", words = "" } = {}) {
  const top = Math.max(...rows.map((r) => r.v));
  return `<div class="ps-against">${say(words)}<div aria-hidden="true">${rows.map((r) => {
    const w = (r.v / top) * 100;
    return `<div class="ps-row"><span class="ps-row__name">${r.html || esc(r.name)}</span><span class="ps-bar"><i style="width:${w}%"${r.soft ? ' class="is-soft"' : ""}></i>${w < 99.5 && gap ? `<b style="width:${100 - w}%"></b>` : ""}</span><span class="ps-row__fig">${fig(r.text)}</span></div>`;
  }).join("")}</div></div>`;
}

/* keys: [{ k, acc }], usual: a percent. */
export function keys(list, usual, words = "") {
  return `<div class="ps-against ps-keys">${say(words)}<div aria-hidden="true">${list.map((x) => `<div class="ps-row"><span class="ps-row__name">${cap(x.k)}</span><span class="ps-bar"><i style="width:${x.acc}%"></i><b style="left:${x.acc}%;width:${Math.max(0, usual - x.acc)}%"></b><u style="left:${usual}%"></u></span><span class="ps-row__fig">${x.acc}%</span></div>`).join("")}
  <div class="ps-row ps-row--usual"><span class="ps-row__name"></span><span class="ps-bar ps-bar--none"><em style="left:${usual}%">All keys ${usual}%</em></span><span class="ps-row__fig"></span></div></div></div>`;
}

/* The letter rows of a keyboard. marks: { q: 3 } (3 weighs most); paths:
   [[want, typed, n]], an arrow from the key wanted to the key pressed. */
const ROWS = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"], SHIFT = [0, 0.25, 0.75], P = 34, K = 30;
const where = (c, rows) => { for (let r = 0; r < 3; r++) { const i = Array.from(rows[r]).indexOf(c); if (i >= 0) return [(i + SHIFT[r]) * P + K / 2 + 1, r * P + K / 2 + 1]; } return null; };
export function board(marks = {}, paths = [], words = "", rows = ROWS) {
  const W = 10.75 * P, top = paths.length ? 14 : 0, H = 3 * P + top;
  const capsOf = rows.map((row, r) => Array.from(row).map((c, i) => {
    const m = marks[c], x = (i + SHIFT[r]) * P + 1, y = r * P + 1;
    return `<g${m ? ` class="m${m}"` : ""}><rect x="${x}" y="${y}" width="${K}" height="${K}" rx="5"/><text x="${x + K / 2}" y="${y + K / 2 + 5}">${esc(c)}</text></g>`;
  }).join("")).join("");
  const arrows = paths.map(([a, b, n]) => {
    const p = where(a, rows), q = where(b, rows);
    if (!p || !q) return "";
    const top = Math.min(p[1], q[1]) - K / 2 - 9, dir = Math.sign(q[0] - p[0]) || 1;
    const x1 = p[0], x2 = q[0], y1 = p[1] - K / 2 + 3, y2 = q[1] - K / 2 + 1;
    return `<path class="ps-path" d="M${x1} ${y1}C${x1} ${top} ${x2} ${top} ${x2} ${y2}" stroke-width="${n >= 7 ? 3.5 : 2.5}"/><path class="ps-head" d="M${x2 - 5} ${y2 - 6}L${x2} ${y2 + 1}L${x2 + 5} ${y2 - 6}"/>`;
  }).join("");
  return `<div class="ps-board">${say(words)}<svg viewBox="0 ${-top} ${W} ${H}" aria-hidden="true">${capsOf}${arrows}</svg></div>`;
}

/* items: [{ want, typed, n, note }] */
export const pairs = (items, words = "") => `<div class="ps-pairs">${say(words)}<div aria-hidden="true">${items.map((x) => `<div class="ps-pair"><span class="ps-pair__caps">${cap(x.want)}<svg viewBox="0 0 24 12"><path d="M1 6h20M16 1.5 21.5 6 16 10.5"/></svg>${cap(x.typed, "is-wrong")}</span><b>${x.n}</b></div>`).join("")}</div></div>`;

/* pts: numbers, oldest first. */
export function line(pts, { from = "", to = "", words = "", flat = false } = {}) {
  const W = 320, H = 64, lo = Math.min(...pts), hi = Math.max(...pts), pad = Math.max(1, (hi - lo) * 0.15), span = hi - lo + pad * 2;
  const xy = pts.map((v, i) => [6 + (i * (W - 12)) / (pts.length - 1), H - 6 - ((v - lo + pad) / span) * (H - 12)]);
  const e = xy[xy.length - 1], s = xy[0];
  return `<div class="ps-line">${say(words)}<div aria-hidden="true"><span>${esc(from)}</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path class="ps-line__was" d="M${s[0]} ${s[1]}H${W - 6}"/><path class="ps-line__now" d="M${xy.map((p) => p.map((n) => Math.round(n * 10) / 10).join(" ")).join("L")}"/></svg><b>${fig(to)}</b></div></div>`;
}

/* on: how many of `of`; `row` breaks the marks into weeks. */
export const marks = (on, of, { words = "", row = of, big = false } = {}) => `<span class="ps-marks${big ? " ps-marks--big" : ""}" style="--n:${row}">${say(words)}${Array.from({ length: of }, (_, i) => `<i aria-hidden="true"${(Array.isArray(on) ? on[i] : i < on) ? ' class="is-on"' : ""}></i>`).join("")}</span>`;

export const part = (p, name, rest, words = "") => `<div class="ps-part">${say(words)}<div aria-hidden="true"><span class="ps-bar"><i style="width:${p}%"></i></span><span class="ps-part__names"><b>${esc(name)} ${p}%</b><span>${esc(rest)} ${100 - p}%</span></span></div></div>`;
export { esc, say };
