/* Flashes in a moving picture, by the rule of WCAG 2.3.1, for a function run in
   the page. A flash is a pair of opposed changes in relative luminance of a
   tenth or more, the darker under 0.8. Every frame is drawn small, each point
   an average, and the answer is, in the worst part of the view of 341 by 256
   CSS pixels (ten degrees) and the worst second, the share of that part which
   flashed `pairs` times or more, whether or not at the same moment: stricter
   than the rule, which three flashes in a second over a quarter of it break.

   flashCount({ canvas, w, h, ground, seconds, draw, pairs }): `draw(t)` paints the
   canvas at the moment t. It holds no name from outside itself, so a gate can
   send it whole to the page. */
export function flashCount({ canvas, w, h, ground, seconds, draw, pairs = 4 }) {
  const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), n = cw * ch;
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const x = c.getContext("2d", { willReadFrequently: true });
  const lin = Float32Array.from({ length: 256 }, (_, v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const turn = new Float32Array(n).fill(-1), dir = new Int8Array(n), times = Array.from({ length: n }, () => []);
  const see = (i, v, t) => {
    const e = turn[i];
    if (e < 0) { turn[i] = v; return; }
    /* Still on its way: the turn moves with it. */
    if ((dir[i] > 0 && v > e) || (dir[i] < 0 && v < e)) { turn[i] = v; return; }
    if (Math.abs(v - e) < 0.1 || Math.min(v, e) >= 0.8) return;
    dir[i] = v > e ? 1 : -1; turn[i] = v; times[i].push(t);
  };
  for (let f = 0; f <= seconds * 60; f++) {
    draw(f / 60);
    x.fillStyle = `rgb(${ground.join(",")})`; x.fillRect(0, 0, cw, ch); x.drawImage(canvas, 0, 0, cw, ch);
    const d = x.getImageData(0, 0, cw, ch).data;
    for (let i = 0; i < n; i++) see(i, 0.2126 * lin[d[i * 4]] + 0.7152 * lin[d[i * 4 + 1]] + 0.0722 * lin[d[i * 4 + 2]], f / 60);
  }
  const bw = Math.min(cw, Math.round(341 / z)), bh = Math.min(ch, Math.round(256 / z)), a = cw + 1;
  let worst = 0;
  for (let s = 0; s <= seconds; s += 0.25) {
    const sum = new Uint32Array(a * (ch + 1));
    for (let y = 0; y < ch; y++) { let row = 0; for (let k = 0; k < cw; k++) { let m = 0; for (const t of times[y * cw + k]) if (t >= s && t < s + 1) m++; row += m >> 1 >= pairs ? 1 : 0; sum[(y + 1) * a + k + 1] = sum[y * a + k + 1] + row; } }
    for (let y = 0; y + bh <= ch; y += 4) for (let k = 0; k + bw <= cw; k += 4) worst = Math.max(worst, sum[(y + bh) * a + k + bw] - sum[y * a + k + bw] - sum[(y + bh) * a + k] + sum[y * a + k]);
  }
  return worst / (bw * bh);
}
