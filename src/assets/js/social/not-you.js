/* "Not you?" beside a pupil's name in a class, on Join a class
   (pages/class-join-page.js) and on the class's card on Practice
   (social/class-work-card.js): a computer several pupils use in turn.

   A place in a class is kept in a profile (social/places.js), so each
   pupil has a place of their own by having a profile of their own. With
   no other profile in this browser, a press opens a new one at once;
   with others, a sheet lists them, each under its pupil's name in the
   class, and Someone new. Either way Join a class opens next: the form
   for a profile with no place, or that pupil's own class. The profile
   left keeps everything it has: its place, its runs and its numbers.

   A new profile made here stays in this browser. One made in Settings
   joins the account signed in, and on a shared computer that account
   may be somebody else's. It can be added under You, Account.

   The numbers of the pupil who is leaving go to the teacher first: they
   are sent a few seconds after a run (main.js), and the page may be left
   before that. */

import {
  NO_ROOM_MESSAGE, addProfile, getActive, getActiveId, getProfiles, runningProfileId, setActiveId,
} from "../profiles.js";
import { icon } from "../util/icons.js";
import { keptPlace, sendSummary } from "./class-place.js";

const JOIN = "/classes/join/";
/* Read once by Join a class, to say that the profile open is new. */
export const NEW_KEY = "gt:new-pupil";
const SEND_MS = 2000;

const placeOf = (p) => {
  const r = p && p.memberships && p.memberships.class;
  return r && !r.left && r.place && typeof r.place === "object" ? r.place : null;
};
/* A profile made here that nobody has used yet: opened again rather than
   another made beside it. */
const unused = (p) => /^Pupil \d+$/.test(p.name || "") && !(p.memberships && p.memberships.class)
  && !(p.sessions || []).length && !((p.lifetime || {}).sessions);

/* The profiles somebody else may be, and those of them in a class. */
export function otherPupils() {
  keptPlace();   // places kept before release 249 move into their profiles
  const now = getActiveId();
  return getProfiles().filter((p) => p && p.id !== now && !unused(p));
}
export const othersInClass = () => otherPupils().filter(placeOf);

/* The theme kept for the first paint follows the profile, as when
   Settings switches one (pages/settings-boot.js, settleTheme). */
const themeOf = () => (getActive().preferences || {}).themePreset || "";
function settleTheme(before) {
  const now = themeOf();
  if (now === before) return;
  try {
    if (now) localStorage.setItem("tt:theme", now);
    else localStorage.removeItem("tt:theme");
  } catch {}
}

let opening = false;
async function open(id, say) {
  if (opening) return;
  if (runningProfileId()) { say("A run is going on. Finish it first, then change to another pupil."); return; }
  opening = true;
  await Promise.race([sendSummary().catch(() => {}), new Promise((r) => setTimeout(r, SEND_MS))]);
  const from = getActiveId(), before = themeOf();
  if (id) setActiveId(id);
  else {
    const ps = getProfiles();
    const spare = ps.find((p) => p.id !== from && unused(p));
    if (spare) setActiveId(spare.id);
    else {
      let n = ps.length + 1;
      while (ps.some((p) => p.name === `Pupil ${n}`)) n++;
      const made = addProfile(`Pupil ${n}`, { local: true });
      if (!getProfiles().some((p) => p.id === made.id)) { setActiveId(from); opening = false; say(NO_ROOM_MESSAGE); return; }
    }
    try { sessionStorage.setItem(NEW_KEY, "1"); } catch {}
  }
  settleTheme(before);
  if (location.pathname === JOIN) location.reload();
  else location.assign(JOIN);
}

function row(name, sub, press) {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.className = "glist__row";
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = name;
  const s = document.createElement("span");
  s.className = "glist__sub";
  s.textContent = sub;
  l.append(s);
  b.append(l);
  b.addEventListener("click", press);
  li.append(b);
  return li;
}

let sheet = null;
function build() {
  const d = document.createElement("dialog");
  d.className = "dialog";
  d.id = "not-you-sheet";
  d.setAttribute("aria-labelledby", "not-you-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="not-you-title">Who is typing?</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset">
        <ul class="glist__rows" id="not-you-list" aria-labelledby="not-you-title"></ul>
      </div>
      <p class="glist__footnote" id="not-you-note" role="status"></p>
    </div>`;
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d);
  return d;
}

/* `someoneNew`: false from the join form, where the profile open is the
   new one already. `say` tells the page what stopped it. */
export function notYou({ say = () => {}, someoneNew = true } = {}) {
  const others = someoneNew ? otherPupils() : othersInClass();
  if (!others.length) { if (someoneNew) return open(null, say); return undefined; }
  sheet ||= build();
  const note = sheet.querySelector("#not-you-note");
  const tell = (msg) => { note.textContent = msg; };
  tell("Each has their own place, runs, and numbers. Nothing of anyone's changes.");
  const rows = others.map((p) => {
    const place = placeOf(p);
    return row((place && place.me) || p.name || "Default", place ? place.name || "In a class" : "Not in a class yet", () => open(p.id, tell));
  });
  if (someoneNew) rows.push(row("Someone new", "Join with the code from your teacher", () => open(null, tell)));
  sheet.querySelector("#not-you-list").replaceChildren(...rows);
  sheet.showModal();
  return undefined;
}
