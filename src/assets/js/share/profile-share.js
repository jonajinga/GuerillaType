/* Sharing a public profile (TODO 5a). The button is an ordinary share
   button (share/share.js reads its data-share-* attributes), so the
   phone's or computer's own share menu, Copy link and the destinations
   all come from the one sheet. What it carries is the profile's address
   and a line naming the handle: nothing from the profile itself, and
   nothing personal. The button is shown only to the profile's owner,
   and only while the profile is public; the callers decide that. */
export function setProfileShare(btn, handle, url) {
  if (!btn || !handle || !url) return;
  btn.dataset.share = "";
  btn.dataset.shareKind = "profile";
  btn.dataset.shareUrl = url;
  btn.dataset.shareTitle = `${handle} on GuerillaType`;
  btn.dataset.shareText = `My typing profile on GuerillaType: ${handle}.`;
}
