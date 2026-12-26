/* Ask friends, in a race's room (release 990; plans/racing.md, RC2).

   The sheet that made races listed a person's friends, and a press on
   one made a race and asked them. A race is now made in one press, so the
   asking moved to where the link stands: the room's maker presses Ask
   friends, and this window lists their friends, the ones on the site now
   first. A press on a friend sends the notice the sheet sent ("<codename>
   asks you to race now.", POST /live/race/<code>/ask) and the row says
   "<codename> has been asked."; the window stays, so several can be
   asked. Nothing is typed, and nobody is asked twice from one window.

   friendsToAsk() says whether there is anyone to ask, so the room draws
   the row only for a person with a friend. */

import { icon } from "../util/icons.js";
import { discNode } from "../social/person.js";
import { setCodename } from "../social/rank-tag.js";

let known = null;

/* The person's friends, most recent first, with whether each is on the
   site now. A list that does not load is no list. */
export async function friendsToAsk() {
  if (known) return known;
  try {
    const r = await (await import("../net/social-api.js")).getFriends();
    const friends = (r && Array.isArray(r.following) ? r.following : []).filter((x) => x && x.mutual && x.handle).reverse();
    let here = new Set();
    try { const o = await (await import("../net/live-api.js")).getOnline(); here = new Set((o && Array.isArray(o.people) ? o.people : []).map((p) => p.handle)); } catch { /* nobody is marked */ }
    known = [...friends.filter((f) => here.has(f.handle)).map((f) => ({ ...f, here: true })), ...friends.filter((f) => !here.has(f.handle)).map((f) => ({ ...f, here: false }))];
  } catch { known = []; }
  return known;
}

/* `how`, where it is not a race that is asked to: { ask(handle), say(error) }
   (pages/golf-match-view.js). */
export async function openAskFriends(code, how) {
  const friends = await friendsToAsk();
  const opener = document.activeElement;
  const d = document.createElement("dialog");
  d.className = "dialog duel-sheet";
  d.id = "ask-friends";
  d.setAttribute("aria-labelledby", "ask-friends-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="ask-friends-title">Ask friends</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset"><section class="glist__group"><ul class="glist__rows" id="ask-friends-list"></ul></section></div>
      <p class="glist__footnote" id="ask-friends-status" role="status"></p>
    </div>`;
  const list = d.querySelector("#ask-friends-list");
  const status = d.querySelector("#ask-friends-status");
  for (const f of friends) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row person";
    b.dataset.handle = f.handle;
    const name = document.createElement("span");
    name.className = "glist__label";
    setCodename(name, f.handle, undefined);
    if (f.here) { const sub = document.createElement("span"); sub.className = "glist__sub"; sub.textContent = "Online now"; name.append(sub); }
    const mark = document.createElement("span");
    mark.className = "duel-sheet__mark";
    b.append(discNode(f.handle, "", f.pic), name, mark);
    b.addEventListener("click", async () => {
      b.disabled = true;
      try {
        const lv = how ? null : await import("../net/live-api.js"), say = how ? how.say : lv.liveErrorText;
        try { await (how ? how.ask(f.handle) : lv.askLiveRace(code, f.handle)); mark.innerHTML = icon("check"); status.textContent = `${f.handle} has been asked.`; }
        catch (e) { b.disabled = false; status.textContent = say(e); }
      } catch { b.disabled = false; status.textContent = "That did not work. Try again."; }
    });
    li.append(b);
    list.append(li);
  }
  const close = () => { d.close(); };
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-closes]")) close(); });
  d.addEventListener("close", () => { d.remove(); if (opener && opener.isConnected) opener.focus(); });
  document.body.append(d);
  d.showModal();
  return d;
}
