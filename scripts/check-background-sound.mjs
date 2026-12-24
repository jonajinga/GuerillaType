#!/usr/bin/env node
/* check-background-sound: the background sound of part C of
   notes/reading-features-plan.md, as the owner decided it on
   7 November 2026: noise made in the browser, recorded ambience and
   music; one sound at a time, its own volume; on the typing pages and
   in the reader, with a one-press resume; "Start with my first key",
   off at first; no analytics. (Quick settings, which held it in the
   test's More, went on 13 November 2026, plans/quiet.md, S3: it is
   chosen in Settings, which opens over the test. The test's More
   itself went in release 80, and its button is sound's, beside
   Restart.)

   Without a browser (always):
     A. The list: unique ids; Off first; the six sounds made in the
        browser; every recording's file on disk, its size as the list
        says, each at most 8 MiB, all of src/assets/audio/ under 40 MB
        and nothing else in it; each name carries a version.
     B. The sources (scripts/bg-audio-sources.json): every recording on
        the site has a source page, an author, a license that is CC0,
        public domain or CC BY (never NC, ND or SA) and the date it was
        checked; engine/bg-tracks.js lists exactly the rows marked for
        the site, in order, with their credits.
     C. The credits are generated: THIRD-PARTY-NOTICES.md has the
        section the script writes, naming every file with its source
        page and author, and a row in the top table whose counts are the
        data's; /license/ is drawn from the same list.
     D. The noise: each of the six builds, at the loudness its table
        gives; white, pink and brown fall by 0, 3 and 6 dB an octave
        (within 1 dB, measured with this file's own FFT); every buffer
        joins its end to its start with no step larger than its own
        steps.
     E. Delivery: the service worker passes /assets/audio/ straight to
        the network before its cache-first rule, src/_headers keeps
        those files a year, immutable, and the build copies them.
     F. No analytics: nothing in the player or its controls calls the
        tracker, and a background preference is never counted.
     G. The copy the plan pins: the guide's Sound settings name the
        background sound and say the sounds under your typing start off (the help that was
        Settings' Sound subtitle, moved to the guide by the quiet
        redesign, decision 3); Background sound is a group of its own in
        Sound, chosen there and nowhere else; the privacy page's two
        lines.

     U. The stations' running orders: one that has begun is as
        scripts/lib/stations-begun.json keeps it, piece by piece and
        second by second, so a change is a new entry in `lists` that
        starts where a round of the one before it ends. To keep entries
        that have begun: STATIONS_WRITE=1, which adds and never rewrites.

   With a built site (_site; this gate serves it itself, with ranges):
     H. A new visitor: no button, no request under /assets/audio/, no
        AudioContext, on the practice page and in the reader.
     I. Settings, opened over the test from your picture's menu: Sound holds the key
        sound and the background sound, each with its own volume;
        choosing Brown noise and Play plays it; the background's gain follows its volume while
        the key sounds' does not move; the button in the bottom corner (the test bar's until
        release 200) shows it playing, with a name; Pause pauses it.
     J. A page reached with no press on the way (an address typed): a
        sound made in the browser waits, with no AudioContext made, and
        the button offers it; one press plays it. Back from another page
        the same.
     S. From page to page (the owner, 9 November 2026: the music must
        not stop when a page changes), in a second Chromium that keeps
        Chrome's own autoplay rule: following a link, music goes on by
        itself on the next page, any page, from the second it reached
        (the gap is measured), at its volume, with the system's media
        controls; Brown noise too; a page with no sound button of its own
        shows one in the bottom left corner (44 px, named, pressed, above
        a phone's tab bar) that pauses it, and paused it stays paused on
        the next page; "All music, shuffled" keeps its order; an address
        typed waits for a press and the first click anywhere plays it on
        from the same second; a browser that says it allows no sound
        (Firefox's getAutoplayPolicy) is not even tried, and the first
        key plays it; a page left over half an hour before only offers
        it; Back plays it or offers it; no AudioContext warning.
     K. Start with my first key: off at first; on, the first key of a
        test starts the sound; paused in a tab, the first key leaves it
        paused.
     L. A recorded loop: fetched only when played, from this site, once;
        its loop points land on the sound, so the file's repeated first
        second matches the loop's start (gapless), and it plays.
     M. Music: streamed with range requests (206), it plays, Next track
        moves on in the shuffled order; the system's media controls know
        the track.
     T. Stations (plans/music-and-radio.md): the running order in four
        thousand pieces, with every piece followed by the one it named and
        none twice running; tuned in, a page plays the piece the clock
        names at the second it has reached, with the device's clock an
        hour off; it goes on over a link and after a pause by the clock;
        no Next on the lock screen; Stop after fades the sound, stops it,
        and leaves it stopped on the next page.
     N. Settings > Sound > Background sound: the picker lists every
        sound, grouped, Play and Pause, the volume, the switch, and the
        credit of what plays with a link to its source; Reset puts the
        defaults back.
     O. The reader: the button in its bar while a sound is chosen, and
        in a corner in Zen reading.
     P. Phones: at 390 and 320 px the button is 44 px, fits the header
        and moves nothing beside it.
     Q. Screen readers: every control has a name and is in the Tab
        order; the button says whether it plays (aria-pressed).
     R. Offline: with the server gone, a page opened before plays Brown
        noise (the service worker kept its scripts), and the service
        worker never stored a file under /assets/audio/.

   Usage: node scripts/check-background-sound.mjs      (node half; the browser half when _site exists)
          SITE=<dir> PORT=<n>  to test another build or port
   The gate's Chromium alone is started with --autoplay-policy=no-user-gesture-required,
   so a media element may start where a real press would start it; the
   site's own rule (sound only after a press) is checked in H and J. */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, resolve, dirname, extname, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pageSource } from "./lib/page-source.mjs";
import { copyInPlace } from "./lib/settings-copy-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
  return ok;
}
const read = (p) => readFileSync(join(ROOT, p), "utf8");

const { BG_SOUNDS, BG_STATIONS, BG_NOISES, BG_LOOPS, BG_MUSIC, bgById, bgStationsHere } = await import(join(ROOT, "src/assets/js/engine/bg-catalog.js"));
const { BG_HOSTED, bgPiece, bgOnAir, bgListsOf } = await import(join(ROOT, "src/assets/js/engine/bg-running.js"));
const { STATIONS } = await import(join(ROOT, "src/assets/js/engine/bg-stations.js"));
const { setDataBase } = await import(join(ROOT, "src/assets/js/engine/data-url.js"));
const { BG_TRACKS } = await import(join(ROOT, "src/assets/js/engine/bg-tracks.js"));
const NOISE = await import(join(ROOT, "src/assets/js/engine/bg-noise.js"));
const sources = JSON.parse(read("scripts/bg-audio-sources.json")).sounds;

/* ── A. the list ── */
console.log("\nA. the list");
{
  const ids = BG_SOUNDS.map((s) => s.id);
  chk(new Set(ids).size === ids.length, "every id is unique", ids.length);
  chk(ids[0] === "off", "Off comes first");
  chk(JSON.stringify(BG_NOISES.map((s) => s.id).sort()) === JSON.stringify([...NOISE.NOISE_IDS].sort()), "the six sounds made in the browser, each with a builder", BG_NOISES.map((s) => s.id).join(", "));
  /* About ten pieces at first (the owner, 7 November 2026); seven more
     in release 111 (21 November 2026), as many as the 40 MB below
     leaves room for. */
  chk(BG_LOOPS.length >= 2 && BG_MUSIC.length >= 8 && BG_MUSIC.length <= 20, `recorded ambience (${BG_LOOPS.length}) and the music (${BG_MUSIC.length}): about ten at first, seven more in release 111`);
  const dir = join(ROOT, "src/assets/audio");
  const onDisk = existsSync(dir) ? readdirSync(dir) : [];
  const bad = [];
  let total = 0;
  for (const t of BG_TRACKS) {
    const f = join(ROOT, "src", t.file);
    if (!existsSync(f)) { bad.push(`${t.id}: no file`); continue; }
    const n = statSync(f).size;
    if (n !== t.bytes) bad.push(`${t.id}: ${n} bytes, the list says ${t.bytes}`);
    if (n > 8 * 1024 * 1024) bad.push(`${t.id}: over 8 MiB`);
    if (!/\/assets\/audio\/[a-z0-9-]+-\d+\.m4a$/.test(t.file)) bad.push(`${t.id}: ${t.file} has no version`);
    if (!(t.seconds > 5) || !(t.rate >= 22050)) bad.push(`${t.id}: no length or rate`);
  }
  for (const f of onDisk) total += statSync(join(dir, f)).size;
  chk(bad.length === 0, "every recording's file is on disk, its size as listed, at most 8 MiB, its name versioned", bad.join("; "));
  const extra = onDisk.filter((f) => !BG_TRACKS.some((t) => t.file.endsWith("/" + f)));
  chk(extra.length === 0, "nothing else in src/assets/audio/", extra.join(", "));
  chk(total > 0 && total <= 40e6, `all of src/assets/audio/ is under 40 MB (${(total / 1e6).toFixed(1)} MB)`);
}

/* ── B. the sources ── */
console.log("\nB. the sources");
{
  const site = sources.filter((s) => s.site);
  const bad = [];
  for (const s of sources) {
    const c = s.source || {};
    if (!c.page || !/^https:\/\//.test(c.page)) bad.push(`${s.id}: no source page`);
    if (!c.by) bad.push(`${s.id}: no author`);
    if (!["CC0", "Public domain", "CC BY 3.0", "CC BY 4.0"].includes(c.license)) bad.push(`${s.id}: license ${c.license}`);
    if (/\b(NC|ND|SA)\b/.test(`${c.license} ${c.stated || ""}`.replace(/CC BY-SA/g, "SA"))) bad.push(`${s.id}: NC, ND or SA in its license`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.checked || "")) bad.push(`${s.id}: no date checked`);
    if (!c.stated) bad.push(`${s.id}: the license as its page states it is missing`);
  }
  chk(bad.length === 0, `every recording (${sources.length}) has a page, an author, an allowed license as stated, and a date`, bad.join("; "));
  const ccby = site.filter((s) => /^CC BY/.test(s.source.license));
  chk(ccby.length === 0, "the music on the site is CC0 or public domain (CC BY only to fill a gap)", ccby.map((s) => s.id).join(", "));
  chk(JSON.stringify(BG_TRACKS.map((t) => t.id)) === JSON.stringify(site.map((s) => s.id)), "engine/bg-tracks.js lists exactly the recordings marked for the site, in order", BG_TRACKS.map((t) => t.id).join(", "));
  const credits = BG_TRACKS.filter((t) => { const s = sources.find((x) => x.id === t.id); return !s || t.credit.url !== s.source.page || t.credit.by !== s.source.by || t.credit.license !== s.source.license; });
  chk(credits.length === 0, "each one's credit is its source's page, author and license", credits.map((t) => t.id).join(", "));
  chk(existsSync(join(ROOT, "notes/background-music-candidates.md")) && sources.filter((s) => s.kind === "music").every((s) => read("notes/background-music-candidates.md").includes(s.source.page)), "the candidates page lists every music candidate with its source");
}

