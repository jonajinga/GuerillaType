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
   (engine/session-recorder.js) from Monday to today.

   Each member but you has Add friend beside their time (release 83,
   social/add-friend.js), which says Friends, Request sent or Accept
   request where that is so; where you all stand is asked in one read
   (GET /friends/state) after GET /groups.

   With a member who is a friend (someone you follow who follows you
   back; the owner's look-round of 15 November 2026), a group also offers
   Duel and Type a book together, by the calls People and Books together
   already make (POST /duels in net/inbox-api.js, POST /together in
   net/groups-api.js), and its maker Invite a friend. Each opens the
   group's friends, one row each; Type a book together then opens a list
   of every book of the library, the books this profile has typed in
   first (social/together.js, fillBookPick), and Ask, once the first
   sheet has closed, since one dialog never opens over another. The friends are asked for
   with the groups (GET /friends); if that fails, the two rows are left
   out and nothing else changes.

   The maker also has Start a race (release 41e; the owner, 15 November
   2026), which starts the group race the Group race page starts
   (POST /groups/:id/race) and opens it at once, as Duel does. How many
   groups the answer holds is kept for the Group race row
   (social/in-group.js).

   Every group has a Group race row (release 76, M.4: Group race left
   Compete's menu for each group's own rows), a link to its part of the
   Group race page, /groups/race/.
   Every group has Reading together (release 66), a link to its part of
   the Reading together page, /groups/reading/, where its maker picks a
   book and the members see one another's chapter.
   Every group has a Group league row (release 67), On or Off, to the
   Group league page, where the group's maker turns it on.
   Each group also has a Bracket row and a Relay row (release 68), to
   /bracket/ and /relay/ for that group, with where each stands for you;
   an account service from before release 68 sends neither, and then
   there are no rows.
   Each group has a Boss row (release 69, plans/boards.md, "Release 69,
   a shared boss") to its boss's page, /group-boss/?group=<id>, with the
   boss's name, "Beaten this week", "From Monday", or for the maker of a
   group with none, "Start one"; and Bosses beaten, the group's mark,
   once it has beaten one (social/shared-boss.js). */

import { noteMet } from "../social/met.js";
import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive } from "../profiles.js";
import { weekSecs } from "../stats/week-time.js";
import { $ } from "../util/dom.js";
import { discNode } from "../social/person.js";
import { insigniaInLine } from "../social/rank-tag.js";
import { friendButton, friendStates } from "../social/add-friend.js";
import { fillBookPick, LIST_FAILED } from "../social/together.js";
import { setInGroup } from "../social/in-group.js";
import { icon } from "../util/icons.js";
import { rowText as bossRowText, winsText as bossWinsText } from "../social/shared-boss.js";
import { iconNode } from "../util/icons.js";

/* A row's chevron, as the templates draw it. */
function chevron() {
  const s = document.createElement("span");
  s.className = "glist__chevron";
  s.setAttribute("aria-hidden", "true");
  s.append(iconNode("chevron-right"));
  return s;
}

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

/* This week's time typed, in seconds, from the daily record (moved to
   stats/week-time.js with release 75, which a class's summary uses). */
export { weekSecs };

/* "1 hr 5 min", "12 min", "Under a minute", or "None yet". */
export function weekText(secs) {
  const s = Math.max(0, Math.round(Number(secs) || 0));
  if (!s) return "None yet";
  if (s < 60) return "Under a minute";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? (m ? `${h} hr ${m} min` : `${h} hr`) : `${m} min`;
}

/* Where a group's bracket or relay stands for you (release 68), as its
   row on Groups says it. */
export function gameText(state) {
  return { turn: "Your turn", open: "Under way", ended: "Ended" }[state] || "None yet";
}

/* A row; with `who`, a person's row with their disc first: a friend's
   picture always, anyone else's while their public page is on (release
   41b; the account service sends which). */
function row(label, value, who) {
  const li = document.createElement("li");
  li.className = who ? "glist__row person" : "glist__row";
  if (who) li.append(discNode(who.handle, "", who.pic, who.rankNo));
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = label;
  /* A member's rank before their codename (social/rank-tag.js). */
  if (who) insigniaInLine(l, who.handle, who.rankNo);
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
  const pick = $("#groups-pick");
  const pickTitle = $("#groups-pick-title");
  const pickRows = $("#groups-pick-list");
  const bookSheet = $("#groups-books");
  const bookPick = $("#groups-book-pick");
  const bookAsk = $("#groups-book-ask");
  const bookNote = $("#groups-book-note");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  let sheetFor = null;
  let bookFor = null;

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

  /* A friend in a sheet: their disc, then their handle. */
  function sheetRow(ul, label, onClick, handle) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row person";
    b.append(discNode(handle));
    const l = document.createElement("span");
    l.className = "glist__label";
    l.textContent = label;
    b.append(l);
    b.addEventListener("click", onClick);
    li.append(b);
    ul.append(li);
  }

  /* Duel: the account service picks the text and asks the friend; the
     duel opens at once, so the one who asked types it first. */
  async function duel(handle) {
    const m = await import("../net/inbox-api.js");
    try {
      const d = await m.startDuel(handle);
      location.assign(`/practice/?duel=${encodeURIComponent(d.id)}`);
    } catch (e) {
      say(e && e.code === "open" ? `You already have a duel open with ${handle}.`
        : e && e.code === "off" ? `${handle} has duels turned off.`
        : m.inboxErrorText(e));
    }
  }

  /* Start a race (release 41e): the account service picks the text and
     tells the group; the race opens at once, as a duel does, so the one
     who started it types it first. */
  async function startRace(g, b) {
    if (b) b.disabled = true;
    const m = await loadApi();
    try {
      const race = await m.startRace(g.id);
      location.assign(`/practice/?grouprace=${encodeURIComponent(race.id)}`);
    } catch (e) {
      if (b) b.disabled = false;
      say(m.raceErrorText(e));
    }
  }

  /* Type a book together: any book of the library, then Ask. */
  async function chooseBook(handle) {
    if (!bookSheet || !bookPick || !bookAsk) return;
    bookFor = handle;
    const n = await fillBookPick(bookPick);
    bookAsk.querySelector(".glist__label").textContent = `Ask ${handle}`;
    bookAsk.disabled = !n;
    bookNote.textContent = n ? "" : LIST_FAILED;
    bookNote.hidden = !!n;
    bookSheet.showModal();
  }
  if (bookAsk) {
    bookAsk.addEventListener("click", () => {
      const book = bookPick.value;
      const handle = bookFor;
      if (!book || !handle) return;
      bookSheet.close();
      act((m) => m.askTogether(book, handle), `Asked ${handle}. It begins when they join.`);
    });
  }

  /* The group's friends, for Duel or for Type a book together. */
  function openPick(kind, handles) {
    if (!pick || !pickRows) return;
    pickTitle.textContent = kind === "duel" ? "Duel" : "Type a book together";
    pickRows.replaceChildren();
    for (const h of handles) {
      sheetRow(pickRows, h, () => {
        pick.close();
        if (kind === "duel") duel(h);
        else chooseBook(h);
      }, h);
    }
    pick.showModal();
  }

  /* A group, the Apple way (family F, 23 November 2026; the board's F4):
     its name large, one line that counts its people, two equal
     buttons (Start a race for its maker, Group race for everyone else,
     and Reading together), the members under This week, time typed
     most first, then the rest as quiet rows. */
  function drawGroup(g, friends = new Set(), states = null) {
    const sec = document.createElement("section");
    sec.className = "glist__group grp";
    const h = document.createElement("h2");
    h.className = "glist__title grp__name";
    h.id = `group-${g.id}-h`;
    h.textContent = g.name;
    sec.setAttribute("aria-labelledby", h.id);
    const members = (g.members || []).slice().sort((a, b) => (Number(b.secs) || 0) - (Number(a.secs) || 0));
    const line = document.createElement("p");
    line.className = "grp__line";
    line.textContent = `${members.length.toLocaleString()} ${members.length === 1 ? "person" : "people"}. Time typed this week, most first.`;
    /* The two buttons. */
    const pair = document.createElement("div");
    pair.className = "ap-pair grp__pair";
    const btnText = (el, text) => { const t = document.createElement("span"); t.textContent = text; el.append(t); return t; };
    if (g.mine) {
      /* Start a race (release 41e), the maker's, as on Group race. */
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn--primary";
      b.dataset.groupAction = "race";
      btnText(b, "Start a race");
      b.addEventListener("click", (ev) => startRace(g, ev.currentTarget));
      pair.append(b);
    } else {
      const a = document.createElement("a");
      a.className = "btn btn--primary";
      a.href = `/groups/race/#race-${encodeURIComponent(g.id)}-h`;
      a.dataset.groupAction = "race-page";
      btnText(a, "Group race");
      pair.append(a);
    }
    /* Reading together (release 66): the group's book, one chapter a
       week, on its own page, for every member. */
    const ra = document.createElement("a");
    ra.className = "btn";
    ra.href = `/groups/reading/#reading-${encodeURIComponent(g.id)}`;
    ra.dataset.groupAction = "reading";
    const rl = document.createElement("span");
    rl.textContent = "Reading together";
    ra.append(rl);
    pair.append(ra);
    /* This week: the members, then anyone invited. */
    const week = document.createElement("div");
    week.className = "glist__group grp__week";
    const wh = document.createElement("h3");
    wh.className = "glist__title";
    wh.textContent = "This week";
    const wul = document.createElement("ul");
    wul.className = "glist__rows";
    for (const p of members) {
      const li = row(p.me ? `${p.handle} (you)` : p.handle, weekText(p.secs), p);
      /* Add friend (release 83), beside each member but you: Friends,
         Request sent, Accept request or Add friend. */
      const add = p.me ? null : friendButton(p.handle, states, say);
      if (!p.me) noteMet(p.handle, "group");
      if (add) li.append(add);
      wul.append(li);
    }
    for (const handle of g.invited || []) wul.append(row(handle, "Invited", { handle }));
    week.append(wh, wul);
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    /* What you can do here with a member who is your friend. */
    const here = members.filter((p) => !p.me && friends.has(p.handle)).map((p) => p.handle);
    if (here.length) {
      for (const [label, kind] of [["Duel", "duel"], ["Type a book together", "together"]]) {
        const li = document.createElement("li");
        li.append(button(label, () => openPick(kind, here)));
        li.firstChild.dataset.groupAction = kind;
        li.firstChild.setAttribute("aria-haspopup", "dialog");
        ul.append(li);
      }
    }
    /* Group race (release 41e): its row moved here from Compete's menu
       in release 76 (M.4), to the group's part of the Group race page.
       A row for the group's maker, whose first button is Start a race. */
    const raceRow = document.createElement("li");
    const rc = document.createElement("a");
    rc.className = "glist__row";
    rc.href = `/groups/race/#race-${encodeURIComponent(g.id)}-h`;
    rc.dataset.groupAction = "race-page";
    const rcl = document.createElement("span");
    rcl.className = "glist__label";
    rcl.textContent = "Group race";
    rc.append(rcl, chevron());
    raceRow.append(rc);
    /* Everyone else has it as the first of the two buttons. */
    if (g.mine) ul.append(raceRow);
    /* The group league (release 67): whether the group is in it, to the
       Group league page, where its maker turns it on. An account service
       from before release 67 sends no `league`, and there is no row. */
    if (typeof g.league === "boolean") {
      const lg = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = "/group-league/";
      a.dataset.groupAction = "league";
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = "Group league";
      const v = document.createElement("span");
      v.className = "glist__value";
      v.textContent = g.league ? "On" : "Off";
      const ch = document.createElement("span");
      ch.className = "glist__chevron";
      ch.setAttribute("aria-hidden", "true");
      ch.innerHTML = icon("chevron-right");
      a.append(l, v, ch);
      lg.append(a);
      ul.append(lg);
    }
    /* A bracket and a relay (release 68): a row each, to its page, with
       where it stands for you, only when the account service says. */
    for (const [label, kind, path] of [["Bracket", "bracket", "/bracket/"], ["Relay", "relay", "/relay/"]]) {
      if (typeof g[kind] !== "string") continue;
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = `${path}?g=${encodeURIComponent(g.id)}`;
      a.dataset.groupAction = kind;
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = label;
      const v = document.createElement("span");
      v.className = "glist__value";
      v.textContent = gameText(g[kind]);
      a.append(l, v, chevron());
      li.append(a);
      ul.append(li);
    }
    /* The group's boss (release 69): one row to its page, for everyone in
       the group, saying how the boss stands; and the mark of the bosses
       it has beaten. An account service from before release 69 sends no
       `boss`, and the rows are left out. */
    if ("boss" in g) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = `/group-boss/?group=${encodeURIComponent(g.id)}`;
      a.dataset.groupAction = "boss";
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = "Boss";
      a.append(l);
      const said = bossRowText(g.boss) || (g.mine ? "Start one" : "");
      if (said) {
        const v = document.createElement("span");
        v.className = "glist__value";
        v.textContent = said;
        a.append(v);
      }
      a.append(chevron());
      li.append(a);
      ul.append(li);
      const wins = bossWinsText(g.bossWins);
      if (wins) ul.append(row("Bosses beaten", wins));
    }
    const li = document.createElement("li");
    if (g.mine) {
      li.append(button("Invite a friend", () => openInvite(g)));
      li.firstChild.dataset.groupAction = "invite";
      li.firstChild.setAttribute("aria-haspopup", "dialog");
      ul.append(li);
      const close = document.createElement("li");
      close.append(button("Close the group", () => act((m) => m.leaveGroup(g.id), `${g.name} is closed.`)));
      ul.append(close);
    } else {
      li.append(button("Leave", () => act((m) => m.leaveGroup(g.id), `You left ${g.name}.`)));
      ul.append(li);
    }
    sec.append(h, line, pair, week, ul);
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

  /* The handles of your friends, or none when they cannot be had. */
  async function friendsNow() {
    try {
      const social = await import("../net/social-api.js");
      const { following = [] } = await social.getFriends();
      return new Set(following.filter((f) => f.mutual).map((f) => f.handle));
    } catch {
      return new Set();
    }
  }

  async function paint() {
    if (!getAccount()) return;
    const m = await loadApi();
    const friends = friendsNow();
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
      const mine = await friends;
      /* In a group or not, for the Group race row (release 41e). */
      const s = getAccount();
      if (s && s.user) setInGroup(s.user.id, (data.groups || []).length);
      const states = await friendStates((data.groups || []).flatMap((g) => (g.members || []).filter((p) => !p.me).map((p) => p.handle)));
      list.replaceChildren(...(data.groups || []).map((g) => drawGroup(g, mine, states)));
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
