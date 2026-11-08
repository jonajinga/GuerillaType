/* The site's icons: the full GuerillaType mark (the gorilla carrying a
   keyboard that makes the G), black on white. Owner's decision of 31
   October: the whole mark, not the face, and not red.

   Every size is drawn from one clean mask of the mark. The source is a
   1408x768 picture, black on a textured off-white ground, with a small
   watermark in its lower right corner that the crop leaves out. The
   mark is cut out, enlarged four times, softened and thresholded, which
   gives smooth edges and no speckle from the ground's texture; each icon
   is then scaled down from that mask, so its edges are anti-aliased at
   the size it is shown.

     gt-icon-16/32/48.png    browser tabs: a white rounded tile, so the
                             black mark shows on dark tab bars too
     favicon.ico             the same three sizes, for browsers that ask
                             for /favicon.ico by default
     gt-apple-touch-180.png  iOS home screen: a full white square (iOS
                             rounds the corners itself)
     gt-icon-192/512.png     installed app, purpose "any": rounded tile
     gt-maskable-192/512.png installed app, purpose "maskable": a full
                             square with the mark inside the safe circle
                             (80% of the width) that Android crops to
     brand-mark-96(-light).png  the header logo, transparent, in the dark
                             and light inks of the themes

   Run: node scripts/gen-favicons.mjs */
import sharp from "sharp";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const imgDir = resolve(root, "src", "assets", "img");
const SOURCE = resolve(imgDir, "Guerilla Type Favicon.png");

// The mark's box in the source, found by measuring its dark pixels
// (510,139 to 899,615), with a little room around it.
const PAD = 8;
const CROP = { left: 510 - PAD, top: 139 - PAD, width: 390 + 2 * PAD, height: 477 + 2 * PAD };
const UP = 4;            // enlarge before thresholding, for smooth edges
const INK = { r: 0, g: 0, b: 0 };
const PAPER = { r: 255, g: 255, b: 255 };

/* 1. One high-resolution mask: 255 where the mark is, 0 elsewhere.
      The ground is 216 to 244 bright and the mark about 30, so 132 cuts
      cleanly between them. */
const mask = await sharp(SOURCE)
  .flatten({ background: PAPER })
  .extract(CROP)
  .greyscale()
  .resize(CROP.width * UP, CROP.height * UP, { kernel: "lanczos3" })
  .blur(1.2)
  .threshold(132)
  .negate()
  .toColourspace("b-w")
  .raw()
  .toBuffer({ resolveWithObject: true });
if (mask.info.channels !== 1) throw new Error(`the mask has ${mask.info.channels} channels, expected 1`);
const MW = mask.info.width, MH = mask.info.height;
const ASPECT = MW / MH;

/* The mark at a given height, in one ink, with its own alpha. */
async function markAt(height, ink = INK) {
  const h = Math.max(1, Math.round(height));
  const w = Math.max(1, Math.round(h * ASPECT));
  const alpha = await sharp(mask.data, { raw: { width: MW, height: MH, channels: 1 } })
    .resize(w, h, { kernel: "lanczos3" })
    .extractChannel(0)   // sharp would otherwise hand back three channels
    .raw()
    .toBuffer();
  if (alpha.length !== w * h) throw new Error(`mask at ${w}x${h} came back as ${alpha.length} bytes`);
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = ink.r; rgba[i * 4 + 1] = ink.g; rgba[i * 4 + 2] = ink.b; rgba[i * 4 + 3] = alpha[i];
  }
  return { buf: await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer(), w, h };
}

/* A tile: white, square or with rounded corners, the mark centered at
   `fill` of the tile's height. A transparent outside lets the rounded
   corners show the page or tab bar behind them. */
async function tile(size, { fill, radius = 0 }) {
  const m = await markAt(size * fill);
  const r = Math.round(size * radius);
  const shape = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
    `<rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="#fff"/></svg>`);
  return sharp(shape)
    .composite([{ input: m.buf, left: Math.round((size - m.w) / 2), top: Math.round((size - m.h) / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const out = (name, buf) => { writeFileSync(resolve(imgDir, name), buf); console.log("  wrote", name, buf.length, "bytes"); };

// Browser tabs. Small sizes need the mark as large as the tile allows.
const tabs = {};
for (const s of [16, 32, 48]) {
  tabs[s] = await tile(s, { fill: 0.9, radius: 0.2 });
  out(`gt-icon-${s}.png`, tabs[s]);
}
// iOS home screen: a full square; iOS adds its own rounded corners.
out("gt-apple-touch-180.png", await tile(180, { fill: 0.76 }));
// Installed app, purpose "any".
for (const s of [192, 512]) out(`gt-icon-${s}.png`, await tile(s, { fill: 0.78, radius: 0.22 }));
// Installed app, purpose "maskable": the mark's box must fit inside a
// circle 80% of the tile wide, so its diagonal is at most 0.8 of it.
const maskFill = 0.8 / Math.hypot(1, ASPECT) * 0.96;
for (const s of [192, 512]) out(`gt-maskable-${s}.png`, await tile(s, { fill: maskFill }));

/* The header logo, shown at 40 CSS pixels (36 on phones), so drawn at
   96 for sharp edges on high-density screens. Transparent, in the two
   inks main.js swaps between: the dark figure on light themes, the
   light figure on dark ones. It replaces a 192 pixel, 36 KB file. */
for (const [name, ink] of [["brand-mark-96.png", { r: 30, g: 32, b: 45 }], ["brand-mark-96-light.png", { r: 236, g: 237, b: 239 }]]) {
  const m = await markAt(96, ink);
  const canvas = await sharp({ create: { width: 96, height: 96, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: m.buf, left: Math.round((96 - m.w) / 2), top: 0 }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  out(name, canvas);
}

/* favicon.ico: an ICO directory holding the three PNGs as they are
   (PNG inside ICO is supported by every current browser). */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e); head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((x) => x.data)]);
}
const icoBuf = ico([16, 32, 48].map((s) => ({ size: s, data: tabs[s] })));
writeFileSync(resolve(root, "src", "favicon.ico"), icoBuf);
console.log("  wrote src/favicon.ico", icoBuf.length, "bytes");
