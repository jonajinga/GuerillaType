/* The Group race page, /groups/race/ (release 41e; plans/boards.md,
   "Release 41e, a group race").

   Builds with accounts only (src/groups-race.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /groups/races, then one group of rows for each group
   you are in, under its name: its race, the open one or the latest,
   with a row for each member, fastest first, and their speed once you
   may see it (after you have typed it, or once the day is over; the
   account service decides, workers/api/src/social/group-races.ts);
   Type the race while it is open and you have not typed it; and, for
   the group's maker when no race is open, Start a race. In no group,
   the one row to Groups. Every row is built with DOM calls. What the
   answer says about being in a group is kept for the Group race row
   (social/in-group.js). */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { discNode } from "../social/person.js";
import { insigniaInLine } from "../social/rank-tag.js";
import { setInGroup } from "../social/in-group.js";
import { iconNode } from "../util/icons.js";
import { barHtml, barNode } from "../util/figures.js";
import { endedText, startedText, untilText } from "../social/group-race.js";
import { speedText, speedUnit } from "../util/speed-unit.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));
const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());

function label(text) {
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = text;
  return l;
}
function value(text) {
  const v = document.createElement("span");
  v.className = "glist__value";
  v.textContent = text;
  return v;
}

/* What a member's row says beside their handle. */
export function memberValue(m, race) {
  if (m.wpm != null) return speed(m.wpm);
  if (m.typed) return "Typed";
  return race.ended ? "Not typed" : "Not yet";
}

export function mountGroupRace() {
  const list = $("#race-list");
  const none = $("#race-none");
  const status = $("#race-status");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };

  function drawGroup({ group, race }) {
    const sec = document.createElement("section");
    sec.className = "glist__group";
    sec.dataset.group = group.id;
    const h = document.createElement("h2");
    h.className = "glist__title";
    h.id = `race-${group.id}-h`;
    h.textContent = group.name;
    sec.setAttribute("aria-labelledby", h.id);
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    const open = race && !race.ended;
    let go = null;
    if (race) {
      const top = Math.max(1, ...(race.members || []).map((m) => m.wpm || 0)) * 1.04;
      for (const m of race.members || []) {
        const li = document.createElement("li");
        li.className = "glist__row person";
        li.dataset.handle = m.handle;
        const l = label(m.me ? `${m.handle} (you)` : m.handle);
        /* Where the rank is written, the picture has no patch (release 252). */
        const written = insigniaInLine(l, m.handle, m.rankNo);
        const v = value(memberValue(m, race));
        /* Typed is a check, with its word for a screen reader. */
        if (v.textContent === "Typed") v.replaceChildren(iconNode("check"), Object.assign(document.createElement("span"), { className: "visually-hidden", textContent: "Typed" }));
        li.append(discNode(m.handle, "", m.pic, m.rankNo, { patch: !written }), l, v);
        if (m.wpm > 0) { li.classList.add("bar-row", "bar-row--pic"); li.append(barNode(barHtml(m.wpm, top))); }
        ul.append(li);
      }
      if (race.open) {
        /* The page's black button, for the first race that waits (paint). */
        const a = go = document.createElement("a");
        a.className = "btn btn--block";
        a.id = `race-type-${group.id}`;
        a.dataset.raceAction = "type";
        a.href = `/practice/?grouprace=${encodeURIComponent(race.id)}`;
        a.textContent = "Type the race";
      }
    }
    if (group.mine && !open) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row";
      b.dataset.raceAction = "start";
      b.append(label("Start a race"));
      b.addEventListener("click", () => startRace(group, b));
      li.append(b);
      ul.append(li);
    }
    sec.append(h);
    if (ul.children.length) sec.append(ul);
    /* When the race closes, or that there is none yet. */
    const note = !race ? "No race yet." : race.ended ? endedText(race.endsAt) : `Open until ${untilText(race.endsAt)}`;
    if (note) {
      const p = document.createElement("p");
      p.className = "glist__footnote";
      p.textContent = note;
      sec.append(p);
    }
    if (go) sec.append(go);
    return sec;
  }

  async function startRace(group, b) {
    b.disabled = true;
    const m = await loadApi();
    try {
      const race = await m.startRace(group.id);
      await paint();
      say(startedText(race));
    } catch (e) {
      b.disabled = false;
      say(m.raceErrorText(e));
    }
  }

  let seq = 0;
  async function paint() {
    const s = getAccount();
    if (!s) return;
    const mine = ++seq;
    const m = await loadApi();
    try {
      const data = await m.getRaces();
      if (mine !== seq) return;
      const races = Array.isArray(data && data.races) ? data.races : [];
      setInGroup(s.user && s.user.id, races.length);
      list.replaceChildren(...races.map(drawGroup));
      const first = list.querySelector('[data-race-action="type"]');
      if (first) first.classList.add("btn--primary");
      none.hidden = races.length > 0;
    } catch (e) {
      if (mine !== seq) return;
      say(m.raceErrorText(e));
    }
    list.setAttribute("aria-busy", "false");
  }

  onAccountChange(() => { say(""); paint(); });
  bootAccount().then(paint);
}

export default { mountGroupRace, memberValue };
