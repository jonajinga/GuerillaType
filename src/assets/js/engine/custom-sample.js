/* The sample custom text.

   /texts/ used to open on "No saved texts yet.", which shows nothing
   about what the page does: that a whole book is split into chapters and
   parts, that you pick the one you want, and that it remembers where you
   stopped. So a real book ships with the app -- the whole of Alice's
   Adventures in Wonderland (Lewis Carroll, 1865, public domain), about
   143,000 characters across 12 chapters.

   It is FETCHED, not embedded. custom-boot.js imports this module on
   every visit to /texts/, so 143 KB of book baked into it would be 143
   KB in the module every visitor downloads forever, including the ones
   who deleted the sample a year ago.

   Who actually fetches: a browser with no texts (it is about to seed),
   and a browser holding a sample (the only way to learn whether that
   sample is current is to fetch the current one and compare versions).
   A user with their own texts and no sample never fetches, and neither
   does one who deleted it. The file is served with a day-long
   Cache-Control and sits in the service worker's runtime cache, so the
   repeat case is a cache read rather than a download.

   A first visit stores nothing (release 191, the owner's answer F12 of
   November 24, 2026: a visit stores nothing until the person acts).
   sampleOffer() fetches the sample and the page shows it without saving
   it; it is stored when the person keeps it or starts typing it
   (ensureSample({ keep: true })). A sample already stored is brought up
   to date on a visit, as before.

   It is stored ONLY into an empty list, and only until the user deletes
   it. Deleting writes a tombstone (KEY_CUSTOM_SAMPLE) so it stays gone
   -- a sample that grows back is not deletable, it is a nuisance.

   The JSON is built by scripts/build-custom-sample.mjs, which strips the
   Project Gutenberg boilerplate and the smart punctuation. */

import { read, write, KEY_CUSTOM, KEY_CUSTOM_SAMPLE } from "../storage.js";

const writeList = (list) => write(KEY_CUSTOM, list);
import { listSaved, saveText, deleteSaved, getChapters } from "./custom-text.js";
import { bookStructureSig, customBookSlug } from "./book-structure.js";
import { getActive, updateActive } from "../profiles.js";

const SAMPLE_URL = "/data/custom-sample.json";

/* True once the user has deleted the sample. Checked before seeding so
   it never comes back. */
export function sampleDismissed() {
  return read(KEY_CUSTOM_SAMPLE, null) === "dismissed";
}

/* The sample as the page shows it before it is kept: { title, text,
   version, author, year, source, bytes }, or null when there is nothing
   to offer (the person deleted it, has texts of their own, is offline,
   or already holds it). Stores nothing. Offline on a first visit there
   is no sample this time and no message about a text nobody asked for;
   the next visit with a connection offers it. */
export async function fetchSample() {
  try {
    const res = await fetch(SAMPLE_URL, { cache: "default" });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || typeof data.text !== "string" || data.text.length < 1000) return null;
    return data;
  } catch {
    return null;
  }
}

export async function sampleOffer() {
  if (sampleDismissed()) return null;
  if (listSaved().length) return null;
  const data = await fetchSample();
  if (!data || sampleDismissed() || listSaved().length) return null;
  return data;
}

/* Keep the sample, or replace an out-of-date copy of it.

   Three rules, in this order:

     1. If the user deleted it, do nothing. Ever. An upgrade must never
        undo a deletion -- that is the one way this could become a
        nuisance rather than a convenience.
     2. If they already have texts of their own and no sample, stay out
        of the way.
     3. If the sample they have was built from different content than
        the one shipping now, replace it. Without this, the browser that
        seeded an early 7,100-character excerpt would keep that excerpt
        forever, and the fix would only reach people with fresh storage.

   Returns the new record, or null if it did nothing. */
