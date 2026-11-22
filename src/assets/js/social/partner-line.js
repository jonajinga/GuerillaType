/* Your study partner, as a line at the top of You (release 39;
   plans/boards.md, F9).

   Loaded by pages/you-boot.js on /menu/you/ in builds with accounts,
   and only signed in. GET /partner, then one line: the partner and
   whether they typed today, by their own device's date; a friend who
   asked, with Yes and No; or the friend you asked. With none of these
   the line stays hidden.

   With a partner, this browser tells the account service the days it
   typed (PUT /partner/day, at most once a day): now, if it typed today,
   and after a run (social/feed-share.js reads the mark kept here). */

import { todayIso } from "../util/format.js";
import { getActive } from "../profiles.js";
import { discNode } from "./person.js";
import { insigniaInLine } from "./rank-tag.js";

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
    /* Their picture beside the line: a friend's, always (release 41b). */
    el.append(discNode(partner.handle, "disc--small", partner.pic), `Study partner: ${partner.handle}. ${typed ? "Typed today." : "Not typed yet today."}`);
    insigniaInLine(el, partner.handle, partner.rankNo);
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
