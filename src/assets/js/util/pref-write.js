/* Changing a setting: one way, for the places that change one, the
   Settings page (pages/settings-boot.js), Quick settings in the test's
   More menu (pages/quick-settings.js) and the command line in Search
   (command-line.js). Each saves the same field of the active profile,
   with the same kind of value, through here, and each puts the change
   on the page with applyPreference below, so they can never disagree
   (plans/options.md, section 11, item 5, and section 8).

   What each preference holds is what the Settings control writes: a
   switch true or false, a list its option's value ("speed", "bar",
   "rec-mechanical"), the volume a fraction from 0 to 1, the typing font
   size in rem or null for automatic. Live speed is the one setting kept
   in profile.settings, with its stamp (profiles.js, setLiveSpeed). */

import { getActive, updateActive, setLiveSpeed, testConfig } from "../profiles.js";
import { Analytics } from "../analytics.js";
import { rememberUnit } from "./speed-unit.js";
import { setMotionPref } from "./motion.js";

/* Save one preference. Returns whether the browser kept it. `quiet`
   for a slider or a number being dragged or typed, which saves at every
   step and is not counted as a choice each time. */
export function writePreference(key, value, { quiet = false } = {}) {
  const saved = updateActive((p) => {
    p.preferences = p.preferences || {};
    p.preferences[key] = value;
    /* An aid that rests on a build is turned on there by the value it already
       has (keyboards/aids.js), so the choice itself is stamped. */
    if (key === "keyboardFingerColors" || key === "keyboardLabels") p.preferencesAt = { ...(p.preferencesAt || {}), [key]: new Date().toISOString() };
    /* A new picture each day, one after each run, or one that stays: a
       person has one of the three (engine/daily-picture.js). A choice of
       one ends the others; a picture the site picked (quiet) is no choice. */
    if (!quiet && (key === "background" || (key === "randomBackground" && value !== "off"))) p.preferences.dailyPicture = false;
    if (key === "dailyPicture" && value === true) p.preferences.randomBackground = "off";
    /* A strength chosen here is chosen, even the 100 already stored (the
       command line can name it): it then applies while typing, in place
       of the quieter strength (profiles.js liveFadeChosen). */
    if (key === "liveFade") p.preferences.liveFadeChosen = true;
    /* Choosing a sound while every sound is muted ends the mute
       (util/sound-switch.js): a sound just chosen is one to hear. */
    if (p.preferences.soundMuted === true && (((key === "soundTheme" || key === "bgSound") && value !== "off") || ((key === "errorSoundAlone" || key === "gameSounds" || key === "gameMusic" || key === "bestSound") && value === true))) p.preferences.soundMuted = false;
    return p;
  });
  /* The copy of the speed unit the first paint reads (util/speed-unit.js). */
  if (key === "speedUnit" && saved) rememberUnit(value);
  /* Recent searches (search.js, release S2): turned off, the list kept in
     this browser goes at that moment. */
  if (key === "recentSearches" && saved && value === false) {
    try { localStorage.removeItem("gt:search-recent"); } catch {}
  }
  /* Motion (release 431): the copy the first paint reads (gt:motion) and
     the page now, so the switch takes hold with no reload. */
  if (key === "motion" && saved) setMotionPref(value !== false);
  /* Ask the guide's button: the copy the first paint reads (gt:help), and
     the page now (help/switch.js does the same on every page load). */
  if (key === "helpButton" && saved) {
    try { value === false ? localStorage.setItem("gt:help", "off") : localStorage.removeItem("gt:help"); } catch {}
    if (value === false) document.documentElement.setAttribute("data-help", "off");
    else document.documentElement.removeAttribute("data-help");
  }
  /* The background sound is never counted (the owner's answer of
     7 November 2026): nothing about what a person listens to is sent. */
  /* The address of a background picture is the person's own: never
     counted, nor what it is (the owner's privacy rules). */
  if (quiet || BG_KEYS.has(key) || PRIVATE_KEYS.has(key)) return !!saved;
  if (key === "typingFont") Analytics.fontChanged({ font: value });
  else Analytics.prefToggled({ key, value });
  return !!saved;
}

const PRIVATE_KEYS = new Set(["backgroundUrl"]);

/* The Depot's cursors are items whose ids begin "cursor-"
   (engine/depot-catalog.js), worn from preferences.outfit. */
export const isDepotCursor = (id) => typeof id === "string" && id.startsWith("cursor-");
/* The cursor chosen, in either place: the Depot cursor worn, else the
   shape in Settings. */
export function cursorChoice(profile) {
  const p = profile || getActive() || {};
  const o = p.preferences && Array.isArray(p.preferences.outfit) ? p.preferences.outfit : [];
  return o.find(isDepotCursor) || (p.settings && p.settings.caret) || "line";
}

/* One of the settings kept in profile.settings rather than in the
   preferences: the word list ("language"), the keyboard layout
   ("layout"), the cursor's shape ("caret"), smooth cursor motion
   ("smoothCaret"), and the mode bar's punctuation and numbers. */
export function writeSetting(key, value) {
  let freed = false;
  const saved = updateActive((p) => {
    p.settings = p.settings || {};
    p.settings[key] = value;
    /* One cursor choice (the owner, December 5, 2026): a Depot cursor is a
       cursor style like the rest, so choosing a shape takes the worn one
       off. The outfit's other pieces stay. */
    if (key === "caret") {
      const o = p.preferences && p.preferences.outfit;
      if (Array.isArray(o) && o.some(isDepotCursor)) {
        p.preferences = { ...p.preferences, outfit: o.filter((id) => !isDepotCursor(id)) };
        freed = true;
      }
    }
    return p;
  });
  if (freed && saved) { try { window.dispatchEvent(new CustomEvent("gt:outfit")); } catch { /* no window */ } }
  if (key === "layout") Analytics.layoutChanged({ layout: value });
  else if (key === "caret") Analytics.caretStyleChanged({ caret: value });
  else Analytics.prefToggled({ key, value });
  return !!saved;
}

