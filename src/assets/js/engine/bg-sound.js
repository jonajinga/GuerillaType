/* The background sound player (notes/reading-features-plan.md, part C;
   the owner's answers of 7 November 2026).

   One sound at a time, with its own volume, separate from the key
   sounds. Nothing starts by itself: bgPlay() is called from a press of
   play, or from the first key of a run when the person turned on "Start
   with my first key" (bg-sound-ui.js). It is called inside that press,
   so the browser lets the sound start.

   Three players:
   - noise (white, pink, brown, rain, fan, waves): a buffer built in a
     worker (bg-noise-worker.js) on the first play, looped by Web Audio,
     which joins its end to its start sample for sample. Nothing is
     downloaded, so it works offline.
   - loop (recorded ambience): the file is fetched once, decoded and
     looped by Web Audio between two points, the start of the sound and
     `seconds` after it. The file holds the sound's first second again
     after its end (scripts/make-bg-audio.mjs), and the start is moved by
     the encoder's priming when a browser's decoder leaves it in, so the
     loop never meets a decoder's padding. Freed when stopped.
   - music: an <audio> element, made on the first play with
     preload="none", so the browser streams the track in parts as it
     plays and fetches nothing for a track nobody plays. "All music,
     shuffled" goes on to the next track in a shuffled order when one
     ends; one track chosen alone repeats. The track and artist go to
     the system's media controls (Media Session).

   - station: music that keeps to the clock (engine/bg-running.js). It
     joins the piece that is on at the second it has reached, goes on to
     the next when it ends, and after a pause joins what is on then. The
     device's clock is held to the site's own (clockSkew).

   Stop after: bgStopAt() sets the moment every sound stops, with a fade
   over the last STOP_FADE seconds. The moment goes from page to page in
   bgPlace().

   The key sounds and the background share one AudioContext
   (engine/audio-context.js), each through its own gain. When nothing
   plays and the key sounds are off, the context is suspended so the
   audio hardware can rest.

   Leaving the page stops the sound, since the browser throws the page
   away. bgPlace() says where it was (the track, the second, the shuffled
   order still to come), and the next page goes on from there with a
   short fade where the browser lets it (bg-sound-ui.js, continueBg). A
   tab in the background keeps playing: the person chose it. No analytics
   event is sent, ever (question 37). */
import { liveContext, existingContext, bgOutput, keySoundsOn, setBackgroundOn } from "./audio-context.js";
import { bgById, BG_MUSIC, BG_DEFAULT_VOLUME, bgName, bgBy } from "./bg-catalog.js";
import { bgOnAir, bgPiece } from "./bg-running.js";
export { bgPiece };
import { dataBase, dataUrl } from "./data-url.js";

const FADE_IN = 1.0;
/* Going on from the last page: short, so the change of page is barely
   heard. */
export const FADE_ON = 0.3;
const FADE_OUT = 0.5;
/* The encoder's priming, in samples, when a decoder keeps it
   (ffmpeg's AAC encoder, 1024 samples). */
const PRIMING = 1024;

let volume = BG_DEFAULT_VOLUME;
let dim = 1;                // 1, or less while Stop after fades the sound
const loud = () => volume * dim;
let player = null;          // the sound in use: { id, kind, row, stop(), ... }
let status = "stopped";     // stopped | loading | playing | paused | failed
let error = "";
let ticket = 0;             // so a slow load that was overtaken does not start
const listeners = new Set();

function emit() {
  const s = bgState();
  setBackgroundOn(status === "playing" || status === "loading");
  for (const fn of listeners) { try { fn(s); } catch (e) { console.warn("[background sound]", e); } }
}
export function onBgChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function bgState() {
  const music = !!player && (player.kind === "music" || player.kind === "station");
  const track = music ? player.track() : null;
  const station = !!player && player.kind === "station";
  return { next: station ? player.coming() : null, missing: station && player.missing(), id: player ? player.id : null, kind: player ? player.kind : null, status, error, track, volume };
}

