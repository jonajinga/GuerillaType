/* The figures of the headquarters: the gorilla's poses drawn at the room's scale and anchored on the floor under
   the figure (so one moving group serves every room and every view), the reach poses worked out for a view, and
   the dog. The body is imported from the avatars worktree by ../scene/figures.mjs and never edited. */

import { gorilla, POSES, layout, deskPose, keyContact, dog, DOG_POSES } from "../scene/figures.mjs";
import { gorillaSvg, dogSvg, K_MARK, K_DOG, SEAT_DZ, DESK_RAISE } from "../scene/inside.mjs";
import { STOOL } from "../scene/props.mjs";
import { proj, S as S0 } from "./hq-lib.mjs";
import { dogExtra } from "./dogs-hq.mjs";
import { playPoses } from "./poses-hq.mjs";

export { POSES, layout, deskPose, keyContact, dog, DOG_POSES, K_MARK, K_DOG, SEAT_DZ, DESK_RAISE };

/* a seated pose on a surface: the floor (or the mattress) lies dz mark units below the hip */
export const seatedPose = (base, dz, o = {}) => { const [hx, hy] = base.hip; return { ...base, ...o, feet: [[hx + 96, hy + dz - 14], [hx + 78, hy + dz - 14]] }; };
export const READ_DZ = SEAT_DZ;                 // the armchair's seat is the kit's SEAT_TOP, as the stool's
export const BED_TOP = 0.48;                    // the mattress of the kit's bed
export const SLEEP_DZ = 48;                     // the sleep pose's own legs: soles 48 units below the hip, on the mattress
export const readPose = () => seatedPose(POSES.read, READ_DZ);
export const sleepPose = () => seatedPose(POSES.sleep, SLEEP_DZ);
/* The hook for a lying pose. Today the body has none and the gorilla sleeps seated on the mattress. The day POSES.lie is
   defined the bunk room uses it on the bed, with nothing else to change: pickSleep says which, basePoses draws "lie" only
   when it exists, and the page switches on CFG.lie. The pose lies along the bed's long side, its hip at the mattress top. */
export const pickSleep = (poses) => (poses && poses.lie ? "lie" : "seated");
export const SLEEP = pickSleep(POSES);

/* the poses that do not depend on the view */
export function basePoses(S) {
  const f = S / K_MARK, out = {};
  const stand = (name, pose, face = "plain") => { out[name] = gorillaSvg(pose, face, 0, 0, f, [pose.hip[0], 450], false, "gorilla", false); };
  stand("idle", POSES.idle); stand("walk1", POSES.walk1); stand("walk2", POSES.walk2); stand("look", POSES.idle, "plain"); stand("stretch", POSES.stretch);
  // seated at the desk, the hands on the keys: the near hand down, the far hand down
  const dp = deskPose(SEAT_DZ, DESK_RAISE), tap = (i, dy) => ({ ...dp, hands: dp.hands.map((h, k) => (k === i ? { ...h, at: [h.at[0], h.at[1] + dy] } : h)) });
  const seat = (name, pose, face, hipZ) => { out[name] = gorillaSvg(pose, face, 0, -hipZ * S, f, pose.hip, false, "gorilla", false); };
  seat("type0", dp, "focused", STOOL.seat); seat("type1", tap(0, 5), "focused", STOOL.seat); seat("type2", tap(1, 5), "focused", STOOL.seat);
  seat("read", readPose(), "focused", STOOL.seat);
  seat("sleep", sleepPose(), "sleepy", BED_TOP + SLEEP_DZ / K_MARK);
  if (SLEEP === "lie") seat("lie", { ...POSES.lie }, "sleepy", BED_TOP);
  Object.assign(out, playPoses(S));
  return out;
}

/* ---- reaching a switch or a bench: the hand to a point, worked out for a view (as the scene's switches.mjs) ---- */
const SHOULDER = { low: [212, -112], mid: [78, -186] };
const mixv = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rotv = ([x, y], deg) => { const c = Math.cos((deg * Math.PI) / 180), s2 = Math.sin((deg * Math.PI) / 180); return [x * c - y * s2, x * s2 + y * c]; };
/* spot: the world point the gorilla stands on; target: [x, y, z] the world point the hand meets; returns the two
   poses (the hand halfway, the hand on it), whether the figure faces screen left, and the reach in mark units */
export function reachPoses(view, S, spot, target, kind, e) {
  const f = S / K_MARK, pj = proj(view, S);
  const [gx, gy] = pj(spot[0], spot[1], 0), [tx, ty] = pj(target[0], target[1], target[2]);
  const mir = gx > tx, mm = mir ? -1 : 1;
  const base = kind === "low" ? POSES.idle : { ...POSES.wave, raised: false };
  const hip = base.hip, tipLocal = kind === "low" ? [14, 36] : [-9, 83];
  const tip = [hip[0] + (tx - gx) / (f * mm), 450 + (ty - gy) / f];
  const off = rotv(tipLocal, e), W1 = [tip[0] - off[0], tip[1] - off[1]];
  const rest = kind === "low" ? [384, 412] : [230, 250];
  const W0 = mixv(rest, W1, 0.5); if (kind === "low") W0[1] -= 28;
  const sh = [hip[0] + SHOULDER[kind][0], hip[1] + SHOULDER[kind][1]], reach = Math.hypot(W1[0] - sh[0], W1[1] - sh[1]);
  const hand = (at, ea) => ({ at: at.map((v) => Math.round(v * 10) / 10), kind: kind === "low" ? "knuckle" : "open", bend: kind === "low" ? 1 : -1, endAngle: ea });
  const mk = (Wp, ea) => ({ ...base, hands: [hand(Wp, ea), base.hands[1]] });
  const poses = [mk(W0, e / 2), mk(W1, e)];
  return { poses, mir, reach, svg: poses.map((p) => gorillaSvg(p, "plain", 0, 0, f, [p.hip[0], 450], false, "gorilla", false)) };
}
/* the work pose at the bench: both hands to a point on the bench, one then the other */
export function benchPoses(view, S, spot, target) {
  const a = reachPoses(view, S, spot, target, "mid", 195);
  return a;
}

export const dogSet = (S) => { const out = {}; for (const pn of ["lie", "sit", "runA", "runC", "runB", "runD"]) out[pn] = dogSvg(pn, 0, 0, S / K_DOG, false, "dog", false); return { ...out, ...dogExtra(S) }; };
