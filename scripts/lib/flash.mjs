/* How often a moving picture flashes, by WCAG 2.3.1 (Three Flashes or Below
   Threshold). A flash is a pair of opposed changes in relative luminance of a
   tenth or more, the darker under 0.8, or of saturated red. What counts is
   how many times in one second a quarter of any part of the view 10 degrees
   across, taken as 341 by 256 CSS px, goes through such pairs; three is the
   most that is safe. Each point is counted where it is, and a quarter need
   not change at one moment, which is on the safe side of the rule.

   counter runs in a page, so it is one function that needs nothing else.
     const c = counter(cw, ch, z)   the view drawn small, z px to a point
     c.see(data, t)                 one frame's pixels at t seconds; give it
                                    every frame at 60 a second
     c.sum(secs)                    { light, red }, each { most, at, from,
                                    next, third }: `next` is how much of a
                                    part goes through one pair more, a quarter
                                    being the line, and `third` how much goes
                                    through three, whatever `most` is */
export function counter(cw, ch, z) {
  const n = cw * ch, lin = Float32Array.from({ length: 256 }, (_, v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const track = () => ({ ext: new Float32Array(n).fill(-1), dir: new Int8Array(n), times: Array.from({ length: n }, () => []) }), L = track(), R = track();
  const see = (T, i, v, step, t, dark) => {
    const e = T.ext[i]; if (e < 0) { T.ext[i] = v; return; }
    /* Going on the same way moves the turn; turning by a step is a change. */
    if (T.dir[i] && (v - e) * T.dir[i] > 0) { T.ext[i] = v; return; }
    if (Math.abs(v - e) >= step && (!dark || Math.min(v, e) < 0.8)) { T.times[i].push(t); T.dir[i] = v > e ? 1 : -1; T.ext[i] = v; }
  };
  return {
    see(d, t) { for (let i = 0; i < n; i++) { const r = lin[d[i * 4]], g = lin[d[i * 4 + 1]], b = lin[d[i * 4 + 2]], all = r + g + b; see(L, i, 0.2126 * r + 0.7152 * g + 0.0722 * b, 0.1, t, true); see(R, i, all > 0.02 && r / all >= 0.8 ? Math.max(0, r - g - b) * 320 : 0, 20, t, false); } },
    sum(secs) {
      const bw = Math.min(cw, Math.round(341 / z)), bh = Math.min(ch, Math.round(256 / z)), a = cw + 1, out = {};
      for (const [name, T] of [["light", L], ["red", R]]) {
        const top = { most: 0, at: 0, from: null }, share = [];
        for (let s = 0; s === 0 || s + 1 <= secs; s += 0.25) {
          const pairs = new Uint8Array(n); for (let i = 0; i < n; i++) { let k = 0; for (const t of T.times[i]) if (t >= s && t < s + 1) k++; pairs[i] = k >> 1; }
          for (let q = 1; q <= 8; q++) {
            const sat = new Uint32Array(a * (ch + 1)); let any = 0; for (let y = 0; y < ch; y++) { let row = 0; for (let x = 0; x < cw; x++) { row += pairs[y * cw + x] >= q ? 1 : 0; sat[(y + 1) * a + x + 1] = sat[y * a + x + 1] + row; } any += row; } if (!any) break;
            let best = 0, spot = null; for (let y = 0; y + bh <= ch; y += 4) for (let x = 0; x + bw <= cw; x += 4) { const v = sat[(y + bh) * a + x + bw] - sat[y * a + x + bw] - sat[(y + bh) * a + x] + sat[y * a + x]; if (v > best) { best = v; spot = [x * z, y * z]; } }
            const sh = best / (bw * bh); share[q] = Math.max(share[q] || 0, sh); if (sh >= 0.25 && q > top.most) Object.assign(top, { most: q, at: s, from: spot });
          }
        }
        out[name] = { ...top, next: +(share[top.most + 1] || 0).toFixed(2), third: +(share[3] || 0).toFixed(2) };
      }
      return out;
    },
  };
}
