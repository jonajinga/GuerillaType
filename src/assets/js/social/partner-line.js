/* Your study partner, at the top of You (release 39; plans/boards.md,
   F9), as a row of its own since release 229.

   Loaded by pages/you-boot.js on /menu/you/ in builds with accounts,
   and only signed in. GET /partner, then the partner's row and
   whether they typed today, by their own device's date; a friend who
   asked, with Yes and No; or the friend you asked. With none of these
   the line stays hidden.

   With a partner, this browser tells the account service the days it
   typed (PUT /partner/day, at most once a day): now, if it typed today,
   and after a run (social/feed-share.js reads the mark kept here). */

import { todayIso } from "../util/format.js";
import { getActive } from "../profiles.js";
import { discNode } from "./person.js";
import { setCodename } from "./rank-tag.js";
import { icon } from "../util/icons.js";

const KEY = "gt:partner";
let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

/* Whether this account has a partner, and the last day sent. */
export function partnerMark() {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
function setMark(v) {
  try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {}
}

/* Tell the account service this device typed today, once a day. */
export async function sendDay(uid) {
  const m = partnerMark();
  const day = todayIso();
  if (!m || m.uid !== uid || !m.on || m.sent === day) return;
  try {
    await (await loadApi()).putPartnerDay(day);
    setMark({ ...m, sent: day });
  } catch { /* the line must never cost a run */ }
}

export async function mountPartnerLine(el, uid) {
  if (!el || !uid) return;
  let box;
  try { box = await (await loadApi()).getPartner(); } catch { el.hidden = true; return; }
  const prev = partnerMark();
  setMark(box && box.partner ? { uid, on: true, sent: prev && prev.uid === uid ? prev.sent : null } : null);
  paint(el, box, uid);
  const p = getActive();
  if (box && box.partner && p && p.daily && p.daily[todayIso()]) sendDay(uid);
}

function paint(el, box, uid) {
  el.textContent = "";
  const partner = box && box.partner;
  const asks = (box && Array.isArray(box.asks) && box.asks) || [];
  if (partner) {
    const typed = partner.day === todayIso();
    /* A row of its own (release 229; the owner, November 30, 2026:
       "improve the way the study partner is shown"): a small label, then
       their picture (a friend's, always, release 41b), their rank and
       codename, whether they typed today, and the way to their page. */
    const title = document.createElement("p");
    title.className = "glist__title";
    title.id = "you-partner-title";
    title.textContent = "Study partner";
    const rows = document.createElement("div");
    rows.className = "glist__rows";
    const row = document.createElement("a");
    row.className = "glist__row you-partner__row";
    row.href = "/u/" + encodeURIComponent(partner.handle);
    row.setAttribute("aria-describedby", "you-partner-title");
    const label = document.createElement("span");
    label.className = "glist__label";
    const name = setCodename(document.createElement("span"), partner.handle, partner.rankNo);
    name.className = "you-partner__name";
    const sub = document.createElement("span");
    sub.className = "glist__sub";
    sub.dataset.partnerDay = typed ? "typed" : "not-yet";
    sub.textContent = typed ? "Typed today" : "Not typed yet today";
    label.append(name, sub);
    const chev = document.createElement("span");
    chev.className = "glist__chevron";
    chev.setAttribute("aria-hidden", "true");
    chev.innerHTML = icon("chevron-right");
    /* The rank and its insignia are before the codename: no patch (release 252). */
    row.append(discNode(partner.handle, "you-partner__pic", partner.pic, partner.rankNo, { patch: false }), label, chev);
    rows.append(row);
    const group = document.createElement("div");
    group.className = "glist__group";
    group.append(title, rows);
    const list = document.createElement("div");
    list.className = "glist";
    list.append(group);
    el.append(list);
  } else if (asks.length) {
    const who = asks[0];
    el.append(`${who} asks to be your study partner. `);
    const yes = button("Yes", async () => {
      try { await (await loadApi()).askPartner(who); } catch (e) { say(el, e); return; }
      mountPartnerLine(el, uid);
    });
    const no = button("No", async () => {
      try { await (await loadApi()).endPartner(who); } catch (e) { say(el, e); return; }
      mountPartnerLine(el, uid);
    });
    el.append(yes, " ", no);
  } else if (box && box.asking) {
    el.append(`You asked ${box.asking} to be your study partner.`);
  } else {
    el.hidden = true;
    return;
  }
  el.hidden = false;
}

function button(label, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--small";
  b.textContent = label;
  b.addEventListener("click", () => { b.disabled = true; onClick(); });
  return b;
}

async function say(el, e) {
  el.textContent = (await loadApi()).groupErrorText(e);
  el.hidden = false;
}
