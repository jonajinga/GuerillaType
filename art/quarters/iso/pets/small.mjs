/* The tortoise, the gecko, the fish and the bat: the pets that live in a home rather than walk about the room.
   Each is drawn in the same units as the dog (K_DOG per floor square). The tortoise and the gecko stand on y = 0;
   the fish swims about its own centre (0, 0); the bat hangs from a bar at y = 0, its body below (y positive). */
import { Fr, F0, knee } from "./lib.mjs";

const arc = (fr, x, y, r, st) => st === "closed" ? [fr.curve([[x - r, y - 0.3], [x, y + r * 0.7], [x + r, y - 0.3]], { sw: 1.6 })] : st === "happy" ? [fr.curve([[x - r, y + r * 0.5], [x, y - r * 0.8], [x + r, y + r * 0.5]], { sw: 1.6 })]
  : [fr.ell(x, y, r + 0.7, r + 0.7, "eye", { sil: false }), fr.ell(x + 0.4, y + 0.3, r * 0.68, r * 0.68, "pupil", { sil: false }), fr.ell(x - 0.6, y - 0.9, 0.8, 0.8, "glint", { sil: false })];

/* ---- the tortoise ------------------------------------------------------------------------------ */
export function tortoise(name, view = 0) {
  const out = [], E = (a) => out.push(...a.filter(Boolean)), back = view === 1;
  const walk = name === "walkA" || name === "walkB", A = name === "walkA", sleep = name === "sleep", happy = name === "happy", stretch = name === "trick";
  const bob = walk && !A ? -1.5 : 0;
  const leg = (x, lift, near, hind) => { const L = (near ? 1 : 0); return [F0.cap([x, -9 + bob], [x + (lift ? 3 : 0.5), -lift - 4.8], 12, 9.5, near ? "fur" : "ps", near ? { ln: true } : {}), F0.ell(x + 3 + (lift ? 3 : 0), -lift - 3.4, 7.5, 3.4, near ? "fur" : "ps", near ? { ln: true } : {})].filter(() => L || true); };
  const hind = -22, fore = 22;
  const lf = walk ? (A ? [4, 0, 0, 5] : [0, 5, 5, 0]) : [0, 0, 0, 0]; // near fore, far fore, near hind, far hind: lifts
  // far legs first
  if (!sleep) E([...leg(fore - 6, lf[1], false, false), ...leg(hind + 6, lf[3], false, true)]);
  // tail
  if (!sleep) E([F0.poly([[-28, -12 + bob], [-38, -6], [-28, -6]], "ps", { tail: true })]);
  // head and neck (behind the shell's front edge)
  const hx = sleep ? 26 : stretch ? 36 : happy ? 36 : 40, hy = sleep ? -9 : stretch ? -52 : happy ? -34 : -19 + bob;
  const neckTo = [hx - 3, hy + 3];
  if (!sleep) E([F0.cap([24, -10 + bob], neckTo, 13, 11, "fur", { ln: false })]);
  const hf = new Fr(hx, hy, stretch ? -26 : happy ? -16 : 0, 1);
  if (sleep) { E([hf.ell(2, 0, 7, 6.5, "fur")]); if (!back) E(arc(hf, 4, -1, 2.4, "closed")); }
  else {
    E([hf.ell(0, 0, 9, 7.6, "fur")]);
    if (!back) { E(arc(hf, 3.4, -1.8, 2.6, happy || stretch ? "happy" : "open")); E([hf.ell(7.6, 1.2, 1.4, 1.1, "nose", { sil: false })]); E([hf.curve(happy || stretch ? [[2, 3.4], [6, 5.6], [9, 3]] : [[2.4, 4], [6, 4.8], [8.6, 3.4]], { sw: 1.1 })]); }
  }
  // the shell: a dome, its rim, the scutes
  const sh = new Fr(0, bob, 0, 1), dome = [[-31, -3], [-30, -17], [-21, -30], [-4, -37], [14, -33], [26, -21], [31, -6], [29, -1]];
  E([sh.cap([-30, -4], [30, -4], 7, "ps", { ln: false })]);
  E([sh.blob(dome, "wing", { ln: true })]);
  E([sh.blob([[-24, -8], [-21, -22], [-8, -31], [8, -29], [18, -20], [22, -8]], "wing", { clip: false, nolit: true, sil: false, op: 0.0 })].slice(0, 0));
  for (const [x1, y1, x2, y2] of [[-22, -10, -14, -30], [-6, -8, -5, -35], [10, -8, 8, -33], [24, -10, 18, -26]]) E([sh.curve([[x1, y1], [(x1 + x2) / 2 + 1, (y1 + y2) / 2], [x2, y2]], { sw: 1.5, c: "pl" })]);
  for (const [x1, y1, x2, y2] of [[-27, -18, -14, -16], [-14, -25, 0, -22], [0, -23, 14, -24]]) E([sh.curve([[x1, y1], [x2, y2]], { sw: 1.3, c: "pl" })]);
  // near legs over the shell's skirt
  if (!sleep) E([...leg(fore + 2, lf[0], true, false), ...leg(hind - 2, lf[2], true, true)]);
  else E([sh.cap([-30, -3], [30, -3], 7, "ps", { ln: true })]);
  return { shapes: out, support: { type: "ground", y: 0 } };
}

