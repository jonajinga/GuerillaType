/* Changing a setting: one way, for the two places that change one, the
   Settings page (pages/settings-boot.js) and Quick settings in the
   test's More menu (pages/quick-settings.js). Both save the same field
   of the active profile, with the same kind of value, through here, and
   both put the change on the page with applyPreference below, so the
   two can never disagree (plans/parity.md, section 11, item 5).

   What each preference holds is what the Settings control writes: a
   switch true or false, a list its option's value ("speed", "bar",
   "rec-mechanical"), the volume a fraction from 0 to 1, the typing font
   size in rem or null for automatic. Live speed is the one setting kept
   in profile.settings, with its stamp (profiles.js, setLiveSpeed). */

import { getActive, updateActive, setLiveSpeed } from "../profiles.js";
import { Analytics } from "../analytics.js";
import { rememberUnit } from "./speed-unit.js";

/* Save one preference. Returns whether the browser kept it. `quiet`
   for a slider or a number being dragged or typed, which saves at every
   step and is not counted as a choice each time. */
export function writePreference(key, value, { quiet = false } = {}) {
  const saved = updateActive((p) => {
    p.preferences = p.preferences || {};
    p.preferences[key] = value;
    return p;
  });
  /* The copy of the speed unit the first paint reads (util/speed-unit.js). */
  if (key === "speedUnit" && saved) rememberUnit(value);
  if (quiet) return !!saved;
  if (key === "typingFont") Analytics.fontChanged({ font: value });
  else Analytics.prefToggled({ key, value });
  return !!saved;
}

/* Live speed, Settings > While you type > Show live speed. */
export function writeLiveSpeed(on) {
  const saved = setLiveSpeed(!!on);
  Analytics.prefToggled({ key: "showLiveWPM", value: !!on });
  return !!saved;
}

/* Put a saved change on the page at once, where the change is the
   page's to show: the typing font and its size (look.js), the
   background picture (look.js and backdrop.js) and the key sound
   (engine/sounds.js). Everything else is read by the typing test
   itself, when it starts. */
const SOUND_KEYS = new Set(["soundTheme", "errorSound", "soundVolume", "haptics"]);
export function applyPreference(key, prefs) {
  const p = prefs || ((getActive() || {}).preferences) || {};
  if ((key === "typingFont" || key === "typingFontLocal") && window.applyTypingFont) {
    window.applyTypingFont(p.typingFont || "jetbrains-mono", p.typingFontLocal || "");
  } else if ((key === "fontSize" || key === "maxLineWidth") && window.applyTypingSizing) {
    window.applyTypingSizing(p);
  } else if (/^background/.test(key) && window.applyBackground) {
    return window.applyBackground(p);
  } else if (SOUND_KEYS.has(key)) {
    return import("../engine/sounds.js").then((S) => S.setSoundPrefs(S.soundPrefsOf(p))).catch(() => {});
  }
  return Promise.resolve();
}
