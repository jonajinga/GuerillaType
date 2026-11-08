/* The background sound's controls (notes/reading-features-plan.md,
   part C): the button beside the text on the typing pages and in the
   reader's bar, the controls in Settings and in Quick settings, the
   one-press resume on the next page, and "Start with my first key".

   Small on purpose. The player itself (engine/bg-sound.js) is loaded
   once a sound is chosen, when the browser is idle, so that a press
   starts it inside the press (Safari asks for that) and a sound made in
   the browser is ready offline; it makes no AudioContext and fetches no
   file until a sound is played.

   What a tab remembers (sessionStorage, read inside try):
     tt:bg-resume  the sound playing when the last page was left, and for
                   music the track and the second, so the next typing page
                   offers it again with one press, and goes on from there;
     tt:bg-paused  "1" once the person paused it in this tab, so the first
                   key does not start it again.
   And this browser (localStorage): tt:bg, the sound chosen, which the
   page's first paint reads so the button is there from the start
   (partials/practice/typing-shell.njk, read.njk). The choice itself is
   the profile's preference bgSound, beside bgVolume and bgFirstKey,
   saved like every setting (util/pref-write.js), quietly: no analytics. */
import { getActive } from "./profiles.js";
import { bgById, bgName, bgPrefsOf, bgCreditParts } from "./engine/bg-catalog.js";
import { liveContext } from "./engine/audio-context.js";
import { icon } from "./util/icons.js";

const RESUME_KEY = "tt:bg-resume";
const PAUSED_KEY = "tt:bg-paused";
export const BG_MIRROR_KEY = "tt:bg";

const ss = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  del(k) { try { sessionStorage.removeItem(k); } catch {} },
};
const prefs = () => bgPrefsOf(((getActive() || {}).preferences) || {});

/* The first paint's copy of the choice, and the page's flag for it. */
function mirror(sound) {
  try { if (sound && sound !== "off") localStorage.setItem(BG_MIRROR_KEY, sound); else localStorage.removeItem(BG_MIRROR_KEY); } catch {}
  document.documentElement.toggleAttribute("data-bg-sound", !!sound && sound !== "off");
}

/* ── the player, loaded when wanted ── */
let engine = null;
let asked = null;
export function loadEngine() {
  if (!asked) {
    asked = import("./engine/bg-sound.js").then((m) => {
      engine = m;
      m.bgSetVolume(prefs().volume);
      m.onBgChange(paintAll);
      return m;
    }).catch((e) => { asked = null; throw e; });
  }
  return asked;
}
function warmSoon() {
  /* A sound made in the browser also has its builder fetched, so the
     service worker keeps it and the sound plays offline (the worker's
     own file is tiny; if it cannot be had, the player builds the sound
     on the page instead). */
  const go = () => {
    loadEngine().catch(() => {});
    const row = bgById(prefs().sound);
    if (row && row.kind === "noise") import("./engine/bg-noise.js").catch(() => {});
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 1500);
}

function resumeOffer() {
  try { const r = JSON.parse(ss.get(RESUME_KEY) || "null"); return r && bgById(r.id) ? r : null; } catch { return null; }
}

/* ── what every control shows ── */
const controls = new Set();
function state() {
  const p = prefs();
  const st = engine ? engine.bgState() : { id: null, status: "stopped", error: "", track: null };
  const playing = st.id === p.sound && (st.status === "playing" || st.status === "loading");
  return { p, st, playing, row: bgById(p.sound), offer: !playing && resumeOffer() };
}
function paintAll() { const s = state(); for (const c of controls) { try { c(s); } catch (e) { console.warn("[background sound]", e); } } }

/* A polite status, said once when a track changes or a sound fails. */
let sayEl = null, lastSaid = "";
function say(text) {
  if (!sayEl) {
    sayEl = document.createElement("p");
    sayEl.className = "visually-hidden";
    sayEl.setAttribute("role", "status");
    sayEl.id = "bg-sound-status";
    document.body.appendChild(sayEl);
  }
  if (text === lastSaid) return;
  lastSaid = text;
  sayEl.textContent = text;
}
let lastTrack = null;
controls.add((s) => {
  if (s.st.status === "failed" && s.st.error) say(s.st.error);
  const t = s.playing && s.st.track ? s.st.track.id : null;
  if (t && lastTrack && t !== lastTrack) say(`Now playing: ${bgName(s.st.track)} by ${s.st.track.artist}.`);
  lastTrack = t;
});

/* ── play and pause ── */

/* Inside a press: wake the audio now, so the browser lets it play, then
   play or pause. */
