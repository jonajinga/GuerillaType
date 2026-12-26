/* How a picture's file is read and cropped, the same for the library's cuts
   (scripts/fetch-pictures.mjs) and for the larger ones of Coming to Light
   (scripts/light-large.mjs), so that one lies exactly over the other. */
import sharp from "sharp";

/* The file's points in ordinary color, upright, and the area inside the
   frame that its row in the list trims away. */
export async function pixelsOf(p, input) {
  let { data, info } = await sharp(input, { limitInputPixels: false }).rotate().toColorspace("srgb").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels === 1) ({ data, info } = await sharp(data, { raw: info }).toColorspace("srgb").raw().toBuffer({ resolveWithObject: true }));
  const raw = { width: info.width, height: info.height, channels: info.channels };
  const [t, r, b, l] = p.trim || [0, 0, 0, 0];
  const area = { left: Math.round(raw.width * l), top: Math.round(raw.height * t), width: Math.round(raw.width * (1 - l - r)), height: Math.round(raw.height * (1 - t - b)) };
  return { data, raw, area };
}

/* The largest box of the target's shape inside the picture, centered on
   the focus as far as the edges allow. */
export function cropBox(w, h, [tw, th], [fx, fy]) {
  const target = tw / th;
  let cw = w, ch = Math.round(w / target);
  if (ch > h) { ch = h; cw = Math.round(h * target); }
  const left = Math.max(0, Math.min(w - cw, Math.round(fx * w - cw / 2)));
  const top = Math.max(0, Math.min(h - ch, Math.round(fy * h - ch / 2)));
  return { left, top, width: cw, height: ch };
}
