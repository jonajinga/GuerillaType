/* The weekly hour on Compete (release 63; plans/boards.md, "Release 63,
   a weekly typing hour").

   Compete's panel holds 8 rows, its most, once Weekly leagues (release
   55) is in it, so the hour has no row in the menu. Instead, signed in,
   the Compete page (/menu/compete/, src/menu.njk) draws one group of its
   own after the list, "This week's hour", with one row to the hour's
   page and its countdown: "Opens in 2 d 4 h", or "Open now". The
   countdown is worked out from the clock alone (lb/hour.js rowText), so
   nothing is asked of the account service. Signed out the page is as it
   was; the guide's Weekly hour section links the page for everyone.
   Builds with accounts only. */

import { rowText } from "./hour.js";

const ID = "compete-hour";

export function mountHourRow(host) {
  if (!host) return;
  const old = document.getElementById(ID);
  if (old) old.remove();
  const sec = document.createElement("section");
  sec.className = "glist__group";
  sec.id = ID;
  sec.setAttribute("aria-labelledby", ID + "-h");
  const h = document.createElement("h2");
  h.className = "glist__title";
  h.id = ID + "-h";
  h.textContent = "This week’s hour";
  const ul = document.createElement("ul");
  ul.className = "glist__rows";
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.className = "glist__row";
  a.href = "/weekly-hour/";
  const label = document.createElement("span");
  label.className = "glist__label";
  label.textContent = "Weekly hour";
  const value = document.createElement("span");
  value.className = "glist__value";
  value.textContent = rowText(Date.now());
  const chev = document.querySelector(".glist__chevron");
  a.append(label, value);
  if (chev) a.append(chev.cloneNode(true));
  li.append(a);
  ul.append(li);
  sec.append(h, ul);
  host.append(sec);
  const tick = setInterval(() => {
    if (!document.getElementById(ID)) { clearInterval(tick); return; }
    if (!document.hidden) value.textContent = rowText(Date.now());
  }, 60000);
}

function boot() {
  const host = document.querySelector('[data-section-page="compete"] .glist');
  if (!host || !document.querySelector('meta[name="gt-api"]')) return;
  if (!document.documentElement.hasAttribute("data-signed-in")) return;
  mountHourRow(host);
}

if (typeof document !== "undefined" && document.querySelector('[data-section-page="compete"]')) boot();
