/* Where a resting hand meets its surface. A hand that rests bears weight
   or lies on something, so the lowest point of its flat underside (the
   whole hand for the knuckle hand) must lie on that surface, within a few
   units: the floor or the mattress line (y 450), the top of a thigh (the
   lap or the knee), or a dog's head (60 units above the floor). */
import { POSES, HANDS, layout } from "./body.mjs";

/* The poses whose hands rest, and what each rests on. Hands not listed are
   in the air by design, or hidden under the body. */
export const RESTING = {
  lie: [{ hand: 0, on: "floor" }],
  sitFloor: [{ hand: 0, on: "floor" }, { hand: 1, on: "floor" }],
  sitChair: [{ hand: 0, on: "thigh" }],
  pet: [{ hand: 0, on: "thigh" }, { hand: 1, on: "dog" }],
  // on all fours, the knuckles bear weight on the floor
  idle: [{ hand: 0, on: "floor" }, { hand: 1, on: "floor" }],
  // (in walk1 the far hand is mid-stride, lifted a little by design)
  walk1: [{ hand: 0, on: "floor" }],
  walk2: [{ hand: 0, on: "floor" }, { hand: 1, on: "floor" }],
};
export const DOG = 450 - 60;

const deg = (r) => (r * 180) / Math.PI;
/* The thigh's top edge at x, from hip to knee, half its width above the
   line. */
function thighTop(leg, x) {
  const [h, k] = [leg.hip, leg.knee], t = Math.max(0, Math.min(1, (x - h[0]) / (k[0] - h[0] || 1)));
  const w = leg.w[0] + (leg.w[1] - leg.w[0]) * t, y = h[1] + (k[1] - h[1]) * t;
  const slope = Math.atan2(k[1] - h[1], k[0] - h[0]);
  return y - w / 2 / Math.cos(slope);
}
/* The hand's flat underside, as points in the world: [[x, y], ...], using
   the browser's own path geometry. */
export async function underside(page, name, hand, o = {}) {
  const pose = o.pose ?? POSES[name], L = layout(pose, o), h = pose.hands[hand];
  const [end, elbow] = hand === 0 ? [L.arm[1][1], L.arm[0][1]] : [L.far.end, L.far.elbow];
  const angle = h.endAngle ?? (h.kind === "knuckle" ? 0 : -deg(Math.atan2(end[0] - elbow[0], end[1] - elbow[1])));
  const def = HANDS[h.kind], parts = def.parts.slice(0, def.contact ?? def.parts.length);
  const pts = await page.evaluate(({ parts, end, angle, flip }) => {
    const ns = "http://www.w3.org/2000/svg", out = [], a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    for (const d of parts) {
      const p = document.createElementNS(ns, "path"); p.setAttribute("d", d);
      const n = p.getTotalLength();
      for (let l = 0; l <= n; l += n / 120) { const q = p.getPointAtLength(l), x = flip ? -q.x : q.x; out.push([end[0] + x * c - q.y * s, end[1] + x * s + q.y * c]); }
    }
    return out;
  }, { parts, end, angle, flip: !!h.flip });
  return { pts, end };
}
/* How far the hand's lowest point lies from its surface: negative sinks
   into it, positive floats above it. */
export async function gaps(page, name, o = {}) {
  const L = layout(o.pose ?? POSES[name], o), out = [];
  for (const { hand, on } of RESTING[name] ?? []) {
    const { pts } = await underside(page, name, hand, o);
    const low = pts.reduce((m, p) => (p[1] > m[1] ? p : m));
    const surface = on === "floor" ? 450 : on === "dog" ? DOG : thighTop(L.legs.near, low[0]);
    out.push({ hand, on, gap: surface - low[1] });
  }
  return out;
}
