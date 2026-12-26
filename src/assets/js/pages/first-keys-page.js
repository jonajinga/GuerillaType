/* First keys, on the page (src/first-keys.njk; plans/young-children.md).
   Its home is a path of stops (firstkeys/places.js): the letters of a
   name, every letter of the keyboard a few at a time, each in a place of
   its own, and the two keys with bumps. Which key comes next, and the
   words for it, are firstkeys/steps.js. This shows the key, listens for
   it, and says it with the device's own voice (a11y/speech.js, which uses
   no voice that runs on a server).

   The voice speaks seldom: a key the first time it is asked for, once at
   the turn, when it is called, and at the end. A right key is answered by
   the place and a low note, and a wrong one by the hand and the light,
   with no word. Nothing here counts, times, or sends anything. What is
   kept is which stops are done (firstkeys/kept.js), and two preferences:
   whether the voice is on, and whether the sounds are. */

import { getActive } from "../profiles.js";
import { asks, big, bumpSteps, drawnRows, ends, findSteps, homeKeys, lettersOf, nameSteps, shows, stops } from "../firstkeys/steps.js";
import { fingerForKey } from "../engine/layouts.js";
import { over } from "../firstkeys/hands.js";
import { start as startEcho } from "../firstkeys/echo.js";
import { start as startRest } from "../firstkeys/rest.js";
import { markDone, readDone } from "../firstkeys/kept.js";
import { rowSteps, wordSteps } from "../firstkeys/words.js";
import { home, place, TALL_STEP, view } from "../firstkeys/places.js";
import { putLetter } from "../firstkeys/letters.js";
import "../firstkeys/places-more.js";
import { createSpeaker, speechPrefs } from "../a11y/speech.js";
import { createEmulator } from "../engine/layout-emulation.js";
import { getLayout } from "../engine/layouts.js";
import { inChildRoom } from "../room.js";
import { writePreference } from "../util/pref-write.js";

const $ = (id) => document.getElementById(id);
const root = $("fk"), board = $("fk-board"), prefs = () => (getActive() || {}).preferences || {};
const typed = ((getActive() || {}).settings || {}).layout, layout = getLayout(typed) && drawnRows(typed).length ? typed : "qwerty";
/* A tablet with no keyboard of its own: the drawn keys are pressed. */
const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
const HAND = `<svg class="fk__hand" aria-hidden="true" viewBox="0 0 100 120"><path fill="var(--bg-0)" stroke="var(--fg-0)" stroke-width="6" stroke-linejoin="round" d="M26 16C26 4 44 4 44 16V48C46 40 60 41 61 50C64 44 77 46 77 55C81 51 92 54 92 64V84C92 104 80 116 60 116H48C36 116 30 110 24 100L8 74C3 64 14 57 21 65L26 71Z"/><path stroke="var(--fg-0)" stroke-width="5" stroke-linecap="round" d="M44 48V66M61 52V68M77 57V70"/></svg>`;

let steps = [], at = 0, name = "", lit = false, voice = null, mute = false, resting = false, last = () => {};
/* The stop being typed, the keys the voice has named in it, the wait before help comes, and how many lessons this sitting has had. */
let stop = null, told = new Set(), wait = 0, sitting = 0;
const scene = $("fk-scene"), fly = $("fk-fly"), LIST = stops(layout, touch);
const still = () => document.documentElement.getAttribute("data-motion") === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- the light: it sits on the thing to look at, and does the voice's work when the voice is quiet ---- */
function flyTo(el, above = false) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  fly.hidden = false;
  fly.style.transform = `translate(${r.left + r.width / 2}px,${above ? r.top - 4 : r.top + Math.min(r.height / 2, 60)}px)`;
}