/* ── noise ── */
const noiseBuffers = new Map();   // "<id>@<rate>" -> AudioBuffer; the last one only
let worker = null;
function buildInWorker(id, sr) {
  return new Promise((resolve, reject) => {
    try {
      /* With this module's own ?v=, so the worker is of the same build. */
      if (!worker) worker = new Worker(new URL("./bg-noise-worker.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" });
    } catch (e) { reject(e); return; }
    const onMsg = (e) => {
      if (!e.data || e.data.id !== id) return;
      worker.removeEventListener("message", onMsg);
      worker.removeEventListener("error", onErr);
      if (e.data.error) reject(new Error(e.data.error)); else resolve(e.data.channels);
    };
    const onErr = (e) => { worker.removeEventListener("message", onMsg); worker.removeEventListener("error", onErr); try { worker.terminate(); } catch {} worker = null; reject(e.error || new Error("The worker stopped.")); };
    worker.addEventListener("message", onMsg);
    worker.addEventListener("error", onErr);
    worker.postMessage({ id, sr });
  });
}
async function noiseBuffer(c, id) {
  const key = `${id}@${c.sampleRate}`;
  if (noiseBuffers.has(key)) return noiseBuffers.get(key);
  let chs;
  try {
    chs = await buildInWorker(id, c.sampleRate);
  } catch {
    /* No module worker in this browser: build it here, once. */
    const { buildNoise } = await import("./bg-noise.js");
    chs = buildNoise(id, c.sampleRate);
  }
  const buf = c.createBuffer(2, chs[0].length, c.sampleRate);
  buf.copyToChannel(chs[0], 0);
  buf.copyToChannel(chs[1], 1);
  noiseBuffers.clear();
  noiseBuffers.set(key, buf);
  return buf;
}

/* ── a decoded loop ── */
function decode(c, data) {
  return new Promise((resolve, reject) => {
    const p = c.decodeAudioData(data, resolve, reject);
    if (p && typeof p.then === "function") p.then(resolve, reject);
  });
}
async function loopBuffer(c, row) {
  const res = await fetch(row.file);
  if (!res.ok) throw new Error(`The file answered ${res.status}.`);
  return decode(c, await res.arrayBuffer());
}
/* Where the loop starts and ends in the decoded buffer. The file is the
   sound and then its first second again; anything longer than that is
   the encoder's priming at the front, which some decoders keep. */
export function loopPoints(duration, row) {
  const pad = Math.min(row.seconds, 1);
  const extra = duration - (row.seconds + pad);
  const start = extra > 0.01 ? PRIMING / (row.rate || 48000) : 0;
  return { start, end: Math.min(duration, start + row.seconds) };
}

/* A Web Audio player: a looping buffer through a fade into the
   background's gain, from `offset` seconds into the loop (where the last
   page left it). */
function bufferPlayer(c, buf, points, { offset = 0, fadeIn = FADE_IN } = {}) {
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  if (points) { src.loopStart = points.start; src.loopEnd = points.end; }
  const base = points ? points.start : 0;
  const span = Math.max(0.001, (points ? points.end : buf.duration) - base);
  const off = Number.isFinite(offset) && offset > 0 ? offset % span : 0;
  const fade = c.createGain();
  const now = c.currentTime;
  fade.gain.setValueAtTime(0.0001, now);
  fade.gain.exponentialRampToValueAtTime(1, now + fadeIn);
  src.connect(fade);
  fade.connect(bgOutput(c));
  src.start(now, base + off);
  return {
    /* Where in the loop it is now. */
    time: () => (off + Math.max(0, c.currentTime - now)) % span,
    stop(quick) {
      const t = c.currentTime;
      try {
        fade.gain.cancelScheduledValues(t);
        fade.gain.setValueAtTime(Math.max(0.0001, fade.gain.value), t);
        fade.gain.exponentialRampToValueAtTime(0.0001, t + (quick ? 0.03 : FADE_OUT));
        src.stop(t + (quick ? 0.05 : FADE_OUT + 0.05));
      } catch {}
      setTimeout(() => { try { src.disconnect(); fade.disconnect(); } catch {} }, (quick ? 80 : FADE_OUT * 1000 + 100));
    },
  };
}

function setBusVolume(c) {
  const g = bgOutput(c).gain;
  const t = c.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(loud(), t, 0.03);
}

/* Rest the audio hardware once nothing plays, unless the key sounds
   are on (they would wait for it to wake on each key). */
function restSoon() {
  setTimeout(() => {
    const c = existingContext();
    if (!c || status === "playing" || status === "loading" || keySoundsOn()) return;
    if (c.state === "running") { try { const p = c.suspend(); if (p && p.catch) p.catch(() => {}); } catch {} }
  }, (FADE_OUT + 0.3) * 1000);
}

