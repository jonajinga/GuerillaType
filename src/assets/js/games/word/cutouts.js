/* Small pictures that the browser moves. A sheet as large as the stage, drawn
   again in every frame, costs as much as it has pixels, and at three pixels to
   the point that is more than a phone can pay. A thing painted once, on a
   canvas of its own size, and then only moved, turned, and faded, costs next
   to nothing, so it can be painted as sharp as the screen is.

     const cut = createCutouts(el)       el is the stage's place
     cut.size(w, h, S)                   the stage in px, and px to a unit
     const top = cut.layer({ over })     a layer: a pen, and what it laid
     top.begin(); draw(top.g); top.end()

   FEW AND FULL. Each one is a layer the browser carries, used or not. Forty
   small ones cost a key 10 ms on a phone slowed four times, so a flock, a puff
   of dust, or a lit room is one picture, painted anew when it changes (fresh
   and group in stage.js), and none is kept waiting for later.

   A PEN keeps a place as a 2d context does, and draws nothing: it is moved,
   turned, scaled, and faded with the same words, and what is laid with it
   (lay) stands where it would have been drawn. To draw a path with it is an
   error. A picture laid twice in a frame has two canvases. What was
   laid in the last frame and not in this one is moved out of sight.

     lay(v, ax, ay, m)  m is the pen's transform, if it is at hand; v is { c, w, h, made }: its canvas, its size in units,
                      a number that changes when it is painted again,
                      a name (data-is), and a mark for how sharp it is
                      (data-sharp, scripts/check-games-sharp.mjs): near if none
     onto(c, k)       the layer as it stands, drawn on a canvas
     clip(x, y, w, h)  show the layer only in this box, in units */
/* Out of sight without a new layout, which hiding it would ask for. */
const AWAY = "translate(-9999px,0)";
class Pen {
  a = 1; b = 0; c = 0; d = 1; e = 0; f = 0; globalAlpha = 1; kept = [];
  setTransform(a, b, c, d, e, f) { this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = f; }
  transform(a, b, c, d, e, f) { this.setTransform(this.a * a + this.c * b, this.b * a + this.d * b, this.a * c + this.c * d, this.b * c + this.d * d, this.a * e + this.c * f + this.e, this.b * e + this.d * f + this.f); }
  translate(x, y) { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; }
  scale(x, y) { this.a *= x; this.b *= x; this.c *= y; this.d *= y; }
  rotate(q) { const c = Math.cos(q), s = Math.sin(q); this.transform(c, s, -s, c, 0, 0); }
  save() { this.kept.push(this.a, this.b, this.c, this.d, this.e, this.f, this.globalAlpha); }
  restore() { const k = this.kept; if (!k.length) return; this.globalAlpha = k.pop(); this.f = k.pop(); this.e = k.pop(); this.d = k.pop(); this.c = k.pop(); this.b = k.pop(); this.a = k.pop(); }
  getTransform() { return this; }
}
const to4 = (v) => Math.round(v * 1e4) / 1e4;
export function createCutouts(el) {
  let w = 1, h = 1, S = 1, dots = 1; const all = [];
  function layer({ over = false } = {}) {
    const box = document.createElement("div"); box.className = "gx-place__cut"; const g = new Pen();
    let tick = 0, n = 0, dx = 0, dy = 0, laid = new Set(), was = "", known = new Set();
    const me = {
      g, box, over, halos: new Map(), get dots() { return dots; },
      begin() { tick++; n = 0; g.kept.length = 0; g.setTransform(S, 0, 0, S, w / 2, h); g.globalAlpha = 1; },
      clip(x, y, pw, ph) { dx = x * S + w / 2; dy = y * S + h; const at = `inset:auto;left:${dx}px;top:${dy}px;width:${pw * S}px;height:${ph * S}px`; if (at !== was) box.style.cssText = was = at; },
      lay(v, ax, ay, m = g.getTransform()) {
        if (v.tick !== tick || v.by !== me) { v.tick = tick; v.by = me; v.n = 0; known.add(v); }
        const slots = (v.slots ||= []); let s = slots[v.n];
        if (!s) { s = slots[v.n] = { c: v.n ? document.createElement("canvas") : v.c, made: v.n ? -1 : null, w: 0, h: 0, x: NaN, z: -1, a: -1 }; s.c.className = "gx-place__bit"; if (v.name) s.c.dataset.is = v.name; s.c.dataset.sharp = v.mark || "near"; }
        v.n++; if (s.made !== null && s.made !== v.made) { s.made = v.made; s.c.width = v.c.width; s.c.height = v.c.height; s.c.getContext("2d").drawImage(v.c, 0, 0); }
        if (s.c.parentNode !== box) box.append(s.c); if (s.gone) { s.gone = false; s.c.style.display = "block"; }
        /* The style is written only where something has changed: to make text of
           numbers was the dearest part of a frame. */
        const st = s.c.style, x0 = m.a * ax + m.c * ay + m.e - dx, y0 = m.b * ax + m.d * ay + m.f - dy, q = !m.b && !m.c ? dots : 20;
        /* What stands straight stands on whole pixels, and is not blurred. */
        const x = Math.round(x0 * q) / q, y = Math.round(y0 * q) / q, A = to4(m.a / S), B = to4(m.b / S), C = to4(m.c / S), E = to4(m.d / S), a = Math.round(g.globalAlpha * 50) / 50;
        if (s.w !== v.w || s.h !== v.h) { s.w = v.w; s.h = v.h; st.width = v.w * S + "px"; st.height = v.h * S + "px"; }
        if (s.x !== x || s.y !== y || s.A !== A || s.B !== B || s.C !== C || s.E !== E) { s.x = x; s.y = y; s.A = A; s.B = B; s.C = C; s.E = E; st.transform = `matrix(${A},${B},${C},${E},${x},${y})`; }
        if (s.a !== a) st.opacity = s.a = a;
        /* An order is kept while it still holds, with room for one between. */
        if (s.z <= n) st.zIndex = s.z = n + 8; n = s.z;
        s.tick = tick; laid.add(s);
      },
      end() { for (const s of laid) if (s.tick !== tick) { s.c.style.transform = AWAY; s.x = NaN; laid.delete(s); }
        /* What has lain idle for a while leaves the page's layers, and a second
           canvas is let go. */
        if (tick % 30 === 0) for (const v of known) { for (const s of v.slots) if (!s.gone && s.tick < tick - 30) { s.gone = true; s.c.style.display = "none"; } while (v.slots.length > 1 && v.slots.at(-1).tick < tick - 60) v.slots.pop().c.remove(); if (v.tick < tick - 600 || v.by !== me) known.delete(v); } },
      /* What is laid, on a canvas: for a gate, or a picture of the stage. */
      onto(c, k = 1) { c.save(); for (const q of [...laid].sort((a, b) => a.z - b.z)) { c.setTransform(q.A * k, q.B * k, q.C * k, q.E * k, (q.x + dx) * k, (q.y + dy) * k); c.globalAlpha = q.a; c.drawImage(q.c, 0, 0, q.w * S, q.h * S); } c.restore(); },
      drop() { box.textContent = ""; laid.clear(); known.clear(); me.halos.clear(); },
    };
    g.cut = me; all.push(me); return me;
  }
  return { layer, all, size(nw, nh, s) { w = nw; h = nh; S = s; dots = window.devicePixelRatio || 1; for (const l of all) l.drop(); } };
}