/* ── C. the credits ── */
console.log("\nC. the credits");
{
  const notices = read("THIRD-PARTY-NOTICES.md");
  const a = notices.indexOf("<!-- bg-sound:start"), b = notices.indexOf("<!-- bg-sound:end -->");
  chk(a > 0 && b > a, "THIRD-PARTY-NOTICES.md has the section scripts/make-bg-audio.mjs writes");
  const sec = notices.slice(a, b);
  const missing = BG_TRACKS.filter((t) => !(sec.includes("`" + t.file.split("/").pop() + "`") && sec.includes(t.credit.url) && sec.includes(t.credit.by)));
  chk(missing.length === 0, "it names every file with its source page and author", missing.map((t) => t.id).join(", "));
  const row = (/^\| Background sound: .*$/m.exec(notices) || [""])[0];
  const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  chk(row.includes(`${words[BG_LOOPS.length]} ambience loops and ${words[BG_MUSIC.length]} pieces of music`), "the top table's row counts what the data holds", row.slice(0, 120));
  const lic = read("src/license.md");
  chk(/bgSounds\.recorded/.test(lic) && /bgSounds\.music\.length/.test(lic) && /only when you play it/.test(lic), "/license/ draws its Background sound item from the same list");
  const cynic = BG_TRACKS.find((t) => t.credit.attribution);
  chk(!cynic || (sec.includes(cynic.credit.attribution) && /credit\.attribution/.test(lic)), "a maker's requested credit line is quoted in both", cynic ? cynic.credit.attribution : "none asked");
}

/* ── D. the noise ── */
console.log("\nD. the noise");
{
  /* This file's own FFT, so a bug in bg-noise.js cannot vouch for itself. */
  const fft = (re, im) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
        const ang = (-2 * Math.PI * k) / len, wr = Math.cos(ang), wi = Math.sin(ang);
        const a = i + k, b = a + len / 2, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  };
  const sr = 48000;
  const built = {};
  for (const id of NOISE.NOISE_IDS) {
    const t0 = Date.now();
    built[id] = NOISE.buildNoise(id, sr);
    const [l, r] = built[id];
    const n = l.length;
    let ok = n === NOISE.noiseLength(id) && r.length === n;
    let s2 = 0, peak = 0;
    for (let i = 0; i < n; i++) { s2 += l[i] * l[i] + r[i] * r[i]; peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); }
    const rms = Math.sqrt(s2 / (2 * n));
    chk(ok && Math.abs(rms - NOISE.NOISE_RMS[id]) / NOISE.NOISE_RMS[id] < 0.02 && peak <= 1, `${id}: builds (${Date.now() - t0} ms), two channels, at its loudness, inside full scale`, `rms ${rms.toFixed(4)}, peak ${peak.toFixed(2)}`);
    /* The join: the step from the last sample to the first is no bigger
       than the biggest of a thousand steps inside it. */
    for (const c of [l, r]) {
      const steps = [];
      for (let i = 1; i < n; i += Math.floor(n / 4000)) steps.push(Math.abs(c[i] - c[i - 1]));
      steps.sort((a, b) => a - b);
      const top = steps[Math.floor(steps.length * 0.999)];
      if (Math.abs(c[0] - c[n - 1]) > top) ok = false;
    }
    chk(ok, `${id}: its end joins its start with no step`);
    let corr = 0, e1 = 0, e2 = 0;
    for (let i = 0; i < n; i += 7) { corr += l[i] * r[i]; e1 += l[i] * l[i]; e2 += r[i] * r[i]; }
    if (["white", "pink", "brown"].includes(id)) chk(Math.abs(corr / Math.sqrt(e1 * e2)) < 0.1, `${id}: the two ears hear different noise (wide, not in the middle)`, (corr / Math.sqrt(e1 * e2)).toFixed(3));
  }
  /* The slope of each color: mean power in octave bands from 100 Hz to
     6.4 kHz, on the first 2^16 samples of the left channel. */
  const N = 1 << 16;
  const slope = (x) => {
    const re = Float64Array.from(x.subarray(0, N)), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] *= 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
    fft(re, im);
    const bands = [];
    for (let f = 100; f <= 3200; f *= 2) {
      const a = Math.round((f * N) / sr), b = Math.round((2 * f * N) / sr);
      let p = 0;
      for (let k = a; k < b; k++) p += re[k] * re[k] + im[k] * im[k];
      bands.push(10 * Math.log10(p / (b - a)));
    }
    let s = 0;
    for (let i = 1; i < bands.length; i++) s += bands[i] - bands[i - 1];
    return s / (bands.length - 1);
  };
  for (const [id, want] of [["white", 0], ["pink", -3], ["brown", -6]]) {
    const got = slope(built[id][0]);
    chk(Math.abs(got - want) <= 1, `${id}: falls ${-want} dB an octave`, `${got.toFixed(2)} dB an octave`);
  }
}

/* ── E. delivery ── */
console.log("\nE. delivery");
{
  const sw = read("src/sw.njk");
  const rule = sw.indexOf('url.pathname.startsWith("/assets/audio/")');
  const cacheFirst = sw.indexOf("Cache-first for everything else");
  chk(rule > 0 && rule < cacheFirst && /startsWith\("\/assets\/audio\/"\)\) \{\s*return;\s*\}/.test(sw), "the service worker passes /assets/audio/ to the network, before its cache-first rule");
  chk(!/assets\/audio/.test(sw.slice(sw.indexOf("SHELL_URLS"), sw.indexOf("];", sw.indexOf("SHELL_URLS")))), "and never precaches a recording");
  chk(/\/assets\/audio\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/.test(read("src/_headers")), "src/_headers keeps the recordings a year, immutable");
  chk(/addPassthroughCopy\("src\/assets\/audio"\)/.test(read("eleventy.config.js")), "the build copies them");
}

