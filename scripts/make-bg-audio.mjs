#!/usr/bin/env node
/* make-bg-audio: the recorded background sounds, from their sources to
   the files the site serves (notes/reading-features-plan.md, part C).

   Reads scripts/bg-audio-sources.json, one row per recording, and for each:
     1. downloads the source if it is not in the cache yet (--src, default
        .cache/bg-audio-src/<id>/), with a plain User-Agent that names the
        site and its contact page, waiting as a server asks on a 429;
     2. decodes it with ffmpeg to 32-bit floats, stereo, at its own rate;
     3. a loop (kind "loop"): takes `length` seconds from `start` and bakes
        an equal-power crossfade of `fade` seconds into its end, made from
        the sound just before its start, so the last sample leads into the
        first; a source made to loop ("whole") is kept whole. Then the
        first second is laid again after the end, so a decoder's padding
        at either end never reaches the loop: the player loops the first
        `seconds` of the file (engine/bg-sound.js).
        Music (kind "music"): silence at either end is trimmed to a
        quarter second, and nothing else is cut;
     4. evens the loudness to -20 LUFS (EBU R128, integrated, measured by
        ffmpeg's ebur128) with one fixed gain, lowered where needed so the
        true peak stays at or under -1.5 dBTP: no compressor, no limiter,
        so a loop's join is untouched;
     5. encodes AAC-LC in .m4a (the plan's choice, C3.1): 80 kbps for a
        loop, 96 kbps for music, the index at the front (faststart) so a
        track starts playing before it has all arrived.

   Every row is encoded into --out (default
   .cache/bg-audio-out/), named <file>-<version>.m4a; the rows marked
   "site": true are copied into src/assets/audio/, and any other file
   there is removed. Then it writes, from the same data:
     - src/assets/js/engine/bg-tracks.js, the site's list of recorded
       sounds (engine/bg-catalog.js reads it), with each file's bytes and
       seconds;
     - THIRD-PARTY-NOTICES.md, the section between the bg-sound markers
       and the row in the top table;
     - notes/background-music-candidates.md, every candidate with its
       length, source, license and why it fits, for the owner to choose.

   Usage: node scripts/make-bg-audio.mjs [--src=DIR] [--out=DIR] [--only-docs] [--only=ID,ID]
          --only-docs writes the three files above from the files already
          in --out, without downloading or encoding.
          --only encodes just the rows named, and then writes the three
          files from what is in --out: a new track can be added without
          encoding the others again, whose files then stay byte for byte
          as they are (every row on the site must already be in --out). */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, copyFileSync, statSync, rmSync } from "node:fs";
import { join, resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SRC = resolve(arg("src", join(ROOT, ".cache", "bg-audio-src")));
const OUT = resolve(arg("out", join(ROOT, ".cache", "bg-audio-out")));
const ONLY_DOCS = process.argv.includes("--only-docs");
const ONLY = new Set(String(arg("only", "")).split(",").filter(Boolean));
const SITE_DIR = join(ROOT, "src", "assets", "audio");
const UA = "GuerillaType/1.0 (+https://guerillatype.com/contact/)";
export const TARGET_LUFS = -20;
export const PEAK_CEILING = -1.5;
const BITRATE = { loop: 80, music: 96 };

const data = JSON.parse(readFileSync(join(ROOT, "scripts", "bg-audio-sources.json"), "utf8"));
const rows = data.sounds;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const ff = (args, input) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-y", ...args], { input, maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${String(r.stderr).slice(-600)}`);
  return r;
};
const outName = (row) => `${row.file}-${row.version}.m4a`;

