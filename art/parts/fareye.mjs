/* The far eye (the owner, November 28, 2026: "I'd like to see your best
   shot at a second eye so it has two eyes"; and on the first try: the far
   eye belongs across the bridge of the nose).

   How a gorilla's face reads in three-quarter view: one heavy brow ridge
   runs across both eyes; the bridge of the nose comes down from it between
   the eyes to the broad nose pad; the eyes sit on one line under the brow
   and above the nose, and both look the same way. Turned a little toward
   us, the near eye is whole and the far eye shows past the bridge, partly
   overlapped by it, under the far end of the brow.

   In the mark, the face's profile from the brow's tip down to the nose is
   that bridge. So each version turns the face a little toward us (the
   front edge comes forward at the eye), draws the bridge as a ridge of the
   face's own ink between the eyes, whose edge hides the far eye's back
   corner, and puts the far eye past it, on the near eye's line, with the
   far end of the brow over it:

     A  peeking past the bridge: the far eye's back third hidden by it
     B  fully across a narrower bridge: the whole far eye shows
     C  a slight three-quarter: the near eye moves back a unit, and both
        eyes sit over the muzzle with the bridge between them

   The bridge runs from just under the near brow to just above the
   muzzle, so it never bites into either.
   Everything else is the approved mark. Ink and paper only; built for
   dark by the same shapes as the near eye. */

export const FAR = {
  A: {
    name: "A: peeking past the bridge", turn: 1.7, nearShift: 0,
    bridge: [[79.5, 24.4], [80.2, 23.95], [80.5, 24.9], [80.2, 26.3], [80.5, 26.95, 0], [79.4, 26.9, 0], [79.0, 26.2], [79.25, 24.9]],
    eye: { pts: [[79.9, 25.95, 0], [80.6, 24.95], [81.6, 24.62], [82.4, 24.8, 0], [81.95, 25.72], [80.95, 26.2]], iris: { cx: 81.62, cy: 25.42, r: 0.52 } },
    farBrow: [[80.0, 23.75, 0], [80.9, 22.95], [82.2, 22.6], [83.15, 23.05, 0], [82.6, 23.75], [81.3, 23.95]],
  },
  B: {
    name: "B: across a narrower bridge", turn: 2.3, nearShift: 0,
    bridge: [[79.5, 24.4], [79.95, 24.0], [80.05, 24.9], [79.85, 26.35], [80.2, 26.95, 0], [79.4, 26.9, 0], [79.2, 26.25], [79.35, 24.9]],
    eye: { pts: [[80.05, 25.9, 0], [80.9, 24.85], [82.05, 24.5], [83.1, 24.7, 0], [82.55, 25.75], [81.25, 26.25]], iris: { cx: 82.2, cy: 25.38, r: 0.58 } },
    farBrow: [[79.95, 23.75, 0], [81.0, 22.9], [82.5, 22.5], [83.75, 23.0, 0], [83.15, 23.75], [81.5, 23.95]],
  },
  C: {
    name: "C: a slight three-quarter", turn: 2.4, nearShift: -1.0,
    bridge: [[77.95, 24.5], [78.85, 24.1], [79.0, 24.95], [78.8, 26.4], [79.0, 26.9, 0], [78.2, 26.85, 0], [77.95, 26.25], [78.1, 24.95]],
    eye: { pts: [[79.05, 26.0, 0], [79.95, 24.85], [81.2, 24.48], [82.35, 24.68, 0], [81.8, 25.78], [80.35, 26.32]], iris: { cx: 81.35, cy: 25.38, r: 0.6 } },
    farBrow: [[78.9, 23.8, 0], [80.0, 22.9], [81.6, 22.5], [82.95, 22.95, 0], [82.35, 23.75], [80.6, 24.0]],
  },
};
export const FAR_IDS = ["A", "B", "C"];

/* The turn: the front of the face comes forward by `amount` units at the
   eye, easing to nothing a few units above and below, so the outline
   stays one smooth curve. */
export function turnOutline(pts, amount, { cy = 25.2, half = 6.5, minX = 76 } = {}) {
  if (!amount) return pts;
  return pts.map((p) => {
    if (p[0] < minX || Math.abs(p[1] - cy) >= half) return p;
    const w = Math.cos(((p[1] - cy) / half) * (Math.PI / 2)) ** 2;
    return [p[0] + amount * w, p[1], ...p.slice(2)];
  });
}
/* The near brow is the approved one in every version. */
export const browFor = (brow) => brow;
