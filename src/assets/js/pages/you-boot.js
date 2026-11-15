/* The You pages (plans/quiet.md, the profiles board): /you/account/ and
   its Passkeys page, /you/friends/ and its People page, /you/page/,
   /you/inbox/ (release 35), /you/books/ (release 39, F10),
   /groups/ under Compete (release 39), and the identity header
   of the You section page, /menu/you/. Only in builds with accounts
   (main.js names these pages, and none of them is built without).

   Three small jobs:
   1. The information button of each page opens its dialog of fuller
      help, and a row opens its picker (util/opens.js).
   2. The account's own pages are wired by pages/account-panel.js, which
      mounts whichever parts the page holds.
   3. The header on /menu/you/: the disc with your picture or the
      handle's first letter,
      the handle, and this browser's level and streak. Signed out the
      header is not shown (the page's CSS reads html[data-signed-in]),
      so nothing here asks the account service anything: the handle is
      the one the session cache already holds.
   4. Signed in from the first frame (the owner's look-round of 15
      November 2026): the You pages show their signed-in part from the
      first paint (components/social.css, html[data-signed-in]), and
      this writes in what the session cache already knows (the handle
      and the ways of signing in, on Account) before account.js has
      looked. The inbox opens with the notices it last showed, drawn by
      the line in src/you-inbox.njk before the first paint; here they
      give way to the answer in one step, once its rows are drawn, and
      the answer is kept, for this account and this browser, for next
      time. Signing out deletes it (auth/session.js). */

import { getAccount, onAccountChange, bootAccount } from "../account.js";
import { readSession } from "../auth/session.js";
import { getActive } from "../profiles.js";
import { mainTrack } from "../engine/skill-summary.js";
import { currentStreak } from "../engine/public-summary.js";
import { fillDisc } from "../social/person.js";
import { myPicture, PICTURE_EVENT } from "../social/my-picture.js";
import { wireOpens } from "../util/opens.js";

/* ---- dialogs ---- */
wireOpens();

/* ---- signed in from the first frame ---- */
{
  const s = document.documentElement.hasAttribute("data-signed-in") ? readSession() : null;
  if (s && s.user) {
    const handle = document.getElementById("account-handle");
    if (handle && !handle.textContent) handle.textContent = s.user.handle || "";
    const used = new Set(s.user.providers || []);
    if (Array.isArray(s.user.providers)) for (const row of document.querySelectorAll("[data-account-root] [data-provider]")) {
      const st = row.querySelector("[data-provider-state]");
      if (st) st.textContent = used.has(row.dataset.provider) ? "In use" : "Not in use";
    }
  }
}

/* ---- the inbox's notices, kept for next time ---- */
const inboxList = document.querySelector('[data-you-page="inbox"] #inbox-list');
if (inboxList) {
  const KEPT = "tt:inbox-kept";
  const uidNow = () => { const s = getAccount() || readSession(); return (s && s.user && s.user.id) || null; };
  /* The kept copy goes, and the list shows: in the same task as the
     answer is drawn, so no frame shows neither. */
  const swap = () => {
    const kept = document.getElementById("inbox-kept");
    if (kept) kept.remove();
    inboxList.hidden = false;
  };
  const keep = () => {
    const uid = uidNow();
    if (!uid) return;
    try { localStorage.setItem(KEPT, JSON.stringify({ uid, html: inboxList.innerHTML })); } catch {}
  };
  /* The answer is in once the list is no longer busy and holds its rows
     (a notice each, or the line that says there are none). A failed
     request leaves the list empty: the kept notices stay, not pressable,
     under the message that says what went wrong. */
  new MutationObserver(() => {
    if (inboxList.getAttribute("aria-busy") === "true" || !inboxList.childElementCount) return;
    swap();
    keep();
  }).observe(inboxList, { attributes: true, attributeFilter: ["aria-busy"], childList: true, subtree: true });
  onAccountChange((s) => {
    if (s) return;
    try { localStorage.removeItem(KEPT); } catch {}
    swap();
  });
}

/* ---- the account's pages ---- */
if (document.querySelector("[data-account-root]")) {
  import("./account-panel.js").then((m) => m.mountAccountPanel()).catch((err) => console.warn("[boot] account", err));
}

/* ---- the inbox (release 35) ---- */
if (document.querySelector('[data-you-page="inbox"]')) {
  import("./inbox-page.js").then((m) => m.mountInbox()).catch((err) => console.warn("[boot] inbox", err));
}

/* ---- friend groups (release 39), under Compete ---- */
if (document.querySelector('[data-you-page="groups"]')) {
  import("./groups-page.js").then((m) => m.mountGroups()).catch((err) => console.warn("[boot] groups", err));
}
/* ---- books together (release 39, F10), a row on You ---- */
if (document.querySelector('[data-you-page="books"]')) {
  import("./together-page.js").then((m) => m.mountTogether()).catch((err) => console.warn("[boot] books together", err));
}
/* ---- the friends feed (release 39), at the top of Friends ---- */
if (document.querySelector('[data-you-page="friends"]') && document.querySelector("#friends-feed")) {
  import("./feed-page.js").then((m) => m.mountFeed()).catch((err) => console.warn("[boot] feed", err));
}
/* ---- the You page's header ---- */
const head = document.querySelector("[data-you-head]");
if (head) {
  const paint = () => {
    /* The session cache names the person before account.js has read it. */
    const s = getAccount() || readSession();
    const handle = (s && s.user && s.user.handle) || "";
    fillDisc(head.querySelector("[data-you-disc]"), handle, myPicture());
    head.querySelector("[data-you-handle]").textContent = handle;
    /* The level of the track used most lately and the streak as of
       today, as the Stats row's line counts them (nav.js). */
    const p = getActive();
    const tid = p && mainTrack(p);
    const cur = tid && p.skill && p.skill.tracks && p.skill.tracks[tid] && p.skill.tracks[tid].cur;
    const streak = p ? currentStreak(p) : 0;
    const bits = [];
    if (cur && cur.l >= 1) bits.push(`Level ${cur.l.toLocaleString()}`);
    if (streak > 0) bits.push(`${streak.toLocaleString()}-day streak`);
    const sub = head.querySelector("[data-you-sub]");
    sub.textContent = bits.join(" · ");
    sub.hidden = !bits.length;
  };
  paint();
  onAccountChange(paint);
  window.addEventListener("gt:profiles-saved", paint);
  window.addEventListener(PICTURE_EVENT, paint);
  bootAccount().then(paint);

  /* Your study partner, the line under the header (release 39, F9). */
  const line = document.getElementById("you-partner");
  if (line) {
    const show = (s) => {
      const uid = s && s.user && s.user.id;
      if (!uid) { line.hidden = true; return; }
      import("../social/partner-line.js").then((m) => m.mountPartnerLine(line, uid)).catch(() => {});
    };
    bootAccount().then(() => show(getAccount()));
  }
}
