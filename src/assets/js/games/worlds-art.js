/* The worlds of World by World (plans/worlds.md), drawn dot by dot: each a
   ball lit from one side, with its own ground or clouds. Our own work
   throughout; no picture of a world was traced or used.

   A ball is dear to draw, so nothing here draws it in one go. ball(), rings()
   and haze() give a JOB: { c, step(ms) }, where `c` is the canvas and step
   works for about that long and says whether it is done. The scene
   (worlds-scene.js) runs the jobs a slice at a time while the 3, 2, 1 goes by,
   so that neither the press on Start nor any key waits for them.

   A world's skin is a function of a place on it, as the drawing meets it:
     skin(s) -> [red, green, blue], where s has x (right), a (toward its north)
     and b (toward us), each out of 1; lat and lon in radians.
   `holes` are craters: [x, y, z, width, big], on the side we see. `shape(a)`
   is how far the edge lies at each angle, for a small moon that is no ball. */
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const tint = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* Soft noise in three directions, so nothing has a seam. */
const LAT = (() => { const r = rng(9), a = new Float32Array(32768); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const g = (a, b, c) => LAT[((X + a) & 31) + (((Y + b) & 31) << 5) + (((Z + c) & 31) << 10)];
  return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), u), mix(g(0, 1, 0), g(1, 1, 0), u), v), mix(mix(g(0, 0, 1), g(1, 0, 1), u), mix(g(0, 1, 1), g(1, 1, 1), u), v), w);
}
export const fbm = (x, y, z, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); t += a; a *= 0.5; x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 5; } return s / t; };

/* A job from a generator that yields now and then. */
export function job(c, run) {
  const it = run(); let done = false;
  return { c, get done() { return done; }, step(ms = 8) { const end = performance.now() + ms; while (!done && performance.now() < end) done = !!it.next().done; return done; } };
}

