// Glasses for the mark's three-quarter face (512 units).
// A real pair: two lenses of one size and shape. The face turns to the
// right, so the far lens is the same lens foreshortened a little (0.86
// across) and mirrored, sitting over the visible far eye; the near lens
// sits over the shaded near eye under the brow's left lobe.
const f = (n) => +(+n).toFixed(2);

/* Move a path written about (0, 0) to (cx, cy), scaled by sx across
   and sy down (sx < 0 mirrors it). Only absolute M, C, L and Z. */
function place(d, cx, cy, sx, sy = 1) {
  return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${f(cx + x * sx)},${f(cy + y * sy)}`);
}

const NEAR = [355.5, 157], FAR = [391.5, 156.4], FORE = 0.86;

/* One aviator lens, inner side to the right: a nearly straight top, the
   outer side rounding down, the lowest point toward the nose. */
const AVIATOR = "M-13,-10 C-6,-11.8 6,-11.8 13,-10.6 C15,-10 15.4,-7.2 14.8,-4.2 C13.6,4.6 8.4,11.8 0.6,12.2 C-8.4,12.6 -14.4,5 -14.6,-3 C-14.7,-6.8 -14.6,-9.6 -13,-10 Z";
/* One round lens. */
const ROUND = "M0,-12.5 C6.9,-12.5 12.5,-6.9 12.5,0 C12.5,6.9 6.9,12.5 0,12.5 C-6.9,12.5 -12.5,6.9 -12.5,0 C-12.5,-6.9 -6.9,-12.5 0,-12.5 Z";

const STYLES = {
  aviators: {
    name: "Aviators",
    lens: AVIATOR,
    frame: "#B48A16",
    fill: (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10302B"/><stop offset=".55" stop-color="#2D5B52"/><stop offset="1" stop-color="#5E9384"/></linearGradient>`,
    opacity: 0.95,
    bridge: (fr) => `<path d="M368.4,146.6 L380.6,146.6" stroke="${fr}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<path d="M369,151.4 C371.6,148.2 377.6,148.2 380.2,151.4" fill="none" stroke="${fr}" stroke-width="1.8" stroke-linecap="round"/>`,
    arm: "M341.2,147.6 L311,140.6",
  },
  round: {
    name: "Round field glasses",
    lens: ROUND,
    frame: "#3E454C",
    fill: (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0EA"/><stop offset="1" stop-color="#E6F3F6"/></linearGradient>`,
    opacity: 0.42,
    bridge: (fr) => `<path d="M367.4,153.4 C370.6,148.8 377.4,148.8 380.8,153.2" fill="none" stroke="${fr}" stroke-width="2.6" stroke-linecap="round"/>`,
    arm: "M343.2,153.6 L311,140.6",
  },
};
/* The glint, the same on both lenses: a curved stroke at the upper
   outer side and a short one under it. */
const GLINT = ["M-9.6,3.2 C-8.6,-3 -5.4,-6.8 -0.4,-7.6", "M-6,7.4 L-3.2,3.8"];

export const GLASSES = Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, { name: s.name }]));
let n = 0;

/* Where the lenses go on a head drawn with its own eyes (release 180):
   the orangutans' and the chimpanzee's eyes (art/primates/draw.mjs) sit
   about half as far apart as the mark's, the near one large and the far
   one small, so a pair moved by the far eye left the near lens on the
   fur. From the head's two eye specs ([near, far], each { cx, cy, w }):
   each lens centered on its eye, the near lens scaled to the near eye's
   width and the far one foreshortened to the far eye's. The lenses may
   overlap; the far one is drawn first, so the near one covers it, as in
   a face turned away. */
export function lensesOn(eyes) {
  const [near, far] = eyes;
  const ns = f(Math.min(0.85, near.w / 22));
  return { near: [near.cx, near.cy], far: [far.cx, far.cy], ns, fs: f(Math.max(0.42, far.w / 18)), nw: near.w, fw: far.w, tilt: [near.tilt || 0, far.tilt || 0] };
}
/* The lens's half width, its inner edge (toward the nose), and where the
   arm leaves the near lens, in the lens's own units. */