/* ── F. no analytics ── */
console.log("\nF. no analytics");
{
  const files = ["src/assets/js/engine/bg-sound.js", "src/assets/js/engine/bg-noise.js", "src/assets/js/engine/bg-catalog.js", "src/assets/js/engine/bg-running.js", "src/assets/js/engine/bg-stations.js", "src/assets/js/bg-sound-ui.js", "src/assets/js/engine/audio-context.js"];
  const hits = files.filter((f) => /\bAnalytics\b|umami|analytics\.js|\btrack\(\s*["']/.test(read(f).replace(/\/\*[\s\S]*?\*\//g, "")));
  chk(hits.length === 0, "the player and its controls never call the tracker", hits.join(", "));
  const pw = read("src/assets/js/util/pref-write.js");
  chk(/const BG_KEYS = new Set\(\["bgSound", "bgVolume", "bgFirstKey", "bgStopAfter"\]\)/.test(pw) && /if \(quiet \|\| BG_KEYS\.has\(key\)( \|\| PRIVATE_KEYS\.has\(key\))?\) return !!saved;/.test(pw), "a background preference is saved and never counted");
}

/* ── G. the copy ── */
console.log("\nG. the copy");
{
  /* The words of the settings are printed from one file
     (util/settings-copy.js); copyInPlace puts them back where a template
     calls for them, so this reads the text the page is built with. */
  /* Sound settings is its own article now, with the Background sound article beside it. */
  const guide = pageSource("src/guide.md");
  const soundHelp = read("src/_includes/partials/guide/sound-settings.md") + "\n" + read("src/_includes/partials/guide/background-sound.md");
  chk(/The sounds under your typing start off\./.test(soundHelp) && /\*\*Background sound\*\* plays a steady sound under your typing and reading/.test(soundHelp), "the guide's Sound settings name the background sound, and say the sounds under your typing start off", soundHelp.slice(0, 80));
  chk(!/More's Sound list/.test(guide), "and send no one to a Sound list in More, which is gone");
  const copy = await import(pathToFileURL(join(ROOT, "src/assets/js/util/settings-copy.js")).href);
  const sound = copyInPlace(pageSource("src/_includes/partials/settings/sound.njk"));
  const bgPart = (/row\.group\("background-sound"\)([\s\S]*?)row\.endgroup\("background-sound"\)/.exec(sound) || [, ""])[1];
  chk(copy.groups["background-sound"] && copy.groups["background-sound"].title === "Background sound" && /pref-bgSound/.test(bgPart) && /pref-bgVolume/.test(bgPart) && /pref-bgFirstKey/.test(bgPart), "Background sound is a group in Sound, with its picker, its volume and its switch");
  const elsewhere = ["src/_includes/partials/practice/typing-shell.njk", "src/read.njk"].filter((f) => /pref-bgSound|bgs:/.test(copyInPlace(pageSource(f))));
  chk(!elsewhere.length, "it is chosen in Settings alone", elsewhere.join(", "));
  const privacy = read("src/privacy.md");
  chk(privacy.includes("Whether a background sound was playing when you left a page, and where it was, kept for this tab only, in its `sessionStorage`, so the next page can go on from the same spot."), "the privacy page says what the tab keeps");
  chk(privacy.includes("The background sound: which one you choose, or whether you play one at all."), "and that analytics never records the background sound");
}

/* ── U. running orders that have begun ── */
console.log("\nU. running orders that have begun");
{
  /* A page opened yesterday and one opened today must agree on what is
     on, so an entry that has begun may never change, nor may the length
     of a piece in it. */
  const FILE = "scripts/lib/stations-begun.json";
  const kept = JSON.parse(read(FILE)), now = Date.now() / 1000;
  const asIs = (s, l) => ({ from: l.from, pieces: l.pieces.map((id) => [id, (bgPiece(id) || {}).seconds]) });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* What is wrong with a set of stations, against what was kept. */
  const faults = (stations, keep, at) => {
    const out = [];
    for (const [id, lists] of Object.entries(keep)) {
      const s = stations.find((x) => x.id === id);
      if (!s) { out.push(`${id} is gone`); continue; }
      lists.forEach((k, i) => { if (!s.lists[i] || !same(asIs(s, s.lists[i]), k)) out.push(`${id}: entry ${i + 1} has begun and was changed`); });
    }
    for (const s of stations) s.lists.forEach((l, i) => {
      if (l.from <= at && !(keep[s.id] || [])[i]) out.push(`${s.id}: entry ${i + 1} has begun and is not in ${FILE}`);
      if (!i) return;
      const b = s.lists[i - 1], whole = b.pieces.reduce((n, p) => n + bgPiece(p).seconds, 0), rounds = (l.from - b.from) / whole;
      if (!(rounds > 0) || Math.abs(rounds - Math.round(rounds)) * whole > 0.01) out.push(`${s.id}: entry ${i + 1} does not start at the end of a round`);
    });
    return out;
  };
  if (process.env.STATIONS_WRITE === "1") {
    for (const s of STATIONS) s.lists.forEach((l, i) => { const k = (kept[s.id] = kept[s.id] || []); if (l.from <= now && !k[i]) k[i] = asIs(s, l); });
    writeFileSync(join(ROOT, FILE), JSON.stringify(kept, null, 1) + "\n");
  }
  const wrong = faults(STATIONS, kept, now);
  chk(!wrong.length, "no running order that has begun was changed, and each new one starts at the end of a round", wrong.join("; "));
  /* The measure itself, on faults made here. */
  const copy = () => JSON.parse(JSON.stringify(STATIONS)), made = [];
  const whole = (l) => l.pieces.reduce((n, p) => n + bgPiece(p).seconds, 0);
  { const c = copy(); c[0].lists[0].pieces.reverse(); made.push(["pieces moved", c, 1]); }
  { const c = copy(); c[0].lists[0].pieces.pop(); made.push(["a piece taken out", c, 1]); }
  { const c = copy(); c.shift(); made.push(["a station taken away", c, 1]); }
  { const c = copy(), l = c[0].lists.at(-1); c[0].lists.push({ from: l.from + whole(l) * 1e5, pieces: l.pieces.slice(1) }); made.push(["a new entry at the end of a round", c, 0]); }
  { const c = copy(), l = c[0].lists.at(-1); c[0].lists.push({ from: l.from + whole(l) * 1e5 + 30, pieces: l.pieces.slice(1) }); made.push(["a new entry in the middle of one", c, 1]); }
  const missed = made.filter(([, c, n]) => (faults(c, kept, now).length > 0) !== (n > 0)).map(([name]) => name);
  /* The pieces on the data host: a source for each, and a station's order
     that holds with them, over every change of list. */
  const made2 = JSON.parse(read("scripts/music-sources.json")).music;
  const { listModule } = await import(join(ROOT, "scripts/music-sync.mjs"));
  chk(read("src/assets/js/engine/bg-hosted.js") === listModule(made2), "engine/bg-hosted.js is what scripts/music-sources.json gives (node scripts/music-sync.mjs list)");
  const poor = made2.filter((r) => !/^https:\/\//.test(r.page || "") || !/^https:\/\//.test(r.file || "") || !r.artist || !["CC0", "Public domain"].includes(r.license) || !/^\d{4}-\d\d-\d\d$/.test(r.checked || "") || !(r.seconds > 5));
  chk(made2.length === BG_HOSTED.length && !poor.length && new Set(made2.map((r) => r.id)).size === made2.length, `each of the ${made2.length} pieces on the data host has its page, its file, a maker, a free license, the day it was read, and its length`, poor.map((r) => r.id).join(", "));
  const strangers = STATIONS.flatMap((s) => s.lists.flatMap((l) => l.pieces.filter((p) => !bgPiece(p) || l.pieces.indexOf(p) !== l.pieces.lastIndexOf(p)).map((p) => `${s.id}: ${p}`)));
  chk(!strangers.length, "every piece a station names is known, and named once in a list", strangers.join(", "));
  setDataBase({ origin: "https://data.example" });
  const off = [];
  for (const s of bgStationsHere()) for (const l of bgListsOf(s.id)) {
    let t = Math.max(bgListsOf(s.id)[0].from, l.from - 3000), before = null;
    for (let k = 0; k < 400; k++) { const a = bgOnAir(s, t + 0.01); if (before && (a.piece !== before.next[0] || a.piece === before.piece)) off.push(`${s.id} at ${Math.round(t)}`); t += a.left + 0.01; before = a; }
  }
  const named = bgStationsHere();
  const withHost = named.length;
  setDataBase({ origin: "" });
  const mixed = [...named.filter((s) => (s.own === true) !== STATIONS.some((x) => x.id === s.id && x.lists.some((l) => l.pieces.some((id) => (bgPiece(id) || {}).hosted !== true)))), ...STATIONS.filter((x) => !named.some((s) => s.id === x.id))].map((s) => s.id);
  chk(!mixed.length, "every running order has a name in the catalog, and a station is marked its own only where it has the site's own pieces", mixed.join(", "));
  chk(!off.length && withHost === STATIONS.length, `with the data host, ${withHost} stations, each change of list falling between two pieces`, off.slice(0, 5).join(", "));
  chk(!missed.length, "and the check finds pieces moved or taken out, a station taken away, and a start in mid-round, and passes a right one", missed.join(", "));
}

/* ── the browser half ── */
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
if (!existsSync(join(SITE, "practice", "index.html"))) {
  console.log("\nNo built site (_site): the browser half (H to R) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".avif": "image/avif", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".m4a": "audio/mp4",
  ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8",
};
/* A data host gives the part asked for, as a 206, and so does this
   server at first. Cloudflare Pages does not: it gives the whole file,
   200, and says nothing of parts. `pages` makes this server answer for
   /assets/audio/ as Pages does. */
let pages = false;
const served = [];
/* Set by V: the pages then name this server as their data host, whose
   clock runs `ahead`, and whose files may be `gone`. */
let host = null;
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://x");
    let p = normalize(decodeURIComponent(u.pathname)).replace(/^(\.\.[/\\])+/, "");
    if (host) res.setHeader("Date", new Date(Date.now() + host.ahead * 1000).toUTCString());
    if (host && p.startsWith("/audio/")) {
      if (host.gone) { served.push({ path: u.pathname, range: req.headers.range || "" }); res.writeHead(404); res.end(); return; }
      const mine = BG_MUSIC.find((t) => t.file.endsWith(`/${p.split("/").pop()}`));
      p = (mine || BG_MUSIC.find((t) => t.seconds > 250)).file;
    }
    let file = join(SITE, p);
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");
    let body = await readFile(file);
    if (host && !host.none && file.endsWith(".html")) body = Buffer.from(String(body).replace(/<meta content="" name="?gt-data"?/, `<meta content="${B}" name=gt-data`));
    const type = TYPES[extname(file)] || "application/octet-stream";
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
    served.push({ path: u.pathname, range: req.headers.range || "" });
    if (pages && u.pathname.startsWith("/assets/audio/")) { res.writeHead(200, { "Content-Type": type, "Content-Length": body.length, "Cache-Control": "public, max-age=31536000, immutable" }); res.end(body); return; }
    if (range && p.startsWith("/assets/audio/")) {
      const start = range[1] ? Number(range[1]) : 0, end = range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${body.length}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1, "Cache-Control": "public, max-age=31536000, immutable" });
      res.end(body.subarray(start, end + 1));
      return;
    }
    res.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": /\.(js|css|json|html)$/.test(file) ? "public, max-age=1, must-revalidate" : "public, max-age=31536000" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
const PORT = Number(process.env.PORT) || 8970;
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;
const audioAsked = () => served.filter((s) => s.path.startsWith("/assets/audio/"));

const { chromium, settingsAsBuilt } = await import("./lib/gate-browser.mjs");
/* Settings as a visitor sees it, one group at a time (I and N open it). */
settingsAsBuilt();
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const errors = [];
const DESK = { viewport: { width: 1280, height: 860 } };
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const phone = (w) => ({ viewport: { width: w, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: PHONE_UA });

/* Counts every AudioContext a page makes. */
const SPY = () => {
  window.__ctxs = [];
  const AC = window.AudioContext;
  if (AC) window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__ctxs.push(this); } };
};
async function fresh(opts = DESK, prefs = null) {
  const ctx = await browser.newContext({ ...opts, serviceWorkers: "block" });
  await ctx.addInitScript(SPY);
  await ctx.addInitScript(() => performance.setResourceTimingBufferSize(3000)); /* a busy page overflows the default 250 entries, and STATE finds the engine in them */
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
  if (prefs) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async (pr) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { Object.assign(q.preferences, pr); return q; }); }, prefs);
  }
  return { ctx, p };
}
async function practice(p, q = "?mode=time&duration=60") {
  await p.goto(B + "/practice/" + q, { waitUntil: "load" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
  await p.waitForTimeout(400);
}
/* The page's own copy of a module, at the address it loaded. */
const STATE = async (p) => p.evaluate(async () => {
  const find = (re) => performance.getEntriesByType("resource").map((r) => r.name).find((n) => re.test(n));
  const eng = find(/\/assets\/js\/engine\/bg-sound\.js/);
  const acu = find(/\/assets\/js\/engine\/audio-context\.js/);
  const out = { ctxs: (window.__ctxs || []).length, ctxState: window.__ctxs && window.__ctxs[0] ? window.__ctxs[0].state : null };
  if (eng) { const m = await import(eng); Object.assign(out, m.bgState()); out.track = out.track ? out.track.id : null; }
  if (acu) { const a = await import(acu); const c = a.existingContext(); if (c) { out.bgGain = a.bgOutput(c).gain.value; out.keyGain = a.keyOutput(c).gain.value; } }
  const btn = document.querySelector(".bg-float");
  if (btn) out.btn = { shown: !!btn.getClientRects().length, pressed: btn.getAttribute("aria-pressed"), offer: btn.hasAttribute("data-bg-offer"), name: btn.getAttribute("aria-label") };
  const el = [...document.querySelectorAll("audio")].concat(window.__bgAudio || []);
  return out;
});
/* Says on the console, once, when the sound button first offers or
   plays the sound (J), without any call from the gate. */
const DECIDED = () => {
  const look = () => {
    const b = document.querySelector(".bg-float");
    if (b && (b.hasAttribute("data-bg-offer") || b.getAttribute("aria-pressed") === "true")) { console.log("gate:bg-decided"); return true; }
    return false;
  };
  const mo = new MutationObserver(() => { if (look()) mo.disconnect(); });
  document.addEventListener("DOMContentLoaded", () => { if (!look()) mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["data-bg-offer", "aria-pressed"] }); });
};
const until = async (p, fn, ms = 8000) => { const t = Date.now(); let s; while (Date.now() - t < ms) { s = await STATE(p); if (fn(s)) return s; await p.waitForTimeout(150); } return s; };