export function toggleBg() {
  const s = state();
  if (!s.row || s.p.sound === "off") return Promise.resolve(null);
  return s.playing ? pauseBg() : playBg();
}
export function playBg(id) {
  const sound = id || prefs().sound;
  const row = bgById(sound);
  if (!row || row.kind === "off") return Promise.resolve(null);
  if (row.kind === "noise" || row.kind === "loop") liveContext();
  ss.del(PAUSED_KEY);
  const offer = resumeOffer();
  const from = offer && offer.id === sound ? { track: offer.track, time: offer.time } : null;
  ss.del(RESUME_KEY);
  const go = (m) => { m.bgSetVolume(prefs().volume); return m.bgPlay(sound, { from }); };
  return engine ? go(engine) : loadEngine().then(go).catch(() => null);
}
export function pauseBg() {
  ss.set(PAUSED_KEY, "1");
  ss.del(RESUME_KEY);
  if (engine) engine.bgPause();
  paintAll();
  return Promise.resolve(engine ? engine.bgState() : null);
}
export function nextBg() { if (engine) engine.bgNext(); }
export function bgStatus() { return state(); }

/* A preference changed (Settings, Quick settings, the command line):
   put it on the page. A new sound replaces the one playing; Off stops
   it. Called inside the press that changed it. */
export function applyBgPrefs(key, opts = {}) {
  const p = prefs();
  let started = null;
  mirror(p.sound);
  if (key === "bgVolume" && engine) engine.bgSetVolume(p.volume);
  if (key === "bgSound") {
    const st = engine ? engine.bgState() : null;
    const busy = st && (st.status === "playing" || st.status === "loading");
    if (p.sound === "off") { if (engine) engine.bgStop(); ss.del(RESUME_KEY); }
    else if (opts.play || (busy && st.id !== p.sound)) started = playBg(p.sound);
    if (p.sound !== "off") warmSoon();
  }
  paintAll();
  return started || Promise.resolve(null);
}

/* ── leaving the page, and coming back ── */
let wired = false;
function wirePage() {
  if (wired) return;
  wired = true;
  window.addEventListener("pagehide", () => {
    if (!engine) return;
    const st = engine.bgState();
    if (st.status === "playing" || st.status === "loading") {
      ss.set(RESUME_KEY, JSON.stringify({ id: st.id, ...(engine.bgPlace() || {}) }));
    }
    engine.bgStop({ quick: true });
  });
  /* Back from the browser's back-forward cache: the sound was stopped
     as the page left, and the button offers it again. */
  window.addEventListener("pageshow", (e) => { if (e.persisted) paintAll(); });
  /* Another tab, or the account's sync, changed the choice. */
  window.addEventListener("storage", (e) => { if (e.key === "tt:profiles" || e.key === "tt:active-profile") applyBgPrefs("bgSound"); });
}

/* "Start with my first key": the first key typed into the test starts
   the chosen sound, unless it was paused in this tab. A key is a press,
   so no browser blocks it. */
function wireFirstKey(input) {
  if (!input || input.__bgFirstKey) return;
  input.__bgFirstKey = true;
  const maybe = (e) => {
    if (e.type === "keydown" && (e.ctrlKey || e.metaKey || e.altKey || !(e.key && (e.key.length === 1 || e.key === "Unidentified")))) return;
    const s = state();
    if (!s.p.firstKey || !s.row || s.p.sound === "off" || s.playing || ss.get(PAUSED_KEY) === "1") return;
    if (engine && engine.bgState().status === "failed") return;
    playBg();
  };
  input.addEventListener("keydown", maybe, true);
  input.addEventListener("beforeinput", maybe, true);
}

/* ── the button beside the text ── */
function paintButton(btn, s) {
  const on = s.playing;
  const show = !!s.row && s.p.sound !== "off";
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.toggleAttribute("data-bg-offer", !on && !!s.offer);
  btn.toggleAttribute("aria-busy", s.st.status === "loading" && on);
  /* The track itself where one is known: the one playing, or for music
     left playing on the last page, the one it will go on with. */
  const offered = s.offer && s.offer.track ? bgById(s.offer.track) : null;
  const name = s.row ? bgName(s.playing && s.st.track ? s.st.track : offered || s.row) : "";
  const tip = !show ? "" : on
    ? `<strong>Background sound</strong><br>${name}. Press to pause.`
    : s.offer
      ? `<strong>Background sound</strong><br>${name} was playing. Press to play it again.`
      : s.st.status === "failed" && s.st.error
        ? `<strong>Background sound</strong><br>${s.st.error}`
        : `<strong>Background sound</strong><br>${name}. Press to play.`;
  if (btn.dataset.tip !== tip) {
    btn.dataset.tip = tip;
    if (btn._tippy && btn._tippy.setContent) { try { btn._tippy.setContent(tip); } catch {} }
  }
}

export function makeBgButton(className) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.setAttribute("aria-label", "Background sound");
  btn.setAttribute("aria-pressed", "false");
  btn.innerHTML = `<span class="bg-btn__icon bg-btn__icon--on">${icon("volume-2")}</span><span class="bg-btn__icon bg-btn__icon--off">${icon("volume-x")}</span>`;
  return btn;
}

