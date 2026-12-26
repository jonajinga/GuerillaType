/* Sport clothes: the track jacket, the jersey, the shorts, the running
   shoes, and the wristbands. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, blob, curve, f, pt, mix, blend, LINE, lo } from "./shared.mjs";
import { neckline, collarBand } from "./evening.mjs";

export const IDS = Object.freeze(["trackjacket", "jersey", "shorts", "runners", "wristbands"]);
export const FAMILY = Object.freeze({ id: "sport", name: "Sport", garments: IDS });

const rim = (dark) => ({ light: LINE, dark });
/* The front and the side wear the same colors: the cloth, its trim, and on a
   shoe the side panel and laces. */
const COLORS = {
  trackjacket: { name: "Green", c0: "#23705f", c1: "#f2ede0", c2: "#c9ced3", rim: rim("#6cb5a2") },
  jersey: { name: "Red", c0: "#c2462e", c1: "#f4ecda", rim: rim("#e58a72") },
  shorts: { name: "Navy", c0: "#2f4a73", c1: "#f2ede0", rim: rim("#8aa6d6") },
  runners: { name: "White", c0: "#d9dde1", c1: "#f7f3e8", c2: "#c2462e", rim: rim("#d9dde1") },
  wristbands: { name: "White", c0: "#f0ebdd", c1: "#c2462e", rim: rim("#f0ebdd") },
};
const way = (name, c0, c1, c2, dark) => Object.freeze({ name, c0, c1, ...(c2 ? { c2 } : {}), rim: rim(dark) });
const WAYS = {
  trackjacket: [way("Navy", "#27406b", "#f2ede0", "#c9ced3", "#849fd0"), way("Wine", "#7c2f45", "#f0d9a0", "#d9c38a", "#cf7d95"), way("Black", "#2b2d31", "#e0b13a", "#c9ced3", "#90959d")],
  jersey: [way("Sky", "#6ea8d8", "#ffffff", null, "#6ea8d8"), way("Pine", "#2f6b45", "#f0d060", null, "#74b48c"), way("Plum", "#6a3f78", "#f4ecda", null, "#b48ac4")],
  shorts: [way("Black", "#27282c", "#c9ced3", null, "#8f949c"), way("Red", "#a83a2a", "#f4ecda", null, "#df8573"), way("Grey", "#8b9096", "#1f2a44", null, "#a9aeb4")],
  runners: [way("Coal", "#34373d", "#e9e4d6", "#e0a92e", "#979ca6"), way("Blue", "#3567a8", "#f4f1e8", "#f2c230", "#80abe2"), way("Sand", "#cbb184", "#f7f1df", "#2f6b5a", "#cbb184")],
  wristbands: [way("Red", "#b83c2c", "#f4ecda", null, "#e07d6c"), way("Blue", "#2f5f9e", "#ffffff", null, "#7fa9e0"), way("Black", "#27282c", "#e0b13a", null, "#8f949c")],
};

/* A short sleeve leaves the forearm its own fur: the dressing
   takes every tuft off an arm, so put back all but the upper arm's. */
function keepFore(ops, part, draw) {
  const i = ops.findIndex((p) => p.part === part);
  if (i < 0) return draw();
  const seen = {}, keep = ops.slice(i).filter((p) => (p.part === "tuft" || p.part === "hair") && (seen[p.part] = (seen[p.part] || 0) + 1) > 1);
  draw();
  const j = ops.findIndex((p) => p.part === part);
  ops.splice(j < 0 ? i : j + 1, 0, ...keep);
}
/* A top marks its sleeves; the jacket worn over it takes them away, so that
   no cuff of the one stands out of the other. */