/* Settings over the test, at Sound: since release 200 your picture,
   Settings, and All settings at the window's foot (the header's Settings
   button from release 125 until then), then the Sound group in
   Settings' list (panels.js opens Settings over the page). */
async function openSound(p) {
  await p.click("#section-button-you");
  await p.click("#pm-settings-open");
  await p.click("#pm-settings [data-pm-all]");
  await p.waitForSelector("#gt-panel[open][data-panel='settings'][data-ready]", { timeout: 15000 });
  await p.click("#gt-panel [data-settings-group='sound']");
  await p.waitForSelector("#gt-panel #pref-bgSound", { state: "visible", timeout: 10000 });
}

/* ── H. a new visitor ── */
console.log("\nH. a new visitor");
{
  const { ctx, p } = await fresh();
  served.length = 0;
  await practice(p);
  await p.mouse.click(600, 400);
  await p.keyboard.type("the ", { delay: 30 });
  await p.waitForTimeout(500);
  const s = await STATE(p);
  chk(s.btn && !s.btn.shown, "no background sound button for a new visitor", JSON.stringify(s.btn));
  chk(audioAsked().length === 0, "no request under /assets/audio/", audioAsked().map((x) => x.path).join(", "));
  chk(s.ctxs === 0, "no AudioContext, even after keys, with every sound off", s.ctxs);
  const quiet = await p.evaluate(() => performance.getEntriesByType("resource").filter((r) => /bg-sound\.js|bg-noise/.test(r.name)).length);
  chk(quiet === 0, "the player itself is not loaded", quiet);
  await ctx.close();
}

/* ── I. Settings, over the test ── */
console.log("\nI. Settings, over the test");
{
  const { ctx, p } = await fresh();
  await practice(p);
  await openSound(p);
  const groups = await p.evaluate(() => {
    const has = (g, ids) => !!g && ids.every((id) => g.querySelector("#" + id));
    return { key: has(document.querySelector("#gt-panel #sounds"), ["pref-soundTheme", "pref-soundVolume"]), bg: has(document.querySelector("#gt-panel #background-sound"), ["pref-bgSound", "pref-bgVolume"]), title: ((document.querySelector("#gt-panel #background-sound .settings-group__title") || {}).textContent || "").trim() };
  });
  chk(groups.key && groups.bg && groups.title === "Background sound", "Sound holds the key sound and the background sound, each with its volume", JSON.stringify(groups));
  const before = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.soundVolume);
  served.length = 0;
  await p.selectOption("#gt-panel #pref-bgSound", "brown");
  await p.click("#gt-panel #bg-play");
  let s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing" && s.id === "brown", "choosing Brown noise and Play plays it", JSON.stringify({ status: s.status, id: s.id, error: s.error }));
  chk(s.ctxs === 1 && s.ctxState === "running", "one AudioContext, made by the press, running", `${s.ctxs} ${s.ctxState}`);
  chk(audioAsked().length === 0, "noise downloads nothing", audioAsked().length);
  chk(Math.abs(s.bgGain - 0.3) < 0.02, "the background starts at 30%", s.bgGain);
  await p.$eval("#gt-panel #pref-bgVolume", (r) => { r.value = "75"; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); });
  await p.waitForTimeout(400);
  s = await STATE(p);
  const pr = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences);
  chk(Math.abs(s.bgGain - 0.75) < 0.03 && pr.bgVolume === 0.75, "its volume follows the choice and is saved", `${s.bgGain} ${pr.bgVolume}`);
  chk(s.keyGain === 1 && pr.soundVolume === before, "the key sounds' volume does not move", `${s.keyGain} ${pr.soundVolume}`);
  const toggle = await p.textContent("#gt-panel #bg-play");
  chk(/Pause/.test(toggle), "Settings offers Pause while it plays", toggle);
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  s = await STATE(p);
  chk(s.btn.shown && s.btn.pressed === "true" && s.btn.name === "Background sound", "the button in the bottom corner shows it playing, named Background sound", JSON.stringify(s.btn));
  await p.click(".bg-float");
  s = await until(p, (x) => x.status === "paused");
  chk(s.status === "paused" && s.btn.pressed === "false", "the button pauses it", JSON.stringify({ status: s.status, btn: s.btn }));
  await p.waitForTimeout(1200);
  s = await STATE(p);
  chk(s.ctxState === "suspended", "with nothing playing and the key sounds off, the audio rests", s.ctxState);
  await p.click(".bg-float");
  s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing", "and plays it again", s.status);
  /* J. across pages */
  console.log("\nJ. across pages");
  /* Nothing may touch the page until it has decided: Playwright runs
     its evaluate and its waitForSelector with a user gesture, which
     Chromium counts as a press, so a page that decides a moment later
     would be handed the very press this check says never came. The
     page says when its button offers or plays the sound (DECIDED), and
     the gate only listens. */
  await ctx.addInitScript(DECIDED);
  const decided = new Promise((res) => {
    const on = (m) => { if (m.text() === "gate:bg-decided") { p.off("console", on); res(true); } };
    p.on("console", on);
    setTimeout(() => { p.off("console", on); res(false); }, 15000);
  });
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await decided;
  s = await STATE(p);
  chk(s.ctxs === 0 && s.status !== "playing", "reached by an address typed, with no press on the way, the next page plays nothing by itself and makes no AudioContext", JSON.stringify({ ctxs: s.ctxs, status: s.status }));
  chk(s.btn.shown && s.btn.pressed === "false" && s.btn.offer, "its button offers the sound again", JSON.stringify(s.btn));
  const tip = await p.getAttribute(".bg-float", "data-tip");
  chk(/Brown noise was playing\. Press to play it again\./.test(tip), "and says so", tip);
  await p.click(".bg-float");
  s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing" && s.id === "brown", "one press plays it", s.status);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.goBack({ waitUntil: "load" });
  await p.waitForTimeout(600);
  s = await STATE(p);
  chk(s.status !== "playing" && s.btn && s.btn.offer, "back from another page, it is paused and offered again", JSON.stringify({ status: s.status, btn: s.btn }));
  /* K. first key */
  console.log("\nK. Start with my first key");
  chk(pr.bgFirstKey !== true, "it is off at first");
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.bgFirstKey = true; return q; }); });
  await practice(p);
  await p.focus("#tt-input");
  await p.keyboard.press("t");
  s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing", "on, the first key of a test starts the sound", s.status);
  /* Mid-run the bar is faded under focus mode: pressed as a keyboard would. */
  await p.$eval(".bg-float", (b) => b.click());
  await until(p, (x) => x.status === "paused");
  await practice(p);
  await p.focus("#tt-input");
  await p.keyboard.press("t");
  await p.waitForTimeout(1200);
  s = await STATE(p);
  chk(s.status !== "playing", "paused in this tab, the first key leaves it paused", s.status);
  await ctx.close();
}

/* ── L. a recorded loop ── */
console.log("\nL. a recorded loop");
{
  const loop = BG_LOOPS[0];
  const { ctx, p } = await fresh(DESK, { bgSound: loop.id });
  served.length = 0;
  await practice(p);
  chk(audioAsked().length === 0, "the file is not fetched until it is played", audioAsked().map((x) => x.path).join(", "));
  await p.click(".bg-float");
  const s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing" && s.id === loop.id, `${loop.name} plays`, JSON.stringify({ status: s.status, error: s.error }));
  const asked = audioAsked();
  chk(asked.length === 1 && asked[0].path === loop.file, "fetched once, from this site", asked.map((x) => x.path).join(", "));
  const third = await p.evaluate(() => performance.getEntriesByType("resource").filter((r) => !r.name.startsWith(location.origin) && /audio|m4a|mp3|ogg/.test(r.name)).length);
  chk(third === 0, "from no other host", third);
  /* Gapless: decode every loop as the player does, and compare the
     sound after the loop's end (the file's repeated first second) with
     the loop's own start. */
  const gap = await p.evaluate(async (rows) => {
    const find = (re) => performance.getEntriesByType("resource").map((r) => r.name).find((n) => re.test(n));
    const m = await import(find(/\/assets\/js\/engine\/bg-sound\.js/));
    const out = [];
    for (const row of rows) {
      const data = await (await fetch(row.file)).arrayBuffer();
      const c = new OfflineAudioContext(2, 44100, 48000);
      const buf = await c.decodeAudioData(data);
      const pts = m.loopPoints(buf.duration, row);
      const sr = buf.sampleRate, a = Math.round(pts.start * sr), e = Math.round(pts.end * sr), len = Math.round(0.4 * sr);
      const x = buf.getChannelData(0);
      /* The sound after the loop's end against the loop's start, at the
         loop's own offset and at offsets around it: the loop point is
         right when that offset matches best. (A plain match is lower for
         a hiss like rain, which the encoder does not keep sample for
         sample.) */
      const corrAt = (lag) => { let xy = 0, xx = 0, yy = 0; for (let i = 0; i < len; i++) { const u = x[a + i], v = x[e + lag + i]; xy += u * v; xx += u * u; yy += v * v; } return xy / Math.sqrt(xx * yy); };
      const at0 = corrAt(0);
      let other = 0; for (const lag of [-2000, -900, -300, -60, -7, 7, 60, 300, 900, 2000]) other = Math.max(other, corrAt(lag));
      let big = 0; for (let i = a + 1; i < e; i += 97) big = Math.max(big, Math.abs(x[i] - x[i - 1]));
      out.push({ id: row.id, corr: at0, other, step: Math.abs(x[e - 1] - x[a]), big, dur: buf.duration, end: pts.end });
    }
    return out;
  }, BG_LOOPS);
  for (const g of gap) chk(g.corr > 0.5 && g.corr > g.other && g.step <= g.big * 1.5 && g.end <= g.dur, `${g.id}: the loop's end leads into its start (gapless)`, `match ${g.corr.toFixed(3)} against ${g.other.toFixed(3)} at other offsets, join step ${g.step.toFixed(4)}`);
  /* The service worker never stores a recording (checked again in R). */
  await ctx.close();
}

