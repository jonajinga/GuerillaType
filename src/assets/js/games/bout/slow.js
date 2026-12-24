/* The Slow Key: a tortoise as old as the hill it is taken for, its shell a
   key wound round with moss, trees on its back. It is asleep. It wakes a
   little with each moment that the typing stops, and when its eye is open
   it strikes: so the eye is the ring that runs out.

   Units: x 0 the middle of its shell, y 0 the ground; it faces left. */
import { P, form, rim, within, sprite, lay, ell, tint, mulberry32, lerp, clamp, TAU } from "./lit.js";
import { springs, armor, kept } from "./beast.js";
const SKIN = "#6b7a5c", OLD = "#8a8a68", SHELL = "#41586a", KEY = "#54789a", MOSS = "#5f8f4e", BEAK = "#a8986c";
const at = (x, y, a, w, h, legend = "") => ({ on: "shell", x, y, a, w, h, legend, col: KEY, moss: MOSS });
const PLATES = [at(130, -66, 0.12, 58, 52, "Z"), at(66, -58, 0.04, 62, 54, "Z"), at(-2, -56, 0, 62, 54, "Z"), at(-70, -60, -0.08, 60, 52), at(144, -126, 0.3, 58, 54), at(78, -122, 0.1, 64, 58), at(8, -120, 0, 64, 58), at(-62, -122, -0.12, 62, 56), at(106, -186, 0.36, 58, 52), at(42, -190, 0.12, 62, 54), at(-24, -188, -0.12, 60, 54), { ...at(-52, -44, -0.3, 58, 46), on: "head" }];
export function createSlow({ scale = 1, seed = 47, reduced = false } = {}) {
  const S = Math.min(2.4, scale), r = mulberry32(seed), A = armor(PLATES, S, seed);
  const shellP = P("M-150,-14 C-164,-70 -150,-150 -96,-204 C-60,-236 100,-240 142,-206 C196,-160 212,-70 200,-14 C150,2 -100,2 -150,-14 Z");
  const shell = sprite([-190, -330, 430, 350], S, (c) => {
    /* pines and a birch that took root there */
    for (const [x, y, h] of [[-40, -226, 70], [10, -232, 92], [58, -230, 60], [100, -220, 76]]) { c.fillStyle = "#3c2c22"; c.fillRect(x - 2.4, y - h * 0.2, 4.8, h * 0.3); for (let i = 0; i < 4; i++) { const w = h * (0.13 + i * 0.075), yy = y - h * (0.95 - i * 0.22); const p = P(`M${x},${yy - h * 0.12} L${x + w},${yy + h * 0.2} L${x - w},${yy + h * 0.2} Z`); form(c, p, "#345c46", { d: 4, light: 1.5 }); } }
    form(c, shellP, SHELL, { d: 20, light: 1.35 }); within(c, shellP, () => { c.strokeStyle = tint(SHELL, 0.5); c.lineWidth = 7; c.lineCap = "round"; /* the spring that winds it */ c.beginPath(); for (let i = 0; i < 90; i++) { const a = i * 0.16, q = 6 + i * 2.1; c.lineTo(30 + Math.cos(a) * q * 1.15, -112 + Math.sin(a) * q); } c.stroke(); const g = c.createLinearGradient(0, -120, 0, 0); g.addColorStop(0, "rgba(10,20,30,0)"); g.addColorStop(1, "rgba(10,20,30,.55)"); c.fillStyle = g; c.fillRect(-200, -240, 440, 260); });
    const lip = P("M-162,-30 C-100,-14 150,-14 212,-30 L214,-6 C150,12 -100,12 -164,-6 Z"); form(c, lip, tint2(SHELL, 1.2), { d: 6 });
    for (let i = 0; i < 90; i++) { const a = -Math.PI * (0.04 + r() * 0.92), q = 0.97 + r() * 0.08, x = 24 + Math.cos(a) * 166 * q, y = -96 + Math.sin(a) * 136 * q; if (y > -120 && r() < 0.6) continue; c.fillStyle = tint(MOSS, 0.6 + r() * 0.7); ell(c, x, y, 6 + r() * 9, 4 + r() * 5, r()); }
  });
  const leg = (far) => sprite([-60, -80, 130, 90], S, (c) => { const p = P("M-34,-74 C-40,-40 -44,-24 -46,0 L36,0 C40,-24 44,-44 42,-74 Z"); form(c, p, tint2(SKIN, far ? 0.6 : 1), { d: 10, light: 1.3 }); within(c, p, () => { c.strokeStyle = tint(SKIN, 0.5); c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-50, -58 + i * 14); c.quadraticCurveTo(0, -48 + i * 14, 50, -60 + i * 14); c.stroke(); } }); for (let i = 0; i < 4; i++) { const q = P(`M${-46 + i * 20},2 q8,-20 18,0 Z`); form(c, q, BEAK, { d: 3 }); } });
  const legN = leg(false), legF = leg(true);
  const headP = P("M26,-46 C6,-70 -44,-78 -84,-66 C-120,-56 -142,-36 -148,-12 C-150,4 -138,6 -126,2 C-90,-6 -40,2 14,18 C34,8 38,-26 26,-46 Z");
  const head = sprite([-168, -100, 220, 140], S, (c) => { form(c, headP, SKIN, { d: 10, light: 1.35 }); within(c, headP, () => { c.fillStyle = BEAK; c.fill(P("M-160,20 C-150,-8 -132,-40 -104,-50 C-112,-24 -112,-10 -104,8 Z")); c.strokeStyle = tint(SKIN, 0.48); c.lineWidth = 2.4; for (const d of ["M-30,-64 C-20,-48 -22,-34 -34,-22", "M-14,-60 C0,-44 -2,-26 -16,-12", "M4,-52 C16,-36 14,-18 2,-2", "M-104,-50 C-112,-24 -112,-10 -104,8"]) c.stroke(P(d)); }); c.fillStyle = "#1c2018"; ell(c, -132, -30, 4, 2.6, -0.8); });
  const jaw = sprite([-160, -20, 200, 70], S, (c) => { const p = P("M20,6 C-30,2 -90,-8 -126,-2 C-138,2 -132,18 -118,24 C-70,36 -10,40 20,30 Z"); form(c, p, OLD, { d: 7 }); /* a beard of moss */ for (let i = 0; i < 10; i++) { const x = -112 + i * 11, l = 14 + r() * 18; c.strokeStyle = tint(MOSS, 0.7 + r() * 0.5); c.lineWidth = 5; c.beginPath(); c.moveTo(x, 24); c.quadraticCurveTo(x + 4, 28 + l * 0.5, x - 2, 26 + l); c.stroke(); } });
  const SH = kept([-190, -330, 430, 350], S, (c) => { lay(c, shell); for (const q of A.plates) if (q.on === "shell") { const o = PLATES[q.i]; if (q.gone) { c.fillStyle = tint(SHELL, 0.6); c.beginPath(); c.roundRect(o.x - o.w * 0.4, o.y - o.h * 0.4, o.w * 0.8, o.h * 0.8, 9); c.fill(); } A.draw(c, q, o.x, o.y, o.a); } });
  const body = springs({ x: [0, 6, 5], y: [0, 6, 5], rot: [0, 9, 6], jaw: [0, 90, 14], wake: [0, 30, 9], brow: [0, 70, 13], heat: [0, 18, 9], down: [0, 1.4, 2.4], draw: [0, 10, 6], look: [0, 40, 10] });
  let t = r() * 9, pose = "idle", anger = 0, wind = 0, idle = 0, flush = 0, hitAt = -9, sh = null;
  const POSES = {
    idle: () => ({ x: 0, y: 0, rot: 0, jaw: 0, wake: 0.16 + anger * 0.16 + idle * 0.84, brow: anger * 0.7 + idle * 0.5, heat: Math.max(anger * 0.3, idle * 0.7), down: 0, draw: 0 }), wind: () => ({ x: 46, y: -20, rot: 0.16, jaw: 0.3 + wind * 0.3, wake: 1, brow: 1, heat: 0.6 + wind * 0.4, down: -0.1, draw: 0.4 }),
    strike: () => ({ x: -104, y: 72, rot: -0.2, jaw: 1, wake: 1, brow: 1, heat: 1, down: 0, draw: -0.3 }), dazed: () => ({ x: -6, y: 46, rot: -0.26, jaw: 0.3, wake: 0.24, brow: -0.6, heat: 0, down: 0.15, draw: 0 }), reel: () => ({ x: 74, y: -26, rot: 0.34, jaw: 0.7, wake: 0.1, brow: -0.6, heat: 0, down: 0, draw: 0.7 }),
    fall: () => ({ x: 26, y: 148, rot: -0.2, jaw: 0.04, wake: 0, brow: -0.7, heat: 0, down: 1, draw: 0.3 }), lurk: () => ({ x: 20, y: 140, rot: -0.14, jaw: 0, wake: 0.05, brow: -0.2, heat: 0, down: 0.9, draw: 0.2 }),
  };
  return {
    armor: A, body, get heat() { return body.get("heat"); }, get pose() { return pose; }, get flush() { return flush; }, get breath() { return Math.sin(t * 0.8); },
    to(name) { pose = name; if (name === "strike") body.kick({ x: -420 }); if (name === "reel") body.kick({ x: 150, rot: 0.6 }); }, set({ anger: a = anger, wind: w = wind, idle: i = idle }) { anger = a; wind = w; idle = i; },
    struck(q, k) { flush = 0.4 + k * 0.6; if (q) q.shove = 1; if (reduced || k < 0.1 || pose === "fall" || pose === "strike") return; const fresh = Math.min(1, (t - hitAt) / 1.2) ** 2; hitAt = t; k *= 0.2 + 0.7 * fresh; body.kick({ x: 160 * k, y: 40 * k, rot: 0.7 * k }); }, lookAt(v) { body.s.look.to = v; }, enter() { body.set({ down: 0 }); },
    step(dt) { t += dt; flush = Math.max(0, flush - dt * 4.5); body.go((POSES[pose] || POSES.idle)()); const hit = pose === "strike"; for (const k of ["x", "y", "rot"]) { body.s[k].stiff = hit ? 190 : 5; body.s[k].damp = hit ? 23 : 4.6; } body.step(dt, reduced); A.step(dt); },
    draw(g) {
      const br = reduced ? 0 : Math.sin(t * 0.8), down = body.get("down"), dy = down * 46 - br * 2, sway = reduced ? 0 : Math.sin(t * 0.4) * 5; g.lineCap = g.lineJoin = "round"; g.fillStyle = "rgba(8,14,18,.42)"; ell(g, 10, 4, 236, 20);
      const lg = (s, x, k) => { g.save(); g.translate(x, 0); g.scale(1, 1 - clamp(down) * 0.55 - k); lay(g, s); g.restore(); }; lg(legF, -62, 0); lg(legF, 168, 0);
      /* neck: from under the shell's lip to the head */
      const hx = -238 + body.get("x") + sway, hy = -168 + body.get("y") + br * 3, bx = -96, by = -92 + dy; for (const [w, k] of [[40, tint(SKIN, 0.62)], [34, SKIN], [16, tint(SKIN, 1.22)]]) { g.strokeStyle = k; g.lineWidth = w * 2; g.lineCap = "round"; g.beginPath(); g.moveTo(bx, by - (w === 16 ? 14 : 0)); g.quadraticCurveTo((bx + hx) / 2 - 6, by + 26 - (w === 16 ? 14 : 0), hx + 6, hy - (w === 16 ? 12 : 0)); g.stroke(); }
      g.strokeStyle = tint(SKIN, 0.55); g.lineWidth = 2; for (let i = 1; i < 6; i++) { const q = i / 6, m = 1 - q, x = m * m * bx + 2 * m * q * ((bx + hx) / 2 - 6) + q * q * hx, y = m * m * by + 2 * m * q * (by + 26) + q * q * hy; g.beginPath(); g.arc(x + 14, y, 33, 2.2, 4.1); g.stroke(); }
      lg(legN, -96, 0); lg(legN, 134, 0); g.save(); g.translate(0, dy - 46); lay(g, SH(A.key("shell"))); const m = g.getTransform(); for (const q of A.plates) if (q.on === "shell") { q.m = m; const o = PLATES[q.i]; if (q.shove > 0 && !q.gone) A.draw(g, q, o.x, o.y, o.a); } g.restore();
      g.save(); g.translate(hx, hy); g.rotate(body.get("rot")); const j = clamp(body.get("jaw"), 0, 1.1); if (j > 0.05) { g.fillStyle = body.get("heat") > 0.6 ? "#a8452a" : "#4a1c26"; g.beginPath(); g.moveTo(10, 10); g.lineTo(-126, 0); g.quadraticCurveTo(-90, 20 + j * 34, 10, 26 + j * 10); g.fill(); } g.save(); g.rotate(-j * 0.42); lay(g, jaw); g.restore(); lay(g, head);
      const w = clamp(body.get("wake")), hot = body.get("heat"); g.save(); g.beginPath(); g.moveTo(-98, -36); g.quadraticCurveTo(-78, -62, -54, -38); g.quadraticCurveTo(-76, -22, -98, -36); g.fillStyle = "#14180f"; g.fill(); g.clip(); g.fillStyle = hot > 0.6 ? "#ff8a3a" : "#d9c25a"; ell(g, -78 + body.get("look") * 4, -40, 14); g.fillStyle = "#10120c"; ell(g, -79 + body.get("look") * 4, -40, 5, 9); g.fillStyle = "#fff"; ell(g, -83, -45, 3); g.fillStyle = tint(SKIN, 0.86); g.fillRect(-104, -66, 60, 6 + (1 - w) * 40); g.fillStyle = "#1c2018"; g.fillRect(-104, -61 + (1 - w) * 40, 60, 2.6); if (w < 0.1) { g.strokeStyle = "#1c2018"; g.lineWidth = 3; g.beginPath(); g.arc(-77, -50, 17, 0.5, Math.PI - 0.5); g.stroke(); } g.restore();
      g.save(); g.translate(-76, -56); g.rotate(-body.get("brow") * 0.24); g.translate(0, body.get("brow") * 5); const p = P("M-32,2 C-20,-14 14,-16 32,-2 C16,-2 -14,2 -32,10 Z"); g.fillStyle = tint(MOSS, 0.9); g.fill(p); g.restore(); const q = A.plates[11], o = PLATES[11]; if (!q.gone) A.draw(g, q, 0, -48, -0.2); q.m = g.getTransform(); void o; g.restore();
      if (pose === "lurk" && !reduced) { /* asleep: its breath */ for (let i = 0; i < 3; i++) { const e = (t * 0.22 + i / 3) % 1; g.globalAlpha = Math.sin(e * Math.PI) * 0.3; g.fillStyle = "#dbe6ea"; ell(g, hx - 150 - e * 40, hy - 10 - e * 26, 6 + e * 14); } g.globalAlpha = 1; } sh = { hx, hy };
    },
    where(q) { const o = PLATES[q.i]; return q.on === "head" ? { m: q.m, x: 0, y: -48, a: -0.2 } : { m: q.m, x: o.x, y: o.y, a: o.a }; }, mouth: () => (sh ? [sh.hx - 90, sh.hy + 10] : [-330, -90]), snout: () => (sh ? [sh.hx - 140, sh.hy - 14] : [-370, -100]),
  };
}
function tint2(h, k) { return "#" + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join(""); }
