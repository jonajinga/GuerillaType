/* The cursor's glide from letter to letter (Smooth cursor motion): how long
   each speed takes, and the slide's keyframes. One place for the typing
   test (engine/renderer.js) and the preview in Settings
   (pages/settings-page.js), so the preview shows the glide a person will
   have (plans/motion-2.md, M6; it eased left and top, at 60, 110 and
   180 ms of its own). */

/* By Cursor glide speed, in ms. */
export const GLIDE_MS = { fast: 80, medium: 120, slow: 180 };

/* A critically damped slide that settles within `ms`: from (dx, dy), moving
   at (vx, vy) px a ms, to rest at nothing. */
export function glideFrames(dx, dy, vx, vy, ms) {
  const w = 6 / ms, N = 10, frames = [];
  const at = (d, v, s) => (d + (v + w * d) * s) * Math.exp(-w * s);
  const ex = at(dx, vx, ms), ey = at(dy, vy, ms);
  for (let n = 0; n <= N; n++) {
    const s = ms * n / N, f = n / N;
    const px = at(dx, vx, s) - ex * f, py = at(dy, vy, s) - ey * f;
    frames.push({ transform: `translate(${px.toFixed(2)}px,${py.toFixed(2)}px)` });
  }
  return { frames, w };
}