/* ---- the gecko ----------------------------------------------------------------------------------- */
export function gecko(name, view = 0) {
  const out = [], E = (a) => out.push(...a.filter(Boolean)), back = view === 1;
  const walk = name === "walkA" || name === "walkB", A = name === "walkA", sleep = name === "sleep", happy = name === "happy", up = name === "trick";
  if (sleep) {
    // curled on itself: a round body, the head on the paws, the tail round the front
    E([F0.ell(0, -9, 21, 9.5, "fur")]);
    E([F0.cap([-2, -4], [-24, -4], 9, "ps", { tail: true }), F0.cap([-24, -4], [-16, -14], 8, 5, "ps", { tail: true })]);
    E([F0.cap([-6, 0], [28, 0], 6, "ps", { tail: true, nolit: true, ln: true })]);
    E([F0.blob([[12, -16], [26, -14], [31, -9], [27, -3], [14, -3]], "fur", { ln: true })]);
    const f = new Fr(0, 0, 0, 1);
    if (!back) E(arc(f, 22, -10, 2.7, "closed"));
    for (const [x, y] of [[-8, -12], [0, -14], [8, -13], [-14, -8]]) E([F0.ell(x, y, 2, 1.6, "mark", { sil: false, nolit: true })]);
    return { shapes: out, support: { type: "ground", y: 0 } };
  }
  const H = up ? 12 : 8.5, bob = walk && !A ? -1 : 0, hi = up ? -6 : happy ? -3 : 0;
  const tailPts = happy ? [[-14, -H], [-30, -H + 2], [-46, -H - 6], [-56, -H - 18], [-50, -H - 28]] : walk ? (A ? [[-14, -H], [-30, -H + 1], [-44, -H - 4], [-56, -H - 2]] : [[-14, -H], [-30, -H - 1], [-44, -H + 2], [-56, -H - 2]]) : [[-14, -H], [-30, -H + 1], [-46, -H - 3], [-58, -H - 1]];
  const tail = [];
  for (let i = 0; i + 1 < tailPts.length; i++) tail.push(F0.cap(tailPts[i], tailPts[i + 1], 11 * (1 - i * 0.19), 11 * (1 - (i + 1) * 0.19), "ps", { tail: true }));
  if (!back) E(tail);
  const leg = (x, dx, near, lift = 0) => { const root = [x, -H + 1 + bob], g = [x + dx, -lift - 2.6], K = knee(root, g, 8, 8, dx > 0 ? 1 : -1); return [F0.cap(root, K.knee, 5.5, 5, near ? "fur" : "ps", near ? { ln: true } : {}), F0.cap(K.knee, K.foot, 4.8, 4, near ? "fur" : "ps", near ? { ln: true } : {}), F0.ell(K.foot[0] + 2.5, -lift - 2.4, 5.5, 2.4, near ? "fur" : "ps", near ? { ln: true } : {})]; };
  const lf = walk ? (A ? [0, 4, 4, 0] : [4, 0, 0, 4]) : [0, 0, 0, 0];
  E([...leg(12, up ? 2 : 8, false, lf[1]), ...leg(-10, up ? -2 : -7, false, lf[3])]);
  if (back) E(tail);
  E([F0.cap([-14, -H + bob], [14, -H + bob + hi * 0.3], 13, 12, "fur")]);
  E([F0.cap([-10, -H + 4 + bob], [12, -H + 4 + bob], 5, "belly", { clip: true })]);
  for (const [x, y] of [[-8, -3], [-1, -4.5], [6, -3], [-12, -1]]) E([F0.ell(x, -H - 2 + y + bob, 2.3, 1.7, "mark", { clip: true, nolit: true })]);
  const hf = new Fr(22, -H - 3 + hi + bob, happy ? -16 : up ? -10 : 0, 1);
  E([hf.blob([[-10, -6], [4, -8], [14, -4], [18, 0], [14, 5], [2, 6], [-10, 5]], "fur", { ln: false })]);
  if (!back) {
    E([hf.cap([4, 5], [16, 3], 3, "belly", { clip: true, nolit: true })]);
    E(arc(hf, 4, -4.4, 3.1, happy ? "happy" : "open"));
    E([hf.ell(17.2, -0.4, 1, 0.8, "nose", { sil: false })]);
    E([hf.curve(happy ? [[4, 4.6], [11, 6.4], [17, 3.4]] : [[5, 4.4], [11, 4.8], [16.5, 3]], { sw: 1 })]);
  } else E([hf.ell(0, -4, 4, 2.6, "ph", { nolit: true, sil: false, op: 0.0 })].slice(0, 0));
  E([...leg(14, up ? 3 : 10, true, lf[0]), ...leg(-8, up ? -3 : -8, true, lf[2])]);
  return { shapes: out, support: { type: "ground", y: 0 } };
}

