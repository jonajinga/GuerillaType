/* Open another profile, or a new one, on this page: Settings, Profiles
   (pages/settings-boot.js) and Join a family (pages/family-join-page.js).

   A theme preset the change sets or clears reaches the key the pre-paint
   script reads, so the reloaded page paints in it from the first frame.
   The theme one profile chose is not painted over a profile that never
   chose it. A theme no profile chose (the header's light and dark
   button) belongs to the browser and stays. */
import { getActive, getActiveId, setActiveId, runningProfileId } from "../profiles.js";

export const themeOf = () => (getActive().preferences || {}).themePreset || "";
export function settleTheme(before) {
  const now = themeOf();
  if (now === before) return;
  try {
    if (now) localStorage.setItem("tt:theme", now);
    else localStorage.removeItem("tt:theme");
  } catch {}
}

/* Open the profile of this id: the page loads again in it. False, with
   nothing changed, while a run is going on in another tab, which would
   be left typing in one profile while this page shows another. */
export function openProfile(id) {
  if (!id || id === getActiveId()) return true;
  if (runningProfileId()) return false;
  const before = themeOf();
  setActiveId(id);
  settleTheme(before);
  window.location.reload();
  return true;
}
export const RUN_GOING = "A run is going on in another tab. Finish it, then switch profiles.";
