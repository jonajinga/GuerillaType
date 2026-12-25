/* First keys, on the page (src/first-keys.njk). Which key comes next, and
   the words for it, are firstkeys/steps.js. This shows the key, listens
   for it, and says it with the device's own voice (a11y/speech.js, which
   uses no voice that runs on a server). Nothing here counts, times, keeps,
   or sends anything: one preference holds whether the voice is on. */

import { getActive } from "../profiles.js";
import { asks, big, bumpSteps, drawnRows, ends, lettersOf, nameSteps, shows } from "../firstkeys/steps.js";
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

/* ---- the voice ---- */
function makeVoice() {
  if (voice) voice.stop();
  voice = null;
  $("fk-hear").hidden = root.dataset.state !== "play";
  if (mute || !$("fk-voice").checked) { $("fk-ask").removeAttribute("aria-live"); $("fk-ask").setAttribute("role", "status"); paintHear(); return; }
  $("fk-ask").removeAttribute("role");
  const p = speechPrefs(prefs());
  voice = createSpeaker({ level: "words", rate: Math.min(p.rate, 1) * .9, volume: p.volume, voices: p.voices, lang: "en", onNoVoice: () => { mute = true; voice = null; paintHear(); $("fk-note").textContent = "This device has no voice. A hand points to each key."; $("fk-ask").setAttribute("role", "status"); } });
  paintHear();
}
/* The button says what it does: it lights the key, and says it where there is a voice. */
const paintHear = () => { $("fk-hear-label").textContent = voice ? "Again" : "Show me"; $("fk-hear").toggleAttribute("data-voice", !!voice); };
const say = (line) => { if (voice) voice.say(line); };

/* ---- the start, drawn ---- */
/* The letters of the name stand as the keys a child will find, and the two
   keys with bumps are their own button, for who cannot read its name. */
const cap = (ch, bump) => { const e = document.createElement("span"); e.className = "fk__keycap"; e.textContent = big(ch); if (bump) e.dataset.bump = ""; return e; };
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
function drawBumps() {
  const two = bumpSteps(layout).slice(0, 2).map((s) => s.ch), pair = document.createElement("span");
  pair.className = "fk__pair";
  pair.setAttribute("aria-hidden", "true");
  pair.append(...two.map((ch) => cap(ch, true)));
  $("fk-bumps").replaceChildren(pair);
  $("fk-bumps").setAttribute("aria-label", `Two bumps, ${two.map(big).join(" and ")}`);
}

/* ---- the keyboard ---- */
function drawBoard() {
  const rows = drawnRows(layout), wide = Math.max(...rows.map((r) => r.in + r.keys.length));
  board.style.setProperty("--wide", wide);
  board.replaceChildren(...rows.map((r) => {
    const row = document.createElement("div");
    row.className = "fk__row";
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
      if (k.letter) e.firstChild.textContent = big(k.ch);
      row.append(e);
    }
    return row;
  }));
  if (!touch) board.setAttribute("aria-hidden", "true");
}
function light(on) {
  lit = on;
  const ch = steps[at] && steps[at].ch;
  for (const e of board.querySelectorAll(".fk__cap")) {
    const now = on && e.dataset.ch === ch;
    e.classList.toggle("is-lit", now);
    e.querySelector(".fk__hand")?.remove();
    if (now) e.insertAdjacentHTML("beforeend", HAND);
  }
}

/* ---- one key after another ---- */
function show() {
  const s = steps[at];
  $("fk-big").textContent = big(s.ch);
  $("fk-small").textContent = s.ch;
  $("fk-ask").textContent = asks(s);
  root.classList.remove("is-right");
  for (const [i, t] of [...$("fk-tiles").children].entries()) t.classList.toggle("is-now", i === s.at);
  light(s.lit);
  say(asks(s));
}
function press(ch) {
  const s = steps[at];
  if (root.dataset.state !== "play" || resting || !s) return;
  if (ch.toLowerCase() !== s.ch) {
    /* No word for the mistake: the right key is shown again. */
    light(true);
    $("fk-ask").textContent = shows(s);
    say(shows(s));
    return;
  }
  resting = true;
  root.classList.add("is-right");
  const tile = $("fk-tiles").children[s.at];
  if (tile) tile.classList.add("is-done");
  setTimeout(() => {
    resting = false;
    if (root.dataset.state !== "play") return;
    at++;
    if (at < steps.length) show(); else finish();
  }, 650);
}

function go(state) {
  root.dataset.state = state;
  for (const s of ["start", "play", "end"]) $(`fk-${s}`).hidden = s !== state;
  document.documentElement.toggleAttribute("data-story-run", state === "play");
  $("fk-hear").hidden = state !== "play";
}
function begin(list, who) {
  steps = list; at = 0; name = who; resting = false;
  go("play");
  makeVoice();
  $("fk-hear").hidden = false;
  /* The tiles are the letters of the name; the bumps have none. */
  const tiles = steps.filter((s) => s.lit && Number.isInteger(s.at));
  $("fk-tiles").replaceChildren(...tiles.map((s) => { const i = document.createElement("span"); i.textContent = big(s.ch); const l = document.createElement("small"); l.textContent = s.ch; i.append(l); return i; }));
  $("fk-tiles").hidden = !tiles.length;
  scrollTo(0, 0);
  show();
  $("fk-ask").focus({ preventScroll: true });
}
function finish() {
  go("end");
  $("fk-done").textContent = ends(name);
  say(ends(name));
  $("fk-done").focus({ preventScroll: true });
}

function startName() {
  const who = $("fk-name").value.trim(), list = nameSteps(asked(), layout);
  if (!list.length) {
    $("fk-note").textContent = "This keyboard has none of those letters. Try the two bumps.";
    $("fk-name").focus();
    return;
  }
  last = startName;
  begin(list, who);
}
function startBumps() { last = startBumps; begin(bumpSteps(layout), $("fk-name").value.trim()); }

$("fk-name").addEventListener("input", drawCaps);
$("fk-form").addEventListener("submit", (e) => { e.preventDefault(); startName(); });
$("fk-bumps").addEventListener("click", startBumps);
$("fk-again").addEventListener("click", () => last());
$("fk-hear").addEventListener("click", () => { light(true); say(asks(steps[at])); $("fk-ask").focus({ preventScroll: true }); });
$("fk-voice").addEventListener("change", (e) => { writePreference("firstKeysVoice", e.target.checked); $("fk-note").textContent = ""; });

const emulator = prefs().layoutEmulate ? createEmulator({ getLayoutId: () => layout, isEnabled: () => true }) : null;
addEventListener("keydown", (e) => {
  if (root.dataset.state !== "play" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const ch = (emulator && emulator.translate(e)) || e.key;
  /* Tab, Escape, and Enter keep their own work. Space would scroll. */
  if (ch === " " && e.target.tagName !== "BUTTON") e.preventDefault();
  if ([...ch].length !== 1 || ch === " ") return;
  e.preventDefault();
  press(ch);
});

$("fk-voice").checked = prefs().firstKeysVoice !== false;
if (inChildRoom()) {
  $("fk-name").value = (getActive() || {}).name || "";
  $("fk-leave").href = $("fk-out").href = "/child/";
}
/* The bumps are felt, so they wait for a real keyboard. */
$("fk-bumps").hidden = touch;
$("fk-point").innerHTML = HAND;
drawCaps();
drawBumps();
drawBoard();
makeVoice();
$("fk-go").disabled = $("fk-bumps").disabled = false;
root.dataset.ready = "";
