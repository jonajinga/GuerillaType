#!/usr/bin/env node
/* The music on the data host (plans/music-and-radio.md, section 2).

     node scripts/music-sync.mjs make       fetch and encode what is not
                                            made yet (.cache/music/audio)
     node scripts/music-sync.mjs            say what would be uploaded
     node scripts/music-sync.mjs --send     upload it
     node scripts/music-sync.mjs list       write the site's list of them
                                            (engine/bg-hosted.js)

   Options: --only=<id>,<id> makes just those; --pause=<ms> between two
   fetches (default 1500); --bucket, --live and R2_API as in r2-sync.mjs.
   Sending needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, and
   NODE_USE_ENV_PROXY=1 behind a proxy that adds the key itself.

   scripts/music-sources.json has a row for each recording: its id and
   version, title, work, composer, collection or maker, license, the page that shows
   it, the file, and `seconds`, the length once made. Each is made as
   make-bg-audio.mjs makes the site's own: silence at each end trimmed to
   a quarter second, which fades at the end, brought to -20 LUFS by one fixed gain, its peak held
   under -1.5 dBTP, and encoded as AAC, 96 kbps. The finished file's peak
   is held under -1 dBTP as well. A length that is not the
   row's own, by more than 5 ms, stops the run: the stations count on it.

   The site's own music, in src/assets/audio/, is sent beside them as it
   stands.

   No other sound file enters the repository. A file's name holds its version
   and is kept a year by every cache, so a name that is on the host is
   never sent again: a sound that changes takes a new version. The host's
   list of the music is audio/manifest.json, apart from r2-sync's
   manifest.json, and it is sent last. Nothing is ever deleted here, and
   r2-sync --prune deletes only what its own list has named. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { decode, trimMusic, interleave, loudness, ff, TARGET_LUFS, PEAK_CEILING } from "./make-bg-audio.mjs";
import { DATA_HOST } from "../lib/data-origin.js";
import { BG_MUSIC } from "../src/assets/js/engine/bg-catalog.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const DIR = path.resolve(ROOT, opt("dir", ".cache/music"));
const SOURCES = path.resolve(ROOT, opt("sources", "scripts/music-sources.json"));
const LIVE = opt("live", `${DATA_HOST}/audio/manifest.json`);
const BUCKET = opt("bucket", "guerillatype-data");
const API = (process.env.R2_API || "https://api.cloudflare.com/client/v4").replace(/\/+$/, "");
const MOST = 8e9; /* all of the music, the owner's session, December 23, 2026 */
const FINISHED_PEAK = -1; /* dBTP, of the encoded file */
const peakOf = (f) => { const e = String(ff(["-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr); return Number((/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(e.slice(e.lastIndexOf("Summary:"))) || [])[1]); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error(`music-sync: ${m}`); process.exit(1); };
const rows = JSON.parse(fs.readFileSync(SOURCES, "utf8")).music;
/* The site's own music, sent as it stands in src/assets/audio/: Cloudflare
   Pages does not give part of a file, and the data host does. */
const own = BG_MUSIC.map((t) => ({ key: `audio/${path.basename(t.file)}`, from: path.join(ROOT, "src", t.file) }));
export const keyOf = (r) => `audio/${r.id}-${r.version}.m4a`;
const mb = (n) => `${(n / 1e6).toFixed(1)} MB`;

/* A row may name its file by the Internet Archive item and the file's
   SHA-1, as https://archive.org/download/<item>/#sha1=<hash>, where the
   file's own name holds a performer's name, which this repository does
   not keep. The item's record gives the file. */
const records = new Map();
async function addressOf(file) {
  const m = /^https:\/\/archive\.org\/download\/([^/]+)\/#sha1=([0-9a-f]{40})$/.exec(file);
  if (!m) return file;
  if (!records.has(m[1])) {
    const res = await fetch(`https://archive.org/metadata/${m[1]}`);
    if (!res.ok) throw new Error(`the record of ${m[1]} answered ${res.status}`);
    records.set(m[1], (await res.json()).files || []);
  }
  const f = records.get(m[1]).find((x) => x.sha1 === m[2]);
  if (!f) throw new Error(`${m[1]} has no such file now`);
  return `https://archive.org/download/${m[1]}/${f.name.split("/").map(encodeURIComponent).join("/")}`;
}

async function make() {
  const only = new Set(opt("only", "").split(",").filter(Boolean)), pause = Number(opt("pause", 1500));
  fs.mkdirSync(path.join(DIR, "src"), { recursive: true });
  fs.mkdirSync(path.join(DIR, "audio"), { recursive: true });
  const bad = [];
  let made = 0;
  for (const r of rows) {
    const out = path.join(DIR, keyOf(r));
    if ((only.size && !only.has(r.id)) || fs.existsSync(out)) continue;
    try {
      const src = path.join(DIR, "src", `${r.id}${path.extname(new URL(r.file).pathname) || ".mp3"}`);
      if (!fs.existsSync(src)) {
        const from = await addressOf(r.file);
        let res;
        for (let i = 0; i < 4; i++) {
          res = await fetch(from, { headers: { "User-Agent": "GuerillaType/1.0 (+https://guerillatype.com/contact/)" } });
          if (res.ok || (res.status !== 429 && res.status < 500)) break;
          await sleep(((Number(res.headers.get("retry-after")) || 30) + 5) * 1000);
        }
        if (!res.ok) throw new Error(`the source answered ${res.status}`);
        fs.writeFileSync(`${src}.part`, Buffer.from(await res.arrayBuffer()));
        fs.renameSync(`${src}.part`, src);
        await sleep(pause);
      }
      const { rate, l, r: right } = await decode({ id: r.id, source: {} }, src);
      const cut = trimMusic({ rate, l, r: right });
      /* The last quarter second fades, so a note still faintly ringing
         where the silence was trimmed does not stop short. */
      const n = Math.min(cut.l.length, Math.round(rate / 4)), from = cut.l.length - n;
      for (let i = 0; i < n; i++) { const g = Math.cos((i / n) * Math.PI / 2); cut.l[from + i] *= g; cut.r[from + i] *= g; }
      const pcm = interleave(cut.l, cut.r);
      if (r.seconds && Math.abs(cut.seconds - r.seconds) > 0.005) throw new Error(`${cut.seconds.toFixed(3)} seconds, and its row says ${r.seconds}`);
      const m = loudness(pcm, rate);
      let gain = Math.min(TARGET_LUFS - m.I, PEAK_CEILING - m.TP);
      if (!Number.isFinite(gain)) throw new Error("its loudness could not be measured");
      /* Encoding can lift a peak past the source's, so the finished file is
         measured too, and made again a little lower until it fits. */
      let peak = 0;
      for (let i = 0; i < 5; i++) {
        ff(["-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "-", "-af", `volume=${gain.toFixed(2)}dB`, "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-map_metadata", "-1", "-f", "mp4", `${out}.part`], pcm);
        peak = peakOf(`${out}.part`);
        if (peak <= FINISHED_PEAK) break;
        gain -= peak - FINISHED_PEAK + 0.2;
      }
      if (!(peak <= FINISHED_PEAK)) throw new Error(`its peak stays at ${peak} dB once encoded`);
      fs.renameSync(`${out}.part`, out);
      fs.writeFileSync(`${out}.json`, JSON.stringify({ seconds: Math.round(cut.seconds * 1000) / 1000, rate, was: m.I, gain: Math.round(gain * 100) / 100, peak, bytes: fs.statSync(out).size }));
      made++;
      if (made % 20 === 0) console.log(`music-sync: ${made} made`);
    } catch (e) { bad.push(`${r.id}: ${e.message}`); console.error(`  ${r.id}: ${e.message}`); }
  }
  console.log(`music-sync: ${made} made, ${bad.length} not.`);
  if (bad.length) process.exitCode = 1;
}

/* The site's list, short, as every page that plays music reads it: each
   maker and work once, and a line for each piece. A piece whose length is not
   known yet is left out. */
export function listModule(all = rows) {
  const sets = new Map();
  for (const r of all) {
    if (!r.seconds) continue;
    const base = r.page.replace(/[^/]+\/[^/]+\/?$/, "");
    const k = JSON.stringify([r.artist, r.composer || "", r.work || "", r.license, base]);
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push(JSON.stringify([r.id, r.version, r.title, r.seconds, r.page.slice(base.length).replace(/\/$/, "")]));
  }
  const out = [...sets].map(([k, list]) => { const [artist, composer, work, license, base] = JSON.parse(k); return `  { artist: ${JSON.stringify(artist)}, composer: ${JSON.stringify(composer)}, ${work ? `work: ${JSON.stringify(work)}, ` : ""}license: ${JSON.stringify(license)}, base: ${JSON.stringify(base)}, pieces: [\n${list.map((l) => `    ${l},`).join("\n")}\n  ] },`; });
  return `/* The music on the data host, which the stations play. Written by
   "node scripts/music-sync.mjs list" from scripts/music-sources.json;
   do not edit it. A piece: its id, version, title, seconds, and the end
   of its page's address after the set's \`base\`. A set's \`work\` goes
   before each title. */
export const HOSTED = [
${out.join("\n")}
];
`;
}

async function put(key, body, type, cache) {
  const token = process.env.CLOUDFLARE_API_TOKEN, account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const url = `${API}/accounts/${encodeURIComponent(account)}/r2/buckets/${encodeURIComponent(BUCKET)}/objects/${key.split("/").map(encodeURIComponent).join("/")}`;
  let last = "";
  for (let i = 0; i < 6; i++) {
    try {
      const res = await fetch(url, { method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": type, "Cache-Control": cache }, body });
      if (res.ok) return;
      last = String(res.status);
      if ([400, 401, 403].includes(res.status)) break;
      await sleep(res.status === 429 ? ((Number(res.headers.get("retry-after")) || 30) + 1) * 1000 : 500 * 2 ** i);
    } catch (e) { last = e.message; await sleep(500 * 2 ** i); }
  }
  fail(`${key} was not taken: ${last}. The host's list is as it was; run it again.`);
}

async function upload(send) {
  const missing = rows.filter((r) => !fs.existsSync(path.join(DIR, keyOf(r))));
  if (missing.length) fail(`${missing.length} of ${rows.length} are not made yet (first: ${missing[0].id}). Run "make" first.`);
  const from = new Map([...rows.map((r) => [keyOf(r), path.join(DIR, keyOf(r))]), ...own.map((o) => [o.key, o.from])]);
  if (from.size !== rows.length + own.length) fail("two pieces have one name");
  const files = [...from].map(([key, f]) => { const b = fs.readFileSync(f); return { key, size: b.length, sha256: crypto.createHash("sha256").update(b).digest("hex") }; });
  let live = [];
  const res = await fetch(LIVE, { cache: "no-store" }).catch((e) => fail(`cannot read ${LIVE}: ${e.message}`));
  if (res.ok) live = (await res.json()).files; else if (res.status !== 404) fail(`${LIVE} answered ${res.status}`);
  const on = new Map(live.map((f) => [f.key, f])), here = new Set(files.map((f) => f.key));
  const other = files.filter((f) => on.has(f.key) && on.get(f.key).sha256 !== f.sha256);
  /* Another machine's encoder may write other bytes for the same sound:
     what is on the host stays, and is named as it is there. */
  const news = files.filter((f) => !on.has(f.key));
  const all = [...live, ...news], total = all.reduce((n, f) => n + f.size, 0);
  console.log(`music-sync: ${files.length} pieces, ${mb(files.reduce((n, f) => n + f.size, 0))}. On the host: ${live.length}.`);
  console.log(`music-sync: ${news.length} to upload (${mb(news.reduce((n, f) => n + f.size, 0))}); the host would hold ${all.length} (${mb(total)}).`);
  if (other.length) console.log(`music-sync: ${other.length} on the host were encoded elsewhere, and stay as they are.`);
  const gone = live.filter((f) => !here.has(f.key));
  if (gone.length) console.log(`music-sync: ${gone.length} on the host are in no row, and stay.`);
  if (total > MOST) fail(`that is over ${mb(MOST)}`);
  if (!send) { for (const f of news.slice(0, 8)) console.log(`  ${f.key}  ${mb(f.size)}`); console.log("music-sync: a dry run, nothing sent. Add --send to upload."); return; }
  if (!process.env.CLOUDFLARE_API_TOKEN || !process.env.CLOUDFLARE_ACCOUNT_ID) fail("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID must be set");
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < news.length) { const f = news[next++]; await put(f.key, fs.readFileSync(from.get(f.key)), "audio/mp4", "public, max-age=31536000, immutable"); } }));
  await put("audio/manifest.json", JSON.stringify({ files: all }), "application/json; charset=utf-8", "public, max-age=60");
  console.log(`music-sync: uploaded ${news.length} and the list.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (args[0] === "make") await make();
  else if (args[0] === "list") fs.writeFileSync(path.join(ROOT, "src/assets/js/engine/bg-hosted.js"), listModule());
  else await upload(args.includes("--send"));
}