/* ── music ── */
let audioEl = null;
/* The music the page's head started, going on from the last page
   (layouts/base.njk): taken over when it is the file wanted, stopped
   otherwise. */
const nameOf = (f) => String(f || "").split("/").pop();
function takeEarly(file) {
  const early = typeof window !== "undefined" ? window.__gtBgEarly : null;
  if (!early) return null;
  window.__gtBgEarly = null;
  try { early.stop(); } catch {}
  if (!audioEl && file && nameOf(early.file) === nameOf(file) && early.el) { loaded = nameOf(file); return early.el; }
  try { early.el.pause(); } catch {}
  return null;
}
function media(file) {
  const early = takeEarly(file);
  if (early) audioEl = early;
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = "none";
    audioEl.setAttribute("data-bg-sound", "");
  }
  return audioEl;
}
/* ── where a recording comes from ── */
/* The site's own music plays from the data host where a build names one.
   Cloudflare Pages answers a request for part of a file with the whole
   of it, and a browser then cannot start in the middle (seen live on
   December 24, 2026); the data host answers with the part. Its names are
   the site's own, under /audio/. If the host does not answer, this page
   goes back to the site's own copy. */
let hostGone = false;
const own = (t) => !t.hosted;
const addressOf = (t) => (own(t) && !hostGone && dataBase().origin ? dataUrl(`/audio/${nameOf(t.file)}`) : t.file);
function ownCopy(t) {
  if (!own(t) || hostGone || !dataBase().origin) return false;
  hostGone = true;
  return true;
}
/* The name of the file the element holds, by whatever address. */
let loaded = "";
function use(el, t) {
  if (loaded === nameOf(t.file) && el.src && !el.error) return;
  loaded = nameOf(t.file);
  el.src = addressOf(t);
}
/* One whole file, kept while it plays. */
let whole = null;
async function wholeOf(t) {
  const name = nameOf(t.file);
  if (whole && whole.name === name) return whole.url;
  const r = await fetch(addressOf(t));
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const url = URL.createObjectURL(await r.blob());
  if (whole) URL.revokeObjectURL(whole.url);
  whole = { name, url };
  return url;
}
/* Takes the element to the second `to()` names. Where only the whole
   file comes, the element cannot go there: the file is fetched, in
   silence, and played from that second once it is here. If it cannot be
   fetched, the piece plays from its start. Resolves when it is settled.
   `soft`: it is playing already, and is moved only if it must be. */
let puts = 0;
function put(el, t, to, still, soft = false) {
  const mine = ++puts, ok = () => mine === puts && still();
  const jump = () => { const s = to(); if (Math.abs((el.currentTime || 0) - s) > 0.35) { try { el.currentTime = s; } catch {} } };
  const reach = () => { const n = el.seekable.length; return n ? el.seekable.end(n - 1) : 0; };
  el.muted = false;
  return new Promise((done) => {
    const set = async () => {
      if (!ok()) { done(); return; }
      if (to() < 2 || reach() >= to() - 0.5) { if (!soft) jump(); done(); return; }
      el.muted = true;
      try {
        const url = await wholeOf(t);
        if (!ok()) return;
        const go = !el.paused;
        el.src = url;
        await new Promise((r, no) => { el.addEventListener("loadedmetadata", r, { once: true }); el.addEventListener("error", no, { once: true }); });
        if (!ok()) return;
        jump();
        if (go) await el.play();
      } catch { /* from its start, then */ } finally {
        if (mine === puts) el.muted = false;
        done();
      }
    };
    if (el.readyState < 1) el.addEventListener("loadedmetadata", set, { once: true }); else set();
  });
}
/* Plays, and answers once it plays from where it should. A file the data
   host did not give is asked of the site itself: `again` takes it up. */