/* ---- the sounds: one low note for each thing found, made here; never the only sign of anything ---- */
const NOTES = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
let ac = null;
/* The sound is made ready when a lesson opens, which a press or a key did, so that the first key of the lesson does not wait for it. */
function readySound() {
  if (!$("fk-sound").checked) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch { /* no sound on this device */ }
}
function note(i, high = false) {
  if (!$("fk-sound").checked || !ac) return;
  try {
    const t = ac.currentTime, g = ac.createGain(), hz = NOTES[i % NOTES.length] * (high ? 2 : 1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(high ? .05 : .08, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + .9);
    g.connect(ac.destination);
    for (const [mult, type, amt] of [[1, "triangle", 1], [2, "sine", .35]]) {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = type; o.frequency.value = hz * mult; og.gain.value = amt; o.connect(og); og.connect(g); o.start(t); o.stop(t + 1);
    }
  } catch { /* no sound on this device: the place still answers */ }
}

/* ---- the voice ---- */
function makeVoice() {
  if (voice) voice.stop();
  voice = null;
  $("fk-hear").hidden = root.dataset.state !== "play";
  if (mute || !$("fk-voice").checked) { $("fk-ask").removeAttribute("aria-live"); $("fk-ask").setAttribute("role", "status"); paintHear(); return; }
  $("fk-ask").removeAttribute("role");
  const p = speechPrefs(prefs());
  voice = createSpeaker({ level: "words", rate: Math.min(p.rate, 1) * .9, volume: p.volume, voices: p.voices, lang: "en", onNoVoice: () => { mute = true; voice = null; paintHear(); $("fk-voice-note").textContent = "This device has no voice. A hand points to each key."; $("fk-ask").setAttribute("role", "status"); } });
  paintHear();
}
/* The button says what it does: it lights the key, and says it where there is a voice. */
const paintHear = () => { $("fk-hear-label").textContent = voice ? "Again" : "Show me"; $("fk-hear").toggleAttribute("data-voice", !!voice); };
const say = (line) => { if (voice) voice.say(line); };

/* ---- the start, drawn ---- */
/* The letters of the name stand as the keys a child will find, and the two
   keys with bumps are their own button, for who cannot read its name. */
const cap = (ch, bump) => { const e = document.createElement("span"); e.className = "fk__keycap"; putLetter(e, big(ch)); if (bump) e.dataset.bump = ""; return e; };
/* With no name it is the first three of the alphabet, or where the layout
   has none of them, the first three letters it has. */
const FIRST = lettersOf("abc", layout).length ? "abc" : drawnRows(layout).flatMap((r) => r.keys).filter((k) => k.letter).slice(0, 3).map((k) => k.ch).join("");
const asked = () => $("fk-name").value.trim() || FIRST;
function drawCaps() {
  const l = lettersOf(asked(), layout), box = $("fk-caps");
  box.style.setProperty("--n", Math.max(l.length, 5));
  box.replaceChildren(...(l.length ? l : [""]).map((ch) => cap(ch)));
  box.toggleAttribute("data-empty", !$("fk-name").value.trim());
}
/* ---- the keyboard ---- */
function drawBoard() {
  const rows = drawnRows(layout), wide = Math.max(...rows.map((r) => r.in + r.keys.length));
  board.style.setProperty("--wide", wide);
  board.replaceChildren(...rows.map((r) => {
    const row = document.createElement("div");
    row.className = r.keys.some((k) => k.code === "KeyF") ? "fk__row is-home" : "fk__row";
    row.style.setProperty("--in", r.in);
    for (const k of r.keys) {
      const e = document.createElement(touch ? "button" : "span");
      e.className = "fk__cap";
      e.dataset.ch = k.ch;
      if (k.code === "KeyF" || k.code === "KeyJ") e.dataset.bump = "";
      if (touch) {
        e.type = "button";
        e.disabled = !k.letter;
        e.setAttribute("aria-label", big(k.ch));
        e.addEventListener("click", () => press(k.ch));
      }
      e.innerHTML = `<span class="fk__legend"></span>`;
      if (k.letter) putLetter(e.firstChild, big(k.ch));
      row.append(e);
    }
    return row;
  }));
  if (!touch) board.setAttribute("aria-hidden", "true");
}
/* The two hands, laid over the drawn keyboard with each fingertip on its own key and the thumbs on a long key drawn beneath (firstkeys/hands.js). They are measured from the keys themselves, so that they fit any layout and any width. */
const handsBox = $("fk-hands");
let handsFor = "", handsReach = "";
function drawHands(finger = handsFor, reach = handsReach) {
  handsFor = finger; handsReach = reach;
  handsBox.hidden = !finger;
  root.classList.toggle("fk--hands", !!finger);
  if (!finger) return;
  if (handsBox.parentNode !== board) board.append(handsBox);
  const box = board.getBoundingClientRect(), rows = [...board.querySelectorAll(".fk__row")], keys = homeKeys(layout);
  const mid = (code) => { const e = keys[code] && board.querySelector(`.fk__cap[data-ch="${CSS.escape(keys[code])}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2, r.width]; };
  const at = Object.fromEntries(Object.keys(keys).map((c) => [c, mid(c)])), u = at.KeyF[2];
  /* A key the drawn keyboard leaves out lies one key beyond its neighbor. */
  const blank = [], lone = (x, y) => { const one = board.querySelector(".fk__row.is-home .fk__cap"), k = one.getBoundingClientRect(), b = parseFloat(getComputedStyle(one).borderLeftWidth) || 0; blank.push([x - k.width / 2 + b, y - k.height / 2, k.width - 2 * b, k.height]); return [x, y]; };
  if (!at.Semicolon) at.Semicolon = lone(at.KeyL[0] + (at.KeyL[0] - at.KeyK[0]), at.KeyL[1]);
  if (!at.KeyA) at.KeyA = lone(at.KeyS[0] - (at.KeyD[0] - at.KeyS[0]), at.KeyS[1]);
  /* A pointing finger reaches to the key beside its own (G or H on the middle row): its tip goes there. */
  const far = reach && [...board.querySelectorAll(".fk__cap")].find((e) => e.dataset.ch === reach), [side, which] = finger.split("_");
  const reaches = {};
  if (far && which === "index") { const r = far.getBoundingClientRect(), x = r.left - box.left + r.width / 2; if (Math.abs(x - at[side === "L" ? "KeyF" : "KeyJ"][0]) > 1) reaches[side] = [x, r.top - box.top + r.height / 2]; }
  /* In a lesson of the middle row only that row is drawn, and the long key lies right beneath it. */
  const seen = rows.filter((r) => r.getBoundingClientRect().height > 0), first = seen[0].getBoundingClientRect(), last = seen[seen.length - 1].getBoundingClientRect(), pitch = seen.length > 1 ? (last.top - first.top) / (seen.length - 1) : last.height * 1.3;
  /* The long key runs out past both hands, so that it is seen to be long. */
  const long = [at.KeyA[0] - u * .9, last.top - box.top + pitch, at.Semicolon[0] - at.KeyA[0] + u * 1.8, last.height];
  /* With one row drawn the hands are cut a little higher, so that a short screen holds the place, the word, and the hands. */
  const height = long[1] + u * (seen.length > 1 ? 2.2 : 1.9);
  /* The hands may reach a key's width past the keys on either side, where the drawn keyboard stops short of the little finger's key. */
  handsBox.style.cssText = `height:${height}px;left:${-u}px;width:${box.width + 2 * u}px`;
  handsBox.innerHTML = over({ u, pad: u, blank, reach: reaches, lit: which === "thumb", width: box.width, height, long, L: { pinky: at.KeyA, ring: at.KeyS, middle: at.KeyD, index: at.KeyF }, R: { index: at.KeyJ, middle: at.KeyK, ring: at.KeyL, pinky: at.Semicolon } }, finger);
}
addEventListener("resize", () => { if (handsFor) drawHands(); });
/* The first time a letter is asked for, it shows on its key a little before the hand comes, so that a child sees the letter and then where to press. */
const HAND_AFTER_MS = 600;
let handWait = 0;
function light(on, later = false) {
  lit = on;
  clearTimeout(handWait);
  const ch = steps[at] && steps[at].ch;
  for (const e of board.querySelectorAll(".fk__cap")) {
    const now = on && e.dataset.ch === ch;
    e.classList.toggle("is-lit", now);
    e.querySelector(".fk__hand")?.remove();
    if (now && later && !still()) { flyTo(e, true); handWait = setTimeout(() => { if (e.classList.contains("is-lit") && !e.querySelector(".fk__hand")) e.insertAdjacentHTML("beforeend", HAND); }, HAND_AFTER_MS); }
    else if (now) { e.insertAdjacentHTML("beforeend", HAND); flyTo(e, true); }
  }
}

/* ---- one key after another ---- */
function show() {
  const s = steps[at];
  putLetter($("fk-big"), big(s.ch));
  putLetter($("fk-small"), s.ch);
  $("fk-ask").textContent = asks(s);
  root.classList.remove("is-right");
  if (s.word == null) for (const [i, t] of [...$("fk-tiles").children].entries()) t.classList.toggle("is-now", i === s.at);
  light(s.lit, s.lit && !told.has(`lit ${s.ch}`));
  /* In Two bumps the two hands lie under the keys, and the finger that should press is brass. */
  drawHands(s.finger || "", s.finger && s.word != null ? s.ch : "");
  for (const h of scene.querySelectorAll(".fkp-h")) h.classList.toggle("is-now", +h.dataset.at === s.at);
  if (!s.lit) { if (s.word != null) flyTo($("fk-tiles").children[s.letter] || $("fk-tiles"), true); else flyTo(scene.querySelector(`.fkp-h[data-at="${s.at}"]`) || $("fk-key")); }
  /* The voice names a key the first time it is asked for, speaks once at the turn, and then keeps quiet. */
  const first = s.space ? "long key" : s.word != null ? `word ${s.word}` : s.lit ? `lit ${s.ch}` : "alone";
  /* In a lesson of words the voice says the word, once, as it begins: the keys are on the tiles. */
  if (!told.has(first)) { told.add(first); say(s.word != null && !s.space ? stop.words[s.word] : asks(s)); }
  /* In the middle row a key's finger is told the first time that key comes, after the word. */
  else if (s.finger && s.first && s.word != null && !told.has(`finger ${s.ch}`)) { told.add(`finger ${s.ch}`); say(asks(s)); }
  if (s.word != null) drawTiles(s);
  if (s.space) fly.hidden = true;
  /* When a child waits, the hand and the light go to the key first. The voice comes only after that. */
  clearTimeout(wait);
  if (!s.lit) wait = setTimeout(() => { light(true); wait = setTimeout(() => say(shows(s)), HELP_MS); }, HELP_MS);
}
const HELP_MS = 7000;
function press(ch) {
  const s = steps[at];
  if (root.dataset.state === "play" && live) { if (live.key) live.key(ch.toLowerCase()); return; }
  if (root.dataset.state === "play" && stop && stop.waits) return;
  if (root.dataset.state === "play" && stop && stop.kind === "play") return playKey(ch);
  if (root.dataset.state !== "play" || resting || !s) return;
  if (ch.toLowerCase() !== s.ch) {
    /* No word for the mistake, written or said aloud: the key pressed dips, and the hand and the light show the right one. */
    const was = [...board.querySelectorAll(".fk__cap")].find((e) => e.dataset.ch === ch.toLowerCase());
    if (was) { was.classList.add("is-near"); setTimeout(() => was.classList.remove("is-near"), 500); }
    light(true);
    $("fk-ask").textContent = shows(s);
    clearTimeout(wait);
    return;
  }
  resting = true;
  clearTimeout(wait);
  root.classList.add("is-right");
  /* The place answers: the thing lights the first time round and something opens the second, and a note sounds. */
  const held = scene.querySelector(`.fkp-h[data-at="${s.at}"]`), opens = scene.querySelector(`.fkp-b[data-at="${s.at}"]`), pic = scene.firstElementChild;
  if (s.word != null) {
    /* A key of a word: the parts of the picture up to this key show, and the light flies to the newest. */
    let newest = null;
    for (const part of scene.querySelectorAll(".fkw")) { const on = +part.dataset.n <= s.at + 1; if (on && !part.classList.contains("is-on")) newest = part; part.classList.toggle("is-on", on); }
    pic.style.setProperty("--lit", (s.at + 1) / steps.length);
    const pet = scene.querySelector(".fkp-pet");
    if (pet) { pet.classList.add("is-glad"); setTimeout(() => pet.classList.remove("is-glad"), 420); }
    if (newest) flyTo(newest);
    /* The voice says the word again as its thing is whole. */
    if (s.end) say(stop.words[s.word]);
  } else if (held) {
    if (s.lit) held.classList.add("is-lit"); else if (opens) opens.classList.add("is-open");
    pic.style.setProperty("--lit", scene.querySelectorAll(".fkp-h.is-lit").length / scene.querySelectorAll(".fkp-h").length);
    const pet = scene.querySelector(".fkp-pet");
    if (pet) { pet.classList.add("is-glad"); setTimeout(() => pet.classList.remove("is-glad"), 420); }
    flyTo(s.lit ? held : opens || held);
  }
  /* The picture first: the note is made once the change is on its way to the screen. */
  const n = Number.isInteger(s.at) ? s.at : at, high = !s.lit;
  setTimeout(() => note(n, high), 0);
  const tile = $("fk-tiles").children[s.word != null ? s.letter : s.at];
  if (tile) tile.classList.add("is-done");
  setTimeout(() => {
    resting = false;
    if (root.dataset.state !== "play") return;
    at++;
    if (at < steps.length) show(); else finish();
  }, 650);
}

function go(state) {
  const from = root.dataset.state;
  root.dataset.state = state;
  for (const s of ["home", "start", "play", "end"]) $(`fk-${s}`).hidden = s !== state;
  document.documentElement.toggleAttribute("data-story-run", state === "play");
  $("fk-hear").hidden = state !== "play";
  /* The path needs no Leave, but in a child's place it leads back to the child's page. */
  $("fk-leave").hidden = state === "home" && !inChildRoom();
  /* A lesson's place stays through its end, finished. */
  const placed = !!stop && PLACED.has(stop.kind) && (state === "play" || state === "end");
  root.classList.toggle("fk--free", placed && stop.kind === "play");
  root.classList.toggle("fk--word", placed && (stop.kind === "word" || stop.kind === "row"));
  root.classList.toggle("fk--row", placed && stop.kind === "row" && state === "play");
  scene.hidden = !placed;
  root.classList.toggle("fk--place", placed);
  clearTimeout(wait);
  if (state !== "play") fly.hidden = true;
  /* A lesson of the hands that is going is told when the child leaves it. */
  if (state !== "play" && state !== "end" && live) { if (live.stop) live.stop(); live = null; }
  $("fk-on").hidden = true;
  if (state !== "play") { drawHands(""); removeEventListener("keydown", realKey, true); }
  root.classList.toggle("fk--own", placed && stop.kind === "rest" && state === "play");
  root.classList.toggle("fk--live", placed && (stop.kind === "rest" || stop.kind === "echo"));
  /* Home shows the hill of the stop that is next; a lesson left unfinished goes back to its own hill. */
  if (state === "home") { hill = back || (from === "play" && stop && stop.hill) || nextStop().hill || 1; back = 0; drawHome(); }
}
/* A lesson of the hands that is going (firstkeys/echo.js, rest.js), or nothing. */
let live = null;

/* The kinds of stop whose lesson has a place: letters to find, words to make, Play, and the two lessons of the hands. */
const PLACED = new Set(["find", "word", "row", "play", "echo", "rest"]);
/* The hill in view: the one of the stop that is next. A story opened from a stop comes back to that stop's hill (?hill=2), once. */
let hill = 1, back = +new URLSearchParams(location.search).get("hill") || 0;
/* ---- the path ---- */
/* A phone, and a tablet held upright, have a tall path that is scrolled, a few stops at a time. */
const isTall = () => innerWidth < 620 || (innerWidth < 1000 && innerHeight > innerWidth);
/* What a screen reader is told of a stop: its letters, as the keys have them. */
const says = (st) => (st.kind === "story" ? st.title : st.kind === "row" ? st.words.join(", ") : st.kind === "echo" ? "Echo" : st.kind === "rest" ? "Rest" : st.kind === "play" ? "Play" : st.kind === "name" ? "Letters" : st.kind === "bumps" ? `Two bumps, ${st.letters.map(big).join(" and ")}` : st.kind === "word" ? st.words.join(", ") : st.letters.map(big).join(" "));
const nextStop = () => { const done = readDone(); return LIST.find((st) => !done.includes(st.id)) || LIST[LIST.length - 1]; };
function drawHome() {
  const box = $("fk-path"), tall = isTall(), done = readDone();
  box.dataset.tall = tall;
  /* A tall path shows whole stops: its height is so many of them as there is room for. */
  if (tall) { const one = TALL_STEP * box.clientWidth / 600, room = innerHeight - box.getBoundingClientRect().top - 150; box.style.setProperty("--tall", `${Math.max(2, Math.floor(room / one)) * one}px`); }
  box.innerHTML = home(LIST, done, { tall, layout, says, hill, ways: ["Next", "Back"] });
  /* The wide hill is as tall as its stops need, so its width follows from the height there is. */
  if (!tall) { const [, , w, h] = box.firstElementChild.getAttribute("viewBox").split(" "); box.style.setProperty("--ratio", (w / h).toFixed(3)); }
  /* The way to the other hill. */
  for (const a of box.querySelectorAll("[data-hill]")) {
    const to = () => { hill = +a.dataset.hill; drawHome(); const b = $("fk-path").querySelector("[data-hill]"); if (b) b.focus({ preventScroll: true }); };
    a.addEventListener("click", to);
    a.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); to(); } });
  }
  for (const a of box.querySelectorAll("[data-stop]")) {
    const st = LIST.find((x) => x.id === a.dataset.stop);
    if (done.includes(st.id)) a.setAttribute("aria-description", "Done");
    a.addEventListener("click", () => open(st));
    a.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); open(st); } });
  }
  /* The stop that is next is in view, and the light sits on it. */
  const now = box.querySelector(".fkp-stop.is-now");
  /* The stop that is next stands lowest of those in view, whole, with the stops after it above. */
  if (now && tall) { const k = box.clientWidth / 600, r = now.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollTop = Math.max(0, Math.round(box.scrollTop + r.bottom - b.top + 34 * k - box.clientHeight)); }
  /* On a hill where nothing is next, a tall path starts at its foot, where the hill's first stop is. */
  if (!now && tall) box.scrollTop = box.scrollHeight;
  more();
  requestAnimationFrame(() => { if (root.dataset.state !== "home") return; if (now) flyTo(now.querySelector(".fkp-mark")); else fly.hidden = true; });
}
/* While more of the path lies above, the camp's light shows at the top edge. */
function more() { const box = $("fk-path"); $("fk-more").hidden = !(box.dataset.tall === "true" && box.scrollTop > 40); }
/* The lessons of the second hill teach the hands, and need keys to feel. On a screen with none, the stop shows its place and says so; the first real key begins it. */
function realKey(e) {
  if (!e.code || e.repeat) return;
  removeEventListener("keydown", realKey, true);
  e.preventDefault(); e.stopPropagation();
  began = e; hasKeys = true;
  open(stop.was);
}
let hasKeys = !touch;
/* The way on from a stop that wants keys: the next stop not done that needs none, or the path. */
$("fk-on").addEventListener("click", () => { const done = readDone(), st = LIST.find((x) => (x.hill || 1) === 1 && !done.includes(x.id)); removeEventListener("keydown", realKey, true); if (st) open(st); else { hill = 1; stop = null; go("home"); } });
function needsKeys(st) {
  scene.innerHTML = place(st.kind === "bumps" ? "echo" : st.kind, homeKeys(layout));
  scene.firstElementChild.setAttribute("viewBox", view(innerWidth));
  steps = []; stop = { ...st, kind: "play", waits: true, was: st };
  go("play");
  fly.hidden = true; $("fk-hear").hidden = true; $("fk-tiles").hidden = true; board.hidden = true;
  $("fk-ask").textContent = "This one needs a real keyboard.";
  $("fk-on").hidden = false;
  addEventListener("keydown", realKey, true);
}
function open(st) {
  board.hidden = false;
  if ((st.hill || 1) > 1 && !hasKeys) return needsKeys(st);
  stop = st;
  if (st.kind === "bumps") return startBumps();
  if (st.kind === "find") return startFind();
  if (st.kind === "word") return startWord();
  if (st.kind === "play") return startPlay();
  if (st.kind === "row") return startRow();
  /* The story written for the middle row is a picture story, on its own page. The stop is done once it is opened. */
  if (st.kind === "story") { markDone(st.id); location.href = `${st.href}&hill=${st.hill}`; return; }
  if (st.kind === "echo") return startLive(startEcho);
  if (st.kind === "rest") return startLive(startRest);
  /* A child's place knows the name. Elsewhere a grown person types it first. */
  if (inChildRoom() && $("fk-name").value.trim()) return startName();
  go("start");
  $("fk-name").focus();
}
/* Echo and Rest: each runs itself, in its place, and tells the page when it is done. The page gives it the voice, the notes, the light, and the one line of words. */
function startLive(start) {
  last = () => open(stop);
  scene.innerHTML = place(stop.kind, homeKeys(layout));
  scene.firstElementChild.setAttribute("viewBox", view(innerWidth));
  steps = []; at = 0; resting = false; told = new Set();
  readySound();
  go("play");
  makeVoice();
  $("fk-hear").hidden = false;
  $("fk-tiles").hidden = true;
  fly.hidden = true;
  $("fk-live").replaceChildren();
  live = start({
    scene, stage: $("fk-live"), layout, keys: homeKeys(layout), touch: false, still, big,
    say, note: (i, high) => setTimeout(() => note(i, high), 0), flyTo, flyHide: () => { fly.hidden = true; },
    ask: (text) => { $("fk-ask").textContent = text; },
    done: () => { if (live && live.stop) live.stop(); live = null; $("fk-live").replaceChildren(); finish(); },
  });
  $("fk-ask").focus({ preventScroll: true });
}
/* Word and picture: three words, and each right key draws one more part of the thing its word names. */
function startWord() {
  last = startWord;
  scene.innerHTML = place(stop.place);
  scene.firstElementChild.setAttribute("viewBox", view(innerWidth));
  begin(wordSteps(stop.words), "");
}
/* The middle row in words: the same, with the two hands over the row, the right finger in brass, and the long key between words. */
function startRow() {
  last = startRow;
  scene.innerHTML = place(stop.place);
  scene.firstElementChild.setAttribute("viewBox", view(innerWidth));
  begin(rowSteps(stop.words, (ch) => fingerForKey(ch, layout)), "");
}
/* Play: no asking and no end. Any letter wakes its firefly for a moment, with its note; Leave ends it, and the stop is done from the first key. */
const AWAKE_MS = 2600;
function startPlay() {
  last = startPlay;
  scene.innerHTML = place("play", drawnRows(layout));
  scene.firstElementChild.setAttribute("viewBox", view(innerWidth));
  steps = []; at = 0; resting = false; told = new Set();
  readySound();
  go("play");
  makeVoice();
  $("fk-hear").hidden = true;
  $("fk-tiles").hidden = true;
  fly.hidden = true;
  $("fk-ask").textContent = "Press any key.";
  say("Press any key.");
  $("fk-ask").focus({ preventScroll: true });
}
function playKey(ch) {
  const f = scene.querySelector(`.fkp-h[data-ch="${CSS.escape(ch.toLowerCase())}"]`);
  if (!f) return;
  markDone(stop.id);
  f.classList.add("is-lit");
  clearTimeout(f.sleep); f.sleep = setTimeout(() => f.classList.remove("is-lit"), AWAKE_MS);
  const pet = scene.querySelector(".fkp-pet");
  if (pet) { pet.classList.add("is-glad"); setTimeout(() => pet.classList.remove("is-glad"), 420); }
  const n = +f.dataset.at;
  setTimeout(() => note(n % 8, n >= 8), 0);
}
function startFind() {
  last = startFind;
  scene.innerHTML = place(stop.place, stop.letters);
  scene.firstElementChild.setAttribute("viewBox", view(innerWidth));
  /* The place starts a hair lit, so that what warms with it is drawn once before the first key and not for the first time at it. */
  scene.firstElementChild.style.setProperty("--lit", ".01");
  begin(findSteps(stop.letters), "");
}
function begin(list, who) {
  steps = list; at = 0; name = who; resting = false; told = new Set();
  readySound();
  go("play");
  makeVoice();
  $("fk-hear").hidden = false;
  /* The tiles are the letters of the name; the bumps have none. */
  const tiles = stop && PLACED.has(stop.kind) ? [] : steps.filter((s) => s.lit && Number.isInteger(s.at));
  $("fk-tiles").replaceChildren(...tiles.map((s) => { const i = document.createElement("span"), c = document.createElement("b"), l = document.createElement("small"); putLetter(c, big(s.ch)); putLetter(l, s.ch); i.append(c, l); return i; }));
  $("fk-tiles").hidden = !tiles.length;
  scrollTo(0, 0);
  show();
  $("fk-ask").focus({ preventScroll: true });
}
/* The letters of the word being made stand as tiles: those done, the one wanted now, and those to come. */
function drawTiles(s) {
  const box = $("fk-tiles"), word = [...stop.words[s.word]];
  box.hidden = false;
  box.replaceChildren(...word.map((ch, i) => { const t = document.createElement("span"), c = document.createElement("b"), l = document.createElement("small"); putLetter(c, big(ch)); putLetter(l, ch); t.append(c, l); if (i < s.letter) t.className = "is-done"; else if (i === s.letter) t.className = "is-now"; return t; }));
}
function finish() {
  if (stop) markDone(stop.id);
  sitting++;
  go("end");
  if (!scene.hidden) { scene.firstElementChild.classList.add("is-done"); for (const h of scene.querySelectorAll(".fkp-h")) h.classList.remove("is-now"); [0, 2, 4, 7].forEach((n, i) => setTimeout(() => note(n, true), i * 130)); }
  $("fk-done").textContent = ends(name);
  /* After three lessons in one sitting, the way on is a kind stop, which a child may pass. */
  $("fk-out").textContent = sitting >= 3 ? "Done for today" : "Next";
  /* After a lesson of words the last word was just said, so the end waits a moment for it. */
  if (stop && (stop.kind === "word" || stop.kind === "row")) setTimeout(() => { if (root.dataset.state === "end") say(ends(name)); }, WORD_SAID_MS); else say(ends(name));
  $("fk-done").focus({ preventScroll: true });
}
const WORD_SAID_MS = 1100;

function startName() {
  const who = $("fk-name").value.trim(), list = nameSteps(asked(), layout);
  if (!list.length) {
    $("fk-note").textContent = "This keyboard has none of those letters. Try the two bumps.";
    $("fk-name").focus();
    return;
  }
  last = startName;
  stop = LIST.find((st) => st.kind === "name");
  begin(list, who);
}
function startBumps() { last = startBumps; stop = LIST.find((st) => st.kind === "bumps") || null; begin(bumpSteps(layout), $("fk-name").value.trim()); }

$("fk-name").addEventListener("input", drawCaps);
$("fk-form").addEventListener("submit", (e) => { e.preventDefault(); startName(); });
$("fk-leave").addEventListener("click", () => { if (voice) voice.stop(); if (root.dataset.state === "home") location.href = "/child/"; else go("home"); });
$("fk-out").addEventListener("click", () => { if (sitting >= 3 && inChildRoom()) location.href = "/child/"; else go("home"); });
$("fk-sound").addEventListener("change", (e) => { writePreference("firstKeysSound", e.target.checked); });
$("fk-again").addEventListener("click", () => last());
$("fk-hear").addEventListener("click", () => { if (live) { if (live.hear) live.hear(); return; } clearTimeout(wait); light(true); say(asks(steps[at])); $("fk-ask").focus({ preventScroll: true }); });
/* A lesson of the hands hears every key go down and come up, since its keys are held. */
addEventListener("keydown", (e) => { if (live && live.down && root.dataset.state === "play" && !e.ctrlKey && !e.metaKey && !e.altKey) { live.down(e); if (e.key.length === 1) { e.preventDefault(); e.stopPropagation(); if (!e.repeat && live.key) live.key(e.key.toLowerCase(), e); } } }, true);
addEventListener("keyup", (e) => { if (live && live.up) live.up(e); }, true);
$("fk-voice").addEventListener("change", (e) => { writePreference("firstKeysVoice", e.target.checked); $("fk-voice-note").textContent = ""; });

const emulator = prefs().layoutEmulate ? createEmulator({ getLayoutId: () => layout, isEnabled: () => true }) : null;
/* On the path, Enter or any letter begins the stop that is next: a child need not read or aim. */
addEventListener("keydown", (e) => {
  if (root.dataset.state !== "home" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.target.closest("a,button,input,select,textarea,dialog,[role=dialog],[role=button]") || document.querySelector("dialog[open]")) return;
  if (e.key !== "Enter" && !/^\p{L}$/u.test(e.key)) return;
  e.preventDefault();
  /* The key that begins a stop is not also a key of its lesson, nor one of the site's one-key shortcuts: a P or an R pressed here must not carry a child off to another page. So these two listeners hear a key first, and keep it. */
  e.stopPropagation();
  began = e;
  open(nextStop());
}, true);
let began = null;
addEventListener("keydown", (e) => {
  if (live && live.down) return;
  if (e === began || root.dataset.state !== "play" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const ch = (emulator && emulator.translate(e)) || e.key;
  /* Tab, Escape, and Enter keep their own work. Space would scroll. */
  if (ch === " " && e.target.tagName !== "BUTTON") e.preventDefault();
  if ([...ch].length !== 1 || (ch === " " && !(steps[at] && steps[at].space))) return;
  e.preventDefault();
  e.stopPropagation();
  press(ch);
}, true);

$("fk-voice").checked = prefs().firstKeysVoice !== false;
$("fk-sound").checked = prefs().firstKeysSound !== false;
if (inChildRoom()) $("fk-name").value = (getActive() || {}).name || "";
$("fk-point").innerHTML = HAND;
drawCaps();
drawBoard();
makeVoice();
$("fk-go").disabled = false;
/* A place is painted in full light, and flat where a device falls behind: if the middle frame of a lesson's first second takes longer than 45 ms, about 22 a second, the rest of the visit is flat. The first frames are left out, since a page that is starting stumbles on any device. */
export const SLOW_FRAME_MS = 45;
try { if (sessionStorage.getItem("gt:fk-flat")) root.dataset.paint = "flat"; } catch { /* no store: painted */ }
function watchFrames() {
  if (root.dataset.paint === "flat" || still()) return;
  const gaps = []; let was = 0, skip = 10;
  const tick = (t) => {
    if (was && skip-- <= 0) gaps.push(t - was);
    was = t;
    if (gaps.length < 41) requestAnimationFrame(tick);
    else if (gaps.sort((a, b) => a - b)[20] > SLOW_FRAME_MS) { root.dataset.paint = "flat"; try { sessionStorage.setItem("gt:fk-flat", "1"); } catch { /* this visit only */ } }
  };
  requestAnimationFrame(tick);
}
scene.addEventListener("transitionstart", watchFrames, { once: true });
let wide = isTall();
addEventListener("resize", () => {
  if (!scene.hidden && scene.firstElementChild) scene.firstElementChild.setAttribute("viewBox", view(innerWidth)); if (root.dataset.state === "home" && wide !== isTall()) { wide = isTall(); drawHome(); } else if (root.dataset.state === "home") { const now = $("fk-path").querySelector(".fkp-stop.is-now .fkp-mark"); if (now) flyTo(now); } });
$("fk-path").addEventListener("scroll", () => { more(); const now = $("fk-path").querySelector(".fkp-stop.is-now .fkp-mark"); if (now && root.dataset.state === "home") flyTo(now); }, { passive: true });
go("home");
root.dataset.ready = "";
