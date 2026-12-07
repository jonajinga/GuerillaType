/* The four-legged pets and the apes: dog, cat, panther, monkey and the gorilla pup. One rig, with each pet's
   proportions as numbers (the dog's are the scene's dog's, scene-hq/dogs-hq.mjs; the rest are scaled from it).
   pose(name, view, o): name is sleep, sit, walkA, walkB, happy or trick; view 0 faces the camera (the face shows),
   view 1 faces away (the back of the head, the tail toward you). Units: K_DOG per floor square, y up is negative. */
import { Fr, F0, knee } from "./lib.mjs";

export const QUAD = {
  dog: { name: "Dog", hsc: 1, k: 1, sx: 1, hh: 59, bw: 40, lw: 15, tl: 1, tw: 10, head: "dog", trick: "beg", collar: true, lean: 34, tilt: 0, fore: 1 },
  cat: { name: "Cat", hsc: 0.8, k: 0.53, sx: 1.18, hh: 62, bw: 38, lw: 13, tl: 1.9, tw: 10, head: "cat", trick: "roll", collar: true, lean: 34, tilt: 0, fore: 1 },
  panther: { name: "Panther", hsc: 0.96, k: 1.0, sx: 1.15, hh: 47, bw: 33, lw: 15, tl: 1.5, tw: 13, paw: "round", lowTail: true, head: "panther", trick: "spin", collar: true, lean: 34, tilt: 0, fore: 1 },
  monkey: { name: "Monkey", hsc: 0.84, k: 0.66, sx: 0.92, hh: 52, bw: 36, lw: 13, tl: 1.9, tw: 8, head: "monkey", trick: "wave", collar: true, lean: 14, tilt: 12, fore: 1.2 },
  pup: { name: "Gorilla pup", hsc: 0.84, k: 0.66, sx: 0.88, hh: 50, bw: 42, lw: 16, tl: 0, tw: 0, head: "pup", trick: "roll", collar: false, lean: 12, tilt: 16, fore: 1.3, band: true },
};
export const QUAD_IDS = Object.keys(QUAD);

