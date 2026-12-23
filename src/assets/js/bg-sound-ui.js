/* The background sound's controls (notes/reading-features-plan.md,
   part C): the button beside the text on the typing pages and in the
   reader's bar, the controls in Settings and in Quick settings, the
   sound going on from page to page, and "Start with my first key".

   From page to page (the owner, 9 November 2026: "make it so the music
   doesn't stop whenever someone changes pages"). The site is real pages,
   and the browser throws a page away with its sound, so the page that
   is left writes down where the sound was (the track, the second, the
   shuffled order still to come) and the next page, any page of the site
   (main.js calls continueBg), plays on from exactly there with a short
   fade. Music is started by the page's head itself (layouts/base.njk),
   before any module has loaded, and the player takes that element over.
   Where the browser does not let a page start sound before a press
   (Firefox and Safari on every page; Chrome after an address typed, or
   Back to a page it loads again), nothing is tried that would fail
   aloud: the page waits, and the first key, click or tap anywhere plays
   it on from the same place. A page with no sound button of its own (only the
   typing pages and the reader have one) shows a small one in the corner
   while the sound plays or waits, so it can always be paused.
   Swapping pages in place, so the sound never stops, was weighed and
   left: every page's scripts run once, and the offline and upgrade
   promises depend on real pages.

   Small on purpose. The player itself (engine/bg-sound.js) is loaded
   once a sound is chosen, when the browser is idle, so that a press
   starts it inside the press (Safari asks for that) and a sound made in
   the browser is ready offline; it makes no AudioContext and fetches no
   file until a sound is played.

   What a tab remembers (sessionStorage, read inside try):
     tt:bg-resume  the sound playing when the last page was left, where it
                   was, and when it was left, so the next page goes on
                   from there (or offers it, after GO_ON_FOR);
     tt:bg-paused  "1" once the person paused it in this tab, so the first
                   key does not start it again.
   And this browser (localStorage): tt:bg, the sound chosen, which the
   page's first paint reads so the button is there from the start
   (partials/practice/typing-shell.njk, read.njk). The choice itself is
   the profile's preference bgSound, beside bgVolume and bgFirstKey,
   saved like every setting (util/pref-write.js), quietly: no analytics. */
import { getActive } from "./profiles.js";
import { KEY_PROFILES, KEY_ACTIVE } from "./storage.js";
import { bgById, bgName, bgPrefsOf, bgCreditParts, bgBy, bgFrom } from "./engine/bg-catalog.js";
import { liveContext, activated } from "./engine/audio-context.js";
import { icon } from "./util/icons.js";

const RESUME_KEY = "tt:bg-resume";
/* A page left longer ago than this (a tab restored the next day) offers
   the sound rather than starting it. */
const GO_ON_FOR = 30 * 60 * 1000;
/* The fade going on from the last page, as engine/bg-sound.js FADE_ON;
   here so this file need not wait for the player to know it. */
const FADE_ON = 0.3;
const PAUSED_KEY = "tt:bg-paused";
export const BG_MIRROR_KEY = "tt:bg";

const ss = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  del(k) { try { sessionStorage.removeItem(k); } catch {} },
};
/* The person's choice, whatever the Sound switch says: what the list in
   Settings shows. */
/* The active profile's preferences, parsed again only when the stored
   profiles or the active profile change. Asked on every key (the first
   key may start the sound), and with a long history a fresh parse of
   the whole profile took several milliseconds a key, twice a key on a
   slower computer, enough to make the cursor lag at a typist's pace.
   Comparing the stored text with the last one read costs far less than
   parsing it. Callers only read what this returns. */
let memo = { raw: null, id: null, prefs: null };
function activePrefs() {
  let raw = null, id = null;
  try { raw = localStorage.getItem(KEY_PROFILES); id = localStorage.getItem(KEY_ACTIVE); } catch {}
  if (raw && memo.prefs && raw === memo.raw && id === memo.id) return memo.prefs;
  const prefs = ((getActive() || {}).preferences) || {};
  memo = raw ? { raw, id, prefs } : { raw: null, id: null, prefs: null };
  return prefs;
}
const chosenPrefs = () => bgPrefsOf(activePrefs());
/* What plays. With the Sound switch off (util/sound-switch.js, the
   preference soundMuted) that is nothing, and the choice is kept. */
