/* The second eye (the owner, November 28, 2026: "The other eye I want
   belongs on the left side of the face as I see it"). A gorilla looking at
   us at a slight angle: both eyes under the one brow, on one line, about an
   eye's width apart, the nose below and between them. The second eye goes
   to the left of today's eye (toward the ear), in the face's ink band
   between the brow and the muzzle; the cheek's paper top comes down a
   little to give it room. The far eye is a little smaller, as it is when a
   face turns slightly. Nothing else moves.

     L1  close: the eyes a little under an eye's width apart
     L2  an eye's width apart
     L3  an eye's width apart, the left eye smaller

   Ink and paper only; built for dark by the same shapes as the near eye
   (eye.mjs). */

/* An almond like the near eye's (eye.mjs, EYE), its back corner at x0,
   w wide, with its iris looking the same way. */
const almond = (x0, w, cy = 25.5) => {
  const k = w / 3.3, X = (dx) => +(x0 + dx * k).toFixed(2), Y = (dy) => +(cy + dy * k).toFixed(2);
  return {
    pts: [[X(0), Y(0.8), 0], [X(1.1), Y(-0.45)], [X(2.45), Y(-0.88)], [X(3.3), Y(-0.64), 0], [X(2.6), Y(0.42)], [X(1.25), Y(0.92)]],
    iris: { cx: X(2.2), cy: Y(-0.02), r: +(0.62 * k).toFixed(3) },
  };
};

/* The cheek with its top lowered: today's cheek sliver, its upper edge
   under the left eye moved down so a row of ink parts the eye from it. */
const CHEEK = [[65, 27.56, 0], [68.2, 26.75], [72.4, 26.95, 0], [71.2, 27.3], [70.11, 27.45, 0], [67.81, 27.5]];

export const FAR = {
  L1: { name: "L1: close", eye: almond(70.75, 3.0), cheek: CHEEK, nearShift: 0, turn: 0 },
  L2: { name: "L2: an eye's width apart", eye: almond(70.15, 3.0), cheek: CHEEK, nearShift: 0.2, turn: 0 },
  L3: { name: "L3: apart, the left eye smaller", eye: almond(70.5, 2.6, 25.6), cheek: CHEEK, nearShift: 0.2, turn: 0 },
};
export const FAR_IDS = ["L1", "L2", "L3"];

/* No turn of the outline: the second eye is inside the face. */
export const turnOutline = (pts) => pts;
export const browFor = (brow) => brow;
