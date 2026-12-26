/* The Friends page, /you/friends/ (release 39; plans/boards.md, F1 to
   F3), drawn again in release 203 (the owner's answers of 28 November
   2026): it opens on your friends, each with a picture, a codename, a
   rank, one short line of what they did lately and a Duel button, with
   Send a phrase and More beside it from 900 px (social/people-row.js,
   social/friend-week.js). A segmented control, Friends, Activity and
   Requests, chooses what shows; Requests is there only while someone
   waits. The sheets behind Duel and More are pages/account-panel.js's,
   asked for by the events gt:friend-duel, gt:friend-phrase and
   gt:friend-more; it answers a change with gt:friends-changed, which
   draws the friends again. The feed and what you share are under
   Activity, as the page was before.

   Builds with accounts only (src/you-friends.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /feed, then one row for each friend's event, newest
   first, built with DOM calls. An event holds only a speed, a book's id
   or an achievement's id (workers/api/src/social/feed.ts); the words
   come from the site's own lists here, so a book the library no longer
   has, or an achievement the site no longer lists, is left out.

   The switches are the account service's (feed_prefs). Share with
   friends starts on (the owner, 23 November 2026; it started off, F2),
   and the three kinds beneath it show only while it is on. Each is saved as it is
   pressed and put back if the save fails. What the service answers is
   also kept in this browser (social/feed-share.js), so that a run here
   sends an event only while sharing is on.

   An account service from before release 39 answers 404: the page says
   the feed is not ready and shows no switches.

   Above the feed, Friend requests (release 83): the people who asked to
   be your friend and whom you have not answered, each with Accept and
   Decline (social/add-friend.js has the rest of Add friend). */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { readSession } from "../auth/session.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { discNode, setDiscPatch } from "../social/person.js";
import { setCodename, insigniaInLine } from "../social/rank-tag.js";
import { rememberFeedPrefs } from "../social/feed-share.js";
import { $ } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { personRow, actionButton, joinLine, rankNameOf } from "../social/people-row.js";
import { weekBest, weekFacts, weekLine } from "../social/friend-week.js";
import { barHtml } from "../util/figures.js";
import { getActive } from "../profiles.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

let names = null;
/* Book titles from the library's list, achievement names from the
   site's own list: asked for once, and only when there is an event. */
