/* The land you type on (plans/keyboards-free.md, release 12): the keyboard as
   ground, seen from the front and a little above. A slow key is a hill and a
   quick one is a plain, by the same press times the key map shows beside it, so
   it holds no number of its own.

   preferences.keyMonths keeps where each letter stood when a month began,
     { "2026-12": { e: [presses, ms], ... } }
   sums since the first day, taken at the first run of the month (noteMonth), at
   most MONTHS of them. The difference between two is one month's typing, so the
   slider can show the hills as they were and wear them down.

   speedsNow(keys), monthsOf(kept, keys), heights(speeds) and field() are pure. */
import { layoutRows } from "../engine/layouts.js";

export const MONTHS = 13, ENOUGH = 20;
const isLetter = (ch) => /^\p{L}$/u.test(ch), MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
/* Press time by letter: { e: ms }, those timed often enough. */
export const speedsNow = (keys) => Object.fromEntries(Object.entries(keys || {}).filter(([ch, k]) => isLetter(ch) && k.timedN >= ENOUGH).map(([ch, k]) => [ch, k.timedMs / k.timedN]));
export function cleanMonths(raw) {
  const out = {};
  for (const [m, all] of Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}).filter(([m]) => MONTH.test(m)).sort().slice(-MONTHS)) {
    const one = {};
    for (const [ch, v] of Object.entries(all && typeof all === "object" ? all : {}).slice(0, 80)) if (isLetter(ch) && Array.isArray(v) && v[0] > 0 && v[1] > 0 && v.every(Number.isFinite)) one[ch] = [Math.round(v[0]), Math.round(v[1])];
    out[m] = one;
  }
  return out;
}
/* The kept months with this one's beginning in them, or null when it is there. */
export function withMonth(raw, keys, month) {
  const kept = cleanMonths(raw); if (kept[month] || !MONTH.test(month)) return null;
  kept[month] = Object.fromEntries(Object.entries(keys || {}).filter(([ch, k]) => isLetter(ch) && k.timedN > 0).map(([ch, k]) => [ch, [k.timedN, Math.round(k.timedMs)]]));
  return cleanMonths(kept);
}
/* [{ month, speeds }], oldest first: what was typed in each month, by the sums at
   its start and at the next one's, and now for the last. A month with fewer than
   eight letters timed enough is left out. */
export function monthsOf(raw, keys) {
  const kept = cleanMonths(raw), names = Object.keys(kept).sort(), now = Object.fromEntries(Object.entries(keys || {}).filter(([ch]) => isLetter(ch)).map(([ch, k]) => [ch, [k.timedN, k.timedMs]])), out = [];
  names.forEach((m, i) => {
    const a = kept[m], b = i + 1 < names.length ? kept[names[i + 1]] : now, speeds = {};
    for (const [ch, v] of Object.entries(b)) { const w = a[ch] || [0, 0], n = v[0] - w[0], ms = v[1] - w[1]; if (n >= ENOUGH && ms > 0) speeds[ch] = ms / n; }
    if (Object.keys(speeds).length >= 8) out.push({ month: m, speeds });
  });
  return out;
}
const middle = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
/* How high each letter stands, 0 to 1, against `base` ms: the person's own
   middle speed, so the land is theirs and says nothing of anybody else. */
export function heights(speeds, base = middle(Object.values(speeds))) {
  return Object.fromEntries(Object.entries(speeds).map(([ch, ms]) => [ch, base ? Math.max(0.04, Math.min(1, 0.3 + (ms / base - 1) * 0.9)) : 0]));
}
/* Where the letters stand: { ch, x, y } across 0 to 1 and back 0 to 1. */
export function spots(layout) {
  const rows = layoutRows(layout), all = rows.flatMap((r, y) => r.filter((c) => isLetter(c.ch)).map((c, i) => ({ ch: c.ch.toLowerCase(), x: Number.isFinite(c.x) ? c.x : i, y })));
  if (!all.length) return [];
  const x0 = Math.min(...all.map((s) => s.x)), x1 = Math.max(...all.map((s) => s.x)), y0 = Math.min(...all.map((s) => s.y)), y1 = Math.max(...all.map((s) => s.y));
  return all.map((s) => ({ ch: s.ch, x: (s.x - x0) / (x1 - x0 || 1), y: (s.y - y0) / (y1 - y0 || 1) }));
}
/* The height of the ground at a place, from the letters round it. */
export function field(at, high, x, y) {
  let h = 0; for (const s of at) { const v = high[s.ch]; if (!v) continue; const dx = (x - s.x) / 0.05, dy = (y - s.y) / 0.21, d = dx * dx + dy * dy; if (d < 12) h = Math.max(h, 0) + v * Math.exp(-d) * (1 - h * 0.35); }
  return h;
}

/* ---- the drawing ---- */
const LINES = 34, COLS = 150, NS = "http://www.w3.org/2000/svg";
const mk = (t, a, text) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); if (text) e.textContent = text; return e; };
/* The ground from one row to the next, and the tallest a hill can be. The rows stand
   far enough apart that a tall hill never covers a letter behind it. */
const ROW = 115, TALL = 74, BACK = 0.18, LETTER = 30;
/* Drawn at the width it is given, so its letters are their true size on a phone too.
   Nothing is cut off: the drawing is as tall as its highest letter, and the ground
   behind it, need. `room` is the highest each letter will stand, so the page keeps
   still as the hills move. */