const HALF = { aviators: 14.8, round: 12.5 };
const ARM_AT = { aviators: [-14.3, -9.4], round: [-12.3, -3.4] };

/* key: aviators or round. on: lensesOn(...) for a head with its own eyes;
   left out, the mark's pair, as approved. */
export function glassesSvg(key, on) {
  const s = STYLES[key];
  const id = `gl-${key}-${++n}`;
  const lens = (d, w) => `<path d="${d}" fill="none" stroke="var(--paper-c)" stroke-width="${w}" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="url(#${id})" fill-opacity="${s.opacity}"/><path d="${d}" fill="none" stroke="${s.frame}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (!on) {
    const near = place(s.lens, NEAR[0], NEAR[1], 1);
    const far = place(s.lens, FAR[0], FAR[1], -FORE);
    const glint = (c, sx) => GLINT.map((d, i) => `<path d="${place(d, c[0], c[1], sx)}" fill="none" stroke="#FFFFFF" stroke-width="${i ? 1.7 : 2.4}" stroke-linecap="round" opacity=".9"/>`).join("");
    return `<defs>${s.fill(id)}</defs>`
      + `<path d="${s.arm}" stroke="var(--paper-c)" stroke-width="7" stroke-linecap="round"/>`
      + lens(far, 7) + lens(near, 7.5)
      + `<path d="${s.bridge("x").match(/d="([^"]+)"/)[1]}" stroke="var(--paper-c)" stroke-width="5.5" fill="none" stroke-linecap="round"/>`
      + s.bridge(s.frame)
      + `<path d="${s.arm}" stroke="${s.frame}" stroke-width="2.8" stroke-linecap="round"/>`
      + glint(NEAR, 1) + glint(FAR, FORE);
  }
  const { near: N, far: F, ns, fs } = on;
  const near = place(s.lens, N[0], N[1], ns, ns);
  const far = place(s.lens, F[0], F[1], -fs, ns);
  const glint = (c, sx, sy) => GLINT.map((d, i) => `<path d="${place(d, c[0], c[1], sx, sy)}" fill="none" stroke="#FFFFFF" stroke-width="${f((i ? 1.7 : 2.4) * Math.max(0.7, sy))}" stroke-linecap="round" opacity=".9"/>`).join("");
  const [ax, ay] = [f(N[0] + ARM_AT[key][0] * ns), f(N[1] + ARM_AT[key][1] * ns)];
  const arm = `M${ax},${ay} L${f(ax - 32)},${f(ay - 7)}`;
  /* The bridge: over the nose, from the near lens's inner edge to the far
     lens's, rising a little; short where the lenses meet. */
  const x0 = f(N[0] + HALF[key] * ns - 2), x1 = f(F[0] - HALF[key] * fs + 2), y0 = f(N[1] - 4 * ns), y1 = f(F[1] - 4 * ns);
  const bridge = `M${x0},${y0} C${f(x0 + (x1 - x0) * 0.3)},${f(y0 - 3)} ${f(x0 + (x1 - x0) * 0.7)},${f(y1 - 3)} ${x1},${y1}`;
  return `<defs>${s.fill(id)}</defs>`
    + `<path d="${arm}" stroke="var(--paper-c)" stroke-width="7" stroke-linecap="round"/>`
    + lens(far, 6) + lens(near, 7)
    + `<path d="${bridge}" stroke="var(--paper-c)" stroke-width="5.5" fill="none" stroke-linecap="round"/>`
    + `<path d="${bridge}" stroke="${s.frame}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    + `<path d="${arm}" stroke="${s.frame}" stroke-width="2.8" stroke-linecap="round"/>`
    + glint(N, ns, ns) + glint(F, fs, ns);
}