async function download(row) {
  const dir = join(SRC, row.id);
  mkdirSync(dir, { recursive: true });
  const name = decodeURIComponent(basename(new URL(row.source.download).pathname)).replace(/[^\w.,()-]+/g, "_");
  const file = join(dir, name);
  if (existsSync(file) && statSync(file).size > 0) return file;
  for (let i = 0; i < 8; i++) {
    const res = await fetch(row.source.download, { headers: { "User-Agent": UA } });
    if (res.status === 429 || res.status === 503) {
      const wait = (Number(res.headers.get("retry-after")) || 30) + 5;
      console.log(`  ${row.id}: ${res.status}, waiting ${wait} s`);
      await sleep(wait * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`${row.id}: ${row.source.download} answered ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    return file;
  }
  throw new Error(`${row.id}: gave up after repeated 429s`);
}

/* The source as interleaved stereo floats at its own rate. A zip's
   member is unpacked first (fflate, already a dependency). */
export async function decode(row, file) {
  let input = file;
  if (row.source.member) {
    const { unzipSync } = await import("fflate");
    const files = unzipSync(new Uint8Array(readFileSync(file)));
    const key = Object.keys(files).find((k) => k === row.source.member || k.endsWith("/" + row.source.member));
    if (!key) throw new Error(`${row.id}: ${row.source.member} is not in the zip`);
    input = join(dirname(file), "member-" + basename(key));
    writeFileSync(input, files[key]);
  }
  const probe = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", input]);
  const rate = Number(String(probe.stdout).trim()) || 44100;
  const raw = ff(["-i", input, "-f", "f32le", "-ac", "2", "-ar", String(rate), "-"]).stdout;
  const f = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  const n = f.length / 2;
  const l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) { l[i] = f[2 * i]; r[i] = f[2 * i + 1]; }
  return { rate, l, r };
}

/* A loop of `length` seconds from `start`, its end crossfaded into the
   sound before its start; or the whole source, kept as it is. */
function makeLoop(row, { rate, l, r }) {
  const spec = row.loop || {};
  if (spec.whole) return { l, r, seconds: l.length / rate, cut: "the whole recording, unchanged" };
  const X = Math.round((spec.fade || 2) * rate);
  const L = Math.round(spec.length * rate);
  const S0 = Math.round(spec.start * rate);
  if (S0 + L + X > l.length) throw new Error(`${row.id}: the loop runs past the end of the source (${(l.length / rate).toFixed(1)} s)`);
  const ol = new Float32Array(L), or = new Float32Array(L);
  /* O[i] = S[X + i]; over its last X samples it fades out while the
     X samples before S[X] fade in, so O's end joins O's start. */
  for (let i = 0; i < L; i++) {
    const a = S0 + X + i;
    if (i < L - X) { ol[i] = l[a]; or[i] = r[a]; continue; }
    const t = (i - (L - X)) / X;
    const gin = Math.sin((t * Math.PI) / 2), gout = Math.cos((t * Math.PI) / 2);
    const b = S0 + (i - (L - X));
    ol[i] = l[a] * gout + l[b] * gin;
    or[i] = r[a] * gout + r[b] * gin;
  }
  return { l: ol, r: or, seconds: L / rate, cut: `${spec.length} s from ${spec.start} s, its last ${spec.fade || 2} s crossfaded into the sound before its start` };
}

/* Music: silence at either end trimmed to a quarter second. */
export function trimMusic({ rate, l, r }) {
  const thr = Math.pow(10, -50 / 20);
  let a = 0, b = l.length - 1;
  while (a < b && Math.abs(l[a]) < thr && Math.abs(r[a]) < thr) a++;
  while (b > a && Math.abs(l[b]) < thr && Math.abs(r[b]) < thr) b--;
  a = Math.max(0, a - Math.round(0.25 * rate));
  b = Math.min(l.length, b + Math.round(0.25 * rate));
  return { l: l.slice(a, b), r: r.slice(a, b), seconds: (b - a) / rate, cut: "silence at each end trimmed to a quarter second" };
}

export const interleave = (l, r) => { const f = new Float32Array(l.length * 2); for (let i = 0; i < l.length; i++) { f[2 * i] = l[i]; f[2 * i + 1] = r[i]; } return Buffer.from(f.buffer); };

export function loudness(buf, rate) {
  const err = String(ff(["-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], buf).stderr);
  const sum = err.slice(err.lastIndexOf("Summary:"));
  const I = Number((/I:\s+(-?[\d.]+) LUFS/.exec(sum) || [])[1]);
  const TP = Number((/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(sum) || [])[1]);
  return { I, TP };
}

async function encode(row) {
  const file = await download(row);
  const src = await decode(row, file);
  const piece = row.kind === "loop" ? makeLoop(row, src) : trimMusic(src);
  let { l, r } = piece;
  /* A loop: the first second again after its end (see the top). */
  if (row.kind === "loop") {
    const pad = Math.min(l.length, src.rate);
    const L2 = new Float32Array(l.length + pad), R2 = new Float32Array(l.length + pad);
    L2.set(l); L2.set(l.subarray(0, pad), l.length); R2.set(r); R2.set(r.subarray(0, pad), l.length);
    l = L2; r = R2;
  }
  const pcm = interleave(l, r);
  const m = loudness(pcm, src.rate);
  const gain = Math.min(TARGET_LUFS - m.I, PEAK_CEILING - m.TP);
  mkdirSync(OUT, { recursive: true });
  const out = join(OUT, outName(row));
  ff(["-f", "f32le", "-ar", String(src.rate), "-ac", "2", "-i", "-", "-af", `volume=${gain.toFixed(2)}dB`, "-c:a", "aac", "-b:a", `${BITRATE[row.kind]}k`, "-movflags", "+faststart", "-map_metadata", "-1", out], pcm);
  const rec = { seconds: Math.round(piece.seconds * 1000) / 1000, rate: src.rate, measured: m.I, gain: Math.round(gain * 10) / 10, cut: piece.cut };
  writeFileSync(out + ".json", JSON.stringify(rec));
  console.log(`  ${row.id}: ${piece.seconds.toFixed(1)} s, ${m.I.toFixed(1)} LUFS, gain ${gain.toFixed(1)} dB, ${statSync(out).size} bytes`);
  return rec;
}

/* ── the files the site reads ─────────────────────────────────────── */
const LICENSE_URL = { CC0: "https://creativecommons.org/publicdomain/zero/1.0/", "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/", "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/", "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/" };
const mins = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const mb = (b) => (b / 1e6).toFixed(1).replace(/\.0$/, "") + " MB";

function info(row) {
  const out = join(OUT, outName(row));
  if (!existsSync(out) || !existsSync(out + ".json")) return null;
  return { ...JSON.parse(readFileSync(out + ".json", "utf8")), bytes: statSync(out).size };
}

function tracksModule(site) {
  const lines = site.map(({ row, rec }) => {
    const s = row.source;
    const o = {
      id: row.id, kind: row.kind, name: row.name,
      ...(row.note ? { note: row.note } : {}),
      ...(row.artist ? { artist: row.artist } : {}),
      ...(row.composer ? { composer: row.composer } : {}),
      file: `/assets/audio/${outName(row)}`, bytes: rec.bytes, seconds: rec.seconds, rate: rec.rate,
      credit: { title: s.title, by: s.by, site: s.host, url: s.page, license: s.license, licenseUrl: LICENSE_URL[s.license], checked: s.checked, ...(s.attribution ? { attribution: s.attribution } : {}) },
    };
    return "  " + JSON.stringify(o) + ",";
  });
  return `/* The recorded background sounds the site serves: the ambience loops and
   the music. Written by scripts/make-bg-audio.mjs from
   scripts/bg-audio-sources.json; change that file and run the script, do
   not edit this one. engine/bg-catalog.js puts these after the sounds
   made in the browser. \`seconds\` is the sound itself; a loop's file
   holds its first second again after it (see the script). */
export const BG_TRACKS = [
${lines.join("\n")}
];
`;
}

function noticesSection(site) {
  const loops = site.filter((x) => x.row.kind === "loop"), music = site.filter((x) => x.row.kind === "music");
  const row = ({ row, rec }) => {
    const s = row.source;
    return `| ${row.kind === "loop" ? row.name : `${row.name}${row.composer ? ` (${row.composer})` : ""}`} (\`${outName(row)}\`) | ${s.page} ("${s.title}"${s.album ? `, from the album "${s.album}"` : ""}; source file ${s.member ? `\`${s.member}\` in ` : ""}\`${decodeURIComponent(basename(new URL(s.download).pathname))}\`) | ${s.by} | ${s.license}: ${s.stated.replace(/\|/g, "\\|")} | ${s.checked} | ${rec.cut}; loudness ${rec.measured.toFixed(1)} LUFS, changed by ${rec.gain > 0 ? "+" : ""}${rec.gain.toFixed(1)} dB |`;
  };
  const head = "| Sound (file) | Source page | Author | License, as the page states it | Checked | What was changed |\n|---|---|---|---|---|---|";
  const cynic = site.find((x) => x.row.source.attribution);
  return `<!-- bg-sound:start (scripts/make-bg-audio.mjs) -->
## Background sound

The recorded background sounds in Settings -> Sound -> Background sound (notes/reading-features-plan.md, part C): ${loops.length} ambience loops and ${music.length} pieces of music, each one AAC file in \`src/assets/audio/\`, fetched only when it is played (\`src/assets/js/engine/bg-sound.js\`). The sounds made in the browser (white, pink and brown noise, rain, a fan and waves) are written in \`src/assets/js/engine/bg-noise.js\` and use no file. Each license was read on the recording's own page on the date given. Every file was decoded, evened to ${TARGET_LUFS} LUFS with one fixed gain (EBU R128; lowered where needed to keep the true peak at or under ${PEAK_CEILING} dBTP) and encoded as AAC-LC, ${BITRATE.loop} kbps for a loop and ${BITRATE.music} kbps for music, by \`scripts/make-bg-audio.mjs\` from \`scripts/bg-audio-sources.json\`. A loop's file holds its first second again after its end, so a decoder's padding never reaches the join. Nothing was added to any recording.

Ambience:

${head}
${loops.map(row).join("\n")}

Music:

${head}
${music.map(row).join("\n")}
${cynic ? `\nThe Cynic Project asks for this credit with its CC0 music: "${cynic.row.source.attribution}".\n` : ""}
Not yet found: a fire recording under CC0 or in the public domain. The owner will take one from freesound.org with their own account.
<!-- bg-sound:end -->`;
}

function noticesRow(site) {
  const lic = {};
  for (const { row } of site) lic[row.source.license] = (lic[row.source.license] || 0) + 1;
  const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const w = (n) => words[n] || String(n);
  const loops = site.filter((x) => x.row.kind === "loop").length, music = site.length - loops;
  const hosts = [...new Set(site.map((x) => x.row.source.host.replace(/ \(.*\)$/, "")))];
  const list = hosts.length > 1 ? `${hosts.slice(0, -1).join(", ")} and ${hosts[hosts.length - 1]}` : hosts[0];
  const licText = Object.entries(lic).map(([k, n]) => `${k === "CC0" ? "CC0 1.0" : k} (${w(n)})`).join(", ");
  return `| Background sound: ${w(loops)} ambience loops and ${w(music)} pieces of music from ${list} | ${licText} | \`src/assets/audio/\`; see "Background sound" below |`;
}

function candidatesPage(all) {
  const music = all.filter((x) => x.row.kind === "music");
  const loops = all.filter((x) => x.row.kind === "loop");
  const siteBytes = all.filter((x) => x.row.site && x.rec).reduce((s, x) => s + x.rec.bytes, 0);
  const line = ({ row, rec }) => `| ${row.site ? "**yes**" : "no"} | ${row.name}${row.composer ? ` (${row.composer})` : ""} | ${row.artist || row.source.by} | ${rec ? mins(rec.seconds) : "?"} | ${rec ? mb(rec.bytes) : "?"} | ${row.source.page} | ${row.source.license} | ${row.why} | \`${outName(row)}\` |`;
  const head = "| On the site | Title | By | Length | File | Source page | License | Why it fits | Candidate file |\n|---|---|---|---|---|---|---|---|---|";
  return `# Background sound: the candidates

Written by \`scripts/make-bg-audio.mjs\` from \`scripts/bg-audio-sources.json\`; change that file, not this one. The owner's answer of 7 November 2026: "CC0 only, about 10 tracks; Kevin MacLeod (CC BY) only to fill a gap; the owner listens and picks." Every candidate below is CC0 or in the public domain, read on its own page on the date in the JSON; none is CC BY, so no Kevin MacLeod piece is needed.

**To listen:** every candidate is encoded exactly as the site would serve it, in the encoder's output folder (\`.cache/bg-audio-out/\` by default; on 8 November 2026 they were also copied to the session's scratchpad, \`bgs/candidates/\`). **To choose:** set \`"site": true\` or \`false\` in \`scripts/bg-audio-sources.json\` and run \`node scripts/make-bg-audio.mjs\`; then \`npm run background-sound\` checks the sizes, the credits and the notices.

The files on the site now: ${mb(siteBytes)} of the 40 MB budget.

## Music (${music.length} candidates, ${music.filter((x) => x.row.site).length} on the site)

What fits typing: calm, a steady pulse or none, no words, nothing that suddenly gets loud. Lo-fi gives a beat to type to; ambient and solo piano give none.

${head}
${music.map(line).join("\n")}

## Ambience (${loops.length})

${head}
${loops.map(line).join("\n")}

**Waiting for the owner:** a fire. No CC0 or public-domain fireplace recording of good quality was found on Wikimedia Commons or OpenGameArt (on Commons, "Campfire sound ambience" is CC BY 3.0 and the PDSounds fires are short and mixed with other sounds). freesound.org needs an account to download, so the owner will fetch one; add it to the JSON as a "loop" row and run the script. A cafe was found on Commons ("Cafe ambiance" by Marble Toast, CC0), so it is on the site already; the owner may still prefer one from freesound.org.

**Left out on purpose:** two CC0 ocean and river recordings on Commons by the uploader "Jarrod stanley" ("Ocean Waves on a Tropical Beach", "James River Rapids 2") are nominated for deletion as copied from YouTube, so neither is used.
`;
}

function replaceBetween(text, start, end, block) {
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a < 0 || b < 0) return null;
  return text.slice(0, a) + block + text.slice(b + end.length);
}

export function writeDocs() {
  const all = rows.map((row) => ({ row, rec: info(row) }));
  const site = all.filter((x) => x.row.site);
  const missing = site.filter((x) => !x.rec);
  if (missing.length) throw new Error(`not encoded yet: ${missing.map((x) => x.row.id).join(", ")}`);
  writeFileSync(join(ROOT, "src", "assets", "js", "engine", "bg-tracks.js"), tracksModule(site));
  const NP = join(ROOT, "THIRD-PARTY-NOTICES.md");
  let notices = readFileSync(NP, "utf8");
  const sec = noticesSection(site);
  const replaced = replaceBetween(notices, "<!-- bg-sound:start", "<!-- bg-sound:end -->", sec);
  notices = replaced != null ? replaced : notices.replace("\n## Recorded key sounds", `\n${sec}\n\n## Recorded key sounds`);
  const rowLine = noticesRow(site);
  notices = /^\| Background sound: .*$/m.test(notices) ? notices.replace(/^\| Background sound: .*$/m, rowLine)
    : notices.replace(/^(\| Recorded key sounds: .*)$/m, `$1\n${rowLine}`);
  writeFileSync(NP, notices);
  writeFileSync(join(ROOT, "notes", "background-music-candidates.md"), candidatesPage(all));
  /* The site's files: the chosen ones, and nothing else. */
  mkdirSync(SITE_DIR, { recursive: true });
  const want = new Set(site.map((x) => outName(x.row)));
  for (const f of readdirSync(SITE_DIR)) if (!want.has(f)) rmSync(join(SITE_DIR, f));
  for (const { row } of site) copyFileSync(join(OUT, outName(row)), join(SITE_DIR, outName(row)));
  const total = site.reduce((s, x) => s + x.rec.bytes, 0);
  console.log(`site: ${site.length} files, ${total} bytes (${mb(total)})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!ONLY_DOCS) {
    for (const row of rows) {
      if (ONLY.size && !ONLY.has(row.id)) continue;
      try { await encode(row); } catch (e) { console.error(`  ${row.id}: ${e.message}`); if (row.site) process.exitCode = 1; }
    }
  }
  writeDocs();
}
