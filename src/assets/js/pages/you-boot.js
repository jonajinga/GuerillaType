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
   3. Under the head of /menu/you/ (pages/you-head.js, in both builds
      since release 41b), the line for a study partner, signed in. */

import { getAccount, bootAccount } from "../account.js";
import { wireOpens } from "../util/opens.js";

/* ---- dialogs ---- */
wireOpens();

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
