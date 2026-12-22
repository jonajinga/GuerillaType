/* The damaged copy of the profiles (release 245; storage.js
   KEY_DAMAGED). When the stored profiles could not be read, they were
   kept as they were before anything was written over them. Every page
   says so, once a load, and offers the copy as a file; downloading it
   frees the space it takes. Loaded by main.js only when there is one. */

import { KEY_DAMAGED, KEY_DAMAGED_AT } from "./storage.js";
import { toast } from "./util/dom.js";
import { localDayIso } from "./util/format.js";

export const DAMAGED_MESSAGE = "Your saved profiles could not be read, so this browser kept a copy of them as they were.";

export function downloadDamaged() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_DAMAGED); } catch {}
  if (!raw) return false;
  const blob = new Blob([raw], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `guerillatype-damaged-profiles-${localDayIso(new Date())}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  try { localStorage.removeItem(KEY_DAMAGED); localStorage.removeItem(KEY_DAMAGED_AT); } catch {}
  return true;
}

export function offerDamaged() {
  toast(`${DAMAGED_MESSAGE} Download it to keep it.`, "bad", { action: { label: "Download", run: downloadDamaged } });
}