/* Stop on error: "off", "word" or "letter". Three controls in Settings
   show it (the list, "Stop cursor on error" and "Allow forward typing
   past errors"), and Test rules beside a test. */
export function writeStopOnError(mode) {
  if (testConfig(getActive()).stopOnError === mode) return true;
  const saved = updateActive((p) => {
    p.preferences = p.preferences || {};
    p.preferences.stopOnError = mode;
    /* An old "Allow forward typing past errors" turned off would keep
       the cursor stopped whatever this says. */
    if (mode !== "letter" && p.settings && p.settings.freedom === false) p.settings.freedom = true;
    return p;
  });
  Analytics.prefToggled({ key: "stopOnError", value: mode });
  return !!saved;
}

/* Auto-advance after a run, one switch per kind of run, kept as one
   map so the practice page asks one key for the run it is on. */
export function writeAutoAdvance(kind, on) {
  const val = !!on;
  const saved = updateActive((p) => {
    p.preferences = p.preferences || {};
    const cur = p.preferences.autoAdvance;
    p.preferences.autoAdvance = (cur && typeof cur === "object") ? cur : {};
    p.preferences.autoAdvance[kind] = val;
    return p;
  });
  Analytics.prefToggled({ key: `autoAdvance.${kind}`, value: val });
  return !!saved;
}

/* Live speed, Settings > While you type > Show live speed. */
export function writeLiveSpeed(on) {
  const saved = setLiveSpeed(!!on);
  Analytics.prefToggled({ key: "showLiveWPM", value: !!on });
  return !!saved;
}

/* Put a saved change on the page at once, where the change is the
   page's to show: the typing font, its size and the text layout (look.js), the
   background picture (look.js and backdrop.js), the key sound
   (engine/sounds.js) and the background sound (bg-sound-ui.js). Everything else is read by the typing test
   itself, when it starts. */
const SOUND_KEYS = new Set(["soundTheme", "errorSound", "soundVolume", "haptics", "errorSoundAlone", "soundRelease"]);
/* The background sound (bg-sound-ui.js), which plays on the typing
   pages and in the reader. */
const BG_KEYS = new Set(["bgSound", "bgVolume", "bgFirstKey", "bgStopAfter"]);
/* Text layout (look.js applyTextLayout): the typing text's and the
   reader's line height, paragraph room, indent, letter spacing and
   justification, and the reader's font and width. */
const LAYOUT_KEYS = new Set(["lineHeight", "paraGap", "textIndent", "letterSpacing", "textJustify", "readingFont", "readerWidth"]);
export function applyPreference(key, prefs) {
  const p = prefs || ((getActive() || {}).preferences) || {};
  if ((key === "typingFont" || key === "typingFontLocal") && window.applyTypingFont) {
    window.applyTypingFont(p.typingFont || "jetbrains-mono", p.typingFontLocal || "");
  } else if ((key === "fontSize" || key === "maxLineWidth") && window.applyTypingSizing) {
    window.applyTypingSizing(p);
  } else if (LAYOUT_KEYS.has(key) && window.applyTextLayout) {
    window.applyTextLayout(p);
  } else if (/^(background|daily)/.test(key) && window.applyBackground) {
    return window.applyBackground(p, { now: true });
  } else if (key === "helpButton") {
    /* Ask the guide's button (help/switch.js): shown or hidden at once,
       on a page that has it (src/_data/site.js, help). */
    if (!document.getElementById("help-fab-button")) return;
    return import("../help/switch.js").then((m) => m.syncHelpSwitch(p)).catch(() => {});
  } else if (key === "soundMuted") {
    /* Mute all sounds (util/sound-switch.js): the key sounds and the
       background sound both follow it. */
    return Promise.all([
      import("../engine/sounds.js").then((S) => S.setSoundPrefs(S.soundPrefsOf(p))),
      import("../bg-sound-ui.js").then((m) => m.applyBgPrefs("bgSound")),
    ]).catch(() => {});
  } else if (SOUND_KEYS.has(key)) {
    return import("../engine/sounds.js").then((S) => S.setSoundPrefs(S.soundPrefsOf(p))).catch(() => {});
  } else if (BG_KEYS.has(key)) {
    return import("../bg-sound-ui.js").then((m) => m.applyBgPrefs(key)).catch(() => {});
  }
  return Promise.resolve();
}

/* The keyboard a person taps on this device, as it was chosen: "on", the site's
   everywhere; "off", the device's own; "auto", not chosen. A profile made before
   December 2026 holds true, or a false nobody chose (keyboards/touch-choice.js). */
export const tapChoice = (v) => (v === true || v === "on" ? "on" : v === "off" ? "off" : "auto");
/* The first paint of the test reads the choice from its own small record
   (tt:first-test, tk: 1, 0, or not there, when the device decides; -1 where no
   layout here types the chosen language, pages/practice-boot.js). Written with
   the choice, wherever it is made, so that no page is a visit behind. */
export function rememberTap(choice) {
  try {
    const had = localStorage.getItem("tt:first-test"), rec = (had && JSON.parse(had)) || {};
    if (choice === "on") { rec.tk = 1; rec.k = 0; } else if (choice === "off") rec.tk = 0; else delete rec.tk;
    if (had || choice !== "auto") localStorage.setItem("tt:first-test", JSON.stringify(rec));
  } catch { /* no storage */ }
}