async function start(el, piece, wanted, again, placed) {
  try { await el.play(); } catch (e) {
    if (!wanted() || e.name === "NotAllowedError") throw e;
    if (el.error) { if (!ownCopy(piece())) throw e; again(); }
    await el.play().catch((x) => { if (!el.muted) throw x; });
  }
  await placed();
  if (wanted() && el.paused) await el.play();
}
function shuffled(list, firstId) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (firstId) { const k = a.findIndex((t) => t.id === firstId); if (k > 0) a.unshift(...a.splice(k, 1)); }
  return a;
}
let fadeTimer = 0;
function fadeElement(el, to, secs, done) {
  clearInterval(fadeTimer);
  const from = el.volume, steps = Math.max(1, Math.round(secs * 25));
  let n = 0;
  fadeTimer = setInterval(() => {
    n++;
    try { el.volume = Math.max(0, Math.min(1, from + ((to - from) * n) / steps)); } catch {}
    if (n >= steps) { clearInterval(fadeTimer); if (done) done(); }
  }, 40);
}
function setMediaSession(track, album = "GuerillaType") {
  const ms = typeof navigator !== "undefined" ? navigator.mediaSession : null;
  if (!ms || typeof window.MediaMetadata !== "function") return;
  try {
    ms.metadata = track ? new window.MediaMetadata({
      title: track.name, artist: bgBy(track), album,
      artwork: [{ src: "/assets/img/gt-apple-touch-180.png", sizes: "180x180", type: "image/png" }],
    }) : null;
  } catch {}
}
/* ── the clock ── */
/* How far the device's clock is from the site's, in seconds, read from
   the date the site puts on an answer, once a page, when a station first
   plays. Under two seconds it is left alone: the date has no parts of a
   second. */
let skew = 0, clockAsked = null;
const clockNow = () => Date.now() / 1000 + skew;
function clockSkew() {
  if (clockAsked) return clockAsked;
  const t0 = Date.now();
  clockAsked = fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => {
    const t1 = Date.now(), said = Date.parse(r.headers.get("date") || "");
    if (!r.ok || !Number.isFinite(said) || t1 - t0 > 4000) return false;
    const off = (said + 500 - (t0 + t1) / 2) / 1000;
    if (Math.abs(off - skew) < 2) return false;
    skew = Math.abs(off) < 2 ? 0 : off;
    return true;
  }).catch(() => false);
  return clockAsked;
}

function stationPlayer(row, { startSkew } = {}) {
  if (Number.isFinite(startSkew)) skew = startSkew;
  let now = bgOnAir(row, clockNow());
  const early = window.__gtBgEarly;
  const wasEarly = !!early && nameOf(early.file) === nameOf(now.piece.file) && !early.el.paused;
  const el = media(now.piece.file);
  let going = wasEarly, wanted = false, missing = false, again = 0, placed = null;
  const ms = typeof navigator !== "undefined" ? navigator.mediaSession : null;
  const settle = (piece, at, soft) => {
    placed = put(el, piece, () => { const a = bgOnAir(row, clockNow()); return a.piece === piece ? a.at : at; }, () => now.piece === piece, soft);
  };
  /* Joins what is on, at the second it has reached. */
  const tune = () => {
    now = bgOnAir(row, clockNow());
    /* At the last breath of a piece, the next one from its start. */
    let { piece, at } = now;
    if (now.left < 0.6) { now = bgOnAir(row, clockNow() + now.left + 0.05); ({ piece, at } = now); }
    el.loop = false;
    use(el, piece);
    settle(piece, at);
    setMediaSession(piece, row.name);
  };
  const onEnded = () => {
    if (!wanted) return;
    /* A file shorter than its row says: silence until the next piece, and
       never the same end again and again. */
    if (el.ended) { const a = bgOnAir(row, clockNow()); if (a.piece === now.piece && a.left > 3) { missing = true; emit(); return; } }
    tune();
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    emit();
  };
  el.addEventListener("ended", onEnded);
  /* A file that does not come: asked for once more, and then the station
     is silent until its next piece is on, and says so where it says what
     plays. The watch below brings that piece in, and also one that hangs
     without an error. */
  const onError = () => {
    if (!wanted || !el.error) return;
    if (ownCopy(now.piece)) { onEnded(); return; }
    const first = !missing;
    missing = true;
    emit();
    clearTimeout(again);
    if (first) again = setTimeout(() => { if (wanted && missing) onEnded(); }, 4000);
  };
  const onPlaying = () => { if (missing) { missing = false; emit(); } };
  el.addEventListener("error", onError);
  el.addEventListener("playing", onPlaying);
  const watch = setInterval(() => {
    if (!wanted) return;
    const a = bgOnAir(row, clockNow());
    if (a.piece !== now.piece && a.at > 6) { missing = false; tune(); const p = el.play(); if (p && p.catch) p.catch(() => {}); emit(); }
  }, 5000);
  const handlers = { play: () => bgResume(), pause: () => bgPause() };
  if (ms) for (const [k, fn] of Object.entries(handlers)) { try { ms.setActionHandler(k, fn); } catch {} }
  const playing = (on) => { if (ms) { try { ms.playbackState = on ? "playing" : "paused"; } catch {} } };
  return {
    id: row.id, kind: "station", row,
    track: () => now.piece,
    coming: () => now.next,
    missing: () => missing,
    time: () => el.currentTime || 0,
    order: () => null,
    async play(fadeIn = FADE_IN) {
      wanted = true;
      if (going) { settle(now.piece, now.at, true); setMediaSession(now.piece, row.name); } else { tune(); el.volume = 0; }
      going = false;
      await start(el, () => now.piece, () => wanted, tune, () => placed);
      playing(true);
      fadeElement(el, loud(), fadeIn);
      clockSkew().then((moved) => { if (moved && wanted) { tune(); const p = el.play(); if (p && p.catch) p.catch(() => {}); emit(); } });
    },
    setVolume() { clearInterval(fadeTimer); try { el.volume = loud(); } catch {} },
    pause(quick) {
      wanted = false;
      playing(false);
      if (quick) { clearInterval(fadeTimer); el.pause(); return; }
      fadeElement(el, 0, FADE_OUT, () => el.pause());
    },
    stop(quick) {
      this.pause(quick);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("error", onError);
      el.removeEventListener("playing", onPlaying);
      clearInterval(watch);
      clearTimeout(again);
      if (ms) { for (const k of Object.keys(handlers)) { try { ms.setActionHandler(k, null); } catch {} } try { ms.playbackState = "none"; } catch {} }
      setMediaSession(null);
    },
  };
}

