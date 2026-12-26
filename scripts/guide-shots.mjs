#!/usr/bin/env node
/* guide-shots: makes the guide's pictures (plans/guide-wiki.md, 3.1) from
   the built site, and writes the lock that says what each shows.

     BASE_URL_OFF=http://127.0.0.1:8771 BASE_URL_ON=http://127.0.0.1:8772 \
       node scripts/guide-shots.mjs [--stale] [--only=a,b]

   For each picture in scripts/lib/guide/shots.mjs, each size and each
   theme kind, in each build it is in, it opens the page as a person
   would (lib/guide/capture.mjs), takes the fingerprint of the frame
   (lib/guide/fingerprint.mjs), takes the picture, and writes it as WebP
   in src/assets/guide/shots/<name>-<size>-<theme>.webp. When the build
   with accounts shows something else, that picture is written too, as
   <name>-<size>-<theme>-on.webp; when the two are the same, one file
   serves both. The lock (lib/guide/shots.lock.json) keeps each file's
   size and hash and each build's fingerprint.

   --stale   make only the pictures whose page no longer matches the lock
   --only    make only these names

   A picture over 60 KB (a phone) or 95 KB (a computer) fails the run. */
import { mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { SHOTS, inBuild } from "./lib/guide/shots.mjs";
import { openShot } from "./lib/guide/capture.mjs";
import { describeDifference, sameState } from "./lib/guide/fingerprint.mjs";
import { readLock, writeLock, SHOT_DIR, THEMES, CEILING, keyOf } from "./lib/guide/lock.mjs";

const args = process.argv.slice(2);
const STALE = args.includes("--stale");
const ONLY = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const BASES = { off: process.env.BASE_URL_OFF, on: process.env.BASE_URL_ON };
const builds = Object.keys(BASES).filter((b) => BASES[b]);
if (!builds.length) { console.error("Give BASE_URL_OFF and BASE_URL_ON, the two builds served locally."); process.exit(2); }

const lock = readLock();
mkdirSync(SHOT_DIR, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const webp = async (png) => {
  const out = await sharp(png).webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
  return { buf: out.data, width: out.info.width, height: out.info.height };
};
let made = 0, kept = 0, failed = 0, bytes = 0;

/* Three at a time; one that cannot be taken is told and the rest go on. */
const jobs = SHOTS.filter((s) => !ONLY.length || ONLY.includes(s.name)).flatMap((shot) => shot.sizes.flatMap((size) => THEMES.map((theme) => ({ shot, size, theme }))));
const lane = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    try { await take(job); } catch (e) { failed++; console.error(`FAIL  ${keyOf(job.shot.name, job.size, job.theme)}: ${String(e.message || e).split("\n")[0]}`); }
  }
};
async function take({ shot, size, theme }) {
    const key = keyOf(shot.name, size, theme);
    const got = {};
    for (const build of builds) {
      if (!inBuild(shot, build)) continue;
      const o = await openShot(browser, BASES[build], shot, size, theme);
      try { got[build] = { fp: await o.fp(), png: await o.png() }; } finally { await o.ctx.close(); }
    }
    /* A page put away for now (Ask the guide's panel) is in neither build:
       its picture and its record stay as they were. */
    if (!Object.keys(got).length) { kept++; return; }
    const old = lock[key];
    if (STALE && old && Object.keys(got).every((b) => sameState(old.fp?.[b], got[b].fp)) && existsSync(join(SHOT_DIR, old.file))) { kept++; return; }
    if (STALE && old) for (const b of Object.keys(got)) if (old.fp?.[b] && !sameState(old.fp[b], got[b].fp)) console.log(`  ${key} (${b}): ${describeDifference(old.fp[b], got[b].fp)}`);
    const main = got.off || got.on;
    const w = await webp(main.png);
    const file = `${key}.webp`;
    const entry = { file, width: w.width, height: w.height, bytes: w.buf.length, sha: sha(w.buf), fp: {} };
    for (const b of Object.keys(got)) entry.fp[b] = got[b].fp;
    writeFileSync(join(SHOT_DIR, file), w.buf);
    const files = [[file, w]];
    /* One file serves both builds when the two pictures are the same
       picture, whatever the small differences the fingerprints see. */
    const on = got.off && got.on && !sameState(got.off.fp, got.on.fp) ? await webp(got.on.png) : null;
    if (on && sha(on.buf) !== entry.sha) {
      entry.onFile = `${key}-on.webp`;
      Object.assign(entry, { onWidth: on.width, onHeight: on.height, onBytes: on.buf.length, onSha: sha(on.buf) });
      writeFileSync(join(SHOT_DIR, entry.onFile), on.buf);
      files.push([entry.onFile, on]);
    } else if (existsSync(join(SHOT_DIR, `${key}-on.webp`))) rmSync(join(SHOT_DIR, `${key}-on.webp`));
    for (const [f, x] of files) {
      bytes += x.buf.length;
      if (x.buf.length > CEILING[size]) { failed++; console.error(`FAIL  ${f} is ${x.buf.length} bytes; a ${size} picture may be ${CEILING[size]}`); }
    }
    lock[key] = entry;
    made++;
    console.log(`  ${key}: ${files.map(([f, x]) => `${f} ${x.buf.length} bytes`).join(", ")}`);
}
await Promise.all([lane(), lane(), lane()]);
await browser.close();

/* A name of the registry that has gone leaves its pictures behind. */
if (!ONLY.length) {
  const live = new Set(SHOTS.flatMap((s) => s.sizes.flatMap((z) => THEMES.map((t) => keyOf(s.name, z, t)))));
  for (const k of Object.keys(lock)) if (!live.has(k)) delete lock[k];
  const files = new Set(Object.values(lock).flatMap((e) => [e.file, e.onFile].filter(Boolean)));
  for (const f of readdirSync(SHOT_DIR)) if (f.endsWith(".webp") && !files.has(f)) rmSync(join(SHOT_DIR, f));
}
writeLock(lock);
console.log(`${made} made, ${kept} still true, ${bytes} bytes written${failed ? `, ${failed} failed` : ""}`);
process.exit(failed ? 1 : 0);