/* ---- heads, in the head's own frame: skull at the origin, the face toward +x ---------------------- */
function head(sp, fr, st = {}) {
  const o = [], k = sp.head, E = (e) => o.push(e);
  const eyeAt = [k === "cat" || k === "panther" ? 8 : 9, -3.5], rEye = k === "cat" ? 3.5 : k === "panther" ? 3.2 : 3.3;
  const back = !!st.back;
  const ears = () => {
    if (k === "dog") { E(fr.blob([[-3, -12], [-10, -12], [-15, -6], [-17, 3], [-17, 12], [-12, 19], [-8, 20], [-4, 16], [-2, 9], [-1, 0], [-2, -8]], "fur", { ln: true })); if (back) E(fr.blob([[8, -12], [14, -12], [18, -4], [19, 6], [16, 14], [11, 14], [8, 6]], "ps")); return; }
    if (k === "cat") { E(fr.poly([[-8, -9], [-11, -29], [6, -13]], "fur", { ln: true })); E(fr.poly([[-7, -12], [-8.6, -23], [1, -13.5]], "belly", { sil: false })); E(fr.poly([[5, -12], [14, -27], [16, -8]], "ps")); return; }
    if (k === "panther") { E(fr.ell(-9, -11.5, 5.6, 5.8, "fur", { ln: true })); E(fr.ell(-9, -11, 3, 3.4, "belly", { sil: false })); E(fr.ell(9.5, -12.5, 5.4, 5.6, "ps")); return; }
    if (k === "monkey") { E(fr.ell(-9, 1, 8.5, 9.5, "fur", { ln: true })); E(fr.ell(-9, 1, 5, 6, "belly", { sil: false })); E(fr.ell(11, -10, 6, 7, "ps")); return; }
    E(fr.ell(-9, 1, 6.5, 7.5, "fur", { ln: true })); E(fr.ell(-9, 1, 3.6, 4.6, "belly", { sil: false }));
  };
  if (k === "dog") {
    ears();
    E(fr.ell(0, 0, 18, 15.5, "fur")); E(fr.cap([8, 4], [30, 7], 17, "fur"));
    if (!back) E(fr.blob([[19, 9], [25, 9.4], [31, 10.6], [35, 12.4], [32, 15.6], [25, 16.4], [18, 14.6]], "belly", { sil: false }));
    E(fr.ell(35, 5.5, 4.4, 3.6, "nose", { sil: false }));
    const ear2 = fr.blob([[-3, -12], [-10, -12], [-15, -6], [-17, 3], [-17, 12], [-12, 19], [-8, 20], [-4, 16], [-2, 9], [-1, 0], [-2, -8]], "fur", { ln: true });
    if (!back) o.splice(0, 1, ear2); // the near ear over the skull
    if (!back) { const e = o.splice(0, 1)[0]; o.push(e); }
  } else if (k === "cat" || k === "panther") {
    const big = k === "panther";
    ears();
    E(fr.ell(0, 0, big ? 17 : 17, big ? 15 : 14.5, "fur")); E(fr.cap([big ? 9 : 8, 4], [big ? 15.5 : 17, 5.5], big ? 11.5 : 11, "fur"));
    if (!back) { E(fr.blob(big ? [[14, 9.4], [20, 9.4], [24, 11], [20.6, 14.4], [13.4, 13.8]] : [[12, 8.6], [17, 8.6], [20, 10.6], [16, 13], [11, 12]], "belly", { sil: false })); E(fr.poly(big ? [[22.6, 2.6], [27.4, 3.2], [25.6, 7.2], [22.4, 6.8]] : [[18, 2.6], [21.6, 3.4], [19.6, 6.8], [17, 6.4]], "nose", { sil: false })); }
  } else {
    ears();
    E(fr.ell(0, k === "pup" ? -2 : 0, k === "pup" ? 18.5 : 17, k === "pup" ? 17 : 16, "fur"));
    if (k === "pup") E(fr.blob([[-6, -17], [4, -21], [12, -16], [8, -11], [-4, -10]], "fur", { sil: true }));
    E(fr.cap([8, 5], [16, 7], k === "pup" ? 14 : 12, "fur"));
    if (!back) E(fr.blob(k === "pup" ? [[4, -4], [10, -9], [19, -6], [23, 3], [19, 12], [9, 14], [3, 7]] : [[3, -3], [9, -7], [18, -4], [22, 3], [19, 10], [11, 12], [4, 7]], "belly", { sil: false }));
    if (!back) E(fr.ell(19.5, 3, 2.4, 1.8, "nose", { sil: false }));
  }
  o.push(...headMarks(sp, fr, st.mk, back));
  if (back) return o;
  const [ex, ey] = eyeAt, state = st.eyes || "open";
  if (state === "open") {
    const slit = k === "cat" || k === "panther";
    E(fr.ell(ex, ey, rEye + 0.7, rEye + 1, "eye", { sil: false })); E(fr.ell(ex + 0.6, ey + 0.4, slit ? 1.3 : rEye * 0.66, slit ? rEye * 0.95 : rEye * 0.72, "pupil", { sil: false })); E(fr.ell(ex - 0.6, ey - 1.1, 0.9, 0.9, "glint", { sil: false }));
  } else if (state === "closed") E(fr.curve([[ex - 3.4, ey - 0.4], [ex, ey + 2.2], [ex + 3.4, ey - 0.4]], { sw: 1.8 }));
  else E(fr.curve([[ex - 3.4, ey + 1.4], [ex, ey - 1.6], [ex + 3.4, ey + 1.4]], { sw: 1.8 })); // happy, an arch
  // the mouth and the brow
  if (k === "dog") {
    if (st.mouth === "open") { E(fr.blob([[19, 12], [29, 13.4], [34, 14.6], [30, 21], [23, 22], [19, 17]], "nose", { sil: false })); E(fr.blob([[22, 18], [28, 18.4], [28, 24], [24, 24.4]], "mark", { sil: false, nolit: true })); }
    else E(fr.curve([[33, 13.4], [26, 14.6], [19.5, 12.4]], { sw: 1.4 }));
  } else if (k === "cat" || k === "panther") {
    const x0 = k === "cat" ? 19 : 21; E(fr.curve([[x0, 6.6], [x0 - 1, 9.4], [x0 - 4, 10.4]], { sw: 1.2 }));
    if (st.mouth === "open") E(fr.blob([[x0 - 3, 9.6], [x0, 10], [x0 - 1, 15], [x0 - 4, 14]], "nose", { sil: false }));
    E(fr.curve([[x0 - 4, 7], [x0 + 6, 3]], { sw: 0.8, op: 0.9 })); E(fr.curve([[x0 - 4, 8], [x0 + 6, 9]], { sw: 0.8, op: 0.9 }));
  } else {
    if (st.mouth === "open") E(fr.blob([[14, 9], [19, 9.4], [20, 14], [15, 14.6]], "nose", { sil: false })); else E(fr.curve([[11, 10.6], [15.5, 12], [20, 10]], { sw: 1.3 }));
    E(fr.curve([[ex - 5, ey - 5.4], [ex + 2, ey - 6.6], [ex + 7, ey - 4.4]], { sw: 1.6, c: "ps", op: 1 }));
  }
  return o;
}

