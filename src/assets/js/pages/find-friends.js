/* Finding friends, on People (release 96; src/you-friends-people.njk).

   Invite a friend: Make a link asks the account service for a code
   (one live code at a time), and the page shows its QR code, drawn here
   by the site's own encoder (lib/og/qr.js), the code to read aloud, when
   it ends, Share the link, Copy the link and Cancel this link. A
   friend's code typed below opens its invite page, /f/<code>.

   People you have met: social/met.js, kept on this device, each with
   Add friend (social/add-friend.js).

   People your friends know: a switch, off for everyone, and while it is
   on the people who turned it on too and share a friend with you, each
   with how many friends you share and Add friend. */

import { normalizeInvite, inviteUrl, INVITE_USES } from "../social/invites.js";
import { metList } from "../social/met.js";
import { friendButton, friendStates, signedInHandle, explain } from "../social/add-friend.js";
import { qrSvg } from "../og/qr.js";
import { setCodename } from "../social/rank-tag.js";

const $ = (id) => document.getElementById(id);
const api = () => import("../net/social-api.js");
const dayText = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

function say(text, bad) {
  const s = $("invite-status");
  s.textContent = text || "";
  s.hidden = !text;
  s.classList.toggle("is-bad", !!bad);
}

let invite = null;
function paintInvite() {
  $("invite-none").hidden = !!invite;
  $("invite-live").hidden = !invite;
  if (!invite) return;
  const url = inviteUrl(invite.code, location.origin);
  $("invite-code").textContent = invite.code;
  const left = Math.max(0, (invite.max || INVITE_USES) - (invite.uses || 0));
  $("invite-until").textContent = `It ends on ${dayText(invite.until)} or after ${left} more ${left === 1 ? "friend" : "friends"}.`;
  /* Dark on white, in any theme, for any phone's camera. */
  $("invite-qr").innerHTML = qrSvg(url, { size: 200, ink: "#111111", paper: "#FFFFFF", margin: 4 });
}

async function makeLink() {
  const b = $("invite-make");
  b.disabled = true;
  try {
    invite = await (await api()).makeInvite();
    paintInvite();
    say("");
    $("invite-share").focus();
  } catch (e) {
    say(explain(e), true);
  } finally {
    b.disabled = false;
  }
}

async function shareLink() {
  if (!invite) return;
  const url = inviteUrl(invite.code, location.origin);
  const text = "Be my friend on GuerillaType, and race me.";
  if (navigator.share) {
    try { await navigator.share({ title: "GuerillaType", text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  await copyLink();
}
async function copyLink() {
  if (!invite) return;
  try {
    await navigator.clipboard.writeText(inviteUrl(invite.code, location.origin));
    say("Link copied.");
  } catch {
    say("The link could not be copied. Read out the code instead.", true);
  }
}
async function cancelLink() {
  try {
    await (await api()).cancelInvite();
    invite = null;
    paintInvite();
    say("The link is cancelled. Nobody can use it now.");
    $("invite-make").focus();
  } catch (e) {
    say(explain(e), true);
  }
}

function useCode(ev) {
  ev.preventDefault();
  const code = normalizeInvite($("invite-use").value);
  if (!code) { say("A code is eight letters and numbers, such as ABCD-EFGH. Check it and try again.", true); return; }
  location.href = `/f/${code}`;
}

/* A row for a person: their handle, a line under it, and Add friend. */
function personRow(handle, sub, states, rankNo) {
  const li = document.createElement("li");
  const row = document.createElement("div");
  row.className = "glist__row";
  const label = document.createElement("span");
  label.className = "glist__label";
  const a = document.createElement("a");
  a.href = `/u/${encodeURIComponent(handle)}`;
  setCodename(a, handle, rankNo);
  label.append(a);
  if (sub) {
    const s = document.createElement("span");
    s.className = "glist__sub";
    s.textContent = sub;
    label.append(s);
  }
  row.append(label);
  const b = friendButton(handle, states, (t) => say(t, true));
  if (b) row.append(b);
  li.append(row);
  return li;
}

const WHERE = { duel: "A duel", race: "A race", group: "A group", run: "A run you raced" };
async function paintMet() {
  const me = signedInHandle();
  const list = metList(me);
  const box = $("met-box");
  if (!list.length || !me) { box.hidden = true; return; }
  const states = await friendStates(list.map((x) => x.h));
  /* Friends already, and handles the service does not know, are left out. */
  const people = list.filter((x) => states.has(x.h) && states.get(x.h) !== "friends");
  $("met-list").replaceChildren(...people.map((x) => personRow(x.h, WHERE[x.w] || "", states)));
  box.hidden = !people.length;
}

async function paintKnown(answer) {
  const on = !!(answer && answer.on);
  $("known-on").checked = on;
  $("known-on").disabled = false;
  const list = $("known-list");
  const people = on && Array.isArray(answer.people) ? answer.people : [];
  if (!people.length) { list.hidden = true; list.replaceChildren(); return; }
  const states = await friendStates(people.map((p) => p.handle));
  list.replaceChildren(...people.map((p) => personRow(p.handle, `${p.shared} ${p.shared === 1 ? "friend" : "friends"} in common`, states, p.rankNo)));
  list.hidden = false;
}

async function boot() {
  if (!document.querySelector('meta[name="gt-api"]') || !signedInHandle()) {
    for (const id of ["invite-box", "met-box", "known-box"]) { const el = $(id); if (el) el.hidden = true; }
    return;
  }
  $("invite-make").addEventListener("click", makeLink);
  $("invite-share").addEventListener("click", shareLink);
  $("invite-copy").addEventListener("click", copyLink);
  $("invite-cancel").addEventListener("click", cancelLink);
  $("invite-use-form").addEventListener("submit", useCode);
  $("known-on").addEventListener("change", async (ev) => {
    const want = ev.target.checked;
    ev.target.disabled = true;
    try {
      await (await api()).setKnown(want);
      await paintKnown(want ? await (await api()).getKnown() : { on: false, people: [] });
    } catch (e) {
      ev.target.checked = !want;
      ev.target.disabled = false;
      say(explain(e), true);
    }
  });
  const m = await api();
  const [mine, known] = await Promise.all([m.getInvite().catch(() => null), m.getKnown().catch(() => null)]);
  invite = mine && mine.invite ? mine.invite : null;
  $("invite-make").disabled = false;
  paintInvite();
  if (known) paintKnown(known);
  paintMet();
}

boot();
