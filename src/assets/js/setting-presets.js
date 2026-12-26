/* Presets (release 518; the owner, December 13, 2026): the whole set of
   settings, how the site looks and sounds and how a test goes, saved
   under a name and put back with one press.

   A preset holds what Export settings writes (profiles.js settingsFile),
   less your own tags, the tags on now and Save results
   (LEAVE_OUT_OF_PRESET). It is a copy taken when it is saved: it does
   not change when the settings change later. Saving again under the
   same name replaces it.

   profile.preferences.settingPresets: [{ name, at, settings,
   preferences }], at most eight, in the order saved. A list settled item
   by item when two devices meet (engine/keyed-lists.js, by its name,
   with no regard to capitals), so a preset saved on the laptop and
   another saved on the phone both keep. A name is the person's own
   words, up to 24 characters; like a saved filter's name on the stats
   page, it is private, kept in the profile and in the account's sync
   copy, and shown to nobody else.

   The lettered presets of before (engine/social.js, PRESET_SLOTS) are
   pins since release 43, and stay as they are. */

import { getActive, updateActive, settingsFile, applySettingsValues, LEAVE_OUT_OF_PRESET } from "./profiles.js";

export const PRESET_NAME_MAX = 24;
export const SETTING_PRESETS_MAX = 8;
const NAME = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '.,&+#/()!?:-]*$/u;

/* A name, cleaned: trimmed, its inner spaces made one, 1 to 24
   characters of letters, numbers, spaces and common punctuation, or "". */
export function cleanPresetName(s) {
  if (typeof s !== "string") return "";
  const t = s.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!t || [...t].length > PRESET_NAME_MAX || !NAME.test(t)) return "";
  return t;
}
const keyOf = (name) => String(name || "").trim().toLowerCase();

/* The presets of a profile, cleaned, in the order saved. */
export function settingPresetsOf(profile) {
  const raw = profile && profile.preferences && profile.preferences.settingPresets;
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const p of raw) {
    if (!p || typeof p !== "object") continue;
    const name = cleanPresetName(p.name);
    if (!name || seen.has(keyOf(name))) continue;
    if (!p.settings || typeof p.settings !== "object" || !p.preferences || typeof p.preferences !== "object") continue;
    seen.add(keyOf(name));
    out.push({ name, at: typeof p.at === "string" ? p.at : "", settings: p.settings, preferences: p.preferences });
    if (out.length >= SETTING_PRESETS_MAX) break;
  }
  return out;
}

/* Save the settings as they are now under a name. Returns { name,
   replaced } or { error } with a sentence that says why not. */
export function saveSettingPreset(words) {
  const name = cleanPresetName(words);
  if (!name) return { error: `A name is 1 to ${PRESET_NAME_MAX} letters, numbers, or spaces.` };
  const p0 = getActive() || {};
  const list = settingPresetsOf(p0);
  const replaced = list.some((x) => keyOf(x.name) === keyOf(name));
  if (!replaced && list.length >= SETTING_PRESETS_MAX) return { error: `You can keep up to ${SETTING_PRESETS_MAX} presets. Delete one first.` };
  const file = settingsFile(p0, LEAVE_OUT_OF_PRESET);
  const rec = { name, at: new Date().toISOString(), settings: file.settings, preferences: file.preferences };
  const saved = updateActive((p) => {
    const cur = settingPresetsOf(p);
    const i = cur.findIndex((x) => keyOf(x.name) === keyOf(name));
    if (i >= 0) cur[i] = rec; else cur.push(rec);
    p.preferences = { ...(p.preferences || {}), settingPresets: cur };
    return p;
  });
  return saved ? { name, replaced } : { error: "Not saved: this browser has no room left for it." };
}

/* Put a preset's settings over the current ones. Returns the saved
   profile, or null. */
export function applySettingPreset(name) {
  const rec = settingPresetsOf(getActive()).find((x) => keyOf(x.name) === keyOf(name));
  if (!rec) return null;
  return applySettingsValues(rec.settings, rec.preferences, LEAVE_OUT_OF_PRESET);
}

export function deleteSettingPreset(name) {
  return updateActive((p) => {
    p.preferences = { ...(p.preferences || {}), settingPresets: settingPresetsOf(p).filter((x) => keyOf(x.name) !== keyOf(name)) };
    return p;
  });
}