const prefs = () => {
  const raw = activePrefs();
  const p = bgPrefsOf(raw);
  return raw.soundMuted === true ? { ...p, sound: "off" } : p;
};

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
      /* Stop after: stopped, it stays stopped in this tab until a press. */
      m.onBgTimeUp(() => { ss.set(PAUSED_KEY, "1"); ss.del(RESUME_KEY); paintAll(); });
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
  if (t && lastTrack && t !== lastTrack) say(`Now playing: ${bgName(s.st.track)} ${bgFrom(s.st.track) === "from" ? "from" : "by"} ${s.st.track.artist}.`);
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
  disarm();
  const offer = resumeOffer();
  const from = offer && offer.id === sound ? { track: offer.track, time: offer.time, order: offer.order, skew: offer.skew } : null;
  const kept = offer && offer.id === sound && offer.stopAt > Date.now() ? offer.stopAt : 0;
  ss.del(RESUME_KEY);
  const go = (m) => { m.bgSetVolume(prefs().volume); m.bgStopAt(kept || stopFrom()); return m.bgPlay(sound, from ? { from, fadeIn: FADE_ON } : {}); };
  return engine ? go(engine) : loadEngine().then(go).catch(() => null);
}
/* The moment Stop after ends, counted from now; 0 for none. */
const stopFrom = () => { const n = prefs().stopAfter; return n ? Date.now() + n * 60000 : 0; };
export function pauseBg() {
  ss.set(PAUSED_KEY, "1");
  ss.del(RESUME_KEY);
  disarm();
  if (engine) { engine.bgPause(); engine.bgStopAt(0); }
  paintAll();
  return Promise.resolve(engine ? engine.bgState() : null);
}
export function nextBg() { if (engine) engine.bgNext(); }
export function bgStatus() { return state(); }
/* A control of the caller's own, told of every change: Play in the Sound
   window of your picture's menu (picture-menu-windows.js). */
export function watchBg(paint) { wirePage(); controls.add(paint); paintAll(); return () => controls.delete(paint); }

/* A preference changed (Settings, Quick settings, the command line):
   put it on the page. A new sound replaces the one playing; Off stops
   it. Called inside the press that changed it. */
export function applyBgPrefs(key, opts = {}) {
  const p = prefs();
  let started = null;
  mirror(p.sound);
  if (key === "bgVolume" && engine) engine.bgSetVolume(p.volume);
  if (key === "bgStopAfter" && engine && engine.bgState().status === "playing") engine.bgStopAt(stopFrom());
  if (key === "bgSound") {
    const st = engine ? engine.bgState() : null;
    const busy = st && (st.status === "playing" || st.status === "loading");
    if (p.sound === "off") { if (engine) engine.bgStop(); ss.del(RESUME_KEY); disarm(); }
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
      ss.set(RESUME_KEY, JSON.stringify({ id: st.id, ...(engine.bgPlace() || {}), vol: st.volume, at: Date.now() }));
    }
    engine.bgStop({ quick: true });
  });
  /* Back from the browser's back-forward cache: the sound was stopped
     as the page left; it goes on from where the later page left it
     (main.js calls continueBg), or the button offers it. */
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

/* ── going on from the last page ── */

/* Whether this page may start sound before a press. Firefox says so
   (navigator.getAutoplayPolicy); elsewhere a sound made with Web Audio
   waits for the page's activation (navigator.userActivation, which
   Chrome carries over a link followed on this site), so no AudioContext
   is made that the browser would refuse with a warning. Music is simply
   tried: a refused play() is quiet, and Chrome may allow it on a site
   the person often plays sound on. */
function mayStart(row) {
  const web = row.kind === "noise" || row.kind === "loop";
  try {
    if (typeof navigator.getAutoplayPolicy === "function") return navigator.getAutoplayPolicy(web ? "audiocontext" : "mediaelement") === "allowed";
  } catch {}
  return web ? activated() : true;
}

/* Waiting for a press: the first key, click or tap anywhere on the page
   plays the sound on from where it was. A press on a sound button is
   left to the button. */
let armed = null;
function arm() {
  if (armed) return;
  const types = ["keydown", "mousedown", "pointerup", "touchend"];
  const onPress = (e) => {
    if (!e.isTrusted || (e.type === "keydown" && e.key === "Escape")) return;
    /* Only a press the browser counts as one (a tap, not a scroll). */
    const ua = navigator.userActivation;
    if (ua && ua.isActive === false) return;
    if (e.target && e.target.closest && e.target.closest("[data-bg-control]")) return;
    disarm();
    const r = resumeOffer();
    const p = prefs();
    if (!r || r.id !== p.sound || ss.get(PAUSED_KEY) === "1") return;
    playBg();
  };
  for (const t of types) document.addEventListener(t, onPress, true);
  armed = () => { for (const t of types) document.removeEventListener(t, onPress, true); armed = null; };
  /* The player is fetched now, so the press can start it within itself
     (Safari asks for that). */
  loadEngine().catch(() => {});
}
function disarm() { if (armed) armed(); }

