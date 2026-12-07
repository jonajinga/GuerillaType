/* The 911 dispatcher mode's page (release 265; src/dispatcher.njk).

   SETUP   Two choices, kept on this device: the call at the voice's
           speed, faster, or played once (no Play again); and the
           spelling alphabet a caller spells a name in.
   CALL    Take a call draws the next scenario from a shuffled bag (all
           of them before any comes again) with a new seed, so the
           address, number and name are new each time. The clock starts
           as the call does, the moment two-way talk would begin. The
           device's own voice reads the caller's lines one after another
           (a11y/speech.js finds it); a browser that cannot speak shows
           the lines instead. Tab, or Enter, moves to the next field;
           Enter in the last one, or Send, ends the call.
   RESULT  Scored by dispatcher/calls.js scoreCall: help can be sent or
           not, the share of the points, the time against the
           standard's target, the speed, and the urgent detail caught or
           missed, then each item with what was typed and what was said.

   window.__dispatcher holds the call for the gate
   (scripts/check-dispatcher.mjs). */

import { makeCall, scoreCall, callWpm, answers, plain, SCENARIOS, FIELDS, alphabetOf } from "../dispatcher/calls.js";
import { loadVoices, pickVoice, speechPrefs, synth, createSpeaker } from "../a11y/speech.js";
import { getActive } from "../profiles.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { activeClock } from "../engine/active-time.js";
import { reportService, reportTime, preloadTotals } from "../service-report.js";
import { sentences } from "../util/service-line.js";

const $ = (id) => document.getElementById(id);
const KEY = "gt:dispatcher";
const FASTER = 1.25;
const PLAYS = ["normal", "faster", "once"];

const profile = getActive() || {};
const sp = speechPrefs(profile.preferences || {});
const views = { setup: $("dispatcher-setup"), call: $("dispatcher-call"), result: $("dispatcher-result") };
const startForm = $("dispatcher-start"), form = $("dispatcher-form");
const inputs = FIELDS.map(([id]) => $(`dispatcher-${id}`));

/* ---------------------------------------------------------------- this device's choices */
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...v })); } catch { /* kept for this visit only */ } }
const kept = load();
if (PLAYS.includes(kept.play)) startForm.elements.play.value = kept.play;
if (kept.alphabet) startForm.elements.alphabet.value = alphabetOf(kept.alphabet);

/* The next scenario: every one once, in a shuffled order, before any again. */
function nextIndex() {
  let bag = Array.isArray(load().bag) ? load().bag.filter((n) => Number.isInteger(n) && n >= 0 && n < SCENARIOS.length) : [];
  if (!bag.length) {
    bag = SCENARIOS.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  const n = bag.shift();
  save({ bag });
  return n;
}

/* ---------------------------------------------------------------- the voice */
let voice = null, voiceReady = null;
const canSpeak = () => !!synth();
function findVoice() {
  if (!voiceReady) voiceReady = loadVoices().then((all) => { voice = pickVoice(all, "en", sp.voices.en); return voice; });
  return voiceReady;
}
const voiceLine = $("dispatcher-voice"), sample = $("dispatcher-sample");
if (!canSpeak()) {
  voiceLine.textContent = "This browser cannot speak, so the caller's words are shown instead.";
  sample.disabled = true;
} else {
  findVoice().then((v) => {
    if (v) voiceLine.textContent = `The English voice on this device is ${v.name}.`;
    else { voiceLine.textContent = "Your browser has no English voice on this device, so the caller's words are shown instead."; sample.disabled = true; }
  });
}
let speaker = null;
sample.addEventListener("click", () => {
  if (speaker) speaker.stop();
  speaker = createSpeaker({ ...sp, level: "sentences", lang: "en" });
  speaker.say("This is the voice of the caller.");
});

/* Lines one after another. Each play has its own number, so a line
   still ending from the play before cannot end this one. */
let playNo = 0;
function hush() { playNo++; const s = synth(); if (s) try { if (s.speaking || s.pending) s.cancel(); } catch { /* nothing to stop */ } }
addEventListener("pagehide", hush);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") hush(); });
function play(lines, rate, onEnd) {
  const s = synth();
  const busy = (() => { try { return !!(s.speaking || s.pending); } catch { return false; } })();
  hush();
  const mine = playNo;
  const utter = (text) => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.rate = Math.min(2, rate);
    u.volume = sp.volume;
    return u;
  };
  /* A moment after a cancel, and a silent line first, so no engine
     clips the caller's first word (the lesson of a11y/speech.js). */
  setTimeout(() => {
    if (mine !== playNo) return;
    const wake = utter(" ");
    wake.volume = 0;
    try { s.speak(wake); } catch { /* the lines follow */ }
    lines.forEach((text, i) => {
      const u = utter(text);
      if (i === lines.length - 1) u.onend = u.onerror = () => { if (mine === playNo) onEnd(); };
      try { s.speak(u); } catch { if (i === lines.length - 1) onEnd(); }
    });
  }, busy ? 80 : 0);
}

