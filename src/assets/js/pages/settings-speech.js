/* Settings > Accessibility > Spoken words: the voice, how fast and how
   loud it speaks, and a sample to hear (a11y/speech.js). The level
   itself is a plain list that settings-boot.js saves with the others.

   THE VOICE belongs to a language: the list shows the voices this
   device has for the language of the word list chosen under Typing
   test, and the choice is kept for that language only
   (preferences.speechVoices, { fr: "Thomas" }), so a French voice is
   never asked to read English. The list is the browser's, which
   differs from device to device, so the choice stays on the device
   (DEVICE_PREFERENCES in sync/merge.js). Only local voices are listed,
   the ones that speak without sending the text anywhere. */

import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { loadVoices, voicesFor, speechPrefs, languageName, synth, createSpeaker } from "../a11y/speech.js";

const $ = (id) => document.getElementById(id);
const prefs = () => ((getActive() || {}).preferences) || {};
/* The language of the word list chosen in Settings: "en" for English
   and for the lists that are not one language (code, symbols). */
function settingsLang() {
  const sel = $("set-language");
  const id = (sel && sel.value) || ((getActive() || {}).settings || {}).language || "en-1k";
  /* As engine/skill.js listLanguage reads a list's id. */
  const m = /^([a-z]{2})-(1k|5k|10k|20k|50k|advanced)$/.exec(String(id));
  return m ? m[1] : "en";
}
const SAMPLE = "The quick brown fox jumps over the lazy dog.";

export function mountSpeechSettings({ signal } = {}) {
  const voiceSel = $("pref-speechVoice");
  const voiceHint = $("pref-speechVoice-hint");
  const rate = $("pref-speechRate"), rateOut = $("pref-speechRate-out");
  const vol = $("pref-speechVolume"), volOut = $("pref-speechVolume-out");
  const sample = $("speech-sample"), status = $("speech-status");
  if (!voiceSel) return { sync() {} };
  let voices = [];
  let lang = settingsLang();

  function paintVoices() {
    lang = settingsLang();
    const name = languageName(lang);
    const list = voicesFor(voices, lang);
    const chosen = speechPrefs(prefs()).voices[lang] || "";
    voiceSel.textContent = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = "The browser's choice";
    voiceSel.append(first);
    for (const v of list) {
      const o = document.createElement("option");
      o.value = v.name;
      o.textContent = v.name + (v.lang ? ` (${v.lang})` : "");
      voiceSel.append(o);
    }
    /* A voice chosen on this device that is gone now still shows, so
       the list does not claim the browser's choice. */
    if (chosen && !list.some((v) => v.name === chosen)) {
      const o = document.createElement("option");
      o.value = chosen;
      o.textContent = `${chosen} (not on this device now)`;
      voiceSel.append(o);
    }
    voiceSel.value = chosen;
    if (!synth()) {
      voiceHint.textContent = "This browser cannot speak, so Spoken words says nothing here.";
      voiceSel.disabled = true;
    } else if (!list.length) {
      voiceHint.textContent = `No ${name} voice on this device.`;
      voiceHint.setAttribute("data-tip", `Spoken words says nothing in ${name} texts, the language of your word list. Your system's speech settings may offer a voice to install.`);
      voiceSel.disabled = true;
    } else {
      voiceHint.removeAttribute("data-tip");
      voiceHint.textContent = `The voices on this device for ${name}, the language of your word list. Each language keeps its own choice.`;
      voiceSel.disabled = false;
    }
  }

  function sync() {
    const sp = speechPrefs(prefs());
    if (rate) { rate.value = String(Math.round(sp.rate * 100)); if (rateOut) rateOut.textContent = rate.value + "%"; }
    if (vol) { vol.value = String(Math.round(sp.volume * 100)); if (volOut) volOut.textContent = vol.value + "%"; }
    paintVoices();
  }

  voiceSel.addEventListener("change", () => {
    const map = { ...speechPrefs(prefs()).voices };
    if (voiceSel.value) map[lang] = voiceSel.value; else delete map[lang];
    writePreference("speechVoices", map, { quiet: true });
  }, { signal });
  const bindRange = (el, out, key, lo, hi) => {
    if (!el) return;
    const save = () => {
      const v = Math.max(lo, Math.min(hi, parseInt(el.value, 10)));
      const n = Number.isFinite(v) ? v / 100 : 1;
      if (out) out.textContent = Math.round(n * 100) + "%";
      writePreference(key, n, { quiet: true });
    };
    el.addEventListener("input", save, { signal });
    el.addEventListener("change", save, { signal });
  };
  bindRange(rate, rateOut, "speechRate", 50, 200);
  bindRange(vol, volOut, "speechVolume", 0, 100);
  /* A new word list is a new language, with its own voices. */
  const langSel = $("set-language");
  if (langSel) langSel.addEventListener("change", () => setTimeout(paintVoices, 0), { signal });

  /* A sample: a line in English, or the language's own name in its
     own language, in the chosen voice, rate and volume. */
  if (sample) {
    sample.addEventListener("click", () => {
      const sp = speechPrefs(prefs());
      let line = SAMPLE;
      if (lang !== "en") { try { line = new Intl.DisplayNames([lang], { type: "language" }).of(lang) || lang; } catch { line = lang; } }
      if (status) status.textContent = "";
      const speaker = createSpeaker({ ...sp, level: "words", mode: "", lang, onNoVoice: (m) => { if (status) status.textContent = m; } });
      speaker.say(line);
    }, { signal });
  }

  sync();
  loadVoices().then((all) => { voices = all; paintVoices(); });
  const s = synth();
  if (s && s.addEventListener) s.addEventListener("voiceschanged", () => { voices = (s.getVoices() || []).filter((v) => v.localService !== false); paintVoices(); }, { signal });
  return { sync };
}
