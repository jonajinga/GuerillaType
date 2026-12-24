/* How loud a sound is to an ear, for the gates that hear (game-music): the
   broadcast measure's two filters (ITU-R BS.1770), then the mean over a window. */
function hear(d, rate) {
  const run = (x, [b0, b1, b2, a1, a2]) => { const o = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; o[i] = y; } return o; };
  let K = Math.tan((Math.PI * 1681.97) / rate), Q = 0.70718, a = 1 + K / Q + K * K; const V = 10 ** (3.99984 / 20), Vb = V ** 0.49967;
  const shelf = [(V + (Vb * K) / Q + K * K) / a, (2 * (K * K - V)) / a, (V - (Vb * K) / Q + K * K) / a, (2 * (K * K - 1)) / a, (1 - K / Q + K * K) / a];
  K = Math.tan((Math.PI * 38.135) / rate); Q = 0.50033; a = 1 + K / Q + K * K;
  return run(run(d, shelf), [1, -2, 1, (2 * (K * K - 1)) / a, (1 - K / Q + K * K) / a]);
}
/* The loudness of each window of `secs`, a quarter of a window apart, over all channels. */
export function loud(chans, rate, secs = 0.4) {
  const heard = chans.map((d) => hear(d, rate)), n = Math.round(secs * rate), out = [];
  for (let i = 0; i + n <= heard[0].length; i += n >> 2) { let e = 0; for (const d of heard) for (let j = i; j < i + n; j++) e += (d[j] * d[j]) / n; out.push(-0.691 + 10 * Math.log10(Math.max(1e-12, e))); }
  return out;
}
/* The mean of windows, by their energy, the silent ones left out. */
export function mean(windows) { const g = windows.filter((v) => v > -70); return g.length ? 10 * Math.log10(g.reduce((s, v) => s + 10 ** (v / 10), 0) / g.length) : -70; }
/* A click is a bend between samples far beyond the bends just before it. */
export function clicks(d) {
  const bend = (i) => Math.abs(d[i] - 2 * d[i - 1] + d[i - 2]); let n = 0;
  for (let i = 12; i < d.length; i++) { const j = bend(i); if (j < 0.006) continue; let near = 0; for (let k = 3; k < 11; k++) near = Math.max(near, bend(i - k)); if (j > near * 12) n++; }
  return n;
}
