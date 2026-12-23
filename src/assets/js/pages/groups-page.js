/* The Camps page, /camps/ (release 39 as Groups at /groups/; plans/
   boards.md, F7 and F8; camps since release camps, plans/guerrilla-
   theme.md, item 7, and plans/boards.md, "Camps").

   Camps: each camp's section opens with its picture, its people by the
   fire (social/camp-scene.js), its flag in the camp's color, which its
   maker chooses under Banner; then its name, the one thing to do, the
   fire's three logs (social/camp-fire.js), This week (runs and best run,
   nobody named), then its members in codename order. At the
   foot, Count me in camp totals, on unless turned off (PUT
   /groups/counting). The account service keeps the routes' old names.

   Builds with accounts only (src/groups.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: this browser's time typed this week goes to the account
   service first (kept there only while the person is in a group), then
   GET /groups draws the invitations and one group of rows for each
   group: its members, then Invite a friend and Close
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
import { reducedMotion } from "../util/motion.js";
import { wentNow } from "../social/send-soon.js";
import { MIN_MEMBERS } from "../social/group-league.js";
import { icon } from "../util/icons.js";
import { rowText as bossRowText, winsText as bossWinsText } from "../social/shared-boss.js";
import { iconNode } from "../util/icons.js";
import { CAMP_COLORS, campColor, campColorName, memberWeek, timeText, totalsRows } from "../social/camps.js";
import { campWords, fireOf, litText, minsText, nextGrown } from "../social/camp-fire.js";
import { SEATS, campScene, headsAt } from "../social/camp-scene.js";
import { bandanaById, bannerSvg } from "../og/picture.js";
import { defaultPicture } from "../util/default-picture.js";
import { speedText, speedUnit } from "../util/speed-unit.js";

/* A bandana's color, for the camp's flag and tent (lib/og/picture.js). */
const bandColor = (id) => (bandanaById(id) || {}).color || "";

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

/* "1 hr 5 min", "12 min", "Under a minute", or "None yet" (social/
   camps.js, timeText, which the camp's totals use too). */
export const weekText = timeText;

/* Where a camp's bracket or relay stands for you (release 68), as its
   row on Camps says it. */
export function gameText(state) {
  return { turn: "Your turn", open: "Under way", ended: "Ended" }[state] || "None yet";
}

/* A row; with `who`, a person's row with their disc first: a friend's
   picture always, anyone else's while their public page is on (release
   41b; the account service sends which). */
