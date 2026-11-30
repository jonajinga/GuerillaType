/* Share my progress, /you/progress-link/ (release 73; plans/boards.md,
   "Release 73, a private progress link").

   Builds with accounts only (src/you-progress-link.njk); no account is
   needed to use it (73.2 A). This browser keeps, for each profile, the
   code of its one link and the key that can update or withdraw it, in
   localStorage under STORE_KEY, written only when a link is made,
   updated or withdrawn (73.6 A: one at a time).

   On load: with a link kept for the open profile, GET /progress/:code
   says whether it still stands (a link past its end is forgotten, and
   the page offers Make a link again); with none, GET /progress says the
   service is ready. An account service from before release 73 answers
   404: the page says progress links are not ready and offers nothing.

   Make a link builds the snapshot (stats/progress-snapshot.js) and
   sends it, and only it. Update with my latest stats sends a new one;
   the days start again. Withdraw asks once (73.5 A), then deletes the
   link at once. */

import { $ } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { getActive } from "../profiles.js";
import { buildSnapshot } from "../stats/progress-snapshot.js";
import { CODE_RE, TOKEN_RE, dayText, linkFor } from "../social/progress-link.js";

/* The keys are kept by social/progress-keys.js, and since release 249
   also in the account (sync/keep.js), so any device signed in to it can
   update or withdraw the link. */
import { STORE_KEY, readStore, writeStore, validLink } from "../social/progress-keys.js";
import { touched } from "../sync/keep-marks.js";
import { nowIso } from "../util/clock.js";
export { STORE_KEY };

let api = null;
const loadApi = () => (api ||= import("../net/progress-api.js"));

export function keptLink(profileId) {
  const l = readStore().links[profileId];
  return validLink(l) ? l : null;
}
/* A link made, updated or withdrawn: kept with its time, a withdrawal
   as a record of it, and the account told (sync/keep-marks.js). A store
   the browser refuses leaves the link working, only not changeable
   from here. */
function keepLink(profileId, link) {
  const s = readStore();
  const had = s.links[profileId];
  if (link) {
    s.links[profileId] = { code: link.code, token: link.token, expires: link.expires, at: nowIso() };
    delete s.gone[profileId];
  } else {
    delete s.links[profileId];
    if (had) s.gone[profileId] = { code: had.code, at: nowIso(), expires: had.expires };
  }
  writeStore(s);
  touched();
}

export function mountProgressLink() {
  const status = $("#progress-status");
  const makeBox = $("#progress-make");
  const madeBox = $("#progress-made");
  const makeBtn = $("#progress-make-btn");
  const copyBtn = $("#progress-copy");
  const updateBtn = $("#progress-update");
  const withdrawBtn = $("#progress-withdraw");
  if (!makeBox || !madeBox || !makeBtn) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const profileId = () => { try { return (getActive() || {}).id || "default"; } catch { return "default"; } };

  function paint(link) {
    makeBox.hidden = !!link;
    madeBox.hidden = !link;
    makeBtn.disabled = !!link;
    if (link) {
      $("#progress-url").textContent = linkFor(location.origin, link.code);
      $("#progress-ends").textContent = dayText(link.expires);
    }
  }
  function notReady(m) {
    makeBox.hidden = true;
    madeBox.hidden = true;
    say(m.progressErrorText({ status: 404, message: "No such endpoint." }));
  }

  async function load() {
    const m = await loadApi();
    const kept = keptLink(profileId());
    try {
      if (kept) {
        const got = await m.readLink(kept.code);
        const link = { ...kept, expires: got.expires || kept.expires };
        paint(link);
      } else {
        await m.aboutLinks();
        paint(null);
      }
    } catch (e) {
      if (m.notReady(e)) return notReady(m);
      if (kept && m.ended(e)) {
        keepLink(profileId(), null);
        paint(null);
        say("Your last link has ended. You can make a new one.");
        return;
      }
      /* Offline, or the service said something else: show what this
         browser knows, and say why it could not check. */
      paint(kept);
      if (!kept) makeBtn.disabled = false;
      say(m.progressErrorText(e));
    }
  }

  makeBtn.addEventListener("click", async () => {
    let snapshot = null;
    try { snapshot = buildSnapshot(getActive()); } catch { snapshot = null; }
    if (!snapshot) { say("Type a test first, so there is something to show."); return; }
    makeBtn.disabled = true;
    const m = await loadApi();
    try {
      const made = await m.makeLink(snapshot);
      const link = { code: made.code, token: made.token, expires: made.expires };
      keepLink(profileId(), link);
      paint(link);
      say(`Your link is made. It ends on ${dayText(link.expires)}.`);
    } catch (e) {
      makeBtn.disabled = false;
      if (m.notReady(e)) return notReady(m);
      say(m.progressErrorText(e));
    }
  });

  copyBtn.addEventListener("click", async () => {
    const link = keptLink(profileId());
    if (!link) return;
    try {
      await navigator.clipboard.writeText(linkFor(location.origin, link.code));
      say("Link copied.");
    } catch {
      say("It could not be copied. Select the link and copy it.");
    }
  });

  updateBtn.addEventListener("click", async () => {
    const link = keptLink(profileId());
    if (!link) return;
    let snapshot = null;
    try { snapshot = buildSnapshot(getActive()); } catch { snapshot = null; }
    if (!snapshot) { say("Type a test first, so there is something to show."); return; }
    updateBtn.disabled = true;
    const m = await loadApi();
    try {
      const up = await m.updateLink(link.code, link.token, snapshot);
      const next = { ...link, expires: up.expires };
      keepLink(profileId(), next);
      paint(next);
      say(`Updated with your latest stats. It now ends on ${dayText(next.expires)}.`);
    } catch (e) {
      if (m.ended(e)) { keepLink(profileId(), null); paint(null); }
      say(m.progressErrorText(e));
    }
    updateBtn.disabled = false;
  });

  withdrawBtn.addEventListener("click", async () => {
    const link = keptLink(profileId());
    if (!link) return;
    const ok = await confirmModal({
      title: "Withdraw this link?",
      message: "It stops working now, and I delete what it showed. You can make a new link later.",
      confirmLabel: "Withdraw",
      cancelLabel: "Keep the link",
      danger: true,
    });
    if (!ok) return;
    withdrawBtn.disabled = true;
    const m = await loadApi();
    try {
      await m.withdrawLink(link.code, link.token);
      keepLink(profileId(), null);
      paint(null);
      say("The link is withdrawn. It no longer opens.");
    } catch (e) {
      if (m.ended(e)) { keepLink(profileId(), null); paint(null); say("The link had already ended."); }
      else say(m.progressErrorText(e));
    }
    withdrawBtn.disabled = false;
  });

  load();
  /* A link made, updated or withdrawn on another device of the account
     arrives with a sync (release 249): the page shows it at once. */
  let shown = JSON.stringify(keptLink(profileId()));
  window.addEventListener("gt:synced", () => {
    const now = JSON.stringify(keptLink(profileId()));
    if (now === shown) return;
    shown = now;
    load();
  });
}

export default { mountProgressLink };
