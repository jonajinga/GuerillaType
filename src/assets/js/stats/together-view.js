/* Achievements together (release 62; plans/boards.md, "Release 62,
   shared achievements"): under Achievements in Stats, a group for each
   friend you earned something with, or finished a duel with, "Together
   with <handle>", which opens its achievements as the other groups do.
   While you are friends it shows all four, with how far along each is
   ("4 of 10", "Not yet"); for a former friend, only what you earned,
   which stays (62.4 A).

   Only in the build with accounts, whose markup has the section, and
   asked for only signed in. The section stays hidden signed out, when
   the account service answers with no friend, when it is from before
   release 62 (404), or when it cannot be reached: the rest of
   Achievements is this profile's own and needs none of it.

   The catalog and the words are social/shared-achievements.js. */

import { readSession } from "../auth/session.js";
import { htmlEscape } from "../util/dom.js";
import { statsIcon } from "./icons.js";
import { SHARED_ACHIEVEMENTS, groupRows, togetherTitle } from "../social/shared-achievements.js";

const GLYPH = { duels: "swords", chapter: "book-open", book: "book-open" };
const medal = (a) => `<span class="ach__medal" aria-hidden="true">${statsIcon(GLYPH[a.kind] || "medal")}</span>`;

/* The groups' markup, from GET /shared-achievements. Pure but for the
   icons, so a gate can test it in a page. */
export function togetherHtml(friends) {
  return (friends || []).map((f) => {
    const rows = groupRows(f);
    const earned = rows.filter((r) => r.earned).length;
    const count = f.open ? `${earned} of ${SHARED_ACHIEVEMENTS.length}` : `${earned} earned`;
    const peek = rows.slice(0, 4);
    return `
    <details class="ach-group ach-together" data-together="${htmlEscape(f.with || "")}">
      <summary class="ach-group__row">
        <span class="ach-group__name">${htmlEscape(togetherTitle(f.with))}<span class="ach-group__count">${htmlEscape(count)}</span></span>
        <span class="ach-group__peek" aria-hidden="true">${peek.map((r) => `<span class="ach-peek${r.earned ? " ach-peek--earned" : ""}">${medal(r.a)}</span>`).join("")}</span>
        <span class="ach-group__chevron" aria-hidden="true">${statsIcon("chevron-down")}</span>
      </summary>
      <ul class="ach-group__list">${rows.map((r) => `
        <li class="ach ${r.earned ? "ach--earned" : "ach--locked"}" data-id="${htmlEscape(r.a.id)}">
          ${medal(r.a)}
          <span class="ach__body">
            <span class="ach__name">${htmlEscape(r.a.name)}</span>
            <span class="ach__desc">${htmlEscape(r.a.desc)}</span>
            <span class="ach__when">${htmlEscape(r.state)}</span>
          </span>
        </li>`).join("")}</ul>
    </details>`;
  }).join("");
}

export async function mountTogether({ section = document.getElementById("achievements-together") } = {}) {
  if (!section || !document.querySelector('meta[name="gt-api"]')) return;
  const s = readSession();
  if (!s || !s.user) { section.hidden = true; return; }
  let box;
  try {
    box = await (await import("../net/inbox-api.js")).getSharedAchievements();
  } catch {
    section.hidden = true;
    return;
  }
  const friends = box && Array.isArray(box.friends) ? box.friends : [];
  const groups = section.querySelector("#achievements-together-groups");
  if (!friends.length || !groups) { section.hidden = true; return; }
  groups.innerHTML = togetherHtml(friends);
  section.hidden = false;
  /* The inbox's Open lands here; the section was hidden when the page
     first moved to it. */
  if (location.hash === "#achievements-together") section.scrollIntoView({ block: "start" });
}
