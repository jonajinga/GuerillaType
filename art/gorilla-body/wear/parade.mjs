/* Parade dress of our own invention, as a marching band or a ringmaster might
   wear it: the frogged tunic, the striped trousers, the dress shoes, the white
   gloves, and the silk sash. No army's uniform, no rank, and no medals. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, blob, curve, f, pt, mix, rad, LINE, lo, hi } from "./shared.mjs";
import { trousersFront, bandAt, bandPath, trousersFar, trousersNear, shoesFront, shoeHooks, wearing, neckline, collarBand } from "./evening.mjs";

export const IDS = Object.freeze(["tunic", "paradetrousers", "dressshoes", "whitegloves", "sash2"]);
export const FAMILY = Object.freeze({ id: "parade", name: "Parade", garments: IDS });

const COLORS = {
  tunic: { name: "Teal", c0: "#1f6d74", c1: "#e3b440", c2: "#f4edd8", rim: { light: LINE, dark: "#6fb4b9" } },
  paradetrousers: { name: "Navy", c0: "#2e3452", c1: "#e3b440", c2: "#f4edd8", rim: { light: LINE, dark: "#8a93bd" } },
  dressshoes: { name: "Black", c0: "#302c36", c1: "#141217", c2: "#aaa4b8", rim: { light: LINE, dark: "#8f8999" } },
  whitegloves: { name: "White", c0: "#f7f4ed", c1: "#aaa291", c2: "#e3b440", rim: { light: LINE, dark: "#8f887a" } },
  sash2: { name: "Crimson", c0: "#c0405a", c1: "#8c2a40", c2: "#e3b440", rim: { light: LINE, dark: "#e88a9c" } },
};
const way = (name, c0, c1, c2) => ({ name, c0, c1, c2 });

/* ---- What the gloves of two families share. ---- */

/* The middle and the half size of a path, from the numbers in it. */
function around(d) {
  const n = [...d.matchAll(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g)].map((m) => [+m[1], +m[2]]);
  const xs = n.map((p) => p[0]), ys = n.map((p) => p[1]);
  if (/a/.test(d)) { const [x, y] = n[0], r = +d.match(/a(-?\d*\.?\d+)/)[1]; return { c: [x + r, y], r }; }
  const c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  return { c, r: (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys)) / 4 };
}
/* Dresses every hand on the figure that lies near one of these arms. Each arm
   is { E, W, r }, its elbow, wrist, and the wrist's half width, and `far` for
   the shaded one. make(ops to push before the hand, arm, hand, C) returns the
   ops that stand in for the hand's own. */
export function onHands(ops, arms, C, make) {
  for (let i = ops.length - 1; i >= 0; i--) {
    const p = ops[i];
    if (p.part !== "hand" || p.gloved) continue;
    let end = i + 1, thumb = null, lines = null;
    if (ops[end] && ops[end].part === "thumb") thumb = ops[end++];
    if (ops[end] && ops[end].stroke === "paper" && !ops[end].part) lines = ops[end++];
    const h = around(p.d), dist = (a) => Math.hypot(a.W[0] - h.c[0], a.W[1] - h.c[1]);
    const arm = arms.reduce((a, b) => (dist(b) < dist(a) ? b : a));
    if (dist(arm) > h.r * 2.6) continue;
    /* A round fist's arcs are redrawn in straight steps, which can be flattened. */
    const d = /a/.test(p.d) && h.c[1] + h.r > -5 ? S.cap(h.c, h.r, h.c, h.r) : p.d;
    const made = make(arm, { d, thumb: thumb && thumb.d, lines: lines && lines.d, ...h }, arm.far ? { ...C, c0: lo(C.c0), c1: lo(C.c1), c2: lo(C.c2) } : C);
    /* Nothing worn goes under the ground: the glove's lower edge is flattened, as the bare fist's is. */
    ops.splice(i, end - i, ...made.map((o) => (/[Aa]/.test(o.d) ? o : { ...o, d: S.ground(o.d, 8) })));
  }
}
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const go = (p, u, along, across = 0) => [p[0] + u[0] * along - u[1] * across, p[1] + u[1] * along + u[0] * across];
export const flat = (a, ra, b, rb) => { const u = unit(a, b); return `M${pt(go(a, u, 0, ra))}L${pt(go(a, u, 0, -ra))}L${pt(go(b, u, 0, -rb))}L${pt(go(b, u, 0, rb))}Z`; };
/* A shape with its outline, on the ground or above it. */
export const edged = (d, fill, rim, w = 6.5, min, part = "glove") => [{ d, stroke: rim || LINE, w, ...(min ? { min } : {}) }, { d, fill, part, gloved: true, ...(min ? { min } : {}) }];