/* ── M. music ── */
console.log("\nM. music");
{
  const { ctx, p } = await fresh(DESK, { bgSound: "music" });
  served.length = 0;
  await practice(p);
  chk(audioAsked().length === 0, "no track is fetched before play");
  await p.click(".bg-float");
  let s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing" && !!s.track, "All music, shuffled plays a track", JSON.stringify({ status: s.status, track: s.track, error: s.error }));
  await p.waitForTimeout(1500);
  const asked = audioAsked();
  chk(asked.length >= 1 && asked.every((a) => /^bytes=/.test(a.range)), "it streams with range requests", asked.map((a) => `${a.path} ${a.range}`).join(", "));
  const media = await p.evaluate(() => ({ title: navigator.mediaSession && navigator.mediaSession.metadata ? navigator.mediaSession.metadata.title : null }));
  const row = bgById(s.track);
  chk(row && media.title === row.name, "the system's media controls know the track", JSON.stringify(media));
  const first = s.track;
  await p.evaluate(async () => { const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/bg-sound\.js/.test(n))); m.bgNext(); });
  s = await until(p, (x) => x.track && x.track !== first && x.status === "playing");
  chk(s.track !== first && s.status === "playing", "Next track moves on", `${first} -> ${s.track}`);
  /* Every piece of music decodes and plays from the built site, as long
     as the list says (the seven of release 111 among them). */
  const played = await p.evaluate(async (tracks) => {
    const out = [];
    for (const t of tracks) {
      const a = new Audio(t.file);
      a.muted = true;
      const r = await new Promise((res) => {
        const done = (ok, why) => { a.pause(); res({ id: t.id, ok, why, at: Math.round(a.currentTime * 10) / 10, dur: Math.round(a.duration) }); };
        const timer = setTimeout(() => done(false, "timeout"), 8000);
        a.addEventListener("timeupdate", () => { if (a.currentTime > 0.4) { clearTimeout(timer); done(true, ""); } });
        a.addEventListener("error", () => { clearTimeout(timer); done(false, "error"); });
        a.play().catch((e) => { clearTimeout(timer); done(false, String(e)); });
      });
      out.push(r);
    }
    return out;
  }, BG_MUSIC.map((t) => ({ id: t.id, file: t.file })));
  const bad = played.filter((r) => { const t = BG_MUSIC.find((x) => x.id === r.id); return !r.ok || Math.abs(r.dur - t.seconds) > 1.5; });
  chk(played.length === BG_MUSIC.length && !bad.length, `each of the ${BG_MUSIC.length} pieces plays, as long as the list says`, JSON.stringify(bad));
  await ctx.close();
}

/* ── T. stations ── */
console.log("\nT. stations");
{
  let astray = 0, twice = 0;
  for (const s of BG_STATIONS) {
    let t = bgListsOf(s.id)[0].from, before = null;
    for (let k = 0; k < 4000; k++) {
      const a = bgOnAir(s, t + 0.01);
      if (before && a.piece !== before.next[0]) astray++;
      if (before && a.piece === before.piece) twice++;
      t += a.left + 0.01; before = a;
    }
  }
  chk(BG_STATIONS.length >= 2 && !astray && !twice, `${BG_STATIONS.length} stations: each piece is followed by the one it named, and none plays twice running`, `${astray} astray, ${twice} twice`);
  const st = BG_STATIONS[0];
  const { ctx, p } = await fresh(DESK, { bgSound: st.id });
  /* The device's clock runs an hour fast, and the page's sound is kept in hand. */
  await ctx.addInitScript(() => {
    const now = Date.now.bind(Date); Date.now = () => now() + 3600e3;
    const A = window.Audio; window.Audio = function (...a) { const e = new A(...a); (window.__els = window.__els || []).push(e); return e; };
  });
  const where = () => p.evaluate(() => { const e = (window.__els || []).filter((x) => !x.paused).pop(); return e ? { file: new URL(e.src).pathname, at: e.currentTime, playing: (window.__els || []).filter((x) => !x.paused).length } : null; });
  /* Where the clock says it should be, or null in the last seconds of a piece. */
  const off = async () => { const a = bgOnAir(st, Date.now() / 1000), w = await where(); if (!w) return 999; return w.file === a.piece.file && w.playing === 1 ? Math.abs(w.at - a.at) : 998; };
  const settle = async () => { const a = bgOnAir(st, Date.now() / 1000); if (a.left < 25) await p.waitForTimeout(a.left * 1000 + 2000); };
  await settle();
  served.length = 0;
  await practice(p);
  chk(audioAsked().length === 0, "nothing is fetched before a press");
  await p.click(".bg-float");
  let s = await until(p, (x) => x.status === "playing");
  await p.waitForTimeout(1800);
  let d = await off();
  chk(s.status === "playing" && d < 2, "a page plays the piece the clock names, at its second, with the device's clock an hour off", d.toFixed(2));
  const says = await p.$eval(".bg-float", (b) => ({ text: b.innerText, name: b.getAttribute("aria-label") }));
  chk(says.text.includes(st.name) && says.name.includes(st.name) && says.text.split("\n").every((l) => says.name.includes(l.trim())), "the corner's button says the station and the piece, and its name holds the same words", JSON.stringify(says));
  await p.focus("#tt-input"); await p.keyboard.type("th", { delay: 40 }); await p.waitForTimeout(300);
  const run = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), words: !!document.querySelector(".bg-float__text").getClientRects().length }));
  chk(run.running && !run.words, "and nothing of it shows while a run goes", JSON.stringify(run));
  await p.evaluate(() => { const a = document.createElement("a"); a.href = "/privacy/"; document.body.append(a); a.click(); });
  await p.waitForURL("**/privacy/"); await p.waitForLoadState("load"); await p.waitForTimeout(2500);
  d = await off(); s = await STATE(p);
  chk(s.status === "playing" && s.id === st.id && d < 2, "over a link it goes on by the clock, one sound at a time", `${s.status} ${d.toFixed(2)}`);
  await p.click(".bg-float"); await p.waitForTimeout(3000); await p.click(".bg-float");
  await until(p, (x) => x.status === "playing"); await p.waitForTimeout(700);
  d = await off();
  chk(d < 2, "after a pause it joins what is on now", d.toFixed(2));
  const stop = await p.evaluate(async () => {
    const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/bg-sound\.js/.test(n)));
    const el = window.__els.filter((x) => !x.paused).pop(), before = el.volume;
    m.bgStopAt(Date.now() + 5000);
    await new Promise((r) => setTimeout(r, 3000));
    const mid = el.volume;
    await new Promise((r) => setTimeout(r, 3500));
    return { before, mid, status: m.bgState().status, paused: el.paused };
  });
  chk(stop.mid < stop.before / 2 && stop.status === "paused" && stop.paused, "Stop after fades the sound and stops it", JSON.stringify(stop));
  await practice(p); await p.waitForTimeout(1500);
  s = await STATE(p);
  chk(s.status !== "playing", "and the next page leaves it stopped", s.status);
  await ctx.close();
}

/* ── W. the site's own music, where parts come and where they do not ── */
console.log("\nW. the site's own music, from the data host and from Pages");
{
  const st = BG_STATIONS[0], one = BG_MUSIC.find((t) => t.seconds > 200);
  const hook = (by) => { const now = Date.now.bind(Date); Date.now = () => now() + by * 1000; const A = window.Audio; window.Audio = function (...a) { const e = new A(...a); (window.__els = window.__els || []).push(e); return e; }; };
  const where = (p) => p.evaluate(() => { const l = (window.__els || []).filter((x) => !x.paused), e = l.at(-1); return e ? { at: e.currentTime, n: l.length, muted: e.muted, blob: e.src.startsWith("blob:") } : { at: -1, n: 0 }; });
  const asked = (dir) => served.filter((x) => x.path.startsWith(dir)).length;
  /* Each way the file may come: the data host; Pages alone, whole; and a
     data host that has it not, with Pages behind it. */
  for (const [name, h, whole] of [["from the data host", { gone: false }, true], ["whole, as Pages gives it", null, true], ["with the data host gone", { gone: true }, true]]) {
    setDataBase({ origin: "" });
    /* Half a minute into a piece, by both clocks. */
    let from = Date.now() / 1000; { const a = bgOnAir(st, from); from += a.left + 40; }
    const by = from - Date.now() / 1000;
    host = { ahead: by, gone: !!(h && h.gone), none: !h }; pages = whole;
    const { ctx, p } = await fresh(DESK, { bgSound: st.id });
    await ctx.addInitScript(hook, by);
    await practice(p); served.length = 0;
    await p.click(".bg-float");
    let s = await until(p, (x) => x.status === "playing"); await p.waitForTimeout(1500);
    const off = async () => { if (h) setDataBase({ origin: B }); const a = bgOnAir(st, Date.now() / 1000 + by), w = await where(p); setDataBase({ origin: "" }); return { ...w, off: Math.abs(w.at - a.at), id: a.piece.id }; };
    let w = await off(); s = await STATE(p);
    const via = h && !h.gone ? asked("/audio/") > 0 && asked("/assets/audio/") === 0 : asked("/assets/audio/") > 0 && w.blob === true;
    chk(s.status === "playing" && s.track === w.id && w.off < 2 && w.n === 1 && !w.muted && via, `a station keeps to the clock ${name}`, JSON.stringify({ ...w, status: s.status, track: s.track, via }));
    await p.evaluate(() => { const a = document.createElement("a"); a.href = "/privacy/"; document.body.append(a); a.click(); });
    await p.waitForURL("**/privacy/"); await p.waitForLoadState("load"); s = await until(p, (x) => x.status === "playing"); await p.waitForTimeout(1500);
    w = await off(); s = await STATE(p);
    chk(s.status === "playing" && w.off < 2 && w.n === 1 && !w.muted, "and over a link", JSON.stringify({ ...w, status: s.status }));
    await ctx.close();
    /* One piece, left at a place, goes on from it. */
    const m = await fresh(DESK, { bgSound: one.id });
    await m.ctx.addInitScript(hook, 0);
    await practice(m.p); await m.p.click(".bg-float"); await until(m.p, (x) => x.status === "playing");
    await m.p.evaluate(() => { const e = window.__els.filter((x) => !x.paused).pop(); window.__was = e.currentTime; });
    await m.p.evaluate(() => { const r = JSON.parse(sessionStorage.getItem("tt:bg-resume") || "null"); window.addEventListener("pagehide", () => { const x = JSON.parse(sessionStorage.getItem("tt:bg-resume") || "null"); if (x) { x.time = 60; sessionStorage.setItem("tt:bg-resume", JSON.stringify(x)); } }); return r; });
    await m.p.evaluate(() => { const a = document.createElement("a"); a.href = "/privacy/"; document.body.append(a); a.click(); });
    await m.p.waitForURL("**/privacy/"); await m.p.waitForLoadState("load"); await until(m.p, (x) => x.status === "playing"); await m.p.waitForTimeout(1200);
    const at = await where(m.p);
    chk(at.at > 59 && at.at < 70 && at.n === 1 && !at.muted, "and a piece left at a minute goes on from there", JSON.stringify(at));
    await m.ctx.close();
  }
  host = null; pages = false;
}

