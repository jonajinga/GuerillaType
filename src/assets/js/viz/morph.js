/* The morph: a keyboard drawn again in another layout or form gets there by
   moving (plans/keyboards-free.md, release 1). Each letter keeps its cap and
   travels to its new place, a key that is gone shrinks away, a new one comes
   up, and the case takes its new shape.

   viz/live-keyboard.js draws the new keyboard at once, as it always has, and
   this moves what is drawn from where it stood: capture() before the drawing,
   play() after it. So what is on the page is always the true keyboard, a
   morph can be cut short at any time by finish(), and with less motion asked
   for none of it runs.

   A key is known by what it types, so a letter is the same key wherever a
   layout puts it; a key that types nothing by its id and its code. Places are
   read from the screen, so a drawing that changes its size on the page still
   starts where the eye left it. */

const MOVE = 640, SWEEP = 200;
const EASE = "cubic-bezier(.35,0,.2,1)";
const LIFT = 0.12;
const PIECES = 4;            // more pieces of case than this, and there is one round each key

let anims = [], specs = [], ghosts = null, order = null, home = null, timer = 0;
export const morphing = () => anims.length > 0;

/* A name for each key that holds from one drawing to the next. */
function named(keys) {
  const seen = new Map(), out = new Map();
  for (const k of keys) {
    const base = k.ch ? `c${k.ch}` : `k${k.id.split("|")[0]}|${k.code || ""}`, n = seen.get(base) || 0;
    seen.set(base, n + 1);
    out.set(n ? `${base}#${n}` : base, k);
  }
  return out;
}
/* The middle of a key as it is drawn, with its turn. */
function middle(k) {
  const cx = k.x + k.w / 2, cy = k.y + k.h / 2, m = /rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/.exec(k.transform || "");
  if (!m) return { cx, cy, x: cx, y: cy, r: 0 };
  const r = Number(m[1]), a = (r * Math.PI) / 180, px = Number(m[2]), py = Number(m[3]), dx = cx - px, dy = cy - py;
  return { cx, cy, x: px + dx * Math.cos(a) - dy * Math.sin(a), y: py + dx * Math.sin(a) + dy * Math.cos(a), r };
}
const num = (e, a) => Number(e.getAttribute(a)) || 0;
const rectOf = (e) => ({ x: num(e, "x"), y: num(e, "y"), w: num(e, "width"), h: num(e, "height") });
const BACK = ["live-kb__mat", "live-kb__rest", "live-kb__case"];
const backOf = (svg) => new Map(BACK.map((c) => [c, [...svg.querySelectorAll(`.${c}`)].map((e) => ({ e, ...rectOf(e), transform: e.getAttribute("transform") || "" }))]));

/* What moved and what stayed, by the physical key each letter is on. */
export function changeOf(was, now) {
  let moved = 0, stayed = 0;
  const a = named(was), ids = new Set();
  for (const [id, k] of named(now)) {
    if (!k.ch || !a.has(id)) continue;
    if (a.get(id).code === k.code) stayed++; else { moved++; ids.add(k); }
  }
  return { moved, stayed, keys: ids };
}

export function capture(svg, keys) {
  finish();
  if (!svg || !keys.length) return null;
  const m = svg.getScreenCTM();
  return m && m.a ? { m, keys, back: backOf(svg) } : null;
}

