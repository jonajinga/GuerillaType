/* The head of the You page, /menu/you/ (partials/you/header.njk), in both
   builds since release 41b (plans/boards.md, 41b.4).

   Signed in: the disc with your picture or the handle's first letter,
   the handle, and this browser's level and streak. Without an account
   (a build without accounts, or signed out): your picture, your level
   and your streak, the level where the handle would be. With none of
   them, or only the default picture of a profile that never chose, the
   head is hidden, so a first visit opens on the Your picture row as
   before.

   Everything here is read from this browser: the open profile, and the
   session cache for the handle (util/session-cache.js), so no account
   module is loaded and nothing is asked of the account service. It
   follows a change of picture, another profile opened, a sync, and
   signing in or out (account.js sends gt:account). */

import { getActive } from "../profiles.js";
import { mainTrack } from "../engine/skill-summary.js";
import { currentStreak } from "../engine/public-summary.js";
import { fillDisc } from "../social/person.js";
import { shownPicture, pictureChosen, PICTURE_EVENT } from "../social/my-picture.js";
import { readSessionCache } from "../util/session-cache.js";
import { myWorn, OUTFIT_EVENT } from "../social/my-outfit.js";
import { rankOfLevel } from "../engine/rank.js";
import { setCodename, paintOwnRank } from "../social/rank-tag.js";
import { speedText, speedUnit } from "../util/speed-unit.js";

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
    /* Your rank (plans/guerrilla-theme.md, items 1 and 2), from this
       browser's level: its patch on your picture, its name before your
       codename, and large under the head with the next one's threshold. */
    const rank = cur && cur.l >= 1 ? rankOfLevel(cur.l) : null;
    /* What your picture wears from the Supply Depot (social/my-outfit.js). */
    fillDisc(disc, handle, pic, rank && rank.n, myWorn(p));
    const unit = speedUnit(p);
    paintOwnRank(document.querySelector("[data-rank-own]"), rank ? cur.l : 0, (w) => speedText(w, unit));
    if (handle) {
      setCodename(name, handle, rank && rank.n);
      sub.textContent = [level, days].filter(Boolean).join(" · ");
    } else {
      name.textContent = level || days;
      sub.textContent = level ? days : "";
    }
    sub.hidden = !sub.textContent;
    head.dataset.who = handle ? "signed-in" : "you";
    /* The default picture alone (23 November 2026) is no reason for a
       head: a first visit still opens on the rows, where Your picture
       shows it. */
    head.hidden = !handle && !level && !days && !(pic && (pictureChosen(p) || pic === "owner"));
    /* Remembered for the next first paint (partials/you/header.njk). */
    try { localStorage.setItem("tt:you-head", head.hidden ? "0" : "1"); } catch {}
  };
  paint();
  for (const ev of [PICTURE_EVENT, OUTFIT_EVENT, "gt:profiles-saved", "gt:synced", "gt:account"]) window.addEventListener(ev, paint);
  window.addEventListener("storage", paint);
}

mountYouHead();