/* ---- parts of the body ------------------------------------------------------------------------- */
const pawAt = (x, y, k, near, round) => round ? F0.ell(x + 3 * k, y - 3.8 * k, 6.4 * k, 4.4 * k, near ? "fur" : "ps", near ? { ln: true } : {}) : F0.ell(x + 4 * k, y - 3.4 * k, 8 * k, 3.6 * k, near ? "fur" : "ps", near ? { ln: true } : {});
/* a leg from its root to a ground point: thigh, shin, paw. dir: the knee bends forward (+1, the hind leg) or back */
function leg(sp, root, foot, near, hind, lift = 0) {
  const k = sp.k, w = sp.lw * k, er = w * 0.36, g = [foot[0], -lift * k - er], role = near ? "fur" : "ps", o = near ? { ln: true } : {};
  const dist = Math.hypot(g[0] - root[0], g[1] - root[1]), l = Math.max(dist * 0.58, (-root[1]) * 0.52), K = knee(root, g, l, l, hind ? 1 : -1);
  const out = [F0.cap(root, K.knee, w * (hind ? 1.35 : 1.05), w * 0.9, role, o), F0.cap(K.knee, K.foot, w * 0.88, w * 0.72, role, o)];
  out.push(pawAt(K.foot[0] - 1 * k, K.foot[1] + er - 0.2 * k, k, near, sp.paw === "round"));
  return out;
}
const collarOf = (sp, a, b, o = {}) => {
  if (!sp.collar && !sp.band) return [];
  const k = sp.k, t = o.t ?? 0.5, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L], h = (o.w ?? 30) * k / 2 - 1;
  const p1 = [c[0] + n[0] * h, c[1] + n[1] * h], p2 = [c[0] - n[0] * h, c[1] - n[1] * h];
  const low = n[1] > 0 ? p1 : p2;
  return [F0.cap(p1, p2, 11 * k, "band", { clip: true }), F0.poly([[low[0] - 5 * k, low[1] - 1 * k], [low[0] + 5 * k, low[1] + 1 * k], [low[0] + 1 * k, low[1] + 9 * k]], "band", { sil: false })];
};
/* a tail from a list of points, tapering */
const tailOf = (sp, pts, role = "fur") => {
  if (!sp.tl) return [];
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) out.push(F0.cap(pts[i], pts[i + 1], sp.tw * sp.k * (1 - i * 0.12), sp.tw * sp.k * (1 - (i + 1) * 0.12), role));
  if (sp.tl > 1.2) { const e = pts[pts.length - 1], d = pts[pts.length - 2]; out.push(F0.ell(e[0] + (e[0] - d[0]) * 0.12, e[1] + (e[1] - d[1]) * 0.12, sp.tw * sp.k * 0.46, sp.tw * sp.k * 0.46, role === "ps" ? "ps" : "ps", { nolit: true })); }
  return out;
};
/* the markings of a coat on a body (hip a to shoulder b, thickness w): stripes, patches, rosettes, a bib. They are clipped to the fur. */
const markings = (sp, coatId, a, b, w) => {
  const o = [], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L];
  let n = [-u[1], u[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
  const at = (t, off) => [a[0] + dx * t + n[0] * off * w, a[1] + dy * t + n[1] * off * w];
  const M = (e) => o.push({ ...e, clip: true, nolit: true });
  if (coatId === "grey" && sp.head === "cat" || coatId === "ginger") for (const t of [0.14, 0.3, 0.46, 0.62, 0.78]) M(F0.cap(at(t, 0.62), at(t + 0.04, 0.05), 3.4 * sp.k + 1.4, "mark"));
  if (coatId === "patched") { M(F0.ell(...at(0.28, 0.14), w * 0.42, w * 0.32, "mark", { rot: Math.atan2(dy, dx) * 180 / Math.PI })); M(F0.ell(...at(0.78, -0.2), w * 0.22, w * 0.18, "mark")); }
  if (coatId === "tuxedo") { M(F0.ell(...at(0.86, -0.3), w * 0.3, w * 0.42, "mark")); M(F0.ell(...at(0.5, -0.66), w * 0.5, w * 0.16, "mark")); }
  if (coatId === "tawny" || coatId === "snow" || coatId === "black" && sp.head === "panther") for (const [t, off] of [[0.12, 0.3], [0.26, -0.1], [0.38, 0.36], [0.52, -0.16], [0.66, 0.3], [0.8, -0.08]]) { const c = at(t, off); M(F0.ell(c[0], c[1], 4.6 * sp.k + 1.2, 3.8 * sp.k + 1, "mark")); o.push({ ...F0.ell(c[0], c[1], 2.2 * sp.k + 0.5, 1.8 * sp.k + 0.4, "fur"), clip: true, nolit: true }); }
  if (coatId === "charcoal" && sp.head === "dog") M(F0.ell(...at(0.88, -0.28), w * 0.2, w * 0.3, "mark"));
  return o;
};
const headMarks = (sp, fr, coatId, back) => {
  const o = [], k = sp.head;
  const M = (e) => o.push({ ...e, clip: true, nolit: true });
  if (coatId === "patched" && k === "dog") M(fr.ell(5, -3, 9, 8, "mark"));
  if (coatId === "charcoal" && k === "dog" && !back) { M(fr.ell(8, -11, 2.8, 2, "mark")); M(fr.ell(20, 8, 6, 4, "mark")); }
  if (coatId === "tuxedo" && !back) M(fr.ell(12, 6, 8, 7, "mark"));
  if ((coatId === "grey" || coatId === "ginger") && k === "cat") for (const x of [-4, 1, 6]) M(fr.cap([x, -14], [x + 0.6, -7], 2.8, "mark"));
  if ((coatId === "tawny" || coatId === "snow") && k === "panther") for (const [x, y] of [[-2, -6], [3, -9], [8, -5]]) M(fr.ell(x, y, 1.8, 1.8, "mark"));
  return o;
};
const LOW_DEFAULT = (sp) => sp.lowTail ? LOW : [[0, 0], [-14, -12], [-24, -30]];
const LOW = [[0, 0], [-14, 8], [-24, 12], [-33, 6], [-39, -9]], LOW_B = [[0, 0], [-14, 6], [-25, 8], [-34, 0], [-40, -13]];
const sc = (sp, pts, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + x * sp.k * sp.tl, oy + y * sp.k * sp.tl]);
const patch = (sp, ct, shapes) => shapes; void patch;

