/* The worlds under the start screen: one small picture each, out from the
   Sun. One found is drawn from its own file; one not found is a dark ball
   (plans/worlds.md). They are not to one scale, and nothing says they are. */
import { ball, rings, SUN, TAU } from "./worlds-art.js";

/* Draws one, a slice at a time, and says when it is there. */
export async function drawWorld(canvas, { size, dpr, world, ringed, way, still }) {
  const W = Math.round(size * dpr), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = W; g.translate(W / 2, W / 2);
  const show = () => { canvas.width = canvas.height = W; canvas.getContext("2d").drawImage(c, 0, 0); };
  /* The long way out: a thread, and what is strung on it, larger as it nears. */
  if (way) { const line = [["#b9aa9a", 0.02], ["#f2deae", 0.026], ["#6fa8ea", 0.032], ["#e07b48", 0.032], ["#dcb48c", 0.075], ["#ecd09a", 0.066], ["#a6e0e6", 0.056], ["#86bfea", 0.056], ["#e2c4a0", 0.03]], at = (t) => [W * (-0.42 + 0.86 * t), W * (0.24 - 0.5 * t + 0.1 * Math.sin(t * Math.PI))], disk = (x, y, r, c) => { const q = g.createRadialGradient(x - r * 0.45, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, world ? "#fff" : "#3a4568"); q.addColorStop(world ? 0.25 : 0.75, world ? c : "#1b2238"); q.addColorStop(1, world ? "#0c1020" : "#10152a"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (!world) { g.strokeStyle = "#55648f"; g.lineWidth = dpr; g.stroke(); } }; g.strokeStyle = world ? "rgba(255,236,190,.75)" : "#55648f"; g.lineWidth = dpr; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(...at(i / 24)); g.stroke(); disk(-W * 0.5, W * 0.33, W * 0.2, "#ffc65c"); line.forEach(([c, r], i) => disk(...at(0.2 + (i / 8) * 0.76), W * r, c)); show(); return; }
  /* A walk: the whole Moon, and the places it came to. */
  if (world && world.walk) {
    const { thumbOf, spot } = await import("./moon-walk.js"), { story, walk } = world, i = new Image(); i.src = thumbOf(story.con); try { await i.decode(); } catch { return; } if (still && still()) return;
    const s = W * 0.94; g.drawImage(i, -s / 2, -s / 2, s, s); g.fillStyle = "#ffd76a"; g.strokeStyle = "rgba(5,7,15,.8)"; g.lineWidth = dpr; for (const v of walk.stills) { const o = spot(v[5] || v, walk.homes[0]); if (!o.near || v[2] >= 170) continue; g.beginPath(); g.arc((o.x * s) / 2, (o.y * s) / 2, W * 0.02, 0, TAU); g.stroke(); g.fill(); } show(); return;
  }
  if (!world) { const R = W * (ringed ? 0.22 : 0.36), hoop = (half) => { g.strokeStyle = "#55648f"; g.lineWidth = dpr; for (const q of [1.45, 2.2]) { g.beginPath(); g.ellipse(0, 0, R * q, R * q * 0.37, -0.13, half * Math.PI, (half + 1) * Math.PI); g.stroke(); } }, q = g.createRadialGradient(-R * 0.45, -R * 0.4, R * 0.1, 0, 0, R); q.addColorStop(0, "#3a4568"); q.addColorStop(0.75, "#1b2238"); q.addColorStop(1, "#10152a"); if (ringed) hoop(1); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = "#55648f"; g.lineWidth = dpr; g.stroke(); if (ringed) hoop(0); show(); return; }
  const S = world.scene, wide = S.wide, light = S.light || SUN, R = W * (wide ? 0.47 / wide : 0.38), last = S.things.filter((v) => v.skin != null).pop().skin, run = async (j) => { while (!j.step(6)) await new Promise((r) => setTimeout(r, 0)); return j.c; }, lay = (v) => g.drawImage(v, -v.width / 2, -v.height / 2);
  const a = await run(ball(R, { tilt: S.tilt, flat: S.flat || 1, light, ...S.look(last) })), b = wide ? await run(rings(R, { from: 1, to: wide, at: S.ringAt, tilt: S.tilt, flat: S.flat, light, reach: wide + 0.05 })) : null;
  if (still && still()) return;
  g.rotate(S.roll || 0); if (b) lay(b); lay(a); if (b) { g.beginPath(); g.ellipse(0, 0, R, R * Math.hypot((S.flat || 1) * Math.cos(S.tilt), Math.sin(S.tilt)), 0, 0, Math.PI); g.clip(); lay(b); } show();
}
