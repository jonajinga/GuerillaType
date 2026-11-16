/* A rival (release 60; plans/boards.md, "Release 60, a rival"): the
   row on Compete, and the day this device typed.

   On the Compete page (/menu/compete/, src/menu.njk), signed in, GET
   /rival; with a rival, one group of its own after the list, "Your
   rival" (60.1 A), with one row to the Rival page: the rival's handle,
   and whether they practiced today. Without one, or signed out, or with
   an account service from before release 60, nothing shows and nothing
   is drawn. Signed out, nothing is asked.

   With a rival, this browser tells the account service the days it
   typed (PUT /rival/day, at most once a day), as it does for a study
   partner (social/partner-line.js): when the Compete or Rival page
   finds the rival, if it typed today, and after a run (social/
   feed-share.js). The mark that says so is kept for the account it was
   learned for, and goes with the session (auth/session.js). Builds with
   accounts only. */

import { todayIso } from "../util/format.js";
import { getActive } from "../profiles.js";
import { practicedToday } from "./rival.js";

export const RIVAL_KEY = "gt:rival";
let api = null;
const loadApi = () => (api ||= import("../net/rival-api.js"));

function mark() {
  try { return JSON.parse(localStorage.getItem(RIVAL_KEY) || "null"); } catch { return null; }
}
function setMark(v) {
  try { if (v) localStorage.setItem(RIVAL_KEY, JSON.stringify(v)); else localStorage.removeItem(RIVAL_KEY); } catch {}
}

/* What the account service said, for `uid`: a rival or not. With one,
   and a run typed today, the day goes now. */
export function rememberRival(uid, box) {
  if (!uid) return;
  const prev = mark();
  setMark(box && box.rival ? { uid, on: true, sent: prev && prev.uid === uid ? prev.sent : null } : null);
  const p = getActive();
  if (box && box.rival && p && p.daily && p.daily[todayIso()]) sendRivalDay(uid);
}

/* Tell the account service this device typed today, once a day, and
   only with a rival. */
export async function sendRivalDay(uid) {
  const m = mark();
  const day = todayIso();
  if (!m || m.uid !== uid || !m.on || m.sent === day) return;
  try {
    await (await loadApi()).putRivalDay(day);
    setMark({ ...m, sent: day });
  } catch { /* the day must never cost a run */ }
}

/* The Compete page's row. `host` is the page's .glist. */
export async function mountRivalRow(host, uid) {
  if (!host || !uid) return;
  let box;
  try { box = await (await loadApi()).getRival(); } catch { return; }
  rememberRival(uid, box);
  const old = document.getElementById("compete-rival");
  if (old) old.remove();
  if (!box || !box.rival) return;
  const sec = document.createElement("section");
  sec.className = "glist__group";
  sec.id = "compete-rival";
  sec.setAttribute("aria-labelledby", "compete-rival-h");
  const h = document.createElement("h2");
  h.className = "glist__title";
  h.id = "compete-rival-h";
  h.textContent = "Your rival";
  const ul = document.createElement("ul");
  ul.className = "glist__rows";
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.className = "glist__row";
  a.href = "/you/rival/";
  const label = document.createElement("span");
  label.className = "glist__label";
  label.textContent = box.rival.handle;
  const value = document.createElement("span");
  value.className = "glist__value";
  value.textContent = practicedToday(box.rival.day, todayIso()) ? "Practiced today" : "Not yet today";
  const chev = document.querySelector(".glist__chevron");
  a.append(label, value);
  if (chev) a.append(chev.cloneNode(true));
  li.append(a);
  ul.append(li);
  sec.append(h, ul);
  host.append(sec);
}

/* Booted by src/menu.njk on the Compete page. */
async function boot() {
  const host = document.querySelector('[data-section-page="compete"] .glist');
  if (!host || !document.querySelector('meta[name="gt-api"]')) return;
  if (!document.documentElement.hasAttribute("data-signed-in")) return;
  let account;
  try {
    account = await import("../account.js");
    await account.bootAccount();
  } catch { return; }
  const uidNow = () => { const s = account.getAccount(); return (s && s.user && s.user.id) || null; };
  let who = uidNow();
  account.onAccountChange(() => {
    if (uidNow() === who) return;
    who = uidNow();
    const old = document.getElementById("compete-rival");
    if (old) old.remove();
    if (who) mountRivalRow(host, who);
  });
  if (who) mountRivalRow(host, who);
}

if (typeof document !== "undefined" && document.querySelector('[data-section-page="compete"]')) boot();
