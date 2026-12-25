/* What moves at the desk, and it is little: snow outside, the beacons, the
   pendulum, steam from a cup, a cat's breath, and the gorilla across the desk,
   who looks up when a message is read. */
import { createStage, glow, ease } from "./stage.js";
import { deskPlace, room, BEACON, paintDesk, paintLamp } from "./desk.js";
import { gorilla } from "./me.js";
import { TAU } from "../scenery/kit.js";

export function openDesk(box, { dark = false, reduced = false } = {}) {
  const st = createStage(box, { place: (o) => ({ ...deskPlace(dark)(o), after: (g, paint) => { const q = room(o.half, o.H); paintDesk(g, paint, q, o.half, o.H, 1); pile(g); } }), reduced }), k = st.k, T = 212, lit = "#ffbf6a";
  const me = { sit: gorilla(T, { view: "front", lit }), up: gorilla(T, { view: "front", pose: "throw", lit }), glad: gorilla(T, { view: "front", pose: "throw", face: "grin", lit }) };
  const win = st.layer(), pane = st.patch(), sit = st.layer(), alive = st.patch(), fore = st.layer(); let r = room(200, 700), t = 0, fires, read, nod, done, piled, barsWere = "";
  function reset() { fires = 0; read = -9; nod = 0; done = null; piled = 0;  st.forget(); }
  reset();
  function snow(g) { if (reduced) return; g.save(); g.beginPath(); g.rect(r.x0, r.top, r.x1 - r.x0, r.sill - r.top); g.clip(); g.fillStyle = k("#f2f7ff"); const w = r.x1 - r.x0, h = r.sill + st.H; for (let i = 0; i < 46; i++) { const a = (i * 0.618) % 1, b = (i * 0.377) % 1, y = -st.H + ((a + t * (0.05 + b * 0.05)) % 1) * h, x = r.x0 + ((b * 1.7 + t * 0.008 + Math.sin(t * 0.5 + i) * 0.012) % 1) * w; g.globalAlpha = 0.5 + b * 0.5; g.beginPath(); g.arc(x, y, 0.9 + b * 1.5, 0, TAU); g.fill(); } g.restore(); }
  /* On a small screen the snow is two still pictures, each falling at its own
     pace behind the window's bars. */
  function snowOn(g) { if (reduced) return; const w = r.x1 - r.x0 + 16, h = r.sill - r.top; for (const j of [0, 1]) st.stamp(g, "snow" + j, 0, 0, w, h * 2, (q) => { q.fillStyle = k("#f2f7ff"); for (let i = j; i < 46; i += 2) { const a = (i * 0.618) % 1, b = (i * 0.377) % 1; q.globalAlpha = 0.5 + b * 0.5; for (const y of [a, a + 1]) { q.beginPath(); q.arc(((b * 1.7) % 1) * w, y * h, 0.9 + b * 1.5, 0, TAU); q.fill(); } } }, r.x0 - 8 + Math.sin(t * 0.5 + j * 2) * 5, r.top - h + ((t * (0.062 + j * 0.026)) % 1) * h, 6, Math.min(1, 1.5 / st.res)); }
  /* The five beacons on the hill, unlit, as one picture. */
  function hill(g) { st.stamp(g, "beacons", r.x0, r.sill - 130, r.x1 - r.x0, 110, (q) => { q.strokeStyle = k("#5b4636", 0.25); for (let i = 0; i < 5; i++) { const [x, y, s] = BEACON(r, i); q.lineWidth = 2.6 * s; q.beginPath(); for (const o of [-6, 6]) { q.moveTo(x + o * s, y + 2); q.lineTo(x + o * 0.3 * s, y - 20 * s); } q.moveTo(x - 7 * s, y - 20 * s); q.lineTo(x + 7 * s, y - 20 * s); q.stroke(); } }); }
  function beacon(g, i) {
    const [x, y, s] = BEACON(r, i), on = i < fires, a = on && i === fires - 1 && !reduced ? Math.min(1, (t - read - 0.5) / 1.4) : on ? 1 : 0; if (a <= 0) return;
    glow(g, x, y - 28 * s, 62 * s + 10, 0.8 * a, "255,176,84"); const f = reduced ? 0 : Math.sin(t * 7 + i) * 0.1; g.save(); g.translate(x, y - 20 * s); g.transform(s * a, 0, -f * 0.25 * s, s * a * (1 + f), 0, 0); st.stamp(g, "flame", -10, -26, 20, 28, (q) => { for (const [c, z] of [["#f0702e", 1], ["#ffc24a", 0.68], ["#fff3c0", 0.36]]) { q.fillStyle = c; const h = 24 * z, w = 8.4 * z; q.beginPath(); q.moveTo(-w, -h * 0.24); q.quadraticCurveTo(-w * 0.9, 0, 0, 0); q.quadraticCurveTo(w * 0.9, 0, w, -h * 0.24); q.quadraticCurveTo(w * 0.8, -h * 0.6, 0, -h); q.quadraticCurveTo(-w * 0.8, -h * 0.6, -w, -h * 0.24); q.fill(); } }, -10, -26, 1); g.restore();
  }
  function clock(g) { if (st.half < 560 || st.cut) return; const x = st.half - 74, y = r.edge - 118; g.fillStyle = k("#5a3a26"); g.beginPath(); g.roundRect(x - 25, y - 34, 50, 112, 7); g.fill(); g.fillStyle = k("#2a1a12"); g.fillRect(x - 16, y + 27, 32, 42); g.fillStyle = k("#f3e8d0"); g.beginPath(); g.arc(x, y, 19, 0, TAU); g.fill(); g.strokeStyle = "#d9b04c"; g.lineWidth = 2.6; g.stroke(); const d = new Date(), m = (d.getMinutes() / 60) * TAU, h = ((d.getHours() % 12) / 12) * TAU + m / 12; g.strokeStyle = "#2a1a12"; g.lineCap = "round"; for (const [a, l, w] of [[h, 9, 2.6], [m, 14, 1.8]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); } const p = reduced ? 0 : Math.sin(t * Math.PI) * 0.26; g.strokeStyle = "#d9b04c"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y + 27); g.lineTo(x + Math.sin(p) * 30, y + 27 + Math.cos(p) * 30); g.stroke(); g.fillStyle = "#f0cf7e"; g.beginPath(); g.arc(x + Math.sin(p) * 30, y + 27 + Math.cos(p) * 30, 5.4, 0, TAU); g.fill(); }
  /* A cat asleep on the desk, where there is room for one. */
  function cat(g) { if (st.half < 560 || st.cut) return; const x = -st.half + 128, y = r.edge + 118, b = reduced ? 0 : Math.sin(t * 1.3) * 1.6, c = "#c98544"; g.fillStyle = "rgba(20,10,6,.32)"; g.beginPath(); g.ellipse(x, y + 2, 84, 13, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 27 - b * 0.5, 72, 31 + b, 0, 0, TAU); g.fill(); g.strokeStyle = "#a5652e"; g.lineWidth = 5.4; g.lineCap = "round"; g.beginPath(); for (const q of [-18, 2, 22]) { g.moveTo(x + q, y - 56 - b); g.quadraticCurveTo(x + q + 8, y - 44, x + q + 3, y - 34); } g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(x - 50, y - 19, 27, 21, 0, 0, TAU); g.fill(); for (const [a, e] of [[-68, -1], [-38, 1]]) { g.beginPath(); g.moveTo(x + a - 8, y - 32); g.lineTo(x + a + e * 4, y - 52); g.lineTo(x + a + 11, y - 34); g.fill(); } g.fillStyle = "#f1dcbc"; g.beginPath(); g.ellipse(x - 53, y - 10, 14, 9, 0, 0, TAU); g.fill(); g.strokeStyle = "#3a2214"; g.lineWidth = 2.2; g.beginPath(); g.arc(x - 63, y - 22, 5, 0.3, 2.8); g.moveTo(x - 36, y - 20.5); g.arc(x - 41, y - 22, 5, 0.3, 2.8); g.stroke(); g.fillStyle = "#b5564a"; g.beginPath(); g.arc(x - 52, y - 14, 2.4, 0, TAU); g.fill(); g.strokeStyle = c; g.lineWidth = 15; g.beginPath(); g.moveTo(x + 62, y - 14); g.quadraticCurveTo(x + 40, y + 5, x - 12, y - 3 + (reduced ? 0 : Math.sin(t * 0.8) * 2)); g.stroke(); g.strokeStyle = "#a5652e"; g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x - 12, y - 3); g.stroke(); }
  function cup(g) { const [x, y] = st.half < 420 ? [r.lamp[0] - 98, r.edge + 26] : [r.lamp[0] - 104, r.edge + 66], z = st.half < 420 ? 0.72 : 1; g.save(); g.translate(x, y); g.scale(z, z); st.stamp(g, "cup", -33, -37, 70, 48, (q) => { q.fillStyle = "rgba(20,10,6,.3)"; q.beginPath(); q.ellipse(2, 3, 33, 7, 0, 0, TAU); q.fill(); q.fillStyle = "#cfd9e4"; q.beginPath(); q.ellipse(0, 0, 30, 6.4, 0, 0, TAU); q.fill(); q.strokeStyle = "#eef3f8"; q.lineWidth = 5; q.beginPath(); q.arc(20, -17, 8.4, -1.4, 1.6); q.stroke(); q.fillStyle = "#eef3f8"; q.beginPath(); q.moveTo(-21, -30); q.quadraticCurveTo(-20, -3, -7, -2); q.lineTo(7, -2); q.quadraticCurveTo(20, -3, 21, -30); q.fill(); q.fillStyle = "#3f6fa3"; q.fillRect(-20, -23, 40, 3.4); q.fillStyle = "#7a4a26"; q.beginPath(); q.ellipse(0, -30, 20, 4.4, 0, 0, TAU); q.fill(); }, -33, -37, 1); if (!reduced) st.fresh(g, "steam", -24, -100, 48, 66, (g) => { for (const q of [-7, 6]) for (let i = 0; i < 7; i++) { const p = (t * 0.16 + i / 7 + (q > 0 ? 0.07 : 0)) % 1; g.fillStyle = `rgba(255,244,226,${0.26 * Math.sin(p * Math.PI)})`; g.beginPath(); g.arc(q + Math.sin(p * 7 + q) * 5, -36 - p * 54, 2.4 + p * 5, 0, TAU); g.fill(); } }); g.restore(); }
  /* The messages that are read lie in a pile by the lamp. */
  function pile(g) { if (st.half < 560) return; const x = r.lamp[0] - 20, y = r.edge + 196; for (let i = 0; i < piled; i++) { g.save(); g.translate(x, y - i * 6); g.rotate(((i * 37) % 11) / 60 - 0.08); g.fillStyle = "rgba(20,10,6,.25)"; g.fillRect(-62, -20, 130, 52); g.fillStyle = "#f3e7ca"; g.fillRect(-65, -24, 130, 52); g.strokeStyle = "#a8957a"; g.lineWidth = 2; g.beginPath(); for (const q of [-12, -2, 8]) { g.moveTo(-52, q); g.lineTo(q === 8 ? 8 : 50, q); } g.stroke(); g.fillStyle = "#b8382f"; g.beginPath(); g.arc(48, 15, 7, 0, TAU); g.fill(); g.restore(); } }

  /* At the end the messages lie open on the desk, one after another. */
  function sheets(g) {
    if (!done) return; const w = Math.min(st.half * 2 - 44, 420), x = st.half < 560 ? 0 : 30, step = Math.min(84, (-r.edge - 130) / 5); 
    for (const [i, text] of done.texts.entries()) { const p = reduced ? 1 : Math.min(1, Math.max(0, (t - done.at - 0.25 - i * 0.24) / 0.4)); if (!p) continue; const e = 1 - (1 - p) ** 3; g.save(); g.globalAlpha = p; g.translate(x + ((i % 2) - 0.5) * 18, r.edge + 78 + i * step + (1 - e) * 60); g.rotate((((i * 37) % 11) - 5) / 170); st.stamp(g, `letter${i} ${text}`, -w / 2 - 1, -29, w + 6, 85, (q) => { q.font = "500 16px Type, monospace"; q.textBaseline = "alphabetic"; q.fillStyle = "rgba(20,10,6,.32)"; q.fillRect(-w / 2 + 4, -23, w, 78); q.fillStyle = "#f8eed6"; q.fillRect(-w / 2, -28, w, 78); q.strokeStyle = "#cdb98e"; q.lineWidth = 1; q.strokeRect(-w / 2 + 5, -23, w - 10, 68); q.fillStyle = "#241a12"; let line = "", y = -2; for (const v of text.split(" ")) { if (q.measureText(line + v).width > w - 74) { q.fillText(line, -w / 2 + 16, y); line = ""; y += 21; } line += v + " "; } q.fillText(line, -w / 2 + 16, y); q.fillStyle = "#b8382f"; q.beginPath(); q.arc(w / 2 - 28, 9, 12, 0, TAU); q.fill(); q.fillStyle = "#d8604a"; q.beginPath(); q.arc(w / 2 - 28, 9, 7.6, 0, TAU); q.fill(); }, -w / 2 - 1, -29, 1); g.restore(); }
  }

  function frame(dt) {
    t += dt; nod = ease(nod, 0, dt, 3);
    st.frame(dt, () => {});
    const half = st.half, H = st.H;
    const glad = done && done.won, why = glad ? "glad" : t - read < 1.7 && !reduced ? "up" : "sit", rider = (g) => { glow(g, r.me[0] + 40, r.me[1] - 130, 150, 0.2); me[why].draw(g, r.me[0], r.me[1] + nod * 5, { squash: 1 + (reduced ? 0 : Math.sin(t * 1.4) * 0.008) }); };
    if (st.cut) {
      const high = r.sill - r.top; win.clip(r.x0, r.top, r.x1 - r.x0, high); win.begin(); snowOn(win.g); hill(win.g); for (let i = 4; i >= 0; i--) beacon(win.g, i); win.end();
      const bars = [st.front, st.amount("dawn") > 0.5].join(); if (bars !== barsWere) { barsWere = bars; const y = Math.max(-H, r.top); pane.draw(r.x0, y, r.x1 - r.x0, r.sill - y, (g) => { st.frontPiece(g, r.x0, y, r.x1 - r.x0, r.sill - y); if (r.lamp[0] - 66 < r.x1) paintLamp(g, r); }); }
      sit.clip(-half, -H, half * 2, H + r.edge + 1); sit.begin(); rider(sit.g); sit.end();
      fore.begin(); sheets(fore.g); glow(fore.g, r.lamp[0], r.lamp[1] - 92, 150, 0.32); cup(fore.g); fore.end(); return;
    }
    /* The window, by itself: what is outside it, and its own bars again over
       that. Only so much of the wall is drawn each time. */
    const top = Math.max(-H, r.sill - 230), high = r.sill - top; pane.draw(r.x0, top, r.x1 - r.x0, high, (g) => { snow(g); hill(g); for (let i = 4; i >= 0; i--) beacon(g, i); st.frontPiece(g, r.x0, top, r.x1 - r.x0, high); if (r.lamp[0] - 66 < r.x1) paintLamp(g, r); });
    /* The gorilla sits behind the desk and before the wall. */
    const y0 = r.edge - (half < 560 ? 190 : 210); alive.draw(-half, y0, half * 2, (done ? 0 : r.edge + (half < 560 ? 40 : 140)) - y0, (g) => {
      clock(g); sheets(g); g.save(); g.beginPath(); g.rect(-half, -H, half * 2, H + r.edge + 1); g.clip(); rider(g); g.restore(); glow(g, r.lamp[0], r.lamp[1] - 92, 150, 0.32); cup(g); cat(g);
    });
  }
  /* The desk stands still while the round counts down: painted again when he comes. */
  me.sit.came(() => { if (r) frame(0); });
  return {
    st, frame: st.paced(frame, 3), reset, get room() { return r; }, resize(w, h) { st.build(w, h); r = room(st.half, st.H); st.ready(Object.values(me).map((m) => (g) => m.draw(g, 0, 0)).concat(() => frame(0))); },
    /* The gorilla nods at a letter found; a message read lights a beacon. */
    found() { nod = 1; }, message(pileIt) { read = t; fires = Math.min(5, fires + 1); if (pileIt) { piled = Math.min(5, piled + 1); if (st.half >= 560) st.again(); } },
    snapshot: () => ({ fires, piled, sheets: done ? done.texts.length : 0 }),
    finish({ won, texts = [], fires: lit5 = 5 }) { if (won) { done = { won, texts, at: t }; fires = lit5; piled = 0; st.again(); st.light("dawn", 1, 3200); } }, set fires(v) { fires = v; piled = v; st.again(); }, remove() { st.remove(); },
  };
}
