/* The Groups page, /groups/ (release 39; plans/boards.md, F7 and F8).

   Builds with accounts only (src/groups.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: this browser's time typed this week goes to the account
   service first (kept there only while the person is in a group), then
   GET /groups draws the invitations and one group of rows for each
   group: its members, most time first, then Invite a friend and Close
   for the maker, or Leave for anyone else. Every row is built with DOM
   calls.

   Time typed this week is the sum of the profile's daily record
   (engine/session-recorder.js) from Monday to today. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive } from "../profiles.js";
import { localDayIso } from "../util/format.js";
import { $ } from "../util/dom.js";
import { discNode } from "../social/person.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

/* This week's time typed, in seconds, from the daily record. */
export function weekSecs(profile, now = new Date()) {
  const daily = (profile && profile.daily) || {};
  const back = (now.getDay() + 6) % 7;
  const monday = localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back));
  const today = localDayIso(now);
  let ms = 0;
  for (const [day, d] of Object.entries(daily)) {
    if (day >= monday && day <= today && d && Number.isFinite(d.timeMs)) ms += Math.max(0, d.timeMs);
  }
  return Math.round(ms / 1000);
}

/* "1 hr 5 min", "12 min", "Under a minute", or "None yet". */
export function weekText(secs) {
  const s = Math.max(0, Math.round(Number(secs) || 0));
  if (!s) return "None yet";
  if (s < 60) return "Under a minute";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? (m ? `${h} hr ${m} min` : `${h} hr`) : `${m} min`;
}

/* A row; with `who`, a person's row with their disc first: a friend's
   picture always, anyone else's while their public page is on (release
   41b; the account service sends which). */
function row(label, value, who) {
  const li = document.createElement("li");
  li.className = who ? "glist__row person" : "glist__row";
  if (who) li.append(discNode(who.handle, "", who.pic));
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = label;
  li.append(l);
  if (value != null) {
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = value;
    li.append(v);
  }
  return li;
}

function button(label, onClick, cls = "glist__row") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = label;
  b.append(l);
  b.addEventListener("click", onClick);
  return b;
}

export function mountGroups() {
  const list = $("#groups-list");
  const invites = $("#groups-invites");
  const inviteList = $("#groups-invite-list");
  const status = $("#groups-status");
  const make = $("#groups-make");
  const sheet = $("#groups-invite");
  const friendRows = $("#groups-friends");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  let sheetFor = null;

  async function act(fn, done) {
    const m = await loadApi();
    try {
      await fn(m);
      say(done || "");
    } catch (e) {
      say(m.groupErrorText(e));
    }
    await paint();
  }

  function drawGroup(g) {
    const sec = document.createElement("section");
    sec.className = "glist__group";
    const h = document.createElement("h2");
    h.className = "glist__title";
    h.id = `group-${g.id}-h`;
    h.textContent = g.name;
    sec.setAttribute("aria-labelledby", h.id);
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    for (const p of g.members || []) ul.append(row(p.me ? `${p.handle} (you)` : p.handle, weekText(p.secs), p));
    for (const handle of g.invited || []) ul.append(row(handle, "Invited", { handle }));
    const li = document.createElement("li");
    if (g.mine) {
      li.append(button("Invite a friend", () => openInvite(g)));
      ul.append(li);
      const close = document.createElement("li");
      close.append(button("Close the group", () => act((m) => m.leaveGroup(g.id), `${g.name} is closed.`)));
      ul.append(close);
    } else {
      li.append(button("Leave", () => act((m) => m.leaveGroup(g.id), `You left ${g.name}.`)));
      ul.append(li);
    }
    sec.append(h, ul);
    return sec;
  }

  async function openInvite(g) {
    if (!sheet || !friendRows) return;
    sheetFor = g;
    friendRows.replaceChildren();
    try {
      const social = await import("../net/social-api.js");
      const { following = [] } = await social.getFriends();
      const inGroup = new Set([...(g.members || []).map((p) => p.handle), ...(g.invited || [])]);
      const friends = following.filter((f) => f.mutual && !inGroup.has(f.handle));
      if (!friends.length) friendRows.append(row("No friends to invite. A friend is someone you follow who follows you back."));
      for (const f of friends) {
        const li = document.createElement("li");
        li.append(button(f.handle, () => {
          const target = sheetFor;
          sheet.close();
          if (target) act((m) => m.inviteTo(target.id, f.handle), `${f.handle} is invited.`);
        }));
        friendRows.append(li);
      }
      sheet.showModal();
    } catch (e) {
      say((await loadApi()).groupErrorText(e));
    }
  }

  async function paint() {
    if (!getAccount()) return;
    const m = await loadApi();
    try {
      const data = await m.getGroups();
      inviteList.replaceChildren();
      for (const inv of data.invites || []) {
        const li = row(inv.name, `From ${inv.from}`);
        inviteList.append(li);
        const join = document.createElement("li");
        join.append(button(`Join ${inv.name}`, () => act((a) => a.joinGroup(inv.id), `You joined ${inv.name}.`)));
        const decline = document.createElement("li");
        decline.append(button("Decline", () => act((a) => a.leaveGroup(inv.id), "Declined.")));
        inviteList.append(join, decline);
      }
      invites.hidden = !(data.invites || []).length;
      list.replaceChildren(...(data.groups || []).map(drawGroup));
      list.setAttribute("aria-busy", "false");
    } catch (e) {
      list.setAttribute("aria-busy", "false");
      say(m.groupErrorText(e));
    }
  }

  async function start() {
    if (!getAccount()) return;
    const m = await loadApi();
    /* Kept by the account service only while this person is in a group. */
    try { await m.putWeekTime(weekSecs(getActive())); } catch {}
    await paint();
  }

  if (make) make.addEventListener("click", () => act((m) => m.makeGroup(), "The group is made. Invite a friend to it."));
  onAccountChange(start);
  bootAccount().then(start);
}
