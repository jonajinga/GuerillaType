#!/usr/bin/env node
/* encode-games: the frames of scripts/record-games.mjs, made into what a
   tile shows: a still (WebP) and a silent loop.

     node scripts/encode-games.mjs [--only=race,fire] [--keep] [--compare]

   --keep puts them in the site: src/assets/img/game-loops/, each name with
   a hash of its bytes, so a changed file has a new address, and their names
   in src/_data/gameLoopFiles.json. --square does the square ones, for the two
   columns of a phone. `npm run game-loops` records and keeps both.

   A loop's last six tenths of a second fade over its first, so it ends as
   it begins, and the still is the moment `poster` names, over which
   the loop fades in. ffmpeg is a tool of the machine, and no part of it is shipped.
   --compare writes every form this machine can make, with its size and
   its likeness to the frames (SSIM), and counts the flashes of each loop
   (lib/flash.mjs), as it is seen going round twice. */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { counter } from "./lib/flash.mjs";
import { LOOPS, SQUARES, FPS } from "./lib/game-loops.mjs";
const arg = (n, d = "") => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) || true : d; };
const SQUARE = arg("square", false), IN = arg("in", SQUARE ? ".cache/games-square" : ".cache/games-moving"), OUT = arg("out", IN + "/out"), COMPARE = arg("compare", false), ONLY = String(arg("only")).split(",").filter(Boolean);
const W = SQUARE ? 480 : 800, H = SQUARE ? 480 : 500, FADE = 0.6;
mkdirSync(OUT, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...a], { maxBuffer: 1 << 30 });
const kb = (f) => (statSync(f).size / 1024).toFixed(0) + " KB";
const FORMS = {
  mp4: ["-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart"],
  "vp9.webm": ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-cpu-used", "2", "-pix_fmt", "yuv420p"],
  "av1.webm": ["-loglevel", "quiet", "-c:v", "libsvtav1", "-preset", "4", "-crf", "36", "-pix_fmt", "yuv420p"],
  "anim.webp": ["-vf", "fps=15", "-c:v", "libwebp_anim", "-quality", "60", "-compression_level", "5", "-loop", "0"],
};
const SET = SQUARE ? SQUARES : LOOPS, ids = SET.map((g) => g.id).filter((id) => existsSync(join(IN, id)) && (!ONLY.length || ONLY.includes(id)));
for (const id of ids) {
  const dir = join(IN, id), n = readdirSync(dir).length, g = SET.find((x) => x.id === id), still = join(OUT, `${id}.webp`);
  let first = join(dir, "0000.png"), said = "";
  if (n > 1) {
    /* What goes round: the frames after the fade, then the end fading into the beginning. */
    const F = Math.round(FADE * FPS), whole = join(IN, `${id}.mkv`), at = (n - F) / FPS;
    ff("-framerate", FPS, "-i", join(dir, "%04d.png"), "-filter_complex", `[0]scale=${W}:${H}:flags=lanczos,format=yuv444p,split=2[a][b];[a]trim=start_frame=${F},setpts=PTS-STARTPTS[body];[b]trim=end_frame=${F},setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=${F / FPS}:offset=${at - F / FPS},format=yuv444p`, "-c:v", "ffv1", whole);
    const forms = COMPARE ? Object.keys(FORMS) : ["mp4"];
    for (const f of forms) {
      const o = join(OUT, `${id}.${f}`); ff("-i", whole, "-an", ...FORMS[f], o);
      let like = "";
      if (COMPARE && f !== "anim.webp") { try { like = /All:([\d.]+)/.exec(execFileSync("sh", ["-c", `ffmpeg -hide_banner -i "${o}" -i "${whole}" -lavfi "[0]format=yuv420p[a];[1]format=yuv420p[b];[a][b]ssim" -f null - 2>&1`]).toString())[1]; } catch {} }
      said += `  ${f} ${kb(o)}${like ? ` (${(+like).toFixed(3)})` : ""}`;
    }
    first = join(dir, `${String(Math.min(n - 1, Math.round((g.poster - g.from) * FPS))).padStart(4, "0")}.png`);
    if (g) {
      const z = 8, cw = (SQUARE ? 320 : 480) / z, ch = (SQUARE ? 320 : 300) / z | 0, c = counter(cw, ch, z), raw = ff("-stream_loop", "1", "-i", join(OUT, `${id}.mp4`), "-vf", `scale=${cw}:${ch}:flags=area`, "-pix_fmt", "rgba", "-f", "rawvideo", "-"), size = cw * ch * 4, all = raw.length / size;
      for (let i = 0; i < all; i++) c.see(raw.subarray(i * size, (i + 1) * size), i / FPS);
      const r = c.sum(all / FPS); said += `  flashes in a second: light ${r.light.most}, red ${r.red.most}`;
      if (r.light.most > 2 || r.red.most > 2) { console.error(`FAIL  ${id} flashes too often`); process.exitCode = 1; }
    }
  }
  const picture = await sharp(first).resize(W, H, { fit: "cover" }).webp({ quality: id === "together" ? 66 : 74, effort: 6, smartSubsample: true }).toFile(still);
  console.log(`  ${id}: still ${(picture.size / 1024).toFixed(0)} KB${said}`);
}
if (arg("keep", false)) {
  const DIR = "src/assets/img/game-loops", LIST = "src/_data/gameLoopFiles.json"; mkdirSync(DIR, { recursive: true });
  const list = existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : {};
  for (const id of ids) {
    list[id] ||= {};
    for (const [kind, ext] of SQUARE ? [["squareStill", "webp"], ["squareLoop", "mp4"]] : [["still", "webp"], ["loop", "mp4"]]) {
      const from = join(OUT, `${id}.${ext}`), name = `${id}${SQUARE ? "-square" : ""}-${createHash("sha256").update(readFileSync(from)).digest("hex").slice(0, 8)}.${ext}`;
      copyFileSync(from, join(DIR, name)); list[id][kind] = name;
    }
  }
  const named = new Set(Object.values(list).flatMap((x) => Object.values(x)));
  for (const f of readdirSync(DIR)) if (!named.has(f)) rmSync(join(DIR, f));
  writeFileSync(LIST, JSON.stringify(Object.fromEntries(LOOPS.filter((g) => list[g.id]).map((g) => [g.id, list[g.id]])), null, 1) + "\n");
  console.log(`${ids.length} kept in ${DIR}`);
}
