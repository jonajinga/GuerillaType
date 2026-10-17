/* /inbox/ (M9). The announcements are already on the page, printed at
   build time from src/_data/announcements.js. This marks the ones that
   are newer than the profile's read mark as new, says how many, and
   then moves the mark to now, which clears the count on the menu
   (main.js repaints it when the profile is saved) and, through sync,
   on the person's other devices.

   The mark moves on opening the page, not on scrolling to each
   announcement: there are few of them, they are short, and a count
   that stays up after you have looked is the thing people find most
   annoying about inboxes. */

import { getActive, hasStoredProfiles } from "../profiles.js";
import { markInboxRead } from "../personal.js";
import { unreadCount } from "../engine/social.js";

const items = [...document.querySelectorAll("[data-announcement-at]")];
/* Older than the profile counts as read, as in main.js's menu count. A
   visitor with nothing stored yet has an unsaved Default made as this
   page loaded, so nothing is new to them: every announcement came out
   before they did anything here, which is the rule for a profile's
   birth too. Their first save (a run, a setting) starts the clock, and
   announcements after it are new. */
const stored = hasStoredProfiles();
const me = getActive() || {};
const readAt = [me.inboxReadAt || "", me.createdAt || ""].sort().pop();
const fresh = items.filter((li) => li.dataset.announcementAt > readAt);
for (const li of fresh) {
  const tag = li.querySelector(".inbox__new");
  if (tag) tag.hidden = false;
  li.classList.add("is-new");
}
const status = document.getElementById("inbox-status");
const n = unreadCount(items.map((li) => li.dataset.announcementAt), readAt);
if (status) {
  status.textContent = n
    ? `${n} new ${n === 1 ? "announcement" : "announcements"} since you last looked. They are marked read now.`
    : items.length ? "Nothing new since you last looked." : "";
}
/* Reading the inbox is not a reason to start storing a profile: with
   nothing stored there is no mark to move, and nothing was new. */
if (stored) markInboxRead();
