/* The parrot and the owl. Both stand on their feet at y = 0 (a perch, a shoulder or the floor), facing +x.
   View 0 faces the camera; view 1 faces away: the parrot turns its head back over its shoulder, the owl shows its back. */
import { Fr, F0 } from "./lib.mjs";

const eyeOn = (fr, x, y, r, st, o = {}) => {
  if (st === "closed") return [fr.curve([[x - r, y - 0.2], [x, y + r * 0.6], [x + r, y - 0.2]], { sw: 1.7 })];
  if (st === "happy") return [fr.curve([[x - r, y + r * 0.4], [x, y - r * 0.8], [x + r, y + r * 0.4]], { sw: 1.7 })];
  return [fr.ell(x, y, r + 0.8, r + 0.8, "eye", { sil: false }), fr.ell(x + 0.5, y + 0.3, o.slit ? 1.3 : r * 0.7, o.slit ? r : r * 0.7, "pupil", { sil: false }), fr.ell(x - 0.7, y - 1.1, 1, 1, "glint", { sil: false })];
};
const foot = (x, y, lift = 0) => [F0.cap([x, y - 8 - lift], [x + 1, -2 - lift], 5.5, "ps", { foot: !lift, ln: true }), F0.cap([x - 3, -1 - lift], [x + 7, -1.2 - lift], 4.4, "ps", { foot: !lift, ln: true })];

/* ---- the parrot -------------------------------------------------------------------------------- */
function parrotHead(fr, st, back) {
  const o = [];
  o.push(fr.ell(0, 0, 13, 12.5, "fur"));
  if (!back) o.push(fr.ell(5, 1, 8, 8, "belly", { sil: false, clip: false }));
  const beak = fr.blob([[8, -7], [17, -8], [24, -3], [24, 5], [20, 9], [17, 4], [11, 4]], "nose", { ln: true, ring: true });
  o.push(beak);
  if (st.open) o.push(fr.poly([[12, 3], [22, 4.4], [19, 8.4]], "pupil", { sil: false }));
  o.push(...(st.eyes ? eyeOn(fr, 6, -3, 3.4, st.eyes) : eyeOn(fr, 6, -3, 3.4)));
  return o;
}
export function parrot(name, view = 0, o = {}) {
  const out = [], back = view === 1, E = (a) => out.push(...a.filter(Boolean));
  const walk = name === "walkA" || name === "walkB", A = name === "walkA", happy = name === "happy", sleep = name === "sleep", shoulder = name === "trick";
  const bob = walk && !A ? -2.5 : 0, lean = walk ? 8 : 0;
  const tailLen = sleep ? 20 : 28;
  const tail = (cl) => [F0.cap([-6, -20 + bob], [-14 - tailLen * 0.4, tailLen * 0.55 + bob - 12], 11, 8, cl, { tail: true }), F0.cap([-3, -20 + bob], [-9 - tailLen * 0.4, tailLen * 0.5 + bob - 14], 7, 5, "wing", { tail: true, nolit: true })];
  if (!back) E(tail("ps"));
  if (shoulder) E([F0.blob([[-46, 60], [-45, 26], [-33, 7], [-8, 0], [16, 2], [34, 12], [46, 34], [46, 60]], "gor", { ghost: true })]);
  // feet
  if (walk) E([...foot(A ? 6 : -4, 0), ...foot(A ? -6 : 8, 0, A ? 0 : 4)].slice(0, 4)); else E([...foot(-4, 0), ...foot(5, 0)]);
  const bfr = new Fr(0, -34 + bob, lean, 1);
  E([bfr.ell(0, 0, sleep ? 17 : 15, sleep ? 22 : 24, "fur", { rot: 6 })]);
  E([bfr.ell(5, 3, 8.5, 17, "belly", { clip: true, rot: 6 })]);
  if (back) E(tail("ps"));
  const wing = new Fr(-1, -34 + bob, lean, 1);
  E([wing.ell(-4, 2, happy ? 9 : 8, happy ? 20 : 19, "wing", { rot: happy ? 24 : 8, ln: true }), wing.cap([-10, 14], [-18, 26 - (tailLen > 24 ? 0 : 6)], 8, 5, "mark", { sil: false, nolit: true, clip: false })]);
  if (happy) E([new Fr(-6, -44, 0, 1).ell(-4, 0, 6, 15, "wing", { rot: 50 })]);
  const hx = sleep ? 4 : 8, hy = sleep ? -54 : -61 + bob;
  const hf = back ? new Fr(hx - 2, hy, 8, -1) : new Fr(hx, hy, happy ? 14 : walk ? 6 : sleep ? 6 : 0, 1);
  E(parrotHead(hf, { eyes: sleep ? "closed" : happy ? "happy" : null, open: happy }, false));
  return { shapes: out, support: shoulder ? { type: "shoulder", y: 0 } : walk ? { type: "ground", y: 0 } : { type: "perch", y: 0 } };
}

