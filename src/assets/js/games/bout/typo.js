/* The Typo: a great blot that got into the works. It has no bones: it stands
   in its own pool, sways, and feels about with six arms, and it is covered
   with the keys that were struck by mistake, all of them crooked. A wrong
   key feeds it, and it swells.

   Units: x 0 its middle, y 0 the floor; about 330 high. */
import { P, rim, sprite, lay, ell, tint, css, mix, keycap, mulberry32, lerp, clamp, TAU } from "./lit.js";
import { springs, armor } from "./beast.js";
const INK = "#1d3340", SHEEN = "#3f7a68", KEY = "#7d8f4a", LIP = "#5a2440";
const at = (x, y, a, w, h, legend) => ({ x, y, a, w, h, legend, col: KEY });
const PLATES = [at(-92, -56, -0.5, 52, 48, "E"), at(88, -52, 0.4, 54, 50, "R"), at(4, -42, -0.2, 50, 46, "H"), at(-116, -122, 0.36, 54, 50, "N"), at(118, -128, -0.42, 56, 50, "A"), at(-104, -198, -0.3, 52, 48, "I"), at(108, -204, 0.5, 52, 48, "U"),
  at(-66, -262, 0.28, 50, 46, "T"), at(-20, -290, -0.34, 50, 46, "Y"), at(30, -288, 0.42, 50, 46, "O"), at(74, -258, -0.22, 50, 46, "P"), at(6, -238, 0.12, 46, 42, "?")];
