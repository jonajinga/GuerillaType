/* The worlds under the start screen: one small picture each, out from the
   Sun. One found is drawn from its own file; one not found is a dark ball
   (plans/worlds.md). They are not to one scale, and nothing says they are. */
import { ball, rings, SUN, TAU } from "./worlds-art.js";

/* Draws one, a slice at a time, and says when it is there. */
export async function drawWorld(canvas, { size, dpr, world, ringed, still }) {
  const W = Math.round(size * dpr), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = W; g.translate(W / 2, W / 2);
  const show = () => { canvas.width = canvas.height = W; canvas.getContext("2d").drawImage(c, 0, 0); };
  if (!world) { const R = W * (ringed ? 0.22 : 0.36), hoop = (half) => { g.strokeStyle = "#55648f"; g.lineWidth = dpr; for (const q of [1.45, 2.2]) { g.beginPath(); g.ellipse(0, 0, R * q, R * q * 0.37, -0.13, half * Math.PI, (half + 1) * Math.PI); g.stroke(); } }, q = g.createRadialGradient(-R * 0.45, -R * 0.4, R * 0.1, 0, 0, R); q.addColorStop(0, "#3a4568"); q.addColorStop(0.75, "#1b2238"); q.addColorStop(1, "#10152a"); if (ringed) hoop(1); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = "#55648f"; g.lineWidth = dpr; g.stroke(); if (ringed) hoop(0); show(); return; }
  const S = world.scene, wide = S.wide, light = S.light || SUN, R = W * (wide ? 0.47 / wide : 0.38), last = S.things.filter((v) => v.skin != null).pop().skin, run = async (j) => { while (!j.step(6)) await new Promise((r) => setTimeout(r, 0)); return j.c; }, lay = (v) => g.drawImage(v, -v.width / 2, -v.height / 2);
  const a = await run(ball(R, { tilt: S.tilt, flat: S.flat || 1, light, ...S.look(last) })), b = wide ? await run(rings(R, { from: 1, to: wide, at: S.ringAt, tilt: S.tilt, flat: S.flat, light, reach: wide + 0.05 })) : null;
  if (still && still()) return;
  g.rotate(S.roll || 0); if (b) lay(b); lay(a); if (b) { g.beginPath(); g.ellipse(0, 0, R, R * Math.hypot((S.flat || 1) * Math.cos(S.tilt), Math.sin(S.tilt)), 0, 0, Math.PI); g.clip(); lay(b); } show();
}