/* ---- the owl ------------------------------------------------------------------------------------ */
export function owl(name, view = 0, o = {}) {
  const out = [], E = (a) => out.push(...a.filter(Boolean));
  const walk = name === "walkA" || name === "walkB", A = name === "walkA", happy = name === "happy", sleep = name === "sleep", turn = name === "trick";
  const bodyBack = turn ? view === 1 : view === 1;           // the back of the body
  const faceFwd = turn ? view === 1 : view === 0;             // the face shows
  const bob = walk && !A ? -2.5 : 0;
  E([F0.cap([-12, -10 + bob], [-18, 2], 12, 7, "ps", { tail: true })]);
  if (walk) E([...foot(A ? 8 : -2, 0), ...foot(A ? -2 : 10, 0, A ? 0 : 4)].slice(0, 4)); else E([...foot(0, 0), ...foot(9, 0)]);
  const bf = new Fr(2, -34 + bob, walk ? 4 : 0, 1);
  E([bf.ell(0, 0, sleep ? 21 : 19, sleep ? 28 : 31, "fur", { rot: 2 })]);
  if (!bodyBack) {
    E([bf.ell(5, 6, 11, 22, "belly", { clip: true })]);
    for (const [x, y] of [[3, -4], [9, 4], [2, 10], [8, 16], [3, 22]]) E([bf.ell(x, y, 1.9, 2.6, "mark", { sil: false, nolit: true })]);
  } else {
    for (const [x, y] of [[-6, -10], [2, -2], [-8, 6], [0, 12], [-6, 20]]) E([bf.curve([[x - 4, y], [x, y + 3], [x + 4, y]], { sw: 1.3, c: "pl" })]);
  }
  const wing = new Fr(-6, -34 + bob, 0, 1);
  E([wing.ell(0, 2, happy ? 9 : 8.5, 24, "wing", { rot: happy ? 14 : 3, ln: true })]);
  if (bodyBack) E([wing.ell(8, 2, 8.5, 24, "wing", { rot: -3, ln: true })]);
  const tilt = happy ? 12 : turn ? 0 : 0;
  const hf = new Fr(5, sleep ? -56 : -64 + bob, tilt, 1);
  E([hf.ell(0, 0, 20, 16.5, "fur")]);
  if (faceFwd) {
    E([hf.blob([[-14, -6], [-6, -13], [0, -9], [6, -13], [14, -6], [16, 4], [8, 14], [0, 15], [-8, 14], [-16, 4]], "belly", { sil: false })]);
    const st = sleep ? "closed" : happy ? "happy" : "open";
    E(eyeOn(hf, -7, -2, 5, st, { slit: false })); E(eyeOn(hf, 8, -2, 5.4, st));
    E([hf.poly([[0, 3], [3.4, 6], [0, 11.5], [-3.4, 6]], "nose", { sil: false })]);
    if (!sleep) E([hf.poly([[-16, -12], [-10, -16], [-6, -9]], "fur", { nolit: true }), hf.poly([[16, -12], [10, -16], [6, -9]], "fur", { nolit: true })]);
  } else {
    // the back of the head: two soft ears and the neck feathers
    E([hf.poly([[-15, -10], [-10, -22], [-4, -13]], "fur"), hf.poly([[15, -10], [10, -22], [4, -13]], "fur")]);
    E([hf.curve([[-6, 4], [0, 8], [6, 4]], { sw: 1.3, c: "pl" })]);
  }
  return { shapes: out, support: { type: walk ? "ground" : "perch", y: 0 } };
}
