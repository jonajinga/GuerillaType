/* Online now (release 539; plans/races-more.md, change 2).

   A list of the signed-in people on the site now, from GET /live/online
   (workers/api/src/live/online.ts): each person's picture, codename,
   rank, and the average of their last ten ranked runs, with Race beside
   anyone the viewer may ask (a friend, or someone with Let anyone
   challenge me on). Race makes a live room on a fresh 25-word text, asks
   that person to race now (one inbox notice), and opens the lobby. The
   whole row is a link to the person's public page.

   The list is left out while nobody else is online, signed out, and when
   the service does not answer. It is asked again every minute while the
   page is in view.

   An ask that arrives here. While the page is in view it asks the inbox
   count every 20 seconds; when the count rises it reads the inbox, and the
   newest unseen ask to race from the last two minutes shows above the
   list as one line with Join. Elsewhere on the site an ask reaches the
   inbox as before. Mounted by pages/race-page.js and pages/open-duel-page.js. */

import { personRow, joinLine, rankNameOf } from "./people-row.js";
import { signedInHandle } from "./add-friend.js";
import { speedText, speedUnit } from "../util/speed-unit.js";

const LIST_EVERY_MS = 60_000;
const ASK_EVERY_MS = 20_000;
const ASK_FRESH_MS = 2 * 60_000;
const CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const live = () => import("../net/live-api.js");
const inbox = () => import("../net/inbox-api.js");

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* "Sergeant · 86 wpm · Friend": what is known, one dot between. */
export function onlineLine(p, unit = speedUnit()) {
  const rank = p && p.rankNo ? rankNameOf(p.rankNo) : "";
  const wpm = p && typeof p.wpm === "number" && p.wpm > 0 ? speedText(p.wpm, unit) : "";
  return joinLine(rank, wpm, p && p.friend ? "Friend" : "");
}

/* "3 more people are online." for the ones past the list. */
export function moreText(n) {
  const k = Math.max(0, Math.floor(Number(n) || 0));
  if (!k) return "";
  return k === 1 ? "1 more person is online." : `${k.toLocaleString("en-US")} more people are online.`;
}

/* Make a room on a fresh 25-word text, ask `handle`, open the lobby. */
export async function raceWith(handle, say, button) {
  button.disabled = true;
  say("Making your race…");
  try {
    const m = await inbox();
    const lv = await live();
    const made = await m.makeOpenDuel("words-25");
    await lv.makeLiveRace(made.code);
    try {
      await lv.askLiveRace(made.code, handle);
      try { sessionStorage.removeItem("gt-live-note"); sessionStorage.setItem("gt-live-asked", JSON.stringify({ code: made.code, handle, at: Date.now() })); } catch { /* the lobby still opens */ }
    } catch (e) {
      /* A person who has blocked you, or has asking off, is never told
         and never named as such: to the one who asks it looks the same as
         no answer, and the lobby says in time that they cannot race now. */
      const silent = !!e && (e.code === "not_friend" || e.code === "off");
      try {
        if (silent) { sessionStorage.removeItem("gt-live-note"); sessionStorage.setItem("gt-live-asked", JSON.stringify({ code: made.code, handle, at: Date.now() })); }
        else sessionStorage.setItem("gt-live-note", `${handle} could not be asked: ${lv.liveErrorText(e)} Share the link instead.`);
      } catch { /* the lobby still opens */ }
    }
    location.assign(`/practice/?live=${encodeURIComponent(made.code)}`);
  } catch (e) {
    button.disabled = false;
    say((await live()).liveErrorText(e));
  }
}

/* Mount the list into `host`. `limit` rows at most; past them, a line
   with how many more and, with `moreHref`, a link to the whole list. */
export function mountOnlineNow(host, { limit = 20, moreHref = "", title = "Online now", id = "online-now" } = {}) {
  if (!host || !signedInHandle() || !document.querySelector('meta[name="gt-api"]')) return null;
  const box = el("div", "glist online-now");
  box.id = id;
  box.hidden = true;
  const group = el("section", "glist__group");
  const h = el("h2", "glist__title", title);
  h.id = `${id}-h`;
  group.setAttribute("aria-labelledby", h.id);
  const ask = el("div", "online-now__ask");
  ask.hidden = true;
  ask.setAttribute("role", "status");
  const ul = el("ul", "glist__rows plist");
  ul.setAttribute("aria-labelledby", h.id);
  const foot = el("p", "glist__footnote");
  foot.hidden = true;
  const status = el("p", "glist__footnote");
  status.setAttribute("role", "status");
  group.append(h, ask, ul, foot, status);
  box.append(group);
  host.append(box);
  const say = (t) => { status.textContent = t || ""; };

  async function draw() {
    let r = null;
    try { r = await (await live()).getOnline(); } catch { return; }
    if (!r || !Array.isArray(r.people)) return;
    const people = r.people.slice(0, limit);
    const more = Math.max(0, Number(r.more) || 0) + Math.max(0, r.people.length - people.length);
    ul.replaceChildren();
    for (const p of people) {
      if (!p || typeof p.handle !== "string") continue;
      const { li, acts } = personRow({ handle: p.handle, pic: p.pic, rankNo: p.rankNo, sub: onlineLine(p), href: `/u/${encodeURIComponent(p.handle)}` });
      if (p.race) {
        const b = el("button", "btn", "Race");
        b.type = "button";
        b.setAttribute("aria-label", `Race ${p.handle}`);
        b.addEventListener("click", () => raceWith(p.handle, say, b));
        acts.append(b);
      }
      ul.append(li);
    }
    foot.replaceChildren();
    const mt = moreText(more);
    if (mt) {
      foot.append(mt);
      if (moreHref) { foot.append(" "); const a = el("a", "", "See everyone online"); a.href = moreHref; foot.append(a); }
    }
    foot.hidden = !mt;
    box.hidden = !people.length && !mt && ask.hidden;
  }

  let lastUnseen = -1;
  async function checkAsks() {
    let n = -1;
    try { const c = await (await inbox()).getNoticeCount(); n = Number(c && c.unseen); } catch { return; }
    if (!Number.isFinite(n) || n === lastUnseen) return;
    const rose = lastUnseen >= 0 && n > lastUnseen;
    const first = lastUnseen < 0;
    lastUnseen = n;
    if (!rose && !(first && n > 0)) return;
    let r = null;
    try { r = await (await inbox()).getInbox(); } catch { return; }
    const now = Date.now();
    const fresh = (r && Array.isArray(r.notices) ? r.notices : [])
      .filter((x) => x && x.kind === "live_duel" && !x.seen && typeof x.liveDuel === "string" && CODE.test(x.liveDuel) && now - Date.parse(x.at) < ASK_FRESH_MS)
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
    if (!fresh) return;
    ask.replaceChildren();
    const line = el("p", "online-now__ask-line", `${typeof fresh.from === "string" && fresh.from ? fresh.from : "Someone"} asks you to race now.`);
    const join = el("a", "btn btn--primary", "Join");
    join.href = `/practice/?live=${encodeURIComponent(fresh.liveDuel)}`;
    ask.append(line, join);
    ask.hidden = false;
    box.hidden = false;
  }

  let listTimer = 0, askTimer = 0;
  const start = () => {
    stop();
    draw();
    checkAsks();
    listTimer = setInterval(draw, LIST_EVERY_MS);
    askTimer = setInterval(checkAsks, ASK_EVERY_MS);
  };
  const stop = () => { clearInterval(listTimer); clearInterval(askTimer); };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if (!document.hidden) start();
  return { box, refresh: draw };
}
