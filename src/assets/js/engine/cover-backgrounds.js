/* The covers as backgrounds, in the browser (engine/backgrounds.js has
 * the rules; src/_data/coverSheets.js writes the two lists):
 *
 *   /data/cover-files.json        { key: v }, about 20 KB compressed:
 *                                 what backdrop.js needs to show a cover,
 *                                 and a random cover after each run;
 *   /data/cover-backgrounds.json  every cover with its title, author,
 *                                 tone, thumbnail and credit: what the
 *                                 picker in Settings draws.
 *
 * Each is fetched once a page, only when it is needed, and never by a
 * visitor who has not chosen a cover. */
import { coverFile, coverKeyOf, coverChoice } from "./backgrounds.js";

const once = (url) => {
  let p = null;
  return () => {
    if (!p) {
      p = fetch(url, { cache: "default" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
      /* A failed fetch may be tried again later. */
      p.catch(() => { p = null; });
    }
    return p;
  };
};
export const loadCoverFiles = once("/data/cover-files.json");
const loadPicker = once("/data/cover-backgrounds.json");

/* The file of a cover background ("cover:<key>"), or null when the key
   is not a cover on the site (any more) or the list did not load. */
export async function coverFileOf(id) {
  const key = coverKeyOf(id);
  if (!key) return null;
  try {
    const files = await loadCoverFiles();
    return Object.hasOwn(files, key) ? coverFile(key, files[key]) : null;
  } catch {
    return null;
  }
}

/* Every cover's key, for a random cover after each run; [] if the list
   did not load. */
export async function coverKeys() {
  try { return Object.keys(await loadCoverFiles()); } catch { return []; }
}

/* The picker's list: { groups, sheets, choices }, each choice as
   coverChoice() reads it. */
export async function loadCoverChoices() {
  const data = await loadPicker();
  return { groups: data.groups || [], sheets: data.sheets || [], choices: (data.items || []).map(coverChoice) };
}