/* ---- the rig ------------------------------------------------------------------------------------- */
function frame(sp, n) { // the standing numbers
  const k = sp.k, sx = sp.sx, H = sp.hh * k, hip = [-38 * sx * k, -H], sh = [34 * sx * k, -(H + sp.tilt * k)];
  return { k, hip, sh, H, nk0: [sh[0] - 6 * k, sh[1] - 2 * k], nk1: [sh[0] + 12 * k, sh[1] - (24 + sp.tilt * 0.3) * k], hd: [sh[0] + 28 * k, sh[1] - (32 + sp.tilt * 0.3) * k], ...n };
}
function standBody(sp, S, st = {}) {
  const k = sp.k, o = [], by = st.bob || 0, hip = [S.hip[0], S.hip[1] + by], sh = [S.sh[0], S.sh[1] + by];
  const fr = new Fr(S.hd[0] + (st.hx || 0), S.hd[1] + by + (st.hy || 0), st.hr ?? -2, st.flip ? -1 : 1, sp.hsc);
  const hr = hip[1] - -S.H * 0; void hr;
  const fRoot = [sh[0] - 4 * k, sh[1] + 10 * k], hRoot = [hip[0] + 2 * k, hip[1] + 8 * k], A = st.legs;
  if (st.back) o.push(...tailOf(sp, sc(sp, st.tail || LOW_DEFAULT(sp), hip[0] - 6 * k, hip[1] - 2 * k)));
  o.push(...leg(sp, fRoot, [sh[0] + A.ff[0] * k, 0], false, false, A.ff[1]), ...leg(sp, hRoot, [hip[0] + A.fh[0] * k, 0], false, true, A.fh[1]));
  if (!st.back) o.push(...tailOf(sp, sc(sp, st.tail || LOW_DEFAULT(sp), hip[0] - 6 * k, hip[1] - 2 * k)));
  o.push(F0.cap(hip, sh, sp.bw * k, "fur"));
  if (st.coat) o.push(...markings(sp, st.coat, hip, sh, sp.bw * k));
  o.push(F0.ell((hip[0] + sh[0]) / 2, hip[1] + sp.bw * 0.52 * k, (sh[0] - hip[0]) / 2 * 0.92, sp.bw * 0.16 * k, "belly", { clip: true }));
  o.push(F0.cap(S.nk0, S.nk1, 30 * k, 26 * k, "fur"));
  o.push(...collarOf(sp, S.nk0, S.nk1, { t: 0.6 }));
  o.push(...leg(sp, hRoot, [hip[0] + A.nh[0] * k, 0], true, true, A.nh[1]), ...leg(sp, fRoot, [sh[0] + A.nf[0] * k, 0], true, false, A.nf[1]));
  o.hd = fr; return o;
}