/* ---------------------------------------------------------------- a call */
let call = null, t0 = 0, tick = 0, choice = { play: "normal", alphabet: "nato" }, spoken = false;

/* ---------------------------------------------------------------- time typed
   One measure of time typing (release 311; engine/active-time.js): a
   call's typing time is its keystrokes' gaps, each one second at most,
   so listening to the caller counts nothing. A key that types is a key;
   one that deletes takes a key back, so 103 keys with 3 deleted is 97%
   accuracy. Pasted text is not typing and counts nothing. The call's
   points go to Service, and its time to site totals and to Stats' totals
   of time typed (service-report.js, addTypedTime), when it is sent or
   left with the page. A call is no run, so none is counted. */
let typing = null, strokes = { keys: 0, gone: 0 };
function startTyping() { typing = activeClock(); strokes = { keys: 0, gone: 0 }; preloadTotals(); }
form.addEventListener("beforeinput", (e) => {
  if (!typing || !call) return;
  const kind = String(e.inputType || "");
  if (kind.startsWith("insertFromPaste") || kind === "insertFromDrop") return;
  if (kind.startsWith("insert")) strokes.keys++;
  else if (kind.startsWith("delete")) strokes.gone++;
  else return;
  typing.key(performance.now());
});
function reportTyping() {
  if (!typing) return null;
  const clock = typing;
  typing = null;
  if (!clock.ms) return null;
  const acc = strokes.keys ? Math.max(0, strokes.keys - strokes.gone) / strokes.keys * 100 : 0;
  reportTime(clock.ms, { even: clock.even });
  return reportService({ activeMs: clock.ms, acc, keys: strokes.keys + strokes.gone, even: clock.even, run: true, stats: true });
}
addEventListener("pagehide", () => { if (call && !views.call.hidden) reportTyping(); });
const status = $("dispatcher-status"), clock = $("dispatcher-clock"), again = $("dispatcher-again"), words = $("dispatcher-words");
const mmss = (secs) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;
const elapsed = () => (performance.now() - t0) / 1000;

function show(name) {
  for (const [k, el] of Object.entries(views)) el.hidden = k !== name;
}

function speakCall() {
  status.textContent = "The caller is speaking.";
  play(call.lines, sp.rate * (choice.play === "faster" ? FASTER : 1), () => {
    status.textContent = choice.play === "once" ? "The call has ended. It plays once." : "The caller has finished. Play again to hear it once more.";
  });
}

async function takeCall() {
  const f = new FormData(startForm);
  choice = { play: PLAYS.includes(f.get("play")) ? f.get("play") : "normal", alphabet: alphabetOf(f.get("alphabet")) };
  save(choice);
  call = makeCall(nextIndex(), Math.floor(Math.random() * 2 ** 31), choice.alphabet);
  window.__dispatcher = { call, choice };
  for (const el of inputs) el.value = "";
  $("dispatcher-screen").textContent = call.screen.record;
  again.hidden = choice.play === "once";
  words.hidden = true;
  words.replaceChildren();
  show("call");
  inputs[0].focus();
  reportTyping();
  startTyping();
  t0 = performance.now();
  clock.textContent = "0:00";
  clearInterval(tick);
  tick = setInterval(() => { clock.textContent = mmss(elapsed()); }, 250);
  spoken = canSpeak() && !!(await findVoice());
  if (spoken) speakCall();
  else {
    /* No voice: the caller's words, shown, so the call can still be taken. */
    status.textContent = "This browser cannot speak, so the caller's words are shown.";
    for (const line of call.lines) { const p = document.createElement("p"); p.textContent = line; words.append(p); }
    words.hidden = false;
  }
}

startForm.addEventListener("submit", (e) => { e.preventDefault(); takeCall(); });
again.addEventListener("click", () => { if (call && spoken && choice.play !== "once") speakCall(); });

/* Enter moves on as Tab does; in the last field it sends. */
inputs.forEach((el, i) => el.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  if (i < inputs.length - 1) inputs[i + 1].focus();
  else form.requestSubmit();
}));