/* ── Stop after ── */
const STOP_FADE = 20;
let stopAt = 0, stopTimer = 0;
const stopHeard = new Set();
export function onBgTimeUp(fn) { stopHeard.add(fn); return () => stopHeard.delete(fn); }
function setDim(v) {
  if (v === dim) return;
  dim = v;
  const c = existingContext();
  if (c) setBusVolume(c);
  if (player && player.setVolume && status === "playing") player.setVolume();
}
/* The time is read from the clock at each beat, so a beat that a hidden
   tab holds back makes the stop late by that much and no more. */
function stopBeat() {
  if (!stopAt) return;
  const left = (stopAt - Date.now()) / 1000;
  if (left <= 0) {
    bgStopAt(0);
    if (status === "playing" || status === "loading") { bgPause({ quick: true }); for (const fn of stopHeard) { try { fn(); } catch {} } }
    return;
  }
  setDim(left < STOP_FADE ? Math.max(0.02, (left / STOP_FADE) ** 2) : 1);
}
/* The moment to stop, in milliseconds since 1970, or 0 for none. */
export function bgStopAt(at) {
  stopAt = Number(at) > 0 ? Number(at) : 0;
  clearInterval(stopTimer);
  if (stopAt) stopTimer = setInterval(stopBeat, 500); else setDim(1);
  return stopAt;
}

/* The shuffled order the last page left, the track it played first: the
   tracks still to come are heard before any comes round again. */
