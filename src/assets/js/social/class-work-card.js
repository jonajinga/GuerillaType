/* The work set for a class (release 75; S.5 A; the board's fifth screen)
   or a family (release 70; the owner's addition, the same kinds of
   work), at the top of Practice: "From your class" or "From your
   family", its name, the work, and Start it, until this profile has done
   it. A profile in both has both cards, the class's first.

   Loaded by main.js on Practice and the home page, only in the build
   with accounts, and only when this browser keeps a place in a class
   (social/class-place.js) or a family (social/family-place.js), and only
   on Practice as it opens with no test named in its address, so a lesson
   or test the card started is not crowded by it. Each card is drawn at
   once from what the service last said, then the summary is sent and
   the card follows the answer.

   The class's card says whose place it is, with Not you? beside the
   name, for a computer pupils share (social/not-you.js). */

import { getActive } from "../profiles.js";
import { toast } from "../util/dom.js";
import { workDone, workHref, workText } from "./classes.js";
import { followProfile } from "./places.js";
import { wentNow } from "./send-soon.js";

const SOURCES = [
  { id: "class-work", key: "tt:classes", kind: "class", title: "From your class", by: "Your teacher set it.", load: () => import("./class-place.js") },
  { id: "family-work", key: "tt:families", kind: "family", title: "From your family", by: "It was set for your family.", load: () => import("./family-place.js") },
];

function card(src, place) {
  const w = place && place.work;
  if (!w || workDone(w.work, w.at, getActive())) return null;
  const sec = document.createElement("section");
  sec.className = "class-work";
  sec.id = src.id;
  sec.setAttribute("aria-labelledby", `${src.id}-h`);
  const top = document.createElement("div");
  top.className = "class-work__top";
  const h = document.createElement("h2");
  h.className = "class-work__title";
  h.id = `${src.id}-h`;
  h.textContent = src.title;
  const name = document.createElement("p");
  name.className = "class-work__class";
  name.textContent = place.name || "";
  top.append(h, name);
  const what = document.createElement("p");
  what.className = "class-work__what";
  what.textContent = `${workText(w.work)}. ${src.by}`;
  const go = document.createElement("a");
  go.className = "btn btn--primary class-work__go";
  go.href = workHref(w.work, getActive());
  go.textContent = "Start it";
  sec.append(top, what);
  if (src.kind === "class" && place.me) {
    const me = document.createElement("p");
    me.className = "class-work__me";
    const who = document.createElement("span");
    who.textContent = `Typing as ${place.me}.`;
    const not = document.createElement("button");
    not.type = "button";
    not.className = "btn btn--small";
    not.id = "class-work-not-you";
    not.textContent = "Not you?";
    not.addEventListener("click", () => import("./not-you.js").then((m) => m.notYou({ say: (msg) => toast(msg, "bad") })));
    me.append(who, not);
    sec.append(me);
  }
  sec.append(go);
  return sec;
}

function draw(src, place) {
  const host = document.querySelector(".practice-page");
  if (!host) return;
  const old = document.getElementById(src.id);
  const next = card(src, place);
  if (old && next) { old.replaceWith(next); return; }
  if (old) { old.remove(); return; }
  if (!next) return;
  /* Under the heading, and under the class's card when there is one. */
  const before = src.id === "family-work" && document.getElementById("class-work");
  const h = document.getElementById("tt-heading");
  if (before) before.after(next);
  else if (h && h.parentNode === host) h.after(next);
  else host.prepend(next);
}

export async function mountWorkCards() {
  followProfile();
  if (location.search) return;
  for (const src of SOURCES) {
    let has = false;
    try { has = !!localStorage.getItem(src.key); } catch {}
    /* The profile's place (release 249, social/places.js). */
    if (!has) { try { const r = ((getActive() || {}).memberships || {})[src.kind]; has = !!(r && !r.left && r.place); } catch {} }
    if (!has) continue;
    const m = await src.load();
    const place = m.keptPlace();
    if (!place) continue;
    draw(src, place);
    m.sendSummary().then((p) => { if (p) wentNow(src.kind); draw(src, p && !p.gone ? p : null); }).catch(() => {});
  }
}
/* Release 75's name for it. */
export const mountClassWork = mountWorkCards;