/* Music the page's head started (layouts/base.njk), when this page will
   not go on with it. */
function dropEarly() {
  const early = window.__gtBgEarly;
  if (!early) return;
  window.__gtBgEarly = null;
  try { early.stop(); early.el.pause(); } catch {}
}

/* Called on every page whose tab holds a sound left playing (main.js),
   and again when a page comes back from the back-forward cache. */
export function continueBg() {
  wirePage();
  mountFloat();
  const r = resumeOffer();
  const p = prefs();
  if (!r) { dropEarly(); paintAll(); return Promise.resolve(null); }
  /* Turned off or changed in another tab, or paused in this one. */
  if (p.sound === "off" || r.id !== p.sound || ss.get(PAUSED_KEY) === "1") { dropEarly(); ss.del(RESUME_KEY); paintAll(); return Promise.resolve(null); }
  if (engine) {
    const st = engine.bgState();
    if (st.status === "playing" || st.status === "loading") { paintAll(); return Promise.resolve(st); }
  }
  /* Its time ran out between the pages: it stays stopped. */
  if (r.stopAt && r.stopAt <= Date.now()) { dropEarly(); ss.del(RESUME_KEY); ss.set(PAUSED_KEY, "1"); paintAll(); return Promise.resolve(null); }
  /* Left long ago: offered, as a page of its own would be. */
  if (!(Date.now() - (Number(r.at) || 0) < GO_ON_FOR)) { dropEarly(); paintAll(); return Promise.resolve(null); }
  const row = bgById(r.id);
  if (!mayStart(row)) { dropEarly(); arm(); paintAll(); return Promise.resolve(null); }
  return loadEngine().then((m) => {
    const now = resumeOffer();
    if (!now || now.id !== prefs().sound || ss.get(PAUSED_KEY) === "1") return null;
    if (row.kind === "noise" || row.kind === "loop") liveContext();
    m.bgSetVolume(prefs().volume);
    m.bgStopAt(now.stopAt || 0);
    return m.bgPlay(now.id, { from: { track: now.track, time: now.time, order: now.order, skew: now.skew }, fadeIn: FADE_ON, quiet: true }).then((st) => {
      if (st && st.blocked) arm();
      else if (st && st.status === "playing") ss.del(RESUME_KEY);
      paintAll();
      return st;
    });
  }).catch(() => { dropEarly(); arm(); paintAll(); return null; });
}

/* ── the button beside the text ── */
const pieceLine = (t) => `${t.name}, ${t.composer || t.artist}`;
function paintButton(btn, s) {
  const on = s.playing;
  const show = !!s.row && s.p.sound !== "off";
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.toggleAttribute("data-bg-offer", !on && !!s.offer);
  btn.toggleAttribute("aria-busy", s.st.status === "loading" && on);
  /* The track itself where one is known: the one playing, or for music
     left playing on the last page, the one it will go on with. */
  const offered = s.offer && s.offer.track ? (engine ? engine.bgPiece : bgById)(s.offer.track) : null;
  const name = s.row ? bgName(s.playing && s.st.track ? s.st.track : offered || s.row) : "";
  const tip = !show ? "" : on
    ? `<strong>Background sound</strong><br>${name}. Press to pause.`
    : s.offer
      ? `<strong>Background sound</strong><br>${name} was playing. Press to play it again.`
      : s.st.status === "failed" && s.st.error
        ? `<strong>Background sound</strong><br>${s.st.error}`
        : `<strong>Background sound</strong><br>${name}. Press to play.`;
  /* A station says itself, on the typing pages between runs. The words
     are in the button, so they are in its name too. */
  const words = btn.querySelector(".bg-float__text");
  if (words) {
    const t = on && s.row && s.row.kind === "station" ? s.st.track : null;
    const line = t ? pieceLine(t) : "";
    if (words.dataset.said !== line) {
      words.dataset.said = line;
      words.replaceChildren();
      if (t) for (const [tag, text] of [["b", s.row.name], ["span", line]]) { const el = document.createElement(tag); el.textContent = text; words.append(el); }
      btn.setAttribute("aria-label", t ? `Background sound: ${s.row.name}. ${line}` : "Background sound");
    }
    btn.toggleAttribute("data-says", !!t);
  }
  if (btn.dataset.tip !== tip) {
    btn.dataset.tip = tip;
    if (btn._tippy && btn._tippy.setContent) { try { btn._tippy.setContent(tip); } catch {} }
  }
}

