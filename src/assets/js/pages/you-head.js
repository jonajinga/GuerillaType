/* The head of the You page, /menu/you/ (partials/you/header.njk), in both
   builds since release 41b (plans/boards.md, 41b.4).

   Signed in: the disc with your picture or the handle's first letter,
   the handle, and this browser's level and streak. Without an account
   (a build without accounts, or signed out): your picture, your level
   and your streak, the level where the handle would be. With none of
   them, the head is hidden, so a first visit opens on the Your picture
   row as before.

   Everything here is read from this browser: the open profile, and the
   session cache for the handle (util/session-cache.js), so no account
   module is loaded and nothing is asked of the account service. It
   follows a change of picture, another profile opened, a sync, and
   signing in or out (account.js sends gt:account). */

import { getActive } from "../profiles.js";
import { mainTrack } from "../engine/skill-summary.js";
import { currentStreak } from "../engine/public-summary.js";
import { fillDisc } from "../social/person.js";
import { shownPicture, PICTURE_EVENT } from "../social/my-picture.js";
import { readSessionCache } from "../util/session-cache.js";

const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');

export function mountYouHead(head = document.querySelector("[data-you-head]")) {
  if (!head) return;
  const disc = head.querySelector("[data-you-disc]");
  const name = head.querySelector("[data-you-handle]");
  const sub = head.querySelector("[data-you-sub]");
  const paint = () => {
    const s = ACCOUNTS ? readSessionCache() : null;
    const handle = (s && s.user && s.user.handle) || "";
    const pic = shownPicture();
    /* The level of the track used most lately and the streak as of
       today, as the Stats row's line counts them (nav.js). */
    const p = getActive();
    const tid = p && mainTrack(p);
    const cur = tid && p.skill && p.skill.tracks && p.skill.tracks[tid] && p.skill.tracks[tid].cur;
    const streak = p ? currentStreak(p) : 0;
    const level = cur && cur.l >= 1 ? `Level ${cur.l.toLocaleString()}` : "";
    const days = streak > 0 ? `${streak.toLocaleString()}-day streak` : "";
    fillDisc(disc, handle, pic);
    if (handle) {
      name.textContent = handle;
      sub.textContent = [level, days].filter(Boolean).join(" · ");
    } else {
      name.textContent = level || days;
      sub.textContent = level ? days : "";
    }
    sub.hidden = !sub.textContent;
    head.dataset.who = handle ? "signed-in" : "you";
    head.hidden = !handle && !pic && !level && !days;
    /* Remembered for the next first paint (partials/you/header.njk). */
    try { localStorage.setItem("tt:you-head", head.hidden ? "0" : "1"); } catch {}
  };
  paint();
  for (const ev of [PICTURE_EVENT, "gt:profiles-saved", "gt:synced", "gt:account"]) window.addEventListener(ev, paint);
  window.addEventListener("storage", paint);
}

mountYouHead();
