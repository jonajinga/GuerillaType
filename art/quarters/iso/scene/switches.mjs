/* The switches of the live page: where each is in the room, where the gorilla stands to reach it, and the two
   poses (the hand halfway, the hand on it) that put a hand on it. scene-page.mjs draws them; scene-check.mjs
   checks that the arm stays clear of the face and the hand can reach. Nothing here edits the body. */
import { rot } from "../kit.mjs";
import { POSES } from "./figures.mjs";
import { leaves, bbOf } from "./lib.mjs";

const frOf = (x, y) => rot(x, y, 2, 5, 4); // world to frame, for the inside's view 2
const leafBox = (node, cls) => { const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (const l of leaves([node])) if (`${l.cls || ""} ${(l.polys || []).map((p) => p.cls || "").join(" ")}`.includes(cls)) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], l.bb[i]); b[i + 3] = Math.max(b[i + 3], l.bb[i + 3]); } return b; };
const centerOf = (b) => { const [u, v] = frOf((b[0] + b[3]) / 2, (b[1] + b[4]) / 2); return [u, v, (b[2] + b[5]) / 2]; };
// where each switch is, in the frame (u, v, height): the lamp's foot rocker is on the base toward +u
const targets = (sc) => {
  const nodeOf = (id) => sc.nodes.find((q) => q.id === id).node;
  const lampBox = bbOf([nodeOf("lamp")]), lampC = frOf((lampBox[0] + lampBox[3]) / 2, (lampBox[1] + lampBox[4]) / 2);
  return {
  lamp: [lampC[0] + 0.13, lampC[1], 0.09],
  radio: centerOf(leafBox(nodeOf("radio"), "on-radio")),
  fire: centerOf(leafBox(nodeOf("lever"), "on-fire")),
  lights: centerOf(leafBox(nodeOf("switch"), "on-lights")),
  };
};
// how the gorilla meets each: t is how far it stands from the switch along the sprite's own line (the floor
// diagonal), mir whether it faces screen left, kind the pose (low: a knuckle hand to the floor, mid: the arm
// forward at the chest, clear of the face, the fingers up or down by e, up: an arm raised), e the hand's angle
export const MEET = {
  lamp: { t: 0.35, mir: true, kind: "low", e: 0 },
  radio: { t: 0.42, mir: false, kind: "mid", e: 195 },
  fire: { t: 0.2, mir: false, kind: "mid", e: -70 },
  lights: { t: 0.42, mir: true, kind: "mid", e: 195 },
};
const SHOULDER = { low: [212, -112], up: [40, -190], mid: [78, -186] };
const mixv = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rotv = ([x, y], deg) => { const c = Math.cos((deg * Math.PI) / 180), s2 = Math.sin((deg * Math.PI) / 180); return [x * c - y * s2, x * s2 + y * c]; };
export function switchPoses(sc, f) {
  const TARGET = targets(sc), REACH = {}, SWITCH_CFG = {};
  for (const id of Object.keys(MEET)) {
  const m = MEET[id], T = TARGET[id], dir = m.mir ? 1 : -1;       // the spot lies behind the switch along the diagonal
  const spot = [T[0] + dir * m.t, T[1] - dir * m.t];
  const [gx, gy] = sc.R.at(spot[0], spot[1], 0), [tx, ty] = sc.R.at(T[0], T[1], T[2]), mm = m.mir ? -1 : 1;
  const base = m.kind === "low" ? POSES.idle : { ...POSES.wave, raised: m.kind === "up" };
  const hip = base.hip, tipLocal = m.kind === "low" ? [14, 36] : [-9, 83];
  const tip = [hip[0] + (tx - gx) / (f * mm), 450 + (ty - gy) / f];
  const off = rotv(tipLocal, m.e), W1 = [tip[0] - off[0], tip[1] - off[1]];
  const rest = m.kind === "low" ? [384, 412] : [230, 250];
  const W0 = mixv(rest, W1, 0.5); if (m.kind === "low") W0[1] -= 28;
  const sh = [hip[0] + SHOULDER[m.kind][0], hip[1] + SHOULDER[m.kind][1]], reach = Math.hypot(W1[0] - sh[0], W1[1] - sh[1]);
  if (reach > 160) console.warn(`switches: the hand cannot reach the ${id} switch (${reach.toFixed(0)} of 168 units)`);
  const hand = (at, e) => ({ at: at.map((v) => Math.round(v * 10) / 10), kind: m.kind === "low" ? "knuckle" : "open", bend: m.kind === "low" ? 1 : -1, endAngle: e });
  const mk = (W, e, raisedHere) => ({ ...base, ...(m.kind === "low" ? {} : { raised: raisedHere }), hands: [hand(W, e), base.hands[1]] });
  REACH[id] = [mk(W0, m.e / 2, m.kind === "up"), mk(W1, m.e, m.kind === "up")];
  SWITCH_CFG[id] = { spot: spot.map((v) => Math.round(v * 1000) / 1000), mir: m.mir };
}
  return { REACH, SWITCH_CFG, TARGET };
}