/* ── V. the stations' pieces on the data host ── */
console.log("\nV. the pieces on the data host");
{
  /* The lists are long: a page with no sound chosen does not fetch them. */
  {
    const LISTS = /\/bg-(running|hosted|stations)[^/]*\.js$/, got = async (sound) => {
      served.length = 0;
      const { ctx, p } = await fresh(DESK, sound ? { bgSound: sound } : {});
      await practice(p); await p.waitForTimeout(4000); await ctx.close();
      return new Set(served.map((x) => x.path).filter((x) => LISTS.test(x))).size;
    };
    const off = await got(""), on = await got("st-lofi");
    chk(off === 0 && on === 3, "a page with no sound chosen fetches none of the stations' lists, and one with a station does", `${off}, ${on}`);
  }
  const SID = "st-long-still";
  setDataBase({ origin: B });
  const st = bgStationsHere().find((s) => s.id === SID);
  /* Twenty seconds into a piece, by the page's clock and the site's. */
  let start = Date.now() / 1000; { const a = bgOnAir(st, start); start += a.left + 20; }
  const first = bgOnAir(st, start).piece;
  host = { ahead: start - Date.now() / 1000, gone: false };
  const { ctx, p } = await fresh(DESK, { bgSound: SID });
  await ctx.addInitScript((by) => {
    const now = Date.now.bind(Date); Date.now = () => now() + by * 1000;
    const A = window.Audio; window.Audio = function (...a) { const e = new A(...a); (window.__els = window.__els || []).push(e); return e; };
  }, host.ahead);
  await practice(p);
  served.length = 0;
  await p.click(".bg-float");
  let s = await until(p, (x) => x.status === "playing");
  const asked = () => served.filter((x) => x.path.startsWith("/audio/")).map((x) => x.path);
  chk(s.status === "playing" && s.track === first.id && asked().length > 0 && asked().every((x) => x === `/audio/${first.id}-1.m4a`), "a station plays its piece from the data host, and asks for no other", `${s.status} ${s.track} ${[...new Set(asked())].join(", ")}`);
  await p.evaluate(() => { const a = document.createElement("a"); a.href = "/privacy/"; document.body.append(a); a.click(); });
  await p.waitForURL("**/privacy/"); await p.waitForLoadState("load");
  s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing" && s.track === first.id, "and goes on over a link", `${s.status} ${s.track}`);
  /* The next file does not come, and then it does. */
  host.gone = true;
  await p.evaluate(() => { const e = window.__els.filter((x) => !x.paused).pop(); e.src = e.src.replace(/\?.*|$/, "?again"); e.play().catch(() => {}); });
  s = await until(p, (x) => x.missing === true);
  chk(s.missing === true && s.status === "playing", "a file that does not come leaves the station silent, saying so, and the page whole", JSON.stringify({ missing: s.missing, status: s.status }));
  host.gone = false;
  s = await until(p, (x) => x.missing === false, 9000);
  chk(s.missing === false && (await p.evaluate(() => window.__els.some((x) => !x.paused && x.currentTime > 0))), "asked for once more, it plays on", String(s.missing));
  await ctx.close();
  host.gone = true;
  const two = await fresh(DESK, { bgSound: SID });
  await practice(two.p);
  await two.p.click(".bg-float");
  s = await until(two.p, (x) => x.status === "failed");
  chk(s.status === "failed" && /Long and still could not be loaded\. Check your connection, then press play again\./.test(s.error), "with nothing to play at the first press, it says so and what to do", `${s.status} ${s.error}`);
  const alive = await two.p.evaluate(() => { document.getElementById("tt-input").focus(); return document.querySelectorAll(".tt-char").length > 5; });
  await two.p.keyboard.type("th", { delay: 40 });
  chk(alive && (await two.p.evaluate(() => document.querySelectorAll(".tt-char--correct,.tt-char--incorrect").length)) === 2, "and typing goes on");
  await two.ctx.close();
  host = null;
  setDataBase({ origin: "" });
  const link = await fresh();
  await link.p.goto(B + "/settings/sound/", { waitUntil: "load" });
  const has = await link.p.evaluate(() => !!document.querySelector("[data-bg-unfit]"));
  if (has) {
    await link.p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 10000 }).catch(() => {});
    chk(await link.p.isHidden("[data-bg-unfit]"), "Not fit for typing is hidden while nothing plays");
    await link.p.selectOption("#pref-bgSound", "st-lofi"); await link.p.click("#bg-play");
    s = await until(link.p, (x) => x.status === "playing"); await link.p.waitForTimeout(300);
    const href = decodeURIComponent(await link.p.getAttribute("[data-bg-unfit]", "href"));
    chk((await link.p.isVisible("[data-bg-unfit]")) && href.includes("/contact/?about=idea&idea=") && href.includes(`"${bgPiece(s.track).name}" by`), "beside a piece that plays, it opens the contact form with the piece named", href);
  }
  await link.ctx.close();
}

/* ── N. Settings ── */
console.log("\nN. Settings");
{
  const { ctx, p } = await fresh();
  await p.goto(B + "/settings/sound/#background-sound", { waitUntil: "load" });
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 10000 }).catch(() => {});
  const opts = await p.$$eval("#pref-bgSound option", (os) => os.map((o) => o.value));
  const groupsN = await p.$$eval("#pref-bgSound optgroup", (gs) => gs.map((g) => g.label));
  chk(BG_SOUNDS.every((s) => opts.includes(s.id)) && opts.length === BG_SOUNDS.length, "the picker lists every sound", `${opts.length} of ${BG_SOUNDS.length}`);
  chk(JSON.stringify(groupsN) === JSON.stringify([...new Set(BG_STATIONS.map((x) => x.group)), "Made in your browser", "Recorded", "Music"]) && BG_STATIONS.every((x) => x.group), "grouped: the stations by kind, made in your browser, recorded, music", groupsN.join(", "));
  const base = await p.evaluate(() => ({ sound: document.getElementById("pref-bgSound").value, vol: document.getElementById("pref-bgVolume").value, first: document.getElementById("pref-bgFirstKey").checked, play: document.getElementById("bg-play").disabled }));
  chk(base.sound === "off" && base.vol === "30" && base.first === false && base.play, "off at first, 30%, the switch off, Play waiting for a choice", JSON.stringify(base));
  await p.selectOption("#pref-bgSound", "m-goldberg-aria").catch(() => p.selectOption("#pref-bgSound", BG_MUSIC[0].id));
  await p.click("#bg-play");
  const s = await until(p, (x) => x.status === "playing");
  const now = await p.evaluate(() => { const n = document.getElementById("bg-now"); return { text: n.textContent, href: (n.querySelector("a") || {}).href || "", hidden: n.hidden }; });
  const row = bgById(s.id);
  chk(s.status === "playing", "Play plays it", s.status);
  chk(!now.hidden && row && now.text.includes(row.name) && now.href === row.credit.url, "what plays is named, with its maker and a link to its source", JSON.stringify(now));
  const label = await p.textContent("#bg-play");
  chk(/Pause/.test(label) && (await p.getAttribute("#bg-play", "aria-pressed")) === "true", "Play becomes Pause", label);
  const changed = await p.evaluate(() => !!document.querySelector('#background-sound [data-changed], #background-sound .is-changed, #background-sound .settings-changed'));
  await p.click("#bg-play");
  await p.selectOption("#pref-bgSound", "off");
  await p.waitForTimeout(300);
  const pr = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.bgSound);
  chk(pr === "off", "choosing Off saves it", pr);
  await ctx.close();
}

/* ── O. the reader ── */
console.log("\nO. the reader");
const POEM = (() => { const d = JSON.parse(readFileSync(join(SITE, "data/poetry.json"), "utf8")); const list = Array.isArray(d) ? d : d.items || d.poems || []; return (list[0] || {}).id; })();
{
  const { ctx, p } = await fresh(DESK, { bgSound: "brown" });
  await p.goto(B + "/read/?poem=" + POEM, { waitUntil: "load" }).catch(() => {});
  await p.waitForSelector(".reader__tools", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(600);
  /* In the site's header, never in the reader's row (the owner's request
     of 22 November 2026: sound only ever in the header). */
  const r = await p.evaluate(() => { const b = document.querySelector(".site-header .reader__bg"); return b ? { shown: !!b.getClientRects().length, name: b.getAttribute("aria-label"), pressed: b.getAttribute("aria-pressed"), inRow: !!document.querySelector(".reader__tools .reader__bg") } : null; });
  chk(r && r.shown && r.name === "Background sound" && r.pressed === "false" && !r.inRow, "the reader has the button in the site's header, not in its own row", JSON.stringify(r));
  const s0 = await STATE(p);
  chk(s0.ctxs === 0, "it plays nothing by itself", s0.ctxs);
  await p.click(".site-header .reader__bg");
  let s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing", "one press plays it", s.status);
  await p.click(".reader__more");
  await p.click(".reader__zen");
  await p.waitForTimeout(400);
  const z = await p.evaluate(() => { const b = document.querySelector(".bg-corner"); return b ? { shown: !!b.getClientRects().length, pressed: b.getAttribute("aria-pressed"), name: b.getAttribute("aria-label") } : null; });
  chk(z && z.shown && z.pressed === "true" && z.name === "Background sound", "in Zen reading the button is in a corner", JSON.stringify(z));
  await p.focus(".bg-corner");
  await p.keyboard.press("Enter");
  s = await until(p, (x) => x.status === "paused");
  chk(s.status === "paused", "and pauses it from the keyboard", s.status);
  await p.keyboard.press("Escape");
  await ctx.close();
  const off = await fresh();
  await off.p.goto(B + "/read/?poem=" + POEM, { waitUntil: "load" }).catch(() => {});
  await off.p.waitForSelector(".reader__tools", { timeout: 15000 }).catch(() => {});
  await off.p.waitForTimeout(400);
  const none = await off.p.evaluate(() => { const b = document.querySelector(".reader__bg"); return b ? !!b.getClientRects().length : false; });
  chk(!none, "with no sound chosen, the reader's bar has no such button");
  await off.ctx.close();
}

/* ── P. phones ── */
console.log("\nP. phones");
for (const w of [390, 320]) {
  const { ctx, p } = await fresh(phone(w));
  await practice(p);
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.bgSound = "brown"; return q; }); });
  await practice(p);
  /* Since release 200 the button is in the bottom corner, above the
     tab bar, whenever a sound is chosen: the test bar has no sound
     button and your picture is the header's one tool. */
  await p.waitForFunction(() => { const f = document.querySelector(".bg-float"); return f && !f.hidden; }, null, { timeout: 8000 }).catch(() => {});
  const m = await p.evaluate(() => {
    const f = document.querySelector(".bg-float");
    const b = f.getBoundingClientRect();
    const tab = document.querySelector(".tab-bar");
    const top = tab && tab.getClientRects().length ? tab.getBoundingClientRect().top : innerHeight;
    return { w: Math.round(b.width), h: Math.round(b.height), right: b.right, bottom: b.bottom, tabTop: top, vw: window.innerWidth, inBar: !!f.closest("#tt-bar, #header-slot"), scroll: document.documentElement.scrollWidth - window.innerWidth, bar: !!document.querySelector("#tt-bar [data-sound-switch], #tt-bar [data-bg-control]") };
  });
  chk(m.w >= 44 && m.h >= 44, `${w} px: the button is at least 44 px`, `${m.w}x${m.h}`);
  chk(m.right <= m.vw && m.bottom <= m.tabTop && !m.inBar && !m.bar && m.scroll <= 0, `${w} px: it sits in the bottom corner above the tab bar, not in the test bar, and nothing runs off the side`, JSON.stringify(m));
  /* Layout shift on the load with the button: none. */
  const cls = await p.evaluate(() => new Promise((r) => { let v = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {} setTimeout(() => r(v), 500); }));
  chk(cls < 0.02, `${w} px: the header does not shift as the page loads with the button`, cls.toFixed(4));
  await p.screenshot({ path: join(process.env.SHOTS || "/tmp", `bg-sound-phone-${w}.png`) }).catch(() => {});
  await ctx.close();
}

