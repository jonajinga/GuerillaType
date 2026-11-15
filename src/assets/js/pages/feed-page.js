/* The Friends page, /you/friends/ (release 39; plans/boards.md, F1 to
   F3): the friends feed, then the row to People, then what you share.

   Builds with accounts only (src/you-friends.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /feed, then one row for each friend's event, newest
   first, built with DOM calls. An event holds only a speed, a book's id
   or an achievement's id (workers/api/src/social/feed.ts); the words
   come from the site's own lists here, so a book the library no longer
   has, or an achievement the site no longer lists, is left out.

   The switches are the account service's (feed_prefs). Share with
   friends starts off (F2: nothing is public by default), and the three
   kinds beneath it show only while it is on. Each is saved as it is
   pressed and put back if the save fails. What the service answers is
   also kept in this browser (social/feed-share.js), so that a run here
   sends an event only while sharing is on.

   An account service from before release 39 answers 404: the page says
   the feed is not ready and shows no switches. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { readSession } from "../auth/session.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { discNode } from "../social/person.js";
import { rememberFeedPrefs } from "../social/feed-share.js";
import { $ } from "../util/dom.js";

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
    li.append(discNode(e.from, "", e.pic));
    const what = document.createElement(e.kind === "book" ? "a" : "span");
    what.className = "glist__label";
    if (e.kind === "book") what.href = `/library/${encodeURIComponent(e.data.id)}/`;
    const main = document.createElement("span");
    main.className = "feed__line";
    for (const p of parts) {
      if (typeof p === "string") main.append(p);
      else { const i = document.createElement("i"); i.textContent = p.title; main.append(i); }
    }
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
      const m = await loadApi();
      say(m.notReady(e) ? "The list of what friends did is not ready yet. Try again later." : m.groupErrorText(e));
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
  }

  bootAccount().then(() => load(getAccount()));
  onAccountChange((s) => load(s));
}

export default { mountFeed, eventParts };