const marked = (ops, draw) => { const had = new Set(ops); draw(); for (const p of ops) if (!had.has(p)) p.topsleeve = true; };
const unsleeve = (ops) => { for (let i = ops.length - 1; i >= 0; i--) if (ops[i].topsleeve) ops.splice(i, 1); };
/* The jacket's sleeves, drawn once what lies under them is gone. */
const over = (set) => Object.fromEntries(Object.entries(set).map(([hook, draw]) => [hook, (ops, ...rest) => { if (hook !== "farfore") unsleeve(ops); draw(ops, ...rest); }]));

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, unit, off, tube, poly, run, shear, fuzz, frame, neck, girth, sleeves, under, creases, within } = F;
  const raised = (p, r) => [p[0], Math.min(p[1], -r - 8)];
  const waistOf = (hc, belly) => hc[1] - 26 + Math.min(10, Math.max(0, belly) * 0.2);
  /* Ribbed knit: the darker tone, with its ribs. */
  const ribbed = (ops, a, b, ra, rb, color, C, n = 5, line = C.rim || LINE) => {
    const u = unit(a, b);
    inked(ops, tube(a, ra, b, rb), color, { min: 40 }, 6, line);
    let d = "";
    for (let i = 1; i < n; i++) { const k = -1 + (2 * i) / n; d += `M${pt(off(a, u, 3, ra * k))}L${pt(off(b, u, -3, rb * k))}`; }
    stitch(ops, d, lo(color), 2.6, 130);
  };
  /* The short sleeve: the upper arm only, set in by its armhole's seam. */
  function short(ops, S, E, ra, rb, C) {
    const m = mix(S, E, 0.66), u = unit(S, E), far = false;
    const top = off(S, u, -ra * 0.9, -ra * 0.44), o = off(S, u, 0, ra), pit = off(S, u, ra * 0.2, -ra * 0.98);
    inked(ops, ball(S, ra) + tube(S, ra, m, rb), C.c0, { part: "sleeve" }, 0);
    ops.push({ d: `M${pt(top)}A${f(ra)},${f(ra)} 0 0,0 ${pt(o)}L${pt(off(m, u, 0, rb))}L${pt(off(m, u, 0, -rb))}L${pt(pit)}`, stroke: C.rim || LINE, w: 4.5 });
    const seam = `M${pt(top)}Q${pt(mix(mix(top, pit, 0.5), S, 0.3))} ${pt(pit)}`;
    ops.push({ d: seam, stroke: LINE, w: 4, min: 80 });
    inked(ops, tube(off(m, u, -13, 0), rb + 1.5, off(m, u, 1, 0), rb + 0.5), C.c1, { min: 40 }, 5.5);
    stitch(ops, `M${pt(off(m, u, -30, rb * 0.3))}Q${pt(off(m, u, -22, 0))} ${pt(off(m, u, -24, -rb * 0.7))}`, lo(lo(C.c0)), 3, 130);
  }
  /* A band of towelling round the wrist. */
  function band(ops, B, E, W, C, color) {
    const u = unit(E, W), a = off(W, u, -B.hand * 0.95, 0), b = off(W, u, -B.hand * 0.3, 0), r = B.wr * 1.04 + 3.5;
    inked(ops, tube(a, r + 1, b, r), color, { part: "band" }, 7, C.rim || LINE);
    const m = mix(a, b, 0.5);
    stitch(ops, `M${pt(off(m, u, 0, -r + 1))}L${pt(off(m, u, 0, r - 1))}`, C.c1, 6, 40);
    stitch(ops, `M${pt(off(a, u, 3, -r + 2))}L${pt(off(a, u, 3, r - 2))}M${pt(off(b, u, -3, -r + 2))}L${pt(off(b, u, -3, r - 2))}`, lo(color), 2, 170);
  }
  /* The stripes down the outer side of a sleeve, and its ribbed cuff. */
  const track = sleeves(3, 0.88, (ops, a, C) => {
    const v = unit(a.S, a.E), u = unit(a.E, a.e), o = a.far ? -1 : 1, c = a.far ? lo(C.c1) : C.c1;
    for (const [k, min] of [[0.66, 40], [0.34, 80]]) stitch(ops, curve([off(a.S, v, -a.ra * 0.3, o * a.ra * k), off(a.S, v, a.ra * 0.8, o * a.ra * k), off(a.E, v, -6, o * a.rb * k), off(a.E, u, 8, o * a.rb * k), off(a.e, u, -12, o * a.rc * k)]), c, 6, min);
    ribbed(ops, off(a.e, u, -16, 0), off(a.e, u, 3, 0), a.rc + 1.5, a.rc - 1.5, a.far ? lo(lo(C.c0)) : lo(C.c0), C, 5);
  });
  /* A pocket's welt: a narrow strip of its own, slanting. */
  const welt = (ops, a, b, color, C) => { const u = unit(a, b); inked(ops, poly([off(a, u, 0, 5.5), off(a, u, 0, -5.5), off(b, u, 0, -5.5), off(b, u, 0, 5.5)]), color, { min: 80 }, 4.5); stitch(ops, `M${pt(a)}L${pt(b)}`, LINE, 2.6, 130); };
  /* Short legs: from the waist to just above each knee, loose at the hem. */
  function shortsPath(J, waist, g) {
    const F = frame(J, J.topped), B = J.B, crotch = [J.hc[0] + 4, Math.min(-30, J.hc[1] + B.thigh * 0.86)];
    const legs = [[J.Hn, J.Kn, B.thigh * 1.06, B.thigh * 0.9, -1], [J.Hf, J.Kf, B.thigh, B.thigh * 0.84, 1]].map(([H, K, a, b, dir]) => {
      const e = mix(H, K, 0.94), u = unit(H, K), r = a + (b - a) * 0.94 + g + 3, side = (k) => { const p = [e[0] - u[1] * k * r, e[1] + u[0] * k * r]; return [p[0], Math.min(-19, p[1])]; };
      const p = side(1), q = side(-1), outer = p[0] * dir > q[0] * dir ? p : q, inner = outer === p ? q : p;
      const hip = [dir < 0 ? Math.min(F.P(-1, J.hc[1] - 6, g)[0], H[0] - a - g) : Math.max(F.P(1, J.hc[1] - 6, g)[0], H[0] + a + g), Math.max(J.hc[1] - 6, waist + 12)];
      return { H, K, e, u, r, dir, outer, inner, hip };
    });
    const [n, f2] = legs, top = [F.P(-1, waist - 8, g), F.P(1, waist - 8, g)], bow = (L) => pt([(L.outer[0] + L.inner[0]) / 2 + L.u[0] * 6, Math.min(-19, (L.outer[1] + L.inner[1]) / 2 + L.u[1] * 6)]);
    const d = `M${pt(top[0])}${run([top[0], n.hip, n.outer])}Q${bow(n)} ${pt(n.inner)}L${pt(crotch)}L${pt(f2.inner)}Q${bow(f2)} ${pt(f2.outer)}${run([f2.outer, f2.hip, top[1]])}Q${pt(F.P(0, waist + 14))} ${pt(top[0])}Z`;
    return { d, legs, F, crotch };
  }

  Object.assign(WEAR3, {
    trackjacket: { name: "Track jacket", slot: "over", colors: COLORS.trackjacket, ways: WAYS.trackjacket, covers: ["trunk"], ...over(track),
      trunk(ops, T, C) {
        under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 6, dark = lo(C.c0), n = neck(T), w = girth(T), v = T.yc + 40, mid = (y) => F.mid(y);
        /* The open zip is a hole in the jacket, wound against its outline, so
           that the jersey under it shows, or the chest. */
        const gap = `M${pt([n[0] - 24 * w, n[1] - 8])}L${pt([n[0] + 24 * w, n[1] - 8])}Q${pt([n[0] + 20, v - 24])} ${pt([mid(v), v])}Q${pt([mid(v) - 10, v - 18])} ${pt([n[0] - 24 * w, n[1] - 8])}Z`;
        inked(ops, F.shell(4, y1, 8) + gap, C.c0, { part: "coat" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 2))}${run([P(1, T.yc + 26, 2), P(1, T.yw, 2), P(1, y1 - 2, 2)])}L${pt(P(0.56, y1 + 3))}${run([P(0.56, y1 + 3), P(0.7, T.yw), P(1, T.yc + 26, 2)])}Z`, fill: dark, min: 96 });
        /* The ribbed hem. */
        const hem = [P(-1, y1 - 17, 3), P(0, y1 - 8), P(1, y1 - 17, 3)];
        inked(ops, `M${pt(hem[0])}Q${pt(hem[1])} ${pt(hem[2])}L${pt([P(1, y1, 4)[0] - 8, y1])}Q${pt(P(0, y1 + 16))} ${pt([P(-1, y1, 4)[0] + 8, y1])}Z`, dark, { min: 40 }, 5.5, C.rim);
        let ribs = ""; for (let i = 1; i < 12; i++) { const u = -0.92 + (1.84 * i) / 12, y = y1 - 17 + 9 * (1 - u * u); ribs += `M${pt(P(u, y + 3))}L${pt(P(u, y + 15))}`; }
        stitch(ops, ribs, lo(dark), 2.4, 140);
        /* Slant pockets. */
        for (const s of [-1, 1]) welt(ops, P(s * 0.48, T.yw - 8), P(s * 0.76, y1 - 27), dark, C);
        /* The zip, half open: the chest in the gap, the two edges, and the pull. */
        stitch(ops, `M${pt([n[0] - 24 * w, n[1] - 8])}Q${pt([mid(v) - 10, v - 18])} ${pt([mid(v), v])}Q${pt([n[0] + 20, v - 24])} ${pt([n[0] + 24 * w, n[1] - 8])}`, C.c2, 4, 70);
        const z = curve([[mid(v), v], [mid((v + y1) / 2), (v + y1) / 2], [mid(y1 + 8), y1 + 8]]);
        stitch(ops, z, LINE, 8, 40); stitch(ops, z, C.c2, 3.6, 40);
        inked(ops, poly([[mid(v) - 4, v - 1], [mid(v) + 4, v - 1], [mid(v) + 5.5, v + 17], [mid(v) - 5.5, v + 17]]), C.c2, { min: 80 }, 5);
        /* The stand collar, its two halves apart. */
        for (const s of [-1, 1]) {
          inked(ops, `M${pt([n[0] + s * 62 * w, n[1] - 34])}Q${pt([n[0] + s * 50 * w, n[1] - 6])} ${pt([n[0] + s * 17 * w, n[1] + 2])}L${pt([n[0] + s * 30 * w, n[1] + 25])}Q${pt([n[0] + s * 66 * w, n[1] + 18])} ${pt([n[0] + s * 82 * w, n[1] - 16])}Z`, dark, { min: 40 }, 6, C.rim);
          stitch(ops, `M${pt([n[0] + s * 75 * w, n[1] - 16])}Q${pt([n[0] + s * 58 * w, n[1] + 9])} ${pt([n[0] + s * 27 * w, n[1] + 14])}`, C.c1, 4, 80);
        }
      },
    },
    jersey: { name: "Jersey", slot: "top", colors: COLORS.jersey, ways: WAYS.jersey, covers: ["trunk"],
      far(ops, J, C) { marked(ops, () => keepFore(ops, "arm-far", () => { shear(ops, "arm-far", fuzz); inked(ops, capsule(J.Sf, J.B.ur * 0.92 + 3, mix(J.Sf, J.Ef, 0.66), J.B.er * 0.92 + 3), lo(C.c0), { part: "sleeve" }, 7, C.rim || LINE); })); },
      arm(ops, J, C) { marked(ops, () => keepFore(ops, "arm-near", () => { shear(ops, "arm-near", fuzz); short(ops, J.Sn, J.En, J.B.ur * 1.08 + 3, J.B.er * 1.04 + 3, C); })); },
      trunk(ops, T, C) {
        under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 8, dark = lo(C.c0), n = neck(T), w = girth(T);
        inked(ops, F.shell(3, y1, 10), C.c0, { part: "coat" }, 7, C.rim);
        /* One broad band across the chest. */
        const a = T.yc + 24, b = T.yc + 62;
        inked(ops, `M${pt(P(-1, a, 3))}Q${pt(P(0, a + 16))} ${pt(P(1, a, 3))}L${pt(P(1, b, 3))}Q${pt(P(0, b + 16))} ${pt(P(-1, b, 3))}Z`, C.c1, { part: "band" }, 5);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 2))}${run([P(1, T.yc + 26, 2), P(1, T.yw, 2), P(1, y1 - 2, 2)])}L${pt(P(0.62, y1 + 6))}${run([P(0.62, y1 + 6), P(0.76, T.yw), P(1, T.yc + 26, 2)])}Z`, fill: dark, min: 96 });
        stitch(ops, curve([P(-0.96, y1 - 9), P(0, y1 + 2), P(0.96, y1 - 9)]), lo(dark), 2.8, 110);
        stitch(ops, curve([P(-0.92, T.yw - 2), P(-0.55, T.yw + 8), P(-0.3, T.yw + 6)]) + curve([P(0.3, T.yw + 10), P(0.6, T.yw + 8), P(0.95, T.yw - 6)]), lo(dark), 3.2, 130);
        /* The crew collar. */
        const col = `M${pt([n[0] - 66 * w, n[1] - 26])}C${pt([n[0] - 44 * w, n[1] + 26])} ${pt([n[0] + 44 * w, n[1] + 26])} ${pt([n[0] + 66 * w, n[1] - 26])}`;
        stitch(ops, col, LINE, 23, 0); stitch(ops, col, C.c1, 15, 0); stitch(ops, col, lo(C.c1), 2, 170);
      },
    },
    shorts: { name: "Shorts", slot: "legs", colors: COLORS.shorts, ways: WAYS.shorts,
      leg(ops, J, C) {
        const waist = waistOf(J.hc, J.belly), { d, legs, F, crotch } = shortsPath(J, waist, 6), { P } = F, dark = lo(C.c0);
        shear(ops, "leg-near", (p) => p.part === "tuft" || p.part === "plane" && !p.clip); shear(ops, "trunk", fuzz);
        inked(ops, d, C.c0, { part: "trouser" }, 7, C.rim);
        for (const L of legs) {
          /* The side piping. */
          const s = L.dir, a = [L.hip[0] - s * 12, L.hip[1] + 2], b = [L.outer[0] - L.u[0] * 7 - s * 13, L.outer[1] - L.u[1] * 7];
          stitch(ops, `M${pt(a)}Q${pt([mix(a, b, 0.5)[0] + s * 6, mix(a, b, 0.5)[1]])} ${pt(b)}`, C.c1, 9, 40);
          stitch(ops, `M${pt([L.outer[0] - L.u[0] * 9, L.outer[1] - L.u[1] * 9])}L${pt([L.inner[0] - L.u[0] * 9, L.inner[1] - L.u[1] * 9])}`, lo(dark), 2.6, 120);
        }
        stitch(ops, `M${pt(crotch)}L${pt([crotch[0], waist + 26])}`, lo(dark), 3.4, 96);
        for (const s of [-1, 1]) stitch(ops, `M${pt([crotch[0] + s * 8, crotch[1] - 8])}q${f(s * 12)},-8 ${f(s * 28)},-8`, lo(dark), 3, 140);
        /* The waistband and its drawcord. */
        inked(ops, `M${pt(P(-1, waist - 8, 6))}Q${pt(P(0, waist + 14))} ${pt(P(1, waist - 8, 6))}L${pt(P(1, waist + 8, 7))}Q${pt(P(0, waist + 32))} ${pt(P(-1, waist + 8, 7))}Z`, dark, { min: 40 }, 5.5, C.rim);
        const k = [P(0, waist)[0], waist + 16];
        for (const [dx, len] of [[-12, 30], [10, 35]]) { const s = `M${pt(k)}Q${pt([k[0] + dx * 1.2, k[1] + len * 0.3])} ${pt([k[0] + dx, k[1] + len])}`; stitch(ops, s, LINE, 9, 64); stitch(ops, s, C.c1, 4.4, 64); }
        ops.push({ d: ball(k, 5), fill: C.c1, stroke: LINE, w: 2.4, min: 72 });
      },
    },
    runners: { name: "Running shoes", slot: "feet", colors: COLORS.runners, ways: WAYS.runners,
      leg(ops, J, C) { within(ops, J, () => {
        /* The shoe stands in for the foot, so the bare foot and its toes come out. */
        const body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
        shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
        /* A bare shin stops inside its shoe. */
        for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.8; if (i >= 0 && ops[i].d) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, raised(Ft, r), r) }; }
        const long = J.K.long || 1;
        for (const [K, Ft, x, dir] of [[J.Kf, J.Ff, J.Ff[0] + 4, 1], [J.Kn, J.Fn, J.Fn[0] - 2, -1]]) {
          const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.34, X = (v) => x + v * dir;
          const topY = -38, r = J.B.shin * 0.84 + 3, tx = mix(K, Ft, Math.max(0.45, Math.min(1, (topY - K[1]) / (Ft[1] - K[1]))))[0];
          const up = `M${pt([tx - r * dir, topY])}Q${pt([tx, topY + 8])} ${pt([tx + r * dir, topY - 2])}C${pt([tx + (r + 4) * dir, -34])} ${pt([X(rx * 0.6), -32])} ${pt([X(rx * 0.9), -28])}C${pt([X(toe * 1.02), -26])} ${pt([X(toe + 6), -17])} ${pt([X(toe), -12])}L${pt([X(-back + 2), -10])}C${pt([X(-back - 5), -16])} ${pt([X(-back - 2), -30])} ${pt([tx - (r + 2) * dir, topY - 4])}Z`;
          inked(ops, up, C.c0, { part: "shoe" }, 8, C.rim);
          /* The side panel: a plain slanted shape of our own. */
          inked(ops, `M${pt([X(-rx * 0.42), -14])}L${pt([X(rx * 0.02), -28])}Q${pt([X(rx * 0.2), -31])} ${pt([X(rx * 0.42), -28])}L${pt([X(rx * 0.66), -14])}Z`, C.c2, { min: 56 }, 4);
          /* The thick sole, curving up at the toe. */
          inked(ops, `M${pt([X(-back - 3), -13])}Q${pt([X(0), -10])} ${pt([X(rx * 0.7), -12])}Q${pt([X(toe - 6), -13])} ${pt([X(toe + 4), -21])}Q${pt([X(toe + 9), -10])} ${pt([X(toe - 8), -3])}Q${pt([X(toe - 14), 0])} ${pt([X(toe - 26), 0])}L${pt([X(-back + 8), 0])}Q${pt([X(-back - 7), -1])} ${pt([X(-back - 3), -13])}Z`, C.c1, { part: "sole" }, 7, C.rim);
          stitch(ops, `M${pt([X(-back + 2), -6])}Q${pt([X(rx * 0.3), -3])} ${pt([X(toe - 4), -9])}`, C.c2, 2.6, 90);
          /* The great toe's side, set apart. */
          stitch(ops, `M${pt([X(-rx * 0.7), -11])}Q${pt([X(-rx * 0.62), -18])} ${pt([X(-rx * 0.66), -24])}`, LINE, 4, 80);
          /* The padded ankle and three laces over the instep. */
          const col = `M${pt([tx - (r + 2) * dir, topY - 3])}Q${pt([tx, topY + 8])} ${pt([tx + (r + 1) * dir, topY - 2])}`;
          stitch(ops, col, LINE, 11, 70); stitch(ops, col, C.c2, 6, 70);
          let lace = ""; for (let i = 0; i < 3; i++) { const c = [X(rx * (0.42 + i * 0.22)), -30 + i * 2.6]; lace += `M${pt([c[0] - 5 * dir, c[1] + 8])}L${pt([c[0] + 3 * dir, c[1] - 1])}`; }
          stitch(ops, lace, LINE, 6.6, 70); stitch(ops, lace, C.c1, 3.4, 70);
        }
      }); },
    },
    wristbands: { name: "Wristbands", slot: "hands", colors: COLORS.wristbands, ways: WAYS.wristbands,
      farfore(ops, J, C) { band(ops, J.B, J.Ef, J.Wf, C, lo(C.c0)); },
      arm(ops, J, C) { band(ops, J.B, J.En, J.Wn, C, C.c0); },
    },
  });
}