function keptOrder(ids, firstId) {
  if (!Array.isArray(ids)) return null;
  const rows = ids.map((x) => BG_MUSIC.find((t) => t.id === x)).filter(Boolean);
  if (!rows.length || (firstId && rows[0].id !== firstId)) return null;
  return rows;
}
function musicPlayer(id, { startTrack, startTime, startOrder } = {}) {
  const one = id !== "music";
  let order = one ? [bgById(id)] : keptOrder(startOrder, startTrack) || shuffled(BG_MUSIC, startTrack);
  let at = 0;
  const before = audioEl;
  const el = media(order[0].file);
  /* Already playing from the head: no seek back, no fade from silence. */
  let early = el !== before && !el.paused;
  const ms = typeof navigator !== "undefined" ? navigator.mediaSession : null;
  /* The lock screen's and the notification's progress bar. */
  const position = () => {
    try {
      if (ms && ms.setPositionState && Number.isFinite(el.duration) && el.duration > 0) {
        ms.setPositionState({ duration: el.duration, playbackRate: el.playbackRate || 1, position: Math.min(el.currentTime || 0, el.duration) });
      }
    } catch {}
  };
  let placed = null, wanted = false;
  const load = (t, time) => {
    el.loop = one;
    use(el, t);
    placed = null;
    if (time > 0) {
      /* Before the file's length is known this is where it will start,
         in the browsers that keep it; put() sees to the others. */
      if (!early) { try { el.currentTime = time; } catch {} }
      placed = put(el, t, () => Math.max(time, early ? el.currentTime || 0 : 0), () => order[at] === t, early);
    }
    setMediaSession(t);
  };
  load(order[0], startTime);
  const onEnded = () => { if (!one) next(); };
  const onError = () => {
    if (!wanted || !el.error || !ownCopy(order[at])) return;
    load(order[at], 0);
    const p = el.play(); if (p && p.catch) p.catch(() => {});
  };
  el.addEventListener("error", onError);
  const next = () => {
    at = (at + 1) % order.length;
    if (at === 0 && order.length > 1) order = shuffled(BG_MUSIC);
    load(order[at], 0);
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    emit();
  };
  el.addEventListener("ended", onEnded);
  for (const ev of ["loadedmetadata", "seeked", "play"]) el.addEventListener(ev, position);
  const handlers = {
    play: () => bgResume(),
    pause: () => bgPause(),
    nexttrack: one ? null : () => bgNext(),
    seekto: (d) => { if (d && Number.isFinite(d.seekTime)) { try { el.currentTime = d.seekTime; } catch {} position(); } },
  };
  if (ms) for (const [k, fn] of Object.entries(handlers)) { try { ms.setActionHandler(k, fn); } catch {} }
  const playing = (on) => { if (ms) { try { ms.playbackState = on ? "playing" : "paused"; } catch {} } };
  return {
    id, kind: "music", row: bgById(id),
    track: () => order[at],
    time: () => el.currentTime || 0,
    /* The track playing and the ones still to come, for the next page. */
    order: () => (one ? null : order.slice(at).map((t) => t.id)),
    next,
    async play(fadeIn = FADE_IN) {
      wanted = true;
      const go = () => start(el, () => order[at], () => wanted, () => load(order[at], at ? 0 : startTime), () => placed);
      if (early) {
        early = false;
        await go();
        playing(true);
        position();
        fadeElement(el, loud(), Math.max(0.05, fadeIn * (1 - Math.min(1, (el.volume || 0) / (volume || 1)))));
        return;
      }
      el.volume = 0;
      await go();
      playing(true);
      fadeElement(el, loud(), fadeIn);
    },
    setVolume() { clearInterval(fadeTimer); try { el.volume = loud(); } catch {} },
    pause(quick) {
      wanted = false;
      playing(false);
      if (quick) { clearInterval(fadeTimer); el.pause(); return; }
      fadeElement(el, 0, FADE_OUT, () => el.pause());
    },
    stop(quick) {
      this.pause(quick);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("error", onError);
      for (const ev of ["loadedmetadata", "seeked", "play"]) el.removeEventListener(ev, position);
      if (ms) { for (const k of Object.keys(handlers)) { try { ms.setActionHandler(k, null); } catch {} } try { ms.playbackState = "none"; } catch {} }
      setMediaSession(null);
    },
  };
}

/* ── the one public way in ── */

/* Play a sound: from a press, the first key, or going on from the last
   page. `from` is where the last page left it: { time } in a loop or a
   noise, and for music { track, time, order }. `fadeIn` is the fade's
   length in seconds. With `quiet`, a browser that wants a press first is
   not a failure: nothing is said, the status is stopped, and the answer
   carries blocked: true, so the page can wait for a press. Resolves once
   it plays or fails; never rejects. */
