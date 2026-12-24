/* A child's page (src/child.njk): the picture book as it stands on this
   computer, and the days of this week on which the child typed. Read
   from this browser, and nothing is written or sent. */

import { getActive } from "../profiles.js";
import { inChildRoom } from "../room.js";
import { isWhole, readBook } from "../story/book.js";

const $ = (id) => document.getElementById(id);

/* The days since Monday with a run or a game in them. */
export function daysThisWeek(daily, now = new Date()) {
  let n = 0;
  for (let i = (now.getDay() + 6) % 7; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const b = (daily || {})[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`];
    if (b && (Number(b.sessions) || 0) + (Number(b.games) || 0) > 0) n++;
  }
  return n;
}

function paint() {
  const me = getActive() || {}, says = JSON.parse($("kid-says").textContent);
  $("kid-name").textContent = me.name || "Your page";
  const book = readBook("ship"), svg = $("kid-picture").querySelector("svg");
  /* The verses done, by the words at each verse's end. */
  const ends = says.ends, done = book ? ends.filter((e) => e <= book.done).length : 0;
  svg.dataset.verse = done;
  $("kid-wants").textContent = says.wants[done];
  $("kid-go").textContent = isWhole(book) || done === ends.length ? "See the book" : "Type a verse";
  const days = daysThisWeek(me.daily), line = $("kid-days");
  line.hidden = !days;
  line.replaceChildren(...Array.from({ length: days }, () => document.createElement("i")), `${days} ${days === 1 ? "day" : "days"} this week`);
}

if (typeof document !== "undefined" && $("kid")) {
  /* The adult's own place has no such page. */
  if (!inChildRoom()) location.replace("/who/");
  else { paint(); addEventListener("pageshow", paint); addEventListener("storage", paint); }
}
