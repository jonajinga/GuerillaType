const sharp = require("sharp");
const D = process.argv[2] || __dirname, K = 4;
const SOURCE = require("path").resolve(__dirname, "../../src/assets/img/Guerilla Type Favicon.png");
const EX = { left: 440, top: 100, width: 530, height: 560 };          // source region worked on
const W = EX.width * K, H = EX.height * K;
const tx = (sx) => (sx - EX.left) * K, ty = (sy) => (sy - EX.top) * K;
// expression edits were drawn in "zoom" coordinates: source (740,139) at 4x
const ZOX = tx(740), ZOY = ty(139);
const INK = "#000", PAPER = "#fff";
const eraseMouth = `<path d="M262,575 C380,560 520,580 600,590 L602,655 C598,690 584,712 564,728 C520,740 460,742 420,738 C350,730 300,700 262,660 Z" fill="${PAPER}"/><ellipse cx="324" cy="564" rx="40" ry="13" fill="${PAPER}"/><path d="M545.0,550 L549.5,556 L553.7,562 L557.7,568 L561.5,574 L564.9,580 L568.0,586 L570.9,592 L573.4,598 L575.7,604 L577.6,610 L579.2,616 L580.5,622 L581.5,628 L582.2,634 L582.6,640 L582.7,646 L582.4,652 L581.9,658 L581.1,664 L579.9,670 L578.5,676 L576.9,682 L574.9,688 L572.7,694 L570.2,700 L567.5,706 L564.6,712 L561.4,718 L558.1,724 L554.5,730 L550.8,736 L546.9,742 L542.9,748 L538.8,754 L534.5,760 L530.1,766 L525.7,772 L521.2,778 L516.7,784 L538.7,784 L543.2,778 L547.7,772 L552.1,766 L556.5,760 L560.8,754 L564.9,748 L568.9,742 L572.8,736 L576.5,730 L580.1,724 L583.4,718 L586.6,712 L589.5,706 L592.2,700 L594.7,694 L596.9,688 L598.9,682 L600.5,676 L601.9,670 L603.1,664 L603.9,658 L604.4,652 L604.7,646 L604.6,640 L604.2,634 L603.5,628 L602.5,622 L601.2,616 L599.6,610 L597.7,604 L595.4,598 L592.9,592 L590.0,586 L586.9,580 L583.5,574 L579.7,568 L575.7,562 L571.5,556 L567.0,550 Z" fill="${PAPER}"/><path d="M567.0,550 L571.5,556 L575.7,562 L579.7,568 L583.5,574 L586.9,580 L590.0,586 L592.9,592 L595.4,598 L597.7,604 L599.6,610 L601.2,616 L602.5,622 L603.5,628 L604.2,634 L604.6,640 L604.7,646 L604.4,652 L603.9,658 L603.1,664 L601.9,670 L600.5,676 L598.9,682 L596.9,688 L594.7,694 L592.2,700 L589.5,706 L586.6,712 L583.4,718 L580.1,724 L576.5,730 L572.8,736 L568.9,742 L564.9,748 L560.8,754 L556.5,760 L552.1,766 L547.7,772 L543.2,778 L538.7,784 L564.7,784 L569.2,778 L573.7,772 L578.1,766 L582.5,760 L586.8,754 L590.9,748 L594.9,742 L598.8,736 L602.5,730 L606.1,724 L609.4,718 L612.6,712 L615.5,706 L618.2,700 L620.7,694 L622.9,688 L624.9,682 L626.5,676 L627.9,670 L629.1,664 L629.9,658 L630.4,652 L630.7,646 L630.6,640 L630.2,634 L629.5,628 L628.5,622 L627.2,616 L625.6,610 L623.7,604 L621.4,598 L618.9,592 L616.0,586 L612.9,580 L609.5,574 L605.7,568 L601.7,562 L597.5,556 L593.0,550 Z" fill="${INK}"/>`;
const eraseEye = "";   // the eye is filled exactly by closeEye() for the faces in CLOSE_EYE
const EXPR = {
  original: "",
  determined: eraseMouth + `<path d="M372,640 C430,628 510,628 572,642" stroke="${INK}" stroke-width="20" stroke-linecap="round" fill="none"/>`,
  surprised: eraseMouth + `<ellipse cx="478" cy="640" rx="38" ry="44" fill="${INK}"/>`,
  wink: eraseEye + `<path d="M493,468 C503,455 523,455 533,466" stroke="${PAPER}" stroke-width="9" stroke-linecap="round" fill="none"/>`,
  calm: eraseEye + `<path d="M493,457 C503,469 523,469 533,457" stroke="${PAPER}" stroke-width="9" stroke-linecap="round" fill="none"/>` + eraseMouth + `<path d="M380,630 C430,660 520,662 568,628" stroke="${INK}" stroke-width="17" stroke-linecap="round" fill="none"/>`,
  grin: eraseMouth + `<path d="M330,600 C400,690 540,700 600,610 C520,640 410,640 330,600 Z" fill="${INK}"/><path d="M372,628 C430,650 510,652 566,634 L560,646 C510,662 430,660 378,640 Z" fill="${PAPER}"/>`,
};
async function baseMask() {
  const { data } = await sharp(SOURCE).flatten({ background: "#ffffff" }).extract(EX)
    .resize(W, H, { kernel: "lanczos3" }).greyscale().blur(1.4).raw().toBuffer({ resolveWithObject: true });
  return data; // 0..255, dark = ink
}
const CLOSE_EYE = new Set(["wink", "calm"]);
function closeEye(g) {
  // fill the pale eye with ink, exactly: flood from a point inside it, kept to a box around the eye
  const x0 = ZOX + 440, x1 = ZOX + 600, y0 = ZOY + 420, y1 = ZOY + 500, st = [(ZOY + 462) * W + (ZOX + 512)];
  while (st.length) { const p = st.pop(); const x = p % W, y = (p / W) | 0;
    if (x < x0 || x > x1 || y < y0 || y > y1 || g[p] < 128) continue; g[p] = 0;
    st.push(p + 1, p - 1, p + W, p - W); }
  return g;
}
async function withExpression(grey, name) {
  const inner = EXPR[name]; if (!inner) return Buffer.from(grey);
  if (CLOSE_EYE.has(name)) grey = closeEye(Buffer.from(grey));
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g transform="translate(${ZOX},${ZOY})">${inner}</g></svg>`);
  const out = await sharp(grey, { raw: { width: W, height: H, channels: 1 } }).composite([{ input: svg }]).extractChannel(0).raw().toBuffer();
  return out;
}
// label map: 0 paper, 1 ink, 2 accent (bandana)
function labels(grey, { band, chinFill }) {
  const L = new Uint8Array(W * H);
  for (let i = 0; i < L.length; i++) L[i] = grey[i] < 128 ? 1 : 0;
  if (chinFill) for (let y = ty(290); y < H; y++) for (let x = tx(640); x < tx(y < ty(296) ? 748 : y < ty(330) ? 780 : 800); x++) L[y * W + x] = 1;
  if (band) {
    // knot and tails: ink left of the head's edge, in the knot's box
    for (let y = ty(158); y < ty(226); y++) for (let x = tx(670); x < tx(731); x++) if (L[y * W + x] === 1) L[y * W + x] = 2;
    // the band across the forehead: the enclosed pale wedge, by flood fill from a point inside it
    const seed = ty(197) * W + tx(822), stack = [seed];
    while (stack.length) { const p = stack.pop(); if (L[p] !== 0) continue; L[p] = 2; const x = p % W;
      if (x > 0) stack.push(p - 1); if (x < W - 1) stack.push(p + 1); stack.push(p - W); stack.push(p + W); }
    // a strip joining the knot to the wedge's point
    const x0 = tx(729), x1 = tx(790);
    for (let x = x0; x < x1; x++) { const f = (x - x0) / (x1 - x0), yc = ty(196.5 - 3 * f), hw = (3.2 - 2.2 * f) * K;
      for (let y = Math.round(yc - hw); y <= Math.round(yc + hw); y++) L[y * W + x] = 2; }
  }
  return L;
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
async function render(L, crop, S, [paper, ink, accent]) {
  // crop in source coords (square); draw colors at 4x, then scale down for smooth edges
  const cx = tx(crop.left), cy = ty(crop.top), cw = crop.size * K;
  const P = hex(paper), I = hex(ink), A = hex(accent || ink);
  const buf = Buffer.alloc(cw * cw * 3);
  for (let y = 0; y < cw; y++) for (let x = 0; x < cw; x++) {
    const sy = cy + y, sx = cx + x;
    const l = sy >= 0 && sy < H && sx >= 0 && sx < W ? L[sy * W + sx] : 0;
    const c = l === 2 ? A : l === 1 ? I : P; const o = (y * cw + x) * 3;
    buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2];
  }
  const small = await sharp(buf, { raw: { width: cw, height: cw, channels: 3 } }).resize(S, S, { kernel: "lanczos3" }).raw().toBuffer();
  const out = Buffer.alloc(S * S * 4), r = S / 2;
  for (let i = 0; i < S * S; i++) { const x = i % S, y = (i / S) | 0, d = Math.hypot(x + 0.5 - r, y + 0.5 - r);
    out[i * 4] = small[i * 3]; out[i * 4 + 1] = small[i * 3 + 1]; out[i * 4 + 2] = small[i * 3 + 2];
    out[i * 4 + 3] = 255 * Math.max(0, Math.min(1, r - d)); }
  return sharp(out, { raw: { width: S, height: S, channels: 4 } }).png().toBuffer();
}
const HEAD = { left: 676, top: 116, size: 246 }, WHOLE = { left: 446, top: 118, size: 520 };
const label = (t, w, size = 24) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34"><text x="${w / 2}" y="26" text-anchor="middle" font-family="sans-serif" font-size="${size}" fill="#333">${t}</text></svg>`);
async function sheet(file, rows, cols, cell, items) {
  const comps = [];
  items.forEach((it, i) => { const c = i % cols, r = (i / cols) | 0;
    comps.push({ input: it.img, left: c * (cell + 16) + 8, top: r * (cell + 50) + 40 });
    if (it.caption) comps.push({ input: label(it.caption, cell, 20), left: c * (cell + 16) + 8, top: r * (cell + 50) + 4 }); });
  await sharp({ create: { width: cols * (cell + 16) + 16, height: rows * (cell + 50) + 40, channels: 4, background: "#ffffff" } }).composite(comps).png().toFile(file);
}
(async () => {
  const grey = await baseMask();
  // 1. expressions, fixed mouth, head cut, two palettes
  const items = [];
  for (const pal of [["#f3ead8", "#1f2f4f"], ["#e8b934", "#2b2b2b"]])
    for (const name of Object.keys(EXPR)) {
      const L = labels(await withExpression(grey, name), { chinFill: true });
      items.push({ img: await render(L, HEAD, 220, pal), caption: name });
    }
  await sheet(D + "/v2-expressions.png", 2, 6, 220, items);
  // 2. bandana colors
  const accents = [["red", "#c8102e"], ["orange", "#e8702a"], ["gold", "#e8b934"], ["green", "#2e9e5b"], ["teal", "#1aa6a6"], ["blue", "#2f6fd6"], ["purple", "#7b4bd0"], ["pink", "#e85a9a"]];
  const bItems = [];
  const Lh = labels(await withExpression(grey, "original"), { band: true, chinFill: true });
  const Lw = labels(await withExpression(grey, "original"), { band: true });
  for (const [n, a] of accents) bItems.push({ img: await render(Lw, WHOLE, 200, ["#f6f5f1", "#151515", a]), caption: n });
  for (const [n, a] of accents) bItems.push({ img: await render(Lh, HEAD, 200, ["#f6f5f1", "#151515", a]), caption: "" });
  const pals = [["#1f2f4f", "#f3ead8", "#e8b934"], ["#cfe6d3", "#1d3b2a", "#e8702a"], ["#191628", "#c8b6ff", "#e85a9a"], ["#e8b934", "#2b2b2b", "#c8102e"],
                ["#bcdcf2", "#13324a", "#e8702a"], ["#f2c9d4", "#4a1f2e", "#1aa6a6"], ["#3b4452", "#e6e9ee", "#2e9e5b"], ["#efe2c4", "#3a2f1f", "#2f6fd6"]];
  for (const p of pals) bItems.push({ img: await render(Lh, HEAD, 200, p), caption: "" });
  await sheet(D + "/v2-bandanas.png", 3, 8, 200, bItems);
  // small check
  const sm = [];
  for (const p of pals.slice(0, 4)) for (const name of ["original", "surprised", "grin"]) {
    const L = labels(await withExpression(grey, name), { band: true, chinFill: true });
    sm.push({ input: await render(L, HEAD, 40, p) });
  }
  await sharp({ create: { width: 12 * 48 + 8, height: 56, channels: 4, background: "#ffffff" } })
    .composite(sm.map((s, i) => ({ ...s, left: 8 + i * 48, top: 8 }))).png().toFile(D + "/v2-small.png");
  console.log("ok");
})();
