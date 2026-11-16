/* The class's work, at the top of a pupil's Practice (release 75; S.5
   A; the board's fifth screen): "From your class", the class's name, the
   work, and Start it, until this profile has done it.

   Loaded by main.js on Practice and the home page, only in the build
   with accounts, and only when this browser keeps a place in a class
   (social/class-place.js), and only on Practice as it opens with no test
   named in its address, so a lesson or test the card started is not
   crowded by it. The card is drawn at once from what the service last
   said, then the summary is sent and the card follows the answer. */

import { getActive } from "../profiles.js";
import { keptPlace, sendSummary } from "./class-place.js";
import { workDone, workHref, workText } from "./classes.js";

function card(place) {
  const w = place && place.work;
  if (!w || workDone(w.work, w.at, getActive())) return null;
  const sec = document.createElement("section");
  sec.className = "class-work";
  sec.id = "class-work";
  sec.setAttribute("aria-labelledby", "class-work-h");
  const top = document.createElement("div");
  top.className = "class-work__top";
  const h = document.createElement("h2");
  h.className = "class-work__title";
  h.id = "class-work-h";
  h.textContent = "From your class";
  const name = document.createElement("p");
  name.className = "class-work__class";
  name.textContent = place.name || "";
  top.append(h, name);
  const what = document.createElement("p");
  what.className = "class-work__what";
  what.textContent = `${workText(w.work)}. Your teacher set it.`;
  const go = document.createElement("a");
  go.className = "btn btn--primary class-work__go";
  go.href = workHref(w.work, getActive());
  go.textContent = "Start it";
  sec.append(top, what, go);
  return sec;
}

function draw(place) {
  const host = document.querySelector(".practice-page");
  if (!host) return;
  const old = document.getElementById("class-work");
  const next = card(place);
  if (old && next) old.replaceWith(next);
  else if (old) old.remove();
  else if (next) {
    const h = document.getElementById("tt-heading");
    if (h && h.parentNode === host) h.after(next);
    else host.prepend(next);
  }
}

export function mountClassWork() {
  if (location.search) return;
  const place = keptPlace();
  if (!place) return;
  draw(place);
  sendSummary().then((p) => draw(p && !p.gone ? p : null)).catch(() => {});
}
