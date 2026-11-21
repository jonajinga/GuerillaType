/* A QR code encoder, written for this site (release 94; the owner's
 * answer Q9 of 21 November 2026: written fresh, not taken from a
 * library). It does what a share link needs and nothing more: byte
 * mode, error correction level M (about 15% of the code can be lost),
 * versions 1 to 10, so a link of up to 213 bytes. Written from the
 * published standard (ISO/IEC 18004): the tables below are its numbers.
 *
 *   qrMatrix(text)  -> { size, dark: (x, y) => boolean } or null when
 *                      the text is too long
 *   qrSvg(text, { size, ink, paper, margin }) -> an SVG string, or ""
 *
 * Plain ESM with no imports, as every file in lib/og is.
 */

/* Level M, per version: [error correction codewords per block,
   [blocks, data codewords each], ...]. */
const BLOCKS = [
  null,
  [10, [1, 16]],
  [16, [1, 28]],
  [26, [1, 44]],
  [18, [2, 32]],
  [24, [2, 43]],
  [16, [4, 27]],
  [18, [4, 31]],
  [22, [2, 38], [2, 39]],
  [22, [3, 36], [2, 37]],
  [26, [4, 43], [1, 44]],
];
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const MAX_VERSION = 10;

/* ── arithmetic in GF(256), with the polynomial 0x11D ───────────── */
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

/* The generator polynomial of degree n, highest term first. */
function generator(n) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j];
      next[j + 1] ^= mul(g[j], EXP[i]);
    }
    g = next;
  }
  return g;
}

/* The error correction codewords of `data`, by long division. */
export function rsRemainder(data, n) {
  const g = generator(n);
  const r = new Array(n).fill(0);
  for (const d of data) {
    const f = d ^ r[0];
    r.shift();
    r.push(0);
    for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f);
  }
  return r;
}

const dataCodewords = (v) => BLOCKS[v].slice(1).reduce((s, [n, k]) => s + n * k, 0);

/* ── the bits ───────────────────────────────────────────────────── */
function encodeData(bytes, v) {
  const bits = [];
  const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(0b0100, 4);
  put(bytes.length, v < 10 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  const cap = dataCodewords(v) * 8;
  put(0, Math.min(4, cap - bits.length));
  while (bits.length % 8) bits.push(0);
  const out = [];
  for (let i = 0; i < bits.length; i += 8) out.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  for (let pad = 0xec; out.length < dataCodewords(v); pad ^= 0xec ^ 0x11) out.push(pad);
  return out;
}

/* Split into blocks, add each block's error correction, and interleave. */
function codewords(data, v) {
  const [ec, ...groups] = BLOCKS[v];
  const blocks = [];
  let at = 0;
  for (const [n, k] of groups) {
    for (let i = 0; i < n; i++) {
      const d = data.slice(at, at + k);
      at += k;
      blocks.push({ d, e: rsRemainder(d, ec) });
    }
  }
  const out = [];
  const longest = Math.max(...blocks.map((b) => b.d.length));
  for (let i = 0; i < longest; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
  for (let i = 0; i < ec; i++) for (const b of blocks) out.push(b.e[i]);
  return out;
}

/* ── the grid ───────────────────────────────────────────────────── */
function bch(value, poly, bitsOfPoly) {
  let v = value << (bitsOfPoly - 1);
  for (let i = 31 - Math.clz32(v); i >= bitsOfPoly - 1; i--) if ((v >>> i) & 1) v ^= poly << (i - (bitsOfPoly - 1));
  return (value << (bitsOfPoly - 1)) | v;
}
/* Level M is 00; the five bits are the level and the mask. */
export const formatBits = (mask) => bch((0b00 << 3) | mask, 0x537, 11) ^ 0x5412;
const versionBits = (v) => bch(v, 0x1f25, 13);

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function baseGrid(v) {
  const n = v * 4 + 17;
  const dark = Array.from({ length: n }, () => new Array(n).fill(false));
  const fixed = Array.from({ length: n }, () => new Array(n).fill(false));
  const set = (x, y, d) => { if (x >= 0 && y >= 0 && x < n && y < n) { dark[y][x] = d; fixed[y][x] = true; } };
  /* The three finders, each with its white border. */
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        set(fx + dx, fy + dy, ring !== 2 && ring !== 4);
      }
    }
  }
  /* The timing lines. */
  for (let i = 8; i < n - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  /* The alignment patterns, where they do not meet a finder. */
  const a = ALIGN[v];
  for (const cy of a) {
    for (const cx of a) {
      if ((cx === 6 && cy === 6) || (cx === 6 && cy === n - 7) || (cx === n - 7 && cy === 6)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
  /* The dark module, and room for the format bits. */
  set(8, n - 8, true);
  for (let i = 0; i < 9; i++) { if (!fixed[8][i]) set(i, 8, false); if (!fixed[i][8]) set(8, i, false); }
  for (let i = 0; i < 8; i++) { set(n - 1 - i, 8, false); set(8, n - 1 - i, false); }
  set(8, n - 8, true);
  /* The version bits, from version 7. */
  if (v >= 7) {
    const bits = versionBits(v);
    for (let i = 0; i < 18; i++) {
      const d = ((bits >>> i) & 1) === 1;
      const x = Math.floor(i / 3), y = n - 11 + (i % 3);
      set(x, y, d);
      set(y, x, d);
    }
  }
  return { n, dark, fixed };
}

function placeData(g, words) {
  const { n, dark, fixed } = g;
  let i = 0;
  const total = words.length * 8;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? n - 1 - vert : vert;
        if (fixed[y][x]) continue;
        dark[y][x] = i < total ? ((words[i >>> 3] >>> (7 - (i & 7))) & 1) === 1 : false;
        i++;
      }
    }
  }
}