/* The light: from the left, a little above, and somewhat toward us. */
export const SUN = (() => { const e = (21 * Math.PI) / 180, a = (-44 * Math.PI) / 180; return [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)]; })();
/* The same light on a picture that will be turned by `roll`. */
export const leaning = (roll) => { const c = Math.cos(roll), s = Math.sin(roll), up = SUN[2], x = SUN[0]; return [x * c - up * s, SUN[1], x * s + up * c]; };
/* Room round a ball for its air and its haze. */
export const ROOM = 1.22;
export function ball(R, { skin, tilt = 0, flat = 1, light = SUN, holes = [], rough = 0, air = null, glow = false, shade = null, shape = null, dusk = [0, 0.1, 0.2] }) {
  const N = Math.ceil(R * ROOM + 2), c = sheet(N * 2, N * 2);
  return job(c, function* () {
    const g = c.getContext("2d"), im = g.createImageData(N * 2, N * 2), d = im.data, SB = Math.sin(tilt), CB = Math.cos(tilt), qa = CB * CB + (SB * SB) / flat ** 2, qb = SB * CB * (1 / flat ** 2 - 1), qc = SB * SB + (CB * CB) / flat ** 2;
    /* The light in the picture's own directions, for ground that has slopes. */
    const V = [light[0], light[2] * CB - light[1] * SB, light[1] * CB + light[2] * SB], s = { x: 0, a: 0, b: 0, lat: 0, lon: 0, px: 0, py: 0 };
    const near = (y) => holes.filter((o) => Math.abs(o[1] - y) < o[3] * 1.4);
    for (let j = 0; j < N * 2; j++) {
      const y0 = (N - j - 0.5) / R, some = holes.length && !shape ? near(y0) : holes;
      for (let i = 0; i < N * 2; i++) {
        const x0 = (i + 0.5 - N) / R, p = (j * N * 2 + i) * 4, q0 = shape ? shape(Math.atan2(y0, x0)) : 1, x = x0 / q0, y = y0 / q0, hb = y * qb, D = hb * hb - qa * (x * x + y * y * qc - 1), edge = clamp(D * R * 0.55 + 0.5);
        if (air && edge < 1) { const q = Math.max(0, Math.hypot(x, y) - 1); if (q < 0.2) { const o = air[3] * Math.exp(-q * air[4]) * (glow ? 1 : clamp(0.3 + (x * V[0] + y * V[1]) * 0.9)) * (1 - smooth(0.12, 0.2, q)); d[p] = air[0]; d[p + 1] = air[1]; d[p + 2] = air[2]; d[p + 3] = 255 * o; } }
        if (edge <= 0) continue;
        const z = (-hb + Math.sqrt(Math.max(0, D))) / qa; s.x = x; s.a = (y * CB + z * SB) / flat; s.b = -y * SB + z * CB; s.lat = Math.asin(clamp(s.a, -1, 1)); s.lon = Math.atan2(x, s.b); s.px = x; s.py = y;
        const k = skin(s); let nx = x, na = s.a / flat, nb = s.b; const l = Math.hypot(nx, na, nb); nx /= l; na /= l; nb /= l; const cosv = clamp(nb * CB + na * SB); let dot = nx * light[0] + nb * light[1] + na * light[2]; const round = dot; let t = 1;
        if (rough || some.length) {
          let sx = 0, sy = 0; const Z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
          for (const [ax, ay, az, w, big] of some) { const dx = x - ax, dy = y - ay, q = Math.sqrt(dx * dx + dy * dy + (Z - az) ** 2) / w; if (q > 1.35) continue; const h = q < 0.8 ? q * (big ? 0.55 : 0.8) : q < 1 ? mix(0.8, -1.1, (q - 0.8) / 0.2) : (-1.1 * (1.35 - q)) / 0.35, n = 1 / Math.max(0.001, Math.hypot(dx, dy)), m = big ? 0.62 : 0.42; sx += dx * n * h * m; sy += dy * n * h * m; t += q < 0.8 ? -0.05 : 0.04; if (big && q < 0.17) { sx -= dx * n * 0.9; sy -= dy * n * 0.9; t += 0.08; } }
          if (rough) { const n1 = fbm(x * 6 + 3, y * 6, Z * 6 + 1, 5); sx += (fbm(x * 6 + 3.09, y * 6, Z * 6 + 1, 5) - n1) * rough * 22; sy += (fbm(x * 6 + 3, y * 6 + 0.09, Z * 6 + 1, 5) - n1) * rough * 22; t *= 0.92 + 0.16 * n1; }
          const mx = x - sx, my = y - sy, ml = Math.hypot(mx, my, Z); dot = (mx * V[0] + my * V[1] + Z * V[2]) / ml;
        }
        let lit; if (glow) lit = 0.72 + 0.28 * Math.pow(cosv, 0.5); else { const day = smooth(-0.06, 0.34, round) * (0.3 + 0.76 * Math.pow(clamp(dot), 0.7)); lit = day * (0.55 + 0.45 * Math.pow(cosv, 0.42)) * 1.09 * t * (shade ? shade(s, light) : 1); }
        const e = glow ? 0 : 1 - smooth(0.05, 0.5, round), was = d[p + 3] / 255, all = edge + was * (1 - edge), put = (i, v) => { d[p + i] = Math.min(255, (v * edge + d[p + i] * was * (1 - edge)) / all); };
        put(0, Math.min(255, k[0] * lit * (1 - dusk[0] * e) + (glow ? 0 : 4))); put(1, Math.min(255, k[1] * lit * (1 - dusk[1] * e) + (glow ? 0 : 5))); put(2, Math.min(255, k[2] * lit * (1 - dusk[2] * e) + (glow ? 0 : 10))); d[p + 3] = 255 * all;
      }
      if (j % 4 === 3) yield;
    }
    g.putImageData(im, 0, 0);
  });
}
/* Craters by chance over the side we see, none in the places `keep` refuses. */
export function craters(seed, n, { most = 0.12, keep = null, big = [] } = {}) {
  const r = rng(seed), out = []; for (let i = 0; i < n * 3 && out.length < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI, w = 0.02 + most * r() ** 3, q = Math.sqrt(1 - u * u), o = [Math.cos(a) * q, u, Math.sin(a) * q, w]; if (!keep || keep(o)) out.push(o); }
  for (const [x, y, w] of big) out.push([x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)), w, 1]);
  return out;
}
/* A place by its latitude and longitude, degrees, with the middle of the side
   we see at `mid`: [x, y, z], y toward the north. */