export async function bgPlay(id, { from, fadeIn = FADE_IN, quiet = false } = {}) {
  const row = bgById(id);
  if (!row || row.kind === "off") { bgStop(); return bgState(); }
  /* The same sound, paused: go on from where it was. */
  if (player && player.id === id && status === "paused") return bgResume();
  if (player && player.id === id && (status === "playing" || status === "loading")) return bgState();
  const mine = ++ticket;
  if (player) { player.stop(false); player = null; }
  error = "";
  status = "loading";
  emit();
  try {
    if (row.kind === "station") {
      const p = stationPlayer(row, { startSkew: from && from.skew });
      player = p;
      await p.play(fadeIn);
      if (mine !== ticket) return bgState();
    } else if (row.kind === "shuffle" || row.kind === "music") {
      const p = musicPlayer(id, { startTrack: from && from.track, startTime: from && from.time, startOrder: from && from.order });
      player = p;
      await p.play(fadeIn);
      if (mine !== ticket) return bgState();
    } else {
      /* Inside the press: the context is made or woken now. */
      const c = liveContext();
      if (!c) throw new Error("This browser cannot play sound here.");
      setBusVolume(c);
      const buf = row.kind === "noise" ? await noiseBuffer(c, id) : await loopBuffer(c, row);
      if (mine !== ticket) return bgState();
      if (c.state === "suspended") { try { await c.resume(); } catch {} }
      const points = row.kind === "loop" ? loopPoints(buf.duration, row) : null;
      const bp = bufferPlayer(c, buf, points, { offset: from && from.time, fadeIn });
      player = { id, kind: row.kind, row, track: () => null, time: bp.time, stop: (q) => bp.stop(q), buffer: buf };
    }
    status = "playing";
  } catch (e) {
    if (mine !== ticket) return bgState();
    if (player && player.stop) { try { player.stop(true); } catch {} }
    player = null;
    if (quiet && e && e.name === "NotAllowedError") {
      status = "stopped";
      error = "";
      emit();
      return { ...bgState(), blocked: true };
    }
    status = "failed";
    error = e && e.name === "NotAllowedError"
      ? "The browser kept the sound from starting. Press play again."
      : row.kind === "noise"
        ? "The sound could not be made in this browser."
        : `${bgName(row)} could not be loaded. Check your connection, then press play again.`;
  }
  emit();
  return bgState();
}

/* Pause, with a short fade. Music keeps its place; a buffer is let go
   (a noise's stays ready, a loop's is fetched again from the browser's
   cache). */
export function bgPause({ quick = false } = {}) {
  ticket++;
  if (!player) { if (status !== "stopped") { status = "stopped"; emit(); } return bgState(); }
  if (player.kind === "music" || player.kind === "station") {
    player.pause(quick);
    status = "paused";
  } else {
    player.stop(quick);
    const id = player.id;
    player = { id, kind: player.kind, row: player.row, track: () => null, stop: () => {} };
    status = "paused";
  }
  restSoon();
  emit();
  return bgState();
}

export async function bgResume() {
  if (!player) return bgState();
  if (status === "playing") return bgState();
  if (player.kind === "music" || player.kind === "station") {
    const mine = ++ticket;
    status = "loading"; emit();
    try {
      await player.play();
      if (mine !== ticket) return bgState();
      status = "playing";
    } catch (e) {
      if (mine !== ticket) return bgState();
      status = "failed";
      error = "The browser kept the sound from starting. Press play again.";
    }
    emit();
    return bgState();
  }
  const id = player.id;
  player = null;
  return bgPlay(id);
}

/* Stop for good: the choice was turned off, or the page is going. */
export function bgStop({ quick = false } = {}) {
  ticket++;
  if (player) { try { player.stop(quick); } catch {} }
  player = null;
  if (status !== "stopped") { status = "stopped"; error = ""; emit(); }
  noiseBuffers.clear();
  restSoon();
  return bgState();
}

export function bgNext() {
  if (player && player.kind === "music" && player.next && status === "playing") player.next();
  return bgState();
}

/* Where the sound is, so the next page can go on from there: the second
   (to the millisecond), and for music the track and the shuffled order
   still to come. */
export function bgPlace() {
  if (!player || !player.time) return null;
  const time = Math.round((player.time() || 0) * 1000) / 1000;
  const stop = stopAt ? { stopAt } : {};
  /* A station's next page works out its own second, the skew with it. */
  if (player.kind === "station") { const t = player.track(); return { track: t.id, file: addressOf(t), time, live: t.seconds, skew, ...stop }; }
  if (player.kind !== "music") return { time, ...stop };
  const t = player.track();
  if (!t) return null;
  const order = player.order ? player.order() : null;
  return { track: t.id, file: addressOf(t), time, ...(order ? { order } : {}), ...stop };
}

export function bgSetVolume(v) {
  const n = Number(v);
  volume = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : BG_DEFAULT_VOLUME;
  const c = existingContext();
  if (c) setBusVolume(c);
  if (player && player.setVolume && status === "playing") player.setVolume();
  emit();
}

/* A suspended or interrupted context (a phone call, the screen locked,
   another app) while a sound made with Web Audio plays: the button shows
   it paused, and one press plays it again. */
function watchContext() {
  const c = existingContext();
  if (!c || c.__bgWatched) return;
  c.__bgWatched = true;
  c.addEventListener("statechange", () => {
    if (status === "playing" && player && player.kind !== "music" && player.kind !== "station" && c.state !== "running") bgPause({ quick: true });
  });
}
onBgChange(() => watchContext());