export function drawLand(svg, layout, high, room = high) {
  const W = Math.round(Math.max(300, Math.min(960, svg.clientWidth || 720))), k = Math.max(0.84, Math.min(1, W / 720)), at = spots(layout), DEEP = ROW * Math.max(2, new Set(at.map((s) => s.y)).size - 1);
  const rise = (x, y) => (field(at, room, x, y) * TALL - y * DEEP) * k;
  const top = Math.ceil(Math.max(...at.flatMap((s) => [rise(s.x, s.y) + LETTER, ...[0.25, 0.5, 0.75, 1].map((b) => rise(s.x, -BACK * b) + 4)]))), H = Math.ceil(top + (1 + BACK) * DEEP * k + 2);
  const put = (x, y, h) => { const near = 0.8 + y * 0.2; return [W / 2 + (x - 0.5) * W * 0.87 * near, top + (y * DEEP - h * TALL) * k]; };
  const kids = [], tops = Object.entries(high).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c]) => c);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  for (let j = 0; j < LINES; j++) {
    const y = -BACK + (j / (LINES - 1)) * (1 + 2 * BACK), pts = []; for (let i = 0; i <= COLS; i++) { const x = -0.05 + (i / COLS) * 1.1, [X, Y] = put(x, y, field(at, high, x, y)); pts.push(`${X.toFixed(1)} ${Y.toFixed(1)}`); }
    kids.push(mk("path", { d: `M${pts.join("L")}`, class: "land__line" }));
    /* The letters of a row stand on it once the lines behind them are drawn. */
    for (const s of at) if (Math.abs(s.y - y) < 0.68 / (LINES - 1) && high[s.ch] && !kids.some((k) => k.dataset && k.dataset.ch === s.ch)) { const [X, Y] = put(s.x, s.y, field(at, high, s.x, s.y)), t = mk("text", { x: X.toFixed(1), y: (Y - 7).toFixed(1), class: `land__ch${tops.includes(s.ch) ? " land__ch--top" : ""}` }, s.ch); t.dataset.ch = s.ch; kids.push(t); }
  }
  /* A line hides what is behind it: each is closed below in the page's own color. */
  svg.replaceChildren(...kids.flatMap((k) => (k.tagName === "path" ? [mk("path", { d: `${k.getAttribute("d")}V${H}H0Z`, class: "land__fill" }), k] : [k])));
  return tops;
}
const told = (m) => new Date(`${m}-15T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

/* Fill the part of Stats: `o`: { keys, months, layout, still, say(text) }. */
export function mountLand(host, o) {
  const all = monthsOf(o.months, o.keys), now = speedsNow(o.keys); host.replaceChildren();
  const p = (cls, text) => { const e = document.createElement("p"); e.className = cls; e.textContent = text; return e; };
  if (Object.keys(now).length < 8) { host.append(p("kb-summary", "Type a little more, and the ground will show your letters.")); return; }
  const steps = [...all.map((m) => ({ name: told(m.month), speeds: m.speeds })), { name: "All your typing", speeds: now }], base = middle(Object.values(steps[0].speeds)), svg = mk("svg", { class: "land", role: "img" }), line = p("kb-summary", "");
  let shown = heights(steps.at(-1).speeds, base), raf = 0;
  const room = {}; for (const s of steps) for (const [c, v] of Object.entries(heights(s.speeds, base))) room[c] = Math.max(room[c] || 0, v);
  const words = (s) => { const r = Object.entries(s.speeds).sort((a, b) => b[1] - a[1]).map(([c]) => c); return `${s.name}. The highest hills are ${r.slice(0, 3).join(", ")}. The lowest ground is ${r.slice(-3).reverse().join(", ")}.`; };
  const show = (i, move) => {
    const to = heights(steps[i].speeds, base), from = shown, t0 = performance.now(); line.textContent = words(steps[i]); svg.setAttribute("aria-label", words(steps[i])); cancelAnimationFrame(raf);
    if (!move || o.still) { shown = to; drawLand(svg, o.layout, to, room); return; }
    const step = () => { const u = Math.min(1, (performance.now() - t0) / 600), e = 1 - (1 - u) ** 3; shown = Object.fromEntries([...new Set([...Object.keys(from), ...Object.keys(to)])].map((c) => [c, (from[c] || 0) + ((to[c] || 0) - (from[c] || 0)) * e])); drawLand(svg, o.layout, shown, room); if (u < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  host.append(svg);
  if (steps.length > 2) { const l = document.createElement("label"), r = document.createElement("input"); l.className = "land__when"; l.textContent = "Month "; Object.assign(r, { type: "range", id: "land-when", min: "0", max: String(steps.length - 1), step: "1", value: String(steps.length - 1) }); const said = () => r.setAttribute("aria-valuetext", steps[r.value].name); said(); r.addEventListener("input", () => { said(); show(Number(r.value), true); }); l.append(r); host.append(l); }
  if (typeof ResizeObserver === "function") { let w = 0; new ResizeObserver(() => { if (svg.clientWidth && svg.clientWidth !== w) { w = svg.clientWidth; drawLand(svg, o.layout, shown, room); } }).observe(svg); }
  host.append(line, p("kb-summary", "A hill is a slow key, measured against your own middle speed.")); show(steps.length - 1, false);
}
