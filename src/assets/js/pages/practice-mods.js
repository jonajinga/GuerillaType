/* Test modifiers on the page (plans/options.md, section 2): the view they
   ask for, and the Modifiers dialog beside the test, which holds the
   one picker (pages/mods-picker.js; plans/quiet.md, S6). The list, the
   rules for combining and the changes to the words are in
   engine/modifiers.js; saving is util/mods-pref.js, which the Modifiers
   group in Settings uses too.

   THE VIEW. The text carries data-mods with the view modifiers in force
   ("fade mirror"), and css/partials/components/modifiers.css draws them.
   Nothing there changes the size of a letter or a line, so the
   renderer's positions stay good and a keystroke pays nothing for it:
   words are hidden with visibility or opacity, which keep their room,
   and a mirrored or upside-down text is a transform on the text box,
   which the renderer measures around (renderer.js, tt-text--flipped).
   The words the view needs marked (the one the cursor is in, the ones
   it has left) are the renderer's own marks (_markWord), so the page
   asks for them whenever such a modifier is on. What a screen reader
   reads is the engine's text, not the drawing (a11y/test-reader.js),
   so a mirrored or hidden view leaves its words line as it was.

   Motion: words that fade and words that Memory hides go over a short
   fade; with reduced motion they go at once (modifiers.css, and
   base.css cuts every transition then). The motion modifiers (swaying,
   turning and shaking text, turning letters, a moving background) move
   only when chosen, each under a warning in its group, and never while
   the device asks for reduced motion. Nothing flashes or strobes, by
   design (notes/modifiers.md).

   Release 111: letters in reverse and shuffled letters set each word's
   letters in a new order with flexbox's order, which moves only the
   drawing: the letters stay in the page in their own order, so the
   engine, a screen reader and the renderer's measure (which reads where
   each letter is drawn, so the cursor goes to the letter to type) are
   all right. Missing letters, every other word hidden and blurred words
   ahead use color, visibility and a blur, which keep each letter's room.
   Breathing text and wavy letters are two more motion modifiers. */

import { MODIFIERS, modifierById, idleReason, clashText, modsWords, memorySeconds } from "../engine/modifiers.js";
import { profileMods, writeModifier, writeModOption, slotValues, fillSlotSelect } from "../util/mods-pref.js";
import { mountModsPicker } from "./mods-picker.js";

/* Every modifier that is not about the words is drawn from data-mods:
   the view, motion, listening, the keys and the run. */
const VIEW = new Set(MODIFIERS.filter((m) => m.kind !== "words").map((m) => m.id));
/* The ones that turn or move the text box, which the renderer measures
   without (tt-text--flipped). */
const TURNS = new Set(["mirror", "upsideDown", "sway", "spin", "shake", "spinLetters", "breathe", "wave"]);
/* The view modifiers that need the renderer to mark words. */
const MARKS = new Set(["fade", "hideAhead", "oneWord", "readAhead", "memory", "listenOnly", "everyOther", "blurAhead"]);
export const needsWordMarks = (ids) => (ids || []).some((id) => MARKS.has(id));

let memoryTimer = 0;
/* Draw the view of these modifiers on a text element. Called as each
   run starts, before the engine draws its words. */
export function paintView(textEl, ids, set) {
  if (!textEl) return;
  clearTimeout(memoryTimer);
  const view = (ids || []).filter((id) => VIEW.has(id));
  if (view.length) textEl.dataset.mods = view.join(" ");
  else delete textEl.dataset.mods;
  if (view.includes("hideAhead")) textEl.dataset.ahead = String(set.ahead);
  else delete textEl.dataset.ahead;
  if (view.includes("readAhead")) textEl.dataset.read = String(set.hidden);
  else delete textEl.dataset.read;
  textEl.classList.toggle("tt-text--flipped", view.some((id) => TURNS.has(id)));
  delete textEl.dataset.memory;
}

/* Memory: the words show, then hide. Returns the seconds they show. */
export function startMemory(textEl, wordCount) {
  clearTimeout(memoryTimer);
  const secs = memorySeconds(wordCount);
  textEl.dataset.memory = "shown";
  memoryTimer = setTimeout(() => { if (textEl.dataset.memory === "shown") textEl.dataset.memory = "gone"; }, secs * 1000);
  return secs;
}
export function stopMemory() { clearTimeout(memoryTimer); }

/* Spoken words and Listen only: the browser's own speech, with a voice
   for the run's language when the device has one. Nothing is fetched
   and nothing leaves the device beyond what the browser's speech does
   itself. Returns whether the word was handed to the speech. */
export function speechAvailable() {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
}
/* The voices load after the page in some browsers: ask early. */
if (speechAvailable()) { try { window.speechSynthesis.getVoices(); } catch {} }
/* Only a voice of the device's own (localService): some browsers offer
   voices that send the text to a server, and the words of a test stay
   on the device. One for the language when there is one, else any. */