function row(label, value, who) {
  const li = document.createElement("li");
  li.className = who ? "glist__row person" : "glist__row";
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = label;
  /* A member's rank before their codename (social/rank-tag.js); where
     it is written, the picture has no patch (release 252). */
  if (who) { const written = insigniaInLine(l, who.handle, who.rankNo); li.append(discNode(who.handle, "", who.pic, who.rankNo, { patch: !written })); }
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
  const byName = (a, b) => (a.handle < b.handle ? -1 : a.handle > b.handle ? 1 : 0);
  const bookSheet = $("#groups-books");
  const bookPick = $("#groups-book-pick");
  const bookAsk = $("#groups-book-ask");
  const bookNote = $("#groups-book-note");
  const colorSheet = $("#camps-color");
  const colorRows = $("#camps-colors");
  const counting = $("#camps-counting");
  const countingInput = $("#camps-counting-on");
  if (!list) return;
  /* A message about one camp stands in that camp, under its name, in
     view; any other, and one about a camp that is gone, in #groups-status
     below them all. The camp's is kept so that a repaint shows it again. */
  let note = null;
  const noteOf = (id) => list.querySelector(`[data-camp="${CSS.escape(id)}"] .grp__status`);
  const show = (p, msg) => { p.textContent = msg || ""; p.hidden = !msg; };
  function say(msg, camp) {
    note = msg && camp ? { camp, text: msg } : null;
    const at = note && noteOf(camp);
    for (const p of list.querySelectorAll(".grp__status")) show(p, "");
    show(status, at ? "" : msg);
    if (!msg) return;
    const p = at || status;
    if (at) show(at, msg);
    p.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "instant" : "smooth" });
  }
  let sheetFor = null;
  let bookFor = null;
  let colorFor = null;

  /* `camp` is the id of the camp it is about, or finds it in the answer. */
  async function act(fn, done, camp) {
    const m = await loadApi();
    let msg = typeof done === "function" ? "" : done || "", out = null, failed = false;
    try {
      out = await fn(m);
      if (typeof done === "function") msg = done(out);
    } catch (e) {
      msg = m.groupErrorText(e);
      failed = true;
    }
    /* Painted first, so the message is written into what stands. A
       repaint that fails has said so itself. */
    if ((await paint()) === false && !failed) return;
    say(msg, typeof camp === "function" ? (out ? camp(out) : null) : camp);
  }

  /* Closing deletes a camp that only its keeper is in, and leaving deletes
     what you did in it (workers/api, social/groups.ts, close), so each
     asks first, with a typed word, as a class and a family do. A keeper
     whose camp has others in it leaves, and it passes to one of them. */
  async function closeCamp(g) {
    const asked = (g.invited || []).length;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Close ${g.name}?`,
      message: [
        "You are the only person in it.",
        `Its races, books, brackets, relays, boss, and marks are deleted for good${asked ? `, and ${asked === 1 ? "one invitation" : `${asked} invitations`} not yet answered` : ""}. You keep your own runs.`,
      ],
      confirmLabel: "Close the camp",
      danger: true,
      typed: "close",
    });
    if (ok) act((m) => m.leaveGroup(g.id), `${g.name} is closed.`, g.id);
  }
  async function leaveCamp(g) {
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Leave ${g.name}?`,
      message: [
        ...(g.mine ? ["The camp stays, and passes to someone else in it."] : []),
        "What you did in the camp's races, books, and brackets, and to its boss, is deleted for good. You keep your own runs. To come back, you need a new invitation.",
      ],
      confirmLabel: "Leave the camp",
      danger: true,
      typed: "leave",
    });
    if (ok) act((m) => m.leaveGroup(g.id, !!g.mine), (out) => `You left ${g.name}.${out && out.to ? ` ${out.to} keeps it now.` : ""}`, g.id);
  }

  /* The maker takes someone out, or takes an invitation back. What the
     person did here goes with them, as when they leave (workers/api,
     social/groups.ts, removeMember), so that asks first; an invitation
     can simply be sent again. */
  async function removeOne(g, handle, invited) {
    if (!invited) {
      const { confirmModal } = await import("../util/modal.js");
      const ok = await confirmModal({
        title: `Remove ${handle} from ${g.name}?`,
        message: "What they did in the camp's races, books, and brackets, and to its boss, is deleted for good. They keep their own runs. To come back, they need a new invitation.",
        confirmLabel: "Remove",
        danger: true,
        typed: "remove",
      });
      if (!ok) return;
    }
    act((m) => m.removeMember(g.id, handle), invited ? `The invitation to ${handle} is taken back.` : `${handle} is out of ${g.name}.`, g.id);
  }
  function openRemove(g) {
    if (!pick || !pickRows) return;
    pickTitle.textContent = "Remove someone";
    pickRows.replaceChildren();
    const add = (handle, invited) => sheetRow(pickRows, invited ? `${handle}, invited` : handle, () => { pick.close(); removeOne(g, handle, invited); }, handle);
    for (const p of (g.members || []).slice().sort(byName)) if (!p.me) add(p.handle, false);
    for (const handle of g.invited || []) add(handle, true);
    pick.showModal();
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
  async function duel(handle, camp) {
    const m = await import("../net/inbox-api.js");
    try {
      const d = await m.startDuel(handle);
      location.assign(`/practice/?duel=${encodeURIComponent(d.id)}`);
    } catch (e) {
      say(e && e.code === "open" ? `You already have a duel open with ${handle}.`
        : e && e.code === "off" ? `${handle} has duels turned off.`
        : m.inboxErrorText(e), camp);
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
      say(m.raceErrorText(e), g.id);
    }
  }

  /* Type a book together: any book of the library, then Ask. */
  async function chooseBook(handle, camp) {
    if (!bookSheet || !bookPick || !bookAsk) return;
    bookFor = { handle, camp };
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
      const { handle, camp } = bookFor || {};
      if (!book || !handle) return;
      bookSheet.close();
      act((m) => m.askTogether(book, handle), `Asked ${handle}. It begins when they join.`, camp);
    });
  }

  /* The group's friends, for Duel or for Type a book together. */
  function openPick(kind, handles, camp) {
    if (!pick || !pickRows) return;
    pickTitle.textContent = kind === "duel" ? "Duel" : "Type a book together";
    pickRows.replaceChildren();
    for (const h of handles) {
      sheetRow(pickRows, h, () => {
        pick.close();
        if (kind === "duel") duel(h, camp);
        else chooseBook(h, camp);
      }, h);
    }
    pick.showModal();
  }

  /* The top of a camp (plans/camps.md, camps-home-a): its picture with
     its people by the fire, its name, the one thing to do, and the three
     logs. An account service from before the fire sends no `fire`, and
     then the picture shows embers and there are no logs. */
  function campTop(g, { h, line, said, members, color }) {
    const fire = g.fire || { mins: 0, goal: 20, lit: 0, founded: "" };
    const { logs, parts } = fireOf(fire.mins, fire.goal);
    const art = document.createElement("div");
    art.className = "camp-scene";
    art.dataset.camp = color;
    art.dataset.logs = String(logs);
    art.style.setProperty("--camp", bandColor(color));
    /* You sit in the middle, and the others from the fire outward. */
    const by = [...members.filter((p) => p.me), ...members.filter((p) => !p.me)];
    const years = fire.founded ? Math.max(0, Math.floor((Date.now() - Date.parse(fire.founded)) / (365.25 * 864e5))) : 0;
    art.innerHTML = campScene({ logs, lit: fire.lit, people: by.length, years });
    for (const frame of ["wide", "tall"]) {
      const heads = document.createElement("div");
      heads.className = `camp-scene__heads camp-scene__heads--${frame}`;
      headsAt(frame).slice(0, by.length).forEach((at, i) => {
        const p = by[i], d = discNode(p.handle, "", p.pic || defaultPicture(p.handle), undefined, { patch: false });
        d.style.cssText = `left:${(at.x * 100).toFixed(2)}%;top:${(at.y * 100).toFixed(2)}%;width:${(at.w * 100).toFixed(2)}%`;
        if (at.flip) d.classList.add("is-turned");
        heads.append(d);
      });
      if (by.length > SEATS[frame]) {
        const more = document.createElement("span");
        more.className = "camp-scene__more";
        more.textContent = `and ${by.length - SEATS[frame]} more`;
        heads.append(more);
      }
      heads.setAttribute("aria-hidden", "true");
      art.append(heads);
    }
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", campWords({ name: g.name, color: campColorName(color), logs, lit: fire.lit, handles: members.filter((p) => !p.me).map((p) => p.handle), me: true }));

    const now = document.createElement("div");
    now.className = "camp-now";
    const t = document.createElement("h3"), w = document.createElement("p");
    const [title, text, label, go] = nextThing(g, members, logs);
    t.textContent = title;
    w.textContent = text;
    let act;
    if (typeof go === "string") { act = document.createElement("a"); act.href = go; } else { act = document.createElement("button"); act.type = "button"; act.addEventListener("click", go); act.setAttribute("aria-haspopup", "dialog"); }
    act.className = "btn camp-now__go";
    act.dataset.groupAction = "now";
    act.textContent = label;
    now.append(t, w, act);

    const out = [art, h, line, said, now];
    if (g.fire) {
      const box = document.createElement("div");
      box.className = "camp-logs";
      const bar = document.createElement("span");
      bar.className = "camp-logs__bar";
      bar.setAttribute("aria-hidden", "true");
      for (const p of parts) { const i = document.createElement("i"), b = document.createElement("b"); b.style.width = `${Math.round(p * 100)}%`; i.append(b); bar.append(i); }
      const say = document.createElement("p");
      const next = nextGrown(fire.lit);
      say.textContent = `${minsText(fire.mins, fire.goal)}.${next ? ` ${next.name[0].toUpperCase()}${next.name.slice(1)} at ${litText(next.at)}.` : ""}`;
      box.append(bar, say);
      out.push(box);
    }
    return out;
  }
  /* The one thing to do: a turn that waits, then a friend for a camp of
     one, then the fire. */
  function nextThing(g, members, logs) {
    const at = (path) => `${path}?g=${encodeURIComponent(g.id)}`;
    if (g.relay === "turn") return ["The relay is on", "A part is waiting for you.", "Take it", at("/relay/")];
    if (g.bracket === "turn") return ["Your match is open", "The bracket waits for your run.", "Type it", at("/bracket/")];
    if (g.mine && members.length < 2 && !(g.invited || []).length) return ["There is room by the fire", "A camp is for friends, two people or more.", "Invite a friend", () => openInvite(g)];
    if (!logs) return ["Light the fire", "Any 20 minutes this week, from all of you, light the first log.", "Start typing", "/practice/"];
    return ["Sit by the fire", "Type anything. It all counts.", "Start typing", "/practice/"];
  }

  /* A camp, the Apple way (family F, 23 November 2026; the board's F4),
     with its picture, whose flag is in the camp's color, then its
     name large, one line that counts its people, the one thing to do and
     the fire's logs (campTop, above), This week (nobody named),
     the members in codename order, then the rest as quiet rows. */
  function drawGroup(g, friends = new Set(), states = null) {
    const sec = document.createElement("section");
    sec.className = "glist__group grp";
    const color = campColor(g.id, g.color);
    sec.dataset.campColor = color;
    sec.dataset.camp = g.id;
    const h = document.createElement("h2");
    h.className = "glist__title grp__name";
    h.id = `group-${g.id}-h`;
    h.textContent = g.name;
    sec.setAttribute("aria-labelledby", h.id);
    /* What was last said about this camp (say, above). */
    const said = document.createElement("p");
    said.className = "glist__footnote grp__status";
    said.setAttribute("role", "status");
    said.hidden = true;
    const members = (g.members || []).slice().sort(byName);
    const line = document.createElement("p");
    line.className = "grp__line";
    line.textContent = `${members.length.toLocaleString()} ${members.length === 1 ? "person" : "people"}${g.fire && g.fire.lit ? `, ${litText(g.fire.lit)}` : ""}.`;
    /* This week (camps): the camp's time typed, runs and best run, added
       up by the account service over the members who count, with
       nobody named; an account service from before camps sends no
       totals, and there are none. */
    const totals = document.createElement("div");
    totals.className = "glist__group grp__totals";
    /* The time typed is the fire's own line above; an account service
       from before the fire has only this. */
    const rows = totalsRows(g.totals, (w) => speedText(w, speedUnit())).slice(g.fire ? 1 : 0);
    if (rows.length) {
      const th = document.createElement("h3");
      th.className = "glist__title";
      th.textContent = "This week";
      const tul = document.createElement("ul");
      tul.className = "glist__rows";
      for (const [label, value] of rows) tul.append(row(label, value));
      totals.append(th, tul);
    } else totals.hidden = true;
    /* The members, by codename, then anyone invited. Nobody is shown
       another member's minutes: the camp has one total. */
    const week = document.createElement("div");
    week.className = "glist__group grp__week";
    const wh = document.createElement("h3");
    wh.className = "glist__title";
    wh.textContent = "Members";
    const wul = document.createElement("ul");
    wul.className = "glist__rows";
    for (const p of members) {
      const li = row(p.me ? `${p.handle} (you)` : p.handle, null, p);
      /* Add friend (release 83), beside each member but you: Friends,
         Request sent, Accept request or Add friend. */
      const add = p.me ? null : friendButton(p.handle, states, (msg) => say(msg, g.id));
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
        li.append(button(label, () => openPick(kind, here, g.id)));
        li.firstChild.dataset.groupAction = kind;
        li.firstChild.setAttribute("aria-haspopup", "dialog");
        ul.append(li);
      }
    }
    /* Start a race (release 41e), for the camp's maker; the Camp race page
       (its row moved here from Compete's menu in release 76, M.4); and
       Reading together (release 66), the camp's book, a chapter a week. */
    if (g.mine) {
      const li = document.createElement("li");
      li.append(button("Start a race", (ev) => startRace(g, ev.currentTarget)));
      li.firstChild.dataset.groupAction = "race";
      ul.append(li);
    }
    for (const [label, action, href] of [
      ["Camp race", "race-page", `/camps/race/#race-${encodeURIComponent(g.id)}-h`],
      ["Reading together", "reading", `/camps/reading/#reading-${encodeURIComponent(g.id)}`],
    ]) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = href;
      a.dataset.groupAction = action;
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = label;
      a.append(l, chevron());
      li.append(a);
      ul.append(li);
    }
    /* Play together: Boss raid and Tug of War in a room the camp's members
       see, and whether one is open now. Only where rooms are open. */
    if (document.querySelector('[data-you-page="groups"][data-rooms]')) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = `/games/together/?camp=${encodeURIComponent(g.id)}`;
      a.dataset.groupAction = "play";
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = "Play together";
      const v = document.createElement("span");
      v.className = "glist__value";
      a.append(l, v, chevron());
      li.append(a);
      ul.append(li);
      import("../net/play-api.js").then((m) => m.getCampRoom(g.id)).then(({ room }) => { if (room) v.textContent = "A room is open"; }).catch(() => { /* the row still leads there */ });
    }
    /* The group league (release 67): whether the group is in it, to the
       Group league page, where its maker turns it on. An account service
       from before release 67 sends no `league`, and there is no row. */
    if (typeof g.league === "boolean") {
      const lg = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = "/camp-league/";
      a.dataset.groupAction = "league";
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = "Camp league";
      const v = document.createElement("span");
      v.className = "glist__value";
      /* A camp too small to be placed is not in it yet, on or not. */
      v.textContent = !g.league ? "Off" : members.length < MIN_MEMBERS ? `Needs ${MIN_MEMBERS} people` : "On";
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
      a.href = `/camp-boss/?group=${encodeURIComponent(g.id)}`;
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
    /* Banner (camps): the maker chooses its color. */
    if (g.mine) {
      const bl = document.createElement("li");
      const b = button("Banner", () => openColor(g));
      const v = document.createElement("span");
      v.className = "glist__value";
      v.textContent = campColorName(color);
      b.append(v);
      b.dataset.groupAction = "banner";
      b.setAttribute("aria-haspopup", "dialog");
      bl.append(b);
      ul.append(bl);
    }
    const li = document.createElement("li");
    if (g.mine) {
      li.append(button("Invite a friend", () => openInvite(g)));
      li.firstChild.dataset.groupAction = "invite";
      li.firstChild.setAttribute("aria-haspopup", "dialog");
      ul.append(li);
      if (members.length > 1 || (g.invited || []).length) {
        const out = document.createElement("li");
        out.append(button("Remove someone", () => openRemove(g)));
        out.firstChild.dataset.groupAction = "remove";
        out.firstChild.setAttribute("aria-haspopup", "dialog");
        ul.append(out);
      }
      const out = document.createElement("li");
      out.append(members.length > 1 ? button("Leave", () => leaveCamp(g)) : button("Close the camp", () => closeCamp(g)));
      ul.append(out);
    } else {
      li.append(button("Leave", () => leaveCamp(g)));
      ul.append(li);
    }
    const top = campTop(g, { h, line, said, members, color });
    sec.append(...top, totals, week, ul);
    return sec;
  }

  /* Banner: the bandana colors, one row each, its banner first; the
     camp's own is marked Now. One sheet for every camp: the script
     writes which one it is for as it opens. */
  function openColor(g) {
    if (!colorSheet || !colorRows) return;
    colorFor = g;
    const now = campColor(g.id, g.color);
    colorRows.replaceChildren();
    for (const c of CAMP_COLORS) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row";
      b.dataset.campColor = c.id;
      b.setAttribute("aria-pressed", String(c.id === now));
      const pic = document.createElement("span");
      pic.className = "grp__swatch";
      pic.innerHTML = bannerSvg({ band: c.id, width: 44 });
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = c.name;
      b.append(pic, l);
      if (c.id === now) {
        const v = document.createElement("span");
        v.className = "glist__value";
        v.textContent = "Now";
        b.append(v);
      }
      b.addEventListener("click", () => {
        const target = colorFor;
        colorSheet.close();
        if (target && c.id !== now) act((m) => m.setCampColor(target.id, c.id), `${target.name}'s banner is ${c.name.toLowerCase()} now.`, target.id);
      });
      li.append(b);
      colorRows.append(li);
    }
    colorSheet.showModal();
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
          if (target) act((m) => m.inviteTo(target.id, f.handle), `${f.handle} is invited.`, target.id);
        }));
        friendRows.append(li);
      }
      sheet.showModal();
    } catch (e) {
      say((await loadApi()).groupErrorText(e), g.id);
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
        join.append(button(`Join ${inv.name}`, () => act((a) => a.joinGroup(inv.id), `You joined ${inv.name}.`, inv.id)));
        const decline = document.createElement("li");
        decline.append(button("Decline", () => act((a) => a.leaveGroup(inv.id), "Declined.")));
        inviteList.append(join, decline);
      }
      invites.hidden = !(data.invites || []).length;
      const mine = await friends;
      /* In a camp or not, for the Camp race row (release 41e). */
      const s = getAccount();
      if (s && s.user) setInGroup(s.user.id, (data.groups || []).length);
      const states = await friendStates((data.groups || []).flatMap((g) => (g.members || []).filter((p) => !p.me).map((p) => p.handle)));
      list.replaceChildren(...(data.groups || []).map((g) => drawGroup(g, mine, states)));
      list.setAttribute("aria-busy", "false");
      const at = note && noteOf(note.camp);
      if (at) show(at, note.text);
      /* Count me in camp totals (camps): shown once the account service
         says where it stands; one from before camps says nothing. */
      if (counting && countingInput && typeof data.counting === "boolean") {
        countingInput.checked = data.counting;
        countingInput.disabled = false;
        counting.hidden = false;
      }
    } catch (e) {
      list.setAttribute("aria-busy", "false");
      say(m.groupErrorText(e));
      return false;
    }
  }

  async function start() {
    if (!getAccount()) return;
    const m = await loadApi();
    /* Kept by the account service only while this person is in a camp,
       and counted toward it unless they turned that off. */
    try { await m.putWeekTime(memberWeek(getActive())); wentNow("camp"); } catch {}
    await paint();
  }

  if (make) make.addEventListener("click", () => act((m) => m.makeGroup(), "The camp is made. Invite a friend to it.", (r) => r.id));
  if (countingInput) {
    countingInput.addEventListener("change", async () => {
      const want = countingInput.checked;
      countingInput.disabled = true;
      const m = await loadApi();
      try {
        await m.setCounting(want);
        if (want) { try { await m.putWeekTime(memberWeek(getActive())); } catch {} }
        await act(async () => {}, want ? "Your typing counts in your camps' totals." : "Your typing is left out of your camps' totals.");
      } catch (e) {
        countingInput.checked = !want;
        countingInput.disabled = false;
        say(m.groupErrorText(e));
      }
    });
  }
  onAccountChange(start);
  bootAccount().then(start);
}
