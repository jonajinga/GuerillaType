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

   The key sounds and the background share one AudioContext
   (engine/audio-context.js), each through its own gain. When nothing
   plays and the key sounds are off, the context is suspended so the
   audio hardware can rest.

   Leaving the page stops the sound; the next typing page offers it again
   with one press (bg-sound-ui.js keeps that in sessionStorage). A tab in
   the background keeps playing: the person chose it. No analytics event
   is sent, ever (question 37). */
import { liveContext, existingContext, bgOutput, keySoundsOn } from "./audio-context.js";
import { bgById, BG_MUSIC, BG_DEFAULT_VOLUME, bgName } from "./bg-catalog.js";

const FADE_IN = 1.0;
const FADE_OUT = 0.5;
/* The encoder's priming, in samples, when a decoder keeps it
   (ffmpeg's AAC encoder, 1024 samples). */
const PRIMING = 1024;

let volume = BG_DEFAULT_VOLUME;
let player = null;          // the sound in use: { id, kind, row, stop(), ... }
let status = "stopped";     // stopped | loading | playing | paused | failed
let error = "";
let ticket = 0;             // so a slow load that was overtaken does not start
const listeners = new Set();

function emit() {
  const s = bgState();
  for (const fn of listeners) { try { fn(s); } catch (e) { console.warn("[background sound]", e); } }
}
export function onBgChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function bgState() {
  const track = player && player.kind === "music" ? player.track() : null;
  return { id: player ? player.id : null, kind: player ? player.kind : null, status, error, track, volume };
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
   background's gain. */
function bufferPlayer(c, buf, points) {
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  if (points) { src.loopStart = points.start; src.loopEnd = points.end; }
  const fade = c.createGain();
  const now = c.currentTime;
  fade.gain.setValueAtTime(0.0001, now);
  fade.gain.exponentialRampToValueAtTime(1, now + FADE_IN);
  src.connect(fade);
  fade.connect(bgOutput(c));
  src.start(now, points ? points.start : 0);
  return {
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
  g.setTargetAtTime(volume, t, 0.03);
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
function media() {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = "none";
    audioEl.setAttribute("data-bg-sound", "");
  }
  return audioEl;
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
function setMediaSession(track) {
  const ms = typeof navigator !== "undefined" ? navigator.mediaSession : null;
  if (!ms || typeof window.MediaMetadata !== "function") return;
  try {
    ms.metadata = track ? new window.MediaMetadata({
      title: track.name, artist: track.composer ? `${track.composer}, played by ${track.artist}` : track.artist, album: "GuerillaType",
      artwork: [{ src: "/assets/img/gt-apple-touch-180.png", sizes: "180x180", type: "image/png" }],
    }) : null;
  } catch {}
}
function musicPlayer(id, { startTrack, startTime } = {}) {
  const el = media();
  const one = id !== "music";
  let order = one ? [bgById(id)] : shuffled(BG_MUSIC, startTrack);
  let at = 0;
  const load = (t, time) => {
    el.loop = one;
    if (!el.src || !el.src.endsWith(t.file)) el.src = t.file;
    if (time) { try { el.currentTime = time; } catch {} }
    setMediaSession(t);
  };
  load(order[0], startTime);
  const onEnded = () => { if (!one) next(); };
  const next = () => {
    at = (at + 1) % order.length;
    if (at === 0 && order.length > 1) order = shuffled(BG_MUSIC);
    load(order[at], 0);
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    emit();
  };
  el.addEventListener("ended", onEnded);
  const ms = typeof navigator !== "undefined" ? navigator.mediaSession : null;
  if (ms) {
    try {
      ms.setActionHandler("play", () => bgResume());
      ms.setActionHandler("pause", () => bgPause());
      ms.setActionHandler("nexttrack", one ? null : () => bgNext());
    } catch {}
  }
  return {
    id, kind: "music", row: bgById(id),
    track: () => order[at],
    time: () => el.currentTime || 0,
    next,
    async play() {
      el.volume = 0;
      await el.play();
      fadeElement(el, volume, FADE_IN);
    },
    setVolume() { clearInterval(fadeTimer); try { el.volume = volume; } catch {} },
    pause(quick) {
      if (quick) { clearInterval(fadeTimer); el.pause(); return; }
      fadeElement(el, 0, FADE_OUT, () => el.pause());
    },
    stop(quick) {
      this.pause(quick);
      el.removeEventListener("ended", onEnded);
      if (ms) { try { ms.setActionHandler("play", null); ms.setActionHandler("pause", null); ms.setActionHandler("nexttrack", null); } catch {} }
      setMediaSession(null);
    },
  };
}

/* ── the one public way in ── */

/* Play a sound: from a press, or the first key. `from` resumes music
   where it was: { track, time }. Resolves once it plays or fails; never
   rejects. */
export async function bgPlay(id, { from } = {}) {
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
    if (row.kind === "shuffle" || row.kind === "music") {
      const p = musicPlayer(id, { startTrack: from && from.track, startTime: from && from.time });
      player = p;
      await p.play();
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
      const bp = bufferPlayer(c, buf, points);
      player = { id, kind: row.kind, row, track: () => null, stop: (q) => bp.stop(q), buffer: buf };
    }
    status = "playing";
  } catch (e) {
    if (mine !== ticket) return bgState();
    if (player && player.stop) { try { player.stop(true); } catch {} }
    player = null;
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
  if (player.kind === "music") {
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
  if (player.kind === "music") {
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

/* Where music is, so the next page can go on from there. */
export function bgPlace() {
  if (!player || player.kind !== "music") return null;
  const t = player.track();
  return t ? { track: t.id, time: Math.floor(player.time ? player.time() : 0) } : null;
}

export function bgSetVolume(v) {
  const n = Number(v);
  volume = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : BG_DEFAULT_VOLUME;
  const c = existingContext();
  if (c) setBusVolume(c);
  if (player && player.kind === "music" && player.setVolume && status === "playing") player.setVolume();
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
    if (status === "playing" && player && player.kind !== "music" && c.state !== "running") bgPause({ quick: true });
  });
}
onBgChange(() => watchContext());