/* each pose returns its shapes, then the head frame is used to put the head on */
function build(sp, name, view, o = {}) {
  const k = sp.k, back = view === 1, out = [], eyes = o.eyes, E = (a) => out.push(...a);
  let hs = { back, eyes: eyes || "open", mk: o.coat };
  const MK = (a, b, w) => out.push(...markings(sp, o.coat, a, b, w));
  if (name === "walkA" || name === "walkB") {
    const S = frame(sp), A = name === "walkA";
    const legs = A ? { nf: [16, 0], ff: [-14, 5], nh: [-18, 5], fh: [14, 0] } : { nf: [-14, 5], ff: [16, 0], nh: [16, 0], fh: [-16, 5] };
    const b = standBody(sp, S, { coat: o.coat, legs, bob: A ? 0 : -3 * k, back, tail: sp.lowTail ? (A ? LOW : LOW_B) : A ? [[0, 0], [-16, -8], [-30, -26]] : [[0, 0], [-16, -14], [-26, -34]], hr: A ? 2 : -4 });
    E(b); E(head(sp, b.hd, hs).map((s) => s));
    return out;
  }
  if (name === "spin") {
    const S = frame(sp), legs = { nf: [10, 0], ff: [-8, 0], nh: [-14, 2], fh: [8, 0] };
    const b = standBody(sp, S, { coat: o.coat, legs, back, tail: [[0, 0], [-16, -10], [-22, -26], [-12, -36]], flip: true, hx: -4 * k, hy: 4 * k, hr: 10 });
    E(b); E(head(sp, b.hd, { ...hs, mouth: "open" })); return out;
  }
  if (name === "sleep") return sleep(sp, view, o);
  if (name === "roll") return roll(sp, view, o);
  if (name === "beg") return beg(sp, view, o);
  /* sit, happy, wave: the sitting body */
  const lean = sp.lean, hipS = [-18 * k * sp.sx, -26 * k], ch = [(-18 + lean * 0.94) * k * sp.sx * (lean > 20 ? 1 : 0.9) + (lean > 20 ? 0 : 0) * k, -(70 + sp.tilt * 0.6) * k];
  const happy = name === "happy", wave = name === "wave";
  const bh = happy ? [(sp.lean > 20 ? 46 : 22) * k, (-(90 + sp.tilt * 0.4) + (sp.lean > 20 ? 0 : 6)) * k] : [ch[0] + (sp.lean > 20 ? 18 : 6) * k, (-(100 + sp.tilt * 0.6) + (sp.lean > 20 ? 0 : -2)) * k];
  const fr = new Fr(bh[0], bh[1], happy ? 14 : -10, 1, sp.hsc);
  const tailPts = sp.lowTail ? (happy ? [[-36, -6], [-50, -6], [-62, -10], [-68, -22]] : [[-34, -7], [-50, -5], [-62, -7], [-68, -19]]) : happy ? [[-36, -6], [-52, -14], [-62, -34]] : [[-34, -7], [-66, -9]];
  if (back) E(tailOf(sp, tailPts.map(([x, y]) => [x * k * sp.sx * 0.9, y * k]), "fur"));
  const fRoot = [ch[0] - 2 * k, ch[1] + 10 * k];
  E(leg(sp, fRoot, [ch[0] + 4 * k, 0], false, false));
  if (!back) E(tailOf(sp, tailPts.map(([x, y]) => [x * k * sp.sx * 0.9, y * k]), "fur"));
  E([F0.cap(hipS, ch, sp.bw * k, "fur")]); MK(hipS, ch, sp.bw * k);
  E([F0.cap([hipS[0] + 6 * k, hipS[1] - 6 * k], [ch[0] + 8 * k, ch[1] + 4 * k], sp.bw * 0.34 * k, "belly", { clip: true })]);
  E([F0.ell(hipS[0] + 4 * k, hipS[1] - 2 * k, 26 * k * sp.sx, 20 * k, "fur", { ln: true })]);
  E([F0.cap([hipS[0] + 14 * k, -5 * k], [hipS[0] + 38 * k, -5 * k], 11 * k, "fur", { ln: true })]);
  E(collarOf(sp, [ch[0] - 4 * k, ch[1] + 4 * k], [bh[0] - 6 * k, bh[1] + 8 * k], { t: 0.5 }));
  const hand = wave ? [ch[0] + 26 * k, ch[1] - 40 * k] : [ch[0] + 14 * k, 0];
  E(leg(sp, [fRoot[0] + 4 * k, fRoot[1]], wave ? [ch[0] + 24 * k, -(10) * k] : hand, true, false).filter((_, i) => !wave || true));
    const hd = new Fr(fr.x, fr.y, fr.rot * 180 / Math.PI, 1, sp.hsc);
  E(head(sp, hd, happy ? { ...hs, eyes: "happy", mouth: "open" } : hs));
  if (wave) E([F0.cap([ch[0] + 4 * k, ch[1] + 8 * k], [ch[0] + 48 * k, ch[1] - 2 * k], 13 * k, 11 * k, "fur", { ln: true }), F0.cap([ch[0] + 48 * k, ch[1] - 2 * k], [ch[0] + 54 * k, ch[1] - 46 * k], 11 * k, 12 * k, "fur", { ln: true }), F0.ell(ch[0] + 55 * k, ch[1] - 52 * k, 7.5 * k, 8.5 * k, "fur", { ln: true })]);
  return out;
}
/* a head that rests on the floor: lowered or raised until its lowest point is on y = 0 */
function settle(sp, fr, st) {
  let h = head(sp, fr, st), bot = Math.max(...h.filter((s) => ["fur", "ph", "ps", "belly"].includes(s.r) && s.sil !== false).map((s) => s.bb[3]));
  if (Math.abs(bot) > 0.4) { fr = new Fr(fr.x, fr.y - bot + 0.2, fr.rot * 180 / Math.PI, fr.fx, fr.sc); h = head(sp, fr, st); }
  return h;
}
function sleep(sp, view, o0 = {}) {
  const k = sp.k, out = [], back = view === 1, sx = sp.sx;
  const tail = [[-56 * sx, -18], [-52 * sx, -8], [-22, -5], [26, -5]].map(([x, y]) => [x * k, y * k]);
  if (sp.tl) { if (back) { /* the tail lies along the front, drawn over the body */ } }
  out.push(F0.ell(-2 * k, -25 * k, 50 * k * sx, 25 * k, "fur"));
  out.push(...markings(sp, o0.coat, [-34 * k * sx, -25 * k], [30 * k * sx, -25 * k], 40 * k));
  out.push(F0.ell(-26 * k * sx, -22 * k, 27 * k * sx, 22 * k, "fur", { ln: true }));
  out.push(F0.ell(10 * k, -9 * k, 30 * k, 11 * k, "belly", { clip: true }));
  out.push(F0.cap([30 * k, -7 * k], [70 * k, -6 * k], 13 * k, 11 * k, "fur", { ln: true }));
  out.push(...collarOf(sp, [34 * k, -36 * k], [44 * k, -16 * k], { t: 0.5, w: 24 }));
  if (sp.tl) out.push(...tailOf({ ...sp, tl: 1 }, tail.map(([x, y]) => [x, y]), "fur").map((s) => ({ ...s, ln: true })));
  out.push(...settle(sp, new Fr(54 * k, -22 * k, 12, 1, sp.hsc), { back, eyes: "closed", mk: o0.coat }));
  return out;
}
function roll(sp, view, o0 = {}) {
  const k = sp.k, out = [], back = view === 1, sx = sp.sx;
  out.push(...tailOf({ ...sp, tl: 1 }, [[-46 * sx, -11], [-62 * sx, -3], [-74 * sx, -1]].map(([x, y]) => [x * k, y * k])));
  out.push(F0.cap([-34 * sx * k, -19 * k], [30 * sx * k, -19 * k], 38 * k, "fur"));
  out.push(F0.cap([-26 * sx * k, -29 * k], [24 * sx * k, -29 * k], 22 * k, "belly", { clip: true }));
  const up = (x0, x1, y1, near, hind) => { const r = [x0 * k, -33 * k], K = knee(r, [x1 * k, y1 * k], 24 * k, 24 * k, hind ? -1 : 1), w = sp.lw * k * 0.85; return [F0.cap(r, K.knee, w, w * 0.85, near ? "fur" : "ps", near ? { ln: true } : {}), F0.cap(K.knee, K.foot, w * 0.8, w * 0.7, near ? "fur" : "ps", near ? { ln: true } : {}), F0.ell(K.foot[0], K.foot[1] - 2 * k, 6 * k, 6 * k, near ? "fur" : "ps", near ? { ln: true } : {})]; };
  out.push(...up(-18 * sx, -38 * sx, -73, false, true), ...up(18 * sx, 40 * sx, -77, false, false));
  out.push(...up(-28 * sx, -50 * sx, -61, true, true), ...up(28 * sx, 52 * sx, -67, true, false));
  out.push(...collarOf(sp, [34 * sx * k, -13 * k], [44 * sx * k, -15 * k], { t: 0.3, w: 24 }));
  out.push(...settle(sp, new Fr(60 * sx * k, -19 * k, 150, -1, sp.hsc), { back, eyes: "happy", mouth: "open", mk: o0.coat }));
  return out;
}
function beg(sp, view, o0 = {}) {
  const k = sp.k, back = view === 1, out = [];
  const hip = [-24 * k, -50 * k], ch = [10 * k, -100 * k];
  out.push(...tailOf(sp, [[-34 * k, -46 * k], [-52 * k, -34 * k], [-60 * k, -50 * k]].map(([x, y]) => [x, y]), "fur").map((s) => s));
  out.push(...leg(sp, [-14 * k, -46 * k], [-10 * k, 0], false, true));
  out.push(F0.cap([6 * k, -92 * k], [30 * k, -92 * k], 13 * k, "ps"), F0.ell(34 * k, -84 * k, 6 * k, 8 * k, "ps"));
  out.push(F0.cap(hip, ch, sp.bw * k, "fur"), ...markings(sp, o0.coat, hip, ch, sp.bw * k), F0.cap([-18 * k, -50 * k], [4 * k, -92 * k], sp.bw * 0.32 * k, "belly", { clip: true }));
  out.push(F0.cap([8 * k, -94 * k], [22 * k, -114 * k], 28 * k, "fur"));
  out.push(...collarOf(sp, [8 * k, -94 * k], [22 * k, -114 * k], { t: 0.45, w: 28 }));
  out.push(F0.cap([-26 * k, -54 * k], [-38 * k, -30 * k], 26 * k, "fur", { ln: true }), F0.cap([-38 * k, -30 * k], [-32 * k, -6 * k], 15 * k, 12 * k, "fur", { ln: true }), F0.ell(-28 * k, -3 * k, 8 * k, 3.6 * k, "fur", { ln: true }));
  out.push(F0.cap([12 * k, -96 * k], [38 * k, -98 * k], 14 * k, 12 * k, "fur", { ln: true }), F0.ell(44 * k, -88 * k, 6.5 * k, 8.5 * k, "fur", { ln: true }));
  out.push(...head(sp, new Fr(32 * k, -128 * k, -10, 1, sp.hsc), { back, eyes: "open", mouth: "open", mk: o0.coat }));
  return out;
}
export function pose(id, name, view = 0, o = {}) { // o.coat: the coat's id, for its markings
  const sp = QUAD[id], p = name === "trick" ? sp.trick : name;
  let shapes = build(sp, p, view, o);
  const low = (l) => Math.max(...l.flat().filter((s) => s && (["fur", "ph", "ps", "belly"].includes(s.r) || s.ring) && !s.fx && s.sil !== false && !s.tail && !s.ghost).map((s) => s.bb[3]));
  const bot = low(shapes);
  if (Math.abs(bot) > 0.4) { Fr.DY = -bot; try { shapes = build(sp, p, view, o); } finally { Fr.DY = 0; } } // settle the pose on the floor
  return { shapes: shapes.filter(Boolean).flat(), support: { type: "ground", y: 0 }, trick: sp.trick };
}
export const QUAD_POSES = ["sleep", "sit", "walkA", "walkB", "happy", "trick"];