/* ── Q. screen readers ── */
console.log("\nQ. screen readers");
{
  const { ctx, p } = await fresh(DESK, { bgSound: "brown" });
  await practice(p);
  await p.waitForFunction(() => { const f = document.querySelector(".bg-float"); return f && !f.hidden; }, null, { timeout: 8000 }).catch(() => {});
  const reached = await p.evaluate(() => { const f = document.querySelector(".bg-float"); f.focus(); return document.activeElement === f && f.tabIndex >= 0 && f.tagName === "BUTTON"; });
  chk(reached, "the button (in the bottom corner since release 200) is a button in the Tab order");
  await p.keyboard.press("Enter");
  const s = await until(p, (x) => x.status === "playing");
  chk(s.status === "playing" && s.btn.pressed === "true", "Enter plays it, and the button says it is pressed", JSON.stringify(s.btn));
  await p.goto(B + "/settings/sound/", { waitUntil: "load" });
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 10000 }).catch(() => {});
  await p.waitForFunction(() => document.getElementById("pref-bgVolume").hasAttribute("aria-valuetext"), null, { timeout: 5000 }).catch(() => {});
  const names = await p.evaluate(() => ["pref-bgSound", "pref-bgVolume", "pref-bgFirstKey", "bg-play"].map((id) => {
    const el = document.getElementById(id);
    const lab = el.labels && el.labels[0] ? el.labels[0].textContent.trim() : "";
    const by = (el.getAttribute("aria-labelledby") || "").split(" ").map((x) => (document.getElementById(x) || {}).textContent || "").join(" ").trim();
    return { id, name: by || lab || el.textContent.trim(), tab: el.tabIndex >= 0 };
  }));
  chk(names.every((n) => n.name && n.tab), "every control in Settings has a name and is in the Tab order", JSON.stringify(names));
  const vt = await p.getAttribute("#pref-bgVolume", "aria-valuetext");
  chk(vt === "30%", "the volume says its value as a percent", vt);
  await ctx.close();
}