function localVoice(lang) {
  let voices = [];
  try { voices = window.speechSynthesis.getVoices() || []; } catch {}
  const own = voices.filter((v) => v && v.localService);
  const base = String(lang || "en").toLowerCase().split("-")[0];
  return own.find((v) => String(v.lang || "").toLowerCase().split("-")[0] === base) || own[0] || null;
}
export function speakWord(word, locale) {
  if (!speechAvailable() || !word) return false;
  try {
    const lang = locale || document.documentElement.lang || "en";
    const voice = localVoice(lang);
    if (!voice) return false;
    const u = new SpeechSynthesisUtterance(word);
    u.voice = voice;
    u.lang = voice.lang || lang;
    u.rate = 0.95;
    /* Only what is speaking or queued: an empty cancel clips the next line. */
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}
export function stopSpeaking() {
  try { const s = speechAvailable() && window.speechSynthesis; if (s && (s.speaking || s.pending)) s.cancel(); } catch {}
}

/* "backward, mirrored" for a button or a line; "none" for none. */
export function modsList(set, ids = null) {
  const w = modsWords(set, ids);
  return w.length ? w.join(", ") : "";
}

/* ── The dialog ──────────────────────────────────────────────────────
   The picker inside it is the one Settings has (partials/mods-picker.njk,
   pages/mods-picker.js draws it); this saves what it changes.

   mountModsDialog({ dialog, form, mode, current, adopt, onClose })
     mode()     the test's mode, for "Not for this test" notes;
     current()  the set in force (the address's, for this visit, or the
                profile's);
     adopt()    called before the first change when the set in force is
                the address's, to store it as the person's own, as a
                toggle of the extras does (practice-boot.js);
     onClose({ words, any })  after it closes: whether a change touched
                the words, and whether anything changed at all.
   Returns { open(opener, viaKeyboard), sync() }. */
const WORD_OPTIONS = /^(modList\d|modLetter)$/;
export function mountModsDialog({ dialog, form, mode, current, adopt, onClose }) {
  if (!dialog || !form) return { open() {}, sync() {} };
  let opener = null, byKeyboard = false, words = false, any = false;
  /* The set the switches show: the one in force until the first change,
     the profile's after it. */
  let shown = null;
  const picker = mountModsPicker(form.querySelector("[data-mods]"), {
    idle: (id) => idleReason(id, mode(), shown || current()),
  });

  const setVal = (name, v) => {
    const el = form.elements.namedItem(name);
    if (el && el.value !== String(v)) el.value = String(v);
  };
  function paintRows(set) {
    shown = set;
    for (const box of form.querySelectorAll('[data-mod-row] input[type="checkbox"]')) {
      const on = set.on.includes(box.name);
      if (box.checked !== on) box.checked = on;
    }
    picker.refresh();
  }
  function fill() {
    for (const sel of form.querySelectorAll("select[data-fill]")) fillSlotSelect(sel);
    const set = current();
    setVal("modAhead", set.ahead);
    setVal("modReadAhead", set.hidden);
    setVal("modLetter", set.letter);
    setVal("modLayoutEvery", set.every);
    slotValues(set.layouts).forEach((v, i) => setVal(`modLayout${i + 1}`, v));
    slotValues(set.lists).forEach((v, i) => setVal(`modList${i + 1}`, v));
    paintRows(set);
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", (e) => {
    const el = e.target;
    if (!el || !el.name) return;
    if (adopt) adopt();
    if (el.type === "checkbox" && modifierById(el.name)) {
      const off = writeModifier(el.name, el.checked);
      if (modifierById(el.name).kind === "words") words = true;
      any = true;
      paintRows(profileMods());
      picker.say(off.length ? clashText(el.name, off) : "");
      return;
    }
    if (el.tagName === "SELECT") {
      writeModOption(el.name, el.value);
      if (WORD_OPTIONS.test(el.name)) words = true;
      any = true;
      const set = profileMods();
      /* A slot left empty closes up: show the list as it was kept. */
      if (/^modLayout\d$/.test(el.name)) slotValues(set.layouts).forEach((v, i) => setVal(`modLayout${i + 1}`, v));
      if (/^modList\d$/.test(el.name)) slotValues(set.lists).forEach((v, i) => setVal(`modList${i + 1}`, v));
      paintRows(set);
    }
  });
  dialog.querySelector("#tt-mods-close")?.addEventListener("click", () => dialog.close());
  // A click on the dimmed page around the dialog closes it.
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", async () => {
    for (const b of document.querySelectorAll("[aria-controls='tt-mods-dialog'][aria-expanded]")) b.setAttribute("aria-expanded", "false");
    const changed = { words, any };
    words = any = false;
    const back = opener && opener.isConnected && opener.offsetParent ? opener : null;
    await onClose(changed, { back: byKeyboard ? back : null });
  });

  return {
    open(from, viaKeyboard = false) {
      if (dialog.open) return;
      opener = from || null;
      byKeyboard = !!viaKeyboard;
      words = any = false;
      picker.reset();
      fill();
      picker.say("");
      dialog.showModal();
      const btn = document.getElementById("tt-mods");
      if (btn) btn.setAttribute("aria-expanded", "true");
      /* On a phone the search would raise the keyboard over the list:
         focus goes to the first group. A keyboard starts in the search. */
      const first = (viaKeyboard && form.querySelector("[data-mods-search]")) || form.querySelector(".mods__toggle");
      if (first) first.focus({ preventScroll: true });
    },
    sync() { if (dialog.open) fill(); },
  };
}

/* The mode bar's button: the number on, beside the wand, and in the
   phone sheet their names; a screen reader hears the names. */
export function paintModsButton(set) {
  const btn = document.getElementById("tt-mods");
  if (!btn) return;
  const names = modsList(set);
  const n = set.on.length;
  const count = document.getElementById("tt-mods-count");
  const word = document.getElementById("tt-mods-word");
  if (count && count.textContent !== (n ? String(n) : "")) count.textContent = n ? String(n) : "";
  if (word && word.textContent !== (names || "none")) word.textContent = names || "none";
  btn.setAttribute("aria-label", `Modifiers: ${names || "none"}`);
  btn.dataset.on = n ? "true" : "false";
}