export function createTypo({ scale = 1, seed = 31, reduced = false } = {}) {
  const S = Math.min(2.4, scale), r = mulberry32(seed), A = armor(PLATES, S, seed);
  const body = springs({ x: [0, 12, 5], y: [0, 14, 5], fat: [1, 26, 8], jaw: [0, 80, 14], lid: [0.1, 90, 14], brow: [0, 70, 13], reach: [0, 40, 9], heat: [0, 18, 9], rise: [0, 5, 4], look: [0, 40, 10], lean: [0, 12, 5] });
  let t = r() * 9, pose = "idle", blink = 3, shut = 0, anger = 0, wind = 0, flush = 0, hitAt = -9;
  const POSES = {
    idle: () => ({ x: 0, y: 0, fat: 1, jaw: 0.1 + anger * 0.14, lid: 0.12, brow: anger, reach: 0, heat: anger * 0.4, rise: 0, lean: 0 }), wind: () => ({ x: 26, y: -10, fat: 1.08, jaw: 0.3 + wind * 0.3, lid: 0, brow: 1, reach: -0.7, heat: 0.6 + wind * 0.4, rise: 0, lean: 0.12 }),
    strike: () => ({ x: -52, y: 0, fat: 1.04, jaw: 1, lid: 0, brow: 1, reach: 1, heat: 1, rise: 0, lean: -0.13 }), dazed: () => ({ x: 8, y: 26, fat: 1.05, jaw: 0.3, lid: 0.6, brow: -0.6, reach: -0.2, heat: 0, rise: 0, lean: 0.1 }), reel: () => ({ x: 36, y: 8, fat: 0.96, jaw: 0.6, lid: 0.8, brow: -0.6, reach: -0.4, heat: 0, rise: 0, lean: 0.15 }),
    fall: () => ({ x: 0, y: 0, fat: 1.3, jaw: 0.1, lid: 1, brow: -0.6, reach: -0.6, heat: 0, rise: 0.94, lean: 0 }), lurk: () => ({ x: 0, y: 0, fat: 1.14, jaw: 0, lid: 0.3, brow: 0.4, reach: -0.6, heat: 0.2, rise: 0.62, lean: 0 }),
  };
  /* The edge of the blot: a ring of points, each breathing on its own. */
  const N = 18; let up = 1, wide = 1;
  const put = (x, y) => { const q = clamp(-y / 300), l = body.get("lean"), w = reduced ? 0 : Math.sin(t * 1.1 + y * 0.012) * 7 * q; return [body.get("x") * (0.3 + 0.7 * q) + x * wide + w + l * -y * 0.5, y * up + body.get("y") * q]; };
  function edge(g, k = 1) { const pts = []; for (let i = 0; i <= N; i++) { const a = Math.PI + (i / N) * Math.PI, b = reduced ? 0 : Math.sin(t * 1.3 + i * 1.7) * 5 + Math.sin(t * 0.7 + i * 2.9) * 5, lump = [0, 6, -4, 9, 0, 10, -3, 7, 12, 4][i % 10], R = 148 + lump + b; pts.push(put(Math.cos(a) * R * k * (Math.abs(Math.cos(a)) > 0.9 ? 1.12 : 1), Math.sin(a) * (R + 158) * k - 6)); } g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < N; i++) { const [x, y] = pts[i], [u, v] = pts[i + 1]; g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } g.lineTo(...pts[N]); const [x0] = pts[0], [x1] = pts[N]; g.quadraticCurveTo((x0 + x1) / 2, 34 * k, x0, pts[0][1]); g.closePath(); }
  /* An arm: a rope that thins, with its suckers on the inner side. */
  function arm(g, i, front) {
    const s = i % 2 ? 1 : -1, n = 12, reach = body.get("reach"), len = (front ? 176 : 214) * (1 - body.get("rise") * 0.6), pts = []; let x = s * (front ? 84 : 116) * wide + body.get("x") * 0.3, y = front ? -20 : -44, a = -Math.PI / 2 + s * (1.15 - (i >> 1) * 0.34) + (s < 0 ? -1 : 0.3) * reach * 0.5;
    for (let j = 0; j <= n; j++) { const q = j / n; pts.push([x, y, a, lerp(front ? 23 : 19, 4, q)]); a += (s * (0.05 - q * 0.36) * (1 - Math.max(0, reach) * 0.8) + (reduced ? 0 : Math.sin(t * 1.3 + i * 1.9 - q * 3) * 0.13)) * (i % 3 === 0 ? -1 : 1); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; if (y > 4) { y = 4; a = s > 0 ? -0.1 : Math.PI + 0.1; } }
    const strip = (k0, k1, paint) => { g.fillStyle = paint; g.beginPath(); for (const [u, v, b, w] of pts) g.lineTo(u - Math.sin(b) * w * k0, v + Math.cos(b) * w * k0); for (let j = n; j >= 0; j--) { const [u, v, b, w] = pts[j]; g.lineTo(u - Math.sin(b) * w * k1, v + Math.cos(b) * w * k1); } g.closePath(); g.fill(); };
    g.fillStyle = front ? tint(INK, 1.06) : tint(INK, 0.72); ell(g, pts[0][0], pts[0][1], pts[0][3]);
    strip(-1, 1, front ? tint(INK, 1.06) : tint(INK, 0.72)); strip(-s, -s * 0.5, front ? SHEEN : tint(SHEEN, 0.62)); g.fillStyle = front ? "#8fb39a" : "#4d6f66"; for (let j = 2; j < n; j++) { const [u, v, b, w] = pts[j]; ell(g, u - Math.sin(b) * w * 0.55 * s, v + Math.cos(b) * w * 0.55 * s, w * 0.24); }
    return pts[n];
  }
  const maces = [["Q", 0.4], ["Z", -0.3]].map(([l, a]) => sprite([-36, -36, 72, 72], S, (c) => { c.rotate(a); keycap(c, 54, 50, { col: "#a8602f", legend: l, rand: r }); }));
  function eye(g, x, y, R, turn) { const [u, v] = put(x, y), lid = clamp(Math.max(body.get("lid"), shut)), heat = body.get("heat"), lx = body.get("look") * R * 0.34; g.save(); g.translate(u, v); g.fillStyle = "#0a151c"; ell(g, 0, 0, R + 5); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.fillStyle = "#bdb894"; g.fillRect(-R, -R, R * 2, R * 2); g.fillStyle = heat > 0.5 ? "#e0522a" : "#c9a52e"; ell(g, lx, 2, R * 0.56); g.fillStyle = "#0a0f14"; ell(g, lx, 2, R * (pose === "dazed" ? 0.4 : 0.28)); g.fillStyle = "#fff"; ell(g, lx - R * 0.2, -R * 0.16, R * 0.13); if (lid > 0.01) { g.rotate(turn * body.get("brow") * 0.4); g.fillStyle = tint(INK, 1.15); g.fillRect(-R * 2, -R * 2, R * 4, R + lid * R * 2.1); g.fillStyle = "#0a151c"; g.fillRect(-R * 2, -R + lid * R * 2.1, R * 4, 3); if (lid > 0.9) { g.strokeStyle = SHEEN; g.lineWidth = 3.4; g.beginPath(); g.arc(0, -R * 0.3, R * 0.7, 0.5, Math.PI - 0.5); g.stroke(); } } g.restore(); }
  return {
    armor: A, body, get heat() { return body.get("heat"); }, get pose() { return pose; }, get flush() { return flush; }, get breath() { return Math.sin(t); },
    to(name) { pose = name; if (name === "strike") body.kick({ x: -150, reach: 3 }); if (name === "reel") body.kick({ x: 140, fat: -0.8 }); }, set({ anger: a = anger, wind: w = wind }) { anger = a; wind = w; },
    struck(q, k) { flush = 0.4 + k * 0.6; if (q) q.shove = 1; if (reduced || k < 0.1 || pose === "fall" || pose === "strike") return; const fresh = Math.min(1, (t - hitAt) / 1.2) ** 2; hitAt = t; k *= 0.2 + 0.7 * fresh; body.kick({ x: 130 * k, fat: -1 * k, y: 40 * k }); /* its eyes are large and pale, so a blow does not make them blink */ },
    /* Fed by a wrong key. */
    swell() { if (!reduced) body.kick({ fat: 0.9 }); }, lookAt(v) { body.s.look.to = v; }, enter(v = 0) { body.set({ rise: v }); },
    step(dt) { t += dt; flush = Math.max(0, flush - dt * 4.5); shut = Math.max(0, shut - dt * 5); blink -= dt; if (blink < 0) { blink = 2 + r() * 4; shut = 1; } body.go((POSES[pose] || POSES.idle)()); const hit = pose === "strike"; for (const k of ["x", "lean", "reach"]) { body.s[k].stiff = hit ? 170 : 7; body.s[k].damp = hit ? 21 : 5; } body.s.rise.stiff = pose === "fall" ? 0.8 : 4; body.s.rise.damp = pose === "fall" ? 1.8 : 4; body.step(dt, reduced); A.step(dt); },
    draw(g) {
      const f = clamp(body.get("fat"), 0.7, 1.4), rise = clamp(body.get("rise"), 0, 0.97); up = (1 - rise) * lerp(1, f, 0.5) * (1 + (reduced ? 0 : Math.sin(t * 1.5) * 0.012)); wide = f * (1 + rise * 0.3); g.lineCap = g.lineJoin = "round";
      g.fillStyle = "#0b1820"; ell(g, 0, 8, 236 * wide, 25); g.fillStyle = "rgba(90,160,140,.28)"; ell(g, -60, 3, 90, 5);
      for (const i of [0, 1, 2, 3]) arm(g, i, false);
      g.fillStyle = INK; edge(g); g.fill(); g.save(); g.clip(); const [cx, cy] = put(-40, -250), q = g.createRadialGradient(cx, cy, 10, cx + 40, cy + 90, 270); q.addColorStop(0, "rgba(98,170,140,.62)"); q.addColorStop(0.35, "rgba(63,122,104,.34)"); q.addColorStop(1, "rgba(6,12,18,.5)"); g.fillStyle = q; g.fillRect(-300, -420, 600, 480); g.strokeStyle = "rgba(150,214,180,.4)"; g.lineWidth = 9; g.save(); g.translate(9, 8); edge(g); g.stroke(); g.restore(); g.restore();
      for (const p of A.plates) { const o = PLATES[p.i], [x, y] = put(o.x, o.y); if (p.gone) { g.fillStyle = "rgba(6,14,18,.6)"; ell(g, x, y, 17, 14); g.fillStyle = "rgba(110,180,150,.3)"; ell(g, x, y + 5, 12, 7); } else { g.fillStyle = "rgba(6,12,16,.6)"; ell(g, x, y + 7, p.w * 0.6, p.h * 0.56); } A.draw(g, p, x, y, o.a + (reduced ? 0 : Math.sin(t + p.i) * 0.04)); }
      /* its mouth: a line struck through, that tears open */
      const j = clamp(body.get("jaw"), 0, 1.1), heat = body.get("heat"), [mx, my] = put(0, -118), mw = 74 * wide, mh = 8 + j * 46; g.fillStyle = "#0a1016"; g.beginPath(); g.moveTo(mx - mw, my - 4); for (let i = 1; i <= 8; i++) g.lineTo(mx - mw + (i * mw) / 4, my - 4 - (i % 2 ? 9 : 0)); for (let i = 8; i >= 0; i--) g.lineTo(mx - mw + (i * mw) / 4, my + Math.sin((i / 8) * Math.PI) * mh + (i % 2 ? 7 : 0)); g.closePath(); g.fill(); if (j > 0.15) { g.fillStyle = heat > 0.5 ? "#b8482a" : LIP; ell(g, mx, my + mh * 0.5, mw * 0.56, mh * 0.3); } g.strokeStyle = SHEEN; g.lineWidth = 3.4; g.beginPath(); g.moveTo(mx - mw, my - 4); for (let i = 1; i <= 8; i++) g.lineTo(mx - mw + (i * mw) / 4, my - 4 - (i % 2 ? 9 : 0)); g.stroke();
      eye(g, -46, -184, 35, 1); eye(g, 48, -176, 23, -1);
      for (const i of [4, 5]) { const [x, y, a] = arm(g, i, true); g.save(); g.translate(x, y); g.rotate(a + 1.2); lay(g, maces[i - 4]); g.restore(); }
      this.top = put(0, -118);
    },
    where(q) { const o = PLATES[q.i]; return [...put(o.x, o.y), o.a]; }, mouth: () => put(0, -100), snout: () => put(0, -130),
  };
}