/* Zen reading hides the bars, and the button with them: the same button
   in a corner, shown only then (pages/reader.css), so the sound can
   still be paused. */
function mountZenCorner() {
  if (document.querySelector(".bg-corner")) return;
  const btn = makeBgButton("bg-corner");
  btn.addEventListener("click", (e) => { e.preventDefault(); toggleBg(); });
  document.body.appendChild(btn);
  controls.add((s) => paintButton(btn, s));
}

/* The practice page: the button the page drew (#tt-bg-btn), the first
   key, and the rest. */
export function mountPracticeBg() {
  wirePage();
  const btn = document.getElementById("tt-bg-btn");
  if (btn && !btn.__bg) {
    btn.__bg = true;
    btn.addEventListener("click", (e) => { e.preventDefault(); toggleBg(); });
    controls.add((s) => paintButton(btn, s));
  }
  wireFirstKey(document.getElementById("tt-input"));
  mountZenCorner();
  const p = prefs();
  mirror(p.sound);
  if (p.sound !== "off") warmSoon();
  paintAll();
}

/* The reader: a button in its bar, before `before` (Zen reading), shown
   only while a sound is chosen. */
export function mountReaderBg(tools, before) {
  if (!tools) return null;
  wirePage();
  let btn = tools.querySelector(".reader__bg");
  if (!btn) {
    btn = makeBgButton("btn btn--icon reader__bg");
    btn.addEventListener("click", (e) => { e.preventDefault(); toggleBg(); });
    if (before && before.parentNode === tools) tools.insertBefore(btn, before); else tools.appendChild(btn);
    controls.add((s) => paintButton(btn, s));
  }
  mountZenCorner();
  const p = prefs();
  mirror(p.sound);
  if (p.sound !== "off") warmSoon();
  paintAll();
  return btn;
}

/* Settings > Sound > Background sound: the picker, Play and Pause, the
   volume, "Start with my first key", and what plays with its credit. */
export function mountSettingsBg({ save, signal } = {}) {
  wirePage();
  const sel = document.getElementById("pref-bgSound");
  const vol = document.getElementById("pref-bgVolume");
  const out = document.getElementById("pref-bgVolume-out");
  const first = document.getElementById("pref-bgFirstKey");
  const play = document.getElementById("bg-play");
  const next = document.getElementById("bg-next");
  const now = document.getElementById("bg-now");
  if (!sel) return { sync() {} };
  const o = signal ? { signal } : {};
  const sync = () => {
    const p = prefs();
    sel.value = p.sound;
    if (vol) vol.value = String(Math.round(p.volume * 100));
    if (vol) vol.setAttribute("aria-valuetext", `${vol.value}%`);
    if (out) out.textContent = `${Math.round(p.volume * 100)}%`;
    if (first) first.checked = p.firstKey;
    mirror(p.sound);
    paintAll();
  };
  sel.addEventListener("change", () => { save("bgSound", sel.value); applyBgPrefs("bgSound"); }, o);
  if (vol) {
    const onVol = () => { const v = Math.max(0, Math.min(100, parseInt(vol.value, 10) || 0)) / 100; save("bgVolume", v); vol.setAttribute("aria-valuetext", `${vol.value}%`); if (out) out.textContent = `${vol.value}%`; applyBgPrefs("bgVolume"); };
    vol.addEventListener("input", onVol, o);
    vol.addEventListener("change", onVol, o);
  }
  if (first) first.addEventListener("change", () => { save("bgFirstKey", first.checked); paintAll(); }, o);
  if (play) play.addEventListener("click", () => { toggleBg(); }, o);
  if (next) next.addEventListener("click", () => { nextBg(); }, o);
  controls.add((s) => {
    const on = s.playing;
    if (play) {
      play.disabled = s.p.sound === "off";
      play.setAttribute("aria-pressed", on ? "true" : "false");
      const label = on ? "Pause" : "Play";
      play.innerHTML = `${icon(on ? "pause" : "play")}${label}`;
    }
    if (next) next.hidden = !(on && s.row && s.row.kind === "shuffle");
    if (now) {
      now.textContent = "";
      if (s.st.status === "failed" && s.st.error && s.st.id === s.p.sound) { now.textContent = s.st.error; now.hidden = false; return; }
      const row = on && s.st.track ? s.st.track : s.row;
      const parts = bgCreditParts(row);
      for (const part of parts) {
        if (typeof part === "string") now.append(part);
        else { const a = document.createElement("a"); a.href = part.href; a.rel = "noopener"; a.textContent = part.text; now.append(a); }
      }
      now.hidden = parts.length === 0;
    }
  });
  sync();
  if (prefs().sound !== "off") warmSoon();
  return { sync };
}
