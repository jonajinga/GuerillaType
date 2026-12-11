/* A row of chosen frames with their times, for the report.
   node compose.mjs OUT.jpg CELL_WIDTH FRAMES_DIR time1 time2 ...   (each time picks the last frame at or before it)
   A crop may follow the width as x,y,w,h in fractions of the frame: node compose.mjs OUT.jpg 300@0,0,1,0.3 DIR ... */
import sharp from "sharp";
import { readdirSync } from "node:fs";
import { join } from "node:path";
const [out, cellArg, dir, ...times] = process.argv.slice(2);
const [cw, cropS] = cellArg.split("@"); const cell = Number(cw); const crop = cropS ? cropS.split(",").map(Number) : null;
const files = readdirSync(dir).filter((f) => f.endsWith(".jpg")).map((f) => ({ f, t: parseInt(f, 10) })).sort((a, b) => a.t - b.t);
const tiles = []; let h = 0; const lab = 20;
for (let i = 0; i < times.length; i++) {
  const t = Number(times[i]); let pick = files[0]; for (const x of files) if (x.t <= t) pick = x;
  let img = sharp(join(dir, pick.f)); const meta = await img.metadata();
  if (crop) img = img.extract({ left: Math.round(crop[0] * meta.width), top: Math.round(crop[1] * meta.height), width: Math.round(crop[2] * meta.width), height: Math.round(crop[3] * meta.height) });
  const buf = await img.resize({ width: cell }).jpeg({ quality: 80 }).toBuffer(); const m2 = await sharp(buf).metadata(); h = Math.max(h, m2.height);
  tiles.push({ input: buf, left: i * (cell + 6), top: lab });
  tiles.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cell}" height="${lab}"><rect width="100%" height="100%" fill="#111"/><text x="5" y="14" font-family="monospace" font-size="12" fill="#fff">${pick.t} ms</text></svg>`), left: i * (cell + 6), top: 0 });
}
await sharp({ create: { width: times.length * (cell + 6) - 6, height: h + lab, channels: 3, background: "#777777" } }).composite(tiles).jpeg({ quality: 82 }).toFile(out);