/* ---------------------------------------------------------------- the result */
const ITEM_NAMES = {
  address: "Address", callback: "Callback number", what: "What happened", hurt: "How many need care", name: "Caller's name",
  complete: "Every field, and the urgent detail", accurate: "Key words spelled right",
};
/* "a", "a and b", "a, b, and c". */
const list = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs.at(-1)}`);
const said = (label, text) => { const dd = document.createElement("dd"); dd.textContent = `${label}: ${text}`; return dd; };

function finish() {
  if (!call) return;
  hush();
  clearInterval(tick);
  const secs = elapsed();
  const typed = Object.fromEntries(FIELDS.map(([id], i) => [id, inputs[i].value]));
  const chars = Object.values(typed).reduce((n, v) => n + Array.from(v).length, 0);
  const s = scoreCall(call, typed, secs);
  const svc = reportTyping();
  const right = answers(call);
  const unit = speedUnit(profile);

  $("dispatcher-verdict").textContent = s.dispatchable ? "Ready to send help" : "Help can't be sent";
  const why = { address: "the address", cross: "the cross street", callback: "the callback number" };
  $("dispatcher-why").textContent = s.dispatchable
    ? (s.addressClose
      ? `The callback number matches, and the address is enough to send help, for half its points: ${[s.streetClose && "a street's name has one letter wrong", s.crossOff && "the cross street is missing or does not match"].filter(Boolean).join(", and ")}.`
      : "The address and the callback number match what the caller said.")
    : `${list(s.why.map((w) => why[w])).replace(/^./, (c) => c.toUpperCase())} ${s.why.length > 1 ? "do" : "does"} not match what the caller said.`;
  /* The call's service points (util/service-line.js), drawn with the result. */
  const svcLine = $("dispatcher-service");
  const svcText = svc && svc.text ? sentences(svc.text, svc.line) : "";
  svcLine.textContent = svcText;
  svcLine.hidden = !svcText;
  $("dispatcher-score").textContent = `${s.percent}%`;
  $("dispatcher-points").textContent = `${s.points} of ${s.possible} points`;
  $("dispatcher-time").textContent = mmss(s.seconds);
  $("dispatcher-target").textContent = `${s.inTime ? "Within" : "Over"} the ${s.target} seconds asked for`;
  $("dispatcher-speed").textContent = speedText(callWpm(chars, secs), unit);
  $("dispatcher-urgent").textContent = s.urgentCaught ? "Caught" : "Missed";
  $("dispatcher-urgent-what").textContent = call.urgent;

  const dl = $("dispatcher-record");
  dl.replaceChildren();
  const typedText = (v) => (String(v).trim() ? String(v).trim() : "nothing");
  for (const item of s.items) {
    const wrap = document.createElement("div");
    wrap.className = `dispatcher__item${item.ok ? "" : item.close ? " dispatcher__item--close" : " dispatcher__item--missed"}`;
    const dt = document.createElement("dt");
    const name = document.createElement("span");
    name.textContent = ITEM_NAMES[item.id];
    const pts = document.createElement("span");
    pts.className = "dispatcher__points";
    pts.textContent = `${item.points} of ${item.possible}${item.close ? ", close" : ""}`;
    dt.append(name, pts);
    wrap.append(dt);
    if (item.id === "address") {
      wrap.append(said("You typed", typedText(typed.address)), said("Standard form", right.address));
      if (call.cross || plain(typed.cross)) wrap.append(said("Cross street typed", typedText(typed.cross)), said("Cross street", call.cross ? right.cross : "none named"));
    } else if (item.id === "callback") wrap.append(said("You typed", typedText(typed.callback)), said("The caller's number", right.callback));
    else if (item.id === "what") wrap.append(said("You typed", typedText(typed.what)), said("Key words", call.natureWords.join(", ")));
    else if (item.id === "hurt") wrap.append(said("You typed", typedText(typed.hurt)), said("The caller said", String(call.hurt)));
    else if (item.id === "name") wrap.append(said("You typed", typedText(typed.name)), said("The caller said", right.name));
    else if (item.id === "complete") wrap.append(said("What happened typed", typedText(typed.what)), said("Hazards typed", typedText(typed.hazards)), said("Urgent detail", `${call.urgent} (key words: ${call.urgentWords.join(", ")})`));
    else if (item.id === "accurate") wrap.append(said("Words with a slip", String(s.slips)));
    dl.append(wrap);
  }
  window.__dispatcher = { call, choice, score: s, typed };
  show("result");
  $("dispatcher-verdict").focus();
}
form.addEventListener("submit", (e) => { e.preventDefault(); finish(); });

$("dispatcher-next").addEventListener("click", takeCall);
$("dispatcher-change").addEventListener("click", () => {
  call = null;
  show("setup");
  startForm.querySelector("button[type=submit]").focus();
});