export async function ensureSample({ keep = false } = {}) {
  if (sampleDismissed()) {
    // Self-heal. A sample sitting alongside a tombstone means a delete
    // raced a seed and lost: saveText() reads the list, awaits the
    // IndexedDB write, and writes back a list captured before the
    // deletion. Without this the user is left with a text they deleted
    // and no visit ever cleans it up, because this function returns on
    // the line above.
    // filter, not find: clearing one per visit would need three visits
    // to recover from three strays. Nothing can currently produce more
    // than one, which is exactly why this should not be the thing that
    // has to be right.
    for (const stray of listSaved().filter((x) => x && x.sample)) {
      deleteSaved(stray.id, { remember: false });
    }
    return null;
  }

  const list = listSaved();
  const existing = list.find((x) => x && x.sample) || null;
  if (!existing && list.length) return null;
  // Nothing stored and nothing kept: a visit stores nothing (F12).
  if (!existing && !keep) return null;

  const data = await fetchSample();
  if (!data) return null;

  // Already have this exact sample.
  if (existing && data.version && existing.sampleVersion === String(data.version)) return null;

  // The fetch took time. Re-check both guards: the user may have deleted
  // the sample or saved something of their own while it was in flight.
  if (sampleDismissed()) return null;
  const now = listSaved();
  const stillThere = now.find((x) => x && x.sample) || null;
  if (!stillThere && now.length && !existing) return null;

  // Carry the place and the lesson pin across an upgrade. The text's one
  // place is the reader's, kept in the profile under the text's slug; the
  // old copy is read first, so a sample from before release 486 moves and
  // brings its place with it (engine/texts-move.js). The new text opens
  // with the same words, so the place is carried when its chapters are
  // the same ones, and the text starts from the top when they are not.
  const carriedPin = !!(stillThere && stillThere.forLesson);
  let carried = null;
  if (stillThere) {
    try {
      const chs = await getChapters(stillThere.id);
      const slug = customBookSlug(stillThere.id);
      const p = getActive() || {};
      const bp = p.bookProgress && p.bookProgress[slug];
      if (chs.length && bp && typeof bp === "object") {
        const spots = {};
        for (const [k, r] of Object.entries(p.resume || {})) if (k.startsWith(`b:${slug}:`)) spots[k.slice(`b:${slug}:`.length)] = r;
        carried = { bp: JSON.parse(JSON.stringify(bp)), spots: JSON.parse(JSON.stringify(spots)), sig: bookStructureSig(chs), typedAt: stillThere.typedAt || null };
      }
    } catch {}
  }

  // Remove the stale copy WITHOUT tombstoning it -- this is a
  // replacement, not the user deleting the sample.
  if (stillThere) deleteSaved(stillThere.id, { remember: false });

  let seeded;
  try {
    seeded = await saveText({
      title: `${data.title || "Sample"} (sample)`,
      raw: data.text,
      sample: true,
      sampleVersion: data.version || null,
      meta: {
        kind: "sample",
        author: data.author || null,
        year: data.year || null,
        source: data.source || null,
      },
    });
  } catch {
    // A browser that cannot store the sample is not a browser we should
    // interrupt about a sample. The user's own imports report properly.
    return null;
  }

  // The save had its own await inside it. Deleting during THAT window
  // is the race the check before the fetch does not cover, so close it
  // here: if the sample was dismissed while this was in flight, take
  // back what was just written.
  if (sampleDismissed()) {
    if (seeded) deleteSaved(seeded.id, { remember: false });
    return null;
  }

  if (seeded && carried) {
    try {
      const chs = await getChapters(seeded.id);
      if (chs.length && bookStructureSig(chs) === carried.sig) {
        const slug = customBookSlug(seeded.id);
        updateActive((p) => {
          p.bookProgress = p.bookProgress || {};
          p.bookProgress[slug] = carried.bp;
          p.resume = p.resume || {};
          for (const [k, r] of Object.entries(carried.spots)) p.resume[`b:${slug}:${k}`] = r;
          return p;
        });
      }
    } catch {}
  }
  if (seeded && (carried || carriedPin)) {
    const fresh = listSaved();
    const i = fresh.findIndex((x) => x.id === seeded.id);
    if (i >= 0) {
      if (carriedPin) fresh[i].forLesson = true;
      if (carried && carried.typedAt) fresh[i].typedAt = carried.typedAt;
      writeList(fresh);
    }
  }
  return seeded;
}