const loadNames = () => (names ||= Promise.all([
  fetch("/data/library-list.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
  import("../engine/achievements.js").catch(() => null),
]).then(([lib, ach]) => ({
  books: new Map(((lib && lib.books) || []).map((b) => [b[0], b[1]])),
  badge: (id) => (ach && ach.byId && ach.byId(id) && ach.byId(id).name) || null,
})));

function dayText(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (d.toDateString() === new Date().toDateString()) return "Today";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

/* What an event says, as parts: strings, and { title } for a book's
   title, which is set in italics. Null when the site cannot name it. */
export function eventParts(e, lists) {
  const who = e.from || "";
  const d = e.data || {};
  if (!who) return null;
  if (e.kind === "best") {
    const wpm = Number(d.wpm);
    if (!(wpm > 0)) return null;
    return [`${who} set a personal best: ${speedText(wpm, speedUnit())}`];
  }
  if (e.kind === "book") {
    const title = lists && lists.books.get(d.id);
    return title ? [`${who} finished `, { title }] : null;
  }
  if (e.kind === "badge") {
    const name = lists && lists.badge(d.id);
    return name ? [`${who} earned an achievement: ${name}`] : null;
  }
  return null;
}

export function mountFeed() {
  const list = $("#friends-feed");
  const status = $("#feed-status");
  const switches = $("#feed-switches");
  const kinds = $("#feed-kinds");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const inputs = [...switches.querySelectorAll("[data-feed-pref]")];

  function row(e, parts) {
    const li = document.createElement("li");
    li.className = "glist__row feed__row person";
    li.dataset.kind = e.kind;
    /* A friend's picture, always (release 41b). */
    const disc = discNode(e.from, "", e.pic, e.fromRankNo);
    li.append(disc);
    const what = document.createElement(e.kind === "book" ? "a" : "span");
    what.className = "glist__label";
    if (e.kind === "book") what.href = `/library/${encodeURIComponent(e.data.id)}/`;
    const main = document.createElement("span");
    main.className = "feed__line";
    for (const p of parts) {
      if (typeof p === "string") main.append(p);
      else { const i = document.createElement("i"); i.textContent = p.title; main.append(i); }
    }
    /* The friend's rank before their codename; written there, it is the
       one insignia, and the picture drops its patch (release 252). */
    if (insigniaInLine(main, e.from, e.fromRankNo)) setDiscPatch(disc, false);
    what.append(main);
    const day = dayText(e.at);
    if (day) {
      const sub = document.createElement("span");
      sub.className = "glist__sub";
      sub.textContent = day;
      what.append(sub);
    }
    li.append(what);
    return li;
  }

  function empty() {
    const li = document.createElement("li");
    li.className = "glist__row feed__empty";
    li.textContent = "Nothing from your friends in the last 14 days.";
    list.append(li);
  }

  function paintPrefs(prefs) {
    for (const input of inputs) {
      input.checked = !!(prefs && prefs[input.dataset.feedPref]);
      input.disabled = false;
    }
    kinds.hidden = !(prefs && prefs.share);
    const s = readSession();
    rememberFeedPrefs(prefs, s && s.user && s.user.id);
  }

  for (const input of inputs) {
    input.addEventListener("change", async () => {
      const k = input.dataset.feedPref;
      const want = input.checked;
      input.disabled = true;
      try {
        const m = await loadApi();
        const r = await m.putFeedPrefs({ [k]: want });
        if (r && r.prefs) paintPrefs(r.prefs);
        say(k === "share" ? (want ? "Your friends now see what you share." : "Sharing is off. What you shared is deleted.") : "");
      } catch (e) {
        input.checked = !want;
        say((await loadApi()).groupErrorText(e));
      } finally {
        input.disabled = false;
      }
    });
  }

  /* The segmented control: Friends, Activity and Requests. The choice
     is not kept: the page opens on Friends. */
  const views = [...document.querySelectorAll("[data-friends-view]")];
  const panels = [...document.querySelectorAll("[data-friends-panel]")];
  const peopleList = $("#friends-people-list");
  const peopleNone = $("#friends-none");
  const countEl = $("#friends-count");
  const reqSeg = $("#friends-view-requests");
  const reqCountEl = $("#friends-requests-count");
  let view = "friends";
  function showView(which) {
    view = which;
    for (const b of views) b.setAttribute("aria-pressed", String(b.dataset.friendsView === which));
    for (const p of panels) p.hidden = p.dataset.friendsPanel !== which;
  }
  for (const b of views) b.addEventListener("click", () => showView(b.dataset.friendsView));
  showView("friends");
  /* Friends appears with the answer; Activity and Requests wait for it. */
  const sayPeople = (msg) => { const el = $("#friends-status"); if (el) { el.textContent = msg || ""; el.hidden = !msg; } };

  let feedEvents = [];
  let friendsBox = null;
  /* Who of them is on the site now and may be asked to race (GET
     /live/online, as the Race page's list): asked once the friends are
     known, and a friend who is here gets Race beside Duel. A friend who
     is away is asked by a duel, which waits for them. */
  let hereNow = new Set(), hereAsked = false;
  async function loadHere() {
    if (hereAsked) return;
    hereAsked = true;
    try {
      const r = await (await import("../net/live-api.js")).getOnline();
      hereNow = new Set((r && Array.isArray(r.people) ? r.people : []).filter((p) => p && p.race && p.friend && typeof p.handle === "string").map((p) => p.handle));
    } catch { hereNow = new Set(); }
    if (hereNow.size) drawFriends();
  }
  let seq = 0;
  async function load(session) {
    const mine = ++seq;
    list.textContent = "";
    if (!session) return;
    list.setAttribute("aria-busy", "true");
    let box;
    try {
      box = await (await loadApi()).getFeed();
    } catch (e) {
      if (mine !== seq) return;
      list.removeAttribute("aria-busy");
      switches.hidden = true;
      feedEvents = [];
      drawFriends();
      const m = await loadApi();
      say(m.notReady(e) ? "This is not ready yet. Try again later." : m.groupErrorText(e));
      return;
    }
    const events = Array.isArray(box && box.events) ? box.events : [];
    const lists = events.length ? await loadNames() : null;
    if (mine !== seq) return;
    list.removeAttribute("aria-busy");
    switches.hidden = false;
    let shown = 0;
    for (const e of events) {
      const parts = eventParts(e, lists);
      if (!parts) continue;
      list.append(row(e, parts));
      shown++;
    }
    if (!shown) empty();
    paintPrefs(box && box.prefs);
    feedEvents = events;
    drawFriends();
  }

  /* Your friends: a follow returned, each with the line the feed gives
     (social/friend-week.js), their rank, and Duel. Drawn from the two
     answers, so it is drawn again when either arrives. */
  function drawFriends() {
    if (!peopleList) return;
    if (!friendsBox) return;
    const friends = (Array.isArray(friendsBox.following) ? friendsBox.following : []).filter((f) => f && f.mutual && typeof f.handle === "string");
    const facts = weekFacts(feedEvents);
    const unit = speedUnit();
    /* Each friend's best of the week is a bar as well, all on one scale,
       with a mark at your own best of the week when you have one. */
    const bests = friends.map((f) => (facts.get(f.handle) || {}).best || 0), mine = weekBest(getActive());
    const top = Math.max(mine, ...bests) * 1.04;
    peopleList.textContent = "";
    peopleList.removeAttribute("aria-busy");
    for (const f of friends) {
      const { li, acts, line } = personRow({
        handle: f.handle,
        pic: f.pic,
        rankNo: f.rankNo,
        sub: joinLine(weekLine(facts.get(f.handle), unit), rankNameOf(f.rankNo)),
        href: f.public ? `/u/${encodeURIComponent(f.handle)}` : "",
      });
      const best = (facts.get(f.handle) || {}).best || 0;
      if (best > 0) line.insertAdjacentHTML("afterend", `<span class="fig-bar fig-bar--track plist__bar" aria-hidden="true">${barHtml(best, top, { usual: mine || null })}</span>`);
      const ask = (name) => document.dispatchEvent(new CustomEvent(name, { detail: { handle: f.handle, mutual: true, pic: f.pic, rankNo: f.rankNo } }));
      if (hereNow.has(f.handle)) {
        acts.append(actionButton("Race", "race", (b) => import("../social/online-now.js").then((m) => m.raceWith(f.handle, sayPeople, b)).catch(() => {}), { aria: `Race ${f.handle}` }));
      }
      acts.append(
        actionButton("Duel", "duel", () => ask("gt:friend-duel"), { aria: `Duel ${f.handle}` }),
        actionButton("Send a phrase", "phrase", () => ask("gt:friend-phrase"), { wideOnly: true, aria: `Send a phrase to ${f.handle}` }),
      );
      const more = document.createElement("button");
      more.type = "button";
      more.className = "btn btn--icon";
      more.dataset.action = "more";
      more.setAttribute("aria-label", `More for ${f.handle}`);
      more.setAttribute("aria-haspopup", "dialog");
      more.innerHTML = icon("ellipsis");
      more.addEventListener("click", () => ask("gt:friend-more"));
      acts.append(more);
      peopleList.append(li);
    }
    const key = $("#friends-mine");
    if (key) { key.hidden = !(mine > 0 && bests.some((b) => b > 0)); key.lastElementChild.textContent = `Your best this week, ${speedText(mine, unit)}`; }
    peopleList.hidden = !friends.length;
    if (peopleNone) peopleNone.hidden = !!friends.length;
    if (countEl) countEl.textContent = friends.length ? String(friends.length) : "";
  }

  /* Friend requests (release 83): the people who follow you and whom you
     have not followed back are the requests waiting on you (GET
     /friends, `followers`). Each row: their disc, their handle, Accept
     and Decline. The Requests segment shows only while there are some. */
  const reqBox = $("#friend-requests");
  const reqList = $("#friend-requests-list");
  const reqStatus = $("#friend-requests-status");
  const reqSay = (msg) => { if (reqStatus) { reqStatus.textContent = msg || ""; reqStatus.hidden = !msg; } };
  let reqSeq = 0;
  async function loadPeople(session) {
    const mine = ++reqSeq;
    if (!reqBox || !reqList) return;
    reqList.textContent = "";
    if (reqSeg) reqSeg.hidden = true;
    if (!session) { friendsBox = null; return; }
    let f = null;
    try {
      f = await (await import("../net/social-api.js")).getFriends();
    } catch {
      if (mine === reqSeq) { if (peopleList) peopleList.removeAttribute("aria-busy"); sayPeople("Your friends could not be listed. Try again later."); }
      return;
    }
    if (mine !== reqSeq) return;
    sayPeople("");
    friendsBox = f || { following: [], followers: [] };
    loadHere();
    drawFriends();
    const asks = Array.isArray(f && f.followers) ? f.followers : [];
    for (const p of asks) {
      if (!p || typeof p.handle !== "string") continue;
      /* The Apple way (family F, 23 November 2026; the board's F3): the
         person on one line, their picture and codename, and under it
         Decline and Accept as two equal buttons, the safe one first
         (the owner's answer 6). */
      const li = document.createElement("li");
      li.className = "glist__row person friend-req";
      li.dataset.handle = p.handle;
      li.append(discNode(p.handle, "", p.pic, p.rankNo, { patch: false }));
      const label = document.createElement(p.public ? "a" : "span");
      label.className = "glist__label";
      if (p.public) label.href = `/u/${encodeURIComponent(p.handle)}`;
      setCodename(label, p.handle, p.rankNo);
      li.append(label);
      const pair = document.createElement("div");
      pair.className = "ap-pair friend-req__pair";
      li.append(pair);
      const answer = (accept) => async (ev) => {
        const b = ev.currentTarget;
        for (const x of li.querySelectorAll("button")) x.disabled = true;
        try {
          const social = await import("../net/social-api.js");
          if (accept) await social.askFriend(p.handle);
          else await social.declineFriend(p.handle);
          li.remove();
          reqSay(accept ? `You and ${p.handle} are friends.` : `Declined. ${p.handle} is not told.`);
          paintRequests();
          if (accept) loadPeople(getAccount());
        } catch (e) {
          for (const x of li.querySelectorAll("button")) x.disabled = false;
          b.focus();
          reqSay((await import("../social/add-friend.js")).explain(e));
        }
      };
      for (const [text, name, accept] of [["Decline", "decline", false], ["Accept", "accept", true]]) {
        const b = document.createElement("button");
        b.type = "button";
        /* Black only when it is the one thing asked. */
        b.className = accept && asks.length === 1 ? "btn btn--primary" : "btn";
        b.dataset.action = name;
        b.textContent = text;
        b.setAttribute("aria-label", `${text} ${p.handle}'s friend request`);
        b.addEventListener("click", answer(accept));
        pair.append(b);
      }
      reqList.append(li);
    }
    reqList.hidden = false;
    paintRequests();
  }
  /* The Requests segment, with how many, only while there are some; with
     none left, its panel gives way to Friends. */
  function paintRequests() {
    const n = reqList ? reqList.children.length : 0;
    if (reqSeg) reqSeg.hidden = !n;
    if (reqCountEl) reqCountEl.textContent = n ? String(n) : "";
    if (!n && view === "requests") showView("friends");
  }

  const reload = () => { load(getAccount()); loadPeople(getAccount()); };
  /* A block, an unfollow or a new friend made from a sheet: draw again. */
  document.addEventListener("gt:friends-changed", () => loadPeople(getAccount()));
  bootAccount().then(reload);
  onAccountChange((s) => { load(s); loadPeople(s); });
}

export default { mountFeed, eventParts };
