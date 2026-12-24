/* The Sound switch (plans/quiet.md, N5): every sound on or off with one
   press, in the phone menu and in the You panel. One preference,
   soundMuted, kept in the profile beside the sounds a person has
   chosen, so turning sound off loses none of them: the key sound, the
   error sound, the time warning and the background sound all come back
   as they were when it is turned on again. Settings, Sound shows the
   same preference as "Mute all sounds".

   What it holds: true is muted. Anything else is not, so a profile from
   before the switch sounds as it did. The switch shows on only when
   there is also something to hear: a key sound, the error sound alone,
   a background sound, or the games' sounds, which a new profile has on
   (games/sounds.js) once they are let out (games/sounds-on.js). Turned on with nothing to hear, it chooses the
   first key sound, Click.
   Choosing a sound anywhere while muted ends the mute (pref-write.js).

   What it silences is read in two places: engine/sounds.js
   (soundPrefsOf) for the key sounds, and bg-sound-ui.js for the
   background sound. Spoken words, dictation and the buzz on a mistake
   are not sounds of this kind and stay as they are set.

   The readers here are plain functions with one tiny import, so nav.js can
   paint the switch on every page at no cost; changing it brings the
   one way a setting is saved (util/pref-write.js) only when pressed. */

import { GAME_SOUNDS } from "../games/sounds-on.js";

export const FIRST_KEY_SOUND = "click";

const chosen = (v) => typeof v === "string" && v !== "" && v !== "off";

/* Is there anything to hear outside the games, were nothing muted? */
export function typingSoundChosen(prefs) {
  const p = prefs || {};
  return chosen(p.soundTheme) || chosen(p.bgSound) || (p.errorSoundAlone === true && p.errorSound !== "off");
}
/* Is there anything to hear at all? The games' sounds and their music count:
   on unless turned off, or their volume is at nothing. */
export function soundChosen(prefs) {
  const p = prefs || {};
  return typingSoundChosen(p) || (GAME_SOUNDS && ((p.gameSounds !== false && p.gameSoundVolume !== 0) || (p.gameMusic !== false && p.gameMusicVolume !== 0)));
}

/* The fireworks on a new best have a sound of their own (fx/shell-sound.js).
   It counts as something to hear, but it is heard too seldom to answer a
   press of the switch, so it does not keep Click from being chosen. */
const bestSoundOn = (p) => p.bestFireworks !== false && p.bestSound !== false;

/* Has the person turned every sound off? */
export function soundMuted(prefs) {
  return !!prefs && prefs.soundMuted === true;
}

/* What the switch shows. */
export function soundIsOn(prefs) {
  return !soundMuted(prefs) && (soundChosen(prefs) || bestSoundOn(prefs || {}));
}

/* Turn every sound on or off, inside the press that asked. Resolves to
   what the switch now shows. `typing`: from a place where only the keys
   can be heard (the keyboard page), so Click is chosen there though the
   games have sounds. */
export async function setSoundOn(on, { typing = false } = {}) {
  const [{ writePreference, applyPreference }, { getActive }] = await Promise.all([
    import("./pref-write.js"), import("../profiles.js"),
  ]);
  const before = ((getActive() || {}).preferences) || {};
  if (!writePreference("soundMuted", !on)) return soundIsOn(before);
  let picked = false;
  if (on && !(typing ? typingSoundChosen(before) : soundChosen(before))) picked = writePreference("soundTheme", FIRST_KEY_SOUND);
  const now = ((getActive() || {}).preferences) || {};
  try {
    await applyPreference("soundMuted", now);
    /* The first key sound, heard once, so the press has an answer. */
    if (picked) (await import("../engine/sounds.js")).playKey();
  } catch {}
  return soundIsOn(now);
}