/* ── S. from page to page ── */
console.log("\nS. from page to page (Chrome's own autoplay rule)");
{
  /* Chrome's rule on a computer: sound only once the page has had a
     press, or the page before it on this site had one and a link was
     followed. (Chrome may also allow it on a site a person often plays
     sound on; a fresh profile has no such history.) */
  const real = await chromium.launch({ args: ["--autoplay-policy=document-user-activation-required"] });
  const warnings = [];
  /* Each page notes when the last one was left and when its music
     started, from where, and every play() asked for. */
  const WATCH = () => {
    performance.setResourceTimingBufferSize(3000); /* a busy page overflows the default 250 entries, and look() finds the engine in them */
    window.__ctxs = [];
    const AC = window.AudioContext;
    if (AC) window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__ctxs.push(this); } };
    window.__plays = 0;
    window.__playing = null;
    const op = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__plays++; return op.call(this); };
    addEventListener("pagehide", () => { try { sessionStorage.setItem("__left", String(Date.now())); } catch {} });
    const OA = window.Audio;
    window.Audio = class extends OA {
      constructor(...a) {
        super(...a);
        window.__audio = this;
        this.addEventListener("playing", () => {
          if (window.__playing) return;
          let left = 0; try { left = Number(sessionStorage.getItem("__left")) || 0; } catch {}
          window.__playing = { gap: left ? Date.now() - left : null, time: this.currentTime };
        });
      }
    };
  };
  async function freshReal(opts = DESK, prefs = null, init = null) {
    const ctx = await real.newContext({ ...opts, serviceWorkers: "block" });
    await ctx.addInitScript(WATCH);
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
    p.on("console", (m) => { if (/AudioContext was not allowed|play\(\) failed|NotAllowedError/i.test(m.text())) warnings.push(m.text().slice(0, 160)); });
    if (prefs) {
      await p.goto(B + "/privacy/", { waitUntil: "load" });
      await p.evaluate(async (pr) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { Object.assign(q.preferences, pr); return q; }); try { localStorage.setItem("tt:bg", pr.bgSound); } catch {} }, prefs);
    }
    return { ctx, p };
  }
  /* What the page shows and plays. */
  const look = (p) => p.evaluate(async () => {
    const find = (re) => performance.getEntriesByType("resource").map((r) => r.name).find((n) => re.test(n));
    const out = { plays: window.__plays, playing: window.__playing, ctxs: (window.__ctxs || []).length, ctxState: window.__ctxs && window.__ctxs[0] ? window.__ctxs[0].state : null };
    const eng = find(/\/assets\/js\/engine\/bg-sound\.js/);
    if (eng) { const m = await import(eng); const st = m.bgState(); out.status = st.status; out.id = st.id; out.track = st.track ? st.track.id : null; out.place = m.bgPlace(); }
    const el = window.__audio;
    if (el) out.el = { time: el.currentTime, paused: el.paused, volume: el.volume, file: (el.getAttribute("src") || "").split("/").pop() };
    const f = document.querySelector(".bg-float");
    if (f) { const r = f.getBoundingClientRect(); out.float = { shown: !f.hidden && !!f.getClientRects().length, name: f.getAttribute("aria-label"), pressed: f.getAttribute("aria-pressed"), offer: f.hasAttribute("data-bg-offer"), w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight }; }
    const tab = document.querySelector(".tab-bar");
    if (tab && tab.getClientRects().length) out.tabTop = Math.round(tab.getBoundingClientRect().top);
    const b = document.querySelector(".bg-float");
    if (b) out.btn = { pressed: b.getAttribute("aria-pressed"), offer: b.hasAttribute("data-bg-offer") };
    out.media = navigator.mediaSession && navigator.mediaSession.metadata ? navigator.mediaSession.metadata.title : null;
    try { out.rec = JSON.parse(sessionStorage.getItem("tt:bg-resume") || "null"); } catch {}
    return out;
  });
  const waitFor = async (p, fn, ms = 8000) => { const t = Date.now(); let s; while (Date.now() - t < ms) { s = await look(p); if (fn(s)) return s; await p.waitForTimeout(150); } return s; };
  /* A real press on a link the page shows. */
  const follow = async (p, href) => {
    await p.locator(`a[href="${href}"]:visible`).first().click();
    await p.waitForURL((u) => u.pathname === href.split("?")[0], { timeout: 15000 });
    await p.waitForLoadState("load");
  };
  const shots = process.env.SHOTS || "/tmp";
  /* Away from a typing page, by a link, to a page with no sound button.
     The guide's link is in the footer, which a typing page hides until a
     run is over (the owner, 15 November 2026), and Settings opens over
     the page rather than leaving it (panels.js), so the link is
     Lessons, in the header's Learn panel on a computer, or Learn in a
     phone's bar. */
  const away = async (p) => {
    if (await p.locator("#section-button-learn:visible").count()) {
      await p.click("#section-button-learn");
      await follow(p, "/lessons/");
    } else await follow(p, "/menu/learn/");
  };

  /* Music, one piece: from the practice page to the guide, by a link. */
  const tune = BG_MUSIC[0];
  {
    const { ctx, p } = await freshReal(DESK, { bgSound: tune.id });
    await practice(p);
    await p.click(".bg-float");
    let s = await waitFor(p, (x) => x.status === "playing" && x.el && x.el.time > 2.5);
    chk(s.status === "playing" && s.id === tune.id, `${tune.name} plays from a press`, JSON.stringify({ status: s.status, error: s.error }));
    const before = s.el ? s.el.time : 0;
    await away(p);
    s = await waitFor(p, (x) => x.status === "playing" && x.el && Math.abs(x.el.volume - 0.3) < 0.01, 6000);
    chk(s.status === "playing" && s.id === tune.id && s.el && !s.el.paused, "following a link, the music goes on by itself on the next page (Lessons, a page with no sound button)", JSON.stringify({ status: s.status, id: s.id, el: s.el }));
    const at = s.playing ? s.playing.time : -1;
    chk(at >= before - 0.05 && at <= before + 0.75, "from the second it reached", `left near ${before.toFixed(2)} s, went on at ${at.toFixed ? at.toFixed(2) : at} s`);
    chk(s.playing && s.playing.gap !== null && s.playing.gap < 1500, "the change of page is short", s.playing ? `${s.playing.gap} ms from leaving the page to the music playing again` : "no playing event");
    console.log(`        (measured: ${s.playing ? s.playing.gap : "?"} ms of silence between the pages, then a ${0.3} s fade)`);
    chk(s.el && Math.abs(s.el.volume - 0.3) < 0.01, "at its volume", s.el && s.el.volume);
    chk(s.media === tune.name, "the system's media controls know the track", s.media);
    chk(!s.rec, "the tab's note of where it was is used up", JSON.stringify(s.rec));
    const f = s.float || {};
    chk(f.shown && f.name === "Background sound" && f.pressed === "true", "the page shows the sound button in its corner, named, pressed", JSON.stringify(f));
    chk(f.w >= 44 && f.h >= 44 && f.left >= 0 && f.left < 40 && f.bottom <= f.vh && f.bottom > f.vh - 60, "44 px, in the bottom left corner", JSON.stringify(f));
    await p.screenshot({ path: join(shots, "bg-continue-1280.png") }).catch(() => {});
    /* On to a typing page, the home page by the header's logo: since
       release 200 the corner button is its button too, shown pressed. */
    await follow(p, "/");
    await p.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    s = await waitFor(p, (x) => x.status === "playing" && x.btn && x.btn.pressed === "true", 6000);
    chk(s.status === "playing" && s.float && s.float.shown && s.float.pressed === "true", "on to a typing page by a link: it goes on, and the corner button, the page's own since release 200, is pressed", JSON.stringify({ status: s.status, btn: s.btn, float: s.float }));
    /* Back: the page comes back from the back-forward cache and plays,
       or is loaded again with no press and offers it. */
    await p.goBack({ waitUntil: "load" });
    s = await waitFor(p, (x) => x.status === "playing" || (x.float && x.float.offer), 6000);
    chk(s.status === "playing" || (s.float && s.float.shown && s.float.offer), "Back: it plays on, or offers itself in the corner", JSON.stringify({ status: s.status, float: s.float }));
    if (s.status !== "playing") {
      const was = s.rec ? s.rec.time : null;
      await p.mouse.click(640, 300);
      s = await waitFor(p, (x) => x.status === "playing", 6000);
      chk(s.status === "playing" && s.playing && was !== null && Math.abs(s.playing.time - was) < 0.75, "and one click anywhere plays it on from the same second", JSON.stringify({ status: s.status, was, playing: s.playing }));
    }
    /* Paused in the corner: paused on the next page too. */
    await p.click(".bg-float");
    s = await waitFor(p, (x) => x.status === "paused");
    chk(s.status === "paused" && s.float && s.float.shown && s.float.pressed === "false", "the corner button pauses it and stays, to play it again", JSON.stringify({ status: s.status, float: s.float }));
    await follow(p, "/privacy/");
    await p.waitForTimeout(1500);
    s = await look(p);
    chk(!s.plays && !(s.float && s.float.shown) && s.status !== "playing", "paused, it stays paused on the next page, with no corner button", JSON.stringify({ plays: s.plays, float: s.float, status: s.status }));
    await ctx.close();
  }

  /* An address typed: nothing before a press, then the first click
     anywhere, from the same second. */
  {
    const { ctx, p } = await freshReal(DESK, { bgSound: tune.id });
    await practice(p);
    await p.click(".bg-float");
    let s = await waitFor(p, (x) => x.status === "playing" && x.el && x.el.time > 2);
    await p.goto(B + "/guide/", { waitUntil: "load" });
    await p.waitForTimeout(1500);
    s = await look(p);
    chk(s.status !== "playing" && !(s.el && !s.el.paused), "an address typed: the music waits for a press", JSON.stringify({ status: s.status, el: s.el }));
    chk(s.float && s.float.shown && s.float.offer && s.float.pressed === "false", "the corner button offers it", JSON.stringify(s.float));
    const tip = await p.getAttribute(".bg-float", "data-tip");
    chk(new RegExp(`${tune.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} was playing\\. Press to play it again\\.`).test(tip || ""), "and says so", tip);
    const was = s.rec ? s.rec.time : null;
    /* A spot that is no link or control (the guide's front page lists links where a fixed point once fell). */
    const bare = await p.evaluate(() => {
      for (let y = 140; y < innerHeight - 20; y += 20) for (let x = 40; x < innerWidth - 40; x += 40) {
        const e = document.elementFromPoint(x, y);
        if (e && !e.closest("a, button, input, select, textarea, summary, label, [tabindex], [role=button], [role=link]")) return { x, y };
      }
      return { x: 5, y: 5 };
    });
    await p.mouse.click(bare.x, bare.y);
    s = await waitFor(p, (x) => x.status === "playing" && x.playing, 6000);
    chk(s.status === "playing" && s.playing && was !== null && Math.abs(s.playing.time - was) < 0.75, "the first click anywhere plays it on from the same second", JSON.stringify({ was, playing: s.playing, status: s.status }));
    await ctx.close();
  }

  /* All music, shuffled: the next page keeps the order. */
  {
    const { ctx, p } = await freshReal(DESK, { bgSound: "music" });
    await practice(p);
    await p.click(".bg-float");
    let s = await waitFor(p, (x) => x.status === "playing" && x.place && x.place.order);
    const order = s.place && s.place.order;
    await away(p);
    s = await waitFor(p, (x) => x.status === "playing", 6000);
    chk(s.status === "playing" && order && s.track === order[0], "shuffled music goes on with the same track", `${order && order[0]} -> ${s.track}`);
    await p.evaluate(async () => { const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/bg-sound\.js/.test(n))); m.bgNext(); });
    s = await waitFor(p, (x) => x.track && order && x.track !== order[0], 6000);
    chk(order && s.track === order[1], "and its next track is the one that was next", `${order && order[1]} -> ${s.track}`);
    await ctx.close();
  }

  /* Brown noise, made in the browser, by a link. */
  {
    const { ctx, p } = await freshReal(DESK, { bgSound: "brown" });
    await practice(p);
    await p.click(".bg-float");
    await waitFor(p, (x) => x.status === "playing");
    await away(p);
    const s = await waitFor(p, (x) => x.status === "playing", 8000);
    chk(s.status === "playing" && s.id === "brown" && s.ctxs === 1 && s.ctxState === "running", "Brown noise goes on by a link too, in one running AudioContext", JSON.stringify({ status: s.status, ctxs: s.ctxs, ctx: s.ctxState }));
    await ctx.close();
  }

  /* A browser that says it allows no sound before a press (Firefox):
     nothing is tried, and the first key plays it. */
  {
    const { ctx, p } = await freshReal(DESK, { bgSound: tune.id }, () => { navigator.getAutoplayPolicy = () => "allowed-muted"; });
    await practice(p);
    await p.click(".bg-float");
    await waitFor(p, (x) => x.status === "playing");
    await away(p);
    await p.waitForTimeout(1500);
    let s = await look(p);
    chk(!s.plays && s.status !== "playing" && s.float && s.float.offer, "where the browser says no sound before a press, nothing is tried; the corner button offers it", JSON.stringify({ plays: s.plays, status: s.status, float: s.float }));
    await p.keyboard.press("j");
    s = await waitFor(p, (x) => x.status === "playing", 6000);
    chk(s.status === "playing", "and the first key plays it", s.status);
    await ctx.close();
  }

  /* Left long ago (a tab restored the next day): offered, not played. */
  {
    const { ctx, p } = await freshReal(DESK, { bgSound: tune.id });
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate((f) => sessionStorage.setItem("tt:bg-resume", JSON.stringify({ id: f.id, track: f.id, file: f.file, time: 12, vol: 0.3, at: Date.now() - 31 * 60 * 1000 })), tune);
    await p.mouse.click(5, 5);
    /* The footer's What's new, since the Guide left the footer (the owner,
       22 November 2026). */
    await follow(p, "/changelog/");
    await p.waitForTimeout(1500);
    const s = await look(p);
    chk(!s.plays && s.status !== "playing" && s.float && s.float.offer, "a page left over half an hour before only offers the sound", JSON.stringify({ plays: s.plays, status: s.status, float: s.float }));
    await ctx.close();
  }

  /* A phone: the corner button sits above the tab bar. */
  {
    const { ctx, p } = await freshReal(phone(390), { bgSound: tune.id });
    await practice(p);
    await p.click(".bg-float");
    await waitFor(p, (x) => x.status === "playing");
    await away(p);
    const s = await waitFor(p, (x) => x.status === "playing" && x.float && x.float.shown, 6000);
    const f = s.float || {};
    chk(s.status === "playing" && f.shown && f.w >= 44 && (s.tabTop === undefined || f.bottom <= s.tabTop) && f.left >= 0, "390 px: it goes on, the corner button 44 px and above the tab bar", JSON.stringify({ status: s.status, f, tabTop: s.tabTop }));
    await p.screenshot({ path: join(shots, "bg-continue-390.png") }).catch(() => {});
    await ctx.close();
  }

  chk(warnings.length === 0, "no autoplay warning in the console on any of these pages", warnings.slice(0, 3).join(" | "));
  await real.close();
}

/* ── R. offline ── */
console.log("\nR. offline");
{
  const ctx = await browser.newContext(DESK);
  await ctx.addInitScript(SPY);
  await ctx.addInitScript(() => performance.setResourceTimingBufferSize(3000)); /* a busy page overflows the default 250 entries, and STATE finds the engine in them */
  const p = await ctx.newPage();
  await p.goto(B + "/", { waitUntil: "load" });
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p.reload({ waitUntil: "load" });
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.bgSound = "brown"; return q; }); });
  await practice(p);
  await p.waitForTimeout(2500); /* the idle load of the player and its builder */
  /* A recording played once online: the browser's own cache keeps it,
     the worker does not. */
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.bgSound = "rec-rain"; return q; }); });
  await practice(p);
  await p.click(".bg-float");
  await until(p, (x) => x.status === "playing");
  const stored = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/\/assets\/audio\//.test(r.url)) out.push(r.url); return out; });
  chk(stored.length === 0, "the service worker never stores a recording", stored.join(", "));
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.bgSound = "brown"; return q; }); });
  await practice(p);
  await p.waitForTimeout(2500);
  await new Promise((r) => setTimeout(r, 1500));
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  await p.reload({ waitUntil: "load" }).catch(() => {});
  await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(800);
  await p.click(".bg-float").catch(() => {});
  const s = await until(p, (x) => x.status === "playing" || x.status === "failed", 12000);
  chk(s.status === "playing" && s.id === "brown", "with the server gone, a page opened before plays Brown noise", JSON.stringify({ status: s.status, error: s.error }));
  await ctx.close();
}

await browser.close();
try { server.close(); } catch {}
chk(errors.length === 0, "no page error anywhere", errors.slice(0, 5).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