export const place = (lat, lon, mid = 0) => { const p = (lat * Math.PI) / 180, l = ((lon - mid) * Math.PI) / 180; return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)]; };

/* A thing in haze: its shapes run together, under a thin mist. */
export function haze(of, much = 18) {
  const c = sheet(1, 1);
  return job(c, function* () {
    let s = of; const go = (w, h) => { const n = sheet(w, h), g = n.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, n.width, n.height); s = n; };
    for (let w = of.width; w > of.width / much; w /= 2) { go(s.width / 2, s.height / 2); yield; } while (s.width * 2 < of.width) { go(s.width * 2, s.height * 2); yield; }
    c.width = of.width; c.height = of.height; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, c.width, c.height); g.globalAlpha = 0.16; g.drawImage(of, 0, 0); g.globalAlpha = 0.3; g.globalCompositeOperation = "source-atop"; g.fillStyle = "#8d97b4"; g.fillRect(0, 0, c.width, c.height);
    /* What spreads out to the picture's edge goes to nothing before it, or
       the haze would end in a straight line. */
    const r = c.width / 2, fade = g.createRadialGradient(r, r, r * 0.84, r, r, r * 0.99); fade.addColorStop(0, "#000"); fade.addColorStop(1, "transparent");
    g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.setTransform(1, 0, 0, c.height / c.width, 0, 0); g.fillStyle = fade; g.fillRect(0, 0, c.width, c.width);
  });
}
/* Rings, seen from `tilt` above them. `at(q)` is [how solid, red, green, blue]
   at q of the planet's own radii. The planet's shadow lies across them. */
export function rings(R, { from, to, at, tilt, flat = 1, reach, light = SUN }) {
  const SB = Math.sin(tilt), W = Math.ceil(R * reach), H = Math.ceil(R * reach * SB), c = sheet(W * 2, H * 2);
  return job(c, function* () {
    const g = c.getContext("2d"), im = g.createImageData(W * 2, H * 2), d = im.data, r = rng(5);
    for (let j = 0; j < H * 2; j++) {
      for (let i = 0; i < W * 2; i++) {
        const x = (i + 0.5 - W) / R, b = -(H - j - 0.5) / R / SB, q = Math.hypot(x, b); if (q < from - 0.1 || q >= to + 0.1) continue;
        let o = 0, k0 = 0, k1 = 0, k2 = 0; for (let u = 0; u < 12; u++) { const v = Math.hypot((i + ((u % 3) + 0.5) / 3 - W) / R, (H - j - (Math.floor(u / 3) + 0.5) / 4) / R / SB); if (v < from || v >= to) continue; const e = at(v); if (!e) continue; o += e[0]; k0 += e[1] * e[0]; k1 += e[2] * e[0]; k2 += e[3] * e[0]; }
        if (!o) continue; k0 /= o; k1 /= o; k2 /= o; o /= 12;
        const B = x * light[0] + b * light[1], D = B * B - (light[0] ** 2 + light[1] ** 2 + (light[2] / flat) ** 2) * (q * q - 1), dark = B < 0 ? smooth(-0.05, 0.05, D) : 0, lit = (0.93 + 0.1 * Math.cos(Math.atan2(b, x) * 2 + 0.7) + (r() - 0.5) * 0.05) * (1 - 0.93 * dark), p = (j * W * 2 + i) * 4;
        d[p] = k0 * lit; d[p + 1] = k1 * lit; d[p + 2] = k2 * lit; d[p + 3] = 255 * o * mix(1, 0.94, dark);
      }
      if (j % 3 === 2) yield;
    }
    g.putImageData(im, 0, 0);
  });
}

/* A picture made once by a drawing of its own, `reach` radii each way. */
export const plate = (R, reach, draw) => { const N = Math.ceil(R * reach), c = sheet(N * 2, N * 2); return job(c, function* () { const g = c.getContext("2d"); g.translate(N, N); g.scale(R, R); draw(g, 1 / R); yield; }); };