/* The first stroke of a hand's finger lines, as its way and the lines' starts. */
export function fingers(h, arm) {
  const n = h.lines ? [...h.lines.matchAll(/M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)/g)].map((m) => m.slice(1).map(Number)).map((l) => (Math.hypot(l[0] - arm.E[0], l[1] - arm.E[1]) <= Math.hypot(l[2] - arm.E[0], l[3] - arm.E[1]) ? l : [l[2], l[3], l[0], l[1]])) : [];
  if (!n.length) { const u = unit(arm.E, arm.W); return { u, starts: [-0.4, 0, 0.4].map((k) => go(h.c, u, h.r * 0.1, h.r * k)) }; }
  return { u: unit([n[0][0], n[0][1]], [n[0][2], n[0][3]]), starts: n.map((l) => [l[0], l[1]]) };
}
/* Lines drawn in toward a middle, so that none pokes past a glove's edge. */
export const within = (d, c, k) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => pt(mix(c, [+x, +y], k)));
/* A white cotton glove over one hand. */
function cotton(arm, h, C) {
  const u = unit(arm.E, arm.W), a = go(arm.W, u, -h.r * 1.42), b = go(arm.W, u, -h.r * 0.3);
  /* The wrist: a short flared cuff with its hem and button. */
  const out = [...edged(flat(a, arm.r + 5, b, arm.r + 1), C.c0, C.rim)];
  out.push({ d: `M${pt(go(a, u, 6, arm.r + 4))}L${pt(go(a, u, 6, -arm.r - 4))}`, stroke: C.c1, w: 3, min: 120 });
  out.push({ d: capsule(go(a, u, 9, arm.r * 0.3), 4.6, go(a, u, 9, arm.r * 0.3), 4.6), fill: C.c2, stroke: LINE, w: 2, min: 90 });
  out.push(...edged(h.d, C.c0, C.rim, 7.5));
  if (h.thumb) out.push(...edged(h.thumb, C.c0, C.rim, 6));
  if (arm.side) {
    /* In profile the whole back of the fist shows: the three stitched lines
       run up it from the wrist, and nothing else. */
    out.push({ d: [-0.36, 0, 0.36].map((k) => `M${pt(go(h.c, u, -h.r * 0.34, h.r * k * 0.9))}L${pt(go(h.c, u, h.r * 0.4, h.r * k))}`).join(""), stroke: C.c1, w: 3.2, min: 56 });
    return out;
  }
  if (h.lines) out.push({ d: within(h.lines, h.c, 0.82), stroke: C.c1, w: 3, min: 56 });
  /* Three lines of stitching up the back, above the fingers. */
  const F_ = fingers(h, arm), mid = F_.starts[1] || h.c;
  out.push({ d: F_.starts.map((p) => { const q = mix(mid, p, 0.62); return `M${pt(mix(h.c, go(q, F_.u, -h.r * 0.76), 0.82))}L${pt(mix(h.c, go(q, F_.u, -h.r * 0.42), 0.82))}`; }).join(""), stroke: C.c1, w: 3.2, min: 96 });
  return out;
}

/* ---- What a coat covers. ---- */
/* An epaulette would stand out through anything worn over the tunic. No hook
   is told what else is worn, so each garment whose slot is "over" is watched:
   its hooks mark the drawing and take out any epaulette already on it, and
   none is drawn on a marked one. The watch is set at the tunic's first hook,
   which runs before any coat's, once every family has loaded. */
