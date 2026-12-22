/* Settings, Privacy, What shows you to other people (release 203):
   Show me in Discover and List my open duels, and Show my season honors
   (release 270), and Rematches from people I dueled (release 403), and Keep my duel record (release 417), and Let others duel my daily run (release 418), and Standing duels (release 477), and Let others watch my races (release 482), and Let others replay my races (release 483), and Show my codename on others' result cards (release 484). Each
   is on from the start and kept by the account service (GET and PUT
   /friends/discover/pref, GET and PUT /duels/listing, GET and PUT
   /duels/rematches, GET and PUT /duels/recording, GET and PUT /duels/daily/sharing, GET and PUT /duels/standing/switch, GET and PUT /live/watch, GET and PUT /live/replay-switch), so a switch here and the same switch on
   Discover are one. With accounts only, signed in only; each is put back
   if its save fails. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";

const SWITCHES = [
  { id: "privacy-discover", read: (m) => m.getDiscoverOn, write: (m) => m.setDiscoverOn, api: "../net/social-api.js" },
  { id: "privacy-open-listed", read: (m) => m.getOpenListing, write: (m) => m.setOpenListing, api: "../net/inbox-api.js" },
  /* Release 403: Rematches from people I dueled (GET and PUT /duels/rematches). */
  { id: "privacy-rematch-any", read: (m) => m.getRematchAny, write: (m) => m.setRematchAny, api: "../net/inbox-api.js" },
  /* Release 417: Keep my duel record (GET and PUT /duels/recording). */
  { id: "privacy-duel-record", read: (m) => m.getDuelRecording, write: (m) => m.setDuelRecording, api: "../net/inbox-api.js" },
  /* Release 418: Let others duel my daily run (GET and PUT /duels/daily/sharing). */
  { id: "privacy-daily-duel", read: (m) => m.getDailySharing, write: (m) => m.setDailySharing, api: "../net/inbox-api.js" },
  /* Release 477: Standing duels (GET and PUT /duels/standing/switch). */
  { id: "privacy-standing-duel", read: (m) => m.getStandingDuels, write: (m) => m.setStandingDuels, api: "../net/inbox-api.js" },
  /* Release 482: Let others watch my races (GET and PUT /live/watch). */
  { id: "privacy-live-watch", read: (m) => m.getLiveWatch, write: (m) => m.setLiveWatch, api: "../net/live-api.js" },
  /* Release 483: Let others replay my races (GET and PUT /live/replay-switch). */
  { id: "privacy-live-replay", read: (m) => m.getLiveReplaySwitch, write: (m) => m.setLiveReplaySwitch, api: "../net/live-api.js" },
  /* Release 484: Show my codename on others' result cards (GET and PUT /live/names-switch). */
  /* Release RR7: Let visitors race my recordings (GET and PUT /live/visitors-switch). */
  { id: "privacy-visitors", read: (m) => m.getVisitorsSwitch, write: (m) => m.setVisitorsSwitch, api: "../net/live-api.js" },
  { id: "privacy-live-names", read: (m) => m.getLiveNamesSwitch, write: (m) => m.setLiveNamesSwitch, api: "../net/live-api.js" },
  /* Release 539: Online now's two switches. */
  { id: "privacy-online", read: (m) => m.getOnlineSwitch, write: (m) => m.setOnlineSwitch, api: "../net/live-api.js" },
  { id: "privacy-daily-race", read: (m) => m.getDailySwitch, write: (m) => m.setDailySwitch, api: "../net/live-api.js" },
  { id: "privacy-live-open", read: (m) => m.getOpenSwitch, write: (m) => m.setOpenSwitch, api: "../net/live-api.js" },
  { id: "privacy-challenge-any", read: (m) => m.getChallengeSwitch, write: (m) => m.setChallengeSwitch, api: "../net/live-api.js" },
  /* Release 270: Show my season honors, the switch on Your public page. */
  { id: "privacy-honors", read: (m) => m.getMyHonors, write: (m) => m.setHonorsPublic, api: "../net/lb-api.js" },
];

export function mountPrivacySwitches({ signal } = {}) {
  const found = SWITCHES.map((s) => ({ ...s, el: document.getElementById(s.id) })).filter((s) => s.el);
  if (!found.length) return;
  let seq = 0;
  async function load(session) {
    const mine = ++seq;
    for (const s of found) s.el.disabled = true;
    if (!session) return;
    for (const s of found) {
      try {
        const m = await import(s.api);
        const r = await s.read(m)();
        if (mine !== seq) return;
        s.el.checked = !!(r && r.on);
        s.el.disabled = false;
      } catch { /* not ready: the switch stays off the table */ }
    }
  }
  for (const s of found) {
    s.el.addEventListener("change", async () => {
      const want = s.el.checked;
      s.el.disabled = true;
      try { await s.write(await import(s.api))(want); }
      catch { s.el.checked = !want; }
      finally { s.el.disabled = false; }
    }, { signal });
  }
  bootAccount().then(() => load(getAccount()));
  const stop = onAccountChange((s) => load(s));
  if (signal) signal.addEventListener("abort", stop);
}
