/* The You pages (plans/quiet.md, the profiles board): /you/account/ and
   its Passkeys page, /you/friends/ and its People page, /you/page/,
   /you/inbox/ (release 35), /you/books/ (release 39, F10), /you/rival/
   (release 60), /teams/ under Compete (release 65), the Trading Post
   in Play's Supply group,
   /groups/ under Compete (release 39) and /groups/race/ beside it
   (release 41e), /groups/reading/ (release 66), /group-league/ (release
   67), /bracket/ and /relay/ (release 68), a group's boss at /group-boss/
   (release 69), a teacher's classes at /classes/ and one class at
   /classes/class/ (release 75), a maker's families at /families/ and
   one family at /families/family/ (release 70), and the identity header
   of the You section page, /menu/you/. Only in builds with accounts
   (main.js names these pages, and none of them is built without).

   Three small jobs:
   1. The information button of each page opens its dialog of fuller
      help, and a row opens its picker (util/opens.js).
   2. The account's own pages are wired by pages/account-panel.js, which
      mounts whichever parts the page holds.
   3. Under the head of /menu/you/ (pages/you-head.js, in both builds
      since release 41b), the line for a study partner, signed in.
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

import { getAccount, bootAccount, onAccountChange } from "../account.js";
import { readSession } from "../auth/session.js";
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
/* ---- a group race (release 41e), under Compete beside Groups ---- */
if (document.querySelector('[data-you-page="groups-race"]')) {
  import("./group-race-page.js").then((m) => m.mountGroupRace()).catch((err) => console.warn("[boot] group race", err));
}
/* ---- reading together (release 66), from each group on Groups ---- */
if (document.querySelector('[data-you-page="groups-reading"]')) {
  import("./group-reading-page.js").then((m) => m.mountGroupReading()).catch((err) => console.warn("[boot] reading together", err));
}
/* ---- teams (release 65), under Compete ---- */
if (document.querySelector('[data-you-page="teams"]')) {
  import("./teams-page.js").then((m) => m.mountTeams()).catch((err) => console.warn("[boot] teams", err));
}
/* ---- the Trading Post, in Play's Supply group ---- */
if (document.querySelector('[data-you-page="trading-post"]')) {
  import("./trading-post-page.js").then((m) => m.mountTrading()).catch((err) => console.warn("[boot] trading post", err));
}
/* ---- the group league (release 67), under Compete beside Groups ---- */
if (document.querySelector('[data-you-page="group-league"]')) {
  import("./group-league-page.js").then((m) => m.mountGroupLeague()).catch((err) => console.warn("[boot] group league", err));
}
/* ---- a bracket and a relay (release 68), from a group on Groups ---- */
if (document.querySelector('[data-you-page="bracket"]')) {
  import("./bracket-page.js").then((m) => m.mountBracket()).catch((err) => console.warn("[boot] bracket", err));
}
if (document.querySelector('[data-you-page="relay"]')) {
  import("./relay-page.js").then((m) => m.mountRelay()).catch((err) => console.warn("[boot] relay", err));
}
/* ---- a shared boss (release 69), from a group's Boss row on Groups ---- */
if (document.querySelector('[data-you-page="groups-boss"]')) {
  import("./boss-page.js").then((m) => m.mountBoss()).catch((err) => console.warn("[boot] boss", err));
}
/* ---- classes (release 75), from Groups: a teacher's classes, and one ---- */
if (document.querySelector('[data-you-page="classes"]')) {
  import("./classes-page.js").then((m) => m.mountClasses()).catch((err) => console.warn("[boot] classes", err));
}
if (document.querySelector('[data-you-page="classes-class"]')) {
  import("./classes-page.js").then((m) => m.mountClass()).catch((err) => console.warn("[boot] class", err));
}
/* ---- family groups (release 70), from Groups: a maker's families, and one ---- */
if (document.querySelector('[data-you-page="families"]')) {
  import("./families-page.js").then((m) => m.mountFamilies()).catch((err) => console.warn("[boot] families", err));
}
if (document.querySelector('[data-you-page="families-family"]')) {
  import("./families-page.js").then((m) => m.mountFamily()).catch((err) => console.warn("[boot] family", err));
}
/* ---- a rival (release 60), a row on You ---- */
if (document.querySelector('[data-you-page="rival"]')) {
  import("./rival-page.js").then((m) => m.mountRival()).catch((err) => console.warn("[boot] rival", err));
}
/* ---- books together (release 39, F10), a row on You ---- */
if (document.querySelector('[data-you-page="books"]')) {
  import("./together-page.js").then((m) => m.mountTogether()).catch((err) => console.warn("[boot] books together", err));
}
/* ---- the friends feed (release 39), at the top of Friends ---- */
if (document.querySelector('[data-you-page="friends"]') && document.querySelector("#friends-feed")) {
  import("./feed-page.js").then((m) => m.mountFeed()).catch((err) => console.warn("[boot] feed", err));
}
/* ---- Discover (release 194), a row at the foot of Friends ---- */
if (document.querySelector('[data-you-page="friends-discover"]')) {
  import("./discover-page.js").then((m) => m.mountDiscover()).catch((err) => console.warn("[boot] discover", err));
}
/* ---- the You page's header ----
   The head itself is pages/you-head.js, in both builds (release 41b);
   here, with accounts, only the line under it for a study partner. */
const head = document.querySelector("[data-you-head]");
if (head) {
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