const WATCHED = new WeakSet();
function watchCoats() {
  for (const [id, front] of Object.entries(WEAR3)) if (front.slot === "over") for (const def of [front, WEAR_SIDE[id]]) {
    if (!def || WATCHED.has(def)) continue;
    WATCHED.add(def);
    for (const hook of ["far", "leg", "trunk", "farfore", "arm", "over"]) if (def[hook]) {
      const draw = def[hook];
      def[hook] = (ops, ...rest) => { ops.coated = true; for (let i = ops.length - 1; i >= 0; i--) if (ops[i].epaulette) ops.splice(i, 1); draw(ops, ...rest); };
    }
  }
}
function shoulderPiece(ops, draw) {
  if (ops.coated) return;
  const from = ops.length;
  draw();
  for (let i = from; i < ops.length; i++) ops[i].epaulette = true;
}
/* A top's sleeve hooks, the first of them also setting the watch. */
const watching = (hooks) => ({ ...hooks, far(...args) { watchCoats(); hooks.far(...args); } });

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, off, tube, poly, run, shear, fuzz, frame, neck, girth, sleeves, under, creases } = F;
  /* A cord of braid: dark under, gold over. */
  const cord = (ops, d, C, w = 7, min = 56) => { stitch(ops, d, LINE, w + 4.5, min); stitch(ops, d, C.c1, w, min); };
  /* An epaulette: a stiff pad on the shoulder's top, its fringe hanging from
     the outer end. s is the side it faces. */
  function pad(ops, at, size, s, tilt, C, shade) {
    const c1 = shade ? lo(C.c1) : C.c1, q = (x, y) => { const c = Math.cos(rad(tilt)), n = Math.sin(rad(tilt)); return [at[0] + (x * c - y * n) * s * size, at[1] + (x * n + y * c) * size]; };
    /* Fringe: a scalloped skirt of threads under the outer end. */
    let d = `M${pt(q(-4, -4))}`;
    const hang = [[4, 18], [11, 24], [18, 27], [25, 28], [32, 27], [38, 22]];
    d += `L${pt(q(-4, 14))}`; for (const [x, y] of hang) d += `Q${pt(q(x - 3.5, y + 7))} ${pt(q(x + 2, y))}`; d += `L${pt(q(40, 2))}Z`;
    inked(ops, d, c1, { min: 56, part: "fringe" }, 5);
    for (const [x, y] of hang.slice(0, 5)) stitch(ops, `M${pt(q(x + 2, 10))}L${pt(q(x + 2, y - 1))}`, lo(lo(c1)), 2.4, 120);
    inked(ops, `M${pt(q(-26, -6))}C${pt(q(-20, -16))} ${pt(q(8, -18))} ${pt(q(30, -11))}C${pt(q(46, -6))} ${pt(q(48, 10))} ${pt(q(34, 12))}C${pt(q(20, 4))} ${pt(q(-2, 4))} ${pt(q(-24, 4))}Z`, c1, { min: 40, part: "epaulette" }, 6, C.rim);
    stitch(ops, `M${pt(q(-16, -3))}Q${pt(q(8, -11))} ${pt(q(30, -3))}`, lo(c1), 3, 100);
    ops.push({ d: ball(q(32, 0), 5 * size), fill: shade ? lo(C.c2) : C.c2, stroke: LINE, w: 2.2, min: 90 });
  }
  const epaulette = (ops, ...rest) => shoulderPiece(ops, () => pad(ops, ...rest));
  Object.assign(WEAR3, {
    tunic: { name: "Parade tunic", slot: "top", colors: COLORS.tunic, covers: ["trunk"],
      ways: [way("Scarlet", "#a82f36", "#e3b440", "#f4edd8"), way("Plum", "#5c3372", "#d9d3e6", "#f4edd8"), way("Cream", "#ece3c8", "#2f5c8a", "#2f5c8a")],
      ...watching(sleeves(5, 0.86, (ops, a, C) => {
        creases(ops, a, lo(lo(C.c0)));
        const u = unit(a.E, a.e), s = off(a.e, u, -20, 0);
        inked(ops, tube(s, a.rc + 1.5, off(a.e, u, 2, 0), a.rc + 1), lo(C.c0), { min: 64 }, 5.5, C.rim);
        /* A looped braid running round the cuff. */
        const at = (d, k) => off(off(a.e, u, d, 0), u, 0, a.rc * k);
        cord(ops, `M${pt(at(-19, 1))}L${pt(at(-19, -1))}`, C, 4, 64);
        cord(ops, `M${pt(at(-7, 0.95))}Q${pt(at(-16, 0.64))} ${pt(at(-7, 0.32))}Q${pt(at(2, 0))} ${pt(at(-7, -0.32))}Q${pt(at(-16, -0.64))} ${pt(at(-7, -0.95))}`, C, 3, 110);
        if (!a.far) epaulette(ops, off(a.S, [0, 1], -a.ra * 0.66, a.ra * 0.14), Math.max(0.78, Math.min(1.12, a.ra / 40)), -1, -4, C);
      })),
      trunk(ops, T, C) { under(ops, T); const Fr = frame(T), { P } = Fr, y1 = T.hc[1] + 6, n = neck(T), w = girth(T), dark = lo(lo(C.c0));
        inked(ops, Fr.shell(5, y1), C.c0, { part: "coat" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 3))}${run([P(1, T.yc + 26, 3), P(1, T.yw, 3), P(1, y1 - 2, 3)])}L${pt(P(0.5, y1 + 3))}${run([P(0.5, y1 + 3), P(0.68, T.yw), P(1, T.yc + 26, 3)])}Z`, fill: lo(C.c0), min: 96 });
        /* Piping down the front's edge and round the hem. */
        const front = [n[1] + 20, T.yc + 20, (T.yc + y1) / 2 + 10, y1 + 8].map((y) => [Fr.mid(y), y]);
        stitch(ops, curve(front), LINE, 9, 56); stitch(ops, curve(front), C.c2, 4, 56);
        stitch(ops, curve([P(-0.97, y1 - 10), P(-0.5, y1 - 3), P(0, y1), P(0.5, y1 - 3), P(0.97, y1 - 10)]), C.c2, 3.6, 90);
        /* The frogging: rows of cord, shorter toward the waist, each end a
           loop round a brass button. */
        const top = T.yc + 8, step = Math.max(24, (y1 - 36 - top) / 3);
        [0.7, 0.6, 0.5, 0.42].forEach((u, i) => {
          const y = top + i * step, m = [Fr.mid(y), y + 5], a = P(-u, y - 3), b = P(u, y - 3), min = i % 2 ? 80 : 48;
          const row = curve([a, mix(a, m, 0.5), m, mix(m, b, 0.5), b]);
          cord(ops, row, C, 6.5, min);
          for (const [p, s] of [[a, -1], [b, 1]]) { cord(ops, `M${pt(p)}c${f(s * 4)},-11 ${f(s * 19)},-9 ${f(s * 16)},1c${f(-s * 2)},9 ${f(-s * 13)},9 ${f(-s * 16)},-1`, C, 3.6, 110);
            ops.push({ d: ball([p[0] + s * 3, p[1]], 7), fill: C.c1, stroke: LINE, w: 2.8, min }); ops.push({ d: ball([p[0] + s * 1, p[1] - 2], 2.2), fill: C.c2, min: 150 }); }
          /* The knot where the two halves meet. */
          ops.push({ d: ball(m, 5.5), fill: C.c1, stroke: LINE, w: 2.6, min: 100 });
        });
        /* The far shoulder's epaulette. */
        epaulette(ops, [T.Sf[0] - 4, T.Sf[1] - 12], 0.8 * Math.max(0.8, w), 1, 14, C, true);
        /* A high stand collar, piped, closed at the throat. */
        const c = [n[0], n[1] + 2];
        inked(ops, `M${pt([c[0] - 68 * w, c[1] - 42])}Q${pt([c[0] - 48 * w, c[1] - 2])} ${pt([c[0], c[1] + 4])}Q${pt([c[0] + 48 * w, c[1] - 2])} ${pt([c[0] + 68 * w, c[1] - 42])}L${pt([c[0] + 76 * w, c[1] - 14])}Q${pt([c[0] + 52 * w, c[1] + 32])} ${pt([c[0], c[1] + 36])}Q${pt([c[0] - 52 * w, c[1] + 32])} ${pt([c[0] - 76 * w, c[1] - 14])}Z`, lo(C.c0), { min: 40, part: "collar" }, 6, C.rim);
        const rim = `M${pt([c[0] - 72 * w, c[1] - 19])}Q${pt([c[0] - 50 * w, c[1] + 24])} ${pt([c[0], c[1] + 28])}Q${pt([c[0] + 50 * w, c[1] + 24])} ${pt([c[0] + 72 * w, c[1] - 19])}`;
        cord(ops, rim, C, 4.5, 64);
        stitch(ops, `M${pt([c[0], c[1] + 5])}L${pt([c[0], c[1] + 34])}`, LINE, 3.6, 90);
      },
    },
    paradetrousers: { name: "Parade trousers", slot: "legs", colors: COLORS.paradetrousers,
      ways: [way("Scarlet", "#a82f36", "#f4edd8", "#e3b440"), way("Cream", "#ece3c8", "#2f5c8a", "#e3b440"), way("Plum", "#5c3372", "#d9d3e6", "#e3b440")],
      leg(ops, J, C) { F.within(ops, J, () => {
        const { legs, P, waist, crotch } = trousersFront(ops, J, C, { to: 0.66, g: 5 }), dark = lo(lo(C.c0));
        for (const L of legs) {
          const inset = (p, k) => [p[0] - L.dir * k, p[1]], line = curve([inset(P(L.dir, waist + 4, 5), 14), inset(L.hip, 16), inset(L.out, 17), inset(L.eo, 13)]);
          stitch(ops, line, LINE, 23, 40); stitch(ops, line, C.c1, 17, 40); stitch(ops, line, C.c2, 4, 110);
          const from = mix(L.H, L.K, 0.3), knee = [L.K[0] - L.dir * L.b * 0.15, L.K[1]], foot = [(L.eo[0] + L.ei[0]) / 2, (L.eo[1] + L.ei[1]) / 2 + 2];
          stitch(ops, `M${pt(from)}L${pt(knee)}L${pt(foot)}`, dark, 3.4, 110);
          stitch(ops, `M${pt([L.ei[0] + L.dir * 3, L.ei[1] - 9])}Q${pt([foot[0], foot[1] - 5])} ${pt([foot[0] + L.dir * 9, foot[1] - 11])}`, LINE, 3.4, 110);
        }
        stitch(ops, `M${pt(crotch)}L${pt([crotch[0], waist + 30])}`, dark, 3.6, 96);
        for (const s of [-1, 1]) stitch(ops, `M${pt([crotch[0] + s * 8, crotch[1] - 6])}q${f(s * 14)},-9 ${f(s * 30)},-9`, dark, 3, 140);
        inked(ops, bandPath(P, waist), dark, { min: 40 }, 5.5, C.rim);
        const b = bandAt(P, waist, 0.08); inked(ops, poly([[b[0] - 9, b[1] + 1], [b[0] + 9, b[1] + 2], [b[0] + 9, b[1] + 15], [b[0] - 9, b[1] + 14]]), C.c1, { min: 90 }, 4.5);
      }); },
    },
    dressshoes: { name: "Dress shoes", slot: "feet", colors: COLORS.dressshoes,
      ways: [way("Chestnut", "#7b4326", "#3a1d0e", "#e6b98a"), way("Oxblood", "#5f2029", "#2a0b10", "#d99aa0"), way("Cream", "#e6ddc4", "#6d5a3c", "#ffffff")],
      leg(ops, J, C) { F.within(ops, J, () => shoesFront(ops, J, C, (ops, { X, rx, toe, tx, dir }) => {
        /* A cap toe, three laces, and a soft shine. */
        stitch(ops, `M${pt([X(rx * 0.78), -7])}Q${pt([X(rx * 0.68), -17])} ${pt([X(rx * 0.9), -23])}`, C.c1, 4, 64);
        stitch(ops, [0, 1].map((i) => `M${pt([X(rx * (0.02 + i * 0.2)), -28 + i * 3])}L${pt([X(rx * (0.2 + i * 0.2)), -19 + i * 3])}`).join(""), C.c2, 3.2, 110);
        stitch(ops, `M${pt([X(rx * 0.98), -19])}Q${pt([X(toe - 8), -18])} ${pt([X(toe - 4), -12])}`, C.c2, 3.6, 80);
      }, 1)); },
    },
    whitegloves: { name: "White gloves", slot: "hands", colors: COLORS.whitegloves,
      ways: [way("Ivory", "#eadfc2", "#a08d66", "#8a3346"), way("Black", "#2f2c36", "#8d879c", "#e3b440"), way("Fawn", "#c8a071", "#7c5830", "#f4edd8")],
      over(ops, J, C) { const r = J.B.wr; onHands(ops, [{ E: J.En, W: J.Wn, r: r * 1.04 }, { E: J.Ef, W: J.Wf, r: r * 0.95, far: false }], C, cotton); },
    },
    sash2: { name: "Silk sash", slot: "across", colors: COLORS.sash2,
      ways: [way("Gold", "#d9a62e", "#9c7115", "#8c2a40"), way("Sky", "#6fa8d8", "#3f719c", "#f4edd8"), way("Ivory", "#ece3c8", "#b9a97c", "#a82f36")],
      trunk(ops, T, C) { F.within(ops, T, () => { const Fr = frame(T), { P } = Fr, a = P(-0.66, T.sc[1] + 4, 5), k = P(0.78, T.hc[1] - 18, 4), w = 26 * Math.max(0.8, Math.min(1.1, T.B.cw / 100));
        const m = [Fr.mid(T.yw) + 8, (a[1] + k[1]) / 2 + 30], q = (p, x, y) => [p[0] + x, p[1] + y];
        const band = `M${pt(q(a, -w * 0.4, -6))}L${pt(q(a, w, -18))}Q${pt(q(m, w * 0.9, -w * 0.9))} ${pt(q(k, 6, -w * 0.8))}L${pt(q(k, -8, w * 0.6))}Q${pt(q(m, -w * 0.5, w * 0.7))} ${pt(q(a, -w * 0.4, -6))}Z`;
        inked(ops, band, C.c0, { part: "sash" }, 7, C.rim);
        /* The silk's folds, one dark and one bright. */
        stitch(ops, `M${pt(q(a, w * 0.12, -4))}Q${pt(q(m, -w * 0.12, w * 0.18))} ${pt(q(k, -8, w * 0.12))}`, C.c1, 5, 64);
        stitch(ops, `M${pt(q(a, w * 0.58, -10))}Q${pt(q(m, w * 0.42, -w * 0.45))} ${pt(q(k, -6, -w * 0.38))}`, hi(C.c0), 4.5, 110);
        /* Two ends hanging from the hip, cut slant and fringed. */
        const short = Math.min(1, Math.max(0.15, (-k[1] - 22) / 70));
        for (const [dx, len, s] of [[-12, 70, -1], [14, 56, 1]]) { const t = q(k, dx * 0.3, 4), e = q(k, dx * 1.6, len * short);
          inked(ops, `M${pt(q(t, -8, 0))}C${pt(q(t, -10 + dx, len * 0.4))} ${pt(q(e, -14, -18))} ${pt(q(e, -13, -2))}L${pt(q(e, 13, s * 6 - 4))}C${pt(q(e, 9, -26))} ${pt(q(t, 14, len * 0.3))} ${pt(q(t, 9, 0))}Z`, s < 0 ? C.c0 : C.c1, { part: "sash" }, 6.5, C.rim);
          const fr = [-10, -3, 4, 11].map((x) => `M${pt(q(e, x, -2 + s * x * 0.25))}l${f(x * 0.08)},12`).join(""); stitch(ops, fr, LINE, 7, 64); stitch(ops, fr, C.c2, 3.6, 64);
          stitch(ops, `M${pt(q(e, -12, -9))}L${pt(q(e, 12, s * 5 - 11))}`, C.c2, 3.6, 100); }
        /* The knot. */
        inked(ops, blob([q(k, -17, -10), q(k, 4, -18), q(k, 19, -6), q(k, 12, 13), q(k, -10, 12)], 0.9), C.c0, { part: "sash" }, 6.5, C.rim);
        stitch(ops, `M${pt(q(k, -9, -9))}Q${pt(q(k, 3, -1))} ${pt(q(k, 1, 11))}M${pt(q(k, 15, -5))}Q${pt(q(k, 4, -3))} ${pt(q(k, -1, 3))}`, C.c1, 3.6, 80);
      }); },
    },
  });
}

/* ---- From the side. ---- */
{
  const { dk, inked, stitch, ball, go, tube, poly, line, run, seg, shear, fuzz, find, frame, body, nape, round, arc, trunkCloth, sleeves, creases, cuff, cap } = S;
  const cord = (ops, d, C, w = 7, min = 56) => { stitch(ops, d, LINE, w + 4.5, min); stitch(ops, d, C.c1, w, min); };
  const piping = (ops, L, t, C) => {
    /* A flat strip on the outer seam, a sixth of the leg wide, its ends cut
       square. It turns the knee on a short curve, inside the leg's outline. */
    const { u, v, e, ra, rb, rc } = t, w = (ra + rb) / 6;
    const s = `M${pt(go(L.H, v, ra * 0.3))}L${pt(go(L.K, v, -rb * 0.55))}Q${pt(L.K)} ${pt(go(L.K, u, rb * 0.55))}L${pt(go(e, u, -4))}`;
    stitch(ops, s, LINE, w + 4, 40, { cap: "butt" }); stitch(ops, s, C.c1, w, 40, { cap: "butt" });
    stitch(ops, `M${pt(go(e, u, -10, -rc))}Q${pt(go(e, u, -5, -rc * 0.3))} ${pt(go(e, u, -11, rc * 0.3))}`, LINE, 3.4, 110);
  };
  /* The pad and its fringe on the near shoulder, over the sleeve's head. */
  const epaulette = (ops, a, C) => shoulderPiece(ops, () => pad(ops, a, C));
  function pad(ops, a, C) {
    const u = unit(a.S, a.E), size = Math.max(0.8, Math.min(1.15, a.ra / 38)), c = go(a.S, u, -a.ra * 0.62);
    const n = unit(a.S, a.E), tilt = Math.max(-22, Math.min(22, -n[0] * 24));
    const q = (x, y) => { const k = Math.cos(rad(tilt)), s = Math.sin(rad(tilt)); return [c[0] + (x * k - y * s) * size, c[1] + (x * s + y * k) * size]; };
    const hang = [-30, -18, -6, 6, 18];
    let d = `M${pt(q(-30, -2))}L${pt(q(-32, 18))}`; for (const x of hang) d += `Q${pt(q(x + 4, 33))} ${pt(q(x + 10, 21))}`; d += `L${pt(q(30, -2))}Z`;
    inked(ops, d, C.c1, { min: 56, part: "fringe" }, 5);
    stitch(ops, hang.slice(1).map((x) => `M${pt(q(x - 2, 9))}L${pt(q(x - 2, 21))}`).join(""), lo(lo(C.c1)), 2.4, 120);
    inked(ops, `M${pt(q(-34, 6))}C${pt(q(-36, -14))} ${pt(q(-16, -18))} ${pt(q(2, -17))}C${pt(q(22, -18))} ${pt(q(36, -10))} ${pt(q(34, 6))}Q${pt(q(0, 12))} ${pt(q(-34, 6))}Z`, C.c1, { min: 40, part: "epaulette" }, 6, C.rim);
    stitch(ops, `M${pt(q(-24, -2))}Q${pt(q(0, -12))} ${pt(q(24, -2))}`, lo(C.c1), 3, 100);
    ops.push({ d: ball(q(0, -1), 5 * size), fill: C.c2, stroke: LINE, w: 2.2, min: 90 });
  }
  Object.assign(WEAR_SIDE, {
    dressshoes: { z: Z.feet, colors: COLORS.dressshoes,
      ...shoeHooks((ops, q, C) => {
        stitch(ops, `M${pt(q(1.02, 11))}Q${pt(q(0.94, 1))} ${pt(q(1.16, -5))}`, C.c1, 4, 64);
        stitch(ops, [0, 1].map((i) => seg(q(0.3 + i * 0.3, -8), q(0.5 + i * 0.3, -1))).join(""), C.c2, 3.2, 110);
        stitch(ops, `M${pt(q(1.3, 0))}Q${pt(q(1.56, 1))} ${pt(q(1.68, 7))}`, C.c2, 3.6, 80);
      }, 1),
    },
    paradetrousers: { z: Z.legs, colors: COLORS.paradetrousers,
      far(ops, J, C) { trousersFar(ops, J, C, piping, 5); },
      leg(ops, J, T, C) { trousersNear(ops, J, T, C, piping, (ops, R, W) => inked(ops, poly([R.P(W - 2, 0.86), R.P(W - 2, 0.98), R.P(W - 17, 0.98), R.P(W - 17, 0.86)]), C.c1, { min: 90 }, 4.5), 5); },
    },
    tunic: { z: Z.knit, g: 5, colors: COLORS.tunic,
      ...watching(sleeves(5, 0.86, (ops, a, C) => {
        creases(ops, a, dk(C.c0), 90);
        const { u } = cuff(ops, a, lo(C.c0), 20, 1.5), at = (d, k) => go(a.e, u, d, a.rc * k);
        cord(ops, seg(at(-19, 1), at(-19, -1)), C, 4, 64);
        cord(ops, `M${pt(at(-7, 0.95))}Q${pt(at(-16, 0.64))} ${pt(at(-7, 0.32))}Q${pt(at(2, 0))} ${pt(at(-7, -0.32))}Q${pt(at(-16, -0.64))} ${pt(at(-7, -0.95))}`, C, 3, 110);
        if (!a.far) epaulette(ops, a, C);
      })),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.1, { d, R, fv, bv } = body(T, 5, h), { at, tor } = T, dark = dk(C.c0);
        inked(ops, d + nape(T, 5), C.c0, { part: "coat" }, 8, C.rim);
        stitch(ops, curve([R.P(tor * 0.82, 0.05), R.P(tor * 0.5, 0.2), R.P(h + 6, 0.24)]), dark, 3.4, 110);
        /* Piping up the front and round the hem. */
        const us = [tor * 0.9, tor * 0.66, tor * 0.42, tor * 0.2, h + 4], edge = curve(us.map((u) => at(u, (u < h + 6 ? fv - 6 : R.fore(u)) - 2)));
        stitch(ops, edge, LINE, 9, 56); stitch(ops, edge, C.c2, 4, 56);
        stitch(ops, curve([at(h + 9, bv + 3), at(h + 3, (bv + fv) / 2), at(h + 9, fv - 6)]), C.c2, 3.6, 90);
        /* The frogging: each cord runs from the front round to the side. */
        const top = tor * 0.72, step = (top - h - 30) / 3;
        [0.46, 0.53, 0.6, 0.66].forEach((k, i) => {
          const u = top - i * step, a = R.P(u + 2, k), m = R.P(u - 3, (k + 1) / 2), b = R.P(u, 1, -2), min = i % 2 ? 80 : 48;
          cord(ops, curve([a, m, b]), C, 6.5, min);
          const o = R.uv(a);
          cord(ops, `M${pt(a)}C${pt(at(o[0] + 11, o[1] - 6))} ${pt(at(o[0] + 3, o[1] - 22))} ${pt(at(o[0] - 3, o[1] - 14))}Q${pt(at(o[0] - 9, o[1] - 6))} ${pt(a)}`, C, 3.6, 110);
          ops.push({ d: ball(a, 7), fill: C.c1, stroke: LINE, w: 2.8, min });
          ops.push({ d: ball(b, 5.5), fill: C.c1, stroke: LINE, w: 2.6, min: 100 });
        });
        /* The high collar, piped, standing round the base of the neck. */
        const at_ = neckline(T), low = (p) => [p[0] - at_.up[0] * 24 + at_.out[0] * 4, p[1] - at_.up[1] * 24 + at_.out[1] * 4], N = { ...at_, back: low(at_.back), throat: low(at_.throat) };
        inked(ops, collarBand(N, 16), lo(C.c0), { min: 40, part: "collar" }, 6, C.rim);
        const rise = (p, k) => [p[0] + N.up[0] * k, p[1] + N.up[1] * k];
        cord(ops, `M${pt(rise(N.back, 7))}Q${pt(rise(mix(N.back, N.throat, 0.55), 1))} ${pt(rise(N.throat, 7))}`, C, 4, 64);
      }); },
    },
    sash2: { z: 4.5, g: 7, colors: COLORS.sash2,
      leg(ops, J, T, C) {
        const R = frame(T), { at, tor, cd } = T, L = T.legs[0], w = 24 * Math.max(0.8, Math.min(1.1, T.B.cw / 100));
        /* The knot at the hip, where the thigh begins. */
        const len = Math.hypot(L.K[0] - L.H[0], L.K[1] - L.H[1]), thigh = unit(L.H, L.K), k = [L.H[0] + thigh[0] * len * 0.14 + T.thick[0] * 0.3, Math.min(-16, L.H[1] + thigh[1] * len * 0.14 - 4)];
        const o = R.uv(k), top = [at(tor * 1.04, -cd * 0.2), at(tor * 1.0, cd * 0.2)];
        const under_ = [at(tor * 0.72, cd * 0.12), at(tor * 0.42, R.fore(tor * 0.42) * 0.4), at(o[0] + 4, o[1] - w * 0.6)], over_ = [at(o[0] + w * 0.8, o[1] + 6), at(tor * 0.54, R.fore(tor * 0.54) * 0.7), at(tor * 0.82, cd * 0.5)];
        const band = `${curve([top[0], ...under_])}${run([under_[2], k, over_[0]])}${run([over_[0], over_[1], over_[2], top[1]])}Z`;
        inked(ops, band, C.c0, { part: "sash" }, 7, C.rim);
        stitch(ops, curve([at(tor * 0.96, -cd * 0.04), at(tor * 0.6, R.fore(tor * 0.6) * 0.4), at(o[0] + 8, o[1] - 3)]), C.c1, 5, 64);
        stitch(ops, curve([at(tor * 0.98, cd * 0.1), at(tor * 0.62, R.fore(tor * 0.62) * 0.58), at(o[0] + 12, o[1] + 4)]), hi(C.c0), 4.5, 110);
        /* Two ends, a hand long, lying down the thigh and swung a little back
           on the move. They stop well short of the knee. */
        const hand = Math.min(T.B.hand * 1.5, len * 0.46, Math.max(10, -k[1] - 18)), lie = Math.atan2(thigh[1], thigh[0]) + (T.gait ? 0.3 : 0);
        for (const [turn_, long, s] of [[0.2, 1, 1], [-0.16, 0.78, -1]]) {
          const v = [Math.cos(lie + turn_), Math.sin(lie + turn_)], n = [-v[1], v[0]], q = (a, c) => [k[0] + v[0] * a + n[0] * c, Math.min(-6, k[1] + v[1] * a + n[1] * c)], end = hand * long;
          inked(ops, `M${pt(q(2, -6))}L${pt(q(end - 2, -10))}L${pt(q(end + s * 4, 10))}L${pt(q(2, 6))}Z`, s > 0 ? C.c0 : C.c1, { part: "sash" }, 5.5, C.rim);
          const fr = [-7, -1, 5].map((x) => `M${pt(q(end + (x * s) / 5 - 1, x + 1))}L${pt(q(end + 9, x + 1))}`).join(""); stitch(ops, fr, LINE, 6.5, 64); stitch(ops, fr, C.c2, 3.2, 64); }
        const c = (x, y) => [k[0] + x, Math.min(-6, k[1] + y)];
        inked(ops, blob([c(-13, -8), c(3, -13), c(14, -4), c(8, 10), c(-9, 9)], 0.9), C.c0, { part: "sash" }, 6, C.rim);
        stitch(ops, `M${pt(c(-7, -7))}Q${pt(c(3, -1))} ${pt(c(1, 8))}`, C.c1, 3.6, 80);
        S.lift(ops, true);
      },
    },
    whitegloves: { z: 5, colors: COLORS.whitegloves,
      far(ops, J, C) { onHands(ops, [{ E: J.arm.E, W: J.arm.W, r: J.B.wr * 0.94, far: true, side: true }], C, cotton); },
      over(ops, T, limbs, C) { onHands(ops, [{ E: limbs.arms[0].E, W: limbs.arms[0].W, r: T.B.wr, side: true }], C, cotton); },
    },
  });
}