/* Move what `svg` shows now from where `was` had it. */
export function play(svg, keys, was) {
  const at = svg.getScreenCTM();
  if (!was || !at || !at.a) return false;
  const T = at.inverse().multiply(was.m), s = T.a;
  const from = named(was.keys), wide = Math.max(1, ...keys.map((k) => k.x + k.w));
  specs = [];
  const go = (el, frames, delay = 0, duration = MOVE, easing = EASE) => specs.push([el, frames, { duration, delay, easing, fill: "both" }]);
  const movers = [];
  for (const [id, k] of named(keys)) {
    const b = middle(k), late = (Math.max(0, b.x) / wide) * SWEEP, o = from.get(id);
    const put = (x, y, r, z) => `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${z.toFixed(3)}) translate(${-b.cx}px,${-b.cy}px)`;
    if (!o) {
      go(k.g, [{ transform: put(b.x, b.y, b.r, 0.5), opacity: 0 }, { transform: put(b.x, b.y, b.r, 1), opacity: 1 }], late + MOVE * 0.45, MOVE * 0.55);
      continue;
    }
    from.delete(id);
    const a = middle(o), x = T.a * a.x + T.c * a.y + T.e, y = T.b * a.x + T.d * a.y + T.f, dx = b.x - x, dy = b.y - y, far = Math.hypot(dx, dy);
    const travels = k.ch && far > 24;
    if (far > 0.5 || Math.abs(s - 1) > 0.005 || a.r !== b.r) {
      /* A letter on its way swings a little to one side, so that two that
         trade places pass each other, and stands above the keys it crosses. */
      const swing = travels ? Math.min(46, far * 0.16) / far : 0, frames = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6, up = Math.sin(Math.PI * t);
        frames.push({ transform: put(x + dx * t + dy * swing * up, y + dy * t - dx * swing * up, a.r + (b.r - a.r) * t, (s + (1 - s) * t) * (1 + (travels ? LIFT * up : 0))) });
      }
      go(k.g, frames, late);
      if (travels) movers.push(k.g);
    }
    /* A key that is wider or taller than it was grows with its base and cap. */
    const dw = o.w - k.w, dh = o.h - k.h;
    if (Math.abs(dw) > 1 || Math.abs(dh) > 1) {
      for (const e of k.g.querySelectorAll("rect.live-kb__wall, rect.live-kb__cap")) {
        const r = rectOf(e);
        go(e, [{ x: `${r.x - dw / 2}px`, y: `${r.y - dh / 2}px`, width: `${Math.max(4, r.w + dw)}px`, height: `${Math.max(4, r.h + dh)}px` }, { x: `${r.x}px`, y: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }], late);
      }
    }
  }
  /* The case, the mat and the rest go from the shape they had. A split case
     comes apart from one, each part from its own side of it. The case of a
     board set out key by key is a piece round each key: a piece goes from where
     it was, or, new, comes with its own key, and a case of the other sort fades. */
  const leaving = [];
  for (const [cls, list] of backOf(svg)) {
    const old = was.back.get(cls) || [];
    if (!old.length) continue;
    if (Math.max(old.length, list.length) > PIECES) {
      const same = old.length === list.length, near = (b) => keys.reduce((m, k) => { const c = middle(k), d = Math.hypot(c.x - b.x, c.y - b.y); return d < m.d ? { d, k } : m; }, { d: Infinity, k: null }).k, ids = new Map([...named(keys)].map(([id, k]) => [k, id])), before = named(was.keys);
      if (!same) leaving.push(...old);
      list.forEach((r, i) => {
        const b = middle(r), k = same ? null : near(b), o = same ? old[i] : k && before.get(ids.get(k));
        if (list.length <= PIECES || !o) { go(r.e, [{ opacity: 0 }, { opacity: 1 }], 0, MOVE * 0.6); return; }
        const a = middle(o), x = T.a * a.x + T.c * a.y + T.e, y = T.b * a.x + T.d * a.y + T.f, put = (px, py, t) => `translate(${px.toFixed(2)}px,${py.toFixed(2)}px) rotate(${t.toFixed(2)}deg) translate(${-b.cx}px,${-b.cy}px)`;
        go(r.e, [{ transform: put(x, y, a.r) }, { transform: put(b.x, b.y, b.r) }], (Math.max(0, b.x) / wide) * SWEEP);
      });
      continue;
    }
    const x0 = Math.min(...old.map((r) => r.x)), y0 = Math.min(...old.map((r) => r.y)), x1 = Math.max(...old.map((r) => r.x + r.w)), y1 = Math.max(...old.map((r) => r.y + r.h));
    list.forEach((r, i) => {
      const part = old.length === list.length ? old[i] : { x: x0 + ((x1 - x0) * i) / list.length, y: y0, w: (x1 - x0) / list.length, h: y1 - y0 };
      go(r.e, [{ x: `${T.a * part.x + T.e}px`, y: `${T.d * part.y + T.f}px`, width: `${part.w * T.a}px`, height: `${part.h * T.d}px` }, { x: `${r.x}px`, y: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }], SWEEP / 2);
    });
  }
  /* The keys that are gone: their own drawings, laid where they stood. */
  ghosts = document.createElementNS("http://www.w3.org/2000/svg", "g");
  ghosts.setAttribute("class", "live-kb__ghosts");
  ghosts.setAttribute("aria-hidden", "true");
  ghosts.setAttribute("transform", `matrix(${T.a} ${T.b} ${T.c} ${T.d} ${T.e} ${T.f})`);
  for (const r of leaving) { ghosts.append(r.e); go(r.e, [{ opacity: 1 }, { opacity: 0 }], 0, MOVE * 0.8, "ease-in"); }
  for (const k of from.values()) {
    const a = middle(k), put = (z) => `translate(${a.x}px,${a.y}px) rotate(${a.r}deg) scale(${z}) translate(${-a.cx}px,${-a.cy}px)`;
    for (const n of ["data-key", "data-code", "data-base", "data-shift", "data-fn-action"]) k.g.removeAttribute(n);
    k.g.classList.remove("is-next", "is-pressed", "is-down", "is-missed", "is-wrong", "live-kb__fn");
    ghosts.append(k.g);
    go(k.g, [{ transform: put(1), opacity: 1 }, { transform: put(0.4), opacity: 0 }], 0, MOVE * 0.45, "ease-in");
  }
  home = { svg, movers };
  start();
  timer = setTimeout(finish, MOVE + SWEEP + 60);
  return true;
}
function start() {
  const { svg, movers } = home;
  order = [...svg.children];
  const first = svg.querySelector(":scope > .live-kb__key");
  if (ghosts.childNodes.length && first) svg.insertBefore(ghosts, first);
  for (const g of movers) svg.appendChild(g);
  anims = specs.map(([el, frames, opts]) => el.animate(frames, opts));
}
/* Everything is in its place, now. */
export function finish() {
  clearTimeout(timer);
  if (!anims.length) return;
  for (const a of anims) a.cancel();
  anims = [];
  if (ghosts) ghosts.remove();
  /* Only what is still drawn, and under what was added since (the Fn key). */
  if (home && order) home.svg.prepend(...order.filter((e) => e.isConnected));
  order = null;
}
/* The last change held at a point between 0 and 1, for the workbench's
   slider; 1 ends it. False when there is none to show. */
export function seek(v) {
  clearTimeout(timer);
  if (!specs.length || !home || !home.svg.isConnected) return false;
  if (v >= 1) { finish(); return true; }
  if (!anims.length) start();
  for (const a of anims) { a.pause(); a.currentTime = Math.max(0, v) * (MOVE + SWEEP); }
  return true;
}
/* The keyboard was drawn again without a morph: there is nothing to go back through. */
export function forget() { finish(); specs = []; home = null; ghosts = null; }
