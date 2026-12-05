/* The gorilla's play poses at the room's scale (the body's own poses, anchored on the floor like figures-hq's), and the few
   things drawn into them: a watering can, a hand held out. Every one is a pose of the body (POSES) with its hands moved;
   the body is never edited. A pose that stands is anchored at the floor under its hip; a seated one on its seat. */
import { POSES } from "../scene/figures.mjs";
import { gorillaSvg, K_MARK } from "../scene/inside.mjs";
import { STOOL } from "../scene/props.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
const rotv = ([x, y], deg) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return [x * c - y * s, x * s + y * c]; };

/* the hand at an offset from the ground under the hip, in screen units at scale S facing right: where a pose puts its
   near hand so that its fingertips (or palm) land there. kind "mid": the wave pose's open hand; the offset is from the
   ground point (dx forward, dy up). e is the hand's end angle. */
export function handAt(base, S, dx, dy, tip, e) {
  const f = S / K_MARK, hip = base.hip;
  const t = [hip[0] + dx / f, 450 - dy / f], off = rotv(tip, e);
  return [t[0] - off[0], t[1] - off[1]];
}

/* a watering can drawn in the near hand's frame: the grip at the origin; tilt turns it about the grip (positive: the spout down).
   It is a prop, not the mascot: a blue can with a dark outline and a pale rose, so it reads against the dark body; the water is
   three long streams that fall to the soil. */
const CAN_K = 2.3;
const CAN_INK = "var(--ink-c)", CAN_PAPER = "var(--paper-c)", CAN_BLUE = "var(--vb-water)", CAN_DEEP = "var(--vb-deep)";
export function canSvg(at, tilt = 0, drops = 0) {
  const body = `<path d="M-14,10 H46 V50 C46,56 42,60 36,60 H-4 C-10,60 -14,56 -14,50 Z" fill="${CAN_BLUE}" stroke="${CAN_INK}" stroke-width="4" stroke-linejoin="round"/>`;
  const band = `<path d="M-12,24 H44" fill="none" stroke="${CAN_PAPER}" stroke-width="6" stroke-linecap="round"/><path d="M-10,48 H42" fill="none" stroke="${CAN_DEEP}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
  const handle = `<path d="M-2,12 C-2,-24 40,-24 40,12" fill="none" stroke="${CAN_INK}" stroke-width="12" stroke-linecap="round"/><path d="M-2,12 C-2,-24 40,-24 40,12" fill="none" stroke="${CAN_PAPER}" stroke-width="4" stroke-linecap="round"/>`;
  const spout = `<path d="M44,46 L96,8" fill="none" stroke="${CAN_INK}" stroke-width="15" stroke-linecap="round"/><path d="M44,46 L96,8" fill="none" stroke="${CAN_BLUE}" stroke-width="8" stroke-linecap="round"/><path d="M90,-4 L106,18" fill="none" stroke="${CAN_INK}" stroke-width="20" stroke-linecap="round"/><path d="M90,-4 L106,18" fill="none" stroke="${CAN_PAPER}" stroke-width="12" stroke-linecap="round"/>`;
  let d = "";
  if (drops) {
    // water leaves the rose: three long streams that spread as they fall, in two frames that shift
    const base = rotv([104 * CAN_K, 10 * CAN_K], tilt), sh = drops === 1 ? 0 : 14;
    for (const [dx, len, dsh] of [[0, 110, 0], [22, 130, 6], [46, 96, 12]]) {
      const x = r1(at[0] + base[0] + dx + 8), y = r1(at[1] + base[1] + 14 + (dsh ? sh * (dsh / 12) : sh * 0.3));
      d += `<path d="M${x},${y} q${3 + dx / 8},${len * 0.6} ${5 + dx / 5},${len + sh}" stroke="${CAN_INK}" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M${x},${y} q${3 + dx / 8},${len * 0.6} ${5 + dx / 5},${len + sh}" stroke="${CAN_BLUE}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
    }
  }
  return `<g transform="translate(${r1(at[0])} ${r1(at[1])}) rotate(${tilt}) scale(${CAN_K})">${handle}${body}${band}${spout}</g>${d}`;
}

/* a gorilla pose as the page's sprite markup: stand, or seat on a surface hipZ squares up */
function draw(S, pose, face = "plain", hipZ = 0) {
  const f = S / K_MARK;
  return hipZ ? gorillaSvg(pose, face, 0, -hipZ * S, f, pose.hip, false, "gorilla", false) : gorillaSvg(pose, face, 0, 0, f, [pose.hip[0], 450], false, "gorilla", false);
}
const nearHand = (pose, over) => ({ ...pose, hands: [{ ...pose.hands[0], ...over }, pose.hands[1]] });

export function playPoses(S) {
  const out = {}, P = POSES;
  const f = S / K_MARK;
  // waves: the open hand beside the head, turning a little
  out.wave1 = draw(S, P.wave);
  out.wave2 = draw(S, nearHand(P.wave, { at: [P.wave.hands[0].at[0] + 16, P.wave.hands[0].at[1] + 4], endAngle: 148 }));
  // cheers: both hands up, then a little higher
  out.cheer1 = draw(S, P.cheer);
  out.cheer2 = draw(S, { ...P.cheer, head: 0, hip: [P.cheer.hip[0], P.cheer.hip[1] - 10], hands: P.cheer.hands.map((h) => ({ ...h, at: [h.at[0] + 4, h.at[1] - 26] })), feet: [[P.cheer.feet[0][0] + 6, 436], [P.cheer.feet[1][0] - 6, 436]] });
  out.dance1 = draw(S, P.dance1); out.dance2 = draw(S, P.dance2);
  out.sitFloor = draw(S, P.sitFloor); out.pet = draw(S, P.pet);
  out.sitChair = draw(S, P.sitChair, "plain", STOOL.seat);
  out.throw = draw(S, P.throw, "focused"); out.throw2 = draw(S, P.throw2);
  // the ball in the throw pose is the body's own; the page draws the ball in flight
  // a hand held out for a high five: the open hand forward at the height of the shoulder
  const HF = { dx: 0.64 * S, dy: 1.12 * S };
  const hw = { ...P.wave, raised: false }, hat = handAt(hw, S, HF.dx, HF.dy, [-9, 83], 160);
  out.handout = draw(S, { ...hw, head: -2, hands: [{ at: hat.map(r1), kind: "open", bend: -1, endAngle: 160 }, hw.hands[1]] });
  // pouring: the near hand holds a watering can out in front, level (0), tipped with the water falling (1, 2)
  const base = { ...P.wave, raised: false }, grip = handAt(base, S, 0.52 * S, 0.62 * S, [0, 20], 0);
  for (const [k, tilt, drops] of [[0, 0, 0], [1, 22, 1], [2, 26, 2]]) {
    const pose = { ...base, head: 8, hands: [{ at: grip.map(r1), kind: "hold", bend: -1, endAngle: -20 + tilt }, base.hands[1]] };
    out["pour" + k] = draw(S, pose).replace(/<\/g><\/g>$/, canSvg(grip, tilt, drops) + "</g></g>");
  }
  return out;
}
export const HAND_OUT = { dx: 0.64, dy: 1.12 };
