/* A canvas on a stage that is no larger than what it holds. A sheet as large
   as the stage costs as much as it has pixels in every frame that changes any
   of it, so a sky or a world is made of these, and the browser lays them.

     const p = createPane(box, "near")   its mark for how sharp it is
                                         (scripts/check-games-sharp.mjs)
     p.at(x, y, w, h, k)   where it lies and how large, in px of the stage, and
                           its pixels to a px. Its size is written only when it
                           changes, for that empties it; true if it has
     p.turn(x, y, a, b)    lay it instead by its own middle: at x, y, turned by
                           `a` and `b` times as large. It is not painted again
     p.pen()               its context, wiped clean, in px of the stage
     p.show(on)            out of sight, and out of the browser's work */
export function createPane(box, mark) {
  const c = document.createElement("canvas"), g = c.getContext("2d"), s = { c, g, x: 0, y: 0, w: 0, h: 0, k: 1, on: true }; let way = "";
  c.setAttribute("aria-hidden", "true"); c.dataset.sharp = mark; c.style.cssText = "position:absolute;inset:0 auto auto 0;display:block;pointer-events:none;transform-origin:0 0"; if (box) box.append(c);
  const go = (v) => { if (v !== way) c.style.transform = way = v; };
  s.at = (x, y, w, h, k) => {
    const q = window.devicePixelRatio || 1, W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)); x = Math.round(x * q) / q; y = Math.round(y * q) / q; let fresh = false;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; fresh = true; } if (s.w !== w || s.h !== h) { c.style.width = `${w}px`; c.style.height = `${h}px`; }
    go(x || y ? `translate(${x}px,${y}px)` : ""); Object.assign(s, { x, y, w, h, k }); s.show(true); return fresh;
  };
  s.turn = (x, y, a, b = 1) => {
    const q = window.devicePixelRatio || 1, co = Math.cos(a) * b, si = Math.sin(a) * b; let e = x - (co * s.w - si * s.h) / 2, f = y - (si * s.w + co * s.h) / 2; if (!a && b === 1) { e = Math.round(e * q) / q; f = Math.round(f * q) / q; }
    const r = (v) => Math.round(v * 1e5) / 1e5; go(`matrix(${r(co)},${r(si)},${r(-si)},${r(co)},${r(e)},${r(f)})`);
  };
  s.pen = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s.k, 0, 0, s.k, -s.x * s.k, -s.y * s.k); return g; };
  s.show = (on) => { if (s.on !== on) { s.on = on; c.style.display = on ? "block" : "none"; } };
  return s;
}
