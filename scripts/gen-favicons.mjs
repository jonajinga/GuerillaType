/* The site's icons: the whole GuerillaType mark (the gorilla carrying the
   keyboard that makes the G), black on white. Owner's decision of 31
   October: the whole mark, not the face, and not red; the mark redrawn
   on November 28, 2026 (art/STANDARD.md; scripts/gen-mark.mjs).

   Every icon is drawn from the art's own vector mark (art/phase0/mark.mjs,
   with today's G board, its keys inside the case and its bar smoothed:
   art/parts/keyboard.mjs, todayG), at the size it is shown, so each size
   is the drawing for that size: below 96 px the mark keeps one eye, and
   at 16 to 32 px its features and keys sit on whole pixels (the art's
   reduction, art/phase0/small.mjs).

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
     brand-mark-96(-light).png  the header logo, shown at 32 CSS pixels and
                             drawn as the 32 px mark at three times its
                             size, transparent, in the dark and light inks
                             of the themes (the light one is the dark
                             theme's drawing: its eye is built for dark)

   Run: node scripts/gen-favicons.mjs (then node scripts/gen-og-mark.mjs) */
import sharp from "sharp";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { mark } from "../art/phase0/mark.mjs";
import { todayG, fixedSmall } from "../art/parts/keyboard.mjs";
import { snappedKeys } from "../art/phase0/small.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const imgDir = resolve(root, "src", "assets", "img");
const KB = todayG({ smallKeys: (sz) => (sz <= 32 ? fixedSmall(sz, snappedKeys(sz)) : null) });
/* The mark fills 0.9 of its 96 box's height (y 4.9 to 91.1) and is about
   0.81 as wide as it is tall. */
const BOX_FILL = 0.9, ASPECT = 0.81;

/* The mark drawn for `size` px, in the theme, as an SVG `px` wide. */
const svgOf = (themeName, size, px = size) => mark(themeName, { cut: "whole", size, kb: KB }).replace(/width="[\d.]+" height="[\d.]+"/, `width="${px}" height="${px}"`);
const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();

/* A tile: white, square or with rounded corners, the mark centered at
   `fill` of the tile's height. A transparent outside lets the rounded
   corners show the page or tab bar behind them. */
async function tile(size, { fill, radius = 0 }) {
  const box = Math.round((size * fill) / BOX_FILL);
  const m = await png(svgOf("light", box));
  const r = Math.round(size * radius);
  const shape = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="#fff"/></svg>`);
  return sharp(shape).composite([{ input: m, left: Math.round((size - box) / 2), top: Math.round((size - box) / 2) }]).png({ compressionLevel: 9 }).toBuffer();
}

const out = (name, buf) => { writeFileSync(resolve(imgDir, name), buf); console.log("  wrote", name, buf.length, "bytes"); };

// Browser tabs: the 96 box is the tile, so the small sizes' whole pixels
// land on the tile's.
const tabs = {};
for (const s of [16, 32, 48]) { tabs[s] = await tile(s, { fill: BOX_FILL, radius: 0.2 }); out(`gt-icon-${s}.png`, tabs[s]); }
out("gt-apple-touch-180.png", await tile(180, { fill: 0.76 }));
for (const s of [192, 512]) out(`gt-icon-${s}.png`, await tile(s, { fill: 0.78, radius: 0.22 }));
// Maskable: the mark's box must fit inside a circle 80% of the tile wide.
const maskFill = 0.8 / Math.hypot(1, ASPECT) * 0.96;
for (const s of [192, 512]) out(`gt-maskable-${s}.png`, await tile(s, { fill: maskFill }));

/* The header logo: the 32 px drawing at 96 px, transparent, in one ink.
   The drawing is made on its theme's ground, then its ground and paper
   become transparent: each pixel's ink is how far it is from the ground. */
async function inked(themeName, ground, ink) {
  const { data, info } = await sharp(Buffer.from(svgOf(themeName, 32, 96)))
    .flatten({ background: ground }).raw().toBuffer({ resolveWithObject: true });
  const g = parseInt(ground.slice(1, 3), 16), n = info.width * info.height, rgba = Buffer.alloc(n * 4);
  const far = Math.abs((themeName === "light" ? 0x11 : 0xED) - g);
  for (let i = 0; i < n; i++) {
    const v = data[i * info.channels];
    rgba[i * 4] = ink.r; rgba[i * 4 + 1] = ink.g; rgba[i * 4 + 2] = ink.b;
    rgba[i * 4 + 3] = Math.max(0, Math.min(255, Math.round((Math.abs(v - g) / far) * 255)));
  }
  return sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
}
out("brand-mark-96.png", await inked("light", "#FFFFFF", { r: 30, g: 32, b: 45 }));
out("brand-mark-96-light.png", await inked("dark", "#111111", { r: 236, g: 237, b: 239 }));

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