/* ---- From the side. ---- */
{
  const { inked, stitch, ball, unit, go, tube, poly, line, run, seg, shear, fuzz, find, frame, lift, trunkCloth, nape, round, arc, sleeves, cap, ground, turn, add } = S;
  const strapLine = (ops, d, fill, C, w, min = 0) => { stitch(ops, d, C.rim || LINE, w + 6, min); stitch(ops, d, fill, w, min); };
  const ribs = (ops, a, b, ra, rb, color, C) => {
    const u = unit(a, b);
    inked(ops, tube(a, ra, b, rb), color, { min: 40 }, 6, C.rim || LINE);
    let d = ""; for (let i = 1; i < 5; i++) { const k = -1 + (2 * i) / 5; d += seg(go(a, u, 3, ra * k), go(b, u, -3, rb * k)); }
    stitch(ops, d, lo(color), 2.6, 130);
  };
  const track = sleeves(4, 0.88, (ops, a, C) => {
    const v = unit(a.S, a.E), u = unit(a.E, a.e);
    for (const [k, min] of [[-6, 40], [7, 80]]) stitch(ops, curve([go(a.S, v, 0, k), go(a.S, v, a.ra * 0.9, k), go(a.E, v, -8, k), go(a.E, u, 10, k), go(a.e, u, -12, k)]), C.c1, 6, min);
    ribs(ops, go(a.e, u, -17), go(a.e, u, 3), a.rc + 1.6, a.rc - 1.4, lo(C.c0), C);
  });
  /* A short sleeve is a coat's sleeve cut off above the elbow: the same, told
     of an arm whose forearm is the rest of the upper arm. */
  const short = sleeves(5, 0.45, (ops, a, C) => {
    const u = unit(a.E, a.e);
    inked(ops, tube(go(a.e, u, -13), a.rc + 2.4, go(a.e, u, 1), a.rc + 1.4), C.c1, { min: 40 }, 5.5);
  });
  const cut = (A) => ({ ...A, E: mix(A.S, A.E, 0.4), W: A.E });
  function band(ops, B, E, W, C, color) {
    const u = unit(E, W), a = go(W, u, -B.hand * 0.95), b = go(W, u, -B.hand * 0.3), r = B.wr * 0.98 + 3.5;
    inked(ops, tube(a, r + 1, b, r), color, { part: "band" }, 7, C.rim || LINE);
    const m = mix(a, b, 0.5);
    stitch(ops, seg(go(m, u, 0, -r + 1), go(m, u, 0, r - 1)), C.c1, 6, 40);
    stitch(ops, seg(go(a, u, 3, -r + 2), go(a, u, 3, r - 2)) + seg(go(b, u, -3, -r + 2), go(b, u, -3, r - 2)), lo(color), 2, 170);
  }
  /* A shoe in profile: a knit upper, a plain side panel, and a thick sole that
     turns up at the toe. */
  function shoe(ops, L, r, C, far) {
    const q = (x, y) => { const v = turn(x * r, y, L.tip); return add(L.F, v[0], v[1]); }, c0 = far ? lo(C.c0) : C.c0, c1 = far ? lo(C.c1) : C.c1;
    inked(ops, blob([q(-0.7, 10), q(-0.82, -5), q(-0.6, -19), q(-0.1, -13), q(0.35, -17), q(0.9, -9), q(1.55, -3), q(1.82, 5), q(1.6, 11), q(0.5, 12)], 0.85), c0, { part: "shoe" }, 7, C.rim);
    if (!far) inked(ops, poly([q(-0.34, 7), q(0.18, -9), q(0.5, -10), q(0.82, 7)]), C.c2, { min: 56 }, 4);
    inked(ops, `M${pt(q(-0.86, 5))}Q${pt(q(0.2, 9))} ${pt(q(1.1, 7))}Q${pt(q(1.6, 7))} ${pt(q(1.86, -1))}Q${pt(q(2.04, 9))} ${pt(q(1.62, 16))}Q${pt(q(1.45, 18.5))} ${pt(q(1.1, 18.5))}L${pt(q(-0.6, 18.5))}Q${pt(q(-0.96, 18))} ${pt(q(-0.86, 5))}Z`, c1, { part: "sole" }, 6, C.rim);
    stitch(ops, `M${pt(q(-0.76, 12))}Q${pt(q(0.5, 15))} ${pt(q(1.76, 9))}`, C.c2, 2.6, 90);
    if (far) return;
    const col = `M${pt(q(-0.62, -17))}Q${pt(q(-0.16, -9))} ${pt(q(0.33, -16))}`;
    stitch(ops, col, LINE, 11, 60); stitch(ops, col, C.c2, 6, 60);
    let lace = ""; for (let i = 0; i < 3; i++) lace += seg(q(0.42 + i * 0.26, -7 + i * 2), q(0.64 + i * 0.26, -12 + i * 3.4));
    stitch(ops, lace, LINE, 6.6, 70); stitch(ops, lace, C.c1, 3.4, 70);
  }
  /* A short's leg: from the hip to just above the knee, loose at the hem. */
  function thigh(J, L, g) {
    const t = J.thick, v = unit(L.H, L.K), e = mix(L.H, L.K, 0.9), ra = t[0] + g, re = Math.min(t[0] + (t[1] - t[0]) * 0.9 + g + 4, Math.max(8, -e[1]));
    const m = mix(L.H, e, 0.5);
    return { d: cap(L.H, ra, m, (ra + re) / 2) + tube(m, (ra + re) / 2, e, re), v, e, ra, re };
  }
  const hemLine = (ops, t, color) => stitch(ops, seg(go(t.e, t.v, -9, -t.re), go(t.e, t.v, -9, t.re)), color, 2.8, 120);
  /* A top's outline from the side, g off the trunk, its hem at u = h: it lies
     on the back and the belly, and nowhere stands off to make a skirt. */
  function hug(T, g, h) {
    const R = frame(T), { at } = T, top = R.B[R.B.length - 1][0], bv = R.back(h) - g, hf = h + T.tor * 0.08, fv = R.fore(hf) + g; /* the hem rides up over the belly */
    const bl = [at(h, bv), ...R.B.filter((q) => q[0] > h + 14 && q[0] < top + 1).map(([u, v]) => at(u, v - g))];
    /* The front does not follow every hollow: a dip in that edge is filled. */
    const fill = (l) => l.map((q, i) => { if (!i || i === l.length - 1) return q; const a = l[i - 1], b = l[i + 1], m = a[1] + ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1); return m > q[1] ? [q[0], m] : q; });
    const crest = R.uv(T.trunk[7]), tp = R.uv(T.trunk[8]);
    const fl = [at(crest[0] + g * 0.4, crest[1]), at(tp[0] + g * 0.7, tp[1] + g * 0.7), ...fill(R.F).filter((q) => q[0] > hf + 12).reverse().map(([u, v]) => at(u, v + g)), at(hf, fv)];
    return { d: `${curve([...bl, ...fl])}${run([at(hf, fv), at(h - 3, (fv + bv) / 2), at(h, bv)])}Z`, R, bv, fv, hf };
  }
  /* The body of a top, its hem at the hips. */
  const top = (ops, T, C, g, deco) => trunkCloth(ops, () => {
    const h = -T.B.thigh * 0.05, b = hug(T, g, h);
    inked(ops, b.d + nape(T, g), C.c0, { part: "coat" }, 7, C.rim);
    deco(b, h);
  });

  Object.assign(WEAR_SIDE, {
    runners: { z: Z.feet, colors: COLORS.runners, ways: WAYS.runners,
      far(ops, J, C) { const i = find(ops, "foot"); if (i >= 0) ops.splice(i, 2); shoe(ops, J.leg, J.foot, C, true); },
      leg(ops, J, T, C) { const i = ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0) ops.splice(i, 2); shoe(ops, J.leg, J.foot, C, false); },
    },
    shorts: { z: Z.legs, g: 3, colors: COLORS.shorts, ways: WAYS.shorts,
      far(ops, J, C) {
        shear(ops, find(ops, "leg-far"), fuzz);
        const t = thigh(J, J.leg, 4);
        inked(ops, t.d, lo(C.c0), { part: "trouser" }, 7, C.rim);
        hemLine(ops, t, lo(lo(C.c0)));
      },
      leg(ops, J, T, C) {
        const i = find(ops, "leg-near");
        shear(ops, i, (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
        const R = frame(T), L = J.leg, t = thigh(J, L, 4), W = T.tor * 0.28, low = -T.B.thigh * 0.34, dark = lo(C.c0);
        const body_ = find(ops, "trunk");
        shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
        const seat = curve([R.P(low, 0.12, 4), R.P(0, 0, 4), R.P(W * 0.5, 0, 2), R.P(W, 0, 2), R.P(W - 3, 0.5), R.P(W, 1, 5), R.P(W * 0.5, 1, 5), R.P(0, 1, 4), R.P(low, 0.8, 3)]) + "Z";
        inked(ops, seat + t.d, C.c0, { part: "trouser" }, 7, C.rim);
        /* The piping down the side, and the hem. */
        stitch(ops, seg(go(L.H, t.v, -2), go(t.e, t.v, -13)), C.c1, 9, 40);
        hemLine(ops, t, lo(dark));
        const tp = [R.P(W, 0, 3), R.P(W - 3, 0.5), R.P(W, 1, 7)], bt = [R.P(W - 16, 1, 8), R.P(W - 20, 0.5), R.P(W - 17, 0, 3)];
        inked(ops, `${curve(tp)}${run(bt)}Z`, dark, { min: 40 }, 5.5, C.rim);
        const k = R.P(W - 9, 0.9, 2);
        for (const [dx, len] of [[-4, 22], [9, 19]]) strapLine(ops, `M${pt(k)}Q${pt([k[0] + dx, k[1] + len * 0.4])} ${pt([k[0] + dx * 0.8, Math.min(-8, k[1] + len)])}`, C.c1, C, 3.6, 64);
        ops.push({ d: ball(k, 4.6), fill: C.c1, stroke: LINE, w: 2.4, min: 72 });
        lift(ops);
      },
    },
    jersey: { z: Z.knit, g: 3, colors: COLORS.jersey, ways: WAYS.jersey,
      far(ops, J, C) { marked(ops, () => keepFore(ops, "arm-far", () => short.far(ops, { ...J, arm: cut(J.arm) }, C))); },
      arm(ops, J, T, C) { marked(ops, () => keepFore(ops, "arm-near", () => short.arm(ops, cut(J), T, C))); },
      leg(ops, J, T, C) { top(ops, T, C, 3, ({ R, fv, bv, hf }, h) => {
        const { at, tor } = T, a = tor * 0.6, b = tor * 0.4;
        inked(ops, `${curve([R.P(a, 0, 3), R.P(a - 8, 0.5), R.P(a, 1, 3)])}${run([R.P(b, 1, 3), R.P(b - 8, 0.5), R.P(b, 0, 3)])}Z`, C.c1, { part: "band" }, 5);
        stitch(ops, curve([at(h + 10, bv + 3), at(h + 4, (bv + fv) / 2), at(hf + 10, fv - 3)]), lo(lo(C.c0)), 2.8, 130);
        stitch(ops, curve([R.P(tor * 0.24, 0.05), R.P(tor * 0.18, 0.28), R.P(tor * 0.22, 0.5)]), lo(lo(C.c0)), 3.6, 110);
        const col = curve(arc(T, 54, 146, 88));
        marked(ops, () => { stitch(ops, col, LINE, 22, 0); stitch(ops, col, C.c1, 14, 0); });
      }); },
    },
    trackjacket: { z: Z.coat, g: 5, colors: COLORS.trackjacket, ways: WAYS.trackjacket, ...over(track),
      leg(ops, J, T, C) { unsleeve(ops); top(ops, T, C, 5, ({ R, fv, bv, hf }, h) => {
        const { at, tor } = T, dark = lo(C.c0);
        /* The ribbed hem. */
        const hem = [at(h + 17, bv - 1), at(h + 11, (bv + fv) / 2), at(hf + 17, fv + 1)];
        inked(ops, `${curve(hem)}${run([at(hf, fv), at(h - 7, (fv + bv) / 2), at(h, bv)])}Z`, dark, { min: 40 }, 5.5, C.rim);
        let d = ""; for (let i = 1; i < 7; i++) { const v = bv + ((fv - bv) * i) / 7, dip = Math.sin((Math.PI * i) / 7); d += seg(at(h + (hf - h) * (i / 7) + 14 - 6 * dip, v), at(h + (hf - h) * (i / 7) + 1 - 7 * dip, v)); }
        stitch(ops, d, lo(dark), 2.4, 140);
        /* A slant pocket, and the zip down the front edge. */
        { const a = R.P(tor * 0.34, 0.62), b = R.P(h + 30, 0.78), u = unit(a, b); inked(ops, poly([go(a, u, 0, 5.5), go(a, u, 0, -5.5), go(b, u, 0, -5.5), go(b, u, 0, 5.5)]), dark, { min: 80 }, 4.5); stitch(ops, seg(a, b), LINE, 2.6, 130); }
        const us = [tor * 0.64, tor * 0.5, tor * 0.34, tor * 0.18, hf + 6], edge = (dx) => us.map((u) => at(u, (u < hf + 7 ? fv - 4 : R.fore(u)) + dx));
        stitch(ops, curve(edge(-8)), LINE, 8, 60); stitch(ops, curve(edge(-8)), C.c2, 3.4, 60);
        inked(ops, poly([at(tor * 0.65, R.fore(tor * 0.65) - 11), at(tor * 0.65, R.fore(tor * 0.65) - 3), at(tor * 0.56, R.fore(tor * 0.56) - 1), at(tor * 0.56, R.fore(tor * 0.56) - 12)]), C.c2, { min: 90 }, 4.5);
        /* The stand collar: a short band from behind the neck down to the
           throat, on the body, turning with it. */
        const N = neckline(T);
        inked(ops, collarBand(N, 12), dark, { min: 40, part: "collar" }, 6, C.rim);
        stitch(ops, `M${pt([N.back[0] + N.up[0] * 3, N.back[1] + N.up[1] * 3])}Q${pt(mix(N.back, N.throat, 0.55))} ${pt([N.throat[0] + N.up[0] * 3, N.throat[1] + N.up[1] * 3])}`, C.c1, 4, 80);
      }); },
    },
    wristbands: { z: 5, colors: COLORS.wristbands, ways: WAYS.wristbands,
      far(ops, J, C) {
        let h = -1; for (let i = ops.length - 1; i >= 0; i--) if (ops[i].part === "hand" && ops[i].tone === "far") { h = i; break; }
        if (h < 0) return;
        /* Under the hand, and under a glove's cuff and outline. */
        const tmp = []; band(tmp, J.B, J.arm.E, J.arm.W, C, lo(C.c0)); ops.splice(h, 0, ...tmp);
      },
      arm(ops, J, T, C) { band(ops, T.B, J.E, J.W, C, C.c0); },
    },
  });
}