/* ---- the fish ------------------------------------------------------------------------------------ */
/* o.frame (the loop, 0 to 3) turns the swimmer: the fish is drawn about (0, 0), nose to +x */
export function fish(name, view = 0, o = {}) {
  const out = [], E = (a) => out.push(...a.filter(Boolean)), back = view === 1;
  const sleep = name === "sleep", happy = name === "happy", loop = name === "trick", A = name === "walkA", B = name === "walkB";
  const frame = o.frame ?? 1, rot = sleep ? 10 : happy ? -12 : loop ? [0, -75, 180, 80][frame] : 0, flip = loop && frame === 2 ? -1 : 1;
  const f = new Fr(0, 0, rot, flip);
  const sw = A ? -9 : B ? 9 : happy ? 4 : sleep ? -4 : 0;               // the tail's swing
  // tail fin
  E([f.blob([[-14, sw * 0.3], [-20, sw * 0.7 - 2], [-30, sw - 11], [-27, sw], [-30, sw + 11], [-20, sw * 0.7 + 3]], "wing", { ln: true, tail: true })]);
  E([f.curve([[-21, sw * 0.7], [-28, sw]], { sw: 1, c: "pl", op: 0.9 }), f.curve([[-21, sw * 0.7 - 2], [-27, sw - 7]], { sw: 1, c: "pl" }), f.curve([[-21, sw * 0.7 + 2], [-27, sw + 7]], { sw: 1, c: "pl" })]);
  // dorsal and belly fins
  E([f.blob([[-8, -9], [-4, -17 + (happy ? -3 : sleep ? 4 : 0)], [6, -17 + (happy ? -3 : 0)], [11, -9]], "wing", { ln: true })]);
  E([f.blob([[-3, 9], [-5, 15], [4, 14], [6, 9]], "wing", { ln: true })]);
  // body
  E([f.blob([[-16, 0], [-12, -7], [-2, -11], [10, -9], [19, -3], [21, 2], [15, 8], [4, 11], [-8, 8]], "fur")]);
  E([f.blob([[-6, 6], [4, 7.4], [14, 5], [10, 9.4], [0, 10.6]], "belly", { clip: true })]);
  for (const [x, y, r] of [[-6, -4, 3], [3, -6, 2.4], [-2, 1, 2]]) E([f.ell(x, y, r, r * 0.8, "mark", { clip: true, nolit: true })]);
  // gill and scale lines, the eye, the mouth
  E([f.curve([[8, -7], [10, -1], [8, 6]], { sw: 1.1, c: "pl" })]);
  if (!back) { E(arc(f, 14.2, -2.6, 2.6, sleep ? "closed" : happy ? "happy" : "open")); E([f.curve(happy ? [[19.4, 1.4], [16.6, 4.4], [13.4, 3.4]] : [[20.4, 1.6], [17.6, 2.6]], { sw: 1.1 })]); }
  E([f.blob([[1, -2], [-4, 0], [-1, 5], [4, 3]], "wing", { ln: true, nolit: true })]);
  if (happy) { E([F0.ell(26, -16, 3.2, 3.2, "belly", { fx: true, op: 0.9 }), F0.ell(32, -24, 2.2, 2.2, "belly", { fx: true, op: 0.9 })]); }
  if (loop) { /* the loop's path: a dotted arc round the swimmer */ }
  return { shapes: out, support: { type: "water", y: 0 } };
}

