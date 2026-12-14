/* Type once (release 12): a text sent as a file, typed without being
   saved. The words are held in this tab's session storage, which the
   browser empties when the tab closes, and nowhere else: not in the
   texts' database, not in the profile, not in an address. A run of it
   records its numbers and keeps no word of it (pages/practice-boot.js).

   The practice page reads it at /practice/?mode=custom&cm=o. A text
   longer than ONCE_MAX characters is not held (engine/sent-text.js);
   saving it to your texts is how it is typed. */

export const ONCE_KEY = "gt:once-text";
export const ONCE_ADDRESS = "/practice/?mode=custom&cm=o";

/* Hold a text's blocks for this tab. True when the browser kept them. */
export function holdOnce({ title, kind, blocks }) {
  try {
    sessionStorage.setItem(ONCE_KEY, JSON.stringify({ title: String(title || ""), kind: String(kind || "prose"), blocks }));
    return sessionStorage.getItem(ONCE_KEY) !== null;
  } catch { return false; }
}

/* What this tab holds: { title, kind, blocks }, or null. */
export function readOnce() {
  try {
    const v = JSON.parse(sessionStorage.getItem(ONCE_KEY) || "null");
    if (!v || !Array.isArray(v.blocks) || !v.blocks.length || !v.blocks.every((b) => typeof b === "string" && b)) return null;
    return { title: typeof v.title === "string" ? v.title : "", kind: v.kind, blocks: v.blocks };
  } catch { return null; }
}

export function dropOnce() {
  try { sessionStorage.removeItem(ONCE_KEY); } catch {}
}