function placeFormat(dark, n, mask) {
  const bits = formatBits(mask);
  const b = (i) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) dark[i][8] = b(i);
  dark[7][8] = b(6);
  dark[8][8] = b(7);
  dark[8][7] = b(8);
  for (let i = 9; i < 15; i++) dark[8][14 - i] = b(i);
  for (let i = 0; i < 8; i++) dark[8][n - 1 - i] = b(i);
  for (let i = 8; i < 15; i++) dark[n - 15 + i][8] = b(i);
  dark[n - 8][8] = true;
}

/* The standard's four penalties; the mask with the least is used. */
export function penalty(dark) {
  const n = dark.length;
  let p = 0;
  for (let k = 0; k < 2; k++) {
    for (let a = 0; a < n; a++) {
      let run = 1;
      const at = (b) => (k ? dark[b][a] : dark[a][b]);
      for (let b = 1; b < n; b++) {
        if (at(b) === at(b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
      }
      for (let b = 0; b + 10 < n + 1; b++) {
        const s = Array.from({ length: 11 }, (_, i) => (b + i < n ? at(b + i) : false));
        const pat = [true, false, true, true, true, false, true];
        const ok = (off) => pat.every((d, i) => s[off + i] === d);
        if (b + 10 < n && ok(0) && !s[7] && !s[8] && !s[9] && !s[10]) p += 40;
        if (b + 10 < n && !s[0] && !s[1] && !s[2] && !s[3] && ok(4)) p += 40;
      }
    }
  }
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const d = dark[y][x];
    if (d === dark[y][x + 1] && d === dark[y + 1][x] && d === dark[y + 1][x + 1]) p += 3;
  }
  let darkCount = 0;
  for (const r of dark) for (const d of r) if (d) darkCount++;
  p += Math.floor(Math.abs(darkCount * 20 - n * n * 10) / (n * n)) * 10;
  return p;
}

/* The code for `text`, or null when it is longer than version 10 holds. */
export function qrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  let v = 1;
  while (v <= MAX_VERSION && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(v) * 8) v++;
  if (v > MAX_VERSION) return null;
  const words = codewords(encodeData(bytes, v), v);
  let best = null;
  for (let mask = 0; mask < 8; mask++) {
    const g = baseGrid(v);
    placeData(g, words);
    const f = MASKS[mask];
    for (let y = 0; y < g.n; y++) for (let x = 0; x < g.n; x++) if (!g.fixed[y][x] && f(x, y)) g.dark[y][x] = !g.dark[y][x];
    placeFormat(g.dark, g.n, mask);
    const score = penalty(g.dark);
    if (!best || score < best.score) best = { score, dark: g.dark, n: g.n, mask, version: v };
  }
  return { size: best.n, version: best.version, mask: best.mask, dark: (x, y) => !!best.dark[y] && best.dark[y][x] === true };
}

/* An SVG of the code, `size` pixels square, with a quiet border of
   `margin` modules (the standard asks for 4; a card's own paper adds
   to it). Empty when the text is too long. */
export function qrSvg(text, { size = 300, ink = "#111111", paper = "#FFFFFF", margin = 4 } = {}) {
  const q = qrMatrix(text);
  if (!q) return "";
  const n = q.size + margin * 2;
  let d = "";
  for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.dark(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges">`
    + `<rect width="${n}" height="${n}" fill="${paper}"/><path fill="${ink}" d="${d}"/></svg>`;
}

export default qrSvg;