/* ---- the bat -------------------------------------------------------------------------------------- */
/* hanging by its feet from y = 0, the body below */
export function bat(name, view = 0) {
  const G = 1.3, F0 = new Fr(0, 0, 0, 1, G), out = [], E = (a) => out.push(...a.filter(Boolean)), back = view === 1;
  const sleep = name === "sleep", happy = name === "happy", spread = name === "trick", walk = name === "walkA" || name === "walkB", A = name === "walkA";
  // walking is a sway about the grip: the whole body swings one way, then the other
  const tilt = walk ? (A ? -16 : 16) : happy ? 7 : 0, sh = walk ? (A ? -4 : 4) : 0;
  E([F0.cap([-4 + sh, 7], [-5 + sh, 0], 4.6, 3.8, "ps", { foot: true, ln: true }), F0.cap([4 + sh, 7], [5 + sh, 0], 4.6, 3.8, "ps", { foot: true, ln: true })]);
  const bf = new Fr(sh * G, 4 * G, tilt, 1, G); // the body's frame turns about a point just below the feet
  const wspan = spread ? 52 : happy ? 34 : 0;
  if (wspan) {
    const w = (s) => [bf.blob([[0, 10], [s * wspan * 0.5, 4], [s * wspan, happy ? 6 : 10], [s * wspan * 0.78, happy ? 16 : 18], [s * wspan * 0.62, 13], [s * wspan * 0.42, 23], [s * wspan * 0.24, 18], [s * 5, 26]], "wing", { ln: true, nolit: true }),
      bf.curve([[s * 4, 14], [s * wspan * 0.9, happy ? 9 : 12]], { sw: 1.1, c: "pl" }), bf.curve([[s * 4, 16], [s * wspan * 0.62, 14]], { sw: 1.1, c: "pl" }), bf.curve([[s * 4, 20], [s * wspan * 0.4, 23]], { sw: 1.1, c: "pl" })];
    E(w(-1)); E(w(1));
  }
  E([bf.blob([[0, 0], [9, 6], [11, 18], [6, 29], [0, 32], [-6, 29], [-11, 18], [-9, 6]], "fur")]);
  if (!back) E([bf.ell(0, 17, 5.5, 11, "belly", { clip: true })]);
  if (!wspan) {
    // the wings folded round the body, with a seam; a walking bat lets one wrist hook out
    E([bf.blob([[-1, 1], [10, 7], [12, 20], [5, 32], [-2, 30], [-6, 16], [-5, 6]], "wing", { ln: true })]);
    E([bf.curve(back ? [[0, 5], [0, 30]] : [[3, 5], [5, 18], [1, 28]], { sw: 1.1, c: "pl" })]);
    E([bf.poly([[-7, 6], [-17, walk ? (A ? -3 : 3) : -1], [-11, 11]], "wing", { ln: true }), bf.poly([[8, 6], [17, walk ? (A ? 3 : -3) : -1], [12, 11]], "wing", { ln: true })]);
    if (sleep) E([bf.blob([[-10, 8], [-9, 20], [0, 32], [9, 20], [10, 8], [0, 2]], "wing", { ln: true, nolit: true })]);
  }
  // the head at the bottom of the body; ears point down (up and out when happy); the face toward +x, or the nape toward the viewer
  
  const H = new Fr(...(() => { const r = (tilt * Math.PI) / 180, lx = back ? 0 : 5, ly = sleep ? 27 : 29; return [bf.x + (lx * Math.cos(r) - ly * Math.sin(r)) * G, bf.y + (lx * Math.sin(r) + ly * Math.cos(r)) * G, tilt, 1, G]; })());
  const ear = happy ? [[[-6, -1], [-19, -7], [-9, 5]], [[3, -1], [14, -7], [8, 5]]] : back ? [[[-9, 2], [-12, 11], [-3, 7]], [[3, 7], [11, 11], [10, 2]]] : [[[-8, 3], [-11, 11], [-3, 7]], [[2, 7], [9, 12], [9, 3]]];
  E([H.poly(ear[0], "fur", {}), H.poly(ear[1], "ps", {})]);
  E([H.ell(0, 0, 10, 8.4, "fur")]);
  if (back) E([H.curve([[-4, -2], [0, 3], [4, -2]], { sw: 1, c: "pl" })]);
  if (!back) {
    E([H.ell(5, 2, 5, 4, "belly", { sil: false })]); E([H.ell(8, 1.4, 1.5, 1.2, "nose", { sil: false })]);
    const st = sleep ? "closed" : happy || spread ? "happy" : "open";
    E(arc(H, 3.4, -1.4, 2.4, st));
    E([H.curve(happy || spread ? [[3, 4.6], [6.6, 6.4], [9, 3.6]] : [[3.6, 4.6], [6.4, 5.2], [8.4, 3.8]], { sw: 1 })]);
  }
  return { shapes: out, support: { type: "hang", y: 0 } };
}