export function makeBgButton(className) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.setAttribute("data-bg-control", "");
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

/* Every other page: the same button in the bottom corner, shown while
   the sound plays or waits for a press, and kept once shown, so a sound
   paused here can be played again. Not on the reader, which has its own. */
let floatBtn = null;
/* The typing pages have had none of their own since release 200, when
   the test bar's sound icon moved into your picture's menu: the corner's
   button serves them too, shown there whenever a sound is chosen, and
   out of the way of the run's own line while a run goes (bg-sound.css). */
function hasOwnButton() {
  return document.body.dataset.page === "read" || !!document.querySelector(".reader__bg");
}
function mountFloat() {
  if (floatBtn || !document.body || hasOwnButton()) return;
  const btn = makeBgButton("bg-float");
  btn.hidden = true;
  if (document.getElementById("tt-input")) btn.insertAdjacentHTML("beforeend", '<span class="bg-float__text"></span>');
  btn.addEventListener("click", (e) => { e.preventDefault(); toggleBg(); });
  document.body.appendChild(btn);
  floatBtn = btn;
  /* On a typing page it shows whenever a sound is chosen, as the test
     bar's button did until release 200, so one press plays it there. */
  const typing = !!document.getElementById("tt-input");
  let shown = false;
  controls.add((s) => {
    paintButton(btn, s);
    if (s.p.sound === "off" || !s.row) shown = false;
    else if (s.playing || s.offer || typing) shown = true;
    if (btn.hidden === shown) btn.hidden = !shown;
    document.documentElement.toggleAttribute("data-bg-float", shown);
  });
}

/* The practice page: the button the page drew (#tt-bg-btn), the first
   key, and the rest. */
export function mountPracticeBg() {
  wirePage();
  /* The bar's button, and its twin in the run's line above the text
     (release 80, H.5), shown from 768 px while a run goes. */
  for (const id of ["tt-bg-btn", "tt-live-bg"]) {
    const btn = document.getElementById(id);
    if (!btn || btn.__bg) continue;
    btn.__bg = true;
    btn.addEventListener("click", (e) => { e.preventDefault(); toggleBg(); });
    controls.add((s) => paintButton(btn, s));
  }
  wireFirstKey(document.getElementById("tt-input"));
  mountFloat();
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
  const stop = document.getElementById("pref-bgStopAfter");
  const play = document.getElementById("bg-play");
  const next = document.getElementById("bg-next");
  const now = document.getElementById("bg-now");
  const unfit = document.querySelector("[data-bg-unfit]");
  if (!sel) return { sync() {} };
  const o = signal ? { signal } : {};
  const sync = () => {
    const p = prefs();
    sel.value = chosenPrefs().sound;
    if (vol) vol.value = String(Math.round(p.volume * 100));
    if (vol) vol.setAttribute("aria-valuetext", `${vol.value}%`);
    if (out) out.textContent = `${Math.round(p.volume * 100)}%`;
    if (first) first.checked = p.firstKey;
    if (stop) stop.value = String(p.stopAfter);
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
  if (stop) stop.addEventListener("change", () => { save("bgStopAfter", stop.value); applyBgPrefs("bgStopAfter"); }, o);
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
    if (unfit) unfit.hidden = true;
    if (now) {
      now.textContent = "";
      if (s.st.status === "failed" && s.st.error && s.st.id === s.p.sound) { now.textContent = s.st.error; now.hidden = false; return; }
      const row = on && s.st.track ? s.st.track : s.row;
      const parts = bgCreditParts(row);
      for (const part of parts) {
        if (typeof part === "string") now.append(part);
        else { const a = document.createElement("a"); a.href = part.href; a.rel = "noopener"; a.textContent = part.text; now.append(a); }
      }
      /* The piece playing may be told unfit for typing, on the contact form
         (sound.njk writes the link where the build has one). */
      const t = on ? s.st.track : null;
      if (unfit) {
        unfit.hidden = !t;
        if (t) unfit.href = `/contact/?about=idea&idea=${encodeURIComponent(`"${t.name}" by ${bgBy(t)} is not fit for typing, because `)}`;
      }
      if (on && s.st.missing) now.append(" It did not load.");
      const next = on && s.st.next ? s.st.next[0] : null;
      if (next) now.append(` Next: ${pieceLine(next)}.`);
      now.hidden = parts.length === 0;
    }
  });
  sync();
  if (prefs().sound !== "off") warmSoon();
  return { sync };
}
