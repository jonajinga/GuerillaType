/* Continue, on the Library's page (/menu/library/; the section pages,
   third part; plans/menu-overhaul.md, section 10).

   One row at the top of the page names the book this browser's active
   profile typed in last and has not typed to its end, and opens it.
   With nothing to continue there is no row.

   Everything is read from this browser, as the Library's front reads it
   for its Continue reading shelf (pages/library-shelves.js, inProgress):
   the profile's own bookProgress. The list of books
   (/data/library-list.json) is asked for only when the profile has typed
   in a book, so a new visitor's page asks for nothing. Nothing is sent.

   So that nothing on the page moves, the row is drawn before the first
   paint from what this module kept the last time
   (localStorage "tt:library-continue": the book's address and title),
   by the small script beside the row in src/menu.njk. This module then
   works the answer out afresh and keeps it for the next visit. A book
   begun since the last visit therefore shows from the visit after; a row
   that is no longer true is taken away at once. */

import { getActive } from "../profiles.js";
import { inProgress } from "./library-shelves.js";

const KEY = "tt:library-continue";
const row = document.querySelector("[data-library-continue]");

const kept = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
const keep = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {} };

function show(v) {
  if (!row) return;
  if (!v) { row.hidden = true; return; }
  row.href = v.href;
  row.querySelector("[data-continue-title]").textContent = v.title;
  row.hidden = false;
}

async function work() {
  const profile = getActive();
  const typedIn = Object.values((profile && profile.bookProgress) || {}).some((bp) => bp && bp.typed && Object.keys(bp.typed).length);
  if (!typedIn) return null;
  const res = await fetch(`/data/library-list.json?v=${encodeURIComponent(window.__cssVersion || "")}`);
  if (!res.ok) return undefined;
  const books = (await res.json()).books || [];
  const first = inProgress(profile, books)[0];
  if (!first) return null;
  const [slug, title] = books[first.i];
  return { href: `/library/${encodeURIComponent(slug)}/`, title };
}

if (row) {
  work().then((now) => {
    /* undefined: the list could not be read, so what was kept stands. */
    if (now === undefined) return;
    const was = kept();
    keep(now);
    /* Shown already and still true: nothing to do. No longer true: gone.
       New since the last visit: kept for the next one, and not drawn now,
       so the page under it does not move. */
    if (!now) show(null);
    else if (was) show(now);
  }).catch(() => {});
}
